'use strict';

// Trame DiO 1.0 (protocole « self-learning » 433 MHz) :
// 26 bits d'adresse, 1 bit groupe, 1 symbole d'état, 4 bits de canal, 4 bits de niveau optionnels.
// Symboles : 0 = éteint (descente), 1 = allumé (montée), 2 = 3e symbole (variateur, probablement la pause).

function bitsToNumber(bits) {
  return bits.reduce((n, b) => n * 2 + (b === 1 ? 1 : 0), 0);
}

function numberToBits(n, len) {
  const out = [];
  for (let i = len - 1; i >= 0; i--) out.push(Math.floor(n / 2 ** i) % 2);
  return out;
}

function decode(payload) {
  const arr = Array.from(payload).map(Number);
  if (arr.length !== 32 && arr.length !== 36) return null;
  const addressBits = arr.slice(0, 26);
  const unitBits = arr.slice(28, 32);
  const state = arr[27];
  const clean = !addressBits.includes(2) && !unitBits.includes(2) && arr[26] !== 2;
  let command;
  if (!clean) command = 'inconnue';
  else if (arr.length === 36) command = `niveau ${bitsToNumber(arr.slice(32, 36))}${state === 2 ? ' (symbole 3)' : ''}`;
  else if (state === 1) command = 'on';
  else if (state === 0) command = 'off';
  else command = 'symbole 3';
  return {
    address: bitsToNumber(addressBits),
    group: arr[26] === 1,
    state,
    unit: bitsToNumber(unitBits),
    length: arr.length,
    command,
    isStop: clean && (state === 2 || arr.length === 36),
    raw: arr.join(''),
  };
}

function encode({ address, group = false, state, unit }) {
  return [...numberToBits(address, 26), group ? 1 : 0, state, ...numberToBits(unit, 4)];
}

function fromRaw(raw) {
  return raw.split('').map(Number);
}

module.exports = { decode, encode, fromRaw };
