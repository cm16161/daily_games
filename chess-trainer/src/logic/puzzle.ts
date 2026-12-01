import { Chess } from 'chess.js';
import type { Color, Puzzle, PuzzleRow } from './types';

export function parseRow([id, fen, moves, rating, themes]: PuzzleRow): Puzzle {
  return { id, fen, moves: moves.split(' '), rating, themes: themes ? themes.split(' ') : [] };
}

export interface UciMove {
  from: string;
  to: string;
  promotion?: string;
}

export function parseUci(uci: string): UciMove {
  const m: UciMove = { from: uci.slice(0, 2), to: uci.slice(2, 4) };
  if (uci.length > 4) m.promotion = uci[4];
  return m;
}

export function toUci(m: UciMove): string {
  return m.from + m.to + (m.promotion ?? '');
}

/** Plays `uci` on `fen`; returns null if illegal. */
export function playUci(fen: string, uci: string): { fen: string; san: string; mate: boolean; check: boolean } | null {
  const chess = new Chess(fen);
  try {
    const mv = chess.move(parseUci(uci));
    return { fen: chess.fen(), san: mv.san, mate: chess.isCheckmate(), check: chess.inCheck() };
  } catch {
    return null;
  }
}

export function sideToMove(fen: string): Color {
  return fen.split(' ')[1] === 'b' ? 'b' : 'w';
}

/** The player solves for the side that moves after the opponent's setup move. */
export function playerColor(puzzle: Puzzle): Color {
  return sideToMove(puzzle.fen) === 'w' ? 'b' : 'w';
}

export type MoveCheck = 'correct' | 'alt-mate' | 'wrong' | 'illegal';

/**
 * Validates the player's move at `ply` (an odd index into puzzle.moves).
 * Any checkmate is accepted even if it differs from the recorded line,
 * because puzzles with several mating moves only list one of them.
 */
export function checkMove(puzzle: Puzzle, ply: number, uci: string, fenBefore: string): MoveCheck {
  const played = playUci(fenBefore, uci);
  if (!played) return 'illegal';
  if (uci === puzzle.moves[ply]) return 'correct';
  return played.mate ? 'alt-mate' : 'wrong';
}

export function legalTargets(fen: string, from: string): string[] {
  const chess = new Chess(fen);
  try {
    return chess.moves({ square: from as never, verbose: true }).map((m) => m.to);
  } catch {
    return [];
  }
}

export function isPromotion(fen: string, from: string, to: string): boolean {
  const chess = new Chess(fen);
  const piece = chess.get(from as never);
  if (!piece || piece.type !== 'p') return false;
  const lastRank = piece.color === 'w' ? '8' : '1';
  return to[1] === lastRank && legalTargets(fen, from).includes(to);
}
