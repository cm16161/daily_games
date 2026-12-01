import { Chess } from 'chess.js';
import type { Square } from 'chess.js';
import { parseUci } from '../puzzle';

const NAMES: Record<string, string> = { p: 'pawn', n: 'knight', b: 'bishop', r: 'rook', q: 'queen', k: 'king' };
const VALUE: Record<string, number> = { p: 1, n: 3, b: 3, r: 5, q: 9, k: 100 };
const RAYS: Record<string, [number, number][]> = {
  b: [[1, 1], [1, -1], [-1, 1], [-1, -1]],
  r: [[1, 0], [-1, 0], [0, 1], [0, -1]],
  q: [[1, 1], [1, -1], [-1, 1], [-1, -1], [1, 0], [-1, 0], [0, 1], [0, -1]],
};

function step(sq: string, [df, dr]: [number, number]): string | null {
  const f = sq.charCodeAt(0) - 97 + df;
  const r = Number(sq[1]) + dr;
  return f >= 0 && f < 8 && r >= 1 && r <= 8 ? String.fromCharCode(97 + f) + r : null;
}

interface LineTactic {
  front: string;
  text: string;
}

/** Pins and skewers made by a sliding piece on `from`: two enemy pieces in a row along one of its lines. */
function lineTactics(chess: Chess, from: string): LineTactic[] {
  const piece = chess.get(from as Square);
  if (!piece || !RAYS[piece.type]) return [];
  const out: LineTactic[] = [];
  for (const dir of RAYS[piece.type]) {
    const seen: { sq: string; type: string; color: string }[] = [];
    for (let sq = step(from, dir); sq && seen.length < 2; sq = step(sq, dir)) {
      const p = chess.get(sq as Square);
      if (p) seen.push({ sq, type: p.type, color: p.color });
    }
    const [a, b] = seen;
    if (!a || !b || a.color === piece.color || b.color === piece.color || a.type === 'p') continue;
    if (b.type === 'k') out.push({ front: a.sq, text: `pins the ${NAMES[a.type]} to the king` });
    else if (VALUE[b.type] > VALUE[a.type]) out.push({ front: a.sq, text: `pins the ${NAMES[a.type]} to the ${NAMES[b.type]}` });
    else if (VALUE[a.type] > VALUE[b.type] && b.type !== 'p')
      out.push({ front: a.sq, text: `skewers the ${NAMES[a.type]} and the ${NAMES[b.type]} on ${b.sq} behind it` });
  }
  return out;
}

function list(items: string[]): string {
  return items.length <= 1 ? (items[0] ?? '') : `${items.slice(0, -1).join(', ')} and ${items[items.length - 1]}`;
}

/** Enemy pieces (worth more than a pawn, not the king) attacked by `attacker`, keyed by square. */
function attackedBy(chess: Chess, attacker: string, by: 'w' | 'b'): Set<string> {
  const out = new Set<string>();
  for (const row of chess.board()) {
    for (const p of row) {
      if (!p || p.color === by || p.type === 'p' || p.type === 'k') continue;
      if (chess.attackers(p.square, by).includes(attacker as Square)) out.add(p.square);
    }
  }
  return out;
}

/** All enemy pieces (worth more than a pawn, not the king) attacked by any piece of `by`. */
function allAttacked(chess: Chess, by: 'w' | 'b'): Set<string> {
  const out = new Set<string>();
  for (const row of chess.board()) {
    for (const p of row) {
      if (p && p.color !== by && p.type !== 'p' && p.type !== 'k' && chess.isAttacked(p.square, by)) out.add(p.square);
    }
  }
  return out;
}

/**
 * A plain-English line about what a move does: captures, checks, promotions,
 * the pieces it now attacks and any attack it uncovers. Used to explain the
 * worked examples in motif lessons.
 */
export function describeMove(fenBefore: string, uci: string): string {
  const chess = new Chess(fenBefore);
  const by = chess.turn();
  const before = allAttacked(chess, by);
  const m = chess.move(parseUci(uci));
  const name = (sq: string) => `the ${NAMES[chess.get(sq as Square)!.type]} on ${sq}`;

  const parts: string[] = [];
  if (m.captured) parts.push(`takes the ${NAMES[m.captured]}`);
  if (m.promotion) parts.push(`promotes to a ${NAMES[m.promotion]}`);
  if (chess.isCheckmate()) return `${m.san}: ${[...parts, 'checkmate!'].join(', ')}`;
  if (chess.inCheck()) {
    const checkers = chess.attackers(kingSquare(chess), by);
    parts.push(checkers.length > 1 ? 'double check' : checkers.includes(m.to) ? 'gives check' : 'uncovers a check');
  }
  const lines = lineTactics(chess, m.to);
  for (const l of lines) parts.push(l.text);
  const direct = [...attackedBy(chess, m.to, by)].filter((sq) => !lines.some((l) => l.front === sq));
  if (direct.length) parts.push(`attacks ${list(direct.map(name))}`);
  const uncovered = [...allAttacked(chess, by)].filter((sq) => !before.has(sq) && !direct.includes(sq) && !lines.some((l) => l.front === sq));
  if (uncovered.length) parts.push(`uncovers an attack on ${list(uncovered.map(name))}`);
  return parts.length ? `${m.san}: ${list(parts)}.` : `${m.san}.`;
}

function kingSquare(chess: Chess): Square {
  for (const row of chess.board()) {
    for (const p of row) if (p && p.type === 'k' && p.color === chess.turn()) return p.square;
  }
  throw new Error('no king');
}
