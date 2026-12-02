import { CLIMB, DC, DR, colOf, idx, rowOf } from './types';
import type { Action, CellIdx, Dir, Position, PuzzleLayout } from './types';

export interface RuleOptions {
  ignoreTide?: boolean;
  noWait?: boolean;
}

export const tideAt = (p: PuzzleLayout, tick: number): number => p.tide[tick % p.tide.length];

export const isDry = (p: PuzzleLayout, cell: CellIdx, tick: number): boolean => p.heights[cell] > tideAt(p, tick);

export function neighbour(p: PuzzleLayout, cell: CellIdx, dir: Dir): CellIdx | null {
  const r = rowOf(cell, p.size) + DR[dir];
  const c = colOf(cell, p.size) + DC[dir];
  return r >= 0 && r < p.size && c >= 0 && c < p.size ? idx(r, c, p.size) : null;
}

export const fullShells = (p: PuzzleLayout): number => (1 << p.shells.length) - 1;

export const startPosition = (p: PuzzleLayout): Position => ({ cell: p.start, tick: 0, shells: 0 });

/** The crab's position after the action, or null if the action isn't allowed. */
export function step(p: PuzzleLayout, pos: Position, a: Action, opts: RuleOptions = {}): Position | null {
  let target = pos.cell;
  if (a === 'wait') {
    if (opts.noWait) return null;
  } else {
    const next = neighbour(p, pos.cell, a);
    if (next == null || Math.abs(p.heights[next] - p.heights[pos.cell]) > CLIMB) return null;
    target = next;
  }
  const tick = pos.tick + 1;
  if (!opts.ignoreTide && !isDry(p, target, tick)) return null;
  const shell = p.shells.indexOf(target);
  return { cell: target, tick, shells: shell >= 0 ? pos.shells | (1 << shell) : pos.shells };
}

export const isComplete = (p: PuzzleLayout, pos: Position): boolean =>
  pos.cell === p.exit && pos.shells === fullShells(p);

export const ACTIONS: readonly Action[] = [0, 1, 2, 3, 'wait'];

/** Replays actions from the start; null if any of them is illegal. */
export function replay(p: PuzzleLayout, actions: readonly Action[]): Position | null {
  let pos: Position | null = startPosition(p);
  for (const a of actions) {
    pos = step(p, pos, a);
    if (!pos) return null;
  }
  return pos;
}

export type Blocked = 'edge' | 'steep' | 'flooded';

export function blockedReason(p: PuzzleLayout, pos: Position, a: Action): Blocked | null {
  const target = a === 'wait' ? pos.cell : neighbour(p, pos.cell, a);
  if (target == null) return 'edge';
  if (Math.abs(p.heights[target] - p.heights[pos.cell]) > CLIMB) return 'steep';
  if (!isDry(p, target, pos.tick + 1)) return 'flooded';
  return null;
}
