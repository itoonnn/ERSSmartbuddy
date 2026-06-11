# Setup Guide

## Prerequisites

- Windows local path outside Google Drive sync
- Node 24
- npm 11 or compatible Node 24 npm
- Neon project using PostgreSQL 18

Recommended project path:

```text
C:\Users\Home\Documents\ERSbuddy
```

## Node 24

Check:

```bash
node -v
npm -v
```

Expected Node major version:

```text
v24.x.x
```

## Install Dependencies

Use Command Prompt or PowerShell with script execution allowed.

```bash
npm install
```

If PowerShell blocks `npm.ps1`, use:

```bash
npm.cmd install
```

## Environment

Create `.env.local`:

```env
DATABASE_URL="postgresql://USER:PASSWORD@HOST.neon.tech/DB?sslmode=require"
```

Do not commit `.env.local`.

## Neon and Drizzle

Generate migrations only after schema changes:

```bash
npm run db:generate
```

Apply migrations:

```bash
npm run db:migrate
```

Seed demo data:

```bash
npm run db:seed
```

Inspect data:

```bash
npm run db:studio
```

## Run the Prototype

```bash
npm run dev
```

Open:

```text
http://localhost:3000
```

## Troubleshooting

If install is slow or times out:

- Confirm the project is not inside Google Drive, OneDrive, or Dropbox.
- Delete partial `node_modules`.
- Run `npm.cmd install`.
- Avoid syncing `node_modules`.

If database calls fail:

- Confirm `DATABASE_URL` is present in `.env.local`.
- Confirm Neon project is active.
- Re-run `npm run db:migrate`.
- Re-run `npm run db:seed`.

If OCR does not extract useful text:

- Use the sample/fallback extraction.
- Use JPG/PNG or text-based PDF.
- Scanned PDF may need fallback behavior in Phase 0.
