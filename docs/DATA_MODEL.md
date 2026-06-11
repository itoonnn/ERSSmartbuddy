# Data Model

The prototype uses Neon PostgreSQL 18 with Drizzle ORM. Schema lives in `src/db/schema.ts`; migrations live in `drizzle/`.

## `users`

Seeded pilot user profile.

Key fields: `email`, `name`, `role`, `department`, `approver_name`.

## `receipt_drafts`

Stores extracted and edited draft expense data.

Key fields: `file_name`, `file_mime_type`, `extracted_text`, `extraction_source`, `merchant_name`, `receipt_date`, `total_amount`, `currency`, `tax_amount`, `expense_category`, `ocr_confidence`, `extracted_total_amount`, `warnings`, `status`.

Do not store unnecessary binary receipt data in this table.

## `receipt_audit_events`

Stores prototype audit events for extraction, edits, warnings, and draft saves.

Key fields: `receipt_draft_id`, `event_type`, `actor_user_id`, `payload`, `created_at`.

## `policy_snippets`

Stores seeded sample policy content based on Employee Expense Reimbursement Policy 2026.

Key fields: `policy_name`, `section`, `language`, `topic`, `content`.

## `policy_questions`

Stores policy Q&A history.

Key fields: `user_id`, `question`, `answer`, `citations`, `answered_from_policy`.

## `claim_statuses`

Stores seeded mock claim statuses.

Key fields: `claim_id`, `user_id`, `status`, `current_approver`, `last_action_date`, `pending_action`.

## `support_sessions`

Stores troubleshooting session summaries.

Key fields: `user_id`, `issue_category`, `steps_attempted`, `user_description`, `escalation_summary`, `ticket_created`, `logs_attached`.

For Phase 0, `ticket_created=false` and `logs_attached=false`.

## Seed Data Requirements

- 1 seeded pilot user
- 8 sample policy snippets in Thai and English
- 4 mock claims: pending, approved, returned/rejected, paid
- 4 troubleshooting categories
- At least 3 receipt scenarios represented in demo behavior: normal, low-confidence, amount-warning

## Retention and Masking

PRD retention target is 10 years for receipt images, prompts, model outputs, extracted fields, and audit logs unless superseded by stricter policy.

Prototype masking rules are not fully finalized. Until exact rules are approved:

- Do not store production ERS data.
- Do not store unnecessary binary receipt files.
- Avoid adding confidential personal data to seed data.
- Keep demo data fictional.
