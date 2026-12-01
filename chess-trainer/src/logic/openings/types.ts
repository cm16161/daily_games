import type { Color, Mark } from '../types';

export interface OpeningLine {
  id: string;
  eco: string;
  name: string;
  family: string;
  /** UCI moves from the starting position. */
  moves: string[];
}

/** On-disk row: [id, eco, name, "uci uci ..."]. */
export type OpeningRow = [string, string, string, string];

export interface Course {
  /** A family ("Sicilian Defense") or a family plus variation ("Sicilian Defense: Najdorf Variation"). */
  key: string;
  lines: OpeningLine[];
}

export type Box = 0 | 1 | 2 | 3 | 4 | 5;

export interface Card {
  box: Box;
  due: string;
  reps: number;
  lapses: number;
}

export interface OpeningsProgress {
  cards: Record<string, Card>;
  sides: Record<string, Color>;
  lastCourse: string | null;
}

export type { Color, Mark };
