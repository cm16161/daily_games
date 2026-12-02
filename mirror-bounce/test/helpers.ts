import { idx } from '../src/logic/types';
import type { Colour, Dir, PuzzleLayout } from '../src/logic/types';

export type RC = [number, number];

export function layout(opts: {
  size?: number;
  emitter: [number, number, Dir];
  targets?: RC[];
  /** Defaults to every target wanting the emitter's colour. */
  targetColours?: Colour[];
  obstacles?: RC[];
  nogo?: RC[];
  filters?: [number, number, Colour][];
}): PuzzleLayout {
  const size = opts.size ?? 7;
  const [row, col, dir] = opts.emitter;
  return {
    date: 'test',
    size,
    emitter: { row, col, dir },
    targets: (opts.targets ?? []).map(([r, c]) => idx(r, c, size)),
    targetColours: opts.targetColours ?? (opts.targets ?? []).map(() => 0),
    obstacles: (opts.obstacles ?? []).map(([r, c]) => idx(r, c, size)),
    nogo: (opts.nogo ?? []).map(([r, c]) => idx(r, c, size)),
    filters: (opts.filters ?? []).map(([r, c, col]) => [idx(r, c, size), col]),
  };
}

export const mirrors = (entries: [number, number, '/' | '\\'][], size = 7) =>
  new Map(entries.map(([r, c, m]) => [idx(r, c, size), m] as const));
