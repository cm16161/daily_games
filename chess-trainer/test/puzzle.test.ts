import { describe, expect, it } from 'vitest';
import { checkMove, isPromotion, legalTargets, parseRow, playUci, playerColor } from '../src/logic/puzzle';
import { PROMOTION, ROOK_TRADE, TWO_MATES } from './fixtures';

const afterSetup = (fen: string, uci: string) => playUci(fen, uci)!.fen;

describe('parseRow', () => {
  it('splits moves and themes', () => {
    const p = parseRow(['abc', ROOK_TRADE.fen, 'd3d6 f8d8', 1433, 'fork pin']);
    expect(p).toEqual({ id: 'abc', fen: ROOK_TRADE.fen, moves: ['d3d6', 'f8d8'], rating: 1433, themes: ['fork', 'pin'] });
  });

  it('handles empty themes', () => {
    expect(parseRow(['a', ROOK_TRADE.fen, 'd3d6', 1, '']).themes).toEqual([]);
  });
});

describe('playerColor', () => {
  it('is the side that moves after the setup move', () => {
    expect(playerColor(ROOK_TRADE)).toBe('b');
    expect(playerColor(TWO_MATES)).toBe('w');
  });
});

describe('checkMove', () => {
  it('accepts the listed move', () => {
    const fen = afterSetup(ROOK_TRADE.fen, 'd3d6');
    expect(checkMove(ROOK_TRADE, 1, 'f8d8', fen)).toBe('correct');
  });

  it('rejects a legal but wrong move', () => {
    const fen = afterSetup(ROOK_TRADE.fen, 'd3d6');
    expect(checkMove(ROOK_TRADE, 1, 'h7h6', fen)).toBe('wrong');
  });

  it('flags illegal moves separately', () => {
    const fen = afterSetup(ROOK_TRADE.fen, 'd3d6');
    expect(checkMove(ROOK_TRADE, 1, 'f8f1', fen)).toBe('illegal');
  });

  it('accepts an alternative checkmate', () => {
    const fen = afterSetup(TWO_MATES.fen, 'c5c4');
    expect(checkMove(TWO_MATES, 1, 'b2b3', fen)).toBe('correct');
    expect(checkMove(TWO_MATES, 1, 'a1a4', fen)).toBe('alt-mate');
  });

  it('requires the right promotion piece', () => {
    let fen = afterSetup(PROMOTION.fen, 'd7c8');
    fen = afterSetup(fen, 'e4e8');
    fen = afterSetup(fen, 'f8e8');
    expect(checkMove(PROMOTION, 3, 'f7e8q', fen)).toBe('correct');
    expect(checkMove(PROMOTION, 3, 'f7e8n', fen)).toBe('wrong');
  });
});

describe('board helpers', () => {
  it('lists legal targets for a square', () => {
    const fen = afterSetup(ROOK_TRADE.fen, 'd3d6');
    expect(legalTargets(fen, 'f8').sort()).toEqual(['a8', 'b8', 'c8', 'd8', 'e8']);
    expect(legalTargets(fen, 'e4')).toEqual([]);
  });

  it('detects promotions', () => {
    let fen = afterSetup(PROMOTION.fen, 'd7c8');
    fen = afterSetup(fen, 'e4e8');
    fen = afterSetup(fen, 'f8e8');
    expect(isPromotion(fen, 'f7', 'e8')).toBe(true);
    expect(isPromotion(fen, 'f7', 'f8')).toBe(true);
    expect(isPromotion(fen, 'd5d6'.slice(0, 2), 'd6')).toBe(false);
  });
});
