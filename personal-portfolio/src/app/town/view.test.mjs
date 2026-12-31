import assert from 'node:assert/strict';
import { test } from 'node:test';

import { DY, cameraTop, fitWidth, isTall, layoutFor, townScale } from './layouts.ts';

/** What is on screen when the page opens. */
function opening(w, h) {
  const tall = isTall(w, h);
  const L = layoutFor(tall, fitWidth(w, h, tall));
  const viewH = h / townScale(w, h, L, tall);
  return { tall, L, viewH, top: cameraTop(L, tall, viewH, L.plaza[1] + 12) };
}

test('the whole world height fits any window shape from 0.95 to 2.7', () => {
  for (const h of [600, 769, 900, 945, 950, 1440])
    for (let i = 950; i <= 2700; i++) {
      const w = Math.ceil((h * i) / 1000);
      const { tall, L, viewH, top } = opening(w, h);
      assert.equal(tall, false);
      assert.ok(viewH >= L.H - 1e-6, `${w}x${h}: ${viewH.toFixed(2)} of ${L.H}`);
      assert.ok(top <= 1e-6, `${w}x${h} opens ${top} down`);
    }
});

test('every reference size opens at the top of the sky with the walker on screen', () => {
  for (const [w, h, width] of [
    [2560, 950, 1268],
    [1920, 945, 956],
    [1440, 900, 752],
    [1080, 1750, 532],
    [768, 1024, 640],
    [390, 844, 324],
    [375, 667, 312],
  ]) {
    const { L, viewH, top } = opening(w, h);
    assert.equal(L.W, width, `${w}x${h}`);
    assert.ok(top <= 1e-6, `${w}x${h} opens ${top} down`);
    assert.ok(L.plaza[1] + 12 - top < viewH, `${w}x${h}`);
  }
});

test('the camera still follows the walker down a tall town', () => {
  const { L, viewH } = opening(390, 844);
  assert.equal(cameraTop(L, true, viewH, L.H), L.H - viewH);
});

test('a wider town stays centred and spreads the buildings by at most 1.4', () => {
  const base = layoutFor(false, 700);
  const huge = layoutFor(false, 3000);
  assert.equal(base.plaza[1], 304 + DY);
  assert.equal(base.H, 416 + DY);
  assert.equal(huge.tower, 1500);
  assert.equal(huge.b[3][0] - 1500, Math.round((base.b[3][0] - 350) * 1.4));
});
