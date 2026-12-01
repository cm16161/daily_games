import { familyOf } from '../../src/logic/openings/catalog';
import type { OpeningLine } from '../../src/logic/openings/types';

const line = (id: string, name: string, moves: string): OpeningLine => ({
  id,
  eco: 'C50',
  name,
  family: familyOf(name),
  moves: moves.split(' '),
});

export const ITALIAN = line('it', 'Italian Game', 'e2e4 e7e5 g1f3 b8c6 f1c4');
export const GIUOCO = line('gp', 'Italian Game: Giuoco Piano', 'e2e4 e7e5 g1f3 b8c6 f1c4 f8c5 c2c3');
export const TWO_KNIGHTS = line('tk', 'Italian Game: Two Knights Defense', 'e2e4 e7e5 g1f3 b8c6 f1c4 g8f6');
export const FRIED_LIVER = line(
  'fl',
  'Italian Game: Two Knights Defense, Fried Liver Attack',
  'e2e4 e7e5 g1f3 b8c6 f1c4 g8f6 f3g5 d7d5 e4d5 f6d5 g5f7',
);
export const SICILIAN = line('si', 'Sicilian Defense', 'e2e4 c7c5');
export const NAJDORF = line('na', 'Sicilian Defense: Najdorf Variation', 'e2e4 c7c5 g1f3 d7d6 d2d4 c5d4 f3d4 g8f6 b1c3 a7a6');
export const AMAR = line('am', 'Amar Opening', 'g1h3');

export const CATALOG = [ITALIAN, GIUOCO, TWO_KNIGHTS, FRIED_LIVER, SICILIAN, NAJDORF, AMAR];
