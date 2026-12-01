import { describe, expect, it } from 'vitest';
import { createRng } from '@shared/prng';
import {
  bestMoves,
  chooseReply,
  classifyMove,
  isOpponentTurn,
  isUserTurn,
  lessonMove,
  opponentMove,
  stars,
  startLesson,
  useHint,
} from '../../src/logic/endgames/lesson';
import type { LessonState } from '../../src/logic/endgames/lesson';
import { lessonById } from '../../src/logic/endgames/lessons';
import type { Lesson } from '../../src/logic/endgames/lessons';
import { fixture, tb } from './helpers';

const KQK = lessonById('kqk')!;
const SQUARE = lessonById('square')!;

describe('bestMoves / classifyMove', () => {
  const kqk = fixture('kqk-start');

  it('prefers the fastest mate', () => {
    expect(bestMoves(kqk, 'mate')).toEqual(['d1d7']);
    expect(classifyMove(kqk, 'd1d7', 'mate')).toBe('best');
  });

  it('calls a slower win good and a thrown-away win a mistake', () => {
    expect(classifyMove(kqk, 'd1d8', 'mate')).toBe('good');
    expect(classifyMove(kqk, 'd1d5', 'mate')).toBe('mistake');
    expect(classifyMove(kqk, 'a1a2', 'mate')).toBe('mistake');
  });

  it('only cares about not losing when holding a draw', () => {
    const sq = fixture('square-start');
    expect(bestMoves(sq, 'draw')).toEqual(['f3e4']);
    expect(classifyMove(sq, 'f3e4', 'draw')).toBe('best');
    expect(classifyMove(sq, 'f3e3', 'draw')).toBe('mistake');
  });

  it('falls back to DTZ when there is no DTM', () => {
    const t = tb([
      { result: 'win', dtz: 9 },
      { result: 'win', dtz: 4 },
    ]);
    expect(bestMoves(t, 'promote')).toEqual(['m1']);
  });
});

describe('chooseReply', () => {
  const rng = createRng('reply');

  it('resists as long as possible when lost', () => {
    const t = fixture('krk-after-ra5');
    for (let i = 0; i < 10; i++) expect(['e5e4', 'e5d6', 'e5e6', 'e5f6']).toContain(chooseReply(t, rng));
  });

  it('keeps the draw when it can, and takes the fastest win when offered', () => {
    expect(chooseReply(tb([{ result: 'loss' }, { result: 'draw' }]), rng)).toBe('m1');
    expect(chooseReply(tb([{ result: 'win', dtm: 9 }, { result: 'win', dtm: 3 }, { result: 'draw' }]), rng)).toBe('m1');
  });
});

describe('lesson flow', () => {
  it('starts with the player to move', () => {
    const s = startLesson(SQUARE, SQUARE.fens[0], false);
    expect(s.user).toBe('b');
    expect(isUserTurn(s)).toBe(true);
  });

  it('takes back mistakes and marks the move as missed', () => {
    const s = startLesson(SQUARE, SQUARE.fens[0], false);
    const r = lessonMove(s, 'f3e3', fixture('square-start'));
    expect(r.verdict).toBe('mistake');
    expect(r.state.fen).toBe(s.fen);
    const ok = lessonMove(r.state, 'f3e4', fixture('square-start'));
    expect(ok.verdict).toBe('best');
    expect(ok.state.marks).toEqual(['miss']);
    expect(isOpponentTurn(ok.state)).toBe(true);
  });

  it('rejects illegal moves and moves out of turn', () => {
    const s = startLesson(SQUARE, SQUARE.fens[0], false);
    expect(lessonMove(s, 'f3f1', fixture('square-start')).verdict).toBe('illegal');
    expect(lessonMove({ ...s, fen: s.fen.replace(' b ', ' w ') }, 'h1g1', fixture('square-start')).verdict).toBe('illegal');
  });

  it('marks every move as hinted in learn mode', () => {
    const s = lessonMove(startLesson(KQK, KQK.fens[0], true), 'd1d7', fixture('kqk-start')).state;
    expect(s.marks).toEqual(['hint']);
  });

  it('marks a hinted move in practice', () => {
    const s = lessonMove(useHint(startLesson(KQK, KQK.fens[0], false)), 'd1d7', fixture('kqk-start')).state;
    expect(s.marks).toEqual(['hint']);
  });
});

// Positions one move from each goal; the tablebase stub says every move wins/draws.
const anyMove = (uci: string, result: 'win' | 'draw' = 'win') => tb([{ uci, result }]);
const lesson = (goal: Lesson['goal'], maxMoves = 10): Lesson => ({ id: goal, group: 'g', title: goal, goal, idea: [], fens: [], maxMoves });

describe('lesson outcomes', () => {
  it('ends at checkmate', () => {
    const s = startLesson(lesson('mate'), '6k1/5ppp/8/8/8/8/8/R5K1 w - - 0 1', false);
    expect(lessonMove(s, 'a1a8', anyMove('a1a8')).state.outcome).toBe('achieved');
  });

  it('ends at promotion for promote goals', () => {
    const s = startLesson(lesson('promote'), '8/4P3/8/8/8/k7/8/K7 w - - 0 1', false);
    expect(lessonMove(s, 'e7e8q', anyMove('e7e8q')).state.outcome).toBe('achieved');
  });

  it('ends when only the enemy king is left for win goals', () => {
    const s = startLesson(lesson('win'), '8/8/8/8/2k5/8/2p5/K1R5 w - - 0 1', false);
    expect(lessonMove(s, 'c1h1', anyMove('c1h1')).state.outcome).toBe(null);
    const t = startLesson(lesson('win'), '8/8/8/8/8/1k6/2p5/K1R5 w - - 0 1', false);
    expect(lessonMove(t, 'c1c2', anyMove('c1c2')).state.outcome).toBe('achieved');
  });

  it('ends a draw on insufficient material', () => {
    const s = startLesson(lesson('draw'), '8/8/8/8/P7/1k6/8/7K b - - 0 1', false);
    expect(lessonMove(s, 'b3a4', anyMove('b3a4', 'draw')).state.outcome).toBe('achieved');
  });

  it('counts a draw as held after enough moves, and a win as too slow', () => {
    const run = (goal: Lesson['goal']) => {
      let s: LessonState = startLesson(lesson(goal, 2), '8/8/8/3k4/8/8/8/R3K3 w - - 0 1', false);
      s = lessonMove(s, 'e1e2', anyMove('e1e2', goal === 'draw' ? 'draw' : 'win')).state;
      s = opponentMove(s, 'd5d4');
      return lessonMove(s, 'e2e1', anyMove('e2e1', goal === 'draw' ? 'draw' : 'win')).state.outcome;
    };
    expect(run('draw')).toBe('achieved');
    expect(run('mate')).toBe('too-slow');
  });

  it('ends a draw by threefold repetition', () => {
    let s: LessonState = startLesson(lesson('draw', 50), '7k/8/6K1/7P/8/8/8/5B2 b - - 0 1', false);
    const cycle = [['h8g8', 'f1c4'], ['g8h8', 'c4f1']];
    for (let i = 0; i < 2; i++) {
      for (const [mine, theirs] of cycle) {
        s = lessonMove(s, mine, anyMove(mine, 'draw')).state;
        if (s.outcome) break;
        s = opponentMove(s, theirs);
        if (s.outcome) break;
      }
    }
    expect(s.outcome).toBe('achieved');
  });
});

describe('stars', () => {
  const done = (marks: LessonState['marks'], extra: Partial<LessonState> = {}): LessonState => ({
    ...startLesson(KQK, KQK.fens[0], false),
    marks,
    outcome: 'achieved',
    ...extra,
  });

  it('gives 3 for mostly best moves, 2 for clean but slower, 1 with mistakes or hints', () => {
    expect(stars(done(['best', 'best', 'best', 'best', 'good']))).toBe(3);
    expect(stars(done(['best', 'good', 'good']))).toBe(2);
    expect(stars(done(['best', 'miss']))).toBe(1);
    expect(stars(done(['best', 'hint']))).toBe(1);
  });

  it('gives 0 unless achieved, and 1 for a guided run', () => {
    expect(stars(done(['best'], { outcome: 'too-slow' }))).toBe(0);
    expect(stars(done(['hint'], { learn: true }))).toBe(1);
  });
});
