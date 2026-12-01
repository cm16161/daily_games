# Algo Trainer

Spaced-repetition practice for the NeetCode 150 coding-interview problems (the Blind 75
plus 75 more), grouped into 18 patterns. Like Chess Trainer, there is no daily puzzle;
practise as much as you like.

- **Learn:** a stepped lesson per problem: the problem in brief, the core concept, the
  intuition, then every approach from brute force to optimal with C++17 code and its
  time/space complexity, ending in a recap.
- **Practice:** finishing a lesson adds four cards: *technique* (pick the optimal
  approach), *complexity* (pick its time and space), *key line* (fill in the blanked line
  of the optimal code) and *recall* (write the approach from memory, reveal it, grade
  yourself Again/Hard/Good/Easy). Cards are scheduled in Leitner boxes with reviews after
  1, 3, 7, 14 and 30 days. A miss sends a card back to today.
- **Progress:** learned and mastered counts per pattern, cards due, and your streak.

Problem summaries are written in our own words; each lesson links to the original on
LeetCode.

## Content

Problems live in `src/content/<pattern>.ts` (types in `src/logic/types.ts`); the list
itself is `CATALOG` in `src/content/catalog.ts`. `npm test` validates every problem's
shape and quiz options. Snippets assume the prelude in `src/content/prelude.ts`. To
check that they all compile (needs `g++`):

```sh
npm run check:cpp            # everything
npm run check:cpp -- trees   # one pattern, or a problem id
```
