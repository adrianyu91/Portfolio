// The eight buildings, copied from the approved prototype. `x` is the left edge, `b` the ground line.
import { BUILDINGS, type BuildingId } from './layouts.ts';
import { DULL, INKS, K4, SEAS, TY, type Season } from './palette.ts';
import { BAY, R, disc, dz, measureWord, mix, word, type Ctx } from './pixel.ts';
import { SIGNS, signLines, type SignSpec } from './signs.ts';

export type Env = { season: Season; name: string; closed?: string };
type Draw = (g: Ctx, x: number, b: number, env: Env) => void;

/** Writes a project name on its sign. A name too long for the painted board gets a wider one. */
const sign = (g: Ctx, name: string, cx: number, y: number, spec: SignSpec, ink: string, board: string) => {
  const rows = signLines(name, spec, measureWord);
  const top = y + Math.floor(((spec.lines - rows.length) * 9) / 2);
  rows.forEach((row, i) => {
    const width = measureWord(row);
    if (width > spec.width) R(g, board, cx - Math.ceil(width / 2) - 2, top + i * 9 - 1, width + 4, 9);
    word(g, row, cx, top + i * 9, ink);
  });
};

const BRK = (i: number, j: number) =>
  (j % 4 === 3 ? -0.3 : (i + ((j >> 2) % 2) * 4) % 8 === 7 ? -0.24 : 0) +
  ((((i >> 3) * 5 + (j >> 2) * 3) % 7) - 3) * 0.022;
const BLK = (i: number, j: number) =>
  (j % 7 === 6 ? -0.24 : (i + (Math.floor(j / 7) % 2) * 7) % 14 === 13 ? -0.2 : 0) +
  (((((i / 14) | 0) * 5 + ((j / 7) | 0) * 3) % 5) - 2) * 0.025;

/* CARLA Simulation: a brick streetcar garage with three bays. Same 116 px width, same centre door. */
const car: Draw = (g, x, b, env) => {
  const C = SEAS[env.season],
    K = K4,
    bay = (a: number, w: number, h: number) => {
      for (let j = 0; j < 3; j++) {
        const q = [4, 2, 0][j];
        R(g, K.stone[j ? 1 : 2], x + a - 2 + q, b - h - 2 + j, w + 4 - q * 2, 1);
      }
      R(g, K.brick[0], x + a - 1, b - h + 1, w + 2, h - 1);
    };
  const course = (i: number, j: number) =>
    (j % 4 === 3 ? -0.3 : (i + ((j >> 2) % 2) * 4) % 8 === 7 ? -0.24 : 0) +
    ((((i >> 3) * 5 + (j >> 2) * 3) % 7) - 3) * 0.022;
  // short path, soft contact shadow
  for (let j = 0; j < 9; j++)
    for (let i = -5; i < 121; i++) {
      const e = Math.max(0, j - 4) * 3 + Math.max(0, -i, i - 116) * 3;
      if (e > BAY[(j % 4) * 4 + ((i + 8) % 4)]) continue;
      R(g, j % 4 === 3 || (i + (j >> 2) * 5 + 10) % 10 === 0 ? C.pl : C.p, x + i, b + j);
    }
  for (let j = 0; j < 5; j++)
    for (let i = -4; i < 120; i++)
      if (BAY[(j % 4) * 4 + ((i + 8) % 4)] > j * 3.4) {
        g.globalAlpha = 0.5;
        R(g, K.slate[0], x + i, b + j);
        g.globalAlpha = 1;
      }
  // slate roof with warm light along its edge
  dz(g, x + 2, b - 61, 112, 9, K.slate, (u, v, i) => 0.78 - v * 0.62 + (i % 7 === 0 ? -0.16 : 0));
  R(g, K.rim, x + 2, b - 61, 112, 1);
  // front wall, cooler towards the ground
  dz(g, x, b - 53, 116, 53, K.brick, (u, v, i, j) => 0.74 - v * 0.42 + course(i, j));
  dz(g, x + 20, b - 66, 76, 26, K.brick, (u, v, i, j) => 0.86 - v * 0.2 + course(i, j));
  dz(g, x + 14, b - 59, 6, 8, K.brick, (u, v, i, j) => 0.8 + course(i, j));
  dz(g, x + 96, b - 59, 6, 8, K.brick, (u, v, i, j) => 0.8 + course(i, j));
  for (const [a, y, w] of [
    [19, 66, 78],
    [13, 59, 7],
    [96, 59, 7],
    [-1, 53, 15],
    [102, 53, 15],
  ]) {
    R(g, K.rim, x + a, b - y, w, 1);
    R(g, K.stone[1], x + a, b - y + 1, w, 1);
    R(g, K.brick[0], x + a, b - y + 2, w, 1);
  }
  // painted sign on the brick
  dz(g, x + 23, b - 62, 70, 20, K.brick, (u, v, i, j) =>
    i < 1 || i > 68 || j < 1 || j > 18 ? 0.5 : 0.12 + ((i * 7 + j * 5) % 19 === 0 ? 0.2 : 0),
  );
  sign(g, env.name, x + 58, b - 60, SIGNS.car, K.paint, K.brick[1]);
  // stone band with small brackets
  R(g, K.stone[2], x, b - 41, 116, 1);
  R(g, K.stone[0], x, b - 40, 116, 1);
  for (let i = 2; i < 115; i += 5) R(g, K.brick[0], x + i, b - 39, 2, 1);
  for (const a of [1, 38, 75, 111]) {
    dz(
      g,
      x + a,
      b - 38,
      4,
      38,
      K.brick,
      (u, v, i, j) => (i === 3 ? 0.35 : 0.85) - v * 0.3 + (j % 4 === 3 ? -0.25 : 0),
    );
    R(g, K.stone[1], x + a - 1, b - 3, 6, 3);
    R(g, K.stone[2], x + a - 1, b - 3, 6, 1);
  }
  // left bay: a streetcar looking out
  bay(9, 26, 34);
  dz(g, x + 9, b - 33, 26, 33, K.slate, (u, v) => 0.05 + v * 0.12);
  R(g, K.stone[1], x + 13, b - 30, 18, 1);
  R(g, K.paint, x + 12, b - 29, 20, 5);
  R(g, K.slate[0], x + 15, b - 28, 14, 3);
  for (let i = 0; i < 4; i++) R(g, K.pane, x + 17 + i * 3, b - 27, 2, 1);
  R(g, K.red[1], x + 11, b - 24, 22, 20);
  dz(
    g,
    x + 13,
    b - 23,
    18,
    9,
    K.slate,
    (u, v, i) => 0.35 + ((i + ((v * 9) | 0)) % 9 < 3 ? 0.4 : 0.05) + (1 - v) * 0.15,
  );
  R(g, K.red[0], x + 22, b - 23, 1, 9);
  R(g, K.paint, x + 11, b - 12, 22, 2);
  R(g, K.red[0], x + 11, b - 6, 22, 2);
  R(g, K.lampc, x + 20, b - 10, 4, 3);
  R(g, K.stone[0], x + 13, b - 4, 18, 2);
  R(g, K.slate[0], x + 14, b - 2, 3, 2);
  R(g, K.slate[0], x + 27, b - 2, 3, 2);
  // centre bay: the way in
  bay(43, 30, 35);
  dz(g, x + 43, b - 34, 30, 34, K.glow, (u, v) => 1.05 - Math.abs(u - 0.5) * 1.1 - v * 0.25);
  R(g, K.brick[0], x + 57, b - 34, 2, 4);
  R(g, K.slate[1], x + 55, b - 30, 6, 2);
  R(g, K.lampc, x + 56, b - 28, 4, 2);
  // right bay: folding doors
  bay(81, 26, 34);
  for (let i = 0; i < 4; i++) {
    const a = (x + 81 + i * 6.5) | 0;
    R(g, K.wood[1], a, b - 33, 6, 33);
    R(g, K.wood[0], a + 6, b - 33, 1, 33);
    for (const y of [30, 23]) {
      R(g, K.pane, a + 1, b - y, 4, 5);
    }
    R(g, K.wood[0], a + 1, b - 14, 4, 1);
    R(g, K.wood[0], a + 1, b - 4, 4, 1);
  }
  R(g, K.wood[0], x + 81, b - 17, 26, 1);
  // lamps beside the door, rails, grass at the ends
  for (const a of [39, 76]) {
    R(g, K.slate[0], x + a, b - 27, 2, 1);
    R(g, K.lampc, x + a, b - 26, 2, 3);
  }
  for (const a of [17, 26, 54, 61])
    for (let j = 0; j < 9; j++)
      if (j < 6 || BAY[(j % 4) * 4 + (a % 4)] > 7) R(g, j % 3 === 2 ? K.stone[0] : K.stone[1], x + a, b + j);
  const gr =
    env.season === 'winter' ? [C.d, '#dbe5f3'] : [mix(C.d, K.grass[0], 0.4), mix(C.g, K.grass[1], 0.5)];
  for (const [a, h] of [
    [-7, 4],
    [-4, 6],
    [-2, 4],
    [1, 5],
    [4, 3],
    [36, 3],
    [78, 3],
    [111, 3],
    [114, 5],
    [117, 6],
    [120, 4],
  ]) {
    R(g, gr[0], x + a, b + 2 - h, 1, h);
    R(g, gr[1], x + a + 1, b + 3 - h, 1, h - 1);
    R(g, gr[0], x + a + 2, b + 4 - h, 1, Math.max(1, h - 2));
  }
};
const wall = (
  g: Ctx,
  x: number,
  y: number,
  w: number,
  h: number,
  pal = K4.brick,
  a = 0.78,
  z = 0.4,
  tex = BRK,
) => dz(g, x, y, w, h, pal, (u, v, i, j) => a - v * z + tex(i, j));
const coping = (g: Ctx, x: number, y: number, w: number) => {
  R(g, K4.rim, x, y, w, 1);
  R(g, K4.stone[1], x, y + 1, w, 1);
  R(g, K4.brick[0], x, y + 2, w, 1);
};
const band = (g: Ctx, x: number, y: number, w: number) => {
  R(g, K4.stone[3], x, y, w, 1);
  R(g, K4.stone[1], x, y + 1, w, 1);
  R(g, K4.stone[0], x, y + 2, w, 1);
};
const footing = (g: Ctx, x: number, b: number, w: number, env: Env, dw = w) => {
  const C = SEAS[env.season],
    m = (w - dw) >> 1;
  for (let j = 0; j < 9; j++)
    for (let i = m - 5; i < w - m + 5; i++) {
      const e = Math.max(0, j - 4) * 3 + Math.max(0, m - i, i - (w - m)) * 3;
      if (e <= BAY[(j % 4) * 4 + ((i + 8) % 4)])
        R(g, j % 4 === 3 || (i + (j >> 2) * 5 + 10) % 10 === 0 ? C.pl : C.p, x + i, b + j);
    }
  g.globalAlpha = 0.5;
  for (let j = 0; j < 5; j++)
    for (let i = -4; i < w + 4; i++)
      if (BAY[(j % 4) * 4 + ((i + 8) % 4)] > j * 3.4) R(g, K4.slate[0], x + i, b + j);
  g.globalAlpha = 1;
};
const tufts = (g: Ctx, x: number, b: number, w: number, env: Env) => {
  const C = SEAS[env.season],
    q = env.season === 'winter' ? [C.d, '#dbe5f3'] : [mix(C.d, K4.grass[0], 0.4), mix(C.g, K4.grass[1], 0.5)];
  for (const [a, h] of [
    [-7, 4],
    [-4, 6],
    [-1, 4],
    [2, 5],
    [6, 3],
    [w - 10, 3],
    [w - 6, 5],
    [w - 2, 4],
    [w + 1, 6],
    [w + 4, 4],
  ]) {
    R(g, q[0], x + a, b + 2 - h, 1, h);
    R(g, q[1], x + a + 1, b + 3 - h, 1, h - 1);
    R(g, q[0], x + a + 2, b + 4 - h, 1, Math.max(1, h - 2));
  }
};
/* arched or square window; dark when the building is closed */
const pane = (
  g: Ctx,
  x: number,
  y: number,
  w: number,
  h: number,
  { arch = 0, dark = 0, frame = K4.wood[0], rows = 1 } = {},
) => {
  for (let j = 0; j < arch; j++) {
    const q = [3, 1, 0][j + 3 - arch];
    R(g, K4.stone[1], x - 1 + q, y - arch + j - 1, w + 2 - q * 2, 1);
    R(g, dark ? K4.slate[1] : K4.pane, x + q, y - arch + j, w - q * 2, 1);
  }
  if (!arch) R(g, K4.stone[2], x - 1, y - 2, w + 2, 2);
  if (dark) dz(g, x, y, w, h, K4.slate, (u, v, i, j) => 0.25 + ((i + j) % 9 < 2 ? 0.35 : 0) + (1 - v) * 0.15);
  else R(g, K4.pane, x, y, w, h);
  R(g, frame, x + (w >> 1), y - (arch ? arch - 1 : 0), 1, h + (arch ? arch - 1 : 0));
  for (let r = 1; r <= rows; r++) R(g, frame, x, y + Math.round((h * r) / (rows + 1)), w, 1);
  R(g, K4.stone[2], x - 1, y + h, w + 2, 1);
  R(g, K4.stone[0], x - 1, y + h + 1, w + 2, 1);
};
const doorway = (g: Ctx, cx: number, b: number, w: number, h: number, pal = K4.glow, arch = 1) => {
  const x = cx - (w >> 1);
  for (let j = 0; j < (arch ? 3 : 1); j++) {
    const q = arch ? [4, 2, 0][j] : 0;
    R(g, K4.stone[j ? 1 : 2], x - 2 + q, b - h - 2 + j, w + 4 - q * 2, 1);
  }
  R(g, K4.brick[0], x - 1, b - h + 1, w + 2, h - 1);
  dz(g, x, b - h + 1, w, h - 1, pal, (u, v) => 1.05 - Math.abs(u - 0.5) * 1.1 - v * 0.25);
};
const leaf = (g: Ctx, cx: number, b: number, w: number, h: number, c0: string, c1: string) => {
  for (const x of [cx - (w >> 1), cx + 1]) {
    const q = (w >> 1) - 1;
    R(g, c1, x, b - h, q, h);
    R(g, c0, x + q, b - h, 1, h);
    R(g, K4.pane, x + 2, b - h + 3, q - 4, (h * 0.4) | 0);
    R(g, c0, x + 2, b - 8, q - 4, 1);
    R(g, c0, x + 2, b - 4, q - 4, 1);
  }
  R(g, K4.glow[2], cx - 2, b - (h >> 1) + 2, 1, 3);
  R(g, K4.glow[2], cx + 2, b - (h >> 1) + 2, 1, 3);
};
const hip = (g: Ctx, x: number, y: number, w: number, h: number, ins: number) => {
  for (let j = 0; j < h; j++) {
    const q = Math.round(ins * (1 - j / (h - 1)));
    dz(
      g,
      x + q,
      y + j,
      w - q * 2,
      1,
      K4.slate,
      (u, v, i) =>
        0.8 - (j / h) * 0.5 + ((i + q + (j >> 2) * 3) % 7 === 0 ? -0.18 : 0) + (j % 4 === 3 ? -0.12 : 0),
    );
  }
  R(g, K4.rim, x + ins, y, w - ins * 2, 1);
};
const gable = (
  g: Ctx,
  cx: number,
  y: number,
  w: number,
  h: number,
  f: (a: number, y: number, w: number, j: number) => void,
) => {
  for (let j = 0; j < h; j++) {
    const q = Math.max(1, Math.round(((w / 2) * j) / (h - 1)));
    f(cx - q, y + j, q * 2, j);
    R(g, K4.rim, cx - q - 1, y + j, 2, 1);
    R(g, K4.stone[1], cx + q - 1, y + j, 2, 1);
  }
};
const column = (g: Ctx, x: number, b: number, h: number, w = 6) => {
  dz(g, x, b - h, w, h, K4.stone, (u, v, i) => 1 - Math.abs(i - 1.5) * 0.17 - v * 0.12);
  R(g, K4.stone[3], x - 1, b - h, w + 2, 1);
  R(g, K4.stone[1], x - 1, b - h + 1, w + 2, 1);
  R(g, K4.stone[2], x - 1, b - 2, w + 2, 2);
};
const stair = (g: Ctx, x: number, b: number, w: number, n = 2) => {
  for (let j = 0; j < n; j++) {
    R(g, K4.stone[3], x - j * 2, b - n * 2 + j * 2, w + j * 4, 1);
    R(g, K4.stone[1], x - j * 2, b - n * 2 + j * 2 + 1, w + j * 4, 1);
  }
};
const sconce = (g: Ctx, x: number, y: number) => {
  R(g, K4.slate[0], x, y, 2, 1);
  R(g, K4.lampc, x, y + 1, 2, 3);
};
/** Tape, a label and two cones across a building that is closed. */
const closed = (g: Ctx, x: number, b: number, w: number, t: string, tw: number, y: number) => {
  for (let i = 3; i < w - 3; i++) {
    const j = Math.round(Math.sin(((i - 3) / (w - 6)) * Math.PI) * 7);
    R(g, (i >> 2) % 2 ? K4.slate[0] : TY, x + i, b - y - 5 + j, 1, 3);
  }
  R(g, '#a87c3c', x + (w >> 1) - (tw >> 1), b - y + 1, tw, 11);
  R(g, TY, x + (w >> 1) - (tw >> 1), b - y, tw, 10);
  word(g, t, x + (w >> 1), b - y + 3, K4.slate[0]);
  for (const c of [(w >> 1) - 24, (w >> 1) + 17]) {
    R(g, K4.rim, x + c + 2, b - 1, 3, 3);
    R(g, DULL, x + c + 1, b + 2, 5, 2);
    R(g, '#c07858', x + c + 1, b + 4, 5, 2);
    R(g, K4.brick[1], x + c - 1, b + 6, 9, 1);
  }
};
/* red-brick heritage post office */
const order: Draw = (g, x, b, env) => {
  footing(g, x, b, 96, env, 40);
  hip(g, x - 1, b - 60, 98, 16, 12);
  wall(g, x, b - 44, 96, 44);
  R(g, K4.stone[2], x - 1, b - 45, 98, 1);
  R(g, K4.stone[0], x - 1, b - 44, 98, 1);
  R(g, K4.stone[1], x, b - 5, 96, 1);
  dz(g, x, b - 4, 96, 4, K4.stone, (u, v, i) => 0.4 + (i % 12 === 0 ? -0.3 : 0));
  gable(g, x + 48, b - 82, 54, 18, (a, y, w, j) =>
    dz(g, a, y, w, 1, K4.brick, (u, v, i) => 0.9 + BRK(i + a - x, j)),
  );
  wall(g, x + 21, b - 65, 54, 65, K4.brick, 0.9, 0.4);
  disc(g, K4.stone[1], x + 48, b - 71, 4);
  disc(g, K4.paint, x + 48, b - 71, 3);
  R(g, K4.slate[0], x + 48, b - 73, 1, 3);
  R(g, K4.slate[0], x + 48, b - 71, 2, 1);
  dz(g, x + 24, b - 63, 48, 20, K4.stone, (u, v, i, j) =>
    i < 1 || j < 1 ? 1 : i > 46 || j > 18 ? 0.1 : 0.72,
  );
  sign(g, env.name, x + 48, b - 61, SIGNS.order, INKS, K4.stone[2]);
  for (const a of [4, 78]) pane(g, x + a, b - 33, 13, 19, { arch: 3, dark: 1, rows: 2 });
  doorway(g, x + 48, b, 24, 34, [K4.slate[0], K4.slate[1]]);
  leaf(g, x + 48, b, 22, 28, K4.red[0], K4.red[1]);
  sconce(g, x + 30, b - 28);
  sconce(g, x + 64, b - 28);
  R(g, K4.red[1], x + 80, b - 11, 11, 12);
  R(g, K4.red[0], x + 89, b - 11, 2, 12);
  R(g, K4.rim, x + 80, b - 12, 11, 1);
  R(g, K4.brick[0], x + 82, b - 8, 6, 1);
  tufts(g, x, b, 96, env);
};
/* Distillery District warehouse */
const inv: Draw = (g, x, b, env) => {
  footing(g, x, b, 120, env, 56);
  hip(g, x - 1, b - 66, 122, 12, 10);
  wall(g, x, b - 54, 120, 54, K4.brick, 0.7, 0.4);
  gable(g, x + 60, b - 78, 84, 24, (a, y, w, j) =>
    dz(g, a, y, w, 1, K4.brick, (u, v, i) => 0.84 + BRK(i + a - x, j)),
  );
  coping(g, x - 1, b - 55, 20);
  coping(g, x + 101, b - 55, 20);
  R(g, K4.wood[0], x + 59, b - 74, 2, 3);
  R(g, K4.stone[0], x + 60, b - 71, 1, 6);
  R(g, K4.stone[1], x + 59, b - 65, 3, 2);
  pane(g, x + 44, b - 64, 8, 7, { dark: 1 });
  pane(g, x + 69, b - 64, 8, 7, { dark: 1 });
  dz(g, x + 22, b - 54, 76, 12, K4.brick, (u, v, i, j) =>
    j < 1 || j > 10 || i < 1 || i > 74 ? 0.5 : 0.1 + ((i * 7 + j * 5) % 19 === 0 ? 0.2 : 0),
  );
  sign(g, env.name, x + 60, b - 51, SIGNS.inv, K4.paint, K4.brick[1]);
  for (const a of [8, 27, 81, 100]) {
    pane(g, x + a, b - 32, 11, 15, { arch: 3, dark: 1, rows: 2 });
    R(g, K4.grass[0], x + a - 4, b - 32, 3, 15);
    R(g, K4.grass[0], x + a + 12, b - 32, 3, 15);
  }
  for (const a of [2, 117]) R(g, K4.brick[0], x + a, b - 50, 1, 48);
  doorway(g, x + 60, b, 28, 36, [K4.slate[0], K4.slate[1]]);
  for (const a of [47, 61]) {
    R(g, K4.grass[0], x + a, b - 34, 12, 34);
    for (let j = 0; j < 3; j++) R(g, mix(K4.grass[0], K4.slate[0], 0.5), x + a, b - 32 + j * 12, 12, 1);
    for (let j = 0; j < 11; j++) R(g, mix(K4.grass[0], K4.slate[0], 0.5), x + a + j, b - 12 + j);
  }
  for (const [a, q] of [
    [4, 0],
    [14, 1],
  ]) {
    R(g, '#c88c68', x + a, b - 11 + q, 9, 12);
    R(g, K4.glow[0], x + a + 7, b - 11 + q, 2, 12);
    R(g, K4.slate[1], x + a, b - 8 + q, 9, 1);
    R(g, K4.slate[1], x + a, b - 2 + q, 9, 1);
  }
  R(g, '#c88c68', x + 98, b - 12, 14, 13);
  R(g, K4.glow[0], x + 98, b - 12, 14, 1);
  R(g, K4.glow[0], x + 110, b - 12, 2, 13);
  R(g, K4.glow[0], x + 98, b - 6, 14, 1);
  tufts(g, x, b, 120, env);
};
/* Carnegie-style public library */
const book: Draw = (g, x, b, env) => {
  footing(g, x, b, 116, env, 44);
  hip(g, x + 1, b - 65, 114, 15, 14);
  wall(g, x, b - 50, 116, 50, K4.brick, 0.92, 0.36);
  band(g, x - 1, b - 51, 118);
  dz(g, x, b - 9, 116, 9, K4.stone, (u, v, i, j) => 0.55 - v * 0.25 + BLK(i, j));
  band(g, x - 1, b - 10, 118);
  for (const a of [0, 34, 77, 111])
    for (let j = 0; j < 9; j++) R(g, K4.stone[j % 2 ? 1 : 2], x + a, b - 47 + j * 4, j % 2 ? 4 : 5, 3);
  for (const a of [8, 86]) {
    pane(g, x + a, b - 35, 22, 21, { arch: 3, rows: 1 });
    for (let i = 0; i < 9; i++) {
      R(
        g,
        [K4.red[1], K4.slate[2], K4.grass[0], K4.glow[0]][(i * 3) % 4],
        x + a + 1 + i * 2 + (i > 4 ? 1 : 0),
        b - 20 + (i % 3 ? 0 : 1),
        1,
        5 - (i % 3 ? 0 : 1),
      );
      R(
        g,
        [K4.slate[1], K4.red[0], K4.glow[1], K4.grass[0]][(i * 5) % 4],
        x + a + 1 + i * 2 + (i > 4 ? 1 : 0),
        b - 30 + (i % 2),
        1,
        5 - (i % 2),
      );
    }
  }
  gable(g, x + 58, b - 83, 74, 14, (a, y, w) => dz(g, a, y, w, 1, K4.stone, () => 0.8));
  disc(g, K4.stone[0], x + 58, b - 74, 3);
  disc(g, K4.glow[1], x + 58, b - 74, 2);
  dz(g, x + 20, b - 69, 76, 21, K4.stone, (u, v, i, j) => (j < 1 ? 1 : j > 19 ? 0.05 : 0.74 - v * 0.1));
  sign(g, env.name, x + 58, b - 66, SIGNS.book, INKS, K4.stone[2]);
  doorway(g, x + 58, b - 4, 28, 34);
  leaf(g, x + 58, b - 4, 18, 25, K4.slate[0], K4.slate[2]);
  for (const a of [38, 72]) column(g, x + a, b - 4, 43);
  sconce(g, x + 47, b - 28);
  sconce(g, x + 67, b - 28);
  stair(g, x + 36, b, 44);
  tufts(g, x, b, 116, env);
};
/* limestone hall inspired by Union Station */
const mus: Draw = (g, x, b, env) => {
  const lime = [K4.stone[0], K4.stone[1], K4.stone[2], K4.stone[3]];
  footing(g, x, b, 116, env, 50);
  R(g, K4.slate[1], x + 58, b - 99, 1, 18);
  R(g, K4.red[1], x + 59, b - 98, 9, 6);
  R(g, DULL, x + 62, b - 98, 3, 6);
  wall(g, x + 26, b - 82, 64, 16, lime, 0.86, 0.2, BLK);
  R(g, K4.rim, x + 25, b - 83, 66, 1);
  R(g, K4.stone[1], x + 25, b - 82, 66, 1);
  wall(g, x + 12, b - 70, 92, 8, lime, 0.8, 0.2, BLK);
  R(g, K4.rim, x + 11, b - 71, 15, 1);
  R(g, K4.rim, x + 90, b - 71, 15, 1);
  wall(g, x, b - 62, 116, 62, lime, 0.84, 0.38, BLK);
  R(g, K4.rim, x - 2, b - 63, 120, 1);
  R(g, K4.stone[2], x - 2, b - 62, 120, 2);
  R(g, K4.stone[0], x - 2, b - 60, 120, 1);
  for (let i = 1; i < 115; i += 5) R(g, K4.stone[0], x + i, b - 59, 2, 1);
  sign(g, env.name, x + 58, b - 78, SIGNS.mus, INKS, K4.stone[2]);
  R(g, K4.stone[0], x + 23, b - 47, 70, 1);
  dz(g, x + 23, b - 46, 70, 42, K4.slate, (u, v) => 0.3 - v * 0.2);
  for (const a of [31, 79]) {
    R(g, K4.pane, x + a, b - 38, 6, 13);
    R(g, K4.slate[1], x + a, b - 32, 6, 1);
    R(g, K4.pane, x + a, b - 21, 6, 12);
  }
  doorway(g, x + 58, b - 4, 20, 37, K4.glow, 0);
  R(g, K4.slate[1], x + 48, b - 30, 20, 1);
  R(g, K4.slate[1], x + 58, b - 30, 1, 26);
  for (const a of [23, 39, 71, 87]) column(g, x + a, b - 4, 42);
  disc(g, K4.stone[0], x + 58, b - 52, 5);
  disc(g, K4.paint, x + 58, b - 52, 4);
  R(g, K4.slate[0], x + 58, b - 55, 1, 4);
  R(g, K4.slate[0], x + 58, b - 52, 3, 1);
  for (const a of [6, 102]) pane(g, x + a, b - 40, 9, 22, { arch: 3, rows: 2, frame: K4.slate[1] });
  stair(g, x + 20, b, 76);
  tufts(g, x, b, 116, env);
};
/* brick community gym */
const hoop: Draw = (g, x, b, env) => {
  footing(g, x, b, 96, env, 38);
  for (let j = 0; j < 24; j++) {
    const q = Math.round(Math.sqrt(1 - ((23 - j) / 24) ** 2) * 49);
    dz(
      g,
      x + 48 - q,
      b - 70 + j,
      q * 2,
      1,
      K4.slate,
      (u, v, i) => 0.84 - (j / 24) * 0.5 + ((i - q + 980) % 10 === 0 ? -0.2 : 0),
    );
    R(g, K4.rim, x + 48 - q, b - 70 + j, j < 3 ? q * 2 : 2, 1);
  }
  wall(g, x, b - 46, 96, 46, K4.brick, 0.86, 0.4);
  coping(g, x - 1, b - 47, 98);
  dz(g, x + 18, b - 57, 60, 14, K4.brick, (u, v, i, j) =>
    i < 1 || i > 58 || j < 1 || j > 12 ? 0.6 : 0.1 + ((i * 7 + j * 5) % 19 === 0 ? 0.2 : 0),
  );
  R(g, K4.rim, x + 18, b - 58, 60, 1);
  sign(g, env.name, x + 48, b - 53, SIGNS.hoop, K4.paint, K4.brick[1]);
  for (const a of [5, 17]) pane(g, x + a, b - 36, 9, 13, { rows: 2 });
  doorway(g, x + 48, b, 26, 33);
  leaf(g, x + 48, b, 22, 26, K4.wood[0], K4.wood[1]);
  sconce(g, x + 31, b - 28);
  sconce(g, x + 63, b - 28);
  R(g, K4.stone[0], x + 69, b - 39, 22, 16);
  R(g, DULL, x + 70, b - 38, 20, 14);
  R(g, K4.red[0], x + 76, b - 33, 8, 1);
  R(g, K4.red[0], x + 76, b - 33, 1, 6);
  R(g, K4.red[0], x + 83, b - 33, 1, 6);
  R(g, '#c8703e', x + 75, b - 26, 10, 2);
  for (let j = 0; j < 6; j++)
    for (let i = 0; i < 8; i++)
      if ((i + j) % 3 === 0 && i >= j / 3 && i < 8 - j / 3) R(g, DULL, x + 76 + i, b - 24 + j);
  for (const [a, q] of [
    [82, -3],
    [89, -1],
  ]) {
    disc(g, K4.brick[1], x + a, b + q, 3);
    disc(g, '#c8703e', x + a, b + q, 2);
    R(g, K4.brick[1], x + a, b + q - 2, 1, 5);
  }
  R(g, K4.wood[1], x + 7, b - 5, 20, 2);
  R(g, K4.wood[0], x + 9, b - 3, 2, 4);
  R(g, K4.wood[0], x + 23, b - 3, 2, 4);
  tufts(g, x, b, 96, env);
};
/* old stone bank */
const card: Draw = (g, x, b, env) => {
  const st = K4.stone;
  footing(g, x, b, 96, env, 40);
  gable(g, x + 48, b - 77, 98, 21, (a, y, w, j) =>
    dz(g, a, y, w, 1, st, (u) => (j > 16 ? 0.95 : 0.5 + u * 0.12)),
  );
  disc(g, st[0], x + 48, b - 64, 6);
  disc(g, K4.glow[1], x + 48, b - 64, 5);
  disc(g, K4.glow[2], x + 47, b - 65, 3);
  R(g, K4.glow[0], x + 48, b - 67, 1, 7);
  R(g, K4.glow[0], x + 46, b - 66, 4, 1);
  R(g, K4.glow[0], x + 46, b - 62, 4, 1);
  dz(g, x - 1, b - 56, 98, 13, st, (u, v, i, j) => (j < 1 ? 1 : j > 11 ? 0.05 : 0.78 - v * 0.12));
  sign(g, env.name, x + 48, b - 52, SIGNS.card, INKS, K4.stone[2]);
  wall(g, x + 2, b - 43, 92, 39, K4.slate, 0.62, 0.35, BLK);
  for (const a of [19, 67]) pane(g, x + a, b - 36, 9, 20, { dark: 1, rows: 2 });
  doorway(g, x + 48, b - 4, 22, 33, [K4.slate[0], K4.slate[1]], 0);
  leaf(g, x + 48, b - 4, 20, 29, K4.wood[0], K4.wood[1]);
  for (const a of [5, 28, 61, 84]) column(g, x + a, b - 4, 39, 7);
  stair(g, x - 1, b, 98);
  tufts(g, x, b, 96, env);
};
/* Queen Street department store */
const tre: Draw = (g, x, b, env) => {
  footing(g, x, b, 140, env, 58);
  R(g, K4.slate[1], x + 70, b - 112, 1, 16);
  R(g, K4.slate[2], x + 71, b - 111, 11, 7);
  R(g, K4.glow[2], x + 75, b - 109, 3, 3);
  wall(g, x + 40, b - 97, 60, 14, K4.stone, 0.84, 0.2, BLK);
  R(g, K4.rim, x + 38, b - 98, 64, 1);
  R(g, K4.stone[1], x + 38, b - 97, 64, 1);
  disc(g, K4.stone[0], x + 70, b - 89, 5);
  disc(g, K4.paint, x + 70, b - 89, 4);
  R(g, K4.slate[0], x + 70, b - 92, 1, 4);
  R(g, K4.slate[0], x + 70, b - 89, 3, 1);
  wall(g, x, b - 84, 140, 84, K4.brick, 0.9, 0.34);
  R(g, K4.rim, x - 2, b - 85, 144, 1);
  R(g, K4.stone[2], x - 2, b - 84, 144, 2);
  R(g, K4.stone[0], x - 2, b - 82, 144, 1);
  for (let i = 0; i < 140; i += 5) R(g, K4.brick[0], x + i, b - 81, 2, 1);
  for (let i = 0; i < 5; i++) pane(g, x + 11 + i * 25, b - 71, 18, 13, { arch: 3, rows: 1 });
  for (const a of [0, 30, 55, 80, 105, 135])
    dz(g, x + a, b - 79, 5, 23, K4.stone, (u, v, i, j) => 0.85 - u * 0.3 + (j % 7 === 6 ? -0.2 : 0));
  dz(g, x - 1, b - 55, 142, 14, K4.slate, (u, v, i, j) => (j < 1 ? 1 : j > 12 ? 0 : 0.2));
  sign(g, env.name, x + 70, b - 51, SIGNS.tre, K4.glow[2], K4.slate[1]);
  for (const a of [31, 103]) {
    R(g, K4.glow[1], x + a, b - 49, 6, 1);
    R(g, K4.glow[1], x + a + 2, b - 50, 2, 3);
  }
  for (const [a, w] of [
    [6, 43],
    [91, 43],
  ]) {
    R(g, K4.brick[0], x + a - 1, b - 32, w + 2, 26);
    R(g, K4.pane, x + a, b - 31, w, 24);
    for (const q of [14, 28]) R(g, K4.wood[0], x + a + q, b - 31, 1, 24);
    R(g, K4.wood[0], x + a, b - 24, w, 1);
    [K4.red[1], K4.slate[2], K4.grass[0], K4.glow[0], K4.red[0], K4.slate[1]].forEach((c, i) => {
      R(g, c, x + a + 2 + i * 7, b - 13 + (i % 2) * 2, 5, 6 - (i % 2) * 2);
      if (i % 2) R(g, c, x + a + 3 + i * 7, b - 18, 3, 5);
    });
    for (let i = -1; i < w + 1; i++) {
      const q = (i >> 2) % 2;
      for (let j = 0; j < 6; j++) if (j < 5 || i % 4) R(g, q ? K4.paint : K4.slate[2], x + a + i, b - 39 + j);
    }
    R(g, K4.rim, x + a - 1, b - 40, w + 2, 1);
  }
  dz(g, x, b - 6, 140, 6, K4.stone, (u, v, i, j) => 0.5 - v * 0.3 + BLK(i, j));
  doorway(g, x + 70, b, 34, 37);
  R(g, K4.slate[1], x + 53, b - 29, 34, 1);
  for (const a of [61, 70, 78]) R(g, K4.slate[1], x + a, b - 29, 1, 29);
  for (const a of [50, 87]) dz(g, x + a, b - 40, 4, 40, K4.stone, (u, v) => 0.95 - u * 0.3 - v * 0.2);
  sconce(g, x + 51, b - 28);
  sconce(g, x + 88, b - 28);
  stair(g, x + 51, b + 1, 39, 1);
  tufts(g, x, b, 140, env);
};

const draw: Record<BuildingId, Draw> = { tre, hoop, book, card, car, order, inv, mus };
/** Where the tape sits and how wide its label is, per building. */
const TAPE: Partial<Record<BuildingId, { y: number; tw: number }>> = {
  order: { y: 24, tw: 46 },
  inv: { y: 25, tw: 32 },
  card: { y: 25, tw: 30 },
};

export function drawBuilding(id: BuildingId, g: Ctx, x: number, b: number, env: Env) {
  draw[id](g, x, b, env);
  if (!env.closed) return;
  const tape = TAPE[id];
  const tw = Math.max(tape?.tw ?? 0, measureWord(env.closed) + 4);
  closed(g, x, b, BUILDINGS[id].w, env.closed, tw, tape?.y ?? 26);
}
