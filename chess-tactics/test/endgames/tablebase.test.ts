import { describe, expect, it } from 'vitest';
import { parseTablebase } from '../../src/logic/endgames/tablebase';
import { fixture } from './helpers';

describe('parseTablebase', () => {
  it('reads a real response, with move results from the mover\'s side', () => {
    const t = fixture('kqk-start');
    expect(t.result).toBe('win');
    expect(t.dtm).toBe(13);
    const qd7 = t.moves.find((m) => m.uci === 'd1d7')!;
    expect(qd7).toMatchObject({ san: 'Qd7', result: 'win', dtm: 12 });
    expect(t.moves.find((m) => m.uci === 'd1d5')!.result).toBe('draw');
  });

  it('reads a losing side', () => {
    const t = fixture('krk-after-ra5');
    expect(t.result).toBe('loss');
    expect(t.moves.every((m) => m.result === 'loss')).toBe(true);
  });

  it('treats cursed wins and blessed losses as draws, maybe-wins as wins', () => {
    const t = parseTablebase({
      category: 'cursed-win',
      dtm: null,
      dtz: 101,
      moves: [
        { uci: 'a1a2', san: 'Ra2', category: 'blessed-loss', dtm: null, dtz: -100 },
        { uci: 'a1a3', san: 'Ra3', category: 'maybe-loss', dtm: null, dtz: -90 },
      ],
    });
    expect(t.result).toBe('draw');
    expect(t.moves.map((m) => m.result)).toEqual(['draw', 'win']);
    expect(t.moves[0].dtz).toBe(100);
  });

  it('rejects malformed or unknown answers', () => {
    expect(() => parseTablebase({})).toThrow();
    expect(() => parseTablebase({ category: 'unknown', moves: [] })).toThrow();
  });
});
