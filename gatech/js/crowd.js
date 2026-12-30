// The crowd in the stands on game day (guidebook 5.37). One spectator to a seat, for every stand
// there has been: the seats are read off the stand's own steps (stadium.js: aRow, aAlong, aPlan), by
// the rule its shader paints them with, so a figure and the painted one it stands for are the same.
// Near the camera real bodies (humans.js), full and then cut down; beyond them, as far as one sees, a small
// picture each of those same bodies, taken from eight sides and two heights when game day begins (Shots, below) and
// lit and dressed one by one as they are drawn; paint only until the figures' files are in, or if they never are.
// What they wear goes by the year, by rule, in tones judged from the photographs named beside them. The
// share of seats taken is the reported crowds' (data/grantAttendance.js). What they hold is of the time, and generic:
// no picture was followed for any one of them.
import * as THREE from 'three';
import { BUILD } from './buildings.js';
import { LOD } from './cells.js';
import { occupancy } from './data/grantAttendance.js';
import { CROWD } from './stadium.js';
import { litByBanks } from './floodlight.js';
import { FIELD } from './data/site.js';
import { Pools, peopleData, loadHumans, maskMaterial, handIn, shifted, WATCH, FT } from './humans.js';

const lin = (h) => { const c = new THREE.Color(h); return [c.r, c.g, c.b]; };
// (the darkest tones were read off photographs, shade and all; no cloth or hair is so black: new black cotton sends back about 4%)
const cloth = (h) => lin(h).map((v) => 0.036 + 0.964 * v);
// Sixteen coats, shirts and dresses, as many of each as there were (tones by eye):
const TOPS = [
  // gold, white and navy above all, with whatever else was in the wardrobe (cm_4ccc 2008, cm_0584 2007, cm_35f7 2018, cm_d6dc 2025)
  // (duller than they look up close: measured, a crowd here has half the chroma of new cloth; tests in cm_3254, cm_0584, cm_35f7, cm_c5a0)
  [2003, ['#b09c72', '#c0b494', '#9c8c6a', '#485674', '#2a3450', '#d4d4d2', '#c6c8cc', '#dcdbd8', '#aeb6c2', '#1c2230', '#2a3a5c', '#c2a468', '#26272c', '#85888e', '#7d8894', '#74403e']],
  [1985, ['#b89c62', '#ae9464', '#c8b68a', '#d6d6d4', '#dcdbd8', '#c9cacd', '#bcae9a', '#b2bcc8', '#20283a', '#2a3346', '#1c2230', '#85888e', '#72818f', '#80463e', '#525e50', '#2b2a2c']],
  [1968, ['#c6a25a', '#d0b888', '#ae8f58', '#e0dcce', '#e4e0d4', '#d6d2c4', '#dcd8cc', '#b8c6d2', '#8c6f54', '#5e4a3a', '#2a3346', '#23272f', '#8e4a3e', '#5d6e58', '#768ba4', '#7d7a74']],
  // light shirts and coats, dark suits among them (AJC negatives 14020 and 14085, 1962; Lane Brothers 1858, 1947)
  [1946, ['#dedbd0', '#e4e1d6', '#d6d2c4', '#dcd8ca', '#cfcaba', '#c0ccd6', '#d8c9a0', '#2c3038', '#383c44', '#22283a', '#54432f', '#5e6068', '#8a7c66', '#74695a', '#8a3a34', '#4c5a50']],
  // overcoats and suits, near black in the prints, a white shirt here and there (AJC 12661 and 12670, 1939; Lane 1853, 1945)
  [1920, ['#25272d', '#2c2f36', '#33363e', '#20222a', '#2a2622', '#3b3026', '#4a3b2c', '#1e2538', '#252e46', '#4c5058', '#5e6066', '#6c5d48', '#857658', '#8a8273', '#5a4c3e', '#cfc9b8']],
  // (light shirts among the dark coats: VA479 and VA481, about 1914)
  [0, ['#26272c', '#2f3036', '#1f2026', '#2c2722', '#3e3226', '#4c3d2e', '#22283a', '#54565c', '#6a5c48', '#857658', '#dcd8ca', '#e0dcce', '#d4cfbe', '#dad5c6', '#cfc9b8', '#b8b09c']],
];
// The same where a photograph or the yearbook shows the coats of the very game: 17 November 1962 (dark jackets, a white shirt and
// a tie; Blueprint 1963 p. 10-11), and November 2007 (black and dark jackets, cm_3254)
const COATS = {
  1962: ['#24262c', '#2c2e35', '#1f232e', '#33363e', '#3a342e', '#4a3e32', '#5a5c62', '#6c6458', '#8a7c66', '#a89878', '#2a3346', '#7a4238', '#d2cfc6', '#c9c6bc', '#8e8a80', '#4c5a50'],
  2007: ['#b09c72', '#bcae8c', '#9c8c6a', '#485674', '#2a3450', '#cfcfcd', '#1a1b1f', '#d6d5d2', '#8c9096', '#1c2230', '#232a3a', '#171a22', '#26272c', '#6f7278', '#5c5448', '#74403e'],
};
const LEGS = [[2003, ['#26334d', '#3a4a66', '#a08e68', '#8f7d5c', '#22242a', '#55585e', '#b8ab8c', '#1c2436']], [1968, ['#33486a', '#2c3d58', '#4a6184', '#9c8a66', '#7d6b4c', '#22242a', '#5a5248', '#c4bca6']], [1946, ['#3e4149', '#55585f', '#5d4b38', '#8c7d62', '#26324a', '#2a2c32', '#a3977c', '#6e6a62']], [0, ['#2c2e34', '#3a3c42', '#26282e', '#4a3d2e', '#26304a', '#33302c', '#55524c', '#6a5e4a']]];
// (before 1963 the photographs of these stands show next to nobody of the last tones)
const SKINS = ['#bd9073', '#b5886b', '#aa7a5b', '#b2876c', '#a37253', '#946344', '#6e4630', '#4c2f24'], SKINS0 = ['#bd9073', '#b5886b', '#aa7a5b', '#b2876c', '#b88c72', '#b08269', '#a6795d', '#bb9178'];
const HAIR = ['#241a14', '#2e2018', '#4a3220', '#5a3e28', '#16120f', '#1c1613', '#8a7048', '#96938e'];
const FELTS = ['#9a8a68', '#b3a684', '#42444a', '#35373c', '#4a3a2c', '#5c4a38', '#6e6a62', '#2a2b30'], CAPS = ['#b09a6c', '#7c7e84', '#1a2130', '#1e2534', '#d0cec8', '#c8c6c0', '#24262c', '#74403c'];
const era = (sets, y) => sets.find(([from]) => y >= from)[1];
const hatted = (y) => (y < 1946 ? 0.78 : y < 1960 ? 0.34 : y < 1975 ? 0.12 : 0.34);
// Blocks of one colour, only where a photograph taken here in that year shows them: [x0, z0, x1, z1], heights over the field, colour,
// the share of the seats there that wear it, thinning out at the edges. (the last of a year: those scattered through the rest)
const BLOCKS = {
  // Georgia, in red: the south-east corner, the south end of the west deck, and scattered over the rest (cm_3254, cm_0584)
  2007: [[60, 50, 128, 110, 14, 60, '#8e333e', 0.72], [195, 60, 262, 130, -2, 60, '#8e333e', 0.6], [120, 88, 195, 130, -2, 30, '#8e333e', 0.3], [60, -130, 320, 160, -2, 60, '#8e333e', 0.07]],
  // Clemson, in orange, 22 September: the north deck, most of all its east end, and the east stand; the lower north stand in white and gold (cm_35f7)
  2018: [[176, -140, 240, -62, 14, 60, '#bb5a42', 0.52], [120, -140, 176, -62, 14, 60, '#bb5a42', 0.3], [200, -100, 262, 110, -2, 14, '#bb5a42', 0.24], [168, -100, 186, -50, -2, 11, '#e9e7e0', 0.85], [60, -130, 320, 160, -2, 60, '#bb5a42', 0.08]],
  // the white-out of 24 October (evidence/grant-field/game-day.md)
  2015: [[60, -140, 320, 160, -2, 60, '#e6e4de', 0.62]],
  // Virginia Tech, in maroon, round the south-east corner from where the picture was taken (cm_d6dc)
  2025: [[196, 56, 262, 130, -2, 13, '#5c1c30', 0.55], [60, -130, 320, 160, -2, 60, '#5c1c30', 0.05]],
};
// (a colour of the house's own in a block, not the visitors')
const OURS = new Set(['#e9e7e0', '#e6e4de']);
const NB = 5, arr = (n) => ({ value: Array.from({ length: n }, () => new THREE.Vector3()) });
// what the painted figures (stadium.js) and those here are dressed by; filled for the year by `dress`
export const LOOKS = { uTop: arr(16), uLeg: arr(8), uSkinC: arr(8), uHairC: arr(8), uHatC: arr(8), uHatK: { value: 0 }, uBlock: { value: Array.from({ length: NB }, () => new THREE.Vector4()) }, uBlockY: { value: Array.from({ length: NB }, () => new THREE.Vector3()) }, uBlockC: arr(NB), uTopM: { value: new THREE.Vector3() }, uFrom: { value: new THREE.Vector4(0, 0, 0, 1) } };
let dressed = null;
function dress(year, gy) {
  const y = Math.floor(year); if (dressed === y + ':' + gy) return; dressed = y + ':' + gy;
  const put = (u, l, as = lin) => l.forEach((h, i) => u.value[i].set(...as(h)));
  put(LOOKS.uTop, COATS[y] ?? era(TOPS, y), cloth); put(LOOKS.uLeg, era(LEGS, y), cloth); put(LOOKS.uSkinC, y < 1963 ? SKINS0 : SKINS); put(LOOKS.uHairC, HAIR); put(LOOKS.uHatC, y < 1960 ? FELTS : CAPS, cloth); LOOKS.uTopM.value.set(0, 0, 0); for (const v of LOOKS.uTop.value) LOOKS.uTopM.value.addScaledVector(v, 0.98 / 16); LOOKS.uHatK.value = hatted(y);
  for (let i = 0; i < NB; i++) { const b = BLOCKS[y]?.[i]; LOOKS.uBlockY.value[i].set(b ? gy + b[4] : 0, b ? gy + b[5] : 0, b ? b[7] + (OURS.has(b[6]) ? 2 : 0) : 0); if (b) { LOOKS.uBlock.value[i].set(b[0], b[1], b[2], b[3]); LOOKS.uBlockC.value[i].set(...lin(b[6])); } }
}
// (h: four numbers of the seat's own, p: where it is)
export const LOOK = /* glsl */`
  uniform vec3 uTopM, uTop[16], uLeg[8], uSkinC[8], uHairC[8], uHatC[8], uBlockY[${NB}], uBlockC[${NB}]; uniform vec4 uBlock[${NB}]; uniform float uHatK; float guest;
  float fanHat() { return uHatK; }
  float fanSuit() { return uYear < 1946.0 ? 0.85 : uYear < 1968.0 ? 0.7 : 0.0; }   // (Blueprint 1963, p. 10-11; the prints before it)
  vec3 fanTop(vec4 h, vec3 p) {
    vec3 c = uTop[int(min(h.x * 16.0, 15.0))]; guest = step(0.94, fract(h.y * 17.3 + h.z * 6.1)) * step(uBlockY[0].z, 0.0); float own = fract(h.x * 13.7 + h.w * 5.1 + h.y * 3.3);
    for (int i = 0; i < ${NB}; i++) if (uBlockY[i].z > 0.0 && p.y > uBlockY[i].x && p.y < uBlockY[i].y) { vec2 e = min(p.xz - uBlock[i].xy, uBlock[i].zw - p.xz); if (own < mod(uBlockY[i].z, 2.0) * smoothstep(-4.0, 9.0, min(e.x, e.y))) { c = uBlockC[i]; guest = step(uBlockY[i].z, 1.5); break; } }
    return c * (0.78 + 0.4 * h.w);
  }
  vec3 fanLegs(vec4 h, vec3 top) { return uYear < 1946.0 && h.x < 0.7 ? top : uLeg[int(min(h.y * 7.99, 7.0))]; }
  vec3 fanSkin(vec4 h) { return uSkinC[int(min(h.y * 8.0, 7.0))]; }
  vec3 fanHair(vec4 h) { return uHairC[h.y > 0.7 && uYear >= 1963.0 ? 4 : int(min(h.z * 8.0, 7.0))]; }
  vec3 fanCap(vec4 h) { return uHatC[int(min(h.w / max(uHatK, 0.01) * 8.0, 7.0))]; }`;
// (the same for a real body)
const pick = (l, h) => { const v = l[Math.min(l.length - 1, Math.floor(h * l.length))].value ?? l[Math.min(l.length - 1, Math.floor(h * l.length))]; return [v.x, v.y, v.z]; };
let guest = 0;
function topOf(h, x, y, z) {
  let c = pick(LOOKS.uTop.value, h[0]); guest = fr(h[1] * 17.3 + h[2] * 6.1) >= 0.94 && LOOKS.uBlockY.value[0].z <= 0 ? 1 : 0; const own = fr(h[0] * 13.7 + h[3] * 5.1 + h[1] * 3.3);
  for (let i = 0; i < NB; i++) { const b = LOOKS.uBlock.value[i], q = LOOKS.uBlockY.value[i]; if (q.z > 0 && y > q.x && y < q.y && own < (q.z % 2) * soft((Math.min(x - b.x, z - b.y, b.z - x, b.w - z) + 4) / 13)) { c = LOOKS.uBlockC.value[i].toArray(); guest = q.z < 1.5 ? 1 : 0; break; } }
  const k = 0.78 + 0.4 * h[3]; return [c[0] * k, c[1] * k, c[2] * k];
}

const fr = (x) => x - Math.floor(x), hash = (a, b) => fr(Math.sin(a * 12.9898 + b * 78.233) * 43758.5453);
// how glad the place must be for one to get up: soonest near the play and a whole patch at a time, so that it spreads along the
// stand; those on the wrong side of it hardly at all. (uFrom: where the ball is, and which side has done well: 1 Tech, -1 the
// visitors. Where no photograph shows the visitors' seats, one in sixteen anywhere is taken for theirs, which is a guess)
const LAG = /* glsl */`uniform vec4 uFrom; float lagOf(vec3 S, vec4 h) { return 0.06 + 0.24 * h.z + 0.26 * smoothstep(15.0, 130.0, distance(S.xz, uFrom.xy)) + 0.12 * (0.5 + 0.5 * sin(S.x * 0.21 + S.z * 0.13) * cos(S.z * 0.17 - S.x * 0.11 + S.y * 0.4)) + 0.62 * (uFrom.w > 0.0 ? guest : 1.0 - guest); }`;
export const lagOf = (p) => { const q = LOOKS.uFrom.value, d = FACE((Math.hypot(p.x - q.x, p.z - q.y) - 15) / 115); return 0.06 + 0.24 * p.h[2] + 0.26 * d * d * (3 - 2 * d) + 0.12 * (0.5 + 0.5 * Math.sin(p.x * 0.21 + p.z * 0.13) * Math.cos(p.z * 0.17 - p.x * 0.11 + p.yy * 0.4)) + 0.62 * (q.w > 0 ? p.guest : 1 - p.guest); };
// ---- from a seat one sees the field: whoever would hide it stays down when the rest get up, and one who stands all through before the
// eye is not there. SIGHT: the eye, and the field's middle, half sizes and level; x0 of the eye 1e9: nobody is sitting
export const SIGHT = { uSee: { value: new THREE.Vector3(1e9, 0, 0) }, uPitch: { value: new THREE.Vector4() } }, HALF = [24.4 - 3, 50.3 - 3], HEAD = 1.36, TALL = 1.92;
// does a head this high (y) hide the field from the eye? The line runs to the ground 3 m inside the near line
export const hides = (x, y, z) => {
  const E = SIGHT.uSee.value, F = SIGHT.uPitch.value, dx = x - E.x, dz = z - E.z, D = Math.hypot(dx, dz); if (E.x > 1e8 || D < 1e-3) return false;
  for (const o of [0, 0.3, -0.3]) {
    const ux = dx - dz / D * o, uz = dz + dx / D * o, a = [(F.x - E.x - HALF[0]) / ux, (F.x - E.x + HALF[0]) / ux].sort((p, q) => p - q), b = [(F.y - E.z - HALF[1]) / uz, (F.y - E.z + HALF[1]) / uz].sort((p, q) => p - q), t = Math.max(a[0], b[0]);
    if (t > 1 && t < Math.min(a[1], b[1]) && y > E.y + (F.z - E.y) / t) return true;
  }
  return false;
};
const SEEN = /* glsl */`uniform vec3 uSee; uniform vec4 uPitch;
  bool hides(vec3 P) { vec2 d = P.xz - uSee.xz; if (uSee.x > 1e8) return false; d += vec2(lessThan(abs(d), vec2(1e-3))) * 2e-3; vec2 a = (uPitch.xy - uSee.xz - vec2(${HALF})) / d, b = (uPitch.xy - uSee.xz + vec2(${HALF})) / d, lo = min(a, b), hi = max(a, b); float t = max(lo.x, lo.y); return t > 1.0 && t < min(hi.x, hi.y) && P.y > uSee.y + (uPitch.z - uSee.y) / t; }`.replaceAll('vec2(' + HALF + ')', `vec2(${HALF[0].toFixed(2)}, ${HALF[1].toFixed(2)})`);
const CHUNK = 14, UP = 100;                       // (added to the heading of one who stands all through)
// who has come: singly, in twos and threes, and by the block, so that a thin house is thin in patches (stadium.js paints by the same rule)
const taken = (row, k, fill) => hash(row, k) < fill + Math.min(fill, 1 - fill) * 0.85 * (hash(row + 3, Math.floor(k / 3)) + hash(Math.floor(row / 5) + 91, Math.floor(k / 13)) - 1);

// a stand's seats: [x, y, z, heading, four numbers of its own]; `aisle`: filled with the places on the aisles' steps
// (`plan`: filled with every place on an aisle and every empty seat, by row, for those who come and go)
export function seatsOf(mesh, fill, aisle, plan) {
  const g = mesh.geometry, P = g.attributes.position.array, R = g.attributes.aRow.array, A = g.attributes.aAlong.array, N = g.attributes.aPlan.array, out = [], v = new THREE.Vector3(), f = new THREE.Vector3(), M = mesh.matrixWorld;
  const T = 0.7;                                   // (how far back on the step one sits)
  for (let q = 0; q + 6 <= R.length / 2; q += 6) {
    if (R[q * 2 + 1] !== 1) continue;              // (treads only; corners: front a, back c, front b, b, c, back d)
    const a = q, c = q + 1, b = q + 2, d = q + 5, row = Math.round(R[a * 2]);
    if (R[c * 2] <= R[a * 2]) continue;
    const al0 = A[a] + (A[c] - A[a]) * T, al1 = A[b] + (A[d] - A[b]) * T, lo = Math.min(al0, al1), hi = Math.max(al0, al1);
    if (hi - lo < 0.05) continue;
    const every = N[a * 4] > 0.5 ? N[a * 4] : 14, vr = N[a * 4 + 1], vn = N[a * 4 + 2], ve = N[a * 4 + 3];
    const K = g.attributes.aKnot?.array, ks = K ? K[a * 2 + 1] : 0, k0 = K ? K[a * 2] + (K[c * 2] - K[a * 2]) * T : 0, k1 = K ? K[b * 2] + (K[d * 2] - K[b * 2]) * T : 0;
    f.set(P[a * 3] - P[c * 3], 0, P[a * 3 + 2] - P[c * 3 + 2]).transformDirection(M);
    const yaw = Math.atan2(f.x, f.z);
    for (let k = Math.floor(lo / 0.5); k * 0.5 < hi; k++) {
      const al = (k + 0.5) * 0.5; let way = false;
      if (al < lo || al >= hi) continue;
      if (ks > 0.5) { const kc = k0 + (k1 - k0) * (al - al0) / (al1 - al0); if (Math.abs(fr(kc + 0.5) - 0.5) * ks < 0.54) way = true; }   // an aisle, measured
      else if (Math.abs(fr(al / every + 0.5) - 0.5) * 2 > 1 - 1.08 / every) way = true;                            // an aisle
      if (ve > 0.5 && row >= vr && row < vr + vn && Math.abs(fr(al / ve + 0.5) - 0.5) * ve < 1.75) continue;    // a tunnel's mouth
      const none = way ? !aisle || hash(row, k) > 0.07 : !taken(row, k, fill); if (none && !plan) continue;
      const t = (al - al0) / (al1 - al0), at = (i) => { const p = P[a * 3 + i] + (P[b * 3 + i] - P[a * 3 + i]) * t, s = P[c * 3 + i] + (P[d * 3 + i] - P[c * 3 + i]) * t; return p + (s - p) * T; };
      v.set(at(0), at(1), at(2)).applyMatrix4(M);
      if (plan && (way || none)) (plan.get(row) || plan.set(row, []).get(row)).push([v.x, v.y, v.z, yaw, way, k]);
      if (none) continue;
      (way ? aisle : out).push([v.x, v.y, v.z, yaw + (way ? (hash(row + 5, k) < 0.5 ? Math.PI : 0) : (hash(row + 5, k) - 0.5) * 0.7), hash(row + 17, k + 17), hash(row + 31, k + 31), hash(row + 53, k + 53), hash(row + 67, k + 67), row]);
    }
  }
  return out;
}

// ---- who sits there: ten to a time, five bareheaded and five in hats, each [sex, outfit, head, hat, how they sit, how
// they stand, how they cheer, what they hold: sitting, cheering]
const CAST = [
  [1968, [
    ['m', 'mTee', 'm0', null, ['lap', 'lean'], 'stand', ['cheer', 'cheer1'], 0, 0], ['f', 'fTee', 'f0', null, ['crossed', 'clap'], 'foldarms', ['applaud', 'cheer'], 0, 'shaker'],
    ['m', 'mBig', 'm6', null, ['lean', 'chin'], 'pockets', ['applaud', 'applaud'], 0, 0], ['f', 'fBig', 'f3', null, ['legover', 'lap2'], 'stand', ['cheer1', 'cheer'], 0, 0],
    ['m', 'mShirt', 'm3', null, ['lap2', 'clap'], 'foldarms', ['cheer', 'applaud'], 0, 0],
    ['m', 'mTee', 'm1', 'cap', ['drink', 'sip'], 'standDrink', ['cheer', 'cheer1'], 0, 0], ['m', 'mShirt', 'm5', 'cap', ['lean', 'lap'], 'pockets', ['applaud', 'cheer'], 0, 0],
    ['f', 'fTee', 'f5', 'cap', ['lap', 'clap2'], 'stand', ['cheer1', 'cheer'], 0, 0], ['m', 'mBig', 'm2', 'cap', ['legover', 'lean'], 'foldarms', ['cheer', 'cheer1'], 0, 0],
    ['m', 'mTee', 'm4', 'cap', ['chin', 'lap2'], 'stand', ['applaud', 'cheer1'], 0, 0]]],
  [1946, [
    ['m', 'mShirt', 'm0', null, ['lap', 'lean'], 'stand', ['cheer', 'cheer1'], 'paper', 0], ['f', 'fSkirt', 'f1', null, ['crossed', 'lap2'], 'stand', ['applaud', 'applaud'], 0, 0],
    ['m', 'mSuit', 'm1', null, ['lean', 'chin'], 'pockets', ['applaud', 'cheer'], 0, 0], ['f', 'fDay', 'f4', null, ['lap2', 'clap'], 'foldarms', ['cheer1', 'applaud'], 0, 0],
    ['m', 'mShirt', 'm5', null, ['legover', 'clap'], 'foldarms', ['cheer', 'applaud'], 0, 0],
    ['m', 'mSuit', 'm2', 'fedora', ['lap2', 'lean'], 'stand', ['applaud', 'cheer'], 'paper', 0], ['m', 'mSuit', 'm1', 'fedora', ['legover', 'chin'], 'pockets', ['applaud', 'applaud'], 0, 0],
    ['f', 'fDay', 'f3', 'fedora', ['crossed', 'lap'], 'stand', ['applaud', 'applaud'], 0, 0], ['m', 'mShirt', 'm0', 'boater', ['lean', 'clap2'], 'stand', ['cheer', 'cheer1'], 0, 0],
    ['m', 'mSuit', 'm5', 'fedora', ['lap', 'lap2'], 'foldarms', ['cheer1', 'cheer'], 0, 0]]],
  [0, [
    ['m', 'mSuit', 'm0', null, ['lap', 'lean'], 'stand', ['cheer', 'cheer1'], 'paper', 0], ['f', 'fDay', 'f1', null, ['crossed', 'lap2'], 'stand', ['applaud', 'applaud'], 0, 0],
    ['m', 'mSuit', 'm1', null, ['lean', 'chin'], 'pockets', ['applaud', 'cheer'], 0, 0], ['m', 'mShirt', 'm5', null, ['legover', 'clap'], 'foldarms', ['cheer1', 'cheer'], 0, 0],
    ['m', 'mSuit', 'm5', null, ['lap2', 'clap'], 'foldarms', ['cheer', 'applaud'], 0, 0],
    ['m', 'mSuit', 'm2', 'fedora', ['lap2', 'lean'], 'stand', ['applaud', 'cheer'], 'paper', 0], ['m', 'mSuit', 'm1', 'fedora', ['legover', 'chin'], 'pockets', ['applaud', 'applaud'], 0, 0],
    ['f', 'fDay', 'f3', 'fedora', ['crossed', 'lap'], 'stand', ['applaud', 'applaud'], 0, 0], ['m', 'mSuit', 'm0', 'boater', ['lean', 'clap2'], 'stand', ['cheer', 'cheer1'], 0, 0],
    ['m', 'mSuit', 'm5', 'fedora', ['lap', 'lap2'], 'foldarms', ['cheer1', 'cheer'], 0, 'pennant']]],
];
// (in the coats of the day, where a photograph shows them: see COATS)
const COATED = { mTee: 'mShirt', mShirt: 'mSuit', fSkirt: 'fDay' }, casts = new Map();
const castAt = (y) => { const at = CAST.findIndex(([from]) => y >= from), key = at + (COATS[y] ? 0.5 : 0); if (!casts.has(key)) casts.set(key, COATS[y] ? CAST[at][1].map((c, i) => (at === 0 ? c[1] === 'mTee' && i !== 0 : i !== 0) && COATED[c[1]] ? [c[0], COATED[c[1]], ...c.slice(2)] : c) : CAST[at][1]); return [key, casts.get(key)]; };
const castOf = (h, hats) => Math.min(4, Math.floor(fr(h[0] * 5.7 + h[1] * 3.3 + h[2] * 1.9) * 5)) + (h[3] < hats ? 5 : 0);
const STANDS = 2.93 * FT, SITS = 0.45;             // (the hips over the step)

// ---- what they hold (feet, about the hand), in one colour
const things = {};
function thing(k) {
  if (things[k]) return things[k];
  let g;
  if (k === 'shaker') {
    // a paper shaker: many thin strips that leave the handle upward and fall over, each bent twice
    const p = [], n = [], ix = [], P = new THREE.Vector3(), N = new THREE.Vector3();
    for (let i = 0; i < 120; i++) {
      const a = i * 2.399963, up = 0.1 + 0.9 * ((i * 0.618) % 1), r = Math.sqrt(1 - up * up), L = 0.5 + 0.35 * ((i * 0.37) % 1), w = 0.013 + 0.007 * ((i * 0.71) % 1), tw = (i * 0.83) % 1, b = p.length / 3, cx = Math.cos(a), cz = Math.sin(a);
      for (let k = 0; k < 4; k++) {
        const t = k / 3, out = r * L * t * (1 - 0.18 * t * t), h = up * L * t - (0.18 + 0.4 * r) * L * t * t, s = w * (k ? 1 : 0.5);
        P.set(cx * out, h, cz * out); N.set(cx * (0.4 + t * r), 0.9 - t * 0.6, cz * (0.4 + t * r)).applyAxisAngle(THREE.Object3D.DEFAULT_UP, (tw - 0.5) * 2.2).normalize();
        p.push(P.x - cz * s, P.y, P.z + cx * s, P.x + cz * s, P.y, P.z - cx * s); n.push(N.x, N.y, N.z, N.x, N.y, N.z);
        if (k) ix.push(b + 2 * k - 2, b + 2 * k - 1, b + 2 * k, b + 2 * k - 1, b + 2 * k + 1, b + 2 * k);
      }
    }
    g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(n, 3)); g.setIndex(ix);
  } else if (k === 'finger') g = new THREE.CapsuleGeometry(0.16, 1.0, 3, 8).scale(1, 1, 0.45).translate(0, 0.75, 0);
  else if (k === 'phone') g = new THREE.BoxGeometry(0.25, 0.5, 0.03).translate(0, 0.15, 0.08);
  else if (k === 'paper') {
    // a programme, open: two leaves
    g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute([-0.42, 0.16, -0.25, 0.08, 0, -0.25, -0.42, 0.42, 0.3, 0.08, 0.26, 0.3, 0.08, 0, -0.25, 0.58, 0.16, -0.25, 0.08, 0.26, 0.3, 0.58, 0.42, 0.3], 3)); g.setIndex([0, 2, 1, 1, 2, 3, 4, 6, 5, 5, 6, 7]); g.computeVertexNormals();
  }
  else {
    // a felt pennant on its stick
    g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute([-0.02, -0.3, 0, 0.02, -0.3, 0, -0.02, 1.1, 0, 0.02, 1.1, 0, 0.02, 1.1, 0, 0.02, 0.62, 0, 1.05, 0.8, 0.12], 3)); g.setIndex([0, 1, 2, 1, 3, 2, 4, 5, 6]); g.computeVertexNormals();
  }
  return (things[k] = g);
}
const upright = (m) => { const e = m.elements, x = e[12], y = e[13], z = e[14]; return m.identity().setPosition(x, y, z); };   // (held up straight, however the wrist is turned)
const HAND = (sex, pose, out) => upright(handIn(sex, pose, 'R', out));

// ---- the small pictures: ten people, five poses each, from eight sides and two heights, as masks (humans.js), so that
// each of thousands can be given clothes, a skin and a light of its own. [metres high, the foot of the picture under the hips]
const FRAMES = [[1.62, -0.70], [1.62, -0.70], [1.98, -0.98], [2.42, -1.0], [2.42, -1.0]], LIFTS = [0.09, 0.61], COLS = 32, ROWS = 25;
class Shots {
  constructor(renderer, tile) { this.r = renderer; this.w = tile; this.key = -1; this.rt = new THREE.WebGLRenderTarget(COLS * tile, ROWS * tile * 1.5, { count: 2, generateMipmaps: true, minFilter: THREE.LinearMipmapLinearFilter, magFilter: THREE.LinearFilter, depthBuffer: true }); for (const t of this.rt.textures) t.anisotropy = 1; }
  make(year) {
    const [key, cast] = castAt(year); if (this.key === key) return; this.key = key;
    const d = peopleData(), group = new THREE.Group(), pools = new Pools(group, false), mat = maskMaterial(), M = new THREE.Matrix4(), T = new THREE.Matrix4(), H = new THREE.Matrix4(), early = year < 1968 ? 4 : 0, held = new Map();
    pools.begin();
    cast.forEach(([sex, body, head, hat, sit, up, joy, a, b], i) => [...sit, up, ...joy].forEach((pose, f) => {
      const run = i * 5 + f, [high, foot] = FRAMES[f], k = 1.5 / high, item = f < 2 ? a : f === 3 ? b : 0;
      for (let e = 0; e < 2; e++) for (let s = 0; s < 8; s++) {
        const X = (run % 2) * 16 + e * 8 + s, Y = Math.floor(run / 2) * 1.5;
        M.makeRotationX(LIFTS[e]).multiply(T.makeRotationY(-s * Math.PI / 4)).premultiply(T.makeScale(k * FT, k * FT, k * FT)).setPosition(X + 0.5, Y - foot * k, 0);
        const P = { skin: [X, Y, 0], pants: [0, 0, 0] }, ps = [d.pose[pose], d.pose[pose], (hat ? 1 : 0) + early + (sex === 'f' ? 8 : 0), fr(i * 0.37 + 0.11)];
        pools.put('body.' + body, 0, M.elements, P.pants, P, ps, [0, 0, 0]); pools.put('head.' + head, 1, M.elements, P.pants, P, ps, [0, 0, 0]); if (hat) pools.put(`hat.${sex}.${hat}`, 1, M.elements, P.pants, P, ps, [0, 0, 0]);
        if (item) (held.get(item) || held.set(item, []).get(item)).push([M.clone().multiply(HAND(sex, pose, H)), X, Y]);
      }
    }));
    pools.end();
    for (const p of pools.pools.values()) p.mesh.material = mat;
    const white = new THREE.ShaderMaterial({ glslVersion: THREE.GLSL3, side: THREE.DoubleSide, vertexShader: 'attribute vec2 aBox; varying vec2 vBox; varying vec3 vN; void main() { vBox = (instanceMatrix * vec4(position, 1.0)).xy - aBox; vN = mat3(instanceMatrix) * normal; gl_Position = projectionMatrix * modelViewMatrix * instanceMatrix * vec4(position, 1.0); }', fragmentShader: 'layout(location = 0) out vec4 o0; layout(location = 1) out vec4 o1; varying vec2 vBox; varying vec3 vN; void main() { if (vBox.x < 0.02 || vBox.x > 0.98 || vBox.y < 0.02 || vBox.y > 1.48) discard; vec3 n = normalize(vN); if (n.z < 0.0) n = -n; o0 = vec4(0.0, 0.0, 0.0, 1.0); o1 = vec4(n.xy * 0.5 + 0.5, 0.36, 1.0); }' });
    const rid = []; for (const [k, l] of held) { const m = new THREE.InstancedMesh(thing(k).clone(), white, l.length); m.frustumCulled = false; m.geometry.setAttribute('aBox', new THREE.InstancedBufferAttribute(new Float32Array(l.flatMap((q) => [q[1], q[2]])), 2)); l.forEach((q, i) => m.setMatrixAt(i, q[0])); group.add(m); rid.push(m); }
    const scene = new THREE.Scene(), cam = new THREE.OrthographicCamera(0, COLS, ROWS * 1.5, 0, -5, 5), r = this.r; scene.add(group);
    const keep = { rt: r.getRenderTarget(), c: r.getClearColor(new THREE.Color()), a: r.getClearAlpha(), auto: r.autoClear, sh: r.shadowMap.enabled, su: r.shadowMap.autoUpdate };
    r.autoClear = true; r.shadowMap.autoUpdate = false; r.setRenderTarget(this.rt); r.setClearColor(0x000000, 0); r.render(scene, cam);
    r.setRenderTarget(keep.rt); r.setClearColor(keep.c, keep.a); r.autoClear = keep.auto; r.shadowMap.autoUpdate = keep.su;
    for (const p of pools.pools.values()) { p.mesh.dispose(); for (const q of ['position', 'normal', 'uv', 'aBone', 'aWgt']) p.g.deleteAttribute(q); p.g.setIndex(null); p.g.dispose(); }
    white.dispose(); for (const m of rid) { m.geometry.dispose(); m.dispose(); }
  }
}
const card = () => { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute([-0.5, 0, 0, 0.5, 0, 0, -0.5, 1, 0, 0.5, 1, 0], 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute([0, 0, 1, 0, 0, 1, 0, 0, 1, 0, 0, 1], 3)); g.setIndex([0, 1, 2, 1, 3, 2]); return g; };
function cardMaterial(shots) {
  const m = new THREE.MeshStandardMaterial({ roughness: 0.92, transparent: true });   // (their edges are blended, drawn from the far rows forward)
  m.onBeforeCompile = (sh) => {
    litByBanks(sh);
    Object.assign(sh.uniforms, LOOKS, SIGHT, { uYear: BUILD.uYear, uEye: LOD.uEye, uFan: CROWD.uFan, uT: CROWD.uBreeze, uJoy: CROWD.uJoy, uBall: WATCH, uA: { value: shots.rt.textures[0] }, uB: { value: shots.rt.textures[1] } });
    sh.vertexShader = sh.vertexShader
      .replace('#include <common>', `#include <common>
        attribute vec4 aSeat, aHash; uniform float uYear, uT, uJoy; uniform vec3 uEye, uFan; uniform vec4 uBall;
        varying vec3 vTop, vLeg, vSkin, vHair, vR, vU, vF; varying vec2 vQ; varying float vHigh; flat varying vec3 vTile;${LOOK}${LAG}${SEEN}
        vec3 cR, cU, cF;`)
      .replace('#include <beginnormal_vertex>', `
        vec3 S = aSeat.xyz, to = uEye - S - vec3(0.0, 0.8, 0.0); float fd = length(to), h5 = fract(aHash.x * 7.7 + aHash.w * 3.1), h6 = fract(aHash.y * 9.1 + aHash.z * 4.3);
        float kind = floor((aSeat.w + 50.0) / ${UP}.0); bool all_ = kind > 0.5; float yaw = aSeat.w - kind * ${UP}.0;
        // (now and then a word with a neighbour; else the ball)
        float talk = step(0.91, fract(uT * (0.021 + 0.02 * h5) + h6 * 7.0)); vTop = fanTop(aHash, S); bool over = hides(S + vec3(0.0, ${TALL}, 0.0)); float up = kind > 1.5 || over ? 0.0 : smoothstep(0.0, 0.09, uJoy - lagOf(S, aHash));
        if (talk > 0.5 && kind < 1.5 && up < 0.5) yaw += fract(h6 * 13.0) < 0.5 ? -0.85 : 0.85;
        else if (uBall.w > 0.0 && kind < 1.5) { vec2 b = uBall.xz - S.xz; float a = atan(b.x, b.y) - yaw; a -= 6.2831853 * floor(a / 6.2831853 + 0.5); yaw += clamp(a, -1.0, 1.0) * 0.45 * uBall.w; }
        float rel = atan(to.x, to.z) - yaw, side = floor(rel / 0.78539816 + 0.5), lift = atan(to.y, length(to.xz)) > 0.33 ? 1.0 : 0.0, tip = lift > 0.5 ? ${LIFTS[1]} : ${LIFTS[0]};
        vec2 f2 = normalize(to.xz); cF = vec3(f2.x * cos(tip), sin(tip), f2.y * cos(tip)); cR = vec3(f2.y, 0.0, -f2.x); cU = cross(cF, cR);
        vec3 objectNormal = cF;`)
      .replace('#include <begin_vertex>', `
        // up when the play breaks, each in his own time, and down again
        float beat = uT * (4.6 + 2.6 * h5) + aHash.w * 40.0; bool stood = all_ || up > 0.5;
        float slow = step(0.62, fract(uT * (0.045 + 0.05 * h5) + h6)), frame = up > 0.5 ? 3.0 + step(0.0, sin(beat)) : all_ ? 2.0 : slow;
        float who = min(floor(fract(aHash.x * 5.7 + aHash.y * 3.3 + aHash.z * 1.9) * 5.0), 4.0) + (aHash.w < fanHat() ? 5.0 : 0.0), run = who * 5.0 + frame, flip = h6 < 0.5 ? -1.0 : 1.0;
        vec2 size = frame < 1.5 ? vec2(1.62, -0.70) : frame < 2.5 ? vec2(1.98, -0.98) : vec2(2.42, -1.0); float grown = 0.9 + 0.17 * h5;
        vTile = vec3(mod(run, 2.0) * 16.0 + lift * 8.0 + mod(flip * side, 8.0), floor(run * 0.5), flip);
        float hips = stood ? ${STANDS.toFixed(4)} * grown : ${SITS}, y = (size.y + position.y * size.x) * grown;
        hips += stood ? (all_ ? (kind > 1.5 ? 0.025 * sin(uT * 11.0 + h5 * 9.0) : 0.0) : -0.42 * (1.0 - smoothstep(0.5, 1.0, up))) + (frame > 2.5 ? 0.06 * max(0.0, sin(beat)) : 0.0) : 0.42 * smoothstep(0.0, 0.5, up);
        vHigh = max(hips + y, 0.0);
        float x = position.x * size.x * 0.6666667 * grown * (0.95 + 0.14 * h6) + vHigh * (0.16 * (aHash.x - 0.5) + 0.028 * sin(uT * (0.5 + 0.9 * h6) + h5 * 40.0));
        vec3 transformed = fd > uFan.x && fd <= uFan.z && !(over && kind > 0.5 && kind < 1.5) ? S + vec3(0.0, hips, 0.0) + cR * x + cU * y + cF * 0.12 : vec3(0.0, -1e4, 0.0);
        vQ = vec2(position.x + 0.5, position.y); if (flip < 0.0) vQ.x = 1.0 - vQ.x;
        vLeg = fanLegs(aHash, vTop); vSkin = fanSkin(aHash); vHair = aHash.w < fanHat() ? fanCap(aHash) : fanHair(aHash);
        vR = normalize(mat3(viewMatrix) * cR) * flip; vU = normalize(mat3(viewMatrix) * cU); vF = normalize(mat3(viewMatrix) * cF);`);
    sh.fragmentShader = sh.fragmentShader
      .replace('#include <common>', '#include <common>\nvarying vec3 vTop, vLeg, vSkin, vHair, vR, vU, vF; varying vec2 vQ; varying float vHigh; flat varying vec3 vTile; uniform sampler2D uA, uB; vec3 cN;')
      .replace('#include <map_fragment>', `
        vec2 cuv = (vTile.xy + clamp(vQ, 0.01, 0.99)) / vec2(${COLS}.0, ${ROWS}.0); vec4 A = texture2D(uA, cuv), B = texture2D(uB, cuv);
        float cov = A.a; if (cov < 0.08) discard;
        B /= cov; vec4 W = vec4(A.rgb / cov, 0.0); W.w = clamp(1.0 - W.x - W.y - W.z - B.w, 0.0, 1.0);
        cov = clamp((cov - 0.42) / max(fwidth(A.a), 0.12) + 0.5, 0.0, 1.0); if (cov < 0.2) discard;
        diffuseColor.rgb = (W.x * vTop + W.y * vSkin * vec3(0.96, 0.94, 0.92) + W.z * vLeg + W.w * vHair + vec3(B.w)) * B.z * 2.0; diffuseColor.a = cov;
        vec2 nn = B.xy * 2.0 - 1.0; cN = normalize(nn.x * vR + nn.y * vU + sqrt(max(0.05, 1.0 - dot(nn, nn))) * vF);`)
      .replace('#include <normal_fragment_maps>', 'normal = cN;')
      // (packed together they keep the light from each other's laps and legs. The folds' own shade is in the picture already, and the stands' in
      // the shadow and the sky's share, so heads and shoulders get all the sun there is: they had 0.86 of it, and the laps 0.4.
      // vFlat: a few pixels high, a round body's normals average to one that faces the eye, and it took a third more sun than it does near)
      .replace('#include <aomap_fragment>', '#include <aomap_fragment>\nfloat vFA = smoothstep(0.1, 1.15, vHigh), vFlat = smoothstep(0.015, 0.09, fwidth(vQ.y)); reflectedLight.indirectDiffuse *= mix(0.6, 1.35, vFA) * (1.0 - 0.1 * vFlat); reflectedLight.directDiffuse *= mix(0.5, 0.94, vFA) * (1.0 - 0.28 * vFlat);');
  };
  m.customProgramCacheKey = () => 'gt-fan-card-11';
  return m;
}

const SIT = [['lap', 'lap2'], ['lean', 'lean'], ['crossed', 'crossed'], ['legover', 'legover'], ['chin', 'lean'], ['lap2', 'lap'], ['clap', 'clap2'], ['drink', 'sip'], ['lap', 'chin'], ['lean', 'lap']], IDLE = [['stand', 'pockets'], ['foldarms', 'foldarms'], ['stand', 'foldarms'], ['pockets', 'stand']], GLAD = [['cheer', 'cheer1'], ['applaud', 'applaud'], ['cheer1', 'cheer'], ['cheer', 'applaud'], ['applaud', 'cheer1']];
const HEADS = { m: ['m0', 'm1', 'm2', 'm5', 'm6'], f: ['f0', 'f1', 'f3', 'f5'] };
const FACE = (v) => Math.min(1, Math.max(0, v)), soft = (x) => { x = FACE(x); return x * x * (3 - 2 * x); };

// ---- those who come and go: down an aisle, along the row to a seat that is empty, there a while, and back. An aisle is read off
// the plan row by row, the way between two blocks; a walk is its points from the top, then the seat. How many go is a guess.
function walksOf(plan) {
  const rows = [...plan.keys()].sort((a, b) => a - b), done = []; let open = [];
  for (const r of rows) {
    const runs = []; for (const q of plan.get(r)) if (q[4]) { const l = runs[runs.length - 1]; if (l && Math.hypot(l.x / l.n - q[0], l.z / l.n - q[2]) < 1.1) { l.x += q[0]; l.z += q[2]; l.n++; } else runs.push({ x: q[0], y: q[1], z: q[2], n: 1, yaw: q[3], r }); }
    const next = [];
    for (const u of runs) { u.x /= u.n; u.z /= u.n; u.n = 1; let c = null, D = 1.5; for (const o of open) { const e = o[o.length - 1], d = Math.hypot(e.x - u.x, e.z - u.z); if (d < D && e.r < r && r - e.r < 3) { D = d; c = o; } } if (c) { open.splice(open.indexOf(c), 1); c.push(u); next.push(c); } else next.push([u]); }
    done.push(...open.filter((o) => o[o.length - 1].r < r - 2)); open = [...next, ...open.filter((o) => o[o.length - 1].r >= r - 2)];
  }
  const out = [];
  for (const way of [...done, ...open]) {
    if (way.length < 9) continue;
    const n = way.length, i = Math.floor((0.12 + 0.6 * hash(way[0].x, way[0].z)) * n);
    for (let e = i; e < Math.min(n - 3, i + 6); e++) {
      const w = way[e], seat = plan.get(w.r).filter((q) => !q[4]).map((q) => [Math.hypot(q[0] - w.x, q[2] - w.z), q]).filter(([d]) => d > 1 && d < 6).sort((a, b) => a[0] - b[0])[0];
      if (seat) { out.push({ way: way.slice(e).reverse(), seat: seat[1], side: seat[0], seed: hash(w.x, w.z) }); break; }
    }
  }
  return out;
}
// (one whose way would pass between the eye and the field a few rows off does not go at all, sooner than vanish on the way)
export const inWay = (way) => { const E = SIGHT.uSee.value; return E.x < 1e8 && way.some(([x, y, z]) => Math.hypot(x - E.x, z - E.z) < 9 && hides(x, y + TALL, z)); };
const hidden = (w) => inWay([w.seat, ...w.way.map((p) => [p.x, p.y, p.z])]);
const WALK = Array.from({ length: 16 }, (_, i) => 'walk' + String(i).padStart(2, '0')), PACE = 1.25, SHUFFLE = 0.55;   // (rows, and metres, a second)

export class Crowd {
  // `seats`: the painted materials of the stands (landmarks.js); `reach` and `cap` say what the machine is up to (main.js)
  constructor(root, seats, { reach, cap, shadow, small }) {
    Object.assign(this, { root, seats: new Set(seats), small, shadow });
    // metres for the real bodies and for the pictures; how many bodies, and how many of them full; a picture's width in the sheet
    Object.assign(this, small || reach[0] < 10 ? { reach: [9, 420], cap: 70, close: 8, tile: 40 } : reach[0] < 15 ? { reach: [13, 520], cap: 260, close: 24, tile: 48 } : { reach: [17, 600], cap: 640, close: 60, tile: 64 });
    this.group = new THREE.Group(); this.group.name = 'crowd'; this.group.visible = false;
    this.bodies = new Pools(this.group, shadow); this.goers = new Pools(this.group, false); this.gone = small || this.reach[0] < 10 ? 12 : this.reach[0] < 15 ? 40 : 110;
    this.stands = null; this.last = new THREE.Vector3(1e9, 0, 0); this.key = ''; this.M = new Float32Array(16); this.folk = []; this.was = 0;
    // (the renderer, for taking the pictures with: caught at the first drawing)
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(new Float32Array(9), 3));
    const m = this.hook = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ colorWrite: false, depthWrite: false })); m.frustumCulled = false; m.raycast = () => {}; m.name = 'crowd'; m.onBeforeRender = (r) => { this.renderer = r; this.group.remove(m); g.dispose(); }; this.group.add(m);
  }
  // the stands' meshes, each with its seats once it is near and wholly up
  list() {
    if (this.stands) return this.stands;
    this.stands = [];
    this.root.traverse((o) => { if (o.isMesh && this.seats.has(o.material)) this.stands.push({ mesh: o, chunks: null }); });
    return this.stands;
  }
  shown(o) { for (let q = o; q; q = q.parent) { if (!q.visible || (q.scale.y < 0.999 && q !== this.root)) return false; } return true; }
  make(s) {
    const g = s.mesh.geometry, cells = new Map(); s.chunks = [];
    if (!g.attributes.aRow?.array || !g.attributes.position.array) return;
    s.mesh.updateWorldMatrix(true, false);
    const aisle = [], plan = new Map(), seats = seatsOf(s.mesh, s.fill, aisle, plan);
    s.walks = walksOf(plan);
    // (in the 1930s and 40s many in the front row stood at the wall or the fence: AJC 8639 and 13502, 1941, 12670, 1939)
    const front = s.line ? Math.min(...plan.keys()) : -1;
    for (const q of aisle) { q[3] += UP; seats.push(q); }
    let last = null;
    for (const q of seats) {
      // (those who came together are often dressed alike)
      if (last && Math.hypot(q[0] - last[0], q[2] - last[2]) < 0.75 && fr(q[5] * 41.3 + q[6] * 17.7) < 0.26) last = [q[0], 0, q[2], 0, q[4] = last[4]]; else last = [q[0], 0, q[2], 0, q[4]];
      // (nobody sits dead in the middle, or as far back as the next)
      const a = q[3], x = (fr(q[4] * 9.7 + q[6] * 5.3) - 0.5) * 0.16, z = (fr(q[5] * 7.9 + q[7] * 3.7) - 0.6) * 0.2; q[0] += Math.cos(a) * x + Math.sin(a) * z; q[2] += Math.cos(a) * z - Math.sin(a) * x;
      // (some are on their feet all through: more in a full house)
      if (q[3] < UP / 2 && fr(q[4] * 23.3 + q[7] * 11.9) < (q[8] === front ? 0.6 : 0.07)) { if (q[8] === front) { q[0] += Math.sin(q[3]) * 0.3; q[2] += Math.cos(q[3]) * 0.3; } q[3] += UP; }
      const k = Math.floor(q[0] / CHUNK) + ':' + Math.floor(q[2] / CHUNK); (cells.get(k) || cells.set(k, []).get(k)).push(q);
    }
    for (const list of cells.values()) {
      list.sort((a, b) => b[1] - a[1]);            // (the upper rows first: seen from the field or across it, each over those behind)
      const seat = new Float32Array(list.length * 4), own = new Uint8Array(list.length * 4), box = new THREE.Box3(), v = new THREE.Vector3();
      list.forEach((q, i) => { seat.set(q.slice(0, 4), i * 4); for (let c = 0; c < 4; c++) own[i * 4 + c] = q[4 + c] * 255; box.expandByPoint(v.set(q[0], q[1], q[2])); });
      const sphere = box.getBoundingSphere(new THREE.Sphere()); sphere.center.y += 0.8; sphere.radius += 1.8;
      s.chunks.push({ seat, own, sphere, far: null, up: null });
    }
  }
  mesh(c) {
    const g = new THREE.InstancedBufferGeometry(), src = this.card ??= card();
    for (const k in src.attributes) g.setAttribute(k, src.attributes[k]);
    g.setIndex(src.index); g.instanceCount = c.seat.length / 4; g.boundingSphere = c.sphere;
    g.setAttribute('aSeat', new THREE.InstancedBufferAttribute(c.seat, 4)); g.setAttribute('aHash', new THREE.InstancedBufferAttribute(c.own, 4, true));
    const m = new THREE.Mesh(g, this.paper); m.receiveShadow = true; m.matrixAutoUpdate = false; m.raycast = () => {}; m.name = 'crowd';
    this.group.add(m); return m;
  }
  // which of the pictures of people are far enough to be kept with what stands still (post.js, layers)
  stay(eye, r) { for (const s of this.stands) for (const c of s.chunks || []) if (c.far) c.far.userData.still = c.sphere.center.distanceTo(eye) - c.sphere.radius > r; }
  // a slow machine keeps real people round one, fewer of them, and the pictures of them nearer; the paint has the rest. (With none
  // at all, as it was, the painted figures stood before a seat: flat on the steps, and without heads)
  lighten(more) { this.reach = more ? [6, 45] : [9, 80]; this.cap = more ? 30 : 60; this.close = more ? 0 : 6; this.gone = 0; this.key = this.goKey = ''; }
  update(eye, year) {
    CROWD.uFill.value = occupancy[Math.floor(year)] ?? 0.92;
    const F = CROWD.uFan.value, [R0, R2] = this.reach;
    // (while the years run, paint: the house would have to be seated afresh for each)
    this.rest = Math.abs(year - (this.then ?? year)) < 1e-4 ? (this.rest ?? 9) + 1 : 0; this.then = year;
    if (!CROWD.uCrowd.value || this.rest < 6) { this.group.visible = false; F.set(0, 0, 0); this.key = ''; if (CROWD.uCrowd.value) dress(year, FIELD); return; }
    dress(year, FIELD);
    const box = this.box ??= new THREE.Box3();
    let waits = false, any = false; const live = [];
    for (const s of this.list()) {
      const g = s.mesh.geometry;
      if (!g.attributes.aRow) continue;            // (a stand of years not yet shown: no geometry)
      if (!g.boundingBox) g.computeBoundingBox();
      if (!s.at || !this.shown(s.mesh)) { if (!this.shown(s.mesh)) { s.off = true; continue; } s.mesh.updateWorldMatrix(true, false); s.at = g.boundingBox.clone().applyMatrix4(s.mesh.matrixWorld); }
      s.off = false;
      if (s.at.distanceToPoint(eye) > R2) { s.off = true; continue; }
      any = true;
      const fill = s.mesh.material.userData.grantField ? CROWD.uFill.value : 0.92;
      const line = year >= 1935 && year < 1950 && s.at.min.y < FIELD + 3;
      if (s.fill !== fill || s.line !== line) {
        for (const c of s.chunks || []) if (c.far) { this.group.remove(c.far); c.far.geometry.dispose(); }
        s.fill = fill; s.line = line;
        s.chunks = null;
        this.key = '';
      }
      if (!s.chunks) { if (waits) continue; this.make(s); waits = true; }   // (one stand a frame)
      live.push(s);
    }
    this.group.visible = any;
    if (any && !peopleData()) loadHumans(this.small);
    const d = peopleData();
    if (d && any && this.renderer) { if (!this.shots) { this.shots = new Shots(this.renderer, this.tile); this.paper = cardMaterial(this.shots); } this.shots.make(Math.floor(year)); }
    const have = new Set(live);
    for (const s of this.stands) for (const c of s.chunks || []) {
      const f = this.shots && have.has(s) && c.sphere.center.distanceTo(eye) - c.sphere.radius < R2;
      if (f && !c.far) c.far = this.mesh(c);
      if (c.far) { c.far.visible = !!f; c.far.renderOrder = -0.001 * c.sphere.center.distanceTo(eye); }
    }
    // what they have their eyes on: the ball, where there is one
    const Q = LOOKS.uFrom.value; Q.w = CROWD.side ?? 1;
    const ball = this.ball?.parent ? this.ball : (this.ball = this.group.parent?.getObjectByName('ball')), W = WATCH.value;
    if (ball) { W.set(ball.position.x, ball.position.y, ball.position.z, 0.85); if (CROWD.uJoy.value < 0.02) Q.set(W.x, W.z, 0, Q.w); else { Q.x += (W.x - Q.x) * 0.03; Q.y += (W.z - Q.y) * 0.03; } } else W.w = 0;
    // the real bodies: chosen again only when the camera has moved (their own movement is the shader's)
    const E = SIGHT.uSee.value, key = year.toFixed(1) + live.length + (d ? 'd' : '') + (E.x < 1e8 ? E.x.toFixed(1) + ':' + E.z.toFixed(1) : '') + (waits ? Math.random() : '');
    if (d && any && (this.last.distanceTo(eye) > 0.3 || key !== this.key)) { this.last.copy(eye); this.key = key; this.near = this.choose(eye, Math.floor(year), live); this.faced = null; }
    if (d && any) this.look(eye);
    if (d && any) this.move(Math.floor(year));
    if (any && this.shots) this.go(d, live, Math.floor(year));
    F.set(d && any ? this.near ?? 0 : 0, d && any ? this.near ?? 0 : 0, waits || !this.shots ? 0 : R2);
  }
  // the nearest, and what each wears
  choose(eye, y, live) {
    const at = []; let R = this.reach[0];
    for (const s of live) for (const c of s.chunks || []) {
      if (c.sphere.center.distanceTo(eye) - c.sphere.radius > R) continue;
      for (let i = 0; i < c.seat.length / 4; i++) { const D = Math.hypot(c.seat[i * 4] - eye.x, c.seat[i * 4 + 1] + 0.8 - eye.y, c.seat[i * 4 + 2] - eye.z); if (D < R) at.push([D, c, i]); }
    }
    at.sort((a, b) => a[0] - b[0]);
    if (at.length > this.cap) { R = at[this.cap][0]; at.length = this.cap; }
    // (but the seat one looks from, those straight before it, and whoever else would hide the field, one's neighbours too: `hides`, across the shoulders)
    const E = SIGHT.uSee.value, sat = E.x < 1e8, from = sat ? E : eye;
    const clear = ([, c, i]) => {
      const q = i * 4, S = c.seat, w = S[q + 3], stood = w > UP / 2, a = stood ? w - UP : w, x = S[q] - from.x, z = S[q + 2] - from.z, D = Math.hypot(x, S[q + 1] + 0.8 - from.y, z), on = x * Math.sin(a) + z * Math.cos(a);
      if (D < (sat ? 0.8 : 0.5)) return false; if (D <= 1.7 && on >= 0.35) return false;
      if (!sat) return true; if (stood) return D > 2.6 && !hides(S[q], S[q + 1] + TALL, S[q + 2]);
      return ![-0.3, 0, 0.3].some((o) => hides(S[q] + o * Math.cos(a), S[q + 1] + HEAD, S[q + 2] - o * Math.sin(a)));
    };
    this.round = at.filter(clear).map(([D, c, i], n) => { const p = this.person(c, i, y); p.lod = n < this.close ? 0 : 1; p.off = D; p.low = sat && !p.stands && (D < 2.6 || hides(p.x, p.yy + TALL, p.z)); return p; });      // (nor do one's neighbours: an arm thrown up beside one fills the picture)
    for (const w of this.walks || []) w.hid = hidden(w);
    return R;
  }
  // of those, the ones in the picture or a little beside it (a third of them, from a seat); the nearest always, for their shadows
  look(eye) {
    const cam = this.view, f = this._f ??= new THREE.Vector3(); if (cam) cam.getWorldDirection(f);
    const half = cam ? Math.atan(Math.tan(cam.fov * Math.PI / 360) * Math.hypot(1, cam.aspect)) + 0.35 : 9;
    if (this.faced && this.faced.dot(f) > 0.9945 && Math.abs(half - this.half) < 0.05) return;
    (this.faced ??= new THREE.Vector3()).copy(f); this.half = half; this.stir = true;
    const had = new Set(this.folk);
    this.folk = this.round.filter((p) => p.lod === 0 || half > 3 || p.off < 2.5 || Math.acos(Math.max(-1, Math.min(1, ((p.x - eye.x) * f.x + (p.yy + 0.8 - eye.y) * f.y + (p.z - eye.z) * f.z) / p.off))) < half);
    for (const p of this.folk) if (!had.has(p)) p.up = null;   // (as glad as the rest, not only now rising)
  }
  // the cloth's pattern, a beard, glasses: one number for the shader (humans.js), by the time's habit and not by count
  own(y, sex, body, r) {
    const a = r(9), b = r(10), c = r(11), suit = body === 'mSuit' || body === 'fDay';
    const k = suit ? (a < 0.25 ? 4 : a < 0.33 ? 3 : 0) : y < 1968 ? (a < 0.2 ? 3 : a < 0.26 ? 2 : a < 0.34 ? 4 : 0) : body === 'mShirt' ? (a < 0.25 ? 3 : a < 0.4 ? 4 : a < 0.46 ? 2 : 0) : a < (y < 1980 ? 0.2 : 0.5) ? 1 : a > 0.93 ? 2 : 0;
    return k + 10 * ((sex === 'm' && b < (y < 1966 ? 0.02 : y < 1985 ? 0.2 : 0.3) ? 1 : 0) + (c < (y < 1935 ? 0.05 : y < 1975 ? 0.13 : 0.2) ? 2 : 0));
  }
  person(c, i, y) {
    const all = c.who ??= new Map(), hit = all.get(i); if (hit && hit.y === y) return hit;
    const S = c.seat, h = [0, 1, 2, 3].map((k) => c.own[i * 4 + k] / 255), hats = LOOKS.uHatK.value, cast = castAt(y)[1][castOf(h, hats)], [sex, body, head0, hat] = cast, early = y < 1960;
    const x = S[i * 4], sy = S[i * 4 + 1], z = S[i * 4 + 2], w = S[i * 4 + 3], stands = w > UP / 2, yaw = stands ? w - UP : w, r = (k) => fr(h[0] * (7.7 + k * 2.9) + h[1] * (3.1 + k) + h[2] * 5.9 + h[3] * 1.7);
    const dark = y >= 1963 && h[1] > 0.7, top = topOf(h, x, sy, z), theirs = guest, suit = y < 1946 && h[0] < 0.7, legs = suit ? top : pick(LOOKS.uLeg.value, Math.min(0.99, h[1]));
    // (a body of the same kind as the picture's, with a face, a build and a way of sitting of its own)
    const other = y >= 1968 ? { mTee: COATS[y] ? ['mTee', 'mShirt'] : ['mTee', 'mShirt', 'mTee', 'mShorts'], mShirt: ['mShirt', 'mTee', 'mShirt'], mBig: ['mBig', 'mBig', 'mShirt'], fTee: ['fTee', 'fShorts', 'fTee'], fBig: ['fBig', 'fTee', 'fBig'] }[body] : null;
    const l = HEADS[sex], head = dark ? (sex === 'f' ? (r(1) < 0.6 ? 'f2' : 'f6') : r(1) < 0.6 || y < 1966 ? 'm3' : 'm4') : y < 1960 && sex === 'm' ? ['m0', 'm1', 'm2', 'm5'][Math.floor(r(1) * 4)] : hat && sex === 'f' ? head0 : l[Math.floor(r(1) * l.length)];
    const wide = 0.95 + 0.16 * r(4), tall = FT * (0.94 + 0.1 * r(5)) * (sex === 'f' ? 0.985 : 1), holds = r(6), rest = stands ? IDLE[Math.floor(r(2) * IDLE.length)] : SIT[Math.floor(r(2) * SIT.length)], glad = GLAD[Math.floor(r(3) * GLAD.length)];
    const p = { y, x, yy: sy, z, yaw, h, sex, body: other ? other[Math.floor(r(7) * other.length)] : body, head, hat, early, top, w: { skin: pick(LOOKS.uSkinC.value, Math.min(0.99, h[1])).map((v, q) => v * [0.96, 0.94, 0.92][q]), pants: legs }, hair: pick(LOOKS.uHairC.value, dark ? 0.55 : Math.min(0.99, h[2])), hatC: pick(LOOKS.uHatC.value, Math.min(0.99, h[3] / Math.max(hats, 0.01))), wide, tall, rest, glad, sitting: SIT[Math.floor(r(2) * SIT.length)], stands, seed: r(8), up: null, guest: theirs, has: null, hasUp: null };
    p.own = this.own(y, sex, p.body, r);
    // (what is in a hand: a programme on the knees; a shaker, a foam finger or, before them, a pennant when they are glad; a telephone held up since 2010)
    if (!stands && holds < 0.1 && rest[0].startsWith('lap')) { p.has = 'paper'; p.rest = [rest[0], rest[0]]; p.hasC = [0.72, 0.7, 0.64]; }
    if (y >= 1960 && holds > 0.9) { p.hasUp = y >= 1985 && holds > 0.985 ? 'finger' : 'shaker'; p.upC = holds > 0.95 ? [0.62, 0.42, 0.08] : [0.75, 0.74, 0.7]; } else if (y < 1960 && holds > 0.96) { p.hasUp = 'pennant'; p.upC = holds > 0.98 ? [0.55, 0.38, 0.1] : [0.7, 0.68, 0.62]; }
    if (y >= 2010 && holds > 0.6 && holds < 0.72) { p.hasUp = 'phone'; p.glad = ['sip', 'sip']; p.upC = [0.02, 0.02, 0.025]; }
    if (all.size > 900) all.clear();
    all.set(i, p); return p;
  }
  // up when they are glad and down again, each in their own time; only then is anything written afresh, but for what is in their hands
  move(y) {
    const d = peopleData(), joy = CROWD.uJoy.value, now = CROWD.uBreeze.value, dt = Math.min(0.1, Math.max(0, now - (this.now ?? now))) || 0; this.now = now;
    let stir = this.stir; this.stir = false;
    for (const p of this.folk) { const to = !p.low && joy > lagOf(p) + 0.045 ? 1 : 0; if (p.up === null || Math.abs(p.up - to) > 1 || !dt) { if (p.up !== to) { p.up = to; stir = true; } } else if (p.up !== to) { p.up = to ? Math.min(1, p.up + dt * 2.1) : Math.max(0, p.up - dt * 1.3); stir = true; } }
    if (stir) {
      this.bodies.begin();
      for (const p of this.folk) {
        const u = soft(p.up), [a, b] = u === 0 ? p.rest : u === 1 ? p.glad : [p.rest[0], p.glad[0]], hips = (p.stands ? 1 : u) * (2.93 * p.tall - SITS) + SITS, s = p.tall, w = s * p.wide, fx = Math.sin(p.yaw), fz = Math.cos(p.yaw), M = this.M;
        M.set([fz * w, 0, -fx * w, 0, 0, s, 0, 0, fx * w, 0, fz * w, 0, p.x, p.yy + hips, p.z, 1]);
        const pose = [d.pose[a], d.pose[b], (p.hat ? 1 : 0) + 2 + (p.early ? 4 : 0) + (p.sex === 'f' ? 8 : 0), p.seed], gait = [p.own, 0, u === 0 ? (a === 'clap' ? -7 : 0) : u === 1 ? -2.4 : 1 + u];
        this.bodies.put('body.' + p.body, ['mShorts', 'fShorts', 'fSkirt', 'fDress', 'fDay'].includes(p.body) ? 0 : p.lod, M, p.top, p.w, pose, gait);
        this.bodies.put('head.' + p.head, p.lod, M, p.hair, p.w, pose, gait);
        if (p.hat) this.bodies.put(`hat.${p.sex}.${p.hat}`, p.lod, M, p.hatC, p.w, pose, gait);
      }
      this.bodies.end();
      if (this.shadow) for (const [k, q] of this.bodies.pools) q.mesh.castShadow = k.endsWith('|0');   // (the nearest alone cast shadows)
    }
    this.hold(d);
  }
  // (their places afresh each frame: a card each beyond the bodies' reach, a body within it)
  go(d, live, y) {
    const key = y + ':' + live.map((s) => s.mesh.id + (s.walks ? 'w' : '')).join();
    if (this.goKey !== key) {
      this.goKey = key; const l = live.flatMap((s) => s.walks || []).sort((a, b) => a.seed - b.seed).slice(0, this.gone);
      if (this.goFar) { this.group.remove(this.goFar); this.goFar.geometry.dispose(); this.goFar = null; } this.walks = l; if (!l.length) return;
      const own = new Uint8Array(l.length * 4); l.forEach((w, i) => { for (let c = 0; c < 4; c++) own[i * 4 + c] = 255 * fr(w.seed * (91.7 + c * 37.1)); });
      this.goC = { seat: new Float32Array(l.length * 4), own, sphere: new THREE.Sphere(new THREE.Vector3(), 1e5) }; this.goFar = this.mesh(this.goC); this.goFar.renderOrder = -0.0001; for (const w of l) w.hid = hidden(w);
    }
    if (!this.walks?.length) return;
    const T = CROWD.uBreeze.value, S = this.goC.seat, eye = this.last, M = this.M, R = this.near ?? 0; this.goers.begin();
    this.walks.forEach((w, i) => {
      const n = w.way.length - 1, a = n / PACE, b = w.side / SHUFFLE, stay = 25 + 60 * fr(w.seed * 57), top = 6 + 25 * fr(w.seed * 31), all = 2 * (a + b) + stay + top; let t = (T + w.seed * 1e4) % all, back = false, sit = false;
      if (t > a + b) { if (t < a + b + stay) { sit = true; t = a + b; } else { back = true; t = Math.max(0, 2 * (a + b) + stay - t); } }
      let x, yy, z, yaw, walks = false, far = 0;
      if (t < a) { const r = t * PACE, k = Math.min(n - 1, Math.floor(r)), g = r - k, p = w.way[k], q = w.way[k + 1]; x = p.x + (q.x - p.x) * g; z = p.z + (q.z - p.z) * g; yy = p.y + (q.y - p.y) * soft((g - 0.2) / 0.5); walks = t > 0; yaw = Math.atan2(q.x - p.x, q.z - p.z) + (back && walks ? Math.PI : 0); far = r * 0.8; }
      else { const g = Math.min(1, (t - a) / b), p = w.way[n], q = w.seat; x = p.x + (q[0] - p.x) * g; yy = q[1]; z = p.z + (q[2] - p.z) * g; walks = !sit; yaw = q[3]; if (!sit) { let o = Math.atan2(q[0] - p.x, q[2] - p.z) + (back ? Math.PI : 0) - yaw; o -= Math.round(o / 6.283185) * 6.283185; yaw += o * 0.6; } far = g * w.side; }
      if (w.hid) { S[i * 4 + 1] = -1e4; return; } S[i * 4] = x; S[i * 4 + 1] = yy; S[i * 4 + 2] = z; S[i * 4 + 3] = yaw + (sit ? 0 : 2 * UP);
      if (!d || Math.hypot(x - eye.x, yy + 0.8 - eye.y, z - eye.z) > R) return;
      const p = this.person(this.goC, i, y), s = p.tall, v = s * p.wide, fx = Math.sin(yaw), fz = Math.cos(yaw), f = fr(far / 1.45) * 16, e = Math.floor(f), pose = [d.pose[sit ? p.sitting[0] : walks ? WALK[e % 16] : 'stand'], d.pose[sit ? p.sitting[1] : walks ? WALK[(e + 1) % 16] : 'pockets'], (p.hat ? 1 : 0) + (sit ? 2 : 0) + (p.early ? 4 : 0) + (p.sex === 'f' ? 8 : 0), p.seed], gait = [p.own, 0, walks ? 1 + f - e : 0];
      M.set([fz * v, 0, -fx * v, 0, 0, s, 0, 0, fx * v, 0, fz * v, 0, x, yy + (sit ? SITS : 2.93 * s), z, 1]);
      this.goers.put('body.' + p.body, /Shorts|Skirt|Dress|Day/.test(p.body) ? 0 : 1, M, p.top, p.w, pose, gait); this.goers.put('head.' + p.head, 1, M, p.hair, p.w, pose, gait); if (p.hat) this.goers.put(`hat.${p.sex}.${p.hat}`, 1, M, p.hatC, p.w, pose, gait);
    });
    this.goers.end(); this.goFar.geometry.attributes.aSeat.needsUpdate = true;
  }
  hold() {
    const on = this.held ??= new Map(), n = {}, M = this.m4 ??= new THREE.Matrix4(), A = this.mA ??= new THREE.Matrix4(), B = this.mB ??= new THREE.Matrix4(), c = this.c3 ??= new THREE.Color();
    for (const p of this.folk) {
      const up = p.up > 0.5, k = up ? p.hasUp : p.up === 0 ? p.has : null; if (!k) continue;
      let m = on.get(k); if (!m) { on.set(k, m = new THREE.InstancedMesh(thing(k), new THREE.MeshStandardMaterial({ roughness: 0.75, side: THREE.DoubleSide }), 90)); m.setColorAt(0, c.set(1, 1, 1)); m.frustumCulled = false; m.raycast = () => {}; m.receiveShadow = true; m.name = 'crowd'; m.matrixAutoUpdate = false; this.group.add(m); }
      const i = n[k] ??= 0; if (i >= 90) continue; n[k]++;
      const [a, b] = up ? p.glad : p.rest, u = soft(p.up), hips = (p.stands ? 1 : u) * (2.93 * p.tall - SITS) + SITS; HAND(p.sex, a, A); if (a !== b) { HAND(p.sex, b, B); const q = shifted(p.seed, -2.4); for (let e = 12; e < 15; e++) A.elements[e] += (B.elements[e] - A.elements[e]) * q; }
      if (k === 'shaker' || k === 'pennant') { const w = Math.sin(CROWD.uBreeze.value * (5 + 3 * p.seed) + p.seed * 20); A.multiply(this.mR ??= new THREE.Matrix4()); A.multiply(B.makeRotationZ(w * 0.7)); }
      const fx = Math.sin(p.yaw), fz = Math.cos(p.yaw), s = p.tall, w = s * p.wide; M.set(fz * w, 0, fx * w, p.x, 0, s, 0, p.yy + hips, -fx * w, 0, fz * w, p.z, 0, 0, 0, 1).multiply(A);
      m.setMatrixAt(i, M); m.setColorAt(i, c.setRGB(...(up ? p.upC : p.hasC)));
    }
    for (const [k, m] of on) { m.count = n[k] ?? 0; m.visible = m.count > 0; if (m.visible) { m.instanceMatrix.needsUpdate = true; m.instanceColor.needsUpdate = true; } }
  }
}
