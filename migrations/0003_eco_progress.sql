-- Create eco_progress table for simplified eco system
CREATE TABLE "eco_progress" (
	"user_id" text PRIMARY KEY NOT NULL,
	"completed_task_ids" jsonb NOT NULL,
	"points" integer DEFAULT 0 NOT NULL,
	"feedback" jsonb NOT NULL,
	"updated_at" text DEFAULT now()
);
--> statement-breakpoint
