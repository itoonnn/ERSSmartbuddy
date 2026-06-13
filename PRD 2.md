ERSSmartBuddy PRD 2 - OCR-First Prototype

1. Product Overview
Product name: ERSSmartBuddy

Tagline: OCR-first receipt data capture tool for extracting, saving, and reviewing reimbursement data.

ERSSmartBuddy is a web-based prototype for employees who need to convert receipts and tax invoices into editable receipt records stored in the prototype database. This revision narrows the first prototype around making receipt OCR usable, reviewable, and demo-ready before expanding into broader assistant capabilities.

The product is an assistant, not an autonomous decision-maker. Employees remain responsible for reviewing and confirming extracted fields. Finance remains responsible for approval, audit, and final reimbursement decisions.

2. Problem Statement
Employees spend excessive time manually entering receipt details into ERS. Manual entry is repetitive, error-prone, and often causes rework when receipt date, total amount, merchant, or category are entered incorrectly.

The highest-risk unknown for the prototype is whether receipt OCR can reliably extract useful structured data from common employee receipt formats. The first build should therefore validate OCR quality, fallback behavior, user attribution, and the review workflow before investing in wider assistant features.

3. Goals
- Reduce employee time spent entering receipt details.
- Prove that OCR can extract useful draft fields from common receipts and tax invoices.
- Let users review, edit, and save extracted receipt data into the prototype database.
- Show confidence, warnings, and manual-correction states clearly.
- Identify which prototype user created, saved, or edited each receipt record and update event.
- Store extraction results, user edits, warnings, saved receipt records, and update history for prototype review.
- Keep the prototype simple enough to deploy and demo quickly.
- Present the OCR flow in a clean, modern, bright blue interface that does not feel dark or heavy.

4. Non-Goals
- No real production ERS submission in Phase 0.
- No real approver notification in Phase 0.
- No real IT ticket creation in Phase 0.
- No handwritten receipt support in Phase 0.
- No full tax invoice validation in Phase 0.
- No GPT/LangChain policy assistant in Phase 0.
- No autonomous claim approval, rejection, or fraud decisioning.
- No automatic model training from user edits.
- No production SSO, enterprise identity, or full RBAC in Phase 0.
- No dark dashboard-style visual design for the OCR-first prototype.

5. Target Users
Primary Phase 0 user:
- Employee who uploads receipts, reviews extracted fields, saves receipt records to the database, and checks update history.

Secondary reviewers:
- Finance reviewer who checks whether extracted fields, warnings, and audit trail are understandable.
- Product owner who checks whether the OCR-first flow is useful enough to continue.
- Security/compliance reviewer who checks data handling, masking assumptions, and prototype boundaries.

5.1 Prototype Login and User Attribution
Phase 0 must include a lightweight prototype login so saved data can be traced to the person who created or edited it.

Login requirements:
- Use seeded prototype users from Neon or fallback demo data.
- Allow a user to sign in with email or choose from a small seeded user list for demo purposes.
- Store the active user in a simple browser session or cookie.
- Attach `user_id` or `actor_user_id` to receipt records, saved records, update history events, and future placeholders where applicable.
- Show the active user name, email, department, and approver in the UI.
- Provide a logout or switch-user action for demo testing.

Default seeded user:
- Name: Narin Pilot
- Email: pilot.employee@example.com
- Role: employee
- Department: Sales Operations
- Approver: Mali Approver

Phase 0 login is not production authentication. It must not claim to enforce enterprise SSO, HR identity, ERS RBAC, or production access control. The default seeded login user for the prototype is Narin Pilot, and UI examples should use this logged-in user instead of treating Narin as unrelated mock display data.

6. Core Use Cases
6.1 Prototype Login
An employee opens the prototype and signs in as a seeded user before uploading or saving receipt data.

Expected behavior:
- If no user is signed in, the prototype shows a lightweight login screen or user selector.
- `Narin Pilot` is available as the default seeded login user.
- After login, the active user is visible in the top-right user area.
- Saved receipt records and update history events are attributed to the active user.
- Update history copy should use the active user name, for example `Narin Pilot saved receipt record to database`.
- Switching users changes the active session for new actions.

6.2 Receipt OCR to Database Record
An employee uploads a receipt image or text-based PDF. ERSSmartBuddy sends the document to Gemini API for OCR and structured extraction, then creates an editable receipt record preview.

Expected extracted fields:
- Merchant name
- Receipt date
- Total amount
- Currency
- Expense description, when available
- Tax or VAT amount, when available
- Expense category suggestion
- Raw extracted text
- OCR or extraction confidence estimate
- Attachment metadata, not unnecessary binary data

The employee reviews the extracted data, edits incorrect fields, and saves the receipt record to the ERSSmartBuddy prototype database. Saving to database does not submit anything to production ERS.

6.3 Manual Correction and Fallback
If OCR fails, returns incomplete data, or confidence is low, the system must still let the employee manually enter or correct fields. The fallback state must be clear and demo-safe.

Fallback behavior may include:
- Displaying raw extracted text when structured fields are incomplete.
- Showing seeded sample extraction for demo resilience.
- Marking fields as needing manual review.
- Allowing the user to save a manually corrected receipt record to the database.

6.4 OCR Quality Review
The prototype must help reviewers judge OCR usefulness, not just show a happy path.

The flow should highlight:
- Low-confidence extraction.
- Missing required fields.
- Amount edits beyond the configured threshold.
- Original extracted values versus user-edited values.
- Audit events for upload, extraction, edit, warning, and save.
- Which seeded user performed each action.

6.5 Minimal Claim Status Placeholder
Claim status is not the primary Phase 0 focus. If included, it should remain a mock or seeded placeholder only, used to show future assistant direction. It must not block the OCR prototype.

6.6 Policy Q&A Placeholder
Policy Q&A is not required for the OCR-first Phase 0 prototype. If included, it should use sample policy content only and should be clearly labeled as non-production.

7. Functional Requirements
7.0 Prototype Login
- The prototype must require an active seeded user before creating or saving receipt records.
- The login screen may accept seeded email values or a seeded user selector.
- The system must persist active user context for the browser session.
- All saved receipt records must include `user_id` from the logged-in prototype user.
- All audit events must include `actor_user_id`.
- The UI must show the active user so reviewers can confirm who generated the data.
- Logout or switch-user must clear the active session.
- Phase 0 login must be clearly labeled as prototype-only and not production SSO.

7.1 OCR Upload
- Users must be able to upload JPG, PNG, and text-based PDF files.
- The system should validate file type and file size before extraction.
- The system should show upload, extracting, success, partial success, and failed states.
- The system must not store unnecessary binary receipt files in Neon.
- The system should store metadata, raw extracted text, parsed fields, warnings, and audit events.

7.2 Gemini API Extraction
- Phase 0 OCR extraction should use Gemini API instead of Tesseract.
- The app must read the Gemini key from an environment variable, for example `GEMINI_API_KEY`.
- The API prompt must request structured JSON output for receipt fields.
- The response must be validated before saving.
- If Gemini returns invalid JSON or incomplete fields, the app must fall back to manual correction or seeded demo extraction.
- The UI must clearly distinguish extracted values, missing values, and user-edited values.

7.3 Extracted Data Review and Edit
- The system must display an editable extracted-data preview before saving to database.
- Users must be able to edit merchant, date, amount, currency, VAT/tax, category, and description.
- Required fields for save: receipt date, total amount, currency, and category.
- User edits must be logged as audit events.
- Saving creates or updates an ERSSmartBuddy receipt record in Neon only, not an ERS claim.

7.4 Warnings and Thresholds
Default prototype thresholds:
- Extraction confidence threshold: 80%.
- Amount edit anomaly threshold: 10%.

Warnings required:
- Low confidence below threshold.
- Missing required field.
- User-edited amount differs from extracted amount by more than 10%.
- Unsupported file type or file too large.

Finance acceptance focus:
- Receipt date, total amount, and expense category must be correct or clearly marked for manual correction.

7.5 Audit Log
The prototype must log:
- Login and logout or switch-user actions where feasible.
- File upload attempt.
- OCR extraction result.
- Extraction failure or fallback use.
- User edits.
- Warning creation.
- Save to database.

Audit logs should be visible in a prototype audit preview for stakeholder review.

7.6 Minimal Chat/Assistant UI
The UI may keep a lightweight assistant or guided panel, but Phase 0 success does not depend on a full chatbot. Quick actions are acceptable:
- Upload receipt.
- Try sample receipt.
- Review extracted data.
- Save to database.
- View update history.

7.7 Saved Receipt Records
The prototype must include a visible section that shows receipt records already saved to the database.

The saved records section must show:
- Merchant name
- Receipt date
- Total amount and currency
- Expense category
- Saved by user
- Last updated timestamp
- Extraction status or confidence summary
- Warning count or review-needed indicator

Users must be able to select a saved receipt record and view its details, including latest extracted fields, edited values, raw extracted text, warnings, and related update history.

7.8 Update History
The prototype must include a visible Update history section that shows what users have already changed or saved.

The update history section must show:
- Actor user name or email
- Event type
- Receipt record reference
- Changed field name, when applicable
- Old value and new value, when applicable
- Timestamp
- Extraction source or model, when applicable

Example update history events using the logged-in seeded user:
- Narin Pilot uploaded receipt `lunch.jpg`.
- Narin Pilot extracted data with Gemini.
- Narin Pilot changed total amount from `THB 1,250.00` to `THB 1,500.00`.
- Narin Pilot saved receipt record to database.

If no update history exists, the UI must show an empty state such as `No updates yet`.

8. Security, Privacy, and Compliance Requirements
- Do not commit `GEMINI_API_KEY`, `DATABASE_URL`, or any secret into source control.
- Uploaded receipt data must be treated as confidential prototype data.
- Store only what is needed for the prototype: metadata, extracted text, structured fields, warnings, and audit events.
- Avoid storing unnecessary binary receipt files in Neon.
- Mask confidential data where feasible before display, export, or future AI processing.
- Retention assumption remains 10 years unless superseded by company policy, but Phase 0 should avoid storing production ERS data.
- The prototype must clearly show that saved receipt records are not submitted to production ERS.
- Prototype login must not be presented as production-grade authentication.

9. Guardrails
Required Phase 0 guardrails:
- Prototype login before upload/save.
- Human review before saving extracted data to database.
- Clear no-real-submission labels.
- Structured response validation from Gemini.
- Manual fallback when extraction quality is insufficient.
- Audit logging for extraction, save-to-database, and edits.
- Amount-change anomaly warning.
- File type and file size validation.
- No use of general internet knowledge for reimbursement decisions.

10. Phase 0 Scope: OCR Prototype
Target duration: 3 days to 1 week.

Phase 0 includes:
- Standalone ERSSmartBuddy OCR prototype or simple mock ERS workspace.
- Prototype login with seeded users, active user display, and logout/switch-user support.
- Receipt upload for JPG, PNG, and text-based PDF where feasible.
- Gemini API-based OCR and structured extraction.
- Editable receipt record preview stored inside ERSSmartBuddy/Neon only.
- Manual correction and save to database.
- Confidence, missing-field, and amount-change warnings.
- Audit log preview.
- Neon PostgreSQL with Drizzle ORM for prototype persistence.
- Seeded sample receipts for normal, low-confidence, and amount-warning scenarios.
- Bright light-blue UX/UI theme.
- Clear labels for mock, saved-to-database, and no real ERS submission.
- Saved receipt records section.
- Update history section showing what each user changed or saved.

Phase 0 excludes:
- Production ERS API integration.
- Real claim submission.
- Real approver notification.
- Real IT ticket creation.
- Full policy Q&A.
- Production policy document ingestion.
- Handwritten receipt support.
- Full tax invoice validation.
- Production authentication, enterprise SSO, and full RBAC.
- Production-scale fraud detection.

11. Future Scope
Phase 1: Assistant MVP Pilot
Duration: approximately 3 months.

Add broader assistant workflows after OCR prototype validation:
- Pilot login or authenticated employee context.
- Thai and English UI and policy interaction support.
- Basic policy Q&A using approved or sample policy content with citations.
- Claim status lookup using seeded data or approved read-only ERS integration.
- Improved OCR feedback review process.
- Pilot group of approximately 10 users.

Phase 2: ERS Integration
Duration: 2 to 3 months.

Add approved ERS integrations:
- Real claim status retrieval.
- Claim detail retrieval.
- ERS draft handoff or claim creation if approved.
- Approver lookup.
- Notification resend if approved.
- ERS RBAC/access-control integration.

Phase 3: Hardening and Controlled Rollout
Duration: 1 to 2 months.

Add production readiness:
- Security review.
- UAT.
- Monitoring and performance readiness.
- Error handling and support process.
- Pilot feedback prioritization.
- Broader receipt format coverage.

Phase 4: Full Rollout
Roll out to broader employees after OCR quality, workflow value, security, and operational ownership are confirmed.

12. Success Metrics
Phase 0 OCR prototype metrics:
- At least 80% of demo receipts produce usable draft data or clear manual-correction guidance.
- Receipt date, total amount, and category are extracted correctly or clearly flagged for review.
- Users can complete login, upload, review, and save to database without developer intervention.
- Users can see saved receipt records after saving to database.
- Users can see update history showing what changed and who changed it.
- User can edit fields and trigger amount-change warning.
- Audit log reflects upload, extraction, edit, warning, and save.
- User attribution is visible in saved receipt records and update history.
- UI is readable, bright, modern, and usable on desktop and narrow/mobile viewport.
- Zero real ERS submissions or real notifications occur from the prototype.

Future MVP metrics:
- Reduce average employee receipt entry time by at least 70%.
- Reduce Finance claim rejection rate from baseline after pilot validation.
- Increase first-time-right claim submission rate.

13. Key Risks and Mitigations
Risk: Gemini OCR extracts incorrect receipt data.
Mitigation:
- Display editable extracted-data preview before save to database.
- Require employee review.
- Show low-confidence and missing-field warnings.
- Store extracted and edited values for audit comparison.

Risk: Gemini API returns inconsistent or invalid structured output.
Mitigation:
- Request strict JSON output.
- Validate with schema before save.
- Fall back to manual correction or seeded demo extraction.

Risk: OCR cost or quota becomes an issue.
Mitigation:
- Limit file size.
- Use sample receipts for repeated demos.
- Avoid unnecessary repeated extraction.
- Log extraction attempts for cost visibility.

Risk: Sensitive receipt data is exposed.
Mitigation:
- Keep secrets in environment variables only.
- Avoid committing sample files with real personal data.
- Avoid storing unnecessary binary files.
- Mask confidential values where feasible.

Risk: Stakeholders confuse saved database records with real ERS submission.
Mitigation:
- Use visible labels: Saved to database only, Mock, No real ERS submission.
- Use `Save to database` instead of `Submit` in the primary OCR flow.
- Do not connect production ERS APIs in Phase 0.

Risk: Prototype login is misunderstood as production access control.
Mitigation:
- Label login as prototype-only.
- Use seeded demo users only.
- Defer production SSO/RBAC to later phases.

Risk: Blue theme becomes too dark or enterprise-heavy.
Mitigation:
- Use a bright light-blue theme with white surfaces.
- Use dark navy only for text emphasis, not as the dominant background.
- Avoid dark header-heavy layouts.

14. System Architecture
Suggested Phase 0 architecture:

Frontend and Backend:
- Next.js + React + TypeScript.
- Single prototype workspace or standalone OCR portal.
- API routes for prototype login, upload/extract, draft update/save, bootstrap data, and audit preview.

OCR:
- Gemini API for OCR and structured receipt extraction.
- Prompt asks for structured JSON fields.
- Response is validated before persistence.
- Fallback path supports manual correction and seeded demo extraction.

Database:
- Neon PostgreSQL with Drizzle ORM.
- Store users, receipt records, receipt update history events, sample policy snippets if needed, mock claims if needed, and support/session data only if kept for future demos.

Environment variables:
- `DATABASE_URL` for Neon PostgreSQL.
- `GEMINI_API_KEY` for Gemini extraction.

Prototype boundaries:
- No production ERS data.
- No production claim submission.
- No production notification.
- No production IT ticket.
- No production SSO/RBAC.

15. User Experience Requirements
The OCR prototype should feel like a modern document review workspace, not a dark enterprise dashboard or a chatbot-first support portal.

Primary UX principles:
- The first screen should let users log in and upload or select a sample receipt quickly.
- Receipt upload and extracted draft review should be the visual priority.
- Chat or assistant features, if present, should be secondary and should not compete with the OCR workflow.
- Extraction progress must be visible.
- Extracted receipt data preview must be easy to scan and edit.
- Warnings must be visible next to the affected field and in a summary area.
- Users must always understand whether an action only saves to the prototype database or sends data to a real external system.
- The UI should be usable on desktop and narrow/mobile viewport.
- The audit log should be understandable to non-technical stakeholders.
- Saved receipt records and update history events must show which seeded user created, saved, or edited them.

Recommended layout:
- Top bar: product name, light-blue status labels, active user switcher, and mock/saved-to-database-only indicators.
- Step indicator: Upload -> Extract -> Review -> Save to database.
- Left panel: upload area, sample receipt action, and receipt preview.
- Center panel: editable extracted receipt fields.
- Right panel: confidence summary, missing-field checklist, warning summary, and no-ERS-submission notice.
- Bottom section: saved receipt records, update history timeline, and collapsible raw extracted text.

Field-level UX:
- Each important field should show whether it was extracted, edited, or needs review.
- Important fields are merchant, receipt date, total amount, currency, category, and VAT/tax.
- Low-confidence or missing fields should be highlighted directly beside the affected field.
- Raw extracted text should be available in a collapsible section for review.

Primary actions:
- Before upload: Upload receipt.
- After upload: Extract data.
- After extraction: Save to database.
- After save: View saved records or update history.

Secondary actions:
- Try sample receipt.
- Reset.
- Edit manually.
- Switch user.

16. Visual Design Direction
Theme: bright light-blue, clean, modern, and finance-friendly.

The interface should feel light and approachable, not dark, heavy, or overly corporate. Blue is the primary brand direction, but dark navy should be used mainly for text emphasis rather than large backgrounds.

Recommended palette:
- Page background: `#F8FBFF`
- Surface: `#FFFFFF`
- Soft blue panel: `#EFF6FF`
- Primary blue: `#2563EB`
- Primary blue hover: `#1D4ED8`
- Accent sky: `#38BDF8`
- Text navy: `#0F172A`
- Muted text: `#64748B`
- Border: `#D7E3F3`
- Success: `#16A34A`
- Warning: `#F59E0B`
- Danger: `#DC2626`

Visual rules:
- Use white cards and soft blue panels as the dominant surfaces.
- Use blue for primary actions, selected states, links, and progress indicators.
- Use green for completed states, amber for warnings, and red only for critical errors.
- Avoid full dark navy headers, dark gradients, dark cards, and text-heavy dark sections.
- Keep the interface bright even when using blue accents.
- Cards should use subtle borders and small-radius corners.
- Buttons and labels must remain readable on mobile and desktop.

17. Decisions and Open Questions
Confirmed decisions:
- OCR-first Phase 0 is the priority.
- OCR extraction should use Gemini API instead of Tesseract.
- Prototype login is seeded/demo-only and required before upload/save.
- `Narin Pilot` is the default seeded login user for demos and update-history examples.
- Neon PostgreSQL remains the prototype database.
- Receipt records are stored inside ERSSmartBuddy/Neon only.
- No production ERS submission in Phase 0.
- Common receipt formats are standard receipts and tax invoices.
- Finance OCR acceptance focuses on receipt date, total amount, and expense category.
- Prototype UI should use a bright light-blue theme, not a dark dashboard style.

Open questions:
- Which Gemini model should be used for the prototype extraction endpoint?
- What file size limit should be used for the demo?
- Should the Phase 0 UI stay as a mock ERS workspace or become a standalone OCR portal?
- Should the old `PRD.md` remain as historical scope, or should it be renamed to `PRD_original.md`?
- Should `PRD 2.md` be renamed to `PRD.md` after approval and become the new source of truth?

18. Launch Plan
Phase 0 demo script:
1. Open ERSSmartBuddy OCR prototype.
2. Sign in as a seeded prototype employee and confirm the active user profile is visible.
3. Upload a receipt or select a sample receipt.
4. See Gemini extraction loading state.
5. Review extracted receipt fields.
6. Confirm field-level confidence, missing-field states, and warning summary are visible.
7. Edit amount to trigger amount-change warning.
8. Fill or correct any missing required field.
9. Save receipt record to the prototype database.
10. Confirm no real ERS submission occurred.
11. Open Saved receipt records and Update history to verify saved data and user-attributed changes.
12. Confirm the UI is bright, blue-themed, readable, and not visually dark.

Phase 0 acceptance criteria:
- Prototype login works with seeded users and saved receipt records/update history are attributed to the active user.
- Gemini extraction endpoint is wired through environment variable configuration.
- Upload to saved receipt record flow works with at least one real receipt image.
- Fallback flow works when OCR fails or returns incomplete data.
- Edit and save to database works.
- Warning behavior works.
- Audit log updates.
- UI labels clearly show saved-to-database only and no real ERS submission.
- UI follows the bright light-blue design direction and remains usable on desktop and narrow/mobile viewport.
- Prototype is ready for stakeholder review.






