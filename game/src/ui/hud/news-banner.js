// One line of news at a time: zips opened and shut, laps, hits, boosts and the finish.
import { LAPS } from '../../track/four-garment-tracks.js';
import { CREAM, GOLD, INK, RED } from '../felt-patches.js';
import { placeText } from './place-and-lap-counter.js';
import { writeText } from '../stitched-lettering.js';

export class NewsBanner {
  constructor() { this.banner = null; }

  announce(text, color = GOLD, seconds = 1.7, low = false) { this.banner = { text, color, left: seconds, all: seconds, low }; }

  /** Turn race events into the few banners worth reading. */
  notice(race, dt) {
    if (this.banner && (this.banner.left -= dt) <= 0) this.banner = null;
    const me = race.player;
    for (const e of race.events) {
      if (e.type === 'zip-open' && e.kart === me) this.announce('UNZIPPED!', GOLD);
      if (e.type === 'zip-shut' && e.kart === me) this.announce('ZIPPED SHUT!', RED);
      if (e.type === 'lap' && e.kart === me && e.lap <= LAPS) this.announce(e.lap === LAPS ? 'LAST LAP' : `LAP ${e.lap}`, CREAM, 1.4);
      if (e.type === 'finish' && e.kart === me) this.announce(me.place === 1 ? 'YOU WIN!' : `${placeText(me.place)} PLACE`, GOLD, 4, true);
      if (e.type === 'block' && e.kart === me) this.announce('THIMBLE HELD', '#cfd6e2', 1.2);
      if (e.type === 'hit' && e.by === me && e.kart !== me) this.announce(`GOT ${e.kart.racer.name}!`, GOLD, 1.3);
      if (e.type === 'boost' && e.kart === me && e.stage === 3) this.announce('RED THREAD!', '#ff6a55', 1);
    }
  }

  draw(pen, width, height, low) {
    if (!this.banner) return;
    const { text, color, left, all, low: atFoot } = this.banner, grow = Math.min(1, (all - left) * 7), fade = Math.min(1, left * 4);
    pen.save();
    pen.globalAlpha = fade;
    writeText(pen, text, width / 2, height * (atFoot ? 0.955 : low ? 0.34 : 0.95), 60 * (1.25 - 0.25 * grow), { align: 'center', color, thread: INK, weight: 1.5, rim: 0.8 });
    pen.restore();
  }
}
