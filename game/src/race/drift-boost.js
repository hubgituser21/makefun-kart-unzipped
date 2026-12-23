// Drifting sews a seam. Hold the drift and the thread changes colour: cream, then gold, then red.
// Let go and the seam pulls tight: the later the colour, the longer the boost.

export const THREAD_STAGES = [
  { name: 'LOOSE', color: '#fff4e0', charge: 0, boost: 0 },
  { name: 'CREAM', color: '#fff4e0', charge: 0.55, boost: 0.55 },
  { name: 'GOLD', color: '#ffc21f', charge: 1.25, boost: 1.05 },
  { name: 'RED', color: '#ff3d2e', charge: 2.1, boost: 1.75 },
];

const MIN_SPEED = 13;

export function stageOf(charge) {
  let stage = 0;
  for (let i = 1; i < THREAD_STAGES.length; i++) if (charge >= THREAD_STAGES[i].charge) stage = i;
  return stage;
}

export function dropDrift(kart) {
  kart.drift = 0;
  kart.charge = 0;
  kart.stage = 0;
}

/** Start, hold or let go of a drift. Returns the yaw rate the drift asks for, or null when not drifting. */
export function stepDrift(kart, input, dt, events) {
  if (!kart.drift) {
    if (input.drift && !kart.driftHeld && Math.abs(input.steer) > 0.25 && kart.speed > MIN_SPEED && !kart.spin) {
      kart.drift = Math.sign(input.steer);
      kart.charge = 0;
      kart.stage = 0;
      kart.hop = 0.22;
      events.push({ type: 'hop', kart });
    }
    kart.driftHeld = input.drift;
    if (!kart.drift) return null;
  }
  kart.driftHeld = input.drift;
  if (kart.speed < MIN_SPEED * 0.8 || kart.spin) { dropDrift(kart); return null; }
  if (!input.drift) {
    const { boost } = THREAD_STAGES[kart.stage];
    if (boost) {
      kart.boost = Math.max(kart.boost, boost);
      kart.boostKind = kart.stage;
      events.push({ type: 'boost', kart, stage: kart.stage });
    }
    dropDrift(kart);
    return null;
  }
  const into = input.steer * kart.drift;
  kart.charge += dt * (0.72 + 0.5 * Math.max(0, into));
  const stage = stageOf(kart.charge);
  if (stage > kart.stage) { kart.stage = stage; events.push({ type: 'stage', kart, stage }); }
  return kart.drift * (1.2 + 0.85 * into);
}
