import { describe, expect, it } from 'vitest';
import { formatShare, formatTime } from '../src/logic/share';

describe('share', () => {
  it('formats elapsed time', () => {
    expect(formatTime(0)).toBe('0:00');
    expect(formatTime(65_400)).toBe('1:05');
    expect(formatTime(-5)).toBe('0:00');
  });

  it('is spoiler-free and marks a par finish', () => {
    expect(formatShare('2026-12-02', 18, 18, 95_000)).toBe('🦀 Tide Pools 2026-12-02 | 18 ticks (par 18) 🌊 | 1:35');
    expect(formatShare('2026-12-02', 21, 18, 5_000)).toBe('🦀 Tide Pools 2026-12-02 | 21 ticks (par 18) | 0:05');
  });
});
