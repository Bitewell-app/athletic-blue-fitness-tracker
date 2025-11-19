-- Create activities table
CREATE TYPE activity_type AS ENUM (
  'running',
  'walking',
  'cycling',
  'swimming',
  'weightlifting',
  'yoga',
  'cardio',
  'sports',
  'hiking',
  'dancing',
  'other'
);

CREATE TABLE IF NOT EXISTS "activities" (
	"id" text PRIMARY KEY DEFAULT gen_random_uuid(),
	"user_id" text NOT NULL,
	"activity_type" activity_type NOT NULL,
	"duration" integer NOT NULL,
	"calories_burned" integer NOT NULL,
	"distance" decimal(10,2),
	"date" timestamp NOT NULL,
	"notes" text,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL
);

-- Create indexes
CREATE INDEX IF NOT EXISTS "activities_user_id_idx" ON "activities" ("user_id");
CREATE INDEX IF NOT EXISTS "activities_date_idx" ON "activities" ("date");
CREATE INDEX IF NOT EXISTS "activities_user_date_idx" ON "activities" ("user_id", "date");

-- Add foreign key constraint (user table should exist from Better Auth)
ALTER TABLE "activities" ADD CONSTRAINT "activities_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "user"("id") ON DELETE CASCADE ON UPDATE NO ACTION;