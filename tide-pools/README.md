# Tide Pools

A daily planning puzzle. Guide a crab across a 7×7 rock pool, collect three shells and reach
the flag, while the tide rises and falls on a fixed cycle shown below the board.

- Every action (a step or a wait) is one tick.
- A rock is dry while its height is above the tide; the crab can never end a tick underwater.
- The crab can only climb or drop one height at a time.
- Par is the fewest ticks, found by a breadth-first search over (cell, tick within the tide
  cycle, shells collected).

The generator keeps a puzzle only if par is 14–22 and ignoring the tide would make the route at
least 3 ticks shorter. About half of days need at least one deliberate wait.

```
npm install
npm run dev     # play locally
npm test        # Vitest
npm run build
```
