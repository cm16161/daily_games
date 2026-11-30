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
import { cardsFor, recordDrill, restoreProgress } from '../logic/openings/progress';
import { drillShareText, nextReviewText } from '../logic/openings/share';
import { MAX_BOX, courseProgress, pickNextLine } from '../logic/openings/srs';
import { LEVEL_LABEL, LEVEL_ORDER, levelOf } from '../logic/openings/levels';
import type { Level } from '../logic/openings/levels';
import type { Card, Color, Course, OpeningLine, OpeningRow } from '../logic/openings/types';
import { parseUci, playUci } from '../logic/puzzle';
import type { UciMove } from '../logic/puzzle';
import type { Mark } from '../logic/types';
import { createBoard } from './board';

const PROGRESS_KEY = 'chess-tactics:v1:openings';
const FOLDED_KEY = 'chess-tactics:v1:openings-folded';
const REPLY_DELAY = 380;
const WRONG_DELAY = 650;
const GROUP_LIMIT = 40;

const $ = <T extends HTMLElement>(id: string) => document.getElementById(id) as T;
const picker = $('op-picker');
const drillView = $('op-drill');
const searchInput = $<HTMLInputElement>('op-search');
const courseList = $('op-courses');
const changeBtn = $<HTMLButtonElement>('op-change');
const sideBtns = [...document.querySelectorAll<HTMLButtonElement>('#op-drill [data-side]')];
const progressEl = $('op-progress');
const lineEl = $('op-line');
const statusEl = $('op-status');
const hintBtn = $<HTMLButtonElement>('op-hint');
const nextBtn = $<HTMLButtonElement>('op-next');
const resultsEl = $('op-results');

let progress = restoreProgress(loadJSON<unknown>(PROGRESS_KEY, null));
const folded = new Set<Level>(
  loadJSON<unknown[]>(FOLDED_KEY, []).filter((l): l is Level => LEVEL_ORDER.includes(l as Level)),
);
let courses: Course[] = [];
let book: BookLookup = () => null;
const familyLines = new Map<string, OpeningLine[]>();
const books = new Map<string, BookLookup>();
let course: Course | null = null;
let side: Color = 'w';
let drill: DrillState | null = null;
let caughtUp = false;
let busy = false;
let lastLineId: string | null = null;
let sessionLines = 0;
let active = false;
let loaded: Promise<void> | null = null;

const board = createBoard($('op-board'), (uci) => void onMove(uci));
const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));
const today = () => localDateKey();
const MARK_EMOJI: Record<Mark, string> = { ok: '✅', miss: '❌', hint: '💡' };

function save(): void {
  saveJSON(PROGRESS_KEY, progress);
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
    const list = familyLines.get(l.family);
    if (list) list.push(l);
    else familyLines.set(l.family, [l]);
  }
}

// Scoped to the family: across the whole catalogue every legal first move is "book".
function bookFor(key: string): BookLookup {
  const family = familyOf(key);
  let b = books.get(family);
  if (!b) books.set(family, (b = buildBook(familyLines.get(family) ?? [])));
  return b;
}

// ---------- course picker ----------

function sideFor(key: string): Color {
  return progress.sides[key] ?? defaultSide(key);
}

function renderPicker(): void {
  const query = searchInput.value.trim();
  const t = today();
  let list = searchCourses(courses, query);
  const started = (c: Course) => {
    const cards = cardsFor(progress, sideFor(c.key));
    return c.lines.some((l) => cards[l.id]);
  };
  if (!query) {
    // Without a search, only families plus anything already started, to keep the list short.
    list = list.filter((c) => !c.key.includes(':') || started(c));
  }
  list.sort((a, b) => Number(started(b)) - Number(started(a)) || a.key.localeCompare(b.key));

  courseList.replaceChildren();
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
    p.textContent = 'No openings match.';
    courseList.appendChild(p);
  }
}

function courseItem(c: Course, t: string): HTMLLIElement {
  const s = sideFor(c.key);
  const lines = drillableLines(c, s);
  const p = courseProgress(lines, cardsFor(progress, s), t);
  const li = document.createElement('li');
  const btn = document.createElement('button');
  btn.type = 'button';
  btn.className = `course side-${s}`;
  const meta = [`${lines.length} line${lines.length === 1 ? '' : 's'}`, s === 'w' ? 'as White' : 'as Black'];
  if (p.learned || p.due) meta.push(`${p.learned} learned`);
  if (p.due) meta.push(`${p.due} due`);
  btn.innerHTML = `<span class="course-title">${esc(c.key)}</span><span class="course-meta">${meta.join(' · ')}</span>`;
  if (p.due) btn.classList.add('has-due');
  btn.addEventListener('click', () => openCourse(c.key));
  li.appendChild(btn);
  return li;
}

function showPicker(): void {
  drill = null;
  picker.hidden = false;
  drillView.hidden = true;
  renderPicker();
  searchInput.focus();
}

searchInput.addEventListener('input', renderPicker);

// ---------- drilling ----------

function openCourse(key: string): void {
  const c = courses.find((x) => x.key === key);
  if (!c) {
    showPicker();
    return;
  }
  course = c;
  book = bookFor(key);
  side = sideFor(key);
  progress = { ...progress, lastCourse: key };
  save();
  picker.hidden = true;
  drillView.hidden = false;
  changeBtn.textContent = key;
  lastLineId = null;
  void nextLine(false);
}

function renderSide(): void {
  for (const b of sideBtns) {
    const on = b.dataset.side === side;
    b.setAttribute('aria-checked', String(on));
    b.tabIndex = on ? 0 : -1;
  }
}

function renderProgress(): void {
  if (!course) return;
  const p = courseProgress(drillableLines(course, side), cardsFor(progress, side), today());
  const parts = [LEVEL_LABEL[levelOf(course.key)], `Learned ${p.learned}/${p.total}`];
  if (p.due) parts.push(`${p.due} due`);
  if (p.mastered) parts.push(`${p.mastered} mastered`);
  progressEl.textContent = parts.join(' · ');
}

function currentCard(): Card | undefined {
  return drill ? cardsFor(progress, side)[drill.line.id] : undefined;
}

function renderLine(): void {
  if (!drill) {
    lineEl.textContent = '';
    return;
  }
  const card = currentCard();
  const badge = drill.learn ? 'New' : card ? `Stage ${card.box}/${MAX_BOX}` : '';
  lineEl.innerHTML = `<span class="eco">${esc(drill.line.eco)}</span> ${esc(drill.line.name)}${
    badge ? ` <span class="badge">${badge}</span>` : ''
  }`;
}

function renderBoard(opts: { animate?: UciMove | null; fen?: string; wrong?: UciMove | null } = {}): void {
  board.render({
    fen: opts.fen ?? drill?.fen ?? START_FEN,
    orientation: side,
    interactive: !!drill && !busy && isPlayerTurn(drill) && !opts.fen,
    lastMove: opts.wrong ?? drill?.lastMove ?? null,
    hints: drill ? expectedSquares(drill) : [],
    animate: opts.animate,
    wrong: opts.wrong,
  });
}

function renderControls(): void {
  const playing = !!drill && !drill.complete;
  hintBtn.hidden = !playing || drill!.learn;
  hintBtn.disabled = busy || !drill || !isPlayerTurn(drill) || drill.reveal;
  nextBtn.hidden = playing;
  nextBtn.disabled = busy;
  nextBtn.textContent = caughtUp ? 'Practise anyway' : 'Next line';
}

function render(opts: Parameters<typeof renderBoard>[0] = {}): void {
  renderSide();
  renderProgress();
  renderLine();
  renderBoard(opts);
  renderControls();
}

function yourMoveStatus(): void {
  if (!drill) return;
  if (drill.learn) setStatus('New line — play the highlighted move.');
  else setStatus('Your move.');
}

async function nextLine(ahead: boolean): Promise<void> {
  if (!course || busy) return;
  resultsEl.hidden = true;
  resultsEl.replaceChildren();
  const lines = drillableLines(course, side);
  const pick = pickNextLine(lines, cardsFor(progress, side), today(), { avoid: lastLineId, ahead });
  if (!pick) {
    drill = null;
    caughtUp = lines.length > 0;
    render();
    setStatus(
      lines.length
        ? 'All caught up — nothing due in this opening right now.'
        : `No lines here with a move for ${side === 'w' ? 'White' : 'Black'}. Try the other side.`,
      'good',
    );
    if (!lines.length) nextBtn.hidden = true;
    return;
  }
  caughtUp = false;
  drill = startDrill(pick.line, side, pick.isNew);
  lastLineId = pick.line.id;
  render();
  if (needsReply(drill)) await playReply(false);
  else {
    yourMoveStatus();
    board.focus();
  }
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
  const mistakes = s.marks.filter((m) => m !== 'ok' && m !== 'hint').length;
  const hinted = !s.learn && s.marks.some((m) => m === 'hint');
  const title = r.learned ? 'Line learned' : isPerfect(s) ? 'Perfect' : 'Needs another look';
  setStatus(
    r.learned ? "Learned. You'll be tested on it without hints shortly." : isPerfect(s) ? 'Perfect!' : 'Line complete.',
    r.learned || isPerfect(s) ? 'good' : 'bad',
  );
  const p = courseProgress(drillableLines(course!, side), cardsFor(progress, side), t);
  let summary = 'Perfect';
  if (r.learned) summary = 'New';
  else if (mistakes) summary = `${mistakes} mistake${mistakes === 1 ? '' : 's'}${hinted ? ', hints used' : ''}`;
  else if (hinted) summary = 'Hints used';
  resultsEl.innerHTML = `
    <h2 id="op-results-title">${title}</h2>
    <dl class="breakdown">
      <div><dt>Your moves</dt><dd>${s.marks.map((m) => MARK_EMOJI[m]).join(' ') || '—'}</dd></div>
      <div><dt>Result</dt><dd>${summary}</dd></div>
      <div><dt>Stage</dt><dd>${r.card.box}/${MAX_BOX}</dd></div>
      <div><dt>Next review</dt><dd>${nextReviewText(r.card, t)}</dd></div>
      <div><dt>Course</dt><dd>${p.learned}/${p.total} learned</dd></div>
      <div><dt>Due now</dt><dd>${p.due}</dd></div>
      <div><dt>This session</dt><dd>${sessionLines} line${sessionLines === 1 ? '' : 's'}</dd></div>
      <div><dt>Mastered</dt><dd>${p.mastered}</dd></div>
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

function setSide(next: Color): void {
  if (!course || next === side || busy) return;
  side = next;
  progress = { ...progress, sides: { ...progress.sides, [course.key]: next } };
  save();
  lastLineId = null;
  void nextLine(false);
}

changeBtn.addEventListener('click', () => {
  if (!busy) showPicker();
});
hintBtn.addEventListener('click', onHint);
nextBtn.addEventListener('click', () => void nextLine(caughtUp));
for (const b of sideBtns) {
  b.addEventListener('click', () => setSide(b.dataset.side as Color));
  b.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowLeft' || e.key === 'ArrowRight' || e.key === 'ArrowUp' || e.key === 'ArrowDown') {
      e.preventDefault();
      const other = sideBtns.find((x) => x !== b)!;
      setSide(other.dataset.side as Color);
      other.focus();
    }
  });
}

document.addEventListener('keydown', (e) => {
  if (!active || drillView.hidden || e.ctrlKey || e.metaKey || e.altKey) return;
  if (e.target instanceof HTMLInputElement || e.target instanceof HTMLSelectElement) return;
  if (e.key === 'h' || e.key === 'H') onHint();
  else if ((e.key === 'n' || e.key === 'N') && !nextBtn.hidden && !nextBtn.disabled) void nextLine(caughtUp);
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
  if (progress.lastCourse && courses.some((c) => c.key === progress.lastCourse)) openCourse(progress.lastCourse);
  else showPicker();
}

export function setOpeningsActive(on: boolean): void {
  active = on;
  if (on) loaded ??= start();
}
