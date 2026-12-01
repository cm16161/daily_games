export type Goal = 'mate' | 'promote' | 'win' | 'draw';

export interface Lesson {
  id: string;
  group: string;
  title: string;
  goal: Goal;
  /** Short paragraphs explaining the idea, shown before playing. */
  idea: string[];
  /** Starting positions, player to move. No castling rights or en passant, so they can be mirrored. */
  fens: string[];
  /** Winning goals: your moves allowed before it counts as too slow. Draw goals: moves to hold. */
  maxMoves: number;
}

export const GOAL_TEXT: Record<Goal, string> = {
  mate: 'Checkmate',
  promote: 'Promote the pawn',
  win: 'Win the last enemy pawn',
  draw: 'Hold the draw',
};

// Every position here was checked against the Lichess tablebase (scripts/check-lessons.ts).
export const LESSONS: readonly Lesson[] = [
  {
    id: 'kqk',
    group: 'Basic mates',
    title: 'Queen mate',
    goal: 'mate',
    idea: [
      'With a queen, push the enemy king to the edge of the board. Keep your queen a knight\'s move away from it: that cuts it off without giving check, so it has fewer and fewer squares.',
      'Watch out for stalemate: once the king is on the edge with only a couple of squares, bring your own king up and deliver mate with the queen supported by the king.',
    ],
    fens: ['8/8/8/4k3/8/8/8/3QK3 w - - 0 1', '8/8/2k5/8/8/8/5Q2/6K1 w - - 0 1'],
    maxMoves: 15,
  },
  {
    id: 'krk',
    group: 'Basic mates',
    title: 'Rook mate',
    goal: 'mate',
    idea: [
      'The rook cuts the enemy king off along a rank or file, and your king does the rest. Walk your king towards the enemy king and use the rook to take away one row at a time.',
      'When the kings stand opposite each other (with one square between them), a rook check along the edge is mate. If the rook is attacked, move it to the far side of the board, staying on the same line.',
    ],
    fens: ['8/8/8/4k3/8/8/8/R3K3 w - - 0 1', '8/8/8/3k4/8/8/8/6KR w - - 0 1'],
    maxMoves: 25,
  },
  {
    id: 'kbbk',
    group: 'Basic mates',
    title: 'Two bishops mate',
    goal: 'mate',
    idea: [
      'Two bishops side by side make a wall the king cannot cross. Use them, with your king close by, to drive the enemy king into a corner.',
      'Mate happens in the corner, with your king blocking the escape squares and the bishops giving check. Keep an eye out for stalemate as the box gets small.',
    ],
    fens: ['8/8/8/4k3/8/8/8/2B1KB2 w - - 0 1'],
    maxMoves: 30,
  },
  {
    id: 'kbnk',
    group: 'Basic mates',
    title: 'Bishop and knight mate',
    goal: 'mate',
    idea: [
      'The hardest basic mate. You can only force mate in a corner the same colour as your bishop, so first drive the king to the edge, then towards the right corner.',
      'The knight and bishop work together to cover squares of both colours. This one takes many moves even with perfect play, so be patient.',
    ],
    fens: ['8/8/8/4k3/8/8/8/1N2KB2 w - - 0 1'],
    maxMoves: 45,
  },
  {
    id: 'opposition-win',
    group: 'Pawn endings',
    title: 'Opposition: winning with king and pawn',
    goal: 'promote',
    idea: [
      'Kings take the opposition when they face each other with one square between, and the side NOT to move has it. Whoever has the opposition can push the other king aside.',
      'Your king should lead the pawn, not follow it. Get your king in front of the pawn and use the opposition to reach the key squares two ranks ahead of it. A spare pawn move can win the opposition back.',
    ],
    fens: ['8/8/3k4/8/3K4/8/3P4/8 w - - 0 1'],
    maxMoves: 15,
  },
  {
    id: 'opposition-draw',
    group: 'Pawn endings',
    title: 'Opposition: defending king against king and pawn',
    goal: 'draw',
    idea: [
      'Against a lone pawn, keep your king directly in front of it. When the enemy king comes forward, take the opposition so it cannot get past.',
      'When the pawn reaches your back rank area, step straight back in front of it. Done right, the attacker ends up having to stalemate you or give up the pawn.',
    ],
    fens: ['8/3k4/8/8/3PK3/8/8/8 b - - 0 1'],
    maxMoves: 12,
  },
  {
    id: 'square',
    group: 'Pawn endings',
    title: 'The rule of the square',
    goal: 'draw',
    idea: [
      'Can your king catch a running pawn? Picture a square from the pawn to its promotion square. If your king can step inside that square, it catches the pawn.',
      'Here only one move gets your king into the square in time. Then chase the pawn down and take it.',
    ],
    fens: ['8/8/8/8/P7/5k2/8/7K b - - 0 1'],
    maxMoves: 10,
  },
  {
    id: 'outside-passer',
    group: 'Pawn endings',
    title: 'The outside passed pawn',
    goal: 'promote',
    idea: [
      'A passed pawn far from the other pawns is a powerful decoy. Push it: the enemy king must run over to stop it.',
      'While their king is busy, yours walks the other way and wins the pawns left behind. Then your remaining pawn queens.',
    ],
    fens: ['8/8/8/4k3/P7/4K1p1/6P1/8 w - - 0 1'],
    maxMoves: 25,
  },
  {
    id: 'lucena',
    group: 'Rook endings',
    title: 'The Lucena position',
    goal: 'promote',
    idea: [
      'Your pawn is on the 7th with your king in front of it, and the enemy king is cut off. The problem: your king can\'t get out without being checked over and over.',
      'The answer is "building a bridge". Bring your rook to the 4th rank. When the checks come, your king walks towards the rook, and the rook blocks the last check.',
    ],
    fens: ['1K6/1P2k3/8/8/8/8/r7/3R4 w - - 0 1'],
    maxMoves: 20,
  },
  {
    id: 'philidor',
    group: 'Rook endings',
    title: 'The Philidor defence',
    goal: 'draw',
    idea: [
      'Defending with rook against rook and pawn: keep your king in front of the pawn and your rook on your 3rd rank (6th from White\'s side), stopping their king from advancing.',
      'Only when the pawn steps onto your 3rd rank does your rook go to the back of the board. From there it gives checks forever, because their king has nowhere to hide.',
    ],
    fens: ['4k3/R7/1r6/4K3/4P3/8/8/8 b - - 0 1'],
    maxMoves: 12,
  },
  {
    id: 'rook-vs-pawn',
    group: 'Rook endings',
    title: 'Rook against a running pawn',
    goal: 'win',
    idea: [
      'A rook usually beats a pawn, but only if your king can help in time. Use the rook to stop the pawn from behind or from the side, and hurry your king over.',
      'Careless checks that push the enemy king towards its pawn often throw away the win.',
    ],
    fens: ['8/8/8/8/2k5/8/2p5/K6R w - - 0 1'],
    maxMoves: 15,
  },
  {
    id: 'vancura',
    group: 'Rook endings',
    title: 'The Vancura defence',
    goal: 'draw',
    idea: [
      'Against a rook\'s pawn with the enemy rook in front of it, attack the pawn from the side with your rook. That ties their rook to the pawn.',
      'Keep your rook on that rank. If their king comes to help, check it from behind. If the pawn advances, follow it.',
    ],
    fens: ['R7/6k1/P4r2/8/8/8/8/6K1 b - - 0 1'],
    maxMoves: 12,
  },
  {
    id: 'queen-vs-pawn',
    group: 'Other endings',
    title: 'Queen against a pawn on the 7th',
    goal: 'win',
    idea: [
      'The pawn is one step from queening. Use checks and pins to bring your queen closer until the enemy king has to stand in front of its own pawn.',
      'That gains you a free move: bring your king one step closer. Repeat until your king arrives and you win the pawn.',
    ],
    fens: ['K7/8/8/8/8/8/3pk3/6Q1 w - - 0 1'],
    maxMoves: 35,
  },
  {
    id: 'queen-vs-rook-pawn',
    group: 'Other endings',
    title: 'Holding with a rook\'s pawn against a queen',
    goal: 'draw',
    idea: [
      'With a rook\'s pawn (or a bishop\'s pawn) on the 7th, the defender has a stalemate trick. Hide your king in the corner next to the pawn.',
      'If the queen takes away your moves, you\'re stalemated. If not, you threaten to queen. Choose the king move that keeps that trick alive.',
    ],
    fens: ['K7/8/8/8/8/8/p1k5/6Q1 b - - 0 1'],
    maxMoves: 10,
  },
  {
    id: 'wrong-bishop',
    group: 'Other endings',
    title: 'The wrong-coloured bishop',
    goal: 'draw',
    idea: [
      'A bishop and a rook\'s pawn can\'t win if the bishop doesn\'t control the promotion square. The defending king just sits in that corner.',
      'Shuffle your king between the corner and the square next to it. They can never drive you out without stalemating you.',
    ],
    fens: ['7k/8/6K1/7P/8/8/8/5B2 b - - 0 1'],
    maxMoves: 8,
  },
];

export const LESSON_GROUPS: readonly string[] = [...new Set(LESSONS.map((l) => l.group))];

export function lessonById(id: string): Lesson | undefined {
  return LESSONS.find((l) => l.id === id);
}
