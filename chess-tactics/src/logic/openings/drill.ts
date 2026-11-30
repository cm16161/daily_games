import { Chess } from 'chess.js';
import { parseUci, playUci } from '../puzzle';
import type { UciMove } from '../puzzle';
import type { BookLookup } from './catalog';
import type { Color, Mark, OpeningLine } from './types';

export const START_FEN = new Chess().fen();

export interface DrillState {
  line: OpeningLine;
  side: Color;
  ply: number;
  fen: string;
  marks: Mark[];
  /** Mark already earned by the move in progress (a mistake or a hint). */
  pending: Mark | null;
  /** Learning mode: every expected move is highlighted. */
  learn: boolean;
  /** The expected move is currently highlighted (after a mistake or hint). */
  reveal: boolean;
  complete: boolean;
  lastMove: UciMove | null;
}

export type DrillCheck = 'correct' | 'book-alt' | 'wrong' | 'illegal';

export function startDrill(line: OpeningLine, side: Color, learn: boolean): DrillState {
  return {
    line,
    side,
    ply: 0,
    fen: START_FEN,
    marks: [],
    pending: null,
    learn,
    reveal: false,
    complete: line.moves.length === 0,
    lastMove: null,
  };
}

function moverAt(ply: number): Color {
  return ply % 2 === 0 ? 'w' : 'b';
}

export function isPlayerTurn(s: DrillState): boolean {
  return !s.complete && moverAt(s.ply) === s.side;
}

export function needsReply(s: DrillState): boolean {
  return !s.complete && moverAt(s.ply) !== s.side;
}

function advance(s: DrillState, uci: string): DrillState {
  const played = playUci(s.fen, uci)!;
  const ply = s.ply + 1;
  return { ...s, fen: played.fen, ply, lastMove: parseUci(uci), complete: ply >= s.line.moves.length };
}

export function drillMove(
  s: DrillState,
  uci: string,
  book: BookLookup,
): { state: DrillState; check: DrillCheck; bookName?: string } {
  if (!isPlayerTurn(s) || !playUci(s.fen, uci)) return { state: s, check: 'illegal' };
  const expected = s.line.moves[s.ply];
  if (uci === expected) {
    const mark: Mark = s.pending ?? (s.learn ? 'hint' : 'ok');
    const next = advance(s, uci);
    return { state: { ...next, marks: [...s.marks, mark], pending: null, reveal: false }, check: 'correct' };
  }
  const bookName = book([...s.line.moves.slice(0, s.ply), uci]);
  if (bookName) return { state: s, check: 'book-alt', bookName };
  return { state: { ...s, pending: 'miss', reveal: true }, check: 'wrong' };
}

export function opponentReply(s: DrillState): DrillState {
  return needsReply(s) ? advance(s, s.line.moves[s.ply]) : s;
}

export function revealHint(s: DrillState): DrillState {
  if (!isPlayerTurn(s) || s.learn || s.reveal) return s;
  return { ...s, pending: s.pending ?? 'hint', reveal: true };
}

export function expectedSquares(s: DrillState): string[] {
  if (!isPlayerTurn(s) || !(s.learn || s.reveal)) return [];
  const m = parseUci(s.line.moves[s.ply]);
  return [m.from, m.to];
}

/** A review counts as perfect only if every move was found unaided. */
export function isPerfect(s: DrillState): boolean {
  return s.complete && !s.learn && s.marks.every((m) => m === 'ok');
}

/** SAN for the move at `ply`, for status messages. */
export function sanAt(line: OpeningLine, ply: number): string {
  const chess = new Chess();
  for (let i = 0; i < ply; i++) chess.move(parseUci(line.moves[i]));
  return chess.move(parseUci(line.moves[ply])).san;
}
