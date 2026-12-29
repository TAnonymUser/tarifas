// The garages of the city: a few real workshops, far fewer than petrol stations, and behind the door of each is the same one (ui/garage.js). One drives there and stops in front, as for petrol, and there is no other way in.
// The places: tools/garages.mjs. What stands there: world/mechanic.js.
import { means } from './answers.js';
import { beside, nearest, plan } from './stations.js';

const STOPS = 1.2; // seconds that a cab stands there before it is asked: at a red light nobody wants to hear of it, but one does not wait for it either
const SLOW = 0.4; // m/s
const WAITS = 4; // seconds that one stands there with a passenger before it says why nobody asks: longer than most stop for a moment
/** For who stands there with a passenger, and for who presses the key that led to one for an hour on 29 Dec 2026: drivers still tell each other of it. */
const NEAR = 45, FAST = 14, TIMES = 3; // metres and m/s of a cab that is told how one gets in, and how often a driver is told who has never been inside: «Πώς μπαίνω μέσα;» was asked all day (29 Dec 2026)
const BY = 22, LOST = 3, LATE = 9; // metres from the garage, and seconds: whoever stands there but not on the yellow place is told where it is, and later if they have just heard it. A player filmed themselves driving up to one and not finding out (29 Dec 2026)
const AGAIN = 15; // seconds after a question that nobody has answered until it is put once more, so many TIMES in all: it is gone after eleven, and whoever has not seen it waited before the door for good
const BEEN = 9; // in tips.seen.garage: they have been inside
export const STOP = 'Για το γκαράζ σταματήστε μπροστά, στην κίτρινη θέση';
export const LATER = 'Στο γκαράζ μπαίνετε χωρίς πελάτη', WAY = 'Σταματήστε μπροστά σε γκαράζ, χωρίς πελάτη. Στον χάρτη είναι τα κίτρινα κλειδιά.';

export class Garages {
  /** g: the game. list: the rows of garages-map.js. enter(): opens the page. */
  constructor(g, list, enter) {
    Object.assign(this, { g, enter, all: list.map(plan) });
    this.stands = 0;
    this.shown = null; // the garage where they have been told how one gets in
    this.said = null; // the garage where they have heard LATER, until they have driven off
    this.asked = this.told = null; // the question, and the garage where they have had it: not again until they have driven off
    this.puts = this.wait = 0; // how often it has been put there, and how long until the next time
    this.lost = this.missed = 0; // how long they have stood beside one, and how often they have been told
  }
  /** The one before which the cab stands, or nothing. */
  get here() {
    const { car } = this.g, { s } = nearest(this.all, car.x, car.z) || {};
    return s && beside(s, car.x, car.z) ? s : null;
  }
  /** Whoever comes by one and has never been inside is told where to stop. */
  shows(playing) {
    const { car, fares, hud, tips } = this.g, { s, metres } = nearest(this.all, car.x, car.z) || {};
    if (!s || metres > NEAR * 2) this.shown = null;
    if (!playing || !tips || !s || metres > NEAR || s === this.shown || Math.abs(car.v) > FAST || fares.ride || hud.full || hud.busy || /boarding|paying|leaving/.test(fares.state)) return;
    this.shown = s;
    if ((tips.seen.garage || 0) >= TIMES) return;
    (tips.seen.garage = (tips.seen.garage || 0) + 1), tips.save();
    hud.toast(STOP, 5);
    this.lost = -LATE; // whoever stands there already has just heard it
  }
  /** They are inside, so they know. */
  knows() {
    const { tips } = this.g;
    if (tips) (tips.seen.garage = BEEN), tips.save();
  }
  /** They stand beside one, and nothing happens: it is said where to stop, once for each time that they do. */
  misses(dt) {
    const { car, fares, hud, tips } = this.g, was = this.lost, { metres } = nearest(this.all, car.x, car.z) || {};
    this.lost = metres < BY && Math.abs(car.v) < SLOW ? was + dt : 0;
    if (was === Infinity && this.lost) return void (this.lost = was);
    if (this.lost < LOST || this.missed >= TIMES || (tips?.seen.garage || 0) >= BEEN || fares.ride || hud.busy || hud.full || /boarding|paying|leaving/.test(fares.state) || fares.answers.now || fares.stuck()) return;
    (this.lost = Infinity), this.missed++, hud.toast(STOP, 5);
  }
  update(dt, playing) {
    this.shows(playing);
    const { car, fares, hud } = this.g, s = this.here;
    if (!s) (this.said = null), (this.puts = this.wait = 0);
    if (s !== this.told) this.told = null;
    if (playing && !s) this.misses(dt);
    else this.lost = 0;
    this.stands = s && Math.abs(car.v) < SLOW ? this.stands + dt : 0;
    if (this.asked && !this.stands) this.drop();
    const { ride } = fares;
    // on the pavement it is no red light that they wait for
    if (playing && s && ride && s !== this.said && this.stands >= (s.of(car.x, car.z)[1] > -s.kerb ? STOPS : WAITS) && !hud.full && !/boarding|paying|leaving/.test(fares.state)) (this.said = s), hud.toast(LATER, 4);
    if (this.told && this.wait > 0 && this.stands && (this.wait -= dt) <= 0) this.told = null;
    if (!playing || !s || this.told || this.stands < STOPS || hud.full || ride || /boarding|paying|leaving/.test(fares.state) || fares.answers.now) return;
    (this.told = s), (this.wait = 0), this.puts++;
    this.asked = fares.answers.ask({ to: 'garage', says: ['Μπαίνω στο γκαράζ', 'Όχι τώρα'], own: true, window: true, silent: 1, hears: means(), give: (i, by) => {
      this.asked = null;
      if (!i) this.knows(), this.enter();
      else if (by === 'silence' && this.puts < TIMES) this.wait = AGAIN;
    } });
  }
  drop() {
    this.g.fares.answers.drop(this.asked), (this.asked = null);
  }
}
