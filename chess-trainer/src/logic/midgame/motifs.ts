export interface Motif {
  /** Lichess puzzle theme tag. */
  tag: string;
  title: string;
  /** Short paragraphs explaining the idea. */
  idea: string[];
}

export const MOTIFS: readonly Motif[] = [
  {
    tag: 'fork',
    title: 'Fork',
    idea: [
      'A fork is one piece attacking two (or more) enemy pieces at once. Your opponent can only save one of them.',
      'Knights are the classic forking piece because they jump, but any piece can fork. Checks make the best forks: the king must move, and you take the other piece.',
    ],
  },
  {
    tag: 'pin',
    title: 'Pin',
    idea: [
      'A pin attacks a piece that can\'t move out of the way without exposing something more valuable behind it — often the king.',
      'Pinned pieces are frozen. Pile up on them, or use the moment to attack elsewhere while they can\'t defend.',
    ],
  },
  {
    tag: 'skewer',
    title: 'Skewer',
    idea: [
      'A skewer is a pin in reverse: you attack a valuable piece, and when it moves away, you win the piece behind it.',
      'Look for enemy pieces lined up on a rank, file or diagonal, with the more valuable one in front.',
    ],
  },
  {
    tag: 'discoveredAttack',
    title: 'Discovered attack',
    idea: [
      'Move one piece out of the way and the piece behind it suddenly attacks. Now you have two threats: the one you uncovered and whatever the moving piece does.',
      'It is strongest when the moving piece also makes a threat, such as a check or a capture.',
    ],
  },
  {
    tag: 'doubleCheck',
    title: 'Double check',
    idea: [
      'A discovered check where the moving piece gives check too. Two pieces check the king at once.',
      'You can\'t block two checks or capture two pieces in one move, so the king must move. That often leads straight to mate.',
    ],
  },
  {
    tag: 'hangingPiece',
    title: 'Hanging piece',
    idea: [
      'A hanging piece is one that is attacked and not defended. Before every move, check: can I take something for free?',
      'And the reverse: before you move, make sure you aren\'t leaving one of your own pieces hanging.',
    ],
  },
  {
    tag: 'capturingDefender',
    title: 'Removing the defender',
    idea: [
      'If an enemy piece is only safe because another piece defends it, capture (or chase away) the defender first.',
      'Then the piece it was guarding falls, or the square it covered becomes yours.',
    ],
  },
  {
    tag: 'deflection',
    title: 'Deflection',
    idea: [
      'Lure a defending piece away from its job. Offer it something to take, or attack it, so it leaves the square or line it was guarding.',
      'Once it has gone, the thing it was protecting is open to attack.',
    ],
  },
  {
    tag: 'attraction',
    title: 'Attraction',
    idea: [
      'Force an enemy piece, often the king, onto a square where it walks into a tactic: a fork, a check or a mate.',
      'This usually starts with a sacrifice the opponent has to take.',
    ],
  },
  {
    tag: 'backRankMate',
    title: 'Back-rank mate',
    idea: [
      'A king tucked behind its own pawns can be mated by a rook or queen on the back rank, because the pawns block its escape.',
      'Look for an open file to the enemy back rank, and remove or deflect the pieces guarding it.',
    ],
  },
  {
    tag: 'sacrifice',
    title: 'Sacrifice',
    idea: [
      'Sometimes giving up material is the strongest move: it opens lines, drags a king into the open, or sets up a bigger tactic.',
      'Calculate what you get back. A good sacrifice wins more than it gives, or leads to mate.',
    ],
  },
  {
    tag: 'quietMove',
    title: 'Quiet move',
    idea: [
      'Not every winning move is a check or a capture. A quiet move improves a piece or makes a threat the opponent can\'t meet.',
      'When the forcing moves don\'t work, ask: what does my opponent want to do, and how can I stop it while making my own threat?',
    ],
  },
];

export function motifByTag(tag: string): Motif | undefined {
  return MOTIFS.find((m) => m.tag === tag);
}
