import { localDateKey } from '@shared/date';
import { loadJSON, saveJSON } from '@shared/storage';
import { EMPTY_STATS, currentStreak, updateStats } from '@shared/streak';
import type { Stats } from '@shared/streak';
import { simulateBeam } from '../logic/beam';
import { generatePuzzle } from '../logic/generator';
import { formatTime } from '../logic/share';
import { complete, cycleCell, elapsedMs, mirrorMap, restoreState, setCell } from '../logic/state';
import type { DayState } from '../logic/state';
import type { CellIdx, Mirror } from '../logic/types';
import { createBoard } from './board';
import { showResults } from './results';

const DAY_KEY = 'mirror-bounce:v3:day';
const STATS_KEY = 'mirror-bounce:v1:stats';

const $ = <T extends HTMLElement>(id: string) => document.getElementById(id) as T;

const today = localDateKey();
const puzzle = generatePuzzle(today);
let state: DayState = restoreState(puzzle, loadJSON<unknown>(DAY_KEY, null));
let stats: Stats = { ...EMPTY_STATS, ...loadJSON<Partial<Stats>>(STATS_KEY, {}) };

const hud = {
  bounces: $('hud-bounces'),
  par: $('hud-par'),
  targets: $('hud-targets'),
  mirrors: $('hud-mirrors'),
  time: $('hud-time'),
};
const submitBtn = $<HTMLButtonElement>('submit');
const clearBtn = $<HTMLButtonElement>('clear');
const message = $('message');
const results = $('results');

$('date').textContent = new Date().toLocaleDateString(undefined, {
  weekday: 'long',
  year: 'numeric',
  month: 'long',
  day: 'numeric',
});
hud.par.textContent = String(puzzle.optimalBounces);

const board = createBoard($('board'), puzzle, {
  onCycle: (cell) => update(cycleCell(puzzle, state, cell, Date.now()), cell),
  onSet: (cell, m) => update(setCell(puzzle, state, cell, m, Date.now()), cell, m),
});

function persist(): void {
  saveJSON(DAY_KEY, state);
}

function update(next: DayState, cell?: CellIdx, wanted?: Mirror | null): void {
  if (next === state) {
    const atCap = state.mirrors.length >= puzzle.maxMirrors && wanted !== null;
    if (cell != null && atCap && !mirrorMap(state).has(cell)) {
      message.textContent = `Mirror limit reached (${puzzle.maxMirrors}). Remove one first.`;
    }
    return;
  }
  state = next;
  message.textContent = '';
  tryComplete(false);
}

function tryComplete(acceptOverPar: boolean): void {
  const next = complete(puzzle, state, Date.now(), acceptOverPar);
  const solvedNow = next !== state;
  state = next;
  persist();
  render();
  if (solvedNow && state.result) {
    stats = updateStats(stats, today, state.result.total);
    saveJSON(STATS_KEY, stats);
    message.textContent = 'All targets lit!';
    finish(true);
  }
}

function render(): void {
  const done = state.result != null;
  const beam = simulateBeam(puzzle, mirrorMap(state));
  const overPar = beam.solved && beam.bounces > puzzle.optimalBounces;
  board.render(mirrorMap(state), beam, done);
  hud.bounces.textContent = String(beam.bounces);
  hud.bounces.classList.toggle('over', overPar);
  hud.targets.textContent = `${beam.targetsHit.size}/${puzzle.targets.length}`;
  hud.mirrors.textContent = `${state.mirrors.length}/${puzzle.maxMirrors}`;
  renderTime();
  submitBtn.hidden = done || !overPar;
  clearBtn.disabled = done || state.mirrors.length === 0;
  if (!done && overPar) {
    const extra = beam.bounces - puzzle.optimalBounces;
    message.textContent = `All targets lit, ${extra} over par. Submit, or keep going for par.`;
  } else if (!done && beam.end === 'nogo') {
    message.textContent = 'The beam hit a no-go cell.';
  }
}

function renderTime(): void {
  hud.time.textContent = formatTime(elapsedMs(state, Date.now()));
}

function finish(focus: boolean): void {
  if (!state.result) return;
  const streak = currentStreak(stats, today);
  showResults(results, today, state.result, stats, streak, focus);
}

submitBtn.addEventListener('click', () => tryComplete(true));
clearBtn.addEventListener('click', () => {
  if (state.result) return;
  update({ ...state, mirrors: [] });
  $<HTMLElement>('board').querySelector<HTMLButtonElement>('.cell[tabindex="0"]')?.focus();
});

setInterval(() => {
  if (state.startedAt != null && !state.result) renderTime();
}, 250);

document.addEventListener('visibilitychange', () => {
  if (document.visibilityState === 'visible' && localDateKey() !== today) location.reload();
});

render();
finish(false);
