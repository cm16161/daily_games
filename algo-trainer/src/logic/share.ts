import { sessionScore } from './session';
import type { Grade } from './types';

const SQUARE: Record<Grade, string> = { again: '🟥', hard: '🟨', good: '🟩', easy: '🟦' };
const MAX_SQUARES = 30;

export function shareText(
  results: readonly Grade[],
  learned: number,
  total: number,
  streak: number,
  title = 'Algo Trainer',
): string {
  const s = sessionScore(results);
  const squares = results.slice(0, MAX_SQUARES).map((g) => SQUARE[g]).join('');
  const more = results.length > MAX_SQUARES ? ` +${results.length - MAX_SQUARES}` : '';
  const lines = [
    `${title} · ${s.correct}/${s.total} cards (${s.pct}%)`,
    `${squares}${more}`,
    `${learned}/${total} problems learned${streak > 0 ? ` · 🔥${streak}` : ''}`,
  ];
  return lines.filter(Boolean).join('\n');
}
