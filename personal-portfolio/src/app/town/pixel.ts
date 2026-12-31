// Canvas pixel helpers, copied from the approved prototype. Browser only, apart from the colour maths.
import { INK } from './palette.ts';

export type Ctx = CanvasRenderingContext2D;

export const R = (g: Ctx, f: string, x: number, y: number, w = 1, h = 1) => {
  g.fillStyle = f;
  g.fillRect(Math.round(x), Math.round(y), w, h);
};

export const mk = (w: number, h: number, f: (g: Ctx) => void) => {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  const g = c.getContext('2d', { willReadFrequently: true })!;
  g.imageSmoothingEnabled = false;
  f(g);
  return c;
};

export const hx = (h: string) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));

export const mix = (from: string, to: string, t: number) => {
  const a = hx(from);
  const b = hx(to);
  return (
    '#' +
    a
      .map((v, i) =>
        Math.round(v + (b[i] - v) * t)
          .toString(16)
          .padStart(2, '0'),
      )
      .join('')
  );
};

export const dk = (c: string, t = 0.25) => mix(c, '#2a1658', t);
export const lt = (c: string, t = 0.3) => mix(c, '#ffe6a8', t);

export const disc = (g: Ctx, f: string, cx: number, cy: number, r: number, q = 1) => {
  g.fillStyle = f;
  for (let y = -r; y <= r; y++) {
    const w = Math.floor(Math.sqrt(r * r - y * y + r * 0.6) * q);
    g.fillRect(Math.round(cx - w), Math.round(cy + y), w * 2 + 1, 1);
  }
};

/** Seeded random numbers, so the town is laid out the same way on every visit. */
export const rng = (seed: number) => {
  let s = seed;
  return () => {
    s = Math.imul(s ^ (s >>> 15), 1 | s);
    s ^= s + Math.imul(s ^ (s >>> 7), 61 | s);
    return ((s ^ (s >>> 14)) >>> 0) / 4294967296;
  };
};

export const BAY = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

/** Draws with `f`, then puts a one pixel outline around everything opaque. */
export const ol = (w: number, h: number, f: (g: Ctx) => void, o = INK) =>
  mk(w + 2, h + 2, (g) => {
    g.save();
    g.translate(1, 1);
    f(g);
    g.restore();
    const W = w + 2,
      H = h + 2,
      d = g.getImageData(0, 0, W, H),
      s = new Uint8ClampedArray(d.data),
      A = (x: number, y: number) => x >= 0 && y >= 0 && x < W && y < H && s[(y * W + x) * 4 + 3] > 200,
      c = hx(o);
    for (let y = 0; y < H; y++)
      for (let x = 0; x < W; x++)
        if (!A(x, y) && (A(x - 1, y) || A(x + 1, y) || A(x, y - 1) || A(x, y + 1)))
          d.data.set([...c, 255], (y * W + x) * 4);
    g.putImageData(d, 0, 0);
  });

/** Fills a rectangle with `pal`, ordered-dithered by the brightness `f` returns (null is empty). */
export const dz = (
  g: Ctx,
  x: number,
  y: number,
  w: number,
  h: number,
  pal: string[],
  f: (u: number, v: number, i: number, j: number) => number | null,
) => {
  x = Math.round(x);
  y = Math.round(y);
  const n = pal.length - 1;
  for (let j = 0; j < h; j++)
    for (let i = 0; i < w; i++) {
      const v = f(i / w, j / h, i, j);
      if (v === null) continue;
      const q = Math.max(
        0,
        Math.min(
          n,
          Math.floor(Math.max(0, Math.min(1, v)) * n + BAY[((y + j) % 4) * 4 + ((x + i) % 4)] / 16),
        ),
      );
      g.fillStyle = pal[q];
      g.fillRect(x + i, y + j, 1, 1);
    }
};

/** A box with a one pixel dark edge. */
export const bx = (g: Ctx, c: string, x: number, y: number, w: number, h: number) => {
  R(g, INK, x, y, w, h);
  R(g, c, x + 1, y + 1, w - 2, h - 2);
};

// The canvas font family comes from next/font, so it is only known in the browser.
let signFont = 'monospace';
export const setSignFont = (family: string) => {
  signFont = family;
};

const signContext = (width: number) => {
  const q = mk(width, 12, () => {}).getContext('2d')!;
  q.font = `8px ${signFont}`;
  return q;
};

export const measureWord = (s: string) => Math.ceil(signContext(1).measureText(s).width);

/** Stamps `s` in the pixel font, centred on `cx`, with hard edges. */
export const word = (g: Ctx, s: string, cx: number, y: number, c: string) => {
  const width = Math.max(160, measureWord(s) + 2);
  const q = signContext(width);
  q.fillStyle = '#000';
  q.fillText(s, 1, 9);
  const d = q.getImageData(0, 0, width, 12).data;
  let a = width,
    b = 0;
  const on: [number, number][] = [];
  for (let j = 0; j < 12; j++)
    for (let i = 0; i < width; i++)
      if (d[(j * width + i) * 4 + 3] > 120) {
        on.push([i, j]);
        a = Math.min(a, i);
        b = Math.max(b, i);
      }
  const x = Math.round(cx - (b - a + 1) / 2) - a;
  for (const [i, j] of on) R(g, c, x + i, y + j - 4);
};
