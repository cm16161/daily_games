import { createRng } from '@shared/prng';
import type { CardKind, Problem, Solution } from './types';

export const BLANK = '/* ??? */';

interface BaseCard {
  id: string;
  kind: CardKind;
  problem: Problem;
}

export interface ChoiceCard extends BaseCard {
  kind: 'technique' | 'complexity' | 'keyline';
  prompt: string;
  options: string[];
  answer: number;
  explain: string;
  /** Optimal code with one line blanked out (key-line cards only). */
  code?: string;
}

export interface RecallCard extends BaseCard {
  kind: 'recall';
}

export type PracticeCard = ChoiceCard | RecallCard;

export function cardId(problemId: string, kind: CardKind): string {
  return `${problemId}:${kind}`;
}

export function parseCardId(id: string): { problemId: string; kind: CardKind } | null {
  const i = id.lastIndexOf(':');
  if (i < 0) return null;
  const kind = id.slice(i + 1);
  if (kind !== 'technique' && kind !== 'complexity' && kind !== 'keyline' && kind !== 'recall') return null;
  return { problemId: id.slice(0, i), kind };
}

export function optimal(p: Problem): Solution {
  return p.solutions[p.solutions.length - 1];
}

export function complexityOf(s: Solution): string {
  return `${s.time} time, ${s.space} space`;
}

export function keyLineText(p: Problem): string {
  return optimal(p).code.split('\n')[p.keyLine.line].trim();
}

export function blankedCode(p: Problem): string {
  const lines = optimal(p).code.split('\n');
  const line = lines[p.keyLine.line];
  lines[p.keyLine.line] = line.slice(0, line.length - line.trimStart().length) + BLANK;
  return lines.join('\n');
}

function choice(
  base: Omit<ChoiceCard, 'options' | 'answer'>,
  right: string,
  wrong: readonly string[],
  seed: string,
): ChoiceCard {
  const options = createRng(`${base.id}:${seed}`).shuffle([right, ...wrong]);
  return { ...base, options, answer: options.indexOf(right) };
}

/** `seed` varies the option order between reviews (e.g. the card's rep count). */
export function buildCard(p: Problem, kind: CardKind, seed: string | number = 0): PracticeCard {
  const id = cardId(p.id, kind);
  const s = String(seed);
  const opt = optimal(p);
  switch (kind) {
    case 'technique':
      return choice(
        {
          id,
          kind,
          problem: p,
          prompt: 'Which technique gives the optimal solution?',
          explain: p.intuition,
        },
        p.technique,
        p.techniqueDistractors,
        s,
      );
    case 'complexity':
      return choice(
        {
          id,
          kind,
          problem: p,
          prompt: `What is the complexity of the optimal solution (${opt.title})?`,
          explain: opt.idea,
        },
        complexityOf(opt),
        p.complexityDistractors,
        s,
      );
    case 'keyline':
      return choice(
        {
          id,
          kind,
          problem: p,
          prompt: 'Which line fills the gap?',
          explain: p.keyLine.why,
          code: blankedCode(p),
        },
        keyLineText(p),
        p.keyLine.distractors,
        s,
      );
    case 'recall':
      return { id, kind, problem: p };
  }
}
