"use client";

import { create } from "zustand";
import { localDb } from "@/lib/db/client";
import { calculateScore, createBoard, createPlayer, createQuestion, grantBadges, resolveMove } from "@/lib/game/engine";
import type { AnswerRecord, GameSettings, GameState } from "@/lib/types";

const defaultSettings: GameSettings = { difficulty: "easy", category: "mixed", mode: "learning", sound: true, vibration: true, theme: "sunrise" };

interface GameActions {
  startGame: (players: Array<{ name: string; avatar: string; color: string }>, settings: GameSettings, seed?: number) => void;
  rollDice: () => Promise<void>;
  answer: (value: number, usedHint: boolean) => Promise<{ correct: boolean; explanation: string }>;
  nextTurn: () => void;
  resume: () => Promise<boolean>;
  abandon: () => Promise<void>;
  updateSettings: (settings: Partial<GameSettings>) => void;
}

type Store = GameState & GameActions;

const initialState: GameState = {
  id: "", status: "setup", players: [], currentPlayer: 0, dice: null, board: {}, question: null,
  questionStartedAt: null, turnStartedPosition: 1, settings: defaultSettings, winnerId: null,
  createdAt: 0, updatedAt: 0
};

async function save(state: Store) {
  if (!state.id) return;
  const { startGame: _a, rollDice: _b, answer: _c, nextTurn: _d, resume: _e, abandon: _f, updateSettings: _g, ...snapshot } = state;
  await localDb.saves.put(snapshot);
}

export const useGameStore = create<Store>((set, get) => ({
  ...initialState,
  startGame: (inputPlayers, settings, seed = Date.now()) => {
    const now = Date.now();
    const game: Partial<Store> = {
      ...initialState, id: crypto.randomUUID(), status: "playing", board: createBoard(seed),
      players: inputPlayers.map((player) => createPlayer(player.name.trim(), player.avatar, player.color)),
      settings, createdAt: now, updatedAt: now
    };
    set(game);
    void save(get());
  },
  rollDice: async () => {
    const state = get();
    if (state.status !== "playing") return;
    const roll = Math.floor(Math.random() * 6) + 1;
    const player = state.players[state.currentPlayer];
    const move = resolveMove(player.position, roll, state.board);
    let players = state.players;
    set({ status: "rolling", dice: roll });
    if (move.landed !== player.position) {
      for (let position = player.position + 1; position <= move.landed; position++) {
        players = players.map((item, index) => index === state.currentPlayer ? { ...item, position } : item);
        set({ dice: roll, players });
        await new Promise((resolve) => window.setTimeout(resolve, 150));
      }
    }
    if (move.transport) {
      await new Promise((resolve) => window.setTimeout(resolve, 300));
      players = players.map((item, index) => index === state.currentPlayer ? { ...item, position: move.final } : item);
      set({ players });
    }
    const updatedAt = Date.now();
    set({ dice: roll, players, turnStartedPosition: player.position, status: "question", question: createQuestion(state.settings.difficulty, state.settings.category, updatedAt), questionStartedAt: updatedAt, updatedAt });
    if (state.settings.vibration && navigator.vibrate) navigator.vibrate(35);
    await save(get());
  },
  answer: async (value, usedHint) => {
    const state = get();
    const question = state.question;
    if (!question || state.status !== "question") return { correct: false, explanation: "Soal tidak tersedia." };
    const responseMs = Math.min(20000, Date.now() - (state.questionStartedAt ?? Date.now()));
    const correct = value === question.answer && responseMs <= 20000;
    const current = state.players[state.currentPlayer];
    const combo = correct ? current.combo + 1 : 0;
    const score = Math.max(0, current.score + calculateScore(correct, responseMs, combo, usedHint));
    const position = correct ? current.position : state.turnStartedPosition;
    const players = state.players.map((player, index) => index === state.currentPlayer ? {
      ...player, position, score, combo, maxCombo: Math.max(player.maxCombo, combo),
      correct: player.correct + Number(correct), incorrect: player.incorrect + Number(!correct),
      totalResponseMs: player.totalResponseMs + responseMs,
      badges: grantBadges({ ...player, position, combo, correct: player.correct + Number(correct) })
    } : player);
    const winnerId = correct && position === 50 ? current.id : null;
    set({ players, winnerId, status: winnerId ? "finished" : "question", questionStartedAt: null, updatedAt: Date.now() });
    const answerRecord: AnswerRecord = { gameId: state.id, playerId: current.id, playerName: current.name, category: question.category, difficulty: state.settings.difficulty, correct, responseMs, createdAt: Date.now() };
    await localDb.answers.add(answerRecord);
    if (winnerId) {
      await localDb.games.put({ id: state.id, playedAt: Date.now(), durationMs: Date.now() - state.createdAt, mode: state.settings.mode, difficulty: state.settings.difficulty, winner: current.name, playerCount: players.length, scores: players.map(({ name, score, maxCombo }) => ({ name, score, maxCombo })) });
      await localDb.saves.delete(state.id);
      if (navigator.onLine) void fetch("/api/leaderboard", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ entries: players.map((player) => ({ id: `${state.id}-${player.id}`, playerName: player.name, score: player.score, difficulty: state.settings.difficulty, mode: state.settings.mode, won: player.id === winnerId, playedAt: new Date().toISOString(), metadata: { combo: player.maxCombo } })) }) }).catch(() => undefined);
    } else {
      window.setTimeout(() => {
        set({ status: "playing", question: null, updatedAt: Date.now() });
        void save(get());
      }, 1800);
    }
    return { correct, explanation: correct ? "Tepat! Langkahmu aman." : `${question.explanation} Token kembali ke posisi sebelum lemparan.` };
  },
  nextTurn: () => {
    const state = get();
    if (state.status !== "playing" || state.winnerId) return;
    set({ currentPlayer: (state.currentPlayer + 1) % state.players.length, dice: null, updatedAt: Date.now() });
    void save(get());
  },
  resume: async () => {
    const latest = await localDb.saves.orderBy("updatedAt").last();
    if (!latest) return false;
    set(latest);
    return true;
  },
  abandon: async () => {
    const id = get().id;
    if (id) await localDb.saves.delete(id);
    set({ ...initialState, settings: get().settings });
  },
  updateSettings: (partial) => {
    set((state) => ({ settings: { ...state.settings, ...partial } }));
    if (typeof window !== "undefined") localStorage.setItem("math-ladder-settings", JSON.stringify(get().settings));
  }
}));

export function loadSavedSettings() {
  try { return JSON.parse(localStorage.getItem("math-ladder-settings") ?? "null") as GameSettings | null; }
  catch { return null; }
}
