'use strict';

const Homey = require('homey');
const { encode } = require('../../lib/dio');
const { MotionTracker } = require('../../lib/motion');

// Le micromodule DiO 1.0 ignore la trame de pause : il s'arrête quand il reçoit
// une seconde fois la commande de son sens de marche. L'app s'en sert pour
// offrir un vrai « stop » dans Homey, et pour rendre utile la touche ⏸ de la commande murale.
class VoletDevice extends Homey.Device {

  async onInit() {
    this.motion = new MotionTracker(() => this.getSetting('travel_time') || 60);
    this.lastTx = { raw: null, at: 0 };
    this.registerCapabilityListener('windowcoverings_state', (value) => this.send(value));
    this.onFrame = (frame) => {
      const { address, unit } = this.getData();
      if (frame.group || frame.address !== address || frame.unit !== unit) return;
      // Ignorer l'écho de nos propres émissions.
      if (frame.raw === this.lastTx.raw && Date.now() - this.lastTx.at < 2000) return;
      this.handleFrame(frame).catch((err) => this.error('frame', err));
    };
    this.homey.app.events.on('frame', this.onFrame);
  }

  async onUninit() {
    this.motion.clear();
    this.homey.app.events.off('frame', this.onFrame);
  }

  async onDeleted() {
    await this.onUninit();
  }

  // Trame venant de la commande murale.
  async handleFrame(frame) {
    if (frame.isStop) {
      const dir = this.motion.moving;
      if (dir && this.getSetting('relay_pause') !== false) {
        this.log('⏸ sur la commande murale : Homey renvoie', dir);
        await this.transmitDir(dir);
      }
      this.motion.stop();
      await this.setCapabilityValue('windowcoverings_state', 'idle');
      return;
    }
    if (frame.state !== 0 && frame.state !== 1) return;
    const dir = frame.state === 1 ? 'up' : 'down';
    const result = this.motion.command(dir);
    await this.setCapabilityValue('windowcoverings_state', result === 'stopped' ? 'idle' : dir);
  }

  // Commande venant de Homey.
  async send(value) {
    if (value === 'up' || value === 'down') {
      if (this.motion.moving === value) return; // déjà en marche dans ce sens : ne pas l'arrêter
      await this.transmitDir(value);
      this.motion.command(value);
      return;
    }
    const dir = this.motion.moving;
    if (!dir) {
      this.log('Stop demandé mais le volet est déjà arrêté : rien à envoyer');
      return;
    }
    await this.transmitDir(dir);
    this.motion.stop();
  }

  async transmitDir(dir) {
    const { address, unit } = this.getData();
    const bits = encode({ address, unit, state: dir === 'up' ? 1 : 0 });
    this.lastTx = { raw: bits.join(''), at: Date.now() };
    await this.homey.app.transmit(bits);
  }

}

module.exports = VoletDevice;
