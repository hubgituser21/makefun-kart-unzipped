// One race from the grid to the flag. It owns the karts, the zips and the items, advances them in fixed
// steps, and lists what happened in `events` for the picture and the sound to show.
import { RACERS } from './racers.js';
import { makeDice } from './seeded-dice.js';
import { makeKart, driveKart, holdInsidePins, PIN_ROOM } from './kart-physics.js';
import { lineUpGrid, judgeStart, COUNTDOWN } from './grid-start.js';
import { makeZip, stepZip, zipLetsThrough } from './zip-shortcut.js';
import { throwItem, stepReel, stepLooseItems } from './items.js';
import { layPockets, layHotSeams, stepPockets, stepHotSeams } from './item-pockets.js';
import { bumpKarts } from './kart-bumps.js';
import { stepSlipstream } from './slipstream.js';
import { countLap, rankKarts } from './lap-counter.js';
import { makeBrain, driveRival } from './rival-ai.js';
import { hitKart } from './spin-out.js';
import { paceRivals, FULL_PACE } from './rival-pace.js';

export const STEP = 1 / 60;
const FORK = 52;

export class RaceDay {
  constructor(track, { seed = 1, player = 0, grid = null, autopilot = false, racers = RACERS, level = FULL_PACE, pilot = 1.04, slot = racers.length - 1 } = {}) {
    this.track = track;
    this.level = level;
    this.dice = makeDice(seed);
    this.clock = -COUNTDOWN;
    this.events = [];
    this.loose = [];
    this.karts = racers.map(makeKart);
    this.player = player >= 0 ? this.karts[player] : null;
    this.autopilot = autopilot;
    this.zips = track.zips.map(makeZip);
    this.pockets = layPockets(track);
    this.hotSeams = layHotSeams(track);
    this.brains = this.karts.map((k) => makeBrain(k, this.dice, k === this.player ? pilot : this.dice.between(0.9, 1.02) * level.skill));
    lineUpGrid(this.karts, grid ?? this.drawGrid(slot), track);
    for (const k of this.karts) { k.ribbon = track.hem; this.settle(k); }
    this.order = rankKarts(this.karts);
    this.held = null;
  }

  /** Rivals in a drawn order, with the player in the given slot: the back row unless an earlier race earned better. */
  drawGrid(slot) {
    const rivals = this.karts.map((k) => k.index).filter((i) => i !== this.player?.index);
    for (let i = rivals.length - 1; i > 0; i--) { const j = Math.floor(this.dice.roll() * (i + 1)); [rivals[i], rivals[j]] = [rivals[j], rivals[i]]; }
    if (this.player) rivals.splice(slot, 0, this.player.index);
    return rivals;
  }

  get over() { return this.player ? this.player.finished : this.karts.every((k) => k.finished); }

  /** Where a kart is on the ribbons, and which ribbon it is on. */
  settle(kart) {
    const { track } = this, { hem } = track;
    if (kart.route < 0) {
      const at = hem.project(kart.x, kart.z, kart.sample);
      Object.assign(kart, { sample: at.i, s: at.s, d: at.d, ribbon: hem });
      for (const lane of track.zips) {
        const into = (at.s - lane.entryS + track.length) % track.length;
        if (into < 5 || into > FORK) continue;
        const on = lane.ribbon.project(kart.x, kart.z, Math.round(into), 30);
        if (Math.abs(on.d) / lane.ribbon.halfWidth + 0.12 < Math.abs(at.d) / hem.halfWidth && Math.abs(at.d) > 2.4) {
          Object.assign(kart, { route: lane.index, sample: on.i, s: on.s, d: on.d, ribbon: lane.ribbon });
        }
      }
      return;
    }
    const lane = track.zips[kart.route], on = lane.ribbon.project(kart.x, kart.z, kart.sample);
    Object.assign(kart, { sample: on.i, s: on.s, d: on.d });
    const early = on.s < FORK && on.s < lane.hookS, late = on.s > lane.gateS + 12;
    if (!early && !late) return;
    const near = Math.round((early ? lane.entryS + on.s : lane.exitS - (lane.ribbon.length - on.s)) / hem.step);
    const at = hem.project(kart.x, kart.z, near, 34);
    const back = early ? Math.abs(at.d) / hem.halfWidth + 0.12 < Math.abs(on.d) / lane.ribbon.halfWidth : Math.abs(at.d) < hem.halfWidth * 0.9 || on.s >= lane.ribbon.length - 1;
    if (back) Object.assign(kart, { route: -1, sample: at.i, s: at.s, d: at.d, ribbon: hem, zipPlan: this.karts.length > 1 ? null : kart.zipPlan });
  }

  /** Keep a kart on the cloth: pins at both hems, and the teeth of a shut zip across its lane. */
  contain(kart) {
    const { track } = this, ribbon = kart.ribbon, place = ribbon.at(kart.s);
    if (kart.route >= 0) {
      const zip = this.zips[kart.route], { gateS } = zip.lane;
      if (kart.s > gateS - 1.3 && kart.s < gateS + 0.6 && !kart.cleared && !zipLetsThrough(zip, kart)) {
        const back = kart.s - (gateS - 1.3);
        kart.x -= place.tx * back;
        kart.z -= place.tz * back;
        const wasQuick = kart.speed > 9;
        kart.speed = Math.min(kart.speed, 0) - (wasQuick ? 3 : 0);
        if (wasQuick && zip.state === 'shutting') hitKart(kart, 'zip', zip.shutter, this.events);
        this.settle(kart);
      }
      if (kart.s > gateS + 0.6) { if (!kart.cleared) this.events.push({ type: 'zip-through', kart, zip }); kart.cleared = true; }
      if (kart.s < gateS - 2) kart.cleared = false;
    } else kart.cleared = false;
    let limit = ribbon.halfWidth + PIN_ROOM - 0.5;
    kart.rough = Math.abs(kart.d) > ribbon.halfWidth + 0.2;
    if (Math.abs(kart.d) > ribbon.halfWidth - 1 && this.onOtherRibbon(kart)) { kart.rough = false; limit = Infinity; }
    if (limit < Infinity) holdInsidePins(kart, place, limit, this.events);
  }

  /** Near a fork or a merge, the other ribbon is ground to drive on too. */
  onOtherRibbon(kart) {
    const { track } = this;
    if (kart.route >= 0) return Math.abs(track.hem.project(kart.x, kart.z, null).d) < track.halfWidth;
    return track.zips.some((lane) => {
      const into = (kart.s - lane.entryS + track.length) % track.length;
      if (into > FORK && into < lane.span - FORK) return false;
      if (into > lane.span + 12 && into < track.length - 12) return false;
      const on = lane.ribbon.project(kart.x, kart.z, null);
      return Math.abs(on.d) < lane.ribbon.halfWidth && on.s > 0 && on.s < lane.ribbon.length;
    });
  }

  controlsFor(kart, input) {
    if (kart === this.player && !this.autopilot && !kart.finished) return input;
    return driveRival(this, kart, this.brains[kart.index], STEP);
  }

  /** Advance one fixed step. The input is the player's { throttle, brake, steer, drift, use }. */
  step(input = {}) {
    const player = { throttle: false, brake: false, steer: 0, drift: false, use: false, ...input };
    this.events.length = 0;
    const before = this.clock;
    this.clock += STEP;
    if (this.clock < 0) {
      this.held = player.throttle ? this.held ?? this.clock : null;
      return;
    }
    if (before < 0) this.dropFlag();
    paceRivals(this);
    for (const kart of this.karts) {
      const controls = this.controlsFor(kart, player);
      if (controls.use) throwItem(this, kart);
      stepReel(this, kart, STEP);
      if (kart.reel) this.pullToward(kart);
      driveKart(kart, controls, STEP, this.events);
    }
    bumpKarts(this.karts, this.events);
    stepSlipstream(this.karts, STEP);
    for (const kart of this.karts) { this.settle(kart); this.contain(kart); }
    for (const kart of this.karts) this.followGround(kart);
    for (const kart of this.karts) countLap(kart, this.track, this.clock, this.events);
    this.order = rankKarts(this.karts);
    for (const zip of this.zips) stepZip(zip, this.karts, STEP, this.events);
    stepPockets(this, STEP);
    stepHotSeams(this);
    stepLooseItems(this, STEP);
  }

  dropFlag() {
    this.events.push({ type: 'go' });
    if (this.player && !this.autopilot) judgeStart(this.player, this.held, this.events);
    for (const kart of this.karts) {
      if (kart === this.player && !this.autopilot) continue;
      if (this.dice.roll() < 0.3) judgeStart(kart, -0.5, this.events);
    }
  }

  pullToward(kart) {
    const { target } = kart.reel;
    if (kart.route !== target.route) return;
    const want = Math.atan2(target.z - kart.z, target.x - kart.x) - kart.course;
    kart.course += Math.max(-0.02, Math.min(0.02, Math.atan2(Math.sin(want), Math.cos(want))));
  }

  followGround(kart) {
    const here = kart.ribbon.at(kart.s, {}), ahead = kart.ribbon.at(kart.s + 1.5, {});
    const y = here.y + (kart.hop > 0 ? Math.sin((kart.hop / 0.22) * Math.PI) * 0.45 : 0);
    kart.y += (y - kart.y) * 0.6;
    const along = Math.cos(kart.heading) * here.tx + Math.sin(kart.heading) * here.tz;
    kart.pitch += (Math.atan2(ahead.y - here.y, 1.5) * along - kart.pitch) * 0.2;
  }
}
