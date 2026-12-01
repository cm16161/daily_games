import { loadJSON, saveJSON } from '@shared/storage';
import { setEndingsActive } from './endings';
import { setMidgameActive } from './midgame';
import { setOpeningsActive } from './openings';
import { puzzles } from './puzzles';

type Mode = 'puzzles' | 'openings' | 'midgame' | 'endings';
const MODE_KEY = 'chess-tactics:v1:mode';
const MODES: Mode[] = ['puzzles', 'openings', 'midgame', 'endings'];

const tab = (m: Mode) => document.getElementById(`tab-${m}`) as HTMLButtonElement;
const view = (m: Mode) => document.getElementById(`view-${m}`) as HTMLElement;

function show(mode: Mode): void {
  for (const m of MODES) {
    const on = m === mode;
    tab(m).setAttribute('aria-selected', String(on));
    tab(m).tabIndex = on ? 0 : -1;
    view(m).hidden = !on;
  }
  puzzles.setActive(mode === 'puzzles');
  setOpeningsActive(mode === 'openings');
  setMidgameActive(mode === 'midgame');
  setEndingsActive(mode === 'endings');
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

// 'tactics' was the Puzzles tab's name before the tabs were split by subject.
const saved = loadJSON<string>(MODE_KEY, 'puzzles').replace(/^tactics$/, 'puzzles');
show(MODES.includes(saved as Mode) ? (saved as Mode) : 'puzzles');
