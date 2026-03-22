"use client";

import React, { useState } from "react";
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
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { investmentStore } from "@/lib/investment-store";
import { usePiAuth } from "@/contexts/pi-auth-context";
import { ArrowLeft, ArrowRight, AlertCircle, Wallet } from "lucide-react";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { ConnectWalletScreen } from "@/components/auth-loading-screen";

export default function CreateDealPage() {
  const router = useRouter();
  const { userData, isAuthenticated } = usePiAuth();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState("");

  const [formData, setFormData] = useState({
    investorName: userData?.username || "",
    intentDescription: "",
    amount: "",
    assetType: "",
    riskLevel: "medium" as "low" | "medium" | "high",
    notes: "",
  });

  if (!isAuthenticated) return <ConnectWalletScreen />;

  const handleInputChange = (field: string, value: string) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
    setError("");
  };

  const validateForm = (): boolean => {
    if (!formData.investorName.trim()) {
      setError("Investor name is required");
      return false;
    }
    if (!formData.intentDescription.trim()) {
      setError("Deal description is required");
      return false;
    }
    if (!formData.amount.trim()) {
      setError("Amount is required");
      return false;
    }
    if (!formData.assetType.trim()) {
      setError("Asset type is required");
      return false;
    }
    return true;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validateForm()) return;

    setIsSubmitting(true);
    setError("");

    try {
      const deal = investmentStore.create({
        investorName: formData.investorName,
        intentDescription: formData.intentDescription,
        amount: formData.amount,
        assetType: formData.assetType,
        riskLevel: formData.riskLevel,
        notes: formData.notes || undefined,
      });

      router.push(`/approve/${deal.id}`);
    } catch {
      setError("Failed to create deal. Please try again.");
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-background">
      <AppNav />

      <main className="container mx-auto px-4 py-6 md:py-8 max-w-3xl">
        <Button
          variant="ghost"
          size="sm"
          onClick={() => router.push("/")}
          className="mb-4 gap-2"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Dashboard
        </Button>

        <div className="mb-6">
          <h1 className="text-2xl md:text-3xl font-bold mb-2">
            New Investment Deal
          </h1>
          <p className="text-muted-foreground text-sm md:text-base">
            Fill in the deal details, then proceed to wallet payment to execute
            and receive your on-chain confirmation.
          </p>
        </div>

        {/* Wallet connected indicator */}
        <Card className="mb-5 border-accent/30 bg-accent/5">
          <CardContent className="pt-4 pb-4">
            <div className="flex items-center gap-3">
              <div className="h-8 w-8 rounded-full bg-accent/20 flex items-center justify-center flex-shrink-0">
                <Wallet className="h-4 w-4 text-accent" />
              </div>
              <div>
                <p className="text-xs text-muted-foreground">Executing as</p>
                <p className="text-sm font-semibold text-foreground">
                  {userData?.username}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        <form onSubmit={handleSubmit}>
          <Card>
            <CardHeader>
              <CardTitle>Deal Details</CardTitle>
              <CardDescription>
                Provide the terms and scope of this investment deal
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              {error && (
                <Alert variant="destructive">
                  <AlertCircle className="h-4 w-4" />
                  <AlertDescription>{error}</AlertDescription>
                </Alert>
              )}

              <div className="space-y-2">
                <Label htmlFor="investorName">Investor Name</Label>
                <Input
                  id="investorName"
                  placeholder="Your name or entity"
                  value={formData.investorName}
                  onChange={(e) =>
                    handleInputChange("investorName", e.target.value)
                  }
                  disabled={isSubmitting}
                  required
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="intentDescription">Deal Description</Label>
                <Textarea
                  id="intentDescription"
                  placeholder="Describe the deal terms and scope..."
                  value={formData.intentDescription}
                  onChange={(e) =>
                    handleInputChange("intentDescription", e.target.value)
                  }
                  disabled={isSubmitting}
                  rows={4}
                  required
                  className="resize-none"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="amount">Deal Amount</Label>
                  <Input
                    id="amount"
                    type="text"
                    placeholder="e.g. 1000 Pi"
                    value={formData.amount}
                    onChange={(e) =>
                      handleInputChange("amount", e.target.value)
                    }
                    disabled={isSubmitting}
                    required
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="assetType">Asset Type</Label>
                  <Input
                    id="assetType"
                    placeholder="e.g. Pi Token, Equity"
                    value={formData.assetType}
                    onChange={(e) =>
                      handleInputChange("assetType", e.target.value)
                    }
                    disabled={isSubmitting}
                    required
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="riskLevel">Risk Level</Label>
                <Select
                  value={formData.riskLevel}
                  onValueChange={(v) => handleInputChange("riskLevel", v)}
                  disabled={isSubmitting}
                >
                  <SelectTrigger id="riskLevel">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="low">Low</SelectItem>
                    <SelectItem value="medium">Medium</SelectItem>
                    <SelectItem value="high">High</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label htmlFor="notes">Notes (Optional)</Label>
                <Textarea
                  id="notes"
                  placeholder="Any additional context..."
                  value={formData.notes}
                  onChange={(e) => handleInputChange("notes", e.target.value)}
                  disabled={isSubmitting}
                  rows={3}
                  className="resize-none"
                />
              </div>
            </CardContent>
          </Card>

          <div className="mt-4 flex flex-col sm:flex-row gap-3">
            <Button
              type="button"
              variant="outline"
              onClick={() => router.push("/")}
              disabled={isSubmitting}
              className="sm:flex-1"
            >
              Cancel
            </Button>
            <Button
              type="submit"
              disabled={isSubmitting}
              className="sm:flex-1 gap-2"
            >
              {isSubmitting ? "Processing..." : "Continue to Payment"}
              <ArrowRight className="h-4 w-4" />
            </Button>
          </div>
        </form>
      </main>
    </div>
  );
}
