import { describe, expect, it } from 'vitest';
import { learnProblem, newProgress } from '../src/logic/progress';
import { candidates, dueTotal, pickNext, sessionScore } from '../src/logic/session';
import type { Candidate } from '../src/logic/session';
import type { Card } from '../src/logic/types';
import { makeProblem } from './fixtures';

const T = '2026-12-01';
const cand = (id: string, problemId: string, card: Partial<Card>): Candidate => ({
  id,
  problemId,
  card: { box: 0, due: T, reps: 0, lapses: 0, ...card },
});

describe('candidates', () => {
  it('only includes learned problems in scope', () => {
    let p = learnProblem(newProgress(), 'a', T);
    p = learnProblem(p, 'b', T);
    const pool = candidates(p, [makeProblem('a'), makeProblem('c')]);
    expect(pool.map((c) => c.id).sort()).toEqual(['a:complexity', 'a:keyline', 'a:recall', 'a:technique']);
    expect(dueTotal(pool, T)).toBe(4);
  });
});

describe('pickNext', () => {
  const pool = [
    cand('a:recall', 'a', { due: '2026-11-30', box: 2 }),
    cand('b:recall', 'b', { due: '2026-11-29', box: 3 }),
    cand('c:recall', 'c', { due: '2026-11-29', box: 1 }),
    cand('d:recall', 'd', { due: '2026-12-05', box: 1 }),
  ];

  it('picks the most overdue, then the lowest box', () => {
    expect(pickNext(pool, T)?.id).toBe('c:recall');
  });

  it('avoids the problem just shown when something else is due', () => {
    expect(pickNext(pool, T, { avoidProblem: 'c' })?.id).toBe('b:recall');
    expect(pickNext([pool[2]], T, { avoidProblem: 'c' })?.id).toBe('c:recall');
  });

  it('sends cards already shown this session to the back, oldest first', () => {
    const due = pool.slice(0, 3);
    expect(pickNext(due, T, { recent: ['c:recall'] })?.id).toBe('b:recall');
    expect(pickNext(due, T, { recent: ['c:recall', 'b:recall'] })?.id).toBe('a:recall');
    expect(pickNext(due, T, { recent: ['b:recall', 'a:recall', 'c:recall'] })?.id).toBe('b:recall');
  });

  it('returns null when nothing is due, unless practising ahead', () => {
    expect(pickNext([pool[3]], T)).toBeNull();
    expect(pickNext([pool[3]], T, { ahead: true })?.id).toBe('d:recall');
  });
});

describe('sessionScore', () => {
  it('counts good and easy as correct', () => {
    expect(sessionScore(['good', 'again', 'easy', 'hard'])).toEqual({
      total: 4,
      correct: 2,
      pct: 50,
      byGrade: { again: 1, hard: 1, good: 1, easy: 1 },
    });
  });

  it('handles an empty session', () => {
    expect(sessionScore([]).pct).toBe(0);
  });
});
