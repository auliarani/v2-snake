import { boolean, index, integer, jsonb, pgTable, text, timestamp, uuid } from "drizzle-orm/pg-core";

export const leaderboardEntries = pgTable("leaderboard_entries", {
  id: uuid("id").primaryKey(),
  playerName: text("player_name").notNull(),
  score: integer("score").notNull(),
  difficulty: text("difficulty").notNull(),
  mode: text("mode").notNull(),
  won: boolean("won").notNull(),
  metadata: jsonb("metadata").notNull().default({}),
  playedAt: timestamp("played_at", { withTimezone: true }).notNull()
}, (table) => [index("leaderboard_score_idx").on(table.score), index("leaderboard_played_at_idx").on(table.playedAt)]);
