// The end of the cup.
import { RACERS } from '../../race/eight-racers.js';
import { GOLD, RED } from '../felt-patches.js';
import { placeText } from '../hud/place-and-lap-counter.js';
import { writeText } from '../stitched-lettering.js';

export function drawPodium(menu, pen, w, h, { cup, player }) {
  const ranking = cup.ranking(), won = ranking[0] === player;
  writeText(pen, won ? `YOU WIN THE ${cup.cup.name}!` : `${RACERS[ranking[0]].name} WINS THE ${cup.cup.name}`, w / 2, 108, 50, { align: 'center', color: GOLD, thread: RED, weight: 1.45 });
  writeText(pen, `YOU FINISHED ${placeText(ranking.indexOf(player) + 1)} WITH ${cup.points[player]} POINTS`, w / 2, 164, 25, { align: 'center', weight: 1.3, rim: 1 });
  menu.button(pen, w / 2 - 180, h - 118, 360, 84, 'menu', RED, () => writeText(pen, 'MENU', w / 2, h - 64, 29, { align: 'center', weight: 1.4 }));
}
