"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { AppNav } from "@/components/app-nav";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { type InvestmentIntent, type InvestmentIntentStatus } from "@/lib/investment-store";
import { useInvestmentSync } from "@/hooks/use-investment-sync";
import { FileText, Search, Filter, ChevronRight, PlusCircle } from "lucide-react";
import { useSearchParams } from "next/navigation";
import { Suspense } from "react";
import Loading from "./loading";

export default function RecordsPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { intents } = useInvestmentSync(); // Unified state with cross-tab sync
  const [filteredRecords, setFilteredRecords] = useState<InvestmentIntent[]>([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("all");
  
  const allRecords = intents.sort((a, b) => 
    new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
  );

  useEffect(() => {
    let filtered = allRecords;

    // Apply search filter
    if (searchQuery.trim()) {
      filtered = filtered.filter((record) =>
        record.investorName.toLowerCase().includes(searchQuery.toLowerCase()) ||
        record.intentDescription.toLowerCase().includes(searchQuery.toLowerCase()) ||
        record.assetType.toLowerCase().includes(searchQuery.toLowerCase())
      );
    }

    // Apply status filter
    if (statusFilter !== "all") {
      filtered = filtered.filter((record) => record.status === statusFilter);
    }

    setFilteredRecords(filtered);
  }, [searchQuery, statusFilter, allRecords]);

  const getStatusColor = (status: InvestmentIntentStatus) => {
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

  const getRiskColor = (risk: string) => {
    switch (risk) {
      case "high":
        return "border-destructive text-destructive";
      case "medium":
        return "border-chart-3 text-chart-3";
      default:
        return "border-accent text-accent";
    }
  };

  return (
    <div className="min-h-screen bg-background">
      <AppNav />
      
      <main className="container mx-auto px-4 py-6 md:py-8">
        <div className="mb-6 md:mb-8">
          <div className="flex items-center justify-between mb-3">
            <h1 className="text-2xl md:text-3xl font-bold">My Investment Records</h1>
            <Button onClick={() => router.push("/create")} size="sm" className="gap-2">
              <PlusCircle className="h-4 w-4" />
              <span className="hidden sm:inline">New Intent</span>
            </Button>
          </div>
          <p className="text-muted-foreground text-sm md:text-base">
            View and manage all your investment intent records
          </p>
        </div>

        {/* Filters */}
        <Card className="mb-6">
          <CardContent className="pt-6">
            <div className="flex flex-col sm:flex-row gap-3">
              <div className="flex-1 relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="Search by name, description, or asset..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-10"
                />
              </div>
              <div className="sm:w-48">
                <Select value={statusFilter} onValueChange={setStatusFilter}>
                  <SelectTrigger>
                    <Filter className="h-4 w-4 mr-2" />
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Status</SelectItem>
                    <SelectItem value="draft">Draft</SelectItem>
                    <SelectItem value="pending">Pending</SelectItem>
                    <SelectItem value="approved">Approved</SelectItem>
                    <SelectItem value="rejected">Rejected</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Records List */}
        <Suspense fallback={<Loading />}>
          {filteredRecords.length === 0 ? (
            <Card>
              <CardContent className="pt-6 text-center py-12">
                <FileText className="h-12 w-12 mx-auto mb-4 text-muted-foreground opacity-50" />
                <p className="text-muted-foreground mb-4">
                  {searchQuery || statusFilter !== "all" 
                    ? "No records match your filters" 
                    : "No investment intent records yet"}
                </p>
                {!searchQuery && statusFilter === "all" && (
                  <Button onClick={() => router.push("/create")} className="gap-2">
                    <PlusCircle className="h-4 w-4" />
                    Create Your First Intent
                  </Button>
                )}
              </CardContent>
            </Card>
          ) : (
            <div className="space-y-3">
              {filteredRecords.map((record) => (
                <Card 
                  key={record.id} 
                  className="hover:border-primary/50 transition-colors cursor-pointer"
                  onClick={() => router.push(`/records/${record.id}`)}
                >
                  <CardContent className="pt-6">
                    <div className="flex items-start justify-between gap-4 mb-4">
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 mb-2 flex-wrap">
                          <h3 className="font-semibold truncate">{record.investorName}</h3>
                          <Badge variant="outline" className={getStatusColor(record.status)}>
                            {record.status}
                          </Badge>
                          <Badge variant="outline" className={getRiskColor(record.riskLevel)}>
                            {record.riskLevel} risk
                          </Badge>
                        </div>
                        <p className="text-sm text-muted-foreground line-clamp-2 mb-3">
                          {record.intentDescription}
                        </p>
                        <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-xs text-muted-foreground">
                          <span className="flex items-center gap-1">
                            <span className="font-medium">Amount:</span>
                            {record.amount}
                          </span>
                          <span className="flex items-center gap-1">
                            <span className="font-medium">Asset:</span>
                            {record.assetType}
                          </span>
                          <span className="flex items-center gap-1">
                            <span className="font-medium">Created:</span>
                            {new Date(record.createdAt).toLocaleDateString()}
                          </span>
                          {record.signedAt && (
                            <span className="flex items-center gap-1">
                              <span className="font-medium">Signed:</span>
                              {new Date(record.signedAt).toLocaleDateString()}
                            </span>
                          )}
                        </div>
                      </div>
                      <ChevronRight className="h-5 w-5 text-muted-foreground flex-shrink-0" />
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </Suspense>

        {/* Summary Stats */}
        {allRecords.length > 0 && (
          <Card className="mt-6 bg-muted/30">
            <CardHeader>
              <CardTitle className="text-base">Summary</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                <div>
                  <p className="text-2xl font-bold">{allRecords.length}</p>
                  <p className="text-xs text-muted-foreground">Total Records</p>
                </div>
                <div>
                  <p className="text-2xl font-bold text-chart-3">
                    {allRecords.filter((r) => r.status === "pending").length}
                  </p>
                  <p className="text-xs text-muted-foreground">Pending</p>
                </div>
                <div>
                  <p className="text-2xl font-bold text-accent">
                    {allRecords.filter((r) => r.status === "approved").length}
                  </p>
                  <p className="text-xs text-muted-foreground">Approved</p>
                </div>
                <div>
                  <p className="text-2xl font-bold text-destructive">
                    {allRecords.filter((r) => r.status === "rejected").length}
                  </p>
                  <p className="text-xs text-muted-foreground">Rejected</p>
                </div>
              </div>
            </CardContent>
          </Card>
        )}
      </main>
    </div>
  );
}
