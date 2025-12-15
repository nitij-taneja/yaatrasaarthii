ALTER TABLE "chat_messages" ALTER COLUMN "timestamp" SET DEFAULT '2025-12-12T16:47:40.700Z';--> statement-breakpoint
ALTER TABLE "user_locations" ALTER COLUMN "timestamp" SET DEFAULT '2025-12-12T16:47:40.702Z';--> statement-breakpoint
ALTER TABLE "users" ADD COLUMN "name" text;--> statement-breakpoint
ALTER TABLE "users" ADD COLUMN "email" text;--> statement-breakpoint
ALTER TABLE "users" ADD COLUMN "eco_profile_points" integer DEFAULT 0;--> statement-breakpoint
ALTER TABLE "users" ADD COLUMN "latitude" real;--> statement-breakpoint
ALTER TABLE "users" ADD COLUMN "longitude" real;--> statement-breakpoint
ALTER TABLE "users" ADD COLUMN "location_name" text;--> statement-breakpoint
ALTER TABLE "users" ADD COLUMN "created_at" text DEFAULT '2025-12-12T16:47:40.692Z';