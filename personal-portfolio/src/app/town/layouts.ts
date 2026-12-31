// Layout numbers from the approved prototype. Everything is in town pixels.
import type { ProjectId } from '../content.ts';

export const HZ = 86;
export const SHORE = 100;

export type BuildingId = ProjectId | 'mus';

/** Placement order; `Layout.b` uses the same order. Matches `projects` in content.ts, then About Me. */
export const ORDER: BuildingId[] = ['tre', 'hoop', 'book', 'card', 'car', 'order', 'inv', 'mus'];

/** Footprint width and clickable height of each building. */
export const BUILDINGS: Record<BuildingId, { w: number; ht: number }> = {
  tre: { w: 140, ht: 112 },
  hoop: { w: 96, ht: 96 },
  book: { w: 116, ht: 96 },
  card: { w: 96, ht: 96 },
  car: { w: 116, ht: 96 },
  order: { w: 96, ht: 96 },
  inv: { w: 120, ht: 96 },
  mus: { w: 116, ht: 96 },
};

export type Point = [number, number];

export type Layout = {
  W: number;
  H: number;
  /** Centre x, centre y, radius. */
  plaza: [number, number, number];
  /** Half width of a path. */
  pw: number;
  tower: number;
  /** Centre x, centre y, x radius, y radius. */
  pond: [number, number, number, number];
  b: Point[];
  path: Point[][];
};

export const LAY: { wide: Layout; tall: Layout } = {
  wide: {
    W: 700,
    H: 416,
    plaza: [350, 304, 46],
    pw: 12,
    tower: 350,
    pond: [508, 332, 46, 20],
    b: [
      [350, 210],
      [222, 202],
      [484, 202],
      [108, 218],
      [610, 218],
      [58, 346],
      [638, 346],
      [196, 374],
    ],
    path: [
      [
        [350, 210],
        [350, 304],
      ],
      [
        [222, 202],
        [230, 218],
        [350, 304],
      ],
      [
        [484, 202],
        [476, 218],
        [350, 304],
      ],
      [
        [108, 218],
        [118, 236],
        [350, 304],
      ],
      [
        [610, 218],
        [600, 236],
        [350, 304],
      ],
      [
        [58, 346],
        [58, 384],
        [76, 393],
        [262, 393],
        [350, 310],
      ],
      [
        [638, 346],
        [638, 384],
        [620, 393],
        [438, 393],
        [350, 310],
      ],
      [
        [196, 374],
        [196, 393],
      ],
    ],
  },
  tall: {
    W: 300,
    H: 808,
    plaza: [150, 408, 36],
    pw: 10,
    tower: 199,
    pond: [66, 748, 38, 17],
    b: [
      [150, 228],
      [64, 340],
      [236, 542],
      [236, 340],
      [236, 662],
      [64, 662],
      [236, 782],
      [64, 542],
    ],
    path: [
      [
        [150, 228],
        [150, 408],
      ],
      [
        [64, 340],
        [64, 352],
        [150, 408],
      ],
      [
        [236, 542],
        [236, 554],
        [150, 554],
        [150, 408],
      ],
      [
        [236, 340],
        [236, 352],
        [150, 408],
      ],
      [
        [236, 662],
        [236, 674],
        [150, 674],
        [150, 408],
      ],
      [
        [64, 662],
        [64, 674],
        [150, 674],
      ],
      [
        [236, 782],
        [236, 794],
        [150, 794],
        [150, 408],
      ],
      [
        [64, 542],
        [64, 554],
        [150, 554],
      ],
    ],
  },
};

/** The About Me room, and where its cases stand. */
export const ROOM = { W: 300, H: 170 };
export const caseX = (index: number) => 34 + index * 58;
