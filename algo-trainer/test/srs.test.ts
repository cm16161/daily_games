import { describe, expect, it } from 'vitest';
import { gradeChoice, isDue, newCard, reviewCard } from '../src/logic/srs';
import type { Card } from '../src/logic/types';

const T = '2026-12-01';
const card = (box: Card['box'], over: Partial<Card> = {}): Card => ({ box, due: T, reps: 3, lapses: 1, ...over });

describe('reviewCard', () => {
  it('again resets to box 0, due today, and counts a lapse', () => {
    expect(reviewCard(card(4), 'again', T)).toEqual({ box: 0, due: T, reps: 4, lapses: 2 });
  });

  it('hard keeps the box and waits its interval', () => {
    expect(reviewCard(card(3), 'hard', T)).toEqual({ box: 3, due: '2026-12-08', reps: 4, lapses: 1 });
  });

  it('hard in box 0 still waits a day', () => {
    expect(reviewCard(card(0), 'hard', T).due).toBe('2026-12-02');
  });

  it('good moves up one box', () => {
    expect(reviewCard(card(0), 'good', T)).toMatchObject({ box: 1, due: '2026-12-02' });
    expect(reviewCard(card(2), 'good', T)).toMatchObject({ box: 3, due: '2026-12-08' });
  });

  it('easy moves up two boxes', () => {
    expect(reviewCard(card(1), 'easy', T)).toMatchObject({ box: 3, due: '2026-12-08' });
  });

  it('caps at box 5 (30 days)', () => {
    expect(reviewCard(card(5), 'easy', T)).toMatchObject({ box: 5, due: '2026-12-31' });
    expect(reviewCard(card(4), 'easy', T).box).toBe(5);
  });
});

describe('helpers', () => {
  it('new cards are due today in box 0', () => {
    expect(newCard(T)).toEqual({ box: 0, due: T, reps: 0, lapses: 0 });
  });

  it('isDue compares dates', () => {
    expect(isDue(card(1, { due: '2026-11-30' }), T)).toBe(true);
    expect(isDue(card(1, { due: T }), T)).toBe(true);
    expect(isDue(card(1, { due: '2026-12-02' }), T)).toBe(false);
  });

  it('maps multiple-choice results to grades', () => {
    expect(gradeChoice(true)).toBe('good');
    expect(gradeChoice(false)).toBe('again');
  });
});
