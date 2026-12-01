import { describe, expect, it } from 'vitest';
import { BLANK, blankedCode, buildCard, cardId, complexityOf, keyLineText, parseCardId } from '../src/logic/cards';
import type { ChoiceCard } from '../src/logic/cards';
import { makeProblem } from './fixtures';

const p = makeProblem('double-it');

describe('card ids', () => {
  it('round-trip, including ids that contain colons', () => {
    expect(parseCardId(cardId('two-sum', 'keyline'))).toEqual({ problemId: 'two-sum', kind: 'keyline' });
    expect(parseCardId('a:b:recall')).toEqual({ problemId: 'a:b', kind: 'recall' });
  });

  it('reject unknown kinds', () => {
    expect(parseCardId('two-sum:other')).toBeNull();
    expect(parseCardId('two-sum')).toBeNull();
  });
});

describe('buildCard', () => {
  it('technique: answer present exactly once among four options', () => {
    const c = buildCard(p, 'technique') as ChoiceCard;
    expect(c.options).toHaveLength(4);
    expect(c.options[c.answer]).toBe('Doubling');
    expect(new Set(c.options).size).toBe(4);
  });

  it('complexity uses the last solution', () => {
    const c = buildCard(p, 'complexity') as ChoiceCard;
    expect(c.options[c.answer]).toBe('O(n) time, O(1) space');
    expect(complexityOf(p.solutions[1])).toBe('O(n) time, O(1) space');
  });

  it('keyline blanks the chosen line, keeping its indentation', () => {
    const c = buildCard(p, 'keyline') as ChoiceCard;
    expect(keyLineText(p)).toBe('return x * 2;');
    expect(c.options[c.answer]).toBe('return x * 2;');
    expect(c.code).toBe(blankedCode(p));
    expect(c.code!.split('\n')[3]).toBe(`        ${BLANK}`);
    expect(c.code).not.toContain('x * 2');
  });

  it('shuffles deterministically per seed', () => {
    const a = buildCard(p, 'technique', 1) as ChoiceCard;
    const b = buildCard(p, 'technique', 1) as ChoiceCard;
    expect(a.options).toEqual(b.options);
    const orders = new Set([0, 1, 2, 3, 4, 5, 6, 7].map((s) => (buildCard(p, 'technique', s) as ChoiceCard).options.join('|')));
    expect(orders.size).toBeGreaterThan(1);
  });

  it('recall has no options', () => {
    expect(buildCard(p, 'recall')).toEqual({ id: 'double-it:recall', kind: 'recall', problem: p });
  });
});
