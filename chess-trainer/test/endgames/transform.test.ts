import { Chess } from 'chess.js';
import { describe, expect, it } from 'vitest';
import { LESSONS } from '../../src/logic/endgames/lessons';
import { transformFen } from '../../src/logic/endgames/transform';

const LUCENA = '1K6/1P2k3/8/8/8/8/r7/3R4 w - - 0 1';

describe('transformFen', () => {
  it('is the identity with no transform', () => {
    expect(transformFen(LUCENA, { mirror: false, swapColours: false })).toBe(LUCENA);
  });

  it('mirrors files', () => {
    expect(transformFen(LUCENA, { mirror: true, swapColours: false })).toBe('6K1/3k2P1/8/8/8/8/7r/4R3 w - - 0 1');
  });

  it('swaps colours, flips ranks and the side to move', () => {
    expect(transformFen(LUCENA, { mirror: false, swapColours: true })).toBe('3r4/R7/8/8/8/8/1p2K3/1k6 b - - 0 1');
  });

  it('round-trips', () => {
    const both = { mirror: true, swapColours: true };
    expect(transformFen(transformFen(LUCENA, both), both)).toBe(LUCENA);
  });

  it('refuses positions with castling rights or en passant', () => {
    expect(() => transformFen('r3k3/8/8/8/8/8/8/4K3 b q - 0 1', { mirror: true, swapColours: false })).toThrow();
  });

  it('keeps every lesson position legal under every transform', () => {
    for (const lesson of LESSONS) {
      for (const fen of lesson.fens) {
        for (const mirror of [false, true]) {
          for (const swapColours of [false, true]) {
            const t = transformFen(fen, { mirror, swapColours });
            const chess = new Chess(t);
            expect(chess.moves().length, `${lesson.id} ${t}`).toBeGreaterThan(0);
            const other = t.replace(/ [wb] /, (m) => (m === ' w ' ? ' b ' : ' w '));
            expect(new Chess(other).inCheck(), `${lesson.id}: side not to move is in check`).toBe(false);
          }
        }
      }
    }
  });
});
