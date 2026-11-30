import { checkMove, parseUci, playUci } from './puzzle';
import type { MoveCheck, UciMove } from './puzzle';
import type { Mark, Outcome, Puzzle } from './types';

export interface PlayState {
  puzzle: Puzzle;
  fen: string;
  /** Index into puzzle.moves of the next move to be played. Odd = player's turn. */
  ply: number;
  marks: Mark[];
  /** Mark already earned by the move in progress (a mistake or a hint). */
  pending: Mark | null;
  hintLevel: 0 | 1 | 2;
  /** Decided at the first mistake or hint, or on a clean solve; never changes afterwards. */
  outcome: Outcome | null;
  complete: boolean;
  lastMove: UciMove | null;
  startedAt: number;
  decidedAt: number | null;
  retries: number;
}

export function startPuzzle(puzzle: Puzzle, now: number): PlayState {
  const setup = playUci(puzzle.fen, puzzle.moves[0]);
  if (!setup) throw new Error(`puzzle ${puzzle.id}: illegal setup move`);
  return {
    puzzle,
    fen: setup.fen,
    ply: 1,
    marks: [],
    pending: null,
    hintLevel: 0,
    outcome: null,
    complete: false,
    lastMove: parseUci(puzzle.moves[0]),
    startedAt: now,
    decidedAt: null,
    retries: 0,
  };
}

export function isPlayerTurn(s: PlayState): boolean {
  return !s.complete && s.ply % 2 === 1;
}

export function needsReply(s: PlayState): boolean {
  return !s.complete && s.ply % 2 === 0 && s.ply < s.puzzle.moves.length;
}

function decide(s: PlayState, outcome: Outcome, now: number): Pick<PlayState, 'outcome' | 'decidedAt'> {
  return s.outcome ? { outcome: s.outcome, decidedAt: s.decidedAt } : { outcome, decidedAt: now };
}

function advance(s: PlayState, uci: string, mark: Mark, mate: boolean, now: number): PlayState {
  const played = playUci(s.fen, uci)!;
  const ply = s.ply + 1;
  const complete = mate || ply >= s.puzzle.moves.length;
  return {
    ...s,
    fen: played.fen,
    ply,
    marks: [...s.marks, mark],
    pending: null,
    hintLevel: 0,
    complete,
    lastMove: parseUci(uci),
    ...(complete ? decide(s, mark === 'ok' ? 'solved' : 'failed', now) : {}),
  };
}

export function playerMove(s: PlayState, uci: string, now: number): { state: PlayState; check: MoveCheck } {
  if (!isPlayerTurn(s)) return { state: s, check: 'illegal' };
  const check = checkMove(s.puzzle, s.ply, uci, s.fen);
  switch (check) {
    case 'illegal':
      return { state: s, check };
    case 'wrong':
      return { state: { ...s, pending: 'miss', ...decide(s, 'failed', now) }, check };
    default: {
      const mark = s.pending ?? 'ok';
      return { state: advance(s, uci, mark, check === 'alt-mate', now), check };
    }
  }
}

export function opponentReply(s: PlayState): PlayState {
  if (!needsReply(s)) return s;
  const uci = s.puzzle.moves[s.ply];
  const played = playUci(s.fen, uci)!;
  return { ...s, fen: played.fen, ply: s.ply + 1, lastMove: parseUci(uci) };
}

/** First hint shows the piece to move, second shows the destination too. */
export function hint(s: PlayState, now: number): PlayState {
  if (!isPlayerTurn(s) || s.hintLevel === 2) return s;
  return {
    ...s,
    hintLevel: (s.hintLevel + 1) as 1 | 2,
    pending: s.pending ?? 'hint',
    ...decide(s, 'failed', now),
  };
}

export function hintSquares(s: PlayState): string[] {
  if (!isPlayerTurn(s) || s.hintLevel === 0) return [];
  const m = parseUci(s.puzzle.moves[s.ply]);
  return s.hintLevel === 1 ? [m.from] : [m.from, m.to];
}

/** Plays the expected move for the player, counting the puzzle as failed. */
export function revealMove(s: PlayState, now: number): PlayState {
  if (!isPlayerTurn(s)) return s;
  const decided = { ...s, ...decide(s, 'failed', now) };
  return advance(decided, s.puzzle.moves[s.ply], s.pending ?? 'hint', false, now);
}

/**
 * Back to the starting position to try again. The outcome, and so the rating
 * change, stands: a retry is practice, not a second chance.
 */
export function retryPuzzle(s: PlayState, now: number): PlayState {
  return {
    ...startPuzzle(s.puzzle, now),
    outcome: s.outcome,
    decidedAt: s.decidedAt,
    startedAt: s.startedAt,
    retries: s.retries + 1,
  };
}

export function canRetry(s: PlayState): boolean {
  return s.ply > 1 || s.complete || s.outcome != null;
}

export function elapsedMs(s: PlayState, now: number): number {
  return (s.decidedAt ?? now) - s.startedAt;
}

export function restorePlay(raw: unknown): PlayState | null {
  if (!raw || typeof raw !== 'object') return null;
  const s = raw as PlayState;
  if (!s.puzzle?.moves?.length || typeof s.fen !== 'string' || typeof s.ply !== 'number') return null;
  return { ...s, retries: s.retries ?? 0 };
}
