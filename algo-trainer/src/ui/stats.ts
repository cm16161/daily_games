import { currentStreak } from '@shared/streak';
import { BY_PATTERN, PATTERNS, PROBLEMS } from '../content/index';
import { groupProgress } from '../logic/progress';
import type { PatternId } from '../logic/types';
import { setPracticeScope } from './practice';
import { getProgress, navigate, onProgress, today } from './store';
import { esc } from './text';

const summaryEl = document.getElementById('pg-summary')!;
const patternsEl = document.getElementById('pg-patterns')!;
let active = false;

function bar(learned: number, mastered: number, total: number): string {
  const l = (100 * (learned - mastered)) / total;
  const m = (100 * mastered) / total;
  return `<div class="bar" aria-hidden="true"><span class="m" style="width:${m}%"></span><span class="l" style="width:${l}%"></span></div>`;
}

function render(): void {
  if (!active) return;
  const prog = getProgress();
  const t = today();
  const all = groupProgress(prog, PROBLEMS, t);
  const blind = groupProgress(prog, PROBLEMS.filter((p) => p.blind75), t);
  const reviewedToday = prog.today.date === t ? prog.today.results.length : 0;
  summaryEl.innerHTML = `
    <section class="results">
      <h2>Overall</h2>
      <dl class="breakdown">
        <div><dt>Learned</dt><dd>${all.learned}/${all.total}</dd></div>
        <div><dt>Mastered</dt><dd>${all.mastered}</dd></div>
        <div><dt>Blind 75 learned</dt><dd>${blind.learned}/${blind.total}</dd></div>
        <div><dt>Cards due</dt><dd>${all.due}</dd></div>
        <div><dt>Days in a row</dt><dd>${currentStreak(prog.stats, t)} <small>(best ${prog.stats.maxStreak})</small></dd></div>
        <div><dt>Reviewed today</dt><dd>${reviewedToday} <small>(best day ${prog.bestDay} correct)</small></dd></div>
      </dl>
      ${bar(all.learned, all.mastered, all.total)}
      <p class="legend"><span class="key m"></span> mastered <span class="key l"></span> learning</p>
    </section>`;
  patternsEl.innerHTML = PATTERNS.map((pat) => {
    const g = groupProgress(prog, BY_PATTERN[pat.id], t);
    return `
      <div class="pattern-row">
        <div class="pattern-info">
          <span class="course-title">${esc(pat.name)}</span>
          <span class="course-meta">${g.learned}/${g.total} learned · ${g.mastered} mastered${g.due ? ` · <b>${g.due} due</b>` : ''}</span>
          ${bar(g.learned, g.mastered, g.total || 1)}
        </div>
        <button type="button" class="btn secondary small" data-pattern="${pat.id}" ${g.learned ? '' : 'disabled'}
          aria-label="Practise ${esc(pat.name)}">Practise</button>
      </div>`;
  }).join('');
}

patternsEl.addEventListener('click', (e) => {
  const b = (e.target as HTMLElement).closest<HTMLButtonElement>('button[data-pattern]');
  if (!b) return;
  setPracticeScope(b.dataset.pattern as PatternId);
  navigate('practice');
});

onProgress(render);

export function setStatsActive(on: boolean): void {
  active = on;
  render();
}
