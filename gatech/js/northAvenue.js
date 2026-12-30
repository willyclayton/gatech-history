// The North Avenue front of 1925: eleven gates between two gabled towers. Every size here is read off the photograph of
// 1926 through its camera (evidence/grant-field/concourse.md, "The North Avenue front"), in metres over the field; x and z
// are the map's. The street was taken at 5.44 m over the field when they were read; the survey of 2018 and the camera of October 1985
// put street and front RISE higher, so the whole is drawn as read and lifted. What only the photographs of 1925, 1955 and 1956 show (tiles, finials, the twisted column) is set to that scale.
import * as THREE from 'three';
import { finish } from './grantFinish.js';
import { Kit, slab, iron, inside, glass, lengths, pointAt, frameOf, seat } from './concourse.js';

export const plaster = finish(new THREE.MeshStandardMaterial({ color: 0xe2dbc9, roughness: 0.95 }), false, 0.3, false);
const stained = finish(new THREE.MeshStandardMaterial({ color: 0x5d574c, roughness: 0.97 }), false, 0.3, false);
const sill = finish(new THREE.MeshStandardMaterial({ color: 0xcfc6b2, roughness: 0.92 }), false, 0.4, false);
const clay = finish(new THREE.MeshStandardMaterial({ color: 0x8d5a45, roughness: 0.88 }), false, 0.45, false);
const deckGrey = finish(new THREE.MeshStandardMaterial({ color: 0xa39d90, roughness: 0.95 }), true, 0.35);
const rain = new THREE.MeshStandardMaterial({ color: 0x4d463b, roughness: 1, transparent: true, vertexColors: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 });
const wire = new THREE.MeshStandardMaterial({ color: 0x8b8d88, roughness: 0.6, metalness: 0.4, transparent: true, opacity: 0.16, depthWrite: false, side: THREE.DoubleSide });

export const RISE = 1.9;
const S = 136.9;                                                                 // the street face
// (what was read along the front from the photograph of 1926 is drawn 0.946 as wide: its camera had the east tower 3.2 m too far east, see `towerE25`)
const DOORS = [153.9, 158.7, 163.8, 169.4, 174.7, 179.6, 184.7, 190.4, 195.7, 200.3, 205.3], DW = 3.4, HEAD = 9.14, SPRING = 9.6;
const TOP = 13.94, RAISED = [171.1, 192.1];                                      // the parapet; the 4th and 8th gates' blocks
const CORNICE = 14.66, SHOULDER = 15.37, APEX = 16.95, WING = 10.7, NORTH = 131.7;
const POLES = [158.5, 163.5, 179.6, 184.4, 200, 205.7];

const poly = (pts) => { const s = new THREE.Shape(); pts.forEach((p, i) => (i ? s.lineTo(...p) : s.moveTo(...p))); s.closePath(); return s; };
const arched = (path, x0, x1, y0, spring) => { const r = (x1 - x0) / 2; path.moveTo(x0, y0); path.lineTo(x0, spring); path.absarc((x0 + x1) / 2, spring, r, Math.PI, 0, true); path.lineTo(x1, y0); path.closePath(); return path; };
// the Mission gable's outline over a base at y0, a: half its width
function gable(a, y0) {
  const out = [[-a, y0], [-a, SHOULDER], [-a + 0.74, SHOULDER], [-a + 0.74, SHOULDER - 0.13]], c = new THREE.CubicBezierCurve(new THREE.Vector2(-a + 0.8, SHOULDER - 0.13), new THREE.Vector2(-1.05, SHOULDER - 0.1), new THREE.Vector2(-0.95, APEX - 0.25), new THREE.Vector2(-0.3, APEX - 0.02)).getPoints(9);
  for (const p of c) out.push([p.x, p.y]);
  return [...out, ...out.slice().reverse().map(([x, y]) => [-x, y])];
}

// Streaks where rain runs off a ledge. runs: [frame, u0, u1, y, longest]: thin veils fading down the face
export function rainRuns(runs, seed = 7) {
  const pos = [], col = []; let k = seed; const rnd = () => (k = (k * 16807) % 2147483647) / 2147483647, v = new THREE.Vector3();
  for (const [m, u0, u1, y, long] of runs) for (let u = u0; u < u1;) {
    const w = 0.08 + rnd() * 0.42, h = long * (0.25 + 0.75 * rnd() ** 2), a = 0.12 + rnd() * 0.3;
    if (rnd() < 0.62) for (const [q, b, t] of [[0, 1, a], [0, 0, 0], [1, 0, 0], [0, 1, a], [1, 0, 0], [1, 1, a]]) { v.set(Math.min(u1, u + q * w), y - (1 - b) * h, 0.012).applyMatrix4(m); pos.push(v.x, v.y, v.z); col.push(1, 1, 1, t); }
    u += w * (0.7 + rnd());
  }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 4)); g.computeVertexNormals();
  const o = new THREE.Mesh(g, rain); o.name = 'Rain streaks'; o.receiveShadow = true; return o;
}

// barrel tiles on one slope, from the eave (x0, y0) to the ridge (x1, y1), z0 to z1
function tiles(kit, x0, y0, x1, y1, z0, z1) {
  const L = Math.hypot(x1 - x0, y1 - y0), rows = Math.round(L / 0.36), cols = Math.round((z1 - z0) / 0.24), w = (z1 - z0) / cols, h = L / rows, tilt = Math.atan2(y1 - y0, x1 - x0);
  const M = new THREE.Matrix4().makeRotationZ(tilt).setPosition(x0, y0, z0);
  kit.box(clay, L / 2, -0.05, (z1 - z0) / 2, L, 0.08, z1 - z0, M);
  for (let i = 0; i < rows; i++) for (let j = 0; j < cols; j++) { const g = new THREE.CylinderGeometry(w * 0.36, w * 0.5, h * 1.12, 5, 1, true, 0, Math.PI); g.rotateZ(-Math.PI / 2); g.translate((i + 0.5) * h, 0.03 - i * 0.0, (j + 0.5) * w); kit.add(clay, g, M); }
}

// steel sash in a flat opening x0..x1, y0..y1 of the plane z = 0 (m puts it in the wall), one leaf swung out
function sash(kit, m, x0, x1, y0, y1, nx, ny, open) {
  const at = (mat, x, y, z, w, h, d) => kit.box(mat, x, y, z, w, h, d, m), W = x1 - x0, H = y1 - y0;
  at(glass, (x0 + x1) / 2, (y0 + y1) / 2, 0, W, H, 0.02);
  for (let i = 0; i <= nx; i++) at(iron, x0 + W * i / nx, (y0 + y1) / 2, 0.03, 0.04, H, 0.05);
  for (let j = 0; j <= ny; j++) at(iron, (x0 + x1) / 2, y0 + H * j / ny, 0.03, W, 0.04, 0.05);
  if (!open) return;
  const [a, b, c, d] = open, R = new THREE.Matrix4().makeRotationX(-0.75).setPosition(0, d, 0.02).premultiply(m);
  kit.box(glass, (a + b) / 2, (c - d) / 2, 0, b - a, d - c, 0.02, R);
  for (const x of [a, (a + b) / 2, b]) kit.box(iron, x, (c - d) / 2, 0, 0.04, d - c, 0.05, R);
  for (const y of [0, (c - d) / 2, c - d]) kit.box(iron, (a + b) / 2, y, 0, b - a, 0.04, 0.05, R);
}

// x0, x1: the tower; out: -1 the west one, 1 the east one; zs: its street face; zw: where its wing ends at the stand
function tower(kit, ox, oz, x0, x1, out, zs, zw) {
  const D = 0.42, zn = NORTH, X = (x) => x - ox, Z = (z) => z - oz, m = (x0 + x1) / 2 - out * 0.025, a = (x1 - x0 - 1.05) / 2, foot = 1;
  // the gabled faces: the street's with a pair of arched lights over three slits, the stand's with one doorway
  const front = poly(gable(a, 4)), pair = new THREE.Path();
  for (const s of [-1, 1]) front.holes.push(arched(new THREE.Path(), s > 0 ? 0.1 : -1.3, s > 0 ? 1.3 : -0.1, 10.9, 12.76));
  for (const s of [-1, 0, 1]) { const h = new THREE.Path(); h.moveTo(s * 0.95 - 0.3, 6.9); h.lineTo(s * 0.95 - 0.3, 8.18); h.lineTo(s * 0.95 + 0.3, 8.18); h.lineTo(s * 0.95 + 0.3, 6.9); h.closePath(); front.holes.push(h); }
  const crown = (z, back) => {
    const line = gable(a + 0.07, SHOULDER - 0.2).slice(1, -1), under = line.map(([x, y]) => [x * 0.985, y - 0.17]).reverse(), at = back ? z - 0.09 : z - D - 0.09;
    kit.add(plaster, slab(poly([...line, ...under]), D + 0.18).translate(X(m), 0, Z(at)));
    kit.add(plaster, new THREE.CylinderGeometry(0.1, 0.2, 0.22, 8).translate(X(m), APEX + 0.08, Z(at + D / 2 + 0.09)));
    kit.add(plaster, new THREE.SphereGeometry(0.17, 8, 6).translate(X(m), APEX + 0.3, Z(at + D / 2 + 0.09)));
    kit.add(plaster, new THREE.ConeGeometry(0.12, 0.42, 8).translate(X(m), APEX + 0.62, Z(at + D / 2 + 0.09)));
  };
  kit.add(plaster, slab(front, D, 10).translate(X(m), 0, Z(zs - D))); crown(zs, false);
  kit.box(sill, X(m), 10.83, Z(zs + 0.03), 2.85, 0.15, 0.3); kit.box(sill, X(m), 6.8, Z(zs + 0.03), 2.75, 0.14, 0.28);
  const F = new THREE.Matrix4().makeTranslation(X(m), 0, Z(zs - 0.3));
  for (const s of [-1, 1]) {
    const l = s > 0 ? 0.1 : -1.3; sash(kit, F, l, l + 1.2, 10.9, 12.76, 2, 4, [l + 0.05, l + 1.15, 11.75, 12.7]);
    kit.add(glass, slab(new THREE.Shape().absarc(l + 0.6, 12.76, 0.6, 0, Math.PI, false), 0.02).applyMatrix4(F));
    kit.box(iron, l + 0.6, 13.05, 0.03, 0.04, 0.6, 0.05, F);
  }
  for (const s of [-1, 0, 1]) kit.box(inside, X(m + s * 0.95), 7.55, Z(zs - 0.4), 0.62, 1.32, 0.04);
  // (a twisted column between the lights: 1925, 1956)
  kit.add(plaster, new THREE.CylinderGeometry(0.075, 0.075, 1.7, 8).translate(X(m), 11.85, Z(zs - 0.06)));
  for (let k = 0; k < 34; k++) { const t = k * 0.72; kit.add(plaster, new THREE.SphereGeometry(0.045, 5, 4).translate(X(m) + Math.cos(t) * 0.07, 11.05 + k * 0.05, Z(zs - 0.06) + Math.sin(t) * 0.07)); }
  kit.box(plaster, X(m), 12.78, Z(zs - 0.06), 0.3, 0.14, 0.28); kit.box(plaster, X(m), 10.98, Z(zs - 0.06), 0.26, 0.14, 0.26);
  const back = poly(gable(a, 8.6)), door = arched(new THREE.Path(), -1.1, 1.1, 9.9, 12.3);
  back.holes.push(door); kit.add(plaster, slab(back, D, 12).translate(X(m), 0, Z(zn))); crown(zn, true);
  kit.box(inside, X(m), 11.1, Z(zn + 0.36), 2.2, 2.4, 0.04); kit.add(plaster, slab(new THREE.Shape().absarc(0, 12.3, 1.12, 0, Math.PI, false), 0.1).translate(X(m), 0, Z(zn + 0.22)));
  // the body: strips beside the gables, the plain side over the gates, the outer side with its wing
  for (const [xa, w] of [[x0, m - a - x0], [m + a, x1 - m - a]]) { kit.box(plaster, X(xa + w / 2), (CORNICE + foot) / 2, Z(zs - 0.36), w, CORNICE - foot, 0.44); kit.box(plaster, X(xa + w / 2), (CORNICE + 8.6) / 2, Z(zn + 0.36), w, CORNICE - 8.6, 0.44); }
  const xi = out < 0 ? x1 : x0, xo = out < 0 ? x0 : x1;
  kit.box(plaster, X(xi + out * 0.2), (CORNICE + 4) / 2, Z((zs + zn) / 2), 0.4, CORNICE - 4, zs - zn - 0.6);
  const swoop = new THREE.CubicBezierCurve(new THREE.Vector2(zn, 12.5), new THREE.Vector2(zn - 0.15, 11.4), new THREE.Vector2(zn - 0.8, WING), new THREE.Vector2(zn - 2.4, WING)).getPoints(10).map((p) => [p.x, p.y]);
  const side = poly([[zs - 0.14, foot], [zs - 0.14, CORNICE], [zn, CORNICE], ...swoop, [zw, WING], [zw, foot]].map(([z, y]) => [Z(z), y])), wz = out < 0 ? 134.56 : 134.5;
  side.holes.push(arched(new THREE.Path(), Z(wz - 0.87), Z(wz + 0.87), out < 0 ? 10.95 : 8.12, 13.27));
  if (out < 0) side.holes.push(arched(new THREE.Path(), Z(130.98), Z(133.96), foot + 0.1, 6.97));      // (a round portal)
  else { const h = new THREE.Path(); h.moveTo(Z(131.4), foot + 0.1); h.lineTo(Z(131.4), 7.95); h.lineTo(Z(135.3), 7.95); h.lineTo(Z(135.3), foot + 0.1); h.closePath(); side.holes.push(h); }      // (a broad square one: 1955, 1956)
  kit.add(plaster, slab(side, D, 14).rotateY(-Math.PI / 2).translate(X(xo) + (out < 0 ? D : 0), 0, 0));
  const lay = (za, zb, y, h, over) => kit.box(plaster, X(xo) - out * (D / 2 - over / 2), y, Z((za + zb) / 2), D + over, h, Math.abs(zb - za));
  lay(zn - 0.06, zs - 0.08, CORNICE - 0.02, 0.2, 0.2); lay(zn - 0.03, zs - 0.11, CORNICE - 0.17, 0.12, 0.1); lay(zw, zn - 2.3, WING + 0.05, 0.14, 0.12);
  for (let i = 1; i < swoop.length; i++) { const [p, q] = [swoop[i - 1], swoop[i]], L = Math.hypot(q[0] - p[0], q[1] - p[1]), g = new THREE.BoxGeometry(D + 0.12, 0.14, L + 0.06); g.rotateX(Math.atan2(p[1] - q[1], p[0] - q[0]) * -1); g.translate(X(xo) - out * (D / 2 - 0.06), (p[1] + q[1]) / 2 + 0.04, Z((p[0] + q[0]) / 2)); kit.add(plaster, g); }
  for (const [xa, w] of [[x0, m - a - x0], [m + a, x1 - m - a]]) kit.box(plaster, X(xa + w / 2), CORNICE - 0.02, Z(zs - 0.28), w + 0.02, 0.2, 0.5);
  // the big window of the outer side, a plain half round over it
  const T = new THREE.Matrix4().makeRotationY(out * Math.PI / 2).setPosition(X(xo) - out * 0.3, 0, Z(wz));
  sash(kit, T, -0.87, 0.87, 10.95, 13.27, 4, 4, [-0.42, 0.42, 11.75, 12.65]);
  kit.add(plaster, slab(new THREE.Shape().absarc(0, 13.27, 0.88, 0, Math.PI, false), 0.12).applyMatrix4(new THREE.Matrix4().makeTranslation(0, 0, 0.02).premultiply(T)));
  if (out < 0) kit.box(sill, 0, 10.88, 0.3, 2.05, 0.15, 0.34, T);
  else { kit.box(stained, 0, 9.5, -0.02, 1.76, 2.9, 0.08, T); kit.box(plaster, 0, 9.44, 0.13, 1.06, 2.66, 0.22, T); kit.box(sill, 0, 10.84, 0.16, 1.2, 0.13, 0.32, T); }      // (the east one's niche runs down to the opening, a panel under its sill: 1959)
  // dark behind the portal, a floor over it
  kit.box(inside, X(xo) - out * 1.9, 5.2, Z((zs + zn) / 2 - 0.9), 0.1, 8.6, zs - zn + 1.4); kit.box(inside, X(xo) - out * 1.2, 5.2, Z(zn - 1.15), 1.5, 8.6, 0.1); kit.box(inside, X(xo) - out * 1.2, 8.75, Z((zs + zn) / 2 - 0.9), 1.5, 0.1, zs - zn + 1.4); kit.box(plaster, X((x0 + x1) / 2), 9.6, Z((zs + zn) / 2), x1 - x0 - 0.8, 0.25, zs - zn - 0.8);
  // the tiled roof between the gables
  const ridge = CORNICE + 1.3; tiles(kit, X(x0) - 0.14, CORNICE + 0.16, X(m), ridge, Z(zn + D), Z(zs - D));
  const other = new Kit(); tiles(other, -X(x1) - 0.14, CORNICE + 0.16, -X(m), ridge, -Z(zs - D), -Z(zn + D));
  for (const [mat, list] of other.by) for (const g of list) kit.add(mat, g.rotateY(Math.PI));
  kit.add(clay, new THREE.CylinderGeometry(0.13, 0.13, zs - zn - 2 * D, 7).rotateX(Math.PI / 2).translate(X(m), ridge + 0.05, Z((zs + zn) / 2)));
}

// the relief on the two raised blocks: a shield, a long drop below it, ribbons curling out and down
function cartouche(kit, x, y, z) {
  const s = new THREE.Shape(); s.moveTo(-0.36, 0.5); s.quadraticCurveTo(0, 0.68, 0.36, 0.5); s.quadraticCurveTo(0.42, -0.1, 0.13, -0.45); s.lineTo(0.05, -1.35); s.lineTo(-0.05, -1.35); s.lineTo(-0.13, -0.45); s.quadraticCurveTo(-0.42, -0.1, -0.36, 0.5);
  kit.add(plaster, slab(s, 0.13, 6).translate(x, y, z));
  kit.add(plaster, new THREE.SphereGeometry(0.17, 8, 6).scale(1, 1.3, 0.6).translate(x, y + 0.12, z + 0.13));
  for (const k of [-1, 1]) for (const [r, u, v, a, b] of [[0.32, 0.62, 0.3, 0.05, 1.1], [0.2, 1.06, 0.36, 1.05, 1.15]]) { const g = new THREE.TorusGeometry(r, 0.06, 5, 9, Math.PI * b); g.rotateZ(Math.PI * a); if (k < 0) g.rotateY(Math.PI); g.translate(x + k * u, y + v, z + 0.04); kit.add(plaster, g); }
}

// ground(x, z): the terrain over the field, in the frame's axes; [ox, oz] its origin on the map
export function northFront(ox, oz, land) {
  const ground = (x, z) => land(x, z) - RISE;
  const kit = new Kit(), X = (x) => x - ox, Z = (z) => z - oz, D = 0.5, xa = 153.4, xb = 209.8, foot = 3.6;
  const top = [[xa, foot], [xa, TOP]]; for (const c of RAISED) top.push([c - 2.9, TOP], [c - 2.9, TOP + 0.32], [c - 2.25, TOP + 0.32], [c - 2.25, TOP + 0.68], [c + 2.25, TOP + 0.68], [c + 2.25, TOP + 0.32], [c + 2.9, TOP + 0.32], [c + 2.9, TOP]);
  top.push([xb, TOP], [xb, foot]);
  const wall = [top[0], ...top.slice(1, -1), top.at(-1)];
  // (the feet between the openings)
  for (const d of DOORS.slice().reverse()) { wall.push([d + DW, foot]); for (let k = 0; k <= 16; k++) { const t = Math.PI * k / 16; wall.push([d + DW / 2 + Math.cos(t) * DW / 2, SPRING + Math.sin(t) * DW / 2]); } wall.push([d, foot]); }
  const sh = poly(wall.map(([x, y]) => [X(x), y]));
  kit.add(plaster, slab(sh, D, 16).translate(0, 0, Z(S - D)));
  for (const d of DOORS) kit.box(plaster, X(d + DW / 2), HEAD + 1.18, Z(S - 0.33), DW + 0.1, 2.36, 0.28);                          // the half rounds, set back
  for (const d of DOORS) for (const s of [-1, 1]) { const g = new THREE.BoxGeometry(0.36, 0.36, 0.3); g.rotateZ(Math.PI / 4); kit.add(plaster, g.translate(X(d + DW / 2 + s * DW / 2), HEAD, Z(S - 0.33))); }      // (its haunched corners)
  for (let i = 1; i < top.length - 2; i++) { const [p, q] = [top[i], top[i + 1]]; if (p[1] === q[1]) kit.box(plaster, X((p[0] + q[0]) / 2), p[1] + 0.05, Z(S - D / 2), q[0] - p[0] + 0.16, 0.15, D + 0.2); }
  for (const c of RAISED) cartouche(kit, X(c), TOP - 0.35, Z(S));
  for (const c of RAISED) for (const s of [-1, 1]) kit.box(plaster, X(c + s * 2.55), (TOP + foot) / 2 + 0.1, Z(S + 0.03), 0.42, TOP - foot + 0.2, 0.08);
  // picket leaves inside each opening, flat bars between pairs of rails; the passage: piers, beam, slab (1926)
  DOORS.forEach((d, i) => {
    const g = Math.max(ground(X(d + 0.4), Z(S - 0.3)), ground(X(d + DW - 0.4), Z(S - 0.3))) + 0.06;
    for (let u = 0.1; u < DW; u += 0.125) kit.box(iron, X(d + u), g + 1.18, Z(S - 0.72), 0.045, 2.3, 0.012);
    for (const q of [0.2, 0.42, 1.92, 2.12]) kit.box(iron, X(d + DW / 2), g + q, Z(S - 0.74), DW, 0.06, 0.05);
    kit.box(iron, X(d + DW / 2), g + 2.42, Z(S - 0.74), DW + 0.2, 0.05, 0.05);
    const px = i ? (d + DOORS[i - 1] + DW) / 2 : d - 0.5;
    kit.box(plaster, X(px), (8.3 + foot) / 2, Z(134.3), 0.5, 8.3 - foot, 0.5);
    kit.box(deckGrey, X(d + DW / 2), g - 0.06, Z(134.2), 5.6, 0.1, 5);
  });
  // (under the stand: the dark way to its mouths, the slope of the rows over it; over the gates a slab from the stand's back to the front)
  { const m = X((xa + xb) / 2), w = xb - xa, [z0, y0, z1, y1] = [130.5, 8.2 - RISE, 136.3, 11 - RISE], run = Math.hypot(z1 - z0, y1 - y0);
    kit.box(inside, m, (y0 + foot) / 2, Z(z0 + 0.1), w, y0 - foot, 0.1); kit.add(inside, new THREE.BoxGeometry(w, 0.1, run).rotateX(-Math.atan2(y1 - y0, z1 - z0)).translate(m, (y0 + y1) / 2, Z((z0 + z1) / 2)));
    for (let x = xa; x < xb - 0.1; x += w / 24) { const z = 6.04 + Math.sqrt(130.17 ** 2 - (x + w / 48 - 182.11) ** 2) - 0.15; if (z < 136.4) kit.box(deckGrey, X(x + w / 48), 11.1 - RISE, Z((z + 136.5) / 2), w / 24 + 0.02, 0.2, 136.5 - z); } }
  for (const x of POLES) {
    kit.add(iron, new THREE.CylinderGeometry(0.035, 0.07, 7.6, 8).translate(X(x), 11.6 + 3.8, Z(S + 0.17))); kit.add(iron, new THREE.SphereGeometry(0.09, 8, 6).translate(X(x), 19.25, Z(S + 0.17)));
    for (const y of [11.8, 13.2]) kit.box(iron, X(x), y, Z(S + 0.09), 0.1, 0.07, 0.2);
  }
  tower(kit, ox, oz, 147, 153.6, -1, S + 0.05, 128.9); tower(kit, ox, oz, 209.6, 216.2, 1, S + 0.4, 128.9);
  const g = kit.group('North Avenue front'); g.position.y = RISE; return g;
}

// its streaks, as black as the photographs of 1956 and 1960 have them on the east tower
export function northRain(ox, oz) {
  const south = (z) => new THREE.Matrix4().makeTranslation(-ox, 0, z - oz), side = (x, out) => new THREE.Matrix4().makeRotationY(out * Math.PI / 2).setPosition(x - ox + out * 0.01, 0, 134.4 - oz);
  const runs = [[south(S), 154, 168.2, TOP - 0.03, 1.2], [south(S), 174.1, 189, TOP - 0.03, 1.2], [south(S), 195, 209.4, TOP - 0.03, 1.2]];
  for (const [x, out] of [[147, -1], [216.2, 1]]) runs.push([side(x, out), -2.5, 2.4, CORNICE - 0.24, 5.4], [side(x, out), out < 0 ? -1 : -0.63, out < 0 ? 1 : 0.43, 10.78, 2.6]);
  const o = rainRuns(runs); o.position.y = RISE; return o;
}

// GRANT FIELD on the middle of the front (1955 and 1956), the letters 0.55 m high
export function frontName(ox, oz) {
  const g = new THREE.Group(); if (typeof document === 'undefined') return g;
  const c = document.createElement('canvas'); c.width = 1024; c.height = 128; const q = c.getContext('2d'); q.fillStyle = '#4b463d'; q.font = 'bold 104px Arial, sans-serif'; q.textAlign = 'center'; q.textBaseline = 'middle'; q.fillText('GRANT  FIELD', 512, 68);
  const map = new THREE.CanvasTexture(c); map.colorSpace = THREE.SRGBColorSpace; map.anisotropy = 4;
  const m = new THREE.Mesh(new THREE.PlaneGeometry(5.2, 0.65), new THREE.MeshStandardMaterial({ map, transparent: true, roughness: 0.9, polygonOffset: true, polygonOffsetFactor: -2 })); m.position.set(181.6 - ox, 12.7 + RISE, S - oz + 0.02); g.add(m); return g;
}

// the wall behind the south stand's top row, from tower to tower: flat pilasters, a coping, the panels between (1926, 1929, 1936)
export function southWall(S, c, x0, x1, y0, y1, rakes, n = 22) {
  const kit = new Kit(), back = S.backLine, pts = (back[0][0] < back.at(-1)[0] ? back : back.slice().reverse()).filter(([x]) => x > x0 - 3 && x < x1 + 3), d = lengths(pts);
  const at = (x) => { let i = 1; while (i < pts.length - 1 && pts[i][0] < x) i++; return d[i - 1] + (d[i] - d[i - 1]) * (x - pts[i - 1][0]) / (pts[i][0] - pts[i - 1][0]); }, s0 = at(x0), s1 = at(x1);
  for (let i = 0; i < n; i++) {
    const f = frameOf(pointAt(pts, d, s0 + (s1 - s0) * i / n), pointAt(pts, d, s0 + (s1 - s0) * (i + 1) / n), c), L = f.L, put = (mat, x, y, z, w, h, t) => kit.add(mat, seat(new THREE.BoxGeometry(w, h, t).translate(x, y, z), f));
    put(plaster, L / 2, (y0 + y1) / 2, 0.16, L + 0.04, y1 - y0, 0.24); put(plaster, 0, (y0 + y1) / 2 - 0.1, -0.02, 0.36, y1 - y0 - 0.2, 0.18);
    put(plaster, L / 2, y1 - 0.27, -0.01, L + 0.02, 0.1, 0.12); put(plaster, L / 2, y1 + 0.03, 0.14, L + 0.08, 0.16, 0.46);
  }
  // the raking walls that part the end sections from the middle, from the cross-aisle to the rim (1926, 1985), square to the front row
  for (const x of rakes) {
    const i = S.pts.reduce((b, q, k) => (Math.abs(q[0] - x) < Math.abs(S.pts[b][0] - x) ? k : b), 0), P = S.pts[i], N = S.normals[i], l = Math.hypot(N[0], N[1]), p = S.p, w = p.walks[0], low = w.after * p.tread, up = p.fit.rows - w.after;
    const o1 = S.reach(i, low + w.w) * l, o2 = S.reach(i, low + w.w + up * p.steeper.tread) * l, h1 = p.y0 + p.front + w.after * p.riser, h2 = h1 + up * p.steeper.riser;
    kit.add(plaster, slab(poly([[o1, h1 - 0.4], [o1, h1 + 1.05], [o2, h2 + 0.95], [o2, h1 - 0.4]]), 0.26), new THREE.Matrix4().makeBasis(new THREE.Vector3(N[0] / l, 0, N[1] / l), new THREE.Vector3(0, 1, 0), new THREE.Vector3(-N[1] / l, 0, N[0] / l)).setPosition(P[0] + 0.13 * N[1] / l, 0, P[1] - 0.13 * N[0] / l));
  }
  return kit.group('South wall');
}

// the wire fence and its braced end post on the pavement west of the front (1925, 1926, 1930: as far as they show it)
export function pavementFence(ox, oz, ground) {
  const kit = new Kit(), z = 136.7 - oz, X = (x) => x - ox, xs = [139.7, 142.1, 144.5, 146.85];
  xs.forEach((x, i) => { const g = ground(X(x), z); kit.add(iron, new THREE.CylinderGeometry(0.035, 0.035, 2.6, 7).translate(X(x), g + 1, z)); kit.box(iron, X(x) - 0.12, g + 2.42, z, 0.035, 0.36, 0.035, null);
    if (i) { const g0 = ground(X(xs[i - 1]), z), L = Math.hypot(x - xs[i - 1], g - g0), a = Math.atan2(g - g0, x - xs[i - 1]), mid = (X(x) + X(xs[i - 1])) / 2, rail = (y, t, mat = iron, h = t) => { const q = new THREE.BoxGeometry(L, h, t); q.rotateZ(a); q.translate(mid, (g + g0) / 2 + y, z); kit.add(mat, q); }; rail(2.1, 0.04); rail(1.15, 0.03); rail(0.2, 0.03); for (const y of [2.3, 2.42, 2.55]) rail(y, 0.012); rail(1.15, 0.005, wire, 1.9); } });
  const g = ground(X(146), z), b = new THREE.BoxGeometry(3, 0.035, 0.035); b.rotateZ(0.72); b.translate(X(145.7), g + 1.1, z); kit.add(iron, b);
  const out = kit.group('Pavement fence'); out.traverse((o) => { if (o.material === wire) o.castShadow = false; }); return out;
}
