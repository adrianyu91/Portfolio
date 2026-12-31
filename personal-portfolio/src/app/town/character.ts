// The walking figure, copied from the approved prototype.
import { INK } from './palette.ts';
import { R, dk, lt, ol } from './pixel.ts';

export type Dir = 'down' | 'up' | 'left' | 'right';
/** Three frames for each direction. */
export type Walker = Record<Dir, HTMLCanvasElement[]>;

export function makeMe(HA: string, TP: string, BG: string, S: string) {
  const ME = {} as Walker;
  for (const d of ['down', 'up', 'left', 'right'] as const)
    ME[d] = [0, 1, 2].map((f) =>
      ol(16, 23, (g) => {
        if (d === 'right') {
          g.translate(16, 0);
          g.scale(-1, 1);
        }
        const side = d === 'left' || d === 'right',
          b = f ? 1 : 0;
        R(g, '#34569c', 5, 16, 3, f === 1 ? 3 : 5);
        R(g, '#2a4480', 9, 16, 3, f === 2 ? 3 : 5);
        R(g, '#fff', 5 - (side ? 1 : 0), f === 1 ? 18 : 21, 4, 2);
        R(g, '#fff', 9 - (side ? 1 : 0), f === 2 ? 18 : 21, 4, 2);
        R(g, TP, 4, 10 + b, 9, 7);
        R(g, lt(TP, 0.25), 4, 10 + b, 9, 1);
        R(g, dk(TP, 0.28), 4, 15 + b, 9, 2);
        if (side) {
          R(g, BG, 10, 10 + b, 4, 6);
          R(g, dk(BG, 0.25), 10, 14 + b, 4, 2);
          R(g, dk(TP, 0.2), 7, 11 + b, 3, 4);
          R(g, S, 7, 15 + b, 3, 2);
        } else {
          R(g, dk(TP, 0.16), 2, 11 + b, 2, 4);
          R(g, dk(TP, 0.16), 13, 11 + b, 2, 4);
          R(g, S, 2, 15 + b, 2, 2);
          R(g, S, 13, 15 + b, 2, 2);
          if (d === 'up') {
            R(g, BG, 5, 10 + b, 7, 7);
            R(g, lt(BG, 0.5), 5, 10 + b, 7, 1);
            R(g, dk(BG, 0.3), 5, 14 + b, 7, 1);
          } else {
            R(g, BG, 5, 10 + b, 1, 6);
            R(g, BG, 11, 10 + b, 1, 6);
          }
        }
        R(g, S, 3, 2 + b, 11, 8);
        R(g, S, 4, 1 + b, 9, 10);
        if (d === 'up') {
          R(g, HA, 3, 1 + b, 11, 8);
          R(g, HA, 4, 0 + b, 9, 10);
          R(g, lt(HA, 0.22), 5, 2 + b, 5, 1);
        } else {
          R(g, HA, 4, -1 + b, 9, 3);
          R(g, HA, 3, 0 + b, 11, 4);
          R(g, lt(HA, 0.22), 5, 1 + b, 5, 1);
          if (side) {
            R(g, HA, 9, 1 + b, 5, 7);
            R(g, INK, 5, 5 + b, 1, 3);
          } else {
            R(g, HA, 3, 3 + b, 1, 3);
            R(g, HA, 13, 3 + b, 1, 3);
            R(g, HA, 6, 4 + b, 2, 1);
            R(g, INK, 6, 5 + b, 1, 3);
            R(g, INK, 10, 5 + b, 1, 3);
            R(g, '#f59a86', 4, 8 + b, 2, 1);
            R(g, '#f59a86', 11, 8 + b, 2, 1);
            R(g, '#c4765c', 8, 9 + b, 1, 1);
          }
        }
      }),
    );
  return ME;
}
