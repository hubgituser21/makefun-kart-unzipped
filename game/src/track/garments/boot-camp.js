// A winter boot. The zip runs down the ankle to the heel.
export default {
  id: 'boot', name: 'BOOT CAMP', blurb: 'Heel to toe, or down the ankle.',
  halfWidth: 6.5, scale: 1.28,
  cloth: '#b5703c', table: '#cfe6f2', patches: ['#9a5c2f', '#f7ead0', '#ee5a3f', '#3f78cf'], sky: ['#eaf6ff', '#5f9fe0'], sun: [0.52, 0.74, 0.38], gate: '#2f66c4',
  hem: [[-56, 46], [-54, 0], [-56, -48], [-50, -90], [-24, -102], [4, -92], [10, -54], [12, -16], [28, 6], [58, 16], [88, 32], [98, 58],
    [82, 76], [48, 78], [14, 72], [-8, 78], [-28, 94], [-52, 84]],
  zips: [{ lane: [[11, -38], [10, -12], [6, 14], [0, 40], [-10, 66], [-30, 94]], gate: 0.52 }],
  hills: [[-20, -60, 34, 9], [60, 50, 30, 8], [-30, 50, 30, 7], [-110, 20, 44, 15], [60, -60, 40, 14], [20, 140, 50, 14]],
};
