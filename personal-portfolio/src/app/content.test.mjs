import assert from 'node:assert/strict';
import { test } from 'node:test';

import { cases, header, projects } from './content.ts';
import { SIGNS, signLines } from './town/signs.ts';

const names = (list) => list.map((p) => p.name);

test('the projects are the eight buildings, less About Me', () => {
  assert.deepEqual(names(projects).sort(), [
    'CARLA Simulation',
    'Card Tracker',
    'EasyBooks',
    'HoopLab',
    'Order Tracker',
    'The Reading Room',
    'Trevona',
  ]);
});

test('closed projects are taped off and carry no links', () => {
  const closed = projects.filter((p) => p.closed);
  assert.deepEqual(
    closed.map((p) => [p.name, p.closed.label]),
    [
      ['Card Tracker', 'BETA'],
      ['Order Tracker', 'PRIVATE'],
      ['EasyBooks', 'SOON'],
    ],
  );
  for (const p of closed) assert.ok(!p.github && !p.website, p.name);
});

test('links are public repositories only, and Trevona has none yet', () => {
  assert.deepEqual(
    projects.flatMap((p) => [p.github, p.website].filter(Boolean)),
    ['HoopLab', 'Bookstore-Application', 'CARLA-Simulation'].map((r) => `https://github.com/adrianyu91/${r}`),
  );
});

test('the title and About text do not say student or graduated', () => {
  assert.equal(header.title, 'Software engineer');
  assert.doesNotMatch(cases.map((c) => c.text).join(' '), /student|graduated/i);
});

// The pixel font is roughly this wide; the browser measures the real thing.
const measure = (s) => s.length * 6 - 1;

test('a long name wraps onto a two line sign', () => {
  assert.deepEqual(signLines('CARLA Simulation', SIGNS.car, measure), ['CARLA', 'SIMULATION']);
  assert.deepEqual(signLines('Order Tracker', SIGNS.order, measure), ['ORDER', 'TRACKER']);
  assert.deepEqual(signLines('The Reading Room', SIGNS.book, measure), ['THE READING', 'ROOM']);
});

test('a sign follows a changed name and never drops a word', () => {
  assert.deepEqual(signLines('Hoops', SIGNS.hoop, measure), ['HOOPS']);
  assert.deepEqual(signLines('A Much Longer Name Than Before', SIGNS.car, measure).join(' '), 'A MUCH LONGER NAME THAN BEFORE');
  assert.equal(signLines('Two Words', SIGNS.hoop, measure).length, 1);
});
