import { GoogleGenAI } from "@google/genai";
import { z } from "zod";
import { buildDraftFromStructured, buildDraftFromText } from "./receipt-parser";
import type { ReceiptDraft } from "./types";

const geminiReceiptSchema = z.object({
  merchantName: z.string().nullable().optional(),
  receiptDate: z.string().nullable().optional(),
  totalAmount: z.union([z.string(), z.number()]).nullable().optional(),
  currency: z.string().nullable().optional(),
  taxAmount: z.union([z.string(), z.number()]).nullable().optional(),
  expenseCategory: z.string().nullable().optional(),
  description: z.string().nullable().optional(),
  documentType: z.string().nullable().optional(),
  rawExtractedText: z.string().nullable().optional(),
  confidence: z.number().nullable().optional(),
  fieldConfidence: z.record(z.number().nullable()).optional(),
});

type ExtractedReceipt = z.infer<typeof geminiReceiptSchema>;

const prompt = `Extract receipt or tax invoice data from the uploaded document.
Return JSON only. Do not wrap in markdown.
Use this exact JSON shape:
{
  "merchantName": string | null,
  "receiptDate": "YYYY-MM-DD" | null,
  "totalAmount": number | string | null,
  "currency": "THB" | "USD" | "EUR" | string | null,
  "taxAmount": number | string | null,
  "expenseCategory": string | null,
  "description": string | null,
  "documentType": "receipt" | "tax_invoice" | "other" | string | null,
  "rawExtractedText": string | null,
  "confidence": number between 0 and 1,
  "fieldConfidence": { "merchantName": number, "receiptDate": number, "totalAmount": number, "currency": number, "taxAmount": number, "expenseCategory": number }
}
If a field is not visible, return null for that field and lower confidence.`;

function stripJsonFences(value: string) {
  return value.trim().replace(/^```(?:json)?/i, "").replace(/```$/i, "").trim();
}

function parseGeminiJson(text: string): ExtractedReceipt {
  const parsed = JSON.parse(stripJsonFences(text));
  return geminiReceiptSchema.parse(parsed);
}

function fallbackDraft(file: File, mime: string, reason: string): Omit<ReceiptDraft, "id" | "createdAt" | "updatedAt"> {
  return buildDraftFromText({
    fileName: file.name,
    fileMimeType: mime,
    confidence: 0.52,
    extractionSource: "mock-fallback",
    extractionStatus: "fallback",
    extractionModel: process.env.GEMINI_MODEL ?? "gemini-3.5-flash",
    missingFields: ["receiptDate", "totalAmount", "expenseCategory"],
    rawModelOutput: { fallbackReason: reason },
  });
}

export function getMaxReceiptUploadBytes() {
  const mb = Number(process.env.MAX_RECEIPT_UPLOAD_MB ?? "10");
  const safeMb = Number.isFinite(mb) && mb > 0 ? mb : 10;
  return safeMb * 1024 * 1024;
}

export const supportedReceiptMimeTypes = new Set([
  "image/jpeg",
  "image/png",
  "image/webp",
  "application/pdf",
]);

export async function extractReceiptDraft(file: File): Promise<Omit<ReceiptDraft, "id" | "createdAt" | "updatedAt">> {
  const buffer = Buffer.from(await file.arrayBuffer());
  const mime = file.type || "application/octet-stream";
  const model = process.env.GEMINI_MODEL ?? "gemini-3.5-flash";

  if (!process.env.GEMINI_API_KEY) {
    return fallbackDraft(file, mime, "GEMINI_API_KEY is not configured.");
  }

  try {
    const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
    const response = await ai.models.generateContent({
      model,
      contents: [
        {
          role: "user",
          parts: [
            { text: prompt },
            { inlineData: { mimeType: mime, data: buffer.toString("base64") } },
          ],
        },
      ],
      config: {
        responseMimeType: "application/json",
        temperature: 0,
      },
    });

    const responseText = response.text;
    if (!responseText) {
      return fallbackDraft(file, mime, "Gemini returned an empty response.");
    }

    const extracted = parseGeminiJson(responseText);
    return buildDraftFromStructured({
      fileName: file.name,
      fileMimeType: mime,
      extractedText: extracted.rawExtractedText ?? responseText,
      merchantName: extracted.merchantName,
      receiptDate: extracted.receiptDate,
      totalAmount: extracted.totalAmount,
      currency: extracted.currency,
      taxAmount: extracted.taxAmount,
      expenseCategory: extracted.expenseCategory,
      description: extracted.description,
      documentType: extracted.documentType,
      confidence: extracted.confidence,
      fieldConfidence: extracted.fieldConfidence,
      extractionModel: model,
      rawModelOutput: extracted as Record<string, unknown>,
    });
  } catch (error) {
    return fallbackDraft(file, mime, error instanceof Error ? error.message : "Gemini extraction failed.");
  }
}
