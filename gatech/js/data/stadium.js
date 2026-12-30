// Grant Field, piece by piece and era by era, in the model's frame (x east, z south, metres from
// Tech Tower). The dates' sources are in evidence/grant-field/chronology.md; the shapes' sources
// are named on each piece (`src`: ids in evidence/grant-field/, see its catalogues):
//   a49     the vertical aerial photograph of 1 March 1949 (Georgia State University Library),
//           registered to the frame on 34 points (median residual 0.6 m): rectified/1949-gsu-aerial
//   bp52    The Blue Print 1952, p. 6: the oblique aerial photograph (img/bp1952-p6-aerial), laid flat through its camera
//           (fits/bp1952-p6-aerial.json: to 0.3 m along the field, 1 m on the curve)
//   oct85   the south stand in October 1985, from the field (fits/oct85-south-stand.json)
//   bp61    The Blue Print 1961: the east stand from the west press box
//   bp74    The Blue Print 1974: the oblique aerial from the south-east
//   al25    Georgia Tech Alumnus, 1925: the photograph of the North Avenue entrance
//           (img/alum1925-north-ave-entrance)
//   sb11    the Sanborn fire-insurance map of 1911, sheet 48 (rectified/1911-sanborn)
//   hsr     the Historic Structures Report of 2020 (rows, treads, risers, the stands' parts)
//   lidar   the 2018 lidar survey (data/lidar.json `stadium`): the three stands that still stand (the west
//           stand of 1947 and both decks): front edge, rake, top and length read off its cross-sections
//           (evidence/grant-field/accuracy-audit.md, 9)
//   fulton  Fulton County's aerial photographs of 2000, 2018 and 2022 (not redistributed)
// `how` says how far to trust the shape: 'measured' (traced on a registered picture, within about
// 2 m), 'counted' (its parts counted on a photograph, set on a measured line), 'placed' (the
// sources say it stood and roughly where; its size here is not from a picture: to be replaced).
// The stands built in 2002-03 are STADIUM in history.js (measured by the 2018 lidar survey). The west
// stand of 1947 and the decks of 1962 and 1967 were not rebuilt then: they are here, for all their years.
//
// A stand: `line` is its front row (points, or { arc: [cx, cz, r, bearing0, bearing1] } with
// bearings in degrees clockwise from north), then rows, tread and riser (metres), y0 (the front
// row's floor above the field), walks (cross-aisles: after which row, how wide), what its back is,
// the aisles' spacing along the front row and the point they are counted from (mark), and its
// vomitories (after which row, how many rows deep, how far apart).
import { SEAT, BACK } from '../stadium.js';

// the front rows of the three stands of the horseshoe, on the aerial of 1949 (the west one between the
// aerial's 140.5 and the survey's 140.8)
const XW = 140.6, XE = 220.3;
// The south end of the horseshoe: its front row on the aerial of 1952, 19 points, all within 0.35 m of a curve a little squarer
// than a half ellipse (evidence/grant-field/accuracy-audit.md, 10): |x / a| ^ p + |z / b| ^ p = 1. Points from east to west, closer
// where it bends more, and one at each x of `also`
function bend([cx, z0], a, b, p, also = []) {
  const at = (t) => { const c = Math.cos(t), s = Math.sin(t); return [cx + a * Math.sign(c) * Math.abs(c) ** (2 / p), z0 + b * Math.abs(s) ** (2 / p)]; };
  const T = [0, ...also.map((x) => { const u = Math.acos((Math.abs(x - cx) / a) ** (p / 2)); return x > cx ? u : Math.PI - u; }).sort((q, r) => q - r), Math.PI], out = [at(0)];
  for (let k = 1; k < T.length; k++) {
    const w = [0], M = 400, P = Array.from({ length: M + 1 }, (_, i) => at(T[k - 1] + (T[k] - T[k - 1]) * i / M));
    const turn = (i) => Math.atan2(P[i + 1][1] - P[i][1], P[i + 1][0] - P[i][0]);
    for (let i = 0; i < M; i++) w.push(w[i] + Math.hypot(P[i + 1][0] - P[i][0], P[i + 1][1] - P[i][1]) / 4.5 + (i ? Math.abs(turn(i) - turn(i - 1)) / 0.105 : 0));
    const n = Math.max(1, Math.ceil(w[M]));
    for (let j = 1, i = 0; j <= n; j++) { while (i < M && w[i] < w[M] * j / n - 1e-9) i++; out.push(P[i]); }
  }
  return out;
}
// (where the raking walls that part its middle from its ends have their feet: the rows between them are two more, on a line of their own)
const RAKES = [157.15, 205.06];
const SOUTH = bend([181.5, 78], 38.8, 32.32, 2.309, [RAKES[0] - 0.26, ...RAKES, RAKES[1] + 0.26]);
// the quarter-mile track on the aerial of 1952: 32 m from side to side within its kerb, which runs from z -58 to 103 (398 m round);
// its outer edge is the front of the stands
const TRACK49 = { inner: [{ arc: [181.4, -27, 32, 270, 450], rz: 31 }, { arc: [181.4, 72.2, 32, 90, 270], rz: 30.7 }],
  outer: [{ arc: [180.4, -24, 39.85, 270, 450], rz: 42 }, ...SOUTH, [XW, 78]] };
const shiftX = (ring, dx) => ring.map((q) => ({ ...q, arc: [q.arc[0] + dx, ...q.arc.slice(1)] }));

// the steel north stand's frame: columns at the front and the back of its raised part, clear of the track beneath
// (measured aisles and stair mouths: the places along a stand, off the county's photographs)
const around = (x, z, w, d) => [[x - w / 2, z - d / 2], [x + w / 2, z - d / 2], [x + w / 2, z + d / 2], [x - w / 2, z + d / 2]];   // (a ring round a thing w by d)
const alongZ = (x, zs) => zs.map((z) => [x, z]), alongX = (z, xs) => xs.map((x) => [x, z]);
// (the south curve's nine aisles, each with a mouth at its head: their feet on the front row and their places on the cross-aisle on the
// aerial of 1952, which agree to about 1 m)
const SOUTH_AISLES = [[220.14, 82.26], [217.32, 92.96], [210.87, 101.39], [201.34, 107.14], [190.14, 109.88], [172.6, 109.85], [161.09, 106.91], [151.94, 101.23], [145.54, 92.66]];
// (the east stand's twelve, 9.73 m apart, a mouth at every second one from the south: the county's photograph of 2000 and the aerial of 1952)
const EAST_AISLES = Array.from({ length: 12 }, (_, k) => 65.6 - 9.733 * k);
const NFRAME = { cols: [0.03, 0.97], rear: false, rail: false };
export const GRANT_FIELD = {
  centre: [180.5, 24.7],
  // the football field, era by era (its paint: fieldPaint.js). Moved north and west with the new
  // grass before the 2002 season (audit/e, f and g)
  // (before 1947 the field lay a little to the west: the texts say the field and the track were
  // moved east for the new west stand, by how much is not recorded)
  // The first ground (audit/a, 1): levelled in 1905 on the block south of Kimball Street, bare earth at the foot of a bank
  // on the photograph of that year, grass and lime lines on that of 1910. How far the level went, how high it lay and which
  // way the field ran are not recorded: it is placed between the stands of the map of 1911, at the height of the later field.
  // ([x0, z0, x1, z1]; bare: the last year the earth is seen; the county cut the whole ground from 1913)
  first: { y: 1905, g: 1913, box: [151, 20, 240, 122], blend: 7, bare: 1905, how: 'placed', src: ['gta-vac001-133', 'gta-022251', 'sb11'] },
  fields: [
    { y: 1905, g: 1913, c: [196, 71], how: 'placed' },
    { y: 1913, g: 1925, c: [179, 24.7], how: 'placed' },
    // (14 November 1925: the lines lie 13 m further south, clear of the bleachers of that autumn; to 3 m, fits/gta-021347.json)
    { y: 1925, g: 1926, c: [179, 38.1], how: 'measured', src: ['gta-021347'] },
    { y: 1926, g: 1947, c: [179, 24.7], how: 'placed' },
    // (its middle at z 21: the goalposts of 2000 stand at z -33.6 and 75.6, the lines of 1952 and 1957 agree to about a metre)
    { y: 1947, g: 1971, c: [180.5, 21], how: 'measured', src: ['fulton', 'bp52', 'bp1957'] },
    { y: 1971, g: 1995, c: [180.5, 21], synthetic: '#4a7a38', how: 'measured', src: ['GTAA 2020 turf', 'fulton'] },
    { y: 1995, g: 2002, c: [180.5, 21], how: 'measured', src: ['GTAA 2020 turf', 'fulton'] },
  ],
  pieces: [
    // ------------------------------------------------ the athletic field on the map of 1911
    // (wooden stands built by students from 1905: these are the ones the map of 1911 draws; they
    // went when the county graded the field and the first concrete stand was built, from 1913)
    { id: 'grand11', kind: 'stand', y: 1908, g: 1913, how: 'measured', src: ['sb11', 'map 1908'], line: [[138.5, 71], [136.5, 48], [144, 37.5]], centre: [170, 60],
      rows: 10, tread: 0.8, riser: 0.42, y0: 0.5, front: 0.8, parapet: 0, seat: SEAT.timber, back: BACK.boards, bay: 2.4, aisle: 12 },
    { id: 'grandroof11', kind: 'roof', on: 'grand11', y: 1911, g: 1913, w: 8, up: 3.4, posts: 4.5 },
    { id: 'court11', kind: 'stand', y: 1911, g: 1913, how: 'measured', src: ['sb11'], line: [[138, 73], [138.5, 89.5], [129.5, 89.5], [129.5, 79]], centre: [134, 82],
      rows: 3, tread: 0.75, riser: 0.35, y0: 0.1, front: 0.4, parapet: 0, seat: SEAT.timber, back: BACK.boards, bay: 2.4, aisle: 30 },
    { id: 'north11', kind: 'stand', y: 1908, g: 1913, how: 'measured', src: ['sb11', 'map 1908'], line: [[183, 18.5], [217, 18.5]], centre: [200, 60],
      rows: 11, tread: 0.8, riser: 0.4, y0: 0.3, front: 0.7, parapet: 0, seat: SEAT.timber, back: BACK.boards, bay: 2.4, aisle: 11 },
    { id: 'east11', kind: 'stand', y: 1908, g: 1913, how: 'measured', src: ['sb11', 'map 1908'], line: [[248, 40], [248, 82]], centre: [200, 60],
      rows: 6, tread: 0.8, riser: 0.4, y0: 0.3, front: 0.7, parapet: 0, seat: SEAT.timber, back: BACK.boards, bay: 2.4, aisle: 14 },

    // the board fence, 12 ft high: "enclosed within board fence 12' high" on the map of 1911, which draws its line only from the
    // grandstand to the platform and the north seats; elsewhere it is placed on the block's own lines (one running up and along
    // the bank, on the photograph of 1910; the south one inside the avenue's edge as drawn, z 138.5)
    { id: 'fence11', kind: 'barrier', y: 1908, g: 1913, how: 'placed', src: ['sb11', 'gta-022251'], style: 'board', tone: 'pale', h: 3.66, lines: [[[145.5, 33.5], [165, 14.5], [183, 14.5]], [[219, 18.5], [253, 18.5], [253, 137.6], [106, 137.6], [105, 94]]] },
    // the goals: a plain pair with tall uprights (the photograph of 1910), on the goal lines of a field of 110 yards
    { id: 'goals10', kind: 'goals', y: 1910, g: 1913, how: 'placed', src: ['gta-022251'], x: 196, z: [71 - 50.29, 71 + 50.29] },

    // Documented temporary configurations only, without assuming continuous use.
    // (1948: eleven rows of dark planks on steel, the front at z -32.5, on the print of 2 October 1948)
    // 1945: on the aerial photograph of 1 December 1945 (fits/gsu-lane-13743.json) the front is at z -56 to 2 m, x 150 to
    // 205, about twelve rows back to the building's wall at z -65.5; 1944 as 1945 (text only). 14 November 1925 (a weak
    // fit, to 3 m: fits/gta-021347.json): the front at z -30, x 137 to 215, about 17 m deep and 8 m high.
    ...[1944,1945,1948,1950].map(y => ({ id: 'temporaryNorth'+y, kind: 'stand', y, g:y+1, how:y===1945||y===1948?'measured':'placed',
      src:['hsr','Alumnus 1950','gsu-lane-13743','gsu-lane-13387'], line:y===1948?[[156.5,-32.5],[195,-32.5]]:y===1950?[[149,-62],[211,-62]]:[[150,-56],[205,-56]], rows:y===1950?20:y===1948?11:12,
      seat:SEAT.timber, back:y===1948?BACK.steel:BACK.boards, tread:y===1948?0.95:0.72, riser:0.36, aisle:12.4, parapet:0,
      ...(y===1950 && { cuts:[{ ring:around(176.75,-72.9,44.1,16) }] }) })),   // (none behind the swimming pool's front, which stood there)
    { id: 'temporaryNorth1925', kind: 'stand', y: 1925, g: 1926, how: 'measured', src: ['hsr', 'gta-021347'], line: [[137, -30], [215, -30]], rows: 22,
      seat: SEAT.timber, back: BACK.boards, tread: 0.76, riser: 0.36, aisle: 12.4, parapet: 0 },
    // (a wooden stand that "joined the west and south stands" is named in a text of 1944 only; the aerial of 1945 shows none, and
    // the south stand's own end lies where it was drawn until 28 December 2026)
    // (its front and raking ends brick; white in every picture from 1939 on. By 1941 benches stand along the foot of it, over the steps)
    ...[[1914, 1939], [1939, 1941, 'white'], [1941, 1947, 'white', true]].map(([y, g, paint, benches]) => ({ id: 'westStairs' + (y > 1914 ? y - 1900 : ''), kind: 'original', y, g, rows: 23, paint, benches, how: 'placed', src: ['hsr', 'gta-67999', 'gta-67891', 'gsu-ajc-13502'] })),
    { id: 'footRows41', kind: 'stand', y: 1941, g: 1947, how: 'counted', src: ['gsu-ajc-13502', 'gsu-ajc-8632', 'gsu-lane-13743'], line: [[XW - 6.3, -31], [XW - 6.3, 78]],
      rows: 3, tread: 0.8, riser: 0.28, y0: 0.05, front: 0, parapet: 0, seat: SEAT.timber, back: BACK.boards, bay: 2.4, aisle: 40 },
    { id: 'westRemnant', kind: 'original', y: 1947, rows: 18, how: 'placed', src: ['hsr'] },
    // "Eight 80 ft towers, four a side" is the caption of 1929; no photograph shows a fourth on either side. On the
    // east three stand already on the high view of about 1932 (z -13.5, 25, 60) and in 1935, 1939, 1941 and 1946; on
    // the west three on the aerial photograph of 1 December 1945 (z -15.8, 25.9, 59.6 to 1.5 m, x 109.5). Square
    // lattice masts on the stands' rims, two rows of four lamps, the racks' middles 28 to 29 m above the field
    // (cameras: fits/bp1933-high-view.json, fits/gsu-lane-13743.json). Drawn as the photographs have them from 1929:
    // where a fourth stood, if it did, is not known.
    { id:'earlyLights29', kind:'lights', style:'early', y:1929, g:1947, how:'measured',
      src:['Technique 1929','gsu-lane-13743'], at:[[109.5,-15.8,18.9,9.4],[109.5,28.6,21.6,9.4],[109.5,59.6,18.9,9.4]] },
    { id:'earlyLightsE35', kind:'lights', style:'early', y:1929, g:1947, how:'measured',
      src:['Technique 1929','bp1933','gsu-lane-15412','gsu-ajc-12661','gsu-ajc-8639'], at:[-14.3,24.9,58.2].map(z=>[244,z,17.7,11]) },
    { id: 'southPA29', kind: 'speaker', y: 1929, g: 1940, how: 'counted', src: ['alum51024_p11_106_168'] },
    // ------------------------------------------------ the first concrete stand, 1913-1947 (west)
    // 22-24 rows of 30 in by 14 in, the first row 44-48 in above the field, about 5,500 seats (hsr);
    // its front stood 30 ft behind the front of the stand of 1947, which was built over it. Half
    // was ready for 1914 and the whole by 1915: which half is not recorded, so one piece
    { id: 'west13', kind: 'stand', y: 1914, g: 1947, how: 'placed', src: ['hsr'], line: [[XW - 9.1, -31], [XW - 9.1, 79]],
      // (its ends: -33 on the aerial of 1934-36, -29.5 on that of 1945, -31 on the panorama of 1922, whose last post stands at 78.8;
      // the aisles 10.7 m apart as in 1921 and 1945; no wall behind the top row: the walk of `westFront14` lies there)
      rows: 23, tread: 0.762, riser: 0.356, y0: 0.1, front: 1.1, parapet: 0, seat: SEAT.concrete, back: BACK.wall, endBack: BACK.wall, bay: 5.1, aisle: 10.7,
      cuts: [{ y: 1925, ring: [[110, 78], [132, 78], [132, 80], [110, 80]] }] },
    // its front on the street, seen whole on a photograph of 1914 from the campus: brick, arched ways in between piers banded with
    // stone, a white building at the north end. Two of the ways are in that picture, all four on the aerial of 1945 (z to 1.5 m,
    // fits/gsu-lane-13743.json); the wall is still there on the aerial of 1934-36, the roof over it gone (then its height is by eye)
    // (the white building still there on 14 November 1925)
    ...[[1914, 1926, 12.45, true], [1926, 1947, 11.4, false]].map(([y, g, top, annex]) => ({ id: 'westFront' + (y - 1900), kind: 'westfront', y, g, how: 'counted', src: ['gt-015604', 'gsu-lane-13743', 'smartech-015201'],
      look: { top, annex, doors: [-11.2, 11.3, 44.5, 67.2] } })),
    // (the pale walk along it, in the picture of 1914)
    { id: 'westWalk14', kind: 'strip', slab: true, y: 1914, g: 1947, how: 'counted', src: ['gt-015604', 'gsu-lane-13743'], ring: [[106.2, -14], [109.4, -14], [109.4, 79], [106.2, 79]] },
    // its south end: brick under a raking coping, an arched door, a flight up the bank (photographs of 1914)
    { id: 'westEnd14', kind: 'westend', y: 1914, g: 1925, how: 'counted', src: ['gt-015612', 'gt-015613', 'gt-015614'] },
    // a timber bleacher south of it with the flight between (autumn 1922 to spring 1923): its far end is outside the picture
    { id: 'southBleacher22', kind: 'stand', y: 1922, g: 1925, how: 'placed', src: ['bp1923-p59a'], line: [[XW - 9.1, 82.5], [XW - 9.1, 95]],
      rows: 14, tread: 0.72, riser: 0.33, y0: 0.2, front: 1, parapet: 0, seat: SEAT.timber, back: BACK.boards, bay: 2.4, aisle: 30 },
    // its timber cover of twenty-one bays over the top third: in the album pictures captioned 1914, last seen on the aerial of 14 November
    // 1925 (a pale plane x 107 to 117, z to its ends; the panorama of that day has it edge-on), gone by 1934-36. It stopped short of the north end (Blue Print 1918, 1920); by how much is a guess
    // (the panorama of Thanksgiving 1922 puts a post on the stand's south end and equal bays the whole length, 5.3 m to 0.4: 21 of
    // 5.24. It reaches from over the ninth row down to the street wall: photographs of 1914)
    { id: 'cover15', kind: 'roof', on: 'west13', y: 1914, g: 1926, how: 'counted', src: ['hsr', 'bp1923-p117a', 'gt-015612', 'gta-021347'], timber: { x0: 120.5, x1: 109.3, z0: -31, z1: 79.5, y: 12.65, yb: 12.45, post: { x: 119.3, y: 6.5 }, bays: 21 } },
    // the press box of 1920: a small wooden hut on top of that roof, near its middle (gta-vac002-416)
    // the gallery on the west stand's rim, first seen at the Duke game of 1939: a flat roof on square white timber
    // posts 5.5 m apart, its top 13.7 m above the field over a top row at 9.4 m, x 109.5 to 113.3, z -42 to 85 (ends to
    // 2 m) on the aerial photograph of 1 December 1945; on it two white board-and-batten boxes, the south one (Georgia
    // Sports Network) z 29.3 to 39.9, the north one (WSB) z 11.5 to 23.5 (cameras: fits/gta-67999.json of 1939-43,
    // fits/gsu-lane-13743.json). When it was built is in no picture.
    { id: 'rimGallery39', kind: 'roof', on: 'west13', y: 1939, g: 1947, how: 'measured', src: ['gsu-ajc-12682', 'gta-67999', 'gsu-lane-13743'], from: -0.1, to: 1.055, w: 3.8, back: 4.5, over: 0, up: 3.6, t: 0.45, posts: 5.5, tone: 'white', paint: 'white' },
    { id: 'rimBoxS39', kind: 'hut', paint: 'white', y: 1939, g: 1947, how: 'measured', src: ['gta-67999', 'gsu-lane-13743'], at: [111.4, 34.6], w: 3, len: 10.6, h: 2.4, y0: 13.6, radio: 4 },
    { id: 'rimBoxN39', kind: 'hut', paint: 'white', y: 1939, g: 1947, how: 'measured', src: ['gta-67999', 'gsu-lane-13743'], at: [111.4, 17.5], w: 3, len: 12, h: 2.5, y0: 13.2, radio: 6 },
    // (white boarded rooms with a dark doorway between two posts, one before each arched way: gsu-ajc-13502, -8632, gta-67999; dark boards behind the top row)
    { id: 'rimRooms39', kind: 'rimrooms', y: 1939, g: 1947, how: 'counted', src: ['gsu-ajc-13502', 'gsu-ajc-8632', 'gta-67999'], doors: [-11.2, 11.3, 44.5, 67.2], z: [-31, 79] },
    { id: 'presshut20', kind: 'hut', y: 1920, g: 1925, how: 'placed', src: ['gta-vac002-416', 'bp1923-p117a', 'bp1923-p59b'], at: [115, 17], w: 3, len: 6.5, h: 1.95, y0: 12.85, hip: true },
    // the wooden east stand (hsr: "entirely of wood"). To 1915 a roofed one of 13 bays of 3 m, 14 posts, a white front of
    // boards with one gap (photographs of about 1912-13, 1914 and 1915; from 1913, the map of 1911's stands before it): its length to 4 m, its place to 8 m, by the houses behind it
    { id: 'east13', kind: 'stand', y: 1913, g: 1919, how: 'placed', src: ['gt-021433', 'bp1915-p117d', 'bp1915-p117h', 'bp1916-p118c'], line: [[XE + 2.2, 84.2], [XE + 2.2, 45]],
      rows: 11, tread: 0.76, riser: 0.36, y0: 0.4, front: 1.5, parapet: 0, seat: SEAT.timber, back: BACK.boards, endBack: BACK.boards, bay: 3, aisle: 19 },
    { id: 'eastRoof13', kind: 'roof', on: 'east13', y: 1913, g: 1919, how: 'counted', src: ['gt-021433', 'bp1915-p117d'], timber: { x0: 225, x1: 231.6, z0: 45, z1: 84.2, y: 8.7, yb: 8.4, post: { x: 225.7, y: 3.2 }, bays: 13, boards: 2.6, ends: 0.8 } },
    { id: 'eastFront13', kind: 'barrier', y: 1913, g: 1919, how: 'counted', src: ['bp1915-p117d', 'bp1915-p117g'], style: 'board', tone: 'white', h: 1.1, level: 0.9, lines: [[[222.3, 45], [222.3, 66.6]], [[222.3, 68.6], [222.3, 84.2]]] },
    // then an open one, twenty rows counted in 1921, the top seat 7.3 m up to 0.4, its north end at z -22, a low board front with pale rails and
    // white posts along its rim. It stood by 1919; whether from 1916, 1917 or 1918 is not known, so the roofed one is kept until then. In 1922 seats ran on south of it
    { id: 'east14', kind: 'stand', y: 1919, g: 1924, how: 'counted', src: ['hsr', 'gsu-ajc-2916', 'smartech-015611', 'bp1923-p117a'], line: [[XE + 1, 84], [XE + 1, -22]],
      rows: 20, tread: 0.66, riser: 0.3, y0: 0.5, front: 0.8, parapet: 0, seat: SEAT.timber, back: BACK.boards, endBack: BACK.boards, bay: 2.4, aisle: 13 },
    { id: 'eastRail16', kind: 'barrier', y: 1919, g: 1924, how: 'counted', src: ['smartech-015611'], style: 'rail', tone: 'white', h: 1, every: 2, level: 7.3, lines: [[[XE + 14.1, 84], [XE + 14.1, -22]]] },
    { id: 'eastRails16', kind: 'barrier', y: 1919, g: 1924, how: 'counted', src: ['smartech-015611'], style: 'rail', tone: 'pale', h: 1, every: 2, level: 0.8, lines: [[[XE + 0.9, 84], [XE + 0.9, -22]]] },
    // the fences. A white rail round the field, the crowd behind it (1912 to 1915, and the photograph of 7 October 1916; its distance from the lines by eye); a pale
    // board fence along the top of the east bank, dark boards on the west street north of the stand (1914, as far as they show)
    { id: 'rail13', kind: 'barrier', y: 1913, g: 1917, how: 'placed', src: ['gt-021433', 'gt-015614', 'bp1916-p118c', 'cumberland1916'], style: 'rail', tone: 'white', h: 1.05, lines: [[[148.4, -34], [209.6, -34], [209.6, 83.4], [148.4, 83.4], [148.4, -34]]] },
    { id: 'bankFence12', kind: 'barrier', y: 1913, g: 1917, how: 'placed', src: ['bp1915-p117d', 'bp1915-p117g', 'bp1916-p118c', 'cumberland1916'], style: 'board', tone: 'pale', h: 1.9, lines: [[[247, -58], [247, 92]]] },
    { id: 'streetFence14', kind: 'barrier', y: 1914, g: 1916, how: 'placed', src: ['gt-015604'], style: 'board', h: 2.3, lines: [[[109.8, -46.3], [111.2, -84]]] },
    // the open north end of 1921-22, through the camera of the photograph of 19 November 1921: pickets, a board ruled for the score
    // and one for the line-ups (to 4 m)
    { id: 'pickets21', kind: 'barrier', y: 1921, g: 1923, how: 'measured', src: ['smartech-015611'], style: 'picket', tone: 'white', h: 1.1, lines: [[[219, -22], [207, -28], [203, -30.5], [193, -32.6]]] },
    { id: 'score21', kind: 'gridboard', y: 1921, g: 1923, how: 'measured', src: ['smartech-015611'], at: [200, -34], w: 6.4, h: 3.4, top: 5.3, dark: true },
    { id: 'lineup21', kind: 'gridboard', y: 1921, g: 1923, how: 'measured', src: ['smartech-015611'], at: [209, -29.2], w: 5.7, h: 4, top: 6.6 },
    // the north side in 1934-36: a dark board fence from bank to bank with a scoreboard, and one along the west street to the corner
    { id: 'fence34', kind: 'barrier', y: 1934, g: 1937, how: 'measured', src: ['smartech-015201'], style: 'board', h: 2.5, lines: [[[110, -56], [135.7, -60.6], [167, -58], [215, -54]], [[110, -56], [113, -132]]] },
    { id: 'score34', kind: 'gridboard', y: 1934, g: 1937, how: 'measured', src: ['smartech-015201'], at: [181, -57.4], w: 8, h: 3.6, top: 6.9, dark: true },
    // low timber rows at the foot of the east stand (1933: how far they ran is not in the picture)
    { id: 'footRows33', kind: 'stand', y: 1933, g: 1934, how: 'placed', src: ['bp1934-p19a'], line: [[XE - 3.4, 60], [XE - 3.4, -30]],
      rows: 4, tread: 0.75, riser: 0.36, y0: 0.05, front: 0.3, parapet: 0, seat: SEAT.timber, back: BACK.boards, bay: 2.4, aisle: 30 },
    { id: 'fence36', kind: 'fence', y: 1936, g: 1947, how: 'counted', src: ['bp1937-p78a', 'gsu-lane-13743'], inner: shiftX(TRACK49.inner, -1.5), outer: TRACK49.outer, h: 1.2 },
    // the goalposts: carried forward on arms over the goal line to 1922, plain pairs since (1926, 1929), on the end line from the
    // season of 1927 (the rule of that year; the photographs do not contradict it). 5.64 m apart, the bar at 3.05 m
    { id: 'goals13', kind: 'goals', y: 1913, g: 1923, how: 'counted', src: ['gt-021433', 'bp1915-p117d', 'smartech-015611', 'bp1923-p117a'], x: 179, z: [24.7 - 45.72, 24.7 + 45.72], neck: true },
    ...[[1923, 1925, 24.7], [1925, 1926, 38.1], [1926, 1927, 24.7]].map(([y, g, z]) => ({ id: 'goals' + (y - 1900), kind: 'goals', y, g, how: 'counted', src: ['bp1927-p13a', 'gta-021347'], x: 179, z: [z - 45.72, z + 45.72] })),
    // two boards side by side over the bleachers of 1925, 8 m by 4 in all (how far behind them they stood is not on the picture), and the
    // frame gymnasium north-east of the ground, burned about 1930: dark boards edged in white, a nave between two aisles (to 4 m)
    { id: 'score25', kind: 'gridboard', y: 1925, g: 1926, how: 'placed', src: ['gta-021347'], at: [172.4, -48], w: 2.8, h: 4, top: 12 },
    { id: 'score25b', kind: 'gridboard', y: 1925, g: 1926, how: 'placed', src: ['gta-021347'], at: [176.4, -48], w: 5.2, h: 4.2, top: 12.2, dark: true },
    { id: 'framegym25', kind: 'framegym', y: 1925, g: 1930, how: 'measured', src: ['gta-021347', 'alum1925-north-end', 'bp1930-collage'], ring: [218, -137, 246, -95] },
    { id: 'goals27', kind: 'goals', y: 1927, g: 1947, how: 'counted', src: ['alum1929', 'gta-021243'], x: 179, z: [24.7 - 54.86, 24.7 + 54.86] },

    // ------------------------------------------------ the horseshoe: east 1924, south 1925
    // east: fifteen rows, a cross-aisle, twenty-two steeper rows with the mouths in the lower ten of them. Read through the cameras of
    // two photographs that agree to about 0.2 m, 1932 (bp1933) and 1961 (bp61): the front wall's top 1.8 m over the field, the
    // cross-aisle 5.2, the top row 11.2, the coping 12.3 and over the gates 12.9; the plan on the aerials of 1949 and 1952.
    // On Techwood Drive an arcade of round arches, 4.82 m apart (evidence/grant-field/concourse.md): the first bay from the south and
    // the last three are closed
    ...[ [1924,1986,SEAT.concrete], [1986,2002,SEAT.aluminium] ].map(([y,g,seat]) => ({
      id: y === 1924 ? 'east24' : 'east86', kind: 'stand', y, g, how: 'measured', src: ['bp1933', 'bp61', 'bp52', 'a49', 'fulton'], line: [[XE, 78], [XE, -48.5]],
      rows: 37, tread: 0.76, riser: 0.243, steeper: { from: 15, riser: 0.2745, tread: 0.595 }, y0: 0.3, front: 1.36, parapet: 1.05, walks: [{ after: 15, w: 1.5 }], seat, back: BACK.arcade, endBack: BACK.wall, bay: 4.82,
      arcade: { bay: 4.82, start: 0.64, w: 3.7, wRaised: 2.9, under: 1.55, rest: true, raised: [2, 6, 10, 14, 18, 22], blind: [0, 23, 24, 25], fence: true, g: y === 1924 ? undefined : 1992 },
      aisle: 9.733, aisles: alongZ(XE, EAST_AISLES),
      voms: { row: 15, rows: 7, w: 2.3, rake: true, over: 1.0, door: 2.12, at: alongZ(XE, EAST_AISLES.filter((_, k) => k % 2 === 0)) },
      // what comes down through its rows: the deck's columns ('among the top rows' on the photograph of 1964), the press hut, the
      // towers of 1947
      through: y === 1924 ? ['east62'] : ['east62 b'],
      cuts: [{ plain: true, y: 1925, g: 1956, ring: around(245.3, 37.4, 5, 12) }, ...[-16, 22.7, 57.1].map((z) => ({ plain: true, y: 1947, g: 1962, ring: around(244, z, 2.5, 2.7) }))] })),
    { id: 'stairSE25', kind: 'cornerstair', y: 1925, g: 1985.95, how: 'counted', src: ['bp1961-stands-from-above'] },
    { id: 'gangwaySW47', kind: 'gangway', y: 1947, g: 1985.95, how: 'measured', src: ['bp1952-p6'] },
    // south: the east stand's section carried round the bend, its cross-aisle nine rows higher (24 rows below it and 13 above: 1961,
    // from above; 24 x 0.76 m is the depth of 17.3 to 18.5 m read in 1952). Between the raking walls the rows are two more, up to a
    // line of their own behind (a circle: the back walls of 1985 and 1957), where they are drawn a little closer. How they really
    // fitted between the cross-aisle (z 128 at the middle) and the North Avenue wall (z 136.4) no picture settles
    { id: 'south25', kind: 'stand', y: 1925, g: 1985.95, how: 'measured', src: ['bp52', 'bp61', 'oct85', 'bp1957', 'a49'], line: [[XE, 77.93], ...SOUTH, [142.7, 77.93]], centre: [180, 60],
      fit: { rows: 39, within: RAKES }, rim: [{ arc: [182.11, 6.04, 130.17, 158, 203] }], rows: 37, tread: 0.76, riser: 0.243, steeper: { from: 24, riser: 0.2745, tread: 0.595 }, y0: 0.3, front: 1.36, parapet: 1.05, walks: [{ after: 24, w: 1.5 }], seat: SEAT.concrete,
      back: BACK.arcade, bay: 4.82, arcade: { bay: 4.82, w: 3.3, under: 1.55, lawn: 3.1, gap: [147.6, 215.9], rail: true, tall: 238 }, under: { x: [153.7, 209.5], y: 11.05 },
      // (the high wall of the photographs stands only between the two towers, `southWall25`)
      aisle: 12.2, aisles: SOUTH_AISLES, mark: [190.14, 109.88], voms: { row: 24, rows: 7, w: 2.3, rake: true, over: 1.0, door: 2.12, at: SOUTH_AISLES },
      // (the towers stand in its last rows; the stair from the east stand's cross-aisle; from 1947 the passage to the west ramp: 1952)
      cuts: [{ ring: [[147, 131.6], [153.6, 131.6], [153.6, 138], [147, 138]] }, { ring: [[209.6, 131.6], [216.2, 131.6], [216.2, 138], [209.6, 138]] },
        { ring: [[233.05, 77.9], [238.75, 77.9], [238.75, 79.5], [233.05, 79.5]] }, { y: 1947, ring: [[100, 77.3], [124.6, 77.8], [124.6, 80.9], [100, 80.4]] }] },
    // the wall behind its top row from tower to tower, 22 panels between flat pilasters under a coping (photographs of 1926, 1929 and
    // 1936; its top 15.3 to 15.6 m over the field in 1957 and 1985), and the raking walls that part this middle from the ends
    { id: 'southWall25', kind: 'southwall', on: 'south25', y: 1925, g: 1985.95, how: 'counted', src: ['alum1929', 'bp1927-p12a', 'bp1927-p12b', 'bp1937-p78a'], x: [153.3, 209.9], top: 15.45, rakes: RAKES },
    // the North Avenue front of the horseshoe (1925): a straight stuccoed wall of round-arched
    // gateways between two Mission-gabled towers (the alumni office in the east one). Plan from
    // the 1949 aerial (the west tower 147..153 x 134..138; the east one, see `towerE25`); the heights
    // counted off the 1925 photograph of the entrance (a gate 3.7 m wide, the parapet about
    // 8.5 m, the towers a third higher); eleven gateways. The curved gable profile follows al25.
    // It went with the south stand (the end of the front itself is not recorded)
    { id: 'front25', kind: 'wall', y: 1925, g: 1985.95, how: 'measured', src: ['a49', 'al25'], line: [[153.4, 136.4], [209.8, 136.4]], ground: true,
      w: 0.5, h: 8.5, look: BACK.gates, bay: 4.5 },
// (still up on a photograph published in 1959)
// its boards on the photograph of 20 July 1955: GATE 7 to 11 from east to west over every second pier, TICKETS on both towers
    { id: 'signs55', kind: 'signs', y: 1955, g: 1960, how: 'counted', src: ['gsu-lane-11326', 'gsu-ajc-12004'],
      at: [...[7, 8, 9, 10, 11].map((n, i) => ['GATE ' + n, [199.71, 189.26, 178.86, 168.31, 158.0][i], 137, null, 1.5, 0.5, 0]), ['TICKETS', 215.4, 137.4, null, 0.7, 2.4, 0, true], ['TICKETS', 147.35, 137.05, null, 0.7, 2.4, 0, true]] },
    { id: 'frontName55', kind: 'frontname', y: 1955, g: 1957, how: 'counted', src: ['gsu-lane-11326', 'gsu-ajc-12004'] },
    { id: 'frontRain55', kind: 'frontrain', y: 1955, g: 1985.95, how: 'counted', src: ['gsu-ajc-12004', 'alum1960-gates'] },
    { id: 'pavementFence25', kind: 'pavefence', y: 1925, g: 1931, how: 'measured', src: ['al25', 'bp1926-p21e', 'bp1930-p78a'] },
    { id: 'towerW25', kind: 'wall', y: 1925, g: 1985.95, how: 'measured', src: ['a49', 'al25'], line: [[147, 131.7], [153.6, 131.7]], ground: true, w: 5.2, h: 11.5, look: BACK.stucco, bay: 6 },
    { id: 'towerE25', kind: 'wall', y: 1925, g: 1985.95, how: 'measured', src: ['a49', 'al25'], line: [[209.6, 131.7], [216.2, 131.7]], ground: true, w: 5.6, h: 11.5, look: BACK.stucco, bay: 6.5 },
    // (the middle of the east tower, through the cameras fitted to the stands: x 213.7 in 1952, 212.7 in 1957, 212.7 in October 1985, 213 on
    // the vertical of 1968; one camera of 1 December 1945 had it at 216.1, where it was drawn until 28 December 2026)
    // the cinder track (on the drawing of the grounds published in 1915, in use in 1916), until the field was moved in 1946-47
    // (its place is not measured: the inner edge of the oval of 1949, 1.5 m to the west with the field; the outer
    // edge where the stands of 1924-25 have their feet, which have not moved)
    { id: 'track25', kind: 'track', y: 1915, g: 1947, how: 'placed', inner: shiftX(TRACK49.inner, -1.5), outer: TRACK49.outer },

    // ------------------------------------------------ the west stand of 1947 (it still stands)
    // 25 rows, the cross-aisle, 12 steeper rows with the five vomitories (hsr: the lower two thirds at a
    // lower slope than the upper third), a walk along the top and over it a press level on cantilevered
    // beams with a flat roof (the photographers' deck); ten sections; a tight round ramp at each end;
    // three light masts on the roof (bp52). Plan from the aerials of 1949 and 1952: z -50 to 77.8, the seats to
    // x 120, the mouths 116-120 at z -37, -13.5, 11.5 and 35, the gallery 106-115.6. Heights from the
    // survey of 2018: the first row 1 m above the field, 0.41 m a metre to the cross-aisle (x 120),
    // 0.52 above it, seen up to x 111 at 13.9 m, where the deck of 1967 covers it. The same stand to
    // this day (it was not rebuilt). Its benches are as bright as the decks' in the county's photograph of
    // 2000 (tan in a photograph of 1985; the change is not recorded), and the survey has its south end at
    // z 77.5
    // (as pale as the east stand's in 1957 and mid grey in 1952; dark planks between pale aisles from the photographs of 1967 on, when the
    // seats were new, to 1981; tan in 1985)
    ...[[1947, 1967, SEAT.concrete, 77.8], [1967, 1985, SEAT.dark, 77.8], [1985, 2000, SEAT.concrete, 77.8], [2000, undefined, SEAT.aluminium, 77.5]].map(([y, g, seat, south]) => ({
      id: y < 1985 ? 'west47' : y === 1985 ? 'west47 b' : 'west03', kind: 'stand', y, g, how: 'measured', src: ['a49', 'lidar', 'fulton', 'bp52', 'hsr'], line: [[XW, -50], [XW, south]],
      rows: 37, tread: 0.76, riser: 0.32, steeper: { from: 25, riser: 0.4 }, y0: 0.1, front: 0.6, walks: [{ after: 25, w: 1.3 }], topWalk: 2.6, seat, back: BACK.dark, endBack: BACK.wall, bay: 4.8, back47: { over: 2.3, painted: y === 2000 },
      // (ten aisles 11.7 m apart, eleven sections; the five mouths 3 m wide and 5 m deep on the cross-aisle
      // at the first, third, fifth, seventh and ninth aisle: the county's photograph of 2018, to 0.3 m)
      aisle: 11.7, aisles: alongZ(XW, [-37.8, -26.1, -14.4, -2.7, 9, 20.7, 32.4, 44.1, 55.8, 67.5]),
      voms: { row: 25, rows: 6, at: alongZ(XW, [-37.8, -14.4, 9, 32.4, 55.8]) },
      // (a pale wall climbs with the rows at each end: both on the aerial photograph published in 1952, the south's in October 1985,
      // both about 2018. About a metre high beside the people of 2018, and white by then)
      rakes: [{ at: [XW, -50], paint: 2007 }, { at: [XW, south], paint: 2007 }],
      through: ['press47'] })),
    { id: 'press47', kind: 'box', make: 'gallery47', to: 0.942, on: 'west47', y: 1947, g: 1966.9, how: 'measured', src: ['a49', 'bp52', 'alum1958-crowd-b'], o0: 25, w: 9.6, y0: 16, h: 4.2, bay: 5 },
    // a second deck on its roof, over the middle of the stand: not there in the winter of 1951-52,
    // there in the season of 1956 (its length off the photograph of 1958)
    { id: 'pressdeck56', kind: 'box', make: 'platform56', on: 'west47', y: 1956, g: 1966.9, how: 'placed', src: ['alum1958-crowd-b'], from: 0.448, to: 0.641, o0: 27.8, w: 5, y0: 20.2, h: 2.8, bay: 3.5 },
    // (north: a capsule x 101.3 to 106.7, z -71.5 to -52, on the county's photograph of 2000, to 1.5 m)
    { id: 'rampN47', kind: 'ramp', on: 'west47', y: 1947, how: 'measured', src: ['a49', 'fulton'], at: [104, -62], w: 5.4, len: 19.5, top: 13 },
// (south: with a second flight up to the press gallery, 10 m wide in all, until the deck of 1967; one hairpin since: the prints of
    // 5 December 1966 and 19 June 1967)
    ...[[1947, 1967, 103, 10], [1967, undefined, 104, 5.4]].map(([y, g, x, w]) => ({ id: 'rampS' + (y - 1900), kind: 'ramp', on: 'west47', y, g, how: 'measured', src: ['a49', 'hsr'], at: [x, 89], w, len: 18 })),
    // the drive behind the stand: jointed concrete slabs (prints of 1949-51 and 1966, photographs of 2020; under the deck
    // between 1967 and 2020 not seen)
    { id: 'drive47', kind: 'strip', slab: true, y: 1949, how: 'measured', src: ['gta-va195f', 'gta-va486', 'hsr'], ring: [[92.5, -74], [109, -74], [109, 99], [92.5, 99]] },
    // the boards hung under the walk: SEC. 1 at the north to SEC. 10-11 at the south, PRESS GATE at each end (5 December 1966, 19
    // June 1967; not seen after)
    { id: 'signs66', kind: 'signs', y: 1966, g: 1968, how: 'counted', src: ['gta-va486', 'gta-va493'],
      at: [['PRESS GATE', 106.6, -48, 12.9, 2, 0.6, 0], ...['SEC. 1', 'SEC. 2', 'SEC. 3', 'SEC. 4', 'SEC. 5', 'SEC. 6', 'SEC. 7', 'SEC. 8', 'SEC. 9', 'SEC. 10-11'].map((t, i) => [t, 106.6, -42 + i * 12.6, 12.9, 1.5, 0.5, 0]), ['PRESS GATE', 106.6, 77, 12.9, 2, 0.6, 0]] },
    // GATE 12, PHOTOGRAPHERS, PRESS under the walk at the north end, on the colour photograph of 1947
    { id: 'signs47', kind: 'signs', y: 1947, g: 1948, how: 'placed', src: ['1947 colour'], at: [['GATE 12', 106.4, -51, 11.9, 1.9, 0.5, 180], ['PHOTOGRAPHERS', 106.4, -51, 11.45, 1.9, 0.3, 180], ['PRESS', 106.4, -51, 11.1, 1.9, 0.3, 180]] },
    // the drive's gate at Third Street and the block wall beside it (5 December 1966, 24 April 1967; where across the drive is by eye)
    { id: 'drivegate66', kind: 'mid', make: 'driveGate', y: 1966, g: 1968, how: 'placed', src: ['5 December 1966'] },
    // the sprint straight: the track's west side carried on north to Third Street (a49): read at x 142 to 150, a metre
    // and a half off the straight it continues (140.5 to 147.5, read to half a metre), so drawn on that
    { id: 'chute47', kind: 'strip', y: 1947, g: 1958, how: 'measured', src: ['a49'], ring: [[140.5, -131], [147.5, -131], [147.5, -31], [140.5, -31]] },
    // (their places and size through the camera of the oblique photograph of 1949-51, fits/gta-va195j.json: x 107,
    // z 58, 20.5 and -17 to 2 m; the shaft 11.8 m above the gallery's roof at 21.2 m, the top at 36.7 m)
    { id: 'masts47', kind: 'lights', style: 'pylon', y: 1947, g: 1966.9, how: 'measured', src: ['bp52', 'gta-va195j'], at: [[107, 58, 11.8, 21.2], [107, 20.5, 11.8, 21.2], [107, -17, 11.8, 21.2]] },
    // the quarter-mile track with concrete kerbs, laid 1946-47; from 1971 with a dark surface and white
    // lanes, as on the colour photograph of 11 October 1985, the last sight of it (yb/1985)
    { id: 'track71', kind: 'track', lanes: 6, straight: [140.55, -48], y: 1971, g: 1985.95, how: 'measured', src: ['a49', 'cm_35aebadba191', 'oct85'], ...TRACK49 },   // (the straight: as far north as that photographer stood)
    // the fence between the field and the track: a low rail in the pictures of 1956 to 1964, wire in 1969-85
    // (chain-link with number boards on a game photograph of 1962-66, the east deck up and the west stand one tier: by 1966)
    { id: 'fence56', kind: 'fence', y: 1956, g: 1960, how: 'counted', src: ['alum1958-crowd-a'], ...TRACK49, h: 1, board: true },
    { id: 'fence69', kind: 'fence', y: 1960, g: 1985, how: 'counted', src: ['gsu-ajc-14085', 'bp1961'], ...TRACK49, h: 1.2 },
    // (its posts and rails near black on the photograph of October 1985, pale in 1961; when they were painted is not known)
    { id: 'fence85', kind: 'fence', dark: true, y: 1985, g: 1985.95, how: 'counted', src: ['cm_35aebadba191', 'oct85'], ...TRACK49, h: 1.2 },
    // (section numbers on the wire and plank benches: autumn 1960, a game of 1962-66, 12 November 1967)
    { id: 'numbers60', kind: 'mid', make: 'fenceBoards', y: 1960, g: 1968, how: 'measured', src: ['bp1961', 'gsu-ajc-14059'], ...TRACK49, at: [['12', 158.1, 73], ['13', 163.5, 83.5], ['14', 169.6, 89.8], ['15', 181.6, 95.8], ['29', 208.3, -7.1], ['30', 208.7, -16.4]] },
    // the tall flagpole inside the south-east curve (1958, 1964, 1985): its place is by eye
    // (its height on the vertical photograph of 22 November 1968, fits/gta-va200a.json: a shadow of 44.5 m at noon; its foot there and,
    // 1.6 m farther east and followed, on that of October 1985)
    { id: 'flag58', kind: 'flagpole', y: 1958, g: 1985.95, how: 'measured', src: ['alum1958-crowd-a', 'cm_35aebadba191', 'gta-va200a'], at: [201.3, 97.5], h: 32.3 },
    // the scoreboards of the south stand: a dark board with a raised centre by autumn 1958, seen to about
    // 1973, and the one of 1982 with a white and a red panel and the loudspeakers on top (yb/1985).
    // Nobody's advertising is drawn. Sizes scaled off the photographs, about 1 m either way
    // (the board of 1958 stands clear above the high wall behind it; the one of 1982 is measured through the camera of October 1985,
    // fits/oct85-south-stand.json: x 169.0 to 189.7, 14.8 to 20.4 m over the field, its four posts and the loudspeakers' frame too)
    { id: 'board58', kind: 'mid', make: 'board58', y: 1958, g: 1982, how: 'measured', src: ['alum1958-crowd-a', 'bp1961', 'bp1979'], at: [181, 135.4], w: 11.5, h: 5, on: 'south25', y0: 16.5, up: 3.2, leg: 5 },
    { id: 'board82', kind: 'mid', make: 'board82', y: 1982, g: 1985.95, how: 'counted', src: ['cm_35aebadba191', 'bp1984'], at: [179.35, 134.4], w: 20.7, h: 5.6, on: 'south25', y0: 14.8, up: 3.5 },
    // (what else that photograph has on the wall and the towers, drawn for its year only; the station's name on the two boards is left off)
    { id: 'wall85', kind: 'mid', make: 'wall85', y: 1985, g: 1985.95, how: 'measured', src: ['cm_35aebadba191', 'oct85'], at: [['15', 160.6, 13.05], ['16', 180.7, 13.05], ['17', 201.4, 13.05]], towers: [[212.9, 0], [150.3, 0]] },
    // (and the wall before the west stand's first rows: sage green, 1.8 m high, two rows of small dark openings, a pale kerb along its foot)
    { id: 'westwall85', kind: 'mid', make: 'westWall85', y: 1985, g: 1985.95, how: 'measured', src: ['cm_35aebadba191', 'oct85'], x: XW, z: [-50, 77.8], high: [29.6, 19.6, 9.8, 0.1, -9.6, -19.3], low: [12.1, 8.1, 4.2, -0.1, -3.8, -6.8, -11, -14.9, -19, -22.6] },
    // the press box on the east stand's rim (1932, 1936, 1938, 1945; last noted 1951)
    // (12 to 13 m long and 6 to 7 m across its eaves, its middle at x 243.5, z 35, on the oblique of 1949-51; a gabled
    // roof there, which is not drawn; 4.7 m deep on the high view of about 1932; still on a commencement print of 1950-55)
    // (already there on 14 November 1925; a gabled shingle roof with its ridge along the stand, a plain front on the top rows, a band of openings
    // 1.2 m high in four lights: bp1927-p12a, p13a, bp1931-p83a, bp1934-p19a)
    // (through the camera of the high view of 1932, fits/bp1933-high-view.json: its whitewashed front from z 31.7 to 43.1 at x 243.2,
    // the wall 10.2 to 12.45 m over the field, the opening to 13.6, the ridge about 15.2; its roof lies there in 1952 too)
    { id: 'pressE32', kind: 'hut', y: 1925, g: 1956, how: 'measured', src: ['gta-021347', 'bp1927-p12a', 'bp1933', '1945 aerial', 'gta-va195j'], at: [245.5, 37.4], w: 4.7, len: 11.4, y0: 10.35, h: 3.3, ridge: 5, gable: true },
    // five rows of open benches on the track along the west stand's wall, in view from its south end to about z -25 on the print of 25 July 1967; no other year shows them
    { id: 'footRows67', kind: 'stand', y: 1967, g: 1968, how: 'counted', src: ['gta-va494'], line: [[144.2, -25], [144.2, 78]], centre: [180.5, 24.7],
      rows: 5, tread: 0.72, riser: 0.2, y0: 0.05, front: 0, topWalk: 0, parapet: 0, seat: SEAT.dark, back: BACK.boards, bay: 2.4, aisle: 40, plan: false },
    // (its kerb, white on the aerial of 1952 all round the inner edge; its width by eye)
    { id: 'track47', kind: 'track', kerb: 0.22, y: 1947, g: 1971, how: 'measured', src: ['a49'], ...TRACK49 },
    // steel floodlight towers behind the east stand: three (their shadows on bp52, all three on the aerial
    // of 1957, two on bp61; taken down for the deck). Their height is not measured
    // (three lattice towers stand behind the full east stand on a photograph the library dates 1947: Lane Brothers 1909
    // at Georgia State; their form on a commencement print of 1950-55)
    { id: 'towers50', kind: 'lights', y: 1947, g: 1962, how: 'measured', src: ['bp52', 'bp61', 'bp1957'], at: [[244, -16, 20.6, 11.4], [244, 22.7, 20.6, 11.4], [244, 57.1, 20.6, 11.4]] },
    // (in the stand's top rows, not on the pavement; the top 32 m above the field: z -16, 26.5 and 59 to 2 m on the oblique of 1949-51,
    // z 22.7 and 57.1 on the photograph of 1961)

    // ------------------------------------------------ 1958-1967: the north stand and the decks
    // the permanent north stand of 1958, over the track's north curve (bp74: a straight stand up to the
    // gymnasium's wall). Its plan off the county's photograph of 2000: the front 48 m wide (x 157.2 to
    // 205.5, z -38.8), the sides straight for ten rows, then splayed out to x 150.2 and 214.4 and straight
    // again to the back at z -64.3; an aisle at each end of the front block and at x 174.5 and 189.7; four
    // stair mouths 1.7 m wide at z -58.5 to -53.6, just outside those aisles, at x 156.6, 172.8, 191.9 and
    // 207.8 (four sections and four mouths in a note of 1962 too). Rows are not counted: as many 30 in treads as that depth holds; the rise is not recorded.
    // Dark plank benches (a photograph of 1969; bright
    // by 2000, the change not recorded). A steel stand that reached over the track (Alumnus 1958; still
    // over it in 1980): the curve passes under its upper rows, so from the eleventh row up it is drawn
    // as a deck on its frame, open beneath
    // Through the camera of a game photograph of 1962-66 (fits/gsu-ajc-14085.json, 4 px) the aisles are at x 157, 173,
    // 188.6 and 204.5 and the back corners at 148.8 and 212.4: 1 to 1.5 m west of the reading off the county's
    // photograph, on which a stand leans. Behind its top a scoreboard on steel posts, centred on the gymnasium's
    // south block at x 177.5, z -64.5: 12.2 m wide, 15 to 19.5 m above the field, a raised centre to 20.7 m (the
    // same fit and the vertical of 22 November 1968 agree to 1.3 m). The year of the game is not found. Still there on the
    // aerials published in 1974 and 1982 (autumn 1981); when it went is not known
    { id: 'boardN66', kind: 'mid', make: 'board58', north: true, y: 1966, g: 1982, how: 'measured', src: ['gsu-ajc-14085', 'gta-va200a', 'bp1974', 'bp1982'], at: [177.5, -64.5], w: 12.2, h: 5.6, y0: 15, up: 1 },
    // (a panel on the gymnasium's south wall before it: 4.25 by 4.4 m, its top 1.2 m above the parapet, on the Lane
    // Brothers photograph of 1947 and a commencement print of 1950-55; scaled on the wall, not through a camera)
    { id: 'poolfront39', kind: 'mid', make: 'poolFront', y: 1939, g: 1995, how: 'measured', src: ['gsu-lane-13387'] },
    { id: 'boardGym39', kind: 'mid', make: 'poolBoard', first: true, y: 1939, g: 1947, how: 'measured', src: ['gta-67651', 'gta-67579', 'gsu-lane-1685'] },
    { id: 'boardGym47', kind: 'mid', make: 'poolBoard', y: 1947, g: 1956, how: 'measured', src: ['gsu-lane-1856', 'gta-va1156', 'gsu-lane-13387'] },
    { id: 'north58f', kind: 'stand', y: 1958, g: 2001, how: 'measured', src: ['fulton', 'bp74'], line: [[157, -38.8], [204.5, -38.8]], centre: [180.5, 24.7],
      rows: 10, tread: 0.76, riser: 0.4, y0: 0.5, front: 1.2, topWalk: 0, parapet: 0, seat: SEAT.dark, back: BACK.steel, bay: 6, aisles: alongX(-38.8, [173, 188.6]), plan: false },
    { id: 'north58', kind: 'stand', deck: true, frame: NFRAME, y: 1958, g: 2001, how: 'measured', src: ['fulton', 'bp74'], line: [[157, -46.4], [204.5, -46.4]], centre: [180.5, 24.7],
      rows: 23, tread: 0.76, riser: 0.4, y0: 5.69, front: 0.01, seat: SEAT.dark, back: BACK.steel, bay: 6, aisles: alongX(-46.4, [173, 188.6]),
      voms: { row: 9, rows: 6, w: 1.8, at: alongX(-46.4, [171.1, 190.4]) } },
    ...[[157, 148.8, 'W', 155.5], [204.5, 212.4, 'E', 206]].flatMap(([x, out, side, mouth]) => [
      { id: 'north58splay' + side, kind: 'stand', y: 1958, g: 2001, how: 'measured', src: ['fulton'], line: side === 'W' ? [[x - 0.1, -46.4], [x, -46.4]] : [[x, -46.4], [x + 0.1, -46.4]],
        skew: side === 'W' ? [Math.abs(out - x) / 6.08, 0] : [0, Math.abs(out - x) / 6.08], centre: [180.5, 24.7],
        deck: true, frame: NFRAME, rows: 8, tread: 0.76, riser: 0.4, y0: 5.69, front: 0.01, topWalk: 0, parapet: 0, seat: SEAT.dark, back: BACK.steel, bay: 6, aisle: 60, plan: false },
      { id: 'north58wing' + side, kind: 'stand', y: 1958, g: 2001, how: 'measured', src: ['fulton'], line: [[Math.min(x, out), -52.48], [Math.max(x, out), -52.48]], centre: [180.5, 24.7],
        deck: true, frame: NFRAME, rows: 15, tread: 0.76, riser: 0.4, y0: 8.89, front: 0.01, seat: SEAT.dark, back: BACK.steel, bay: 6, aisle: 60,
        voms: { row: 1, rows: 6, w: 1.6, at: alongX(-52.48, [mouth]) } }]),
    // a sign on about six white posts behind the top centre, 2.5 m above the rear edge: x 175.6 to 187.8, 1.1 m high,
    // on a slide of September 1995 (red and white), a dark box there on 27 June 1990, still on the county's photograph of 2000
    { id: 'boardN90', kind: 'board', north: true, y: 1990, g: 2001, how: 'measured', src: ['gta-vaua316-1166', 'gsu-ajc-5253', 'fulton'], at: [181.7, -65], w: 12.2, h: 1.1, on: 'north58', up: 2.5 },
    // the steel upper deck over the east stand, 1962: it still stands, so its size is the survey's of
    // 2018: the front edge at x 230.9, the first row 12.1 m above the field, 0.655 m a metre up to
    // 24.9 m at x 251, from z -48.5 to 78.5. Thirty rows and eight sections (hsr)
    // (its benches are dark planks on the photographs of 1967, 1968 and 1970; when they became aluminium is not recorded: shown so from 1986, the year the lower stand's had)
    ...[[1962, 1986, SEAT.dark], [1986, 2003, SEAT.aluminium], [2003, undefined, SEAT.aluminium]].map(([y, g, seat]) => ({ id: { 1962: 'east62', 1986: 'east62 b', 2003: 'east62 c' }[y], kind: 'stand', deck: true, y, g, how: 'measured', src: ['lidar', 'hsr', 'bp74'], line: [[230.9, 78.5], [230.9, -48.5]],
      rows: 30, tread: 0.67, riser: 0.433, y0: 10.45, front: 1.1, ...(y === 2003 && { fascia: 0.4 }), seat, back: BACK.steel, bay: 4.885, aisle: 15.875, frame: { cols: [y === 2003 ? 0.25 : 0.13, 0.33, 0.53, 0.73], clear: 11.6, ...(y === 2003 && { from: 0.06 }), ...(y === 1962 && { tone: 0x8f9290, every: 3 }) },
      // (four rows of columns, the rear one on the arcade's line with one to every arch: 26 bays; the other three rows' places are not recorded;
      // since the club of 2003 none stands before its glass: photographs of 2016 and 2018)
      // (eight mouths, an aisle through each, not evenly spaced: 14.6, 14.6, 19.6, 13.8, 19.6, 14.6, 14.6 m apart on
      // the county's photographs of 2000, 2010 and 2022 alike; that of 2018 is joined across the deck. Where the whole
      // set lies is good to 1.5 m: a deck 20 m up leans on a photograph)
      aisles: alongZ(230.9, [-40.1, -25.6, -11, 8.6, 22.4, 42, 56.6, 71.1]), voms: { rail: true, row: 10, rows: 6, at: alongZ(230.9, [-40.1, -25.6, -11, 8.6, 22.4, 42, 56.6, 71.1]) },
      cuts: [[1963, 1974, [-22, 19.7, 60]], [1974, undefined, [-20, 23, 57]]].flatMap(([y0, g0, zs]) => zs.flatMap((z) => [-2.45, 2.45].map((d) => ({ plain: true, y: y0, g: g0, ring: around(250.4, z + d, 0.9, 0.7) })))) })),   // (the lamp racks' front legs)
    // the deck's edges, and the two steel walkways to it (midcentury.js): neither's first or last year is recorded, so each is
    // shown from its first picture (autumn 1960; 1963) to its last (autumn 1981; the north-east one's second leg published in 1977)
    { id: 'edgesEast62', kind: 'mid', make: 'deckEast', on: 'east62', y: 1962, g: 1986, how: 'measured', src: ['gsu-ajc-14059', 'bp1974'] },
    { id: 'walkNE60', kind: 'mid', make: 'walkNE', y: 1960, g: 1978, how: 'measured', src: ['bp1961', 'bp1964', 'bp1974', 'bp1977', 'gsu-ajc-14059'] },
    { id: 'walkNE78', kind: 'mid', make: 'walkNE', short: true, y: 1978, g: 1982, how: 'measured', src: ['bp1982'] },
    { id: 'walkSE63', kind: 'mid', make: 'walkSE', y: 1963, g: 1982, how: 'measured', src: ['bp1964', 'bp1974', 'bp1982'] },
    // (the boards' piers counted on photographs of 1966 and 1968: 26 three piers south of 27; which pier 27 is on is by eye)
    { id: 'gates66', kind: 'mid', make: 'techwoodBoards', on: 'east24', y: 1966, g: 1969, how: 'placed', src: ['bp1966', 'bp1968'], gates: [['GATE 25', 14], ['GATE 26', 20], ['GATE 27', 23]], fence: [18, 23] },
    // its lamp racks along the deck's rear top (bp74: "along the rear top of both upper decks";
    // three in view): the 2018 survey has three banks 12 m long at x 251, z -20, 23 and 57; the
    // county's photographs from 2006 their shadows on Techwood Drive (2000-2005 too coarse there).
    // That these are the racks of 1962 is not shown: placed from 1963 by bp74 (guidebook 4.23.1)
    // Their form on a game photograph of 1962-66 (the deck up, the west stand still one tier: AJC negative 14020 at
    // Georgia State) and the vertical of 22 November 1968: an open braced trestle on the rear rail, a platform,
    // two rows of about ten large floodlights, a ladder; narrow white frames from Techwood Drive in 2013. The top
    // is the survey's (33.2 m above the field). Rows and lamps after 1968 are not resolved on any picture.
    // (about 1963 they stood a little otherwise: two photographs through their cameras, to 2 m. By 1974 where the survey has them; the change is not dated)
    { id: 'racks63', kind: 'lights', style: 'trestle', y: 1963, g: 1974, how: 'measured', src: ['bp1964', 'gsu-ajc-14059'], lamps: [10, 2], at: [[250.4, -22, 5.8, 24.4], [250.4, 19.7, 5.8, 24.4], [250.4, 60, 5.8, 24.4]] },
    // (white on the photographs of 2007, 2013 and 2016; when they were painted is not recorded)
    ...[[1974, 2007], [2007, undefined, 'white']].map(([y, g, paint]) => ({ id: y === 1974 ? 'racks62' : 'racks62 b', kind: 'lights', style: 'trestle', y, g, paint, how: 'measured', src: ['bp74', 'lidar', 'fulton', 'cm_d47f1756fe9b'], lamps: [paint ? 12 : 10, 2],
      at: [[250.4, -20.0, 5.8, 24.4], [250.4, 23.0, 5.8, 24.4], [250.4, 57.0, 5.8, 24.4]] })),
    // the west upper deck of 1967 (twelve bays, seven vomitories: hsr), over Fowler Street: it still
    // stands, so its size is the survey's of 2018: the front edge at x 107.3, the first row 23.9 m above
    // the field, 0.6 m a metre up to 34 m at x 91, a walk behind to x 86, from z -51 to 84.5. Its rows
    // are not recorded: 26 fit the 7,339 seats it added and that depth, at a 24 in tread
    // (its benches are dark planks on the photographs of 1967, 1968 and 1970; when they became aluminium is not recorded: shown so from 1986, the year the lower stand's had)
    ...[[1967, 1986, SEAT.dark], [1986, undefined, SEAT.aluminium]].map(([y, g, seat]) => ({ id: y === 1967 ? 'west67' : 'west67 b', kind: 'stand', deck: true, y, g, how: 'measured', src: ['lidar', 'hsr'], line: [[107.3, -51], [107.3, 84.5]],
      rows: 26, tread: 0.62, riser: 0.37, y0: 22.4, front: 1.1, topWalk: 3, seat, back: BACK.steel, bay: 11.29, frame: { cols: [0.29, 0.75], clear: 16.4, ...(y === 1967 && { tone: 0x7d807f, rail: false }) }, aisle: 19,
      // (seven mouths 19 m apart, an aisle through each: the county's photographs of 2010 and 2022 for the spacing.
      // Their place along the deck from two photographs taken from the ground, which do not lean as an aerial does:
      // the camera of the AJC's print of 26 August 1989 solved on the stand (fits/gsu-ajc-9736.json: 7 px with the
      // south mouth at z 71.5, 22 px at 73.5), and the front view of 25 July 1967, where the south mouth is 0.69 of
      // a spacing from the deck's south end)
      aisles: alongZ(107.3, [-42.5, -23.5, -4.5, 14.5, 33.5, 52.5, 71.5]), // (at the deck's front edge on the front view of 25 July 1967 and the slide of September 1995)
      voms: { rail: true, row: 2, rows: 6, at: alongZ(107.3, [-42.5, -23.5, -4.5, 14.5, 33.5, 52.5, 71.5]) } })),
    { id: 'panelsWest67', kind: 'mid', make: 'deckWest', on: 'west67', y: 1967, g: 1986, how: 'measured', src: ['28 August 1967', 'gsu-ajc-28108'] },
    // the press level of 1967 "between the present lower West Stands and the new double-deck" (Alumnus
    // 1966), and the 32 suites and new press level ready for the 1992 season (audit/e): on the
    // walk behind the stand's top row, the upper level set back: the survey steps up there from 14 m at
    // x 111 to 16 and 18 m before the deck's edge at 107. Their depth is not recorded
    // (a slide of September 1995 through a rough camera, to 0.7 m: glazing 15.3 to 18 m over a white wall, and 18.4 to
    // 21.6 m, up to the deck)
    ...[1.4, 4.5].flatMap((up) => [[1992, 2000, 'west47'], [2000, undefined, 'west03']].map(([y, g, on]) => ({ id: (y === 1992 ? 'suites92' : 'suites03') + (up > 2 ? 'b' : 'a'), kind: 'box', on, y, g, how: 'placed', src: ['hsr', 'lidar'], o0: up > 2 ? 31.3 : 29.7, w: 4, up, h: up > 2 ? 3.2 : 2.7, bay: 2.4 }))),
    // Measured through the camera of the AJC's print of 26 August 1989 (fits/gsu-ajc-9736.json, good to 1 m): a
    // press box slung at the deck's front edge from z 1 to 45, 21.7 to 25 m above the field, a band of windows over
    // a white band lettered WELCOME TO BOBBY DODD STADIUM AT HISTORIC GRANT FIELD; a
    // floor's white edge the whole length at 17.5 to 18.7 m; behind the stand's top row a white wall from z 8 to
    // 34.5 only, open floors either side. The slung box is on the front view of 25 July 1967 too.
    { id: 'press67', kind: 'box', on: 'west47', y: 1967, g: 1992, how: 'measured', src: ['hsr', 'gsu-ajc-9736'], from: 0.455, to: 0.663, o0: 29.7, w: 4, h: 2.6, bay: 2.4 },
    { id: 'pressbox67', kind: 'box', make: 'slim67', on: 'west47', y: 1967, g: 1986, how: 'measured', src: ['bp1974', 'bp1982', 'gta-va494'], from: 0.4, to: 0.745, o0: 31.3, w: 4, y0: 21.5, h: 2.5, bay: 2.4 },
    // (a thin roof, a dark band and a sill on the aerials to 1981; the deep lettered box is on the print of 1989: the year between is not known)
    { id: 'pressbox86', kind: 'box', style: 'slung', on: 'west47', y: 1986, g: 1992, how: 'measured', src: ['gsu-ajc-9736'], from: 0.4, to: 0.745, o0: 31.3, w: 4, out: 1.95, y0: 21.7, h: 3.3, bay: 2.4 },
    // (still there on a photograph of 2007 through its camera, fits/cm0584-2007.json: the white box z -1.7 to 46.3,
    // 21.4 to 24.8 m, the same one; later photographs were not measured, and no end is recorded)
    { id: 'pressbox92', kind: 'box', style: 'slung', on: 'west47', y: 1992, g: 2000, how: 'measured', src: ['cm_058476e73c9f'], from: 0.4, to: 0.745, o0: 31.3, w: 4, out: 1.95, y0: 21.4, h: 3.4, bay: 2.4 },
    { id: 'pressbox00', kind: 'box', style: 'slung', on: 'west03', y: 2000, how: 'measured', src: ['cm_058476e73c9f'], from: 0.4, to: 0.745, o0: 31.3, w: 4, out: 1.95, y0: 21.4, h: 3.4, bay: 2.4 },
    // the upper floor's edge, painted navy the whole length on the photograph of 2007 (18.3 to 19.2 m by the box above it)
    { id: 'pressband07', kind: 'box', style: 'band', on: 'west03', y: 2007, how: 'measured', src: ['cm_058476e73c9f'], o0: 29.5, w: 0.3, y0: 18.3, h: 0.9, bay: 9 },
    { id: 'pressfloor67', kind: 'wall', plan: false, y: 1967, g: 1992, how: 'measured', src: ['gsu-ajc-9736'], line: [[109.3, -50], [109.3, 84]], w: 5, y0: 18, h: 19.2 },
    // (18 to 19.2 m, and a second edge at 15.7 to 16.8 m, through the camera of 25 July 1967)
    { id: 'pressfloor67b', kind: 'wall', plan: false, y: 1967, g: 1992, how: 'measured', src: ['gta-va494'], line: [[110.3, -50], [110.3, 84]], w: 5, y0: 15.7, h: 16.8 },
    // (behind those floors it is dark the length of the stand on the prints of 1967 and 1989, and nothing beyond shows through: a dark back wall, its place across not seen)
    { id: 'pressback67', kind: 'wall', plan: false, y: 1967, g: 1992, how: 'placed', src: ['gta-va494', 'gsu-ajc-9736'], line: [[105.6, -50], [105.6, 84]], w: 0.3, y0: 13.9, h: 22.7, look: BACK.dark, bay: 7.9 },
    // its three lamp gantries behind the deck's top row: on every county photograph from 2000 to
    // 2022 (white lattice frames and their shadows) where the 2018 survey has them, 12 m long, their
    // lamps' top at y 28.8, standing on the top rows (guidebook 4.23.1); hsr counts three in 1967
    // Their form on the progress prints of 25 July and 28 August 1967 (Georgia Tech Archives) and the colour print
    // of 26 August 1989 (AJC at Georgia State): a braced frame over the top rows, raked to the field, a lamp frame
    // 12 m wide leaning forward, three catwalks behind. Three tiers of about thirteen lamps in 1969 and 1989; a
    // denser white bank on the photograph of 2007 (the lighting was replaced in 1998: hsr), four full rows of lamps and part of a fifth through the camera of that photograph;
    // LED fixtures in two rows round the frame's top on the photograph of 2025 (fitted 2020: hsr).
    // (their form and size through the camera of the front view of 25 July 1967, fits/gta-va494.json, good to 0.3 m:
    // the lamp frame's foot 41.1 m and top 46 m above the field, 11.4 m wide, on posts at the tips of two girders that
    // rise 2.8 m in 8.1 m from the rim. Six rows of lamps on a slide of September 1995, three on 26 August 1989: the
    // year between is not recorded)
    { id: 'gantries67', kind: 'lights', style: 'gantry', y: 1967, g: 1995, how: 'measured', src: ['hsr', 'lidar', 'fulton', 'gta-va494', 'gsu-ajc-9736'], lamps: [13, 3],
      at: [[96.5, -18.0, 6.8, 34.3], [96.5, 20.5, 6.8, 34.3], [96.5, 57.5, 6.8, 34.3]] },
    { id: 'gantries95', kind: 'lights', style: 'gantry', y: 1995, g: 1998, how: 'measured', src: ['gta-vaua316-939'], lamps: [13, 6], bank: [5, 6.7],
      at: [[96.5, -18.0, 6.8, 34.3], [96.5, 20.5, 6.8, 34.3], [96.5, 57.5, 6.8, 34.3]] },
    { id: 'gantries98', kind: 'lights', style: 'gantry', y: 1998, g: 2020, how: 'measured', src: ['hsr', 'lidar', 'fulton', 'cm_058476e73c9f'], lamps: [14, 5], bank: [6.3, 5.4], paint: 'white',
      at: [[96.5, -18.0, 6.8, 34.3], [96.5, 20.5, 6.8, 34.3], [96.5, 57.5, 6.8, 34.3]] },
    { id: 'gantries20', kind: 'lights', style: 'gantry', y: 2020, how: 'measured', src: ['hsr', 'lidar', 'fulton'], lamps: [16, 2], led: true, bank: [6.3, 5.4], paint: 'white',
      at: [[96.5, -18.0, 6.8, 34.3], [96.5, 20.5, 6.8, 34.3], [96.5, 57.5, 6.8, 34.3]] },

    // ------------------------------------------------ 2003 on: the corners of today's bowl
    // four steel poles with a cluster of lamp heads, one at each corner: first seen on the county's
    // photograph of 2005 (2003's is too coarse to tell; not on that of 2000), on every one to 2021
    // and on the survey of 2018 (tops at y 26.8, 25.5, 17.1, 15.3); 2022's shows the north-west
    // pole, the others are unclear (shadows), so all are kept (guidebook 4.23.1). From the model's
    // ground to the measured top
    // under the east deck since the lower stand was rebuilt shallower in 2002: the room between its back
    // and the Techwood front (that front is drawn from a photograph). What is inside is not recorded: a
    // plain block, so that the deck does not stand over open grass
    { id: 'concourseE02', kind: 'wall', y: 2002, how: 'placed', src: ['fulton'], line: [[237.6, 78.5], [237.6, -48.5]], w: 5.2, h: 9.2, look: BACK.dark, bay: 7.9375, plan: false },
    // the front on Techwood Drive: "New East concourse" under 1992 in the football guides of 2002 and 2003, the works under way on
    // 10 April 1992 (The Technique); drawn from the photograph of 14 March 2013, its bays off the aerial of 2018. No street
    // photograph of 1992-2002 was found
    { id: 'techwood92', kind: 'techwood', y: 1992, how: 'measured', src: ['cm_413de98ab089', 'cm_582aa4e6f6b4', 'fulton'], look: {} },
    { id: 'techwoodNames12', kind: 'front', what: 'techwoodNames', y: 2012, how: 'read', src: ['cm_582aa4e6f6b4'] },
    { id: 'canopy03', kind: 'techwood', y: 2003, g: 2008, how: 'measured', src: ['hsr', 'fulton'], look: { only: 'canopy' } },
    // the west concourse of 1992, the Richards Festival: its posts' form from one photograph, their places not recorded
    { id: 'festival92', kind: 'festival', y: 1992, how: 'placed', src: ['guide2003'], at: [-39.4, -28.1, -16.8, -5.5, 5.8, 17.1, 28.4, 39.7, 51, 62.3].map((z) => [96.2, z]) },
    // Callaway Plaza: dedicated 26 April 1996, last seen on the aerial of 2000, not on that of 2007; the paving since is data/yards.js'
    { id: 'callaway96', kind: 'callaway', y: 1996, g: 2001, how: 'measured', src: ['gta-vaua316-1169', 'fulton'] },
    // Gate 4 West's board across the north end of the drive (the report's photograph of early 2020)
    { id: 'gate4w', kind: 'signs', y: 2020, how: 'counted', src: ['hsr'], at: [['GATE 4 WEST', 96.2, -51.4, 13, 5.2, 0.5, 180]] },
    // Outsides since 1988 (fronts.js; what each is read from, and what is placed: evidence/grant-field/concourse.md)
    { id: 'wardlaw88', kind: 'front', what: 'wardlaw', y: 1988, how: 'measured', src: ['lidar', 'fulton', 'fl9211348449', 'cm-anclien'] },
    // the walls, stairs and ramps round the paving of the south side (data/yards.js, js/yards.js): the aerials, the photograph of 27 June 1990, the survey
    { id: 'yards88', kind: 'front', what: 'yards', y: 1988, g: 2003, how: 'measured', src: ['lidar', 'fulton', 'gsu-ajc-5253'], look: {} },
    // (the two stairs to the south-east yard are not on the aerial of 2000)
    { id: 'yards03', kind: 'front', what: 'yards', y: 2003, how: 'measured', src: ['lidar', 'fulton'], look: { stairs: true } },
    { id: 'bankS90', kind: 'front', what: 'southBank', y: 1990, g: 1995, how: 'measured', src: ['gsu-ajc-5253', 'gta-vaua316-940'] },
    { id: 'bushesS90', kind: 'front', what: 'southBank', y: 1990, g: 2002, how: 'measured', src: ['gsu-ajc-5253', 'fulton'], look: true },
    { id: 'yardNW03', kind: 'front', what: 'yardNW', y: 2003, how: 'measured', src: ['lidar', 'fulton'] },
    { id: 'plantNW10', kind: 'front', what: 'yardNW', y: 2010, look: true, how: 'measured', src: ['lidar', 'fulton'] },
    { id: 'fanStair12', kind: 'front', what: 'fanStair', y: 2012, how: 'measured', src: ['lidar', 'fulton'] },
    { id: 'hedges16', kind: 'front', what: 'fanStair', y: 2016, how: 'measured', src: ['fulton'], look: true },
    { id: 'gateTen88', kind: 'front', what: 'gateOld', y: 1988, g: 2010, how: 'measured', src: ['fulton', 'gsu-ajc-5253'], look: true },
    { id: 'gateTen10', kind: 'front', what: 'anclien', y: 2010, g: 2013, how: 'measured', src: ['fulton', 'cm-anclien'] },
    { id: 'anclien13', kind: 'front', what: 'anclien', y: 2013, how: 'measured', src: ['fulton', 'cm-anclien'], look: true },
    { id: 'northFrame03', kind: 'front', what: 'northDeck', y: 2003, g: 2024, how: 'counted', src: ['cm-north-2012'], look: { east: 218 } },
    { id: 'northFrame24', kind: 'front', what: 'northDeck', y: 2024, how: 'counted', src: ['cm-north-2012', 'cm_ca1d69153914'], look: { east: 196 } },
    { id: 'gate8', kind: 'front', what: 'portal', y: 2012, g: 2024, how: 'placed', src: ['cm-north-2012'], look: { at: [247.6, -48], turn: 90, w: 7, h: 4.6, tone: 'navy', gate: '8', sign: 'STAMPS FAMILY GATE', bays: 3 } },
    { id: 'gate2', kind: 'front', what: 'portal', y: 2019, how: 'placed', src: ['cm-knoll'], look: { at: [99, 99], turn: 0, w: 6.4, h: 4.2, tone: 'bronze', gate: '2', sign: 'KNOLL FAMILY GATE', bays: 3 } },
    { id: 'gate4', kind: 'front', what: 'portal', y: 2020, how: 'counted', src: ['hsr'], look: { at: [96.5, -74], turn: 180, w: 7.4, h: 4.8, tone: 'white', gate: '4', sign: 'GATE 4 WEST', bays: 3 } },
    { id: 'obelisk19', kind: 'front', what: 'obelisk', y: 2019, how: 'placed', src: ['cm-obelisk-2019'], look: [178, -101.5] },
    { id: 'wallE02', kind: 'front', what: 'field', y: 2002, how: 'measured', src: ['fulton', 'cm_c5a04808d222'], look: 'east' },
    { id: 'wallW03', kind: 'front', what: 'field', y: 2003, how: 'measured', src: ['fulton', 'cm_c5a04808d222'], look: 'west' },
    // the club under the deck, its white wall right behind the last row (x 231.3)
    { id: 'clubE03', kind: 'front', what: 'field', y: 2003, g: 2009, how: 'measured', src: ['cm_35f70dfc0271', 'cm_d47f1756fe9b'], look: 'club' },
    { id: 'clubE09', kind: 'front', what: 'field', y: 2009, g: 2025, how: 'measured', src: ['cm_35f70dfc0271', 'cm_d47f1756fe9b'], look: 'clubBoards' },   // (the boards were installed in 2009)
    { id: 'clubE25', kind: 'front', what: 'field', y: 2025, how: 'measured', src: ['cm_35f70dfc0271', 'cm-fanning-aug-2025'], look: 'clubDark' },     // (unlit in August 2025)
    // the names along the east deck's front: each look from the first year it was seen to the first year of the next
    { id: 'names06', kind: 'front', what: 'names', y: 2006, g: 2010, how: 'read', src: ['photo-survey'], look: { tone: 0xddd8c8 } },
    { id: 'names07', kind: 'front', what: 'names', y: 2010, g: 2016, how: 'read', src: ['cm-o1-2010', 'photo-survey'], look: { gold: true } },
    { id: 'signs07', kind: 'front', what: 'signs', y: 2008, how: 'read', src: ['cm-o1-2010', 'photo-survey'] },
    { id: 'names16', kind: 'front', what: 'names', y: 2016, g: 2019, how: 'read', src: ['cm_d47f1756fe9b'], look: { tone: 0xd8cdc0 } },
    { id: 'names19', kind: 'front', what: 'names', y: 2019, g: 2025, how: 'read', src: ['photo-survey'], look: { tone: 0xcfcfca, ink: '#23344f', names: ['GARDNER', 'DODD', 'MORRIS', 'GASTON', 'BECK', 'RHINO', 'SWILLING'] } },
    { id: 'names25', kind: 'front', what: 'names', y: 2025, how: 'read', src: ['photo-survey'], look: { tone: 0x14243f, ink: '#eceae2', from: 'north', hall: true, names: ['WILLIAM ALEXANDER', 'JOHN HEISMAN', 'BUCK FLOWERS'] } },
    // the north-east corner's walkway, the glazed room under its awning and the two blocks of seats over it (x 187 to 200): photographs
    // of 16 November 2019 and August 2025, the heights through the second's camera; the rows over the room are not counted
    { id: 'cornerNE03', kind: 'front', what: 'cornerNE', y: 2003, g: 2008, how: 'measured', src: ['cm-stadium-nov-2019', 'cm-fanning-aug-2025', 'fulton'], look: '' },
    { id: 'cornerNE08', kind: 'front', what: 'cornerNE', y: 2008, g: 2019, how: 'measured', src: ['cm-o2-2010', 'cm-fanning-aug-2025', 'fulton'], look: 'white' },   // (the room under a plain slab then; its awning first seen in November 2019)
    { id: 'cornerNE19', kind: 'front', what: 'cornerNE', y: 2019, g: 2020, how: 'measured', src: ['cm-stadium-nov-2019', 'cm-fanning-aug-2025', 'fulton'], look: 'awning' },
    { id: 'cornerNE20', kind: 'front', what: 'cornerNE', y: 2020, g: 2022, how: 'measured', src: ['cm-stadium-nov-2019', 'cm-fanning-aug-2025', 'fulton'], look: 'navy' },
    { id: 'cornerNE22', kind: 'front', what: 'cornerNE', y: 2022, g: 2025, how: 'measured', src: ['cm-stadium-nov-2019', 'cm-fanning-aug-2025', 'fulton'], look: 'sheet' },
    { id: 'cornerNE25', kind: 'front', what: 'cornerNE', y: 2025, how: 'measured', src: ['cm-fanning-aug-2025'], look: 'screen' },
    { id: 'overNE03', kind: 'stand', deck: true, y: 2003, how: 'measured', src: ['cm-stadium-nov-2019', 'cm-fanning-aug-2025'], line: [[199.8, -67.6], [187, -67.6]], centre: [177, 14],
      rows: 12, tread: 0.69, riser: 0.264, y0: 8.85, front: 0.2, fascia: 0.5, seat: SEAT.aluminium, back: BACK.wall, bay: 6.5, aisles: [[189.7, -67.6]], topWalk: 0.6, frame: { own: true, rail: false } },
    // The building on the corner before it, by blocks (edge.js); the Rice Center of 1996 on its west, of which the north deck of 2003 left the north end
    { id: 'edge82', kind: 'front', what: 'edge', y: 1982, g: 2024, how: 'measured', src: ['lidar', 'fulton', 'gsu-ajc-5253', 'factbook'] },
    { id: 'edgeRamp90', kind: 'front', what: 'edge', y: 1990, g: 1996, how: 'placed', src: ['gsu-ajc-5253'], look: 'ramp' },
    { id: 'edgeBridge90', kind: 'front', what: 'edge', y: 1990, g: 2024, how: 'measured', src: ['lidar', 'gsu-ajc-5253'], look: 'bridge' },
    { id: 'rice96', kind: 'front', what: 'edge', y: 1996, g: 2003, how: 'measured', src: ['fulton', 'factbook'], look: 'rice' },
    { id: 'rice03', kind: 'front', what: 'edge', y: 2003, g: 2024, how: 'measured', src: ['lidar', 'fulton'], look: 'low' },
    { id: 'fanning25', kind: 'front', what: 'fanning', y: 2025, how: 'measured', src: ['cm-fanning-aug-2025'] },
    // Above the walk in the south-east corner a wedge of rows across the bend (the survey and the photograph of 2018; seen from 2005, not yet in early 2003)
    { id: 'wedgeSE05', kind: 'stand', deck: true, y: 2005, how: 'measured', src: ['lidar', 'fulton'], line: [[228.9, 77.7], [227, 82.3], [221.7, 87.6]], centre: [177, 14],
      rows: 12, tread: 0.69, riser: 0.21, y0: 6.45, front: 0.75, fascia: 0.7, seat: SEAT.aluminium, back: BACK.wall, endBack: BACK.wall, bay: 7, frame: { own: true, rail: false } },
    // The north deck's seats come down in front of its front line at the east end: x 200 to 219.5, a front edge at
    // z -62, 10.4 to 11.5 m above the field, rising to the deck's front (the camera of a photograph of 2018,
    // fits/cm35f7-2018.json; the survey; the county's photograph). Rows not counted: the deck's tread. Gone with the
    // deck's east end in 2024.
    { id: 'lowNE03', kind: 'stand', deck: true, y: 2003, g: 2024, how: 'measured', src: ['lidar', 'fulton', 'cm_35f70dfc0271'], line: [[219.5, -62.2], [200, -62.2]], centre: [177, 14],
      rows: 17, tread: 0.835, riser: 0.41, y0: 10.9, front: 0.2, fascia: 0.8, soffit: 1.1, seat: SEAT.aluminium, back: BACK.wall, endBack: BACK.wall, bay: 6.5, frame: { own: true, rail: false } },   // (its steel: northDeck, fronts.js)
    // Under the deck's front, round the bend to its west end, the club: a white wall, a glazed band 14.6 to 16.65 m above the field and a dark fascia over it;
    // from x 181 to 195 a recess behind two low walls (the camera of a photograph of 2009-12, fits/cm-o2-2010.json; the same on those of 2007, 2008, 2018 and August 2025)
    { id: 'clubN03', kind: 'front', what: 'field', y: 2003, how: 'measured', src: ['cm-o2-2010', 'cm_35f70dfc0271', 'cm_4ccc1a34ad43'], look: 'north' },
    // At the deck's rim a platform on the rows, on the county's photograph of 2005, its flat roof from that of 2008 (place and height: the survey of 2018)
    { id: 'rimBox05', kind: 'front', what: 'rimBox', y: 2005, g: 2008, how: 'measured', src: ['fulton', 'lidar'], look: false },
    { id: 'rimBox08', kind: 'front', what: 'rimBox', y: 2008, how: 'measured', src: ['lidar', 'fulton', 'cm-o2-2010'], look: true },
    // the paved walk at the foot of the west stand: on the county's photographs of 2005 to 2020, gone by that of 2022,
    // when the carpet runs to the wall (2003 is too soft to say)
    { id: 'walkW05', kind: 'ground', y: 2005, g: 2020, how: 'measured', src: ['fulton', 'cm_058476e73c9f'], ring: [[140.7, -50], [144.8, -50], [144.8, 73], [140.7, 73]] },
    // the paved apron round the field after the track was taken up: there on the aerial photograph of 27 June 1990, cars
    // parked on it in 1995 and on the county's photograph of 2000; what lay there from 1986 to 1990 is not recorded
    { id: 'apronW00', kind: 'ground', y: 1990, g: 1995, how: 'measured', src: ['gsu-ajc-5253', 'fulton'], ring: [[140.6, -39], [148.7, -39], [148.7, 84.7], [140.6, 84.7]] },
    { id: 'apronE00', kind: 'ground', y: 1990, g: 1995, how: 'measured', src: ['fulton'], ring: [[212.3, -39], [220.3, -39], [220.3, 84.7], [212.3, 84.7]] },
    { id: 'apronS00', kind: 'ground', y: 1990, g: 1995, how: 'measured', src: ['fulton'], ring: [[140.6, 84.7], [220.3, 84.7], [220.3, 89.5], [140.6, 89.5]] },
    // (and as the green carpet of 1995 left it: the aerial of 2000)
    { id: 'apronW95', kind: 'ground', y: 1995, g: 2002, how: 'measured', src: ['fulton'], ring: [[140.6, 20], [140.6, -39], [149.8, -39], [149.6, -32], [148.6, -20], [148.1, -3.8], [147.1, -3.6], [146.9, 44], [147.6, 44.2], [147.6, 76.5], [142.2, 85.5], [140.6, 87.2]] },
    { id: 'apronE95', kind: 'ground', y: 1995, g: 2002, how: 'measured', src: ['fulton'], ring: [[220.3, 20], [220.3, 87.9], [218.8, 87.8], [216.5, 84], [212.4, 76.4], [212.6, 43.5], [213.2, 43.3], [213.2, -3.6], [212.8, -3.8], [212.9, -20], [211.8, -32], [209.8, -39], [220.3, -39]] },
    { id: 'poles05', kind: 'lights', style: 'pole', y: 2005, how: 'measured', src: ['lidar', 'fulton'],
      at: [[107.3, -73.6, 36.9], [110.2, 101.8, 34.8], [233.8, 93.0, 33.0], [224.5, -54.8, 31.2]] },
  // (the north stand's planks were pale on concrete, 1974 and 1978: its dark tone kept only from 1986, and bright metal by September 1995: slide gta-vaua316-1166)
  ].flatMap((p) => (p.id.startsWith('north58') ? [{ ...p, g: 1986, seat: SEAT.concrete }, { ...p, id: p.id + ' b', y: 1986, g: 1995 }, { ...p, id: p.id + ' c', y: 1995, seat: SEAT.aluminium }] : [p])),
};
