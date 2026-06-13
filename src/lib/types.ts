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

export type ExtractionStatus = "success" | "partial" | "failed" | "fallback";
export type ExtractionSource = "gemini" | "mock-fallback" | "sample" | "manual";

export type FieldConfidence = Record<string, number | null>;

export type ReceiptDraft = {
  id: string;
  userId: string;
  fileName: string;
  fileMimeType: string;
  extractedText: string;
  extractionSource: ExtractionSource;
  extractionStatus: ExtractionStatus;
  extractionModel: string | null;
  documentType: string | null;
  description: string | null;
  fieldConfidence: FieldConfidence;
  missingFields: string[];
  rawModelOutput: Record<string, unknown> | null;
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
  receiptDraftId: string | null;
  eventType: string;
  actorUserId: string | null;
  actorName?: string | null;
  actorEmail?: string | null;
  payload: Record<string, unknown>;
  createdAt: string;
};
