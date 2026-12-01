import { Chess } from 'chess.js';
import type { Rng } from '@shared/prng';
import { parseUci, playUci, sideToMove } from '../puzzle';
import type { UciMove } from '../puzzle';
import type { Color } from '../types';
import type { Goal, Lesson } from './lessons';
import type { TbMove, TbPosition } from './tablebase';

export type LessonMark = 'best' | 'good' | 'miss' | 'hint';
export type Verdict = 'best' | 'good' | 'mistake';
export type LessonOutcome = 'achieved' | 'too-slow';

export interface LessonState {
  lessonId: string;
  goal: Goal;
  maxMoves: number;
  fen: string;
  user: Color;
  /** One mark per move you completed. */
  marks: LessonMark[];
  /** Mark already earned by the move in progress (a mistake or a hint). */
  pending: LessonMark | null;
  /** Guided mode: the best move is shown for every move. */
  learn: boolean;
  /** Position keys (board, turn, castling, ep) for repetition detection. */
  history: string[];
  lastMove: UciMove | null;
  outcome: LessonOutcome | null;
}

const positionKey = (fen: string) => fen.split(' ').slice(0, 4).join(' ');

export function startLesson(lesson: Lesson, fen: string, learn: boolean): LessonState {
  return {
    lessonId: lesson.id,
    goal: lesson.goal,
    maxMoves: lesson.maxMoves,
    fen,
    user: sideToMove(fen),
    marks: [],
    pending: null,
    learn,
    history: [positionKey(fen)],
    lastMove: null,
    outcome: null,
  };
}

export function isUserTurn(s: LessonState): boolean {
  return !s.outcome && sideToMove(s.fen) === s.user;
}

export function isOpponentTurn(s: LessonState): boolean {
  return !s.outcome && sideToMove(s.fen) !== s.user;
}

const distance = (m: TbMove) => m.dtm ?? m.dtz ?? 0;

/**
 * The moves that count as "best": for winning goals, the winning moves that
 * mate (or failing DTM data, convert) fastest; for holding a draw, every move
 * that doesn't lose.
 */
export function bestMoves(tb: TbPosition, goal: Goal): string[] {
  if (goal === 'draw') {
    const wins = tb.moves.filter((m) => m.result === 'win');
    return (wins.length ? wins : tb.moves.filter((m) => m.result === 'draw')).map((m) => m.uci);
  }
  const wins = tb.moves.filter((m) => m.result === 'win');
  if (!wins.length) return [];
  const fastest = Math.min(...wins.map(distance));
  return wins.filter((m) => distance(m) === fastest).map((m) => m.uci);
}

export function classifyMove(tb: TbPosition, uci: string, goal: Goal): Verdict {
  const move = tb.moves.find((m) => m.uci === uci);
  if (!move) return 'mistake';
  const needed = goal === 'draw' ? move.result !== 'loss' : move.result === 'win';
  if (!needed) return 'mistake';
  return bestMoves(tb, goal).includes(uci) ? 'best' : 'good';
}

/**
 * Perfect opponent: takes the fastest win if one exists, keeps a draw if it
 * can (choosing at random so lines vary), and otherwise resists longest.
 */
export function chooseReply(tb: TbPosition, rng: Rng): string {
  const wins = tb.moves.filter((m) => m.result === 'win');
  if (wins.length) {
    const fastest = Math.min(...wins.map(distance));
    return rng.pick(wins.filter((m) => distance(m) === fastest)).uci;
  }
  const draws = tb.moves.filter((m) => m.result === 'draw');
  if (draws.length) return rng.pick(draws).uci;
  const slowest = Math.max(...tb.moves.map(distance));
  return rng.pick(tb.moves.filter((m) => distance(m) === slowest)).uci;
}

function onlyKingLeft(chess: Chess, color: Color): boolean {
  return chess
    .board()
    .flat()
    .every((p) => !p || p.color !== color || p.type === 'k');
}

function apply(s: LessonState, uci: string, byUser: boolean, mark?: LessonMark): LessonState {
  const chess = new Chess(s.fen);
  const mv = chess.move(parseUci(uci));
  const fen = chess.fen();
  const history = [...s.history, positionKey(fen)];
  const marks = mark ? [...s.marks, mark] : s.marks;
  const repeated = history.filter((k) => k === positionKey(fen)).length >= 3;
  const opponent: Color = s.user === 'w' ? 'b' : 'w';

  let outcome: LessonOutcome | null = null;
  if (chess.isCheckmate() && byUser) outcome = 'achieved';
  else if (s.goal === 'draw' && (chess.isStalemate() || chess.isInsufficientMaterial() || repeated)) outcome = 'achieved';
  else if (byUser && s.goal === 'promote' && mv.promotion) outcome = 'achieved';
  else if (byUser && s.goal === 'win' && onlyKingLeft(chess, opponent)) outcome = 'achieved';
  else if (byUser && marks.length >= s.maxMoves) outcome = s.goal === 'draw' ? 'achieved' : 'too-slow';

  return { ...s, fen, history, marks, pending: byUser ? null : s.pending, lastMove: parseUci(uci), outcome };
}

/**
 * `tb` is the tablebase answer for the current position (your move). A
 * mistake isn't played: the position stays put so you can try again.
 */
export function lessonMove(
  s: LessonState,
  uci: string,
  tb: TbPosition,
): { state: LessonState; verdict: Verdict | 'illegal' } {
  if (!isUserTurn(s) || !playUci(s.fen, uci)) return { state: s, verdict: 'illegal' };
  const verdict = classifyMove(tb, uci, s.goal);
  if (verdict === 'mistake') return { state: { ...s, pending: 'miss' }, verdict };
  const mark: LessonMark = s.pending ?? (s.learn ? 'hint' : verdict);
  return { state: apply(s, uci, true, mark), verdict };
}

export function opponentMove(s: LessonState, uci: string): LessonState {
  return isOpponentTurn(s) ? apply(s, uci, false) : s;
}

/** Marks the move in progress as hinted (Practice only; Learn always shows the move). */
export function useHint(s: LessonState): LessonState {
  return isUserTurn(s) && !s.learn ? { ...s, pending: s.pending ?? 'hint' } : s;
}

export function stars(s: LessonState): 0 | 1 | 2 | 3 {
  if (s.outcome !== 'achieved') return 0;
  if (s.learn || s.marks.some((m) => m === 'miss' || m === 'hint')) return 1;
  const best = s.marks.filter((m) => m === 'best').length;
  return best >= 0.8 * s.marks.length ? 3 : 2;
}
