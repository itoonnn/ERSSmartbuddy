ERSSmartBuddy PRD

1. Product Overview
Product name: ERSSmartBuddy

Tagline: AI-powered employee expense assistant for faster, safer, and more guided reimbursement workflows.

ERSSmartBuddy is a web-based AI assistant embedded into the existing Expense Reimbursement System (ERS). It helps employees create expense claims from receipts, ask reimbursement policy questions, check claim status, and resolve common ERS issues before escalating to IT.

The product is designed as an assistant, not an autonomous decision-maker. Employees, approvers, Finance, and IT remain accountable for submission, approval, audit, and final support decisions.

2. Problem Statement
Employees spend excessive time manually entering receipt data into ERS. Manual data entry is repetitive, error-prone, and often results in Finance rejecting claims for correction.

Employees are uncertain about reimbursement policies and claim status. This creates repeated inquiries to HR, Finance, and approvers.

When ERS issues occur, employees often immediately open Incident Tickets, even for common user errors or known issues. This increases ticket volume and slows down IT support.

3. Goals
Reduce employee time spent entering expense claim details.
Reduce Finance rework caused by incomplete or incorrect expense submissions.
Help employees understand reimbursement policy using company-approved source documents.
Enable employees to check claim status and resend approver notifications from chat.
Reduce low-value Incident Tickets by guiding users through self-service troubleshooting first.
Create better Incident Tickets when escalation is needed by attaching error context and logs.
4. Non-Goals
ERSSmartBuddy will not approve or reject expense claims.
ERSSmartBuddy will not submit claims without explicit employee confirmation.
ERSSmartBuddy will not fine-tune or automatically update a shared AI model from user edits.
ERSSmartBuddy will not answer policy questions using general internet knowledge.
MVP will not support handwritten receipts or complex tax invoice validation beyond basic extraction.
5. Target Users
Employees: Submit expense claims, ask policy questions, check claim status, and troubleshoot ERS issues.
Approvers: Receive claim notifications and follow-up reminders.
Finance team: Review claims with fewer data-entry errors and clearer audit signals.
HR/Finance policy owners: Maintain reimbursement policy documents used by the assistant.
IT support team: Receive better Incident Tickets with logs, summaries, and user troubleshooting history.
Security and compliance teams: Review data handling, access control, guardrails, and auditability.
6. Core Use Cases
6.1 Receipt-to-Draft Claim
An employee uploads or captures a receipt image. ERSSmartBuddy extracts key fields and creates a draft expense transaction.

Expected extracted fields:

Merchant name
Receipt date
Total amount
Currency
Tax or VAT amount, when available
Expense category suggestion
Receipt image attachment
OCR confidence score
The employee reviews the draft preview, edits incorrect fields, and manually confirms submission.

Common MVP receipt formats include standard receipts and tax invoices. The MVP focuses on basic field extraction from these documents, not full tax invoice validation.

6.2 Policy Q&A
An employee asks questions such as:

"Can I reimburse client dinner?"
"What is the hotel limit for domestic travel?"
"Can I claim taxi fare without a tax invoice?"
ERSSmartBuddy answers only using approved reimbursement policy documents in production phases, or clearly labeled sample policy content in Prototype and MVP Pilot phases. Answers include source references such as document name, section, or page number.

6.3 Claim Status Inquiry
An employee asks about a submitted claim. In production phases, ERSSmartBuddy retrieves real-time claim status from ERS. In Prototype and MVP Pilot phases, the assistant may use mock, seeded, or limited read-only claim data to display:

Claim ID
Current status
Current approver
Last action date
Pending action, if any
If the claim is waiting for approval, the employee can trigger a resend notification to the current approver.

For Prototype and MVP Pilot phases, this flow may use seeded or mocked claim data to validate the user experience. Production ERS API integration is planned for a later integration phase unless approved ERS APIs are available earlier.

6.4 Self-Service IT Troubleshooting
When an employee encounters an ERS issue, ERSSmartBuddy guides them through known troubleshooting steps.

Examples:

Refresh page
Re-login
Clear cache
Check file format or file size
Retry upload
Confirm network or VPN status
If the issue remains unresolved in production phases, the employee can confirm ticket creation. ERSSmartBuddy summarizes the issue, attaches relevant error logs, and creates a ticket in the IT support system.

For Prototype and MVP Pilot phases, this use case ends with a copyable escalation summary instead of real ticket creation. Real ticket creation is reserved for the IT Support Integration phase.

7. Functional Requirements
7.1 Chat Widget
Phase 0 Prototype: The web app must provide a clickable chat widget inside a mock ERS workspace.
Phase 1 MVP Pilot: The web app must provide an ERSSmartBuddy chat widget for a small pilot group, with pilot authentication or seeded user context.
Future Integration: The widget must support role-based access based on existing ERS user identity.
The widget must support typed questions and guided actions.
The widget must display AI responses, source references, confidence indicators, and action buttons.
The widget must preserve conversation context within a user session.
7.2 Receipt Scanning
Users must be able to upload a receipt image from desktop or mobile browser.
The system must run OCR and extract structured receipt fields.
The system must display a draft preview before submission.
Users must be able to edit extracted fields.
User edits must be stored as audit trail and feedback logs.
User edits must not directly train or update a shared model.
If OCR confidence or parsing quality is below the configured threshold, the system must require manual entry.
If user-edited amount differs from OCR-extracted amount beyond the configured threshold, the system must flag the claim for Finance review.
Phase 1 MVP Pilot must create the draft inside ERSSmartBuddy only. It must not submit the draft into production ERS.
Phase 0 Prototype should support free document extraction for common receipt files, including JPG, PNG, and text-based PDF where feasible.
Phase 0 Prototype should parse extracted text into structured draft fields, with clear manual-entry fallback when free OCR confidence or parsing quality is insufficient.
Default thresholds for MVP:

OCR confidence threshold: 80%
Amount edit anomaly threshold: 10%
Finance acceptance focus: receipt date, total amount, and expense category must be correct or clearly marked for manual correction.
7.3 Policy Assistant
Phase 0 Prototype and Phase 1 MVP Pilot may use sample policy content based on the Employee Expense Reimbursement Policy 2026.
Production phases must answer policy questions only from the approved Employee Expense Reimbursement Policy 2026 and any formally approved supporting policy documents.
The assistant must use strict retrieval-augmented generation (RAG).
The assistant must cite source document references in every policy answer.
If the answer is not found in the approved documents, the assistant must state it cannot determine the answer and suggest contacting the responsible team.
The assistant must include a disclaimer that final approval depends on approver and Finance review.
7.4 Claim Status and Notification
Phase 0 Prototype must use mock claim status and mock resend notification behavior.
Phase 1 MVP Pilot must include the claim status and resend notification user flow because it is a priority experience. It may use seeded claim data or limited read-only ERS integration depending on API readiness.
Future Integration must retrieve claim status from ERS APIs.
Future Integration must only display claims accessible to the authenticated employee.
The assistant must show claim status in a concise structured format.
Users must be able to resend notification to the current approver when a claim is pending.
Notification resend actions must be rate-limited and logged.
7.5 IT Support Automation
Phase 0 Prototype and Phase 1 MVP Pilot must guide users through predefined troubleshooting steps and generate an escalation summary.
Phase 0 Prototype and Phase 1 MVP Pilot must clearly show that no real IT ticket is created.
Future Integration must require explicit user confirmation before creating an IT ticket.
Future Integration must attach available error logs and browser/session metadata allowed by company policy.
Future Integration must summarize the issue in a clear ticket description.
Future Integration must create or route support cases through the configured ERS support workflow first. External ITSM integration should be deferred unless a separate platform is confirmed.
Ticket creation must be logged with user ID, timestamp, error category, and troubleshooting steps attempted.
8. Security, Privacy, and Compliance Requirements
The system must use enterprise AI services where customer data is not used to train public models.
Personally identifiable information must be masked or minimized before AI processing when feasible.
Access control must follow existing ERS role-based access control (RBAC).
Employees must not be able to access other employees' claims unless already permitted by ERS.
All AI-assisted actions must be logged for audit.
AI must not approve claims, reject claims, submit claims, or create tickets without user confirmation.
Policy answers must be grounded in approved documents for production phases, or clearly labeled sample policy content for Prototype and MVP Pilot phases.
Prompt injection attempts must be filtered or blocked.
Uploaded receipt images and extracted data must comply with company retention policy.
Receipt images, AI prompts, model outputs, extracted fields, and audit logs must be retained for 10 years unless superseded by a stricter company retention policy.
Confidential data must be masked where feasible before storage, display, export, or AI processing.
9. AI Guardrails
ERSSmartBuddy must use guardrails to reduce hallucination, data leakage, and unsafe actions.

Required guardrails:

Strict RAG for policy answers.
Input filtering for prompt injection and unrelated questions.
Output validation for policy answers, citations, and unsupported claims.
Confidence thresholds for OCR extraction.
Human-in-the-loop review before expense submission.
Manual confirmation before notification resend or ticket creation.
Anomaly detection for suspicious amount edits.
Audit logging for all AI-generated drafts, user edits, and actions.
10. MVP Scope
MVP duration: 3 months.

MVP pilot size: Start with a small pilot group of approximately 10 users, then expand only after stakeholder review.

MVP includes:

Web-based ERSSmartBuddy chat widget for pilot usage.
Printed receipt upload and OCR extraction.
Basic extraction support for standard receipts and tax invoices.
Draft expense transaction preview stored inside ERSSmartBuddy only.
Manual correction and submit confirmation flow.
Basic policy Q&A using sample policy content.
Thai and English language support for MVP user interactions and policy Q&A.
Source citation for policy answers.
Confidence threshold handling.
Audit trail for receipt extraction and user edits.
Claim status and resend notification user flow using seeded data or limited read-only ERS integration, depending on API readiness.
Guided troubleshooting flow with copyable escalation summary.
MVP excludes:

Handwritten receipt support.
Full tax invoice validation.
Multi-language support beyond Thai and English.
Direct IT ticket integration.
Production-grade real-time claim status integration.
Production approver notification resend integration, unless approved ERS APIs are ready during MVP.
Claim draft submission into production ERS.
Automatic model personalization.
Production-scale anomaly detection beyond simple threshold rules.
Production policy document ingestion.
11. Future Scope
Phase 2A: ERS Integration includes:

ERS API integration for real-time claim status.
ERS API integration for expense claim creation or draft handoff, if approved by Finance and ERS owners.
ERS API integration for claim detail retrieval.
Resend approver notification from chat.
ERS RBAC and access-control integration.
Production claim draft handoff or submission flow, if approved by Finance and ERS owners.

Phase 2B: IT Support Integration includes:

IT support case routing through the ERS support workflow.
Error log retrieval and ticket summarization.
Expanded troubleshooting flows.
Rate limiting, duplicate ticket prevention, and ticket audit logs.

Phase 3: Controlled Rollout and Hardening includes:

Security review.
User acceptance testing.
Performance and monitoring readiness.
Pilot feedback analysis.
Finance and IT support operating process readiness.

Phase 4: Full Rollout includes:

Full rollout to all employees.
Feedback dashboard for Finance and IT.
Advanced anomaly detection.
Broader receipt format coverage.
Continuous improvement based on audited feedback logs.
12. Success Metrics
Reduce average employee receipt entry time by at least 70%.
Reduce Finance claim rejection rate from baseline (e.g., 20%) to below 5%.
Reduce repeated HR/Finance policy inquiries.
Reduce low-value ERS-related Incident Tickets.
Increase first-time-right claim submission rate.
Maintain policy answer citation coverage at 100%.
Maintain zero AI-autonomous claim approvals or submissions.
13. Key Risks and Mitigations
Risk: OCR extracts incorrect receipt data.
Mitigation:

Display draft preview before submission.
Require employee confirmation.
Use confidence score threshold.
Require manual entry when confidence is low.
Risk: User edits extracted amount to commit fraud.
Mitigation:

Store OCR output and user edits in audit trail.
Flag amount changes beyond threshold.
Route suspicious claims to Finance review.
Do not use user edits to automatically train a shared model.
Risk: AI gives incorrect policy advice.
Mitigation:

Use strict RAG from approved policy documents only.
Include source citations in every policy answer.
Refuse to answer when evidence is unavailable.
Display disclaimer that final approval depends on approver and Finance review.
Risk: Auto-ticket feature increases IT workload.
Mitigation:

Require guided troubleshooting before ticket creation.
Require explicit user confirmation.
Rate-limit repeated ticket creation.
Attach logs and structured summaries to improve ticket quality.
Risk: Sensitive data is exposed to unauthorized users.
Mitigation:

Enforce ERS RBAC.
Minimize and mask PII before AI processing where feasible.
Log access and actions.
Use enterprise AI services with appropriate data processing commitments.
14. System Architecture
Suggested architecture:

Frontend & Backend: React and Next.js chat widget embedded in ERS web UI.
AI Core: Prototype should avoid paid AI dependencies where feasible by using deterministic flows, rules, seeded sample answers, and optional local/open-source models. Enterprise AI services may be evaluated later for MVP or production if budget and security approval are available.
OCR: Prototype should use free/open-source OCR tooling where feasible, such as Tesseract OCR for images and PDF text extraction for text-based PDFs. Paid OCR services such as Azure AI Document Intelligence may be evaluated later for production accuracy.
RAG Store: Vector database or managed search index containing sample content based on the Employee Expense Reimbursement Policy 2026 for Prototype and MVP Pilot, then the approved policy document for production phases.
ERS Integration: Prototype and MVP Pilot may use mock or seeded claim data. Production integration requires existing ERS APIs for expense claim creation or draft handoff, claim detail retrieval, approver information, and approver notifications.
IT Support Integration: Prototype and MVP Pilot should use mock escalation summary behavior only. Production integration should route support cases through the ERS support workflow first, unless another platform is confirmed later.
Database: Neon PostgreSQL with Drizzle ORM for Prototype and MVP Pilot.
Database setup: The prototype must use a Neon project connection string stored in a local environment variable named DATABASE_URL. Drizzle migrations must be generated and applied before stakeholder demo.
Security: Enterprise identity, RBAC, audit logs, PII masking, and guardrail services.
15. User Experience Requirements
The assistant must feel like part of the ERS workflow, not a separate support portal.
Receipt scanning must lead to a clear, editable preview.
AI answers must be concise and source-backed.
Risk flags must be visible to Finance and approvers, not hidden from the review workflow.
Error handling must be clear and actionable.
Users must always understand whether an action is only a draft versus when it will send a notification, submit a claim, or create a ticket.
16. Decisions and Remaining Open Questions
Confirmed decisions:

ERS APIs needed for integration include expense claim creation or draft handoff, claim detail retrieval, and approver notification.
The authoritative policy document is Employee Expense Reimbursement Policy 2026.
MVP must support Thai and English.
Common receipt formats are standard receipts and tax invoices.
Finance OCR acceptance focuses on correct receipt date, total amount, and expense category.
The first IT support integration target is the ERS support workflow.
Receipt images, AI prompts, model outputs, extracted fields, and audit logs should be retained for 10 years.
Confidential data must be masked where feasible.
Accounting owns policy document updates and approval.

Remaining open questions:

Which ERS API endpoints and authentication method are available for the prototype, MVP Pilot, and production integration phases?
Which 10 pilot users or departments should join the first MVP Pilot?
What logs can be collected without violating privacy or security policies?
What exact masking rules apply to Confidential data in receipts, prompts, model outputs, and audit logs?
17. Launch Plan
Phase 0: Prototype
Duration: 2 to 4 weeks.

Objective:

Build a clickable web prototype that validates the core ERSSmartBuddy user experience, AI guardrail behavior, and review workflows before MVP development.

Prototype principles:

Use realistic ERS screens and sample data, but do not connect to production ERS, Finance, HR, ITSM, identity, or policy systems.
Use mock APIs and seeded data for receipt extraction, policy answers, claim status, notification resend, troubleshooting, and escalation summary.
Clearly label all prototype-only actions so reviewers understand that no claim is submitted, no approver notification is sent, and no IT ticket is created.
Prioritize end-to-end workflow validation over production-grade backend integration.

Prototype deliverables:

Mock ERS workspace with embedded ERSSmartBuddy chat widget.
Neon PostgreSQL prototype database configured with Drizzle ORM migrations.
Receipt upload or sample receipt selection flow.
Real document upload and free/open-source OCR extraction for printed receipts, with mock fallback when extraction is unavailable or fails.
Editable draft expense preview with merchant, date, amount, currency, tax or VAT, category suggestion, attachment, and confidence score.
Confidence warning when OCR confidence is below the prototype threshold.
Amount-change warning when user-edited amount differs from extracted amount beyond the prototype threshold.
Prototype audit event display or log view showing extraction result, user edits, and confirmation actions.
Policy Q&A flow using sample approved policy content with citations.
Unsupported policy question refusal flow.
Mock claim status inquiry flow with claim ID, status, approver, last action date, and pending action.
Mock resend approver notification confirmation flow.
Guided IT troubleshooting flow using predefined issue categories and step checklist.
Copyable IT escalation summary after troubleshooting is completed.
Demo seed data and scripted walkthrough for stakeholder review.

Prototype user flows:

1. Employee opens the mock ERS workspace and launches ERSSmartBuddy.
2. Employee uploads or selects a sample printed receipt.
3. Assistant returns a mock extracted draft with confidence scores.
4. Employee reviews and edits extracted fields.
5. Prototype flags low-confidence fields and significant amount changes.
6. Employee confirms the draft preview, with the interface making clear this is not a real ERS submission.
7. Employee asks a supported reimbursement policy question and receives a cited answer.
8. Employee asks an unsupported policy question and receives a refusal with escalation guidance.
9. Employee checks the status of a mock claim.
10. Employee confirms a mock resend notification to the current approver.
11. Employee selects an ERS issue category and completes guided troubleshooting steps.
12. Prototype generates a copyable IT escalation summary, with clear messaging that no ticket was created.

Prototype screens and components:

ERS workspace shell: navigation, claim summary area, and assistant entry point.
Assistant chat panel: conversation history, guided action buttons, citations, confidence indicators, and confirmation prompts.
Receipt intake: upload control, sample receipt picker, preview area, and extraction loading state.
Draft expense preview: editable fields, validation states, confidence badges, amount warning, and confirmation controls.
Policy answer card: concise answer, source reference, disclaimer, and unsupported-answer state.
Claim status card: structured status details and resend notification action.
Troubleshooting checklist: issue category selector, step-by-step checklist, completion state, and escalation summary.
Audit log preview: timestamped prototype events for extraction, edits, warnings, and user confirmations.

Prototype data requirements:

Neon database tables and seed data for users, receipt drafts, receipt audit events, policy questions, mock claim statuses, and support sessions.
At least 3 sample printed receipts covering normal, low-confidence, and amount-warning scenarios.
At least 8 sample policy snippets covering meals, hotel limits, taxi claims, receipt requirements, approval rules, unsupported edge cases, and final-review disclaimer.
At least 4 mock claims covering pending approval, approved, rejected or returned for correction, and paid status.
At least 4 troubleshooting categories covering upload failure, login/session issue, slow page or timeout, and file format or file size issue.
Seeded user profile with employee role, department, approver, and permitted claim list.

Prototype acceptance criteria:

Reviewers can complete the full demo script without developer intervention.
Receipt flow shows extracted values, allows edits, and displays confidence and amount-change warnings.
Policy answers always include citations when supported by sample policy content.
Unsupported policy questions are refused instead of answered from general knowledge.
Claim status lookup only shows seeded claims available to the prototype employee.
Resend notification flow requires explicit confirmation and clearly states it is a mock action.
Troubleshooting flow requires users to complete or acknowledge predefined steps before escalation summary generation.
Escalation summary is copyable and includes issue category, attempted steps, user description, timestamp, and mock environment details.
All AI-assisted prototype actions are represented in the audit log preview.
Prototype UI clearly distinguishes draft, mock, and real-world actions.

Prototype exclusions:

No production ERS API integration.
No real claim submission.
No real approver notification.
No real IT ticket creation.
No production policy document ingestion.
No enterprise identity or RBAC integration beyond seeded prototype roles.
No paid or production OCR service requirement. Prototype should use free/open-source OCR where feasible, with mock extraction fallback acceptable for demo resilience.
No production database requirement. Prototype persistence should use Neon PostgreSQL with prototype-only data and must not store production ERS data.

Prototype database setup requirements:

Create a Neon project for ERSSmartBuddy prototype data.
Store the Neon connection string in DATABASE_URL using a local environment file such as .env.local.
Do not commit DATABASE_URL or database credentials to source control.
Use Drizzle ORM schema and migrations to create prototype tables.
Run migration before demo and verify tables are available in Neon or Drizzle Studio.
Seed demo users, mock claims, sample policy records, and sample troubleshooting data before stakeholder review.
Store uploaded receipt file metadata and extracted text or fields in Neon, but avoid storing unnecessary binary file data in the database.

Prototype review gates:

Product owner confirms core workflows match the intended ERS assistant experience.
Finance confirms draft preview fields, warning behavior, and audit trail expectations are understandable.
HR or Finance policy owner confirms policy answer and refusal patterns are acceptable.
IT support confirms troubleshooting flow and escalation summary content are useful.
Security or compliance reviewer confirms prototype labels, guardrail behavior, and data-handling assumptions are clear.

Phase 0 exit criteria:

Clickable prototype is available for stakeholder review.
Neon prototype database is configured, migrated, seeded, and used by the demo flows.
Demo script is documented and runnable.
Stakeholder feedback is captured and prioritized.
MVP requirements are updated based on prototype findings.
Open questions blocking MVP implementation are identified with owners.

Phase 1: MVP Pilot
Duration: 3 months.

Deliver receipt scanning for printed receipts, ERSSmartBuddy-owned draft preview, manual correction, basic policy Q&A using sample policy content, strict citation, confidence thresholds, audit logging, claim status and resend notification flow, and guided troubleshooting summary for a small pilot group of approximately 10 users.

Phase 1 constraints:

Draft claims are stored inside ERSSmartBuddy only and are not submitted into production ERS.
Policy answers use sample policy content unless production policy documents are formally approved for MVP use.
Claim status and resend notification may use seeded data or limited read-only ERS integration depending on API readiness.
Troubleshooting may generate an escalation summary, but no real IT ticket is created.

Phase 2A: ERS Integration
Duration: 2 to 3 months.

Connect real ERS claim status, approver lookup, notification resend, ERS RBAC/access control, and any approved claim draft handoff or submission flow.

Phase 2B: IT Support Integration
Duration: 2 to 3 months.

Connect guided troubleshooting to the production IT support process through the ERS support workflow first, including case creation or routing if approved, error log retrieval, ticket summarization, duplicate prevention, and audit logging.

Phase 3: Controlled Rollout and Hardening
Duration: 1 to 2 months.

Complete security review, user acceptance testing, performance readiness, monitoring, operational handover, and pilot feedback prioritization before broad release.

Phase 4: Full Rollout
Roll out to production users, monitor success metrics, collect feedback, improve extraction quality, expand supported receipt and policy scenarios, and prepare Finance and IT dashboards.
