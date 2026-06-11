import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { recalculateDraftWarnings } from "@/lib/receipt-parser";
import { listRecentDrafts, updateReceiptDraft, getPilotUser } from "@/lib/prototype-store";

const updateSchema = z.object({
  merchantName: z.string().min(1).optional(),
  receiptDate: z.string().min(1).optional(),
  totalAmount: z.string().min(1).optional(),
  currency: z.string().min(1).optional(),
  taxAmount: z.string().nullable().optional(),
  expenseCategory: z.string().min(1).optional(),
  status: z.string().optional(),
});

export async function PATCH(request: NextRequest, context: { params: Promise<{ draftId: string }> }) {
  const params = await context.params;
  const body = updateSchema.parse(await request.json());
  const user = await getPilotUser();
  const current = (await listRecentDrafts(50)).find((draft) => draft.id === params.draftId);

  if (!current) {
    return NextResponse.json({ error: "Draft not found" }, { status: 404 });
  }

  const totalAmount = body.totalAmount ?? current.totalAmount;
  const warnings = recalculateDraftWarnings(current, totalAmount);
  const draft = await updateReceiptDraft(params.draftId, user.id, { ...body, warnings });

  return NextResponse.json({ draft });
}
