// The rule of the game. FIRST KART OPENS IT. LAST KART SHUTS IT.
//
// A zip is shut, opening, open or shutting. While it is shut, the first kart into its lane hooks the pull-tab
// and tows it open, which costs that kart time and nobody else. While it is open, everyone drives through,
// until the kart in last place enters the lane: the tab reels that kart in and the zip shuts on its heels, in
// front of anyone still short of the teeth.

export const PULL_SECONDS = 0.95;
export const SHUT_SECONDS = 1.7;
export const FITS_THROUGH = 0.45;
const TAIL_ROOM = 2.5;

export function makeZip(lane) {
  return { lane, index: lane.index, state: 'shut', open: 0, puller: null, shutter: null, opened: 0, shut: 0, tab: 0 };
}

/** The kart in last place among those still racing. */
export function lastKart(karts) {
  let last = null;
  for (const k of karts) if (!k.finished && (!last || k.place > last.place)) last = k;
  return last;
}

const inLane = (zip, kart) => kart.route === zip.index && kart.s >= zip.lane.hookS && kart.s < zip.lane.gateS + 0.5;

export function hookToOpen(zip, kart, events) {
  zip.state = 'opening';
  zip.puller = kart;
  zip.opened++;
  kart.pulling = true;
  events.push({ type: 'zip-pull', zip, kart });
}

export function hookToShut(zip, kart, events) {
  zip.state = 'shutting';
  zip.shutter = kart;
  zip.shut++;
  kart.shutting = true;
  events.push({ type: 'zip-shut', zip, kart });
}

export function stepZip(zip, karts, dt, events) {
  if (zip.state === 'shut') {
    const first = karts.filter((k) => inLane(zip, k) && !k.spin).sort((a, b) => b.s - a.s)[0];
    if (first) hookToOpen(zip, first, events);
  } else if (zip.state === 'open' && karts.length > 1) {
    const last = lastKart(karts);
    if (last && inLane(zip, last) && !last.spin) hookToShut(zip, last, events);
  }
  if (zip.state === 'opening') {
    zip.open = Math.min(1, zip.open + dt / PULL_SECONDS);
    if (zip.open === 1) {
      zip.state = 'open';
      zip.puller.pulling = false;
      events.push({ type: 'zip-open', zip, kart: zip.puller });
      zip.puller = null;
    }
  } else if (zip.state === 'shutting') {
    const kart = zip.shutter;
    const through = kart.route !== zip.index || kart.s > zip.lane.gateS + TAIL_ROOM;
    const floor = through || kart.spin ? 0 : 0.42;
    zip.open = Math.max(Math.min(floor, zip.open), zip.open - dt / SHUT_SECONDS);
    if (through || kart.spin) kart.shutting = false;
    if (zip.open <= 0) {
      zip.state = 'shut';
      zip.shutter = null;
      events.push({ type: 'zip-closed', zip, kart });
    }
  }
}

/** May this kart drive past the teeth right now? */
export function zipLetsThrough(zip, kart) {
  return zip.open >= FITS_THROUGH || (zip.state === 'shutting' && zip.shutter === kart && zip.open > 0.3);
}
