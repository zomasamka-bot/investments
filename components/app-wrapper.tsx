"use client";

import type { ReactNode } from "react";
import { PiAuthProvider } from "@/contexts/pi-auth-context";

// No auto-connect gate — app renders immediately for all environments.
// Wallet connection is user-initiated via the Connect Wallet button in the nav.
export function AppWrapper({ children }: { children: ReactNode }) {
  return <PiAuthProvider>{children}</PiAuthProvider>;
}
