import { describe, expect, it } from 'vitest';
import { computeScore } from '../src/logic/scoring';

const s = (ticks: number, par: number, sec: number) => computeScore({ ticks, par, elapsedMs: sec * 1000 });

describe('computeScore', () => {
  it('gives the maximum for an instant par finish', () => {
    expect(s(18, 18, 0)).toEqual({ quality: 1000, speed: 300, total: 1300 });
  });

  it('takes 100 per tick over par, floored at 0', () => {
    expect(s(19, 18, 0).quality).toBe(900);
    expect(s(25, 18, 0).quality).toBe(300);
    expect(s(28, 18, 0).quality).toBe(0);
    expect(s(40, 18, 0).quality).toBe(0);
  });

  it('never rewards beating par', () => {
    expect(s(10, 18, 0).quality).toBe(1000);
  });

  it('decays the speed bonus linearly over five minutes', () => {
    expect(s(18, 18, 60).speed).toBe(240);
    expect(s(18, 18, 150).speed).toBe(150);
    expect(s(18, 18, 300).speed).toBe(0);
    expect(s(18, 18, 9999).speed).toBe(0);
  });
});
