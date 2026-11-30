import { describe, expect, it } from 'vitest';
import {
  buildBook,
  buildCourses,
  defaultSide,
  drillableLines,
  familyOf,
  parseCatalog,
  playerMoveCount,
  searchCourses,
  variationOf,
} from '../../src/logic/openings/catalog';
import { AMAR, CATALOG, FRIED_LIVER, GIUOCO, ITALIAN, SICILIAN } from './fixtures';

describe('names', () => {
  it('splits family and variation', () => {
    expect(familyOf('Italian Game: Two Knights Defense, Fried Liver Attack')).toBe('Italian Game');
    expect(variationOf('Italian Game: Two Knights Defense, Fried Liver Attack')).toBe('Italian Game: Two Knights Defense');
    expect(variationOf('Italian Game')).toBeNull();
  });

  it('defaults Defenses to Black and everything else to White', () => {
    expect(defaultSide('Sicilian Defense')).toBe('b');
    expect(defaultSide('Sicilian Defense: Najdorf Variation')).toBe('b');
    expect(defaultSide('Philidor Defence')).toBe('b');
    expect(defaultSide('Italian Game: Two Knights Defense')).toBe('w');
    expect(defaultSide('Ruy Lopez')).toBe('w');
  });
});

describe('parseCatalog', () => {
  it('parses rows', () => {
    expect(parseCatalog([['x', 'B20', 'Sicilian Defense', 'e2e4 c7c5']])).toEqual([
      { id: 'x', eco: 'B20', name: 'Sicilian Defense', family: 'Sicilian Defense', moves: ['e2e4', 'c7c5'] },
    ]);
  });
});

describe('buildCourses', () => {
  const courses = buildCourses(CATALOG);
  const keys = courses.map((c) => c.key);

  it('makes a course per family', () => {
    expect(keys).toContain('Italian Game');
    expect(keys).toContain('Amar Opening');
    expect(courses.find((c) => c.key === 'Italian Game')!.lines).toHaveLength(4);
  });

  it('makes variation courses only when they have enough lines', () => {
    expect(keys).toContain('Italian Game: Two Knights Defense');
    expect(keys).not.toContain('Italian Game: Giuoco Piano');
  });

  it('is sorted', () => {
    expect(keys).toEqual([...keys].sort((a, b) => a.localeCompare(b)));
  });
});

describe('player moves', () => {
  it('counts moves for each side', () => {
    expect(playerMoveCount(ITALIAN, 'w')).toBe(3);
    expect(playerMoveCount(ITALIAN, 'b')).toBe(2);
    expect(playerMoveCount(AMAR, 'b')).toBe(0);
  });

  it('drops lines with nothing to play', () => {
    expect(drillableLines({ key: 'Amar Opening', lines: [AMAR] }, 'b')).toEqual([]);
  });
});

describe('searchCourses', () => {
  it('matches all words, case-insensitive', () => {
    const courses = buildCourses(CATALOG);
    expect(searchCourses(courses, 'two KNIGHTS').map((c) => c.key)).toEqual(['Italian Game: Two Knights Defense']);
    expect(searchCourses(courses, '  ')).toHaveLength(courses.length);
  });
});

describe('buildBook', () => {
  const book = buildBook(CATALOG);

  it('names exact line ends', () => {
    expect(book(GIUOCO.moves)).toBe(GIUOCO.name);
    expect(book(SICILIAN.moves)).toBe('Sicilian Defense');
  });

  it('names a prefix after the shortest line through it', () => {
    expect(book(FRIED_LIVER.moves.slice(0, 7))).toBe(FRIED_LIVER.name);
    expect(book(['e2e4'])).toBe('Sicilian Defense');
  });

  it('returns null off-book', () => {
    expect(book(['a2a3'])).toBeNull();
    expect(book([...ITALIAN.moves, 'a7a6'])).toBeNull();
  });
});
