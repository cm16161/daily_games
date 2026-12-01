import { createTrainer } from './trainer';

// Storage keys predate the tab being called Puzzles; kept so existing ratings carry over.
export const puzzles = createTrainer(document.getElementById('puzzles-trainer')!, {
  id: 'pz',
  dataFolder: 'puzzles',
  storageKeys: {
    player: 'chess-tactics:v1:player',
    current: 'chess-tactics:v1:current',
    filter: 'chess-tactics:v1:theme',
  },
  filterLabel: 'Theme',
  filters: [
    ['', 'All themes'],
    ['mateIn1', 'Mate in 1'],
    ['mateIn2', 'Mate in 2'],
    ['mateIn3', 'Mate in 3'],
    ['mate', 'Any checkmate'],
    ['backRankMate', 'Back-rank mate'],
    ['fork', 'Fork'],
    ['pin', 'Pin'],
    ['skewer', 'Skewer'],
    ['discoveredAttack', 'Discovered attack'],
    ['doubleCheck', 'Double check'],
    ['sacrifice', 'Sacrifice'],
    ['deflection', 'Deflection'],
    ['attraction', 'Attraction'],
    ['hangingPiece', 'Hanging piece'],
    ['trappedPiece', 'Trapped piece'],
    ['quietMove', 'Quiet move'],
    ['defensiveMove', 'Defensive move'],
    ['advancedPawn', 'Advanced pawn'],
    ['opening', 'Opening'],
    ['middlegame', 'Middlegame'],
    ['endgame', 'Endgame'],
    ['rookEndgame', 'Rook endgame'],
    ['pawnEndgame', 'Pawn endgame'],
    ['short', 'Short (2 moves)'],
    ['long', 'Long (3 moves)'],
    ['veryLong', 'Very long (4+ moves)'],
  ],
  ratingLabel: 'Your puzzle rating',
  shareTitle: 'Chess Trainer',
  helpHtml: `<p>
    Your opponent has just moved. Find the best reply, then keep finding the best move until
    the line ends. Any checkmate counts. A wrong move or a hint fails the puzzle, but you can
    still finish it, or retry from the start for practice. Your rating adjusts after each
    puzzle and the next one is picked to match it.
  </p>`,
});
