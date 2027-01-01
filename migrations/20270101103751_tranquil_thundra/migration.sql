CREATE TABLE "login_events" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid(),
	"user_id" uuid NOT NULL,
	"provider" varchar(32) NOT NULL,
	"device" varchar(100) NOT NULL,
	"device_detail" varchar(200) NOT NULL,
	"location" text,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE INDEX "login_events_user_created_idx" ON "login_events" ("user_id","created_at");--> statement-breakpoint
CREATE INDEX "login_events_created_idx" ON "login_events" ("created_at");--> statement-breakpoint
ALTER TABLE "login_events" ADD CONSTRAINT "login_events_user_id_users_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE;