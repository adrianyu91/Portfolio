// Layout numbers from the approved prototype. Everything is in town pixels.
import type { ProjectId } from '../content.ts';

/** How far the horizon, and with it every building and path, sits below the numbers in `LAY`. */
export const DY = 54;
export const HZ = 86 + DY;
export const SHORE = 100 + DY;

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

/** The town at its narrowest, before `layoutFor` widens it and moves it down by `DY`. */
const LAY: { wide: Layout; tall: Layout } = {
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

/** Windows narrower than this shape get the tall layout. */
export const isTall = (w: number, h: number) => w / h < 0.95;

/**
 * How wide the town is for a window. It follows the window's shape, so a wider window shows more
 * town instead of zooming in and cutting off the sky. Steps of 4 keep small resizes from rebuilding.
 */
export function fitWidth(w: number, h: number, tall: boolean) {
  if (tall) return Math.max(LAY.tall.W, Math.round(w / Math.max(1.2, h / (LAY.tall.H + DY)) / 4) * 4);
  // Rounded up so the whole height always fits. The tolerance absorbs float error on exact shapes.
  return Math.max(LAY.wide.W, Math.ceil(((LAY.wide.H + DY) * w) / h / 4 - 1e-6) * 4);
}

/** Screen pixels per town pixel while outside: the town covers the window. */
export const townScale = (w: number, h: number, L: Layout, tall: boolean) =>
  Math.max(w / L.W, h / L.H, tall ? 1.2 : 0);

/** The layout at a given town width: centred, with the wide layout's buildings spread a little. */
export function layoutFor(tall: boolean, width: number): Layout {
  const B = tall ? LAY.tall : LAY.wide,
    f = tall ? 1 : Math.min(1.4, 1 + (width / B.W - 1) * 0.6),
    X = (x: number) => Math.round(width / 2 + (x - B.W / 2) * f),
    q = ([x, y]: Point): Point => [X(x), y + DY];
  return {
    W: width,
    H: B.H + DY,
    plaza: [X(B.plaza[0]), B.plaza[1] + DY, B.plaza[2]],
    pw: B.pw,
    tower: X(B.tower),
    pond: [X(B.pond[0]), B.pond[1] + DY, B.pond[2], B.pond[3]],
    b: B.b.map(q),
    path: B.path.map((p) => p.map(q)),
  };
}

/**
 * The camera's top edge. The walker sits a set way down the window, but on a short tall window
 * lower still if that is what it takes to open on the top of the sky.
 */
export function cameraTop(L: Layout, tall: boolean, viewH: number, y: number) {
  if (viewH >= L.H) return (L.H - viewH) / 2;
  const opening = L.plaza[1] + 12;
  const down = tall ? Math.min(Math.max(viewH * 0.66, opening), viewH * 0.9) : viewH * 0.86;
  return Math.max(0, Math.min(L.H - viewH, y - down));
}

/** The About Me room, and where its cases stand. */
export const ROOM = { W: 300, H: 170 };
export const caseX = (index: number) => 34 + index * 58;
