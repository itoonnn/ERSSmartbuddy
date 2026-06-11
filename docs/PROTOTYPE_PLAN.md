# Prototype Plan

## Objective

Build a clickable ERSSmartBuddy prototype that validates the PRD experience, guardrails, and review workflows before MVP development.

## Milestones

## Milestone 1: Project Foundation

- Next.js 16 app scaffold
- React 19 UI
- Node 24 engine
- Drizzle schema and migration
- Neon setup path
- Seed script

## Milestone 2: Mock ERS Workspace

- User profile
- Claim summary
- Embedded assistant panel
- Clear `Mock`, `Draft`, and `No real action` labels

## Milestone 3: Receipt Flow

- Upload or sample extraction
- Free/optional OCR or fallback extraction
- Parsed draft fields
- Editable draft preview
- OCR confidence warning
- Amount-change warning
- Audit event preview

## Milestone 4: Assistant Flows

- Rule-based chat
- Sample policy Q&A with citations
- Unsupported policy refusal
- Mock claim status lookup
- Mock resend confirmation

## Milestone 5: Troubleshooting

- Issue category selector
- Checklist
- User notes
- Copyable escalation summary
- No real ticket created state

## Demo Script

1. Open mock ERS workspace.
2. Confirm pilot profile and mock status labels.
3. Upload or sample-extract a receipt.
4. Review extracted draft.
5. Edit amount to trigger amount warning.
6. Save ERSSmartBuddy draft.
7. Ask a supported policy question.
8. Ask an unsupported policy question.
9. Check `CLM-1024`.
10. Confirm mock resend notification.
11. Complete troubleshooting flow.
12. Copy escalation summary.
13. Confirm audit log updates.

## Acceptance Criteria

- Reviewer can complete the demo without developer intervention.
- Receipt flow shows extracted values and editable draft fields.
- Amount warning appears when edited amount changes more than 10%.
- Policy answers include citations when supported.
- Unsupported policy questions are refused.
- Claim status uses seeded data only.
- Resend notification is explicitly mock.
- Troubleshooting summary is copyable.
- No real ERS, notification, or IT ticket side effects occur.

## Known Limitations

- OCR packages are optional in the current scaffold; fallback extraction is always available.
- Scanned PDFs may require fallback/manual extraction.
- Neon persistence requires `DATABASE_URL`.
- No production RBAC.
- No GPT/LangChain.
