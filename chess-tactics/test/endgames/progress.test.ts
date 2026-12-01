import { describe, expect, it } from 'vitest';
import { lessonById } from '../../src/logic/endgames/lessons';
import { lessonShareText, recordLesson, restoreEndgameProgress } from '../../src/logic/endgames/progress';

describe('recordLesson', () => {
  it('marks learned, and keeps the best stars from practice', () => {
    let p = recordLesson({}, 'kqk', { learn: true, stars: 1 });
    expect(p.kqk).toEqual({ learned: true, bestStars: 0, plays: 0 });
    p = recordLesson(p, 'kqk', { learn: false, stars: 3 });
    p = recordLesson(p, 'kqk', { learn: false, stars: 1 });
    expect(p.kqk).toEqual({ learned: true, bestStars: 3, plays: 2 });
  });
});

describe('restoreEndgameProgress', () => {
  it('cleans bad data', () => {
    expect(restoreEndgameProgress(null)).toEqual({});
    expect(restoreEndgameProgress({ kqk: { learned: 1, bestStars: 9, plays: 'x' }, bad: 3 })).toEqual({
      kqk: { learned: true, bestStars: 0, plays: 0 },
    });
  });
});

describe('lessonShareText', () => {
  it('summarises without moves', () => {
    const t = lessonShareText(lessonById('lucena')!, ['best', 'best', 'good', 'miss'], 1, false);
    expect(t).toBe('♟ Endgames\nThe Lucena position\n✅ 2 · ☑️ 1 · ❌ 1\n⭐');
    expect(t).not.toMatch(/[a-h][1-8]/);
  });

  it('says when it was too slow', () => {
    expect(lessonShareText(lessonById('kqk')!, ['good'], 0, true)).toContain('Too slow');
  });
});
