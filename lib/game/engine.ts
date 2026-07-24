import type { Category, Difficulty, LadderMap, MathQuestion, Player } from "@/lib/types";
import { integer, seededRandom } from "./random";

const categoryPool: Exclude<Category, "mixed">[] = ["addition", "subtraction", "multiplication", "division"];

export function createBoard(seed = Date.now()): LadderMap {
  const random = seededRandom(seed);
  const map: LadderMap = {};
  const occupied = new Set([1, 50]);
  const addPair = (up: boolean) => {
    for (let attempt = 0; attempt < 80; attempt++) {
      const start = integer(random, up ? 2 : 12, up ? 36 : 48);
      const end = integer(random, up ? start + 5 : Math.max(2, start - 18), up ? Math.min(49, start + 18) : start - 5);
      if (start !== end && !occupied.has(start) && !occupied.has(end) && !(end in map)) {
        map[start] = end;
        occupied.add(start);
        occupied.add(end);
        return;
      }
    }
  };
  for (let i = 0; i < 5; i++) addPair(true);
  for (let i = 0; i < 5; i++) addPair(false);
  return map;
}

export function createQuestion(difficulty: Difficulty, selected: Category, seed = Date.now()): MathQuestion {
  const random = seededRandom(seed);
  const category = selected === "mixed" ? categoryPool[integer(random, 0, categoryPool.length - 1)] : selected;
  const ranges = { easy: [1, 10], medium: [5, 30], hard: [12, 100] } as const;
  const [min, max] = ranges[difficulty];
  let left = integer(random, min, max);
  let right = integer(random, min, max);
  let answer = 0;
  let symbol = "+";
  let explanation = "";

  if (category === "addition") {
    answer = left + right; symbol = "+";
    explanation = `${left} ditambah ${right} menghasilkan ${answer}.`;
  } else if (category === "subtraction") {
    if (right > left) [left, right] = [right, left];
    answer = left - right; symbol = "−";
    explanation = `Mulai dari ${left}, kurangi ${right}, tersisa ${answer}.`;
  } else if (category === "multiplication") {
    const limit = difficulty === "easy" ? 10 : difficulty === "medium" ? 15 : 25;
    left = integer(random, 2, limit); right = integer(random, 2, limit);
    answer = left * right; symbol = "×";
    explanation = `${left} kelompok berisi ${right} sama dengan ${answer}.`;
  } else {
    right = integer(random, 2, difficulty === "hard" ? 20 : 12);
    answer = integer(random, 2, difficulty === "easy" ? 10 : difficulty === "medium" ? 15 : 30);
    left = right * answer; symbol = "÷";
    explanation = `${left} dibagi menjadi kelompok berisi ${right}, menghasilkan ${answer} kelompok.`;
  }

  return {
    id: `${seed}-${category}`,
    prompt: `${left} ${symbol} ${right} = ?`,
    answer,
    category,
    explanation,
    hint: category === "division" ? `Cari angka yang jika dikali ${right} menjadi ${left}.` : `Pecah angka menjadi bagian yang lebih kecil, lalu hitung bertahap.`
  };
}

export function resolveMove(position: number, roll: number, board: LadderMap) {
  const raw = position + roll;
  const landed = raw > 50 ? position : raw;
  return { landed, final: board[landed] ?? landed, transport: board[landed] ?? null };
}

export function calculateScore(correct: boolean, responseMs: number, combo: number, usedHint: boolean) {
  if (!correct) return -20;
  const speedBonus = Math.max(0, Math.round((20000 - responseMs) / 1000) * 3);
  return 100 + speedBonus + combo * 15 - (usedHint ? 25 : 0);
}

export function createPlayer(name: string, avatar: string, color: string): Player {
  return {
    id: crypto.randomUUID(), name, avatar, color, position: 1, score: 0, combo: 0,
    maxCombo: 0, correct: 0, incorrect: 0, totalResponseMs: 0, badges: []
  };
}

export function grantBadges(player: Player) {
  const badges = new Set(player.badges);
  if (player.combo >= 3) badges.add("Api Combo");
  if (player.correct >= 10) badges.add("Ahli Hitung");
  if (player.position >= 40) badges.add("Pendaki Puncak");
  return [...badges];
}
