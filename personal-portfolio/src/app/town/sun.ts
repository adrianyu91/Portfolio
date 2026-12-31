// The sun over Toronto and the calendar, from the approved prototype.
import type { Season } from './palette.ts';

const LATR = (43.65 * Math.PI) / 180;
const LON = -79.38;
const rad = Math.PI / 180;

export type Sun = {
  /** Height above the horizon, degrees. */
  alt: number;
  /** 0 at sunrise, 1 at sunset. */
  p: number;
  ha: number;
};

export function sun(d: Date): Sun {
  const day = (d.getTime() - Date.UTC(d.getUTCFullYear(), 0, 0)) / 864e5,
    B = (2 * Math.PI * (day - 81)) / 365,
    eq = 9.87 * Math.sin(2 * B) - 7.53 * Math.cos(B) - 1.5 * Math.sin(B),
    dec = 23.44 * rad * Math.sin(B),
    m = d.getUTCHours() * 60 + d.getUTCMinutes() + d.getUTCSeconds() / 60 + eq + 4 * LON,
    ha = (((((m / 4 - 180) % 360) + 540) % 360) - 180) * rad,
    alt = Math.asin(Math.sin(LATR) * Math.sin(dec) + Math.cos(LATR) * Math.cos(dec) * Math.cos(ha)) / rad,
    h0 = Math.acos(
      Math.max(
        -1,
        Math.min(
          1,
          (Math.sin(-0.833 * rad) - Math.sin(LATR) * Math.sin(dec)) / (Math.cos(LATR) * Math.cos(dec)),
        ),
      ),
    );
  return { alt, p: 0.5 + ha / (2 * h0), ha };
}

const toronto = new Intl.DateTimeFormat('en-CA', {
  timeZone: 'America/Toronto',
  month: 'numeric',
  hour: 'numeric',
  minute: 'numeric',
  hourCycle: 'h23',
});

/** Month (1 to 12) and minutes after midnight on a Toronto clock. */
export const zone = (d: Date) => {
  const parts = toronto.formatToParts(d),
    value = (type: string) => +parts.find((q) => q.type === type)!.value;
  return { mo: value('month'), m: value('hour') * 60 + value('minute') };
};

export type SeasonChoice = 'auto' | Season;

export const seasonOf = (choice: SeasonChoice, now: Date): Season => {
  if (choice !== 'auto') return choice;
  const m = zone(now).mo;
  return m === 12 || m < 3 ? 'winter' : m < 6 ? 'spring' : m < 9 ? 'summer' : 'fall';
};

/** The instant when Toronto clocks show `m` today, or mid-month of a season picked by hand. */
export const at = (m: number, choice: SeasonChoice, now: Date) => {
  let n = now;
  if (choice !== 'auto')
    n = new Date(Date.UTC(n.getUTCFullYear(), { winter: 0, spring: 3, summer: 6, fall: 9 }[choice], 15, 17));
  return new Date(n.getTime() - (zone(n).m - m) * 6e4);
};

export const fmt = (m: number) => {
  const h = Math.floor(m / 60) % 24;
  return `${h % 12 || 12}:${String(Math.round(m) % 60).padStart(2, '0')} ${h < 12 ? 'am' : 'pm'}`;
};

/** Sunrise and sunset as minutes after midnight, Toronto time. */
export const horizon = (choice: SeasonChoice, now: Date): [number, number] => {
  let a = 0,
    b = 0,
    o = sun(at(0, choice, now)).alt;
  for (let m = 1; m < 1440; m++) {
    const v = sun(at(m, choice, now)).alt;
    if (o < -0.833 && v >= -0.833) a = m;
    if (o >= -0.833 && v < -0.833) b = m;
    o = v;
  }
  return [a, b];
};
