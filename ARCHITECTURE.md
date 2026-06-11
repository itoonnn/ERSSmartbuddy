# ERSSmartBuddy Prototype Architecture

## Overview

The Phase 0 prototype is a Next.js app that renders a mock ERS workspace with an embedded ERSSmartBuddy assistant. The app uses rule-based logic and seeded data to validate UX, guardrails, and workflow fit before production integration.

```mermaid
flowchart LR
  User["Pilot Employee"] --> UI["Next.js Mock ERS Workspace"]
  UI --> Chat["Rule-based Assistant"]
  UI --> Receipt["Receipt Upload and Draft Preview"]
  UI --> Claims["Mock Claim Status"]
  UI --> Support["Troubleshooting Summary"]

  Receipt --> Extract["Free/Optional OCR or Fallback Extraction"]
  Extract --> Parser["Receipt Field Parser"]
  Parser --> Draft["Draft Expense Data"]

  Chat --> Policy["Sample Policy Matcher"]
  Chat --> Claims
  Chat --> Support

  Draft --> Store["Prototype Store"]
  Policy --> Store
  Claims --> Store
  Support --> Store
  Store --> Neon["Neon PostgreSQL via Drizzle"]
  Store --> Fallback["In-memory Demo Fallback"]
```

## Runtime Components

- `src/app/page.tsx`: single-screen prototype UI for ERS workspace, assistant, receipt flow, claim lookup, support flow, and audit preview.
- `src/app/api/*`: API routes used by the UI.
- `src/lib/chat-engine.ts`: rule-based intent routing for receipt, policy, claim, support, guardrail, and fallback messages.
- `src/lib/policy-engine.ts`: sample policy matching with citations.
- `src/lib/receipt-parser.ts`: field extraction and warning calculation.
- `src/lib/extract-text.ts`: optional OCR/PDF extraction with safe fallback.
- `src/lib/prototype-store.ts`: persistence adapter that uses Neon when configured and in-memory demo data otherwise.
- `src/db/schema.ts`: Drizzle schema for Neon PostgreSQL.

## Data Flow

1. User opens the mock ERS workspace.
2. UI loads `/api/bootstrap`.
3. API reads seeded Neon data when `DATABASE_URL` exists, otherwise returns fallback demo data.
4. Receipt upload posts to `/api/receipt/extract`.
5. Extraction attempts optional OCR/PDF text parsing and falls back to seeded text when unavailable.
6. Parsed fields are saved as `receipt_drafts`.
7. User edits draft fields through `/api/receipt/drafts/:draftId`.
8. Warnings are recalculated and audit events are written.
9. Chat messages route through `/api/chat`.
10. Claim and support flows use seeded data and never call production systems.

## Database Strategy

Neon PostgreSQL 18 is the intended prototype database. Drizzle ORM owns schema and migrations.

The app intentionally supports a fallback demo mode when `DATABASE_URL` is missing so reviewers can still inspect the UI. This fallback is not a replacement for Neon-backed stakeholder demo readiness.

## Prototype Boundaries

Phase 0 must not:

- Submit claims to ERS
- Send real approver notifications
- Create real IT tickets
- Read production ERS data
- Store production ERS data
- Use GPT/LangChain
- Require paid OCR

Future phases may replace seeded services with production ERS APIs and ERS support workflow integration after approval.
