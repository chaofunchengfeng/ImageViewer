import { test } from 'node:test';
import assert from 'node:assert/strict';
import { Transform } from '../extension/viewer/transform.js';

test('small and large images toggle between actual and fit', () => {
  for (const width of [800, 3840]) {
    const m = new Transform(width, width * .75, 1920, 1080);
    assert.equal(m.scale, Math.min(1, m.fit));
    m.toggle('fit', 0, 0);
    assert.equal(m.scale, Math.max(1, m.fit));
    m.toggle('fit', 0, 0);
    assert.equal(m.scale, Math.min(1, m.fit));
  }
});
test('focus stays under the cursor while zooming', () => {
  const m = new Transform(1200, 900, 800, 600);
  m.pan(80, 60);
  const before = (230 - m.x) / m.scale;
  m.zoom(2, 230, 48);
  assert.equal((230 - m.x) / m.scale, before);
  m.toggle('fit');
  assert.deepEqual([m.x, m.y, m.scale], [0, 0, m.fit]);
});
test('long image starts at top, clamps pan and maps to fractional bounds', () => {
  const m = new Transform(1000, 5000, 1200, 1000);
  assert.deepEqual([m.x,m.y,m.scale], [0,2000,1]);
  assert.ok(Math.abs(m.visible()[3] - .2) < 1e-8);
  m.pan(0, -99999);
  assert.equal(m.y, -2000);
  assert.equal(m.visible()[2], .8);
  m.flipX = -1;
  m.rotate(1);
  assert.deepEqual([m.x,m.flipX,m.flipY], [(5000 - 1200) / 2,1,-1]);
  assert.equal(m.visible()[0], 0);
});
test('wide panorama starts from left, rotates and resets', () => {
  const m = new Transform(5000, 500, 1000, 500);
  assert.equal(m.x, 2000);
  m.rotate(1);
  assert.equal(m.y, 2250);
  m.reset();
  assert.equal(m.angle, 0);
  assert.equal(m.x, 2000);
});
test('fit and fill recompute after resizing', () => {
  const m = new Transform(1000, 800, 500, 600);
  m.resize(400, 400);
  assert.equal(m.scale, .4);
  m.preset('fill');
  assert.equal(m.scale, .5);
  m.resize(200, 800);
  assert.equal(m.scale, 1);
});
test('extreme dimensions and zoom keep an accessible part on screen', () => {
  const m = new Transform(10, 200000, 900, 800, 'fit');
  assert.equal(m.scale, .004);
  m.zoom(.0001);
  assert.equal(m.scale, .004);
  m.pan(-1e6, 1e6);
  assert.ok(m.visible()[1] > 0);
});
