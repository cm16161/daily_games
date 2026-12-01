import { parseTablebase } from '../logic/endgames/tablebase';
import type { TbPosition } from '../logic/endgames/tablebase';

const ENDPOINT = 'https://tablebase.lichess.ovh/standard';
const TIMEOUT_MS = 8000;
const cache = new Map<string, Promise<TbPosition>>();

/** Looks a position up on the Lichess tablebase. Answers are cached for the session; failures aren't. */
export function lookup(fen: string): Promise<TbPosition> {
  let p = cache.get(fen);
  if (!p) {
    p = (async () => {
      const ctrl = new AbortController();
      const timer = setTimeout(() => ctrl.abort(), TIMEOUT_MS);
      try {
        const res = await fetch(`${ENDPOINT}?fen=${encodeURIComponent(fen)}`, { signal: ctrl.signal });
        if (!res.ok) throw new Error(`tablebase: HTTP ${res.status}`);
        return parseTablebase(await res.json());
      } finally {
        clearTimeout(timer);
      }
    })();
    p.catch(() => cache.delete(fen));
    cache.set(fen, p);
  }
  return p;
}
