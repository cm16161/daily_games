// Syntax-checks every C++ snippet with g++. Usage: npm run check:cpp [-- pattern-id ...]
import { execFile } from 'node:child_process';
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { cpus, tmpdir } from 'node:os';
import { join } from 'node:path';
import { promisify } from 'node:util';
import { PROBLEMS } from '../src/content/index';
import { PRELUDE } from '../src/content/prelude';

const run = promisify(execFile);
const only = new Set(process.argv.slice(2));
const dir = mkdtempSync(join(tmpdir(), 'algo-cpp-'));

const jobs = PROBLEMS.filter((p) => only.size === 0 || only.has(p.pattern) || only.has(p.id)).flatMap((p) =>
  p.solutions.map((s, i) => ({ label: `${p.id} #${i + 1} (${s.title})`, file: join(dir, `${p.id}-${i}.cpp`), code: s.code })),
);

let failed = 0;
async function check(job: (typeof jobs)[number]): Promise<void> {
  writeFileSync(job.file, `${PRELUDE}\n${job.code}\n`);
  try {
    await run('g++', ['-std=c++17', '-fsyntax-only', '-Wall', '-Wno-unused', job.file]);
  } catch (e) {
    failed++;
    console.error(`✗ ${job.label}\n${(e as { stderr?: string }).stderr ?? e}`);
  }
}

const queue = [...jobs];
await Promise.all(
  Array.from({ length: Math.max(1, cpus().length) }, async () => {
    for (let job = queue.shift(); job; job = queue.shift()) await check(job);
  }),
);
rmSync(dir, { recursive: true, force: true });
console.log(`${jobs.length - failed}/${jobs.length} snippets compile`);
process.exit(failed ? 1 : 0);
