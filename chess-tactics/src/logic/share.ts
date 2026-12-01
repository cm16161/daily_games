import type { Attempt, Mark } from './types';

const MARK_EMOJI: Record<Mark, string> = { ok: '✅', miss: '❌', hint: '💡' };

export function formatTime(ms: number): string {
  const s = Math.max(0, Math.floor(ms / 1000));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
}

export function signed(n: number): string {
  return n > 0 ? `+${n}` : n < 0 ? `−${-n}` : '±0';
}

export function shareText(a: Attempt, title = 'Chess Tactics'): string {
  const marks = a.marks.map((m) => MARK_EMOJI[m]).join('');
  const verdict = a.result === 'solved' ? 'Solved' : 'Failed';
  return [
    `♟ ${title}`,
    `Puzzle ${a.puzzleRating} · ${verdict} in ${formatTime(a.ms)}`,
    marks,
    `Rating ${a.ratingBefore + a.ratingDelta} (${signed(a.ratingDelta)})`,
  ].join('\n');
}

export function sessionText(attempts: readonly Attempt[], title = 'Chess Tactics'): string {
  if (!attempts.length) return `♟ ${title} — no puzzles yet`;
  const solved = attempts.filter((a) => a.result === 'solved').length;
  const start = attempts[0].ratingBefore;
  const last = attempts[attempts.length - 1];
  const end = last.ratingBefore + last.ratingDelta;
  const rows: string[] = [];
  for (let i = 0; i < attempts.length; i += 10) {
    rows.push(attempts.slice(i, i + 10).map((a) => (a.result === 'solved' ? '🟩' : '🟥')).join(''));
  }
  return [
    `♟ ${title} — ${attempts.length} puzzle${attempts.length === 1 ? '' : 's'}`,
    `${solved} solved · ${attempts.length - solved} failed`,
    ...rows,
    `Rating ${start} → ${end} (${signed(end - start)})`,
  ].join('\n');
}
