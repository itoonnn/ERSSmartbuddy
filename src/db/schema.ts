import { sql } from "drizzle-orm";
import {
  boolean,
  date,
  jsonb,
  numeric,
  pgTable,
  text,
  timestamp,
  uuid,
} from "drizzle-orm/pg-core";

export const users = pgTable("users", {
  id: uuid("id").defaultRandom().primaryKey(),
  email: text("email").notNull().unique(),
  name: text("name").notNull(),
  role: text("role").notNull(),
  department: text("department").notNull(),
  approverName: text("approver_name").notNull(),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
});

export const receiptDrafts = pgTable("receipt_drafts", {
  id: uuid("id").defaultRandom().primaryKey(),
  userId: uuid("user_id")
    .notNull()
    .references(() => users.id),
  fileName: text("file_name").notNull(),
  fileMimeType: text("file_mime_type").notNull(),
  extractedText: text("extracted_text").notNull(),
  extractionSource: text("extraction_source").notNull().default("gemini"),
  extractionStatus: text("extraction_status").notNull().default("fallback"),
  extractionModel: text("extraction_model"),
  documentType: text("document_type"),
  description: text("description"),
  fieldConfidence: jsonb("field_confidence")
    .$type<Record<string, number | null>>()
    .notNull()
    .default(sql`'{}'::jsonb`),
  missingFields: jsonb("missing_fields")
    .$type<string[]>()
    .notNull()
    .default(sql`'[]'::jsonb`),
  rawModelOutput: jsonb("raw_model_output").$type<Record<string, unknown> | null>(),
  merchantName: text("merchant_name").notNull(),
  receiptDate: date("receipt_date").notNull(),
  totalAmount: numeric("total_amount", { precision: 12, scale: 2 }).notNull(),
  currency: text("currency").notNull(),
  taxAmount: numeric("tax_amount", { precision: 12, scale: 2 }),
  expenseCategory: text("expense_category").notNull(),
  ocrConfidence: numeric("ocr_confidence", { precision: 4, scale: 3 }).notNull(),
  extractedTotalAmount: numeric("extracted_total_amount", {
    precision: 12,
    scale: 2,
  }).notNull(),
  status: text("status").notNull().default("review"),
  warnings: jsonb("warnings")
    .$type<Array<Record<string, unknown>>>()
    .notNull()
    .default(sql`'[]'::jsonb`),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).defaultNow().notNull(),
});

export const receiptAuditEvents = pgTable("receipt_audit_events", {
  id: uuid("id").defaultRandom().primaryKey(),
  receiptDraftId: uuid("receipt_draft_id")
    .notNull()
    .references(() => receiptDrafts.id),
  eventType: text("event_type").notNull(),
  actorUserId: uuid("actor_user_id")
    .notNull()
    .references(() => users.id),
  payload: jsonb("payload")
    .$type<Record<string, unknown>>()
    .notNull()
    .default(sql`'{}'::jsonb`),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
});

export const policySnippets = pgTable("policy_snippets", {
  id: uuid("id").defaultRandom().primaryKey(),
  policyName: text("policy_name").notNull(),
  section: text("section").notNull(),
  language: text("language").notNull(),
  topic: text("topic").notNull(),
  content: text("content").notNull(),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
});

export const policyQuestions = pgTable("policy_questions", {
  id: uuid("id").defaultRandom().primaryKey(),
  userId: uuid("user_id")
    .notNull()
    .references(() => users.id),
  question: text("question").notNull(),
  answer: text("answer").notNull(),
  citations: jsonb("citations")
    .$type<Array<Record<string, unknown>>>()
    .notNull()
    .default(sql`'[]'::jsonb`),
  answeredFromPolicy: boolean("answered_from_policy").notNull(),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
});

export const claimStatuses = pgTable("claim_statuses", {
  id: uuid("id").defaultRandom().primaryKey(),
  claimId: text("claim_id").notNull().unique(),
  userId: uuid("user_id")
    .notNull()
    .references(() => users.id),
  status: text("status").notNull(),
  currentApprover: text("current_approver").notNull(),
  lastActionDate: date("last_action_date").notNull(),
  pendingAction: text("pending_action"),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
});

export const supportSessions = pgTable("support_sessions", {
  id: uuid("id").defaultRandom().primaryKey(),
  userId: uuid("user_id")
    .notNull()
    .references(() => users.id),
  issueCategory: text("issue_category").notNull(),
  stepsAttempted: jsonb("steps_attempted")
    .$type<string[]>()
    .notNull()
    .default(sql`'[]'::jsonb`),
  userDescription: text("user_description").notNull(),
  escalationSummary: text("escalation_summary").notNull(),
  ticketCreated: boolean("ticket_created").notNull().default(false),
  logsAttached: boolean("logs_attached").notNull().default(false),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
});
