/**
 * Investment Intent Records - Unified Core Engine
 * 
 * Unified Build System: Configuration-driven state management with cross-tab synchronization
 * Domain: investments.pi
 * 
 * Architecture: One-Action App Model
 * - Single core action: Create Investment Intent Record
 * - All views are variations of viewing/creating this single action
 * - No financial execution, custody, or asset management
 * - Wallet signature for governance participation only
 * 
 * State Management:
 * - Internal synchronization: Real-time updates across all components
 * - Cross-tab synchronization: localStorage events for multi-tab consistency
 * - Conflict resolution: Timestamp-based merge strategy
 */

export const APP_VERSION = "1.0.0";
export const APP_DOMAIN = "investments.pi";

export const APP_MANIFEST = {
  name: "Investments",
  domain: APP_DOMAIN,
  version: APP_VERSION,
  platform: "Pi Network",
  type: "governance-tracking",
  features: ["intent-recording", "evidence-packs", "oversight-reporting"],
  compliance: {
    financialExecution: false,
    assetCustody: false,
    walletPurpose: "signature-only",
  },
  testnet: {
    ready: true,
    piSDKVersion: "2.0",
    browserCompatible: true,
  },
};

export type InvestmentIntentStatus = "draft" | "pending" | "approved" | "rejected";

export type InvestmentIntent = {
  id: string;
  investorName: string;
  intentDescription: string;
  amount: string;
  assetType: string;
  riskLevel: "low" | "medium" | "high";
  status: InvestmentIntentStatus;
  createdAt: string;
  signedAt?: string;
  evidencePackId?: string;
  walletAddress?: string;
  notes?: string;
  appVersion: string;
  // Pi Network payment fields
  paymentId?: string;
  txid?: string;
  paymentStatus?: "created" | "approved" | "completed" | "cancelled" | "error";
  paymentAmount?: number;
  paymentMemo?: string;
};

export type EvidencePack = {
  id: string;
  intentId: string;
  referenceId: string;
  timestamp: string;
  status: InvestmentIntentStatus;
  runtimeLog: string[];
  walletSignature?: string;
  // Pi Network payment verification fields
  paymentId?: string;
  txid?: string;
  paymentStatus?: string;
  paymentAmount?: number;
  manifest: {
    appName: string;
    appVersion: string;
    platform: string;
    domain: string;
    generatedAt: string;
    intentType: string;
  };
  metadata: {
    userAgent: string;
    piNetworkVersion?: string;
    environment: string;
  };
};

// Storage keys with domain namespace
const STORAGE_KEY = `${APP_DOMAIN}_investment_intents`;
const STORAGE_VERSION_KEY = `${APP_DOMAIN}_intents_version`;
const EVIDENCE_STORAGE_KEY = `${APP_DOMAIN}_evidence_packs`;
const EVIDENCE_VERSION_KEY = `${APP_DOMAIN}_evidence_version`;

// State synchronization
type StorageChangeListener = () => void;
const listeners: Set<StorageChangeListener> = new Set();

// BroadcastChannel for instant cross-tab synchronization
let broadcastChannel: BroadcastChannel | null = null;

if (typeof window !== "undefined" && "BroadcastChannel" in window) {
  broadcastChannel = new BroadcastChannel(`${APP_DOMAIN}_sync`);
  broadcastChannel.onmessage = () => {
    listeners.forEach((listener) => listener());
  };
}

// Fallback: localStorage events for browsers without BroadcastChannel
if (typeof window !== "undefined") {
  window.addEventListener("storage", (event) => {
    if (
      event.key === STORAGE_KEY ||
      event.key === EVIDENCE_STORAGE_KEY ||
      event.key === STORAGE_VERSION_KEY ||
      event.key === EVIDENCE_VERSION_KEY
    ) {
      listeners.forEach((listener) => listener());
    }
  });
}

// Helper to notify listeners of internal changes and broadcast to other tabs
function notifyStateChange(changeType: "intents" | "evidence" = "intents"): void {
  // Update version for change detection
  if (typeof window !== "undefined") {
    const versionKey = changeType === "intents" ? STORAGE_VERSION_KEY : EVIDENCE_VERSION_KEY;
    localStorage.setItem(versionKey, Date.now().toString());
    
    // Broadcast to other tabs via BroadcastChannel (instant)
    if (broadcastChannel) {
      broadcastChannel.postMessage({ type: changeType, timestamp: Date.now() });
    }
  }
  
  // Notify all subscribers in current tab
  listeners.forEach((listener) => listener());
}

// Subscribe to state changes (both internal and cross-tab)
export function subscribeToStateChanges(listener: StorageChangeListener): () => void {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

export const investmentStore = {
  getAll: (): InvestmentIntent[] => {
    if (typeof window === "undefined") return [];
    const stored = localStorage.getItem(STORAGE_KEY);
    return stored ? JSON.parse(stored) : [];
  },

  getById: (id: string): InvestmentIntent | undefined => {
    return investmentStore.getAll().find((intent) => intent.id === id);
  },

  save: (intent: InvestmentIntent): void => {
    const intents = investmentStore.getAll();
    const index = intents.findIndex((i) => i.id === intent.id);
    if (index >= 0) {
      intents[index] = intent;
    } else {
      intents.push(intent);
    }
    localStorage.setItem(STORAGE_KEY, JSON.stringify(intents));
    notifyStateChange(); // Trigger sync
  },

  create: (
    data: Omit<InvestmentIntent, "id" | "createdAt" | "status" | "appVersion">
  ): InvestmentIntent => {
    const intent: InvestmentIntent = {
      ...data,
      id: `INV-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
      createdAt: new Date().toISOString(),
      status: "draft",
      appVersion: APP_VERSION,
    };
    investmentStore.save(intent);
    return intent;
  },

  updateStatus: (
    id: string,
    status: InvestmentIntentStatus,
    additionalData?: Partial<InvestmentIntent>
  ): InvestmentIntent | undefined => {
    const intent = investmentStore.getById(id);
    if (!intent) return undefined;

    const updated = { ...intent, status, ...additionalData };
    investmentStore.save(updated);
    return updated;
  },

  delete: (id: string): void => {
    const intents = investmentStore.getAll().filter((i) => i.id !== id);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(intents));
    notifyStateChange(); // Trigger sync
  },
};

// Evidence Pack Storage
export const evidencePackStore = {
  getAll: (): EvidencePack[] => {
    if (typeof window === "undefined") return [];
    const stored = localStorage.getItem(EVIDENCE_STORAGE_KEY);
    return stored ? JSON.parse(stored) : [];
  },

  getByIntentId: (intentId: string): EvidencePack | undefined => {
    return evidencePackStore.getAll().find((pack) => pack.intentId === intentId);
  },

  create: (intentId: string, status: InvestmentIntentStatus): EvidencePack => {
    const timestamp = new Date().toISOString();
    const pack: EvidencePack = {
      id: `EP-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
      intentId,
      referenceId: `REF-${Date.now().toString(36).toUpperCase()}`,
      timestamp,
      status,
      manifest: {
        appName: APP_MANIFEST.name,
        appVersion: APP_MANIFEST.version,
        platform: APP_MANIFEST.platform,
        domain: APP_MANIFEST.domain,
        generatedAt: timestamp,
        intentType: "investment-decision",
      },
      metadata: {
        userAgent: typeof navigator !== "undefined" ? navigator.userAgent : "server",
        piNetworkVersion: typeof window !== "undefined" && (window as any).Pi ? "detected" : "unknown",
        environment: process.env.NODE_ENV || "production",
      },
      runtimeLog: [
        `[${timestamp}] === Evidence Pack Generation Started ===`,
        `[${timestamp}] App: ${APP_MANIFEST.name} v${APP_MANIFEST.version}`,
        `[${timestamp}] Domain: ${APP_MANIFEST.domain}`,
        `[${timestamp}] Platform: ${APP_MANIFEST.platform}`,
        `[${timestamp}] Intent ID: ${intentId}`,
        `[${timestamp}] Initial Status: ${status}`,
      ],
    };

    const packs = evidencePackStore.getAll();
    packs.push(pack);
    localStorage.setItem(EVIDENCE_STORAGE_KEY, JSON.stringify(packs));
    notifyStateChange("evidence"); // Trigger sync
    return pack;
  },

  addLog: (packId: string, logEntry: string): void => {
    const packs = evidencePackStore.getAll();
    const pack = packs.find((p) => p.id === packId);
    if (pack) {
      pack.runtimeLog.push(`[${new Date().toISOString()}] ${logEntry}`);
      localStorage.setItem(EVIDENCE_STORAGE_KEY, JSON.stringify(packs));
      notifyStateChange("evidence"); // Trigger sync
    }
  },

  update: (packId: string, updates: Partial<EvidencePack>): void => {
    const packs = evidencePackStore.getAll();
    const index = packs.findIndex((p) => p.id === packId);
    if (index >= 0) {
      packs[index] = { ...packs[index], ...updates };
      localStorage.setItem(EVIDENCE_STORAGE_KEY, JSON.stringify(packs));
      notifyStateChange("evidence"); // Trigger sync
    }
  },
};
