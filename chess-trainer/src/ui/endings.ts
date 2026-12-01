import { copyText } from '@shared/clipboard';
import { createRng } from '@shared/prng';
import { loadJSON, saveJSON } from '@shared/storage';
import {
  bestMoves,
  chooseReply,
  isOpponentTurn,
  isUserTurn,
  lessonMove,
  opponentMove,
  startLesson,
  stars,
  useHint,
} from '../logic/endgames/lesson';
import type { LessonMark, LessonState } from '../logic/endgames/lesson';
import { GOAL_TEXT, LESSONS, LESSON_GROUPS } from '../logic/endgames/lessons';
import type { Lesson } from '../logic/endgames/lessons';
import { lessonShareText, recordLesson, restoreEndgameProgress } from '../logic/endgames/progress';
import type { TbPosition } from '../logic/endgames/tablebase';
import { transformFen } from '../logic/endgames/transform';
import { parseUci, playUci, sideToMove } from '../logic/puzzle';
import type { UciMove } from '../logic/puzzle';
import { createBoard } from './board';
import { createSegmented } from './segmented';
import { lookup } from './tablebase';
import { createTrainer } from './trainer';

type Mode = 'learn' | 'practice';
type Kind = 'theory' | 'puzzles';

const PROGRESS_KEY = 'chess-tactics:v1:endings';
const UI_KEY = 'chess-tactics:v1:endings-ui';
const REPLY_DELAY = 420;
const WRONG_DELAY = 750;

const $ = <T extends HTMLElement>(id: string) => document.getElementById(id) as T;
const listEl = $('eg-list');
const listTitle = $('eg-list-title');
const lessonsEl = $('eg-lessons');
const lessonView = $('eg-lesson');
const backBtn = $<HTMLButtonElement>('eg-back');
const goalEl = $('eg-goal');
const ideaEl = $('eg-idea');
const statusEl = $('eg-status');
const hintBtn = $<HTMLButtonElement>('eg-hint');
const restartBtn = $<HTMLButtonElement>('eg-restart');
const nextBtn = $<HTMLButtonElement>('eg-next');
const resultsEl = $('eg-results');
const kindEl = $('eg-kind');
const puzzlesEl = $('eg-puzzles');

let progress = restoreEndgameProgress(loadJSON<unknown>(PROGRESS_KEY, null));
const ui = loadJSON<{ mode?: Mode; kind?: Kind }>(UI_KEY, {});
let mode: Mode = ui.mode === 'practice' ? 'practice' : 'learn';
let kind: Kind = ui.kind === 'puzzles' ? 'puzzles' : 'theory';
let lesson: Lesson | null = null;
let s: LessonState | null = null;
/** Tablebase answer for the current position when it's your move. */
let tb: TbPosition | null = null;
let showHint = false;
let busy = false;
let active = false;
let started = false;
/** Re-runs the step that failed to reach the tablebase. */
let retry: (() => void) | null = null;
const rng = createRng(`${Date.now()}:${Math.random()}`);
const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));
const sideName = (c: 'w' | 'b') => (c === 'w' ? 'White' : 'Black');

const board = createBoard($('eg-board'), (uci) => void onMove(uci));

const puzzles = createTrainer(puzzlesEl, {
  id: 'egp',
  dataFolder: 'endgame-puzzles',
  storageKeys: {
    player: 'chess-tactics:v1:endgame-player',
    current: 'chess-tactics:v1:endgame-current',
    filter: 'chess-tactics:v1:endgame-filter',
  },
  filterLabel: 'Type',
  filters: [
    ['', 'All endgames'],
    ['pawnEndgame', 'Pawn'],
    ['rookEndgame', 'Rook'],
    ['queenEndgame', 'Queen'],
    ['bishopEndgame', 'Bishop'],
    ['knightEndgame', 'Knight'],
    ['queenRookEndgame', 'Queen & rook'],
  ],
  ratingLabel: 'Your endgame rating',
  shareTitle: 'Endgame puzzles',
  helpHtml: `<p>
    Rated endgame puzzles from real games. Find the best move, then keep going until the line
    ends. These have their own rating, separate from the Puzzles tab.
  </p>`,
});

const modeSwitch = createSegmented<Mode>(
  $('eg-mode'),
  'Endings mode',
  [
    { value: 'learn', label: 'Learn' },
    { value: 'practice', label: 'Practice' },
  ],
  mode,
  (m) => {
    mode = m;
    saveUi();
    show();
  },
);

const kindSwitch = createSegmented<Kind>(
  kindEl,
  'Practice type',
  [
    { value: 'theory', label: 'Theory drills' },
    { value: 'puzzles', label: 'Rated puzzles' },
  ],
  kind,
  (k) => {
    kind = k;
    saveUi();
    show();
  },
);

function saveUi(): void {
  saveJSON(UI_KEY, { mode, kind });
}

function save(): void {
  saveJSON(PROGRESS_KEY, progress);
}

function setStatus(text: string, tone: 'info' | 'good' | 'bad' = 'info'): void {
  statusEl.textContent = text;
  statusEl.dataset.tone = tone;
}

function esc(t: string): string {
  return t.replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
}

// ---------- screens ----------

function show(): void {
  if (busy) {
    modeSwitch.set(mode);
    kindSwitch.set(kind);
    return;
  }
  const puzzlesOn = mode === 'practice' && kind === 'puzzles';
  kindEl.hidden = mode !== 'practice';
  puzzlesEl.hidden = !puzzlesOn;
  puzzles.setActive(active && puzzlesOn);
  if (puzzlesOn) {
    listEl.hidden = true;
    lessonView.hidden = true;
    return;
  }
  showList();
}

function showList(): void {
  s = null;
  lesson = null;
  listEl.hidden = false;
  lessonView.hidden = true;
  listTitle.textContent = mode === 'learn' ? 'Choose a lesson' : 'Choose a drill';
  lessonsEl.replaceChildren();
  for (const group of LESSON_GROUPS) {
    const section = document.createElement('section');
    section.className = 'course-group';
    section.innerHTML = `<h2>${esc(group)}</h2>`;
    const ul = document.createElement('ul');
    ul.className = 'courses';
    for (const l of LESSONS.filter((x) => x.group === group)) ul.appendChild(lessonItem(l));
    section.appendChild(ul);
    lessonsEl.appendChild(section);
  }
}

function lessonItem(l: Lesson): HTMLLIElement {
  const rec = progress[l.id];
  const learn = mode === 'learn';
  // Practice drills randomly swap colours, so only Learn shows (and colours the card by) the side you play.
  const meta = learn ? [GOAL_TEXT[l.goal], `as ${sideName(sideToMove(l.fens[0]))}`] : [GOAL_TEXT[l.goal]];
  if (learn && rec?.learned) meta.push('✓ learned');
  if (!learn) meta.push(rec?.bestStars ? '⭐'.repeat(rec.bestStars) : 'not done yet');
  const li = document.createElement('li');
  const btn = document.createElement('button');
  btn.type = 'button';
  btn.className = learn ? `course side-${sideToMove(l.fens[0])}` : 'course';
  btn.innerHTML = `<span class="course-title">${esc(l.title)}</span><span class="course-meta">${esc(meta.join(' · '))}</span>`;
  btn.addEventListener('click', () => void openLesson(l));
  li.appendChild(btn);
  return li;
}

// ---------- playing a lesson ----------

function renderIdea(l: Lesson): void {
  const paras = l.idea.map((p) => `<p>${esc(p)}</p>`).join('');
  // Learn leads with the explanation; Practice keeps it one tap away.
  ideaEl.innerHTML =
    mode === 'learn' ? `<div class="idea">${paras}</div>` : `<details class="help"><summary>Remind me of the idea</summary>${paras}</details>`;
}

function renderGoal(): void {
  if (!lesson || !s) return;
  const n = s.marks.length;
  const count = lesson.goal === 'draw' ? `held ${n}/${lesson.maxMoves} moves` : `move ${n + (isUserTurn(s) ? 1 : 0)} of ${lesson.maxMoves} max`;
  goalEl.textContent = `Goal: ${GOAL_TEXT[lesson.goal]} as ${sideName(s.user)} · ${count}`;
}

function hintSquares(): string[] {
  if (!s || !tb || !isUserTurn(s) || !(s.learn || showHint)) return [];
  const best = bestMoves(tb, s.goal)[0];
  if (!best) return [];
  const m = parseUci(best);
  return [m.from, m.to];
}

function renderBoard(opts: { animate?: UciMove | null; fen?: string; wrong?: UciMove | null } = {}): void {
  if (!s) return;
  board.render({
    fen: opts.fen ?? s.fen,
    orientation: s.user,
    interactive: !busy && !!tb && isUserTurn(s) && !opts.fen,
    lastMove: opts.wrong ?? s.lastMove,
    hints: hintSquares(),
    animate: opts.animate,
    wrong: opts.wrong,
  });
}

function renderControls(): void {
  const playing = !!s && !s.outcome;
  hintBtn.hidden = !playing || mode === 'learn';
  hintBtn.disabled = busy || showHint || !tb || !s || !isUserTurn(s);
  restartBtn.hidden = !s;
  restartBtn.disabled = busy && !retry;
  restartBtn.textContent = retry ? 'Retry connection' : 'Restart';
  nextBtn.hidden = playing;
}

function render(opts: Parameters<typeof renderBoard>[0] = {}): void {
  renderGoal();
  renderBoard(opts);
  renderControls();
}

function networkError(again: () => void): void {
  busy = false;
  retry = () => {
    retry = null;
    again();
  };
  render();
  setStatus("Couldn't reach the Lichess tablebase, which checks these moves. Check your connection and retry.", 'bad');
}

/** Fetches the tablebase answer for your move; until it arrives the board stays locked. */
async function prepareUserMove(): Promise<boolean> {
  if (!s) return false;
  tb = null;
  render();
  const forFen = s.fen;
  try {
    const answer = await lookup(forFen);
    if (!s || s.fen !== forFen) return false;
    tb = answer;
    return true;
  } catch {
    networkError(() => void prepareUserMove().then((ok) => ok && afterPrepared()));
    return false;
  }
}

function afterPrepared(): void {
  render();
  if (s?.learn) setStatus('Play the highlighted move.');
  board.focus();
}

async function openLesson(l: Lesson): Promise<void> {
  lesson = l;
  // Learn always uses the first position as written; Practice varies it so you can't memorise squares.
  const fen =
    mode === 'learn'
      ? l.fens[0]
      : transformFen(rng.pick(l.fens), { mirror: rng.chance(0.5), swapColours: rng.chance(0.5) });
  s = startLesson(l, fen, mode === 'learn');
  showHint = false;
  retry = null;
  listEl.hidden = true;
  lessonView.hidden = false;
  backBtn.textContent = l.title;
  resultsEl.hidden = true;
  resultsEl.replaceChildren();
  renderIdea(l);
  setStatus(mode === 'learn' ? 'Loading…' : `${sideName(s.user)} to move.`);
  if (await prepareUserMove()) {
    afterPrepared();
    if (mode === 'practice') setStatus(`${sideName(s!.user)} to move. ${GOAL_TEXT[l.goal]}.`);
  }
}

function mistakeText(uci: string): string {
  const m = tb?.moves.find((x) => x.uci === uci);
  if (s?.goal === 'draw') return 'That move loses. Try again.';
  return m?.result === 'draw' ? 'That only draws — the win is gone. Try again.' : 'That move loses. Try again.';
}

async function onMove(uci: string): Promise<void> {
  if (!s || !tb || busy) return;
  const before = s;
  const position = tb;
  const r = lessonMove(before, uci, position);
  if (r.verdict === 'illegal') return;
  if (r.verdict === 'mistake') {
    s = r.state;
    busy = true;
    render({ fen: playUci(before.fen, uci)!.fen, animate: parseUci(uci), wrong: parseUci(uci) });
    setStatus(mistakeText(uci), 'bad');
    await sleep(WRONG_DELAY);
    busy = false;
    render();
    board.focus();
    return;
  }
  s = r.state;
  showHint = false;
  tb = null;
  render({ animate: parseUci(uci) });
  if (s.outcome) return finish();
  if (r.verdict === 'good') {
    const fastest = position.moves.find((m) => m.uci === bestMoves(position, s!.goal)[0]);
    setStatus(`Still winning, but ${fastest?.san ?? 'another move'} was faster.`);
  } else {
    setStatus(s.learn ? 'Good.' : 'Best move.', 'good');
  }
  await opponentTurn();
}

async function opponentTurn(): Promise<void> {
  if (!s || !isOpponentTurn(s)) return;
  busy = true;
  renderControls();
  const forFen = s.fen;
  let answer: TbPosition;
  try {
    [answer] = await Promise.all([lookup(forFen), sleep(REPLY_DELAY)]);
  } catch {
    networkError(() => void opponentTurn());
    return;
  }
  if (!s || s.fen !== forFen) {
    busy = false;
    return;
  }
  const reply = chooseReply(answer, rng);
  const san = answer.moves.find((m) => m.uci === reply)?.san ?? '';
  s = opponentMove(s, reply);
  busy = false;
  render({ animate: s.lastMove });
  if (s.outcome) return finish();
  if (await prepareUserMove()) {
    render();
    setStatus(`Opponent played ${san}. ${s.learn ? 'Play the highlighted move.' : 'Your move.'}`);
    board.focus();
  }
}

const ACHIEVED: Record<Lesson['goal'], string> = {
  mate: 'Checkmate!',
  promote: 'Promoted!',
  win: 'Pawn won — the rest is a basic mate.',
  draw: 'Draw held!',
};

const MARK_EMOJI: Record<LessonMark, string> = { best: '✅', good: '☑️', miss: '❌', hint: '💡' };

function finish(): void {
  if (!s || !lesson) return;
  const st = s;
  const l = lesson;
  const starCount = stars(st);
  const tooSlow = st.outcome === 'too-slow';
  progress = recordLesson(progress, l.id, { learn: st.learn, stars: starCount });
  save();
  setStatus(tooSlow ? 'Too slow — you ran out of moves. Try again.' : ACHIEVED[l.goal], tooSlow ? 'bad' : 'good');
  const count = (m: LessonMark) => st.marks.filter((x) => x === m).length;
  const best = progress[l.id]?.bestStars ?? 0;
  resultsEl.innerHTML = `
    <h2 id="eg-results-title">${tooSlow ? 'Too slow' : st.learn ? 'Lesson complete' : '⭐'.repeat(starCount) || 'Done'}</h2>
    <dl class="breakdown">
      ${
        st.learn
          ? `<div><dt>Moves played</dt><dd>${st.marks.length}</dd></div>`
          : `<div><dt>Best moves</dt><dd>${MARK_EMOJI.best} ${count('best')}</dd></div>
             <div><dt>Slower wins</dt><dd>${MARK_EMOJI.good} ${count('good')}</dd></div>
             <div><dt>Mistakes</dt><dd>${MARK_EMOJI.miss} ${count('miss')}</dd></div>
             <div><dt>Hints</dt><dd>${MARK_EMOJI.hint} ${count('hint')}</dd></div>
             <div><dt>Best so far</dt><dd>${best ? '⭐'.repeat(best) : '—'}</dd></div>`
      }
    </dl>
    <div class="share">
      <button type="button" class="btn secondary" data-copy>Copy result</button>
      ${st.learn ? '<button type="button" class="btn secondary" data-practise>Practise this</button>' : ''}
    </div>
    <p class="copied" role="status" aria-live="polite"></p>`;
  const note = resultsEl.querySelector<HTMLElement>('.copied')!;
  resultsEl.querySelector<HTMLButtonElement>('[data-copy]')!.addEventListener('click', async () => {
    const text = lessonShareText(l, st.marks, starCount, tooSlow);
    note.textContent = (await copyText(text)) ? 'Copied to clipboard.' : 'Copy failed — select and copy manually.';
  });
  resultsEl.querySelector<HTMLButtonElement>('[data-practise]')?.addEventListener('click', () => {
    mode = 'practice';
    kind = 'theory';
    modeSwitch.set(mode);
    kindSwitch.set(kind);
    kindEl.hidden = false;
    saveUi();
    void openLesson(l);
  });
  resultsEl.hidden = false;
  nextBtn.textContent = nextLesson(l) ? 'Next lesson' : 'All lessons';
  render();
  nextBtn.focus();
}

function nextLesson(l: Lesson): Lesson | null {
  const i = LESSONS.findIndex((x) => x.id === l.id);
  return LESSONS[i + 1] ?? null;
}

function onHint(): void {
  if (!s || !tb || busy || !isUserTurn(s)) return;
  s = useHint(s);
  showHint = true;
  const best = tb.moves.find((m) => m.uci === bestMoves(tb!, s!.goal)[0]);
  render();
  setStatus(best ? `Hint: ${best.san}.` : 'No hint available.');
  board.focus();
}

backBtn.addEventListener('click', () => {
  if (!busy || retry) {
    busy = false;
    retry = null;
    showList();
  }
});
hintBtn.addEventListener('click', onHint);
restartBtn.addEventListener('click', () => {
  if (retry) retry();
  else if (lesson && !busy) void openLesson(lesson);
});
nextBtn.addEventListener('click', () => {
  if (!lesson || busy) return;
  const n = nextLesson(lesson);
  if (n) void openLesson(n);
  else showList();
});

document.addEventListener('keydown', (e) => {
  if (!active || lessonView.hidden || e.ctrlKey || e.metaKey || e.altKey) return;
  if (e.target instanceof HTMLInputElement || e.target instanceof HTMLSelectElement) return;
  if (e.key === 'h' || e.key === 'H') onHint();
  else if ((e.key === 'n' || e.key === 'N') && !nextBtn.hidden) nextBtn.click();
});

export function setEndingsActive(on: boolean): void {
  active = on;
  if (on && !started) {
    started = true;
    show();
  } else {
    puzzles.setActive(on && mode === 'practice' && kind === 'puzzles');
  }
}

