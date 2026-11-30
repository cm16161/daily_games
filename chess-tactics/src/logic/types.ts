import type { Stats } from '@shared/streak';

export type Color = 'w' | 'b';

export interface Puzzle {
  id: string;
  fen: string;
  /** UCI moves; moves[0] is the opponent's setup move, then the player and opponent alternate. */
  moves: string[];
  rating: number;
  themes: string[];
}

/** Compact on-disk row: [id, fen, "uci uci ...", rating, "theme theme ..."]. */
export type PuzzleRow = [string, string, string, number, string];

export type Outcome = 'solved' | 'failed';

/** One mark per player move: correct first time, a mistake, or revealed by hint/solution. */
export type Mark = 'ok' | 'miss' | 'hint';

export interface Attempt {
  puzzleId: string;
  puzzleRating: number;
  result: Outcome;
  marks: Mark[];
  ms: number;
  ratingBefore: number;
  ratingDelta: number;
  date: string;
}

export interface PlayerState {
  rating: number;
  rd: number;
  peakRating: number;
  history: Attempt[];
  seen: string[];
  solveStreak: number;
  bestSolveStreak: number;
  daily: Stats;
}
