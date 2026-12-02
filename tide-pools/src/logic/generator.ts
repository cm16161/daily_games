import { createRng } from '@shared/prng';
import type { Rng } from '@shared/prng';
import { isDry } from './rules';
import { solve } from './solver';
import { MAX_HEIGHT, SHELL_COUNT, SIZE, colOf, rowOf } from './types';
import type { CellIdx, Puzzle, PuzzleLayout } from './types';

export const MIN_PAR = 14;
export const MAX_PAR = 22;
/** Ignoring the tide must make the route at least this much shorter. */
export const MIN_TIDE_COST = 3;
export const MAX_ATTEMPTS = 4000;

function heightMap(rng: Rng, n: number): number[] {
  let field = Array.from({ length: n * n }, () => rng.next());
  for (let pass = 0; pass < 2; pass++) {
    field = field.map((_, i) => {
      const r = rowOf(i, n);
      const c = colOf(i, n);
      let sum = 0;
      let count = 0;
      for (let dr = -1; dr <= 1; dr++) {
        for (let dc = -1; dc <= 1; dc++) {
          const rr = r + dr;
          const cc = c + dc;
          if (rr < 0 || rr >= n || cc < 0 || cc >= n) continue;
          const w = dr === 0 && dc === 0 ? 2 : 1;
          sum += field[rr * n + cc] * w;
          count += w;
        }
      }
      return sum / count;
    });
  }
  const sorted = [...field].sort((a, b) => a - b);
  // Rank-based quantisation keeps every height level well represented whatever the noise did.
  return field.map((v) => Math.min(MAX_HEIGHT, Math.floor((sorted.indexOf(v) / (n * n)) * (MAX_HEIGHT + 1))));
}

function tideCycle(rng: Rng): number[] {
  const period = rng.int(8, 12);
  const peak = rng.int(2, 3);
  const phase = rng.int(0, period - 1);
  return Array.from({ length: period }, (_, t) =>
    Math.round((peak * (1 - Math.cos((2 * Math.PI * (t + phase)) / period))) / 2),
  );
}

const manhattan = (a: CellIdx, b: CellIdx, n: number) =>
  Math.abs(rowOf(a, n) - rowOf(b, n)) + Math.abs(colOf(a, n) - colOf(b, n));

export interface Candidate {
  layout: PuzzleLayout;
  par: number;
  solution: Puzzle['solution'];
  tideCost: number;
  waitNeeded: boolean;
}

export function generateCandidate(date: string, attempt: number): Candidate | null {
  const rng = createRng(`tide-pools:${date}:${attempt}`);
  const n = SIZE;
  const heights = heightMap(rng, n);
  const tide = tideCycle(rng);
  const draft = { date, size: n, heights, tide };

  const land = [...heights.keys()].filter((c) => heights[c] >= 1);
  const startPool = land.filter((c) => isDry({ ...draft, start: 0, exit: 0, shells: [] }, c, 0));
  if (startPool.length === 0) return null;
  const start = rng.pick(startPool);
  const far = land.filter((c) => manhattan(c, start, n) >= n - 1);
  if (far.length === 0) return null;
  const exit = rng.pick(far);
  const shells = rng.shuffle(land.filter((c) => c !== start && c !== exit)).slice(0, SHELL_COUNT);
  if (shells.length < SHELL_COUNT) return null;

  const layout: PuzzleLayout = { ...draft, start, exit, shells };
  const result = solve(layout);
  if (!result) return null;
  const dry = solve(layout, { ignoreTide: true });
  const noWait = solve(layout, { noWait: true });
  return {
    layout,
    par: result.par,
    solution: result.solution,
    tideCost: result.par - (dry?.par ?? result.par),
    waitNeeded: !noWait || noWait.par > result.par,
  };
}

/** Roughly half of days require at least one deliberate wait on the best route. */
export const dailyWantsWait = (date: string): boolean => createRng(`tide-pools:${date}:wait`).chance(0.5);

const acceptable = (c: Candidate | null): c is Candidate =>
  c != null && c.par >= MIN_PAR && c.par <= MAX_PAR && c.tideCost >= MIN_TIDE_COST;

/**
 * Tries for a candidate that matches the day's wait requirement; if none turns up, settles for
 * the first acceptable candidate of either kind.
 */
export function generatePuzzle(date: string): Puzzle {
  const wantWait = dailyWantsWait(date);
  let fallback: Candidate | null = null;
  for (let attempt = 0; attempt < MAX_ATTEMPTS; attempt++) {
    const cand = generateCandidate(date, attempt);
    if (!acceptable(cand)) continue;
    if (cand.waitNeeded === wantWait) return toPuzzle(cand);
    fallback ??= cand;
  }
  if (fallback) return toPuzzle(fallback);
  throw new Error(`No puzzle could be generated for ${date}`);
}

const toPuzzle = (c: Candidate): Puzzle => ({ ...c.layout, par: c.par, solution: c.solution });
