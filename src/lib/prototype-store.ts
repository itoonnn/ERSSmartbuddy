import { and, desc, eq } from "drizzle-orm";
import { getDb, hasDatabaseUrl } from "@/db";
import {
  claimStatuses,
  policyQuestions,
  policySnippets,
  receiptAuditEvents,
  receiptDrafts,
  supportSessions,
  users,
} from "@/db/schema";
import {
  EMPTY_AUDIT,
  FALLBACK_DRAFT,
  MOCK_CLAIMS,
  PILOT_USER,
  SAMPLE_POLICY_SNIPPETS,
} from "./demo-data";
import type { AuditEvent, ClaimStatus, PolicySnippet, ReceiptDraft, UserProfile, Warning } from "./types";

const memory = {
  users: [PILOT_USER],
  drafts: [FALLBACK_DRAFT],
  audit: EMPTY_AUDIT as AuditEvent[],
  policy: [...SAMPLE_POLICY_SNIPPETS],
  claims: [...MOCK_CLAIMS],
};

function now() {
  return new Date().toISOString();
}

function toDraft(row: typeof receiptDrafts.$inferSelect): ReceiptDraft {
  return {
    id: row.id,
    userId: row.userId,
    fileName: row.fileName,
    fileMimeType: row.fileMimeType,
    extractedText: row.extractedText,
    extractionSource: row.extractionSource as ReceiptDraft["extractionSource"],
    merchantName: row.merchantName,
    receiptDate: row.receiptDate,
    totalAmount: row.totalAmount,
    currency: row.currency,
    taxAmount: row.taxAmount,
    expenseCategory: row.expenseCategory,
    ocrConfidence: row.ocrConfidence,
    extractedTotalAmount: row.extractedTotalAmount,
    status: row.status,
    warnings: row.warnings as Warning[],
    createdAt: row.createdAt.toISOString(),
    updatedAt: row.updatedAt.toISOString(),
  };
}

function toAudit(row: typeof receiptAuditEvents.$inferSelect): AuditEvent {
  return {
    id: row.id,
    eventType: row.eventType,
    payload: row.payload,
    createdAt: row.createdAt.toISOString(),
  };
}

export async function getPilotUser(): Promise<UserProfile> {
  const db = getDb();
  if (!db) return PILOT_USER;

  const [user] = await db.select().from(users).where(eq(users.email, PILOT_USER.email)).limit(1);
  return user ?? PILOT_USER;
}

export async function createReceiptDraft(input: Omit<ReceiptDraft, "id" | "createdAt" | "updatedAt">) {
  const db = getDb();
  if (!db) {
    const draft: ReceiptDraft = {
      ...input,
      id: crypto.randomUUID(),
      createdAt: now(),
      updatedAt: now(),
    };
    memory.drafts.unshift(draft);
    memory.audit.unshift({
      id: crypto.randomUUID(),
      eventType: "receipt.extracted",
      payload: { draftId: draft.id, source: draft.extractionSource, warnings: draft.warnings },
      createdAt: now(),
    });
    return draft;
  }

  const [draft] = await db
    .insert(receiptDrafts)
    .values({
      userId: input.userId,
      fileName: input.fileName,
      fileMimeType: input.fileMimeType,
      extractedText: input.extractedText,
      extractionSource: input.extractionSource,
      merchantName: input.merchantName,
      receiptDate: input.receiptDate,
      totalAmount: input.totalAmount,
      currency: input.currency,
      taxAmount: input.taxAmount,
      expenseCategory: input.expenseCategory,
      ocrConfidence: input.ocrConfidence,
      extractedTotalAmount: input.extractedTotalAmount,
      status: input.status,
      warnings: input.warnings,
    })
    .returning();

  await createAuditEvent(draft.id, input.userId, "receipt.extracted", {
    source: input.extractionSource,
    warnings: input.warnings,
  });

  return toDraft(draft);
}

export async function updateReceiptDraft(
  id: string,
  userId: string,
  changes: Partial<Pick<ReceiptDraft, "merchantName" | "receiptDate" | "totalAmount" | "currency" | "taxAmount" | "expenseCategory" | "warnings" | "status">>,
) {
  const db = getDb();
  if (!db) {
    const index = memory.drafts.findIndex((draft) => draft.id === id);
    if (index === -1) return null;
    memory.drafts[index] = { ...memory.drafts[index], ...changes, updatedAt: now() };
    memory.audit.unshift({
      id: crypto.randomUUID(),
      eventType: "receipt.edited",
      payload: { draftId: id, changes },
      createdAt: now(),
    });
    return memory.drafts[index];
  }

  const [draft] = await db
    .update(receiptDrafts)
    .set({
      ...changes,
      updatedAt: new Date(),
    })
    .where(and(eq(receiptDrafts.id, id), eq(receiptDrafts.userId, userId)))
    .returning();

  if (!draft) return null;
  await createAuditEvent(id, userId, "receipt.edited", { changes });
  return toDraft(draft);
}

export async function createAuditEvent(receiptDraftId: string, actorUserId: string, eventType: string, payload: Record<string, unknown>) {
  const db = getDb();
  if (!db) {
    memory.audit.unshift({ id: crypto.randomUUID(), eventType, payload, createdAt: now() });
    return;
  }

  await db.insert(receiptAuditEvents).values({
    receiptDraftId,
    actorUserId,
    eventType,
    payload,
  });
}

export async function listRecentDrafts(limit = 5) {
  const db = getDb();
  if (!db) return memory.drafts.slice(0, limit);

  const rows = await db.select().from(receiptDrafts).orderBy(desc(receiptDrafts.createdAt)).limit(limit);
  return rows.map(toDraft);
}

export async function listAuditEvents(limit = 20) {
  const db = getDb();
  if (!db) return memory.audit.slice(0, limit);

  const rows = await db.select().from(receiptAuditEvents).orderBy(desc(receiptAuditEvents.createdAt)).limit(limit);
  return rows.map(toAudit);
}

export async function listPolicySnippets() {
  const db = getDb();
  if (!db) return memory.policy;

  const rows = await db.select().from(policySnippets);
  if (rows.length === 0) return SAMPLE_POLICY_SNIPPETS;
  return rows as PolicySnippet[];
}

export async function savePolicyQuestion(input: {
  userId: string;
  question: string;
  answer: string;
  citations: Array<Record<string, unknown>>;
  answeredFromPolicy: boolean;
}) {
  const db = getDb();
  if (!db) return;

  await db.insert(policyQuestions).values(input);
}

export async function getClaimStatus(claimId: string): Promise<ClaimStatus | null> {
  const db = getDb();
  if (!db) return memory.claims.find((claim) => claim.claimId.toLowerCase() === claimId.toLowerCase()) ?? null;

  const [claim] = await db.select().from(claimStatuses).where(eq(claimStatuses.claimId, claimId.toUpperCase())).limit(1);
  return claim ?? null;
}

export async function listClaims() {
  const db = getDb();
  if (!db) return memory.claims;

  const rows = await db.select().from(claimStatuses).limit(10);
  return rows;
}

export async function createSupportSession(input: {
  userId: string;
  issueCategory: string;
  stepsAttempted: string[];
  userDescription: string;
  escalationSummary: string;
}) {
  const db = getDb();
  if (!db) return { id: crypto.randomUUID(), ticketCreated: false, logsAttached: false, createdAt: now(), ...input };

  const [session] = await db
    .insert(supportSessions)
    .values({
      ...input,
      ticketCreated: false,
      logsAttached: false,
    })
    .returning();

  return session;
}

export { hasDatabaseUrl };
