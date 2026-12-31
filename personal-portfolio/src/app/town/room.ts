// Inside the About Me building, copied from the approved prototype.
import { cases, verse, type CaseId } from '../content.ts';
import type { Walker } from './character.ts';
import { ROOM, caseX } from './layouts.ts';
import { CR, O2 } from './palette.ts';
import { R, bx, mk, word, type Ctx } from './pixel.ts';

type Icon = (g: Ctx, x: number, y: number) => void;

export const OBJS: Record<Exclude<CaseId, 'about'>, Icon> = {
  resume: (g, x, y) => {
    bx(g, '#fff', x - 7, y - 9, 14, 18);
    R(g, O2, x - 4, y - 6, 5, 2);
    for (let j = 0; j < 4; j++) R(g, '#8a84b0', x - 4, y - 2 + j * 2, j % 2 ? 6 : 8, 1);
  },
  github: (g, x, y) => {
    bx(g, '#2f3a6a', x - 11, y - 8, 22, 16);
    R(g, '#4aa3b8', x - 10, y - 7, 20, 2);
    R(g, '#ffd97a', x - 6, y - 1, 1, 1);
    R(g, '#ffd97a', x - 7, y, 1, 1);
    R(g, '#ffd97a', x - 6, y + 1, 1, 1);
    R(g, '#ffd97a', x + 5, y - 1, 1, 1);
    R(g, '#ffd97a', x + 6, y, 1, 1);
    R(g, '#ffd97a', x + 5, y + 1, 1, 1);
    R(g, '#fff', x, y - 2, 1, 2);
    R(g, '#fff', x - 1, y, 1, 3);
  },
  linkedin: (g, x, y) => {
    bx(g, '#2f74c8', x - 9, y - 9, 18, 18);
    R(g, '#fff', x - 5, y - 5, 2, 2);
    R(g, '#fff', x - 5, y - 2, 2, 7);
    R(g, '#fff', x - 1, y - 2, 2, 7);
    R(g, '#fff', x + 1, y - 2, 3, 2);
    R(g, '#fff', x + 3, y, 2, 5);
  },
  email: (g, x, y) => {
    bx(g, '#fff4dc', x - 10, y - 7, 20, 14);
    for (let i = 0; i < 9; i++) {
      R(g, '#e0453f', x - 9 + i, y - 6 + Math.floor(i * 0.7));
      R(g, '#e0453f', x + 8 - i, y - 6 + Math.floor(i * 0.7));
    }
  },
};

export function drawCaseIcon(id: CaseId, g: Ctx, x: number, y: number, me: Walker) {
  // The About case shows the visitor's own figure.
  if (id === 'about') g.drawImage(me.down[0], 0, 0, 18, 13, x - 9, y - 7, 18, 13);
  else OBJS[id](g, x, y);
}

export function roomBg(me: Walker, sunAlt: number) {
  const { W, H } = ROOM;
  return mk(W, H, (g) => {
    R(g, '#96465c', 0, 0, W, 42);
    R(g, '#743452', 0, 36, W, 6);
    R(g, O2, 0, 42, W, 1);
    R(g, '#dec39a', 0, 43, W, H);
    for (let y = 43; y < H; y += 12) R(g, '#cbab80', 0, y, W, 1);
    R(g, '#b4444e', W / 2 - 18, 112, 36, H);
    R(g, '#e6b84a', W / 2 - 18, 112, 1, H);
    R(g, '#e6b84a', W / 2 + 17, 112, 1, H);
    bx(g, '#e6b84a', W / 2 - 62, 2, 124, 36);
    bx(g, CR, W / 2 - 59, 5, 118, 30);
    verse.lines.forEach((text, i) => word(g, text, W / 2, 9 + i * 8, O2));
    word(g, verse.reference, W / 2, 26, '#96465c');
    for (const x of [38, W - 62]) {
      bx(g, '#5a5690', x - 1, 6, 26, 24);
      const m = sunAlt > 0 ? '#a8d4ea' : sunAlt > -8 ? '#c890b4' : '#20285c';
      R(g, m, x, 7, 24, 22);
      if (sunAlt < -8) {
        R(g, CR, x + 5, 11);
        R(g, CR, x + 17, 14);
        R(g, CR, x + 9, 20);
      }
      R(g, '#5a5690', x + 11, 7, 2, 22);
    }
    cases.forEach((c, i) => {
      const x = caseX(i),
        y = 84;
      g.globalAlpha = 0.22;
      R(g, '#20164a', x - 22, y + 22, 52, 5);
      g.globalAlpha = 1;
      bx(g, '#c8e2ea', x - 18, y - 28, 36, 34);
      drawCaseIcon(c.id, g, x, y - 10, me);
      R(g, '#ffffff', x - 15, y - 25, 2, 9);
      bx(g, '#86485a', x - 26, y + 5, 52, 20);
      word(g, c.label, x, y + 12, CR);
    });
  });
}
