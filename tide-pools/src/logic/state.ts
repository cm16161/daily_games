import { isComplete, replay, step } from './rules';
import { computeScore } from './scoring';
import type { Score } from './scoring';
import type { Action, Position, Puzzle } from './types';

export interface DayResult extends Score {
  ticks: number;
  par: number;
  elapsedMs: number;
}

export interface DayState {
  date: string;
  actions: Action[];
  startedAt: number | null;
  result?: DayResult;
}

export const freshState = (date: string): DayState => ({ date, actions: [], startedAt: null });

export const position = (p: Puzzle, s: DayState): Position => replay(p, s.actions)!;

export function act(p: Puzzle, s: DayState, a: Action, now: number): DayState {
  if (s.result) return s;
  const pos = position(p, s);
  if (isComplete(p, pos) || !step(p, pos, a)) return s;
  return { ...s, actions: [...s.actions, a], startedAt: s.startedAt ?? now };
}

export function undo(s: DayState): DayState {
  if (s.result || s.actions.length === 0) return s;
  return { ...s, actions: s.actions.slice(0, -1) };
}

export function restart(s: DayState): DayState {
  if (s.result || s.actions.length === 0) return s;
  return { ...s, actions: [] };
}

export function elapsedMs(s: DayState, now: number): number {
  if (s.result) return s.result.elapsedMs;
  return s.startedAt == null ? 0 : Math.max(0, now - s.startedAt);
}

/**
 * Ends the day once the crab is on the exit with every shell. A slower-than-par finish only
 * counts when the player accepts it, so they can undo and look for a faster route.
 */
export function complete(p: Puzzle, s: DayState, now: number, acceptOverPar = false): DayState {
  if (s.result) return s;
  const pos = position(p, s);
  if (!isComplete(p, pos) || (pos.tick > p.par && !acceptOverPar)) return s;
  const elapsed = elapsedMs(s, now);
  const score = computeScore({ ticks: pos.tick, par: p.par, elapsedMs: elapsed });
  return { ...s, result: { ...score, ticks: pos.tick, par: p.par, elapsedMs: elapsed } };
}

const isAction = (a: unknown): a is Action => a === 'wait' || a === 0 || a === 1 || a === 2 || a === 3;

/** Accepts untrusted JSON from storage; anything malformed or from another day yields a fresh state. */
export function restoreState(p: Puzzle, raw: unknown): DayState {
  const fresh = freshState(p.date);
  if (!raw || typeof raw !== 'object') return fresh;
  const r = raw as Partial<DayState>;
  if (r.date !== p.date || !Array.isArray(r.actions) || !r.actions.every(isAction)) return fresh;
  if (!replay(p, r.actions)) return fresh;
  const startedAt = typeof r.startedAt === 'number' ? r.startedAt : null;
  const result =
    r.result && typeof r.result === 'object' && typeof r.result.total === 'number' ? r.result : undefined;
  return { date: p.date, actions: r.actions, startedAt, result };
}
