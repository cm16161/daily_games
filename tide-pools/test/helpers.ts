import type { PuzzleLayout } from '../src/logic/types';

/**
 * Builds a layout from rows of height digits; S start, X exit and A/B/C shells sit on height 2.
 * The board is padded to a square with water (height 0).
 */
export function board(given: string[], tide: number[] = [0]): PuzzleLayout {
  const size = Math.max(given.length, ...given.map((r) => r.length));
  const rows = Array.from({ length: size }, (_, r) => (given[r] ?? '').padEnd(size, '0'));
  const heights: number[] = [];
  let start = -1;
  let exit = -1;
  const shells: number[] = [];
  rows.forEach((row, r) =>
    [...row].forEach((ch, c) => {
      const i = r * size + c;
      if (ch === 'S') start = i;
      else if (ch === 'X') exit = i;
      else if ('ABC'.includes(ch)) shells['ABC'.indexOf(ch)] = i;
      heights.push(/[0-9]/.test(ch) ? Number(ch) : 2);
    }),
  );
  return { date: 'test', size, heights, start, exit, shells: shells.filter((s) => s != null), tide };
}
