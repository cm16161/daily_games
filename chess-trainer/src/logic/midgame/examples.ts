import type { PuzzleRow } from '../types';

export const EXAMPLE_MAX_RATING = 1300;
export const EXAMPLE_MIN_POPULARITY = 90;
export const EXAMPLE_MIN_PLAYS = 1000;
/** Setup move plus at most two moves for the player. */
export const EXAMPLE_MAX_PLIES = 4;

export interface ExampleCandidate {
  row: PuzzleRow;
  popularity: number;
  plays: number;
  /** Stable pseudo-random order, e.g. a hash of the puzzle id. */
  order: number;
}

export function isExampleCandidate(c: ExampleCandidate, tag: string): boolean {
  const [, , moves, rating, themes] = c.row;
  return (
    themes.split(' ').includes(tag) &&
    rating < EXAMPLE_MAX_RATING &&
    c.popularity >= EXAMPLE_MIN_POPULARITY &&
    c.plays >= EXAMPLE_MIN_PLAYS &&
    moves.split(' ').length <= EXAMPLE_MAX_PLIES
  );
}

/**
 * Easy, popular, short puzzles showing the motif, in a stable order. `taken`
 * holds ids already used by other motifs, so each lesson gets its own.
 */
export function pickExamples(
  candidates: readonly ExampleCandidate[],
  tag: string,
  n: number,
  taken: Set<string> = new Set(),
): PuzzleRow[] {
  const picked = candidates
    .filter((c) => isExampleCandidate(c, tag) && !taken.has(c.row[0]))
    .sort((a, b) => a.order - b.order)
    .slice(0, n)
    .map((c) => c.row);
  for (const r of picked) taken.add(r[0]);
  return picked;
}
