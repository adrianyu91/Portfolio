import assert from 'node:assert/strict';
import { test } from 'node:test';

import { DEFAULTS, loadSettings, saveSettings } from './settings.ts';

const memory = () => {
  const data = new Map();
  const store = { getItem: (k) => data.get(k) ?? null, setItem: (k, v) => void data.set(k, v) };
  return () => store;
};
const blocked = () => {
  throw new Error('SecurityError');
};

test('settings are saved, read back and reset', () => {
  const store = memory();
  saveSettings({ ...DEFAULTS, live: false, min: 1320, season: 'fall', hair: '#112233' }, store);
  const saved = loadSettings(store);
  assert.deepEqual([saved.live, saved.min, saved.season, saved.hair], [false, 1320, 'fall', '#112233']);
  saveSettings(DEFAULTS, store);
  assert.deepEqual(loadSettings(store), DEFAULTS);
});

test('blocked storage falls back to the defaults without throwing', () => {
  assert.deepEqual(loadSettings(blocked), DEFAULTS);
  assert.doesNotThrow(() => saveSettings(DEFAULTS, blocked));
});

test('values the town cannot draw are replaced', () => {
  const store = memory();
  store().setItem('town', JSON.stringify({ min: 9999, season: 'monsoon', hair: 'red', lamps: 'on' }));
  assert.deepEqual(loadSettings(store), { ...DEFAULTS, lamps: 'on' });
  store().setItem('town', 'not json');
  assert.deepEqual(loadSettings(store), DEFAULTS);
});
