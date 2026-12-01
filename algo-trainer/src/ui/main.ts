import { loadJSON, saveJSON } from '@shared/storage';
import { setLearnActive } from './learn';
import { setPracticeActive } from './practice';
import { setStatsActive } from './stats';
import { setNavigator } from './store';
import type { Mode } from './store';

const MODE_KEY = 'algo-trainer:v1:mode';
const MODES: Mode[] = ['learn', 'practice', 'progress'];

const tab = (m: Mode) => document.getElementById(`tab-${m}`) as HTMLButtonElement;
const view = (m: Mode) => document.getElementById(`view-${m}`) as HTMLElement;

function show(mode: Mode): void {
  for (const m of MODES) {
    const on = m === mode;
    tab(m).setAttribute('aria-selected', String(on));
    tab(m).tabIndex = on ? 0 : -1;
    view(m).hidden = !on;
  }
  setLearnActive(mode === 'learn');
  setPracticeActive(mode === 'practice');
  setStatsActive(mode === 'progress');
  saveJSON(MODE_KEY, mode);
}

for (const m of MODES) {
  tab(m).addEventListener('click', () => show(m));
  tab(m).addEventListener('keydown', (e) => {
    if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return;
    e.preventDefault();
    const step = e.key === 'ArrowRight' ? 1 : -1;
    const next = MODES[(MODES.indexOf(m) + step + MODES.length) % MODES.length];
    show(next);
    tab(next).focus();
  });
}

setNavigator((m) => {
  show(m);
  window.scrollTo({ top: 0 });
});

const saved = loadJSON<string>(MODE_KEY, 'learn');
show(MODES.includes(saved as Mode) ? (saved as Mode) : 'learn');
