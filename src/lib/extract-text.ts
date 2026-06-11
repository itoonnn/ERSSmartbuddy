import { buildDraftFromText } from "./receipt-parser";
import type { ReceiptDraft } from "./types";

async function extractImageText(buffer: Buffer) {
  const { createWorker } = (await optionalImport("tesseract.js")) as {
    createWorker: (language: string) => Promise<{
      recognize: (image: Buffer) => Promise<{ data: { text: string; confidence: number } }>;
      terminate: () => Promise<void>;
    }>;
  };
  const worker = await createWorker("eng");
  try {
    const result = await worker.recognize(buffer);
    return {
      text: result.data.text,
      confidence: Math.max(0, Math.min(1, result.data.confidence / 100)),
    };
  } finally {
    await worker.terminate();
  }
}

async function extractPdfText(buffer: Buffer) {
  const pdfParse = ((await optionalImport("pdf-parse")) as { default: (input: Buffer) => Promise<{ text: string }> }).default;
  const parsed = await pdfParse(buffer);
  return {
    text: parsed.text,
    confidence: parsed.text.trim().length > 50 ? 0.84 : 0.55,
  };
}

async function optionalImport(packageName: string) {
  try {
    return await new Function("specifier", "return import(specifier)")(packageName);
  } catch {
    throw new Error(`${packageName} is not installed; using prototype fallback extraction.`);
  }
}

export async function extractReceiptDraft(file: File): Promise<Omit<ReceiptDraft, "id" | "createdAt" | "updatedAt">> {
  const buffer = Buffer.from(await file.arrayBuffer());
  const mime = file.type || "application/octet-stream";

  try {
    if (mime.includes("pdf") || file.name.toLowerCase().endsWith(".pdf")) {
      const result = await extractPdfText(buffer);
      return buildDraftFromText({
        fileName: file.name,
        fileMimeType: mime,
        text: result.text,
        confidence: result.confidence,
        extractionSource: "pdf-text",
      });
    }

    if (mime.startsWith("image/")) {
      const result = await extractImageText(buffer);
      return buildDraftFromText({
        fileName: file.name,
        fileMimeType: mime,
        text: result.text,
        confidence: result.confidence,
        extractionSource: "ocr",
      });
    }
  } catch {
    return buildDraftFromText({
      fileName: file.name,
      fileMimeType: mime,
      extractionSource: "mock-fallback",
    });
  }

  return buildDraftFromText({
    fileName: file.name,
    fileMimeType: mime,
    extractionSource: "mock-fallback",
  });
}
