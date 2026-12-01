// Glicko-1 update of a player against a single puzzle treated as an opponent.
// Puzzle ratings in the Lichess dump are already stable, so the puzzle side
// uses a fixed small RD and is never updated.

export const INITIAL_RATING = 1500;
export const INITIAL_RD = 350;
export const MIN_RD = 60;
export const MAX_RD = 350;
export const PUZZLE_RD = 75;

const Q = Math.LN10 / 400;

function g(rd: number): number {
  return 1 / Math.sqrt(1 + (3 * Q * Q * rd * rd) / (Math.PI * Math.PI));
}

export function expectedScore(player: number, puzzle: number, rd: number = PUZZLE_RD): number {
  return 1 / (1 + 10 ** ((-g(rd) * (player - puzzle)) / 400));
}

export interface RatingUpdate {
  rating: number;
  rd: number;
  delta: number;
}

export function updateRating(
  p: { rating: number; rd: number },
  puzzleRating: number,
  solved: boolean,
): RatingUpdate {
  const gj = g(PUZZLE_RD);
  const e = expectedScore(p.rating, puzzleRating);
  const d2 = 1 / (Q * Q * gj * gj * e * (1 - e));
  const denom = 1 / (p.rd * p.rd) + 1 / d2;
  const raw = p.rating + (Q / denom) * gj * ((solved ? 1 : 0) - e);
  const rating = Math.round(Math.max(100, Math.min(3500, raw)));
  const rd = Math.max(MIN_RD, Math.min(MAX_RD, Math.sqrt(1 / denom)));
  return { rating, rd, delta: rating - p.rating };
}
