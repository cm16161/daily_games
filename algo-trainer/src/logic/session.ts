import { parseCardId } from './cards';
import { isCorrect } from './progress';
import type { Progress } from './progress';
import { isDue } from './srs';
import type { Card, Grade, Problem } from './types';

export interface Candidate {
  id: string;
  problemId: string;
  card: Card;
}

/** Every card of a learned problem in `problems` (the practice scope). */
export function candidates(p: Progress, problems: readonly Problem[]): Candidate[] {
  const inScope = new Set(problems.filter((pr) => p.learned[pr.id]).map((pr) => pr.id));
  const out: Candidate[] = [];
  for (const [id, card] of Object.entries(p.cards)) {
    const parsed = parseCardId(id);
    if (parsed && inScope.has(parsed.problemId)) out.push({ id, problemId: parsed.problemId, card });
  }
  return out;
}

/**
 * Most overdue first, then lowest box. Cards already shown this session
 * (`recent`, oldest first) go to the back of the queue in the order they were
 * shown, so a missed card returns after the others, as in Anki. Cards of
 * `avoidProblem` (the one just shown) are skipped unless nothing else
 * qualifies, so the same problem's cards don't come back-to-back and give
 * each other away. With `ahead`, cards that aren't due yet are allowed,
 * soonest first.
 */
export function pickNext(
  pool: readonly Candidate[],
  today: string,
  opts: { avoidProblem?: string | null; ahead?: boolean; recent?: readonly string[] } = {},
): Candidate | null {
  const recent = opts.recent ?? [];
  const seenAt = (id: string) => recent.lastIndexOf(id);
  const sorted = [...pool].sort(
    (a, b) =>
      seenAt(a.id) - seenAt(b.id) ||
      a.card.due.localeCompare(b.card.due) ||
      a.card.box - b.card.box ||
      a.id.localeCompare(b.id),
  );
  const eligible = opts.ahead ? sorted : sorted.filter((c) => isDue(c.card, today));
  return eligible.find((c) => c.problemId !== opts.avoidProblem) ?? eligible[0] ?? null;
}

export function dueTotal(pool: readonly Candidate[], today: string): number {
  return pool.filter((c) => isDue(c.card, today)).length;
}

export interface SessionScore {
  total: number;
  correct: number;
  pct: number;
  byGrade: Record<Grade, number>;
}

export function sessionScore(results: readonly Grade[]): SessionScore {
  const byGrade: Record<Grade, number> = { again: 0, hard: 0, good: 0, easy: 0 };
  for (const g of results) byGrade[g]++;
  const correct = results.filter(isCorrect).length;
  const pct = results.length ? Math.round((100 * correct) / results.length) : 0;
  return { total: results.length, correct, pct, byGrade };
}
