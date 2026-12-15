'use strict';

const Homey = require('homey');
const { encode, randomAddress } = require('../../lib/dio');

class VoletDriver extends Homey.Driver {

  async onInit() {
    this.homey.flow.getActionCard('commander')
      .registerRunListener(({ device, commande }) => device.command(commande));
    this.homey.flow.getDeviceTriggerCard('volet_change')
      .registerRunListener(({ commande }, state) => commande === state.commande);
  }

  // Toutes les adresses déjà utilisées (volets ajoutés, commandes associées, trames entendues).
  knownAddresses() {
    const list = this.homey.app.frames.map((f) => f.address);
    for (const d of this.getDevices()) list.push(...d.codes().map((c) => c.address));
    return list;
  }

  // Écoute un ▲ de commande murale ; pendant la session seulement.
  listenForUp(session, isTaken) {
    const onFrame = (frame) => {
      if (frame.group || frame.command !== 'on') return;
      if (isTaken(frame.address, frame.unit)) {
        session.emit('known', `Cette commande (adresse ${frame.address}, canal ${frame.unit}) est déjà utilisée. Appuie sur ▲ d'une autre commande.`).catch(() => {});
        return;
      }
      session.emit('found', { address: frame.address, unit: frame.unit }).catch(() => {});
    };
    this.homey.app.events.on('frame', onFrame);
    session.setHandler('disconnect', async () => {
      this.homey.app.events.off('frame', onFrame);
    });
  }

  isTaken(address, unit) {
    return this.getDevices().some((d) => d.codes().some((c) => c.address === address && c.unit === unit));
  }

  async onPair(session) {
    // Mode 1 : la commande murale pilote déjà le volet.
    this.listenForUp(session, (a, u) => this.isTaken(a, u));

    // Mode 2 : volet et commande murale pas encore appairés, Homey crée son propre code.
    let created = null;
    session.setHandler('generate', async () => {
      created = { address: randomAddress(this.knownAddresses()), unit: 0 };
      return created;
    });
    session.setHandler('send', async ({ state }) => {
      if (!created) throw new Error('Aucun code créé');
      await this.homey.app.transmit(encode({ ...created, state: state === 'down' ? 0 : 1 }));
    });
  }

  // Menu « Réparer » du volet : associer une commande murale déjà appairée au module.
  async onRepair(session, device) {
    this.listenForUp(session, (a, u) => this.isTaken(a, u));
    session.setHandler('link', async ({ address, unit }) => device.linkRemote(address, unit));
    session.setHandler('linked', async () => device.getStoreValue('linked') || []);
    session.setHandler('unlink_all', async () => device.unlinkRemotes());
  }

}

module.exports = VoletDriver;
