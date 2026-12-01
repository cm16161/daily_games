import { describe, expect, it } from 'vitest';
import { courseProgress, pickNewLine, pickReview, reviewCard } from '../../src/logic/openings/srs';
import type { ReviewItem } from '../../src/logic/openings/srs';
import type { Card, OpeningLine } from '../../src/logic/openings/types';
import { GIUOCO, ITALIAN, TWO_KNIGHTS } from './fixtures';

const T = '2026-12-01';
const card = (box: Card['box'], due: string): Card => ({ box, due, reps: 1, lapses: 0 });

describe('reviewCard', () => {
  it('puts a just-learned line in box 0, due today', () => {
    expect(reviewCard(undefined, false, T)).toEqual({ box: 0, due: T, reps: 1, lapses: 0 });
  });

  it('promotes on a perfect review with growing intervals', () => {
    let c = reviewCard(undefined, false, T);
    const dues: string[] = [];
    for (let i = 0; i < 6; i++) {
      c = reviewCard(c, true, T);
      dues.push(c.due);
    }
    expect(dues).toEqual(['2026-12-02', '2026-12-04', '2026-12-08', '2026-12-15', '2026-12-31', '2026-12-31']);
    expect(c.box).toBe(5);
  });

  it('drops to box 0 on a lapse', () => {
    const c = reviewCard(card(4, T), false, T);
    expect(c).toMatchObject({ box: 0, due: T, lapses: 1, reps: 2 });
  });
});

describe('pickNewLine', () => {
  it('picks the shortest unseen line', () => {
    expect(pickNewLine([GIUOCO, TWO_KNIGHTS, ITALIAN], {})).toBe(ITALIAN);
    expect(pickNewLine([GIUOCO, TWO_KNIGHTS, ITALIAN], { it: card(0, T) })).toBe(TWO_KNIGHTS);
  });

  it('returns null when every line has been seen', () => {
    expect(pickNewLine([ITALIAN], { it: card(3, '2027-01-01') })).toBeNull();
  });
});

describe('pickReview', () => {
  const item = (line: OpeningLine, c: Card, side: 'w' | 'b' = 'w'): ReviewItem => ({ line, side, card: c });

  it('picks the most overdue item', () => {
    const items = [item(ITALIAN, card(1, '2026-11-30')), item(GIUOCO, card(2, '2026-11-28')), item(TWO_KNIGHTS, card(1, '2026-12-05'))];
    expect(pickReview(items, T)!.line).toBe(GIUOCO);
  });

  it('treats the same line on each side as separate items', () => {
    const items = [item(ITALIAN, card(0, T), 'w'), item(ITALIAN, card(0, T), 'b')];
    expect(pickReview(items, T, { avoid: 'it:w' })!.side).toBe('b');
  });

  it('repeats the last item only when nothing else is due', () => {
    expect(pickReview([item(ITALIAN, card(0, T))], T, { avoid: 'it:w' })!.line).toBe(ITALIAN);
  });

  it('returns null when nothing is due, unless practising ahead', () => {
    const items = [item(ITALIAN, card(2, '2026-12-09')), item(GIUOCO, card(1, '2026-12-03'))];
    expect(pickReview(items, T)).toBeNull();
    expect(pickReview(items, T, { ahead: true })!.line).toBe(GIUOCO);
    expect(pickReview([], T, { ahead: true })).toBeNull();
  });
});

describe('courseProgress', () => {
  it('counts new, due, learned and mastered', () => {
    const cards = { it: card(0, T), gp: card(5, '2027-01-01') };
    expect(courseProgress([ITALIAN, GIUOCO, TWO_KNIGHTS], cards, T)).toEqual({
      total: 3,
      fresh: 1,
      due: 1,
      learned: 2,
      mastered: 1,
    });
  });
});
