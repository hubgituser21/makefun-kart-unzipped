// Which road a kart is on. Where a zip lane forks off the hem or joins it again, both are ground to drive on.

const FORK = 52;

/** Where a kart is on the ribbons, and which ribbon it is on. */
export function findRoad(race, kart) {
  const { track } = race, { hem } = track;
  if (kart.route < 0) {
    const at = hem.project(kart.x, kart.z, kart.sample);
    Object.assign(kart, { sample: at.i, s: at.s, d: at.d, ribbon: hem });
    for (const lane of track.zips) {
      const into = (at.s - lane.entryS + track.length) % track.length;
      if (into < 5 || into > FORK) continue;
      const on = lane.ribbon.project(kart.x, kart.z, Math.round(into), 30);
      if (Math.abs(on.d) / lane.ribbon.halfWidth + 0.12 < Math.abs(at.d) / hem.halfWidth && Math.abs(at.d) > 2.4) {
        Object.assign(kart, { route: lane.index, sample: on.i, s: on.s, d: on.d, ribbon: lane.ribbon });
      }
    }
    return;
  }
  const lane = track.zips[kart.route], on = lane.ribbon.project(kart.x, kart.z, kart.sample);
  Object.assign(kart, { sample: on.i, s: on.s, d: on.d });
  const early = on.s < FORK && on.s < lane.hookS, late = on.s > lane.gateS + 12;
  if (!early && !late) return;
  const near = Math.round((early ? lane.entryS + on.s : lane.exitS - (lane.ribbon.length - on.s)) / hem.step);
  const at = hem.project(kart.x, kart.z, near, 34);
  const back = early ? on.s < 0 || Math.abs(at.d) / hem.halfWidth + 0.12 < Math.abs(on.d) / lane.ribbon.halfWidth : Math.abs(at.d) < hem.halfWidth * 0.9 || on.s >= lane.ribbon.length - 1;
  if (back) Object.assign(kart, { route: -1, sample: at.i, s: at.s, d: at.d, ribbon: hem, zipPlan: race.karts.length > 1 ? null : kart.zipPlan });
}

/** Near a fork or a merge, the other ribbon is ground to drive on too. */
export function onOtherRoad(track, kart) {
  if (kart.route >= 0) return Math.abs(track.hem.project(kart.x, kart.z, null).d) < track.halfWidth;
  return track.zips.some((lane) => {
    const into = (kart.s - lane.entryS + track.length) % track.length;
    if (into > FORK && into < lane.span - FORK) return false;
    if (into > lane.span + 12 && into < track.length - 12) return false;
    const on = lane.ribbon.project(kart.x, kart.z, null);
    return Math.abs(on.d) < lane.ribbon.halfWidth && on.s > 0 && on.s < lane.ribbon.length;
  });
}
