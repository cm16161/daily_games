import { localDateKey } from '@shared/date';
import { loadJSON, saveJSON } from '@shared/storage';
import { EMPTY_STATS, currentStreak, updateStats } from '@shared/streak';
import type { Stats } from '@shared/streak';
import { generatePuzzle } from '../logic/generator';
import { ACTIONS, blockedReason, isComplete, step, tideAt } from '../logic/rules';
import { formatTime } from '../logic/share';
import { act, complete, elapsedMs, position, restart, restoreState, undo } from '../logic/state';
import type { DayState } from '../logic/state';
import type { Action, Dir } from '../logic/types';
import { createBoard } from './board';
import { showResults } from './results';
import { createTide } from './tide';

const DAY_KEY = 'tide-pools:v1:day';
const STATS_KEY = 'tide-pools:v1:stats';

const $ = <T extends HTMLElement>(id: string) => document.getElementById(id) as T;

const today = localDateKey();
const puzzle = generatePuzzle(today);
let state: DayState = restoreState(puzzle, loadJSON<unknown>(DAY_KEY, null));
let stats: Stats = { ...EMPTY_STATS, ...loadJSON<Partial<Stats>>(STATS_KEY, {}) };

const hud = {
  ticks: $('hud-ticks'),
  par: $('hud-par'),
  shells: $('hud-shells'),
  tide: $('hud-tide'),
  time: $('hud-time'),
};
const undoBtn = $<HTMLButtonElement>('undo');
const restartBtn = $<HTMLButtonElement>('restart');
const waitBtn = $<HTMLButtonElement>('wait');
const submitBtn = $<HTMLButtonElement>('submit');
const message = $('message');
const results = $('results');

$('date').textContent = new Date().toLocaleDateString(undefined, {
  weekday: 'long',
  year: 'numeric',
  month: 'long',
  day: 'numeric',
});
hud.par.textContent = String(puzzle.par);

const board = createBoard($('board'), puzzle, (a) => perform(a));
const renderTide = createTide($('tide'), puzzle);

const REASONS = {
  edge: 'The crab can’t leave the pool.',
  steep: 'Too steep: the crab can only climb or drop one height at a time.',
  flooded: 'That rock will be underwater next tick.',
};

function perform(a: Action): void {
  if (state.result) return;
  const next = act(puzzle, state, a, Date.now());
  if (next === state) {
    const pos = position(puzzle, state);
    if (isComplete(puzzle, pos)) return;
    const why = blockedReason(puzzle, pos, a);
    if (why) message.textContent = a === 'wait' && why === 'flooded' ? 'The crab’s rock floods next tick — move!' : REASONS[why];
    return;
  }
  state = next;
  message.textContent = '';
  settle(false);
}

function settle(acceptOverPar: boolean): void {
  const next = complete(puzzle, state, Date.now(), acceptOverPar);
  const solvedNow = next !== state;
  state = next;
  saveJSON(DAY_KEY, state);
  render();
  if (solvedNow && state.result) {
    stats = updateStats(stats, today, state.result.total);
    saveJSON(STATS_KEY, stats);
    message.textContent = 'Home before the tide!';
    finish(true);
  }
}

function render(): void {
  const done = state.result != null;
  const pos = position(puzzle, state);
  const home = isComplete(puzzle, pos);
  board.render(pos, done || home);
  renderTide(pos.tick);
  hud.ticks.textContent = String(pos.tick);
  hud.ticks.classList.toggle('over', pos.tick > puzzle.par);
  const collected = puzzle.shells.filter((_, i) => pos.shells & (1 << i)).length;
  hud.shells.textContent = `${collected}/${puzzle.shells.length}`;
  hud.tide.textContent = String(tideAt(puzzle, pos.tick));
  renderTime();
  undoBtn.disabled = done || state.actions.length === 0;
  restartBtn.disabled = done || state.actions.length === 0;
  waitBtn.disabled = done || home;
  submitBtn.hidden = done || !home;
  if (done) return;
  if (home) {
    message.textContent = `Home in ${pos.tick} ticks, ${pos.tick - puzzle.par} over par. Submit, or undo to find a faster route.`;
  } else if (!ACTIONS.some((a) => step(puzzle, pos, a))) {
    message.textContent = 'Stranded! The tide has the crab trapped — undo or restart.';
  }
}

function renderTime(): void {
  hud.time.textContent = formatTime(elapsedMs(state, Date.now()));
}

function finish(focus: boolean): void {
  if (!state.result) return;
  showResults(results, today, state.result, stats, currentStreak(stats, today), focus);
}

undoBtn.addEventListener('click', () => {
  state = undo(state);
  message.textContent = '';
  settle(false);
});
restartBtn.addEventListener('click', () => {
  state = restart(state);
  message.textContent = '';
  settle(false);
});
waitBtn.addEventListener('click', () => perform('wait'));
submitBtn.addEventListener('click', () => settle(true));

const KEY_DIRS: Record<string, Dir> = { ArrowUp: 0, ArrowRight: 1, ArrowDown: 2, ArrowLeft: 3 };

document.addEventListener('keydown', (e) => {
  if (e.ctrlKey || e.metaKey || e.altKey) return;
  const target = e.target as HTMLElement;
  if (target.closest('button, summary, a, input') && (e.key === ' ' || e.key === 'Enter')) return;
  if (e.key in KEY_DIRS) {
    e.preventDefault();
    perform(KEY_DIRS[e.key]);
  } else if (e.key === ' ' || e.key === '.') {
    e.preventDefault();
    perform('wait');
  } else if (e.key === 'z' || e.key === 'Z' || e.key === 'Backspace') {
    e.preventDefault();
    undoBtn.click();
  } else if (e.key === 'r' || e.key === 'R') {
    e.preventDefault();
    restartBtn.click();
  }
});

setInterval(() => {
  if (state.startedAt != null && !state.result) renderTime();
}, 250);

document.addEventListener('visibilitychange', () => {
  if (document.visibilityState === 'visible' && localDateKey() !== today) location.reload();
});

const alreadyDone = state.result != null;
settle(false);
if (alreadyDone) finish(false);
