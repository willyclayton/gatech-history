// Grant Field, piece by piece and era by era, in the model's frame (x east, z south, metres from
// Tech Tower). The dates' sources are in evidence/grant-field/chronology.md; the shapes' sources
// are named on each piece (`src`: ids in evidence/grant-field/, see its catalogues):
//   a49     the vertical aerial photograph of 1 March 1949 (Georgia State University Library),
//           registered to the frame on 34 points (median residual 0.6 m): rectified/1949-gsu-aerial
//   bp52    The Blue Print 1952, p. 6: the oblique aerial photograph (img/bp1952-p6-aerial)
//   bp61    The Blue Print 1961: the east stand from the west press box
//   bp74    The Blue Print 1974: the oblique aerial from the south-east
//   al25    Georgia Tech Alumnus, 1925: the photograph of the North Avenue entrance
//           (img/alum1925-north-ave-entrance)
//   sb11    the Sanborn fire-insurance map of 1911, sheet 48 (rectified/1911-sanborn)
//   hsr     the Historic Structures Report of 2020 (rows, treads, risers, the stands' parts)
//   lidar   the 2018 lidar survey (data/lidar.json `stadium`): the decks that still stand
// `how` says how far to trust the shape: 'measured' (traced on a registered picture, within about
// 2 m), 'counted' (its parts counted on a photograph, set on a measured line), 'placed' (the
// sources say it stood and roughly where; its size here is not from a picture: to be replaced).
// The stands since 2003 are still STADIUM in history.js (measured by the 2018 lidar survey).
//
// A stand: `line` is its front row (points, or { arc: [cx, cz, r, bearing0, bearing1] } with
// bearings in degrees clockwise from north), then rows, tread and riser (metres), y0 (the front
// row's floor above the field), walks (cross-aisles: after which row, how wide), what its back is,
// the aisles' spacing along the front row and the point they are counted from (mark), and its
// vomitories (after which row, how many rows deep, how far apart).
import { SEAT, BACK } from '../stadium.js';

// the front rows of the three stands of the horseshoe, on the aerial of 1949
const XW = 139.5, XE = 220.6;

export const GRANT_FIELD = {
  centre: [180.5, 24.7],
  // the football field's paint, era by era: [from, to, centre x, centre z, style]
  // (before 1947 the field lay a little to the west: the texts say the field and the track were
  // moved east for the new west stand, by how much is not recorded)
  fields: [
    { y: 1913, g: 1947, c: [179, 24.7], how: 'placed' },
    { y: 1947, g: 2003, c: [180.5, 24.7], hatch: [1947, 1958], how: 'measured', src: ['a49', 'bp52'] },
  ],
  pieces: [
    // ------------------------------------------------ the athletic field on the map of 1911
    // (wooden stands built by students from 1905: these are the ones the map of 1911 draws; they
    // went when the county graded the field and the first concrete stand was built, from 1913)
    { id: 'grand11', kind: 'stand', y: 1911, g: 1913, how: 'measured', src: ['sb11'], line: [[138.5, 71], [136.5, 48], [144, 37.5]], centre: [170, 60],
      rows: 10, tread: 0.8, riser: 0.42, y0: 0.5, front: 0.8, parapet: 0, seat: SEAT.timber, back: BACK.boards, bay: 2.4, aisle: 12 },
    { id: 'grandroof11', kind: 'roof', on: 'grand11', y: 1911, g: 1913, w: 8, up: 3.4, posts: 4.5 },
    { id: 'court11', kind: 'stand', y: 1911, g: 1913, how: 'measured', src: ['sb11'], line: [[138, 73], [138.5, 89.5], [129.5, 89.5], [129.5, 79]], centre: [134, 82],
      rows: 3, tread: 0.75, riser: 0.35, y0: 0.1, front: 0.4, parapet: 0, seat: SEAT.timber, back: BACK.boards, bay: 2.4, aisle: 30 },
    { id: 'north11', kind: 'stand', y: 1911, g: 1913, how: 'measured', src: ['sb11'], line: [[183, 18.5], [217, 18.5]], centre: [200, 60],
      rows: 11, tread: 0.8, riser: 0.4, y0: 0.3, front: 0.7, parapet: 0, seat: SEAT.timber, back: BACK.boards, bay: 2.4, aisle: 11 },
    { id: 'east11', kind: 'stand', y: 1911, g: 1913, how: 'measured', src: ['sb11'], line: [[248, 40], [248, 82]], centre: [200, 60],
      rows: 6, tread: 0.8, riser: 0.4, y0: 0.3, front: 0.7, parapet: 0, seat: SEAT.timber, back: BACK.boards, bay: 2.4, aisle: 14 },

    // ------------------------------------------------ the first concrete stand, 1913-1947 (west)
    // 22-24 rows of 30 in by 14 in, the first row 44-48 in above the field, about 5,500 seats (hsr);
    // its front stood 30 ft behind the front of the stand of 1947, which was built over it. Half
    // was ready for 1914 and the whole by 1915: which half is not recorded, so one piece
    { id: 'west13', kind: 'stand', y: 1914, g: 1947, how: 'placed', src: ['hsr'], line: [[XW - 9.1, -46], [XW - 9.1, 62]],
      rows: 23, tread: 0.762, riser: 0.356, y0: 0.1, front: 1.1, seat: SEAT.concrete, back: BACK.wall, endBack: BACK.wall, bay: 5.1, aisle: 27 },
    // its timber cover of twenty-one bays over the top third, with the press box (1915-1947)
    { id: 'cover15', kind: 'roof', on: 'west13', y: 1915, g: 1947, how: 'counted', src: ['hsr', 'bp1933-high-view'], w: 6.5, up: 3.2, posts: 5.14 },
    // the wooden east stand of 1913-14 (hsr: "entirely of wood"), until the concrete one of 1924:
    // its size is not recorded
    { id: 'east14', kind: 'stand', y: 1914, g: 1924, how: 'placed', src: ['hsr'], line: [[XE + 1, 60], [XE + 1, -20]],
      rows: 14, tread: 0.76, riser: 0.36, y0: 0.3, front: 0.8, parapet: 0, seat: SEAT.timber, back: BACK.boards, bay: 2.4, aisle: 13 },

    // ------------------------------------------------ the horseshoe: east 1924, south 1925
    // east: fourteen rows, a cross-aisle, the vomitories' mouths behind it, seventeen rows more;
    // on Techwood Drive an arcade of round arches (about 4.2 m apart: 28 along the stand, bp52)
    { id: 'east24', kind: 'stand', y: 1924, g: 2002, how: 'measured', src: ['a49', 'bp52', 'bp61'], line: [[XE, 71], [XE, -49.5]],
      rows: 31, tread: 0.76, riser: 0.33, y0: 0.3, front: 1.2, walks: [{ after: 14, w: 1.6 }], seat: SEAT.dark, back: BACK.arcade, endBack: BACK.wall, bay: 4.2,
      aisle: 9.8, mark: [XE, 8], voms: { row: 14, rows: 5, every: 19.6 } },
    // south: rows concentric with the track's curve, cut off by the outer wall (a flatter arc), so
    // the stand is 28 m deep at its ends and 18 m at the middle; the arcade runs on round it
    { id: 'south25', kind: 'stand', y: 1925, g: 1985.95, how: 'measured', src: ['a49', 'bp52'], line: [{ arc: [180.5, 71, 41, 90, 270] }],
      rim: [{ arc: [178, 63, 67, 80, 280] }], rows: 36, tread: 0.76, riser: 0.33, y0: 0.3, front: 1.2, seat: SEAT.dark, back: BACK.arcade, bay: 4.2, aisle: 10.5 },
    // the North Avenue front of the horseshoe (1925): a straight stuccoed wall of round-arched
    // gateways between two Mission-gabled towers (the alumni office in the east one). Plan from
    // the 1949 aerial (the towers 147..153 x 134..138 and 202.5..209 x 133..137); the heights
    // counted off the 1925 photograph of the entrance (a gate 3.7 m wide, the parapet about
    // 8.5 m, the towers a third higher); eleven gateways. The gables' curved tops are not drawn.
    // It went with the south stand (the end of the front itself is not recorded)
    { id: 'front25', kind: 'wall', y: 1925, g: 1985.95, how: 'measured', src: ['a49', 'al25'], line: [[153, 136.6], [202.5, 136.6]], ground: true,
      w: 0.6, h: 8.5, look: BACK.gates, bay: 4.5 },
    { id: 'towerW25', kind: 'wall', y: 1925, g: 1985.95, how: 'measured', src: ['a49', 'al25'], line: [[147, 134], [153, 134]], ground: true, w: 4, h: 11.5, look: BACK.stucco, bay: 6 },
    { id: 'towerE25', kind: 'wall', y: 1925, g: 1985.95, how: 'measured', src: ['a49', 'al25'], line: [[202.5, 133], [209, 133]], ground: true, w: 4, h: 11.5, look: BACK.stucco, bay: 6.5 },
    // the cinder track of 1925 (in place by March 1925), until the field was moved in 1946-47
    { id: 'track25', kind: 'track', y: 1925, g: 1947, how: 'placed', c: [179, 24.7], half: 47, rIn: 32.5, rOut: 38.5 },

    // ------------------------------------------------ the west stand of 1947 (it still stands)
    // 25 rows, the cross-aisle, 6 steeper rows with the five vomitories, and along the top a
    // press level on cantilevered beams with a flat roof (the photographers' deck); ten sections;
    // a tight round ramp at each end; three light masts on the roof (bp52)
    { id: 'west47', kind: 'stand', y: 1947, g: 2003, how: 'measured', src: ['a49', 'bp52', 'hsr'], line: [[XW, -50], [XW, 68]],
      rows: 31, tread: 0.76, riser: 0.36, steeper: { from: 25, riser: 0.46 }, y0: 0.3, front: 1.2, walks: [{ after: 25, w: 1.3 }], seat: SEAT.concrete, back: BACK.wall, bay: 4.8,
      aisle: 11.8, mark: [XW, 9], voms: { row: 25, rows: 4, every: 23.6 } },
    { id: 'press47', kind: 'box', on: 'west47', y: 1947, g: 1966.9, how: 'measured', src: ['a49', 'bp52'], o0: 24.6, w: 9.7, h: 3.1, bay: 2.4 },
    { id: 'rampN47', kind: 'ramp', y: 1947, g: 2003, how: 'measured', src: ['a49'], at: [106.5, -69], w: 7, len: 12, top: 13 },
    { id: 'rampS47', kind: 'ramp', y: 1947, g: 2003, how: 'measured', src: ['a49'], at: [103, 89], w: 10, len: 18, top: 13 },
    // the sprint straight: the track's west side carried on north to Third Street (a49)
    { id: 'chute47', kind: 'strip', y: 1947, g: 1958, how: 'measured', src: ['a49'], ring: [[142, -131], [150, -131], [150, -31], [142, -31]] },
    { id: 'masts47', kind: 'lights', style: 'pylon', y: 1947, g: 1966.9, how: 'counted', src: ['bp52'], at: [[107, 50.5, 17, 16.6], [107, 15.5, 17, 16.6], [107, -19.5, 17, 16.6]] },
    // the quarter-mile track with concrete kerbs, laid 1946-47 (last heard of in 1984)
    { id: 'track47', kind: 'track', y: 1947, g: 1985, how: 'measured', src: ['a49'], c: [180.5, 24.7], half: 47, rIn: 33.2, rOut: 40.3 },
    // steel floodlight towers behind the east stand (two are on bp61; taken down for the deck)
    { id: 'towers50', kind: 'lights', y: 1950, g: 1962, how: 'placed', src: ['bp61'], at: [[248.5, -40, 34], [248.5, 0, 34], [248.5, 40, 34], [248.5, 78, 34]] },

    // ------------------------------------------------ 1958-1967: the north stand and the decks
    // the permanent north stand of 1958, over the track's north curve (bp74: a straight stand up
    // to the gymnasium's wall; its rows are not counted)
    { id: 'north58', kind: 'stand', y: 1958, g: 2001, how: 'placed', src: ['bp74'], line: [[150, -40], [211, -40]], centre: [180.5, 24.7],
      rows: 28, tread: 0.76, riser: 0.4, y0: 0.5, front: 1.2, seat: SEAT.aluminium, back: BACK.steel, bay: 6, aisle: 15 },
    // the steel upper deck over the east stand, 1962: it still stands, so its size is the lidar's
    { id: 'east62', kind: 'stand', deck: true, y: 1962, g: 2003, how: 'measured', src: ['lidar', 'bp74'], line: [[224.1, 76.5], [224.1, -53.5]],
      rows: 24, tread: 0.9, riser: 0.7, y0: 6.5, front: 1.1, seat: SEAT.aluminium, back: BACK.steel, bay: 8.1, aisle: 16.2, columns: true },
    // its lamp racks along the deck's rear top (bp74: "along the rear top of both upper decks";
    // three in view): the 2018 survey has three banks 12 m long at x 251, z -20, 23 and 57, from
    // the rim (y 5.4) to y 13.9; the county's photographs from 2006 their shadows on Techwood Drive
    // (2000-2005 too coarse there). Set on the rear rim of the deck as drawn (it lies 3 m short of
    // the survey's before 2003, 1.5 m from 2003: STADIUM E2), the lamps' top as measured. That
    // these are the racks of 1962 is not shown: placed from 1962 by bp74 (guidebook 4.23.1)
    { id: 'racks62', kind: 'lights', style: 'rack', y: 1962, g: 2003, how: 'measured', src: ['bp74', 'lidar', 'fulton'], bank: [12, 5],
      at: [[246.0, -20.0, 4.3, 23.3], [246.0, 23.0, 4.3, 23.3], [246.0, 57.0, 4.3, 23.3]] },
    { id: 'racks03', kind: 'lights', style: 'rack', y: 2003, how: 'measured', src: ['lidar', 'fulton'], bank: [12, 5],
      at: [[249.8, -20.0, 4.3, 23.3], [249.8, 23.0, 4.3, 23.3], [249.8, 57.0, 4.3, 23.3]] },
    // the west upper deck of 1967 (twelve bays), over Fowler Street: it still stands (lidar)
    { id: 'west67', kind: 'stand', deck: true, y: 1967, g: 2003, how: 'measured', src: ['lidar'], line: [[115.1, -60.5], [115.1, 79.5]],
      rows: 27, tread: 0.9, riser: 0.7, y0: 14, front: 1.1, seat: SEAT.aluminium, back: BACK.steel, bay: 11.7, aisle: 23.4, columns: false },
    { id: 'press67', kind: 'box', on: 'west47', y: 1967, g: 2003, how: 'placed', src: ['hsr'], o0: 24.6, w: 4, h: 2.6, bay: 2.4 },
    // its three lamp gantries behind the deck's top row: on every county photograph from 2000 to
    // 2022 (white lattice frames and their shadows) where the 2018 survey has them, 12 m long, their
    // lamps' top at y 28.8, standing on the top rows (guidebook 4.23.1); hsr counts three in 1967
    { id: 'gantries67', kind: 'lights', style: 'rack', y: 1967, how: 'measured', src: ['hsr', 'lidar', 'fulton'], bank: [12, 7],
      at: [[93.0, -18.0, 9.3, 31.2], [93.0, 20.0, 9.3, 31.2], [93.0, 57.5, 9.3, 31.2]] },

    // ------------------------------------------------ 2003 on: the corners of today's bowl
    // four steel poles with a cluster of lamp heads, one at each corner: first seen on the county's
    // photograph of 2005 (2003's is too coarse to tell; not on that of 2000), on every one to 2021
    // and on the survey of 2018 (tops at y 26.8, 25.5, 17.1, 15.3); 2022's shows the north-west
    // pole, the others are unclear (shadows), so all are kept (guidebook 4.23.1). From the model's
    // ground to the measured top
    { id: 'poles05', kind: 'lights', style: 'pole', y: 2005, how: 'measured', src: ['lidar', 'fulton'],
      at: [[107.3, -73.6, 36.9], [110.2, 101.8, 34.8], [233.8, 93.0, 33.0], [224.5, -54.8, 31.2]] },
  ],
};
