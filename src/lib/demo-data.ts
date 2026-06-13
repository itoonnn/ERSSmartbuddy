import type { AuditEvent, ClaimStatus, PolicySnippet, ReceiptDraft, UserProfile } from "./types";

export const PILOT_USER: UserProfile = {
  id: "11111111-1111-4111-8111-111111111111",
  email: "pilot.employee@example.com",
  name: "Narin Pilot",
  role: "employee",
  department: "Sales Operations",
  approverName: "Mali Approver",
};

export const SAMPLE_POLICY_SNIPPETS: PolicySnippet[] = [
  {
    id: "33333333-3333-4333-8333-333333333331",
    policyName: "Employee Expense Reimbursement Policy 2026",
    section: "Meals 3.1",
    language: "en",
    topic: "meal client dinner food",
    content: "Client meals may be reimbursed when they are business-related, include participant names, and include a valid receipt.",
  },
  {
    id: "33333333-3333-4333-8333-333333333332",
    policyName: "Employee Expense Reimbursement Policy 2026",
    section: "Meals 3.1",
    language: "th",
    topic: "à¸­à¸²à¸«à¸²à¸£ à¸¥à¸¹à¸à¸„à¹‰à¸² à¹€à¸¥à¸µà¹‰à¸¢à¸‡à¸£à¸±à¸šà¸£à¸­à¸‡",
    content: "à¸„à¹ˆà¸²à¸­à¸²à¸«à¸²à¸£à¸à¸±à¸šà¸¥à¸¹à¸à¸„à¹‰à¸²à¸ªà¸²à¸¡à¸²à¸£à¸–à¹€à¸šà¸´à¸à¹„à¸”à¹‰à¹€à¸¡à¸·à¹ˆà¸­à¹€à¸à¸µà¹ˆà¸¢à¸§à¸‚à¹‰à¸­à¸‡à¸à¸±à¸šà¸˜à¸¸à¸£à¸à¸´à¸ˆ à¸¡à¸µà¸£à¸²à¸¢à¸Šà¸·à¹ˆà¸­à¸œà¸¹à¹‰à¹€à¸‚à¹‰à¸²à¸£à¹ˆà¸§à¸¡ à¹à¸¥à¸°à¸¡à¸µà¹ƒà¸šà¹€à¸ªà¸£à¹‡à¸ˆà¸—à¸µà¹ˆà¸–à¸¹à¸à¸•à¹‰à¸­à¸‡",
  },
  {
    id: "33333333-3333-4333-8333-333333333333",
    policyName: "Employee Expense Reimbursement Policy 2026",
    section: "Travel 4.2",
    language: "en",
    topic: "hotel accommodation travel lodging",
    content: "Domestic hotel reimbursement requires an approved business trip and must follow the limit published by Accounting for the travel city.",
  },
  {
    id: "33333333-3333-4333-8333-333333333334",
    policyName: "Employee Expense Reimbursement Policy 2026",
    section: "Travel 4.2",
    language: "th",
    topic: "à¹‚à¸£à¸‡à¹à¸£à¸¡ à¸—à¸µà¹ˆà¸žà¸±à¸ à¹€à¸”à¸´à¸™à¸—à¸²à¸‡",
    content: "à¸„à¹ˆà¸²à¹‚à¸£à¸‡à¹à¸£à¸¡à¹ƒà¸™à¸›à¸£à¸°à¹€à¸—à¸¨à¸•à¹‰à¸­à¸‡à¹€à¸à¸µà¹ˆà¸¢à¸§à¸‚à¹‰à¸­à¸‡à¸à¸±à¸šà¸à¸²à¸£à¹€à¸”à¸´à¸™à¸—à¸²à¸‡à¹€à¸žà¸·à¹ˆà¸­à¸˜à¸¸à¸£à¸à¸´à¸ˆà¸—à¸µà¹ˆà¹„à¸”à¹‰à¸£à¸±à¸šà¸­à¸™à¸¸à¸¡à¸±à¸•à¸´ à¹à¸¥à¸°à¸•à¹‰à¸­à¸‡à¹„à¸¡à¹ˆà¹€à¸à¸´à¸™à¸§à¸‡à¹€à¸‡à¸´à¸™à¸—à¸µà¹ˆà¸à¹ˆà¸²à¸¢à¸šà¸±à¸à¸Šà¸µà¸à¸³à¸«à¸™à¸”",
  },
  {
    id: "33333333-3333-4333-8333-333333333335",
    policyName: "Employee Expense Reimbursement Policy 2026",
    section: "Transport 5.3",
    language: "en",
    topic: "taxi transport ride fare",
    content: "Taxi fare may be reimbursed when the route, business purpose, date, and fare amount are provided. A receipt is required when available.",
  },
  {
    id: "33333333-3333-4333-8333-333333333336",
    policyName: "Employee Expense Reimbursement Policy 2026",
    section: "Transport 5.3",
    language: "th",
    topic: "à¹à¸—à¹‡à¸à¸‹à¸µà¹ˆ à¸„à¹ˆà¸²à¹€à¸”à¸´à¸™à¸—à¸²à¸‡ à¸£à¸–",
    content: "à¸„à¹ˆà¸²à¹à¸—à¹‡à¸à¸‹à¸µà¹ˆà¸ªà¸²à¸¡à¸²à¸£à¸–à¹€à¸šà¸´à¸à¹„à¸”à¹‰à¹€à¸¡à¸·à¹ˆà¸­à¸£à¸°à¸šà¸¸à¹€à¸ªà¹‰à¸™à¸—à¸²à¸‡ à¸§à¸±à¸•à¸–à¸¸à¸›à¸£à¸°à¸ªà¸‡à¸„à¹Œà¸—à¸²à¸‡à¸˜à¸¸à¸£à¸à¸´à¸ˆ à¸§à¸±à¸™à¸—à¸µà¹ˆ à¹à¸¥à¸°à¸ˆà¸³à¸™à¸§à¸™à¹€à¸‡à¸´à¸™ à¹‚à¸”à¸¢à¸„à¸§à¸£à¹à¸™à¸šà¹ƒà¸šà¹€à¸ªà¸£à¹‡à¸ˆà¹€à¸¡à¸·à¹ˆà¸­à¸¡à¸µ",
  },
  {
    id: "33333333-3333-4333-8333-333333333337",
    policyName: "Employee Expense Reimbursement Policy 2026",
    section: "Receipts 2.4",
    language: "en",
    topic: "receipt tax invoice proof",
    content: "A standard receipt or tax invoice is required for reimbursement. Missing receipt cases require Finance review.",
  },
  {
    id: "33333333-3333-4333-8333-333333333338",
    policyName: "Employee Expense Reimbursement Policy 2026",
    section: "Receipts 2.4",
    language: "th",
    topic: "à¹ƒà¸šà¹€à¸ªà¸£à¹‡à¸ˆ à¹ƒà¸šà¸à¸³à¸à¸±à¸šà¸ à¸²à¸©à¸µ à¸«à¸¥à¸±à¸à¸à¸²à¸™",
    content: "à¸à¸²à¸£à¹€à¸šà¸´à¸à¸„à¹ˆà¸²à¹ƒà¸Šà¹‰à¸ˆà¹ˆà¸²à¸¢à¸•à¹‰à¸­à¸‡à¸¡à¸µà¹ƒà¸šà¹€à¸ªà¸£à¹‡à¸ˆà¸«à¸£à¸·à¸­à¹ƒà¸šà¸à¸³à¸à¸±à¸šà¸ à¸²à¸©à¸µ à¸à¸£à¸“à¸µà¹„à¸¡à¹ˆà¸¡à¸µà¸«à¸¥à¸±à¸à¸à¸²à¸™à¸•à¹‰à¸­à¸‡à¹ƒà¸«à¹‰à¸à¹ˆà¸²à¸¢à¸šà¸±à¸à¸Šà¸µà¸žà¸´à¸ˆà¸²à¸£à¸“à¸²",
  },
];

export const MOCK_CLAIMS: ClaimStatus[] = [
  {
    claimId: "CLM-1024",
    status: "Pending approval",
    currentApprover: "Mali Approver",
    lastActionDate: "2026-06-08",
    pendingAction: "Approver review required",
  },
  {
    claimId: "CLM-1019",
    status: "Approved",
    currentApprover: "Finance Review",
    lastActionDate: "2026-06-03",
    pendingAction: "Finance payment batch",
  },
  {
    claimId: "CLM-1007",
    status: "Returned for correction",
    currentApprover: "Narin Pilot",
    lastActionDate: "2026-05-29",
    pendingAction: "Upload clearer receipt",
  },
  {
    claimId: "CLM-0998",
    status: "Paid",
    currentApprover: "Completed",
    lastActionDate: "2026-05-21",
    pendingAction: null,
  },
];

export const SAMPLE_RECEIPT_TEXT = `Siam Client Bistro
Tax Invoice / Receipt
Date: 2026-06-04
Total: THB 1,250.00
VAT: THB 81.78
Business Dinner`;

export const FALLBACK_DRAFT: ReceiptDraft = {
  id: "22222222-2222-4222-8222-222222222222",
  userId: PILOT_USER.id,
  fileName: "sample-receipt-001.jpg",
  fileMimeType: "image/jpeg",
  extractedText: SAMPLE_RECEIPT_TEXT,
  extractionSource: "mock-fallback",
  extractionStatus: "fallback",
  extractionModel: "gemini-3.5-flash",
  documentType: "receipt",
  description: "Business dinner receipt for client meeting.",
  fieldConfidence: { merchantName: 0.86, receiptDate: 0.84, totalAmount: 0.86, currency: 0.9, taxAmount: 0.82, expenseCategory: 0.74 },
  missingFields: [],
  rawModelOutput: { source: "seeded fallback sample" },  merchantName: "Siam Client Bistro",
  receiptDate: "2026-06-04",
  totalAmount: "1250.00",
  currency: "THB",
  taxAmount: "81.78",
  expenseCategory: "Client Meals",
  ocrConfidence: "0.860",
  extractedTotalAmount: "1250.00",
  status: "review",
  warnings: [],
  createdAt: new Date().toISOString(),
  updatedAt: new Date().toISOString(),
};

export const EMPTY_AUDIT: AuditEvent[] = [];

export const TROUBLESHOOTING_STEPS: Record<string, string[]> = {
  "Upload failure": ["Check file type is JPG, PNG, or text-based PDF", "Confirm file size is under the prototype limit", "Refresh page", "Retry upload"],
  "Login or session issue": ["Re-login to ERS", "Confirm VPN or network status", "Clear browser cache", "Retry in a private browser window"],
  "Slow page or timeout": ["Refresh page", "Check network status", "Wait 1 minute and retry", "Capture the visible error message"],
  "File type or size issue": ["Use JPG, PNG, or text-based PDF", "Compress the file if it is too large", "Avoid password-protected PDF", "Retry upload"],
};
