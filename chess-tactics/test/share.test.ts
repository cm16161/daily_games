import { describe, expect, it } from 'vitest';
import { formatTime, sessionText, shareText, signed } from '../src/logic/share';
import type { Attempt } from '../src/logic/types';

const attempt = (over: Partial<Attempt> = {}): Attempt => ({
  puzzleId: '0000D',
  puzzleRating: 1433,
  result: 'solved',
  marks: ['ok', 'ok'],
  ms: 42_000,
  ratingBefore: 1500,
  ratingDelta: 8,
  date: '2026-11-30',
  ...over,
});

describe('shareText', () => {
  it('summarises a solve', () => {
    expect(shareText(attempt())).toBe('♟ Chess Trainer\nPuzzle 1433 · Solved in 0:42\n✅✅\nRating 1508 (+8)');
  });

  it('shows misses and hints', () => {
    const t = shareText(attempt({ result: 'failed', marks: ['miss', 'hint', 'ok'], ratingDelta: -12 }));
    expect(t).toContain('❌💡✅');
    expect(t).toContain('Rating 1488 (−12)');
  });

  it('uses the given title', () => {
    expect(shareText(attempt(), 'Endgame puzzles').split('\n')[0]).toBe('♟ Endgame puzzles');
    expect(sessionText([], 'Endgame puzzles')).toBe('♟ Endgame puzzles — no puzzles yet');
  });

  it('never contains moves or squares', () => {
    expect(shareText(attempt())).not.toMatch(/[a-h][1-8]/);
  });
});

describe('sessionText', () => {
  it('summarises a session', () => {
    const t = sessionText([
      attempt(),
      attempt({ result: 'failed', ratingBefore: 1508, ratingDelta: -10 }),
      attempt({ ratingBefore: 1498, ratingDelta: 7 }),
    ]);
    expect(t).toBe('♟ Chess Trainer — 3 puzzles\n2 solved · 1 failed\n🟩🟥🟩\nRating 1500 → 1505 (+5)');
  });

  it('wraps every 10 puzzles', () => {
    const t = sessionText(Array.from({ length: 12 }, () => attempt({ ratingDelta: 0 })));
    expect(t.split('\n')[2]).toBe('🟩'.repeat(10));
    expect(t.split('\n')[3]).toBe('🟩🟩');
  });

  it('handles an empty session', () => {
    expect(sessionText([])).toContain('no puzzles');
  });
});

describe('formatting', () => {
  it('formats time and signs', () => {
    expect(formatTime(125_400)).toBe('2:05');
    expect(signed(5)).toBe('+5');
    expect(signed(-3)).toBe('−3');
    expect(signed(0)).toBe('±0');
  });
});
