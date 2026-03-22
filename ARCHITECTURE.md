# Investments App - Architecture Documentation

## Overview

**Investments** is a governance-oriented application for the Pi Network (`investments.pi` domain) that provides structured visibility and tracking of investment intent records within institutional workflows.

**Critical: This app performs NO financial execution, asset custody, or token management. It is purely for governance tracking and record-keeping.**

---

## One-Action App Model

The app follows a strict **One-Action App** design pattern where all screens and flows are variations of a single core action:

### Core Action: Create Investment Intent Record

All features are organized around this single action:

1. **Dashboard** → View existing intent records
2. **Create Intent** → Initiate the core action
3. **Wallet Approval** → Sign the intent record (governance only)
4. **Evidence Pack** → View generated proof of record
5. **Records List** → Browse all intent records
6. **Record Detail** → View complete evidence pack
7. **Oversight** → Institutional view of all records (view-only)

### Flow Diagram

```
Open App
    ↓
Dashboard (Stats + Recent Activity)
    ↓
[Primary Action] Create Investment Intent
    ↓
Fill Intent Form (Amount, Asset, Risk, Description)
    ↓
Request Wallet Signature (Governance Participation Only)
    ↓
Generate Evidence Pack (ID, Status, Timestamp, Manifest, Logs)
    ↓
View Record Status & Evidence Pack
    ↓
[Optional] Oversight Dashboard (View-Only)
```

---

## Unified Core Engine

### Configuration-Driven Architecture

The app is built on a reusable core engine (`/lib/investment-store.ts`) that uses configuration-driven behavior:

```typescript
// App Configuration
export const APP_VERSION = "1.0.0";
export const APP_MANIFEST = {
  name: "Investments",
  domain: "investments.pi",
  version: APP_VERSION,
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
- ID, Investor Name, Description
- Amount (display only, no execution)
- Asset Type, Risk Level
- Status (draft → pending → approved/rejected)
- Creation and Signing Timestamps
- App Version for Tracking

**Evidence Pack**
- Unique Reference ID
- Complete Manifest (App, Version, Domain, Platform)
- Metadata (User Agent, Environment, Pi Network Detection)
- Runtime Log (Timestamped actions)
- Wallet Signature (Governance participation proof)
- Status and Timestamps

### Scalability Design

The core engine can be extended without structural changes:

- **Add New Intent Types**: Modify config to add `intentType` options
- **Add New Workflows**: Create new views that use the same core action
- **Add Backend Integration**: Replace `localStorage` with API calls (same interface)
- **Add Governance Rules**: Add validation layers using config-driven rules

---

## Evidence Pack System

### Complete Evidence Pack Structure

Each approved intent record generates a complete evidence pack containing:

#### 1. Reference ID
- Unique, immutable identifier
- Format: `REF-[TIMESTAMP_BASE36]`
- Used for auditing and verification

#### 2. Manifest Metadata
- **App Name**: "Investments"
- **App Version**: Current release version (e.g., "1.0.0")
- **Platform**: "Pi Network"
- **Domain**: "investments.pi"
- **Generated At**: ISO timestamp
- **Intent Type**: "investment-decision"

#### 3. Technical Metadata
- **User Agent**: Browser/client identification
- **Pi Network Version**: Detection status
- **Environment**: production/development

#### 4. Runtime Log
Timestamped sequence of events:
```
[2024-01-19T10:30:45.123Z] === Evidence Pack Generation Started ===
[2024-01-19T10:30:45.124Z] App: Investments v1.0.0
[2024-01-19T10:30:45.125Z] Domain: investments.pi
[2024-01-19T10:30:45.126Z] Platform: Pi Network
[2024-01-19T10:30:45.127Z] Intent ID: INV-1234567890-abc123
[2024-01-19T10:30:45.128Z] Initial Status: pending
[2024-01-19T10:30:45.129Z] Compliance: No financial execution or asset custody
[2024-01-19T10:30:45.130Z] Wallet signature received
[2024-01-19T10:30:45.131Z] Signature: 0x1a2b3c4d...
[2024-01-19T10:30:45.132Z] User: pioneer_username
[2024-01-19T10:30:45.133Z] Evidence pack generation complete
```

#### 5. Wallet Signature
- Hex string signature from Pi Network wallet
- Purpose: Governance participation confirmation
- **Not used for**: Financial transactions, token transfers, custody

#### 6. Status Tracking
- Current status: draft/pending/approved/rejected
- Status change history (in runtime log)

---

## View-Only Oversight Dashboard

The Oversight Dashboard (`/app/oversight/page.tsx`) is strictly **display-only**:

### What It Shows
- Total investment intent records
- Status distribution (approved/pending/rejected)
- Risk assessment distribution
- Recent activity timeline
- Approval rates and metrics

### What It CANNOT Do
- ❌ Approve or reject intents
- ❌ Execute any financial actions
- ❌ Modify records
- ❌ Transfer tokens or assets
- ❌ Access wallets or keys

### Purpose
Institutional governance visibility and compliance reporting only.

---

## Pi Network Compliance

### Ten Review Steps Alignment

1. **Purpose Clarity** ✓
   - Clear purpose: Investment intent record tracking
   - No misleading functionality claims

2. **No Financial Deception** ✓
   - Explicit notices: "No financial execution"
   - Wallet signatures for governance only

3. **Asset Custody** ✓
   - Zero asset custody
   - No token holding or management

4. **Wallet Signature Purpose** ✓
   - Clear purpose statements on approval screens
   - "Signature confirms governance participation"

5. **User Data Handling** ✓
   - Minimal data collection
   - Local storage for demo (can be backed by secure API)
   - No sensitive financial data storage

6. **Mobile Optimization** ✓
   - Mobile-first design
   - Responsive layouts
   - Touch-optimized interactions

7. **Performance** ✓
   - Fast load times
   - Minimal dependencies
   - Efficient rendering

8. **Security** ✓
   - No financial operations = reduced attack surface
   - Read-only oversight interface
   - Version tracking for audit trails

9. **Domain Configuration** ✓
   - Configured for `investments.pi`
   - Proper manifest metadata

10. **Documentation** ✓
    - Complete architecture docs
    - Clear code comments
    - Compliance statements

---

## Pi Browser Testing

### Compatibility Checks

The app includes Pi Browser detection (`/lib/pi-browser-check.ts`):

```typescript
// Detects Pi Browser environment
detectPiEnvironment()

// Validates requirements
validatePiNetworkRequirements()

// Gets review readiness
getPiReviewReadiness()
```

### Testing Checklist

- [ ] Open in Pi Browser app
- [ ] Test Pi Network authentication
- [ ] Create investment intent record
- [ ] Complete wallet signature flow
- [ ] Verify evidence pack generation
- [ ] View record details with complete manifest
- [ ] Browse records list with filters
- [ ] Check oversight dashboard (view-only)
- [ ] Verify mobile responsiveness
- [ ] Test on different screen sizes

---

## Technology Stack

- **Framework**: Next.js 15 (App Router)
- **Language**: TypeScript
- **Styling**: Tailwind CSS v4
- **UI Components**: shadcn/ui
- **Icons**: Lucide React
- **Authentication**: Pi Network SDK
- **State Management**: React hooks + localStorage (demo)
- **Deployment**: Vercel (optimized for Pi Network)

---

## Future Expansion

The configuration-driven architecture supports:

1. **Backend Integration**
   - Replace localStorage with API endpoints
   - No code changes to components required

2. **Multi-Type Intents**
   - Add different intent types via config
   - Reuse same core engine

3. **Advanced Governance**
   - Add voting mechanisms
   - Multi-signature requirements
   - Role-based access control

4. **Reporting Enhancements**
   - Export evidence packs
   - Compliance report generation
   - Audit trail exports

5. **Integration with Other Pi Apps**
   - Share evidence packs
   - Cross-app governance tracking

---

## Deployment for investments.pi

1. Build and test in Pi Sandbox
2. Submit for review with this documentation
3. Complete all 10 review steps
4. Configure domain: investments.pi
5. Deploy to production
6. Monitor in Pi Network dashboard

---

## Contact & Support

For questions about this app architecture or Pi Network integration, refer to:
- Pi Developer Portal: https://developers.pi.network
- Pi Apps Documentation
- This README and architecture docs
