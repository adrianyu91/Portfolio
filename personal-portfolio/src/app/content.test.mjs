import assert from 'node:assert/strict';
import { test } from 'node:test';

import { description, pins, projects } from './content.ts';

const allPins = [...pins.left, ...pins.right];

test('pins are balanced and unique', () => {
  assert.equal(pins.left.length, pins.right.length);
  assert.equal(new Set(allPins).size, allPins.length);
});

test('every pin is used by a project and every project tech is a pin', () => {
  const used = new Set(projects.flatMap((p) => p.tech));
  assert.deepEqual([...used].sort(), [...allPins].sort());
});

test('links are public repositories only', () => {
  const linked = projects.filter((p) => p.link).map((p) => p.name);
  assert.deepEqual(linked, ['CARLA Simulation', 'HoopLab', 'The Reading Room']);
});

test('description does not say student or graduated', () => {
  assert.doesNotMatch(description.join(' '), /student|graduated/i);
});
