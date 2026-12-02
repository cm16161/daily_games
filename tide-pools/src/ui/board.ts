import { ACTIONS, isDry, step } from '../logic/rules';
import { colOf, rowOf } from '../logic/types';
import type { Action, CellIdx, Dir, Position, Puzzle } from '../logic/types';

export interface BoardView {
  render(pos: Position, locked: boolean): void;
}

function describe(p: Puzzle, cell: CellIdx, pos: Position, legal: boolean): string {
  const parts = [`Row ${rowOf(cell, p.size) + 1}, column ${colOf(cell, p.size) + 1}`, `height ${p.heights[cell]}`];
  if (!isDry(p, cell, pos.tick)) parts.push('underwater');
  else if (!isDry(p, cell, pos.tick + 1)) parts.push('floods next tick');
  if (cell === pos.cell) parts.push('crab here');
  const shell = p.shells.indexOf(cell);
  if (shell >= 0 && !(pos.shells & (1 << shell))) parts.push('shell');
  if (cell === p.exit) parts.push('exit');
  if (legal && cell !== pos.cell) parts.push('can move here');
  return parts.join(', ');
}

/** Tapping a neighbour moves there and tapping the crab waits; anything else is ignored. */
export function createBoard(root: HTMLElement, p: Puzzle, onAction: (a: Action) => void): BoardView {
  const n = p.size;
  const buttons: HTMLButtonElement[] = [];
  root.setAttribute('role', 'grid');
  root.setAttribute('aria-label', 'Rock pool');
  root.style.setProperty('--n', String(n));
  for (let r = 0; r < n; r++) {
    const row = document.createElement('div');
    row.setAttribute('role', 'row');
    for (let c = 0; c < n; c++) {
      const cell = r * n + c;
      const b = document.createElement('button');
      b.type = 'button';
      b.className = `tile h${p.heights[cell]}`;
      b.tabIndex = -1;
      b.setAttribute('role', 'gridcell');
      b.dataset.cell = String(cell);
      const height = document.createElement('span');
      height.className = 'height';
      height.textContent = String(p.heights[cell]);
      const item = document.createElement('span');
      item.className = 'item';
      item.setAttribute('aria-hidden', 'true');
      b.append(height, item);
      row.append(b);
      buttons.push(b);
    }
    root.append(row);
  }

  let current: Position | null = null;
  let locked = false;

  root.addEventListener('click', (e) => {
    const b = (e.target as HTMLElement).closest<HTMLButtonElement>('button.tile');
    if (!b || !current || locked) return;
    const cell = Number(b.dataset.cell);
    if (cell === current.cell) {
      onAction('wait');
      return;
    }
    const dr = rowOf(cell, n) - rowOf(current.cell, n);
    const dc = colOf(cell, n) - colOf(current.cell, n);
    if (Math.abs(dr) + Math.abs(dc) !== 1) return;
    const dir: Dir = dr === -1 ? 0 : dc === 1 ? 1 : dr === 1 ? 2 : 3;
    onAction(dir);
  });

  return {
    render(pos, isLocked) {
      current = pos;
      locked = isLocked;
      root.classList.toggle('locked', locked);
      const legal = new Set<CellIdx>();
      if (!locked) for (const a of ACTIONS) {
        const to = step(p, pos, a);
        if (to) legal.add(to.cell);
      }
      buttons.forEach((b, cell) => {
        const wet = !isDry(p, cell, pos.tick);
        b.classList.toggle('wet', wet);
        b.classList.toggle('rising', !wet && !isDry(p, cell, pos.tick + 1));
        b.classList.toggle('legal', legal.has(cell) && cell !== pos.cell);
        b.classList.toggle('crab', cell === pos.cell);
        const shell = p.shells.indexOf(cell);
        const item = b.querySelector<HTMLElement>('.item')!;
        item.textContent =
          cell === pos.cell ? '🦀' : shell >= 0 && !(pos.shells & (1 << shell)) ? '🐚' : cell === p.exit ? '🏁' : '';
        b.setAttribute('aria-label', describe(p, cell, pos, legal.has(cell)));
      });
    },
  };
}
