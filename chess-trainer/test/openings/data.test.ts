import { readFileSync } from 'node:fs';
import { Chess } from 'chess.js';
import { describe, expect, it } from 'vitest';
import { parseCatalog } from '../../src/logic/openings/catalog';
import type { OpeningRow } from '../../src/logic/openings/types';

const rows = JSON.parse(readFileSync(new URL('../../public/openings.json', import.meta.url), 'utf8')) as OpeningRow[];

describe('bundled openings', () => {
  it('has unique ids and move sequences', () => {
    expect(new Set(rows.map((r) => r[0])).size).toBe(rows.length);
    expect(new Set(rows.map((r) => r[3])).size).toBe(rows.length);
  });

  it('every line is legal from the start position', () => {
    for (const line of parseCatalog(rows)) {
      const chess = new Chess();
      for (const m of line.moves) {
        expect(() => chess.move({ from: m.slice(0, 2), to: m.slice(2, 4), promotion: m[4] }), line.name).not.toThrow();
      }
    }
  });
});
