'use strict';

const test = require('node:test');
const assert = require('node:assert');
const { MotionTracker } = require('../lib/motion');

test('même sens pendant la marche = arrêt', () => {
  const m = new MotionTracker(() => 60);
  assert.strictEqual(m.command('down'), 'moving');
  assert.strictEqual(m.moving, 'down');
  assert.strictEqual(m.command('down'), 'stopped');
  assert.strictEqual(m.moving, null);
});

test('sens inverse = inversion', () => {
  const m = new MotionTracker(() => 60);
  m.command('down');
  assert.strictEqual(m.command('up'), 'moving');
  assert.strictEqual(m.moving, 'up');
  m.stop();
});

test('fin de course après la durée', async () => {
  const m = new MotionTracker(() => 0.05);
  m.command('up');
  await new Promise((r) => setTimeout(r, 80));
  assert.strictEqual(m.moving, null);
});
