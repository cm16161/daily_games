// Confirms every endgame lesson position has the result its goal needs, using
// the Lichess tablebase. Needs network; run by hand after editing lessons:
//   npx vite-node scripts/check-lessons.ts
import { LESSONS } from '../src/logic/endgames/lessons';
import { parseTablebase } from '../src/logic/endgames/tablebase';

let failed = 0;
for (const lesson of LESSONS) {
  for (const fen of lesson.fens) {
    const res = await fetch(`https://tablebase.lichess.ovh/standard?fen=${encodeURIComponent(fen)}`);
    if (!res.ok) {
      failed++;
      console.log(`FAIL ${lesson.id.padEnd(20)} HTTP ${res.status}: ${(await res.text()).trim()}  ${fen}`);
      continue;
    }
    const tb = parseTablebase(await res.json());
    const want = lesson.goal === 'draw' ? 'draw' : 'win';
    const failing = tb.moves.filter((m) => (want === 'win' ? m.result !== 'win' : m.result === 'loss')).length;
    const ok = tb.result === want;
    if (!ok) failed++;
    console.log(`${ok ? 'ok  ' : 'FAIL'} ${lesson.id.padEnd(20)} ${tb.result.padEnd(5)} ${tb.moves.length - failing}/${tb.moves.length} moves keep the ${want}  ${fen}`);
    await new Promise((r) => setTimeout(r, 400));
  }
}
if (failed) {
  console.error(`${failed} position(s) failed`);
  process.exit(1);
}
