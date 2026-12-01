import { describe, expect, it } from 'vitest';
import { blankedCode, buildCard, complexityOf, keyLineText, optimal } from '../src/logic/cards';
import type { ChoiceCard } from '../src/logic/cards';
import { BY_PATTERN, CATALOG, PATTERNS, PROBLEMS } from '../src/content/index';
import { CARD_KINDS } from '../src/logic/types';

describe('catalog', () => {
  it('has the 150 NeetCode problems, 75 of them Blind 75', () => {
    const rows = Object.values(CATALOG).flat();
    expect(rows).toHaveLength(150);
    expect(new Set(rows.map((r) => r[0])).size).toBe(150);
    expect(rows.filter((r) => r[3])).toHaveLength(75);
  });

  it('covers every pattern', () => {
    expect(PATTERNS.map((p) => p.id).sort()).toEqual(Object.keys(CATALOG).sort());
  });
});

describe('content', () => {
  it('has every catalogue problem, in catalogue order', () => {
    expect(PROBLEMS).toHaveLength(150);
  });

  it('has unique ids', () => {
    expect(new Set(PROBLEMS.map((p) => p.id)).size).toBe(PROBLEMS.length);
  });

  for (const pattern of PATTERNS) {
    const problems = BY_PATTERN[pattern.id];
    if (problems.length === 0) continue;

    describe(pattern.id, () => {
      it('matches the catalogue', () => {
        const got = problems.map((p) => [p.num, p.title, p.difficulty, p.blind75]);
        expect(got).toEqual(CATALOG[pattern.id]);
      });

      for (const p of problems) {
        describe(p.id, () => {
          it('is well formed', () => {
            expect(p.pattern).toBe(pattern.id);
            expect(p.id).toMatch(/^[a-z0-9]+(-[a-z0-9]+)*$/);
            expect(p.url).toMatch(/^https:\/\/leetcode\.com\/problems\/[a-z0-9-]+\/$/);
            for (const field of [p.summary, p.concept, p.intuition, p.technique, p.keyLine.why]) {
              expect(field.trim().length).toBeGreaterThan(10);
            }
            expect(p.solutions.length).toBeGreaterThanOrEqual(2);
            for (const s of p.solutions) {
              expect(s.title.trim()).not.toBe('');
              expect(s.idea.trim().length).toBeGreaterThan(10);
              expect(s.code).not.toMatch(/\t/);
              expect(s.code).not.toMatch(/#include|using namespace/);
              expect(s.time).toMatch(/^O\(.+\)$/);
              expect(s.space).toMatch(/^O\(.+\)$/);
            }
          });

          it('has valid multiple-choice options', () => {
            const unique = (xs: string[]) => new Set(xs.map((x) => x.trim())).size === xs.length;
            expect(unique([p.technique, ...p.techniqueDistractors])).toBe(true);
            expect(unique([complexityOf(optimal(p)), ...p.complexityDistractors])).toBe(true);
            for (const d of p.complexityDistractors) expect(d).toMatch(/^O\(.+\) time, O\(.+\) space$/);
            const lines = optimal(p).code.split('\n');
            expect(p.keyLine.line).toBeGreaterThanOrEqual(0);
            expect(p.keyLine.line).toBeLessThan(lines.length);
            expect(keyLineText(p).length).toBeGreaterThan(3);
            expect(keyLineText(p)).not.toMatch(/^[{}]+;?$/);
            expect(unique([keyLineText(p), ...p.keyLine.distractors])).toBe(true);
            expect(blankedCode(p)).not.toContain(keyLineText(p) + '\n');
          });

          it('builds all four cards', () => {
            for (const kind of CARD_KINDS) {
              const c = buildCard(p, kind);
              if (c.kind === 'recall') continue;
              const cc = c as ChoiceCard;
              expect(cc.options).toHaveLength(4);
              expect(cc.answer).toBeGreaterThanOrEqual(0);
            }
          });
        });
      }
    });
  }
});
