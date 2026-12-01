import type { Problem } from '../src/logic/types';

export function makeProblem(id: string, over: Partial<Problem> = {}): Problem {
  return {
    id,
    num: 1,
    title: id,
    url: `https://leetcode.com/problems/${id}/`,
    difficulty: 'easy',
    pattern: 'arrays-hashing',
    blind75: false,
    summary: 'summary text',
    concept: 'concept text',
    intuition: 'intuition text',
    solutions: [
      { title: 'Brute', idea: 'try all', code: 'class Solution {\n    int f() { return 0; }\n};', time: 'O(n²)', space: 'O(1)' },
      {
        title: 'Fast',
        idea: 'be clever',
        code: 'class Solution {\npublic:\n    int f(int x) {\n        return x * 2;\n    }\n};',
        time: 'O(n)',
        space: 'O(1)',
      },
    ],
    technique: 'Doubling',
    techniqueDistractors: ['Halving', 'Tripling', 'Squaring'],
    complexityDistractors: ['O(n²) time, O(1) space', 'O(n) time, O(n) space', 'O(log n) time, O(1) space'],
    keyLine: { line: 3, distractors: ['return x * 3;', 'return x + 2;', 'return x;'], why: 'doubles it' },
    ...over,
  };
}
