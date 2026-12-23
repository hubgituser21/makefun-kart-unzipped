// One hit is one spin, each level is quicker than the last, a cup is four garments of its own, and a seed always runs
// the same race: node --test tests/
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { CUPS, TRACKS } from '../game/src/track/sixteen-garment-tracks.js';
import { buildTrack } from '../game/src/track/hem-and-zip-lanes.js';
import { LEVELS } from '../game/src/race/three-rival-levels.js';
import { RaceDay, STEP } from '../game/src/race/grid-to-flag.js';
import { timeZips } from '../game/src/race/time-every-zip-by-driving-it.js';
import { hitKart, stepSpin, GUARD_TIME } from '../game/src/race/one-hit-one-spin.js';
import { makeKart } from '../game/src/race/make-kart.js';
import { RACERS } from '../game/src/race/eight-racers.js';
import { CupStandings, POINTS } from '../game/src/race/four-race-cup.js';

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

test('every cup runs its own four garments and then ends', () => {
  assert.equal(TRACKS.length, 16);
  for (const key of ['id', 'name']) assert.equal(new Set(TRACKS.map((t) => t[key])).size, TRACKS.length, `every ${key} is different`);
  for (const cup of CUPS) {
    const standings = new CupStandings(cup), raced = [], order = RACERS.map((_, index) => ({ index }));
    while (!standings.finished) { raced.push(standings.track); standings.score(order); }
    assert.deepEqual(raced, cup.tracks);
    assert.equal(standings.points[0], POINTS[0] * cup.tracks.length);
    assert.equal(standings.ranking()[0], 0);
  }
});
