// The football field's paint in any year. The straight lines, the borders, the wear and how the paint sits on the
// grass are worked out in the shader, sharp at any distance; the letters, numerals and marks are one canvas, painted
// again when the year crosses into another look (FIELD below). What each look rests on is in
// evidence/grant-field/audit/g-field-all-years.md; the letters, the GT and the ACC and ATL marks were traced, and their places
// measured, on the field of the photographs of 2007, 2008, 2016 and 2020 laid flat through their cameras (fits/cm*.json). u runs north, v east, in metres
// from the middle of the field.
import { pile, PILE, PILE_GLSL, PILE_LEAN } from '../../shared/render/turf.js';
import * as THREE from 'three';

const YD = 0.9144, HW = 24.384, HL = 54.864, EZ = 9.144;
const NAVY = '#0b2a4a', WHITE = '#faf9f2';


// grid: lines both ways, on a field of 110 yards without end zones; hash: distance in from each sideline; ticks: 'cross' (where the 5-yard lines meet the hash) or
// 'yard' (every yard, and by the sidelines); numbers: 'plain' | 'modern'; ends: the end zones;
// mid: 'four' (two GT, two ACC, none at midfield; 'four2' the same mirrored, as in 2008) | 'one' (GT at midfield), acc / atl:
// the marks near the 25s; lime: 1 dry lime or whitewash (thick, wavering, scuffed) to 0 sprayed paint; worn: how far the
// grass is gone between the hash marks and by the benches (by eye from each era's photographs); border: a white
// border [width, how far each way along the sidelines, round the ends too]; band: navy outside it; mown: bands of the mower
// (seen only on the photograph of 2008); rim: the strip of artificial turf round the grass, paler and bluer, a dashed line along
// its edge (the county's photographs of 2007, 2010, 2012 and 2015, and the camera of 2016; gone on that of 2018)
export const FIELD = [
  { y: 1910, grid: 1, lime: 1, worn: 0.9 },                                                             // lines both ways every 5 yards, no end zones (gta-022251)
  { y: 1913, lime: 1, worn: 0.8 },
  { y: 1933, hash: 9.144, ticks: 'cross', lime: 1, worn: 0.7 },
  { y: 1936, hash: 9.144, ticks: 'cross', ends: 'diamonds', lime: 0.95, worn: 0.7 },                        // aerial of 1934-36
  { y: 1938, hash: 13.716, ticks: 'cross', ends: 'diamonds', lime: 0.9, worn: 0.65 },
  { y: 1945, hash: 13.716, ticks: 'cross', numbers: 'plain', ends: 'diamonds', lime: 0.8, worn: 0.65 },     // aerial of 1 December 1945
  { y: 1947, hash: 16.256, ticks: 'cross', ends: 'diamonds', lime: 0.8, worn: 0.6 },                       // The Blue Print 1952
  { y: 1953, hash: 16.256, ticks: 'cross', lime: 0.7, worn: 0.6 },
  { y: 1956, hash: 16.256, ticks: 'yard', lime: 0.6, worn: 0.6 },                                          // (required from 1956)
  { y: 1964, hash: 16.256, ticks: 'yard', numbers: 'plain', lime: 0.4, worn: 0.6 },
  { y: 1971, hash: 16.256, ticks: 'yard', numbers: 'plain', carpet: 1 },
  { y: 1993, hash: 18.288, ticks: 'yard', numbers: 'plain', carpet: 1 },
  { y: 1995, hash: 18.288, ticks: 'yard', numbers: 'plain', worn: 0.4 },
  { y: 2002, hash: 18.288, ticks: 'yard', numbers: 'modern', ends: 'gold', worn: 0.35 },         // (letters seen from 2006)
  { y: 2007, hash: 18.288, ticks: 'yard', numbers: 'modern', ends: 'gold', mid: 'four', worn: 0.15, border: [1.83, 22.86, 0], rim: 1 },
  { y: 2008, hash: 18.288, ticks: 'yard', numbers: 'modern', ends: 'gold', mid: 'four2', worn: 0.15, border: [1.83, 22.86, 0], mown: 1, rim: 1 },
  { y: 2009, hash: 18.288, ticks: 'yard', numbers: 'modern', ends: 'gold', mid: 'four2', worn: 0.15, border: [1.83, 22.86, 0], rim: 1 },
  { y: 2013, hash: 18.288, ticks: 'yard', numbers: 'modern', ends: 'gold', mid: 'one', worn: 0.15, border: [1.83, 22.86, 0], rim: 1 },
  { y: 2014, hash: 18.288, ticks: 'yard', numbers: 'modern', ends: 'white', mid: 'one', acc: 1, worn: 0.15, border: [1.83, 60, 1], rim: 1 },             // (the marks: the county's photograph of early 2015)
  { y: 2015, hash: 18.288, ticks: 'yard', numbers: 'modern', ends: 'gold', mid: 'one', acc: 2, worn: 0.15, rim: 1 },                         // (the county's photograph of early 2016)
  { y: 2016, hash: 18.288, ticks: 'yard', numbers: 'modern', ends: 'pale', mid: 'one', acc: 1, worn: 0.15, border: [1.83, 60, 1], rim: 1 },
  { y: 2017, hash: 18.288, ticks: 'yard', numbers: 'modern', ends: 'pale', mid: 'one', acc: 2, fund: 1, worn: 0.15 },             // (the county's photograph of February 2018)
  { y: 2018, hash: 18.288, ticks: 'yard', numbers: 'modern', ends: 'navy', mid: 'one', acc: 1, worn: 0.15, border: [1.83, 60, 1] },             // (the photograph of 22 September 2018)
  { y: 2019, hash: 18.288, ticks: 'yard', numbers: 'modern', ends: 'edged', mid: 'one', worn: 0.15, border: [1.15, 60, 1] },       // (the county's photograph of early 2020)
  { y: 2020, hash: 18.288, ticks: 'yard', numbers: 'modern', ends: 'edged', mid: 'one', acc: 2, atl: 1, carpet: 1, border: [1.83, 32, 0] },
  { y: 2021, hash: 18.288, ticks: 'yard', numbers: 'modern', ends: 'edged', mid: 'one', acc: 2, atl: 1, carpet: 1, border: [1.83, 32, 0] },         // (the county's photograph of early 2022)
  { y: 2024, hash: 18.288, ticks: 'yard', numbers: 'modern', ends: 'dark', mid: 'one', carpet: 1, border: [1.83, 60, 1] },
];
export const fieldLook = (year) => FIELD.findLastIndex((f) => year >= f.y);

// ---------------------------------------------------------------- the letters
// The end zones' block letters and the field's numerals, as outlines one unit high (y up), traced from the end zone of
// 31 October 2020 and the numerals of 2008; w: the width; h: holes
const oct = (w, s, k = 0.15, i = 0.07) => [[w, k], [w, 1 - k], [w - k, 1], [k, 1], [0, 1 - k], [0, k], [k, 0], [w - k, 0], null, [s, s + i], [s, 1 - s - i], [s + i, 1 - s], [w - s - i, 1 - s], [w - s, 1 - s - i], [w - s, s + i], [w - s - i, s], [s + i, s]];
const split = (a) => { const o = [[]]; for (const p of a) if (p) o[o.length - 1].push(p); else o.push([]); return o; };
const GLYPH = {
  G: [0.7, [[0.7, 0.63], [0.7, 0.85], [0.55, 1], [0.15, 1], [0, 0.85], [0, 0.15], [0.15, 0], [0.55, 0], [0.7, 0.15], [0.7, 0.53], [0.38, 0.53], [0.38, 0.36], [0.49, 0.36], [0.49, 0.27], [0.43, 0.2], [0.27, 0.2], [0.21, 0.27], [0.21, 0.73], [0.27, 0.8], [0.43, 0.8], [0.49, 0.73], [0.49, 0.63]]],
  E: [0.7, [[0, 0], [0.7, 0], [0.7, 0.33], [0.55, 0.33], [0.55, 0.18], [0.29, 0.18], [0.29, 0.41], [0.4, 0.41], [0.4, 0.32], [0.53, 0.32], [0.53, 0.68], [0.4, 0.68], [0.4, 0.59], [0.29, 0.59], [0.29, 0.82], [0.55, 0.82], [0.55, 0.67], [0.7, 0.67], [0.7, 1], [0, 1], [0, 0.84], [0.08, 0.84], [0.08, 0.16], [0, 0.16]]],
  O: [0.7, oct(0.7, 0.21)],
  R: [0.78, [[0, 0], [0.36, 0], [0.36, 0.16], [0.29, 0.16], [0.29, 0.38], [0.36, 0.38], [0.47, 0.16], [0.43, 0.16], [0.43, 0], [0.78, 0], [0.78, 0.16], [0.7, 0.16], [0.57, 0.41], [0.7, 0.54], [0.7, 0.86], [0.56, 1], [0, 1], [0, 0.84], [0.08, 0.84], [0.08, 0.16], [0, 0.16], null, [0.29, 0.56], [0.29, 0.82], [0.43, 0.82], [0.49, 0.76], [0.49, 0.62], [0.43, 0.56]]],
  I: [0.42, [[0, 0], [0.42, 0], [0.42, 0.16], [0.32, 0.16], [0.32, 0.84], [0.42, 0.84], [0.42, 1], [0, 1], [0, 0.84], [0.1, 0.84], [0.1, 0.16], [0, 0.16]]],
  A: [0.86, [[0, 0], [0.33, 0], [0.33, 0.16], [0.27, 0.16], [0.295, 0.27], [0.565, 0.27], [0.59, 0.16], [0.53, 0.16], [0.53, 0], [0.86, 0], [0.86, 0.16], [0.8, 0.16], [0.6, 1], [0.2, 1], [0.2, 0.84], [0.225, 0.84], [0.06, 0.16], [0, 0.16], null, [0.33, 0.42], [0.53, 0.42], [0.43, 0.8]]],
  T: [0.74, [[0.19, 0], [0.55, 0], [0.55, 0.16], [0.475, 0.16], [0.475, 0.82], [0.59, 0.82], [0.59, 0.64], [0.74, 0.64], [0.74, 1], [0, 1], [0, 0.64], [0.15, 0.64], [0.15, 0.82], [0.265, 0.82], [0.265, 0.16], [0.19, 0.16]]],
  C: [0.7, [[0.7, 0.63], [0.7, 0.85], [0.55, 1], [0.15, 1], [0, 0.85], [0, 0.15], [0.15, 0], [0.55, 0], [0.7, 0.15], [0.7, 0.37], [0.49, 0.37], [0.49, 0.27], [0.43, 0.2], [0.27, 0.2], [0.21, 0.27], [0.21, 0.73], [0.27, 0.8], [0.43, 0.8], [0.49, 0.73], [0.49, 0.63]]],
  H: [0.84, [[0, 0], [0.36, 0], [0.36, 0.16], [0.29, 0.16], [0.29, 0.41], [0.55, 0.41], [0.55, 0.16], [0.48, 0.16], [0.48, 0], [0.84, 0], [0.84, 0.16], [0.76, 0.16], [0.76, 0.84], [0.84, 0.84], [0.84, 1], [0.48, 1], [0.48, 0.84], [0.55, 0.84], [0.55, 0.59], [0.29, 0.59], [0.29, 0.84], [0.36, 0.84], [0.36, 1], [0, 1], [0, 0.84], [0.08, 0.84], [0.08, 0.16], [0, 0.16]]],
  F: [0.68, [[0, 0], [0.4, 0], [0.4, 0.16], [0.29, 0.16], [0.29, 0.4], [0.4, 0.4], [0.4, 0.31], [0.53, 0.31], [0.53, 0.67], [0.4, 0.67], [0.4, 0.58], [0.29, 0.58], [0.29, 0.82], [0.53, 0.82], [0.53, 0.67], [0.68, 0.67], [0.68, 1], [0, 1], [0, 0.84], [0.08, 0.84], [0.08, 0.16], [0, 0.16]]],
  U: [0.8, [[0.2, 0], [0.6, 0], [0.73, 0.14], [0.73, 0.84], [0.8, 0.84], [0.8, 1], [0.46, 1], [0.46, 0.84], [0.53, 0.84], [0.53, 0.25], [0.47, 0.18], [0.33, 0.18], [0.27, 0.25], [0.27, 0.84], [0.34, 0.84], [0.34, 1], [0, 1], [0, 0.84], [0.07, 0.84], [0.07, 0.14]]],
  N: [0.88, [[0, 0], [0.32, 0], [0.32, 0.16], [0.26, 0.16], [0.26, 0.66], [0.58, 0], [0.8, 0], [0.8, 0.84], [0.88, 0.84], [0.88, 1], [0.56, 1], [0.56, 0.84], [0.62, 0.84], [0.62, 0.36], [0.3, 1], [0, 1], [0, 0.84], [0.08, 0.84], [0.08, 0.16], [0, 0.16]]],
  D: [0.76, [[0, 0], [0.6, 0], [0.76, 0.16], [0.76, 0.84], [0.6, 1], [0, 1], [0, 0.84], [0.08, 0.84], [0.08, 0.16], [0, 0.16], null, [0.29, 0.18], [0.29, 0.82], [0.48, 0.82], [0.55, 0.75], [0.55, 0.25], [0.48, 0.18]]],
  '-': [0.3, [[0, 0.4], [0.3, 0.4], [0.3, 0.58], [0, 0.58]]],
  L: [0.68, [[0, 0], [0.68, 0], [0.68, 0.36], [0.53, 0.36], [0.53, 0.18], [0.3, 0.18], [0.3, 0.84], [0.38, 0.84], [0.38, 1], [0, 1], [0, 0.84], [0.09, 0.84], [0.09, 0.16], [0, 0.16]]],
  0: [0.6, oct(0.6, 0.17, 0.13)],
  1: [0.6, [[0.12, 0], [0.54, 0], [0.54, 0.14], [0.42, 0.14], [0.42, 1], [0.27, 1], [0.1, 0.86], [0.1, 0.74], [0.24, 0.79], [0.24, 0.14], [0.12, 0.14]]],
  2: [0.6, [[0, 0], [0.6, 0], [0.6, 0.17], [0.24, 0.17], [0.6, 0.55], [0.6, 0.87], [0.47, 1], [0.13, 1], [0, 0.87], [0, 0.66], [0.17, 0.66], [0.17, 0.77], [0.23, 0.83], [0.37, 0.83], [0.43, 0.77], [0.43, 0.62], [0, 0.2]]],
  3: [0.6, [[0, 0.13], [0.13, 0], [0.47, 0], [0.6, 0.13], [0.6, 0.42], [0.52, 0.5], [0.6, 0.58], [0.6, 0.87], [0.47, 1], [0.13, 1], [0, 0.87], [0, 0.68], [0.17, 0.68], [0.17, 0.77], [0.23, 0.83], [0.37, 0.83], [0.43, 0.77], [0.43, 0.64], [0.37, 0.58], [0.2, 0.58], [0.2, 0.42], [0.37, 0.42], [0.43, 0.36], [0.43, 0.23], [0.37, 0.17], [0.23, 0.17], [0.17, 0.23], [0.17, 0.33], [0, 0.33]]],
  4: [0.6, [[0.34, 0], [0.51, 0], [0.51, 0.2], [0.6, 0.2], [0.6, 0.36], [0.51, 0.36], [0.51, 1], [0.3, 1], [0, 0.38], [0, 0.2], [0.34, 0.2], null, [0.16, 0.36], [0.34, 0.36], [0.34, 0.74]]],
  5: [0.6, [[0, 0.13], [0.13, 0], [0.47, 0], [0.6, 0.13], [0.6, 0.52], [0.47, 0.65], [0.17, 0.65], [0.17, 0.83], [0.57, 0.83], [0.57, 1], [0, 1], [0, 0.46], [0.17, 0.46], [0.21, 0.49], [0.37, 0.49], [0.43, 0.43], [0.43, 0.23], [0.37, 0.17], [0.23, 0.17], [0.17, 0.23], [0.17, 0.33], [0, 0.33]]],
};
// The end zones' letters to 2018, plain and narrow, traced from the county's photograph of 2012 (at 0.1 m)
const PLAIN = {
  G: [0.56, [[0.56, 0.7], [0.56, 0.83], [0.52, 0.93], [0.42, 1], [0.14, 1], [0.04, 0.93], [0, 0.83], [0, 0.17], [0.04, 0.07], [0.14, 0], [0.28, 0], [0.36, 0.05], [0.39, 0.1], [0.43, 0], [0.56, 0], [0.56, 0.48], [0.31, 0.48], [0.31, 0.4], [0.37, 0.4], [0.37, 0.17], [0.34, 0.1], [0.27, 0.085], [0.2, 0.1], [0.17, 0.17], [0.17, 0.83], [0.2, 0.9], [0.27, 0.915], [0.34, 0.9], [0.37, 0.83], [0.37, 0.7]]],
  E: [0.39, [[0, 0], [0.39, 0], [0.39, 0.13], [0.17, 0.13], [0.17, 0.46], [0.345, 0.46], [0.345, 0.56], [0.17, 0.56], [0.17, 0.87], [0.39, 0.87], [0.39, 1], [0, 1]]],
  O: [0.55, [[0.55, 0.17], [0.55, 0.83], [0.51, 0.93], [0.41, 1], [0.14, 1], [0.04, 0.93], [0, 0.83], [0, 0.17], [0.04, 0.07], [0.14, 0], [0.41, 0], [0.51, 0.07], null, [0.17, 0.17], [0.17, 0.83], [0.2, 0.9], [0.27, 0.915], [0.34, 0.9], [0.37, 0.83], [0.37, 0.17], [0.34, 0.1], [0.27, 0.085], [0.2, 0.1]]],
  R: [0.545, [[0, 0], [0.17, 0], [0.17, 0.48], [0.27, 0.48], [0.34, 0.45], [0.36, 0.38], [0.36, 0], [0.545, 0], [0.545, 0.4], [0.51, 0.49], [0.43, 0.535], [0.51, 0.58], [0.545, 0.67], [0.545, 0.85], [0.49, 0.95], [0.39, 1], [0, 1], null, [0.17, 0.57], [0.17, 0.89], [0.27, 0.89], [0.34, 0.86], [0.365, 0.79], [0.365, 0.66], [0.34, 0.6], [0.27, 0.57]]],
  I: [0.185, [[0, 0], [0.185, 0], [0.185, 1], [0, 1]]],
  A: [0.62, [[0, 0], [0.21, 0], [0.235, 0.205], [0.395, 0.205], [0.42, 0], [0.62, 0], [0.465, 1], [0.145, 1], null, [0.23, 0.325], [0.31, 0.69], [0.39, 0.325]]],
  T: [0.505, [[0.155, 0], [0.32, 0], [0.32, 0.88], [0.505, 0.88], [0.505, 1], [0, 1], [0, 0.88], [0.155, 0.88]]],
  C: [0.565, [[0.565, 0.605], [0.565, 0.83], [0.525, 0.93], [0.425, 1], [0.14, 1], [0.04, 0.93], [0, 0.83], [0, 0.17], [0.04, 0.07], [0.14, 0], [0.425, 0], [0.525, 0.07], [0.565, 0.17], [0.565, 0.305], [0.37, 0.305], [0.37, 0.17], [0.34, 0.1], [0.27, 0.085], [0.2, 0.1], [0.17, 0.17], [0.17, 0.83], [0.2, 0.9], [0.27, 0.915], [0.34, 0.9], [0.37, 0.83], [0.37, 0.605]]],
  H: [0.54, [[0, 0], [0.17, 0], [0.17, 0.46], [0.365, 0.46], [0.365, 0], [0.54, 0], [0.54, 1], [0.365, 1], [0.365, 0.57], [0.17, 0.57], [0.17, 1], [0, 1]]],
};

function paint(c, W, H, m, L) {
  // (the gold as it lay on the grass: strong in 2013, pale in 2016, dull on the carpet of 2020, clear again in 2025)
  const GOLD = { gold: '#bf9834', white: '#b3a068', pale: '#b3a068', navy: '#b3a068', edged: '#96835a', dark: '#bda15a' }[L.ends] || '#bf9834';
  const X = (u) => W / 2 + u * m, Y = (v) => H / 2 + v * m;
  c.clearRect(0, 0, W, H);
  c.lineJoin = 'miter'; c.miterLimit = 3;
  // draw a shape (paths in metres, y down) in its layers: [colour, how far it reaches past the shape's edge]
  const layers = (path, list) => { for (const [style, edge] of list) { if (edge) { c.strokeStyle = style; c.lineWidth = edge * 2; c.stroke(path); } c.fillStyle = style; c.fill(path, 'evenodd'); } };
  const at = (u, v, rot, f) => { c.save(); c.translate(X(u), Y(v)); c.rotate(rot); c.scale(m, m); f(); c.restore(); };
  // a word in the block letters, `h` high and `w` long, about its middle
  const words = (s, u, v, h, w, rot, list, set = GLYPH) => at(u, v, rot, () => {
    const gap = set === PLAIN ? 0.2 : 0.1, L0 = [...s].map((k) => (k === ' ' ? (set === PLAIN ? -0.03 : 0.24) : set[k][0])), T = L0.reduce((a, b) => a + b, 0) + gap * (s.length - 1), kx = w ? w / T : h, path = new Path2D(); let x = -T / 2;
    [...s].forEach((k, i) => { if (k !== ' ') for (const ring of split(set[k][1])) { ring.forEach(([a, b], j) => path[j ? 'lineTo' : 'moveTo']((x + a) * kx, (0.5 - b) * h)); path.closePath(); } x += L0[i] + gap; });
    layers(path, list);
  });
  // the interlocked GT, 16.1 m across (traced from 2016; y down, metres from its middle), `k` its size
  const GT = (u, v, k, rot, list) => at(u, v, rot, () => {
    c.scale(k, k);
    const g = new Path2D(), t = new Path2D(), a0 = -0.99, a1 = 0.86;
    g.ellipse(-2.27, -0.6, 5.47, 4.27, 0, a0, a1, true); g.lineTo(2.17, 3.17); g.lineTo(2.17, -0.17); g.lineTo(0.6, -0.17);
    g.ellipse(-2, -0.67, 3.33, 2.5, 0, 0.62, -0.75, false); g.lineTo(0.6, -2); g.lineTo(2.17, -2); g.lineTo(2.17, -4.93); g.lineTo(0.4, -4.93); g.closePath();
    [[-1.4, -1.83], [8.4, -1.83], [8.4, 1], [6.83, 1], [6.83, -0.17], [4.83, -0.17], [4.83, 3.5], [5.67, 3.5], [5.67, 5.33], [1.9, 5.33], [1.9, 3.5], [2.83, 3.5], [2.83, -0.17], [0.03, -0.17], [0.03, 0.93], [-1.4, 0.93]].forEach((p, i) => t[i ? 'lineTo' : 'moveTo'](...p)); t.closePath();
    layers(g, list); layers(t, list);
  });
  const slant = (s, u, v, h, w, rot, list, bar) => at(u, v, rot, () => {
    c.transform(1, 0, -0.42, 1, 0, 0); c.font = '900 10px Arial, Helvetica, sans-serif'; c.textAlign = 'center'; c.textBaseline = 'alphabetic';
    const kx = w / c.measureText(s).width, ky = h / 7.16;
    for (const [style, edge] of list) { c.save(); c.translate(0, h / 2); c.scale(kx, ky); if (edge) { c.strokeStyle = style; c.lineWidth = edge * 2 / ky; c.lineJoin = 'round'; c.strokeText(s, 0, 0); } c.fillStyle = style; c.fillText(s, 0, 0); c.restore(); }
    if (bar) { c.fillStyle = bar; c.fillRect(-w / 2 - 0.9, h / 2 + 0.32, w * 0.98, 0.36); }
  });
  // ------------------------------------------------------------ end zones and marks, under the lines
  for (const end of [-1, 1]) {
    const u0 = end < 0 ? -HL : HL - EZ;
    if (L.ends === 'diamonds') {
      // (crossed lines in both end zones: how many is not countable on the pictures)
      c.save(); c.beginPath(); c.rect(X(u0), Y(-HW), EZ * m, 2 * HW * m); c.clip();
      c.strokeStyle = 'rgba(250,250,245,0.9)'; c.lineWidth = 0.12 * m; c.beginPath();
      const d = 2 * HW / 15;
      for (let k = -4; k <= 19; k++) for (const s of [-1, 1]) { const v = -HW + k * d; c.moveTo(X(u0), Y(v)); c.lineTo(X(u0 + EZ), Y(v + s * EZ * 0.7)); }
      c.stroke(); c.restore();
    } else if (L.ends) {
      if (L.ends === 'dark') { c.fillStyle = '#10233c'; c.fillRect(X(u0), Y(-HW), EZ * m, 2 * HW * m); }
      const list = { gold: [[WHITE, 0.34], [NAVY, 0.19], [GOLD]], white: [[NAVY, 0.16], [WHITE]], pale: [[WHITE, 0.22], [NAVY, 0.1], [GOLD]], navy: [[GOLD, 0.2], [WHITE, 0.15], [NAVY]], edged: [[WHITE, 0.2], [GOLD]], dark: [[WHITE, 0.2], [GOLD]] }[L.ends];
      if (L.y < 2019) words('GEORGIA TECH', end * (HL - EZ / 2), 0, 5.62, 42.3, end * Math.PI / 2, list, PLAIN);
      else words('GEORGIA TECH', end * (HL - EZ / 2), 0, 5.2, 45.2, end * Math.PI / 2, list);
    }
  }
  const mark = [[WHITE, 0.3], [NAVY, 0.16], [GOLD]], UP = Math.PI;                        // (UP: upright from the west stand)
  if (L.mid === 'one') GT(0, 0, 1, UP, L.carpet ? [[NAVY, 0.3], [WHITE, 0.2], [GOLD]] : mark);
  if (L.mid?.startsWith('four')) {
    // (each reads from the sideline it lies by)
    const f = L.mid === 'four2' ? -1 : 1;
    for (const s of [-1, 1]) {
      GT(f * s * 15 * YD, s * 10.6, 0.55, s < 0 ? UP : 0, [[WHITE, 0.55], [NAVY, 0.3], [GOLD]]);
      slant('ACC', -f * s * 25 * YD, s * 11, 3.1, 7, s < 0 ? UP : 0, [[WHITE, 0.3], [NAVY, 0.16], ['#d3a243']]);
    }
  }
  // (near the 25s, all upright from the west: ACC at the north on the east side in 2014 and 2016, on the west in 2015, 2017 and from 2020; with it the A-T Fund's name in 2017, ATL from 2020)
  if (L.acc) for (const s of [-1, 1]) {
    slant('ACC', s * 24.5 * YD, L.acc === 2 ? -s * 11.5 : s * 10.7, 2.1, 6.6, UP, [[NAVY, 0.22], [WHITE]], GOLD);
    if (L.fund) words('A-T FUND', s * 24.5 * YD, s * 10.7, 1.1, 8.9, UP, [[WHITE, 0.08], [GOLD]]);
    if (L.atl) words('ATL', s * 24.5 * YD, s * 11.6, 2.5, 6.2, UP, [[NAVY, 0.25], [WHITE]]);
  }
  // ------------------------------------------------------------ numerals, every ten yards, upright to each sideline
  if (!L.numbers) return;
  const modern = L.numbers === 'modern', vn = HW - (modern ? 7.32 : 9.3);
  for (let k = 1; k <= 9; k++) {
    const n = k <= 5 ? k * 10 : (10 - k) * 10, u = (k * 10 - 50) * YD;
    for (const s of [-1, 1]) {
      // (the two digits stand either side of the line, 4 ft wide each)
      String(n).split('').forEach((d, i) => words(d, u + (i ? 1 : -1) * s * 0.85, s * vn, 1.83, 1.12, s < 0 ? Math.PI : 0, [[WHITE]]));
      if (modern && n < 50) {
        const g = k < 5 ? -1 : 1, a = u + g * 1.75;                                     // an arrow toward the nearer goal
        c.fillStyle = WHITE; c.beginPath(); c.moveTo(X(a), Y(s * vn - 0.23)); c.lineTo(X(a), Y(s * vn + 0.23)); c.lineTo(X(a + g * 0.9), Y(s * vn)); c.fill();
      }
    }
  }
}

// ---------------------------------------------------------------- how it lies on the grass
const FRAG = /* glsl */`
    #define BOX(d, h, f) (clamp(((d) + (h)) / (f) + 0.5, 0.0, 1.0) - clamp(((d) - (h)) / (f) + 0.5, 0.0, 1.0))
  vec3 fc = vec3(0.0); float fa = 0.0; vec4 pl;                    // what is laid on the turf so far, and how much of it
  {
    vec2 p = vF, w = max(fwidth(vF), vec2(1e-5)); float px = max(w.x, w.y), pa = sqrt(w.x * w.y), au = abs(p.x), av = abs(p.y);
    float close = 1.0 - smoothstep(0.004, 0.026, pa), mid = 1.0 - smoothstep(0.03, 0.25, pa);
    float n1 = pn(p * 0.23), n2 = pn(p * 1.1 + 7.0), n3 = pn(p * 5.3 + 3.0), n4 = pn(p * 2.3 + 11.0), n5 = pn(p * 21.0 + 5.0);
    pl = pileAt(vW, pn(p * 1.7 + 60.0)); float blade = clamp(0.5 + (pl.r - 0.5) * 1.5, 0.0, 1.0), high = pl.g;    // (the very blades of the turf below)
    float grass = 1.0 - uLook.w;
    // bands of the mower, about 2.1 m wide, 20 degrees off the length of the field (2008)
    if (uMore.x > 0.0) { float q = (p.y + p.x * 0.36) / 2.0, f = fwidth(q); float s = smoothstep(-0.12 - f, 0.12 + f, sin(q * 3.14159)) - 0.5; fc = vec3(0.0); fa = max(0.0, -s) * 0.16 * step(au, 60.0) * step(av, 30.0); }
    // the artificial turf round the grass, its corners round, and the dashes along its edge
    if (uMore.z > 0.0) {
      vec2 e = vec2(au - 56.2, av - 28.2) + 2.6; float d = length(max(e, 0.0)) + min(max(e.x, e.y), 0.0) - 2.6, out_ = (1.0 - step(60.9, au)) * step(-32.4, p.y) * step(p.y, 33.1);
      float rim = smoothstep(-0.5 * px, 0.5 * px + 0.04, d) * out_, along = au > av + 28.0 ? p.y : p.x;
      float dash = BOX(d - 0.35, 0.05, px) * step(fract(along / 1.83), 0.5) * mid;
      fc = mix(vec3(0.092, 0.150, 0.078) * (0.88 + 0.16 * n1 + 0.1 * (blade - 0.5) * close), vec3(0.6, 0.62, 0.58), dash * 0.8); fa = rim;
    }
    // grass a camera can stand on: blades light and dark, tussocks and hollows (the more, the older the field), panels of the mower
    float edge = (1.0 - smoothstep(57.0, 61.0, au)) * (1.0 - smoothstep(27.5, 32.0, av));
    if (grass > 0.5) {
      float seen = 1.0 - smoothstep(0.012, 0.05, pa), t = (n5 - 0.5) * (0.35 + 0.5 * uLook.z) * mid + (n3 - 0.5) * (0.25 + 0.5 * uLook.z) + (n1 - 0.5) * 0.3;
      float s5 = sin(p.x * 0.687223), f5 = fwidth(p.x) * 0.69; if (uLook.y < 0.1) t += 0.22 * smoothstep(-0.05 - f5, 0.05 + f5, s5) - 0.11;
      t += ((pl.r - 0.5) * 3.4 - 0.35 * smoothstep(0.3, 0.0, high)) * seen;
      float g0 = clamp(abs(t) * 0.62, 0.0, t > 0.0 ? 0.6 : 0.8) * edge; vec3 g1 = t > 0.0 ? mix(vec3(0.20, 0.25, 0.085), vec3(0.29, 0.26, 0.12), clamp(n4 * uLook.z + n5 * 0.4, 0.0, 1.0)) : vec3(0.016, 0.024, 0.009);
      fc = mix(fc, g1, g0 / max(g0 + fa * (1.0 - g0), 1e-4)); fa = g0 + fa * (1.0 - g0);
    }
    // where the play is: between the hash marks, most toward midfield; and where the teams stand
    float in_ = 1.0 - smoothstep(uLook.x * 0.45, uLook.x * 1.25, av), at = in_ * (1.0 - smoothstep(24.0, 47.0, au)) + 0.8 * smoothstep(25.2, 26.4, av) * (1.0 - smoothstep(28.0, 30.5, av)) * (1.0 - smoothstep(16.0, 27.0, au));
    float bare = uLook.z * at * smoothstep(0.62 - 0.32 * uLook.z, 0.98, n1 * 0.42 + n2 * 0.38 + n3 * 0.2 + 0.22 * at);
    float dry = max(uLook.z, 0.45) * at * (0.35 + 0.65 * n2) * 0.62;      // (dull along the whole middle in the photographs of the late 2010s too)
    // (cleats: small torn places, dark, thickest in the middle)
    float torn = grass * mid * at * smoothstep(0.74, 0.86, pn(p * 9.0 + 20.0)) * 0.4 * (0.4 + uLook.z);
    vec3 straw = vec3(0.205, 0.19, 0.075), soil = vec3(0.17, 0.115, 0.062) * (0.8 + 0.4 * n3);
    float ga = max(max(dry * 0.8, bare), torn) * grass; vec3 gc = mix(straw, soil, clamp(bare * 1.6 + torn * 2.0, 0.0, 1.0));
    ga *= mix(1.0, smoothstep(0.75, 0.2, high) * 1.15, close);                // (the soil shows between the blades, not on them)
    fc = mix(fc, gc, ga / max(ga + fa * (1.0 - ga), 1e-4)); fa = ga + fa * (1.0 - ga);
    // the lines: exact cover of the pixel; lime wanders and thins, paint breaks on the blades, a carpet's are sewn or crisp
    float lime = uLook.y, amp = 0.018 * lime + 0.006 * grass;
    vec2 q = p + amp * vec2(pn(p.yx * vec2(0.9, 2.0)) - 0.5, pn(p * vec2(0.9, 2.0) + 40.0) - 0.5) * 2.0;
    vec2 b = w + close * mix(0.007, 0.012, grass);
    float hw = mix(0.052, 0.058, lime), line = 0.0, bord = 0.0;
    float u5 = q.x - floor(q.x / 4.572 + 0.5) * 4.572, u1 = q.x - floor(q.x / 0.9144 + 0.5) * 0.9144, qa = abs(q.x), qv = abs(q.y);
    float inX = clamp((45.79 - qa) / b.x + 0.5, 0.0, 1.0), inY = clamp((24.48 - qv) / b.y + 0.5, 0.0, 1.0), endX = clamp((54.96 - qa) / b.x + 0.5, 0.0, 1.0);
    line = BOX(u5, hw, b.x) * inX * inY;
    if (uHash.y > 2.5) {
      float v5 = q.y - floor(q.y / 4.572 + 0.5) * 4.572; inX = clamp((50.39 - qa) / b.x + 0.5, 0.0, 1.0); endX = inX;
      line = max(BOX(u5, hw, b.x) * inY, BOX(v5, hw, b.y) * inY) * inX;
    } else if (uHash.y > 0.0) {
      float hv = 24.384 - uHash.x;
      line = max(line, BOX(u5, 0.3, b.x) * BOX(qv - hv, hw, b.y) * inX);
      if (uHash.y > 1.5) line = max(line, BOX(u1, 0.05, b.x) * max(BOX(qv - hv - 0.305, 0.305, b.y), BOX(qv - 23.98, 0.305, b.y)) * clamp((45.5 - qa) / b.x, 0.0, 1.0));
    }
    line = max(line, max(BOX(qv - 24.384, 0.1, b.y) * endX, BOX(qa - (uHash.y > 2.5 ? 50.292 : 54.864), 0.1, b.x) * inY));
    if (uBorder.x > 0.0) {
      float side = BOX(qv - 24.384 - uBorder.x * 0.5, uBorder.x * 0.5, b.y) * clamp((min(uBorder.y, 54.864 + uBorder.x * uBorder.z) - qa) / b.x + 0.5, 0.0, 1.0);
      side = max(side, uBorder.z * BOX(qa - 54.864 - uBorder.x * 0.5, uBorder.x * 0.5, b.x) * clamp((24.384 + uBorder.x - qv) / b.y + 0.5, 0.0, 1.0));
      bord = side;
    }
    // (the dashes the teams stand behind, 2 m out, from 2002: boxes of the Blender kit stood here, and cast shadows)
    float dv = q.x - floor(q.x / 2.05 + 0.5) * 2.05; if (uMore.w > 0.0) line = max(line, BOX(qv - 26.35, 0.045, b.y) * BOX(dv, 0.56, b.x) * step(qa, 21.5));
    if (uBorder.w > 0.0) {
      float o = uBorder.x, nb = max(BOX(qv - 24.384 - o - uBorder.w * 0.5, uBorder.w * 0.5, b.y) * clamp((54.864 + o + uBorder.w - qa) / b.x + 0.5, 0.0, 1.0), BOX(qa - 54.864 - o - uBorder.w * 0.5, uBorder.w * 0.5, b.x) * clamp((24.384 + o + uBorder.w - qv) / b.y + 0.5, 0.0, 1.0));
      nb *= 0.86; fc = mix(fc, vec3(0.012, 0.028, 0.06), nb / max(nb + fa * (1.0 - nb), 1e-4)); fa = nb + fa * (1.0 - nb);
    }
    // the letters and marks: the canvas's edges drawn sharp again where it is enlarged
    vec4 t = texture2D(map, vMapUv); vec3 tc = t.rgb / max(t.a, 0.004); t.a *= step(qa, 54.95) * step(qv, 24.45);   // (the canvas ends there: its edge would smear outward)
   
    float k = clamp(px / uMore.y, 0.12, 1.0) * 0.5, ta = smoothstep(0.5 - k, 0.5 + k, t.a + (high - 0.45) * 0.7 * close);
    ta = mix(ta, t.a, smoothstep(0.8, 1.6, px / uMore.y));
    // how the paint has held: thin where it is played on, and between the blades
    float hold = 1.0 - (0.10 + 0.25 * lime) * n2 - 0.38 * uLook.z * at * smoothstep(0.35, 0.9, n3 * 0.5 + n1 * 0.6) - 0.35 * lime * smoothstep(0.5, 0.9, n3);
    float foot = clamp(0.55 * n3 + 0.45 * n5 + 0.3 * at, 0.0, 1.0), gap = mix(1.0 - 0.10 * foot, smoothstep(0.02, 0.34, high - 0.16 * foot) * 0.98, close);   // (paint takes on the tips; where feet have been, on fewer)
    float broke = mix(line, smoothstep(0.25, 0.6, line + (high - 0.5) * 0.6), close);
    vec3 white = mix(vec3(0.60, 0.585, 0.53), vec3(0.60, 0.575, 0.49), lime) * (1.0 - 0.16 * n2 * n3 - 0.12 * foot * mid);   // (warm and none too clean: 203, 199, 187 in the photograph of 2025)
    white *= mix(1.0, 0.45 + 1.1 * blade, close);
    tc *= mix(1.0, 0.45 + 1.1 * blade, close);
    float a1 = ta * hold * gap * mix(0.95, 0.84, grass); fc = mix(fc, tc, a1 / max(a1 + fa * (1.0 - a1), 1e-4)); fa = a1 + fa * (1.0 - a1);
    // (what the sprayer or the lime cart let fall beside the line)
    if (grass > 0.5) { vec2 f = b + 0.07; float spill = max(BOX(u5, 0.05, f.x) * inX * inY, max(BOX(qv - 24.384, 0.1, f.y) * endX, BOX(qa - (uHash.y > 2.5 ? 50.292 : 54.864), 0.1, f.x) * inY)); float s = spill * (0.10 + 0.22 * lime * n3) * mid; fc = mix(fc, white, s / max(s + fa * (1.0 - s), 1e-4)); fa = s + fa * (1.0 - s); }
    // (the border is one thin coat over the grass: the turf shows through it)
    float a3 = bord * mix(0.94, 0.62, grass) * (0.86 + 0.14 * n2) * mix(gap, 1.0, 0.45 * (1.0 - grass)); fc = mix(fc, white, a3 / max(a3 + fa * (1.0 - a3), 1e-4)); fa = a3 + fa * (1.0 - a3);
    float a2 = broke * clamp(hold, 0.0, 1.0) * gap * 0.97; fc = mix(fc, white, a2 / max(a2 + fa * (1.0 - a2), 1e-4)); fa = a2 + fa * (1.0 - a2);
  }
  diffuseColor = vec4(fc, clamp(fa, 0.0, 1.0));
  if (diffuseColor.a < 0.002) discard;`;

// The mesh: a plane whose paint follows the year. `centre(year)` gives the middle of the field; fine: a computer's
// (the canvas half as large again).
export function fieldPaint(centre, tilt = 0, fine = !matchMedia('(pointer: coarse)').matches && innerWidth >= 900) {
  const W = fine ? 3072 : 2048, PW = 124, PH = 67, m = W / 110, H = Math.round(49 * m), V = THREE.Vector4;
  const U = { uLook: { value: new V() }, uHash: { value: new THREE.Vector2() }, uBorder: { value: new V() }, uMore: { value: new V(0, 1 / m, 0, 0) }, tPile: { value: pile(fine ? 512 : 256) } };
  const mat = new THREE.MeshStandardMaterial({ transparent: true, roughness: 0.9, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -5, polygonOffsetUnits: -5, map: new THREE.Texture() });
  mat.onBeforeCompile = (sh) => {
    Object.assign(sh.uniforms, U);
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec2 vF, vW;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvF = position.xz; vW = (modelMatrix * vec4(position, 1.0)).xz;');
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', `#include <common>
      varying vec2 vF, vW; uniform vec4 uLook, uBorder; uniform vec2 uHash; uniform vec4 uMore;
      float ph(vec2 p) { p = fract(p * vec2(0.1031, 0.1030)); p += dot(p, p.yx + 33.33); return fract((p.x + p.y) * p.x); }
      float pn(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(ph(i), ph(i + vec2(1.0, 0.0)), f.x), mix(ph(i + vec2(0.0, 1.0)), ph(i + 1.0), f.x), f.y); }${PILE_GLSL}`)
      .replace('#include <map_fragment>', FRAG).replace('#include <normal_fragment_maps>', PILE_LEAN);
  };
  mat.customProgramCacheKey = () => 'gt-field-7';
  const geo = new THREE.PlaneGeometry(PW, PH).rotateX(-Math.PI / 2), uv = geo.attributes.uv;
  for (let i = 0; i < uv.count; i++) uv.setXY(i, (uv.getX(i) - 0.5) * PW / 110 + 0.5, (uv.getY(i) - 0.5) * PH / (H / m) + 0.5);
  const mesh = new THREE.Mesh(geo, mat);
  mesh.name = 'Field paint'; mesh.renderOrder = 3; mesh.receiveShadow = true;
  let shown = -1;
  mesh.userData.field = true;
  mesh.userData.year = (year) => {
    const k = Math.max(0, fieldLook(year)), [x, y, z] = centre(year), L = FIELD[k], B = L.border || [0, 0, 0];
    mesh.position.set(x, y, z); mesh.rotation.y = Math.PI / 2 + (year >= 2002 ? tilt : 0);
    if (k === shown) return;
    shown = k;
    U.uLook.value.set(HW - (L.hash ?? 15), L.lime ?? 0, L.worn ?? 0, L.carpet ?? 0);
    U.uHash.value.set(L.hash ?? 0, L.grid ? 3 : { cross: 1, yard: 2 }[L.ticks] ?? 0);
    U.uBorder.value.set(B[0], B[1], B[2], L.band ?? 0); U.uMore.value.x = L.mown ?? 0; U.uMore.value.z = L.rim ?? 0; U.uMore.value.w = year >= 2002 ? 1 : 0;
    const cv = document.createElement('canvas'); cv.width = W; cv.height = H;
    paint(cv.getContext('2d'), W, H, m, L);
    const tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 8;
    // (the canvas is let go once the picture is on the graphics card, and the last look's texture
    // with it: a phone holds one at a time)
    tex.onUpdate = () => { tex.onUpdate = null; cv.width = cv.height = 1; };
    mat.map?.dispose(); mat.map = tex;
  };
  return mesh;
}

export { pile, PILE, PILE_GLSL, PILE_LEAN };
