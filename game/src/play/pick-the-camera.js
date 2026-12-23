// Which way to look: down the grid before the start, over the kart in a race, round the winner, up at the podium.
import { STEP } from '../race/grid-to-flag.js';
import { COUNTDOWN } from '../race/grid-of-eight-and-countdown.js';
import { zipInQuestion } from '../race/pull-the-zip-or-stay-on-the-hem.js';
import { circleWinner, sweepGrid } from '../view/chase-camera.js';
import { swingOut } from '../view/swing-out-when-a-zip-stops-you.js';

export function pickCamera(game, dt, back) {
  const { race } = game, me = race.player;
  if (game.podium) { const at = race.track.hem.at(6), a = Math.atan2(at.tz, at.tx); return { eye: [at.x + Math.cos(a) * 15, at.y + 6.5, at.z + Math.sin(a) * 15], target: [at.x, at.y + 4.2, at.z], fov: 0.9 }; }
  if (game.mode === 'race' && race.clock < 0) return sweepGrid(race.track, me, race.clock, COUNTDOWN);
  if (me.finished) return circleWinner(me, game.sinceFinish + (game.mode === 'menu' ? game.scene.time * 0.4 : 0));
  const view = game.camera.follow(me, dt, game.scene.time, { back: back && game.mode === 'race', zipNear: zipInQuestion(race, me) !== null });
  return back ? view : swingOut(view, race, me, game.spare - STEP);
}
