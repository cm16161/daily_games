import { describe, expect, it } from 'vitest';
import { createRng } from '@shared/prng';
import { bucketsByDistance, filterByTheme, selectNext } from '../src/logic/selector';
import { puzzleAt } from './fixtures';

const pool = [
  puzzleAt('a', 1000, ['fork']),
  puzzleAt('b', 1480, ['pin']),
  puzzleAt('c', 1520, ['fork', 'mateIn2']),
  puzzleAt('d', 2600, ['fork']),
];

describe('selectNext', () => {
  it('picks within the window', () => {
    const rng = createRng('t');
    for (let i = 0; i < 20; i++) {
      expect(['b', 'c']).toContain(selectNext(pool, 1500, new Set(), rng)!.id);
    }
  });

  it('skips seen puzzles', () => {
    expect(selectNext(pool, 1500, new Set(['b']), createRng('t'))!.id).toBe('c');
  });

  it('widens the window when nothing is near', () => {
    expect(selectNext(pool, 1500, new Set(['b', 'c']), createRng('t'))!.id).toBe('a');
  });

  it('returns null when everything is seen', () => {
    expect(selectNext(pool, 1500, new Set(['a', 'b', 'c', 'd']), createRng('t'))).toBeNull();
  });

  it('is deterministic for a given seed', () => {
    const ids = (seed: string) => {
      const rng = createRng(seed);
      return Array.from({ length: 10 }, () => selectNext(pool, 1500, new Set(), rng)!.id).join('');
    };
    expect(ids('s')).toBe(ids('s'));
  });
});

describe('filterByTheme', () => {
  it('keeps matching puzzles, or all when no theme', () => {
    expect(filterByTheme(pool, 'fork').map((p) => p.id)).toEqual(['a', 'c', 'd']);
    expect(filterByTheme(pool, null)).toHaveLength(4);
  });
});

describe('bucketsByDistance', () => {
  it('orders nearest-first', () => {
    expect(bucketsByDistance(1520, 100, [1300, 1400, 1500, 1600, 1700])).toEqual([1500, 1400, 1600, 1300, 1700]);
  });
});
