// Turns a garment outline into a track: the hem all the way round, and a lane for every zip that branches off it.
import { Ribbon } from './ribbon.js';
import { findRacingLine } from './racing-line-bends-least.js';
import { rollingHeight } from './rolling-hills.js';

/** For each sample of a lane, how far past the fork it counts as on the hem: the hem's own distance while the two run
 * side by side, and an even share of the detour in between. */
function matchLaneToHem(hem, ribbon, entryS, span) {
  const n = ribbon.count, out = new Float64Array(n), beside = 11;
  const past = (i) => { const at = hem.project(ribbon.x[i], ribbon.z[i], null); return Math.abs(at.d) < beside ? (at.s - entryS + hem.length * 1.5) % hem.length - hem.length / 2 : null; };
  let a = 0, b = n - 1;
  for (let i = 0, p; i < n && (p = past(i)) !== null && p < span / 2; i++) { out[i] = Math.max(p, i ? out[i - 1] : 0); a = i; }
  for (let i = n - 1, p; i > a && (p = past(i)) !== null; i--) { p = p < 0 ? p + hem.length : p; if (p < span / 2) break; out[i] = i < n - 1 ? Math.min(p, out[i + 1]) : span; b = i; }
  for (let i = a + 1; i < b; i++) out[i] = out[a] + ((out[b] - out[a]) * (i - a)) / (b - a);
  return out;
}

/** Everything the race needs to know about one track. */
export function buildTrack(def) {
  const hem = new Ribbon(def.hem, { closed: true, halfWidth: def.halfWidth, scale: def.scale });
  const lay = (ribbon) => {
    for (let i = 0; i < ribbon.count; i++) ribbon.y[i] = rollingHeight(def, ribbon.x[i], ribbon.z[i]);
  };
  lay(hem);
  findRacingLine(hem, 2.0);
  const zips = def.zips.map((z, index) => {
    const ribbon = new Ribbon(z.lane, { closed: false, halfWidth: 5.2, scale: def.scale });
    lay(ribbon);
    findRacingLine(ribbon, 2.4);
    const entryS = hem.project(ribbon.x[0], ribbon.z[0]).s;
    const last = ribbon.count - 1;
    const exitS = hem.project(ribbon.x[last], ribbon.z[last]).s;
    const span = (exitS - entryS + hem.length) % hem.length;
    const gateS = ribbon.length * z.gate;
    return { index, ribbon, entryS, exitS, span, gateS, hookS: gateS - 46, onHem: matchLaneToHem(hem, ribbon, entryS, span) };
  });
  return { def, hem, zips, length: hem.length, halfWidth: def.halfWidth, shoulder: 2.0 };
}
