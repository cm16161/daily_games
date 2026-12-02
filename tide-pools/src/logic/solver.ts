import { ACTIONS, fullShells, step } from './rules';
import type { RuleOptions } from './rules';
import type { Action, Position, PuzzleLayout } from './types';

export interface SolveResult {
  par: number;
  solution: Action[];
}

/**
 * Breadth-first search over (cell, tick within the tide cycle, shells collected). The tide only
 * depends on the tick modulo the cycle length, so that state space is complete and the first
 * time the goal is reached is the minimum number of ticks.
 */
export function solve(p: PuzzleLayout, opts: RuleOptions = {}): SolveResult | null {
  const cells = p.size * p.size;
  const period = opts.ignoreTide ? 1 : p.tide.length;
  const masks = 1 << p.shells.length;
  const full = fullShells(p);
  const key = (pos: Position) => (pos.cell * period + (pos.tick % period)) * masks + pos.shells;
  const parent = new Int32Array(cells * period * masks).fill(-2);
  const via: (Action | null)[] = new Array(parent.length).fill(null);

  const start: Position = { cell: p.start, tick: 0, shells: 0 };
  if (!opts.ignoreTide && p.heights[p.start] <= p.tide[0]) return null;
  parent[key(start)] = -1;
  let frontier: Position[] = [start];

  while (frontier.length > 0) {
    const next: Position[] = [];
    for (const pos of frontier) {
      if (pos.cell === p.exit && pos.shells === full) {
        const solution: Action[] = [];
        for (let k = key(pos); parent[k] !== -1; k = parent[k]) solution.push(via[k]!);
        return { par: pos.tick, solution: solution.reverse() };
      }
      for (const a of ACTIONS) {
        const to = step(p, pos, a, opts);
        if (!to) continue;
        const k = key(to);
        if (parent[k] !== -2) continue;
        parent[k] = key(pos);
        via[k] = a;
        next.push(to);
      }
    }
    frontier = next;
  }
  return null;
}
