// Sky, sun, skyline, tower and water, plus cast shadows. Copied from the approved prototype.
import { HZ, SHORE } from './layouts.ts';
import type { Sky } from './palette.ts';
import { BAY, R, disc, mix, mk, rng, type Ctx } from './pixel.ts';
import type { Sun } from './sun.ts';

const rad = Math.PI / 180;

export function sky2(g: Ctx, W: number, s: Sun, P: Sky, tower: number) {
  for (let y = 0; y < HZ; y++)
    for (let x = 0; x < W; x++) {
      const v = Math.min(4.99, (y / HZ) * 5),
        i = Math.floor(v);
      R(g, (v - i) * 16 > BAY[(y % 4) * 4 + (x % 4)] ? P.sky[i + 1] : P.sky[i], x, y);
    }
  const q0 = rng(33);
  if (P.lit > 0.95 && s.alt < -6)
    for (let i = 0; i < W / 7; i++) {
      const b = q0();
      R(g, b < 0.3 ? '#ffffff' : '#8f98d8', q0() * W, q0() * (HZ - 34));
    }
  const up = s.alt > -2,
    sx = up ? W * (0.06 + 0.88 * s.p) : W * (0.2 + 0.6 * ((((s.ha / rad + 360) % 360) - 90) / 180)),
    sy = up ? HZ - 120 * Math.pow(Math.max(0, s.alt) / 70, 0.6) + 3 : 30;
  if (up) {
    disc(g, mix('#ffb060', '#fff0b0', Math.min(1, Math.max(0, s.alt / 15))), sx, sy, 10);
    disc(g, '#fff8dc', sx, sy, 7);
  } else if (s.alt < -6) {
    disc(g, '#f0ecd8', sx, sy, 8);
    disc(g, P.sky[1], sx + 4, sy - 2, 7);
  }
  const r = rng(21);
  for (let i = 0; i < W / 30; i++) {
    const x = r() * W,
      y = 10 + r() * (HZ - 56),
      w = 16 + r() * 36;
    R(g, P.cl, x, y, w, 2);
    R(g, P.cl, x + 5, y - 1, (w * 0.55) | 0, 1);
  }
  const cx = tower,
    row = (c: string, rim: string, a: number, b: number, wa: number, wb: number, lit: number, sd: number) => {
      const q = rng(sd);
      let x = -4;
      while (x < W) {
        const w = Math.floor(wa + q() * (wb - wa)),
          // Buildings are tallest around the tower, however wide the town is.
          near = 1 - Math.min(1, Math.abs(x + w / 2 - cx) / Math.min(W * 0.55, 460)),
          h = Math.floor(a + (b - a) * (0.35 * q() + 0.65 * near * (0.55 + 0.45 * q())));
        R(g, c, x, HZ - h, w, h);
        R(g, rim, s.p < 0.5 && up ? x : x + w - 1, HZ - h, 1, h);
        const z = q();
        if (z < 0.25) R(g, c, x + (w >> 1), HZ - h - 6, 1, 6);
        else if (z < 0.5) R(g, c, x + 2, HZ - h - 3, w - 4, 3);
        for (let y = HZ - h + 3; y < HZ - 2; y += 3)
          for (let k = x + 2; k < x + w - 2; k += 3) {
            const u = q(),
              v = q();
            if (u < lit) R(g, mix(rim, v < 0.7 ? '#ffdf8e' : '#ffb06a', P.lit), k, y);
          }
        x += w + Math.floor(q() * 2);
      }
    };
  row(P.far, P.farR, 24, 78, 11, 21, 0.08, 4);
  row(P.near, P.nearR, 14, 64, 11, 24, 0.28, 17);
  // Stadium.
  for (let y = 0; y < 18; y++) {
    const w = Math.sqrt(1 - ((17 - y) / 18) ** 2) * 28;
    R(g, y % 5 === 4 ? P.t2 : P.t1, cx - 50 - w, HZ - 25 + y, (w * 2) | 0, 1);
  }
  R(g, P.t2, cx - 78, HZ - 7, 56, 7);
  for (let i = 0; i < 13; i++) R(g, mix(P.t2, '#ffdf8e', P.lit), cx - 75 + i * 4, HZ - 4, 2, 1);
  // CN Tower, drawn down from its tip.
  const ty = HZ - 136;
  for (let y = ty + 52; y < HZ; y++) {
    const w = 2 + (y - ty - 52) ** 2 / 1050;
    R(g, P.t1, cx - w, y, Math.max(4, Math.round(w * 2)));
    R(g, P.t2, cx + w * 0.3, y, Math.max(1, Math.round(w * 0.7)));
  }
  R(g, P.t1, cx - 2, ty + 22, 4, 30);
  R(g, P.t2, cx + 1, ty + 22, 1, 30);
  R(g, P.t1, cx - 1, ty, 2, 22);
  R(g, '#ff4a5a', cx - 1, ty, 2, 4);
  R(g, P.t2, cx - 4, ty + 30, 8, 3);
  R(g, P.t1, cx - 10, ty + 42, 20, 3);
  R(g, P.near, cx - 13, ty + 45, 26, 4);
  for (let i = 0; i < 8; i++) R(g, mix(P.t1, '#ffe08a', P.lit), cx - 12 + i * 3, ty + 46, 2, 2);
  R(g, mix(P.t2, '#ff5a6a', 0.4 + 0.6 * P.lit), cx - 12, ty + 49, 24, 1);
  R(g, P.t2, cx - 8, ty + 50, 16, 3);
  for (let y = HZ; y < SHORE; y++)
    g.drawImage(
      g.canvas,
      0,
      Math.max(0, Math.floor(HZ - 1 - (y - HZ) * 8)),
      W,
      1,
      Math.round(Math.sin(y * 1.7) * 2),
      y,
      W,
      1,
    );
  g.globalAlpha = 0.5;
  R(g, P.lake, 0, HZ, W, SHORE - HZ);
  g.globalAlpha = 1;
  const q = rng(8);
  for (let i = 0; i < W / 6; i++) R(g, P.gl, q() * W, HZ + 2 + q() * 11, (3 + q() * 7) | 0, 1);
}
export function cast(g: Ctx, im: HTMLCanvasElement, x: number, base: number, foot: number, s: Sun) {
  const up = s.alt > -1,
    dir = up ? (s.p - 0.5) * 2.4 : 0.35,
    len = up ? Math.min(0.62, 0.2 + 0.5 * Math.exp(-Math.max(0, s.alt) / 18)) : 0.22,
    W = im.width,
    sil = mk(W, im.height, (q) => {
      q.drawImage(im, 0, 0);
      q.globalCompositeOperation = 'source-in';
      q.fillStyle = '#20164a';
      q.fillRect(0, 0, W, im.height);
    }),
    n = Math.min(foot, Math.floor(34 / len));
  for (let y = 0; y < n * len; y++) {
    const h = Math.round(y / len);
    g.drawImage(sil, 0, foot - 1 - h, W, 1, Math.round(x + dir * h * 0.55), base + y - 1, W, 1);
  }
}
