import { readFileSync } from 'node:fs';
import { parseTablebase } from '../../src/logic/endgames/tablebase';
import type { TbMove, TbPosition } from '../../src/logic/endgames/tablebase';

export function fixture(name: string): TbPosition {
  return parseTablebase(JSON.parse(readFileSync(new URL(`fixtures/${name}.json`, import.meta.url), 'utf8')));
}

export function tb(moves: Partial<TbMove>[], result: TbPosition['result'] = 'win'): TbPosition {
  return {
    result,
    dtm: null,
    dtz: null,
    moves: moves.map((m, i) => ({ uci: `m${i}`, san: `M${i}`, result: 'draw', dtm: null, dtz: null, ...m })),
  };
}
