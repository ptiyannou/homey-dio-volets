'use strict';

const Homey = require('homey');

class VoletDriver extends Homey.Driver {

  async onInit() {
    this.homey.flow.getActionCard('commander')
      .registerRunListener(({ device, commande }) => device.command(commande));
    this.homey.flow.getDeviceTriggerCard('volet_change')
      .registerRunListener(({ commande }, state) => commande === state.commande);
  }

  async onPairListDevices() {
    const seen = new Map();
    for (const f of this.homey.app.frames) {
      if (f.group || f.command === 'inconnue') continue;
      const key = `${f.address}-${f.unit}`;
      if (!seen.has(key)) seen.set(key, f);
    }
    // Les volets déjà ajoutés ne sont pas reproposés.
    const added = new Set(this.getDevices().map((d) => d.getData().id));
    const fresh = [...seen.values()].filter((f) => !added.has(`${f.address}-${f.unit}`));
    if (fresh.length === 0) {
      throw new Error('Aucune nouvelle commande DiO entendue. Appuie sur ▲ de la commande murale à ajouter, puis recommence.');
    }
    return fresh.map((f) => ({
      name: `Volet DiO (adresse ${f.address}, canal ${f.unit})`,
      data: { id: `${f.address}-${f.unit}`, address: f.address, unit: f.unit },
    }));
  }

}

module.exports = VoletDriver;
