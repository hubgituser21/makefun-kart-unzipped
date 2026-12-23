// The rule of the game in two lines, and what is in the box, counted from the lists the game runs on.
import { RACERS } from '../../race/eight-racers.js';
import { ITEM_IDS } from '../../race/six-items.js';
import { CUPS, TRACKS } from '../../track/sixteen-garment-tracks.js';

export const SLOGAN = ['FIRST KART OPENS IT.', 'LAST KART SHUTS IT.'];

/** What is in the box, counted from the lists the game runs on. */
export function contentCount() {
  const zips = TRACKS.reduce((n, t) => n + t.zips.length, 0);
  return `${TRACKS.length} TRACKS  +  ${zips} ZIPS  +  ${CUPS.length} CUPS  +  ${RACERS.length} RACERS  +  ${ITEM_IDS.length} ITEMS  +  ${TRACKS.length * 3} MEDALS`;
}
