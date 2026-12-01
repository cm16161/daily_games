import { copyText } from '@shared/clipboard';
import { dayDiff } from '@shared/date';
import { loadJSON, saveJSON } from '@shared/storage';
import { currentStreak } from '@shared/streak';
import { BY_PATTERN, PATTERNS, PROBLEMS, PROBLEM_BY_ID } from '../content/index';
import { buildCard, complexityOf, optimal, parseCardId } from '../logic/cards';
import type { ChoiceCard, PracticeCard } from '../logic/cards';
import { groupProgress, recordReview } from '../logic/progress';
import { candidates, dueTotal, pickNext, sessionScore } from '../logic/session';
import { shareText } from '../logic/share';
import { gradeChoice, newCard, reviewCard } from '../logic/srs';
import { GRADES } from '../logic/types';
import type { CardKind, Grade, PatternId, Problem } from '../logic/types';
import { codeBlock } from './code';
import { getProgress, navigate, onProgress, today, updateProgress } from './store';
import { difficultyBadge, esc, inDays, plural, prose } from './text';

type Scope = 'all' | PatternId;
const UI_KEY = 'algo-trainer:v1:practice-ui';

const KIND_LABEL: Record<CardKind, string> = {
  technique: 'Technique',
  complexity: 'Complexity',
  keyline: 'Key line',
  recall: 'Recall',
};
const GRADE_LABEL: Record<Grade, string> = { again: 'Again', hard: 'Hard', good: 'Good', easy: 'Easy' };

const $ = <T extends HTMLElement>(id: string) => document.getElementById(id) as T;
const scopeSel = $<HTMLSelectElement>('pr-scope');
const progressEl = $('pr-progress');
const cardEl = $('pr-card');
const controlsEl = $('pr-controls');
const resultsEl = $('pr-results');

const PATTERN_NAME = new Map(PATTERNS.map((p) => [p.id, p.name]));

let scope: Scope = loadJSON<{ scope?: string }>(UI_KEY, {}).scope as Scope;
if (scope !== 'all' && !PATTERN_NAME.has(scope)) scope = 'all';

let active = false;
let ahead = false;
let card: PracticeCard | null = null;
let chosen: number | null = null;
let revealed = false;
let graded = false;
let showSummary = false;
let notes = '';
const recent: string[] = [];

function scopeProblems(): readonly Problem[] {
  return scope === 'all' ? PROBLEMS : BY_PATTERN[scope];
}

function renderScope(): void {
  const prog = getProgress();
  const t = today();
  const all = groupProgress(prog, PROBLEMS, t);
  const opts = [`<option value="all">All learned problems (${all.due} due)</option>`];
  for (const pat of PATTERNS) {
    const g = groupProgress(prog, BY_PATTERN[pat.id], t);
    if (g.learned === 0 && scope !== pat.id) continue;
    opts.push(`<option value="${pat.id}">${esc(pat.name)} (${g.due} due)</option>`);
  }
  scopeSel.innerHTML = opts.join('');
  scopeSel.value = scope;
}

scopeSel.addEventListener('change', () => {
  scope = scopeSel.value as Scope;
  saveJSON(UI_KEY, { scope });
  ahead = false;
  card = null;
  render();
});

function pick(avoidProblem: string | null): PracticeCard | null {
  const next = pickNext(candidates(getProgress(), scopeProblems()), today(), { avoidProblem, ahead, recent });
  if (!next) return null;
  const parsed = parseCardId(next.id)!;
  return buildCard(PROBLEM_BY_ID.get(parsed.problemId)!, parsed.kind, next.card.reps);
}

function advance(): void {
  const prev = card?.problem.id ?? null;
  card = pick(prev);
  chosen = null;
  revealed = false;
  graded = false;
  notes = '';
  render();
  cardEl.querySelector<HTMLElement>('.options button, textarea')?.focus({ preventScroll: true });
}

function grade(g: Grade): void {
  if (!card || graded) return;
  graded = true;
  const id = card.id;
  recent.push(id);
  updateProgress((p) => recordReview(p, id, g, today()));
}

function choose(i: number): void {
  if (!card || card.kind === 'recall' || chosen !== null) return;
  chosen = i;
  grade(gradeChoice(i === card.answer));
  controlsEl.querySelector<HTMLButtonElement>('[data-next]')?.focus();
}

function reveal(): void {
  if (!card || card.kind !== 'recall' || revealed) return;
  const ta = cardEl.querySelector<HTMLTextAreaElement>('textarea');
  if (ta) notes = ta.value;
  revealed = true;
  render();
  controlsEl.querySelector<HTMLButtonElement>('[data-grade="good"]')?.focus({ preventScroll: true });
}

function cardHead(c: PracticeCard): string {
  const p = c.problem;
  return `
    <div class="card-head">
      <span class="kind kind-${c.kind}">${KIND_LABEL[c.kind]}</span>
      <h2>${esc(p.title)}</h2>
      <p class="course-meta">${esc(PATTERN_NAME.get(p.pattern)!)} · ${difficultyBadge(p.difficulty)}</p>
    </div>
    <details class="summary" ${c.kind === 'keyline' ? '' : 'open'}>
      <summary>Problem</summary>
      <p>${prose(p.summary)}</p>
    </details>`;
}

function choiceHtml(c: ChoiceCard): string {
  const done = chosen !== null;
  const options = c.options
    .map((o, i) => {
      const state = !done ? '' : i === c.answer ? 'right' : i === chosen ? 'wrong' : '';
      const body = c.kind === 'keyline' ? `<code>${esc(o)}</code>` : prose(o);
      return `<li><button type="button" class="option ${state}" data-option="${i}" ${done ? 'disabled' : ''}
        ${state ? `aria-label="${state === 'right' ? 'Correct answer' : 'Your answer, incorrect'}: ${esc(o)}"` : ''}>
        <kbd>${i + 1}</kbd><span>${body}</span></button></li>`;
    })
    .join('');
  let feedback = '';
  if (done) {
    const ok = chosen === c.answer;
    feedback = `<div class="feedback ${ok ? 'good' : 'bad'}" role="status">
      <p class="verdict">${ok ? 'Correct.' : 'Not quite.'}</p>
      <p>${prose(c.explain)}</p>
      ${c.kind === 'keyline' ? `<details><summary>Full optimal solution</summary>${codeBlock(optimal(c.problem).code)}</details>` : ''}
    </div>`;
  }
  return `
    ${cardHead(c)}
    <p class="prompt">${esc(c.prompt)}</p>
    ${c.code ? codeBlock(c.code, 'Optimal solution with one line missing') : ''}
    <ol class="options">${options}</ol>
    ${feedback}`;
}

function recallHtml(c: PracticeCard): string {
  const p = c.problem;
  const opt = optimal(p);
  const answer = revealed
    ? `<div class="answer">
        ${notes.trim() ? `<h3>Your notes</h3><p class="notes">${esc(notes)}</p>` : ''}
        <h3>Intuition</h3>
        <p>${prose(p.intuition)}</p>
        <dl class="recap">
          <div><dt>Technique</dt><dd>${prose(p.technique)}</dd></div>
          <div><dt>Complexity</dt><dd>${esc(complexityOf(opt))}</dd></div>
        </dl>
        <h3>${esc(opt.title)}</h3>
        ${codeBlock(opt.code, 'Optimal solution in C++')}
        <p class="note">How well did you recall it?</p>
      </div>`
    : `<label class="recall-input">
        <span>Sketch the optimal approach: the key idea, the data structure, the complexity, even code.</span>
        <textarea rows="5" placeholder="Optional; write it out before revealing (Ctrl+Enter reveals).">${esc(notes)}</textarea>
      </label>`;
  return `${cardHead(c)}<p class="prompt">How do you solve it optimally?</p>${answer}`;
}

function gradeButtons(): string {
  const c = card!;
  const t = today();
  const prev = getProgress().cards[c.id] ?? newCard(t);
  return GRADES.map((g, i) => {
    const days = dayDiff(t, reviewCard(prev, g, t).due);
    return `<button type="button" class="btn grade grade-${g}" data-grade="${g}">
      <span>${GRADE_LABEL[g]}</span><small><kbd>${i + 1}</kbd> ${inDays(days)}</small></button>`;
  }).join('');
}

function render(): void {
  if (!active) return;
  renderScope();
  const prog = getProgress();
  const t = today();
  const pool = candidates(prog, scopeProblems());
  const due = dueTotal(pool, t);
  const learned = PROBLEMS.filter((p) => prog.learned[p.id]).length;
  const doneToday = prog.today.date === t ? prog.today.results.length : 0;
  progressEl.textContent = `${plural(due, 'card')} due · ${doneToday} reviewed today${ahead ? ' · practising ahead' : ''}`;

  if (!card && !showSummary) card = pick(null);
  renderResults(learned);

  if (showSummary) {
    cardEl.innerHTML = '';
    controlsEl.innerHTML = `<button type="button" class="btn primary" data-resume>Keep practising</button>`;
    return;
  }

  if (!card) {
    if (pool.length === 0) {
      cardEl.innerHTML = `<div class="empty"><p><b>Nothing to practise yet.</b></p>
        <p>Finish a lesson in <b>Learn</b> to add its cards here${scope === 'all' ? '' : ', or switch to all problems'}.</p></div>`;
      controlsEl.innerHTML = `<button type="button" class="btn primary" data-learn>Go to Learn</button>`;
    } else {
      cardEl.innerHTML = `<div class="empty"><p><b>All caught up.</b> 🎉</p>
        <p>No cards are due${scope === 'all' ? '' : ' in this pattern'}. Learn something new, or review cards before they're due.</p></div>`;
      controlsEl.innerHTML = `
        <button type="button" class="btn secondary" data-learn>Learn new</button>
        <button type="button" class="btn primary" data-ahead>Practise ahead</button>`;
    }
    return;
  }

  cardEl.innerHTML = card.kind === 'recall' ? recallHtml(card) : choiceHtml(card as ChoiceCard);
  const finish = doneToday ? `<button type="button" class="btn secondary" data-finish>Finish</button>` : '';
  if (card.kind === 'recall') {
    controlsEl.innerHTML = revealed
      ? `<div class="grades">${gradeButtons()}</div>`
      : `${finish}<button type="button" class="btn primary" data-reveal>Reveal <kbd>Space</kbd></button>`;
  } else {
    controlsEl.innerHTML =
      chosen === null ? finish : `${finish}<button type="button" class="btn primary" data-next>Next card <kbd>N</kbd></button>`;
  }
}

function renderResults(learned: number): void {
  const prog = getProgress();
  const t = today();
  const results = prog.today.date === t ? prog.today.results : [];
  const finishedQueue = !card && results.length > 0;
  if (!showSummary && !finishedQueue) {
    resultsEl.hidden = true;
    return;
  }
  const s = sessionScore(results);
  const streak = currentStreak(prog.stats, t);
  resultsEl.innerHTML = `
    <h2 id="pr-results-title">Today</h2>
    <dl class="breakdown">
      <div><dt>Cards reviewed</dt><dd>${s.total}</dd></div>
      <div><dt>Correct</dt><dd>${s.correct} <small>(${s.pct}%)</small></dd></div>
      <div><dt>Again / Hard</dt><dd>${s.byGrade.again} / ${s.byGrade.hard}</dd></div>
      <div><dt>Good / Easy</dt><dd>${s.byGrade.good} / ${s.byGrade.easy}</dd></div>
      <div><dt>Problems learned</dt><dd>${learned}/${PROBLEMS.length}</dd></div>
      <div><dt>Days in a row</dt><dd>${streak} <small>(best ${prog.stats.maxStreak})</small></dd></div>
      <div><dt>Best day</dt><dd>${plural(prog.bestDay, 'correct card')}</dd></div>
    </dl>
    <div class="share">
      <button type="button" class="btn secondary" data-copy>Copy result</button>
    </div>
    <p class="copied" role="status" aria-live="polite"></p>`;
  resultsEl.hidden = false;
}

resultsEl.addEventListener('click', async (e) => {
  if (!(e.target as HTMLElement).closest('[data-copy]')) return;
  const prog = getProgress();
  const t = today();
  const results = prog.today.date === t ? prog.today.results : [];
  const learned = PROBLEMS.filter((p) => prog.learned[p.id]).length;
  const ok = await copyText(shareText(results, learned, PROBLEMS.length, currentStreak(prog.stats, t)));
  resultsEl.querySelector('.copied')!.textContent = ok ? 'Copied to clipboard.' : 'Copy failed. Select and copy manually.';
});

cardEl.addEventListener('click', (e) => {
  const b = (e.target as HTMLElement).closest<HTMLButtonElement>('[data-option]');
  if (b) choose(Number(b.dataset.option));
});

cardEl.addEventListener('input', (e) => {
  if ((e.target as HTMLElement).matches('textarea')) notes = (e.target as HTMLTextAreaElement).value;
});

controlsEl.addEventListener('click', (e) => {
  const b = (e.target as HTMLElement).closest<HTMLButtonElement>('button');
  if (!b) return;
  if (b.dataset.grade) {
    grade(b.dataset.grade as Grade);
    advance();
  } else if ('next' in b.dataset) advance();
  else if ('reveal' in b.dataset) reveal();
  else if ('ahead' in b.dataset) {
    ahead = true;
    advance();
  } else if ('learn' in b.dataset) navigate('learn');
  else if ('finish' in b.dataset) {
    showSummary = true;
    render();
    resultsEl.querySelector<HTMLButtonElement>('[data-copy]')?.focus();
  } else if ('resume' in b.dataset) {
    showSummary = false;
    if (chosen !== null || graded) card = null;
    render();
  }
});

document.addEventListener('keydown', (e) => {
  if (!active || !card || showSummary) return;
  const el = e.target as HTMLElement;
  if (el.closest('textarea')) {
    if (e.key === 'Escape') (el as HTMLTextAreaElement).blur();
    else if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) {
      e.preventDefault();
      reveal();
    }
    return;
  }
  if (e.altKey || e.ctrlKey || e.metaKey || el.closest('input, select')) return;
  const n = Number(e.key);
  if (n >= 1 && n <= 4) {
    e.preventDefault();
    if (card.kind !== 'recall') choose(n - 1);
    else if (revealed) {
      grade(GRADES[n - 1]);
      advance();
    }
  } else if (e.key === ' ' && card.kind === 'recall' && !revealed && !el.closest('button, summary, a')) {
    e.preventDefault();
    reveal();
  } else if ((e.key === 'n' || e.key === 'N') && card.kind !== 'recall' && chosen !== null) {
    e.preventDefault();
    advance();
  }
});

onProgress(render);

export function setPracticeActive(on: boolean): void {
  active = on;
  if (!on) {
    ahead = false;
    showSummary = false;
    return;
  }
  if (card && graded) card = null;
  render();
}

export function setPracticeScope(s: Scope): void {
  scope = s;
  saveJSON(UI_KEY, { scope });
  card = null;
}
