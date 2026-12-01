import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { buildCourses, parseCatalog } from '../../src/logic/openings/catalog';
import { LEVEL_ENTRIES, levelOf } from '../../src/logic/openings/levels';
import type { OpeningRow } from '../../src/logic/openings/types';

describe('levelOf', () => {
  it('levels families', () => {
    expect(levelOf('Italian Game')).toBe('beginner');
    expect(levelOf('Sicilian Defense')).toBe('intermediate');
    expect(levelOf("King's Indian Defense")).toBe('advanced');
  });

  it('lets variations inherit their family level', () => {
    expect(levelOf('Sicilian Defense: Alapin Variation')).toBe('intermediate');
    expect(levelOf('Italian Game: Two Knights Defense')).toBe('beginner');
  });

  it('lets variations override their family', () => {
    expect(levelOf('Sicilian Defense: Najdorf Variation')).toBe('advanced');
    expect(levelOf('Ruy Lopez: Marshall Attack')).toBe('advanced');
    expect(levelOf('Italian Game: Evans Gambit Accepted')).toBe('intermediate');
  });

  it('covers names that extend an entry', () => {
    expect(levelOf('Danish Gambit Accepted')).toBe('beginner');
    expect(levelOf('London System, with Bd3')).toBe('beginner');
    expect(levelOf("Queen's Gambit Declined")).toBe('beginner');
  });

  it('does not match on a partial word', () => {
    expect(levelOf('Slav Indian')).toBe('advanced');
    expect(levelOf("King's Indian Defense")).not.toBe(levelOf("King's Indian Attack"));
  });

  it('treats unlisted offbeat openings as advanced', () => {
    expect(levelOf('Amar Opening')).toBe('advanced');
    expect(levelOf('Bongcloud Attack')).toBe('advanced');
  });

  it('only lists names that match something in the bundled data', () => {
    const rows = JSON.parse(readFileSync(new URL('../../public/openings.json', import.meta.url), 'utf8')) as OpeningRow[];
    const keys = buildCourses(parseCatalog(rows), 1).map((c) => c.key);
    const matches = (e: string) => keys.some((k) => k === e || [' ', ',', ':'].some((sep) => k.startsWith(e + sep)));
    expect(LEVEL_ENTRIES.filter((e) => !matches(e))).toEqual([]);
  });
});
