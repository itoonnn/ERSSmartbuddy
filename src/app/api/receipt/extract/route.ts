import { NextRequest, NextResponse } from "next/server";
import { extractReceiptDraft } from "@/lib/extract-text";
import { createReceiptDraft, getPilotUser } from "@/lib/prototype-store";

export async function POST(request: NextRequest) {
  const form = await request.formData();
  const file = form.get("file");

  if (!(file instanceof File)) {
    return NextResponse.json({ error: "file is required" }, { status: 400 });
  }

  const user = await getPilotUser();
  const extracted = await extractReceiptDraft(file);
  const draft = await createReceiptDraft({ ...extracted, userId: user.id });

  return NextResponse.json({ draft });
}
