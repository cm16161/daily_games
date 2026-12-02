import { describe, expect, it } from 'vitest';
import { createRng } from '@shared/prng';
import { ACTIONS, isComplete, replay, startPosition, step } from '../src/logic/rules';
import { solve } from '../src/logic/solver';
import type { Position, PuzzleLayout } from '../src/logic/types';
import { board } from './helpers';

describe('solve', () => {
  it('walks straight when nothing is in the way', () => {
    expect(solve(board(['S22X']))).toEqual({ par: 3, solution: [1, 1, 1] });
  });

  it('collects every shell before finishing', () => {
    const p = board(['A2S2X']);
    const r = solve(p)!;
    expect(r.par).toBe(6);
    expect(isComplete(p, replay(p, r.solution)!)).toBe(true);
  });

  it('detours around a cliff', () => {
    const p = board(['S4X', '222']);
    expect(solve(p)!.par).toBe(4);
  });

  it('waits for the tide to drop when that is fastest', () => {
    const p = board(['S1X'], [1, 1, 0, 0]);
    const r = solve(p)!;
    expect(r).toEqual({ par: 3, solution: ['wait', 1, 1] });
    expect(isComplete(p, replay(p, r.solution)!)).toBe(true);
    expect(solve(p, { noWait: true })?.par ?? Infinity).toBeGreaterThan(r.par);
    expect(solve(p, { ignoreTide: true })!.par).toBe(2);
  });

  it('returns null when the exit can never be reached', () => {
    expect(solve(board(['S0X']))).toBeNull();
    expect(solve(board(['S4X']))).toBeNull();
  });

  it('agrees with exhaustive search on small random pools', () => {
    const rng = createRng('tide-bruteforce');
    let solvable = 0;
    for (let t = 0; t < 150; t++) {
      const size = 4;
      const cells = rng.shuffle([...Array(size * size).keys()]);
      const p: PuzzleLayout = {
        date: 'bf',
        size,
        heights: Array.from({ length: size * size }, () => rng.int(0, 3)),
        start: cells[0],
        exit: cells[1],
        shells: cells.slice(2, 2 + rng.int(0, 2)),
        tide: Array.from({ length: rng.int(2, 4) }, () => rng.int(0, 2)),
      };
      p.heights[p.start] = 3;
      const expected = exhaustive(p, 9);
      const got = solve(p);
      if (expected == null) {
        if (got) expect(got.par).toBeGreaterThan(9);
      } else {
        solvable++;
        expect(got?.par).toBe(expected);
        expect(isComplete(p, replay(p, got!.solution)!)).toBe(true);
      }
    }
    expect(solvable).toBeGreaterThan(20);
  });
});

function exhaustive(p: PuzzleLayout, maxDepth: number): number | null {
  for (let depth = 0; depth <= maxDepth; depth++) {
    const search = (pos: Position, left: number): boolean => {
      if (isComplete(p, pos)) return true;
      if (left === 0) return false;
      return ACTIONS.some((a) => {
        const next = step(p, pos, a);
        return next != null && search(next, left - 1);
      });
    };
    if (search(startPosition(p), depth)) return depth;
  }
  return null;
}
