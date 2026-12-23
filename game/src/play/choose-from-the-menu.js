// Where every button leads.
import { RACERS } from '../race/eight-racers.js';
import { CupStandings } from '../race/four-race-cup.js';
import { CUPS } from '../track/sixteen-garment-tracks.js';
import { beginRace, climbPodium, goHome } from './begin-and-finish-a-race.js';

/** Act on what was chosen on the screen that is showing. */
export function choose(game, value) {
  if (value === null) return;
  game.sound.click();
  const screen = game.menu.name;
  if (value === 'return') {
    if (screen === 'pause') game.mode = 'race';
    else if (screen === 'racer') game.menu.open('title');
    else if (screen === 'track' || screen === 'cup') game.menu.open('racer', game.choice.racer);
    else if (screen !== 'title') goHome(game);
  } else if (['cup', 'single', 'trial'].includes(value)) { game.choice.mode = value; game.menu.open('racer', game.choice.racer); } else if (value === 'menu') goHome(game);
  else if (value === 'resume') game.mode = 'race';
  else if (value === 'restart') beginRace(game);
  else if (value === 'next') {
    if (game.choice.mode === 'cup' && game.cup.finished) climbPodium(game); else beginRace(game);
  } else if (value.level !== undefined) game.choice.level = value.level;
  else if (value.racer !== undefined) {
    game.choice.racer = value.racer;
    game.menu.open(game.choice.mode === 'cup' ? 'cup' : 'track');
  } else if (value.cup !== undefined) { game.cup = new CupStandings(CUPS[value.cup]); game.slot = RACERS.length - 1; beginRace(game); } else if (value.track) { game.choice.track = value.track; game.slot = RACERS.length - 1; beginRace(game); }
}
