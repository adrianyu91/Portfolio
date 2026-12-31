// Visitor settings, saved in their own browser. Storage may be blocked, so every access is guarded.
import type { SeasonChoice } from './sun.ts';

export type Settings = {
  live: boolean;
  min: number;
  season: SeasonChoice;
  lamps: 'auto' | 'on' | 'off';
  fall: boolean;
  skin: string;
  hair: string;
  top: string;
  bag: string;
};

export const DEFAULTS: Settings = {
  live: true,
  min: 720,
  season: 'auto',
  lamps: 'auto',
  fall: true,
  skin: '#f2c292',
  hair: '#231a30',
  top: '#e8384f',
  bag: '#ffc13a',
};

const KEY = 'town';
type Store = Pick<Storage, 'getItem' | 'setItem'>;

/** Keeps only values the town can draw; anything else falls back to the default. */
export function clean(value: unknown): Settings {
  const v = (value && typeof value === 'object' ? value : {}) as Record<string, unknown>;
  const pick = <K extends keyof Settings>(key: K, ok: (x: unknown) => boolean): Settings[K] =>
    ok(v[key]) ? (v[key] as Settings[K]) : DEFAULTS[key];
  const flag = (x: unknown) => typeof x === 'boolean';
  const colour = (x: unknown) => typeof x === 'string' && /^#[0-9a-f]{6}$/i.test(x);
  const oneOf = (list: string[]) => (x: unknown) => typeof x === 'string' && list.includes(x);
  return {
    live: pick('live', flag),
    min: pick('min', (x) => Number.isInteger(x) && (x as number) >= 0 && (x as number) < 1440),
    season: pick('season', oneOf(['auto', 'spring', 'summer', 'fall', 'winter'])),
    lamps: pick('lamps', oneOf(['auto', 'on', 'off'])),
    fall: pick('fall', flag),
    skin: pick('skin', colour),
    hair: pick('hair', colour),
    top: pick('top', colour),
    bag: pick('bag', colour),
  };
}

// `window.localStorage` itself throws when storage is blocked, hence the callback.
const browserStore = () => window.localStorage;

export function loadSettings(store: () => Store = browserStore): Settings {
  try {
    return clean(JSON.parse(store().getItem(KEY) || '{}'));
  } catch {
    return { ...DEFAULTS };
  }
}

export function saveSettings(settings: Settings, store: () => Store = browserStore) {
  try {
    store().setItem(KEY, JSON.stringify(settings));
  } catch {
    // Blocked or full: the settings still apply until the page is closed.
  }
}
