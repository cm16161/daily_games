import { describe, expect, it } from 'vitest';
import { buildBook } from '../../src/logic/openings/catalog';
import {
  drillMove,
  expectedSquares,
  isPerfect,
  isPlayerTurn,
  needsReply,
  opponentReply,
  revealHint,
  sanAt,
  startDrill,
} from '../../src/logic/openings/drill';
import type { DrillState } from '../../src/logic/openings/drill';
import { CATALOG, GIUOCO, ITALIAN, NAJDORF } from './fixtures';

const book = buildBook(CATALOG);

function playOut(s: DrillState): DrillState {
  while (!s.complete) {
    s = needsReply(s) ? opponentReply(s) : drillMove(s, s.line.moves[s.ply], book).state;
  }
  return s;
}

describe('drill flow', () => {
  it('lets White move first', () => {
    const s = startDrill(ITALIAN, 'w', false);
    expect(isPlayerTurn(s)).toBe(true);
    expect(needsReply(s)).toBe(false);
  });

  it('plays the opponent first when drilling Black', () => {
    let s = startDrill(NAJDORF, 'b', false);
    expect(needsReply(s)).toBe(true);
    s = opponentReply(s);
    expect(s.lastMove).toEqual({ from: 'e2', to: 'e4' });
    expect(isPlayerTurn(s)).toBe(true);
  });

  it('completes a perfect review', () => {
    const s = playOut(startDrill(GIUOCO, 'w', false));
    expect(s.marks).toEqual(['ok', 'ok', 'ok', 'ok']);
    expect(isPerfect(s)).toBe(true);
  });

  it('completes on an opponent move when the line ends with one', () => {
    const s = playOut(startDrill(GIUOCO, 'b', false));
    expect(s.marks).toEqual(['ok', 'ok', 'ok']);
    expect(s.lastMove).toEqual({ from: 'c2', to: 'c3' });
  });

  it('marks learning runs as hinted and never perfect', () => {
    const s = playOut(startDrill(ITALIAN, 'w', true));
    expect(s.marks).toEqual(['hint', 'hint', 'hint']);
    expect(isPerfect(s)).toBe(false);
  });
});

describe('mistakes', () => {
  it('reveals the expected move after a wrong move and records a miss', () => {
    let s = startDrill(ITALIAN, 'w', false);
    const r = drillMove(s, 'a2a3', book);
    expect(r.check).toBe('wrong');
    expect(r.state.fen).toBe(s.fen);
    expect(expectedSquares(r.state)).toEqual(['e2', 'e4']);
    s = drillMove(r.state, 'e2e4', book).state;
    expect(s.marks).toEqual(['miss']);
    expect(expectedSquares(s)).toEqual([]);
    expect(isPerfect(playOut(s))).toBe(false);
  });

  it('accepts a book alternative without penalty', () => {
    let t = startDrill(GIUOCO, 'b', false);
    t = opponentReply(t);
    t = opponentReply(drillMove(t, 'e7e5', book).state);
    t = opponentReply(drillMove(t, 'b8c6', book).state);
    const alt = drillMove(t, 'g8f6', book);
    expect(alt.check).toBe('book-alt');
    expect(alt.bookName).toBe('Italian Game: Two Knights Defense');
    expect(alt.state).toBe(t);
    expect(playOut(t).marks).toEqual(['ok', 'ok', 'ok']);
  });

  it('ignores illegal moves and moves out of turn', () => {
    const s = startDrill(ITALIAN, 'w', false);
    expect(drillMove(s, 'e2e5', book)).toEqual({ state: s, check: 'illegal' });
    const black = startDrill(ITALIAN, 'b', false);
    expect(drillMove(black, 'e2e4', book).check).toBe('illegal');
  });
});

describe('hints', () => {
  it('highlights in learn mode without needing a hint', () => {
    expect(expectedSquares(startDrill(ITALIAN, 'w', true))).toEqual(['e2', 'e4']);
    expect(expectedSquares(startDrill(ITALIAN, 'w', false))).toEqual([]);
  });

  it('reveals on request and marks the move', () => {
    let s = revealHint(startDrill(ITALIAN, 'w', false));
    expect(expectedSquares(s)).toEqual(['e2', 'e4']);
    s = drillMove(s, 'e2e4', book).state;
    expect(s.marks).toEqual(['hint']);
  });

  it('keeps a miss as a miss if a hint follows', () => {
    let s = drillMove(startDrill(ITALIAN, 'w', false), 'a2a3', book).state;
    s = drillMove(revealHint(s), 'e2e4', book).state;
    expect(s.marks).toEqual(['miss']);
  });
});

describe('sanAt', () => {
  it('gives SAN in context', () => {
    expect(sanAt(GIUOCO, 4)).toBe('Bc4');
    expect(sanAt(GIUOCO, 5)).toBe('Bc5');
  });
});
