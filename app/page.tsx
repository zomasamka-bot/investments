"use client";

import { useRouter } from "next/navigation";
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
import { APP_MANIFEST } from "@/lib/investment-store";
import { useInvestmentSync } from "@/hooks/use-investment-sync";
import { usePiAuth } from "@/contexts/pi-auth-context";
import { ConnectWalletScreen } from "@/components/auth-loading-screen";
import {
  ArrowRight,
  Zap,
  TrendingUp,
  Shield,
  PlusCircle,
  Globe,
  CreditCard,
  Hash,
  CheckCircle2,
  Clock,
  Wallet,
} from "lucide-react";

export default function HomePage() {
  const router = useRouter();
  const { userData, isAuthenticated, reinitialize } = usePiAuth();
  const { intents } = useInvestmentSync();

  // If no wallet connected, show the connect screen
  if (!isAuthenticated) {
    return <ConnectWalletScreen />;
  }

  const recentDeals = intents.slice(-3).reverse();
  const stats = {
    total: intents.length,
    executed: intents.filter((i) => i.paymentStatus === "completed").length,
    pending: intents.filter(
      (i) => i.status === "pending" || i.paymentStatus === "approved"
    ).length,
    totalPi: intents
      .filter((i) => i.paymentAmount !== undefined)
      .reduce((s, i) => s + (i.paymentAmount ?? 0), 0),
  };

  const getStatusStyle = (status: string, paymentStatus?: string) => {
    if (paymentStatus === "completed")
      return "bg-accent/20 text-accent border-accent/40";
    if (status === "pending" || paymentStatus === "approved")
      return "bg-chart-3/20 text-chart-3 border-chart-3/40";
    if (status === "rejected" || paymentStatus === "cancelled")
      return "bg-destructive/20 text-destructive border-destructive/40";
    return "bg-muted text-muted-foreground border-muted-foreground/30";
  };

  const getStatusLabel = (status: string, paymentStatus?: string) => {
    if (paymentStatus === "completed") return "Executed";
    if (paymentStatus === "approved") return "Approving";
    if (paymentStatus === "cancelled") return "Cancelled";
    return status.charAt(0).toUpperCase() + status.slice(1);
  };

  return (
    <div className="min-h-screen bg-background">
      <AppNav />

      <main className="container mx-auto px-4 py-6 md:py-8">
        {/* Hero */}
        <div className="mb-8 md:mb-10">
          <div className="flex items-center gap-2 mb-3">
            <div className="h-1.5 w-1.5 rounded-full bg-accent animate-pulse" />
            <span className="text-xs font-medium text-muted-foreground uppercase tracking-widest">
              Pi Network · Testnet
            </span>
          </div>
          <h1 className="text-3xl md:text-5xl font-bold mb-3 text-balance leading-tight">
            Investment Execution
          </h1>
          <div className="flex items-center gap-2 mb-4">
            <Badge
              variant="outline"
              className="gap-1.5 px-2.5 py-1 text-xs font-mono"
            >
              <Globe className="h-3 w-3" />
              {APP_MANIFEST.domain}
            </Badge>
            <Badge variant="outline" className="gap-1.5 px-2.5 py-1 text-xs">
              <Zap className="h-3 w-3 text-accent" />
              Live Payments
            </Badge>
          </div>
          <p className="text-base md:text-lg text-muted-foreground max-w-2xl text-balance leading-relaxed">
            Create a deal, pay with Pi, and receive a verifiable on-chain
            record with paymentId and txid — all in one flow.
          </p>
        </div>

        {/* Wallet / User welcome */}
        <Card className="mb-6 border-primary/20 bg-primary/5">
          <CardContent className="pt-5 pb-4">
            <div className="flex items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <div className="h-10 w-10 rounded-full bg-primary/20 flex items-center justify-center flex-shrink-0">
                  <Wallet className="h-5 w-5 text-primary" />
                </div>
                <div>
                  <p className="font-semibold text-foreground leading-tight">
                    {userData?.username ?? "Pioneer"}
                  </p>
                  <p className="text-xs text-muted-foreground mt-0.5 font-mono">
                    {userData?.id?.slice(0, 16)}…
                  </p>
                </div>
              </div>
              <Button
                onClick={() => router.push("/create")}
                size="sm"
                className="gap-2 flex-shrink-0"
              >
                <PlusCircle className="h-4 w-4" />
                New Deal
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* Stats */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-8">
          <Card>
            <CardHeader className="pb-2 pt-4 px-4">
              <CardDescription className="text-xs flex items-center gap-1.5">
                <TrendingUp className="h-3.5 w-3.5" />
                Total Deals
              </CardDescription>
              <CardTitle className="text-3xl font-bold">{stats.total}</CardTitle>
            </CardHeader>
          </Card>
          <Card>
            <CardHeader className="pb-2 pt-4 px-4">
              <CardDescription className="text-xs flex items-center gap-1.5">
                <CheckCircle2 className="h-3.5 w-3.5" />
                Executed
              </CardDescription>
              <CardTitle className="text-3xl font-bold text-accent">
                {stats.executed}
              </CardTitle>
            </CardHeader>
          </Card>
          <Card>
            <CardHeader className="pb-2 pt-4 px-4">
              <CardDescription className="text-xs flex items-center gap-1.5">
                <Clock className="h-3.5 w-3.5" />
                In Progress
              </CardDescription>
              <CardTitle className="text-3xl font-bold text-chart-3">
                {stats.pending}
              </CardTitle>
            </CardHeader>
          </Card>
          <Card>
            <CardHeader className="pb-2 pt-4 px-4">
              <CardDescription className="text-xs flex items-center gap-1.5">
                <CreditCard className="h-3.5 w-3.5" />
                Total Pi
              </CardDescription>
              <CardTitle className="text-3xl font-bold text-primary">
                {stats.totalPi.toFixed(3)}
              </CardTitle>
            </CardHeader>
          </Card>
        </div>

        {/* Recent deals */}
        <div className="space-y-4 mb-8">
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-semibold">Recent Deals</h2>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => router.push("/records")}
            >
              View All
              <ArrowRight className="ml-2 h-4 w-4" />
            </Button>
          </div>

          {recentDeals.length === 0 ? (
            <Card>
              <CardContent className="text-center py-14">
                <Zap className="h-12 w-12 mx-auto mb-4 text-muted-foreground opacity-40" />
                <p className="text-muted-foreground mb-5 text-sm">
                  No deals executed yet
                </p>
                <Button
                  onClick={() => router.push("/create")}
                  className="gap-2"
                >
                  <PlusCircle className="h-4 w-4" />
                  Execute Your First Deal
                </Button>
              </CardContent>
            </Card>
          ) : (
            <div className="space-y-3">
              {recentDeals.map((deal) => (
                <Card
                  key={deal.id}
                  className="hover:border-primary/50 transition-colors cursor-pointer"
                  onClick={() => router.push(`/records/${deal.id}`)}
                >
                  <CardContent className="pt-5 pb-4">
                    <div className="flex items-start justify-between gap-3 mb-2">
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 mb-1 flex-wrap">
                          <p className="font-semibold text-sm truncate">
                            {deal.investorName}
                          </p>
                          <Badge
                            variant="outline"
                            className={`text-[10px] h-5 ${getStatusStyle(deal.status, deal.paymentStatus)}`}
                          >
                            {getStatusLabel(deal.status, deal.paymentStatus)}
                          </Badge>
                          {deal.paymentStatus === "completed" && (
                            <Badge
                              variant="outline"
                              className="text-[10px] h-5 text-accent border-accent/40 gap-1"
                            >
                              <Shield className="h-2.5 w-2.5" />
                              On-chain
                            </Badge>
                          )}
                        </div>
                        <p className="text-xs text-muted-foreground line-clamp-1">
                          {deal.intentDescription}
                        </p>
                      </div>
                      {deal.paymentAmount !== undefined && (
                        <span className="text-sm font-bold font-mono text-foreground flex-shrink-0">
                          {deal.paymentAmount} Pi
                        </span>
                      )}
                    </div>

                    {/* On-chain proof — shown immediately after execution */}
                    {deal.paymentId && (
                      <div className="mt-2 pt-2 border-t border-border space-y-1">
                        <p className="text-[11px] font-mono text-muted-foreground flex items-center gap-1.5">
                          <CreditCard className="h-2.5 w-2.5 flex-shrink-0" />
                          <span className="text-foreground/40 mr-0.5">Payment ID</span>
                          <span className="truncate">{deal.paymentId}</span>
                        </p>
                        {deal.txid && (
                          <p className="text-[11px] font-mono text-muted-foreground flex items-center gap-1.5">
                            <Hash className="h-2.5 w-2.5 flex-shrink-0" />
                            <span className="text-foreground/40 mr-0.5">Txid</span>
                            <span className="truncate">{deal.txid}</span>
                          </p>
                        )}
                      </div>
                    )}

                    <div className="flex items-center justify-between text-xs text-muted-foreground mt-2">
                      <span>{deal.assetType}</span>
                      <span>
                        {new Date(deal.createdAt).toLocaleDateString()}
                      </span>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </div>

        {/* Flow steps */}
        <Card className="border-border mb-6">
          <CardHeader className="pb-3">
            <CardTitle className="text-base">Execution Flow</CardTitle>
            <CardDescription>
              Four steps from deal creation to on-chain confirmation
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="flex flex-col sm:flex-row items-start sm:items-center gap-3 sm:gap-2">
              {[
                { n: "1", label: "Create Deal" },
                { n: "2", label: "Pi Payment" },
                { n: "3", label: "On-chain Confirm" },
                { n: "4", label: "paymentId + txid" },
              ].map((s, i, arr) => (
                <div key={s.n} className="flex items-center gap-2 flex-1">
                  <div className="flex items-center gap-2 text-sm">
                    <div
                      className={`flex h-6 w-6 items-center justify-center rounded-full text-xs font-semibold flex-shrink-0 ${
                        i === arr.length - 1
                          ? "bg-accent text-accent-foreground"
                          : "bg-primary text-primary-foreground"
                      }`}
                    >
                      {s.n}
                    </div>
                    <span className="text-sm">{s.label}</span>
                  </div>
                  {i < arr.length - 1 && (
                    <ArrowRight className="h-3.5 w-3.5 text-muted-foreground hidden sm:block ml-1" />
                  )}
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* System info — no compliance/disclaimer card */}
        <Card className="border-accent/30 bg-accent/5">
          <CardHeader className="pb-3">
            <CardTitle className="text-sm flex items-center gap-2">
              <Globe className="h-4 w-4 text-accent" />
              System
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 gap-x-6 gap-y-2 text-xs">
              <div className="flex justify-between">
                <span className="text-muted-foreground">App</span>
                <span className="font-medium">{APP_MANIFEST.name}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Domain</span>
                <span className="font-mono font-medium">
                  {APP_MANIFEST.domain}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Version</span>
                <span className="font-medium">{APP_MANIFEST.version}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Network</span>
                <span className="font-medium text-accent">Testnet</span>
              </div>
            </div>
          </CardContent>
        </Card>
      </main>
    </div>
  );
}
