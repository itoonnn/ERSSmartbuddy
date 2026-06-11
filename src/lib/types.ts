export type Warning = {
  code: string;
  label: string;
  severity: "info" | "warning" | "critical";
};

export type UserProfile = {
  id: string;
  email: string;
  name: string;
  role: string;
  department: string;
  approverName: string;
};

export type ReceiptDraft = {
  id: string;
  userId: string;
  fileName: string;
  fileMimeType: string;
  extractedText: string;
  extractionSource: "ocr" | "pdf-text" | "mock-fallback" | "sample";
  merchantName: string;
  receiptDate: string;
  totalAmount: string;
  currency: string;
  taxAmount: string | null;
  expenseCategory: string;
  ocrConfidence: string;
  extractedTotalAmount: string;
  status: string;
  warnings: Warning[];
  createdAt: string;
  updatedAt: string;
};

export type PolicySnippet = {
  id: string;
  policyName: string;
  section: string;
  language: "en" | "th";
  topic: string;
  content: string;
};

export type ClaimStatus = {
  claimId: string;
  status: string;
  currentApprover: string;
  lastActionDate: string;
  pendingAction: string | null;
};

export type AuditEvent = {
  id: string;
  eventType: string;
  payload: Record<string, unknown>;
  createdAt: string;
};
