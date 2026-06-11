# Test Plan

## Automated Checks

Run:

```bash
npm run typecheck
npm run lint
npm run build
```

Expected result: all commands complete without errors.

## Database Checks

With `DATABASE_URL` configured:

```bash
npm run db:migrate
npm run db:seed
```

Verify:

- Tables exist in Neon.
- Seeded pilot user exists.
- Policy snippets exist.
- Mock claims exist.

## Manual Browser QA

Run:

```bash
npm run dev
```

Open:

```text
http://localhost:3000
```

Check:

- Page is not blank.
- Mock ERS workspace is visible.
- Assistant panel is visible.
- Desktop layout has no overlap.
- Narrow/mobile layout stacks cleanly.
- `Mock`, `Draft`, and `No real submission` labels are visible.

## End-to-End Demo Checks

1. Upload or sample-extract receipt.
2. Confirm draft appears with merchant, date, amount, currency, tax/VAT, category, confidence.
3. Edit total amount by more than 10%.
4. Save draft and confirm warning.
5. Ask: `Can I reimburse client dinner?`
6. Confirm answer has citation.
7. Ask unsupported policy question.
8. Confirm refusal.
9. Check claim `CLM-1024`.
10. Confirm claim status card/message.
11. Mock resend notification.
12. Confirm no real notification was sent.
13. Select troubleshooting category.
14. Check steps and add description.
15. Generate escalation summary.
16. Copy summary.
17. Confirm no real ticket was created.
18. Confirm audit log updates after receipt actions.

## Regression Risks

- Route handlers must keep mock-only behavior.
- Policy answers must not answer from general knowledge.
- Draft save must not submit into ERS.
- Support flow must keep `ticketCreated=false`.
- Missing `DATABASE_URL` must not break UI review mode.
