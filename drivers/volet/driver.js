'use strict';

const Homey = require('homey');

class VoletDriver extends Homey.Driver {

  async onInit() {
    this.homey.flow.getActionCard('commander')
      .registerRunListener(({ device, commande }) => device.command(commande));
    this.homey.flow.getDeviceTriggerCard('volet_change')
      .registerRunListener(({ commande }, state) => commande === state.commande);
  }

  // Ajout : on écoute en direct, seulement pendant que la fenêtre d'ajout est ouverte.
  async onPair(session) {
    const onFrame = (frame) => {
      if (frame.group || frame.command !== 'on') return; // on attend un ▲
      const id = `${frame.address}-${frame.unit}`;
      const added = this.getDevices().some((d) => d.getData().id === id);
      if (added) {
        session.emit('known', `Cette commande (adresse ${frame.address}, canal ${frame.unit}) est déjà ajoutée. Appuie sur ▲ d'une autre commande.`).catch(() => {});
        return;
      }
      session.emit('found', {
        name: `Volet DiO ${frame.address}-${frame.unit}`,
        data: { id, address: frame.address, unit: frame.unit },
      }).catch(() => {});
    };
    this.homey.app.events.on('frame', onFrame);
    session.setHandler('disconnect', async () => {
      this.homey.app.events.off('frame', onFrame);
    });
  }

}

module.exports = VoletDriver;
