export type Level = 'beginner' | 'intermediate' | 'advanced';

export const LEVEL_ORDER: readonly Level[] = ['beginner', 'intermediate', 'advanced'];

export const LEVEL_LABEL: Record<Level, string> = {
  beginner: 'Beginner',
  intermediate: 'Intermediate',
  advanced: 'Advanced',
};

/**
 * Hand-picked: the Lichess data has no difficulty or popularity field.
 * Each entry also covers names that extend it ("Danish Gambit" covers
 * "Danish Gambit Accepted"; "Sicilian Defense" covers its variations), and
 * the longest matching entry wins so variations can override their family.
 * Anything unlisted is an offbeat opening and counts as advanced.
 */
const LEVELS: Record<string, Level> = {
  'Italian Game': 'beginner',
  'Ruy Lopez': 'beginner',
  'Scotch Game': 'beginner',
  'Four Knights Game': 'beginner',
  'Three Knights Opening': 'beginner',
  "King's Pawn Game": 'beginner',
  "King's Pawn Opening": 'beginner',
  "King's Knight Opening": 'beginner',
  "Bishop's Opening": 'beginner',
  'Vienna Game': 'beginner',
  'Ponziani Opening': 'beginner',
  "Petrov's Defense": 'beginner',
  'Philidor Defense': 'beginner',
  'Center Game': 'beginner',
  'Danish Gambit': 'beginner',
  'London System': 'beginner',
  'Colle System': 'beginner',
  "Queen's Gambit": 'beginner',
  "Queen's Pawn Game": 'beginner',
  'Slav Defense': 'beginner',
  'Scandinavian Defense': 'beginner',
  'Caro-Kann Defense': 'beginner',
  'French Defense': 'beginner',

  'Sicilian Defense': 'intermediate',
  'English Opening': 'intermediate',
  'Réti Opening': 'intermediate',
  'Zukertort Opening': 'intermediate',
  "King's Indian Attack": 'intermediate',
  'Pirc Defense': 'intermediate',
  'Modern Defense': 'intermediate',
  'Alekhine Defense': 'intermediate',
  'Dutch Defense': 'intermediate',
  'Nimzo-Indian Defense': 'intermediate',
  "Queen's Indian": 'intermediate',
  'Bogo-Indian Defense': 'intermediate',
  'Catalan Opening': 'intermediate',
  'Semi-Slav Defense': 'intermediate',
  'Tarrasch Defense': 'intermediate',
  'Trompowsky Attack': 'intermediate',
  'Torre Attack': 'intermediate',
  'Bird Opening': 'intermediate',
  'Nimzo-Larsen Attack': 'intermediate',
  "King's Gambit": 'intermediate',
  'Vienna Gambit': 'intermediate',
  'Owen Defense': 'intermediate',
  'Nimzowitsch Defense': 'intermediate',
  'Richter-Veresov Attack': 'intermediate',
  'Rapport-Jobava System': 'intermediate',
  'Indian Defense': 'intermediate',
  'Italian Game: Evans Gambit': 'intermediate',
  "Queen's Gambit Declined: Tarrasch Defense": 'intermediate',
  "Queen's Gambit Declined: Semi-Tarrasch Defense": 'intermediate',

  "King's Indian Defense": 'advanced',
  'Grünfeld Defense': 'advanced',
  'Neo-Grünfeld Defense': 'advanced',
  'Benoni Defense': 'advanced',
  'Benko Gambit': 'advanced',
  'Blumenfeld Countergambit': 'advanced',
  'Old Indian Defense': 'advanced',
  'Latvian Gambit': 'advanced',
  'Blackmar-Diemer Gambit': 'advanced',
  'Sicilian Defense: Najdorf Variation': 'advanced',
  'Sicilian Defense: Dragon Variation': 'advanced',
  'Sicilian Defense: Lasker-Pelikan Variation': 'advanced',
  'Sicilian Defense: Scheveningen Variation': 'advanced',
  'Sicilian Defense: Taimanov Variation': 'advanced',
  'Ruy Lopez: Marshall Attack': 'advanced',
};

export const LEVEL_ENTRIES: readonly string[] = Object.keys(LEVELS);

function extends_(key: string, entry: string): boolean {
  return key === entry || (key.startsWith(entry) && /^[ ,:]/.test(key.slice(entry.length)));
}

export function levelOf(courseKey: string): Level {
  let best: string | null = null;
  for (const entry of LEVEL_ENTRIES) {
    if (extends_(courseKey, entry) && (!best || entry.length > best.length)) best = entry;
  }
  return best ? LEVELS[best] : 'advanced';
}
