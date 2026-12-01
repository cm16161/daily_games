import { EMPTY_STATS, updateStats } from '@shared/streak';
import { INITIAL_RATING, INITIAL_RD, updateRating } from './rating';
import type { PlayState } from './state';
import { elapsedMs } from './state';
import type { Attempt, Outcome, PlayerState, Puzzle } from './types';

export const HISTORY_LIMIT = 500;

export function newPlayer(): PlayerState {
  return {
    rating: INITIAL_RATING,
    rd: INITIAL_RD,
    peakRating: INITIAL_RATING,
    history: [],
    seen: [],
    solveStreak: 0,
    bestSolveStreak: 0,
    daily: { ...EMPTY_STATS },
  };
}

export function restorePlayer(raw: unknown): PlayerState {
  const base = newPlayer();
  if (!raw || typeof raw !== 'object') return base;
  const p = { ...base, ...(raw as Partial<PlayerState>) };
  if (!Number.isFinite(p.rating) || !Number.isFinite(p.rd)) return base;
  if (!Array.isArray(p.history)) p.history = [];
  if (!Array.isArray(p.seen)) p.seen = [];
  p.daily = { ...EMPTY_STATS, ...p.daily };
  return p;
}

/** Applied once, at the moment a puzzle's outcome is decided, so reloading can't dodge a fail. */
export function recordOutcome(
  p: PlayerState,
  puzzle: Puzzle,
  outcome: Outcome,
  date: string,
): { player: PlayerState; ratingBefore: number; delta: number } {
  const solved = outcome === 'solved';
  const r = updateRating(p, puzzle.rating, solved);
  const solveStreak = solved ? p.solveStreak + 1 : 0;
  return {
    player: {
      ...p,
      rating: r.rating,
      rd: r.rd,
      peakRating: Math.max(p.peakRating, r.rating),
      seen: p.seen.includes(puzzle.id) ? p.seen : [...p.seen, puzzle.id],
      solveStreak,
      bestSolveStreak: Math.max(p.bestSolveStreak, solveStreak),
      daily: solved ? updateStats(p.daily, date, r.rating) : p.daily,
    },
    ratingBefore: p.rating,
    delta: r.delta,
  };
}

export function makeAttempt(
  s: PlayState,
  rating: { before: number; delta: number },
  date: string,
  now: number,
): Attempt {
  return {
    puzzleId: s.puzzle.id,
    puzzleRating: s.puzzle.rating,
    result: s.outcome ?? 'failed',
    marks: s.marks,
    ms: elapsedMs(s, now),
    ratingBefore: rating.before,
    ratingDelta: rating.delta,
    date,
  };
}

export function addToHistory(p: PlayerState, a: Attempt): PlayerState {
  return { ...p, history: [...p.history, a].slice(-HISTORY_LIMIT) };
}
