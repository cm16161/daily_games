export const SIZE = 7;
export const MAX_HEIGHT = 4;
/** The crab can step up or down by at most this much. */
export const CLIMB = 1;
export const SHELL_COUNT = 3;

export type CellIdx = number;
export type Dir = 0 | 1 | 2 | 3; // N E S W
export type Action = Dir | 'wait';

export const DR = [-1, 0, 1, 0] as const;
export const DC = [0, 1, 0, -1] as const;

export interface PuzzleLayout {
  date: string;
  size: number;
  /** Rock height per cell, 0..MAX_HEIGHT. A cell is dry while its height is above the tide. */
  heights: number[];
  start: CellIdx;
  exit: CellIdx;
  shells: CellIdx[];
  /** One full tide cycle; it repeats forever. */
  tide: number[];
}

export interface Puzzle extends PuzzleLayout {
  par: number;
  solution: Action[];
}

export interface Position {
  cell: CellIdx;
  tick: number;
  /** Bit i set once shells[i] has been collected. */
  shells: number;
}

export const idx = (row: number, col: number, size = SIZE): CellIdx => row * size + col;
export const rowOf = (i: CellIdx, size = SIZE) => Math.floor(i / size);
export const colOf = (i: CellIdx, size = SIZE) => i % size;
