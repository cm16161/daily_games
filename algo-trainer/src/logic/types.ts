export type PatternId =
  | 'arrays-hashing'
  | 'two-pointers'
  | 'sliding-window'
  | 'stack'
  | 'binary-search'
  | 'linked-list'
  | 'trees'
  | 'tries'
  | 'heap'
  | 'backtracking'
  | 'graphs'
  | 'advanced-graphs'
  | 'dp-1d'
  | 'dp-2d'
  | 'greedy'
  | 'intervals'
  | 'math-geometry'
  | 'bit-manipulation';

export interface Pattern {
  id: PatternId;
  name: string;
  /** One-paragraph overview of the technique family, shown at the top of the group. */
  blurb: string;
}

export type Difficulty = 'easy' | 'medium' | 'hard';

export interface Solution {
  /** e.g. "Brute force", "Sorting", "Hash set". */
  title: string;
  /** How this approach works and, for non-final steps, what limits it. */
  idea: string;
  /** LeetCode-style C++17; assumes <bits/stdc++.h>, `using namespace std` and the usual node structs. */
  code: string;
  time: string;
  space: string;
}

export interface Problem {
  id: string;
  num: number;
  title: string;
  url: string;
  difficulty: Difficulty;
  pattern: PatternId;
  blind75: boolean;
  /** The task in our own words, with one small example. */
  summary: string;
  /** The underlying idea or data structure this problem teaches. */
  concept: string;
  /** The "aha" that leads from the naive approach to the optimal one. */
  intuition: string;
  /** Brute force first, optimal last. */
  solutions: Solution[];
  /** Short name of the optimal technique, the right answer to the technique card. */
  technique: string;
  techniqueDistractors: [string, string, string];
  /** Each formatted like the answer: "O(n) time, O(1) space". */
  complexityDistractors: [string, string, string];
  /** A line of the optimal solution's code (0-based) to blank out on the key-line card. */
  keyLine: { line: number; distractors: [string, string, string]; why: string };
}

export type CardKind = 'technique' | 'complexity' | 'keyline' | 'recall';
export const CARD_KINDS: readonly CardKind[] = ['technique', 'complexity', 'keyline', 'recall'];

export type Box = 0 | 1 | 2 | 3 | 4 | 5;

export interface Card {
  box: Box;
  due: string;
  reps: number;
  lapses: number;
}

export type Grade = 'again' | 'hard' | 'good' | 'easy';
export const GRADES: readonly Grade[] = ['again', 'hard', 'good', 'easy'];
