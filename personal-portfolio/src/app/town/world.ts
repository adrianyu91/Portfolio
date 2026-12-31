// Where everything stands and where the figure can walk. No canvas here, so it can be unit tested.
// The maths is the approved prototype's.
import {
  BUILDINGS,
  ORDER,
  ROOM,
  SHORE,
  caseX,
  layoutFor,
  type BuildingId,
  type Layout,
  type Point,
} from './layouts.ts';
import { rng } from './pixel.ts';

export type Building = {
  id: BuildingId;
  x: number;
  y: number;
  w: number;
  hw: number;
  ht: number;
  shut: boolean;
};

export type World = {
  tall: boolean;
  L: Layout;
  buildings: Building[];
  /** x, y, width, height */
  solids: [number, number, number, number][];
  lamps: Point[];
  /** x, y, kind */
  trees: [number, number, number][];
  benches: Point[];
  inPond: (x: number, y: number, extra?: number) => boolean;
  /** Distance to the nearest path. */
  pathD: (x: number, y: number) => number;
};

const segD = (px: number, py: number, [ax, ay]: Point, [bx, by]: Point) => {
  const dx = bx - ax,
    dy = by - ay,
    t = Math.max(0, Math.min(1, ((px - ax) * dx + (py - ay) * dy) / (dx * dx + dy * dy || 1)));
  return Math.hypot(px - ax - dx * t, py - ay - dy * t);
};

export function buildWorld(tall: boolean, width: number, closed: ReadonlySet<BuildingId>): World {
  const L = layoutFor(tall, width);
  const {
    W,
    H,
    plaza: [px, py, pr],
    pond: [ox, oy, rx, ry],
  } = L;
  const pathD = (x: number, y: number) => {
    let m = 1e9;
    for (const q of L.path) for (let i = 1; i < q.length; i++) m = Math.min(m, segD(x, y, q[i - 1], q[i]));
    return m;
  };
  const plz = (x: number, y: number) => Math.hypot(x - px, (y - py) * 1.18);
  const inPond = (x: number, y: number, e = 0) => Math.hypot((x - ox) / (rx + e), (y - oy) / (ry + e)) < 1;

  const solids: World['solids'] = [];
  const lamps: Point[] = [];
  const trees: World['trees'] = [];
  const benches: Point[] = [];

  const buildings = ORDER.map((id, i): Building => {
    const [x, y] = L.b[i];
    const { w, ht } = BUILDINGS[id];
    return { id, x, y, w, hw: w / 2, ht, shut: closed.has(id) };
  });
  for (const p of buildings) solids.push([p.x - p.hw, p.y - 58, p.w, 58]);

  const hid = (x: number, y: number, m: number) =>
    buildings.some((p) => Math.abs(x - p.x) < p.hw + m && y > p.y - 120 && y < p.y + 37);
  const lamp = (x: number, y: number, gap: number) => {
    if (
      x < 9 ||
      x > W - 9 ||
      y < SHORE + 34 ||
      y > H - 4 ||
      pathD(x, y) < L.pw + 3 ||
      plz(x, y) < pr + 4 ||
      inPond(x, y, 8) ||
      hid(x, y, 7) ||
      lamps.some((q) => Math.hypot(q[0] - x, q[1] - y) < gap)
    )
      return;
    lamps.push([Math.round(x), Math.round(y)]);
    solids.push([x - 3, y - 4, 6, 4]);
  };
  for (const a of [0.6, 2.54, 3.75, 5.67])
    lamp(px + Math.cos(a) * (pr + 9), py + Math.sin(a) * (pr + 9) * 0.86, 30);
  for (const q of L.path)
    for (let i = 1; i < q.length; i++) {
      const [ax, ay] = q[i - 1],
        [bx, by] = q[i],
        n = Math.hypot(bx - ax, by - ay);
      for (let d = 14, s = 1; d < n; d += 26, s = -s)
        for (const z of [s, -s])
          lamp(
            ax + ((bx - ax) * d) / n - ((by - ay) / n) * z * (L.pw + 6),
            ay + ((by - ay) * d) / n + ((bx - ax) / n) * z * (L.pw + 6),
            tall ? 66 : 62,
          );
    }

  const r = rng(12);
  for (let i = 0; i < 2600 && trees.length < (tall ? 13 : Math.round(W / 22)); i++) {
    const x = 12 + r() * (W - 24),
      y = SHORE + 38 + r() * (H - SHORE - 40);
    if (
      [0, 8, 16, 24, 32].some((q) => pathD(x, y - q) < L.pw + 13 || plz(x, y - q) < pr + 16) ||
      inPond(x, y - 8, 16) ||
      buildings.some((p) => Math.abs(x - p.x) < p.hw + 15 && y > p.y - 122 && y < p.y + 38) ||
      trees.some((q) => Math.hypot(q[0] - x, (q[1] - y) * 1.5) < 27) ||
      lamps.some((q) => Math.abs(q[0] - x) < 19 && Math.abs(q[1] - y) < 34)
    )
      continue;
    trees.push([Math.round(x), Math.round(y), (r() * 3) | 0]);
    solids.push([x - 4, y - 5, 8, 5]);
  }

  // Benches sit below the plaza on wide screens; the tall layout has none.
  if (!tall)
    for (const s of [-1, 1]) {
      const x = px + s * 24,
        y = py + pr + 7;
      solids.push([x - 14, y - 6, 28, 6]);
      benches.push([x, y]);
    }

  return { tall, L, buildings, solids, lamps, trees, benches, inPond, pathD };
}

// ---------- movement ----------
export type Area = { W: number; H: number; free: (x: number, y: number) => boolean };

export const townArea = (world: World): Area => ({
  W: world.L.W,
  H: world.L.H,
  free: (x, y) =>
    x > 6 &&
    x < world.L.W - 6 &&
    y > SHORE + 12 &&
    y < world.L.H - 3 &&
    !world.inPond(x, y, 4) &&
    !world.solids.some(([a, b, w, h]) => x > a - 5 && x < a + w + 5 && y > b && y < b + h + 3),
});

export const roomArea: Area = {
  W: ROOM.W,
  H: ROOM.H,
  free: (x, y) => x > 10 && x < ROOM.W - 10 && y > 112 && y < ROOM.H + 4,
};

const CELL = 6;

/** Breadth first search on a grid, then straightened. Ends as close to the target as can be walked. */
export function findRoute(area: Area, from: Point, tx: number, ty: number): Point[] {
  const W = Math.ceil(area.W / CELL) + 1,
    H = Math.ceil(area.H / CELL) + 1,
    id = (a: number, b: number) => b * W + a,
    A: Point = [Math.round(from[0] / CELL), Math.round(from[1] / CELL)],
    came = new Map<number, Point | null>([[id(...A), null]]),
    q: Point[] = [A];
  let best = A,
    bd = 1e9;
  for (let n = 0; n < q.length; n++) {
    const [a, b] = q[n],
      d = Math.hypot(a * CELL - tx, b * CELL - ty);
    if (d < bd) {
      bd = d;
      best = [a, b];
      if (d < 4.5) break;
    }
    for (const [i, j] of [
      [1, 0],
      [-1, 0],
      [0, 1],
      [0, -1],
      [1, 1],
      [1, -1],
      [-1, 1],
      [-1, -1],
    ]) {
      const u = a + i,
        v = b + j;
      if (
        u < 0 ||
        v < 0 ||
        u >= W ||
        v >= H ||
        came.has(id(u, v)) ||
        !area.free(u * CELL, v * CELL) ||
        (i && j && (!area.free(a * CELL, v * CELL) || !area.free(u * CELL, b * CELL)))
      )
        continue;
      came.set(id(u, v), [a, b]);
      q.push([u, v]);
    }
  }
  const cells: Point[] = [];
  let c: Point | null | undefined = best;
  while (c) {
    cells.unshift([c[0] * CELL, c[1] * CELL]);
    c = came.get(id(...c));
  }
  cells.shift();
  const clear = (p: Point, t: Point) => {
    const n = Math.ceil(Math.hypot(t[0] - p[0], t[1] - p[1]) / 2);
    for (let i = 0; i <= n; i++)
      if (!area.free(p[0] + ((t[0] - p[0]) * i) / n, p[1] + ((t[1] - p[1]) * i) / n)) return false;
    return true;
  };
  const out: Point[] = [];
  let p = from,
    i = 0;
  while (i < cells.length) {
    let j = cells.length - 1;
    while (j > i && !clear(p, cells[j])) j--;
    out.push(cells[j]);
    p = cells[j];
    i = j + 1;
  }
  return out;
}

/** Where a click on a building sends the figure. */
export const doorTarget = (p: Building): Point => [p.x, p.y + (p.shut ? 14 : 9)];
export const caseTarget = (index: number): Point => [caseX(index), 118];

export const pickBuilding = (world: World, x: number, y: number) =>
  world.buildings.find((p) => Math.abs(x - p.x) < p.hw + 2 && y < p.y + 10 && y > p.y - p.ht);

export const pickCase = (count: number, x: number, y: number) => {
  for (let i = 0; i < count; i++) if (Math.abs(x - caseX(i)) < 27 && y > 54 && y < 112) return i;
  return undefined;
};

/** The doorway the figure is standing in, if any. Walking up into it opens the screen. */
export const doorAt = (world: World, x: number, y: number) =>
  world.buildings.find((p) => Math.abs(x - p.x) < 13 && y > p.y - 2 && y < p.y + (p.shut ? 12 : 8));

export const caseAt = (count: number, x: number, y: number) => {
  for (let i = 0; i < count; i++) if (Math.abs(x - caseX(i)) < 17 && y < 116) return i;
  return undefined;
};

export type Walker = { x: number; y: number; dir: 'down' | 'up' | 'left' | 'right'; moving: boolean };

const V = { up: [0, -1], down: [0, 1], left: [-1, 0], right: [1, 0] } as const;

/**
 * Moves the figure by `dt` milliseconds: held keys first, otherwise along the route.
 * Returns the distance covered and whether the end of a route was just reached.
 */
export function stepWalker(area: Area, me: Walker, keys: Walker['dir'][], route: Point[], dt: number) {
  let dx = 0,
    dy = 0;
  const sp = dt * 0.088;
  if (keys.length)
    for (const d of keys) {
      dx += V[d][0];
      dy += V[d][1];
    }
  else if (route.length) {
    dx = route[0][0] - me.x;
    dy = route[0][1] - me.y;
    if (Math.hypot(dx, dy) <= sp) {
      [me.x, me.y] = route.shift()!;
      return { walked: 0, arrived: !route.length, done: true };
    }
  }
  const m = Math.hypot(dx, dy);
  me.moving = m > 0;
  if (!m) return { walked: 0, arrived: false, done: true };
  dx = (dx / m) * sp;
  dy = (dy / m) * sp;
  me.dir = Math.abs(dx) > Math.abs(dy) * 1.05 ? (dx < 0 ? 'left' : 'right') : dy < 0 ? 'up' : 'down';
  if (route.length) {
    me.x += dx;
    me.y += dy;
  } else {
    if (area.free(me.x + dx, me.y)) me.x += dx;
    if (area.free(me.x, me.y + dy)) me.y += dy;
  }
  return { walked: sp, arrived: false, done: false };
}
