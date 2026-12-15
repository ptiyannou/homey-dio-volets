'use strict';

// Suit le mouvement supposé du volet : le module ne renvoie aucun état.
// - une commande dans un sens démarre le volet ;
// - la même commande pendant la marche l'arrête (comportement du module DiO) ;
// - la commande inverse pendant la marche l'inverse ;
// - après la durée de course, le volet est considéré arrivé en butée.
class MotionTracker {

  constructor(getTravelSeconds) {
    this.getTravelSeconds = getTravelSeconds;
    this.moving = null;
    this.timer = null;
  }

  command(dir) {
    if (this.moving === dir) {
      this.stop();
      return 'stopped';
    }
    this.clear();
    this.moving = dir;
    this.timer = setTimeout(() => { this.moving = null; this.timer = null; }, this.getTravelSeconds() * 1000);
    return 'moving';
  }

  stop() {
    this.clear();
    this.moving = null;
  }

  clear() {
    if (this.timer) clearTimeout(this.timer);
    this.timer = null;
  }

}

module.exports = { MotionTracker };
