import type { PatternId, Problem } from '../logic/types';
import { problems as advancedGraphs } from './advanced-graphs';
import { problems as arraysHashing } from './arrays-hashing';
import { problems as backtracking } from './backtracking';
import { problems as binarySearch } from './binary-search';
import { problems as bitManipulation } from './bit-manipulation';
import { CATALOG, PATTERNS } from './catalog';
import { problems as dp1d } from './dp-1d';
import { problems as dp2d } from './dp-2d';
import { problems as graphs } from './graphs';
import { problems as greedy } from './greedy';
import { problems as heap } from './heap';
import { problems as intervals } from './intervals';
import { problems as linkedList } from './linked-list';
import { problems as mathGeometry } from './math-geometry';
import { problems as slidingWindow } from './sliding-window';
import { problems as stack } from './stack';
import { problems as trees } from './trees';
import { problems as tries } from './tries';
import { problems as twoPointers } from './two-pointers';

export const BY_PATTERN: Record<PatternId, Problem[]> = {
  'arrays-hashing': arraysHashing,
  'two-pointers': twoPointers,
  'sliding-window': slidingWindow,
  stack,
  'binary-search': binarySearch,
  'linked-list': linkedList,
  trees,
  tries,
  heap,
  backtracking,
  graphs,
  'advanced-graphs': advancedGraphs,
  'dp-1d': dp1d,
  'dp-2d': dp2d,
  greedy,
  intervals,
  'math-geometry': mathGeometry,
  'bit-manipulation': bitManipulation,
};

export const PROBLEMS: readonly Problem[] = PATTERNS.flatMap((p) => BY_PATTERN[p.id]);
export const PROBLEM_BY_ID: ReadonlyMap<string, Problem> = new Map(PROBLEMS.map((p) => [p.id, p]));

export { CATALOG, PATTERNS };
