// A baby bib. The zip fastens the straps, past the neck hole.
export default {
  id: 'bib', name: 'BIB AND TUCKER', blurb: 'Strap to strap, or down the neck and back.',
  halfWidth: 6.4, scale: 1.24,
  cloth: '#ffc94a', table: '#e58bb0', patches: ['#f0b52f', '#5cc4b4', '#f7ead0', '#ee5a3f'], sky: ['#fff0d6', '#f7a27c'], sun: [0.48, 0.7, 0.42], gate: '#2f66c4',
  hem: [[-30, 92], [0, 95], [30, 92], [62, 76], [86, 44], [92, 2], [84, -42], [62, -76], [36, -90], [18, -76], [26, -50], [24, -26],
    [0, -14], [-24, -26], [-26, -50], [-18, -76], [-36, -90], [-62, -76], [-84, -42], [-92, 2], [-86, 44], [-62, 76]],
  zips: [{ lane: [[54, -83], [30, -97], [0, -101], [-30, -97], [-54, -83]], gate: 0.6 }],
  hills: [[0, 40, 44, 12], [-86, 0, 26, 7], [86, 0, 26, 7], [0, 150, 50, 14], [130, -80, 44, 14], [-130, -80, 44, 15]],
};
