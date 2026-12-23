// One line of news at a time: zips opened and shut, laps, hits, boosts and the finish.
import { LAPS } from '../../track/sixteen-garment-tracks.js';
import { CREAM, GOLD, INK, RED } from '../felt-patches.js';
import { placeText } from './place-and-lap-counter.js';
import { writeText } from '../stitched-lettering.js';

/** How far behind the kart in front this one crossed the line. */
function gapText(race, kart) {
  const ahead = race.karts.find((k) => k.place === kart.place - 1), gap = `${(kart.finishTime - ahead.finishTime).toFixed(2)} S`;
  return kart === race.player ? `${gap} BEHIND ${ahead.racer.name}` : `BY ${gap} FROM ${kart.racer.name}`;
}

export class NewsBanner {
  constructor() { this.banner = null; }

  announce(text, color = GOLD, seconds = 1.7, { low = false, size = 60, under = null } = {}) { this.banner = { text, color, left: seconds, all: seconds, low, size, under }; }

  /** Is there news so big that nothing else should be drawn at the foot of the screen? */
  get big() { return this.banner !== null && this.banner.size > 60; }

  /** Turn race events into the few banners worth reading. */
  notice(race, dt) {
    if (this.banner && (this.banner.left -= dt) <= 0) this.banner = null;
    const me = race.player;
    for (const e of race.events) {
      if (e.type === 'zip-open' && e.kart === me) this.announce('UNZIPPED!', GOLD);
      if (e.type === 'zip-shut' && e.kart === me) this.announce('ZIPPED SHUT!', RED);
      if (e.type === 'spin' && e.cause === 'zip' && e.kart === me) this.announce('ZIP SHUT!', CREAM, 1.1, { size: 100, under: `${e.by.racer.name} SHUT IT ON YOU` });
      if (e.type === 'lap' && e.kart === me && e.lap <= LAPS) this.announce(e.lap === LAPS ? 'LAST LAP' : `LAP ${e.lap}`, CREAM, 1.4);
      if (e.type === 'finish' && e.kart === me) this.announce(me.place === 1 ? 'YOU WIN!' : `${placeText(me.place)} PLACE`, GOLD, 4, { low: true, under: me.place === 1 ? null : gapText(race, me) });
      if (e.type === 'block' && e.kart === me) this.announce('THIMBLE HELD', '#cfd6e2', 1.2);
      if (e.type === 'hit' && e.by === me && e.kart !== me) this.announce(`GOT ${e.kart.racer.name}!`, GOLD, 1.3);
      if (e.type === 'boost' && e.kart === me && e.stage === 3) this.announce('RED THREAD!', '#ff6a55', 1);
    }
    const second = me.finished && me.place === 1 && race.order[1]?.finished ? race.order[1] : null;
    if (second && this.banner?.low) this.banner.under = gapText(race, second);
  }

  draw(pen, width, height, low) {
    if (!this.banner) return;
    const { text, color, left, all, low: atFoot, size, under } = this.banner, grow = Math.min(1, (all - left) * 7), fade = Math.min(1, left * 4);
    pen.save();
    pen.globalAlpha = fade;
    writeText(pen, text, width / 2, height * (atFoot ? 0.955 : low ? 0.34 : 0.95) - (under ? 26 : 0), size * (1.25 - 0.25 * grow), { align: 'center', color, thread: size > 60 ? RED : INK, weight: 1.5, rim: 0.8 });
    if (under) writeText(pen, under, width / 2, height * 0.982, 30, { align: 'center', color: GOLD, weight: 1.35, rim: 1 });
    pen.restore();
  }
}
