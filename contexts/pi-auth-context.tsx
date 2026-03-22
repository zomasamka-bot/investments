"use client";

import React, {
  createContext,
  useContext,
  useState,
  useEffect,
  type ReactNode,
} from "react";
import { PI_NETWORK_CONFIG } from "@/lib/system-config";
import { setApiAuthToken } from "@/lib/api";
import {
  initializeGlobalPayment,
  checkIncompletePayments,
} from "@/lib/pi-payment";

export type LoginDTO = {
  id: string;
  username: string;
  credits_balance: number;
  terms_accepted: boolean;
  app_id: string;
};

export type Product = {
  id: string;
  name: string;
  description: string;
  price_in_pi: number;
  total_quantity: number;
  is_active: boolean;
  created_at: string;
};



interface PiAuthContextType {
  isAuthenticated: boolean;
  authMessage: string;
  hasError: boolean;
  piAccessToken: string | null;
  userData: LoginDTO | null;
  reinitialize: () => Promise<void>;
  appId: string | null;
}

const PiAuthContext = createContext<PiAuthContextType | undefined>(undefined);

const loadPiSDK = (): Promise<void> => {
  return new Promise((resolve, reject) => {
    const script = document.createElement("script");
    if (!PI_NETWORK_CONFIG.SDK_URL) {
      throw new Error("SDK URL is not set");
    }
    script.src = PI_NETWORK_CONFIG.SDK_URL;
    script.async = true;

    script.onload = () => {
      console.log("✅ Pi SDK script loaded successfully");
      resolve();
    };

    script.onerror = () => {
      console.error("❌ Failed to load Pi SDK script");
      reject(new Error("Failed to load Pi SDK script"));
    };

    document.head.appendChild(script);
  });
};

export function PiAuthProvider({ children }: { children: ReactNode }) {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [authMessage, setAuthMessage] = useState("Connect your Pi wallet to get started.");
  const [hasError, setHasError] = useState(false);
  const [piAccessToken, setPiAccessToken] = useState<string | null>(null);
  const [userData, setUserData] = useState<LoginDTO | null>(null);
  const [appId, setAppId] = useState<string | null>(null);

  const authenticateAndLogin = async (): Promise<void> => {
    setAuthMessage("Authenticating with Pi Network...");

    const scopes = ["username", "payments"];
    const piAuthResult = await window.Pi.authenticate(
      scopes,
      async (payment) => {
        // Small delay to avoid a race condition with authenticate
        await new Promise((resolve) => setTimeout(resolve, 2000));
        await checkIncompletePayments(payment);
      }
    );

    if (!piAuthResult?.accessToken) {
      throw new Error("authenticate: No access token received from Pi Network");
    }

    // Build a LoginDTO directly from the Pi SDK result.
    // We do NOT call an external backend login endpoint — the Pi SDK
    // accessToken and user object are the single source of truth here.
    const user: LoginDTO = {
      id: piAuthResult.user?.uid ?? piAuthResult.accessToken.slice(0, 16),
      username: piAuthResult.user?.username ?? "pi-user",
      credits_balance: 0,
      terms_accepted: true,
      app_id: process.env.NEXT_PUBLIC_APP_NAME ?? "investments",
    };

    setPiAccessToken(piAuthResult.accessToken);
    setApiAuthToken(piAuthResult.accessToken);
    setUserData(user);
    setAppId(user.app_id);
  };

  const getErrorMessage = (error: unknown): string => {
    if (!(error instanceof Error))
      return "An unexpected error occurred. Please try again.";

    const errorMessage = error.message;

    if (errorMessage.includes("SDK failed to load"))
      return "Failed to load Pi Network SDK. Please check your internet connection.";

    if (errorMessage.includes("authenticate"))
      return "Pi Network authentication failed. Please try again.";

    if (errorMessage.includes("login"))
      return "Failed to connect to backend server. Please try again later.";

    return `Authentication error: ${errorMessage}`;
  };

  const initializePiAndAuthenticate = async () => {
    try {
      setHasError(false);
      setAuthMessage("Loading Pi Network SDK...");

      // Guard: SDK URL must be configured before attempting load
      if (!PI_NETWORK_CONFIG.SDK_URL) {
        throw new Error("Pi SDK URL is not configured.");
      }

      if (typeof window.Pi === "undefined") {
        await loadPiSDK();
      }

      if (typeof window.Pi === "undefined") {
        throw new Error(
          "Pi SDK failed to load. Please open this app inside Pi Browser."
        );
      }

      setAuthMessage("Initializing Pi Network...");
      await window.Pi.init({
        version: "2.0",
        sandbox: PI_NETWORK_CONFIG.SANDBOX,
      });

      await authenticateAndLogin();

      setIsAuthenticated(true);
      setHasError(false);

      // Assigns payment function to window.pay
      initializeGlobalPayment();
    } catch (err) {
      console.error("Pi Network initialization failed:", err);
      setHasError(true);
      setAuthMessage(getErrorMessage(err));
    }
  };

  // No auto-init on mount — initialization is user-triggered via Connect Wallet.
  // This prevents crashes on Vercel preview and non-Pi-Browser environments.

  const value: PiAuthContextType = {
    isAuthenticated,
    authMessage,
    hasError,
    piAccessToken,
    userData,
    reinitialize: initializePiAndAuthenticate,
    appId,
  };

  return (
    <PiAuthContext.Provider value={value}>{children}</PiAuthContext.Provider>
  );
}

/**
 * Hook to access Pi Network authentication state and user data
 *
 * Must be used within a component wrapped by PiAuthProvider.
 * Provides read-only access to authentication state and user data.
 *
 * @returns {PiAuthContextType} Authentication state and methods
 * @throws {Error} If used outside of PiAuthProvider
 *
 * @example
 * const { piAccessToken, userData, isAuthenticated, reinitialize } = usePiAuth();
 */
export function usePiAuth() {
  const context = useContext(PiAuthContext);
  if (context === undefined) {
    throw new Error("usePiAuth must be used within a PiAuthProvider");
  }
  return context;
}
