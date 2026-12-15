'use strict';

const test = require('node:test');
const assert = require('node:assert');
const { decode, encode, fromRaw } = require('../lib/dio');

test('encode puis decode une montée', () => {
  const bits = encode({ address: 12345678, unit: 2, state: 1 });
  assert.strictEqual(bits.length, 32);
  const f = decode(bits);
  assert.deepStrictEqual([f.address, f.unit, f.state, f.group, f.command, f.isStop], [12345678, 2, 1, false, 'on', false]);
});

test('descente = éteint', () => {
  assert.strictEqual(decode(encode({ address: 1, unit: 0, state: 0 })).command, 'off');
});

test('3e symbole à la place de l\'état = pause', () => {
  const bits = encode({ address: 42, unit: 1, state: 1 });
  bits[27] = 2;
  const f = decode(bits);
  assert.strictEqual(f.isStop, true);
  assert.deepStrictEqual(fromRaw(f.raw), bits);
});

test('trame de 36 bits (niveau) traitée comme pause', () => {
  const bits = [...encode({ address: 42, unit: 1, state: 2 }), 0, 1, 1, 0];
  const f = decode(bits);
  assert.strictEqual(f.isStop, true);
  assert.strictEqual(f.command, 'niveau 6 (symbole 3)');
});

test('longueur inattendue ignorée, symbole 3 dans l\'adresse = inconnue', () => {
  assert.strictEqual(decode([1, 0, 1]), null);
  const bits = encode({ address: 0, unit: 0, state: 1 });
  bits[3] = 2;
  assert.strictEqual(decode(bits).command, 'inconnue');
  assert.strictEqual(decode(bits).isStop, false);
});

test('adresse maximale sur 26 bits', () => {
  const max = 2 ** 26 - 1;
  assert.strictEqual(decode(encode({ address: max, unit: 15, state: 0 })).address, max);
});

test('code Homey : adresse 26 bits libre, hors adresses connues', () => {
  const { randomAddress } = require('../lib/dio');
  let n = 0;
  const seq = [0.5, 0.5, 0.25];
  const rng = () => seq[n++];
  const first = randomAddress([], () => 0.5);
  const a = randomAddress([first], rng);
  assert.notStrictEqual(a, first);
  assert.ok(a >= 1 && a < 2 ** 26 - 1);
  const f = decode(encode({ address: a, unit: 0, state: 1 }));
  assert.strictEqual(f.address, a);
  assert.strictEqual(f.command, 'on');
});
