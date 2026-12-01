// Converts the Lichess opening list (https://github.com/lichess-org/chess-openings, CC0)
// into public/openings.json: [[id, eco, name, "uci uci ..."], ...].
//
// Usage: node scripts/build-openings.mjs path/to/dir-with-a..e.tsv
import { readFileSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const { Chess } = createRequire(import.meta.url)('chess.js');

const dir = process.argv[2];
if (!dir) {
  console.error('usage: node scripts/build-openings.mjs <dir containing a.tsv … e.tsv>');
  process.exit(1);
}
const out = fileURLToPath(new URL('../public/openings.json', import.meta.url));

function lineId(uci) {
  let h = 2166136261;
  for (let i = 0; i < uci.length; i++) h = Math.imul(h ^ uci.charCodeAt(i), 16777619);
  return (h >>> 0).toString(36);
}

const rows = [];
const seenSequences = new Set();
const seenIds = new Set();
let dupes = 0;
for (const f of ['a', 'b', 'c', 'd', 'e']) {
  const lines = readFileSync(join(dir, `${f}.tsv`), 'utf8').trim().split('\n').slice(1);
  for (const line of lines) {
    const [eco, name, pgn] = line.split('\t');
    const chess = new Chess();
    const uci = [];
    for (const tok of pgn.split(/\s+/)) {
      if (!tok || /^\d+\.+$/.test(tok)) continue;
      const m = chess.move(tok);
      uci.push(m.from + m.to + (m.promotion ?? ''));
    }
    const seq = uci.join(' ');
    if (seenSequences.has(seq)) {
      dupes++;
      continue;
    }
    const id = lineId(seq);
    if (seenIds.has(id)) throw new Error(`id collision: ${id}`);
    seenSequences.add(seq);
    seenIds.add(id);
    rows.push([id, eco, name, seq]);
  }
}

writeFileSync(out, JSON.stringify(rows));
console.log(`wrote ${rows.length} lines (${dupes} duplicate move sequences skipped)`);
