'use strict';

const Homey = require('homey');

// Trame DiO → touche : état 1 = ▲, état 0 = ▼, trame de pause = ⏸.
function touche(frame) {
  if (frame.isStop) return 'stop';
  if (frame.state === 1) return 'up';
  if (frame.state === 0) return 'down';
  return null;
}

class TelecommandeDevice extends Homey.Device {

  async onInit() {
    this.trigger = this.homey.flow.getDeviceTriggerCard('telecommande_touche');
    this.onFrame = (frame) => {
      const { address, unit } = this.getData();
      if (frame.address !== address || (!frame.group && frame.unit !== unit)) return;
      const t = touche(frame);
      if (!t) return;
      this.trigger.trigger(this, { touche: t }, { touche: t })
        .catch((err) => this.error('trigger', err));
    };
    this.homey.app.events.on('frame', this.onFrame);
  }

  async onUninit() {
    this.homey.app.events.off('frame', this.onFrame);
  }

  async onDeleted() {
    await this.onUninit();
  }

}

module.exports = TelecommandeDevice;
