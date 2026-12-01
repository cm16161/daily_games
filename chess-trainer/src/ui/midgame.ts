import { loadJSON, saveJSON } from '@shared/storage';
import { describeMove } from '../logic/midgame/describe';
import { MOTIFS } from '../logic/midgame/motifs';
import type { Motif } from '../logic/midgame/motifs';
import { parseRow, parseUci, playUci, playerColor } from '../logic/puzzle';
import type { UciMove } from '../logic/puzzle';
import { isPlayerTurn, needsReply, opponentReply, playerMove, startPuzzle } from '../logic/state';
import type { PlayState } from '../logic/state';
import type { Puzzle, PuzzleRow } from '../logic/types';
import { createBoard } from './board';
import { createSegmented } from './segmented';
import { createTrainer } from './trainer';

type Mode = 'learn' | 'practice';

const LEARNED_KEY = 'chess-tactics:v1:midgame-learned';
const UI_KEY = 'chess-tactics:v1:midgame-ui';
const REPLY_DELAY = 600;
const WRONG_DELAY = 650;

const $ = <T extends HTMLElement>(id: string) => document.getElementById(id) as T;
const listEl = $('mg-list');
const motifsEl = $('mg-motifs');
const lessonView = $('mg-lesson');
const backBtn = $<HTMLButtonElement>('mg-back');
const progressEl = $('mg-progress');
const ideaEl = $('mg-idea');
const statusEl = $('mg-status');
const stepsEl = $('mg-steps');
const nextBtn = $<HTMLButtonElement>('mg-next');
const practiseBtn = $<HTMLButtonElement>('mg-practise');
const practiceEl = $('mg-practice');

const ui = loadJSON<{ mode?: Mode }>(UI_KEY, {});
let mode: Mode = ui.mode === 'practice' ? 'practice' : 'learn';
const learned = new Set<string>(loadJSON<unknown[]>(LEARNED_KEY, []).filter((t): t is string => typeof t === 'string'));
let examples: Record<string, Puzzle[]> | null = null;
let motif: Motif | null = null;
let exampleIndex = 0;
let s: PlayState | null = null;
let busy = false;
let active = false;
let started = false;
const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));
const sideName = (c: 'w' | 'b') => (c === 'w' ? 'White' : 'Black');

const board = createBoard($('mg-board'), (uci) => void onMove(uci));

const practice = createTrainer(practiceEl, {
  id: 'mgp',
  dataFolder: 'middlegame-puzzles',
  storageKeys: {
    player: 'chess-tactics:v1:midgame-player',
    current: 'chess-tactics:v1:midgame-current',
    filter: 'chess-tactics:v1:midgame-filter',
  },
  filterLabel: 'Motif',
  filters: [['', 'All motifs'], ...MOTIFS.map((m): [string, string] => [m.tag, m.title])],
  ratingLabel: 'Your midgame rating',
  shareTitle: 'Midgame puzzles',
  helpHtml: `<p>
    Rated middlegame puzzles from real games, filtered by motif if you like. Find the best
    move, then keep going until the line ends. These have their own rating, separate from
    the Puzzles tab.
  </p>`,
});

const modeSwitch = createSegmented<Mode>(
  $('mg-mode'),
  'Midgame mode',
  [
    { value: 'learn', label: 'Learn' },
    { value: 'practice', label: 'Practice' },
  ],
  mode,
  (m) => setMode(m),
);

function setMode(m: Mode): void {
  if (busy) {
    modeSwitch.set(mode);
    return;
  }
  mode = m;
  modeSwitch.set(m);
  saveJSON(UI_KEY, { mode });
  show();
}

function setStatus(text: string, tone: 'info' | 'good' | 'bad' = 'info'): void {
  statusEl.textContent = text;
  statusEl.dataset.tone = tone;
}

function esc(t: string): string {
  return t.replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
}

async function loadExamples(): Promise<Record<string, Puzzle[]>> {
  if (examples) return examples;
  const res = await fetch(`${import.meta.env.BASE_URL}lesson-examples.json`);
  if (!res.ok) throw new Error(`lesson-examples.json: HTTP ${res.status}`);
  const raw = (await res.json()) as Record<string, PuzzleRow[]>;
  examples = Object.fromEntries(Object.entries(raw).map(([t, rows]) => [t, rows.map(parseRow)]));
  return examples;
}

// ---------- screens ----------

function show(): void {
  const practising = mode === 'practice';
  practiceEl.hidden = !practising;
  practice.setActive(active && practising);
  if (practising) {
    listEl.hidden = true;
    lessonView.hidden = true;
  } else showList();
}

function showList(): void {
  s = null;
  motif = null;
  listEl.hidden = false;
  lessonView.hidden = true;
  motifsEl.replaceChildren();
  for (const m of MOTIFS) {
    const li = document.createElement('li');
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'course';
    const meta = ['3 worked examples', ...(learned.has(m.tag) ? ['✓ learned'] : [])];
    btn.innerHTML = `<span class="course-title">${esc(m.title)}</span><span class="course-meta">${meta.join(' · ')}</span>`;
    btn.addEventListener('click', () => void openMotif(m));
    li.appendChild(btn);
    motifsEl.appendChild(li);
  }
}

async function openMotif(m: Motif): Promise<void> {
  motif = m;
  exampleIndex = 0;
  listEl.hidden = true;
  lessonView.hidden = false;
  backBtn.textContent = m.title;
  ideaEl.innerHTML = `<div class="idea">${m.idea.map((p) => `<p>${esc(p)}</p>`).join('')}</div>`;
  try {
    await loadExamples();
  } catch {
    setStatus("Couldn't load the examples. Check your connection and try again.", 'bad');
    return;
  }
  void startExample();
}

// ---------- worked example ----------

function currentExample(): Puzzle | null {
  return (motif && examples?.[motif.tag]?.[exampleIndex]) || null;
}

function expectedSquares(): string[] {
  if (!s || busy || !isPlayerTurn(s)) return [];
  const m = parseUci(s.puzzle.moves[s.ply]);
  return [m.from, m.to];
}

function renderBoard(opts: { animate?: UciMove | null; fen?: string; wrong?: UciMove | null } = {}): void {
  if (!s) return;
  board.render({
    fen: opts.fen ?? s.fen,
    orientation: playerColor(s.puzzle),
    interactive: !busy && isPlayerTurn(s) && !opts.fen,
    lastMove: opts.wrong ?? s.lastMove,
    hints: opts.fen ? [] : expectedSquares(),
    animate: opts.animate,
    wrong: opts.wrong,
  });
}

function renderControls(): void {
  const done = !!s?.complete;
  const total = motif ? (examples?.[motif.tag]?.length ?? 0) : 0;
  const last = exampleIndex >= total - 1;
  nextBtn.hidden = !done || last;
  practiseBtn.hidden = !done || !last;
  progressEl.textContent = `Example ${Math.min(exampleIndex + 1, total)} of ${total}`;
}

function addStep(text: string, mine: boolean): void {
  const li = document.createElement('li');
  li.className = mine ? 'mine' : 'theirs';
  li.textContent = text;
  stepsEl.appendChild(li);
}

async function startExample(): Promise<void> {
  const p = currentExample();
  if (!p) return;
  s = startPuzzle(p, Date.now());
  stepsEl.replaceChildren();
  const setupSan = playUci(p.fen, p.moves[0])?.san ?? '';
  addStep(`Opponent played ${setupSan}.`, false);
  renderBoard({ animate: s.lastMove });
  renderControls();
  setStatus(`${sideName(playerColor(p))} to move. Play the highlighted move.`);
  board.focus();
}

async function onMove(uci: string): Promise<void> {
  if (!s || busy) return;
  const before = s;
  const r = playerMove(before, uci, Date.now());
  if (r.check === 'illegal') return;
  if (r.check === 'wrong') {
    busy = true;
    renderBoard({ fen: playUci(before.fen, uci)!.fen, animate: parseUci(uci), wrong: parseUci(uci) });
    setStatus('Not this one — play the highlighted move.', 'bad');
    await sleep(WRONG_DELAY);
    busy = false;
    renderBoard();
    board.focus();
    return;
  }
  s = r.state;
  addStep(describeMove(before.fen, uci), true);
  renderBoard({ animate: parseUci(uci) });
  if (s.complete) return finishExample();
  if (needsReply(s)) {
    busy = true;
    renderBoard();
    await sleep(REPLY_DELAY);
    const san = playUci(s.fen, s.puzzle.moves[s.ply])?.san ?? '';
    s = opponentReply(s);
    busy = false;
    addStep(`Opponent played ${san}.`, false);
    renderBoard({ animate: s.lastMove });
    setStatus('Your move. Play the highlighted move.');
    board.focus();
  }
}

function finishExample(): void {
  if (!motif) return;
  const total = examples?.[motif.tag]?.length ?? 0;
  const last = exampleIndex >= total - 1;
  if (last) {
    learned.add(motif.tag);
    saveJSON(LEARNED_KEY, [...learned]);
  }
  setStatus(last ? `That's the ${motif.title.toLowerCase()} lesson done. Now find them yourself.` : 'Nicely done.', 'good');
  renderControls();
  (last ? practiseBtn : nextBtn).focus();
}

backBtn.addEventListener('click', () => {
  if (!busy) showList();
});
nextBtn.addEventListener('click', () => {
  if (busy) return;
  exampleIndex++;
  void startExample();
});
practiseBtn.addEventListener('click', () => {
  if (!motif) return;
  practice.useFilter(motif.tag);
  setMode('practice');
});

document.addEventListener('keydown', (e) => {
  if (!active || lessonView.hidden || e.ctrlKey || e.metaKey || e.altKey) return;
  if (e.target instanceof HTMLInputElement || e.target instanceof HTMLSelectElement) return;
  if ((e.key === 'n' || e.key === 'N') && !nextBtn.hidden) nextBtn.click();
});

export function setMidgameActive(on: boolean): void {
  active = on;
  if (on && !started) {
    started = true;
    show();
  } else {
    practice.setActive(on && mode === 'practice');
  }
}
