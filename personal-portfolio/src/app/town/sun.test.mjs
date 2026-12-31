import assert from 'node:assert/strict';
import { test } from 'node:test';

import { horizon, seasonOf, zone } from './sun.ts';

const minutes = (h, m) => h * 60 + m;
const near = (actual, expected, what) =>
  assert.ok(Math.abs(actual - expected) <= 3, `${what}: ${actual} is not within 3 minutes of ${expected}`);
/** Noon UTC, which is the same calendar day in Toronto. */
const day = (y, m, d) => new Date(Date.UTC(y, m - 1, d, 12));

test('Toronto sun on December 30', () => {
  const [rise, set] = horizon('auto', day(2026, 12, 30));
  near(rise, minutes(7, 51), 'sunrise');
  near(set, minutes(16, 50), 'sunset');
});

test('Toronto sun in June, on daylight saving time', () => {
  const [rise, set] = horizon('auto', day(2026, 6, 21));
  near(rise, minutes(5, 36), 'sunrise');
  near(set, minutes(21, 3), 'sunset');
});

test('the clock follows Toronto across daylight saving', () => {
  assert.equal(zone(new Date('2026-01-15T17:00:00Z')).m, minutes(12, 0));
  assert.equal(zone(new Date('2026-07-15T17:00:00Z')).m, minutes(13, 0));
});

test('season follows the Toronto month unless one is picked', () => {
  const expected = ['winter', 'winter', 'spring', 'spring', 'spring', 'summer', 'summer', 'summer', 'fall', 'fall', 'fall', 'winter'];
  expected.forEach((season, i) => assert.equal(seasonOf('auto', day(2026, i + 1, 10)), season, `month ${i + 1}`));
  // 2 am UTC on March 1 is still February in Toronto.
  assert.equal(seasonOf('auto', new Date('2026-03-01T02:00:00Z')), 'winter');
  assert.equal(seasonOf('fall', day(2026, 1, 10)), 'fall');
});
