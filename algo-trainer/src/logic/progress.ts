import { EMPTY_STATS, updateStats } from '@shared/streak';
import type { Stats } from '@shared/streak';
import { cardId, parseCardId } from './cards';
import { MAX_BOX, isDue, newCard, reviewCard } from './srs';
import { CARD_KINDS } from './types';
import type { Card, Grade, Problem } from './types';

export interface DayLog {
  date: string;
  results: Grade[];
}

export interface Progress {
  cards: Record<string, Card>;
  /** Problem id → date the lesson was finished. */
  learned: Record<string, string>;
  /** Days-in-a-row streak; a day counts once any card is reviewed. */
  stats: Stats;
  today: DayLog;
  /** Most cards answered correctly (good/easy) in one day. */
  bestDay: number;
}

export function newProgress(): Progress {
  return { cards: {}, learned: {}, stats: { ...EMPTY_STATS }, today: { date: '', results: [] }, bestDay: 0 };
}

const isObj = (v: unknown): v is Record<string, unknown> => !!v && typeof v === 'object' && !Array.isArray(v);

function validCard(c: unknown): c is Card {
  return (
    isObj(c) &&
    Number.isInteger(c.box) &&
    (c.box as number) >= 0 &&
    (c.box as number) <= MAX_BOX &&
    typeof c.due === 'string' &&
    typeof c.reps === 'number' &&
    typeof c.lapses === 'number'
  );
}

export function restoreProgress(raw: unknown): Progress {
  const base = newProgress();
  if (!isObj(raw)) return base;
  const cards: Record<string, Card> = {};
  if (isObj(raw.cards)) {
    for (const [k, c] of Object.entries(raw.cards)) if (parseCardId(k) && validCard(c)) cards[k] = c;
  }
  const learned: Record<string, string> = {};
  if (isObj(raw.learned)) {
    for (const [k, d] of Object.entries(raw.learned)) if (typeof d === 'string') learned[k] = d;
  }
  const stats = isObj(raw.stats) ? { ...EMPTY_STATS, ...(raw.stats as Partial<Stats>) } : base.stats;
  const today =
    isObj(raw.today) && typeof raw.today.date === 'string' && Array.isArray(raw.today.results)
      ? { date: raw.today.date, results: raw.today.results.filter((g): g is Grade => typeof g === 'string') }
      : base.today;
  const bestDay = typeof raw.bestDay === 'number' ? raw.bestDay : 0;
  return { cards, learned, stats, today, bestDay };
}

/** Finishing a lesson adds the problem's cards, due today; relearning leaves existing cards alone. */
export function learnProblem(p: Progress, problemId: string, today: string): Progress {
  const cards = { ...p.cards };
  for (const kind of CARD_KINDS) {
    const id = cardId(problemId, kind);
    if (!cards[id]) cards[id] = newCard(today);
  }
  return { ...p, cards, learned: { ...p.learned, [problemId]: p.learned[problemId] ?? today } };
}

export const isCorrect = (g: Grade): boolean => g === 'good' || g === 'easy';

export function recordReview(p: Progress, id: string, grade: Grade, today: string): Progress {
  const prev = p.cards[id] ?? newCard(today);
  const results = [...(p.today.date === today ? p.today.results : []), grade];
  const correct = results.filter(isCorrect).length;
  return {
    ...p,
    cards: { ...p.cards, [id]: reviewCard(prev, grade, today) },
    stats: updateStats(p.stats, today, 0),
    today: { date: today, results },
    bestDay: Math.max(p.bestDay, correct),
  };
}

export type ProblemStatus = 'new' | 'learning' | 'mastered';

export function problemStatus(p: Progress, problemId: string): ProblemStatus {
  if (!p.learned[problemId]) return 'new';
  const all = CARD_KINDS.every((k) => p.cards[cardId(problemId, k)]?.box === MAX_BOX);
  return all ? 'mastered' : 'learning';
}

export function dueCount(p: Progress, problemId: string, today: string): number {
  let n = 0;
  for (const k of CARD_KINDS) {
    const c = p.cards[cardId(problemId, k)];
    if (c && isDue(c, today)) n++;
  }
  return n;
}

export interface GroupProgress {
  total: number;
  learned: number;
  mastered: number;
  due: number;
}

export function groupProgress(p: Progress, problems: readonly Problem[], today: string): GroupProgress {
  const g: GroupProgress = { total: problems.length, learned: 0, mastered: 0, due: 0 };
  for (const pr of problems) {
    const s = problemStatus(p, pr.id);
    if (s !== 'new') g.learned++;
    if (s === 'mastered') g.mastered++;
    g.due += dueCount(p, pr.id, today);
  }
  return g;
}
