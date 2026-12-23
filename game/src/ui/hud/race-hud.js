// The little that is drawn over the race: place, lap, speed, held item, map, and one decision when a zip comes up.
import { CREAM, GOLD, INK, RED } from '../felt-patches.js';
import { drawCountdown } from './countdown-numbers.js';
import { drawFirstThree } from './first-three-home.js';
import { drawItem } from './held-item-patch.js';
import { drawMap } from './map-shows-open-zips.js';
import { NewsBanner } from './news-banner.js';
import { drawLap, drawPlace } from './place-and-lap-counter.js';
import { drawDecision } from './pull-or-stay-box.js';
import { SLOGAN, contentCount } from './slogan-and-box-contents.js';
import { drawSpeed } from './speed-turns-thread-colour.js';
import { writeText } from '../stitched-lettering.js';

export class RaceHud {
  constructor(icons) { this.icons = icons; this.news = new NewsBanner(); }

  /** Forget the last race's news. */
  clear() { this.news.banner = null; }

  /** Take in one race step. */
  notice(race, dt) { this.news.notice(race, dt); }

  /** Draw on a pen already scaled so that the picture is 1280 wide or 800 tall. */
  draw(pen, race, width, height, { slogan = false, counts = false, time = 0 } = {}) {
    const me = race.player;
    if (!me) return;
    drawPlace(pen, race, me);
    drawLap(pen, race, me, width);
    drawMap(pen, race, width);
    drawSpeed(pen, me, width, height, counts);
    drawItem(pen, this.icons, me, height, time, counts);
    const floor = height - (counts ? 37 : 14);
    if (slogan) SLOGAN.forEach((line, i) => writeText(pen, line, width / 2, 50 + i * 44, 32, { align: 'center', color: i ? CREAM : GOLD, thread: i ? RED : INK, weight: 1.35, rim: 1 }));
    if (race.clock >= 0 && !me.finished && !this.news.big) drawDecision(pen, race, me, width, floor);
    if (counts) writeText(pen, contentCount(), width / 2, height - 12, 18, { align: 'center', color: CREAM, weight: 1.15, rim: 1.1 });
    drawFirstThree(pen, race, me, 380);
    drawCountdown(pen, race, width, height * (slogan ? 0.3 : 0.17));
    this.news.draw(pen, width, height, slogan);
  }
}
