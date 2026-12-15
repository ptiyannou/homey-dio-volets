'use strict';

const Homey = require('homey');
const { encode, fromRaw } = require('../../lib/dio');

class VoletDevice extends Homey.Device {

  async onInit() {
    this.lastDir = null;
    this.registerCapabilityListener('windowcoverings_state', (value) => this.send(value));
    this.onFrame = (frame) => {
      const { address, unit } = this.getData();
      if (frame.group || frame.address !== address || frame.unit !== unit) return;
      this.handleFrame(frame).catch((err) => this.error('frame', err));
    };
    this.homey.app.events.on('frame', this.onFrame);
  }

  async onUninit() {
    this.homey.app.events.off('frame', this.onFrame);
  }

  async onDeleted() {
    this.homey.app.events.off('frame', this.onFrame);
  }

  // La commande murale a été utilisée : on met l'état à jour (et on apprend la trame de pause).
  async handleFrame(frame) {
    if (frame.isStop) {
      if (this.getStoreValue('stopRaw') !== frame.raw) {
        await this.setStoreValue('stopRaw', frame.raw);
        this.log('Trame de pause apprise', frame.raw);
      }
      await this.setCapabilityValue('windowcoverings_state', 'idle');
      return;
    }
    if (frame.state === 1 || frame.state === 0) {
      this.lastDir = frame.state === 1 ? 'up' : 'down';
      await this.setCapabilityValue('windowcoverings_state', this.lastDir);
    }
  }

  // Homey commande le volet en se faisant passer pour la commande murale.
  async send(value) {
    const { address, unit } = this.getData();
    if (value === 'up' || value === 'down') {
      this.lastDir = value;
      await this.homey.app.transmit(encode({ address, unit, state: value === 'up' ? 1 : 0 }));
      return;
    }
    const stopRaw = this.getStoreValue('stopRaw');
    if (stopRaw) {
      await this.homey.app.transmit(fromRaw(stopRaw));
      return;
    }
    if (this.lastDir) {
      // Pas encore de trame de pause apprise : on renvoie la dernière commande, ce qui arrête le module.
      await this.homey.app.transmit(encode({ address, unit, state: this.lastDir === 'up' ? 1 : 0 }));
      return;
    }
    throw new Error('Pause pas encore apprise : appuie une fois sur ⏸ de la commande murale.');
  }

}

module.exports = VoletDevice;
