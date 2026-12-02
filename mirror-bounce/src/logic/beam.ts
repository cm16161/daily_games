import { DC, DR, colOf, idx, rowOf } from './types';
import type { CellIdx, Colour, Dir, Mirror, Mirrors, PuzzleLayout } from './types';

const SLASH: readonly Dir[] = [1, 0, 3, 2];
const BACKSLASH: readonly Dir[] = [3, 2, 1, 0];

export function reflect(dir: Dir, m: Mirror): Dir {
  return (m === '/' ? SLASH : BACKSLASH)[dir];
}

export interface Point {
  x: number;
  y: number;
}

export interface BeamSegment {
  colour: Colour;
  points: Point[];
}

export interface BeamResult {
  /** Polyline in cell units: cell (r,c) has its centre at (c + 0.5, r + 0.5). */
  points: Point[];
  /** The same polyline split wherever a filter changes the beam's colour. */
  segments: BeamSegment[];
  cells: CellIdx[];
  bounces: number;
  targetsHit: ReadonlySet<CellIdx>;
  end: 'edge' | 'obstacle' | 'loop' | 'nogo';
  solved: boolean;
}

export interface BeamStart {
  cell: CellIdx;
  dir: Dir;
}

const centre = (r: number, c: number): Point => ({ x: c + 0.5, y: r + 0.5 });

export function simulateBeam(p: PuzzleLayout, mirrors: Mirrors, start?: BeamStart): BeamResult {
  const n = p.size;
  const obstacles = new Set(p.obstacles);
  const nogo = new Set(p.nogo);
  const filters = new Map(p.filters);
  const wanted = new Map(p.targets.map((t, i) => [t, p.targetColours[i]]));
  const targetsHit = new Set<CellIdx>();
  const cells: CellIdx[] = [];
  const seen = new Set<number>();

  let r = start ? rowOf(start.cell, n) : p.emitter.row;
  let c = start ? colOf(start.cell, n) : p.emitter.col;
  let dir: Dir = start ? start.dir : p.emitter.dir;
  let colour: Colour = 0;
  const first = start ? centre(r, c) : { x: c + 0.5 - DC[dir] * 0.5, y: r + 0.5 - DR[dir] * 0.5 };
  const points: Point[] = [first];
  const segments: BeamSegment[] = [{ colour, points: [first] }];
  const addPoint = (pt: Point) => {
    points.push(pt);
    segments[segments.length - 1].points.push(pt);
  };
  let bounces = 0;
  let end: BeamResult['end'];

  for (;;) {
    if (r < 0 || r >= n || c < 0 || c >= n) {
      addPoint({ x: c + 0.5 - DC[dir] * 0.5, y: r + 0.5 - DR[dir] * 0.5 });
      end = 'edge';
      break;
    }
    const cell = idx(r, c, n);
    if (obstacles.has(cell)) {
      addPoint({ x: c + 0.5 - DC[dir] * 0.5, y: r + 0.5 - DR[dir] * 0.5 });
      end = 'obstacle';
      break;
    }
    if (nogo.has(cell)) {
      addPoint(centre(r, c));
      end = 'nogo';
      break;
    }
    const state = (cell * 4 + dir) * 3 + colour;
    if (seen.has(state)) {
      addPoint(centre(r, c));
      end = 'loop';
      break;
    }
    seen.add(state);
    cells.push(cell);
    const filter = filters.get(cell);
    if (filter !== undefined && filter !== colour) {
      addPoint(centre(r, c));
      colour = filter;
      segments.push({ colour, points: [centre(r, c)] });
    }
    if (wanted.get(cell) === colour) targetsHit.add(cell);
    const m = wanted.has(cell) || filter !== undefined ? undefined : mirrors.get(cell);
    if (m) {
      addPoint(centre(r, c));
      dir = reflect(dir, m);
      bounces++;
    }
    r += DR[dir];
    c += DC[dir];
  }

  return {
    points,
    segments,
    cells,
    bounces,
    targetsHit,
    end,
    solved: targetsHit.size === p.targets.length && end !== 'nogo',
  };
}
