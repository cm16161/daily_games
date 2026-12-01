// Turns the Lichess puzzle CSV (https://database.lichess.org/#puzzles, CC0) into
// rating-bucketed JSON chunks, one folder per puzzle set under public/.
//
// Usage: node scripts/build-puzzles.mjs path/to/lichess_db_puzzle.csv [set ...]
// With no set names, every set is rebuilt. Rebuilding a set from a newer dump
// changes its contents, so name only the sets you mean to refresh.
import { createReadStream, mkdirSync, rmSync, writeFileSync } from 'node:fs';
import { createInterface } from 'node:readline';
import { fileURLToPath } from 'node:url';

const BUCKET_SIZE = 100;
const MIN_RATING = 400;
const MAX_RATING = 3000;
const MIN_PLAYS = 300;
const MIN_POPULARITY = 80;
const MAX_RATING_DEVIATION = 90;

// Checked in order: queenRookEndgame must win over queenEndgame/rookEndgame.
const ENDGAME_TYPES = ['queenRookEndgame', 'queenEndgame', 'rookEndgame', 'bishopEndgame', 'knightEndgame', 'pawnEndgame'];

/**
 * perGroup: puzzles kept per rating bucket and group. Grouping within a bucket
 * keeps rarer kinds (e.g. knight endgames) from being swamped by common ones.
 */
const SETS = {
  puzzles: {
    perGroup: 700,
    include: () => true,
    group: () => '',
  },
  'endgame-puzzles': {
    perGroup: 100,
    include: (themes) => themes.includes('endgame'),
    group: (themes) => ENDGAME_TYPES.find((t) => themes.includes(t)) ?? 'mixed',
  },
};

const [src, ...names] = process.argv.slice(2);
if (!src || names.some((n) => !(n in SETS))) {
  console.error(`usage: node scripts/build-puzzles.mjs <lichess_db_puzzle.csv> [${Object.keys(SETS).join('|')} ...]`);
  process.exit(1);
}
const chosen = names.length ? names : Object.keys(SETS);

function hash(s) {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619);
  return h >>> 0;
}

// Keep the puzzles with the smallest id-hash per group: a stable pseudo-random
// sample that doesn't change when the dump grows, as long as the puzzle survives.
const state = Object.fromEntries(chosen.map((n) => [n, { groups: new Map(), eligible: 0 }]));
let total = 0;

const rl = createInterface({ input: createReadStream(src), crlfDelay: Infinity });
let header = true;
for await (const line of rl) {
  if (header) {
    header = false;
    continue;
  }
  total++;
  const [id, fen, moves, rating, rd, popularity, plays, themesStr] = line.split(',');
  const r = Number(rating);
  if (r < MIN_RATING || r >= MAX_RATING) continue;
  if (Number(rd) > MAX_RATING_DEVIATION) continue;
  if (Number(popularity) < MIN_POPULARITY) continue;
  if (Number(plays) < MIN_PLAYS) continue;
  const themes = themesStr.split(' ');
  const b = Math.floor(r / BUCKET_SIZE) * BUCKET_SIZE;
  const entry = { h: hash(id), b, row: [id, fen, moves, r, themesStr] };
  for (const name of chosen) {
    const set = SETS[name];
    if (!set.include(themes)) continue;
    const st = state[name];
    st.eligible++;
    const key = `${b}|${set.group(themes)}`;
    let list = st.groups.get(key);
    if (!list) st.groups.set(key, (list = []));
    list.push(entry);
    if (list.length > set.perGroup * 4) {
      list.sort((a, z) => a.h - z.h);
      list.length = set.perGroup;
    }
  }
}

for (const name of chosen) {
  const set = SETS[name];
  const outDir = fileURLToPath(new URL(`../public/${name}/`, import.meta.url));
  rmSync(outDir, { recursive: true, force: true });
  mkdirSync(outDir, { recursive: true });

  const buckets = new Map();
  for (const list of state[name].groups.values()) {
    list.sort((a, z) => a.h - z.h);
    for (const e of list.slice(0, set.perGroup)) {
      let rows = buckets.get(e.b);
      if (!rows) buckets.set(e.b, (rows = []));
      rows.push(e);
    }
  }

  const index = { bucketSize: BUCKET_SIZE, buckets: {}, themes: {} };
  for (const [b, entries] of [...buckets].sort((a, z) => a[0] - z[0])) {
    entries.sort((a, z) => a.h - z.h);
    const rows = entries.map((e) => e.row);
    writeFileSync(`${outDir}r${b}.json`, JSON.stringify(rows));
    index.buckets[b] = rows.length;
    for (const row of rows) {
      for (const t of row[4].split(' ')) index.themes[t] = (index.themes[t] ?? 0) + 1;
    }
  }
  writeFileSync(`${outDir}index.json`, JSON.stringify(index));
  const written = Object.values(index.buckets).reduce((a, n) => a + n, 0);
  console.log(`${name}: eligible ${state[name].eligible}, wrote ${written} in ${buckets.size} buckets`);
}
console.log(`read ${total} puzzles`);
