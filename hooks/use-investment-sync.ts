"use client";

import { useEffect, useState, useCallback } from "react";
import {
  investmentStore,
  evidencePackStore,
  subscribeToStateChanges,
  type InvestmentIntent,
  type EvidencePack,
} from "@/lib/investment-store";

/**
 * Unified State Synchronization Hook
 * 
 * Provides real-time state updates with:
 * - Internal synchronization: Updates when data changes in current tab
 * - Cross-tab synchronization: Updates when data changes in other tabs
 * - Automatic re-rendering: Components automatically refresh when state changes
 */
export function useInvestmentSync() {
  const [intents, setIntents] = useState<InvestmentIntent[]>([]);
  const [evidencePacks, setEvidencePacks] = useState<EvidencePack[]>([]);
  const [lastUpdate, setLastUpdate] = useState(Date.now());

  // Refresh data from storage
  const refresh = useCallback(() => {
    console.log("[v0] State sync: Refreshing data");
    setIntents(investmentStore.getAll());
    setEvidencePacks(evidencePackStore.getAll());
    setLastUpdate(Date.now());
  }, []);

  // Initial load and subscribe to changes
  useEffect(() => {
    // Load initial data
    refresh();

    // Subscribe to state changes (both internal and cross-tab)
    const unsubscribe = subscribeToStateChanges(() => {
      console.log("[v0] State change detected, refreshing...");
      refresh();
    });

    // Cleanup subscription
    return unsubscribe;
  }, [refresh]);

  return {
    intents,
    evidencePacks,
    lastUpdate,
    refresh,
  };
}

/**
 * Hook for single intent with live updates
 */
export function useIntent(id: string | undefined) {
  const [intent, setIntent] = useState<InvestmentIntent | undefined>(undefined);

  const refresh = useCallback(() => {
    if (id) {
      const found = investmentStore.getById(id);
      setIntent(found);
    }
  }, [id]);

  useEffect(() => {
    refresh();
    const unsubscribe = subscribeToStateChanges(refresh);
    return unsubscribe;
  }, [refresh]);

  return intent;
}

/**
 * Hook for evidence pack with live updates
 */
export function useEvidencePack(intentId: string | undefined) {
  const [pack, setPack] = useState<EvidencePack | undefined>(undefined);

  const refresh = useCallback(() => {
    if (intentId) {
      const found = evidencePackStore.getByIntentId(intentId);
      setPack(found);
    }
  }, [intentId]);

  useEffect(() => {
    refresh();
    const unsubscribe = subscribeToStateChanges(refresh);
    return unsubscribe;
  }, [refresh]);

  return pack;
}
