import { readFileSync, readdirSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { parseRow } from '../src/logic/puzzle';
import { needsReply, opponentReply, playerMove, startPuzzle } from '../src/logic/state';
import type { PuzzleRow } from '../src/logic/types';

describe.each(['puzzles', 'endgame-puzzles', 'middlegame-puzzles'])('bundled puzzle data: %s', (folder) => {
  const dir = new URL(`../public/${folder}/`, import.meta.url);
  const files = readdirSync(dir).filter((f) => /^r\d+\.json$/.test(f));

  it('has an index matching the bucket files', () => {
    const index = JSON.parse(readFileSync(new URL('index.json', dir), 'utf8'));
    expect(Object.keys(index.buckets).map((b) => `r${b}.json`).sort()).toEqual([...files].sort());
  });

  it.each(files)('%s: every line is legal and solvable by replaying it', (file) => {
    const rows = JSON.parse(readFileSync(new URL(file, dir), 'utf8')) as PuzzleRow[];
    const bucket = Number(file.slice(1, -5));
    for (const row of rows) {
      const p = parseRow(row);
      expect(p.rating).toBeGreaterThanOrEqual(bucket);
      expect(p.rating).toBeLessThan(bucket + 100);
      let s = startPuzzle(p, 0);
      while (!s.complete) {
        s = needsReply(s) ? opponentReply(s) : playerMove(s, p.moves[s.ply], 1).state;
      }
      expect(s.outcome, p.id).toBe('solved');
    }
  });
});
