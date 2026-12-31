// Runs the town on one canvas: builds the scene, lights it, moves the figure and draws.
// The maths is the approved prototype's. React owns the buttons and screens around it.
import { about, cases, projects, type CaseId } from '../content.ts';
import { drawBuilding } from './buildings.ts';
import { makeMe, type Walker as Sprites } from './character.ts';
import {
  HZ,
  ROOM,
  SHORE,
  cameraTop,
  caseX,
  fitWidth,
  isTall,
  townScale,
  type BuildingId,
  type Point,
} from './layouts.ts';
import { O2, SEAS, glow, lamp as lampColours, DAWN, KEY, type Season, type Sky } from './palette.ts';
import { R, disc, hx, mix, mk, rng, setSignFont } from './pixel.ts';
import { makeProps, snowCap, softTree, type Props } from './props.ts';
import { drawCaseIcon, roomBg } from './room.ts';
import type { Settings } from './settings.ts';
import { cast, sky2 } from './sky.ts';
import { at, horizon, seasonOf, sun, zone, type Sun } from './sun.ts';
import {
  buildWorld,
  caseAt,
  caseTarget,
  doorAt,
  doorTarget,
  findRoute,
  pickBuilding,
  pickCase,
  roomArea,
  stepWalker,
  townArea,
  type Walker,
  type World,
} from './world.ts';

export type Target = { kind: 'building'; id: BuildingId } | { kind: 'case'; id: CaseId };

export type TownView = { inside: boolean; tall: boolean };
export type Clock = { min: number; season: Season; rise: number; set: number };

export type TownEvents = {
  /** The figure reached a building or a case. */
  open: (target: Target) => void;
  view: (view: TownView) => void;
  clock: (clock: Clock) => void;
  /** The visitor has started moving, so the opening hint can go. */
  moved: () => void;
};

/** A sprite placed in the town. */
type Thing = {
  im: HTMLCanvasElement;
  img?: HTMLCanvasElement;
  x: number;
  y: number;
  /** The ground line, for drawing order. */
  by: number;
  /** Rows above the ground that cast a shadow. */
  f: number;
  w: number;
  building?: BuildingId;
  lamp?: boolean;
};

const clamp = (W: number, V: number, m: number) => (V >= W ? (W - V) / 2 : Math.max(0, Math.min(W - V, m)));

const palAt = (altitude: number, morning: boolean): Sky => {
  const keys = morning ? KEY.map((k) => (k.a === 2 ? DAWN : k)) : KEY;
  const a = Math.max(-14, Math.min(35, altitude));
  let i = 0;
  while (i < keys.length - 2 && keys[i + 1].a < a) i++;
  const x = keys[i],
    y = keys[i + 1],
    t = (a - x.a) / (y.a - x.a),
    o: Record<string, unknown> = {};
  for (const k of Object.keys(x) as (keyof Sky)[]) {
    const from = x[k],
      to = y[k];
    o[k] = Array.isArray(from)
      ? from.map((c, j) => mix(c, (to as string[])[j], t))
      : typeof from === 'number'
        ? from + ((to as number) - from) * t
        : mix(from, to as string, t);
  }
  return o as Sky;
};

type GradeOptions = {
  soft?: number;
  lit?: number;
  /** Lamp light on the ground, one value per pixel. */
  map?: Float32Array;
  ml?: number;
  lampHead?: boolean;
};

/** One light for everything: tints a sprite for the sky, and lights windows and signs after dark. */
function grade(src: HTMLCanvasElement, P: Sky, o: GradeOptions = {}) {
  const W = src.width,
    H = src.height,
    c = mk(W, H, (g) => g.drawImage(src, 0, 0)),
    g = c.getContext('2d')!,
    d = g.getImageData(0, 0, W, H),
    a = d.data,
    k = o.soft || 0,
    T = hx(P.tint).map((v) => 1 + (v / 255 - 1) * (1 - k)),
    gl = [164, 198, 212],
    lit = o.lit ?? P.lit,
    W2 = [255, 214, 150];
  for (let i = 0, n = 0; i < a.length; i += 4, n++) {
    if (!a[i + 3]) continue;
    const key = a[i] + ',' + a[i + 1] + ',' + a[i + 2],
      on = lampColours.has(key) && !o.map,
      // Letters carved in stone stay dark until night, so they can be read at sunset.
      gw = o.map || (key === '58,57,107' && lit < 0.95) ? null : glow[key],
      l = a[i] * 0.3 + a[i + 1] * 0.59 + a[i + 2] * 0.11,
      m = o.map ? o.map[n] * o.ml! * 0.8 : 0;
    for (let j = 0; j < 3; j++) {
      const v = a[i + j],
        q = ((on && !o.lampHead ? gl[j] : v) + (l - v) * (on ? 0 : P.des)) * T[j];
      a[i + j] = on
        ? q + ([255, 208, 112][j] - q) * lit
        : gw
          ? q + (gw[j] - q) * lit
          : m
            ? q + (Math.min(255, (v * W2[j]) / 235) - q) * m
            : q;
    }
  }
  g.putImageData(d, 0, 0);
  return c;
}

export function createTown(canvas: HTMLCanvasElement, initial: Settings, events: TownEvents, font: string) {
  setSignFont(font);
  const g = canvas.getContext('2d')!;
  const motion = window.matchMedia('(prefers-reduced-motion:reduce)');
  const byId = new Map(projects.map((p) => [p.id, p]));
  const closed = new Set<BuildingId>(projects.filter((p) => p.closed).map((p) => p.id));
  const listeners = new AbortController();

  let settings = initial;
  let props: Props;
  let world: World;
  let tall: boolean | null = null;
  let season: Season;
  let ground: HTMLCanvasElement;
  let background: HTMLCanvasElement;
  let lampMap: Float32Array;
  let things: Thing[] = [];
  const shops = {} as Record<BuildingId, HTMLCanvasElement>;
  let trees: HTMLCanvasElement[] = [];
  let sunNow: Sun;
  let sky: Sky;
  let boat: HTMLCanvasElement;
  let lampLight = 0;
  let sprites: Sprites;
  let roomSprites: Sprites;
  let room: HTMLCanvasElement;

  // View and movement
  let s = 1,
    k = 1,
    VW = 0,
    VH = 0,
    cx = 0,
    cy = 0,
    inside = false;
  const me: Walker = { x: 0, y: 0, dir: 'down', moving: false };
  let keys: Walker['dir'][] = [],
    route: Point[] = [],
    goal: Target | null = null,
    armed = true,
    hover: Target | null = null,
    blocked = false;
  let last = 0,
    dist = 0,
    frameId = 0,
    relightId = 0,
    fadeId = 0,
    started = false,
    dead = false;

  const nameOf = (id: BuildingId) => (id === 'mus' ? about.name : byId.get(id)!.name);

  // ---------- the scene ----------
  const drawShops = () => {
    for (const { id, w } of world.buildings)
      shops[id] = mk(w + 40, 126, (ctx) =>
        drawBuilding(id, ctx, 20, 116, {
          season,
          name: nameOf(id),
          closed: id === 'mus' ? undefined : byId.get(id)!.closed?.label,
        }),
      );
  };

  /** Lays the town out for the screen shape. */
  function build(width: number) {
    world = buildWorld(tall!, width, closed);
    const { W, H } = world.L;
    lampMap = new Float32Array(W * H);
    const light = (lx: number, ly: number, rr: number, a: number) => {
      for (let y = Math.max(SHORE, (ly - rr) | 0); y < Math.min(H, ly + rr); y++)
        for (let x = Math.max(0, (lx - rr * 1.4) | 0); x < Math.min(W, lx + rr * 1.4); x++) {
          const d = Math.hypot((x - lx) / 1.4, y - ly) / rr;
          if (d < 1)
            lampMap[y * W + x] = Math.min(1, lampMap[y * W + x] + a * (d < 0.4 ? 1 : d < 0.7 ? 0.62 : 0.3));
        }
    };
    world.lamps.forEach(([x, y]) => light(x, y, 30, 0.8));
    world.buildings.forEach((p) => light(p.x, p.y + 4, 22, 0.7));
    seasonal();
  }

  const drawGround = () => {
    const C = SEAS[season],
      win = season === 'winter',
      { L, pathD } = world,
      {
        W,
        H,
        plaza: [px, py, pr],
        pond: [ox, oy, rx, ry],
      } = L;
    return mk(W, H, (ctx) => {
      R(ctx, C.g, 0, SHORE, W, H - SHORE);
      const r = rng(4);
      for (let i = 0; i < (W * H) / 420; i++) {
        const x = r() * W,
          y = SHORE + 6 + r() * (H - SHORE - 8);
        if (r() < 0.8) {
          R(ctx, C.d, x, y, 1, 2);
          R(ctx, C.d, x + 2, y, 1, 2);
        } else {
          const f = C.fl[(r() * C.fl.length) | 0];
          R(ctx, f, x - 1, y, 3, 1);
          R(ctx, f, x, y - 1, 1, 3);
        }
      }
      for (let y = SHORE; y < H; y++)
        for (let x = 0; x < W; x++) {
          const R0 = Math.hypot(x - px, (y - py) * 1.18),
            d = pathD(x, y);
          let c: string | null = null;
          if (R0 < pr) {
            const ring = Math.floor(R0 / 8),
              a = Math.floor(
                (Math.atan2((y - py) * 1.18, x - px) / Math.PI + 1) * (4 + ring * 4) + (ring % 2) * 0.5,
              );
            c = R0 % 8 < 1 ? C.pl : (a + ring) % 2 ? C.p : mix(C.p, '#ffffff', 0.28);
            if (R0 > pr - 1) c = mix(C.pl, '#4d3350', 0.5);
          } else if (d < L.pw) {
            const row = Math.floor(y / 6),
              z = (x + (row % 2) * 6) % 12;
            c = y % 6 === 0 || z === 0 ? C.pl : C.p;
          } else if (d < L.pw + 1) c = mix(C.pl, '#4d3350', 0.4);
          else {
            const q = Math.hypot((x - ox) / rx, (y - oy) / ry);
            if (q < 1)
              c =
                q > 0.93
                  ? mix(C.d, '#39396a', 0.45)
                  : win
                    ? Math.floor(x + y * 2) % 23 === 0
                      ? '#ffffff'
                      : '#c4def0'
                    : q > 0.8
                      ? '#7cc0e0'
                      : '#5aa4d4';
          }
          if (y < SHORE + 3) c = '#ffe6c0';
          if (c) R(ctx, c, x, y);
        }
      // Maple leaf in the middle of the plaza.
      [
        '....#....',
        '.#.###.#.',
        '.#######.',
        '#########',
        '.#######.',
        '..#####..',
        '....#....',
        '....#....',
      ].forEach((l, j) =>
        [...l].forEach((c, i) => c === '#' && R(ctx, '#c8434f', px - 9 + i * 2, py - 8 + j * 2, 2, 2)),
      );
    });
  };

  /** Ground, buildings and plants for the season. */
  function seasonal() {
    season = seasonOf(settings.season, new Date());
    const C = SEAS[season],
      win = season === 'winter';
    trees = [0, 1, 2].map((i) =>
      win
        ? i === 1
          ? props.bare
          : props.pine
        : mk(30, 40, (ctx) => softTree(ctx, 15, 38, C.tr![i][0], C.tr![i][1])),
    );
    ground = drawGround();
    drawShops();
    const cap = (c: HTMLCanvasElement) => (win ? snowCap(c) : c);
    things = [
      ...world.buildings.map((p) => ({
        im: cap(shops[p.id]),
        x: p.x - p.hw - 20,
        y: p.y - 116,
        by: p.y,
        f: 116,
        w: p.w,
        building: p.id,
      })),
      ...world.trees.map(([x, y, i]) => ({
        im: trees[i],
        x: x - 15,
        y: y - trees[i].height + 2,
        by: y,
        f: trees[i].height - 2,
        w: 0,
      })),
      ...world.lamps.map(([x, y]) => ({
        im: cap(props.lamp),
        x: x - 6,
        y: y - 37,
        by: y,
        f: 37,
        w: 0,
        lamp: true,
      })),
      ...world.benches.map(([x, y]) => ({ im: cap(props.bench), x: x - 14, y: y - 12, by: y, f: 12, w: 0 })),
    ];
    relight();
  }

  const minutes = () => (settings.live ? zone(new Date()).m : settings.min);

  /** Shadows, sky and tint for the current time of day. */
  function relight() {
    const now = minutes(),
      today = new Date(),
      sn = sun(at(now, settings.season, today)),
      C = palAt(sn.alt, now < 720),
      { W, H } = world.L,
      ll = settings.lamps === 'on' ? 1 : settings.lamps === 'off' ? 0 : C.lit,
      cache = new Map<HTMLCanvasElement, HTMLCanvasElement>();
    sunNow = sn;
    sky = C;
    const shadows = mk(W, H, (ctx) => {
      for (const e of things) cast(ctx, e.im, e.x, e.by, e.f, sn);
    });
    const lit = mk(W, H, (ctx) => {
      ctx.drawImage(ground, 0, 0);
      ctx.globalAlpha = C.sh;
      ctx.drawImage(shadows, 0, 0);
      ctx.globalAlpha = 1;
      ctx.clearRect(0, 0, W, SHORE);
    });
    background = mk(W, H, (ctx) => {
      sky2(ctx, W, sn, C, world.L.tower);
      ctx.drawImage(grade(lit, C, { map: lampMap, ml: ll }), 0, 0);
    });
    for (const e of things) {
      if (!cache.has(e.im)) {
        let im = e.im;
        if (e.w) im = shaded(e, sn);
        cache.set(e.im, grade(im, C, { lit: e.lamp ? ll : C.lit }));
      }
      e.img = cache.get(e.im);
    }
    const raw = makeMe(settings.hair, settings.top, settings.bag, settings.skin);
    sprites = {} as Sprites;
    for (const d of Object.keys(raw) as Walker['dir'][])
      sprites[d] = raw[d].map((c) => grade(c, C, { soft: 0.45, lit: 0 }));
    roomSprites = raw;
    boat = grade(props.boat, C);
    lampLight = ll;
    room = roomBg(raw, sn.alt);
    const [rise, set] = horizon(settings.season, today);
    events.clock({ min: now, season, rise, set });
  }

  /** A building with one side in shadow, keeping its lit windows bright. */
  function shaded(e: Thing, sn: Sun) {
    return mk(e.im.width, e.im.height, (q) => {
      q.drawImage(e.im, 0, 0);
      const w = Math.round(e.w * 0.12),
        l = (e.im.width - e.w) / 2,
        left = sn.alt > -1 && sn.p > 0.5;
      q.globalCompositeOperation = 'source-atop';
      q.globalAlpha = 0.2;
      q.fillStyle = '#20164a';
      q.fillRect(left ? l : l + e.w - w, e.f - 44, w, 44);
      q.globalAlpha = 1;
      q.globalCompositeOperation = 'source-over';
      const width = e.im.width;
      const o = e.im.getContext('2d')!.getImageData(0, 0, width, e.im.height).data;
      for (let i = 0; i < o.length; i += 4)
        if (lampColours.has(o[i] + ',' + o[i + 1] + ',' + o[i + 2])) {
          q.fillStyle = `rgb(${o[i]},${o[i + 1]},${o[i + 2]})`;
          q.fillRect((i / 4) % width, Math.floor(i / 4 / width), 1, 1);
        }
    });
  }

  // ---------- view ----------
  const size2d = () => (inside ? ROOM : world.L);

  function view() {
    const w = window.innerWidth,
      h = window.innerHeight,
      W = size2d();
    s = inside ? Math.min(w / W.W, (h - 90) / W.H) : townScale(w, h, world.L, tall!);
    k = Math.ceil(s * Math.min(window.devicePixelRatio || 1, 3));
    VW = w / s;
    VH = h / s;
    canvas.width = Math.round(VW * k);
    canvas.height = Math.round(VH * k);
    canvas.style.width = w + 'px';
    canvas.style.height = h + 'px';
  }

  const home = () => {
    me.x = world.L.plaza[0];
    me.y = world.L.plaza[1] + 12;
    me.dir = 'down';
    route = [];
    goal = null;
  };

  function resize() {
    const t = isTall(window.innerWidth, window.innerHeight),
      width = fitWidth(window.innerWidth, window.innerHeight, t),
      turned = t !== tall;
    if (turned || width !== world.L.W) {
      // The walker keeps his place from the middle of the town, unless the layout itself changes.
      const offset = turned ? null : me.x - world.L.W / 2;
      tall = t;
      build(width);
      // Inside, the figure stands in the room, and leaving puts him at the new door.
      if (!inside) {
        if (offset === null) home();
        else {
          me.x = width / 2 + offset;
          route = [];
          goal = null;
          if (!townArea(world).free(me.x, me.y)) home();
        }
      }
      if (turned) events.view({ inside, tall });
    }
    view();
  }

  // ---------- going in and out ----------
  const stop = () => {
    keys = [];
    route = [];
    goal = null;
  };

  /** Fades to dark, changes the scene, fades back. */
  function swap(change: () => void) {
    const fade = canvas.nextElementSibling as HTMLElement;
    fade.style.opacity = '1';
    window.clearTimeout(fadeId);
    fadeId = window.setTimeout(
      () => {
        change();
        view();
        fade.style.opacity = '0';
      },
      motion.matches ? 0 : 180,
    );
  }

  function enter() {
    stop();
    swap(() => {
      inside = true;
      me.x = ROOM.W / 2;
      me.y = ROOM.H - 14;
      me.dir = 'up';
      armed = true;
      hover = null;
      events.view({ inside, tall: tall! });
    });
  }

  function leave() {
    stop();
    swap(() => {
      inside = false;
      const door = world.buildings.find((p) => p.id === 'mus')!;
      me.x = door.x;
      me.y = door.y + 14;
      me.dir = 'down';
      armed = false;
      hover = null;
      events.view({ inside, tall: tall! });
    });
  }

  /** Opens whatever the figure walked up to. The About Me building is a room, not a screen. */
  function reach(target: Target) {
    if (target.kind === 'building' && target.id === 'mus') return enter();
    stop();
    me.moving = false;
    blocked = true;
    events.open(target);
  }

  // ---------- controls ----------
  const KEYS: Record<string, Walker['dir']> = {
    ArrowUp: 'up',
    KeyW: 'up',
    ArrowDown: 'down',
    KeyS: 'down',
    ArrowLeft: 'left',
    KeyA: 'left',
    ArrowRight: 'right',
    KeyD: 'right',
  };

  const targetAt = (x: number, y: number): Target | null => {
    if (inside) {
      const i = pickCase(cases.length, x, y);
      return i === undefined ? null : { kind: 'case', id: cases[i].id };
    }
    const b = pickBuilding(world, x, y);
    return b ? { kind: 'building', id: b.id } : null;
  };

  const routeTo = (target: Target | null, x: number, y: number) => {
    const area = inside ? roomArea : townArea(world);
    let to: Point = [x, y];
    if (target?.kind === 'case') to = caseTarget(cases.findIndex((c) => c.id === target.id));
    if (target?.kind === 'building') to = doorTarget(world.buildings.find((b) => b.id === target.id)!);
    return findRoute(area, [me.x, me.y], ...to);
  };

  const { signal } = listeners;
  window.addEventListener(
    'keydown',
    (e) => {
      if (
        !started ||
        blocked ||
        (e.target as Element).closest?.('#set') ||
        e.ctrlKey ||
        e.metaKey ||
        e.altKey
      )
        return;
      const d = KEYS[e.code];
      if (!d) return;
      e.preventDefault();
      route = [];
      goal = null;
      if (!keys.includes(d)) keys.push(d);
      if (!inside) events.moved();
    },
    { signal },
  );
  window.addEventListener('keyup', (e) => (keys = keys.filter((d) => d !== KEYS[e.code])), { signal });
  window.addEventListener('blur', () => (keys = []), { signal });
  canvas.addEventListener(
    'pointerdown',
    (e) => {
      if (!started || blocked) return;
      (document.activeElement as HTMLElement | null)?.blur();
      const x = e.clientX / s + cx,
        y = e.clientY / s + cy;
      if (!inside) events.moved();
      if (inside && y > ROOM.H) return leave();
      const target = targetAt(x, y);
      goal = target;
      armed = true;
      route = routeTo(target, x, y);
      if (!route.length && goal) arrive();
    },
    { signal },
  );
  canvas.addEventListener(
    'pointermove',
    (e) => {
      if (!started) return;
      hover = targetAt(e.clientX / s + cx, e.clientY / s + cy);
      canvas.style.cursor = hover ? 'pointer' : 'default';
    },
    { signal },
  );

  function arrive() {
    const q = goal;
    goal = null;
    me.moving = false;
    if (!q) return;
    me.dir = 'up';
    armed = false;
    reach(q);
  }

  function step(dt: number) {
    if (blocked) {
      me.moving = false;
      return;
    }
    const area = inside ? roomArea : townArea(world);
    const moved = stepWalker(area, me, keys, route, dt);
    if (moved.arrived) return arrive();
    if (moved.done) return;
    dist += moved.walked;
    if (inside && me.y > ROOM.H) return leave();
    let target: Target | null = null;
    if (inside) {
      const i = caseAt(cases.length, me.x, me.y);
      if (i !== undefined) target = { kind: 'case', id: cases[i].id };
    } else {
      const b = doorAt(world, me.x, me.y);
      if (b) target = { kind: 'building', id: b.id };
    }
    if (!target) armed = true;
    // Only walking upwards into a doorway opens it.
    else if (armed && keys.includes('up') && !keys.includes('down')) {
      armed = false;
      reach(target);
    }
  }

  // ---------- drawing ----------
  function weather(t: number) {
    const { W, H } = world.L;
    if (!settings.fall || motion.matches) return;
    if (season === 'winter')
      for (let i = 0; i < (W * H) / 2600; i++) {
        const v = 12 + (i % 5) * 4,
          x = (i * 97.3 + Math.sin(t / 1400 + i) * 7 + (t / 170) * (1 + (i % 3) * 0.3)) % W,
          y = (i * 53.7 + (t / 1000) * v) % H;
        R(g, sky.lit > 0.6 ? '#c8d2f0' : '#ffffff', x, y, i % 4 ? 1 : 2, i % 4 ? 1 : 2);
      }
    else if (season === 'summer') {
      if (sunNow.alt < -3)
        for (let i = 0; i < 26; i++)
          if (Math.sin(t / 620 + i * 2.3) > 0.35)
            R(
              g,
              '#f0ff9a',
              (i * 83 + Math.sin(t / 1900 + i) * 13 + W) % W,
              SHORE + 30 + ((i * 61) % (H - SHORE - 40)) + Math.cos(t / 1500 + i) * 7,
              1,
              1,
            );
    } else
      for (let i = 0; i < (season === 'fall' ? 34 : 24); i++) {
        const c = season === 'fall' ? ['#e0823a', '#c84f3c', '#dba637'][i % 3] : '#f8c4d2',
          x = (i * 89 + (t / 60) * (0.6 + (i % 3) * 0.3) + Math.sin(t / 700 + i) * 9) % W,
          y = (i * 67 + (t / 1000) * (9 + (i % 4) * 3)) % H;
        R(g, mix(c, sky.tint, 0.35), x, y, 2, Math.sin(t / 300 + i) > 0 ? 1 : 2);
      }
  }

  function draw(ms: number) {
    const t = motion.matches ? 0 : ms,
      Z = size2d();
    cx = clamp(Z.W, VW, me.x - VW / 2);
    cy = inside
      ? tall
        ? (Z.H - VH) / 2
        : Math.min((Z.H - VH) / 2, Z.H - VH + 16 / s)
      : cameraTop(world.L, tall!, VH, me.y);
    g.setTransform(k, 0, 0, k, 0, 0);
    g.imageSmoothingEnabled = false;
    g.fillStyle = O2;
    g.fillRect(0, 0, VW, VH);
    const ox = Math.round(cx * k) / k,
      oy = Math.round(cy * k) / k;
    g.translate(-ox, -oy);
    const fr = me.moving ? [1, 0, 2, 0][Math.floor(dist / 6) % 4] : 0;
    const man = (M: Sprites) => {
      g.globalAlpha = 0.26;
      R(g, '#20164a', me.x - 6, me.y - 2, 12, 3);
      g.globalAlpha = 1;
      g.drawImage(M[me.dir][fr], Math.round((me.x - 9) * k) / k, Math.round((me.y - 23) * k) / k);
    };
    if (inside) {
      g.drawImage(room, 0, 0);
      if (hover?.kind === 'case') {
        g.globalAlpha = 0.25;
        R(g, '#ffffff', caseX(cases.findIndex((c) => c.id === hover!.id)) - 26, 56, 52, 53);
        g.globalAlpha = 1;
      }
      man(roomSprites);
      return;
    }
    const L = world.L;
    g.drawImage(background, 0, 0);
    for (let i = 0; i < L.W / 10; i++)
      if (Math.sin(t / 700 + i * 2) > 0.2)
        R(
          g,
          sky.gl,
          (i * 61 + (t / 90) * (i % 2 ? 1 : -1) + 9e3) % L.W,
          HZ + 2 + ((i * 7) % 11),
          3 + (i % 4),
          1,
        );
    g.drawImage(boat, Math.round(((t / 80) % (L.W + 80)) - 40), HZ - 10);
    if (sunNow.alt > 0)
      for (let i = 0; i < 6; i++) {
        const x = ((t / 40) % (L.W + 220)) - 60 - i * 9,
          y = 34 + (i % 2) * 5 + i * 2,
          u = Math.sin(t / 140 + i * 9) > 0 ? 1 : 0;
        R(g, sky.near, x - 2, y - u, 2, 1);
        R(g, sky.near, x, y, 1, 1);
        R(g, sky.near, x + 1, y - u, 2, 1);
      }
    let done = false;
    for (const e of [...things].sort((a, b) => a.by - b.by)) {
      if (!done && e.by > me.y) {
        man(sprites);
        done = true;
      }
      const lifted = e.building && hover?.kind === 'building' && hover.id === e.building;
      g.drawImage(e.img!, e.x, e.y - (lifted ? 2 : 0));
    }
    if (!done) man(sprites);
    if (lampLight > 0.3) {
      g.globalCompositeOperation = 'lighter';
      for (const [x, y] of world.lamps)
        for (const [r, a] of [
          [13, 0.06],
          [8, 0.1],
        ]) {
          g.globalAlpha = a * lampLight;
          disc(g, '#ffb04a', x, y - 30, r);
        }
      g.globalAlpha = 1;
      g.globalCompositeOperation = 'source-over';
    }
    weather(t);
  }

  function frame(ms: number) {
    const dt = last ? Math.min(50, ms - last) : 0;
    last = ms;
    step(dt);
    draw(ms);
    frameId = requestAnimationFrame(frame);
  }

  const run = () => {
    cancelAnimationFrame(frameId);
    last = 0;
    frameId = requestAnimationFrame(frame);
  };

  /** The clock moved on: change season if the month did, otherwise just the light. */
  const tick = () => {
    if (seasonOf(settings.season, new Date()) !== season) seasonal();
    else if (settings.live) relight();
  };

  // The loop stops while the tab is hidden.
  document.addEventListener(
    'visibilitychange',
    () => {
      keys = [];
      if (document.hidden) cancelAnimationFrame(frameId);
      else if (started) {
        tick();
        run();
      }
    },
    { signal },
  );
  const timer = window.setInterval(() => {
    if (started && !document.hidden) tick();
  }, 6e4);

  const fonts = [`8px ${font}`].map((f) => document.fonts.load(f));
  Promise.allSettled(fonts).then(() => {
    if (dead) return;
    props = makeProps();
    started = true;
    resize();
    window.addEventListener('resize', resize, { signal });
    if (!document.hidden) run();
  });

  return {
    /** Applies changed settings; a new season redraws the buildings and ground. */
    update(next: Settings) {
      const reseason = next.season !== settings.season;
      settings = next;
      if (!started) return;
      cancelAnimationFrame(relightId);
      relightId = requestAnimationFrame(
        reseason || seasonOf(next.season, new Date()) !== season ? seasonal : relight,
      );
    },
    /** A screen is open over the town: the figure stands still. */
    block(on: boolean) {
      blocked = on;
      if (on) stop();
    },
    leave,
    /** The picture at the top of a project screen. */
    portrait(id: BuildingId) {
      const p = world.buildings.find((b) => b.id === id)!;
      return mk(p.w + 10, id === 'tre' ? 120 : 98, (q) =>
        q.drawImage(shops[id], -15, id === 'tre' ? 0 : -20),
      );
    },
    caseIcon(id: CaseId) {
      return mk(24, 22, (q) => drawCaseIcon(id, q, 12, 11, roomSprites));
    },
    destroy() {
      dead = true;
      listeners.abort();
      cancelAnimationFrame(frameId);
      cancelAnimationFrame(relightId);
      window.clearTimeout(fadeId);
      window.clearInterval(timer);
    },
  };
}

export type TownEngine = ReturnType<typeof createTown>;
