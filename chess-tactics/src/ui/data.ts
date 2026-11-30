import type { Rng } from '@shared/prng';
import { parseRow } from '../logic/puzzle';
import { bucketsByDistance, filterByTheme, selectNext } from '../logic/selector';
import type { Puzzle, PuzzleRow } from '../logic/types';

interface Index {
  bucketSize: number;
  buckets: Record<string, number>;
}

const base = `${import.meta.env.BASE_URL}puzzles/`;
let indexPromise: Promise<Index> | null = null;
const bucketCache = new Map<number, Promise<Puzzle[]>>();

async function fetchJSON<T>(url: string): Promise<T> {
  const res = await fetch(url);
  if (!res.ok) throw new Error(`${url}: HTTP ${res.status}`);
  return res.json() as Promise<T>;
}

function loadIndex(): Promise<Index> {
  indexPromise ??= fetchJSON<Index>(`${base}index.json`).catch((e) => {
    indexPromise = null;
    throw e;
  });
  return indexPromise;
}

function loadBucket(b: number): Promise<Puzzle[]> {
  let p = bucketCache.get(b);
  if (!p) {
    p = fetchJSON<PuzzleRow[]>(`${base}r${b}.json`).then((rows) => rows.map(parseRow));
    p.catch(() => bucketCache.delete(b));
    bucketCache.set(b, p);
  }
  return p;
}

const INITIAL_BUCKETS = 3;

/**
 * Loads buckets nearest-first until an unseen puzzle turns up. Falls back to
 * allowing repeats once every puzzle (for this theme) has been seen.
 */
export async function findPuzzle(
  rating: number,
  theme: string | null,
  seen: ReadonlySet<string>,
  rng: Rng,
): Promise<Puzzle | null> {
  const index = await loadIndex();
  const order = bucketsByDistance(rating, index.bucketSize, Object.keys(index.buckets).map(Number));
  const pool: Puzzle[] = [];
  const first = await Promise.all(order.slice(0, INITIAL_BUCKETS).map(loadBucket));
  for (const bucket of first) pool.push(...filterByTheme(bucket, theme));
  for (let i = INITIAL_BUCKETS; ; i++) {
    const pick = selectNext(pool, rating, seen, rng);
    if (pick) return pick;
    if (i >= order.length) break;
    pool.push(...filterByTheme(await loadBucket(order[i]), theme));
  }
  return selectNext(pool, rating, new Set(), rng);
}
