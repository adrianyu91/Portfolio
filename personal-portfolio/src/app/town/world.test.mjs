import assert from 'node:assert/strict';
import { test } from 'node:test';

import { projects } from '../content.ts';
import { ORDER } from './layouts.ts';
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
} from './world.ts';

const closed = new Set(projects.filter((p) => p.closed).map((p) => p.id));

/** Walks a route the way the engine does, frame by frame. */
function walk(area, me, route) {
  for (let frame = 0; frame < 5000 && route.length; frame++) stepWalker(area, me, [], route, 16);
  assert.equal(route.length, 0, 'the route never finished');
}

/** Holds the up key until something is reached. */
function holdUp(area, me, reached) {
  for (let frame = 0; frame < 40; frame++) {
    stepWalker(area, me, ['up'], [], 16);
    const found = reached();
    if (found !== undefined) return found;
  }
}

test('buildings follow the project list, then About Me', () => {
  assert.deepEqual(ORDER, [...projects.map((p) => p.id), 'mus']);
});

for (const tall of [false, true]) {
  const name = tall ? 'tall' : 'wide';
  const world = buildWorld(tall, closed);
  const area = townArea(world);

  test(`${name}: walks between every pair of buildings`, () => {
    for (const from of world.buildings)
      for (const to of world.buildings) {
        if (from === to) continue;
        const [x, y] = doorTarget(from);
        const me = { x, y, dir: 'down', moving: false };
        const goal = doorTarget(to);
        walk(area, me, findRoute(area, [me.x, me.y], ...goal));
        const miss = Math.hypot(me.x - goal[0], me.y - goal[1]);
        assert.ok(miss <= 6, `${from.id} to ${to.id} stopped ${miss.toFixed(1)} short`);
        const door = holdUp(area, me, () => doorAt(world, me.x, me.y));
        assert.equal(door?.id, to.id, `walking up after ${from.id} to ${to.id}`);
      }
  });

  test(`${name}: every building can be clicked`, () => {
    for (const b of world.buildings) assert.equal(pickBuilding(world, b.x, b.y - b.ht / 2)?.id, b.id);
  });
}

test('every About Me case can be clicked, walked to and reached with the up key', () => {
  for (let i = 0; i < 5; i++) {
    assert.equal(pickCase(5, caseTarget(i)[0], 80), i);
    const me = { x: 150, y: 156, dir: 'up', moving: false };
    walk(roomArea, me, findRoute(roomArea, [me.x, me.y], ...caseTarget(i)));
    assert.equal(holdUp(roomArea, me, () => caseAt(5, me.x, me.y)), i);
  }
});
