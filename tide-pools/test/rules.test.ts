import { describe, expect, it } from 'vitest';
import { blockedReason, isComplete, isDry, replay, startPosition, step, tideAt } from '../src/logic/rules';
import { board } from './helpers';

const N = 0, E = 1, S = 2, W = 3;

describe('tide', () => {
  it('repeats its cycle forever', () => {
    const p = board(['S2X'], [0, 1, 2]);
    expect([0, 1, 2, 3, 4, 5, 300].map((t) => tideAt(p, t))).toEqual([0, 1, 2, 0, 1, 2, 0]);
  });

  it('keeps a rock dry only while it is above the tide', () => {
    const p = board(['S2X'], [1, 2]);
    expect(isDry(p, 1, 0)).toBe(true);
    expect(isDry(p, 1, 1)).toBe(false);
  });
});

describe('step', () => {
  it('moves, counts a tick and refuses the edge', () => {
    const p = board(['S2X']);
    const pos = step(p, startPosition(p), E)!;
    expect(pos).toEqual({ cell: 1, tick: 1, shells: 0 });
    expect(step(p, startPosition(p), N)).toBeNull();
    expect(blockedReason(p, startPosition(p), W)).toBe('edge');
  });

  it('only climbs or drops one height at a time', () => {
    const p = board(['S4X', '232']);
    expect(step(p, startPosition(p), E)).toBeNull();
    expect(blockedReason(p, startPosition(p), E)).toBe('steep');
    expect(step(p, startPosition(p), S)).not.toBeNull();
  });

  it('refuses to end a tick underwater, whether moving or waiting', () => {
    const p = board(['S1X'], [0, 1]);
    expect(step(p, startPosition(p), E)).toBeNull();
    expect(blockedReason(p, startPosition(p), E)).toBe('flooded');
    const q = { ...board(['22X'], [0, 2]), start: 0, heights: [2, 2, 3] };
    expect(step(q, startPosition(q), 'wait')).toBeNull();
    expect(blockedReason(q, startPosition(q), 'wait')).toBe('flooded');
  });

  it('collects shells and completes on the exit with all of them', () => {
    const p = board(['SAX']);
    const pos = replay(p, [E, E])!;
    expect(pos.shells).toBe(1);
    expect(isComplete(p, pos)).toBe(true);
    const skip = board(['SXA']);
    expect(isComplete(skip, replay(skip, [E])!)).toBe(false);
  });

  it('replays to null on any illegal action', () => {
    const p = board(['S4X']);
    expect(replay(p, [E])).toBeNull();
    expect(replay(p, [])).toEqual(startPosition(p));
  });
});
