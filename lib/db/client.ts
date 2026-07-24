"use client";

import Dexie, { type EntityTable } from "dexie";
import type { AnswerRecord, GameRecord, GameState } from "@/lib/types";

class MathLadderDatabase extends Dexie {
  games!: EntityTable<GameRecord, "id">;
  answers!: EntityTable<AnswerRecord, "id">;
  saves!: EntityTable<GameState, "id">;

  constructor() {
    super("math-ladder");
    this.version(1).stores({ games: "id, playedAt, difficulty, mode, winner", answers: "++id, gameId, playerId, category, difficulty, correct, createdAt", saves: "id, updatedAt, status" });
    this.version(2).stores({ games: "id, playedAt, difficulty, mode, winner", answers: "++id, gameId, playerId, category, difficulty, correct, createdAt", saves: "id, updatedAt, status" }).upgrade(async (transaction) => {
      await transaction.table("games").toCollection().modify((game) => {
        game.playerCount ??= game.scores?.length ?? 1;
        game.scores = game.scores?.map((score: { name: string; score: number; maxCombo?: number }) => ({ ...score, maxCombo: score.maxCombo ?? 0 })) ?? [];
      });
    });
  }
}

export const localDb = new MathLadderDatabase();

export async function exportLocalData() {
  return { version: 2, exportedAt: new Date().toISOString(), games: await localDb.games.toArray(), answers: await localDb.answers.toArray() };
}

export async function resetLocalData() {
  await localDb.transaction("rw", localDb.games, localDb.answers, localDb.saves, async () => {
    await Promise.all([localDb.games.clear(), localDb.answers.clear(), localDb.saves.clear()]);
  });
}
