import { describe, expect, it } from 'vitest';
import {
  canRetry,
  elapsedMs,
  hint,
  hintSquares,
  isPlayerTurn,
  needsReply,
  opponentReply,
  playerMove,
  restorePlay,
  retryPuzzle,
  revealMove,
  startPuzzle,
} from '../src/logic/state';
import { PROMOTION, ROOK_TRADE, TWO_MATES } from './fixtures';

describe('play flow', () => {
  it('plays the setup move and waits for the player', () => {
    const s = startPuzzle(ROOK_TRADE, 0);
    expect(s.ply).toBe(1);
    expect(s.lastMove).toEqual({ from: 'd3', to: 'd6' });
    expect(isPlayerTurn(s)).toBe(true);
  });

  it('solves cleanly through the whole line', () => {
    let s = startPuzzle(ROOK_TRADE, 0);
    s = playerMove(s, 'f8d8', 1000).state;
    expect(needsReply(s)).toBe(true);
    s = opponentReply(s);
    expect(s.lastMove).toEqual({ from: 'd6', to: 'd8' });
    s = playerMove(s, 'f6d8', 5000).state;
    expect(s.complete).toBe(true);
    expect(s.outcome).toBe('solved');
    expect(s.marks).toEqual(['ok', 'ok']);
    expect(elapsedMs(s, 99_999)).toBe(5000);
  });

  it('fails on a wrong move but lets the player continue', () => {
    let s = startPuzzle(ROOK_TRADE, 0);
    const r = playerMove(s, 'h7h6', 1000);
    expect(r.check).toBe('wrong');
    expect(r.state.fen).toBe(s.fen);
    expect(r.state.outcome).toBe('failed');
    s = playerMove(r.state, 'f8d8', 2000).state;
    s = playerMove(opponentReply(s), 'f6d8', 3000).state;
    expect(s.complete).toBe(true);
    expect(s.outcome).toBe('failed');
    expect(s.decidedAt).toBe(1000);
    expect(s.marks).toEqual(['miss', 'ok']);
  });

  it('ignores illegal moves entirely', () => {
    const s = startPuzzle(ROOK_TRADE, 0);
    const r = playerMove(s, 'f8f1', 1);
    expect(r.check).toBe('illegal');
    expect(r.state).toBe(s);
  });

  it('ends immediately on an alternative mate', () => {
    const r = playerMove(startPuzzle(TWO_MATES, 0), 'a1a4', 10);
    expect(r.check).toBe('alt-mate');
    expect(r.state.complete).toBe(true);
    expect(r.state.outcome).toBe('solved');
  });

  it('handles a promotion finish', () => {
    let s = startPuzzle(PROMOTION, 0);
    s = opponentReply(playerMove(s, 'e4e8', 1).state);
    s = playerMove(s, 'f7e8q', 2).state;
    expect(s.outcome).toBe('solved');
  });

  it('does not accept moves while waiting for the reply', () => {
    const s = playerMove(startPuzzle(ROOK_TRADE, 0), 'f8d8', 1).state;
    expect(playerMove(s, 'f6d8', 2).check).toBe('illegal');
  });
});

describe('hints and solution', () => {
  it('reveals the piece, then the destination, and fails the puzzle', () => {
    let s = hint(startPuzzle(ROOK_TRADE, 0), 50);
    expect(hintSquares(s)).toEqual(['f8']);
    expect(s.outcome).toBe('failed');
    s = hint(s, 60);
    expect(hintSquares(s)).toEqual(['f8', 'd8']);
    expect(s.decidedAt).toBe(50);
    expect(hint(s, 70)).toBe(s);
    s = playerMove(s, 'f8d8', 80).state;
    expect(s.marks).toEqual(['hint']);
    expect(hintSquares(s)).toEqual([]);
  });

  it('keeps a miss as a miss even if a hint follows', () => {
    let s = playerMove(startPuzzle(ROOK_TRADE, 0), 'h7h6', 1).state;
    s = playerMove(hint(s, 2), 'f8d8', 3).state;
    expect(s.marks).toEqual(['miss']);
  });

  it('can reveal the whole line', () => {
    let s = startPuzzle(ROOK_TRADE, 0);
    while (!s.complete) s = needsReply(s) ? opponentReply(s) : revealMove(s, 5);
    expect(s.outcome).toBe('failed');
    expect(s.marks).toEqual(['hint', 'hint']);
  });
});

describe('retryPuzzle', () => {
  it('is only offered once something has happened', () => {
    const s = startPuzzle(ROOK_TRADE, 0);
    expect(canRetry(s)).toBe(false);
    expect(canRetry(playerMove(s, 'h7h6', 1).state)).toBe(true);
    expect(canRetry(playerMove(s, 'f8d8', 1).state)).toBe(true);
  });

  it('resets the board but keeps the outcome and clock start', () => {
    let s = playerMove(startPuzzle(ROOK_TRADE, 100), 'h7h6', 500).state;
    s = playerMove(s, 'f8d8', 600).state;
    const r = retryPuzzle(opponentReply(s), 9000);
    const fresh = startPuzzle(ROOK_TRADE, 100);
    expect(r.fen).toBe(fresh.fen);
    expect(r.ply).toBe(1);
    expect(r.marks).toEqual([]);
    expect(r.pending).toBeNull();
    expect(r.outcome).toBe('failed');
    expect(r.decidedAt).toBe(500);
    expect(r.startedAt).toBe(100);
    expect(r.retries).toBe(1);
  });

  it('stays failed when the retry is solved cleanly', () => {
    const done = revealMove(startPuzzle(TWO_MATES, 0), 10);
    let r = retryPuzzle(done, 20);
    r = playerMove(r, 'b2b3', 30).state;
    expect(r.complete).toBe(true);
    expect(r.outcome).toBe('failed');
    expect(r.marks).toEqual(['ok']);
  });
});

describe('restorePlay', () => {
  it('round-trips through JSON', () => {
    const s = playerMove(startPuzzle(ROOK_TRADE, 0), 'f8d8', 1).state;
    expect(restorePlay(JSON.parse(JSON.stringify(s)))).toEqual(s);
  });

  it('defaults retries for states saved before retries existed', () => {
    const { retries: _, ...old } = startPuzzle(ROOK_TRADE, 0);
    expect(restorePlay(old)!.retries).toBe(0);
  });

  it('rejects garbage', () => {
    expect(restorePlay(null)).toBeNull();
    expect(restorePlay({ fen: 1 })).toBeNull();
  });
});
