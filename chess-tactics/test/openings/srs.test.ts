import { describe, expect, it } from 'vitest';
import { courseProgress, pickNextLine, reviewCard } from '../../src/logic/openings/srs';
import type { Card } from '../../src/logic/openings/types';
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

describe('pickNextLine', () => {
  const lines = [ITALIAN, GIUOCO, TWO_KNIGHTS];

  it('starts with the shortest new line', () => {
    expect(pickNextLine(lines, {}, T)).toEqual({ line: ITALIAN, isNew: true });
  });

  it('prefers due lines, most overdue first', () => {
    const cards = { it: card(1, '2026-11-30'), gp: card(2, '2026-11-28'), tk: card(1, '2026-12-05') };
    expect(pickNextLine(lines, cards, T)).toEqual({ line: GIUOCO, isNew: false });
  });

  it('introduces new lines when nothing is due', () => {
    const cards = { it: card(1, '2026-12-02') };
    expect(pickNextLine(lines, cards, T)).toEqual({ line: TWO_KNIGHTS, isNew: true });
  });

  it('avoids repeating the last line when another is due', () => {
    const cards = { it: card(0, T), gp: card(0, T) };
    expect(pickNextLine(lines, cards, T, { avoid: 'it' })!.line).toBe(GIUOCO);
  });

  it('interleaves: a just-learned line waits behind a new line', () => {
    expect(pickNextLine(lines, { it: card(0, T) }, T, { avoid: 'it' })).toEqual({ line: TWO_KNIGHTS, isNew: true });
  });

  it('repeats the last line when it is the only thing left', () => {
    expect(pickNextLine([ITALIAN], { it: card(0, T) }, T, { avoid: 'it' })).toEqual({ line: ITALIAN, isNew: false });
  });

  it('returns null when all caught up, unless practising ahead', () => {
    const cards = { it: card(2, '2026-12-09'), gp: card(1, '2026-12-03'), tk: card(3, '2026-12-20') };
    expect(pickNextLine(lines, cards, T)).toBeNull();
    expect(pickNextLine(lines, cards, T, { ahead: true })).toEqual({ line: GIUOCO, isNew: false });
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
