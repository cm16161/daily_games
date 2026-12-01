import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { EXAMPLE_MAX_PLIES, EXAMPLE_MAX_RATING, pickExamples } from '../../src/logic/midgame/examples';
import type { ExampleCandidate } from '../../src/logic/midgame/examples';
import { MOTIFS } from '../../src/logic/midgame/motifs';
import { parseRow } from '../../src/logic/puzzle';
import { needsReply, opponentReply, playerMove, startPuzzle } from '../../src/logic/state';
import type { PuzzleRow } from '../../src/logic/types';

const FEN = '4k3/8/8/8/8/8/4P3/4K3 w - - 0 1';
const cand = (id: string, over: Partial<{ rating: number; themes: string; moves: string; popularity: number; plays: number; order: number }> = {}): ExampleCandidate => ({
  row: [id, FEN, over.moves ?? 'e1d1 e8d8', over.rating ?? 1000, over.themes ?? 'fork short'],
  popularity: over.popularity ?? 95,
  plays: over.plays ?? 5000,
  order: over.order ?? 0,
});

describe('pickExamples', () => {
  it('keeps easy, popular, short puzzles with the motif, in a stable order', () => {
    const picked = pickExamples(
      [
        cand('c', { order: 3 }),
        cand('a', { order: 1 }),
        cand('hard', { rating: 1500 }),
        cand('unloved', { popularity: 50 }),
        cand('rare', { plays: 10 }),
        cand('long', { moves: 'a b c d e f' }),
        cand('other', { themes: 'pin' }),
        cand('b', { order: 2 }),
      ],
      'fork',
      2,
    );
    expect(picked.map((r) => r[0])).toEqual(['a', 'b']);
  });

  it('never reuses a puzzle across motifs', () => {
    const pool = [cand('x', { themes: 'fork pin' }), cand('y', { themes: 'pin', order: 1 })];
    const taken = new Set<string>();
    expect(pickExamples(pool, 'fork', 1, taken).map((r) => r[0])).toEqual(['x']);
    expect(pickExamples(pool, 'pin', 2, taken).map((r) => r[0])).toEqual(['y']);
  });
});

describe('bundled lesson examples', () => {
  const data = JSON.parse(readFileSync(new URL('../../public/lesson-examples.json', import.meta.url), 'utf8')) as Record<string, PuzzleRow[]>;

  it('has three distinct examples for every motif', () => {
    expect(Object.keys(data).sort()).toEqual(MOTIFS.map((m) => m.tag).sort());
    const ids = Object.values(data).flat().map((r) => r[0]);
    expect(new Set(ids).size).toBe(ids.length);
    for (const rows of Object.values(data)) expect(rows).toHaveLength(3);
  });

  it('only uses easy, short, solvable puzzles showing the motif', () => {
    for (const [tag, rows] of Object.entries(data)) {
      for (const row of rows) {
        const p = parseRow(row);
        expect(p.themes, p.id).toContain(tag);
        expect(p.rating).toBeLessThan(EXAMPLE_MAX_RATING);
        expect(p.moves.length).toBeLessThanOrEqual(EXAMPLE_MAX_PLIES);
        let s = startPuzzle(p, 0);
        while (!s.complete) s = needsReply(s) ? opponentReply(s) : playerMove(s, p.moves[s.ply], 1).state;
        expect(s.outcome).toBe('solved');
      }
    }
  });
});

describe('MOTIFS', () => {
  it('has unique tags and an explanation for each', () => {
    expect(new Set(MOTIFS.map((m) => m.tag)).size).toBe(MOTIFS.length);
    for (const m of MOTIFS) expect(m.idea.length).toBeGreaterThan(0);
  });
});
