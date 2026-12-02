import { describe, expect, it } from 'vitest';
import { generatePuzzle } from '../src/logic/generator';
import { ACTIONS, step } from '../src/logic/rules';
import { act, complete, elapsedMs, freshState, position, restart, restoreState, undo } from '../src/logic/state';
import type { Action, Puzzle } from '../src/logic/types';

const p: Puzzle = generatePuzzle('2026-12-02');

const play = (actions: Action[], start = 1000) =>
  actions.reduce((s, a, i) => act(p, s, a, start + i * 1000), freshState(p.date));

describe('state', () => {
  it('records legal actions and starts the clock on the first one', () => {
    const s = play(p.solution.slice(0, 3));
    expect(s.actions).toEqual(p.solution.slice(0, 3));
    expect(s.startedAt).toBe(1000);
    expect(position(p, s).tick).toBe(3);
  });

  it('ignores illegal actions', () => {
    const s = freshState(p.date);
    const illegal = ACTIONS.find((a) => !step(p, position(p, s), a));
    if (illegal !== undefined) expect(act(p, s, illegal, 0)).toBe(s);
  });

  it('undoes and restarts but keeps the clock running', () => {
    const s = play(p.solution.slice(0, 4));
    expect(undo(s).actions).toEqual(p.solution.slice(0, 3));
    expect(restart(s).actions).toEqual([]);
    expect(restart(s).startedAt).toBe(1000);
    expect(undo(freshState(p.date))).toEqual(freshState(p.date));
  });

  it('finishes at par automatically and locks the day', () => {
    const s = play(p.solution, 10_000);
    expect(complete(p, play(p.solution.slice(0, -1)), 0)).toEqual(play(p.solution.slice(0, -1)));
    const done = complete(p, s, 70_000);
    expect(done.result).toMatchObject({ ticks: p.par, par: p.par, quality: 1000, elapsedMs: 60_000, speed: 240 });
    expect(elapsedMs(done, 999_999)).toBe(60_000);
    expect(act(p, done, 'wait', 0)).toBe(done);
    expect(undo(done)).toBe(done);
  });

  it('waits for the player to accept an over-par finish', () => {
    const slow: Puzzle = { ...p, par: p.par - 2 };
    const s = play(p.solution);
    expect(complete(slow, s, 0)).toBe(s);
    expect(complete(slow, s, 0, true).result).toMatchObject({ ticks: p.par, quality: 800 });
  });

  it('restores valid saved state and discards bad or stale data', () => {
    const s = play(p.solution.slice(0, 5));
    expect(restoreState(p, JSON.parse(JSON.stringify(s)))).toEqual(s);
    expect(restoreState(p, { ...s, date: '1999-01-01' })).toEqual(freshState(p.date));
    expect(restoreState(p, 'garbage')).toEqual(freshState(p.date));
    expect(restoreState(p, { ...s, actions: [9] })).toEqual(freshState(p.date));
    expect(restoreState(p, { ...s, actions: [...s.actions, 'wait', 'wait', 'wait', 'wait', 'wait', 'wait', 'wait', 'wait', 'wait', 'wait', 'wait', 'wait'] })).toEqual(
      expect.objectContaining({ date: p.date }),
    );
  });
});
