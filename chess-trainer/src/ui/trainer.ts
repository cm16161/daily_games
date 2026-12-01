import { localDateKey } from '@shared/date';
import { createRng } from '@shared/prng';
import { loadJSON, saveJSON } from '@shared/storage';
import { addToHistory, makeAttempt, recordOutcome, restorePlayer } from '../logic/player';
import { parseUci, playUci, playerColor } from '../logic/puzzle';
import type { UciMove } from '../logic/puzzle';
import { signed } from '../logic/share';
import {
  canRetry,
  hint,
  hintSquares,
  isPlayerTurn,
  needsReply,
  opponentReply,
  playerMove,
  restorePlay,
  retryPuzzle,
  revealMove,
  startPuzzle,
} from '../logic/state';
import type { PlayState } from '../logic/state';
import type { Attempt, PlayerState } from '../logic/types';
import { createBoard } from './board';
import { puzzleSource } from './data';
import { hideResults, showResults } from './results';

export interface TrainerConfig {
  /** Prefix for element ids; must be unique per trainer on the page. */
  id: string;
  /** Folder under public/ holding the rating-bucketed puzzle set. */
  dataFolder: string;
  storageKeys: { player: string; current: string; filter: string };
  filterLabel: string;
  /** [theme tag, label]; '' means no filter. */
  filters: readonly [string, string][];
  ratingLabel: string;
  /** Title used in copied results, e.g. "Chess Trainer". */
  shareTitle: string;
  helpHtml: string;
}

export interface Trainer {
  setActive(on: boolean): void;
  /** Switches the filter (e.g. from a lesson's "Practise this" button) and loads a matching puzzle. */
  useFilter(value: string): void;
}

const REPLY_DELAY = 450;
const WRONG_DELAY = 650;

interface Current {
  play: PlayState;
  rating: { before: number; delta: number } | null;
  finalized: boolean;
}

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));
const colorName = (c: 'w' | 'b') => (c === 'w' ? 'White' : 'Black');

export function createTrainer(root: HTMLElement, cfg: TrainerConfig): Trainer {
  const p = cfg.id;
  root.classList.add('trainer');
  root.innerHTML = `
    <div class="toolbar">
      <label class="theme">
        <span>${cfg.filterLabel}</span>
        <select id="${p}-filter"></select>
      </label>
      <div class="rating" aria-label="${cfg.ratingLabel}">
        <span id="${p}-rating">1500</span>
        <span id="${p}-rating-delta" class="delta"></span>
      </div>
    </div>
    <p class="streak" id="${p}-streak" aria-label="Solve streak"></p>
    <details class="help">
      <summary>How to play</summary>
      ${cfg.helpHtml}
      <p class="keys">
        Drag or tap a piece, then tap where it goes. Keyboard: arrows move around the board,
        <kbd>Enter</kbd> picks up and drops, <kbd>Esc</kbd> cancels, <kbd>H</kbd> hint,
        <kbd>R</kbd> retry from the start, <kbd>N</kbd> next puzzle.
      </p>
    </details>
    <p class="status" id="${p}-status" role="status" aria-live="polite">Loading puzzles…</p>
    <div class="board" id="${p}-board"></div>
    <div class="controls">
      <button type="button" class="btn secondary" id="${p}-retry">Retry</button>
      <button type="button" class="btn secondary" id="${p}-hint">Hint</button>
      <button type="button" class="btn secondary" id="${p}-solution">Solution</button>
      <button type="button" class="btn primary" id="${p}-next">Next puzzle</button>
    </div>
    <section class="results" id="${p}-results" hidden aria-labelledby="${p}-results-title"></section>`;

  const $ = <T extends HTMLElement>(id: string) => root.querySelector<T>(`#${p}-${id}`)!;
  const statusEl = $('status');
  const resultsEl = $('results');
  const retryBtn = $<HTMLButtonElement>('retry');
  const hintBtn = $<HTMLButtonElement>('hint');
  const solutionBtn = $<HTMLButtonElement>('solution');
  const nextBtn = $<HTMLButtonElement>('next');
  const filterSel = $<HTMLSelectElement>('filter');
  const findPuzzle = puzzleSource(cfg.dataFolder);
  const keys = cfg.storageKeys;
  const resultOpts = { title: cfg.shareTitle, idPrefix: p };

  let player: PlayerState = restorePlayer(loadJSON<unknown>(keys.player, null));
  let current: Current | null = null;
  let filter: string | null = loadJSON<string | null>(keys.filter, null) || null;
  if (filter && !cfg.filters.some(([v]) => v === filter)) filter = null;
  let busy = false;
  let loading = false;
  let active = false;
  let started = false;
  let freshOnStart = false;
  const session: Attempt[] = [];
  const rng = createRng(`${Date.now()}:${Math.random()}`);

  const board = createBoard($('board'), (uci) => void onPlayerMove(uci));

  function persist(): void {
    saveJSON(keys.player, player);
    saveJSON(keys.current, current);
  }

  function restoreCurrent(): Current | null {
    const raw = loadJSON<{ play?: unknown; rating?: Current['rating']; finalized?: boolean } | null>(keys.current, null);
    const play = restorePlay(raw?.play);
    return play ? { play, rating: raw?.rating ?? null, finalized: !!raw?.finalized } : null;
  }

  function setStatus(text: string, tone: 'info' | 'good' | 'bad' = 'info'): void {
    statusEl.textContent = text;
    statusEl.dataset.tone = tone;
  }

  function defaultStatus(s: PlayState): void {
    const you = colorName(playerColor(s.puzzle));
    if (s.complete && s.retries > 0) {
      setStatus('Solved on retry. Your first attempt still counts for rating.', 'good');
    } else if (s.complete) {
      const solved = s.outcome === 'solved';
      setStatus(solved ? 'Solved! Well played.' : 'Puzzle complete — counted as failed.', solved ? 'good' : 'bad');
    } else if (s.ply === 1 && s.outcome == null) {
      setStatus(`${you} to move. Find the best move.`);
    } else {
      setStatus(`${you} to move.`);
    }
  }

  function renderBoard(opts: { animate?: UciMove | null; fen?: string; wrong?: UciMove | null } = {}): void {
    if (!current) return;
    const s = current.play;
    board.render({
      fen: opts.fen ?? s.fen,
      orientation: playerColor(s.puzzle),
      interactive: !busy && isPlayerTurn(s) && !opts.fen,
      lastMove: opts.wrong ?? s.lastMove,
      hints: hintSquares(s),
      animate: opts.animate,
      wrong: opts.wrong,
    });
  }

  function renderChrome(): void {
    $('rating').textContent = String(player.rating);
    const deltaEl = $('rating-delta');
    const r = current?.rating;
    deltaEl.textContent = r ? signed(r.delta) : '';
    deltaEl.className = `delta ${r && r.delta < 0 ? 'down' : 'up'}`;
    $('streak').textContent = player.solveStreak > 1 ? `🔥 ${player.solveStreak} in a row` : '';

    const s = current?.play;
    const playing = !!s && !s.complete;
    hintBtn.hidden = solutionBtn.hidden = !playing;
    retryBtn.hidden = !s || !canRetry(s);
    retryBtn.disabled = busy;
    hintBtn.disabled = busy || !s || !isPlayerTurn(s) || s.hintLevel === 2;
    solutionBtn.disabled = busy || !s || !isPlayerTurn(s);
    nextBtn.hidden = !!s && s.outcome == null;
    nextBtn.disabled = busy || loading;
    nextBtn.textContent = !current ? 'Reload' : playing ? 'Next' : 'Next puzzle';
  }

  function render(opts: Parameters<typeof renderBoard>[0] = {}): void {
    renderBoard(opts);
    renderChrome();
  }

  /** Applies rating and history side effects the first time a puzzle is decided/completed. */
  function commit(next: PlayState): void {
    if (!current) return;
    const wasDecided = current.play.outcome != null;
    current.play = next;
    if (!wasDecided && next.outcome) {
      const r = recordOutcome(player, next.puzzle, next.outcome, localDateKey());
      player = r.player;
      current.rating = { before: r.ratingBefore, delta: r.delta };
    }
    if (next.complete) {
      finalize();
      showFinished();
    }
    persist();
  }

  function showFinished(): void {
    if (!current) return;
    const id = current.play.puzzle.id;
    const attempt = [...player.history].reverse().find((a) => a.puzzleId === id);
    if (attempt) showResults(resultsEl, attempt, player, session, localDateKey(), resultOpts);
  }

  function finalize(): void {
    if (!current || current.finalized || !current.rating) return;
    const attempt = makeAttempt(current.play, current.rating, localDateKey(), Date.now());
    player = addToHistory(player, attempt);
    session.push(attempt);
    current.finalized = true;
  }

  function onRetry(): void {
    if (!current || busy || !canRetry(current.play)) return;
    // Record the first attempt (with its real marks) before the board is wiped.
    if (current.play.outcome) finalize();
    current.play = retryPuzzle(current.play, Date.now());
    persist();
    hideResults(resultsEl);
    render({ animate: current.play.lastMove });
    if (current.play.outcome) setStatus('Back to the start. Rating already counted — this one is practice.');
    else defaultStatus(current.play);
    board.focus();
  }

  async function playReply(): Promise<void> {
    if (!current || !needsReply(current.play)) return;
    busy = true;
    render();
    await sleep(REPLY_DELAY);
    const before = current.play;
    const san = playUci(before.fen, before.puzzle.moves[before.ply])?.san ?? '';
    commit(opponentReply(before));
    busy = false;
    render({ animate: current.play.lastMove });
    setStatus(`Opponent played ${san}. Your move.`);
    board.focus();
  }

  async function onPlayerMove(uci: string): Promise<void> {
    if (!current || busy) return;
    const before = current.play;
    const { state, check } = playerMove(before, uci, Date.now());
    if (check === 'illegal') return;

    if (check === 'wrong') {
      const wrongFen = playUci(before.fen, uci)!.fen;
      commit(state);
      busy = true;
      render({ fen: wrongFen, animate: parseUci(uci), wrong: parseUci(uci) });
      setStatus('Not the best move. Try again.', 'bad');
      await sleep(WRONG_DELAY);
      busy = false;
      render();
      board.focus();
      return;
    }

    commit(state);
    render({ animate: parseUci(uci) });
    if (state.complete) {
      defaultStatus(state);
      if (!resultsEl.hidden) nextBtn.focus();
      return;
    }
    setStatus(check === 'alt-mate' ? 'Checkmate!' : 'Correct! Keep going.', 'good');
    await playReply();
  }

  function onHint(): void {
    if (!current || busy || !isPlayerTurn(current.play)) return;
    commit(hint(current.play, Date.now()));
    render();
    setStatus(
      current.play.hintLevel === 1 ? 'Hint: move the highlighted piece.' : 'Hint: move it to the highlighted square.',
    );
    board.focus();
  }

  async function onSolution(): Promise<void> {
    if (!current || busy) return;
    busy = true;
    setStatus('Showing the solution…');
    while (current && !current.play.complete) {
      if (isPlayerTurn(current.play)) {
        const uci = current.play.puzzle.moves[current.play.ply];
        commit(revealMove(current.play, Date.now()));
        render({ animate: parseUci(uci) });
      } else if (needsReply(current.play)) {
        commit(opponentReply(current.play));
        render({ animate: current.play.lastMove });
      }
      await sleep(REPLY_DELAY + 150);
    }
    busy = false;
    render();
    if (current) defaultStatus(current.play);
    nextBtn.focus();
  }

  async function loadNext(): Promise<void> {
    if (loading) return;
    if (current?.play.outcome && !current.finalized) finalize();
    loading = true;
    renderChrome();
    setStatus('Loading puzzle…');
    try {
      const puzzle = await findPuzzle(player.rating, filter, new Set(player.seen), rng);
      if (!puzzle) throw new Error('no puzzles');
      current = { play: startPuzzle(puzzle, Date.now()), rating: null, finalized: false };
      persist();
      hideResults(resultsEl);
      loading = false;
      render({ animate: current.play.lastMove });
      defaultStatus(current.play);
      board.focus();
    } catch {
      loading = false;
      renderChrome();
      setStatus("Couldn't load puzzles. Check your connection and try again.", 'bad');
    }
  }

  function untouched(c: Current | null): boolean {
    return !!c && c.play.ply === 1 && c.play.outcome == null;
  }

  function applyFilter(value: string): void {
    filter = value || null;
    filterSel.value = value;
    saveJSON(keys.filter, filter);
    if (!started) {
      freshOnStart = true;
      return;
    }
    if (!current || untouched(current) || current.play.complete) void loadNext();
    else setStatus(`${cfg.filterLabel} applies from the next puzzle.`);
  }

  for (const [value, label] of cfg.filters) filterSel.add(new Option(label, value, false, value === (filter ?? '')));
  filterSel.addEventListener('change', () => applyFilter(filterSel.value));

  retryBtn.addEventListener('click', onRetry);
  hintBtn.addEventListener('click', onHint);
  solutionBtn.addEventListener('click', () => void onSolution());
  nextBtn.addEventListener('click', () => void loadNext());

  document.addEventListener('keydown', (e) => {
    if (!active || e.ctrlKey || e.metaKey || e.altKey) return;
    if (e.target instanceof HTMLSelectElement || e.target instanceof HTMLInputElement) return;
    if (e.key === 'h' || e.key === 'H') onHint();
    else if (e.key === 'r' || e.key === 'R') onRetry();
    else if ((e.key === 'n' || e.key === 'N') && !nextBtn.hidden && !nextBtn.disabled) void loadNext();
  });

  function start(): void {
    current = restoreCurrent();
    if (!current || (freshOnStart && (untouched(current) || current.play.complete))) {
      renderChrome();
      void loadNext();
      return;
    }
    const s = current.play;
    render();
    defaultStatus(s);
    if (s.complete) showFinished();
    else if (needsReply(s)) void playReply();
  }

  return {
    setActive(on) {
      active = on;
      if (on && !started) {
        started = true;
        start();
      }
    },
    useFilter(value) {
      applyFilter(value);
    },
  };
}
