'use strict';

const Homey = require('homey');

// Commande murale DiO seule : ses touches ▲ ⏸ ▼ deviennent des déclencheurs de flow.
// Elle ne pilote aucun volet par elle-même (les volets ont leurs commandes associées).
class TelecommandeDriver extends Homey.Driver {

  async onInit() {
    this.homey.flow.getDeviceTriggerCard('telecommande_touche')
      .registerRunListener(({ touche }, state) => touche === state.touche);
  }

  async onPair(session) {
    const onFrame = (frame) => {
      if (frame.group || frame.command !== 'on') return;
      const taken = this.getDevices().some((d) => {
        const { address, unit } = d.getData();
        return address === frame.address && unit === frame.unit;
      });
      const found = { address: frame.address, unit: frame.unit };
      session.emit(taken ? 'known' : 'found', found).catch(() => {});
    };
    this.homey.app.events.on('frame', onFrame);
    session.setHandler('disconnect', async () => {
      this.homey.app.events.off('frame', onFrame);
    });
  }

}

module.exports = TelecommandeDriver;
