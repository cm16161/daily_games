import { copyText } from '@shared/clipboard';
import { currentStreak } from '@shared/streak';
import { formatTime, sessionText, shareText, signed } from '../logic/share';
import type { Attempt, Mark, PlayerState } from '../logic/types';

const MARK_LABEL: Record<Mark, string> = { ok: '✅', miss: '❌', hint: '💡' };

function esc(s: string): string {
  return s.replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
}

export function showResults(
  el: HTMLElement,
  attempt: Attempt,
  player: PlayerState,
  session: readonly Attempt[],
  today: string,
  opts: { title: string; idPrefix: string },
): void {
  const solved = attempt.result === 'solved';
  const after = attempt.ratingBefore + attempt.ratingDelta;
  const sessionSolved = session.filter((a) => a.result === 'solved').length;
  const marks = attempt.marks.map((m) => MARK_LABEL[m]).join(' ') || '—';
  const deltaClass = attempt.ratingDelta >= 0 ? 'up' : 'down';
  const daily = currentStreak(player.daily, today);

  el.innerHTML = `
    <h2 id="${opts.idPrefix}-results-title">${solved ? 'Solved' : 'Failed'}</h2>
    <dl class="breakdown">
      <div><dt>Your moves</dt><dd aria-label="${esc(attempt.marks.join(', '))}">${marks}</dd></div>
      <div><dt>Time</dt><dd>${formatTime(attempt.ms)}</dd></div>
      <div><dt>Puzzle rating</dt><dd>${attempt.puzzleRating}</dd></div>
      <div><dt>Your rating</dt><dd>${attempt.ratingBefore} → ${after}
        <span class="delta ${deltaClass}">${signed(attempt.ratingDelta)}</span></dd></div>
      <div><dt>Solve streak</dt><dd>${player.solveStreak} <small>(best ${player.bestSolveStreak})</small></dd></div>
      <div><dt>Days in a row</dt><dd>${daily}</dd></div>
      <div><dt>Peak rating</dt><dd>${player.peakRating}</dd></div>
      <div><dt>This session</dt><dd>${sessionSolved}/${session.length} solved</dd></div>
    </dl>
    <div class="share">
      <button type="button" class="btn secondary" data-copy="one">Copy result</button>
      <button type="button" class="btn secondary" data-copy="session">Copy session</button>
      <a class="analyse" href="https://lichess.org/training/${encodeURIComponent(attempt.puzzleId)}"
         target="_blank" rel="noopener">Analyse on Lichess ↗</a>
    </div>
    <p class="copied" role="status" aria-live="polite"></p>
  `;
  const note = el.querySelector<HTMLElement>('.copied')!;
  el.querySelectorAll<HTMLButtonElement>('[data-copy]').forEach((btn) => {
    btn.addEventListener('click', async () => {
      const text = btn.dataset.copy === 'one' ? shareText(attempt, opts.title) : sessionText(session, opts.title);
      note.textContent = (await copyText(text)) ? 'Copied to clipboard.' : 'Copy failed — select and copy manually.';
    });
  });
  el.hidden = false;
}

export function hideResults(el: HTMLElement): void {
  el.hidden = true;
  el.replaceChildren();
}
