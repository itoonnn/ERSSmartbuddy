# ERSSmartBuddy Agent Instructions

## Source of Truth

Use `PRD.md` as the product source of truth. Use the spec files in `docs/` and `ARCHITECTURE.md` to guide implementation details.

## Stack

- Next.js 16
- React 19
- Node 24
- Neon PostgreSQL 18
- Drizzle ORM
- TypeScript
- Rule-based chat

## Commands

Run these before considering implementation ready:

```bash
npm install
npm run typecheck
npm run lint
npm run build
```

When `DATABASE_URL` is available:

```bash
npm run db:migrate
npm run db:seed
```

Run locally:

```bash
npm run dev
```

## Phase 0 Boundaries

- Do not add production ERS API integration.
- Do not submit claims into ERS.
- Do not send real approver notifications.
- Do not create real IT tickets.
- Do not add GPT, LangChain, or paid OCR unless the PRD changes.
- Do not store production ERS data.
- Do not store unnecessary binary receipt files in Neon.
- Do not commit `.env.local`, `DATABASE_URL`, credentials, or generated secrets.

## Implementation Preferences

- Keep the prototype as one usable ERS workspace screen, not a marketing landing page.
- Keep UI copy clear about `Mock`, `Draft`, and `No real action` states.
- Prefer small typed helper functions over large route handlers.
- Keep all database shape changes in `src/db/schema.ts` plus Drizzle migrations.
- Keep seedable demo behavior deterministic.
