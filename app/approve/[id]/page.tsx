"use client";

import { useEffect, useState, useRef } from "react";
import { useRouter, useParams } from "next/navigation";
import { AppNav } from "@/components/app-nav";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import {
  investmentStore,
  evidencePackStore,
  type InvestmentIntent,
} from "@/lib/investment-store";
import { usePiAuth } from "@/contexts/pi-auth-context";
import {
  ArrowLeft,
  Shield,
  CheckCircle,
  AlertCircle,
  Loader2,
  FileText,
  Wallet,
  Hash,
  Clock,
  CreditCard,
} from "lucide-react";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";

// The governance participation fee to trigger the Pi payment flow.
// This is a real testnet payment — NOT simulated.
const GOVERNANCE_FEE = 0.001;

type FlowStep =
  | "review"
  | "awaiting_payment"
  | "approving"
  | "completing"
  | "generating"
  | "complete"
  | "error";

type PaymentResult = {
  paymentId: string;
  txid: string;
  amount: number;
  status: "completed";
};

export default function ApproveIntentPage() {
  const router = useRouter();
  const params = useParams();
  const { userData, isAuthenticated, reinitialize } = usePiAuth();

  const [intent, setIntent] = useState<InvestmentIntent | null>(null);
  const [step, setStep] = useState<FlowStep>("review");
  const [error, setError] = useState("");
  const [paymentResult, setPaymentResult] = useState<PaymentResult | null>(null);
  const [evidenceRefId, setEvidenceRefId] = useState("");
  const [logLines, setLogLines] = useState<string[]>([]);
  // Prevent double-trigger of payment in strict mode
  const paymentStarted = useRef(false);

  const addLog = (msg: string) => {
    const ts = new Date().toISOString();
    setLogLines((prev) => [...prev, `[${ts}] ${msg}`]);
  };

  useEffect(() => {
    const id = params?.id as string;
    if (!id) return;
    const found = investmentStore.getById(id);
    if (found) {
      setIntent(found);
    } else {
      setError("Investment intent record not found.");
      setStep("error");
    }
  }, [params]);

  // ── Real Pi payment: create → approve (server) → complete (server) ──────────
  const startPayment = async () => {
    if (!intent) return;
    if (paymentStarted.current) return;
    paymentStarted.current = true;

    if (!window.Pi) {
      setError("Pi SDK not available. Please open the app inside Pi Browser.");
      setStep("error");
      return;
    }

    try {
      setStep("awaiting_payment");
      addLog("Initiating Pi Network payment dialog...");

      await new Promise<void>((resolve, reject) => {
        window.Pi.createPayment(
          {
            amount: GOVERNANCE_FEE,
            memo: `Governance intent: ${intent.id.slice(0, 16)}`,
            metadata: {
              intentId: intent.id,
              investorName: intent.investorName,
              domain: "investments.pi",
            },
          },
          {
            // ── Step A: Server-side approve ──────────────────────────────────
            onReadyForServerApproval: async (paymentId: string) => {
              try {
                setStep("approving");
                addLog(`Payment created — ID: ${paymentId}`);
                addLog("Sending approval to server...");

                const approveRes = await fetch("/api/payment/approve", {
                  method: "POST",
                  headers: { "Content-Type": "application/json" },
                  body: JSON.stringify({ paymentId }),
                });
                if (!approveRes.ok) {
                  const detail = await approveRes.json().catch(() => ({}));
                  throw new Error(detail?.error ?? `Approve failed: ${approveRes.status}`);
                }

                addLog("Server approval confirmed.");

                // Persist paymentId immediately so it survives any tab refresh
                investmentStore.updateStatus(intent.id, "pending", {
                  paymentId,
                  paymentStatus: "approved",
                  paymentAmount: GOVERNANCE_FEE,
                  signedAt: new Date().toISOString(),
                  walletAddress: userData?.username ?? undefined,
                });
              } catch (err) {
                addLog(`Approval error: ${err instanceof Error ? err.message : "unknown"}`);
                reject(err);
              }
            },

            // ── Step B: Server-side complete ─────────────────────────────────
            onReadyForServerCompletion: async (paymentId: string, txid: string) => {
              try {
                setStep("completing");
                addLog(`On-chain tx confirmed — txid: ${txid}`);
                addLog("Sending completion to server...");

                const completeRes = await fetch("/api/payment/complete", {
                  method: "POST",
                  headers: { "Content-Type": "application/json" },
                  body: JSON.stringify({
                    paymentId,
                    txid,
                    intentId: intent.id,
                    investorName: intent.investorName,
                    amount: GOVERNANCE_FEE,
                  }),
                });
                if (!completeRes.ok) {
                  const detail = await completeRes.json().catch(() => ({}));
                  throw new Error(detail?.error ?? `Complete failed: ${completeRes.status}`);
                }

                addLog("Server completion confirmed. Transaction saved to database.");

                // ── Step C: Generate evidence pack ────────────────────────────
                setStep("generating");
                addLog("Generating evidence pack...");

                const pack = evidencePackStore.create(intent.id, "approved");
                evidencePackStore.addLog(pack.id, `Pi payment completed`);
                evidencePackStore.addLog(pack.id, `Payment ID: ${paymentId}`);
                evidencePackStore.addLog(pack.id, `Transaction ID: ${txid}`);
                evidencePackStore.addLog(pack.id, `Amount: ${GOVERNANCE_FEE} Pi`);
                evidencePackStore.addLog(pack.id, `User: ${userData?.username ?? "unknown"}`);
                evidencePackStore.update(pack.id, {
                  paymentId,
                  txid,
                  paymentStatus: "completed",
                  paymentAmount: GOVERNANCE_FEE,
                });

                // Final intent update with full payment result
                investmentStore.updateStatus(intent.id, "approved", {
                  paymentId,
                  txid,
                  paymentStatus: "completed",
                  evidencePackId: pack.id,
                });

                setPaymentResult({
                  paymentId,
                  txid,
                  amount: GOVERNANCE_FEE,
                  status: "completed",
                });
                setEvidenceRefId(pack.referenceId);

                addLog("Evidence pack stored. Flow complete.");
                setStep("complete");
                resolve();
              } catch (err) {
                addLog(`Completion error: ${err instanceof Error ? err.message : "unknown"}`);
                reject(err);
              }
            },

            // ── Cancelled ───────────────────────────────────────────────────
            onCancel: (paymentId: string) => {
              addLog(`Payment cancelled — ID: ${paymentId}`);
              investmentStore.updateStatus(intent.id, "draft", {
                paymentStatus: "cancelled",
              });
              setError("Payment was cancelled. You can try again or return to the dashboard.");
              setStep("error");
              paymentStarted.current = false;
              reject(new Error("cancelled"));
            },

            // ── Error ────────────────────────────────────────────────────────
            onError: (err: Error) => {
              addLog(`Payment error: ${err.message}`);
              setError(`Payment failed: ${err.message}`);
              setStep("error");
              paymentStarted.current = false;
              reject(err);
            },
          }
        );
      });
    } catch (err) {
      if (err instanceof Error && err.message !== "cancelled") {
        setError(err.message || "An unexpected error occurred during the payment flow.");
        setStep("error");
      }
      paymentStarted.current = false;
    }
  };

  const handleCancel = () => {
    if (intent) investmentStore.delete(intent.id);
    router.push("/");
  };

  // ── Helpers ────────────────────────────────────────────────────────────────
  const stepIndex: Record<FlowStep, number> = {
    review: 0,
    awaiting_payment: 1,
    approving: 2,
    completing: 2,
    generating: 3,
    complete: 4,
    error: -1,
  };

  const progressSteps = [
    { label: "Review", index: 0 },
    { label: "Payment", index: 1 },
    { label: "Confirm", index: 2 },
    { label: "Evidence", index: 3 },
  ];

  const currentIndex = stepIndex[step];

  if (!intent && step !== "error") {
    return (
      <div className="min-h-screen bg-background">
        <AppNav />
        <main className="container mx-auto px-4 py-12 flex justify-center">
          <div className="text-center">
            <Loader2 className="h-8 w-8 animate-spin mx-auto mb-4 text-muted-foreground" />
            <p className="text-muted-foreground text-sm">Loading intent record...</p>
          </div>
        </main>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <AppNav />

      <main className="container mx-auto px-4 py-6 md:py-8 max-w-2xl">
        <Button
          variant="ghost"
          size="sm"
          onClick={() => router.push("/")}
          className="mb-4 gap-2"
          disabled={["awaiting_payment", "approving", "completing", "generating"].includes(step)}
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Dashboard
        </Button>

        <div className="mb-6">
          <h1 className="text-2xl md:text-3xl font-bold mb-1">
            {step === "complete" ? "Deal Executed" : "Execute Deal"}
          </h1>
          <p className="text-sm text-muted-foreground">
            {step === "complete"
              ? "Pi payment confirmed. paymentId and txid stored on-chain."
              : "Pay with Pi to execute this deal and receive on-chain confirmation."}
          </p>
        </div>

        {/* Progress bar */}
        <div className="flex items-center gap-0 mb-8">
          {progressSteps.map((s, i) => (
            <div key={s.label} className="flex items-center flex-1">
              <div className="flex flex-col items-center gap-1 flex-1">
                <div
                  className={`flex h-8 w-8 items-center justify-center rounded-full text-xs font-semibold transition-colors ${
                    step === "error" && i === currentIndex
                      ? "bg-destructive text-destructive-foreground"
                      : i < currentIndex
                      ? "bg-accent text-accent-foreground"
                      : i === currentIndex
                      ? "bg-primary text-primary-foreground"
                      : "bg-muted text-muted-foreground"
                  }`}
                >
                  {i < currentIndex ? <CheckCircle className="h-4 w-4" /> : i + 1}
                </div>
                <span className="text-[10px] text-muted-foreground font-medium">{s.label}</span>
              </div>
              {i < progressSteps.length - 1 && (
                <div
                  className={`h-0.5 flex-1 mb-4 transition-colors ${
                    i < currentIndex ? "bg-accent" : "bg-border"
                  }`}
                />
              )}
            </div>
          ))}
        </div>

        {/* Wallet not connected warning */}
        {!isAuthenticated && (
          <Alert className="mb-6" variant="destructive">
            <Wallet className="h-4 w-4" />
            <AlertTitle>Wallet not connected</AlertTitle>
            <AlertDescription className="flex flex-col gap-3">
              <span>You must connect your Pi wallet before proceeding.</span>
              <Button size="sm" variant="outline" className="w-fit gap-2" onClick={reinitialize}>
                <Wallet className="h-3.5 w-3.5" />
                Connect Wallet
              </Button>
            </AlertDescription>
          </Alert>
        )}

        {/* Error state */}
        {step === "error" && error && (
          <Alert variant="destructive" className="mb-6">
            <AlertCircle className="h-4 w-4" />
            <AlertTitle>Error</AlertTitle>
            <AlertDescription>{error}</AlertDescription>
          </Alert>
        )}

        {/* Success alert */}
        {step === "complete" && paymentResult && (
          <Alert className="mb-6 border-accent bg-accent/10">
            <CheckCircle className="h-4 w-4 text-accent" />
            <AlertTitle className="text-accent">Payment Confirmed on Pi Testnet</AlertTitle>
            <AlertDescription className="font-mono text-xs break-all space-y-1 mt-1">
              <div><span className="text-muted-foreground">Payment ID: </span>{paymentResult.paymentId}</div>
              <div><span className="text-muted-foreground">Txid: </span>{paymentResult.txid}</div>
              <div><span className="text-muted-foreground">Amount: </span>{paymentResult.amount} Pi</div>
            </AlertDescription>
          </Alert>
        )}

        {/* Intent summary */}
        {intent && (
          <Card className="mb-6">
            <CardHeader className="pb-3">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <CardTitle className="text-base">Deal Summary</CardTitle>
                  <CardDescription className="text-xs">Will be confirmed on-chain after payment</CardDescription>
                </div>
                <Badge variant="outline">{intent.status}</Badge>
              </div>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="grid grid-cols-2 gap-x-6 gap-y-2 text-sm">
                <div>
                  <p className="text-xs text-muted-foreground">Investor</p>
                  <p className="font-medium">{intent.investorName}</p>
                </div>
                <div>
                  <p className="text-xs text-muted-foreground">Declared Amount</p>
                  <p className="font-medium">{intent.amount}</p>
                </div>
                <div>
                  <p className="text-xs text-muted-foreground">Asset Type</p>
                  <p className="font-medium">{intent.assetType}</p>
                </div>
                <div>
                  <p className="text-xs text-muted-foreground">Risk Level</p>
                  <Badge
                    variant="outline"
                    className={
                      intent.riskLevel === "high"
                        ? "border-destructive text-destructive"
                        : intent.riskLevel === "medium"
                        ? "border-chart-3 text-chart-3"
                        : "border-accent text-accent"
                    }
                  >
                    {intent.riskLevel}
                  </Badge>
                </div>
              </div>
              {intent.intentDescription && (
                <div className="pt-1">
                  <p className="text-xs text-muted-foreground mb-0.5">Description</p>
                  <p className="text-sm">{intent.intentDescription}</p>
                </div>
              )}
            </CardContent>
          </Card>
        )}

        {/* Evidence pack summary — shown when complete */}
        {step === "complete" && evidenceRefId && (
          <Card className="mb-6 border-accent/50">
            <CardHeader className="pb-3">
              <CardTitle className="text-sm flex items-center gap-2 text-accent">
                <FileText className="h-4 w-4" />
                Evidence Pack Generated
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-2 text-sm">
              <div className="flex items-center justify-between py-1.5 border-b border-border">
                <span className="text-xs text-muted-foreground flex items-center gap-1.5">
                  <Hash className="h-3 w-3" />Reference ID
                </span>
                <code className="text-xs font-mono font-semibold text-accent">{evidenceRefId}</code>
              </div>
              <div className="flex items-center justify-between py-1.5 border-b border-border">
                <span className="text-xs text-muted-foreground flex items-center gap-1.5">
                  <CreditCard className="h-3 w-3" />Payment ID
                </span>
                <code className="text-xs font-mono truncate max-w-[160px]">{paymentResult?.paymentId}</code>
              </div>
              <div className="flex items-center justify-between py-1.5 border-b border-border">
                <span className="text-xs text-muted-foreground flex items-center gap-1.5">
                  <Hash className="h-3 w-3" />Transaction ID
                </span>
                <code className="text-xs font-mono truncate max-w-[160px]">{paymentResult?.txid}</code>
              </div>
              <div className="flex items-center justify-between py-1.5 border-b border-border">
                <span className="text-xs text-muted-foreground flex items-center gap-1.5">
                  <Shield className="h-3 w-3" />Status
                </span>
                <Badge className="bg-accent/20 text-accent border-accent/30 text-xs">Approved</Badge>
              </div>
              <div className="flex items-center justify-between py-1.5">
                <span className="text-xs text-muted-foreground flex items-center gap-1.5">
                  <Clock className="h-3 w-3" />Timestamp
                </span>
                <span className="text-xs">{new Date().toLocaleString()}</span>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Runtime log — shown while processing or after complete */}
        {logLines.length > 0 && (
          <Card className="mb-6 bg-muted/30">
            <CardHeader className="pb-2">
              <CardTitle className="text-xs font-mono text-muted-foreground">Runtime Log</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-0.5 max-h-40 overflow-y-auto">
                {logLines.map((line, i) => (
                  <p key={i} className="text-[11px] font-mono text-muted-foreground break-all leading-relaxed">
                    {line}
                  </p>
                ))}
              </div>
            </CardContent>
          </Card>
        )}

        {/* Action panel */}
        <Card className="bg-muted/20">
          <CardContent className="pt-6">
            {step === "review" && (
              <>
                  <div className="flex items-start gap-3 mb-5">
                  <Shield className="h-5 w-5 text-primary mt-0.5 flex-shrink-0" />
                  <div className="text-sm space-y-1">
                    <p className="font-medium">Pi Payment Required</p>
                    <p className="text-muted-foreground text-xs leading-relaxed">
                      Executing this deal requires a{" "}
                      <strong className="text-foreground">{GOVERNANCE_FEE} Pi</strong> Testnet payment.
                      The full Pi payment flow runs — create, server-approve, and complete —
                      producing a verifiable evidence pack with your{" "}
                      <strong className="text-foreground">paymentId</strong> and{" "}
                      <strong className="text-foreground">txid</strong>.
                    </p>
                  </div>
                </div>

                <Separator className="mb-5" />

                <div className="flex flex-col sm:flex-row gap-3">
                  <Button
                    variant="outline"
                    onClick={handleCancel}
                    className="sm:flex-1"
                    disabled={!isAuthenticated}
                  >
                    Cancel
                  </Button>
                  <Button
                    onClick={startPayment}
                    className="sm:flex-1 gap-2"
                    disabled={!isAuthenticated}
                  >
                    <Wallet className="h-4 w-4" />
                    {isAuthenticated ? "Pay & Execute Deal" : "Connect Wallet First"}
                  </Button>
                </div>
              </>
            )}

            {["awaiting_payment", "approving", "completing", "generating"].includes(step) && (
              <div className="text-center py-6 space-y-3">
                <Loader2 className="h-10 w-10 animate-spin mx-auto text-primary" />
                <p className="font-medium text-sm">
                  {step === "awaiting_payment" && "Waiting for Pi wallet confirmation..."}
                  {step === "approving" && "Approving payment on backend..."}
                  {step === "completing" && "Completing payment on-chain..."}
                  {step === "generating" && "Generating evidence pack..."}
                </p>
                <p className="text-xs text-muted-foreground">
                  Do not close this tab or navigate away.
                </p>
              </div>
            )}

            {step === "complete" && (
              <div className="flex flex-col gap-3">
                <Button
                  onClick={() => router.push(`/records/${intent?.id}`)}
                  className="gap-2"
                >
                  <FileText className="h-4 w-4" />
                  View Execution Record
                </Button>
                <Button
                  variant="outline"
                  onClick={() => router.push("/")}
                >
                  Back to Dashboard
                </Button>
              </div>
            )}

            {step === "error" && (
              <div className="flex flex-col gap-3">
                <Button
                  onClick={() => { setStep("review"); paymentStarted.current = false; setError(""); setLogLines([]); }}
                  variant="outline"
                >
                  Try Again
                </Button>
                <Button onClick={() => router.push("/")}>
                  Return to Dashboard
                </Button>
              </div>
            )}
          </CardContent>
        </Card>
      </main>
    </div>
  );
}
