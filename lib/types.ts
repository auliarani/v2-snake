export type Difficulty = "easy" | "medium" | "hard";
export type Category = "addition" | "subtraction" | "multiplication" | "division" | "mixed";
export type GameMode = "learning" | "playing";

export interface Player {
  id: string;
  name: string;
  avatar: string;
  color: string;
  position: number;
  score: number;
  combo: number;
  maxCombo: number;
  correct: number;
  incorrect: number;
  totalResponseMs: number;
  badges: string[];
}

export interface MathQuestion {
  id: string;
  prompt: string;
  answer: number;
  category: Category;
  explanation: string;
  hint: string;
}

export interface GameSettings {
  difficulty: Difficulty;
  category: Category;
  mode: GameMode;
  sound: boolean;
  vibration: boolean;
  theme: "sunrise" | "night" | "forest";
}

export interface LadderMap { [start: number]: number }

export interface GameState {
  id: string;
  status: "setup" | "playing" | "rolling" | "question" | "finished";
  players: Player[];
  currentPlayer: number;
  dice: number | null;
  board: LadderMap;
  question: MathQuestion | null;
  questionStartedAt: number | null;
  turnStartedPosition: number;
  settings: GameSettings;
  winnerId: string | null;
  createdAt: number;
  updatedAt: number;
}

export interface AnswerRecord {
  id?: number;
  gameId: string;
  playerId: string;
  playerName: string;
  category: Category;
  difficulty: Difficulty;
  correct: boolean;
  responseMs: number;
  createdAt: number;
}

export interface GameRecord {
  id: string;
  playedAt: number;
  durationMs: number;
  mode: GameMode;
  difficulty: Difficulty;
  winner: string;
  playerCount: number;
  scores: Array<{ name: string; score: number; maxCombo: number }>;
}
