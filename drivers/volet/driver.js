'use strict';

const Homey = require('homey');

class VoletDriver extends Homey.Driver {

  async onPairListDevices() {
    const seen = new Map();
    for (const f of this.homey.app.frames) {
      if (f.group || f.command === 'inconnue') continue;
      const key = `${f.address}-${f.unit}`;
      if (!seen.has(key)) seen.set(key, f);
    }
    if (seen.size === 0) {
      throw new Error('Aucune commande DiO entendue. Appuie sur ▲ de la commande murale, puis recommence.');
    }
    return [...seen.values()].map((f) => ({
      name: `Volet DiO (adresse ${f.address}, canal ${f.unit})`,
      data: { id: `${f.address}-${f.unit}`, address: f.address, unit: f.unit },
    }));
  }

}

module.exports = VoletDriver;
