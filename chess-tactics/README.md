# Chess Tactics

Unlimited rated tactics practice. Unlike the other games in this repo there is no
daily puzzle: each new puzzle is picked near your current rating (Glicko-1).

## Puzzle data

`public/puzzles/` is generated from the [Lichess puzzle database](https://database.lichess.org/#puzzles)
(CC0) and committed so builds don't need the ~300 MB dump. To regenerate:

```sh
curl -LO https://database.lichess.org/lichess_db_puzzle.csv.zst
zstd -d lichess_db_puzzle.csv.zst
npm run build:puzzles -- lichess_db_puzzle.csv
```

Filtering and bucket sizes are constants at the top of `scripts/build-puzzles.mjs`.

Piece images: Cburnett, BSD-licensed — see `public/pieces/LICENSE.md`.
