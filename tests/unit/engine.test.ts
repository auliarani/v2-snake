import { describe, expect, it } from "vitest";
import { calculateScore, createBoard, createQuestion, resolveMove } from "@/lib/game/engine";

describe("game engine", () => {
  it("creates ten valid and non-overlapping transports", () => {
    const board = createBoard(12345);
    const pairs = Object.entries(board).map(([start, end]) => [Number(start), end]);
    expect(pairs).toHaveLength(10);
    expect(new Set(pairs.flat()).size).toBe(20);
    expect(pairs.every(([start, end]) => start > 1 && start < 50 && end > 1 && end < 50 && start !== end)).toBe(true);
  });

  it("prevents movement beyond square 50", () => {
    expect(resolveMove(48, 4, {}).final).toBe(48);
    expect(resolveMove(44, 6, {}).final).toBe(50);
  });

  it("generates exact integer division", () => {
    const question = createQuestion("hard", "division", 9921);
    expect(Number.isInteger(question.answer)).toBe(true);
    expect(question.prompt).toContain("÷");
  });

  it("rewards speed and combo while penalizing mistakes", () => {
    expect(calculateScore(true, 3000, 4, false)).toBeGreaterThan(calculateScore(true, 15000, 0, true));
    expect(calculateScore(false, 1000, 10, false)).toBe(-20);
  });
});
