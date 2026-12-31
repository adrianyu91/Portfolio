// Colours copied from the approved prototype: the shared building palette, the seasons and the
// sky by the height of the sun.

export const INK = '#2b1d4a';
export const O2 = INK;
export const CR = '#fff4dc';
export const YE = '#ffc83a';
export const RE = '#e0453f';
export const GL = '#ffd97a';
export const BL = '#a8dcf0';
export const INKS = '#3a396b';
export const DULL = '#e6d2bc';
export const TY = '#e0b450';

export const K4 = {
  brick: ['#4d3350', '#6a4254', '#84545a', '#9c6a64'],
  rim: '#d99c80',
  stone: ['#6a6486', '#8f87a0', '#b5a8b0', '#d6c4bc'],
  slate: ['#39396a', '#4c4f7c', '#656a92', '#8a8cac'],
  glow: ['#8f5f66', '#d2946e', '#f6c97e'],
  pane: GL,
  lampc: '#fff0b8',
  wood: ['#454a64', '#5f7078'],
  red: ['#8a3446', '#bc4c4e'],
  paint: '#ead6c0',
  grass: ['#3f7c58', '#86b46c'],
};

export type Season = 'spring' | 'summer' | 'fall' | 'winter';

export const SEAS: Record<
  Season,
  { g: string; d: string; tr: string[][] | null; fl: string[]; p: string; pl: string }
> = {
  spring: {
    g: '#68ae68',
    d: '#4a9058',
    tr: [
      ['#ee9ab4', '#fac6d4'],
      ['#5aa468', '#92cc80'],
      ['#f2b0c0', '#fcd8e0'],
    ],
    fl: ['#ffd0dc', '#fff4dc', '#ffd25e'],
    p: '#edc58f',
    pl: '#cf9a6c',
  },
  summer: {
    g: '#5aa65e',
    d: '#458f55',
    tr: [
      ['#3f9a5c', '#7cc46a'],
      ['#2f8468', '#5cb48a'],
      ['#58a84c', '#98d070'],
    ],
    fl: ['#ff8a9a', '#fff4dc', '#ffd25e'],
    p: '#edc58f',
    pl: '#cf9a6c',
  },
  fall: {
    g: '#9aa056',
    d: '#7c8244',
    tr: [
      ['#e0823a', '#f8b25e'],
      ['#c84f3c', '#ec8660'],
      ['#dba637', '#f8d474'],
    ],
    fl: ['#e0823a', '#c84f3c', '#dba637'],
    p: '#e4bd8a',
    pl: '#c08c62',
  },
  winter: { g: '#e2eeff', d: '#c2cee4', tr: null, fl: ['#ffffff'], p: '#d9c6b0', pl: '#b59c8c' },
};

export type Sky = {
  a: number;
  sky: string[];
  far: string;
  farR: string;
  near: string;
  nearR: string;
  t1: string;
  t2: string;
  cl: string;
  lake: string;
  gl: string;
  tint: string;
  des: number;
  lit: number;
  sh: number;
};

export const KEY: Sky[] = [
  {
    a: -14,
    sky: ['#0a0e2c', '#121840', '#1b2354', '#28306a', '#373c7c', '#4a4688'],
    far: '#2b2d64',
    farR: '#3a3d7c',
    near: '#171942',
    nearR: '#2a2c60',
    t1: '#9a9cc8',
    t2: '#5e609c',
    cl: '#262c62',
    lake: '#141a48',
    gl: '#5a64ac',
    tint: '#5a62a4',
    des: 0.34,
    lit: 1,
    sh: 0.16,
  },
  {
    a: -5,
    sky: ['#232661', '#45357f', '#7c4690', '#b8608e', '#e08a86', '#f4b48c'],
    far: '#7a4a8c',
    farR: '#a8608e',
    near: '#3a2b66',
    nearR: '#6a4480',
    t1: '#c8aed0',
    t2: '#8468a4',
    cl: '#9a5a94',
    lake: '#3a357e',
    gl: '#c88a9c',
    tint: '#a08ccc',
    des: 0.26,
    lit: 1,
    sh: 0.18,
  },
  {
    a: 2,
    sky: ['#34368a', '#6a429c', '#b9529a', '#f2726f', '#ffab66', '#ffd890'],
    far: '#a3559a',
    farR: '#e8788c',
    near: '#5b3a86',
    nearR: '#c65f8c',
    t1: '#f0dcea',
    t2: '#b08cc0',
    cl: '#ff9d8e',
    lake: '#5a4a9a',
    gl: '#ffc79a',
    tint: '#f2bda8',
    des: 0.24,
    lit: 0.8,
    sh: 0.34,
  },
  {
    a: 11,
    sky: ['#4a80c0', '#6a9ed0', '#92bcdc', '#bcd4e0', '#e2e2d4', '#f8e6c0'],
    far: '#a4b8d0',
    farR: '#d8d0c8',
    near: '#6d86b0',
    nearR: '#a8b0c4',
    t1: '#f4f0ea',
    t2: '#a8b0cc',
    cl: '#fff4e4',
    lake: '#5a8cba',
    gl: '#fff0d0',
    tint: '#f8e6d0',
    des: 0.24,
    lit: 0.1,
    sh: 0.32,
  },
  {
    a: 35,
    sky: ['#3f80c8', '#5a98d6', '#7cb2e0', '#a0c8e8', '#c0dcec', '#d8e8ec'],
    far: '#9ebcd8',
    farR: '#c4d8e6',
    near: '#6a8cb8',
    nearR: '#94b0cc',
    t1: '#f8f8f8',
    t2: '#a8b8d4',
    cl: '#ffffff',
    lake: '#4a8cc4',
    gl: '#e4f4ff',
    tint: '#f6f2ea',
    des: 0.22,
    lit: 0,
    sh: 0.3,
  },
];
export const DAWN: Sky = {
  a: 2,
  sky: ['#6478bc', '#8e90cc', '#bfa2d0', '#eeb4be', '#ffd0b4', '#ffeccc'],
  far: '#b48cb8',
  farR: '#f0b4b4',
  near: '#74609c',
  nearR: '#d49cac',
  t1: '#fbeae8',
  t2: '#bca4cc',
  cl: '#ffd4cc',
  lake: '#8088bc',
  gl: '#ffdcc8',
  tint: '#f6d0c4',
  des: 0.24,
  lit: 0.6,
  sh: 0.3,
};

/** Sign colours that stay readable as warm light after dark, keyed by "r,g,b". */
export const glow: Record<string, number[]> = {
  '255,244,219': [255, 232, 190],
  '255,224,138': [255, 216, 120],
  '255,210,60': [236, 186, 62],
  '234,214,192': [250, 222, 184],
  '58,57,107': [250, 218, 164],
  '224,180,80': [228, 186, 96],
  '246,201,126': [255, 214, 132],
  '210,148,110': [226, 150, 88],
};
/** Colours that are lit windows and lamp glass. */
export const lamp = new Set(['255,217,122', '255,240,184']);
