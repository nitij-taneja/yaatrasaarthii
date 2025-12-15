CREATE TABLE "artisans" (
	"id" text PRIMARY KEY NOT NULL,
	"name" text NOT NULL,
	"craft" text NOT NULL,
	"location" text NOT NULL,
	"state" text NOT NULL,
	"description" text NOT NULL,
	"story" text,
	"image_url" text,
	"products" text,
	"price_range" text,
	"years_of_experience" integer,
	"awards" text,
	"gi_tag" boolean,
	"sustainable" boolean,
	"contact_phone" text,
	"workshop_available" boolean,
	"shipping_available" boolean
);
--> statement-breakpoint
CREATE TABLE "chat_messages" (
	"id" text PRIMARY KEY NOT NULL,
	"session_id" text NOT NULL,
	"role" text NOT NULL,
	"content" text NOT NULL,
	"timestamp" text DEFAULT '2025-12-12T07:38:56.285Z',
	"language" text DEFAULT 'en',
	"sentiment" text,
	"intent" text,
	"ai_role" text
);
--> statement-breakpoint
CREATE TABLE "crowd_predictions" (
	"id" text PRIMARY KEY NOT NULL,
	"site_id" text NOT NULL,
	"date" text NOT NULL,
	"predicted_crowd_level" text NOT NULL,
	"crowd_score" integer,
	"peak_hours" text,
	"best_time_to_visit" text,
	"special_event" text,
	"weather_impact" text
);
--> statement-breakpoint
CREATE TABLE "eco_tips" (
	"id" text PRIMARY KEY NOT NULL,
	"title" text NOT NULL,
	"description" text NOT NULL,
	"category" text NOT NULL,
	"impact_level" text,
	"carbon_saved" text,
	"icon" text,
	"applicable_sites" text
);
--> statement-breakpoint
CREATE TABLE "homestays" (
	"id" text PRIMARY KEY NOT NULL,
	"name" text NOT NULL,
	"location" text NOT NULL,
	"nearest_site" text,
	"description" text NOT NULL,
	"host_name" text,
	"price_per_night" integer NOT NULL,
	"currency" text DEFAULT 'INR',
	"rating" real,
	"review_count" integer,
	"image_url" text,
	"amenities" text,
	"meal_options" text,
	"max_guests" integer,
	"room_type" text,
	"is_eco_friendly" boolean,
	"local_experiences" text,
	"languages" text,
	"contact_phone" text,
	"contact_email" text
);
--> statement-breakpoint
CREATE TABLE "itineraries" (
	"id" text PRIMARY KEY NOT NULL,
	"name" text NOT NULL,
	"description" text,
	"duration" integer NOT NULL,
	"category" text NOT NULL,
	"difficulty" text,
	"start_location" text,
	"end_location" text,
	"site_ids" text,
	"highlights" text,
	"estimated_cost" integer,
	"currency" text DEFAULT 'INR',
	"best_season" text,
	"image_url" text
);
--> statement-breakpoint
CREATE TABLE "pilgrimage_sites" (
	"id" text PRIMARY KEY NOT NULL,
	"name" text NOT NULL,
	"name_hindi" text,
	"location" text NOT NULL,
	"state" text NOT NULL,
	"category" text NOT NULL,
	"description" text NOT NULL,
	"significance" text,
	"deity" text,
	"image_url" text,
	"latitude" real,
	"longitude" real,
	"best_time_to_visit" text,
	"nearest_airport" text,
	"nearest_railway" text,
	"altitude" text,
	"popular_festivals" text,
	"rituals" text,
	"timings" text,
	"entry_fee" text,
	"dress_code" text,
	"photo_allowed" boolean,
	"crowd_level" text
);
--> statement-breakpoint
CREATE TABLE "shlokas" (
	"id" text PRIMARY KEY NOT NULL,
	"text_sanskrit" text NOT NULL,
	"transliteration" text,
	"translation" text NOT NULL,
	"source" text NOT NULL,
	"chapter" text,
	"verse" text,
	"category" text,
	"deity" text,
	"occasion" text,
	"audio_url" text,
	"meaning" text,
	"context" text
);
--> statement-breakpoint
CREATE TABLE "user_locations" (
	"id" text PRIMARY KEY NOT NULL,
	"session_id" text NOT NULL,
	"latitude" real NOT NULL,
	"longitude" real NOT NULL,
	"site_id" text,
	"accuracy" real DEFAULT 10,
	"timestamp" text DEFAULT '2025-12-12T07:38:56.286Z',
	"expires_at" text NOT NULL
);
--> statement-breakpoint
CREATE TABLE "users" (
	"id" text PRIMARY KEY NOT NULL,
	"username" text NOT NULL,
	"password" text NOT NULL,
	CONSTRAINT "users_username_unique" UNIQUE("username")
);
--> statement-breakpoint
CREATE TABLE "yoga_poses" (
	"id" text PRIMARY KEY NOT NULL,
	"name" text NOT NULL,
	"names_sanskrit" text,
	"category" text NOT NULL,
	"difficulty" text NOT NULL,
	"description" text NOT NULL,
	"benefits" text,
	"instructions" text,
	"contraindications" text,
	"duration" text,
	"image_url" text,
	"video_url" text,
	"breathing_pattern" text,
	"chakra_association" text,
	"spiritual_significance" text
);
