import { describe, expect, it } from 'vitest';
import { MAX_PAR, MIN_PAR, MIN_TIDE_COST, dailyWantsWait, generatePuzzle } from '../src/logic/generator';
import { isComplete, isDry, replay } from '../src/logic/rules';
import { solve } from '../src/logic/solver';
import { MAX_HEIGHT, SHELL_COUNT } from '../src/logic/types';
import type { Puzzle } from '../src/logic/types';

const dates = Array.from({ length: 60 }, (_, i) => new Date(Date.UTC(2026, 10, 1 + i * 6)).toISOString().slice(0, 10));

const fingerprint = (p: Puzzle) => JSON.stringify([p.heights, p.start, p.exit, p.shells, p.tide, p.par, p.solution]);

describe('generatePuzzle', () => {
  it('is deterministic for a given date', () => {
    for (const d of dates.slice(0, 5)) expect(generatePuzzle(d)).toEqual(generatePuzzle(d));
  });

  it('produces different puzzles on different dates', () => {
    expect(new Set(dates.map((d) => fingerprint(generatePuzzle(d)))).size).toBe(dates.length);
  });

  it('is pinned for a known date so a code change cannot silently alter shipped puzzles', () => {
    expect(fingerprint(generatePuzzle('2026-12-02'))).toMatchSnapshot();
  });

  it.each(dates)('%s is valid, solvable at par and needs the tide', (date) => {
    const p = generatePuzzle(date);
    expect(p.heights).toHaveLength(p.size * p.size);
    for (const h of p.heights) expect(h >= 0 && h <= MAX_HEIGHT).toBe(true);
    expect(isDry(p, p.start, 0)).toBe(true);
    expect(new Set([p.start, p.exit, ...p.shells]).size).toBe(2 + SHELL_COUNT);

    expect(p.par).toBeGreaterThanOrEqual(MIN_PAR);
    expect(p.par).toBeLessThanOrEqual(MAX_PAR);
    const end = replay(p, p.solution)!;
    expect(isComplete(p, end)).toBe(true);
    expect(end.tick).toBe(p.par);
    expect(solve(p)!.par).toBe(p.par);
    expect(p.par - solve(p, { ignoreTide: true })!.par).toBeGreaterThanOrEqual(MIN_TIDE_COST);
  });

  it('needs a wait on about the days that want one', () => {
    const matches = dates.filter((d) => {
      const p = generatePuzzle(d);
      const noWait = solve(p, { noWait: true });
      return (!noWait || noWait.par > p.par) === dailyWantsWait(d);
    });
    expect(matches.length / dates.length).toBeGreaterThan(0.9);
  });

  it('generates quickly', () => {
    const start = performance.now();
    for (const d of dates) generatePuzzle(d);
    expect((performance.now() - start) / dates.length).toBeLessThan(60);
  });
});
