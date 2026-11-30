# Chess Tactics

Unlimited chess practice, in two modes. Unlike the other games in this repo there
is no daily puzzle.

- **Tactics:** rated puzzles, each picked near your current rating (Glicko-1).
- **Openings:** drill named opening lines for White or Black with spaced repetition
  (review after 1, 3, 7, 14 and 30 days; a mistake sends the line back for review today).

## Puzzle data

`public/puzzles/` is generated from the [Lichess puzzle database](https://database.lichess.org/#puzzles)
(CC0) and committed so builds don't need the ~300 MB dump. To regenerate:

```sh
curl -LO https://database.lichess.org/lichess_db_puzzle.csv.zst
zstd -d lichess_db_puzzle.csv.zst
npm run build:puzzles -- lichess_db_puzzle.csv
```

Filtering and bucket sizes are constants at the top of `scripts/build-puzzles.mjs`.

## Opening data

`public/openings.json` is generated from [lichess-org/chess-openings](https://github.com/lichess-org/chess-openings)
(CC0). To regenerate, download `a.tsv` … `e.tsv` from that repo into a folder, then:

```sh
npm run build:openings -- path/to/folder
```

Line ids are a hash of the moves, so saved progress survives renames upstream.

Piece images: Cburnett, BSD-licensed — see `public/pieces/LICENSE.md`.
