# API Specification

All routes are prototype-only and run inside the Next.js app. They must not call production ERS, send real notifications, or create real IT tickets.

## `GET /api/bootstrap`

Loads initial workspace data.

Response:

```json
{
  "user": {
    "id": "11111111-1111-4111-8111-111111111111",
    "email": "pilot.employee@example.com",
    "name": "Narin Pilot",
    "role": "employee",
    "department": "Sales Operations",
    "approverName": "Mali Approver"
  },
  "claims": [],
  "drafts": [],
  "audit": [],
  "databaseConnected": true
}
```

## `POST /api/chat`

Routes a user message through the rule-based assistant.

Request:

```json
{
  "message": "Can I reimburse client dinner?"
}
```

Response:

```json
{
  "type": "policy",
  "title": "Policy answer",
  "message": "Client meals may be reimbursed...",
  "data": {
    "citations": [
      {
        "policyName": "Employee Expense Reimbursement Policy 2026",
        "section": "Meals 3.1",
        "language": "en"
      }
    ],
    "answeredFromPolicy": true
  }
}
```

Unsupported questions return a refusal and `answeredFromPolicy=false`.

## `POST /api/receipt/extract`

Accepts multipart form data with `file`.

Behavior:

- Supports JPG, PNG, PDF, and fallback sample text.
- Attempts optional OCR/PDF extraction where available.
- Falls back to seeded extraction when extraction fails.
- Creates a receipt draft and audit event.
- Does not store unnecessary binary file data in Neon.

Response:

```json
{
  "draft": {
    "id": "uuid",
    "merchantName": "Siam Client Bistro",
    "receiptDate": "2026-06-04",
    "totalAmount": "1250.00",
    "currency": "THB",
    "taxAmount": "81.78",
    "expenseCategory": "Client Meals",
    "ocrConfidence": "0.860",
    "warnings": []
  }
}
```

## `PATCH /api/receipt/drafts/:draftId`

Updates edited draft fields and recalculates warnings.

Request:

```json
{
  "merchantName": "Siam Client Bistro",
  "receiptDate": "2026-06-04",
  "totalAmount": "1500.00",
  "currency": "THB",
  "taxAmount": "81.78",
  "expenseCategory": "Client Meals",
  "status": "draft_saved"
}
```

Warnings:

- `LOW_OCR_CONFIDENCE` when confidence is below 80%
- `AMOUNT_CHANGED_OVER_THRESHOLD` when edited amount differs by more than 10%

## `GET /api/claims/:claimId`

Returns a seeded mock claim only.

Response:

```json
{
  "claim": {
    "claimId": "CLM-1024",
    "status": "Pending approval",
    "currentApprover": "Mali Approver",
    "lastActionDate": "2026-06-08",
    "pendingAction": "Approver review required"
  }
}
```

## `POST /api/claims/:claimId/resend`

Confirms a mock resend. No notification is sent.

Response:

```json
{
  "ok": true,
  "mock": true,
  "message": "Mock resend confirmed for CLM-1024. No real approver notification was sent."
}
```

## `POST /api/support/session`

Creates a troubleshooting summary. No ticket is created.

Request:

```json
{
  "issueCategory": "Upload failure",
  "stepsAttempted": ["Refresh page", "Retry upload"],
  "userDescription": "Upload fails after selecting a JPG receipt."
}
```

Response:

```json
{
  "ticketCreated": false,
  "logsAttached": false,
  "message": "No real IT ticket was created.",
  "escalationSummary": "Issue category: Upload failure..."
}
```
