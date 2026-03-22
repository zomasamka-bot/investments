# Investments - Pi Network Investment Intent Tracking

> **Domain**: `investments.pi`  
> **Version**: 1.0.0  
> **Platform**: Pi Network  
> **Type**: Institutional Governance & Record Tracking

## Overview

**Investments** is a One-Action App for the Pi Network that provides structured visibility and tracking of investment intent records within institutional governance workflows.

**Critical Compliance Statement**: This application performs **NO financial execution, asset custody, or token management**. Wallet signatures are used solely for governance participation tracking. All features are for record-keeping and oversight only.

---

## One-Action App Model

This app follows a strict One-Action design pattern where all screens are variations of a single core action:

### Core Action: Create Investment Intent Record

**Flow**: Open → Create Intent → Wallet Signature → Evidence Pack → Status View

All features branch from this single action:
- **Dashboard**: View existing records and quick access to core action
- **Create**: Execute the core action
- **Approval**: Sign the record with wallet (governance only)
- **Evidence Pack**: View generated proof of record
- **Records**: Browse all intent records
- **Oversight**: Institutional view (view-only, no execution)

---

## Key Features

### 1. Investment Intent Creation
- Capture investor name, amount, asset type, risk level
- Add detailed description and notes
- Status tracking: draft → pending → approved/rejected

### 2. Wallet Signature Flow (Governance Only)
- Multi-step approval process with clear progress
- Wallet signature confirms governance participation
- **No token transfers or financial execution**
- Clear purpose statements on all signature screens

### 3. Complete Evidence Pack System
Each approved intent generates a comprehensive evidence pack containing:

- **Reference ID**: Unique immutable identifier
- **Manifest Metadata**:
  - App name, version, domain, platform
  - Generation timestamp
  - Intent type classification
- **Technical Metadata**:
  - User agent, environment, Pi Network detection
- **Runtime Log**: Timestamped sequence of all events
- **Wallet Signature**: Governance participation proof
- **Compliance Notices**: Clear statements about app purpose

### 4. View-Only Oversight Dashboard
Institutional governance interface showing:
- Total records and status distribution
- Risk assessment breakdown
- Approval rates and metrics
- Recent activity timeline

**Important**: This dashboard is **strictly display-only**. It cannot approve, reject, or execute any actions.

### 5. Unified Core Engine
Configuration-driven architecture (`/lib/investment-store.ts`):
- Reusable data models
- Extensible without structural changes
- App manifest and version tracking
- Compliance configuration built-in

---

## Architecture

### Configuration-Driven Design

```typescript
export const APP_MANIFEST = {
  name: "Investments",
  domain: "investments.pi",
  version: "1.0.0",
  platform: "Pi Network",
  type: "governance-tracking",
  features: ["intent-recording", "evidence-packs", "oversight-reporting"],
  compliance: {
    financialExecution: false,
    assetCustody: false,
    walletPurpose: "signature-only",
  },
};
```

### Data Models

**Investment Intent**
```typescript
{
  id: string;
  investorName: string;
  intentDescription: string;
  amount: string; // Display only, no execution
  assetType: string;
  riskLevel: "low" | "medium" | "high";
  status: "draft" | "pending" | "approved" | "rejected";
  createdAt: string;
  signedAt?: string;
  evidencePackId?: string;
  walletAddress?: string;
  appVersion: string; // Tracks app version for audit
}
```

**Evidence Pack**
```typescript
{
  id: string;
  intentId: string;
  referenceId: string; // Unique verification ID
  timestamp: string;
  status: string;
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
  runtimeLog: string[]; // Timestamped event log
  walletSignature?: string;
}
```

### Scalability

The core engine supports future expansion:
- Add new intent types via configuration
- Replace localStorage with backend API (same interface)
- Add governance rules and validation layers
- Integrate with other Pi Network apps
- Export evidence packs and compliance reports

---

## Pi Network Compliance

### Ten Review Steps Checklist

- [x] **Purpose Clarity**: Clear governance tracking purpose
- [x] **No Financial Deception**: Explicit "no execution" notices everywhere
- [x] **Asset Custody**: Zero asset custody or management
- [x] **Wallet Signature Purpose**: Clear statements on all approval screens
- [x] **User Data Handling**: Minimal collection, secure storage
- [x] **Mobile Optimization**: Mobile-first responsive design
- [x] **Performance**: Fast, efficient, minimal dependencies
- [x] **Security**: No financial operations, read-only oversight
- [x] **Domain Configuration**: Ready for investments.pi
- [x] **Documentation**: Complete architecture and compliance docs

### Pi Browser Compatibility

Includes environment detection (`/lib/pi-browser-check.ts`):
- Pi Browser detection
- SDK capability checks
- Requirements validation
- Review readiness assessment

---

## Technology Stack

- **Framework**: Next.js 15 (App Router)
- **Language**: TypeScript
- **Styling**: Tailwind CSS v4 with custom institutional theme
- **UI Components**: shadcn/ui
- **Icons**: Lucide React
- **Authentication**: Pi Network SDK
- **State**: React hooks + localStorage (demo, backend-ready)
- **Deployment**: Vercel (Pi Network optimized)

---

## Development

### Prerequisites
- Node.js 18+
- Pi Network Developer Account
- Pi Browser for testing

### Installation
```bash
# Install dependencies
npm install

# Run development server
npm run dev

# Build for production
npm run build
```

### Testing in Pi Browser
1. Open app in Pi Browser sandbox
2. Test authentication flow
3. Create investment intent record
4. Complete wallet signature
5. Verify evidence pack generation
6. Check all views and navigation
7. Test on multiple screen sizes

---

## Deployment for investments.pi

1. Complete all code and testing
2. Build production bundle
3. Submit to Pi Developer Portal
4. Complete 10-step review process
5. Provide architecture documentation
6. Configure investments.pi domain
7. Deploy to production
8. Monitor in Pi Network dashboard

---

## File Structure

```
/app
  /page.tsx                    # Dashboard (One-Action entry)
  /create/page.tsx             # Create intent form
  /approve/[id]/page.tsx       # Wallet approval flow
  /records/page.tsx            # All records list
  /records/[id]/page.tsx       # Record detail with evidence pack
  /oversight/page.tsx          # View-only oversight dashboard
  
/lib
  /investment-store.ts         # Core engine (unified, config-driven)
  /pi-browser-check.ts         # Pi Network compatibility
  /pi-payment.ts               # Pi SDK integration
  /system-config.ts            # System configuration
  
/components
  /app-nav.tsx                 # Main navigation
  /ui/*                        # shadcn/ui components
  
/ARCHITECTURE.md               # Detailed architecture docs
/README.md                     # This file
```

---

## Key Implementation Details

### 1. One-Action Focus
Every screen relates to the single core action of creating and tracking investment intent records. Navigation emphasizes this flow.

### 2. Evidence Pack Completeness
Evidence packs include full manifest metadata, version tracking, runtime logs, and compliance notices for complete auditability.

### 3. View-Only Oversight
The oversight dashboard explicitly states it is display-only with prominent notices. No execution capabilities are provided.

### 4. Configuration-Driven
The core engine uses APP_MANIFEST for all configuration, making it easy to extend and maintain without structural changes.

### 5. Mobile-First Design
All interfaces are optimized for mobile with responsive layouts, touch targets, and progressive enhancement for larger screens.

### 6. Pi Network Integration
Proper authentication flow, environment detection, and compatibility with Pi Browser requirements.

---

## Compliance & Legal

**Financial Disclaimer**: This application does not execute financial transactions, hold assets in custody, transfer tokens, or manage investments. All "amounts" are display-only fields for record-keeping. Wallet signatures confirm governance participation only.

**Data Usage**: User data is used solely for authentication and record tracking. No sensitive financial information is stored or transmitted.

**Governance Purpose**: This app is designed for institutional visibility and tracking of investment decisions within Pi Network governance workflows.

---

## Support & Documentation

- **Architecture Details**: See `/ARCHITECTURE.md`
- **Pi Network Docs**: https://developers.pi.network
- **Issues**: Contact Pi Network developer support

---

## Version History

**v1.0.0** (Current)
- Initial release
- One-Action App model implementation
- Complete evidence pack system with manifest metadata
- View-only oversight dashboard
- Mobile-first responsive design
- Pi Network compliance validation
- Ready for investments.pi domain

---

**Ready for Pi Network Review** ✓

This app has been designed and implemented to meet all Pi Network requirements for the investments.pi domain, including the ten review steps, mobile optimization, clear purpose statements, and complete compliance documentation.
