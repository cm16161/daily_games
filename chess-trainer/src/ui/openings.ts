import { copyText } from '@shared/clipboard';
import { localDateKey } from '@shared/date';
import { loadJSON, saveJSON } from '@shared/storage';
import {
  buildBook,
  buildCourses,
  defaultSide,
  drillableLines,
  familyOf,
  parseCatalog,
  searchCourses,
} from '../logic/openings/catalog';
import type { BookLookup } from '../logic/openings/catalog';
import {
  START_FEN,
  drillMove,
  expectedSquares,
  isPerfect,
  isPlayerTurn,
  needsReply,
  opponentReply,
  revealHint,
  sanAt,
  startDrill,
} from '../logic/openings/drill';
import type { DrillState } from '../logic/openings/drill';
import { LEVEL_LABEL, LEVEL_ORDER, levelOf } from '../logic/openings/levels';
import type { Level } from '../logic/openings/levels';
import { cardsFor, recordDrill, restoreProgress, reviewItems } from '../logic/openings/progress';
import { drillShareText, nextReviewText } from '../logic/openings/share';
import { MAX_BOX, courseProgress, isDue, pickNewLine, pickReview } from '../logic/openings/srs';
import type { ReviewItem } from '../logic/openings/srs';
import type { Color, Course, OpeningLine, OpeningRow } from '../logic/openings/types';
import { parseUci, playUci } from '../logic/puzzle';
import type { UciMove } from '../logic/puzzle';
import type { Mark } from '../logic/types';
import { createBoard } from './board';
import { createSegmented } from './segmented';

type Mode = 'learn' | 'practice';

const PROGRESS_KEY = 'chess-tactics:v1:openings';
const FOLDED_KEY = 'chess-tactics:v1:openings-folded';
const UI_KEY = 'chess-tactics:v1:openings-ui';
const REPLY_DELAY = 380;
const WRONG_DELAY = 650;
const GROUP_LIMIT = 40;

const $ = <T extends HTMLElement>(id: string) => document.getElementById(id) as T;
const picker = $('op-picker');
const pickerLabel = $('op-picker-label');
const drillView = $('op-drill');
const searchInput = $<HTMLInputElement>('op-search');
const courseList = $('op-courses');
const learnBar = $('op-learn-bar');
const practiceBar = $('op-practice-bar');
const changeBtn = $<HTMLButtonElement>('op-change');
const scopeBtn = $<HTMLButtonElement>('op-scope');
const progressEl = $('op-progress');
const lineEl = $('op-line');
const statusEl = $('op-status');
const hintBtn = $<HTMLButtonElement>('op-hint');
const nextBtn = $<HTMLButtonElement>('op-next');
const resultsEl = $('op-results');

let progress = restoreProgress(loadJSON<unknown>(PROGRESS_KEY, null));
const ui = loadJSON<{ mode?: Mode; scope?: string | null }>(UI_KEY, {});
let mode: Mode = ui.mode === 'practice' ? 'practice' : 'learn';
/** Practice scope: a course key, or null for every learned line. */
let scope: string | null = typeof ui.scope === 'string' ? ui.scope : null;
const folded = new Set<Level>(
  loadJSON<unknown[]>(FOLDED_KEY, []).filter((l): l is Level => LEVEL_ORDER.includes(l as Level)),
);

let courses: Course[] = [];
const linesById = new Map<string, OpeningLine>();
const familyLines = new Map<string, OpeningLine[]>();
const books = new Map<string, BookLookup>();

let course: Course | null = null;
let side: Color = 'w';
let drill: DrillState | null = null;
let book: BookLookup = () => null;
/** What the Next button does when no drill is in progress. */
let nextAction: 'next' | 'ahead' | 'to-practice' | 'to-learn' | null = null;
let busy = false;
let lastKey: string | null = null;
let sessionLines = 0;
let active = false;
let loaded: Promise<void> | null = null;

const board = createBoard($('op-board'), (uci) => void onMove(uci));
const modeSwitch = createSegmented<Mode>(
  $('op-mode'),
  'Openings mode',
  [
    { value: 'learn', label: 'Learn' },
    { value: 'practice', label: 'Practice' },
  ],
  mode,
  (m) => setMode(m),
);
const sideSwitch = createSegmented<Color>(
  $('op-side'),
  'Play as',
  [
    { value: 'w', label: 'White' },
    { value: 'b', label: 'Black' },
  ],
  'w',
  (s) => setSide(s),
);

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));
const today = () => localDateKey();
const MARK_EMOJI: Record<Mark, string> = { ok: '✅', miss: '❌', hint: '💡' };
const sideName = (s: Color) => (s === 'w' ? 'White' : 'Black');

function save(): void {
  saveJSON(PROGRESS_KEY, progress);
}

function saveUi(): void {
  saveJSON(UI_KEY, { mode, scope });
}

function setStatus(text: string, tone: 'info' | 'good' | 'bad' = 'info'): void {
  statusEl.textContent = text;
  statusEl.dataset.tone = tone;
}

function esc(s: string): string {
  return s.replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
}

async function load(): Promise<void> {
  const res = await fetch(`${import.meta.env.BASE_URL}openings.json`);
  if (!res.ok) throw new Error(`openings.json: HTTP ${res.status}`);
  const lines = parseCatalog((await res.json()) as OpeningRow[]);
  courses = buildCourses(lines);
  for (const l of lines) {
    linesById.set(l.id, l);
    const list = familyLines.get(l.family);
    if (list) list.push(l);
    else familyLines.set(l.family, [l]);
  }
}

// Scoped to the family: across the whole catalogue every legal first move is "book".
function bookFor(name: string): BookLookup {
  const family = familyOf(name);
  let b = books.get(family);
  if (!b) books.set(family, (b = buildBook(familyLines.get(family) ?? [])));
  return b;
}

function sideFor(key: string): Color {
  return progress.sides[key] ?? defaultSide(key);
}

function findCourse(key: string | null): Course | null {
  return (key && courses.find((c) => c.key === key)) || null;
}

/** Learned lines in the practice scope, for either side. */
function scopedReviews(): ReviewItem[] {
  const all = reviewItems(progress, linesById);
  const c = findCourse(scope);
  if (!c) return all;
  const ids = new Set(c.lines.map((l) => l.id));
  return all.filter((i) => ids.has(i.line.id));
}

// ---------- picker ----------

function hasLearned(c: Course, anySide: boolean): boolean {
  const sides: Color[] = anySide ? ['w', 'b'] : [sideFor(c.key)];
  return sides.some((s) => {
    const cards = cardsFor(progress, s);
    return c.lines.some((l) => cards[l.id]);
  });
}

function renderPicker(): void {
  const query = searchInput.value.trim();
  const t = today();
  const practice = mode === 'practice';
  let list = searchCourses(courses, query);
  if (practice) list = list.filter((c) => hasLearned(c, true));
  // Without a search, only families plus anything already started, to keep the list short.
  else if (!query) list = list.filter((c) => !c.key.includes(':') || hasLearned(c, false));
  list.sort((a, b) => Number(hasLearned(b, practice)) - Number(hasLearned(a, practice)) || a.key.localeCompare(b.key));

  courseList.replaceChildren();
  if (practice) {
    const all = reviewItems(progress, linesById);
    const due = all.filter((i) => isDue(i.card, t)).length;
    const wrap = document.createElement('ul');
    wrap.className = 'courses';
    wrap.appendChild(
      courseButton('All my openings', `${all.length} learned${due ? ` · ${due} due` : ''}`, 'all', due > 0, () =>
        chooseScope(null),
      ),
    );
    courseList.appendChild(wrap);
  }
  for (const level of LEVEL_ORDER) {
    const group = list.filter((c) => levelOf(c.key) === level);
    if (!group.length) continue;
    const section = document.createElement('details');
    section.className = 'course-group';
    section.innerHTML = `<summary><h2>${LEVEL_LABEL[level]} <span>${group.length}</span></h2></summary>`;
    // Searching opens every section so matches are never hidden; only folds made while browsing are remembered.
    section.open = !!query || !folded.has(level);
    section.addEventListener('toggle', () => {
      if (searchInput.value.trim()) return;
      if (section.open) folded.delete(level);
      else folded.add(level);
      saveJSON(FOLDED_KEY, [...folded]);
    });
    const ul = document.createElement('ul');
    ul.className = 'courses';
    for (const c of group.slice(0, GROUP_LIMIT)) ul.appendChild(courseItem(c, t));
    if (group.length > GROUP_LIMIT) {
      const li = document.createElement('li');
      li.className = 'more';
      li.textContent = `${group.length - GROUP_LIMIT} more — refine your search`;
      ul.appendChild(li);
    }
    section.appendChild(ul);
    courseList.appendChild(section);
  }
  if (!list.length) {
    const p = document.createElement('p');
    p.className = 'more';
    p.textContent = !practice
      ? 'No openings match.'
      : query
        ? 'No other learned openings match.'
        : 'Nothing learned yet — learn some lines first.';
    courseList.appendChild(p);
  }
}

function courseButton(title: string, meta: string, colour: Color | 'all', due: boolean, onClick: () => void): HTMLLIElement {
  const li = document.createElement('li');
  const btn = document.createElement('button');
  btn.type = 'button';
  btn.className = colour === 'all' ? 'course' : `course side-${colour}`;
  if (due) btn.classList.add('has-due');
  btn.innerHTML = `<span class="course-title">${esc(title)}</span><span class="course-meta">${esc(meta)}</span>`;
  btn.addEventListener('click', onClick);
  li.appendChild(btn);
  return li;
}

function courseItem(c: Course, t: string): HTMLLIElement {
  if (mode === 'practice') {
    const items = reviewItems(progress, linesById).filter((i) => c.lines.some((l) => l.id === i.line.id));
    const due = items.filter((i) => isDue(i.card, t)).length;
    return courseButton(c.key, `${items.length} learned${due ? ` · ${due} due` : ''}`, sideFor(c.key), due > 0, () =>
      chooseScope(c.key),
    );
  }
  const s = sideFor(c.key);
  const lines = drillableLines(c, s);
  const p = courseProgress(lines, cardsFor(progress, s), t);
  const meta = [`${lines.length} line${lines.length === 1 ? '' : 's'}`, `as ${sideName(s)}`];
  if (p.learned) meta.push(`${p.learned} learned`);
  return courseButton(c.key, meta.join(' · '), s, false, () => openCourse(c.key));
}

function showPicker(): void {
  drill = null;
  pickerLabel.textContent = mode === 'learn' ? 'Choose an opening to learn' : 'Choose what to practise';
  picker.hidden = false;
  drillView.hidden = true;
  renderPicker();
  searchInput.focus();
}

searchInput.addEventListener('input', renderPicker);

// ---------- modes ----------

function showDrill(): void {
  picker.hidden = true;
  drillView.hidden = false;
  learnBar.hidden = mode !== 'learn';
  practiceBar.hidden = mode !== 'practice';
}

function setMode(m: Mode): void {
  if (busy) {
    modeSwitch.set(mode);
    return;
  }
  mode = m;
  modeSwitch.set(m);
  saveUi();
  lastKey = null;
  resultsEl.hidden = true;
  if (m === 'learn') {
    const c = findCourse(progress.lastCourse);
    if (c) openCourse(c.key);
    else showPicker();
  } else {
    showDrill();
    void nextReview(false);
  }
}

function openCourse(key: string): void {
  const c = findCourse(key);
  if (!c) {
    showPicker();
    return;
  }
  course = c;
  side = sideFor(key);
  progress = { ...progress, lastCourse: key };
  save();
  changeBtn.textContent = key;
  showDrill();
  lastKey = null;
  void nextNew();
}

function chooseScope(key: string | null): void {
  scope = key;
  saveUi();
  showDrill();
  lastKey = null;
  void nextReview(false);
}

function setSide(next: Color): void {
  if (!course || next === side || busy) {
    sideSwitch.set(side);
    return;
  }
  side = next;
  progress = { ...progress, sides: { ...progress.sides, [course.key]: next } };
  save();
  void nextNew();
}

// ---------- rendering ----------

function renderProgress(): void {
  const t = today();
  if (mode === 'learn') {
    if (!course) return;
    const p = courseProgress(drillableLines(course, side), cardsFor(progress, side), t);
    progressEl.textContent = [LEVEL_LABEL[levelOf(course.key)], `Learned ${p.learned}/${p.total}`].join(' · ');
    return;
  }
  const items = scopedReviews();
  const due = items.filter((i) => isDue(i.card, t)).length;
  progressEl.textContent = `${due} due now · ${items.length} line${items.length === 1 ? '' : 's'} learned`;
}

function renderLine(): void {
  if (!drill) {
    lineEl.textContent = '';
    return;
  }
  const card = cardsFor(progress, drill.side)[drill.line.id];
  const tags = drill.learn ? ['New'] : [`as ${sideName(drill.side)}`, ...(card ? [`Stage ${card.box}/${MAX_BOX}`] : [])];
  lineEl.innerHTML = `<span class="eco">${esc(drill.line.eco)}</span> ${esc(drill.line.name)} ${tags
    .map((t) => `<span class="badge">${esc(t)}</span>`)
    .join(' ')}`;
}

function renderBoard(opts: { animate?: UciMove | null; fen?: string; wrong?: UciMove | null } = {}): void {
  board.render({
    fen: opts.fen ?? drill?.fen ?? START_FEN,
    orientation: drill?.side ?? side,
    interactive: !!drill && !busy && isPlayerTurn(drill) && !opts.fen,
    lastMove: opts.wrong ?? drill?.lastMove ?? null,
    hints: drill ? expectedSquares(drill) : [],
    animate: opts.animate,
    wrong: opts.wrong,
  });
}

const NEXT_LABEL = {
  next: () => (mode === 'learn' ? 'Next new line' : 'Next review'),
  ahead: () => 'Practise ahead',
  'to-practice': () => 'Go to Practice',
  'to-learn': () => 'Go to Learn',
};

function renderControls(): void {
  const playing = !!drill && !drill.complete;
  hintBtn.hidden = !playing || drill!.learn;
  hintBtn.disabled = busy || !drill || !isPlayerTurn(drill) || drill.reveal;
  nextBtn.hidden = playing || !nextAction;
  nextBtn.disabled = busy;
  if (nextAction) nextBtn.textContent = NEXT_LABEL[nextAction]();
}

function render(opts: Parameters<typeof renderBoard>[0] = {}): void {
  sideSwitch.set(side);
  renderProgress();
  renderLine();
  renderBoard(opts);
  renderControls();
}

function yourMoveStatus(): void {
  if (!drill) return;
  setStatus(drill.learn ? 'New line — play the highlighted move.' : 'Your move.');
}

// ---------- drilling ----------

function clearResults(): void {
  resultsEl.hidden = true;
  resultsEl.replaceChildren();
}

async function begin(line: OpeningLine, s: Color, learn: boolean): Promise<void> {
  drill = startDrill(line, s, learn);
  book = bookFor(line.name);
  lastKey = `${line.id}:${s}`;
  nextAction = 'next';
  render();
  if (needsReply(drill)) await playReply(false);
  else {
    yourMoveStatus();
    board.focus();
  }
}

async function nextNew(): Promise<void> {
  if (!course || busy) return;
  clearResults();
  const lines = drillableLines(course, side);
  const line = pickNewLine(lines, cardsFor(progress, side));
  if (line) return begin(line, side, true);
  drill = null;
  nextAction = lines.length ? 'to-practice' : null;
  render();
  setStatus(
    lines.length
      ? `You've learned every line in this opening as ${sideName(side)}. Review them in Practice.`
      : `No lines here with a move for ${sideName(side)}. Try the other side.`,
    'good',
  );
}

async function nextReview(ahead: boolean): Promise<void> {
  if (busy) return;
  clearResults();
  const c = findCourse(scope);
  scopeBtn.textContent = c ? c.key : 'All my openings';
  const items = scopedReviews();
  const pick = pickReview(items, today(), { avoid: lastKey, ahead });
  if (pick) return begin(pick.line, pick.side, false);
  drill = null;
  nextAction = items.length ? 'ahead' : 'to-learn';
  render();
  setStatus(
    items.length ? 'All caught up — nothing due right now.' : 'Nothing to practise yet. Learn some lines first.',
    'good',
  );
}

async function playReply(announce = true): Promise<void> {
  if (!drill || !needsReply(drill)) return;
  busy = true;
  renderControls();
  renderBoard();
  await sleep(REPLY_DELAY);
  if (!drill || !needsReply(drill)) {
    busy = false;
    return;
  }
  const san = sanAt(drill.line, drill.ply);
  drill = opponentReply(drill);
  busy = false;
  render({ animate: drill.lastMove });
  if (drill.complete) {
    finish();
    return;
  }
  if (announce || !drill.learn) setStatus(`Opponent played ${san}. ${drill.learn ? 'Play the highlighted move.' : 'Your move.'}`);
  else yourMoveStatus();
  board.focus();
}

async function onMove(uci: string): Promise<void> {
  if (!drill || busy) return;
  const before = drill;
  const r = drillMove(before, uci, book);
  switch (r.check) {
    case 'illegal':
      return;
    case 'book-alt':
      render();
      setStatus(`Playable — that's ${r.bookName}, but this line goes elsewhere.`);
      return;
    case 'wrong': {
      drill = r.state;
      busy = true;
      render({ fen: playUci(before.fen, uci)!.fen, animate: parseUci(uci), wrong: parseUci(uci) });
      setStatus(`Not in this line. The move is ${sanAt(before.line, before.ply)}.`, 'bad');
      await sleep(WRONG_DELAY);
      busy = false;
      render();
      board.focus();
      return;
    }
    case 'correct':
      drill = r.state;
      render({ animate: parseUci(uci) });
      if (drill.complete) {
        finish();
        return;
      }
      setStatus('Correct.', 'good');
      await playReply();
  }
}

function finish(): void {
  if (!drill) return;
  const s = drill;
  const t = today();
  const r = recordDrill(progress, s, t);
  progress = r.progress;
  save();
  sessionLines++;
  const mistakes = s.marks.filter((m) => m === 'miss').length;
  const hinted = !s.learn && s.marks.some((m) => m === 'hint');
  const perfect = isPerfect(s);
  const title = r.learned ? 'Line learned' : perfect ? 'Perfect' : 'Needs another look';
  setStatus(
    r.learned ? 'Learned. It is now in Practice, ready to review.' : perfect ? 'Perfect!' : 'Line complete.',
    r.learned || perfect ? 'good' : 'bad',
  );
  let summary = 'Perfect';
  if (r.learned) summary = 'New';
  else if (mistakes) summary = `${mistakes} mistake${mistakes === 1 ? '' : 's'}${hinted ? ', hints used' : ''}`;
  else if (hinted) summary = 'Hints used';
  const items = scopedReviews();
  const dueNow = items.filter((i) => isDue(i.card, t)).length;
  resultsEl.innerHTML = `
    <h2 id="op-results-title">${title}</h2>
    <dl class="breakdown">
      <div><dt>Your moves</dt><dd>${s.marks.map((m) => MARK_EMOJI[m]).join(' ') || '—'}</dd></div>
      <div><dt>Result</dt><dd>${summary}</dd></div>
      <div><dt>Stage</dt><dd>${r.card.box}/${MAX_BOX}</dd></div>
      <div><dt>Next review</dt><dd>${nextReviewText(r.card, t)}</dd></div>
      <div><dt>Due now</dt><dd>${dueNow}</dd></div>
      <div><dt>This session</dt><dd>${sessionLines} line${sessionLines === 1 ? '' : 's'}</dd></div>
    </dl>
    <div class="share">
      <button type="button" class="btn secondary" data-copy>Copy result</button>
    </div>
    <p class="copied" role="status" aria-live="polite"></p>`;
  const note = resultsEl.querySelector<HTMLElement>('.copied')!;
  resultsEl.querySelector<HTMLButtonElement>('[data-copy]')!.addEventListener('click', async () => {
    const text = drillShareText(s.line.name, s.marks, r.card, r.learned, t);
    note.textContent = (await copyText(text)) ? 'Copied to clipboard.' : 'Copy failed — select and copy manually.';
  });
  resultsEl.hidden = false;
  render();
  nextBtn.focus();
}

function onHint(): void {
  if (!drill || busy || !isPlayerTurn(drill)) return;
  drill = revealHint(drill);
  render();
  setStatus(`Hint: ${sanAt(drill.line, drill.ply)}.`);
  board.focus();
}

function onNext(): void {
  if (busy) return;
  switch (nextAction) {
    case 'next':
      void (mode === 'learn' ? nextNew() : nextReview(false));
      break;
    case 'ahead':
      void nextReview(true);
      break;
    case 'to-practice':
      scope = course?.key ?? null;
      setMode('practice');
      break;
    case 'to-learn':
      setMode('learn');
      break;
  }
}

changeBtn.addEventListener('click', () => {
  if (!busy) showPicker();
});
scopeBtn.addEventListener('click', () => {
  if (!busy) showPicker();
});
hintBtn.addEventListener('click', onHint);
nextBtn.addEventListener('click', onNext);

document.addEventListener('keydown', (e) => {
  if (!active || drillView.hidden || e.ctrlKey || e.metaKey || e.altKey) return;
  if (e.target instanceof HTMLInputElement || e.target instanceof HTMLSelectElement) return;
  if (e.key === 'h' || e.key === 'H') onHint();
  else if ((e.key === 'n' || e.key === 'N') && !nextBtn.hidden && !nextBtn.disabled) onNext();
});

async function start(): Promise<void> {
  picker.hidden = true;
  drillView.hidden = true;
  try {
    await load();
  } catch {
    loaded = null;
    drillView.hidden = false;
    lineEl.textContent = '';
    setStatus("Couldn't load openings. Check your connection and switch tabs to retry.", 'bad');
    return;
  }
  if (scope && !findCourse(scope)) scope = null;
  setMode(mode);
}

export function setOpeningsActive(on: boolean): void {
  active = on;
  if (on) loaded ??= start();
}
