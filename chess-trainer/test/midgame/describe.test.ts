import { describe, expect, it } from 'vitest';
import { describeMove } from '../../src/logic/midgame/describe';

describe('describeMove', () => {
  it('describes a knight fork', () => {
    expect(describeMove('r3k3/8/8/1N6/8/8/8/4K3 w - - 0 1', 'b5c7')).toBe('Nc7+: gives check and attacks the rook on a8.');
  });

  it('describes a pin to the king', () => {
    expect(describeMove('4k3/8/8/4q3/8/8/8/R5K1 w - - 0 1', 'a1e1')).toBe('Re1: pins the queen to the king.');
  });

  it('describes a skewer', () => {
    expect(describeMove('8/1k5r/8/8/8/8/8/R5K1 w - - 0 1', 'a1a7')).toBe(
      'Ra7+: gives check and skewers the king and the rook on h7 behind it.',
    );
  });

  it('describes a discovered attack', () => {
    expect(describeMove('4q1k1/8/8/8/4B3/8/8/4R1K1 w - - 0 1', 'e4h7')).toBe(
      'Bh7+: gives check and uncovers an attack on the queen on e8.',
    );
  });

  it('describes a double check', () => {
    expect(describeMove('4k3/8/8/8/4N3/8/8/4R1K1 w - - 0 1', 'e4f6')).toBe('Nf6+: double check.');
  });

  it('describes mate, captures and promotions', () => {
    expect(describeMove('6k1/5ppp/8/8/8/8/8/R5K1 w - - 0 1', 'a1a8')).toBe('Ra8#: checkmate!');
    expect(describeMove('4k3/8/8/3q4/8/8/8/3RK3 w - - 0 1', 'd1d5')).toBe('Rxd5: takes the queen.');
    expect(describeMove('8/4P3/8/8/8/k7/8/K7 w - - 0 1', 'e7e8q')).toBe('e8=Q: promotes to a queen.');
  });

  it('just names a quiet move', () => {
    expect(describeMove('4k3/8/8/8/8/8/4P3/4K3 w - - 0 1', 'e2e3')).toBe('e3.');
  });
});
