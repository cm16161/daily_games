import { describe, expect, it } from 'vitest';
import {
  dueCount,
  groupProgress,
  learnProblem,
  newProgress,
  problemStatus,
  recordReview,
  restoreProgress,
} from '../src/logic/progress';
import { makeProblem } from './fixtures';

const T = '2026-12-01';

describe('learnProblem', () => {
  it('adds four cards due today and records the date', () => {
    const p = learnProblem(newProgress(), 'two-sum', T);
    expect(Object.keys(p.cards).sort()).toEqual([
      'two-sum:complexity',
      'two-sum:keyline',
      'two-sum:recall',
      'two-sum:technique',
    ]);
    expect(p.learned['two-sum']).toBe(T);
    expect(dueCount(p, 'two-sum', T)).toBe(4);
    expect(problemStatus(p, 'two-sum')).toBe('learning');
  });

  it('relearning keeps existing cards and the first date', () => {
    let p = learnProblem(newProgress(), 'two-sum', T);
    p = recordReview(p, 'two-sum:recall', 'good', T);
    const again = learnProblem(p, 'two-sum', '2026-12-05');
    expect(again.cards['two-sum:recall']).toEqual(p.cards['two-sum:recall']);
    expect(again.learned['two-sum']).toBe(T);
  });
});

describe('recordReview', () => {
  it('updates the card, the day log, streak and best day', () => {
    let p = learnProblem(newProgress(), 'a', T);
    p = recordReview(p, 'a:technique', 'good', T);
    p = recordReview(p, 'a:keyline', 'again', T);
    p = recordReview(p, 'a:recall', 'easy', T);
    expect(p.cards['a:technique'].box).toBe(1);
    expect(p.cards['a:keyline']).toMatchObject({ box: 0, due: T, lapses: 1 });
    expect(p.today).toEqual({ date: T, results: ['good', 'again', 'easy'] });
    expect(p.bestDay).toBe(2);
    expect(p.stats.streak).toBe(1);
  });

  it('starts a new day log and extends the streak the next day', () => {
    let p = learnProblem(newProgress(), 'a', T);
    p = recordReview(p, 'a:technique', 'good', T);
    p = recordReview(p, 'a:recall', 'good', '2026-12-02');
    expect(p.today).toEqual({ date: '2026-12-02', results: ['good'] });
    expect(p.stats.streak).toBe(2);
    expect(p.bestDay).toBe(1);
  });
});

describe('status', () => {
  it('is mastered when all four cards reach box 5', () => {
    let p = learnProblem(newProgress(), 'a', T);
    for (const id of Object.keys(p.cards)) p.cards[id] = { ...p.cards[id], box: 5, due: '2027-01-01' };
    expect(problemStatus(p, 'a')).toBe('mastered');
    expect(problemStatus(p, 'b')).toBe('new');
  });

  it('summarises a group', () => {
    let p = learnProblem(newProgress(), 'a', T);
    p = recordReview(p, 'a:technique', 'good', T);
    const g = groupProgress(p, [makeProblem('a'), makeProblem('b')], T);
    expect(g).toEqual({ total: 2, learned: 1, mastered: 0, due: 3 });
  });
});

describe('restoreProgress', () => {
  it('falls back to empty progress on junk', () => {
    expect(restoreProgress(null)).toEqual(newProgress());
    expect(restoreProgress('x')).toEqual(newProgress());
    expect(restoreProgress([1, 2])).toEqual(newProgress());
  });

  it('keeps valid entries and drops invalid ones', () => {
    const raw = {
      cards: {
        'a:recall': { box: 2, due: T, reps: 1, lapses: 0 },
        'a:bogus': { box: 2, due: T, reps: 1, lapses: 0 },
        'b:recall': { box: 9, due: T, reps: 1, lapses: 0 },
      },
      learned: { a: T, b: 3 },
      today: { date: T, results: ['good'] },
      bestDay: 4,
    };
    const p = restoreProgress(raw);
    expect(Object.keys(p.cards)).toEqual(['a:recall']);
    expect(p.learned).toEqual({ a: T });
    expect(p.today.results).toEqual(['good']);
    expect(p.bestDay).toBe(4);
  });

  it('round-trips through JSON', () => {
    const p = recordReview(learnProblem(newProgress(), 'a', T), 'a:recall', 'hard', T);
    expect(restoreProgress(JSON.parse(JSON.stringify(p)))).toEqual(p);
  });
});
