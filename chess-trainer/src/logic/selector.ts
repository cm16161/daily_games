import type { Rng } from '@shared/prng';
import type { Puzzle } from './types';

export const DEFAULT_WINDOW = 100;
export const MAX_WINDOW = 3200;

export function filterByTheme(pool: readonly Puzzle[], theme: string | null): Puzzle[] {
  return theme ? pool.filter((p) => p.themes.includes(theme)) : [...pool];
}

/**
 * Picks an unseen puzzle rated within `window` of `rating`, doubling the
 * window until something qualifies. Returns null when every puzzle is seen.
 */
export function selectNext(
  pool: readonly Puzzle[],
  rating: number,
  seen: ReadonlySet<string>,
  rng: Rng,
  window: number = DEFAULT_WINDOW,
): Puzzle | null {
  const unseen = pool.filter((p) => !seen.has(p.id));
  for (let w = window; w <= MAX_WINDOW; w *= 2) {
    const near = unseen.filter((p) => Math.abs(p.rating - rating) <= w);
    if (near.length) return rng.pick(near);
  }
  return null;
}

/** Bucket keys ordered nearest-first to `rating`. */
export function bucketsByDistance(rating: number, bucketSize: number, available: readonly number[]): number[] {
  const centre = (b: number) => Math.abs(b + bucketSize / 2 - rating);
  return [...available].sort((a, b) => centre(a) - centre(b) || a - b);
}
