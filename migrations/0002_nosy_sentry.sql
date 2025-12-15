CREATE TABLE "album_history" (
	"id" text PRIMARY KEY NOT NULL,
	"user_id" text NOT NULL,
	"title" text NOT NULL,
	"story" text,
	"photo_urls" text,
	"video_url" text,
	"generated_images" text,
	"audio_url" text,
	"language" text DEFAULT 'en',
	"context" text,
	"created_at" text DEFAULT '2025-12-12T16:53:29.570Z'
);
--> statement-breakpoint
CREATE TABLE "eco_tasks" (
	"id" text PRIMARY KEY NOT NULL,
	"user_id" text NOT NULL,
	"task_type" text NOT NULL,
	"title" text NOT NULL,
	"description" text NOT NULL,
	"points" integer DEFAULT 10 NOT NULL,
	"verification_required" boolean DEFAULT true,
	"image_url" text,
	"status" text DEFAULT 'pending' NOT NULL,
	"ai_verification" text,
	"created_at" text DEFAULT '2025-12-12T16:53:29.569Z',
	"completed_at" text
);
--> statement-breakpoint
CREATE TABLE "festivals" (
	"id" text PRIMARY KEY NOT NULL,
	"name" text NOT NULL,
	"name_hindi" text,
	"name_local" text,
	"category" text NOT NULL,
	"location" text NOT NULL,
	"date_type" text NOT NULL,
	"month_occurs" text,
	"duration" text,
	"description" text NOT NULL,
	"significance" text,
	"rituals" text,
	"attractions" text,
	"image_url" text,
	"source" text,
	"source_url" text
);
--> statement-breakpoint
CREATE TABLE "food_culture" (
	"id" text PRIMARY KEY NOT NULL,
	"name" text NOT NULL,
	"name_hindi" text,
	"category" text NOT NULL,
	"region" text NOT NULL,
	"description" text NOT NULL,
	"ingredients" text,
	"preparation" text,
	"significance" text,
	"image_url" text,
	"best_place" text,
	"source" text,
	"source_url" text
);
--> statement-breakpoint
CREATE TABLE "social_posts" (
	"id" text PRIMARY KEY NOT NULL,
	"user_id" text NOT NULL,
	"user_name" text NOT NULL,
	"content" text,
	"media_urls" text,
	"hashtags" text,
	"location" text,
	"likes" integer DEFAULT 0,
	"comments" integer DEFAULT 0,
	"shares" integer DEFAULT 0,
	"is_album_post" boolean DEFAULT false,
	"album_id" text,
	"created_at" text DEFAULT '2025-12-12T16:53:29.569Z'
);
--> statement-breakpoint
ALTER TABLE "chat_messages" ALTER COLUMN "timestamp" SET DEFAULT '2025-12-12T16:53:29.567Z';--> statement-breakpoint
ALTER TABLE "user_locations" ALTER COLUMN "timestamp" SET DEFAULT '2025-12-12T16:53:29.569Z';--> statement-breakpoint
ALTER TABLE "users" ALTER COLUMN "created_at" SET DEFAULT '2025-12-12T16:53:29.560Z';