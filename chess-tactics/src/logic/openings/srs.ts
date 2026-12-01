import { addDays } from '@shared/date';
import type { Box, Card, Color, OpeningLine } from './types';

/** Days until the next review after reaching each box. */
export const INTERVALS: readonly number[] = [0, 1, 3, 7, 14, 30];
export const MAX_BOX: Box = 5;

/**
 * `card` undefined means the line was just learned (shown with hints): it
 * goes into box 0, due today, so it gets tested from memory this session.
 * A lapse also returns to box 0 for the same reason.
 */
export function reviewCard(card: Card | undefined, perfect: boolean, today: string): Card {
  if (!card) return { box: 0, due: today, reps: 1, lapses: 0 };
  const box = (perfect ? Math.min(MAX_BOX, card.box + 1) : 0) as Box;
  return {
    box,
    due: addDays(today, INTERVALS[box]),
    reps: card.reps + 1,
    lapses: card.lapses + (perfect ? 0 : 1),
  };
}

export function isDue(card: Card, today: string): boolean {
  return card.due <= today;
}

/** Shortest unseen line first, so main lines come before their sub-variations. */
export function pickNewLine(
  lines: readonly OpeningLine[],
  cards: Readonly<Record<string, Card>>,
): OpeningLine | null {
  const fresh = lines
    .filter((l) => !cards[l.id])
    .sort((a, b) => a.moves.length - b.moves.length || a.name.localeCompare(b.name));
  return fresh[0] ?? null;
}

export interface ReviewItem {
  line: OpeningLine;
  side: Color;
  card: Card;
}

export function reviewKey(item: ReviewItem): string {
  return `${item.line.id}:${item.side}`;
}

/**
 * Most overdue first. `avoid` (the item just played) is only repeated when
 * nothing else is due. With `ahead`, falls back to whatever is due soonest
 * so the player can keep practising when nothing is due.
 */
export function pickReview(
  items: readonly ReviewItem[],
  today: string,
  opts: { avoid?: string | null; ahead?: boolean } = {},
): ReviewItem | null {
  const sorted = [...items].sort(
    (a, b) =>
      a.card.due.localeCompare(b.card.due) || a.card.box - b.card.box || a.line.moves.length - b.line.moves.length,
  );
  const pool = opts.ahead ? sorted : sorted.filter((i) => isDue(i.card, today));
  return pool.find((i) => reviewKey(i) !== opts.avoid) ?? pool[0] ?? null;
}

export interface CourseProgress {
  total: number;
  fresh: number;
  due: number;
  learned: number;
  mastered: number;
}

export function courseProgress(
  lines: readonly OpeningLine[],
  cards: Readonly<Record<string, Card>>,
  today: string,
): CourseProgress {
  const p: CourseProgress = { total: lines.length, fresh: 0, due: 0, learned: 0, mastered: 0 };
  for (const l of lines) {
    const c = cards[l.id];
    if (!c) {
      p.fresh++;
      continue;
    }
    p.learned++;
    if (isDue(c, today)) p.due++;
    if (c.box === MAX_BOX) p.mastered++;
  }
  return p;
}
