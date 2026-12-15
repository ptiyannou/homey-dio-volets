'use strict';

const Homey = require('homey');
const { encode } = require('../../lib/dio');
const { MotionTracker } = require('../../lib/motion');

// Contrôle standard des volets (reconnu par Apple Home via les ponts HomeKit) :
// up / idle / down, « idle » = pause. Les cartes de flow parlent de up / stop / down.
const CAP = 'windowcoverings_state';
const toCap = (v) => (v === 'stop' ? 'idle' : v);
const fromCap = (v) => (v === 'idle' ? 'stop' : v);

// Le micromodule DiO 1.0 ignore la trame de pause : il s'arrête quand il reçoit
// une seconde fois la commande de son sens de marche. L'app s'en sert pour
// offrir un vrai « stop » dans Homey, et pour rendre utile la touche ⏸ de la commande murale.
class VoletDevice extends Homey.Device {

  async onInit() {
    // Migration depuis les 0.3.0 à 0.6.x (contrôle maison).
    if (this.hasCapability('volet_commande')) await this.removeCapability('volet_commande');
    if (this.hasCapability('volet_pause')) await this.removeCapability('volet_pause');
    if (!this.hasCapability(CAP)) await this.addCapability(CAP);
    if (this.getCapabilityValue(CAP) === null) await this.setCapabilityValue(CAP, 'idle');

    this.motion = new MotionTracker(() => this.getSetting('travel_time') || 60);
    this.lastTx = { raw: null, at: 0 };
    this.changeTrigger = this.homey.flow.getDeviceTriggerCard('volet_change');
    this.registerCapabilityListener(CAP, async (value) => {
      const commande = fromCap(value);
      await this.send(commande);
      await this.changeTrigger.trigger(this, {}, { commande });
    });
    this.onFrame = (frame) => {
      const { address, unit } = this.getData();
      if (frame.address !== address || frame.command === 'inconnue') return;
      // Touche de groupe : vaut pour tous les canaux de cette télécommande.
      if (!frame.group && frame.unit !== unit) return;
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
    const { address, unit } = this.getData();
    this.homey.app.forgetRemote(address, unit);
  }

  // Commande depuis une carte de flow.
  async command(value) {
    await this.send(value);
    await this.setCapabilityValue(CAP, toCap(value));
    await this.changeTrigger.trigger(this, {}, { commande: value });
  }

  // Trame venant de la commande murale.
  async handleFrame(frame) {
    let value;
    if (frame.isStop) {
      const dir = this.motion.moving;
      if (dir && this.getSetting('relay_pause') !== false) {
        this.log('⏸ sur la commande murale : Homey renvoie', dir);
        await this.transmitDir(dir);
      }
      this.motion.stop();
      value = 'stop';
    } else if (frame.state === 0 || frame.state === 1) {
      const dir = frame.state === 1 ? 'up' : 'down';
      value = this.motion.command(dir) === 'stopped' ? 'stop' : dir;
    } else {
      return;
    }
    await this.setCapabilityValue(CAP, toCap(value));
    await this.changeTrigger.trigger(this, {}, { commande: value });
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
      this.log('Pause demandée mais le volet est déjà arrêté : rien à envoyer');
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
