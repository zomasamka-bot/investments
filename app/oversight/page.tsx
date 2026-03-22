"use client";

import { useMemo } from "react";
import { AppNav } from "@/components/app-nav";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { useInvestmentSync } from "@/hooks/use-investment-sync";
import { BarChart3, TrendingUp, Shield, FileText, AlertCircle, CheckCircle, Clock, PieChart } from "lucide-react";
import { Progress } from "@/components/ui/progress";

export default function OversightPage() {
  const { intents, evidencePacks } = useInvestmentSync(); // Unified state with cross-tab sync
  
  const stats = useMemo(() => {
    const totalAmount = intents.reduce((sum, record) => {
      const amount = parseFloat(record.amount.replace(/[^\d.-]/g, "")) || 0;
      return sum + amount;
    }, 0);

    return {
      total: intents.length,
      approved: intents.filter((r) => r.status === "approved").length,
      pending: intents.filter((r) => r.status === "pending").length,
      rejected: intents.filter((r) => r.status === "rejected").length,
      draft: intents.filter((r) => r.status === "draft").length,
      totalAmount,
      evidencePacks: evidencePacks.length,
    };
  }, [intents, evidencePacks]);

  const riskDistribution = useMemo(() => ({
    low: intents.filter((r) => r.riskLevel === "low").length,
    medium: intents.filter((r) => r.riskLevel === "medium").length,
    high: intents.filter((r) => r.riskLevel === "high").length,
  }), [intents]);

  const recentActivity = useMemo(() => 
    intents
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
      .slice(0, 5),
    [intents]
  );

  const getApprovalRate = () => {
    if (stats.total === 0) return 0;
    const processed = stats.approved + stats.rejected;
    if (processed === 0) return 0;
    return Math.round((stats.approved / processed) * 100);
  };

  const getPendingRate = () => {
    if (stats.total === 0) return 0;
    return Math.round((stats.pending / stats.total) * 100);
  };

  return (
    <div className="min-h-screen bg-background">
      <AppNav />
      
      <main className="container mx-auto px-4 py-6 md:py-8">
        <div className="mb-6 md:mb-8">
          <div className="flex items-center gap-2 mb-3">
            <Shield className="h-6 w-6 text-primary" />
            <h1 className="text-2xl md:text-3xl font-bold">Oversight & Reporting</h1>
          </div>
          <p className="text-muted-foreground text-sm md:text-base">
            Live execution metrics and on-chain deal tracking across the Pi Network
          </p>
        </div>

        {/* Key Metrics */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
          <Card>
            <CardHeader className="pb-3">
              <CardDescription className="flex items-center gap-2 text-xs">
                <FileText className="h-3.5 w-3.5" />
                Total Deals
              </CardDescription>
              <CardTitle className="text-3xl font-bold">
                {stats.total}
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-xs text-muted-foreground">
                All executed deals
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-3">
              <CardDescription className="flex items-center gap-2 text-xs">
                <CheckCircle className="h-3.5 w-3.5" />
                Approved
              </CardDescription>
              <CardTitle className="text-3xl font-bold text-accent">
                {stats.approved}
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-xs text-muted-foreground">
                {getApprovalRate()}% approval rate
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-3">
              <CardDescription className="flex items-center gap-2 text-xs">
                <Clock className="h-3.5 w-3.5" />
                Pending Review
              </CardDescription>
              <CardTitle className="text-3xl font-bold text-chart-3">
                {stats.pending}
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-xs text-muted-foreground">
                {getPendingRate()}% pending
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-3">
              <CardDescription className="flex items-center gap-2 text-xs">
                <Shield className="h-3.5 w-3.5" />
                Evidence Packs
              </CardDescription>
              <CardTitle className="text-3xl font-bold text-primary">
                {stats.evidencePacks}
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-xs text-muted-foreground">
                Verified records
              </p>
            </CardContent>
          </Card>
        </div>

        {/* Status Breakdown */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-base">
                <BarChart3 className="h-4 w-4" />
                Status Distribution
              </CardTitle>
              <CardDescription>Current state of all records</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <div className="flex items-center justify-between mb-2">
                  <span className="text-sm font-medium">Approved</span>
                  <span className="text-sm text-muted-foreground">{stats.approved} records</span>
                </div>
                <Progress value={(stats.approved / Math.max(stats.total, 1)) * 100} className="h-2 bg-muted [&>div]:bg-accent" />
              </div>
              <div>
                <div className="flex items-center justify-between mb-2">
                  <span className="text-sm font-medium">Pending</span>
                  <span className="text-sm text-muted-foreground">{stats.pending} records</span>
                </div>
                <Progress value={(stats.pending / Math.max(stats.total, 1)) * 100} className="h-2 bg-muted [&>div]:bg-chart-3" />
              </div>
              <div>
                <div className="flex items-center justify-between mb-2">
                  <span className="text-sm font-medium">Rejected</span>
                  <span className="text-sm text-muted-foreground">{stats.rejected} records</span>
                </div>
                <Progress value={(stats.rejected / Math.max(stats.total, 1)) * 100} className="h-2 bg-muted [&>div]:bg-destructive" />
              </div>
              <div>
                <div className="flex items-center justify-between mb-2">
                  <span className="text-sm font-medium">Draft</span>
                  <span className="text-sm text-muted-foreground">{stats.draft} records</span>
                </div>
                <Progress value={(stats.draft / Math.max(stats.total, 1)) * 100} className="h-2 bg-muted [&>div]:bg-muted-foreground" />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-base">
                <PieChart className="h-4 w-4" />
                Risk Assessment
              </CardTitle>
              <CardDescription>Portfolio risk distribution</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <div className="flex items-center justify-between mb-2">
                  <span className="text-sm font-medium">Low Risk</span>
                  <span className="text-sm text-muted-foreground">{riskDistribution.low} records</span>
                </div>
                <Progress value={(riskDistribution.low / Math.max(stats.total, 1)) * 100} className="h-2 bg-muted [&>div]:bg-accent" />
              </div>
              <div>
                <div className="flex items-center justify-between mb-2">
                  <span className="text-sm font-medium">Medium Risk</span>
                  <span className="text-sm text-muted-foreground">{riskDistribution.medium} records</span>
                </div>
                <Progress value={(riskDistribution.medium / Math.max(stats.total, 1)) * 100} className="h-2 bg-muted [&>div]:bg-chart-3" />
              </div>
              <div>
                <div className="flex items-center justify-between mb-2">
                  <span className="text-sm font-medium">High Risk</span>
                  <span className="text-sm text-muted-foreground">{riskDistribution.high} records</span>
                </div>
                <Progress value={(riskDistribution.high / Math.max(stats.total, 1)) * 100} className="h-2 bg-muted [&>div]:bg-destructive" />
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Recent Activity */}
        <Card className="mb-6">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-base">
              <TrendingUp className="h-4 w-4" />
              Recent Activity
            </CardTitle>
            <CardDescription>Latest investment intent records</CardDescription>
          </CardHeader>
          <CardContent>
            {recentActivity.length === 0 ? (
              <div className="text-center py-8">
                <AlertCircle className="h-10 w-10 mx-auto mb-3 text-muted-foreground opacity-50" />
                <p className="text-sm text-muted-foreground">No activity to display</p>
              </div>
            ) : (
              <div className="space-y-3">
                {recentActivity.map((record) => (
                  <div key={record.id} className="flex items-center justify-between p-3 rounded-lg border border-border hover:bg-muted/50 transition-colors">
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-1">
                        <p className="font-medium text-sm truncate">{record.investorName}</p>
                        <Badge variant="outline" className="text-xs">
                          {record.status}
                        </Badge>
                      </div>
                      <p className="text-xs text-muted-foreground truncate">
                        {record.amount} • {record.assetType}
                      </p>
                    </div>
                    <div className="text-xs text-muted-foreground ml-4">
                      {new Date(record.createdAt).toLocaleDateString()}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        {/* On-chain verification note */}
        <Card className="border-accent/20 bg-accent/5">
          <CardContent className="pt-6">
            <div className="flex items-start gap-3">
              <Shield className="h-5 w-5 text-accent mt-0.5 flex-shrink-0" />
              <div className="text-sm space-y-2">
                <p className="font-medium text-foreground">On-chain Verification</p>
                <ul className="text-muted-foreground space-y-1 text-xs">
                  <li>• Each executed deal has a unique paymentId and txid</li>
                  <li>• Evidence packs provide verifiable on-chain audit trails</li>
                  <li>• All payments run through the full Pi Network payment flow</li>
                  <li>• Testnet executions are confirmed via Pi Testnet blockchain</li>
                </ul>
              </div>
            </div>
          </CardContent>
        </Card>
      </main>
    </div>
  );
}
