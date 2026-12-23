// The sixteen tracks, four to a cup. Each one is the hem of a garment laid out on the sewing table, and each zip
// cuts a corner off that garment. Points are [x, z] with z running down the page, in the order driven.
import mitten from './garments/mitten-mile.js';
import sock from './garments/sock-hop.js';
import tee from './garments/tee-junction.js';
import shorts from './garments/shorts-cut.js';
import beanie from './garments/beanie-bowl.js';
import scarf from './garments/scarf-scramble.js';
import hoodie from './garments/hoodie-hook.js';
import boot from './garments/boot-camp.js';
import skirt from './garments/skirt-skirt.js';
import bowtie from './garments/bow-tie-bend.js';
import bib from './garments/bib-and-tucker.js';
import dress from './garments/dress-rehearsal.js';
import cap from './garments/cap-corner.js';
import tie from './garments/tie-breaker.js';
import briefs from './garments/briefs-encounter.js';
import trousers from './garments/trouser-trail.js';

export const CUPS = [
  { id: 'button', name: 'BUTTON CUP', tracks: [mitten, sock, tee, shorts] },
  { id: 'wool', name: 'WOOL CUP', tracks: [beanie, scarf, hoodie, boot] },
  { id: 'silk', name: 'SILK CUP', tracks: [skirt, bowtie, bib, dress] },
  { id: 'denim', name: 'DENIM CUP', tracks: [cap, tie, briefs, trousers] },
];

export const TRACKS = CUPS.flatMap((cup) => cup.tracks);

export const LAPS = 3;
