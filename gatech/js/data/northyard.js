// The ground between the north stand and Bobby Dodd Way before the enlargement of 2002-03, off Fulton County's photograph of 2000
// and, where it says 1990, the oblique photograph of 27 June 1990 as well (evidence/grant-field/present-day.md, section 21).
// The car park lies where the gymnasium stood to 1995; it is dated with the plaza before it, dedicated on 26 April 1996.
const run = (a, b, step, f) => { const n = Math.max(1, Math.ceil(Math.abs(b - a) / step)); return Array.from({ length: n + 1 }, (_, i) => f(a + (b - a) * i / n)); };
const box = (x0, z0, x1, z1) => [[x0, z0], [x1, z0], [x1, z1], [x0, z1]];
const until = (id, y, surf, ring, up = 0.06, more = {}) => ({ id, y, g: 2002, old: true, surf, ring, up, ...more });
const rows = (a, b, n) => Array.from({ length: n }, (_, i) => a + (b - a) * i / (n - 1));

// the painted bays: [x0, z0, x1, z1] of each line
const LINES = [
  ...rows(151.4, 187.2, 15).map((x) => [x, -124, x, -118.8]),
  ...rows(152.4, 160.5, 4).map((x) => [x, -111.2, x, -105.8]), ...rows(175, 180.4, 3).map((x) => [x, -111, x, -105.8]),
  ...rows(-102.2, -74.3, 12).flatMap((z) => [[158.6, z, 163.7, z], [172, z, 177.2, z], [178.1, z, 183.4, z]]),
  ...rows(-102.2, -71.7, 13).map((z) => [190.8, z, 196.2, z]), ...rows(-118.5, -113.4, 3).map((z) => [190.8, z, 196.2, z]),
];

export const NORTH = [
  // Fowler Street's north end, left open when the west deck of 1967 closed the street
  until('stubN', 1967, 3, box(92.2, -132.6, 109, -74.2)),
  // the lane from the street to the field, the yard behind the west stand and that beside the small hall (1990 and 2000)
  until('laneN', 1990, 14, [[136.8, -132.6], [148.6, -132.6], [148.6, -64], [149.6, -64], [149.6, -39.4], [140.8, -39.4], [140.8, -49.4], [118.6, -49.4], [118.6, -66.8], [138.6, -66.8], [138.6, -105.8], [136.8, -105.8]]),
  // (paved on both sides of the north stand on both photographs, and so drawn under it)
  until('underN', 1990, 14, [[149.6, -64], [214.6, -64], [214.6, -39.4], [149.6, -39.4]]),
  until('hallYard', 1990, 3, box(121.5, -105.8, 138.6, -91)),
  { ...until('poolWalk', 1990, 14, box(148.6, -118, 154.8, -64)), g: 1996 },
  // the car park, its walks and kerbs
  until('lot', 1996, 3, [[148.6, -125], [196.4, -125], [196.4, -64], [156.6, -64], [156.6, -104.8], [148.6, -104.8]]),
  until('lotSide', 1996, 14, box(148.6, -104.8, 156.6, -64)), until('lotWalk', 1996, 14, box(196.4, -125, 200.6, -64), 0.16), until('edgeYardS', 1996, 14, box(214.6, -62.4, 223.8, -50)),
  ...[box(149, -105.5, 163.6, -104.8), box(163, -111.2, 163.6, -105.5), box(172, -105.5, 183.8, -104.9), box(172, -111, 172.5, -105.5), box(183.3, -111, 183.8, -105.5), box(177.4, -104.9, 177.9, -73.9), box(171.7, -73.9, 183.5, -73.4), [[189.8, -125], [192.3, -125], [189.9, -119]]].map((r, i) => until('lotKerb' + i, 1996, 14, r, 0.18)),
  ...LINES.map(([a, b, c, d], i) => until('bay' + i, 1996, 15, a === c ? box(a - 0.06, b, a + 0.06, d) : box(a, b - 0.06, c, b + 0.06), 0.09)),
  // the plaza of 1996, its beds and the pavement
  until('pavementN', 1996, 14, (K) => [...run(92.2, 219.6, 3, (x) => [x, K.b(x)]), [219.6, -132.6], [92.2, -132.6]], 0.2),
  until('plaza96', 1996, 14, box(163.2, -132.6, 184.7, -128.7), 0.2), until('plaza96E', 1996, 14, box(188.3, -132.6, 200.6, -125), 0.2),
  until('bed96', 1996, 8, [[148.6, -132.6], [163.2, -132.6], [163.2, -128.7], [184.7, -128.7], [184.7, -132.6], [188.3, -132.6], [188.3, -125], [148.6, -125]], 0.14),
];

// trees that went with the building of 2002-03: [x, z, height, crown's radius, from, until]. Places and crowns off the photograph of 2000; the wood by the
// hall reaches 21 to 24 m over the field on that of 1990, which is 16 to 18 m of tree. Planted, like the others (trees.js), by rule
export const FELLED = [
  [118, -98, 15, 6.4], [114, -89, 15, 5.6], [122, -87, 17, 7.2], [113.5, -77.5, 15, 5.4], [123, -76, 16, 6.4], [119.5, -69.5, 13, 4.2],
  [137, -130, 14, 7], [105, -127, 9, 4], [114.5, -132.6, 6, 3.6], [91, -107, 14, 6], [92, -87, 14, 6.4],
].map((t) => [...t, 1965, 2002]).concat(
  // the wood over Fowler Street's south end, last on the photograph of 2012
  [[90, 84, 14, 6], [90, 93, 14, 5.6], [89.6, 102, 15, 6.4], [90, 112, 14, 6], [89.6, 122, 14, 6], [90, 131, 12, 5], [107.6, 104, 14, 5.6], [107.6, 122, 12, 5], [99, 97, 13, 5.4]].map((t) => [...t, 1965, 2013]),
  // the row before the halls on Techwood Drive's far side, thinned by the photograph of 2008
  [[271, -42, 11, 4.4], [270.6, -34, 12, 4.6], [271, -26, 12, 4.6], [271, -18, 12, 4.6], [270.8, -9, 12, 4.8], [271, 0, 12, 4.8], [278, 3, 11, 4.4], [270.6, 13, 12, 4.6], [271, 21, 12, 4.8], [270.4, 28, 11, 4.4], [277, 25, 11, 4.4],
    [273, 36, 11, 4.4], [280, 33, 11, 4.4], [267, 48, 12, 5]].map((t) => [...t, 1965, 2008]),
  // the beds before the courts, and Gate 10's plaza until it was laid anew
  [150.8, 155.4, 160, 164.8, 169.8, 188.6, 193.4, 198.2, 203, 207.8, 212.6, 217.4].map((x) => [x, 131.6, 8.4, 3.5, 1988, 2005]), [[180, 131.4, 7, 3.4, 1988, 2005]],
  [[223.6, 115, 6, 2.7], [228, 112.8, 6.4, 3], [232.4, 111.8, 6.8, 3.3], [237.6, 114.9, 4.6, 1.9], [228.3, 119.3, 4, 1.6], [223.8, 121.5, 5.4, 2.2], [223.9, 126.8, 6.8, 3.2], [232.4, 122.6, 4, 1.5], [237.2, 121, 4.4, 1.8], [227.8, 124.6, 3.8, 1.3]].map((t) => [...t, 1988, 2010]));

// the cars on the photograph of 2000: [x, z, degrees from east towards south]
const NS = 90, at = (x, zs, a = 0) => zs.map((z) => [x, z, a]);
export const PARKED = [
  ...[...at(160.3, [-103.5, -93.6, -91, -85.5, -83.4, -77.8, -72.8]), ...at(174.9, [-103.4, -101, -90.5, -88.2, -85.6, -82.8, -77.4, -75.2]), ...at(180.6, [-103.4, -100.5, -97.7, -95.2, -80.4, -77.5, -75.2]),
    ...at(193.4, [-115.7, -100.2, -98, -95.3, -92.5, -82, -72.7, -70.2]), ...[158.7, 173.8, 176.3, 179, 181.8].map((x) => [x, -108.4, NS])].map((c) => [...c, 1996]),
  ...[...at(141, [-88.4, -86.2, -83.5, -81, -78.7, -76.3, -73.5, -70.3], -17), ...at(138.9, [-119.5, -117, -113.8, -110.3]), [131.3, -104.2, 0], [135.3, -101.7, 0], [134.6, -94.4, 0], [132, -64.8, 70], [135.3, -65.2, 60],
    [121.7, -59.2, 0], [122, -56.8, 0], [126.6, -53.6, NS], [135.3, -53.5, NS], [138.4, -54, NS],
    ...at(105.7, [-116.3, -112.9, -109.7, -107, -103.5, -99.9, -97.4, -93.9, -91.2, -87.6, -85, -82.5, -78.7, -76.1], 25), ...at(94.4, [-122, -116, -97, -91.6], NS), [92.6, -77.4, NS], [95, -77.4, NS]].map((c) => [...c, 1990]),
  // the courts below the south building, and the kerb of Techwood Drive
  ...[...at(0, [150.2, 153.8, 157.4, 160.6, 164, 167.4, 172.8]).map(([, x]) => [x, 126.6, 55]), ...[187.4, 190.6, 194.2, 197.8, 201.6, 205.6, 209.6, 213.4].map((x) => [x, 126.6, 50]), [217.6, 126.4, 80],
    ...at(258.9, [-46, -27, -19, -10, -4, 1, 7, 13, 18, 25, 64], NS)].map((c) => [...c, 2000]),
];
