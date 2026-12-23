// Best times and medals, kept in this browser. Medal times are set from a clean run by the game's own pacer.

const KEY = 'unzipped-gp-best-times';
export const MEDALS = [
  { id: 'gold', name: 'GOLD', color: '#ffc21f', factor: 1.03 },
  { id: 'silver', name: 'SILVER', color: '#cfd6e2', factor: 1.1 },
  { id: 'bronze', name: 'BRONZE', color: '#d98a4a', factor: 1.22 },
];

function readAll() { try { return JSON.parse(localStorage.getItem(KEY)) ?? {}; } catch { return {}; } }

export const bestTime = (trackId) => readAll()[trackId] ?? null;

/** Keep a time if it is the best yet. Returns whether it was. */
export function keepTime(trackId, time) {
  const all = readAll();
  if (all[trackId] && all[trackId] <= time) return false;
  all[trackId] = time;
  try { localStorage.setItem(KEY, JSON.stringify(all)); } catch { /* private window: times last until it closes */ }
  return true;
}

export const medalTimes = (par) => MEDALS.map((m) => ({ ...m, time: par * m.factor }));
export const medalFor = (par, time) => (time ? MEDALS.find((m) => time <= par * m.factor) ?? null : null);

export function clockText(t) {
  if (t === null || t === undefined) return '-:--.--';
  const m = Math.floor(t / 60), s = t - m * 60;
  return `${m}:${s.toFixed(2).padStart(5, '0')}`;
}
