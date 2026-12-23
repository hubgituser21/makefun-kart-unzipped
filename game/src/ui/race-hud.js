// The little that is drawn over the race: place, lap, speed, held item, map, and one decision when a zip comes up.
import { writeText, measureText } from './stitched-lettering.js';
import { weighZip } from '../race/zip-decision.js';
import { countdownNumber } from '../race/grid-start.js';
import { ITEMS, ITEM_IDS } from '../race/items.js';
import { THREAD_STAGES } from '../race/drift-boost.js';
import { clockText } from '../race/best-times.js';
import { TRACKS, LAPS } from '../track/track-list.js';
import { RACERS } from '../race/racers.js';

export const SLOGAN = ['FIRST KART OPENS IT.', 'LAST KART SHUTS IT.'];
export const CREAM = '#fff8ea', INK = '#2a1f33', RED = '#e8402f', GOLD = '#ffc21f', TEAL = '#14ab98', NAVY = '#2b2f63', DENIM = '#2f66c4';
const ENDINGS = ['ST', 'ND', 'RD'];
export const placeText = (n) => `${n}${ENDINGS[n - 1] ?? 'TH'}`;

/** What is in the box, counted from the lists the game runs on. */
export function contentCount() {
  const zips = TRACKS.reduce((n, t) => n + t.zips.length, 0);
  return `${TRACKS.length} TRACKS  +  ${zips} ZIPS  +  ${RACERS.length} RACERS  +  ${ITEM_IDS.length} ITEMS  +  ${TRACKS.length * 3} MEDALS`;
}

/** A felt patch with a running stitch just inside its edge. */
export function feltPatch(pen, x, y, w, h, color, { r = 20, stitch = CREAM, lift = 7 } = {}) {
  pen.save();
  pen.fillStyle = 'rgba(42,31,51,.55)';
  pen.beginPath(); pen.roundRect(x - 2, y + lift, w + 4, h, r); pen.fill();
  pen.fillStyle = color;
  pen.beginPath(); pen.roundRect(x, y, w, h, r); pen.fill();
  pen.strokeStyle = stitch;
  pen.lineWidth = 3.4;
  pen.lineCap = 'round';
  pen.setLineDash([11, 9]);
  pen.beginPath(); pen.roundRect(x + 8, y + 8, w - 16, h - 16, r * 0.7); pen.stroke();
  pen.restore();
}

export class RaceHud {
  constructor(icons) { this.icons = icons; this.banner = null; this.shuffle = 0; }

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

  /** Draw on a pen already scaled so that the picture is 1280 wide or 800 tall. */
  draw(pen, race, width, height, { slogan = false, counts = false, time = 0 } = {}) {
    const me = race.player;
    if (!me) return;
    this.drawPlace(pen, race, me);
    this.drawLap(pen, race, me, width);
    this.drawMap(pen, race, width);
    this.drawSpeed(pen, me, width, height, counts);
    this.drawItem(pen, me, height, time, counts);
    const floor = height - (counts ? 37 : 14);
    if (slogan) SLOGAN.forEach((line, i) => writeText(pen, line, width / 2, 50 + i * 44, 32, { align: 'center', color: i ? CREAM : GOLD, thread: i ? RED : INK, weight: 1.35, rim: 1 }));
    if (race.clock >= 0 && !me.finished) this.drawDecision(pen, race, me, width, floor);
    if (counts) writeText(pen, contentCount(), width / 2, height - 12, 18, { align: 'center', color: CREAM, weight: 1.15, rim: 1.1 });
    this.drawCountdown(pen, race, width, height * (slogan ? 0.3 : 0.17));
    this.drawBanner(pen, width, height, slogan);
  }

  drawPlace(pen, race, me) {
    const [n, end] = [String(me.place), placeText(me.place).slice(String(me.place).length)];
    const w = writeText(pen, n, 40, 128, 96, { color: GOLD, thread: INK, weight: 1.5, rim: 0.7 });
    writeText(pen, end, 40 + w + 34, 74, 40, { color: GOLD, weight: 1.4, rim: 0.9 });
    writeText(pen, `OF ${race.karts.length}`, 40 + w + 34, 126, 27, { color: CREAM, weight: 1.3, rim: 1 });
  }

  drawLap(pen, race, me, width) {
    writeText(pen, `LAP ${Math.max(1, me.lap)}/${LAPS}`, width - 36, 72, 48, { align: 'right', color: CREAM, thread: RED, weight: 1.45, rim: 0.8 });
    writeText(pen, clockText(Math.max(0, me.finished ? me.finishTime : race.clock)), width - 36, 116, 26, { align: 'right', color: GOLD, weight: 1.3, rim: 1 });
  }

  drawMap(pen, race, width) {
    const { hem, zips } = race.track, { x, z } = hem;
    if (this.mapOf !== race.track) {
      this.mapOf = race.track;
      const [x0, x1, z0, z1] = [Math.min(...x), Math.max(...x), Math.min(...z), Math.max(...z)];
      this.mapFit = { k: Math.min(176 / (x1 - x0), 176 / (z1 - z0)), x: (x0 + x1) / 2, z: (z0 + z1) / 2 };
    }
    const f = this.mapFit, at = (px, pz) => [width - 122 + (px - f.x) * f.k, 242 + (pz - f.z) * f.k];
    const trace = (r) => { pen.beginPath(); for (let i = 0; i < r.count; i += 5) pen[i ? 'lineTo' : 'moveTo'](...at(r.x[i], r.z[i])); if (r.closed) pen.closePath(); else pen.lineTo(...at(r.x[r.count - 1], r.z[r.count - 1])); };
    pen.save();
    pen.lineJoin = pen.lineCap = 'round';
    trace(hem);
    pen.fillStyle = race.track.def.cloth; pen.globalAlpha = 0.85; pen.fill(); pen.globalAlpha = 1;
    pen.strokeStyle = CREAM; pen.lineWidth = 15; pen.stroke();
    pen.strokeStyle = NAVY; pen.lineWidth = 9; pen.stroke();
    zips.forEach((lane, i) => {
      const open = race.zips[i].open > 0.45;
      trace(lane.ribbon);
      pen.strokeStyle = INK; pen.lineWidth = 9; pen.setLineDash([]); pen.stroke();
      pen.strokeStyle = open ? GOLD : RED; pen.lineWidth = 5.5; pen.setLineDash(open ? [] : [1, 9]); pen.stroke();
    });
    pen.setLineDash([]);
    for (const k of [...race.order].reverse()) {
      const [px, py] = at(k.x, k.z), r = k === race.player ? 10.5 : 7;
      pen.beginPath(); pen.arc(px, py, r + 2.5, 0, 7); pen.fillStyle = k === race.player ? CREAM : INK; pen.fill();
      pen.beginPath(); pen.arc(px, py, r, 0, 7); pen.fillStyle = k.racer.color; pen.fill();
    }
    pen.restore();
  }

  drawSpeed(pen, me, width, height, counts) {
    const y = height - (counts ? 58 : 34);
    writeText(pen, 'KM/H', width - 36, y, 22, { align: 'right', color: CREAM, weight: 1.3, rim: 1 });
    writeText(pen, Math.round(Math.abs(me.speed) * 3.6), width - 36, y - 38, 54, { align: 'right', color: me.boost > 0 || me.iron > 0 ? THREAD_STAGES[Math.max(2, me.boostKind)].color : CREAM, thread: RED, weight: 1.45, rim: 0.8 });
  }

  drawItem(pen, me, height, time, counts) {
    const x = 88, y = height - (counts ? 92 : 80), r = 60;
    pen.save();
    pen.fillStyle = 'rgba(42,31,51,.55)'; pen.beginPath(); pen.arc(x, y + 7, r + 2, 0, 7); pen.fill();
    pen.fillStyle = DENIM; pen.beginPath(); pen.arc(x, y, r, 0, 7); pen.fill();
    const id = me.dealing > 0 ? ITEM_IDS[Math.floor(time * 14) % ITEM_IDS.length] : me.item;
    if (!id) { pen.save(); pen.globalAlpha = 0.5; pen.beginPath(); pen.arc(x, y, r - 4, 0, 7); pen.clip(); pen.drawImage(this.icons.pocket, x - r, y - r, r * 2, r * 2); pen.restore(); }
    if (id && this.icons[id]) { pen.beginPath(); pen.arc(x, y, r - 4, 0, 7); pen.clip(); pen.drawImage(this.icons[id], x - r, y - r, r * 2, r * 2); }
    pen.restore();
    pen.save();
    pen.strokeStyle = CREAM; pen.lineWidth = 4; pen.lineCap = 'round'; pen.setLineDash([11, 10]);
    pen.beginPath(); pen.arc(x, y, r - 5, 0, 7); pen.stroke();
    pen.restore();
    if (me.item) writeText(pen, ITEMS[me.item].name, 30, y - r - 20, 24, { color: GOLD, weight: 1.3, rim: 1 });
  }

  /** The one box: pull the zip, or stay on the hem. Each side sits where that road goes. */
  drawDecision(pen, race, me, width, floor) {
    const choice = weighZip(race, me);
    if (!choice) return;
    const sides = choice.hemGoesLeft ? ['hem', 'zip'] : ['zip', 'hem'], size = [28, 22];
    const widths = sides.map((s) => Math.max(measureText(choice[s].title, size[0]), measureText(choice[s].detail, size[1])) + 48);
    const total = widths[0] + widths[1] + 16, h = 86, y = floor - h;
    let x = width / 2 - total / 2;
    sides.forEach((s, i) => {
      const picked = choice.taken === s || (!choice.taken && s === 'zip');
      feltPatch(pen, x, y, widths[i], h, s === 'zip' ? RED : NAVY, { stitch: picked ? GOLD : CREAM });
      writeText(pen, choice[s].title, x + widths[i] / 2, y + 40, size[0], { align: 'center', color: s === 'zip' ? GOLD : CREAM, weight: 1.4, rim: 0.8 });
      writeText(pen, choice[s].detail, x + widths[i] / 2, y + 71, size[1], { align: 'center', color: CREAM, edge: null, weight: 1.15 });
      x += widths[i] + 16;
    });
  }

  drawCountdown(pen, race, width, top) {
    const n = countdownNumber(race.clock);
    if (n === null || race.clock < -3.3) return;
    const beat = ((race.clock % 1) + 1) % 1, size = 150 + 50 * Math.max(0, 1 - beat * 4);
    writeText(pen, n === 0 ? 'GO!' : n, width / 2, top + size / 2, size, { align: 'center', color: n === 0 ? '#35d07a' : GOLD, thread: INK, weight: 1.5, rim: 0.6 });
  }

  drawBanner(pen, width, height, low) {
    if (!this.banner) return;
    const { text, color, left, all, low: atFoot } = this.banner, grow = Math.min(1, (all - left) * 7), fade = Math.min(1, left * 4);
    pen.save();
    pen.globalAlpha = fade;
    writeText(pen, text, width / 2, height * (atFoot ? 0.955 : low ? 0.34 : 0.95), 60 * (1.25 - 0.25 * grow), { align: 'center', color, thread: INK, weight: 1.5, rim: 0.8 });
    pen.restore();
  }
}
