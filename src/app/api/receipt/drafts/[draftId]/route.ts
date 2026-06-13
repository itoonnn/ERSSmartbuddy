import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { getActivePrototypeUser } from "@/lib/prototype-auth";
import { createAuditEvent, listRecentDrafts, updateReceiptDraft } from "@/lib/prototype-store";
import { recalculateDraftWarnings } from "@/lib/receipt-parser";
import type { ReceiptDraft } from "@/lib/types";

const editableFields = ["merchantName", "receiptDate", "totalAmount", "currency", "taxAmount", "expenseCategory", "description"] as const;

const updateSchema = z.object({
  merchantName: z.string().min(1).optional(),
  receiptDate: z.string().min(1).optional(),
  totalAmount: z.string().min(1).optional(),
  currency: z.string().min(1).optional(),
  taxAmount: z.string().nullable().optional(),
  expenseCategory: z.string().min(1).optional(),
  description: z.string().nullable().optional(),
  status: z.string().optional(),
});

function computeMissingFields(input: Pick<ReceiptDraft, "receiptDate" | "totalAmount" | "currency" | "expenseCategory">) {
  return (["receiptDate", "totalAmount", "currency", "expenseCategory"] as const).filter((field) => !input[field]);
}

export async function PATCH(request: NextRequest, context: { params: Promise<{ draftId: string }> }) {
  const params = await context.params;
  const body = updateSchema.parse(await request.json());
  const user = await getActivePrototypeUser();
  const current = (await listRecentDrafts(100, user.id)).find((draft) => draft.id === params.draftId);

  if (!current) {
    return NextResponse.json({ error: "Receipt record not found" }, { status: 404 });
  }

  const nextValues = { ...current, ...body };
  const changedFields = editableFields
    .filter((field) => body[field] !== undefined && body[field] !== current[field])
    .map((field) => ({ field, oldValue: current[field] ?? null, newValue: body[field] ?? null }));

  const missingFields = computeMissingFields(nextValues);
  const warnings = recalculateDraftWarnings(current, nextValues.totalAmount, missingFields);

  for (const change of changedFields) {
    await createAuditEvent(params.draftId, user.id, "receipt.field_edited", {
      receiptRecordId: params.draftId,
      ...change,
    });
  }

  const draft = await updateReceiptDraft(
    params.draftId,
    user.id,
    { ...body, status: "saved_to_database", missingFields, warnings },
    {
      receiptRecordId: params.draftId,
      changedFields,
      warningCount: warnings.length,
      extractionModel: current.extractionModel,
      source: current.extractionSource,
      savedToDatabaseOnly: true,
      noErsSubmission: true,
    },
  );

  if (!draft) {
    return NextResponse.json({ error: "Receipt record not found" }, { status: 404 });
  }

  return NextResponse.json({ draft });
}
