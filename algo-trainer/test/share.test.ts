import { describe, expect, it } from 'vitest';
import { shareText } from '../src/logic/share';
import type { Grade } from '../src/logic/types';

describe('shareText', () => {
  it('summarises a session without naming problems', () => {
    expect(shareText(['good', 'again', 'easy', 'hard'], 12, 150, 3)).toBe(
      'Algo Trainer · 2/4 cards (50%)\n🟩🟥🟦🟨\n12/150 problems learned · 🔥3',
    );
  });

  it('omits the streak when zero', () => {
    expect(shareText(['good'], 1, 150, 0)).toBe('Algo Trainer · 1/1 cards (100%)\n🟩\n1/150 problems learned');
  });

  it('truncates long sessions', () => {
    const results: Grade[] = Array(33).fill('good');
    const text = shareText(results, 5, 150, 1);
    expect(text.split('\n')[1]).toBe('🟩'.repeat(30) + ' +3');
  });
});
