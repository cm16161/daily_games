import { describe, expect, it } from 'vitest';
import { buildBook } from '../../src/logic/openings/catalog';
import { drillMove, needsReply, opponentReply, startDrill } from '../../src/logic/openings/drill';
import type { DrillState } from '../../src/logic/openings/drill';
import { cardsFor, newProgress, recordDrill, restoreProgress, reviewItems } from '../../src/logic/openings/progress';
import { drillShareText, nextReviewText } from '../../src/logic/openings/share';
import { CATALOG, ITALIAN } from './fixtures';

const T = '2026-12-01';
const card0 = { box: 0 as const, due: T, reps: 1, lapses: 0 };
const book = buildBook(CATALOG);

function run(learn: boolean, mistake = false): DrillState {
  let s = startDrill(ITALIAN, 'w', learn);
  if (mistake) s = drillMove(s, 'a2a3', book).state;
  while (!s.complete) s = needsReply(s) ? opponentReply(s) : drillMove(s, s.line.moves[s.ply], book).state;
  return s;
}

describe('recordDrill', () => {
  it('learns, then promotes, then lapses', () => {
    let r = recordDrill(newProgress(), run(true), T);
    expect(r.learned).toBe(true);
    expect(r.card).toMatchObject({ box: 0, due: T });
    r = recordDrill(r.progress, run(false), T);
    expect(r.learned).toBe(false);
    expect(r.card).toMatchObject({ box: 1, due: '2026-12-02' });
    r = recordDrill(r.progress, run(false, true), '2026-12-02');
    expect(r.card).toMatchObject({ box: 0, due: '2026-12-02', lapses: 1 });
  });
});

describe('cardsFor', () => {
  it('keeps White and Black progress separate', () => {
    const p = recordDrill(newProgress(), run(true), T).progress;
    expect(Object.keys(p.cards)).toEqual(['it:w']);
    expect(Object.keys(cardsFor(p, 'w'))).toEqual(['it']);
    expect(cardsFor(p, 'b')).toEqual({});
  });
});

describe('reviewItems', () => {
  it('lists learned lines for both sides and skips unknown ids', () => {
    const p = { ...newProgress(), cards: { 'it:w': card0, 'it:b': card0, 'gone:w': card0 } };
    const items = reviewItems(p, new Map([['it', ITALIAN]]));
    expect(items.map((i) => `${i.line.id}:${i.side}`)).toEqual(['it:w', 'it:b']);
  });
});

describe('restoreProgress', () => {
  it('falls back on garbage and keeps valid fields', () => {
    expect(restoreProgress(null)).toEqual(newProgress());
    expect(restoreProgress({ cards: 3, sides: { 'Ruy Lopez': 'b' }, lastCourse: 'Ruy Lopez' })).toEqual({
      cards: {},
      sides: { 'Ruy Lopez': 'b' },
      lastCourse: 'Ruy Lopez',
    });
  });
});

describe('share text', () => {
  it('describes a review without moves', () => {
    const t = drillShareText(ITALIAN.name, ['ok', 'miss', 'ok'], { box: 2, due: '2026-12-04', reps: 3, lapses: 0 }, false, T);
    expect(t).toBe('♟ Openings\nItalian Game\n✅❌✅\nStage 2/5 · next review in 3 days');
    expect(t).not.toMatch(/[a-h][1-8]/);
  });

  it('describes a newly learned line', () => {
    expect(drillShareText('X', ['hint'], { box: 0, due: T, reps: 1, lapses: 0 }, true, T)).toContain('New line learned');
  });

  it('phrases review dates', () => {
    const c = (due: string) => ({ box: 1 as const, due, reps: 1, lapses: 0 });
    expect(nextReviewText(c(T), T)).toBe('again today');
    expect(nextReviewText(c('2026-12-02'), T)).toBe('tomorrow');
  });
});
