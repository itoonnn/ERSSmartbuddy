import { FALLBACK_DRAFT, PILOT_USER, SAMPLE_RECEIPT_TEXT } from "./demo-data";
import type { ReceiptDraft, Warning } from "./types";

const categoryRules = [
  { category: "Client Meals", patterns: ["restaurant", "bistro", "dinner", "meal", "food", "cafe", "อาหาร"] },
  { category: "Transportation", patterns: ["taxi", "grab", "fare", "transport", "แท็กซี่", "เดินทาง"] },
  { category: "Accommodation", patterns: ["hotel", "lodging", "room", "โรงแรม", "ที่พัก"] },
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
      ? /(?:total|amount due|grand total|ยอดรวม|รวมสุทธิ)[^\d]*(?:THB|฿)?\s*([\d,]+(?:\.\d{1,2})?)/i
      : /(?:vat|tax|ภาษี)[^\d]*(?:THB|฿)?\s*([\d,]+(?:\.\d{1,2})?)/i;
  const labeled = text.match(labelPattern);
  if (labeled) return labeled[1].replaceAll(",", "");

  if (label === "tax") return null;
  const amounts = [...text.matchAll(/(?:THB|฿)?\s*([\d,]+(?:\.\d{2}))/gi)].map((match) => match[1].replaceAll(",", ""));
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
  if (/฿|THB/i.test(text)) return "THB";
  if (/\$|USD/i.test(text)) return "USD";
  if (/EUR|€/i.test(text)) return "EUR";
  return "THB";
}

function pickCategory(text: string) {
  const lower = text.toLowerCase();
  return categoryRules.find((rule) => rule.patterns.some((pattern) => lower.includes(pattern.toLowerCase())))?.category ?? "General Expense";
}

function calculateWarnings(confidence: number, extractedTotal: string, total: string): Warning[] {
  const warnings: Warning[] = [];
  if (confidence < 0.8) {
    warnings.push({
      code: "LOW_OCR_CONFIDENCE",
      label: "OCR confidence is below 80%; Finance-critical fields need manual review.",
      severity: "warning",
    });
  }

  const extracted = Number(extractedTotal);
  const edited = Number(total);
  if (Number.isFinite(extracted) && Number.isFinite(edited) && extracted > 0) {
    const delta = Math.abs(edited - extracted) / extracted;
    if (delta > 0.1) {
      warnings.push({
        code: "AMOUNT_CHANGED_OVER_THRESHOLD",
        label: "Edited amount differs from OCR amount by more than 10%.",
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
}): Omit<ReceiptDraft, "id" | "createdAt" | "updatedAt"> {
  const extractedText = input.text?.trim() || SAMPLE_RECEIPT_TEXT;
  const confidence = input.confidence ?? (input.text ? 0.82 : 0.62);
  const total = pickMoney(extractedText, "total") ?? "1250.00";
  const taxAmount = pickMoney(extractedText, "tax");
  const warnings = calculateWarnings(confidence, total, total);

  return {
    userId: PILOT_USER.id,
    fileName: input.fileName || FALLBACK_DRAFT.fileName,
    fileMimeType: input.fileMimeType || FALLBACK_DRAFT.fileMimeType,
    extractedText,
    extractionSource: input.extractionSource ?? (input.text ? "ocr" : "mock-fallback"),
    merchantName: pickMerchant(extractedText),
    receiptDate: pickDate(extractedText),
    totalAmount: total,
    currency: pickCurrency(extractedText),
    taxAmount,
    expenseCategory: pickCategory(extractedText),
    ocrConfidence: confidence.toFixed(3),
    extractedTotalAmount: total,
    status: "draft",
    warnings,
  };
}

export function recalculateDraftWarnings(draft: Pick<ReceiptDraft, "ocrConfidence" | "extractedTotalAmount">, totalAmount: string) {
  return calculateWarnings(Number(draft.ocrConfidence), draft.extractedTotalAmount, totalAmount);
}
