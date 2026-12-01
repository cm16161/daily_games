import { Chess } from 'chess.js';
import { isPromotion, legalTargets, toUci } from '../logic/puzzle';
import type { UciMove } from '../logic/puzzle';
import type { Color } from '../logic/types';

const FILES = 'abcdefgh';
const PIECE_NAMES: Record<string, string> = {
  p: 'pawn',
  n: 'knight',
  b: 'bishop',
  r: 'rook',
  q: 'queen',
  k: 'king',
};

export interface BoardView {
  fen: string;
  orientation: Color;
  interactive: boolean;
  lastMove: UciMove | null;
  hints: string[];
  animate?: UciMove | null;
  wrong?: UciMove | null;
}

export interface Board {
  render(view: BoardView): void;
  focus(): void;
}

function pieceSrc(color: string, type: string): string {
  return `${import.meta.env.BASE_URL}pieces/${color}${type.toUpperCase()}.svg`;
}

function squareAt(orientation: Color, row: number, col: number): string {
  return orientation === 'w' ? FILES[col] + (8 - row) : FILES[7 - col] + (row + 1);
}

function rowCol(orientation: Color, sq: string): [number, number] {
  const f = FILES.indexOf(sq[0]);
  const r = Number(sq[1]);
  return orientation === 'w' ? [8 - r, f] : [r - 1, 7 - f];
}

export function createBoard(root: HTMLElement, onMove: (uci: string) => void): Board {
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  root.setAttribute('role', 'grid');
  root.setAttribute('aria-label', 'Chess board');

  const squares = new Map<string, HTMLButtonElement>();
  const rows: HTMLDivElement[] = [];
  for (let r = 0; r < 8; r++) {
    const row = document.createElement('div');
    row.className = 'rank';
    row.setAttribute('role', 'row');
    rows.push(row);
    root.appendChild(row);
  }

  const promo = document.createElement('div');
  promo.className = 'promo';
  promo.hidden = true;
  promo.setAttribute('role', 'dialog');
  promo.setAttribute('aria-label', 'Choose promotion piece');
  root.appendChild(promo);

  let view: BoardView | null = null;
  let chess = new Chess();
  let selected: string | null = null;
  let targets: string[] = [];
  let focusSq = 'e2';
  let builtFor: Color | null = null;

  function build(orientation: Color): void {
    squares.clear();
    for (let r = 0; r < 8; r++) {
      rows[r].replaceChildren();
      for (let c = 0; c < 8; c++) {
        const sq = squareAt(orientation, r, c);
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = `sq ${(r + c) % 2 === 0 ? 'light' : 'dark'}`;
        btn.dataset.sq = sq;
        btn.setAttribute('role', 'gridcell');
        btn.tabIndex = -1;
        if (c === 0) btn.insertAdjacentHTML('beforeend', `<span class="coord rank-c">${sq[1]}</span>`);
        if (r === 7) btn.insertAdjacentHTML('beforeend', `<span class="coord file-c">${sq[0]}</span>`);
        squares.set(sq, btn);
        rows[r].appendChild(btn);
      }
    }
    builtFor = orientation;
  }

  function ownPieceAt(sq: string): boolean {
    const p = chess.get(sq as never);
    return !!p && p.color === chess.turn();
  }

  function select(sq: string | null): void {
    selected = sq;
    targets = sq && view?.interactive ? legalTargets(view.fen, sq) : [];
    paint();
  }

  function paint(): void {
    if (!view) return;
    const v = view;
    const checkSq = chess.inCheck()
      ? chess
          .board()
          .flat()
          .find((p) => p && p.type === 'k' && p.color === chess.turn())?.square
      : null;
    for (const [sq, btn] of squares) {
      const piece = chess.get(sq as never);
      let img = btn.querySelector<HTMLImageElement>('img.piece');
      if (piece) {
        const src = pieceSrc(piece.color, piece.type);
        if (!img) {
          img = document.createElement('img');
          img.className = 'piece';
          img.alt = '';
          img.draggable = false;
          btn.prepend(img);
        }
        if (img.getAttribute('src') !== src) img.src = src;
        img.style.transform = '';
        img.style.transition = '';
      } else {
        img?.remove();
      }
      const isTarget = targets.includes(sq);
      btn.classList.toggle('last', !!v.lastMove && (v.lastMove.from === sq || v.lastMove.to === sq));
      btn.classList.toggle('selected', selected === sq);
      btn.classList.toggle('target', isTarget && !piece);
      btn.classList.toggle('capture', isTarget && !!piece);
      btn.classList.toggle('hint', v.hints.includes(sq));
      btn.classList.toggle('check', checkSq === sq);
      btn.classList.toggle('wrong', !!v.wrong && v.wrong.to === sq);
      btn.tabIndex = sq === focusSq ? 0 : -1;

      const parts = [sq];
      if (piece) parts.push(`${piece.color === 'w' ? 'white' : 'black'} ${PIECE_NAMES[piece.type]}`);
      if (selected === sq) parts.push('selected');
      if (isTarget) parts.push(piece ? 'capture' : 'move here');
      if (v.hints.includes(sq)) parts.push('hint');
      btn.setAttribute('aria-label', parts.join(', '));
    }
    root.classList.toggle('locked', !v.interactive);
  }

  function animateMove(m: UciMove): void {
    if (reducedMotion || !view) return;
    const img = squares.get(m.to)?.querySelector<HTMLImageElement>('img.piece');
    if (!img) return;
    const [r1, c1] = rowCol(view.orientation, m.from);
    const [r2, c2] = rowCol(view.orientation, m.to);
    img.style.transition = 'none';
    img.style.transform = `translate(${(c1 - c2) * 100}%, ${(r1 - r2) * 100}%)`;
    img.getBoundingClientRect();
    img.style.transition = 'transform 180ms ease-out';
    img.style.transform = '';
  }

  function tryMove(from: string, to: string): void {
    if (!view?.interactive) return;
    if (!legalTargets(view.fen, from).includes(to)) return;
    if (isPromotion(view.fen, from, to)) {
      askPromotion(from, to);
      return;
    }
    select(null);
    onMove(toUci({ from, to }));
  }

  function askPromotion(from: string, to: string): void {
    const color = chess.turn();
    promo.replaceChildren();
    for (const t of ['q', 'r', 'b', 'n']) {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'promo-btn';
      b.setAttribute('aria-label', `Promote to ${PIECE_NAMES[t]}`);
      b.innerHTML = `<img src="${pieceSrc(color, t)}" alt="" draggable="false">`;
      b.addEventListener('click', () => {
        closePromotion();
        onMove(toUci({ from, to, promotion: t }));
      });
      promo.appendChild(b);
    }
    const cancel = document.createElement('button');
    cancel.type = 'button';
    cancel.className = 'promo-cancel';
    cancel.textContent = 'Cancel';
    cancel.addEventListener('click', () => {
      closePromotion();
      squares.get(to)?.focus();
    });
    promo.appendChild(cancel);
    promo.hidden = false;
    select(null);
    promo.querySelector<HTMLButtonElement>('button')?.focus();
  }

  function closePromotion(): void {
    promo.hidden = true;
  }

  function activate(sq: string): void {
    if (!view?.interactive) return;
    if (selected && targets.includes(sq)) {
      tryMove(selected, sq);
    } else if (ownPieceAt(sq) && selected !== sq) {
      select(sq);
    } else {
      select(null);
    }
  }

  function setFocus(sq: string): void {
    squares.get(focusSq)?.setAttribute('tabindex', '-1');
    focusSq = sq;
    const btn = squares.get(sq)!;
    btn.tabIndex = 0;
    btn.focus();
  }

  root.addEventListener('keydown', (e) => {
    if (!view || !promo.hidden) {
      if (e.key === 'Escape' && !promo.hidden) {
        closePromotion();
        squares.get(focusSq)?.focus();
      }
      return;
    }
    const target = (e.target as HTMLElement).closest<HTMLElement>('.sq');
    if (!target) return;
    const [r, c] = rowCol(view.orientation, target.dataset.sq!);
    const moves: Record<string, [number, number]> = {
      ArrowUp: [-1, 0],
      ArrowDown: [1, 0],
      ArrowLeft: [0, -1],
      ArrowRight: [0, 1],
    };
    if (e.key in moves) {
      e.preventDefault();
      const [dr, dc] = moves[e.key];
      const nr = Math.min(7, Math.max(0, r + dr));
      const nc = Math.min(7, Math.max(0, c + dc));
      setFocus(squareAt(view.orientation, nr, nc));
    } else if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      activate(target.dataset.sq!);
    } else if (e.key === 'Escape') {
      select(null);
    }
  });

  // Keyboard activation is handled in keydown, so pointer events alone drive
  // both tap-to-move and drag-and-drop.
  type Down = { sq: string; x: number; y: number; id: number; kind: 'target' | 'piece' | 'other'; wasSelected: boolean };
  let down: Down | null = null;
  let ghost: HTMLImageElement | null = null;

  const sqFromPoint = (x: number, y: number) =>
    document.elementFromPoint(x, y)?.closest<HTMLElement>('.sq')?.dataset.sq ?? null;

  root.addEventListener('pointerdown', (e) => {
    if (!view?.interactive || e.button !== 0 || !promo.hidden) return;
    const sq = (e.target as HTMLElement).closest<HTMLElement>('.sq')?.dataset.sq;
    if (!sq) return;
    focusSq = sq;
    const base = { sq, x: e.clientX, y: e.clientY, id: e.pointerId, wasSelected: selected === sq };
    if (selected && targets.includes(sq)) {
      down = { ...base, kind: 'target' };
    } else if (ownPieceAt(sq)) {
      down = { ...base, kind: 'piece' };
      if (!base.wasSelected) select(sq);
      root.setPointerCapture(e.pointerId);
    } else {
      down = { ...base, kind: 'other' };
    }
  });

  root.addEventListener('pointermove', (e) => {
    if (!down || e.pointerId !== down.id || down.kind !== 'piece') return;
    if (!ghost) {
      if (Math.hypot(e.clientX - down.x, e.clientY - down.y) < 6) return;
      const img = squares.get(down.sq)?.querySelector<HTMLImageElement>('img.piece');
      if (!img) return;
      const size = squares.get(down.sq)!.getBoundingClientRect().width;
      ghost = img.cloneNode() as HTMLImageElement;
      ghost.className = 'ghost';
      ghost.style.width = ghost.style.height = `${size}px`;
      document.body.appendChild(ghost);
      img.classList.add('lifted');
    }
    ghost.style.left = `${e.clientX}px`;
    ghost.style.top = `${e.clientY}px`;
    const over = sqFromPoint(e.clientX, e.clientY);
    for (const [sq, btn] of squares) btn.classList.toggle('over', sq === over && targets.includes(sq));
  });

  function endDrag(): void {
    ghost?.remove();
    ghost = null;
    root.querySelectorAll('.lifted').forEach((el) => el.classList.remove('lifted'));
    root.querySelectorAll('.over').forEach((el) => el.classList.remove('over'));
  }

  root.addEventListener('pointerup', (e) => {
    if (!down || e.pointerId !== down.id) return;
    const start = down;
    const dragged = !!ghost;
    down = null;
    endDrag();
    const upSq = sqFromPoint(e.clientX, e.clientY);
    if (dragged) {
      if (upSq && upSq !== start.sq && targets.includes(upSq)) tryMove(start.sq, upSq);
      return;
    }
    if (upSq !== start.sq) return;
    if (start.kind === 'target' && selected) tryMove(selected, start.sq);
    else if (start.kind === 'piece' && start.wasSelected) select(null);
    else if (start.kind === 'other') select(null);
  });

  root.addEventListener('pointercancel', () => {
    down = null;
    endDrag();
  });

  return {
    render(next) {
      if (builtFor !== next.orientation) build(next.orientation);
      const positionChanged = view?.fen !== next.fen;
      view = next;
      chess = new Chess(next.fen);
      if (positionChanged || !next.interactive) {
        selected = null;
        targets = [];
        closePromotion();
      } else if (selected) {
        targets = legalTargets(next.fen, selected);
      }
      if (!squares.has(focusSq)) focusSq = 'e4';
      paint();
      if (next.animate) animateMove(next.animate);
    },
    focus() {
      const sq = view?.hints[0] ?? focusSq;
      setFocus(sq);
    },
  };
}
