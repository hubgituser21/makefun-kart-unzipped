// What happens around a race: the title screen, the grid, the results and the podium.
import { keepTime, medalFor } from '../race/best-times-and-medals.js';
import { RACERS } from '../race/eight-racers.js';
import { RaceDay } from '../race/grid-to-flag.js';
import { LEVELS } from '../race/three-rival-levels.js';
import { TRACKS } from '../track/sixteen-garment-tracks.js';

/** The title screen, with a race of rivals running behind it. */
export function goHome(game) {
  game.mode = 'menu';
  game.menu.open('title');
  game.setRace(new RaceDay(game.tracks[TRACKS[Math.floor(performance.now() / 1000) % TRACKS.length].id], { seed: 5, player: 0, autopilot: true }));
  game.race.clock = -0.02;
  game.podium = null;
}

/** Put the chosen racer on the grid of the chosen track, or of the next one in the cup. */
export function beginRace(game) {
  const { mode, racer, level, track } = game.choice, solo = mode === 'trial';
  const id = mode === 'cup' ? game.cup.track.id : track;
  game.setRace(new RaceDay(game.tracks[id], { seed: Math.floor(performance.now()), player: solo ? 0 : racer, racers: solo ? [RACERS[racer]] : RACERS, grid: solo ? [0] : null, level: LEVELS[level], slot: solo ? 0 : game.slot }));
  if (solo) game.race.pockets = [];
  game.mode = 'race';
  game.say(`${game.race.track.def.name}. ${game.race.track.def.blurb}`);
}

/** Let the last karts home, score the race and show the results. */
export function finishRace(game) {
  const { race } = game, me = race.player;
  game.outcome = { newBest: false, medal: null };
  if (game.choice.mode === 'trial') { game.outcome.newBest = keepTime(race.track.def.id, me.finishTime); game.outcome.medal = medalFor(game.pars[race.track.def.id], me.finishTime); }
  while (race.karts.some((k) => !k.finished) && race.clock < me.finishTime + 40) race.step();
  game.slot = me.place - 1;
  if (game.choice.mode === 'cup') game.cup.score(race.order);
  game.mode = 'menu';
  game.menu.open('results');
  game.say(`You finished in place ${me.place}.`);
}

/** The three best of the cup, on their spools, in confetti. */
export function climbPodium(game) {
  game.podium = game.cup.ranking().slice(0, 3);
  game.menu.open('podium');
  game.scene.fluff.confetti(game.race.track.hem.at(6).x, 12, game.race.track.hem.at(6).z, 160, 12);
}
