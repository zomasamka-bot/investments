"use client";

import { usePiAuth } from "@/contexts/pi-auth-context";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Wallet, Loader2, AlertCircle, Globe, Zap } from "lucide-react";
import { APP_MANIFEST } from "@/lib/investment-store";

// Shown only when the user explicitly lands without a wallet session.
// This is NOT an auto-block — the app renders normally, and the user
// chooses to connect their Pi wallet to execute deals.
export function ConnectWalletScreen() {
  const { authMessage, hasError, reinitialize, isAuthenticated } = usePiAuth();

  // Loading is true only when a connect attempt is actively in progress
  const isLoading =
    !isAuthenticated &&
    !hasError &&
    authMessage !== "Connect your Pi wallet to get started.";

  return (
    <div className="min-h-screen bg-background flex items-center justify-center px-4">
      <div className="w-full max-w-sm text-center space-y-6">
        {/* Domain badge */}
        <div className="flex justify-center">
          <Badge variant="outline" className="gap-1.5 font-mono text-xs px-3 py-1">
            <Globe className="h-3 w-3" />
            {APP_MANIFEST.domain}
          </Badge>
        </div>

        {/* Icon */}
        <div className="flex justify-center">
          {hasError ? (
            <div className="w-20 h-20 rounded-2xl bg-destructive/10 flex items-center justify-center">
              <AlertCircle className="w-10 h-10 text-destructive" />
            </div>
          ) : isLoading ? (
            <div className="w-20 h-20 rounded-2xl bg-primary/10 flex items-center justify-center">
              <Loader2 className="w-10 h-10 text-primary animate-spin" />
            </div>
          ) : (
            <div className="w-20 h-20 rounded-2xl bg-primary/10 flex items-center justify-center">
              <Wallet className="w-10 h-10 text-primary" />
            </div>
          )}
        </div>

        {/* Heading */}
        <div className="space-y-2">
          <h1 className="text-2xl font-bold text-foreground">
            {hasError ? "Connection Failed" : APP_MANIFEST.name}
          </h1>
          <p className="text-sm text-muted-foreground leading-relaxed">
            {hasError
              ? authMessage
              : isLoading
              ? authMessage
              : "Connect your Pi wallet to execute deals and view your on-chain records."}
          </p>
        </div>

        {/* Feature chips */}
        {!hasError && !isLoading && (
          <div className="flex flex-wrap justify-center gap-2">
            <Badge variant="secondary" className="gap-1.5 text-xs">
              <Zap className="h-3 w-3" />
              Live Pi Payments
            </Badge>
            <Badge variant="secondary" className="gap-1.5 text-xs">
              On-chain Execution
            </Badge>
            <Badge variant="secondary" className="gap-1.5 text-xs">
              paymentId + txid
            </Badge>
          </div>
        )}

        {/* CTA */}
        {!isLoading && (
          <Button
            size="lg"
            className="w-full gap-2"
            onClick={reinitialize}
            variant={hasError ? "destructive" : "default"}
          >
            {hasError ? (
              <>
                <AlertCircle className="h-4 w-4" />
                Retry Connection
              </>
            ) : (
              <>
                <Wallet className="h-4 w-4" />
                Connect Pi Wallet
              </>
            )}
          </Button>
        )}

        {isLoading && (
          <Button size="lg" className="w-full gap-2" disabled>
            <Loader2 className="h-4 w-4 animate-spin" />
            Connecting...
          </Button>
        )}

        <p className="text-xs text-muted-foreground">
          Requires Pi Browser or Pi SDK on Testnet
        </p>
      </div>
    </div>
  );
}
