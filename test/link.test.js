'use strict';

const test = require('node:test');
const assert = require('node:assert');
const Module = require('node:module');
const { isValidCode } = require('../lib/dio');

// Le module « homey » n'existe que sur la Homey : on le remplace par des classes vides.
const load = Module._load;
Module._load = (name, ...rest) => (name === 'homey' ? { Device: class {}, Driver: class {} } : load(name, ...rest));
const VoletDevice = require('../drivers/volet/device');
const VoletDriver = require('../drivers/volet/driver');
Module._load = load;

const BAD = [
  undefined, null, {}, { address: 1 }, { unit: 1 },
  { address: '12', unit: 0 }, { address: 12, unit: '0' },
  { address: -1, unit: 0 }, { address: 2 ** 26, unit: 0 }, { address: 1.5, unit: 0 }, { address: NaN, unit: 0 },
  { address: 12, unit: -1 }, { address: 12, unit: 16 }, { address: 12, unit: 0.5 },
];

function makeDevice(linked) {
  const store = { linked };
  const device = new VoletDevice();
  Object.assign(device, {
    homey: { __: (k) => k },
    log() {},
    getData: () => ({ address: 100, unit: 0 }),
    getStoreValue: (k) => store[k],
    setStoreValue: async (k, v) => { store[k] = v; },
  });
  return { device, store };
}

async function repairHandlers(device) {
  const handlers = {};
  const driver = new VoletDriver();
  driver.homey = { app: { events: { on() {}, off() {} } } };
  await driver.onRepair({ setHandler: (n, f) => { handlers[n] = f; } }, device);
  return handlers;
}

test('isValidCode : bornes et types', () => {
  assert.ok(isValidCode({ address: 0, unit: 0 }));
  assert.ok(isValidCode({ address: 2 ** 26 - 1, unit: 15 }));
  for (const code of BAD) assert.strictEqual(isValidCode(code), false, JSON.stringify(code));
});

test('Réparer : un code mal formé est refusé et rien n\'est enregistré', async () => {
  const { device, store } = makeDevice(undefined);
  const { link } = await repairHandlers(device);
  for (const code of BAD) await assert.rejects(link(code), /pair\.invalid_code/);
  assert.strictEqual(store.linked, undefined);
});

test('Réparer : un code valide est associé une seule fois', async () => {
  const { device, store } = makeDevice(undefined);
  const { link } = await repairHandlers(device);
  assert.strictEqual(await link({ address: 200, unit: 3 }), true);
  assert.strictEqual(await link({ address: 200, unit: 3 }), false);
  assert.strictEqual(await link({ address: 100, unit: 0 }), false);
  assert.deepStrictEqual(store.linked, [{ address: 200, unit: 3 }]);
});

test('les entrées mal formées déjà enregistrées sont ignorées', () => {
  const { device } = makeDevice([...BAD, { address: 200, unit: 3 }]);
  assert.deepStrictEqual(device.codes(), [{ address: 100, unit: 0 }, { address: 200, unit: 3 }]);
  assert.deepStrictEqual(makeDevice('x').device.codes(), [{ address: 100, unit: 0 }]);
});
