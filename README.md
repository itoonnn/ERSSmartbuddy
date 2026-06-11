# ERSSmartBuddy Phase 0 Prototype

ERSSmartBuddy is a spec-driven prototype for an AI-assisted employee expense reimbursement assistant embedded in a mock ERS workspace.

The Phase 0 prototype validates the core user experience before production integration:

- Receipt upload and draft expense creation
- Editable extracted receipt fields and warning flags
- Rule-based assistant chat
- Sample policy Q&A with citations
- Mock claim status lookup and mock resend confirmation
- Guided troubleshooting and copyable escalation summary
- Neon PostgreSQL persistence when `DATABASE_URL` is configured

`PRD.md` is the source of truth for product scope and phase boundaries.

## Stack

- Next.js 16
- React 19
- Node 24
- Neon PostgreSQL 18
- Drizzle ORM
- TypeScript
- Rule-based chat engine
- Prototype-only mock ERS flows

Phase 0 does not use GPT, LangChain, paid OCR, production ERS APIs, real approver notifications, or real IT ticket creation.

## Documentation Map

- `PRD.md` - product requirements and phase scope
- `AGENTS.md` - repo-specific Codex instructions
- `ARCHITECTURE.md` - system architecture and data flow
- `docs/API_SPEC.md` - API route contracts
- `docs/DATA_MODEL.md` - database schema and seed data
- `docs/PROTOTYPE_PLAN.md` - Phase 0 milestones and demo flow
- `docs/SETUP.md` - local, Neon, Drizzle, and Windows setup
- `docs/TEST_PLAN.md` - verification and demo acceptance checks

## Quickstart

Use a local path outside Google Drive or other sync folders. This repo is expected at:

```text
C:\Users\Home\Documents\ERSbuddy
```

Install dependencies:

```bash
npm install
```

Create `.env.local` from `.env.example`:

```env
DATABASE_URL="postgresql://USER:PASSWORD@HOST.neon.tech/DB?sslmode=require"
```

Apply migrations and seed demo data:

```bash
npm run db:migrate
npm run db:seed
```

Run checks:

```bash
npm run typecheck
npm run lint
npm run build
```

Start the prototype:

```bash
npm run dev
```

Open:

```text
http://localhost:3000
```

## Prototype Boundaries

- No production ERS API integration
- No real claim submission
- No real approver notification
- No real IT ticket creation
- No production policy document ingestion
- No production ERS data in Neon
- No unnecessary binary receipt storage in Neon

When `DATABASE_URL` is missing, the app can still use fallback demo data so the UI remains reviewable.
