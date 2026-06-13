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

function toUser(row: typeof users.$inferSelect): UserProfile {
  return {
    id: row.id,
    email: row.email,
    name: row.name,
    role: row.role,
    department: row.department,
    approverName: row.approverName,
  };
}

function toDraft(row: typeof receiptDrafts.$inferSelect): ReceiptDraft {
  return {
    id: row.id,
    userId: row.userId,
    fileName: row.fileName,
    fileMimeType: row.fileMimeType,
    extractedText: row.extractedText,
    extractionSource: row.extractionSource as ReceiptDraft["extractionSource"],
    extractionStatus: row.extractionStatus as ReceiptDraft["extractionStatus"],
    extractionModel: row.extractionModel,
    documentType: row.documentType,
    description: row.description,
    fieldConfidence: row.fieldConfidence ?? {},
    missingFields: row.missingFields ?? [],
    rawModelOutput: row.rawModelOutput ?? null,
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

function toAudit(row: typeof receiptAuditEvents.$inferSelect, actor?: UserProfile | null): AuditEvent {
  return {
    id: row.id,
    receiptDraftId: row.receiptDraftId,
    eventType: row.eventType,
    actorUserId: row.actorUserId,
    actorName: actor?.name ?? null,
    actorEmail: actor?.email ?? null,
    payload: row.payload,
    createdAt: row.createdAt.toISOString(),
  };
}

async function ensurePilotUser() {
  const db = getDb();
  if (!db) return PILOT_USER;

  const [existing] = await db.select().from(users).where(eq(users.email, PILOT_USER.email)).limit(1);
  if (existing) return toUser(existing);

  const [created] = await db.insert(users).values(PILOT_USER).onConflictDoNothing().returning();
  return created ? toUser(created) : PILOT_USER;
}

export async function listUsers(): Promise<UserProfile[]> {
  const db = getDb();
  if (!db) return memory.users;

  const rows = await db.select().from(users).limit(10);
  if (rows.length === 0) return [await ensurePilotUser()];
  return rows.map(toUser);
}

export async function getUserById(id: string): Promise<UserProfile | null> {
  const db = getDb();
  if (!db) return memory.users.find((user) => user.id === id) ?? null;

  const [row] = await db.select().from(users).where(eq(users.id, id)).limit(1);
  return row ? toUser(row) : null;
}

export async function getUserByEmail(email: string): Promise<UserProfile | null> {
  const db = getDb();
  if (!db) return memory.users.find((user) => user.email.toLowerCase() === email.toLowerCase()) ?? null;

  const [row] = await db.select().from(users).where(eq(users.email, email.toLowerCase())).limit(1);
  return row ? toUser(row) : null;
}

export async function getPilotUser(): Promise<UserProfile> {
  return ensurePilotUser();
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
    await createAuditEvent(draft.id, input.userId, "receipt.uploaded", {
      fileName: draft.fileName,
      fileMimeType: draft.fileMimeType,
    });
    await createAuditEvent(draft.id, input.userId, "receipt.extracted", {
      source: draft.extractionSource,
      status: draft.extractionStatus,
      model: draft.extractionModel,
      warnings: draft.warnings,
    });
    if (draft.extractionStatus === "fallback") {
      await createAuditEvent(draft.id, input.userId, "receipt.fallback_used", {
        reason: draft.rawModelOutput?.fallbackReason ?? "fallback extraction state",
      });
    }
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
      extractionStatus: input.extractionStatus,
      extractionModel: input.extractionModel,
      documentType: input.documentType,
      description: input.description,
      fieldConfidence: input.fieldConfidence,
      missingFields: input.missingFields,
      rawModelOutput: input.rawModelOutput,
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

  await createAuditEvent(draft.id, input.userId, "receipt.uploaded", {
    fileName: input.fileName,
    fileMimeType: input.fileMimeType,
  });
  await createAuditEvent(draft.id, input.userId, "receipt.extracted", {
    source: input.extractionSource,
    status: input.extractionStatus,
    model: input.extractionModel,
    warnings: input.warnings,
  });
  if (input.extractionStatus === "fallback") {
    await createAuditEvent(draft.id, input.userId, "receipt.fallback_used", {
      reason: input.rawModelOutput?.fallbackReason ?? "fallback extraction state",
    });
  }

  return toDraft(draft);
}

export async function updateReceiptDraft(
  id: string,
  userId: string,
  changes: Partial<Pick<ReceiptDraft, "merchantName" | "receiptDate" | "totalAmount" | "currency" | "taxAmount" | "expenseCategory" | "description" | "warnings" | "status" | "missingFields">>,
  auditPayload: Record<string, unknown> = { changes },
) {
  const db = getDb();
  if (!db) {
    const index = memory.drafts.findIndex((draft) => draft.id === id && draft.userId === userId);
    if (index === -1) return null;
    memory.drafts[index] = { ...memory.drafts[index], ...changes, updatedAt: now() };
    await createAuditEvent(id, userId, "receipt.saved_to_database", auditPayload);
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
  await createAuditEvent(id, userId, "receipt.saved_to_database", auditPayload);
  return toDraft(draft);
}

export async function createAuditEvent(receiptDraftId: string, actorUserId: string, eventType: string, payload: Record<string, unknown>) {
  const db = getDb();
  const actor = memory.users.find((user) => user.id === actorUserId) ?? null;
  if (!db) {
    memory.audit.unshift({
      id: crypto.randomUUID(),
      receiptDraftId,
      eventType,
      actorUserId,
      actorName: actor?.name ?? null,
      actorEmail: actor?.email ?? null,
      payload,
      createdAt: now(),
    });
    return;
  }

  await db.insert(receiptAuditEvents).values({
    receiptDraftId,
    actorUserId,
    eventType,
    payload,
  });
}

export async function listRecentDrafts(limit = 5, userId?: string) {
  const db = getDb();
  if (!db) {
    const drafts = userId ? memory.drafts.filter((draft) => draft.userId === userId) : memory.drafts;
    return drafts.slice(0, limit);
  }

  const rows = userId
    ? await db.select().from(receiptDrafts).where(eq(receiptDrafts.userId, userId)).orderBy(desc(receiptDrafts.updatedAt)).limit(limit)
    : await db.select().from(receiptDrafts).orderBy(desc(receiptDrafts.updatedAt)).limit(limit);
  return rows.map(toDraft);
}

export async function listAuditEvents(limit = 20) {
  const db = getDb();
  if (!db) return memory.audit.slice(0, limit);

  const [rows, userRows] = await Promise.all([
    db.select().from(receiptAuditEvents).orderBy(desc(receiptAuditEvents.createdAt)).limit(limit),
    db.select().from(users),
  ]);
  const actorMap = new Map(userRows.map((user) => [user.id, toUser(user)]));
  return rows.map((row) => toAudit(row, actorMap.get(row.actorUserId)));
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
