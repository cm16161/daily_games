export type TbResult = 'win' | 'draw' | 'loss';

export interface TbMove {
  uci: string;
  san: string;
  /** From the point of view of the side making this move. */
  result: TbResult;
  /** Plies to mate / to the next capture or pawn move after this move, unsigned. */
  dtm: number | null;
  dtz: number | null;
}

export interface TbPosition {
  /** From the point of view of the side to move. */
  result: TbResult;
  dtm: number | null;
  dtz: number | null;
  moves: TbMove[];
}

/**
 * "Cursed win" / "blessed loss" are wins or losses only if the 50-move rule is
 * ignored, so they count as draws. "maybe-" categories come from rounded DTZ
 * data and are still wins or losses.
 */
const RESULT: Record<string, TbResult> = {
  win: 'win',
  'maybe-win': 'win',
  'cursed-win': 'draw',
  draw: 'draw',
  'blessed-loss': 'draw',
  'maybe-loss': 'loss',
  loss: 'loss',
};

const INVERT: Record<TbResult, TbResult> = { win: 'loss', draw: 'draw', loss: 'win' };

function result(category: unknown): TbResult {
  const r = RESULT[String(category)];
  if (!r) throw new Error(`tablebase: unknown category ${String(category)}`);
  return r;
}

const abs = (n: unknown) => (typeof n === 'number' ? Math.abs(n) : null);

/** Parses a response from https://tablebase.lichess.ovh/standard?fen=… */
export function parseTablebase(json: unknown): TbPosition {
  const d = json as { category?: unknown; dtm?: unknown; dtz?: unknown; moves?: unknown };
  if (!d || !Array.isArray(d.moves)) throw new Error('tablebase: malformed response');
  return {
    result: result(d.category),
    dtm: abs(d.dtm),
    dtz: abs(d.dtz),
    // Each move's category is given for the side to move *after* it, i.e. the opponent.
    moves: (d.moves as Record<string, unknown>[]).map((m) => ({
      uci: String(m.uci),
      san: String(m.san),
      result: INVERT[result(m.category)],
      dtm: abs(m.dtm),
      dtz: abs(m.dtz),
    })),
  };
}
