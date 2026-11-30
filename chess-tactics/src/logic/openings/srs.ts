import { addDays } from '@shared/date';
import type { Box, Card, OpeningLine } from './types';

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

export interface Pick {
  line: OpeningLine;
  isNew: boolean;
}

/**
 * Most overdue line first, then a new line (shortest first, so main lines
 * come before their sub-variations). `avoid` (the line just played) is only
 * picked again when nothing else is available, so a freshly learned line is
 * tested after something else rather than straight away. With `ahead`, falls
 * back to the line due soonest so the player can keep practising.
 */
export function pickNextLine(
  lines: readonly OpeningLine[],
  cards: Readonly<Record<string, Card>>,
  today: string,
  opts: { avoid?: string | null; ahead?: boolean } = {},
): Pick | null {
  const byDue = (a: OpeningLine, b: OpeningLine) => {
    const ca = cards[a.id]!;
    const cb = cards[b.id]!;
    return ca.due.localeCompare(cb.due) || ca.box - cb.box || a.moves.length - b.moves.length;
  };
  const due = lines.filter((l) => cards[l.id] && isDue(cards[l.id], today)).sort(byDue);
  const dueOther = due.filter((l) => l.id !== opts.avoid);
  if (dueOther.length) return { line: dueOther[0], isNew: false };

  const fresh = lines
    .filter((l) => !cards[l.id])
    .sort((a, b) => a.moves.length - b.moves.length || a.name.localeCompare(b.name));
  if (fresh.length) return { line: fresh[0], isNew: true };

  if (due.length) return { line: due[0], isNew: false };

  if (opts.ahead) {
    const known = lines.filter((l) => cards[l.id]).sort(byDue);
    const other = known.find((l) => l.id !== opts.avoid);
    if (known.length) return { line: other ?? known[0], isNew: false };
  }
  return null;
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
