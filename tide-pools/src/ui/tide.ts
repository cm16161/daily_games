import { tideAt } from '../logic/rules';
import type { Puzzle } from '../logic/types';

const SHOWN = 12;

/** A strip of upcoming tide levels, starting with the current tick. */
export function createTide(root: HTMLElement, p: Puzzle): (tick: number) => void {
  const peak = Math.max(...p.tide, 1);
  const bars = Array.from({ length: SHOWN }, () => {
    const col = document.createElement('div');
    col.className = 'tide-col';
    const bar = document.createElement('div');
    bar.className = 'tide-bar';
    const label = document.createElement('span');
    label.className = 'tide-level';
    col.append(bar, label);
    root.append(col);
    return { col, bar, label };
  });
  const summary = document.createElement('p');
  summary.className = 'tide-summary';
  summary.setAttribute('aria-live', 'polite');
  root.after(summary);

  return (tick) => {
    bars.forEach(({ col, bar, label }, k) => {
      const level = tideAt(p, tick + k);
      bar.style.height = `${12 + (88 * level) / peak}%`;
      label.textContent = String(level);
      col.classList.toggle('now', k === 0);
    });
    const now = tideAt(p, tick);
    const next = tideAt(p, tick + 1);
    const trend = next > now ? `rising to ${next}` : next < now ? `falling to ${next}` : 'steady';
    summary.textContent = `Tide ${now}, ${trend}. Rocks at or below the tide are underwater.`;
  };
}
