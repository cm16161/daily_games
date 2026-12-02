import { describe, expect, it } from 'vitest';
import { generatePuzzle } from '../src/logic/generator';
import { complete, cycleCell, elapsedMs, freshState, restoreState, setCell } from '../src/logic/state';
import { idx } from '../src/logic/types';
import type { Puzzle } from '../src/logic/types';
import { layout } from './helpers';

const p: Puzzle = generatePuzzle('2026-11-27');
const free = [...Array(49).keys()].filter((c) => !p.targets.includes(c) && !p.obstacles.includes(c));

describe('state', () => {
  it('cycles empty -> / -> \\ -> empty and starts the timer on first placement', () => {
    let s = freshState(p.date);
    s = cycleCell(p, s, free[0], 1000);
    expect(s.mirrors).toEqual([[free[0], '/']]);
    expect(s.startedAt).toBe(1000);
    s = cycleCell(p, s, free[0], 2000);
    expect(s.mirrors).toEqual([[free[0], '\\']]);
    s = cycleCell(p, s, free[0], 3000);
    expect(s.mirrors).toEqual([]);
    expect(s.startedAt).toBe(1000);
  });

  it('refuses targets, obstacles and placements beyond the cap', () => {
    let s = freshState(p.date);
    expect(cycleCell(p, s, p.targets[0], 0)).toBe(s);
    expect(cycleCell(p, s, p.obstacles[0], 0)).toBe(s);
    for (let i = 0; i < p.maxMirrors; i++) s = setCell(p, s, free[i], '/', 0);
    expect(s.mirrors).toHaveLength(p.maxMirrors);
    expect(setCell(p, s, free[p.maxMirrors], '/', 0)).toBe(s);
    expect(setCell(p, s, free[0], '\\', 0).mirrors[0][1]).toBe('\\');
  });

  it('refuses mirrors on no-go and filter cells', () => {
    const q: Puzzle = {
      ...layout({ emitter: [0, 0, 1], targets: [[6, 6]], nogo: [[2, 2]], filters: [[4, 4, 1]] }),
      optimalBounces: 2,
      maxMirrors: 3,
      solution: [],
    };
    const s = freshState(q.date);
    expect(cycleCell(q, s, idx(2, 2), 0)).toBe(s);
    expect(cycleCell(q, s, idx(4, 4), 0)).toBe(s);
  });

  it('only completes the day when the beam lights every target', () => {
    const s0 = setCell(p, freshState(p.date), free[0], '/', 0);
    expect(complete(p, s0, 5000)).toBe(s0);
    expect(complete(p, s0, 5000, true)).toBe(s0);

    let s = freshState(p.date);
    for (const [cell, m] of p.solution) s = setCell(p, s, cell, m, 10_000);
    const state = complete(p, s, 70_000);
    expect(state.result).toMatchObject({ bounces: p.optimalBounces, elapsedMs: 60_000, quality: 1000, speed: 240 });
    expect(elapsedMs(state, 999_999)).toBe(60_000);
    expect(setCell(p, state, free[0], '/', 0)).toBe(state);
    expect(complete(p, state, 99_000)).toBe(state);
  });

  it('waits for the player to accept an over-par solve', () => {
    const solved = layout({
      emitter: [0, 0, 1],
      targets: [[0, 2], [2, 3], [4, 3], [6, 3]],
    });
    const q: Puzzle = { ...solved, optimalBounces: 1, maxMirrors: 4, solution: [] };
    let s = freshState(q.date);
    s = setCell(q, s, idx(0, 3), '\\', 0);
    expect(complete(q, s, 1000).result).toBeDefined();

    const over: Puzzle = { ...q, optimalBounces: 0 };
    const pending = complete(over, s, 1000);
    expect(pending).toBe(s);
    expect(complete(over, s, 1000, true).result).toMatchObject({ bounces: 1, optimal: 0, quality: 850 });
  });

  it('restores valid saved state and discards bad or stale data', () => {
    const s = setCell(p, freshState(p.date), free[0], '\\', 42);
    expect(restoreState(p, JSON.parse(JSON.stringify(s)))).toEqual(s);
    expect(restoreState(p, { ...s, date: '1999-01-01' })).toEqual(freshState(p.date));
    expect(restoreState(p, 'garbage')).toEqual(freshState(p.date));
    expect(restoreState(p, { ...s, mirrors: [[p.targets[0], '/'], [free[1], 'x'], [free[2], '/']] }).mirrors).toEqual([
      [free[2], '/'],
    ]);
  });
});
