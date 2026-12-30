// The paving round the stadium from the enlargement of 2002-03 on: concourse, ramps, courts, beds, plazas and pavements, off the
// county's orthophotos of 2003 to 2022 and the survey of 2018 (evidence/grant-field/present-day.md). All is a building site on the photograph of
// early 2003 and finished on that of 2005; the paving is dated with the stands. Later faces are dated by the first photograph that has them.
// y, g: from, until. ring: world metres, or made from the drawn kerbs K (n, t, b: North Avenue's, Techwood Drive's and Bobby Dodd Way's nearest one; corner: the curve
// between the first two). surf: roads.js, roadMaterial. h(x, z, ground): a deck's height; without it the sheet lies on the ground, `up` above it, and
// `over(x, z)` more. o, turn: where its pattern starts and how it is turned
import { NORTH } from './northyard.js';
const clamp = (v) => Math.max(0, Math.min(1, v)), mix = (a, b, t) => a + (b - a) * clamp(t);
const table = (T) => (v) => { let i = 1; while (i < T.length - 1 && T[i][0] < v) i++; return mix(T[i - 1][1], T[i][1], (v - T[i - 1][0]) / (T[i][0] - T[i - 1][0])); };
const run = (a, b, step, f) => { const n = Math.max(1, Math.ceil(Math.abs(b - a) / step)); return Array.from({ length: n + 1 }, (_, i) => f(a + (b - a) * i / n)); };
const box = (x0, z0, x1, z1) => [[x0, z0], [x1, z0], [x1, z1], [x0, z1]];

// the yard behind the north-west corner: terraces between walls, their heights over the field (the survey of 2018)
export const YARD_NW = [
  [[[106.7, -73], [111, -73], [112.1, -72], [112.1, -53], [106.7, -53]], (x, z) => 8.9 + 0.045 * Math.min(0, z + 66)],
  [[[112.1, -72], [119.5, -66.4], [119.5, -60.1], [116.4, -60.1], [116.4, -55], [112.1, -55]], () => 5.98],
  [box(116.4, -60.1, 119.5, -55), () => 4.4], [[[112.1, -55], [119.9, -55], [119.9, -49.6], [106.8, -49.6], [106.8, -52.9], [112.1, -52.9]], (x) => 5.53 - 0.25 * Math.max(0, x - 113)], [box(119.9, -55, 125.6, -49.6), () => 2],
  [[[119.5, -66.4], [146, -66.4], [146, -45.4], [140.8, -45.4], [140.8, -49.6], [125.6, -49.6], [125.6, -55], [119.5, -55]], () => 0.05],
];

// (the drawn field is 0.59 m over the survey's, and what is joined to the stadium with it; the streets are the survey's)
export const RAISE = 0.59, DECK = -8.48 + RAISE;
export const deckAt = (x) => mix(-8.4, DECK, (x - 110) / 15);
// the ramp from the yard's gate to Gate 10's plaza, by z
export const rampAt = table([[76, -4.6 + RAISE], [78, -4.8 + RAISE], [88, -5.8 + RAISE], [96, -6.6 + RAISE], [100, -7.2 + RAISE], [104, -7.5 + RAISE], [108, -7.9 + RAISE], [111.4, DECK]]);
// how far a point of Gate 10's plaza lies out towards the street corner; its two levels part at 207 to 209
export const outward = (x, z) => 0.442 * x + 0.897 * z;
const gateLift = (x, z) => RAISE * clamp((221 - outward(x, z)) / 16);
export const gateAt = (x, z, ground) => mix(DECK, ground(x, z) + 0.06 + gateLift(x, z), (outward(x, z) - 207) / 2);

export const CONCOURSE = [[106.2, 78], [110.5, 78], [110.5, 96.5], [125, 103.5], [131, 105], [136.5, 98], [138.2, 94], [138.2, 90.6], [216, 90.6], [220.5, 89.4], [223.8, 89.4], [225.2, 93.2], [222.3, 94.6], [222.3, 95.8],
  [227.7, 106.4], [230.6, 105.2], [230.7, 104.6], [233.6, 103.2], [236, 102.2], [240.8, 111.4], [233.8, 111.2], [232.2, 112.2], [222.1, 117.3], [212, 118.9], [208, 118.8], [204, 119.9], [200, 120.9], [196, 121.3], [188, 122.3],
  [172, 122.3], [172, 121.5], [165, 121.2], [160, 120.4], [156, 119.8], [152, 118], [140, 118], [131, 113], [122, 108], [108, 100], [106.2, 100]];
const bridgeAt = (x, z) => DECK - 0.16 * clamp((z - 122) / 5.5);
const WEDGE = [[136.3, -128.7], [130, -126], [124, -122], [118, -118], [111.5, -114.8], [106.7, -114.8]];
const both = (z, a, year, b) => [{ ...z, ...a, id: z.id + a.surf, g: year }, { ...z, ...b, id: z.id + b.surf, y: year }];
const gatePlaza = [[222.1, 117.3], [232.2, 112.2], [233.8, 111.2], [246.4, 111.4], [246, 113.6], [245.1, 118.6], [241.3, 120.6], [237.4, 122.5], [233.45, 124.4], [229.4, 126.4], [225.45, 128.4], [222.1, 128.3]];
// a strip about 0.5 m wide along a line
const band = (a, b, w = 0.5) => { const l = Math.hypot(b[0] - a[0], b[1] - a[1]), n = [-(b[1] - a[1]) / l * w / 2, (b[0] - a[0]) / l * w / 2]; return [[a[0] + n[0], a[1] + n[1]], [b[0] + n[0], b[1] + n[1]], [b[0] - n[0], b[1] - n[1]], [a[0] - n[0], a[1] - n[1]]]; };
const north = (x0, x1, z0) => (K) => [...run(x0, x1, 3, (x) => [x, K.n(x)]), [x1, z0], [x0, z0]];

const LAID = [
  ...NORTH,
  // the concourse round the south building, and the bridge to North Avenue
  // (the link from the west stand is pale concrete to its first pillar, on every photograph from 2000 to 2022)
  { id: 'link', y: 1988, surf: 14, ring: [[106.2, 78], [110.5, 78], [110.5, 96.5], [123, 102.5], [123, 108.6], [122, 108], [108, 100], [106.2, 100]], h: deckAt },
  { id: 'concourse', y: 1988, surf: 7, ring: [[123, 102.5], ...CONCOURSE.slice(3, -3), [123, 108.6]], h: deckAt },
  { id: 'bridge', y: 1988, surf: 7, ring: box(176, 122.3, 184, 127.5), h: bridgeAt },
  ...[[1988, 2005, 7, 184, 176], [2005, 2012, 14, 185.8, 174.4]].map(([y, g, surf, a, b]) => ({ id: 'apron' + y, y, g, surf, ring: [[176, 127.5], [184, 127.5], [a, 134.7], [b, 134.7]], h: (x, z, ground) => { const e = ground(x, 134.7) + 0.2; return z < 130 ? mix(-8.05, -8.75, (z - 127.5) / 2.5) : mix(-8.75, e, (z - 130) / 4.7); } })),
  // under it: the courts, the bed behind their wall, the drive
  { id: 'courtE', y: 1988, surf: 13, ring: box(184.5, 114, 221.5, 130.1), up: 0.05, o: [184.5, 124.6] },
  { id: 'courtW', y: 1988, surf: 13, ring: box(148.3, 114, 176, 130.1), up: 0.05, o: [148.3, 124.6] },
  { id: 'underbridge', y: 1988, surf: 14, ring: box(176, 114, 184.5, 130.1), up: 0.045 },
  { id: 'bedE', y: 1988, surf: 8, ring: [[184.4, 130.1], [221.9, 130.1], [221.9, 134.7], [185.8, 134.7]], up: 0.06 },
  { id: 'bedW', y: 1988, surf: 8, ring: [[148.3, 130.1], [175.6, 130.1], [174.4, 134.7], [148.3, 134.7]], up: 0.06 },
  { id: 'drive', y: 1988, surf: 14, ring: (K) => [[140.5, 114], [148.3, 114], [148.3, 132.5], [149.4, K.n(149)], [138.4, K.n(138)], [140.5, 132.5]], up: 0.08 },
  // the south-west: the yard at the field's level, the planted ground, the slope, Fowler Street's end
  { id: 'bedNW', y: 1988, surf: 9, ring: box(121, 77.5, 129.5, 82.6), up: 0.06 },
  { id: 'yardSW', y: 1988, surf: 14, ring: [[121, 82.6], [129.5, 82.6], [129.5, 77.5], [140.6, 77.5], [140.6, 117.6], [131, 112.4], [122, 106.8]], up: 0.045 },
  { id: 'plantSW', y: 1988, surf: 8, ring: [[107.2, 100], [108, 100.1], [122, 107.3], [131, 113], [140.5, 118], [140.5, 132.5], [139, 134.7], [107.2, 134.7]], up: 0.06, fine: 2,
    // (behind its wall it lies as high as the bed does farther off: the survey has nothing under the concourse there)
    h: (x, z, ground) => 0.06 + Math.max(ground(x, z), -18.14 + (x < 122 ? 9.9 - (x - 108) * 0.11 : Math.max(6.6, 8.36 - (x - 122) * 0.18)) - Math.max(0, (z - 100 - (x - 108) * 0.53) * 0.12)) },
  { id: 'slopeSW88', y: 1988, g: 2010, surf: 9, ring: box(110.6, 78, 121, 101), up: 0.06 },
  { id: 'slopeSW', y: 2016, surf: 9, ring: box(110.6, 78, 121, 101), up: 0.06 },
  { id: 'fowlerS', y: 1988, g: 2016, surf: 3, ring: box(92.5, 82, 107.2, 134.7), up: 0.1 },
  { id: 'fowlerS16', y: 2016, surf: 12, ring: box(92.5, 82, 107.2, 134.7), up: 0.1, o: [92.5, 82] },
  // the south-east: the yard under the wedge stand, the ramp, Gate 10
  { id: 'bedSE', y: 1988, g: 2003, surf: 9, ring: [[218.5, 80.3], [219, 77.5], [227.5, 77.5], [224.5, 82.5]], up: 0.06 },
  { id: 'yardSE', y: 1988, g: 2003, surf: 14, ring: [[214.2, 79.6], [218.5, 80.3], [224.5, 82.5], [227.5, 77.5], [241.6, 76], [241.6, 111], [226, 111], [222.4, 96], [222.4, 90.4], [219.4, 88.4], [216.6, 84.2]], up: 0.05 },
  { id: 'yardSE03', y: 2003, surf: 14, ring: [[229, 80], [241.6, 76], [241.6, 111], [226, 111], [221.7, 95], [222.3, 91], [225, 87]], h: () => -12.18 },
  { id: 'ramp', y: 1988, surf: 14, ring: box(241.4, 76, 245.2, 111.4), h: (x, z) => rampAt(z) },
  ...both({ id: 'gate', y: 1988, ring: gatePlaza, h: gateAt, fine: 1 }, { surf: 14, inlay: 'square' }, 2010, { surf: 14, inlay: 'gateband' }).map((z, i) => ({ ...z, id: 'gate' + i })),
  ...[[[241.5, 112.8]], [[237.4, 114.9]], [[232.6, 117.2]], [[228.3, 119.3]]].map(([[x, z]], i) => ({ id: 'square' + i, y: 1988, g: 2010, surf: 7, ring: [[-1.65, -1.65], [1.65, -1.65], [1.65, 1.65], [-1.65, 1.65]].map(([a, b]) => [x + a * 0.897 + b * 0.442, z - a * 0.442 + b * 0.897]), h: gateAt, fine: 1 })),
  ...[[[225.6, 118.3], [239.6, 111.6]], [[222.1, 124.8], [246, 113.5]], [[225.45, 128.4], [222.6, 122.9]], [[229.4, 126.4], [224.3, 116.1]], [[233.45, 124.4], [228.3, 114.1]], [[237.4, 122.5], [232.3, 112.3]], [[241.3, 120.6], [236.9, 111.4]], [[245, 118.4], [241.8, 111.5]]]
    .map(([a, b], i) => ({ id: 'gateband' + i, y: 2010, surf: 7, ring: band(a, b), h: (x, z, ground) => gateAt(x, z, ground) + (i < 2 ? 0.008 : 0), fine: 1, turn: i < 2 ? 0.46 : -1.11 })),
  // (outside the gate: pale with brick squares until the brick floor of 2010)
  ...both({ id: 'corner', y: 1988, over: gateLift, up: 0.2, ring: (K) => [[222.1, 128.3], [225.45, 128.4], [229.4, 126.4], [233.45, 124.4], [237.4, 122.5], [241.3, 120.6], [245.1, 118.6], [245.2, 117], ...run(117, 126, 3, (z) => [K.t(z), z]), ...K.corner, ...run(236, 218, 3, (x) => [x, K.n(x)]), [218, 137.4], [222.1, 137]] }, { surf: 14, inlay: 'cornersquare' }, 2010, { surf: 7, turn: 0.46 }),
  ...[[238, 123.1, 241.8, 126.3], [233.6, 125.8, 237.3, 129.1], [229.2, 128, 232.9, 131.3], [225, 130.3, 228.5, 133.5]].map((q, i) => ({ id: 'cornersquare' + i, y: 1988, g: 2010, surf: 7, ring: box(...q), up: 0.2, over: gateLift })),
  // the pavements, laid to the kerb
  ...[[107.2, 138.5], [149.4, 222.1]].flatMap(([a, b], i) => both({ id: 'northAvenue' + i, y: 1988, up: 0.2, o: [a, 134.7] }, { surf: 14, ring: north(a, b, 134.7) }, 2012, { surf: 10, ring: i ? (K) => [[a, K.n(a)], [152, K.n(152)], ...run(152, 218, 3, (x) => [x, K.n(x) - 1.5]), [218, K.n(218)], [b, K.n(b)], [b, 134.7], [a, 134.7]] : north(a, b, 134.7) })),
  { id: 'northAvenueBand', y: 2012, surf: 7, up: 0.2, ring: (K) => [...run(152, 218, 3, (x) => [x, K.n(x)]), ...run(218, 152, 3, (x) => [x, K.n(x) - 1.5])] },
  { id: 'fowlerWalk', y: 2010, g: 2016, surf: 14, up: 0.2, ring: north(103.4, 107.2, 134.7) },
  { id: 'fowlerWalk16', y: 2016, surf: 12, up: 0.2, ring: north(103.4, 107.2, 134.7), o: [92.5, 82] },
  ...both({ id: 'techwoodS', y: 1988, up: 0.2, turn: -Math.PI / 2, o: [245.2, 117], ring: (K) => [[245.2, 70], ...run(70, 117, 3, (z) => [K.t(z), z]), [245.2, 117]] }, { surf: 14 }, 2018, { surf: 10 }),
  // its far side: brick from the kerb to the lawns in 2000, from 2008 brick by the kerb and pale slabs behind (broken by the drives between the halls)
  ...[[-41, 71], [82, 104]].flatMap(([a, b], i) => { const kerb = (K) => run(a, b, 3, (z) => [K.e(z), z]); return [
    { id: 'techwoodE00' + i, y: 2000, g: 2008, up: 0.2, surf: 7, ring: (K) => [...kerb(K), [266.6, b], [266.6, a]] },
    { id: 'techwoodE08' + i, y: 2008, up: 0.2, surf: 7, ring: (K) => [...kerb(K), [264, b], [264, a]] },
    { id: 'techwoodE14' + i, y: 2008, up: 0.2, surf: 14, ring: box(264, a, 267.4, b) }]; }),
  { id: 'techwoodN10', y: 2018, up: 0.2, surf: 10, turn: -Math.PI / 2, o: [248.2, -45], ring: (K) => [[248.2, -132.3], ...run(-132.3, -45, 3, (z) => [K.t(z), z]), [248.2, -45]] },
  // (before: brick, with pale patches along the wall and pale south of the building)
  { id: 'techwoodN7', y: 2003, g: 2018, up: 0.2, surf: 7, ring: (K) => [[251.3, -132.3], ...run(-132.3, -62, 3, (z) => [K.t(z), z]), [251.3, -62]] },
  { id: 'techwoodN14', y: 2003, g: 2018, up: 0.2, surf: 14, ring: (K) => [[248.2, -62], ...run(-62, -45, 3, (z) => [K.t(z), z]), [248.2, -45]] },
  ...[[-132.3, -100, 7], [-100, -87, 14], [-87, -80, 7], [-80, -70, 14], [-70, -62, 7]].map(([a, b, surf], i) => ({ id: 'techwoodPatch' + i, y: 2003, g: 2018, surf, ring: box(248.2, a, 251.3, b), up: 0.2 })),
  // round the Edge Center: the brick court and its slope up to the door, the beds, the slab by the wing; the yard under the ramp of 1990
  ...[[[238.9, -132.3], [248.2, -132.3], [248.2, -123.8], [242.4, -123.8], [238.9, -128.4]], box(247.4, -123.8, 248.2, -121.3), [[240.4, -121.3], [248.2, -121.3], [248.2, -106], [240.9, -106]]].map((ring, i) => ({ id: 'edgeCourt' + i, y: 2003, g: 2024, surf: 7, ring, up: 0.2 })),
  { id: 'edgeSlope', y: 2003, g: 2024, surf: 7, ring: box(230.4, -132.3, 235.4, -125.3), h: (x, z) => 1.06 + 2.04 * clamp((z + 131.4) / 5.9) - 18.14 },
  { id: 'edgeBed', y: 2003, g: 2024, surf: 9, ring: [[239.1, -132], [242.7, -132], [242.7, -130.4], [241, -129.3], [241.2, -128], [244.8, -125.3], [247.2, -125.3], [247.2, -124.1], [242.6, -124.1], [239.1, -128.3]], up: 0.6 },
  { id: 'edgeSlab', y: 2003, g: 2024, surf: 14, ring: box(243.5, -104, 248.2, -95), up: 0.2 },
  { id: 'edgeShrubs', y: 2003, g: 2024, surf: 8, ring: box(242.6, -95, 248.2, -73.5), up: 0.2 },
  { id: 'edgeSouth', y: 2003, g: 2024, surf: 14, ring: box(244.6, -73.5, 248.2, -45), up: 0.2 },
  { id: 'edgeWest', y: 2003, g: 2024, surf: 14, ring: box(199.5, -132.3, 230.4, -62), up: 0.05 },
  { id: 'edgeYard90', y: 1990, g: 1996, old: true, surf: 3, ring: box(201, -126, 220.4, -62), up: 0.08 },
  { id: 'bobbyDoddWay12', y: 2018, up: 0.2, surf: 12, o: [106.5, -134.5], ring: (K) => [...run(92.5, 246, 3, (x) => [x, K.b(x)]), ...K.cornerN, [248.2, -132.3], [92.5, -132.3]] },
  // (before: pale, the plaza's squares carried across it, brick before the Rice and Edge Centers)
  ...[[92.5, 146.6, 2003, 2018, 14], [146.6, 200, 2003, 2018, 14, -136.2], [200, 219.8, 2003, 2010, 14], [200, 219.8, 2010, 2018, 7], [219.8, 246, 2003, 2018, 7]].map(([a, b, y, g, surf, z = -132.3], i) => ({ id: 'bobbyDoddWay' + i, y, g, surf, up: 0.2, ring: (K) => [...run(a, b, 3, (x) => [x, K.b(x)]), ...(b === 246 ? K.cornerN : []), [b === 246 ? 251.3 : b, z], [a, z]] })),
  { id: 'plazaKerb', y: 2003, g: 2018, surf: 11, ring: box(146.6, -136.2, 200, -132.3), up: 0.2, o: [163.3, -131.8] },
  // the north side: the plaza, the planted wedge, Fowler Street's other end, the yard behind the corner
  { id: 'plazaN', y: 2003, surf: 11, ring: [[136.3, -132.3], [200, -132.3], [200, -103], [136.3, -103]], up: 0.06, o: [163.3, -131.8] },
  { id: 'plazaNW', y: 2003, surf: 14, ring: [...WEDGE, [106.7, -103], [136.3, -103]], up: 0.06 },
  { id: 'wedgeN', y: 2003, surf: 8, ring: [[106.7, -132.3], [136.3, -132.3], ...WEDGE], up: 0.07 },
  { id: 'fowlerN', y: 2003, surf: 3, ring: box(92.5, -132.3, 106.7, -53), up: 0.06 },
  ...[-124.5, -113.9, -103.2, -82.1, -71.4, -60.7].map((z, i) => ({ id: 'fowlerNband' + i, y: 2003, surf: 14, ring: box(92.5, z - 0.75, 106.7, z + 0.75), up: 0.075 })),
  ...YARD_NW.map(([ring, f], n) => ({ id: 'yardNW' + n, y: 2003, surf: 14, ring, h: (x, z) => f(x, z) - 18.09 })),
]
// the brick at the north-east corner is on the photograph of 2000 already
const CORNER00 = LAID.filter((Z) => /^(edgeCourt|edgeBed|techwoodN7|techwoodN14|techwoodPatch|edgeSlab|edgeShrubs|bobbyDoddWay4)/.test(Z.id)).map((Z) => ({ ...Z, id: Z.id + '-00', y: 2000, g: 2002, old: true }));
export const YARDS = [...LAID, ...CORNER00];

// (no tree grows out of a deck, a court or a yard)
const BARE = new Set(['concourse', 'link', 'bridge', 'courtE', 'courtW', 'underbridge', 'drive', 'yardSW', 'yardSE', 'yardSE03', 'edgeCourt0', 'edgeCourt2', 'edgeSlope', 'edgeSlab', 'edgeSouth', 'edgeWest', ...YARD_NW.map((_, n) => 'yardNW' + n), 'ramp']);
export const noTrees = (x, z) => YARDS.some((Z) => BARE.has(Z.id) && inside(Z.flat || (typeof Z.ring === 'function' ? [] : Z.ring), x, z));

// (and none stood on the car park, the lane and the street's end before the plaza of 2003 was planted)
export const paved90 = (x, z) => NORTH.some((Z) => Array.isArray(Z.ring) && Z.surf !== 8 && inside(Z.ring, x, z));

const inside = (R, x, z) => { let c = false; for (let i = 0, j = R.length - 1; i < R.length; j = i++) { const [a, b] = R[i], [d, e] = R[j]; if (b > z !== e > z && x < (d - a) * (z - b) / (e - b) + a) c = !c; } return c; };
// the height of the highest sheet or deck at a point in a year, or null (its rings as laid: roads.js)
const laid = { year: null, of: 0, list: [] };
export function sheetOver(x, z, year, ground) {
  // (a year's own sheets, by their boxes: this is asked for every half metre round the stadium)
  if (laid.year !== year || laid.of !== YARDS.length) {
    if (YARDS.some((Z) => !Z.flat)) laid.list = YARDS; else { laid.year = year; laid.of = YARDS.length; laid.list = YARDS.filter((Z) => year >= Z.y && year < (Z.g || 1e9)); }
    for (const Z of laid.list) if (Z.flat && Z.z0 === undefined) { Z.z0 = Math.min(...Z.flat.map((q) => q[1])); Z.z1 = Math.max(...Z.flat.map((q) => q[1])); }
  }
  let h = null;
  for (const Z of laid.list) {
    if (!Z.flat || x < Z.x0 || x > Z.x1 || z < Z.z0 || z > Z.z1 || year < Z.y || year >= (Z.g || 1e9) || !inside(Z.flat, x, z)) continue;
    h = Math.max(h ?? -1e9, Z.h ? Z.h(x, z, ground) : ground(x, z) + Z.up + (Z.over ? Z.over(x, z) : 0));
  }
  return h;
}
