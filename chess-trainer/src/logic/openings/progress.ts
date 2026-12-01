import { isPerfect } from './drill';
import type { DrillState } from './drill';
import { reviewCard } from './srs';
import type { ReviewItem } from './srs';
import type { Card, Color, OpeningLine, OpeningsProgress } from './types';

export function cardKey(lineId: string, side: Color): string {
  return `${lineId}:${side}`;
}

/** The cards for one side, keyed by line id. */
export function cardsFor(p: OpeningsProgress, side: Color): Record<string, Card> {
  const out: Record<string, Card> = {};
  const suffix = `:${side}`;
  for (const [k, c] of Object.entries(p.cards)) {
    if (k.endsWith(suffix)) out[k.slice(0, -suffix.length)] = c;
  }
  return out;
}

export function newProgress(): OpeningsProgress {
  return { cards: {}, sides: {}, lastCourse: null };
}

export function restoreProgress(raw: unknown): OpeningsProgress {
  const base = newProgress();
  if (!raw || typeof raw !== 'object') return base;
  const p = raw as Partial<OpeningsProgress>;
  return {
    cards: p.cards && typeof p.cards === 'object' ? p.cards : {},
    sides: p.sides && typeof p.sides === 'object' ? p.sides : {},
    lastCourse: typeof p.lastCourse === 'string' ? p.lastCourse : null,
  };
}

export function recordDrill(
  p: OpeningsProgress,
  s: DrillState,
  today: string,
): { progress: OpeningsProgress; card: Card; learned: boolean } {
  const key = cardKey(s.line.id, s.side);
  const prev = p.cards[key];
  const learned = s.learn && !prev;
  const card = reviewCard(learned ? undefined : prev, isPerfect(s), today);
  return { progress: { ...p, cards: { ...p.cards, [key]: card } }, card, learned };
}

/** Every learned line (either side) as a review item; cards for lines no longer in the catalogue are skipped. */
export function reviewItems(p: OpeningsProgress, linesById: ReadonlyMap<string, OpeningLine>): ReviewItem[] {
  const items: ReviewItem[] = [];
  for (const [key, card] of Object.entries(p.cards)) {
    const [id, side] = key.split(':');
    const line = linesById.get(id);
    if (line && (side === 'w' || side === 'b')) items.push({ line, side, card });
  }
  return items;
}
