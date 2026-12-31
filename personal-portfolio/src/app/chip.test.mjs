import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';

import { announcement, orderProjects, projectId } from './chip.ts';
import { projects } from './content.ts';

const names = (list) => list.map((p) => p.name);

test('no pin keeps the original order', () => {
  assert.deepEqual(names(orderProjects(projects, null)), names(projects));
});

test('a pin moves matches to the top and keeps relative order in both groups', () => {
  const before = names(projects);
  assert.deepEqual(names(orderProjects(projects, 'Java')), [
    'The Reading Room',
    ...before.filter((n) => n !== 'The Reading Room'),
  ]);
  assert.deepEqual(names(orderProjects(projects, 'OpenCV')).slice(0, 2), [
    'CARLA Simulation',
    'Order Tracker',
  ]);
  assert.deepEqual(names(projects), before);
});

test('announcement counts matches', () => {
  assert.equal(announcement(1, 'Java'), '1 project uses Java, moved to the top.');
  assert.equal(announcement(3, 'React'), '3 projects use React, moved to the top.');
  assert.equal(announcement(6, null), 'Showing all projects.');
});

test('project ids are unique and URL safe', () => {
  const ids = projects.map((p) => projectId(p.name));
  assert.equal(new Set(ids).size, ids.length);
  for (const id of ids) assert.match(id, /^project-[a-z0-9-]+$/);
});

const css = readFileSync(new URL('./globals.css', import.meta.url), 'utf8');

function palette(selector) {
  const block = css.slice(css.indexOf(`${selector} {`)).split('}')[0];
  return Object.fromEntries(
    [...block.matchAll(/--([a-z-]+):\s*(#[0-9a-f]{6})/g)].map((m) => [m[1], m[2]]),
  );
}

function luminance(hex) {
  const [r, g, b] = [1, 3, 5].map((i) => {
    const c = parseInt(hex.slice(i, i + 2), 16) / 255;
    return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

function contrast(a, b) {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
}

test('text colours reach 4.5:1 in both themes', () => {
  const light = palette(':root');
  const dark = { ...light, ...palette('.dark') };
  for (const theme of [light, dark]) {
    for (const [fg, bg] of [
      ['ink', 'bg'],
      ['muted', 'bg'],
      ['signal', 'bg'],
      ['dim', 'bg'],
      ['chip-ink', 'chip'],
      ['chip-muted', 'chip'],
    ]) {
      const ratio = contrast(theme[fg], theme[bg]);
      assert.ok(ratio >= 4.5, `${fg} on ${bg} is ${ratio.toFixed(2)}`);
    }
  }
});
