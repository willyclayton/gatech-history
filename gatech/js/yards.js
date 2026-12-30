// What stands round the paving of 2003 on: the concourse's edges, walls and rails, the ramp from Techwood Drive's gate, the two stairs down to
// the yard, the bridge's stair of 2012, Gate 10 before 2010. Off the county's aerials and the survey of 2018, heights over the field
// (evidence/grant-field/present-day.md). The paving itself is data/yards.js, laid by roads.js; the undersides are not known and plain.
import * as THREE from 'three';
import { finish } from './grantFinish.js';
import { Kit, brick, pier, iron, lightBlock, inside } from './concourse.js';
import { CONCOURSE, DECK, deckAt, rampAt, gateAt } from './data/yards.js';
import { FIELD } from './data/site.js';

const std = (color, roughness, metalness = 0) => new THREE.MeshStandardMaterial({ color, roughness, metalness });
const white = finish(std(0xd6d5ce, 0.86), false, 0.22, false), conc = finish(std(0xa9a498, 0.93), false, 0.32, false), pipe = std(0xb9bfc4, 0.5, 0.5), grating = std(0x4d4f50, 0.6, 0.3);
// clipped hedges and planted banks: leaves lit and dark at three sizes, each gone where a pixel is wider than it is
function leafy(m) {
  m.onBeforeCompile = (sh) => {
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vLeaf;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvLeaf = (modelMatrix * vec4(position, 1.0)).xyz;');
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', `#include <common>
      varying vec3 vLeaf; float lh(vec3 p) { p = fract(p * 0.1031); p += dot(p, p.zyx + 31.32); return fract((p.x + p.y) * p.z); }
      float ln(vec3 p) { vec3 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(mix(lh(i), lh(i + vec3(1, 0, 0)), f.x), mix(lh(i + vec3(0, 1, 0)), lh(i + vec3(1, 1, 0)), f.x), f.y), mix(mix(lh(i + vec3(0, 0, 1)), lh(i + vec3(1, 0, 1)), f.x), mix(lh(i + vec3(0, 1, 1)), lh(i + 1.0), f.x), f.y), f.z); }`)
      .replace('#include <color_fragment>', `#include <color_fragment>
        float lp = length(fwidth(vLeaf)); float leaf = 0.55 * (ln(vLeaf * 2.3) - 0.5) + 0.75 * (ln(vLeaf * 9.0) - 0.5) * (1.0 - smoothstep(0.03, 0.12, lp)) + 0.8 * (ln(vLeaf * 34.0) - 0.5) * (1.0 - smoothstep(0.008, 0.03, lp));
        diffuseColor.rgb *= clamp(1.0 + 1.5 * leaf, 0.25, 2.0) * mix(vec3(0.95, 1.0, 1.05), vec3(1.12, 1.0, 0.8), ln(vLeaf * 1.1 + 7.0));`);
  };
  m.customProgramCacheKey = () => 'gt-leafy-1' + (m.vertexColors ? 'v' : ''); return m;
}
const hedge = leafy(std(0x3c4f2a, 1)), planted = leafy(std(0xffffff, 1)); planted.vertexColors = true;
const over = (y) => y - FIELD, D = over(DECK);

// a wall along a line of world points, its top and foot given at each: cut every `step` metres so that it follows both
function wall(kit, mat, pts, top, foot, w, step = 2.5) {
  for (let i = 1; i < pts.length; i++) {
    const [a, b] = [pts[i - 1], pts[i]], L = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.max(1, Math.ceil(L / step)), t = [(b[0] - a[0]) / L, (b[1] - a[1]) / L], o = [-t[1] * w / 2, t[0] * w / 2];
    for (let k = 0; k < n; k++) {
      const e0 = k ? 0 : -w / 2, e1 = k < n - 1 ? 0 : w / 2, P = [k * L / n, (k + 1) * L / n].map((s, q) => [a[0] + t[0] * (s + (q ? e1 : e0)), a[1] + t[1] * (s + (q ? e1 : e0))]);
      const pos = []; for (const p of P) { const y1 = top(...p), y0 = Math.min(foot(...p), y1 - 0.02); for (const s of [-1, 1]) for (const y of [y0, y1]) pos.push(p[0] + o[0] * s, y, p[1] + o[1] * s); }
      const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
      g.setIndex([1, 3, 5, 5, 3, 7, 0, 4, 2, 4, 6, 2, 0, 1, 4, 4, 1, 5, 2, 6, 3, 6, 7, 3, ...(k ? [] : [0, 2, 1, 1, 2, 3]), ...(k < n - 1 ? [] : [4, 5, 6, 6, 5, 7])]);
      const q = g.toNonIndexed(); q.computeVertexNormals(); kit.add(mat, q);
    }
  }
}
// a rail on posts: pipes at the heights given over `y`
function fence(kit, mat, pts, y, hs = [0.55, 1.05], post = 2.4, w = 0.05) {
  const h = Math.max(...hs);
  for (const u of hs) wall(kit, mat, pts, (x, z) => y(x, z) + u, (x, z) => y(x, z) + u - w, w);
  for (let i = 1; i < pts.length; i++) { const [a, b] = [pts[i - 1], pts[i]], n = Math.max(1, Math.round(Math.hypot(b[0] - a[0], b[1] - a[1]) / post)); for (let k = i > 1 ? 1 : 0; k <= n; k++) { const x = a[0] + (b[0] - a[0]) * k / n, z = a[1] + (b[1] - a[1]) * k / n; kit.box(mat, x, y(x, z) + h / 2, z, w, h, w); } }
}
const shifted = (out, ox, oz) => { out.position.set(-ox, 0, -oz); const g = new THREE.Group(); g.name = out.name; g.add(out); return g; };

export function yards(ox, oz, ground, { stairs }) {
  const kit = new Kit(), G = (x, z) => ground(x - ox, z - oz), deck = (x) => over(deckAt(x)), up = (h) => (x) => deck(x) + h;
  const low = (r) => (x, z) => Math.min(G(x - r, z), G(x + r, z), G(x, z - r), G(x, z + r), G(x, z)) - 0.4;
  // the concourse from below
  { const pos = [], R = CONCOURSE.map(([x, z]) => new THREE.Vector2(x, z)); for (const t of THREE.ShapeUtils.triangulateShape(R, [])) { const [a, b, c] = t.map((i) => R[i]), s = (b.x - a.x) * (c.y - a.y) - (b.y - a.y) * (c.x - a.x) > 0; for (const p of s ? [a, b, c] : [a, c, b]) pos.push(p.x, deck(p.x) - 0.5, p.y); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.computeVertexNormals(); kit.add(conc, g); }
  // the link from the west stand: a wall over the slope, then a bridge over the yard
  wall(kit, white, [[110.4, 78], [110.4, 96.5]], up(1), low(1), 0.3);
  const link = [[110.4, 96.5], [125, 103.6], [131, 105.1]], east = [[131, 105.1], [136.6, 98.1], [138.3, 94], [138.3, 90.6]];
  wall(kit, white, link, up(1), up(-0.55), 0.3); wall(kit, conc, east, up(0.06), up(-0.55), 0.3); fence(kit, iron, east, up(0.06), [0.35, 0.65, 1.1], 1.5);
  for (const [x, z] of [[124.8, 102.7], [130.7, 104.4]]) kit.box(conc, x, (deck(x) - 0.5 + G(x, z) - 0.4) / 2, z, 1.4, deck(x) - 0.1 - G(x, z), 1.4);
  wall(kit, white, [[108, 100], [122, 107.2]], up(0.95), low(1.2), 0.3); wall(kit, conc, [[122, 107.2], [131, 113], [140, 117.9]], up(0.05), low(1.2), 0.35); fence(kit, pipe, [[122, 107.2], [131, 113], [140, 117.9]], up(0.05));
  // over the drive a white beam, dark under it
  kit.box(white, 145.9, D - 0.15, 118.1, 14.6, 1.3, 0.5); kit.box(inside, 144.4, D - 2.6, 114.6, 9, 4.4, 0.2);
  // the south edge: a wall down into the courts, a pale coping, a pipe rail; gratings let into the paving behind it
  const west = [[148.6, 118.2], [152, 118.2], [156, 120], [160, 120.6], [165, 121.4], [172, 121.7], [172, 122.4], [176, 122.4]], right = [[184, 122.4], [188, 122.4], [196, 121.5], [200, 121.1], [204, 120.1], [208, 119], [212, 119.1], [222.1, 117.5]];
  for (const P of [west, right]) { wall(kit, conc, P, () => D - 0.1, low(1.5), 0.4); wall(kit, white, P, () => D + 0.14, () => D - 0.12, 0.55); fence(kit, pipe, P, () => D + 0.14); }
  for (const [x0, x1] of [[153, 172], [188, 206]]) for (let x = x0; x < x1 - 0.5; x += 2) { const z = (q) => { const R = q < 180 ? west : right; let i = 1; while (i < R.length - 1 && R[i][0] <= q) i++; const [a, b] = [R[i - 1], R[i]]; return a[1] + (b[1] - a[1]) * (q - a[0]) / (b[0] - a[0] || 1) - 1.1; }; wall(kit, grating, [[x + 0.55, z(x + 0.55)], [x + 1.45, z(x + 1.45)]], () => D + 0.03, () => D - 0.1, 0.9); }
  // the bridge's sides (its parapets are the south building's), the walls of the drive and of the courts' ends
  for (const x of [175.9, 184.1]) wall(kit, conc, [[x, 122.4], [x, 127.5]], (_, z) => D - 0.05 - 0.16 * (z - 122) / 5.5, (_, z) => D - 0.9 - 0.16 * (z - 122) / 5.5, 0.3);
  wall(kit, conc, [[148.6, 118.4], [148.6, 132.4]], (_, z) => 8.85 + 0.03 * (z - 118), low(1.2), 0.45); fence(kit, pipe, [[148.6, 118.4], [148.6, 132.4]], (_, z) => 8.85 + 0.03 * (z - 118));
  wall(kit, conc, [[140.1, 118], [140.1, 132.4]], (x, z) => G(x - 1.6, z) + 0.35, low(1.2), 0.4);
  const lift = (x, z) => over(gateAt(x, z, (a, b) => G(a, b) + FIELD));
  wall(kit, conc, [[222.1, 117.6], [222.1, 130.4]], (x, z) => lift(x + 0.4, z) + 0.12, low(1.4), 0.4); fence(kit, pipe, [[222.1, 117.6], [222.1, 130.4]], (x, z) => lift(x + 0.4, z) + 0.12);
  // the ramp up from Techwood Drive's gate: white parapets, solid to the ground
  const R = (_, z) => over(rampAt(z)); wall(kit, white, [[240.95, 76], [240.95, 111]], (x, z) => R(x, z) + 0.98, low(1), 0.5); wall(kit, white, [[245.5, 76], [245.5, 111.4]], (x, z) => R(x, z) + 0.98, low(1), 0.5);
  kit.box(conc, 243.2, (R(0, 76) + G(243.2, 75)) / 2 - 0.5, 76.1, 4.2, R(0, 76) - G(243.2, 75) + 0.8, 0.2);
  // the concourse's edge over the yard, white pillars at its corners
  const edge = [[227.7, 106.5], [230.7, 105.1], [230.7, 104.5]], far = [[233.7, 103.1], [236.1, 102.1], [240.8, 111.2]], head = [[216, 90.4], [220.5, 89.2], [223.9, 89.2], [225.3, 93.2], [224.9, 93.5]];
  for (const P of [edge, far, head]) wall(kit, white, P, up(1), up(-0.55), 0.3);
  for (const [x, z] of [[229.6, 105.9], [235.1, 102.8], [238.2, 108.6], [232.7, 111.3]]) { const m = new THREE.Matrix4().makeRotationY(0.458).setPosition(x, 0, z); kit.box(white, 0, D + 1, 0, 1, 2.4, 1, m); kit.box(pier, 0, D + 2.27, 0, 1.12, 0.14, 1.12, m); }
  // (until 2003 there were others, narrower, whose steps no picture shows: evidence/grant-field/present-day.md, section 21)
  if (!stairs) for (const P of [[[225.2, 93.2], [222.3, 94.6], [222.3, 95.8], [227.7, 106.5]], [[230.7, 104.5], [233.7, 103.1]]]) wall(kit, white, P, up(1), up(-0.55), 0.3);
  else {
    // the two stairs to the yard, side by side between walls: u runs south along them, n east across them from the west wall
    const T = (u, n) => [222.3 + 0.447 * u + 0.894 * n, 94.6 + 0.894 * u - 0.447 * n], M = new THREE.Matrix4().makeRotationY(Math.atan2(0.447, 0.894)), Y0 = 5.96, Y1 = D - 1.13;
    const block = (mat, u0, u1, n0, n1, y0, y1) => { const [x, z] = T((u0 + u1) / 2, (n0 + n1) / 2), m = M.clone().setPosition(x, 0, z); kit.box(mat, 0, (y0 + y1) / 2, 0, n1 - n0, y1 - y0, u1 - u0, m); };
    const stair = (u0, u1, n0, n1, ya, yb) => { const n = Math.round(Math.abs(ya - yb) / 0.165); for (let k = 0; k < n; k++) block(conc, u0 + (u1 - u0) * k / n, u0 + (u1 - u0) * (k + 1) / n + 0.01, n0, n1, Y0 - 1.6, ya + (yb - ya) * (ya > yb ? k + 1 : k) / n + (ya > yb ? 0 : (yb - ya) / n)); };
    stair(0, 2, 0.3, 3.1, D, Y1); block(conc, 2, 3.6, 0.3, 3.1, Y1 - 0.4, Y1); stair(3.6, 8.7, 0.3, 3.1, Y1, Y0);
    stair(3.5, 8.6, 3.9, 6.8, Y0, Y1); block(conc, 8.6, 10.3, 3.9, 6.8, Y1 - 0.4, Y1); stair(10.3, 12.2, 3.9, 6.8, Y1, D);
    const run = (n, u0, u1, t, h) => wall(kit, white, [T(u0, n), T(u1, n)], () => h, low(0.6), t);
    run(0, 0.2, 13, 0.45, D + 0.12); run(3.5, 2, 11.2, 0.6, Y1 + 0.05); run(7.15, 1.4, 11.8, 0.6, Y1 + 0.05); wall(kit, white, [T(1.5, 3.5), T(1.5, 7.1)], () => Y1 + 0.05, low(0.6), 0.5);
    fence(kit, pipe, [T(0.2, 0), T(13, 0)], () => D + 0.12); for (const n of [3.5, 7.15]) fence(kit, pipe, [T(2, n), T(11, n)], () => Y1 + 0.05);
  }
  return shifted(kit.group('Concourse walls'), ox, oz);
}

// the yard behind the north-west corner: the walls between its terraces from 2003, and what stands in it on the photographs of 2010 to 2022
// (transformers, bins, a generator: boxes of the survey's size in the photographs' colours)
const plant = (c) => std(c, 0.7, 0.1), [greenBox, limeBox, rustBox, yellowBox, beigeBox, paleBox] = [0x6a7268, 0x8a9360, 0x7a5242, 0xb0964a, 0xaaa28c, 0xc4c7c5].map(plant);
export function yardNW(ox, oz, ground, full) {
  const kit = new Kit(), to = (y) => () => y;
  if (!full) {
    wall(kit, white, [[112.2, -72.4], [112.2, -55]], (x, z) => 9.15 + 0.045 * Math.min(0, z + 66), to(5.7), 0.35);
    wall(kit, white, [[119.5, -66.2], [119.5, -55]], to(6.45), to(-0.3), 0.35);
    wall(kit, white, [[119.4, -60.2], [116.3, -60.2], [116.3, -55.1]], to(6.3), to(4.1), 0.3);
    wall(kit, white, [[119.6, -55], [125.6, -55], [125.6, -50.2]], to(2.95), to(-0.3), 0.3);
    wall(kit, white, [[106.7, -71], [106.7, -55], [108.9, -55], [108.9, -52.9], [120.2, -52.9], [120.2, -50.4]], (x) => x > 120 ? 6 : 10.3, to(1.7), 0.3);
    fence(kit, pipe, [[131.6, -53], [131.6, -50.5]], to(0.05), [0.6, 1.2, 1.8]);
  } else {
    const B = (mat, x0, x1, z0, z1, y0, y1) => kit.box(mat, (x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2, x1 - x0, y1 - y0, z1 - z0);
    B(conc, 108.8, 112, -68.7, -65.5, 8.7, 9.02); B(greenBox, 109, 111.9, -68.4, -65.8, 9, 10.6); B(limeBox, 109.4, 111.2, -62.9, -61.5, 8.8, 10.8); B(rustBox, 108.6, 111.1, -59.1, -57.2, 8.8, 11.4);
    B(greenBox, 113.4, 115.5, -66.8, -64.5, 5.9, 7.5); B(beigeBox, 116.1, 118.3, -63.8, -61.8, 5.9, 8.4); B(paleBox, 116.8, 118.4, -59.4, -55.7, 4.3, 6.4);
    B(beigeBox, 121.3, 124.9, -53.4, -51.8, 1.9, 4.1); B(yellowBox, 126.4, 131.1, -54.4, -52.2, 0, 3.1);
    const m = new THREE.Matrix4().makeRotationY(-Math.PI / 4).setPosition(123.1, 0, -58.5); kit.box(yellowBox, 0, 1.45, 0, 4.1, 2.8, 1.6, m);
  }
  return shifted(kit.group(full ? 'Plant in the north-west yard' : 'North-west yard walls'), ox, oz);
}

// the stair that fans out from the bridge to North Avenue: first on the photograph of 2012; clipped hedges beside it from that of 2016
export function fanStair(ox, oz, ground, hedges) {
  const kit = new Kit(), G = (x, z) => ground(x - ox, z - oz), top = D - 0.16, foot = G(180, 134.9) + 0.2, n = Math.max(4, Math.round((top - foot) / 0.16)), half = (z) => 4 + 1.4 * (z - 127.5) / 7, X = 180;
  if (!hedges) {
    for (let k = 0; k < n - 1; k++) {
      const z = 128.4 + 6 * k / (n - 2), w = half(z), s = new THREE.Shape(); s.moveTo(-4, -127.4); s.lineTo(4, -127.4); s.lineTo(w, -z + 0.5);
      for (let q = 1; q <= 10; q++) { const x = w * (1 - 2 * q / 10); s.lineTo(x, -z - 0.6 * (1 - (x / w) ** 2) + 0.5); } s.closePath();
      kit.add(lightBlock, new THREE.ExtrudeGeometry(s, { depth: k ? 0.34 : 0.5, bevelEnabled: false }).rotateX(-Math.PI / 2).translate(X, top - (top - foot) * (k + 1) / n - (k ? 0.34 : 0.5) + (top - foot) / n, 0));
    }
    for (const s of [-1, 1]) { const y = (_, z) => top + 0.25 - (top - foot) * Math.max(0, Math.min(1, (z - 128.2) / 6.2)); wall(kit, white, [[X + s * 4.15, 127.6], [X + s * 5.65, 134.6]], y, (x, z) => G(x, z) - 0.4, 0.4, 1); fence(kit, pipe, [[X + s * 4.15, 127.8], [X + s * 5.6, 134.4]], y, [0.8], 2.2); }
  } else for (const P of [[[174.9, 128.4], [172.4, 134]], [[185.1, 128.4], [188.6, 134]]]) wall(kit, hedge, P, (x, z) => Math.max(G(x, z), top - 0.33 * (z - 127.5)) + 0.55, (x, z) => G(x, z) - 0.3, 1.1, 1.2);
  return shifted(kit.group('Bridge stair'), ox, oz);
}

// the south end before the wall under the Wardlaw Center, on the photograph of 27 June 1990 (through its camera, to about half a metre): a low curved
// white wall, a bank planted dark against the wall behind it, and two white walls raking up to that wall; on the slide of September 1995 it is
// gone. Bushes in the two corners outside the raking walls, still there on the county's aerial of 2000 (their height is by eye)
const CURVE = [[151.1, 81.2], [159.2, 84.4], [167.4, 87.3], [175.7, 88.8], [181.5, 89.1], [187, 88.8], [193.5, 87.9], [199.8, 86.4], [206, 84.2], [212.2, 80.8]], FOOT = 90.45;
export function southBank(ox, oz, _, bushes) {
  const kit = new Kit(), pos = [], col = [], W = [145.2, 7.1], E = [217.6, 7.9];
  const n = (x, z) => { const h = (i, j) => { const s = Math.sin(i * 127.1 + j * 311.7) * 43758.5453; return s - Math.floor(s); }, i = Math.floor(x), j = Math.floor(z), f = x - i, g = z - j; return (h(i, j) * (1 - f) + h(i + 1, j) * f) * (1 - g) + (h(i, j + 1) * (1 - f) + h(i + 1, j + 1) * f) * g; };
  const dark = new THREE.Color(0x3d4c2a), light = new THREE.Color(0x6f7a45), c = new THREE.Color();
  // a sheet of cells between two lines: at(u, v) gives x, height, z and how dark
  const sheet = (nu, nv, at) => { const P = []; for (let i = 0; i <= nu; i++) for (let j = 0; j <= nv; j++) P.push(at(i / nu, j / nv)); for (let i = 0; i < nu; i++) for (let j = 0; j < nv; j++) { const a = i * (nv + 1) + j, b = a + nv + 1; for (const k of [a, a + 1, b, b, a + 1, b + 1]) { const p = P[k]; pos.push(p[0], p[1], p[2]); c.copy(light).lerp(dark, p[3]); col.push(c.r, c.g, c.b); } } };
  const bump = (x, z) => 0.55 * (n(x * 1.1, z * 1.1) - 0.5) + 0.5 * (n(x * 2.7 + 9, z * 2.7) - 0.5);
  if (bushes) {
    // (each a few round bushes grown together: x, z, radius, height)
    for (const [x0, x1, z0, R] of [[140.2, 147, 83.6, [[143.4, 85.9, 1.9, 1.9], [145, 87.8, 1.7, 2.4], [142.2, 88.4, 1.6, 1.7], [144.4, 89.6, 1.4, 2.7]]], [213.2, 220, 83.9, [[215.7, 86, 1.7, 1.7], [217.2, 87.9, 1.9, 2.4], [215.4, 88.8, 1.4, 2.6], [218.7, 89.3, 1.2, 1.5]]]])
      sheet(24, 24, (u, v) => { const x = x0 + (x1 - x0) * u, z = z0 + (FOOT - z0) * v; let y = -0.25; for (const [a, b, r, h] of R) y = Math.max(y, h * Math.sqrt(Math.max(0, 1 - ((x - a) ** 2 + (z - b) ** 2) / r / r)) - 0.1 + 0.35 * bump(x, z)); return [x, y + Math.max(0, 0.105 * (x - 214.5) + 0.134 * (z - 79)) * (x > 200 ? 1 : 0), z, 0.75]; });   // (the east ones on the ramp of tools/gen_today.py)
  } else {
    wall(kit, white, CURVE, () => 1.45, () => -0.3, 0.3, 1.5);
    for (const [[x, h], p] of [[W, CURVE[0]], [E, CURVE[CURVE.length - 1]]]) wall(kit, white, [p, [x, FOOT]], (_, z) => 1.45 + (h - 1.45) * (z - p[1]) / (FOOT - p[1]), () => -0.3, 0.4);
    const front = (u) => { const s = u * (CURVE.length - 1), i = Math.min(CURVE.length - 2, Math.floor(s)), f = s - i; return [CURVE[i][0] + (CURVE[i + 1][0] - CURVE[i][0]) * f, CURVE[i][1] + (CURVE[i + 1][1] - CURVE[i][1]) * f]; };
    sheet(130, 13, (u, v) => {
      const [x0, z0] = front(u), x = x0 + ((W[0] + (E[0] - W[0]) * u) - x0) * v, z = z0 + (FOOT - z0) * v, back = FOOT - z, top = 5.3 + 2.1 * Math.abs(2 * u - 1) ** 4;
      const bed = 1.25 + 0.34 * (z - z0), shrub = Math.max(0, Math.min(1, (3.1 - back + 1.2 * (n(x * 0.5, 3) - 0.5)) / 1.1)) * Math.min(1, v * 4);
      return [x, bed + (Math.max(bed + 0.8, top) - bed) * shrub + (0.15 + 0.85 * shrub) * bump(x, z), z, 0.25 + 0.75 * shrub + 0.3 * (n(x * 0.7, z * 0.7) - 0.5)]; });
  }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(new Float32Array(pos.length / 3 * 2), 2));
  // smooth: the corners that share a place share a normal
  g.computeVertexNormals(); const N = g.attributes.normal, S = new Map(), key = (i) => pos[i * 3].toFixed(2) + ',' + pos[i * 3 + 2].toFixed(2);
  for (let i = 0; i < N.count; i++) { const k = key(i), s = S.get(k) || [0, 0, 0]; s[0] += N.getX(i); s[1] += N.getY(i); s[2] += N.getZ(i); S.set(k, s); }
  for (let i = 0; i < N.count; i++) { const s = S.get(key(i)), l = Math.hypot(...s) || 1, d = s[1] < 0 ? -1 : 1; N.setXYZ(i, s[0] / l * d, s[1] / l * d, s[2] / l * d); }
  planted.side = THREE.DoubleSide; const out = kit.group(bushes ? 'Bushes at the south end' : 'Planted bank'), m = new THREE.Mesh(g, planted); m.castShadow = m.receiveShadow = true; out.add(m);
  return shifted(out, ox, oz);
}

// Gate 10 until the plaza of 2010: brick pillars with pale caps down the slope in five steps, barred leaves between (the aerials of 2000 to
// 2008; their height, 2.6 m, is by eye)
export function gateOld(ox, oz, ground, plaza) {
  const kit = new Kit(), G = (x, z) => plaza ? over(gateAt(x, z, (a, b) => ground(a - ox, b - oz) + FIELD)) : ground(x - ox, z - oz) + 0.05;
  const P = [[244.05, 119], [244.05, 121.3], [242, 121.3], [242, 123.45], [237.6, 123.45], [237.6, 125.7], [233.2, 125.5], [233.2, 127.8], [228.75, 127.7], [228.75, 130.1], [224.3, 130.1], [224.3, 132.2]];
  P.forEach(([x, z], i) => {
    const g = G(x, z); kit.box(brick, x, g + 1.1, z, 0.75, 3, 0.75); kit.box(pier, x, g + 2.68, z, 0.95, 0.17, 0.95);
    if (i === P.length - 1) return;
    const [u, w] = P[i + 1], L = Math.hypot(u - x, w - z), y = Math.max(g, G(u, w)) + 0.1, m = new THREE.Matrix4().makeRotationY(-Math.atan2(w - z, u - x)).setPosition(x, y, z);
    for (const h of [0.1, 1.1, 2.05]) kit.box(iron, L / 2, h, 0, L - 0.7, 0.05, 0.05, m); for (let q = 0.46; q < L - 0.4; q += 0.14) kit.box(iron, q, 1.1, 0, 0.022, 2.2, 0.022, m);
  });
  return shifted(kit.group('Gate 10 before 2010'), ox, oz);
}
