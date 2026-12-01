import type { LessonMark } from './lesson';
import type { Lesson } from './lessons';

export interface LessonRecord {
  learned: boolean;
  bestStars: 0 | 1 | 2 | 3;
  plays: number;
}

export type EndgameProgress = Record<string, LessonRecord>;

export function restoreEndgameProgress(raw: unknown): EndgameProgress {
  if (!raw || typeof raw !== 'object') return {};
  const out: EndgameProgress = {};
  for (const [id, r] of Object.entries(raw as Record<string, Partial<LessonRecord>>)) {
    if (!r || typeof r !== 'object') continue;
    const s = Number(r.bestStars);
    out[id] = { learned: !!r.learned, bestStars: (s >= 0 && s <= 3 ? s : 0) as LessonRecord['bestStars'], plays: Number(r.plays) || 0 };
  }
  return out;
}

export function recordLesson(
  p: EndgameProgress,
  id: string,
  result: { learn: boolean; stars: 0 | 1 | 2 | 3 },
): EndgameProgress {
  const prev = p[id] ?? { learned: false, bestStars: 0, plays: 0 };
  return {
    ...p,
    [id]: result.learn
      ? { ...prev, learned: true }
      : { ...prev, bestStars: Math.max(prev.bestStars, result.stars) as LessonRecord['bestStars'], plays: prev.plays + 1 },
  };
}

const MARK_EMOJI: Record<LessonMark, string> = { best: '✅', good: '☑️', miss: '❌', hint: '💡' };

export function lessonShareText(lesson: Lesson, marks: readonly LessonMark[], starCount: number, tooSlow: boolean): string {
  return [
    '♟ Endgames',
    lesson.title,
    (['best', 'good', 'miss', 'hint'] as const)
      .map((m) => [m, marks.filter((x) => x === m).length] as const)
      .filter(([, n]) => n)
      .map(([m, n]) => `${MARK_EMOJI[m]} ${n}`)
      .join(' · '),
    tooSlow ? 'Too slow — try again' : starCount ? '⭐'.repeat(starCount) : 'Not yet',
  ].join('\n');
}
