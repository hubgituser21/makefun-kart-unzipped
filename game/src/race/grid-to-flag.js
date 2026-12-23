// One race from the grid to the flag. It owns the karts, the zips and the items, advances them in fixed steps
// by the rules below, and lists what happened in `events` for the picture and the sound to show.
import { makeZip, stepZip } from './first-kart-opens-last-kart-shuts.js';
import { dealItems } from './last-place-gets-stronger-items.js';
import { stepDrift } from './longer-drift-longer-boost.js';
import { stepSpin } from './one-hit-one-spin.js';
import { rankKarts } from './first-over-the-line-wins.js';
import { COUNTDOWN, lineUpGrid, drawGrid, judgeStart } from './grid-of-eight-and-countdown.js';
import { stepSlipstream } from './tuck-in-for-slipstream.js';
import { countLap } from './three-laps-no-cutting.js';
import { makeBrain, driveRival } from './rivals-follow-the-racing-line.js';
import { FULL_PACE, paceRivals } from './three-rival-levels.js';
import { layPockets, stepPockets } from './item-pockets-refill.js';
import { throwItem } from './use-held-item.js';
import { stepReel, pullToward } from './thread-reels-you-in.js';
import { stepLooseItems } from './button-bounces-needle-seeks.js';
import { layHotSeams, stepHotSeams } from './hot-seams-boost-karts.js';
import { bumpKarts } from './bumps-nudge-only-iron-spins.js';
import { findRoad } from './hem-or-zip-lane.js';
import { keepOnCloth } from './shut-zip-stops-karts.js';
import { makeKart } from './make-kart.js';
import { wearOff, driveKart } from './drive-kart.js';
import { RACERS } from './eight-racers.js';
import { makeDice } from './seeded-dice.js';

export const STEP = 1 / 60;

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
    lineUpGrid(this.karts, grid ?? drawGrid(this.karts, this.player, slot, this.dice), track);
    for (const k of this.karts) { k.ribbon = track.hem; findRoad(this, k); }
    this.order = rankKarts(this.karts);
    this.held = null;
  }

  get over() { return this.player ? this.player.finished : this.karts.every((k) => k.finished); }

  controlsFor(kart, input) {
    if (kart === this.player && !this.autopilot && !kart.finished) return input;
    return driveRival(this, kart, this.brains[kart.index], STEP);
  }

  /** Advance one fixed step. The input is the player's { throttle, brake, steer, drift, use }. */
  step(input = {}) {
    const player = { throttle: false, brake: false, steer: 0, drift: false, use: false, ...input };
    player.steer = Math.max(-1, Math.min(1, player.steer));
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
      if (kart.reel) pullToward(kart);
      stepSpin(kart, STEP, this.events);
      wearOff(kart, STEP);
      const driftTurn = stepDrift(kart, controls, STEP, this.events);
      driveKart(kart, controls, driftTurn, STEP);
    }
    bumpKarts(this.karts, this.events);
    stepSlipstream(this.karts, STEP);
    for (const kart of this.karts) { findRoad(this, kart); keepOnCloth(this, kart); }
    for (const kart of this.karts) this.followGround(kart);
    for (const kart of this.karts) countLap(kart, this.track, this.clock, this.events);
    this.order = rankKarts(this.karts);
    for (const zip of this.zips) stepZip(zip, this.karts, STEP, this.events);
    stepPockets(this, STEP);
    dealItems(this, STEP);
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

  followGround(kart) {
    const here = kart.ribbon.at(kart.s, {}), ahead = kart.ribbon.at(kart.s + 1.5, {});
    const y = here.y + (kart.hop > 0 ? Math.sin((kart.hop / 0.22) * Math.PI) * 0.45 : 0);
    kart.y += (y - kart.y) * 0.6;
    const along = Math.cos(kart.heading) * here.tx + Math.sin(kart.heading) * here.tz;
    kart.pitch += (Math.atan2(ahead.y - here.y, 1.5) * along - kart.pitch) * 0.2;
  }
}
