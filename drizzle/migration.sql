-- Migration for activities table
-- Created manually due to drizzle-kit issues
-- TODO: Replace with drizzle-kit generated migration when tooling is fixed

DO $$ BEGIN
 CREATE TYPE "activity_type" AS ENUM('running', 'walking', 'cycling', 'swimming', 'weightlifting', 'yoga', 'cardio', 'sports', 'hiking', 'dancing', 'other');
EXCEPT
 ALTER TYPE "activity_type" ADD VALUE IF NOT EXISTS 'running';
 ALTER TYPE "activity_type" ADD VALUE IF NOT EXISTS 'walking';
 ALTER TYPE "activity_type" ADD VALUE IF NOT EXISTS 'cycling';
 ALTER TYPE "activity_type" ADD VALUE IF NOT EXISTS 'swimming';
 ALTER TYPE "activity_type" ADD VALUE IF NOT EXISTS 'weightlifting';
 ALTER TYPE "activity_type" ADD VALUE IF NOT EXISTS 'yoga';
 ALTER TYPE "activity_type" ADD VALUE IF NOT EXISTS 'cardio';
 ALTER TYPE "activity_type" ADD VALUE IF NOT EXISTS 'sports';
 ALTER TYPE "activity_type" ADD VALUE IF NOT EXISTS 'hiking';
 ALTER TYPE "activity_type" ADD VALUE IF NOT EXISTS 'dancing';
 ALTER TYPE "activity_type" ADD VALUE IF NOT EXISTS 'other';
END $$;

CREATE TABLE IF NOT EXISTS "activities" (
	"id" text PRIMARY KEY DEFAULT gen_random_uuid(),
	"user_id" text NOT NULL,
	"activity_type" "activity_type" NOT NULL,
	"duration" integer NOT NULL,
	"calories_burned" integer NOT NULL,
	"distance" decimal(10,2),
	"date" timestamp NOT NULL,
	"notes" text,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL
);

DO $$ BEGIN
 ALTER TABLE "activities" ADD CONSTRAINT "activities_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "user"("id") ON DELETE cascade ON UPDATE no action;
EXCEPTION
 WHEN duplicate_object THEN null;
END $$;

CREATE INDEX IF NOT EXISTS "activities_user_id_idx" ON "activities" ("user_id");
CREATE INDEX IF NOT EXISTS "activities_date_idx" ON "activities" ("date");
CREATE INDEX IF NOT EXISTS "activities_user_date_idx" ON "activities" ("user_id", "date");