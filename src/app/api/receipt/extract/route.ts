import { NextRequest, NextResponse } from "next/server";
import { extractReceiptDraft, getMaxReceiptUploadBytes, supportedReceiptMimeTypes } from "@/lib/extract-text";
import { getActivePrototypeUser } from "@/lib/prototype-auth";
import { createReceiptDraft } from "@/lib/prototype-store";

export async function POST(request: NextRequest) {
  const form = await request.formData();
  const file = form.get("file");

  if (!(file instanceof File)) {
    return NextResponse.json({ error: "file is required" }, { status: 400 });
  }

  const mime = file.type || "application/octet-stream";
  if (!supportedReceiptMimeTypes.has(mime)) {
    return NextResponse.json({ error: "Unsupported file type. Use JPG, PNG, WEBP, or PDF." }, { status: 415 });
  }

  const maxBytes = getMaxReceiptUploadBytes();
  if (file.size > maxBytes) {
    return NextResponse.json({ error: `File is too large. Limit is ${Math.round(maxBytes / 1024 / 1024)}MB.` }, { status: 413 });
  }

  const user = await getActivePrototypeUser();
  const extracted = await extractReceiptDraft(file);
  const draft = await createReceiptDraft({ ...extracted, userId: user.id });

  return NextResponse.json({ draft });
}
