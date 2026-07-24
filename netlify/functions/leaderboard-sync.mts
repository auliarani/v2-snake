import type { Config } from "@netlify/functions";
import { desc } from "drizzle-orm";
import { db } from "../../db/index.js";
import { leaderboardEntries } from "../../db/schema.js";

export default async (request: Request) => {
  if (request.method === "GET") {
    const rows = await db.select().from(leaderboardEntries).orderBy(desc(leaderboardEntries.score)).limit(100);
    return Response.json(rows, { headers: { "Cache-Control": "public, max-age=60" } });
  }
  if (request.method !== "POST") return new Response("Method not allowed", { status: 405 });
  const body = await request.json();
  if (!Array.isArray(body.entries) || body.entries.length > 24) return Response.json({ error: "Invalid entries" }, { status: 400 });
  const validDifficulties = new Set(["easy", "medium", "hard"]);
  const validModes = new Set(["learning", "playing"]);
  const entries = body.entries.map((entry: Record<string, unknown>) => ({
    id: String(entry.id), playerName: String(entry.playerName).trim().slice(0, 40), score: Number(entry.score),
    difficulty: String(entry.difficulty), mode: String(entry.mode), won: Boolean(entry.won),
    metadata: typeof entry.metadata === "object" ? entry.metadata : {}, playedAt: new Date(String(entry.playedAt))
  }));
  if (entries.some((entry) => !entry.id || !entry.playerName || !Number.isFinite(entry.score) || entry.score < 0 || !validDifficulties.has(entry.difficulty) || !validModes.has(entry.mode) || Number.isNaN(entry.playedAt.getTime()))) {
    return Response.json({ error: "Invalid leaderboard entry" }, { status: 400 });
  }
  await db.insert(leaderboardEntries).values(entries).onConflictDoNothing();
  return Response.json({ synced: entries.length });
};

export const config: Config = { path: "/api/leaderboard", method: ["GET", "POST"] };
