// What the stadium's boards show, from 2009: the south video board, its lit wings, the ribbons, the lettering on the Wardlaw
// Center and the padded wall under the end stands. Read off the photographs of 17 November 2012 (img/yb/2012/cm_7e3f9363b298)
// and 31 October 2020 (img/yb/2020/cm_c5a04808d222, through fits/cmc5a0-2020.json) and those of 2013, 2023 and 2025. The
// advertisers' panels are left as plain colour; the picture on the screen and the clock are illustrative (a kickoff, no score).
import * as THREE from 'three';
import { BUILD } from './buildings.js';

const NAVY = '#0c1b33', GOLD = '#b9a05c', PALE = '#e9e6dc';

// a flat face with a picture on it; lit: diodes (as bright as a white wall in sun; at night the camera is set for the field)
function face(w, h, px, draw, lit = 0) {
  if (typeof document === 'undefined') return new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshStandardMaterial());   // (tools/grant_model.mjs)
  const cv = document.createElement('canvas'); cv.width = Math.round(w * px); cv.height = Math.round(h * px);
  const c = cv.getContext('2d'); c.scale(px, px); draw(c, w, h);
  const map = new THREE.CanvasTexture(cv); map.colorSpace = THREE.SRGBColorSpace; map.anisotropy = 8;
  map.onUpdate = () => { map.onUpdate = null; cv.width = cv.height = 1; };
  const m = lit ? new THREE.MeshBasicMaterial({ map }) : new THREE.MeshStandardMaterial({ map, roughness: 0.75, transparent: true, alphaTest: 0.3 });
  const o = new THREE.Mesh(new THREE.PlaneGeometry(w, h), m);
  if (lit) o.onBeforeRender = () => { m.color.setScalar(lit * (1.1 + 0.5 * BUILD.uNight.value)); };
  o.castShadow = false; o.receiveShadow = !lit;
  return o;
}
const say = (c, s, x, y, h, colour, w, face_ = '800') => {
  c.save(); c.translate(x, y); c.font = `${face_} 10px Arial, Helvetica, sans-serif`; c.textAlign = 'center'; c.textBaseline = 'alphabetic'; c.fillStyle = colour;
  const kx = w ? w / c.measureText(s).width : h / 7.16; c.scale(kx, h / 7.16); c.fillText(s, 0, 3.58); c.restore();
};
// the interlocked GT, `w` wide about (x, y)
export function monogram(c, x, y, w, colour, edge) {
  c.save(); c.translate(x, y); c.scale(w / 16.1, w / 16.1);
  const g = new Path2D(), t = new Path2D();
  g.ellipse(-2.27, -0.6, 5.47, 4.27, 0, -0.99, 0.86, true); g.lineTo(2.17, 3.17); g.lineTo(2.17, -0.17); g.lineTo(0.6, -0.17); g.ellipse(-2, -0.67, 3.33, 2.5, 0, 0.62, -0.75, false); g.lineTo(0.6, -2); g.lineTo(2.17, -2); g.lineTo(2.17, -4.93); g.lineTo(0.4, -4.93); g.closePath();
  [[-1.4, -1.83], [8.4, -1.83], [8.4, 1], [6.83, 1], [6.83, -0.17], [4.83, -0.17], [4.83, 3.5], [5.67, 3.5], [5.67, 5.33], [1.9, 5.33], [1.9, 3.5], [2.83, 3.5], [2.83, -0.17], [0.03, -0.17], [0.03, 0.93], [-1.4, 0.93]].forEach((p, i) => t[i ? 'lineTo' : 'moveTo'](...p)); t.closePath();
  for (const p of [g, t]) { c.strokeStyle = edge; c.lineWidth = 0.9; c.stroke(p); c.fillStyle = colour; c.fill(p); }
  c.restore();
}

export const monogramFace = (w, h, colour, edge) => face(w, h, 64, (c) => { c.translate(w / 2, h / 2); c.scale(1, h / w * 1.52); monogram(c, 0, 0, w * 0.94, colour, edge); });

// the picture on the screen: the field from the press box, out of focus (what it showed on 31 October 2020)
function picture(c, x, y, w, h) {
  c.save(); c.beginPath(); c.rect(x, y, w, h); c.clip();
  const g = c.createLinearGradient(0, y, 0, y + h); g.addColorStop(0, '#6f7480'); g.addColorStop(0.16, '#8f8d86'); g.addColorStop(0.2, '#3f7d34'); g.addColorStop(1, '#57a344'); c.fillStyle = g; c.fillRect(x, y, w, h);
  let s = 7; const r = () => ((s = (s * 16807) % 2147483647) / 2147483647);
  for (let i = 0; i < 700; i++) { c.fillStyle = ['#e8e2d0', '#c9a94e', '#22304c', '#b58a6a'][i % 4]; c.fillRect(x + r() * w, y + r() * h * 0.18, w * 0.006, h * 0.012); }
  c.strokeStyle = 'rgba(255,255,255,0.75)'; c.lineWidth = h * 0.007;
  for (let k = -9; k <= 9; k++) { c.beginPath(); c.moveTo(x + w * (0.5 + k * 0.062), y + h * 0.2); c.lineTo(x + w * (0.44 + k * 0.17), y + h); c.stroke(); }
  for (let i = 0; i < 22; i++) { const a = x + w * (0.5 + (r() - 0.5) * 0.42), b = y + h * (0.42 + r() * 0.36); c.fillStyle = i % 2 ? '#f4f2ea' : '#b79a4c'; c.beginPath(); c.ellipse(a, b, w * 0.007, h * 0.03, 0, 0, 7); c.fill(); }
  c.restore();
}

// 28.8 by 14.85 m, the sides 4.9 m wide and only 8.9 m deep (fits/cm-o3-2010.json): `late`, as in 2020 (the picture down to the score line, sides
// in panels), else as in 2012
export const BOARD_T = [[-14.4, 7.43], [14.4, 7.43], [14.4, -1.47], [9.5, -1.47], [9.5, -7.43], [-9.5, -7.43], [-9.5, -1.47], [-14.4, -1.47]];
export function boardFace(late, px = 30) {
  const o = face(28.8, 14.85, px, (c, w, h) => {
    c.fillStyle = NAVY; c.fillRect(0, 0, w, h);
    const x0 = 4.95, sw = 18.9;
    say(c, 'GEORGIA TECH', 4.6, 0.68, 0.8, GOLD, 7.4); say(c, 'YELLOW JACKETS', 23.8, 0.68, 0.8, GOLD, 8.8);
    picture(c, x0, 1.3, sw, 10.4);
    const y = 11.7; c.fillStyle = '#070c16'; c.fillRect(x0, y, sw, 2);
    const cells = [['1', 0.8, 'DOWN'], ['10', 2.7, 'TO GO'], ['35', 4.6, 'BALL ON'], ['1', 6.5, 'QTR'], ['15:00', 9.1, ''], ['0', 12.4, 'GA TECH'], ['0', 16.8, 'GUEST']];
    for (const [v, x, n] of cells) { c.strokeStyle = '#c9c6bb'; c.lineWidth = 0.07; const hw = v.length > 2 ? 1.25 : 0.72; c.strokeRect(x0 + x + 0.3 - hw + 0.4, y + 0.55, hw * 2, 1.2); say(c, v, x0 + x + 0.7, y + 1.15, 0.8, '#ffc45a'); if (n) say(c, n, x0 + x + 0.7, y + 0.3, 0.26, '#e6e3d8'); }
    if (!late) say(c, 'NATIONAL CHAMPIONS  1917, 1928, 1952, 1990', w / 2, 14.28, 0.62, PALE, 17);
    // the side panels: the monogram on the left; plain where advertisers' were
    const P = (x, yy, hh, k) => { c.fillStyle = k; c.fillRect(x, yy, 4.4, hh); };
    P(0.25, 1.5, 3.6, '#13274a'); monogram(c, 2.45, 3.3, 3.3, GOLD, '#ffffff'); P(0.25, 5.3, 3.4, late ? '#24466f' : '#a65a3c');
    P(24.15, 1.5, 3.6, late ? '#b06a35' : '#13274a'); P(24.15, 5.3, 3.4, late ? '#1a2c49' : '#cfccc2');
    if (!late) say(c, 'TECH', 26.35, 3.3, 1.1, GOLD);
  }, 1);
  const g = new THREE.ShapeGeometry(new THREE.Shape(BOARD_T.map(([x, y]) => new THREE.Vector2(x, y)))), p = g.attributes.position, uv = g.attributes.uv;
  for (let i = 0; i < p.count; i++) uv.setXY(i, p.getX(i) / 28.8 + 0.5, p.getY(i) / 14.85 + 0.5);
  o.geometry.dispose(); o.geometry = g; return o;
}
// the board before it, 20.2 by 15.2 m, as on the photograph of 24 November 2007 (img/yb/2007/cm_3254e08d8b70): a strip of red and
// white on top, the score's row in orange, the picture under it, plain panels where advertisers' were, the champions' line
export const stackFace = () => face(20.2, 15.2, 30, (c, w, h) => {
  const R = (x, y, a, b, k) => { c.fillStyle = k; c.fillRect(x, y, a, b); };
  R(0, 0, w, h, '#0d1626'); R(0.1, 0.1, 9.9, 2.4, '#a8283a'); R(10.1, 0.1, 10, 2.4, '#e9e6e0');
  picture(c, 4.9, 6.4, 10.2, 7.2); R(4.9, 2.8, 10.2, 3.3, '#090d14');
  for (const [v, x, y, s] of [['0', 6.2, 4.1, 1.4], ['15:00', 10, 4.1, 1.1], ['0', 13.8, 4.1, 1.4], ['1', 7.4, 5.5, 0.6], ['10', 9.4, 5.5, 0.6], ['35', 11.4, 5.5, 0.6]]) say(c, v, x, y, s, '#ff9a3c');
  [[2.9, '#e8e6df'], [6.4, '#9c2434'], [10, '#a52a36']].forEach(([y, k]) => R(0.2, y, 4.4, 3.2, k));
  R(15.4, 2.9, 4.6, 3.2, '#17294a'); R(15.4, 6.4, 4.6, 7.1, '#e8e8ea');
  say(c, 'NATIONAL CHAMPIONS  1917, 1928, 1952, 1990', w / 2, 14.4, 0.5, PALE, 13);
}, 1);
// the lit wings beside it, 14.4 by 3.4 m
export const wingFace = (late) => face(14.6, 3.9, 24, (c, w, h) => {
  if (late) { const g = c.createLinearGradient(0, 0, w, 0); g.addColorStop(0, '#0d2a86'); g.addColorStop(1, '#1b49c4'); c.fillStyle = g; c.fillRect(0, 0, w, h); monogram(c, 2.4, h / 2, 3.2, GOLD, '#ffffff'); say(c, 'YELLOW JACKETS', 9, h / 2, 1.15, '#ffffff', 9); return; }
  ['#a83a36', '#dcd9d0', '#274a80'].forEach((k, i) => { c.fillStyle = k; c.fillRect(i * w / 3 + 0.06, 0.06, w / 3 - 0.12, h - 0.12); });
}, late ? 1 : 0.62);
// a ribbon: blue diodes with the school's name running along it (pale blue on the photographs of 2023 and 2025)
export const ribbonFace = (len, h = 1) => face(len, h, 28, (c, w) => {
  const g = c.createLinearGradient(0, 0, w, 0); for (let i = 0; i <= 6; i++) g.addColorStop(i / 6, i % 2 ? '#58b4ee' : '#1660c4'); c.fillStyle = g; c.fillRect(0, 0, w, h);
  const n = Math.max(1, Math.floor(w / Math.max(9, h * 6.4))); for (let i = 0; i < n; i++) say(c, i % 2 ? 'YELLOW JACKETS' : 'GEORGIA TECH', (i + 0.5) * w / n, h / 2, h * 0.52, '#ffffff', w / n * 0.9);
}, 1);
// dark capitals on the parapet either side of the board, gold on the base wall (2012: 'Georgia Tech'; 2020: the institute's name)
export const lettering = (s, w, h, colour) => face(w, h * 1.5, 40, (c) => say(c, s, w / 2, h * 0.75, h, colour, w * 0.97, '700'));
// a length of the gold band of names (seen in 2009-12): white slanted capitals edged dark, the first name small over the last, two white stripes with a dark line between one
// name and the next, their ends slanted. names: [first, last, where along it, width]; from `end` on it is white
export const goldBand = (len, h, ground, names, end) => face(len, h, 52, (c, w) => {
  c.fillStyle = ground; c.fillRect(0, 0, w, h); c.fillStyle = '#dfe0de'; c.fillRect(end, 0, w, h);
  const word = (s, x, y, l, size) => {
    c.save(); c.translate(x, y); c.transform(1, 0, -0.32, 1, 0, 0); c.font = '900 10px "Arial Black", Arial, Helvetica, sans-serif'; c.textAlign = 'center'; c.lineJoin = 'round';
    c.scale(l / c.measureText(s).width, size / 7.16); c.strokeStyle = '#4b3d3c'; c.lineWidth = 2.6; c.strokeText(s, 0, 0); c.fillStyle = '#f2f0ea'; c.fillText(s, 0, 0); c.restore();
  };
  names.forEach(([a, b, x, l], i) => {
    if (x > -8 && x < w + 8) { word(b, x, h * 0.86, l, h * 0.42); if (a) word(a, x - l / 2 + Math.min(l * 0.8, a.length * 0.235) / 2 + 0.3, h * 0.36, Math.min(l * 0.8, a.length * 0.235), h * 0.2); }
    const n = names[i + 1]; if (!n) return;
    const p = x + l / 2 + 0.35, q = n[2] - n[3] / 2 - 0.3, m = (p + q) / 2, r = Math.min(1, (q - p) / 2);
    if (r > 0.3) for (const [y0, y1] of [[0.36, 0.52], [0.58, 0.74]]) { c.beginPath(); c.moveTo(m - r + 0.1, h * y0); c.lineTo(m + r + 0.1, h * y0); c.lineTo(m + r - 0.05, h * y1); c.lineTo(m - r - 0.05, h * y1); c.closePath(); c.fillStyle = '#f2f0ea'; c.fill(); }
  });
});
// a section's sign: white on brown, a white edge
export const signFace = (s, w, h) => face(w, h, 90, (c) => { c.fillStyle = '#e8e4da'; c.fillRect(0, 0, w, h); c.fillStyle = '#8f5236'; c.fillRect(0.03, 0.03, w - 0.06, h - 0.06); say(c, 'SECTION', w / 2, h * 0.24, h * 0.12, '#f4f0e6', w * 0.6); say(c, s, w / 2, h * 0.62, h * 0.4, '#f4f0e6', w * 0.78); });
// the pads along the wall under the end stands: navy vinyl in sections, pale roundels between (advertisers' marks left out)
// `plain`: no marks, as in August 2025
export const endPads = (len, h, plain = false) => face(len, h, 22, (c, w) => {
  c.fillStyle = '#12263f'; c.fillRect(0, 0, w, h);
  const n = Math.round(w / 2.44);
  for (let i = 0; i < n; i++) { const x = i * w / n; c.fillStyle = `rgba(0,0,0,${0.08 + 0.12 * ((i * 7) % 3) / 2})`; c.fillRect(x, 0, w / n, h); c.fillStyle = 'rgba(190,205,225,0.16)'; c.fillRect(x + 0.05, 0, 0.05, h); }
  c.fillStyle = 'rgba(255,255,255,0.16)'; c.fillRect(0, 0, w, 0.07); c.fillStyle = 'rgba(0,0,0,0.35)'; c.fillRect(0, h - 0.12, w, 0.12);
  if (plain) return;
  const m = Math.max(2, Math.round(w / 9));
  for (let i = 0; i < m; i++) { const x = (i + 0.5) * w / m; if (i % 2 === 0) { monogram(c, x, h / 2, h * 1.05, GOLD, '#ffffff'); continue; } c.fillStyle = PALE; c.beginPath(); c.ellipse(x, h / 2, h * 0.8, h * 0.42, 0, 0, 7); c.fill(); c.fillStyle = NAVY; c.font = `800 ${h * 0.4}px Arial`; say(c, 'TECH', x, h / 2, h * 0.3, NAVY); }
});
// a gate's board: two lines, white on dark brown in a white edge (Gates 8, 9 and 10, photographs of 2012 and 2013)
// (tone: the sections' boards of 2025 are navy)
export const plate = (a, b, w, h, tone = '#8c4a2c') => face(w, h, 160, (c) => { c.fillStyle = '#e8e4d8'; c.fillRect(0, 0, w, h); c.fillStyle = tone; c.fillRect(w * 0.05, w * 0.05, w * 0.9, h - w * 0.1); say(c, a, w / 2, h * 0.27, h * 0.2, '#f1ede2', w * 0.66); say(c, b, w / 2, h * 0.64, h * 0.36, '#f1ede2', b.length > 1 ? w * 0.5 : w * 0.26); });
