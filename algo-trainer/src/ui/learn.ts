import { loadJSON, saveJSON } from '@shared/storage';
import { PATTERNS, PROBLEMS, PROBLEM_BY_ID, BY_PATTERN } from '../content/index';
import { complexityOf, optimal } from '../logic/cards';
import { dueCount, groupProgress, learnProblem, problemStatus } from '../logic/progress';
import type { Problem } from '../logic/types';
import { codeBlock } from './code';
import { createSegmented } from './segmented';
import { getProgress, navigate, onProgress, today, updateProgress } from './store';
import { difficultyBadge, esc, prose } from './text';

type Filter = 'all' | 'blind75' | 'new';
const UI_KEY = 'algo-trainer:v1:learn-ui';

const $ = <T extends HTMLElement>(id: string) => document.getElementById(id) as T;
const listView = $('ln-list');
const lessonView = $('ln-lesson');
const searchInput = $<HTMLInputElement>('ln-search');
const groupsEl = $('ln-groups');
const backBtn = $<HTMLButtonElement>('ln-back');
const headEl = $('ln-head');
const stepsEl = $('ln-steps');
const bodyEl = $('ln-body');
const prevBtn = $<HTMLButtonElement>('ln-prev');
const nextBtn = $<HTMLButtonElement>('ln-next');

const PATTERN_NAME = new Map(PATTERNS.map((p) => [p.id, p.name]));

const saved = loadJSON<{ filter?: Filter; folded?: string[]; open?: string | null; step?: number }>(UI_KEY, {});
let filter: Filter = saved.filter === 'blind75' || saved.filter === 'new' ? saved.filter : 'all';
const folded = new Set<string>(Array.isArray(saved.folded) ? saved.folded : PATTERNS.slice(1).map((p) => p.id));
let current: Problem | null = (saved.open && PROBLEM_BY_ID.get(saved.open)) || null;
let step = typeof saved.step === 'number' ? saved.step : 0;
let active = false;

function persist(): void {
  saveJSON(UI_KEY, { filter, folded: [...folded], open: current?.id ?? null, step });
}

createSegmented<Filter>(
  $('ln-filter'),
  'Filter problems',
  [
    { value: 'all', label: 'All 150' },
    { value: 'blind75', label: 'Blind 75' },
    { value: 'new', label: 'Not learned' },
  ],
  filter,
  (v) => {
    filter = v;
    persist();
    renderList();
  },
);

function matches(p: Problem, q: string): boolean {
  if (filter === 'blind75' && !p.blind75) return false;
  if (filter === 'new' && problemStatus(getProgress(), p.id) !== 'new') return false;
  if (!q) return true;
  const hay = `${p.num} ${p.title} ${PATTERN_NAME.get(p.pattern)}`.toLowerCase();
  return q.split(/\s+/).every((w) => hay.includes(w));
}

function statusBadge(p: Problem): string {
  const prog = getProgress();
  const s = problemStatus(prog, p.id);
  if (s === 'new') return '';
  const due = dueCount(prog, p.id, today());
  if (due) return `<span class="badge due">${due} due</span>`;
  return s === 'mastered' ? '<span class="badge mastered">Mastered</span>' : '<span class="badge">Learning</span>';
}

function renderList(): void {
  const q = searchInput.value.trim().toLowerCase();
  const prog = getProgress();
  const t = today();
  const parts: string[] = [];
  for (const pat of PATTERNS) {
    const all = BY_PATTERN[pat.id];
    const shown = all.filter((p) => matches(p, q));
    if (shown.length === 0) continue;
    const g = groupProgress(prog, all, t);
    const open = q !== '' || !folded.has(pat.id);
    parts.push(`
      <details class="course-group" data-pattern="${pat.id}" ${open ? 'open' : ''}>
        <summary><h2>${esc(pat.name)} <span>· ${g.learned}/${g.total}${g.due ? ` · ${g.due} due` : ''}</span></h2></summary>
        <p class="blurb">${prose(pat.blurb)}</p>
        <ul class="courses">
          ${shown
            .map(
              (p) => `<li><button type="button" class="course status-${problemStatus(prog, p.id)}" data-id="${p.id}">
                <span class="course-title">${esc(p.title)} ${statusBadge(p)}</span>
                <span class="course-meta">#${p.num} · ${difficultyBadge(p.difficulty)}${p.blind75 ? ' · Blind 75' : ''}</span>
              </button></li>`,
            )
            .join('')}
        </ul>
      </details>`);
  }
  groupsEl.innerHTML = parts.join('') || '<p class="note">No problems match.</p>';
}

groupsEl.addEventListener('click', (e) => {
  const btn = (e.target as HTMLElement).closest<HTMLButtonElement>('button[data-id]');
  if (btn) openLesson(PROBLEM_BY_ID.get(btn.dataset.id!)!);
});

groupsEl.addEventListener(
  'toggle',
  (e) => {
    const d = e.target as HTMLDetailsElement;
    if (!d.dataset.pattern || searchInput.value.trim()) return;
    if (d.open) folded.delete(d.dataset.pattern);
    else folded.add(d.dataset.pattern);
    persist();
  },
  true,
);

searchInput.addEventListener('input', renderList);

interface Step {
  label: string;
  html: () => string;
}

function complexityChips(time: string, space: string): string {
  return `<p class="chips"><span class="chip">Time ${esc(time)}</span><span class="chip">Space ${esc(space)}</span></p>`;
}

function stepsFor(p: Problem): Step[] {
  const n = p.solutions.length;
  return [
    {
      label: 'Problem',
      html: () => `
        <h3>The problem</h3>
        <p>${prose(p.summary)}</p>
        <h3>Concept</h3>
        <p>${prose(p.concept)}</p>
        <p class="note">Before moving on, think about how you would solve it.</p>`,
    },
    {
      label: 'Intuition',
      html: () => `
        <h3>Intuition</h3>
        <p>${prose(p.intuition)}</p>
        <p class="note">${n} approaches follow, from brute force to optimal.</p>`,
    },
    ...p.solutions.map((s, i) => ({
      label: s.title,
      html: () => `
        <h3><span class="step-no">Approach ${i + 1}${i === n - 1 ? ' · optimal' : ''}</span> ${esc(s.title)}</h3>
        <p>${prose(s.idea)}</p>
        ${codeBlock(s.code, `${s.title} solution in C++`)}
        ${complexityChips(s.time, s.space)}`,
    })),
    {
      label: 'Recap',
      html: () => {
        const opt = optimal(p);
        const learned = problemStatus(getProgress(), p.id) !== 'new';
        return `
          <h3>Recap</h3>
          <dl class="recap">
            <div><dt>Technique</dt><dd>${prose(p.technique)}</dd></div>
            <div><dt>Optimal</dt><dd>${esc(complexityOf(opt))}</dd></div>
          </dl>
          <table class="approaches">
            <thead><tr><th scope="col">Approach</th><th scope="col">Time</th><th scope="col">Space</th></tr></thead>
            <tbody>${p.solutions
              .map((s) => `<tr><td>${esc(s.title)}</td><td>${esc(s.time)}</td><td>${esc(s.space)}</td></tr>`)
              .join('')}</tbody>
          </table>
          <p class="note">${
            learned
              ? 'This problem is in your practice deck.'
              : 'Add it to practice to start reviewing its four cards.'
          }</p>
          ${learned ? '<p><button type="button" class="link" data-practise>Go to Practice →</button></p>' : ''}`;
      },
    },
  ];
}

function nextProblem(p: Problem): Problem | null {
  const i = PROBLEMS.indexOf(p);
  const prog = getProgress();
  const after = [...PROBLEMS.slice(i + 1), ...PROBLEMS.slice(0, i)];
  return after.find((x) => problemStatus(prog, x.id) === 'new') ?? PROBLEMS[i + 1] ?? null;
}

function openLesson(p: Problem, at = 0): void {
  current = p;
  step = at;
  persist();
  renderLesson();
  listView.hidden = true;
  lessonView.hidden = false;
  window.scrollTo({ top: 0 });
  headEl.querySelector<HTMLElement>('h2')?.focus({ preventScroll: true });
}

function closeLesson(): void {
  const id = current?.id;
  current = null;
  persist();
  lessonView.hidden = true;
  listView.hidden = false;
  renderList();
  if (id) groupsEl.querySelector<HTMLButtonElement>(`button[data-id="${id}"]`)?.focus();
}

function renderLesson(): void {
  const p = current;
  if (!p) return;
  const steps = stepsFor(p);
  step = Math.max(0, Math.min(step, steps.length - 1));
  backBtn.textContent = `← ${PATTERN_NAME.get(p.pattern)}`;
  headEl.innerHTML = `
    <h2 tabindex="-1">${esc(p.title)}</h2>
    <p class="course-meta">#${p.num} · ${difficultyBadge(p.difficulty)}${p.blind75 ? ' · Blind 75' : ''} ·
      <a href="${esc(p.url)}" target="_blank" rel="noopener">Open on LeetCode ↗</a></p>`;
  stepsEl.innerHTML = steps
    .map(
      (s, i) =>
        `<li ${i === step ? 'aria-current="step"' : ''} class="${i < step ? 'done' : ''}">
          <button type="button" data-step="${i}" title="${esc(s.label)}"><span class="dot">${i + 1}</span><span class="lbl">${esc(s.label)}</span></button>
        </li>`,
    )
    .join('');
  bodyEl.innerHTML = steps[step].html();
  prevBtn.disabled = step === 0;
  const last = step === steps.length - 1;
  const learned = problemStatus(getProgress(), p.id) !== 'new';
  nextBtn.textContent = !last ? 'Next' : learned ? 'Next problem' : 'Add to practice';
  persist();
}

function goStep(i: number): void {
  step = i;
  renderLesson();
}

stepsEl.addEventListener('click', (e) => {
  const b = (e.target as HTMLElement).closest<HTMLButtonElement>('button[data-step]');
  if (b) goStep(Number(b.dataset.step));
});

bodyEl.addEventListener('click', (e) => {
  if ((e.target as HTMLElement).closest('[data-practise]')) navigate('practice');
});

backBtn.addEventListener('click', closeLesson);
prevBtn.addEventListener('click', () => goStep(step - 1));
nextBtn.addEventListener('click', () => {
  const p = current;
  if (!p) return;
  const lastStep = stepsFor(p).length - 1;
  if (step < lastStep) return goStep(step + 1);
  if (problemStatus(getProgress(), p.id) === 'new') {
    updateProgress((prog) => learnProblem(prog, p.id, today()));
    renderLesson();
    nextBtn.focus();
    return;
  }
  const next = nextProblem(p);
  if (next) openLesson(next);
  else closeLesson();
});

document.addEventListener('keydown', (e) => {
  if (!active || lessonView.hidden || e.altKey || e.ctrlKey || e.metaKey) return;
  const el = e.target as HTMLElement;
  if (el.closest('input, textarea, select, [role="tab"], [role="radio"]')) return;
  if (e.key === 'ArrowRight' && !nextBtn.disabled && step < stepsFor(current!).length - 1) goStep(step + 1);
  else if (e.key === 'ArrowLeft' && step > 0) goStep(step - 1);
  else if (e.key === 'Escape') closeLesson();
});

onProgress(() => {
  if (!lessonView.hidden) renderLesson();
  else renderList();
});

export function setLearnActive(on: boolean): void {
  active = on;
  if (!on) return;
  if (current) {
    renderLesson();
    listView.hidden = true;
    lessonView.hidden = false;
  } else {
    renderList();
    listView.hidden = false;
    lessonView.hidden = true;
  }
}

