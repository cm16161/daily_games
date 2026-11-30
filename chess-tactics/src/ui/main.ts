import { loadJSON, saveJSON } from '@shared/storage';
import { setOpeningsActive } from './openings';
import { setTacticsActive } from './tactics';

type Mode = 'tactics' | 'openings';
const MODE_KEY = 'chess-tactics:v1:mode';
const MODES: Mode[] = ['tactics', 'openings'];

const tab = (m: Mode) => document.getElementById(`tab-${m}`) as HTMLButtonElement;
const view = (m: Mode) => document.getElementById(`view-${m}`) as HTMLElement;

function show(mode: Mode): void {
  for (const m of MODES) {
    const on = m === mode;
    tab(m).setAttribute('aria-selected', String(on));
    tab(m).tabIndex = on ? 0 : -1;
    view(m).hidden = !on;
  }
  setTacticsActive(mode === 'tactics');
  setOpeningsActive(mode === 'openings');
  saveJSON(MODE_KEY, mode);
}

for (const m of MODES) {
  tab(m).addEventListener('click', () => show(m));
  tab(m).addEventListener('keydown', (e) => {
    if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return;
    e.preventDefault();
    const next = MODES[(MODES.indexOf(m) + 1) % MODES.length];
    show(next);
    tab(next).focus();
  });
}

const saved = loadJSON<string>(MODE_KEY, 'tactics');
show(MODES.includes(saved as Mode) ? (saved as Mode) : 'tactics');
