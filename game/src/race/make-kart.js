// One kart at rest: everything the race keeps track of for it.

export function makeKart(racer, index) {
  return {
    racer, index, effort: 1, x: 0, z: 0, y: 0, heading: 0, course: 0, speed: 0, lean: 0, slide: 0, lift: 0, pitch: 0,
    pushX: 0, pushZ: 0, drift: 0, driftHeld: false, charge: 0, stage: 0, hop: 0,
    boost: 0, boostKind: 0, iron: 0, reel: null, thimble: 0, draft: 0, snagged: 0, spin: null, spinAngle: 0, guard: 0, hitsTaken: 0, turnsSpun: 0,
    item: null, dealing: 0, route: -1, sample: 0, s: 0, d: 0, rough: false,
    pulling: false, shutting: false, zipPlan: null, progress: 0, lap: 0, place: index + 1, lapStart: 0, laps: [], finished: false, finishTime: 0,
    wheel: 0, stuck: 0,
  };
}
