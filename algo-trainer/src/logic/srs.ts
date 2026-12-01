import { addDays } from '@shared/date';
import type { Box, Card, Grade } from './types';

/** Days until the next review after reaching each box. */
export const INTERVALS: readonly number[] = [0, 1, 3, 7, 14, 30];
export const MAX_BOX: Box = 5;

const STEP: Record<Grade, number> = { again: 0, hard: 0, good: 1, easy: 2 };

export function newCard(today: string): Card {
  return { box: 0, due: today, reps: 0, lapses: 0 };
}

/**
 * Leitner boxes with Anki-style grades. "Hard" keeps the box but still waits
 * its interval, except in box 0 where it would otherwise be due again
 * immediately; there it waits a day like box 1.
 */
export function reviewCard(card: Card, grade: Grade, today: string): Card {
  if (grade === 'again') {
    return { box: 0, due: today, reps: card.reps + 1, lapses: card.lapses + 1 };
  }
  const box = Math.min(MAX_BOX, card.box + STEP[grade]) as Box;
  const days = Math.max(1, INTERVALS[box]);
  return { box, due: addDays(today, days), reps: card.reps + 1, lapses: card.lapses };
}

export function isDue(card: Card, today: string): boolean {
  return card.due <= today;
}

export function gradeChoice(correct: boolean): Grade {
  return correct ? 'good' : 'again';
}
