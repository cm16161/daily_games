// Turns the Lichess puzzle CSV (https://database.lichess.org/#puzzles, CC0) into
// rating-bucketed JSON chunks under public/puzzles/.
//
// Usage: node scripts/build-puzzles.mjs path/to/lichess_db_puzzle.csv
import { createReadStream, mkdirSync, rmSync, writeFileSync } from 'node:fs';
import { createInterface } from 'node:readline';
import { fileURLToPath } from 'node:url';

const BUCKET_SIZE = 100;
const MIN_RATING = 400;
const MAX_RATING = 3000;
const PER_BUCKET = 700;
const MIN_PLAYS = 300;
const MIN_POPULARITY = 80;
const MAX_RATING_DEVIATION = 90;

const src = process.argv[2];
if (!src) {
  console.error('usage: node scripts/build-puzzles.mjs <lichess_db_puzzle.csv>');
  process.exit(1);
}
const outDir = fileURLToPath(new URL('../public/puzzles/', import.meta.url));

function hash(s) {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619);
  return h >>> 0;
}

// Keep the PER_BUCKET puzzles with the smallest id-hash: a stable pseudo-random
// sample that doesn't change when the dump grows, as long as the puzzle survives.
const buckets = new Map();
let total = 0;
let kept = 0;

const rl = createInterface({ input: createReadStream(src), crlfDelay: Infinity });
let header = true;
for await (const line of rl) {
  if (header) {
    header = false;
    continue;
  }
  total++;
  const [id, fen, moves, rating, rd, popularity, plays, themes] = line.split(',');
  const r = Number(rating);
  if (r < MIN_RATING || r >= MAX_RATING) continue;
  if (Number(rd) > MAX_RATING_DEVIATION) continue;
  if (Number(popularity) < MIN_POPULARITY) continue;
  if (Number(plays) < MIN_PLAYS) continue;
  const b = Math.floor(r / BUCKET_SIZE) * BUCKET_SIZE;
  let list = buckets.get(b);
  if (!list) buckets.set(b, (list = []));
  list.push({ h: hash(id), row: [id, fen, moves, r, themes] });
  kept++;
  if (list.length > PER_BUCKET * 4) {
    list.sort((a, z) => a.h - z.h);
    list.length = PER_BUCKET;
  }
}

rmSync(outDir, { recursive: true, force: true });
mkdirSync(outDir, { recursive: true });

const index = { bucketSize: BUCKET_SIZE, buckets: {}, themes: {} };
for (const [b, list] of [...buckets].sort((a, z) => a[0] - z[0])) {
  list.sort((a, z) => a.h - z.h);
  const rows = list.slice(0, PER_BUCKET).map((x) => x.row);
  writeFileSync(`${outDir}r${b}.json`, JSON.stringify(rows));
  index.buckets[b] = rows.length;
  for (const row of rows) {
    for (const t of row[4].split(' ')) index.themes[t] = (index.themes[t] ?? 0) + 1;
  }
}
writeFileSync(`${outDir}index.json`, JSON.stringify(index));

const written = Object.values(index.buckets).reduce((a, n) => a + n, 0);
console.log(`read ${total}, eligible ${kept}, wrote ${written} in ${buckets.size} buckets`);
