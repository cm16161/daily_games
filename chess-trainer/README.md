# Chess Trainer

Unlimited chess practice. Unlike the other games in this repo there is no daily
puzzle.

- **Puzzles:** rated puzzles from all game phases, each picked near your current
  rating (Glicko-1).
- **Openings:** *Learn* new named lines with the moves shown; *Practice* them from
  memory with spaced repetition (review after 1, 3, 7, 14 and 30 days; a mistake sends
  the line back for review today).
- **Midgame:** *Learn* 12 tactical motifs (fork, pin, skewer, …), each with three
  worked examples that explain every move; *Practice* with rated middlegame puzzles
  filtered by motif (a separate midgame rating).
- **Endings:** *Learn* 15 theory lessons (basic mates, pawn and rook endings) with the
  best move shown; *Practice* them unaided for stars, or play rated endgame puzzles
  (a separate endgame rating). Lesson moves are checked live against the
  [Lichess tablebase](https://tablebase.lichess.ovh), so they need a connection.

## Puzzle data

`public/puzzles/`, `public/middlegame-puzzles/`, `public/endgame-puzzles/` and the
motif lessons' worked examples (`public/lesson-examples.json`) are generated from the
[Lichess puzzle database](https://database.lichess.org/#puzzles) (CC0) and committed
so builds don't need the ~300 MB dump. To regenerate:

```sh
curl -LO https://database.lichess.org/lichess_db_puzzle.csv.zst
zstd -d lichess_db_puzzle.csv.zst
npm run build:puzzles -- lichess_db_puzzle.csv [puzzles] [middlegame-puzzles] [endgame-puzzles] [lesson-examples]
```

Name the sets to rebuild; a newer dump changes their contents. Filtering and sample
sizes are constants at the top of `scripts/build-puzzles.mjs`.

## Endgame lessons

Lessons live in `src/logic/endgames/lessons.ts`. After editing a position, confirm
it's still a win (or a draw, for defending lessons) against the tablebase:

```sh
npx vite-node scripts/check-lessons.ts
```

## Opening data

`public/openings.json` is generated from [lichess-org/chess-openings](https://github.com/lichess-org/chess-openings)
(CC0). To regenerate, download `a.tsv` … `e.tsv` from that repo into a folder, then:

```sh
npm run build:openings -- path/to/folder
```

Line ids are a hash of the moves, so saved progress survives renames upstream.

Piece images: Cburnett, BSD-licensed — see `public/pieces/LICENSE.md`.
