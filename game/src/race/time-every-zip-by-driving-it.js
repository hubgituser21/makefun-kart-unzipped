// Times every zip by driving it. One kart runs the same stretch alone three ways: round the hem, through an
// open zip, and pulling a shut one. The seconds in the decision box, and the rivals' choices, come from here.
import { RaceDay, STEP } from './grid-to-flag.js';
import { RACERS } from './eight-racers.js';

const PACER = [{ ...RACERS[0], pace: 1, grip: 1, pluck: 1 }];
const RUN_UP = 70, RUN_OUT = 40;

function timeRun(track, lane, plan, zipOpen) {
  const race = new RaceDay(track, { seed: 7, player: 0, autopilot: true, racers: PACER, grid: [0] });
  const kart = race.karts[0], zip = race.zips[lane.index];
  race.pockets = [];
  race.clock = 0;
  race.brains[0].lane = 0;
  const start = lane.entryS - RUN_UP, place = track.hem.at(start);
  kart.x = place.x;
  kart.z = place.z;
  kart.course = kart.heading = Math.atan2(place.tz, place.tx);
  kart.sample = track.hem.index(Math.round(start / track.hem.step));
  kart.progress = start;
  kart.speed = 28;
  kart.zipPlan = plan;
  if (zipOpen) { zip.state = 'open'; zip.open = 1; }
  const goal = start + RUN_UP + lane.span + RUN_OUT;
  let steps = 0;
  while (kart.progress < goal && steps < 3600) { kart.zipPlan = plan; race.step(); steps++; }
  return steps * STEP;
}

/** Adds `saves` (hem time minus open-zip time) and `cost` (what pulling adds) to every zip lane of the track. */
export function timeZips(track) {
  for (const lane of track.zips) {
    lane.saves = 2;
    lane.cost = 1;
    const hem = timeRun(track, lane, 'hem', false), open = timeRun(track, lane, 'zip', true), pull = timeRun(track, lane, 'zip', false);
    Object.assign(lane, { hemTime: hem, openTime: open, pullTime: pull, saves: hem - open, cost: pull - open });
  }
  return track;
}

/** A clean solo race by the pacer, which medal times are set from. */
export function timePar(track) {
  const race = new RaceDay(track, { seed: 3, player: 0, autopilot: true, racers: PACER, grid: [0] });
  race.pockets = [];
  race.clock = 0;
  for (let i = 0; i < 60 * 240 && !race.over; i++) { race.karts[0].zipPlan = 'zip'; race.step(); }
  return race.karts[0].finishTime;
}
