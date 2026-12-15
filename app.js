'use strict';

const { EventEmitter } = require('events');
const Homey = require('homey');
const { decode } = require('./lib/dio');

class DioVoletsApp extends Homey.App {

  async onInit() {
    this.events = new EventEmitter();
    this.frames = this.homey.settings.get('frames') || [];
    this.lastRaw = null;
    this.lastAt = 0;
    this.frameTrigger = this.homey.flow.getTriggerCard('frame_received');
    this.signal = this.homey.rf.getSignal433('dio');
    this.signal.on('payload', (payload) => {
      this.onPayload(payload).catch((err) => this.error('payload', err));
    });
    await this.signal.enableRX();
    this.log('DiO Volets : écoute 433 MHz active');
  }

  async onPayload(payload) {
    const frame = decode(payload);
    if (!frame) {
      this.log('Trame ignorée (longueur inattendue)', Array.from(payload).join(''));
      return;
    }
    // Une pression envoie la trame plusieurs fois : on ne garde que la première.
    const now = Date.now();
    if (frame.raw === this.lastRaw && now - this.lastAt < 1500) {
      this.lastAt = now;
      return;
    }
    this.lastRaw = frame.raw;
    this.lastAt = now;

    this.log('Trame reçue', JSON.stringify(frame));
    this.frames.unshift({ ...frame, at: new Date().toISOString() });
    this.frames = this.frames.slice(0, 100);
    this.homey.settings.set('frames', this.frames);
    this.events.emit('frame', frame);

    await this.frameTrigger.trigger({
      address: frame.address,
      unit: frame.unit,
      group: frame.group,
      command: frame.command,
      raw: frame.raw,
    });
  }

  // Oublie tout ce qui a été entendu d'une commande (appelé à la suppression du volet).
  forgetRemote(address, unit) {
    this.frames = this.frames.filter((f) => !(f.address === address && (f.unit === unit || f.group)));
    this.homey.settings.set('frames', this.frames);
    this.log(`Commande oubliée : adresse ${address}, canal ${unit}`);
  }

  async transmit(bits) {
    this.log('Émission', bits.join(''));
    await this.signal.tx(bits);
  }

}

module.exports = DioVoletsApp;
