// ?shot=cover|grid|shut|finish: runs the real race with the autopilot at the wheel until the moment asked for,
// then draws that one frame. Nothing is posed: the same seed always reaches the same moment.
import { RaceDay, STEP } from './race/grid-to-flag.js';
import { COUNTDOWN } from './race/grid-of-eight-and-countdown.js';
import { zipInQuestion } from './race/pull-the-zip-or-stay-on-the-hem.js';
import { sweepGrid, circleWinner } from './view/chase-camera.js';
import { swingOut } from './view/swing-out-when-a-zip-stops-you.js';

const SHOTS = {
  cover: { track: 'mitten', seed: 296, slot: 4, until: (r) => r.player.lap === 2 && r.player.pulling && r.zips[0].open > 0.662, slogan: true, counts: true },
  grid: { track: 'tee', seed: 3, slot: 1, until: (r) => r.clock > -2.96, view: 'grid' },
  shut: { track: 'sock', seed: 105, slot: 3, until: (r) => r.clock > 30 && r.events.some((e) => e.type === 'spin' && e.cause === 'zip' && e.kart === r.player), after: 18 },
  finish: { track: 'shorts', seed: 1043, slot: 0, until: (r) => r.player.finished, view: 'finish', after: 10 },
};

export function takeShot(game, name, changes = {}) {
  const shot = { ...SHOTS[name] ?? SHOTS.cover, ...changes }, { scene, hud, stage } = game;
  const race = new RaceDay(game.tracks[shot.track], { seed: shot.seed, player: shot.player ?? 0, autopilot: true, pilot: shot.pilot, slot: shot.slot });
  game.setRace(race);
  game.mode = 'race';
  let steps = 0, after = shot.after ?? 0, view = null, reached = false;
  while (steps++ < 60 * 150) {
    race.step();
    scene.notice(race, STEP);
    hud.notice(race, STEP);
    for (const e of race.events) if (e.type === 'hit' && e.by === race.player && e.kart !== race.player) game.camera.glance(e.kart);
    view = swingOut(game.camera.follow(race.player, STEP, scene.time, { zipNear: zipInQuestion(race, race.player) !== null }), race, race.player);
    reached ||= shot.until(race);
    if (reached && after-- <= 0) break;
  }
  if (shot.view === 'grid') view = sweepGrid(race.track, race.player, race.clock, COUNTDOWN);
  if (shot.view === 'finish') view = circleWinner(race.player, 0);
  scene.eye = view.eye;
  stage.draw(view, scene.parts(race));
  const [w, h] = game.page;
  game.pen.setTransform(game.zoom, 0, 0, game.zoom, 0, 0);
  game.pen.clearRect(0, 0, w, h);
  hud.draw(game.pen, race, w, h, { slogan: shot.slogan, counts: shot.counts, time: scene.time });
  document.documentElement.dataset.shot = reached ? 'ready' : 'missed';
  return { reached, steps, race, view };
}
