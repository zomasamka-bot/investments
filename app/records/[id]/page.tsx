"use client";

import { useState } from "react";
import { useRouter, useParams } from "next/navigation";
import { AppNav } from "@/components/app-nav";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { useIntent, useEvidencePack } from "@/hooks/use-investment-sync";
import { ArrowLeft, FileText, Shield, Clock, CheckCircle, AlertCircle, Copy, Check, CreditCard, Hash } from "lucide-react";
import { Alert, AlertDescription } from "@/components/ui/alert";

export default function RecordDetailPage() {
  const router = useRouter();
  const params = useParams();
  const id = params?.id as string;
  
  // Unified state with cross-tab sync
  const record = useIntent(id);
  const evidencePack = useEvidencePack(id);
  
  const [copiedField, setCopiedField] = useState<string | null>(null);

  const copyToClipboard = async (text: string, field: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedField(field);
      setTimeout(() => setCopiedField(null), 2000);
    } catch (err) {
      console.error("Failed to copy:", err);
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case "approved":
        return "bg-accent text-accent-foreground border-accent";
      case "pending":
        return "bg-chart-3/20 text-chart-3 border-chart-3";
      case "rejected":
        return "bg-destructive/20 text-destructive border-destructive";
      default:
        return "bg-muted text-muted-foreground border-muted";
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case "approved":
        return <CheckCircle className="h-5 w-5 text-accent" />;
      case "pending":
        return <Clock className="h-5 w-5 text-chart-3" />;
      case "rejected":
        return <AlertCircle className="h-5 w-5 text-destructive" />;
      default:
        return <FileText className="h-5 w-5 text-muted-foreground" />;
    }
  };

  if (!record) {
    return (
      <div className="min-h-screen bg-background">
        <AppNav />
        <main className="container mx-auto px-4 py-12 text-center">
          <FileText className="h-12 w-12 mx-auto mb-4 text-muted-foreground opacity-50" />
          <p className="text-muted-foreground mb-4">Record not found</p>
          <Button onClick={() => router.push("/records")}>
            Back to Records
          </Button>
        </main>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <AppNav />
      
      <main className="container mx-auto px-4 py-6 md:py-8 max-w-4xl">
        <Button
          variant="ghost"
          size="sm"
          onClick={() => router.push("/records")}
          className="mb-4 gap-2"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Records
        </Button>

        {/* Status Banner */}
        <Alert className={`mb-6 ${getStatusColor(record.status)}`}>
          <div className="flex items-center gap-3">
            {getStatusIcon(record.status)}
            <div className="flex-1">
              <AlertDescription className="font-medium">
                {record.status === "approved" && "This investment intent has been approved"}
                {record.status === "pending" && "This investment intent is pending review"}
                {record.status === "rejected" && "This investment intent has been rejected"}
                {record.status === "draft" && "This investment intent is in draft status"}
              </AlertDescription>
            </div>
          </div>
        </Alert>

        {/* Record Header */}
        <Card className="mb-6">
          <CardHeader>
            <div className="flex items-start justify-between gap-4">
              <div>
                <CardTitle className="text-xl md:text-2xl mb-2">
                  {record.investorName}
                </CardTitle>
                <CardDescription className="text-sm">
                  Investment Execution Record
                </CardDescription>
              </div>
              <Badge variant="outline" className={getStatusColor(record.status)}>
                {record.status}
              </Badge>
            </div>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <h3 className="text-sm font-medium text-muted-foreground mb-2">Description</h3>
              <p className="text-sm leading-relaxed">{record.intentDescription}</p>
            </div>

            <Separator />

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <h3 className="text-sm font-medium text-muted-foreground mb-1">Deal Amount</h3>
                <p className="text-lg font-semibold">{record.amount}</p>
              </div>
              <div>
                <h3 className="text-sm font-medium text-muted-foreground mb-1">Asset Type</h3>
                <p className="text-lg font-semibold">{record.assetType}</p>
              </div>
              <div>
                <h3 className="text-sm font-medium text-muted-foreground mb-1">Risk Level</h3>
                <Badge variant="outline" className={
                  record.riskLevel === "high" ? "border-destructive text-destructive" :
                  record.riskLevel === "medium" ? "border-chart-3 text-chart-3" :
                  "border-accent text-accent"
                }>
                  {record.riskLevel} risk
                </Badge>
              </div>
              <div>
                <h3 className="text-sm font-medium text-muted-foreground mb-1">Created</h3>
                <p className="text-sm">{new Date(record.createdAt).toLocaleString()}</p>
              </div>
            </div>

            {record.signedAt && (
              <>
                <Separator />
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <h3 className="text-sm font-medium text-muted-foreground mb-1">Signed At</h3>
                    <p className="text-sm">{new Date(record.signedAt).toLocaleString()}</p>
                  </div>
                  {record.walletAddress && (
                    <div>
                      <h3 className="text-sm font-medium text-muted-foreground mb-1">Wallet</h3>
                      <p className="text-sm font-mono">{record.walletAddress}</p>
                    </div>
                  )}
                </div>
              </>
            )}

            {/* Pi Network Payment Verification */}
            {record.paymentId && (
              <>
                <Separator />
                <div>
                  <h3 className="text-sm font-medium text-foreground mb-3 flex items-center gap-2">
                    <CreditCard className="h-4 w-4 text-accent" />
                    Pi Network Payment Confirmation
                  </h3>
                  <div className="space-y-2 p-3 rounded-lg bg-accent/5 border border-accent/20">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs text-muted-foreground flex items-center gap-1.5">
                        <CreditCard className="h-3 w-3" />Payment ID
                      </span>
                      <div className="flex items-center gap-1.5">
                        <code className="text-xs font-mono text-foreground truncate max-w-[180px] sm:max-w-xs">
                          {record.paymentId}
                        </code>
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-6 w-6"
                          onClick={() => copyToClipboard(record.paymentId!, "paymentId")}
                        >
                          {copiedField === "paymentId" ? <Check className="h-3 w-3 text-accent" /> : <Copy className="h-3 w-3" />}
                        </Button>
                      </div>
                    </div>
                    {record.txid && (
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-xs text-muted-foreground flex items-center gap-1.5">
                          <Hash className="h-3 w-3" />Transaction ID
                        </span>
                        <div className="flex items-center gap-1.5">
                          <code className="text-xs font-mono text-foreground truncate max-w-[180px] sm:max-w-xs">
                            {record.txid}
                          </code>
                          <Button
                            variant="ghost"
                            size="icon"
                            className="h-6 w-6"
                            onClick={() => copyToClipboard(record.txid!, "txid")}
                          >
                            {copiedField === "txid" ? <Check className="h-3 w-3 text-accent" /> : <Copy className="h-3 w-3" />}
                          </Button>
                        </div>
                      </div>
                    )}
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs text-muted-foreground">Payment Status</span>
                      <Badge className="text-[10px] bg-accent/20 text-accent border-accent/30">
                        {record.paymentStatus ?? "confirmed"}
                      </Badge>
                    </div>
                    {record.paymentAmount !== undefined && (
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-xs text-muted-foreground">Amount Paid</span>
                        <span className="text-xs font-semibold font-mono">{record.paymentAmount} Pi</span>
                      </div>
                    )}
                  </div>
                </div>
              </>
            )}

            {record.notes && (
              <>
                <Separator />
                <div>
                  <h3 className="text-sm font-medium text-muted-foreground mb-2">Additional Notes</h3>
                  <p className="text-sm text-muted-foreground">{record.notes}</p>
                </div>
              </>
            )}
          </CardContent>
        </Card>

        {/* Evidence Pack */}
        {evidencePack && (
          <Card className="mb-6 border-accent">
            <CardHeader>
              <div className="flex items-center gap-2 mb-1">
                <Shield className="h-5 w-5 text-accent" />
                <CardTitle className="text-lg">Evidence Pack</CardTitle>
              </div>
              <CardDescription>
                Complete verifiable record with manifest, metadata, and runtime logs
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              {/* Reference ID */}
              <div className="flex items-center justify-between p-3 rounded-lg bg-accent/10 border border-accent/20">
                <div className="flex-1 min-w-0">
                  <p className="text-xs text-muted-foreground mb-1">Reference ID</p>
                  <code className="text-sm font-mono font-semibold text-accent">{evidencePack.referenceId}</code>
                </div>
                <Button
                  variant="ghost"
                  size="icon"
                  className="flex-shrink-0 ml-2"
                  onClick={() => copyToClipboard(evidencePack.referenceId, "refId")}
                >
                  {copiedField === "refId" ? (
                    <Check className="h-4 w-4 text-accent" />
                  ) : (
                    <Copy className="h-4 w-4" />
                  )}
                </Button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <p className="text-xs text-muted-foreground mb-1">Pack ID</p>
                  <code className="text-xs font-mono">{evidencePack.id}</code>
                </div>
                <div>
                  <p className="text-xs text-muted-foreground mb-1">Generated At</p>
                  <p className="text-xs">{new Date(evidencePack.timestamp).toLocaleString()}</p>
                </div>
              </div>

              {/* Payment verification fields inside evidence pack */}
              {evidencePack.paymentId && (
                <div className="grid grid-cols-1 gap-2">
                  <div className="flex items-center justify-between p-2 rounded bg-accent/10 border border-accent/20">
                    <span className="text-xs text-muted-foreground flex items-center gap-1.5">
                      <CreditCard className="h-3 w-3" />Payment ID
                    </span>
                    <div className="flex items-center gap-1">
                      <code className="text-xs font-mono truncate max-w-[140px] sm:max-w-xs">{evidencePack.paymentId}</code>
                      <Button variant="ghost" size="icon" className="h-6 w-6" onClick={() => copyToClipboard(evidencePack.paymentId!, "ep-paymentId")}>
                        {copiedField === "ep-paymentId" ? <Check className="h-3 w-3 text-accent" /> : <Copy className="h-3 w-3" />}
                      </Button>
                    </div>
                  </div>
                  {evidencePack.txid && (
                    <div className="flex items-center justify-between p-2 rounded bg-accent/10 border border-accent/20">
                      <span className="text-xs text-muted-foreground flex items-center gap-1.5">
                        <Hash className="h-3 w-3" />Txid
                      </span>
                      <div className="flex items-center gap-1">
                        <code className="text-xs font-mono truncate max-w-[140px] sm:max-w-xs">{evidencePack.txid}</code>
                        <Button variant="ghost" size="icon" className="h-6 w-6" onClick={() => copyToClipboard(evidencePack.txid!, "ep-txid")}>
                          {copiedField === "ep-txid" ? <Check className="h-3 w-3 text-accent" /> : <Copy className="h-3 w-3" />}
                        </Button>
                      </div>
                    </div>
                  )}
                </div>
              )}

              {evidencePack.walletSignature && (
                <div className="flex items-start justify-between p-3 rounded-lg bg-muted">
                  <div className="flex-1 min-w-0">
                    <p className="text-xs text-muted-foreground mb-1">Wallet Signature</p>
                    <code className="text-xs font-mono break-all">{evidencePack.walletSignature}</code>
                  </div>
                  <Button
                    variant="ghost"
                    size="icon"
                    className="flex-shrink-0 ml-2"
                    onClick={() => copyToClipboard(evidencePack.walletSignature || "", "signature")}
                  >
                    {copiedField === "signature" ? (
                      <Check className="h-4 w-4 text-accent" />
                    ) : (
                      <Copy className="h-4 w-4" />
                    )}
                  </Button>
                </div>
              )}

              <Separator />

              {/* Manifest */}
              <div>
                <h3 className="text-sm font-medium mb-3 flex items-center gap-2">
                  <FileText className="h-4 w-4" />
                  Manifest Metadata
                </h3>
                <div className="space-y-2 p-3 rounded-lg bg-muted/50 border border-border">
                  <div className="grid grid-cols-2 gap-2 text-xs">
                    <div>
                      <span className="text-muted-foreground">App Name:</span>
                      <p className="font-mono font-medium">{evidencePack.manifest?.appName || "N/A"}</p>
                    </div>
                    <div>
                      <span className="text-muted-foreground">Version:</span>
                      <p className="font-mono font-medium">{evidencePack.manifest?.appVersion || "N/A"}</p>
                    </div>
                    <div>
                      <span className="text-muted-foreground">Platform:</span>
                      <p className="font-mono font-medium">{evidencePack.manifest?.platform || "N/A"}</p>
                    </div>
                    <div>
                      <span className="text-muted-foreground">Domain:</span>
                      <p className="font-mono font-medium">{evidencePack.manifest?.domain || "N/A"}</p>
                    </div>
                    <div>
                      <span className="text-muted-foreground">Intent Type:</span>
                      <p className="font-mono font-medium">{evidencePack.manifest?.intentType || "N/A"}</p>
                    </div>
                    <div>
                      <span className="text-muted-foreground">Environment:</span>
                      <p className="font-mono font-medium">{evidencePack.metadata?.environment || "N/A"}</p>
                    </div>
                  </div>
                </div>
              </div>

              <Separator />

              {/* Runtime Log */}
              <div>
                <h3 className="text-sm font-medium mb-3 flex items-center gap-2">
                  <FileText className="h-4 w-4" />
                  Runtime Log
                </h3>
                <div className="space-y-1 max-h-64 overflow-y-auto p-3 rounded-lg bg-muted/30 border border-border">
                  {evidencePack.runtimeLog.map((log, index) => (
                    <div key={index} className="flex items-start gap-2 text-xs font-mono">
                      <span className="flex-shrink-0 text-muted-foreground/60 select-none">
                        {String(index + 1).padStart(2, "0")}
                      </span>
                      <code className="flex-1 text-muted-foreground break-all">
                        {log}
                      </code>
                    </div>
                  ))}
                </div>
              </div>

              {/* Execution proof footer */}
              <div className="p-3 rounded-lg bg-accent/5 border border-accent/20">
                <p className="text-xs text-muted-foreground">
                  <strong className="text-foreground">Execution Proof:</strong> This evidence pack is the verifiable
                  on-chain record of this deal. The paymentId and txid above
                  can be verified directly on the Pi Testnet blockchain.
                </p>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Actions */}
        <Card className="bg-muted/30">
          <CardContent className="pt-6">
            <div className="flex flex-col sm:flex-row gap-3">
              <Button
                variant="outline"
                onClick={() => router.push("/records")}
                className="sm:flex-1"
              >
                Back to All Records
              </Button>
              {record.status === "draft" && (
                <Button
                  onClick={() => router.push(`/approve/${record.id}`)}
                  className="sm:flex-1 gap-2"
                >
                  <Shield className="h-4 w-4" />
                  Complete Approval
                </Button>
              )}
            </div>
          </CardContent>
        </Card>
      </main>
    </div>
  );
}
