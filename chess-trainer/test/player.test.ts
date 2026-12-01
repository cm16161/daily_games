import { describe, expect, it } from 'vitest';
import { HISTORY_LIMIT, addToHistory, makeAttempt, newPlayer, recordOutcome, restorePlayer } from '../src/logic/player';
import { playerMove, startPuzzle } from '../src/logic/state';
import { ROOK_TRADE } from './fixtures';

describe('recordOutcome', () => {
  it('updates rating, streaks, seen and daily stats on a solve', () => {
    const { player, ratingBefore, delta } = recordOutcome(newPlayer(), ROOK_TRADE, 'solved', '2026-11-30');
    expect(ratingBefore).toBe(1500);
    expect(player.rating).toBe(1500 + delta);
    expect(player.solveStreak).toBe(1);
    expect(player.bestSolveStreak).toBe(1);
    expect(player.seen).toEqual(['0000D']);
    expect(player.daily.streak).toBe(1);
    expect(player.daily.lastSolvedDate).toBe('2026-11-30');
  });

  it('resets the solve streak on a fail but keeps the best', () => {
    let p = recordOutcome(newPlayer(), ROOK_TRADE, 'solved', '2026-11-30').player;
    p = recordOutcome(p, { ...ROOK_TRADE, id: 'x' }, 'failed', '2026-11-30').player;
    expect(p.solveStreak).toBe(0);
    expect(p.bestSolveStreak).toBe(1);
    expect(p.peakRating).toBeGreaterThan(p.rating);
  });

  it('continues the daily streak on consecutive days', () => {
    let p = recordOutcome(newPlayer(), ROOK_TRADE, 'solved', '2026-11-29').player;
    p = recordOutcome(p, ROOK_TRADE, 'solved', '2026-11-30').player;
    expect(p.daily.streak).toBe(2);
    expect(p.seen).toHaveLength(1);
  });
});

describe('history', () => {
  it('builds an attempt from a play state and caps history', () => {
    const s = playerMove(startPuzzle(ROOK_TRADE, 0), 'h7h6', 3000).state;
    const a = makeAttempt(s, { before: 1500, delta: -20 }, '2026-11-30', 9000);
    expect(a).toMatchObject({ result: 'failed', ms: 3000, ratingDelta: -20, marks: [] });
    let p = newPlayer();
    for (let i = 0; i < HISTORY_LIMIT + 5; i++) p = addToHistory(p, a);
    expect(p.history).toHaveLength(HISTORY_LIMIT);
  });
});

describe('restorePlayer', () => {
  it('falls back to a new player on bad data', () => {
    expect(restorePlayer(null)).toEqual(newPlayer());
    expect(restorePlayer({ rating: 'x' })).toEqual(newPlayer());
  });

  it('fills in missing fields', () => {
    const p = restorePlayer({ rating: 1700, rd: 80 });
    expect(p.rating).toBe(1700);
    expect(p.history).toEqual([]);
    expect(p.daily.streak).toBe(0);
  });
});
