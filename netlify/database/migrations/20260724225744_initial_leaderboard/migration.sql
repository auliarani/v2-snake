CREATE TABLE "leaderboard_entries" (
	"id" uuid PRIMARY KEY,
	"player_name" text NOT NULL,
	"score" integer NOT NULL,
	"difficulty" text NOT NULL,
	"mode" text NOT NULL,
	"won" boolean NOT NULL,
	"metadata" jsonb DEFAULT '{}' NOT NULL,
	"played_at" timestamp with time zone NOT NULL
);
--> statement-breakpoint
CREATE INDEX "leaderboard_score_idx" ON "leaderboard_entries" ("score");--> statement-breakpoint
CREATE INDEX "leaderboard_played_at_idx" ON "leaderboard_entries" ("played_at");