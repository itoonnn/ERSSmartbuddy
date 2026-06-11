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
    topic: "อาหาร ลูกค้า เลี้ยงรับรอง",
    content: "ค่าอาหารกับลูกค้าสามารถเบิกได้เมื่อเกี่ยวข้องกับธุรกิจ มีรายชื่อผู้เข้าร่วม และมีใบเสร็จที่ถูกต้อง",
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
    topic: "โรงแรม ที่พัก เดินทาง",
    content: "ค่าโรงแรมในประเทศต้องเกี่ยวข้องกับการเดินทางเพื่อธุรกิจที่ได้รับอนุมัติ และต้องไม่เกินวงเงินที่ฝ่ายบัญชีกำหนด",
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
    topic: "แท็กซี่ ค่าเดินทาง รถ",
    content: "ค่าแท็กซี่สามารถเบิกได้เมื่อระบุเส้นทาง วัตถุประสงค์ทางธุรกิจ วันที่ และจำนวนเงิน โดยควรแนบใบเสร็จเมื่อมี",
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
    topic: "ใบเสร็จ ใบกำกับภาษี หลักฐาน",
    content: "การเบิกค่าใช้จ่ายต้องมีใบเสร็จหรือใบกำกับภาษี กรณีไม่มีหลักฐานต้องให้ฝ่ายบัญชีพิจารณา",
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
  merchantName: "Siam Client Bistro",
  receiptDate: "2026-06-04",
  totalAmount: "1250.00",
  currency: "THB",
  taxAmount: "81.78",
  expenseCategory: "Client Meals",
  ocrConfidence: "0.860",
  extractedTotalAmount: "1250.00",
  status: "draft",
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
