// Counts laps from distance really driven along the hem, so no lap can be won by turning round on the line
// or by cutting anything but an open zip. A zip lane counts as the stretch of hem it replaces.
import { LAPS } from '../track/track-list.js';

/** Where a place in a zip lane counts as on the hem, from the table the track was built with. */
export function laneToHem(track, lane, s) {
  const { count, step } = lane.ribbon, f = Math.max(0, Math.min(count - 1.001, s / step)), i = Math.floor(f);
  return (lane.entryS + lane.onHem[i] + (lane.onHem[i + 1] - lane.onHem[i]) * (f - i)) % track.length;
}

/** Distance round the hem this kart's place stands for, from 0 to one lap. */
export function hemDistance(track, kart) {
  return kart.route < 0 ? kart.s : laneToHem(track, track.zips[kart.route], kart.s);
}

/** Update total progress, and lap times when the line is crossed. */
export function countLap(kart, track, clock, events) {
  const here = hemDistance(track, kart), turn = track.length;
  let step = (here - kart.progress) % turn;
  if (step > turn / 2) step -= turn;
  if (step < -turn / 2) step += turn;
  kart.progress += step;
  if (kart.finished) return;
  const lap = Math.floor(kart.progress / turn) + 1;
  if (lap <= kart.lap) return;
  if (kart.lap > 0) {
    kart.laps.push(clock - kart.lapStart);
    events.push({ type: 'lap', kart, lap, time: clock - kart.lapStart });
  }
  kart.lap = lap;
  kart.lapStart = Math.max(0, clock);
  if (lap > LAPS) {
    kart.lap = LAPS;
    kart.finished = true;
    kart.finishTime = clock;
    events.push({ type: 'finish', kart });
  }
}

/** First by finishing time, then by how far round everyone else is. */
export function rankKarts(karts) {
  const order = [...karts].sort((a, b) => {
    if (a.finished !== b.finished) return a.finished ? -1 : 1;
    return a.finished ? a.finishTime - b.finishTime || a.index - b.index : b.progress - a.progress || a.index - b.index;
  });
  order.forEach((k, i) => { k.place = i + 1; });
  return order;
}
