// The four tracks. Each one is the hem of a garment laid out on the sewing table, and each zip
// cuts a corner off that garment. Points are [x, z] with z running down the page, in the order driven.

export const TRACKS = [
  {
    id: 'mitten', name: 'MITTEN MILE', blurb: 'The zip cuts off the thumb.',
    halfWidth: 6.6, scale: 1.18,
    cloth: '#14ab98', table: '#f27d9b', patches: ['#0f9688', '#f06a4d', '#6fd3bd', '#f7ead0'], sky: ['#ffeec2', '#45b1ec'],
    hem: [[-58, 70], [-62, 20], [-62, -35], [-48, -88], [-5, -112], [36, -92], [47, -48], [48, -8], [58, 6], [74, 1], [90, -6], [101, 4],
      [97, 23], [80, 43], [64, 63], [55, 88], [44, 112], [14, 124], [-30, 121], [-52, 102]],
    zips: [{ lane: [[47, -36], [48, -8], [50, 20], [54, 50], [57, 82]], gate: 0.62 }],
    hills: [[-20, -30, 46, 11], [-62, -10, 26, 5], [30, -105, 30, 6], [100, 90, 40, 12], [-110, -60, 44, 15], [10, 60, 30, 6]],
  },
  {
    id: 'sock', name: 'SOCK HOP', blurb: 'Skip the whole foot, if the zip is open.',
    halfWidth: 6.4, scale: 1.24,
    cloth: '#ee5a3f', table: '#5cc4b4', patches: ['#d8452f', '#f7b52c', '#f7ead0', '#f58ea6'], sky: ['#ffe9c4', '#ffb14f'],
    hem: [[40, 58], [37, 10], [36, -40], [33, -84], [9, -102], [-15, -86], [-17, -45], [-18, -6], [-29, 12], [-44, 18], [-58, 27], [-66, 43],
      [-60, 60], [-42, 72], [-18, 81], [10, 95], [36, 93], [49, 78]],
    zips: [{ lane: [[-17, -28], [-18, -6], [-19, 22], [-15, 52], [0, 80], [18, 97]], gate: 0.52 }],
    hills: [[10, 20, 34, 9], [44, 84, 30, 9], [-60, 48, 24, 5], [38, -30, 28, 6], [-90, -50, 46, 16], [100, 0, 44, 13]],
  },
  {
    id: 'tee', name: 'TEE JUNCTION', blurb: 'Two sleeves, two zips.',
    halfWidth: 6.4, scale: 1.3,
    cloth: '#f7b52c', table: '#3f78cf', patches: ['#ef8f2a', '#12a594', '#f7ead0', '#ef5b3f'], sky: ['#ffe3dc', '#ff94a6'],
    hem: [[8, 90], [-28, 91], [-49, 72], [-47, 34], [-51, 4], [-67, -11], [-87, -8], [-98, -29], [-80, -52], [-52, -71], [-24, -80], [0, -69],
      [24, -80], [52, -71], [80, -52], [98, -29], [87, -8], [67, -11], [51, 4], [47, 34], [49, 72], [30, 91]],
    zips: [
      { lane: [[36, -79], [50, -68], [50, -42], [46, -12], [46, 24], [47, 44]], gate: 0.5 },
      { lane: [[-47, 44], [-46, 20], [-46, -14], [-50, -44], [-48, -68], [-32, -78]], gate: 0.52 },
    ],
    hills: [[0, 0, 40, 12], [80, -30, 26, 5], [-80, -30, 26, 7], [0, 90, 28, 6], [110, 70, 44, 15], [-110, 70, 44, 14]],
  },
  {
    id: 'shorts', name: 'SHORTS CUT', blurb: 'Leg to leg, straight across.',
    halfWidth: 6.8, scale: 1.34,
    cloth: '#3f78cf', table: '#f58ea6', patches: ['#2f62b8', '#f7b52c', '#f7ead0', '#12a594'], sky: ['#e9fbe9', '#4cc7b8'],
    hem: [[-8, -77], [44, -71], [66, -48], [73, 0], [82, 44], [68, 65], [42, 66], [24, 52], [15, 25], [0, 10], [-15, 25], [-24, 52], [-42, 66],
      [-68, 65], [-82, 44], [-73, 0], [-66, -48], [-46, -71]],
    zips: [{ lane: [[56, 67], [40, 66], [14, 69], [-14, 69], [-40, 66], [-56, 67]], gate: 0.58 }],
    hills: [[0, -34, 40, 10], [76, 10, 26, 7], [-76, 10, 26, 7], [0, 14, 20, 5], [0, 130, 50, 15], [-130, -40, 44, 14]],
  },
];

export const LAPS = 3;

/** Look a track up by id, or by its place in the cup. */
export function findTrack(key) {
  return TRACKS.find((t) => t.id === key) ?? TRACKS[Number(key) || 0];
}
