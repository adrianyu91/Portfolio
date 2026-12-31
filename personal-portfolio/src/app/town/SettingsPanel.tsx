'use client';

import { ui } from '../content';
import type { Clock } from './engine';
import { DEFAULTS, type Settings } from './settings';
import { fmt } from './sun';

const t = ui.settings;
const colours = [
  ['hair', t.hair],
  ['top', t.shirt],
  ['bag', t.bag],
  ['skin', t.skin],
] as const;

type Props = {
  open: boolean;
  settings: Settings;
  clock: Clock | null;
  onChange: (next: Settings) => void;
  onClose: () => void;
};

export default function SettingsPanel({ open, settings, clock, onChange, onClose }: Props) {
  const set = (patch: Partial<Settings>) => onChange({ ...settings, ...patch });
  const minute = settings.live ? (clock?.min ?? settings.min) : settings.min;
  const jump = (min: number) => set({ live: false, min });

  return (
    <section
      id="set"
      className="card"
      aria-label={t.title}
      hidden={!open}
      onKeyDown={(e) => e.key === 'Escape' && onClose()}
    >
      <div className="hd">
        <h2>{t.title}</h2>
        <button type="button" onClick={onClose}>
          {ui.close}
        </button>
      </div>
      <p id="now">{clock && `${fmt(clock.min)}, ${clock.season}`}</p>
      <p id="rise">
        {clock && `${t.sunrise} ${fmt(clock.rise)}, ${t.sunset.toLowerCase()} ${fmt(clock.set)}`}
      </p>
      <input
        type="range"
        min={0}
        max={1439}
        aria-label={t.timeOfDay}
        value={minute}
        onChange={(e) => jump(+e.target.value)}
      />
      <div className="q">
        <button type="button" data-t="rise" onClick={() => clock && jump(clock.rise + 15)}>
          {t.sunrise}
        </button>
        <button type="button" data-t="720" onClick={() => jump(720)}>
          {t.noon}
        </button>
        <button type="button" data-t="set" onClick={() => clock && jump(clock.set - 12)}>
          {t.sunset}
        </button>
        <button type="button" data-t="1320" onClick={() => jump(1320)}>
          {t.night}
        </button>
      </div>
      <label>
        {t.live}
        <input
          type="checkbox"
          checked={settings.live}
          onChange={(e) => set({ live: e.target.checked, min: minute })}
        />
      </label>
      <hr />
      <label>
        {t.season}
        <select
          value={settings.season}
          onChange={(e) => set({ season: e.target.value as Settings['season'] })}
        >
          {Object.entries(t.seasons).map(([value, label]) => (
            <option key={value} value={value}>
              {label}
            </option>
          ))}
        </select>
      </label>
      <label>
        {t.lamps}
        <select value={settings.lamps} onChange={(e) => set({ lamps: e.target.value as Settings['lamps'] })}>
          {Object.entries(t.lampModes).map(([value, label]) => (
            <option key={value} value={value}>
              {label}
            </option>
          ))}
        </select>
      </label>
      <label>
        {t.weather}
        <input type="checkbox" checked={settings.fall} onChange={(e) => set({ fall: e.target.checked })} />
      </label>
      <hr />
      {colours.map(([key, label]) => (
        <label key={key}>
          {label}
          <input type="color" value={settings[key]} onChange={(e) => set({ [key]: e.target.value })} />
        </label>
      ))}
      <button type="button" className="reset" onClick={() => onChange({ ...DEFAULTS })}>
        {t.reset}
      </button>
    </section>
  );
}
