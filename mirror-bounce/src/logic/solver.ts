import { reflect } from './beam';
import { DC, DR, idx } from './types';
import type { CellIdx, Dir, Mirror, PuzzleLayout } from './types';

export interface SolveOptions {
  maxBounces: number;
  maxMirrors: number;
  /** Stop counting optimal solutions once this many distinct ones are found. */
  countLimit?: number;
}

export interface SolveResult {
  optimalBounces: number;
  optimalSolutionCount: number;
  example: [CellIdx, Mirror][];
  /** Every optimal solution found, up to countLimit. */
  solutions: [CellIdx, Mirror][][];
}

const UNDECIDED = 0;
const STRAIGHT = 1;
const SLASH = 2;
const BACKSLASH = 3;
const CODE_TO_MIRROR: Record<number, Mirror> = { [SLASH]: '/', [BACKSLASH]: '\\' };
const OBSTACLE = 1;
const NOGO = 2;

/**
 * Exact minimum-bounce search. Follows the beam from the emitter; at each empty cell it has
 * not yet decided it branches into straight, '/' or '\'. Decisions persist for the rest of the
 * branch so a revisited cell behaves consistently. Only mirrors the beam actually hits are ever
 * placed, so each distinct solution is a distinct mirror set.
 */
export function solve(p: PuzzleLayout, opts: SolveOptions): SolveResult | null {
  const n = p.size;
  const countLimit = opts.countLimit ?? 2;
  const blocked = new Uint8Array(n * n);
  for (const o of p.obstacles) blocked[o] = OBSTACLE;
  for (const o of p.nogo) blocked[o] = NOGO;
  const targetBit = new Int32Array(n * n);
  const targetCol = new Int8Array(n * n);
  p.targets.forEach((t, i) => {
    targetBit[t] = 1 << i;
    targetCol[t] = p.targetColours[i];
  });
  const filterCol = new Int8Array(n * n).fill(-1);
  for (const [c, col] of p.filters) filterCol[c] = col;
  const fullMask = (1 << p.targets.length) - 1;
  const decided = new Uint8Array(n * n);

  let limit = 0;
  let found: Map<string, [CellIdx, Mirror][]> = new Map();

  const record = () => {
    const sol: [CellIdx, Mirror][] = [];
    for (let i = 0; i < decided.length; i++) {
      if (decided[i] >= SLASH) sol.push([i, CODE_TO_MIRROR[decided[i]]]);
    }
    const key = sol.map(([c, m]) => `${c}${m}`).join(',');
    if (!found.has(key)) found.set(key, sol);
  };

  // The game counts the whole beam, so after the last target it must still avoid no-go
  // cells, and any mirror it runs back into is another bounce. If the straight tail isn't
  // clean, the search carries on past the last target so a mirror can steer it clear.
  const tailIsClean = (r: number, c: number, dir: Dir, bounces: number): boolean => {
    for (;;) {
      r += DR[dir];
      c += DC[dir];
      if (r < 0 || r >= n || c < 0 || c >= n) return true;
      const cell = idx(r, c, n);
      if (blocked[cell] === OBSTACLE) return true;
      if (blocked[cell] === NOGO) return false;
      if (decided[cell] >= SLASH) {
        dir = reflect(dir, CODE_TO_MIRROR[decided[cell]]);
        if (++bounces > limit) return false;
      }
    }
  };

  const dfs = (r: number, c: number, dir: Dir, col: number, bounces: number, mirrors: number, mask: number): void => {
    while (found.size < countLimit) {
      if (r < 0 || r >= n || c < 0 || c >= n) {
        if (mask === fullMask) record();
        return;
      }
      const cell = idx(r, c, n);
      if (blocked[cell]) {
        if (mask === fullMask && blocked[cell] === OBSTACLE) record();
        return;
      }
      if (filterCol[cell] >= 0) {
        col = filterCol[cell];
      } else if (targetBit[cell]) {
        if (mask !== fullMask && targetCol[cell] === col) {
          mask |= targetBit[cell];
          if (mask === fullMask && tailIsClean(r, c, dir, bounces)) {
            record();
            return;
          }
        }
      } else {
        const d = decided[cell];
        if (d >= SLASH) {
          if (bounces === limit) return;
          dir = reflect(dir, CODE_TO_MIRROR[d]);
          bounces++;
        } else if (d === UNDECIDED) {
          decided[cell] = STRAIGHT;
          dfs(r + DR[dir], c + DC[dir], dir, col, bounces, mirrors, mask);
          if (bounces < limit && mirrors < opts.maxMirrors) {
            for (const code of [SLASH, BACKSLASH]) {
              decided[cell] = code;
              const nd = reflect(dir, CODE_TO_MIRROR[code]);
              dfs(r + DR[nd], c + DC[nd], nd, col, bounces + 1, mirrors + 1, mask);
            }
          }
          decided[cell] = UNDECIDED;
          return;
        }
      }
      r += DR[dir];
      c += DC[dir];
    }
  };

  for (limit = 0; limit <= opts.maxBounces; limit++) {
    found = new Map();
    dfs(p.emitter.row, p.emitter.col, p.emitter.dir, 0, 0, 0, 0);
    if (found.size > 0) {
      const solutions = [...found.values()];
      return {
        optimalBounces: limit,
        optimalSolutionCount: found.size,
        example: solutions[0],
        solutions,
      };
    }
  }
  return null;
}
