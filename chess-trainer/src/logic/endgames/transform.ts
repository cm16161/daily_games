export interface Transform {
  /** Flip left-right (a-file ↔ h-file). */
  mirror: boolean;
  /** Flip top-bottom and swap the colours of every piece and the side to move. */
  swapColours: boolean;
}

function expandRank(rank: string): string[] {
  return [...rank].flatMap((c) => (/\d/.test(c) ? Array<string>(Number(c)).fill('') : [c]));
}

function packRank(cells: string[]): string {
  let out = '';
  let empty = 0;
  for (const c of cells) {
    if (c) {
      if (empty) out += empty;
      out += c;
      empty = 0;
    } else empty++;
  }
  return empty ? out + empty : out;
}

const swapCase = (c: string) => (c === c.toUpperCase() ? c.toLowerCase() : c.toUpperCase());

/**
 * Both transforms are symmetries of chess as long as there are no castling
 * rights or en passant square, so the game-theoretic result is unchanged.
 */
export function transformFen(fen: string, t: Transform): string {
  const [board, turn, castling, ep, half = '0', full = '1'] = fen.split(' ');
  if (castling !== '-' || ep !== '-') throw new Error(`transformFen needs no castling or en passant: ${fen}`);
  let ranks = board.split('/').map(expandRank);
  if (t.mirror) ranks = ranks.map((r) => [...r].reverse());
  let side = turn;
  if (t.swapColours) {
    ranks = [...ranks].reverse().map((r) => r.map((c) => (c ? swapCase(c) : c)));
    side = turn === 'w' ? 'b' : 'w';
  }
  return [ranks.map(packRank).join('/'), side, '-', '-', half, full].join(' ');
}
