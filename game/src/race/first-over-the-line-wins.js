// The running order: whoever crosses the line first wins, and until then whoever is furthest round leads.

/** First by finishing time, then by how far round everyone else is. */
export function rankKarts(karts) {
  const order = [...karts].sort((a, b) => {
    if (a.finished !== b.finished) return a.finished ? -1 : 1;
    return a.finished ? a.finishTime - b.finishTime || a.index - b.index : b.progress - a.progress || a.index - b.index;
  });
  order.forEach((k, i) => { k.place = i + 1; });
  return order;
}
