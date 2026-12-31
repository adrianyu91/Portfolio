// Trees, lamp posts, benches and the boat, copied from the approved prototype.
import { CR, GL, O2 } from './palette.ts';
import { R, bx, disc, dz, mix, mk, type Ctx } from './pixel.ts';

export const snowCap = (c: HTMLCanvasElement, n = 3) =>
  mk(c.width, c.height, (g) => {
    g.drawImage(c, 0, 0);
    const a = g.getImageData(0, 0, c.width, c.height).data;
    for (let x = 0; x < c.width; x++)
      for (let y = 0; y < c.height; y++)
        if (a[(y * c.width + x) * 4 + 3] > 200) {
          if (y < c.height - 14) for (let j = 1; j <= n; j++) R(g, j === n ? '#c6d3e8' : '#eaf0f8', x, y + j);
          break;
        }
  });

export const softTree = (g: Ctx, x: number, b: number, c: string, h: string) => {
  const o = mix(c, '#39396a', 0.38);
  R(g, '#5d4458', x - 3, b - 12, 6, 12);
  R(g, '#7d5a5c', x - 2, b - 12, 3, 11);
  disc(g, o, x, b - 22, 13);
  disc(g, c, x, b - 22, 12);
  dz(g, x - 12, b - 34, 25, 25, [o, c], (u, v, i, j) =>
    Math.hypot(i - 12, j - 12) > 11.5 ? null : 1.25 - u * 0.35 - v * 0.75,
  );
  dz(g, x - 9, b - 31, 13, 11, [c, h], (u, v, i, j) =>
    Math.hypot(i - 6, (j - 5) * 1.2) > 6 ? null : 0.95 - u * 0.4 - v * 0.5,
  );
};

/** Canvases, so they can only be made in the browser. */
export const makeProps = () => ({
  pine: mk(30, 44, (g) => {
    R(g, '#5d4458', 12, 34, 6, 8);
    R(g, '#8a4e3a', 13, 34, 4, 7);
    for (let k = 2; k >= 0; k--)
      for (let j = 0; j < 15; j++) {
        const w = 2 + Math.round(j * (0.55 + k * 0.16)),
          y = 2 + k * 9 + j;
        R(g, '#2f5f64', 15 - w - 1, y, w * 2 + 2, 1);
        if (j) R(g, j < 4 ? '#ffffff' : '#4a8a72', 15 - w, y, w * 2, 1);
        if (j > 10) R(g, '#ffffff', 15 - w, y, 3, 1);
      }
  }),
  bare: snowCap(
    mk(30, 40, (g) => {
      const l = (x: number, y: number, w: number, h: number) => R(g, '#7a4c44', x, y, w, h);
      l(14, 12, 3, 27);
      l(8, 16, 2, 7);
      l(9, 22, 6, 2);
      l(21, 12, 2, 9);
      l(16, 20, 6, 2);
      l(4, 12, 2, 6);
      l(5, 17, 4, 2);
      l(11, 6, 2, 8);
      l(12, 13, 3, 2);
      l(24, 8, 2, 5);
      l(22, 12, 3, 2);
    }),
    2,
  ),
  lamp: mk(13, 38, (g) => {
    R(g, O2, 5, 11, 3, 25);
    R(g, '#5a5690', 6, 11, 1, 24);
    bx(g, '#5a5690', 3, 34, 7, 4);
    bx(g, GL, 2, 3, 9, 9);
    R(g, O2, 1, 2, 11, 2);
    R(g, O2, 4, 0, 5, 2);
  }),
  bench: mk(28, 13, (g) => {
    bx(g, '#b8704a', 0, 1, 28, 4);
    bx(g, '#b8704a', 0, 5, 28, 4);
    R(g, O2, 3, 9, 2, 4);
    R(g, O2, 23, 9, 2, 4);
  }),
  boat: mk(20, 24, (g) => {
    for (let i = 0; i < 14; i++) R(g, CR, 11, 2 + i, (1 + i * 0.5) | 0, 1);
    R(g, O2, 10, 1, 1, 17);
    bx(g, '#d8434a', 2, 17, 17, 6);
  }),
});
export type Props = ReturnType<typeof makeProps>;
