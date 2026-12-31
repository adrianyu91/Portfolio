'use client';

// The town and the controls around it. Anything that depends on the time, the season, saved
// settings or the device is read after mount, so the server and browser render the same HTML.
import { useEffect, useRef, useState } from 'react';
import { about, header, projects, ui } from '../content';
import { silkscreen } from '../fonts';
import { createTown, type Clock, type Target, type TownEngine, type TownView } from './engine';
import Screens, { type Screen } from './Screens';
import SettingsPanel from './SettingsPanel';
import { DEFAULTS, loadSettings, saveSettings, type Settings } from './settings';

const label = `A pixel town with the Toronto skyline behind it. Paths lead from a round plaza to ${projects.length} project buildings and an ${about.name} building. The ${ui.menu.projects} button has a text version.`;

export default function Town() {
  const canvas = useRef<HTMLCanvasElement>(null);
  const engine = useRef<TownEngine | null>(null);
  const settingsButton = useRef<HTMLButtonElement>(null);
  const [settings, setSettings] = useState<Settings>(DEFAULTS);
  const [view, setView] = useState<TownView>({ inside: false, tall: false });
  const [clock, setClock] = useState<Clock | null>(null);
  const [screen, setScreen] = useState<Screen | null>(null);
  const [panel, setPanel] = useState(false);
  const [startHint, setStartHint] = useState<string | null>(null);

  useEffect(() => {
    const open = (target: Target) => {
      const town = engine.current!;
      if (target.kind === 'building') {
        const id = target.id as Exclude<typeof target.id, 'mus'>;
        setScreen({ kind: 'project', id, art: town.portrait(id) });
      } else if (target.id === 'email') setScreen({ kind: 'contact' });
      else setScreen({ kind: 'case', id: target.id, art: town.caseIcon(target.id) });
    };
    const saved = loadSettings();
    setSettings(saved);
    engine.current = createTown(
      canvas.current!,
      saved,
      { open, view: setView, clock: setClock, moved: () => setStartHint(null) },
      silkscreen.style.fontFamily,
    );

    const touch = window.matchMedia('(pointer:coarse)').matches;
    setStartHint(touch ? ui.hint.touch : ui.hint.keys);
    const timer = touch ? window.setTimeout(() => setStartHint(null), 4000) : undefined;
    return () => {
      window.clearTimeout(timer);
      engine.current?.destroy();
      engine.current = null;
    };
  }, []);

  // The opening hint does not come back after a visit to the About Me room.
  useEffect(() => {
    if (view.inside) setStartHint(null);
  }, [view.inside]);

  const change = (next: Settings) => {
    setSettings(next);
    saveSettings(next);
    engine.current?.update(next);
  };

  const show = (next: Screen) => {
    engine.current?.block(true);
    setScreen(next);
  };

  const closePanel = () => {
    setPanel(false);
    settingsButton.current?.focus();
  };

  const hint = view.inside ? ui.hint.room : startHint;

  return (
    <div id="town">
      <canvas ref={canvas} id="g" role="img" aria-label={label} />
      {/* The engine fades this when going in or out of the About Me building. */}
      <div id="fade" />
      <header id="who" className="card" hidden={view.inside && !view.tall}>
        <h1>{header.name}</h1>
        <p>
          {header.title}, {header.city}
        </p>
      </header>
      <div id="menu">
        {view.inside && (
          <button
            type="button"
            onClick={(e) => {
              engine.current?.leave();
              e.currentTarget.blur();
            }}
          >
            {ui.menu.leave}
          </button>
        )}
        <button type="button" onClick={() => show({ kind: 'projects' })}>
          {ui.menu.projects}
        </button>
        <button type="button" onClick={() => show({ kind: 'contact' })}>
          {ui.menu.contact}
        </button>
        <button
          ref={settingsButton}
          type="button"
          aria-expanded={panel}
          aria-controls="set"
          onClick={() => setPanel(!panel)}
        >
          {ui.menu.settings}
        </button>
      </div>
      <div id="hint" hidden={!hint}>
        {hint}
      </div>
      <SettingsPanel open={panel} settings={settings} clock={clock} onChange={change} onClose={closePanel} />
      <Screens
        screen={screen}
        onClose={() => {
          engine.current?.block(false);
          setScreen(null);
        }}
      />
    </div>
  );
}
