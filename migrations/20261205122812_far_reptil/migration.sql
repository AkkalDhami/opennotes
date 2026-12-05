CREATE TABLE "downloads" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid(),
	"note_id" uuid NOT NULL,
	"downloader_hash" text NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "views" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid(),
	"note_id" uuid NOT NULL,
	"viewer_hash" text NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE INDEX "downloads_note_idx" ON "downloads" ("note_id");--> statement-breakpoint
CREATE UNIQUE INDEX "downloads_note_downloader_idx" ON "downloads" ("note_id","downloader_hash");--> statement-breakpoint
CREATE INDEX "views_note_idx" ON "views" ("note_id");--> statement-breakpoint
CREATE UNIQUE INDEX "views_note_viewer_idx" ON "views" ("note_id","viewer_hash");--> statement-breakpoint
ALTER TABLE "downloads" ADD CONSTRAINT "downloads_note_id_notes_id_fkey" FOREIGN KEY ("note_id") REFERENCES "notes"("id") ON DELETE CASCADE;--> statement-breakpoint
ALTER TABLE "views" ADD CONSTRAINT "views_note_id_notes_id_fkey" FOREIGN KEY ("note_id") REFERENCES "notes"("id") ON DELETE CASCADE;