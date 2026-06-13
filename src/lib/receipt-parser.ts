import { FALLBACK_DRAFT, PILOT_USER, SAMPLE_RECEIPT_TEXT } from "./demo-data";
import type { ExtractionStatus, FieldConfidence, ReceiptDraft, Warning } from "./types";

const requiredFields = ["receiptDate", "totalAmount", "currency", "expenseCategory"] as const;

const categoryRules = [
  { category: "Client Meals", patterns: ["restaurant", "bistro", "dinner", "meal", "food", "cafe"] },
  { category: "Transportation", patterns: ["taxi", "grab", "fare", "transport"] },
  { category: "Accommodation", patterns: ["hotel", "lodging", "room"] },
];

function pickDate(text: string) {
  const match = text.match(/(?:date[:\s]*)?(\d{4}[-/]\d{1,2}[-/]\d{1,2}|\d{1,2}[-/]\d{1,2}[-/]\d{4})/i);
  if (!match) return "2026-06-04";
  const value = match[1].replaceAll("/", "-");
  const parts = value.split("-");
  if (parts[0].length === 4) return `${parts[0]}-${parts[1].padStart(2, "0")}-${parts[2].padStart(2, "0")}`;
  return `${parts[2]}-${parts[1].padStart(2, "0")}-${parts[0].padStart(2, "0")}`;
}

function pickMoney(text: string, label: "total" | "tax") {
  const labelPattern =
    label === "total"
      ? /(?:total|amount due|grand total)[^\d]*(?:THB)?\s*([\d,]+(?:\.\d{1,2})?)/i
      : /(?:vat|tax)[^\d]*(?:THB)?\s*([\d,]+(?:\.\d{1,2})?)/i;
  const labeled = text.match(labelPattern);
  if (labeled) return normalizeAmount(labeled[1]);

  if (label === "tax") return null;
  const amounts = [...text.matchAll(/(?:THB|USD|EUR)?\s*([\d,]+(?:\.\d{2}))/gi)].map((match) => normalizeAmount(match[1]));
  return amounts.at(-1) ?? "1250.00";
}

function pickMerchant(text: string) {
  const firstMeaningfulLine = text
    .split(/\r?\n/)
    .map((line) => line.trim())
    .find((line) => line.length > 3 && !/receipt|tax invoice|date|total|vat/i.test(line));

  return firstMeaningfulLine ?? "Unknown Merchant";
}

function pickCurrency(text: string) {
  if (/THB|baht/i.test(text)) return "THB";
  if (/\$|USD/i.test(text)) return "USD";
  if (/EUR/i.test(text)) return "EUR";
  return "THB";
}

function pickCategory(text: string) {
  const lower = text.toLowerCase();
  return categoryRules.find((rule) => rule.patterns.some((pattern) => lower.includes(pattern.toLowerCase())))?.category ?? "General Expense";
}

function normalizeAmount(value: string | number | null | undefined) {
  if (value === null || value === undefined || value === "") return null;
  const amount = Number(String(value).replaceAll(",", ""));
  if (!Number.isFinite(amount)) return null;
  return amount.toFixed(2);
}

function normalizeConfidence(value: number | null | undefined) {
  if (typeof value !== "number" || !Number.isFinite(value)) return 0.62;
  return Math.max(0, Math.min(1, value > 1 ? value / 100 : value));
}

function missingRequiredFields(input: Partial<Pick<ReceiptDraft, "receiptDate" | "totalAmount" | "currency" | "expenseCategory">>) {
  return requiredFields.filter((field) => !input[field] || String(input[field]).trim().length === 0);
}

export function calculateReceiptWarnings(input: {
  confidence: number;
  extractedTotalAmount: string;
  totalAmount: string;
  missingFields?: string[];
  extractionStatus?: ExtractionStatus;
}): Warning[] {
  const warnings: Warning[] = [];
  if (input.confidence < 0.8) {
    warnings.push({
      code: "LOW_EXTRACTION_CONFIDENCE",
      label: "Extraction confidence is below 80%; finance-critical fields need manual review.",
      severity: "warning",
    });
  }

  for (const field of input.missingFields ?? []) {
    warnings.push({
      code: `MISSING_${field.toUpperCase()}`,
      label: `${field} is missing and must be reviewed before saving.`,
      severity: "critical",
    });
  }

  if (input.extractionStatus === "fallback" || input.extractionStatus === "failed") {
    warnings.push({
      code: "FALLBACK_REVIEW_REQUIRED",
      label: "Gemini extraction was unavailable or incomplete; review manually before saving.",
      severity: "warning",
    });
  }

  const extracted = Number(input.extractedTotalAmount);
  const edited = Number(input.totalAmount);
  if (Number.isFinite(extracted) && Number.isFinite(edited) && extracted > 0) {
    const delta = Math.abs(edited - extracted) / extracted;
    if (delta > 0.1) {
      warnings.push({
        code: "AMOUNT_CHANGED_OVER_THRESHOLD",
        label: "Edited amount differs from extracted amount by more than 10%.",
        severity: "critical",
      });
    }
  }

  return warnings;
}

export function buildDraftFromText(input: {
  fileName: string;
  fileMimeType: string;
  text?: string;
  confidence?: number;
  extractionSource?: ReceiptDraft["extractionSource"];
  extractionStatus?: ExtractionStatus;
  extractionModel?: string | null;
  documentType?: string | null;
  description?: string | null;
  fieldConfidence?: FieldConfidence;
  missingFields?: string[];
  rawModelOutput?: Record<string, unknown> | null;
}): Omit<ReceiptDraft, "id" | "createdAt" | "updatedAt"> {
  const extractedText = input.text?.trim() || SAMPLE_RECEIPT_TEXT;
  const confidence = normalizeConfidence(input.confidence);
  const total = pickMoney(extractedText, "total") ?? "1250.00";
  const taxAmount = pickMoney(extractedText, "tax");
  const base = {
    receiptDate: pickDate(extractedText),
    totalAmount: total,
    currency: pickCurrency(extractedText),
    expenseCategory: pickCategory(extractedText),
  };
  const missingFields = input.missingFields ?? missingRequiredFields(base);
  const extractionStatus = input.extractionStatus ?? (input.text ? "partial" : "fallback");
  const warnings = calculateReceiptWarnings({
    confidence,
    extractedTotalAmount: total,
    totalAmount: total,
    missingFields,
    extractionStatus,
  });

  return {
    userId: PILOT_USER.id,
    fileName: input.fileName || FALLBACK_DRAFT.fileName,
    fileMimeType: input.fileMimeType || FALLBACK_DRAFT.fileMimeType,
    extractedText,
    extractionSource: input.extractionSource ?? (input.text ? "gemini" : "mock-fallback"),
    extractionStatus,
    extractionModel: input.extractionModel ?? null,
    documentType: input.documentType ?? "receipt",
    description: input.description ?? null,
    fieldConfidence: input.fieldConfidence ?? {},
    missingFields,
    rawModelOutput: input.rawModelOutput ?? null,
    merchantName: pickMerchant(extractedText),
    receiptDate: base.receiptDate,
    totalAmount: total,
    currency: base.currency,
    taxAmount,
    expenseCategory: base.expenseCategory,
    ocrConfidence: confidence.toFixed(3),
    extractedTotalAmount: total,
    status: "review",
    warnings,
  };
}

export function buildDraftFromStructured(input: {
  fileName: string;
  fileMimeType: string;
  extractedText: string;
  merchantName?: string | null;
  receiptDate?: string | null;
  totalAmount?: string | number | null;
  currency?: string | null;
  taxAmount?: string | number | null;
  expenseCategory?: string | null;
  description?: string | null;
  documentType?: string | null;
  confidence?: number | null;
  fieldConfidence?: FieldConfidence;
  extractionModel?: string | null;
  rawModelOutput?: Record<string, unknown> | null;
}): Omit<ReceiptDraft, "id" | "createdAt" | "updatedAt"> {
  const extractedText = input.extractedText.trim() || SAMPLE_RECEIPT_TEXT;
  const total = normalizeAmount(input.totalAmount) ?? pickMoney(extractedText, "total") ?? "0.00";
  const taxAmount = normalizeAmount(input.taxAmount) ?? pickMoney(extractedText, "tax");
  const confidence = normalizeConfidence(input.confidence);
  const fields = {
    receiptDate: input.receiptDate || pickDate(extractedText),
    totalAmount: total,
    currency: input.currency?.trim().toUpperCase() || pickCurrency(extractedText),
    expenseCategory: input.expenseCategory?.trim() || pickCategory(extractedText),
  };
  const missingFields = missingRequiredFields(fields);
  const extractionStatus: ExtractionStatus = missingFields.length > 0 ? "partial" : "success";
  const warnings = calculateReceiptWarnings({
    confidence,
    extractedTotalAmount: total,
    totalAmount: total,
    missingFields,
    extractionStatus,
  });

  return {
    userId: PILOT_USER.id,
    fileName: input.fileName,
    fileMimeType: input.fileMimeType,
    extractedText,
    extractionSource: "gemini",
    extractionStatus,
    extractionModel: input.extractionModel ?? null,
    documentType: input.documentType ?? "receipt",
    description: input.description ?? null,
    fieldConfidence: input.fieldConfidence ?? {},
    missingFields,
    rawModelOutput: input.rawModelOutput ?? null,
    merchantName: input.merchantName?.trim() || pickMerchant(extractedText),
    receiptDate: fields.receiptDate,
    totalAmount: total,
    currency: fields.currency,
    taxAmount,
    expenseCategory: fields.expenseCategory,
    ocrConfidence: confidence.toFixed(3),
    extractedTotalAmount: total,
    status: "review",
    warnings,
  };
}

export function recalculateDraftWarnings(
  draft: Pick<ReceiptDraft, "ocrConfidence" | "extractedTotalAmount" | "missingFields" | "extractionStatus">,
  totalAmount: string,
  missingFields = draft.missingFields,
) {
  return calculateReceiptWarnings({
    confidence: Number(draft.ocrConfidence),
    extractedTotalAmount: draft.extractedTotalAmount,
    totalAmount,
    missingFields,
    extractionStatus: draft.extractionStatus,
  });
}
