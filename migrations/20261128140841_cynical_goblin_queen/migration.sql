CREATE TYPE "user_role" AS ENUM('USER', 'MODERATOR', 'ADMIN');--> statement-breakpoint
CREATE TYPE "note_moderation_action" AS ENUM('PUBLISH', 'REJECT', 'REMOVE', 'RESTORE', 'UNPUBLISH');--> statement-breakpoint
CREATE TYPE "note_source_type" AS ENUM('ORIGINAL', 'PERMISSION_GRANTED', 'OPEN_LICENSE', 'PUBLIC_DOMAIN');--> statement-breakpoint
CREATE TYPE "note_status" AS ENUM('DRAFT', 'PENDING_REVIEW', 'PUBLISHED', 'REJECTED', 'REMOVED');--> statement-breakpoint
CREATE TYPE "processing_status" AS ENUM('PROCESSING', 'READY', 'FAILED');--> statement-breakpoint
CREATE TYPE "report_reason" AS ENUM('COPYRIGHT', 'SPAM', 'INCORRECT', 'OFFENSIVE', 'MALWARE', 'DUPLICATE', 'OTHER');--> statement-breakpoint
CREATE TYPE "report_status" AS ENUM('OPEN', 'DISMISSED', 'RESOLVED');--> statement-breakpoint
CREATE TYPE "collection_visibility" AS ENUM('PRIVATE', 'PUBLIC');--> statement-breakpoint
CREATE TYPE "score_event_type" AS ENUM('NOTE_PUBLISHED', 'NOTE_DOWNLOADED', 'NOTE_VIEWED', 'NOTE_REPORTED', 'NOTE_REMOVED', 'MANUAL_ADJUSTMENT');--> statement-breakpoint
CREATE TYPE "contributor_type" AS ENUM('STUDENT', 'TEACHER', 'PROFESSIONAL', 'ORGANIZATION', 'INDEPENDENT');--> statement-breakpoint
CREATE TYPE "institution_type" AS ENUM('SCHOOL', 'COLLEGE', 'UNIVERSITY', 'OTHER');--> statement-breakpoint
CREATE TABLE "users" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid(),
	"email" varchar(255) NOT NULL,
	"email_verified" boolean DEFAULT false NOT NULL,
	"name" varchar NOT NULL,
	"role" "user_role" DEFAULT 'USER'::"user_role" NOT NULL,
	"username" varchar NOT NULL,
	"bio" text,
	"avatar_url" text,
	"avatar_id" varchar,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "note_moderation_events" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid(),
	"note_id" uuid NOT NULL,
	"action" "note_moderation_action" NOT NULL,
	"admin_id" uuid NOT NULL,
	"reason" text,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "notes" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid(),
	"slug" varchar(255) NOT NULL UNIQUE,
	"title" varchar(255) NOT NULL,
	"description" text,
	"contributor_id" uuid NOT NULL,
	"subject" varchar NOT NULL,
	"category" varchar NOT NULL,
	"source_type" "note_source_type" DEFAULT 'ORIGINAL'::"note_source_type" NOT NULL,
	"original_author" varchar(255),
	"source_url" text,
	"education_level" varchar(64) NOT NULL,
	"course" varchar(64) DEFAULT 'Unknown' NOT NULL,
	"grade" varchar(64) NOT NULL,
	"topic" varchar(128),
	"academic_year" varchar(16),
	"file_key" text NOT NULL,
	"file_hash" varchar(64) NOT NULL,
	"file_size_bytes" integer NOT NULL,
	"page_count" integer,
	"processing_status" "processing_status" DEFAULT 'PROCESSING'::"processing_status" NOT NULL,
	"status" "note_status" DEFAULT 'PENDING_REVIEW'::"note_status" NOT NULL,
	"download_count" integer DEFAULT 0 NOT NULL,
	"view_count" integer DEFAULT 0 NOT NULL,
	"rejection_reason" text,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	"published_at" timestamp,
	"tags" text[] DEFAULT '{}'::text[] NOT NULL,
	"search_vector" tsvector
);
--> statement-breakpoint
CREATE TABLE "reports" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid(),
	"note_id" uuid NOT NULL,
	"reporter_id" uuid,
	"reason" "report_reason" NOT NULL,
	"explanation" text,
	"status" "report_status" DEFAULT 'OPEN'::"report_status" NOT NULL,
	"reviewed_by" uuid,
	"resolution_note" text,
	"reviewed_at" timestamp,
	"reporter_ip_hash" varchar(64),
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "bookmarks" (
	"user_id" uuid,
	"note_id" uuid,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "bookmarks_pkey" PRIMARY KEY("user_id","note_id")
);
--> statement-breakpoint
CREATE TABLE "accounts" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid(),
	"user_id" uuid NOT NULL,
	"provider" varchar(50) NOT NULL,
	"provider_account_id" varchar(255) NOT NULL
);
--> statement-breakpoint
CREATE TABLE "badges" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid(),
	"slug" text NOT NULL,
	"name" text NOT NULL,
	"description" text,
	"tier" integer DEFAULT 1 NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "user_badges" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid(),
	"user_id" uuid NOT NULL,
	"badge_id" uuid NOT NULL,
	"awarded_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "collection_notes" (
	"collection_id" uuid,
	"note_id" uuid,
	CONSTRAINT "collection_notes_pkey" PRIMARY KEY("collection_id","note_id")
);
--> statement-breakpoint
CREATE TABLE "collection_saves" (
	"user_id" uuid,
	"collection_id" uuid,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "collection_saves_pkey" PRIMARY KEY("user_id","collection_id")
);
--> statement-breakpoint
CREATE TABLE "collections" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid(),
	"owner_id" uuid NOT NULL,
	"parent_id" uuid,
	"name" text NOT NULL,
	"slug" text NOT NULL,
	"description" text,
	"visibility" "collection_visibility" DEFAULT 'PRIVATE'::"collection_visibility" NOT NULL,
	"position" integer DEFAULT 0 NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "contributor_score_events" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid(),
	"user_id" uuid NOT NULL,
	"note_id" uuid,
	"type" "score_event_type" NOT NULL,
	"points" real NOT NULL,
	"metadata" jsonb,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "contributor_stats" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid(),
	"user_id" uuid NOT NULL,
	"note_count" integer DEFAULT 0 NOT NULL,
	"download_count" integer DEFAULT 0 NOT NULL,
	"view_count" integer DEFAULT 0 NOT NULL,
	"unique_subject_count" integer DEFAULT 0 NOT NULL,
	"total_score" real DEFAULT 0 NOT NULL,
	"quality_score" real DEFAULT 0 NOT NULL,
	"impact_score" real DEFAULT 0 NOT NULL,
	"consistency_score" real DEFAULT 0 NOT NULL,
	"last_contribution_at" timestamp,
	"calculated_at" timestamp DEFAULT now() NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "contributor_profiles" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid(),
	"user_id" uuid NOT NULL,
	"type" "contributor_type" NOT NULL,
	"bio" text,
	"institution_name" text,
	"institution_type" "institution_type",
	"social_links" jsonb DEFAULT '[]' NOT NULL,
	"department" text,
	"program" text,
	"designation" text,
	"is_verified" boolean DEFAULT false NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE UNIQUE INDEX "users_email_idx" ON "users" ("email");--> statement-breakpoint
CREATE UNIQUE INDEX "users_username_idx" ON "users" ("username");--> statement-breakpoint
CREATE INDEX "users_name_trgm_idx" ON "users" USING gin (notes_normalize_search_text("name") gin_trgm_ops);--> statement-breakpoint
CREATE INDEX "users_username_trgm_idx" ON "users" USING gin (notes_normalize_search_text("username") gin_trgm_ops);--> statement-breakpoint
CREATE UNIQUE INDEX "notes_slug_idx" ON "notes" ("slug");--> statement-breakpoint
CREATE INDEX "notes_status_idx" ON "notes" ("status");--> statement-breakpoint
CREATE INDEX "notes_created_at_idx" ON "notes" ("created_at");--> statement-breakpoint
CREATE INDEX "notes_subject_idx" ON "notes" ("subject");--> statement-breakpoint
CREATE INDEX "notes_category_idx" ON "notes" ("category");--> statement-breakpoint
CREATE INDEX "notes_contributor_idx" ON "notes" ("contributor_id");--> statement-breakpoint
CREATE INDEX "notes_file_hash_idx" ON "notes" ("file_hash");--> statement-breakpoint
CREATE INDEX "notes_search_vector_idx" ON "notes" USING gin ("search_vector");--> statement-breakpoint
CREATE INDEX "notes_title_trgm_idx" ON "notes" USING gin (notes_normalize_search_text("title") gin_trgm_ops);--> statement-breakpoint
CREATE INDEX "notes_topic_trgm_idx" ON "notes" USING gin (notes_normalize_search_text(coalesce("topic", '')) gin_trgm_ops);--> statement-breakpoint
CREATE INDEX "notes_subject_trgm_idx" ON "notes" USING gin (notes_normalize_search_text("subject") gin_trgm_ops);--> statement-breakpoint
CREATE INDEX "notes_category_trgm_idx" ON "notes" USING gin (notes_normalize_search_text("category") gin_trgm_ops);--> statement-breakpoint
CREATE INDEX "notes_course_trgm_idx" ON "notes" USING gin (notes_normalize_search_text("course") gin_trgm_ops);--> statement-breakpoint
CREATE INDEX "reports_note_idx" ON "reports" ("note_id");--> statement-breakpoint
CREATE INDEX "reports_status_idx" ON "reports" ("status");--> statement-breakpoint
CREATE INDEX "reports_reporter_idx" ON "reports" ("reporter_id");--> statement-breakpoint
CREATE INDEX "reports_reviewed_by_idx" ON "reports" ("reviewed_by");--> statement-breakpoint
CREATE INDEX "reports_created_at_idx" ON "reports" ("created_at");--> statement-breakpoint
CREATE UNIQUE INDEX "reports_reporter_note_idx" ON "reports" ("reporter_id","note_id");--> statement-breakpoint
CREATE INDEX "bookmarks_user_idx" ON "bookmarks" ("user_id");--> statement-breakpoint
CREATE INDEX "bookmarks_note_idx" ON "bookmarks" ("note_id");--> statement-breakpoint
CREATE UNIQUE INDEX "accounts_provider_account_idx" ON "accounts" ("provider","provider_account_id");--> statement-breakpoint
CREATE UNIQUE INDEX "badges_slug_idx" ON "badges" ("slug");--> statement-breakpoint
CREATE UNIQUE INDEX "user_badges_user_badge_idx" ON "user_badges" ("user_id","badge_id");--> statement-breakpoint
CREATE INDEX "user_badges_user_id_idx" ON "user_badges" ("user_id");--> statement-breakpoint
CREATE INDEX "user_badges_badge_id_idx" ON "user_badges" ("badge_id");--> statement-breakpoint
CREATE INDEX "collection_notes_collection_idx" ON "collection_notes" ("collection_id");--> statement-breakpoint
CREATE INDEX "collection_notes_note_idx" ON "collection_notes" ("note_id");--> statement-breakpoint
CREATE INDEX "collection_saves_user_idx" ON "collection_saves" ("user_id");--> statement-breakpoint
CREATE INDEX "collection_saves_collection_idx" ON "collection_saves" ("collection_id");--> statement-breakpoint
CREATE INDEX "collections_owner_idx" ON "collections" ("owner_id");--> statement-breakpoint
CREATE INDEX "collections_parent_idx" ON "collections" ("parent_id");--> statement-breakpoint
CREATE UNIQUE INDEX "collections_owner_slug_idx" ON "collections" ("owner_id","slug");--> statement-breakpoint
CREATE INDEX "contributor_score_events_user_id_idx" ON "contributor_score_events" ("user_id");--> statement-breakpoint
CREATE INDEX "contributor_score_events_note_id_idx" ON "contributor_score_events" ("note_id");--> statement-breakpoint
CREATE INDEX "contributor_score_events_type_idx" ON "contributor_score_events" ("type");--> statement-breakpoint
CREATE INDEX "contributor_score_events_created_at_idx" ON "contributor_score_events" ("created_at");--> statement-breakpoint
CREATE UNIQUE INDEX "contributor_stats_user_id_idx" ON "contributor_stats" ("user_id");--> statement-breakpoint
CREATE INDEX "contributor_stats_score_idx" ON "contributor_stats" ("total_score");--> statement-breakpoint
CREATE INDEX "contributor_stats_download_idx" ON "contributor_stats" ("download_count");--> statement-breakpoint
CREATE INDEX "contributor_stats_note_count_idx" ON "contributor_stats" ("note_count");--> statement-breakpoint
CREATE UNIQUE INDEX "contributor_profiles_user_idx" ON "contributor_profiles" ("user_id");--> statement-breakpoint
CREATE INDEX "contributor_profiles_type_idx" ON "contributor_profiles" ("type");--> statement-breakpoint
CREATE INDEX "contributor_profiles_institution_idx" ON "contributor_profiles" ("institution_name");--> statement-breakpoint
ALTER TABLE "note_moderation_events" ADD CONSTRAINT "note_moderation_events_note_id_notes_id_fkey" FOREIGN KEY ("note_id") REFERENCES "notes"("id") ON DELETE CASCADE;--> statement-breakpoint
ALTER TABLE "note_moderation_events" ADD CONSTRAINT "note_moderation_events_admin_id_users_id_fkey" FOREIGN KEY ("admin_id") REFERENCES "users"("id");--> statement-breakpoint
ALTER TABLE "notes" ADD CONSTRAINT "notes_contributor_id_users_id_fkey" FOREIGN KEY ("contributor_id") REFERENCES "users"("id") ON DELETE CASCADE;--> statement-breakpoint
ALTER TABLE "reports" ADD CONSTRAINT "reports_note_id_notes_id_fkey" FOREIGN KEY ("note_id") REFERENCES "notes"("id") ON DELETE CASCADE;--> statement-breakpoint
ALTER TABLE "reports" ADD CONSTRAINT "reports_reporter_id_users_id_fkey" FOREIGN KEY ("reporter_id") REFERENCES "users"("id");--> statement-breakpoint
ALTER TABLE "reports" ADD CONSTRAINT "reports_reviewed_by_users_id_fkey" FOREIGN KEY ("reviewed_by") REFERENCES "users"("id");--> statement-breakpoint
ALTER TABLE "bookmarks" ADD CONSTRAINT "bookmarks_user_id_users_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE;--> statement-breakpoint
ALTER TABLE "bookmarks" ADD CONSTRAINT "bookmarks_note_id_notes_id_fkey" FOREIGN KEY ("note_id") REFERENCES "notes"("id") ON DELETE CASCADE;--> statement-breakpoint
ALTER TABLE "accounts" ADD CONSTRAINT "accounts_user_id_users_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE;--> statement-breakpoint
ALTER TABLE "user_badges" ADD CONSTRAINT "user_badges_user_id_users_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE;--> statement-breakpoint
ALTER TABLE "user_badges" ADD CONSTRAINT "user_badges_badge_id_badges_id_fkey" FOREIGN KEY ("badge_id") REFERENCES "badges"("id") ON DELETE CASCADE;--> statement-breakpoint
ALTER TABLE "collection_notes" ADD CONSTRAINT "collection_notes_collection_id_collections_id_fkey" FOREIGN KEY ("collection_id") REFERENCES "collections"("id") ON DELETE CASCADE;--> statement-breakpoint
ALTER TABLE "collection_notes" ADD CONSTRAINT "collection_notes_note_id_notes_id_fkey" FOREIGN KEY ("note_id") REFERENCES "notes"("id") ON DELETE CASCADE;--> statement-breakpoint
ALTER TABLE "collection_saves" ADD CONSTRAINT "collection_saves_user_id_users_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE;--> statement-breakpoint
ALTER TABLE "collection_saves" ADD CONSTRAINT "collection_saves_collection_id_collections_id_fkey" FOREIGN KEY ("collection_id") REFERENCES "collections"("id") ON DELETE CASCADE;--> statement-breakpoint
ALTER TABLE "collections" ADD CONSTRAINT "collections_owner_id_users_id_fkey" FOREIGN KEY ("owner_id") REFERENCES "users"("id") ON DELETE CASCADE;--> statement-breakpoint
ALTER TABLE "contributor_score_events" ADD CONSTRAINT "contributor_score_events_user_id_users_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE;--> statement-breakpoint
ALTER TABLE "contributor_score_events" ADD CONSTRAINT "contributor_score_events_note_id_notes_id_fkey" FOREIGN KEY ("note_id") REFERENCES "notes"("id") ON DELETE SET NULL;--> statement-breakpoint
ALTER TABLE "contributor_stats" ADD CONSTRAINT "contributor_stats_user_id_users_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE;--> statement-breakpoint
ALTER TABLE "contributor_profiles" ADD CONSTRAINT "contributor_profiles_user_id_users_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE;