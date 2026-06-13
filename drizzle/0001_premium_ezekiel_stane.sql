ALTER TABLE "receipt_drafts" ALTER COLUMN "extraction_source" SET DEFAULT 'gemini';--> statement-breakpoint
ALTER TABLE "receipt_drafts" ALTER COLUMN "status" SET DEFAULT 'review';--> statement-breakpoint
ALTER TABLE "receipt_drafts" ADD COLUMN "extraction_status" text DEFAULT 'fallback' NOT NULL;--> statement-breakpoint
ALTER TABLE "receipt_drafts" ADD COLUMN "extraction_model" text;--> statement-breakpoint
ALTER TABLE "receipt_drafts" ADD COLUMN "document_type" text;--> statement-breakpoint
ALTER TABLE "receipt_drafts" ADD COLUMN "description" text;--> statement-breakpoint
ALTER TABLE "receipt_drafts" ADD COLUMN "field_confidence" jsonb DEFAULT '{}'::jsonb NOT NULL;--> statement-breakpoint
ALTER TABLE "receipt_drafts" ADD COLUMN "missing_fields" jsonb DEFAULT '[]'::jsonb NOT NULL;--> statement-breakpoint
ALTER TABLE "receipt_drafts" ADD COLUMN "raw_model_output" jsonb;