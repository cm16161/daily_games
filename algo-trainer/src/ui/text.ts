import type { Difficulty } from '../logic/types';

export function esc(s: string): string {
  return s.replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
}

/** Escapes prose and renders `inline code` spans. */
export function prose(s: string): string {
  return esc(s).replace(/`([^`]+)`/g, '<code>$1</code>');
}

export const DIFFICULTY_LABEL: Record<Difficulty, string> = { easy: 'Easy', medium: 'Medium', hard: 'Hard' };

export function difficultyBadge(d: Difficulty): string {
  return `<span class="diff diff-${d}">${DIFFICULTY_LABEL[d]}</span>`;
}

export function plural(n: number, word: string): string {
  return `${n} ${word}${n === 1 ? '' : 's'}`;
}

export function inDays(n: number): string {
  if (n <= 0) return 'today';
  if (n === 1) return '1 day';
  return `${n} days`;
}
