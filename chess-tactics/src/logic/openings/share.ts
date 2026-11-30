import { dayDiff } from '@shared/date';
import { MAX_BOX } from './srs';
import type { Card, Mark } from './types';

const MARK_EMOJI: Record<Mark, string> = { ok: '✅', miss: '❌', hint: '💡' };

export function nextReviewText(card: Card, today: string): string {
  const days = dayDiff(today, card.due);
  if (days <= 0) return 'again today';
  if (days === 1) return 'tomorrow';
  return `in ${days} days`;
}

export function drillShareText(name: string, marks: readonly Mark[], card: Card, learned: boolean, today: string): string {
  return [
    '♟ Openings',
    name,
    marks.map((m) => MARK_EMOJI[m]).join(''),
    learned ? 'New line learned' : `Level ${card.box}/${MAX_BOX} · next review ${nextReviewText(card, today)}`,
  ].join('\n');
}
