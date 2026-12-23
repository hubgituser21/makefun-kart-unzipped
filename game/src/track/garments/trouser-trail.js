// Long trousers. The zip hops from cuff to cuff.
export default {
  id: 'trousers', name: 'TROUSER TRAIL', blurb: 'Up one leg, down the other, or straight across.',
  halfWidth: 6.8, scale: 1.26,
  cloth: '#4a5a8c', table: '#9ccf6a', patches: ['#3d4b78', '#f7b52c', '#ee5a3f', '#f7ead0'], sky: ['#fdf3d8', '#5fb2ea'], sun: [0.5, 0.74, 0.4], gate: '#e8402f',
  hem: [[-30, -96], [0, -97], [30, -96], [50, -82], [56, -46], [62, -4], [70, 40], [74, 78], [56, 96], [34, 86], [26, 54], [16, 26], [0, 14],
    [-16, 26], [-26, 54], [-34, 86], [-56, 96], [-74, 78], [-70, 40], [-62, -4], [-56, -46], [-50, -82]],
  zips: [{ lane: [[66, 90], [44, 101], [14, 104], [-14, 104], [-44, 101], [-66, 90]], gate: 0.52 }],
  hills: [[0, -50, 40, 11], [60, 30, 26, 6], [-60, 30, 26, 6], [0, 50, 24, 6], [140, -40, 44, 14], [-140, -40, 44, 15]],
};
