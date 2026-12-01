import { describe, expect, it } from 'vitest';
import { INITIAL_RD, MIN_RD, expectedScore, updateRating } from '../src/logic/rating';

describe('expectedScore', () => {
  it('is 0.5 for equal ratings', () => {
    expect(expectedScore(1500, 1500)).toBeCloseTo(0.5, 10);
  });

  it('is symmetric', () => {
    expect(expectedScore(1700, 1500) + expectedScore(1500, 1700)).toBeCloseTo(1, 10);
  });

  it('increases with the rating gap', () => {
    expect(expectedScore(1600, 1500)).toBeGreaterThan(expectedScore(1550, 1500));
  });
});

describe('updateRating', () => {
  it('gains on a solve and loses on a fail', () => {
    const p = { rating: 1500, rd: 100 };
    expect(updateRating(p, 1500, true).delta).toBeGreaterThan(0);
    expect(updateRating(p, 1500, false).delta).toBeLessThan(0);
  });

  it('moves symmetrically against an equal puzzle', () => {
    const p = { rating: 1500, rd: 100 };
    expect(updateRating(p, 1500, true).delta).toBe(-updateRating(p, 1500, false).delta);
  });

  it('rewards beating a harder puzzle more than an easier one', () => {
    const p = { rating: 1500, rd: 100 };
    expect(updateRating(p, 1800, true).delta).toBeGreaterThan(updateRating(p, 1200, true).delta);
    expect(updateRating(p, 1200, false).delta).toBeLessThan(updateRating(p, 1800, false).delta);
  });

  it('moves a new player a lot and shrinks RD', () => {
    const r = updateRating({ rating: 1500, rd: INITIAL_RD }, 1500, true);
    expect(r.delta).toBeGreaterThan(100);
    expect(r.rd).toBeLessThan(INITIAL_RD);
  });

  it('settles to small steps but never below MIN_RD', () => {
    let p = { rating: 1500, rd: INITIAL_RD };
    for (let i = 0; i < 200; i++) p = updateRating(p, p.rating, i % 2 === 0);
    expect(p.rd).toBe(MIN_RD);
    const step = updateRating(p, p.rating, true).delta;
    expect(step).toBeGreaterThanOrEqual(5);
    expect(step).toBeLessThanOrEqual(12);
  });

  it('keeps delta consistent with the returned rating', () => {
    const r = updateRating({ rating: 1234, rd: 80 }, 1600, true);
    expect(r.rating - 1234).toBe(r.delta);
    expect(Number.isInteger(r.rating)).toBe(true);
  });
});
