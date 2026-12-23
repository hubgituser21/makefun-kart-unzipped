// The promises the game makes, checked by racing: node --test tests/
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { TRACKS, LAPS } from '../game/src/track/four-garment-tracks.js';
import { buildTrack } from '../game/src/track/hem-and-zip-lanes.js';
import { LEVELS } from '../game/src/race/three-rival-levels.js';
import { RaceDay, STEP } from '../game/src/race/grid-to-flag.js';
import { timeZips } from '../game/src/race/time-every-zip-by-driving-it.js';
import { hemDistance } from '../game/src/race/three-laps-no-cutting.js';
import { FITS_THROUGH, lastKart } from '../game/src/race/first-kart-opens-last-kart-shuts.js';
import { hitKart, stepSpin, GUARD_TIME } from '../game/src/race/one-hit-one-spin.js';
import { makeKart } from '../game/src/race/make-kart.js';
import { RACERS } from '../game/src/race/eight-racers.js';
import { makeDice } from '../game/src/race/seeded-dice.js';

const SEEDS = [1, 2, 3, 4, 5, 6];
const SECTORS = 16;

/** Run a race and check every promise at every step. `drive` gives the player's controls. */
function runAndCheck(track, seed, { drive = null, limit = 200 } = {}) {
  const race = new RaceDay(track, { seed, player: 0, autopilot: !drive });
  const slow = race.karts.map(() => 0), seen = race.karts.map(() => new Set()), lastSpin = race.karts.map(() => -99), spins = race.karts.map(() => 0);
  const was = race.karts.map((k) => ({ route: k.route, s: k.s, progress: k.progress })), states = race.zips.map((z) => z.state);
  const tally = { pulls: 0, shuts: 0, spins: 0, caught: 0, longestStop: 0 };
  while (!race.karts.every((k) => k.finished || (drive && k === race.player)) && race.clock < limit) {
    const lastBefore = lastKart(race.karts);
    race.step(drive ? drive(race) : {});
    for (const e of race.events) {
      if (e.type === 'spin') {
        assert.ok(race.clock - lastSpin[e.kart.index] > GUARD_TIME, `${e.kart.racer.id} spun again too soon`);
        lastSpin[e.kart.index] = race.clock;
        spins[e.kart.index]++;
        tally.spins++;
        if (e.cause === 'zip') tally.caught++;
      }
      if (e.type === 'recover') assert.equal(e.kart.turnsSpun, spins[e.kart.index], 'a hit is one full turn');
      if (e.type === 'lap') { assert.equal(seen[e.kart.index].size, SECTORS, `${e.kart.racer.id} skipped part of lap ${e.lap - 1}: saw ${[...seen[e.kart.index]]}`); seen[e.kart.index].clear(); }
      if (e.type === 'zip-pull') {
        tally.pulls++;
        const inLane = race.karts.filter((k) => k.route === e.zip.index && k.s >= e.zip.lane.hookS && k.s < e.zip.lane.gateS + 0.5 && !k.spin);
        assert.ok(inLane.every((k) => k.s <= e.kart.s), 'the first kart in the lane is the one that pulls');
      }
      if (e.type === 'zip-shut') { tally.shuts++; assert.ok(e.kart === lastBefore || e.kart === lastKart(race.karts), 'only the last kart shuts a zip'); }
    }
    race.zips.forEach((zip, i) => {
      const next = { shut: ['shut', 'opening'], opening: ['opening', 'open'], open: ['open', 'shutting'], shutting: ['shutting', 'shut'] }[states[i]];
      assert.ok(next.includes(zip.state), `zip went from ${states[i]} to ${zip.state}`);
      states[i] = zip.state;
      assert.ok(zip.open >= 0 && zip.open <= 1);
      assert.ok(zip.opened - zip.shut === 0 || zip.opened - zip.shut === 1, 'opened and shut take turns');
    });
    for (const k of race.karts) {
      const b = was[k.index], sector = Math.floor((hemDistance(track, k) / track.length) * SECTORS);
      if (k.progress >= 0) seen[k.index].add(sector);
      assert.ok(Math.abs(k.progress - b.progress) < 10, `${k.racer.id} jumped ${(k.progress - b.progress).toFixed(1)} along the track`);
      if (k.route >= 0 && b.route === k.route) {
        const zip = race.zips[k.route], { gateS } = zip.lane;
        if (b.s < gateS && k.s >= gateS + 0.6) assert.ok(zip.open >= FITS_THROUGH - 0.05 || zip.shutter === k, `${k.racer.id} drove through a shut zip (${zip.open.toFixed(2)})`);
      }
      Object.assign(b, { route: k.route, s: k.s, progress: k.progress });
      if (drive && k === race.player) continue;
      slow[k.index] = race.clock > 1 && !k.finished && Math.abs(k.speed) < 2 ? slow[k.index] + STEP : 0;
      tally.longestStop = Math.max(tally.longestStop, slow[k.index]);
      assert.ok(slow[k.index] < 4, `${k.racer.id} is stuck at ${k.route}:${k.s.toFixed(0)}`);
    }
  }
  return { race, tally };
}

for (const def of TRACKS) {
  test(`${def.name}: eight rivals finish ${LAPS} laps with every rule kept`, () => {
    const track = timeZips(buildTrack(def)), total = { pulls: 0, shuts: 0, spins: 0, caught: 0, longestStop: 0 };
    for (const lane of track.zips) assert.ok(lane.saves > lane.cost && lane.cost > 0.4, `a zip must be worth pulling: saves ${lane.saves}, costs ${lane.cost}`);
    for (const seed of SEEDS) {
      const { race, tally } = runAndCheck(track, seed);
      assert.ok(race.karts.every((k) => k.finished && k.laps.length === LAPS), 'everyone finishes');
      for (const key of Object.keys(total)) total[key] = key === 'longestStop' ? Math.max(total[key], tally[key]) : total[key] + tally[key];
    }
    assert.ok(total.pulls > 0 && total.shuts > 0, 'zips get used');
    console.log(`${def.name}: ${JSON.stringify(total)}`);
  });

  test(`${def.name}: a wild driver cannot cheat a lap or slip a shut zip`, () => {
    const track = timeZips(buildTrack(def));
    for (const seed of [11, 12, 13]) {
      const dice = makeDice(seed);
      let steer = 0, reverse = false, left = 0;
      const drive = (race) => {
        if (--left <= 0) { left = 10 + dice.roll() * 60; steer = dice.between(-1, 1); reverse = dice.roll() < 0.3; }
        const p = race.player, at = p.ribbon.at(p.s + 9), want = Math.atan2(at.z - p.z, at.x - p.x) - p.course, home = Math.atan2(Math.sin(want), Math.cos(want));
        return { throttle: !reverse, brake: reverse, steer: seed === 13 ? steer : Math.max(-1, Math.min(1, home * 2 + steer)), drift: dice.roll() < 0.3, use: dice.roll() < 0.05 };
      };
      runAndCheck(track, seed, { drive, limit: 90 });
    }
  });
}

test('one hit is exactly one turn, and a guarded kart cannot be hit', () => {
  const kart = makeKart(RACERS[0], 0), events = [];
  assert.equal(hitKart(kart, 'button', null, events), true);
  let turned = 0;
  for (let i = 0; i < 60 && kart.spin; i++) { assert.equal(hitKart(kart, 'button', null, events), false); stepSpin(kart, STEP, events); if (kart.spin) turned = kart.spin.turned; }
  assert.ok(turned > Math.PI * 1.9 && turned <= Math.PI * 2);
  assert.equal(kart.turnsSpun, 1);
  assert.equal(kart.spinAngle, 0);
  assert.equal(hitKart(kart, 'button', null, events), false, 'guarded');
  for (let i = 0; i < 60 * GUARD_TIME + 2; i++) stepSpin(kart, STEP, events);
  assert.equal(hitKart(kart, 'button', null, events), true, 'open to hits again');
});

test('a thimble soaks up one hit', () => {
  const kart = makeKart(RACERS[0], 0), events = [];
  kart.thimble = 5;
  assert.equal(hitKart(kart, 'needle', null, events), false);
  assert.equal(kart.thimble, 0);
  assert.equal(kart.spin, null);
});

test('each level is quicker than the one below, and rivals wait for a player left behind', () => {
  const track = timeZips(buildTrack(TRACKS[0]));
  const mean = LEVELS.map((level) => { const race = new RaceDay(track, { seed: 9, player: -1, level }); while (!race.over) race.step(); return race.karts.reduce((n, k) => n + k.finishTime, 0) / race.karts.length; });
  assert.ok(mean[0] > mean[1] && mean[1] > mean[2], mean.map((t) => t.toFixed(1)).join(' > '));
  const race = new RaceDay(track, { seed: 9, level: LEVELS[0] });
  while (race.clock < 12) race.step({});
  assert.ok(race.karts.every((k) => k === race.player || k.effort < LEVELS[0].pace));
});

test('the same seed runs the same race', () => {
  const track = timeZips(buildTrack(TRACKS[0])), run = () => { const race = new RaceDay(track, { seed: 9, autopilot: true }); for (let i = 0; i < 2400; i++) race.step(); return race.karts.map((k) => [k.x, k.z, k.progress]); };
  assert.deepEqual(run(), run());
});
