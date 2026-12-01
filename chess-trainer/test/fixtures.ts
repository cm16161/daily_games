import type { Puzzle } from '../src/logic/types';

/** Black to move after setup: Rd8, Qxd8, Bxd8. */
export const ROOK_TRADE: Puzzle = {
  id: '0000D',
  fen: '5rk1/1p3ppp/pq3b2/8/8/1P1Q1N2/P4PPP/3R2K1 w - - 2 27',
  moves: ['d3d6', 'f8d8', 'd6d8', 'f6d8'],
  rating: 1433,
  themes: ['advantage', 'endgame', 'short'],
};

/** Mate in one where both b3 (listed) and Ra4 mate. */
export const TWO_MATES: Puzzle = {
  id: 'LMTtD',
  fen: '3r4/p3p1bp/2p1n3/R1k1r1p1/2N2p2/2P5/1PK2PPP/R1B5 b - - 3 23',
  moves: ['c5c4', 'b2b3'],
  rating: 1000,
  themes: ['mate', 'mateIn1', 'oneMove'],
};

/** Ends with a queen promotion f7e8q. */
export const PROMOTION: Puzzle = {
  id: '0CJBR',
  fen: '5r2/1ppk1P2/p7/3R4/4R1pr/1Pb5/P5P1/6K1 b - - 2 32',
  moves: ['d7c8', 'e4e8', 'f8e8', 'f7e8q'],
  rating: 1000,
  themes: ['promotion'],
};

export function puzzleAt(id: string, rating: number, themes: string[] = []): Puzzle {
  return { ...ROOK_TRADE, id, rating, themes };
}
