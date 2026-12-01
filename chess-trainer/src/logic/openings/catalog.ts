import type { Color } from '../types';
import type { Course, OpeningLine, OpeningRow } from './types';

export function familyOf(name: string): string {
  const i = name.indexOf(':');
  return i < 0 ? name : name.slice(0, i);
}

/** "Family: Variation, Sub-variation" → "Family: Variation"; null when the name has no variation. */
export function variationOf(name: string): string | null {
  const i = name.indexOf(':');
  if (i < 0) return null;
  const comma = name.indexOf(',', i);
  return (comma < 0 ? name : name.slice(0, comma)).trim();
}

export function parseCatalog(rows: readonly OpeningRow[]): OpeningLine[] {
  return rows.map(([id, eco, name, moves]) => ({ id, eco, name, family: familyOf(name), moves: moves.split(' ') }));
}

export function defaultSide(courseKey: string): Color {
  return /\bdefen[cs]e\b/i.test(familyOf(courseKey)) ? 'b' : 'w';
}

/**
 * Every family is a course; a variation becomes its own course too when it
 * has at least `minLines` lines, so big families can be learned in pieces.
 */
export function buildCourses(lines: readonly OpeningLine[], minLines = 2): Course[] {
  const groups = new Map<string, OpeningLine[]>();
  const add = (key: string, line: OpeningLine) => {
    let g = groups.get(key);
    if (!g) groups.set(key, (g = []));
    g.push(line);
  };
  for (const line of lines) {
    add(line.family, line);
    const v = variationOf(line.name);
    if (v) add(v, line);
  }
  const courses: Course[] = [];
  for (const [key, ls] of groups) {
    if (key === familyOf(key) || ls.length >= minLines) courses.push({ key, lines: ls });
  }
  return courses.sort((a, b) => a.key.localeCompare(b.key));
}

export function playerMoveCount(line: OpeningLine, side: Color): number {
  const first = side === 'w' ? 0 : 1;
  return first >= line.moves.length ? 0 : Math.ceil((line.moves.length - first) / 2);
}

/** Lines that give the player at least one move to find. */
export function drillableLines(course: Course, side: Color): OpeningLine[] {
  return course.lines.filter((l) => playerMoveCount(l, side) > 0);
}

export function searchCourses(courses: readonly Course[], query: string): Course[] {
  const words = query.toLowerCase().split(/\s+/).filter(Boolean);
  if (!words.length) return [...courses];
  return courses.filter((c) => {
    const k = c.key.toLowerCase();
    return words.every((w) => k.includes(w));
  });
}

export type BookLookup = (moves: readonly string[]) => string | null;

/**
 * Maps every move-sequence prefix in the catalogue to an opening name: the
 * line that ends exactly there if there is one, otherwise the shortest line
 * passing through it.
 */
export function buildBook(lines: readonly OpeningLine[]): BookLookup {
  const names = new Map<string, string>();
  const byLength = [...lines].sort((a, b) => a.moves.length - b.moves.length);
  for (const line of byLength) {
    for (let k = 1; k <= line.moves.length; k++) {
      const key = line.moves.slice(0, k).join(' ');
      if (!names.has(key)) names.set(key, line.name);
    }
  }
  for (const line of lines) names.set(line.moves.join(' '), line.name);
  return (moves) => names.get(moves.join(' ')) ?? null;
}
