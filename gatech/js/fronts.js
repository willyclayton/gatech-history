// The outsides of the stadium since 1988: the Wardlaw Center and its North Avenue front, the north deck's frame and stair
// towers, the gates of 2003 on, the Fanning Center. Read off photographs and the county's aerials, heights over the field:
// evidence/grant-field/concourse.md says from which, and what is placed. Built like concourse.js; x, z the map's.
import * as THREE from 'three';
import { finish } from './grantFinish.js';
import { Kit, slab, bond, brick, pier, glass, paint, iron, inside, globe, lightBlock, darkBlock, stucco } from './concourse.js';
import { DECK, gateAt } from './data/yards.js';
import { NEWALK } from './data/history.js';
import { FIELD } from './data/site.js';
import { lettering, plate, monogramFace, goldBand, signFace } from './boards.js';

const std = (color, roughness, metalness = 0) => new THREE.MeshStandardMaterial({ color, roughness, metalness });
const steel = finish(std(0x7a808a, 0.6, 0.1), false, 0.16, false);          // (the north deck's slate grey frame)
const cap = finish(std(0x31435c, 0.55, 0.25), false, 0.16, false);           // (the caps of its stair towers)
const bronze = std(0x2b2523, 0.5, 0.4), goldLine = std(0xb39452, 0.4, 0.5), rail = std(0xb9bfc4, 0.5, 0.5);
const plank = finish(std(0xcbbd9f, 0.9), false, 0.3, false), roofing = finish(std(0x8d8a83, 0.95), false, 0.3, false), walk = finish(std(0xb7b2a6, 0.93), true, 0.25);
const gravel = finish(std(0x9c8b70, 1), false, 0.3, false), metal = std(0xc4c6c3, 0.6, 0.15);     // (the roof of tan stones on every aerial of 2000 to 2022)
const wood = std(0x8a5a35, 0.7), bin = std(0x55585a, 0.7);
const leaf = std(0x3f5a2b, 1), mark = std(0x2e2a28, 0.9);

const lowSteel = finish(std(0x5a6370, 0.6, 0.2), false, 0.16, false), roofPale = std(0xd2d0bd, 0.75);
// (clear plastic along the rim of the north deck: bluish, seen from both sides, no shadow)
const screen = new THREE.MeshStandardMaterial({ color: 0x9cc3da, roughness: 0.12, metalness: 0.1, transparent: true, opacity: 0.42, depthWrite: false });
const CONCOURSE_Y = DECK - FIELD;      // (the concourse's floor, 2.4 m under the lintel: the entrance opens on it)

const V = (x, y, z) => new THREE.Vector3(x, y, z);
// a bar from one point to another, w wide and h deep
function bar(kit, mat, a, b, w, h) {
  const d = b.clone().sub(a), g = new THREE.BoxGeometry(w, h, d.length());
  kit.add(mat, g.applyQuaternion(new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().lookAt(b, a, V(0, Math.abs(d.y) > 0.999 * d.length() ? 0 : 1, Math.abs(d.y) > 0.999 * d.length() ? 1 : 0)))).translate((a.x + b.x) / 2, (a.y + b.y) / 2, (a.z + b.z) / 2));
}
// a rolled section: a web between two flanges
function girder(kit, mat, a, b, w, h) {
  const d = b.clone().sub(a).normalize(), up = Math.abs(d.y) > 0.9 ? V(0, 0, 1) : V(0, 1, 0), n = up.addScaledVector(d, -up.dot(d)).normalize().multiplyScalar(h / 2 - 0.05);
  bar(kit, mat, a, b, w * 0.22, h); for (const s of [1, -1]) bar(kit, mat, a.clone().addScaledVector(n, s), b.clone().addScaledVector(n, s), w, 0.1);
}
const words = (group, text, w, h, colour, x, y, z, turn = 0) => { const m = lettering(text, w, h, colour); m.position.set(x, y, z); m.rotation.y = turn; m.name = 'Sign ' + text; group.add(m); return m; };
// a course along a line of points, its outside on the right hand as one goes; s: the metres along it
export function course(pts) {
  const d = [0]; for (let i = 1; i < pts.length; i++) d.push(d[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
  const at = (s) => { let i = 1; while (i < pts.length - 1 && d[i] < s) i++; const k = (s - d[i - 1]) / (d[i] - d[i - 1]), a = pts[i - 1], b = pts[i], L = d[i] - d[i - 1]; return { x: a[0] + (b[0] - a[0]) * k, z: a[1] + (b[1] - a[1]) * k, nx: -(b[1] - a[1]) / L, nz: (b[0] - a[0]) / L }; };
  const put = (kit, mat, s0, s1, y0, y1, out = 0, thick = 0.4) => {
    const cuts = [s0, ...d.filter((q) => q > s0 + 0.02 && q < s1 - 0.02), s1];
    for (let i = 1; i < cuts.length; i++) {
      const a = at(cuts[i - 1] + 1e-4), b = at(cuts[i] - 1e-4), L = cuts[i] - cuts[i - 1] + (i < cuts.length - 1 ? 0.02 : 0), o = out - thick / 2;
      kit.add(mat, new THREE.BoxGeometry(L, y1 - y0, thick).rotateY(-Math.atan2(b.z - a.z, b.x - a.x)).translate((a.x + b.x) / 2 + a.nx * o, (y0 + y1) / 2, (a.z + b.z) / 2 + a.nz * o));
    }
  };
  return { L: d.at(-1), at, put };
}

// The Wardlaw Center's north front, over the south stand: its plan is the survey's (face z 93, x 145 to 217.3, the ends cut off), its courses are
// read through the camera of a photograph of 2009 to 2012 (fits/cm-o3-2010.json); the recess in the middle, the slanted glass that leads into it and
// the squares in two groups of ten stand on a photograph of 27 June 1990 too
const pane = new THREE.MeshStandardMaterial({ color: 0x8fb0b0, roughness: 0.12, metalness: 0.85 }), wall90 = finish(std(0xd9d7d0, 0.92), false, 0.3, false), panel90 = finish(std(0xcfcbc0, 0.9), false, 0.25, false);
function northFront(kit, ox, oz) {
  const P = ([x, z]) => [x - ox, z - oz], F = (mat, x0, y0, z0, x1, y1, z1) => kit.box(mat, (x0 + x1) / 2 - ox, (y0 + y1) / 2, (z0 + z1) / 2 - oz, x1 - x0, y1 - y0, z1 - z0);
  const wall = (c, mat, y0, y1, out = 0, th = 0.4) => c.put(kit, mat, 0, c.L, y0, y1, out, th);
  const glazed = (c, y0, y1, transom) => {
    wall(c, pane, y0, y1, -0.24, 0.1); wall(c, iron, y0, y0 + 0.09, -0.08, 0.2); wall(c, iron, y1 - 0.09, y1, -0.08, 0.2); if (transom) wall(c, iron, transom, transom + 0.06, -0.1, 0.12);
    for (let k = 0, n = Math.round(c.L / 1.48); k <= n; k++) { const u = Math.min(c.L - 0.08, k * c.L / n); c.put(kit, iron, u, u + 0.08, y0, y1, -0.09, 0.16); }
  };
  const joints = (c, ys) => { for (const y of ys) wall(c, mark, y, y + 0.03, 0.006, 0.2); };
  // the lower two floors: their glass slants back into the recess
  for (const ring of [[[219.2, 96], [218, 94.4], [217.3, 93], [190.6, 93], [183, 95]], [[172, 95], [166, 93], [145, 93], [143.2, 95], [142, 96]]]) {
    const c = course(ring.map(P)); glazed(c, 10.3, 13.05); wall(c, panel90, 13.05, 15.15); joints(c, [13.7, 14.4]); glazed(c, 15.15, 16.75); wall(c, panel90, 16.75, 17.4);
  }
  // the top floor and the parapet, square to the recess, over the slant's soffit
  for (const ring of [[[219.2, 96], [218, 94.4], [217.3, 93], [190.6, 93], [190.6, 95.2]], [[171.3, 95.2], [171.3, 93], [145, 93], [143.2, 95], [142, 96]]]) {
    const c = course(ring.map(P)); wall(c, panel90, 17.4, 18.1); joints(c, [17.4]); glazed(c, 18.1, 20.85, 20.3); wall(c, panel90, 20.85, 22.65); joints(c, [21.4, 22.05]); wall(c, pier, 22.65, 22.82, 0.06, 0.55);
  }
  F(panel90, 165.5, 17.3, 93.05, 171.3, 17.42, 95.1); F(panel90, 183, 17.3, 93.05, 190.6, 17.42, 95.1);
  // the recess: a pale wall with a glazed door and window on two floors, a balcony, two round columns under the beam that carries the boards
  F(panel90, 172, 10.3, 95, 183, 18.2, 95.3); F(panel90, 171.3, 18, 95, 190.6, 22.82, 95.3); F(panel90, 171.3, 16.8, 93.05, 190.6, 18.1, 93.7); F(inside, 171.4, 18.02, 93.1, 190.5, 18.1, 95);
  for (const [y0, y1] of [[10.3, 12.7], [13.95, 16.1]]) { F(pane, 173.6, y0, 94.93, 178, y1, 95.02); for (let k = 0; k <= 4; k++) F(iron, 173.6 + k * 1.08, y0, 94.86, 173.68 + k * 1.08, y1, 95); F(iron, 173.6, y1 - 0.08, 94.86, 178, y1, 95); F(iron, 173.6, y0 + 2.05, 94.87, 178, y0 + 2.1, 95); }
  F(wall90, 173.6, 12.75, 93.6, 179, 13.85, 95); F(iron, 173.6, 14.85, 93.62, 179, 14.9, 93.67); for (let x = 173.6; x <= 179.05; x += 0.6) F(iron, x, 13.85, 93.62, x + 0.03, 14.9, 93.67);
  for (const x of [174.8, 183.8]) kit.add(wall90, new THREE.CylinderGeometry(0.35, 0.35, 6.5, 20).translate(x - ox, 13.55, 93.35 - oz));
  // the wall over the stand with its small square windows, the terrace on it and its rail
  F(wall90, 139.6, 0, 90.6, 223.4, 10.3, 91.1); F(walk, 139.6, 10, 91.1, 223.4, 10.3, 96); F(wall90, 139.6, 0, 91.1, 140, 10.3, 97); F(wall90, 223, 0, 91.1, 223.4, 10.3, 97);
  for (let k = 0; k < 10; k++) for (const x of [141.6 + 3 * k, 193.5 + 3.1 * k]) { F(iron, x - 0.3, 7.4, 90.57, x + 0.3, 8, 90.62); F(wall90, x - 0.34, 7.34, 90.52, x + 0.34, 7.4, 90.62); }
  for (const y of [10.6, 10.88, 11.16, 11.42]) F(iron, 139.7, y, 90.82, 223.3, y + (y > 11.4 ? 0.06 : 0.025), 90.87);
  for (let x = 139.7; x < 223.4; x += 1.9) F(iron, x, 10.3, 90.81, x + 0.05, 11.45, 90.88);
}

// The Wardlaw Center from outside. Its outline is the map's, its heights the survey's of 2018 (three levels of roof), the south
// front's courses from two photographs of 2013. The drive and courts under the bridge lie at the ground the model has there
export function wardlaw(ox, oz, ground) {
  const kit = new Kit(), P = ([x, z]) => [x - ox, z - oz];
  const south = [[134.5, 110.2], [141.7, 113.3], [148.6, 116], [156.3, 118.1], [162, 119.4], [168.8, 120.3], [175.3, 120.7], [180.8, 120.8], [187.8, 120.6], [195.3, 119.7], [202.9, 118], [208.6, 116.5], [220.1, 112.2], [223.4, 110.6]].map(P);
  const C = course(south);      // (from the west end round to the east)
  // where along it an x lies
  const sOf = (x) => { let a = 0, b = C.L; for (let i = 0; i < 40; i++) { const m = (a + b) / 2; if (C.at(m).x + ox < x) a = m; else b = m; } return (a + b) / 2; };
  const c0 = sOf(179.3), put = (mat, s0, s1, y0, y1, out, th) => { const a = Math.max(0, s0), b = Math.min(C.L, s1); if (b > a) C.put(kit, mat, a, b, y0, y1, out, th); };
  const street = CONCOURSE_Y, base = Math.min(ground(150 - ox, 124 - oz), ground(210 - ox, 124 - oz)) - 0.8;
  const E0 = c0 - 4, E1 = c0 + 4;                                 // (the entrance: 8 m)
  // courses the whole way round: coping, brick with a dark string, the bands
  put(pier, 0, C.L, 18.5, 19.3, 0.12, 0.6);
  for (const [a, b] of [[0, c0 - 2.9], [c0 + 2.9, C.L]]) { put(brick, a, b, 17.3, 18.5, 0); put(mark, a, b, 17.9, 17.97, 0.012, 0.3); put(pier, a, b, 16.9, 17.3, 0.04); }
  put(pier, c0 - 2.9, c0 + 2.9, 15.7, 18.5, 0.04);
  put(brick, 0, C.L, 13.4, 15, 0); put(mark, 0, C.L, 14.6, 14.67, 0.012, 0.3); put(pier, 0, C.L, 12.7, 13.4, 0.05);
  // windows of two by two panes let into the bands, brick between: 2.1 m wide every 4.05 m, by the photograph of 14 March 2013
  const wins = [[c0 - 3.1, 1], [c0 + 3.1, 1]]; for (let k = 0; k < 11; k++) for (const s of [-1, 1]) wins.push([c0 + s * (6.6 + 4.05 * k), k ? 1 : 0.7]);
  wins.sort((a, b) => a[0] - b[0]);
  let last = 0;
  for (const [s, w] of [...wins.filter(([s]) => s > 1.6 && s < C.L - 1.6), [C.L + 1.05, 1]]) {
    const a = s - w * 1.05, b = s + w * 1.05, close = Math.abs((last + a) / 2 - c0) < 2.4;
    put(pier, last, a, 16.5, 16.9, 0.04); put(close ? pier : brick, last, a, 15.7, 16.5, close ? 0.04 : 0); put(pier, last, a, 15, 15.7, 0.04);
    if (s > C.L) break;
    put(glass, a, b, 15, 16.9, -0.32, 0.06); put(iron, s - 0.04, s + 0.04, 15, 16.9, -0.24, 0.1); put(iron, a, b, 15.95, 16.03, -0.24, 0.1);
    put(iron, a, a + 0.07, 15, 16.9, -0.2, 0.14); put(iron, b - 0.07, b, 15, 16.9, -0.2, 0.14); put(iron, a, b, 16.82, 16.9, -0.2, 0.14); put(pier, a, b, 14.92, 15.04, 0.08, 0.5);
    last = b;
  }
  // under the lintel: wide dark windows between brick piers, a pale base down to the courts
  for (const [a, b] of [[0, E0], [E1, C.L]]) {
    const n = Math.max(1, Math.round((b - a) / 4.05)), w = (b - a) / n;
    for (let i = 0; i < n; i++) { const m = a + w * (i + 0.5); put(brick, m - w / 2, m - 1.25, 10.6, 12.7, 0); put(brick, m + 1.25, m + w / 2, 10.6, 12.7, 0); put(glass, m - 1.25, m + 1.25, 10.6, 12.7, -0.35, 0.06); put(iron, m - 0.04, m + 0.04, 10.6, 12.7, -0.26, 0.1); put(iron, m - 1.25, m + 1.25, 11.9, 11.98, -0.26, 0.1); }
    put(pier, a, b, 9.9, 10.6, 0.06); put(brick, a, b, 7.2, 9.9, 0); put(mark, a, b, 8.9, 8.97, 0.012, 0.3); put(pier, a, b, 6.4, 7.2, 0.06); put(stucco, a, b, base, 6.4, 0.02);
  }
  // the entrance: a deep dark recess with doors, brick cheeks; the bridge to the pavement over the courts
  const X = 179.3 - ox, Z = 120.75 - oz, B = (mat, x, y, z, w, h, d) => kit.box(mat, x, y, z, w, h, d);
  for (const s of [-1, 1]) B(brick, X + s * 4.15, (street + 12.7) / 2, Z - 2.6, 0.5, 12.7 - street, 5.4), B(brick, X + s * 3.2, (street + 12.7) / 2, Z - 3.6, 1.4, 12.7 - street, 0.5);
  B(inside, X, 12.65, Z - 2.6, 8, 0.1, 5.4); B(glass, X, (street + 12.7) / 2, Z - 4.6, 8, 12.7 - street, 0.06);
  for (let i = -3; i <= 3; i++) B(bronze, X + i * 0.95, (street + 12.7) / 2, Z - 4.5, 0.09, 12.7 - street, 0.14);
  for (let y = street + 2.25; y < 12.6; y += 2.2) B(bronze, X, y, Z - 4.5, 6, 0.12, 0.14);
  for (const s of [-1, 1]) for (const k of [0.12, 0.83]) B(rail, X + s * k, street + 1.05, Z - 4.38, 0.03, 0.4, 0.06);
  for (const u of [-2, 0, 2]) B(globe, X + u, 12.57, Z - 2, 0.4, 0.05, 0.4);
  // the bridge: z 120.8 to 127.5, 7.2 m wide (its paving is data/yards.js'); brick parapets with a sloped pale cap and bronze plaques
  B(lightBlock, X + 0.8, street - 0.6, Z + 3.8, 7.2, 0.9, 6.4);
  for (const s of [-1, 1]) {
    const x = X + 0.8 + s * 3.75;
    B(brick, x, street - 0.4, Z + 4.6, 0.55, 2.1, 6.6); const cap = new THREE.BoxGeometry(0.72, 0.75, 6.7); cap.translate(x, street + 1.02, Z + 4.6); kit.add(pier, cap);
    for (let k = 0; k < 4; k++) B(bronze, x - s * 0.38, street + 1.02, Z + 2.4 + k * 1.35, 0.05, 0.5, 0.75);
    bar(kit, rail, V(x - s * 0.8, street + 0.95, Z + 2.5), V(x - s * 0.8, street + 0.95, Z + 8.4), 0.05, 0.05);
    for (const z of [2.5, 5.4, 8.4]) B(rail, x - s * 0.8, street + 0.48, Z + z, 0.05, 0.96, 0.05);
    // (the courts' wall at z 130.5 and the bed between it and the pavement)
    const x0 = s < 0 ? 148 : 187.4, x1 = s < 0 ? 173.6 : 222, n = Math.round((x1 - x0) / 3);
    for (let i = 0; i < n; i++) {
      const x = x0 + (x1 - x0) * (i + 0.5) / n - ox, w = (x1 - x0) / n, g = ground(x, 135.4 - oz);
      B(lightBlock, x, g - 1.6, 130.5 - oz, w + 0.01, 4, 0.4); B(pier, x, g + 0.45, 130.5 - oz, w + 0.01, 0.16, 0.56);
      B(rail, x - w / 2, g + 1, 130.5 - oz, 0.05, 1, 0.05); for (const y of [0.75, 1.1, 1.45]) B(rail, x, g + y, 130.5 - oz, w, 0.04, 0.04);
    }
  }
  // the ends, slanted: brick, their coping up in two steps to the north front's; the north front meets them
  for (const [a, b, s] of [[[223.4, 110.6], [219.2, 96], 1], [[134.5, 110.2], [141.6, 96], -1]]) {
    const [p, q] = [P(a), P(b)], L = Math.hypot(q[0] - p[0], q[1] - p[1]), sh = new THREE.Shape(), prof = [[0, 18.7], [L * 0.42, 18.7], [L * 0.42, 20.9], [L * 0.63, 20.9], [L * 0.84, 22.8], [L, 22.6]], M = new THREE.Matrix4().makeRotationY(-Math.atan2(q[1] - p[1], q[0] - p[0])).setPosition(p[0], 0, p[1]);
    const low = Math.min(ground(...p), ground(...q)) - 0.6, foot = Math.max(low + 0.5, 6.4);
    sh.moveTo(0, foot); for (const [u, y] of prof) sh.lineTo(u, y); sh.lineTo(L, foot); sh.closePath();
    kit.add(brick, slab(sh, 0.5).translate(0, 0, s > 0 ? 0 : -0.5), M);
    for (let i = 1; i < prof.length; i++) { const [u, y] = prof[i - 1], [v, w] = prof[i], n = Math.hypot(v - u, w - y), g = new THREE.BoxGeometry(n + 0.55, 0.62, 0.66).rotateZ(Math.atan2(w - y, v - u)).translate((u + v) / 2, (y + w) / 2 + 0.28, s > 0 ? 0.25 : -0.25); kit.add(pier, g, M); }
    for (const y of [18.2, 17.1, 16, 14.9, 13.8, 12.7, 11.6]) kit.box(mark, L / 2, y, s * 0.5, L, 0.07, 0.03, M);
    kit.box(stucco, L / 2, (low + foot) / 2, s > 0 ? 0.22 : -0.22, L, foot - low, 0.56, M);
  }
  northFront(kit, ox, oz);
  // the roofs, off the survey of 2018: the low one behind the south coping, the upper one from z 101.8 (in the middle from 105.6) and the lift tower
  const roof = (ring, y) => { const q = new THREE.Shape(ring.map(P).map(([x, z]) => new THREE.Vector2(x, -z))); kit.add(gravel, slab(q, 0.3).rotateX(-Math.PI / 2).translate(0, y - 0.3, 0)); };
  roof([[220.4, 100], [223, 110.3], [208.6, 116.2], [195.3, 119.4], [180.8, 120.5], [168.8, 120], [156.3, 117.8], [135, 110], [139.8, 100]], 18.15); roof([[190.6, 93.2], [217.2, 93.2], [218.8, 96], [220.8, 101.8], [190, 101.8], [190, 105.6], [171.4, 105.6], [171.4, 101.8], [140.2, 101.8], [142.2, 96], [145.2, 93.2], [171.3, 93.2], [171.3, 95.2], [190.6, 95.2]], 22);
  const F = (mat, x0, y0, z0, x1, y1, z1) => B(mat, (x0 + x1) / 2 - ox, (y0 + y1) / 2, (z0 + z1) / 2 - oz, x1 - x0, y1 - y0, z1 - z0);
  for (const [x0, z0, x1, z1] of [[140.6, 101.8, 171.6, 102.2], [171.2, 105.6, 190.2, 106], [189.8, 101.8, 220.8, 102.2], [171.2, 102, 171.6, 105.8], [189.8, 102, 190.2, 105.8]]) {
    F(brick, x0, 18, z0, x1, 22.3, z1); F(pier, x0 - 0.08, 22.3, z0 - 0.08, x1 + 0.08, 22.8, z1 + 0.08); F(mark, x0 - 0.02, 20.6, z0 - 0.02, x1 + 0.02, 20.67, z1 + 0.02);
  }
  F(brick, 176, 21.9, 99, 186, 28.3, 106); F(gravel, 176.3, 28.25, 99.3, 185.7, 28.33, 105.7);
  for (const [x0, z0, x1, z1] of [[176, 99, 186, 99.5], [176, 105.5, 186, 106], [176, 99.5, 176.5, 105.5], [185.5, 99.5, 186, 105.5]]) F(brick, x0, 28.3, z0, x1, 28.65, z1), F(pier, x0 - 0.05, 28.65, z0 - 0.05, x1 + 0.05, 29.1, z1 + 0.05);
  for (let y = 23.4; y < 28; y += 1.35) F(mark, 175.98, y, 98.98, 186.02, y + 0.06, 106.02);
  for (const x of [178.4, 180.2, 184.6]) B(iron, x - ox, 30.2, 99.6 - oz, 0.05, 2.9, 0.05);
  // the cooling units along the upper roof, the white cases on the lower one, a hatch by the tower, the walk of slabs past them (there in 2000 as in 2022)
  const unit = (x, z, w, h, d, y) => { F(iron, x - w / 2 + 0.1, y, z - d / 2 + 0.1, x + w / 2 - 0.1, y + 0.2, z + d / 2 - 0.1); F(metal, x - w / 2, y + 0.2, z - d / 2, x + w / 2, y + h, z + d / 2); kit.add(iron, new THREE.CylinderGeometry(w * 0.32, w * 0.32, 0.05, 14).translate(x - ox, y + h + 0.01, z - oz)); for (const s of [-1, 1]) F(iron, x - w * 0.4, y + 0.45, z + s * d / 2 - 0.02, x + w * 0.4, y + h - 0.3, z + s * d / 2 + 0.02); };
  for (const x of [146, 151.4, 155.8, 160.4, 164.9, 169.6, 192.1, 197, 201, 206, 210.4, 215]) unit(x, 97.2, 1.7, 1.4, 1.7, 22);
  for (const [x, z] of [[153.4, 109], [171.9, 109.3], [190.2, 109.2], [195.6, 110.5], [208, 109.4]]) unit(x, z, 1.8, 1.15, 1.8, 18.15);
  F(metal, 168.2, 18.15, 102.4, 170.9, 19.4, 105.9); F(metal, 145.9, 18.15, 102.6, 147.6, 18.95, 103.8); F(brick, 147.5, 18.15, 107, 148.7, 19.4, 109.7);
  for (const [a, b, z, y] of [[143, 171, 95.4, 22], [190.5, 216, 95.4, 22], [150, 218, 107.4, 18.15]]) for (let x = a; x < b; x += 0.95) F(roofing, x, y, z, x + 0.88, y + 0.05, z + 0.7);
  // the brick spire of the Tech Tower on the pale panel, the letters, the white tiles
  const at = C.at(c0), T = new THREE.Matrix4().makeRotationY(Math.atan2(at.nx, at.nz)).setPosition(at.x, 0, at.z), sp = new THREE.Shape(); sp.moveTo(-1.55, 14.95); sp.lineTo(1.55, 14.95); sp.lineTo(1.55, 15.9); sp.lineTo(1.05, 15.9); sp.lineTo(0, 18.35); sp.lineTo(-1.05, 15.9); sp.lineTo(-1.55, 15.9); sp.closePath();
  kit.add(brick, slab(sp, 0.12).translate(0, 0, 0), T);
  for (const [u, y] of [[-1.2, 18.05], [1.2, 18.05], ...[-3, -2, -1, 0, 1, 2, 3].map((k) => [k * 1.18, 14.15])]) kit.box(paint, u, y, 0.04, 0.44, 0.44, 0.12, T);
  const out = kit.group('Wardlaw Center'), g = new THREE.Group(); g.applyMatrix4(T); out.add(g);
  for (const k of [0, 0.03, 0.06]) words(g, 'TECH', 1.95, 0.6, k < 0.06 ? '#4d5154' : '#a9adb0', 0, 15.35, 0.14 + k);
  words(g, 'WILLIAM C. WARDLAW JR. CENTER', 5.9, 0.27, '#6b665d', 0, 13.05, 0.07);
  return out;
}

// Gate 10 at Techwood Drive and North Avenue: its places off the aerials of 2010 to 2018 (its floor is data/yards.js'), its form from a photograph of
// 14 March 2013, the first with its name
export function anclien(ox, oz, ground, named) {
  const kit = new Kit(), out = new THREE.Group(), piers = [[225.45, 128.4], [229.4, 126.4], [233.45, 124.4], [237.4, 122.5], [241.3, 120.6]].map(([x, z]) => [x - ox, z - oz]);
  const turn = -Math.atan2(-7.7, 15.6), G = (x, z) => gateAt(x + ox, z + oz, (a, b) => ground(a - ox, b - oz) + FIELD) - FIELD;
  const lamp = (x, z, y0, h) => {
    if (h > 1) { kit.add(bronze, new THREE.CylinderGeometry(0.06, 0.1, h, 8).translate(x, y0 + h / 2, z)); kit.add(bronze, new THREE.CylinderGeometry(0.16, 0.2, 0.5, 8).translate(x, y0 + 0.25, z)); }
    const y = y0 + h; kit.add(globe, new THREE.CylinderGeometry(0.17, 0.11, 0.42, 6).translate(x, y + 0.24, z)); kit.add(bronze, new THREE.ConeGeometry(0.27, 0.25, 6).translate(x, y + 0.57, z)); kit.add(bronze, new THREE.CylinderGeometry(0.13, 0.06, 0.1, 6).translate(x, y, z));
    for (let k = 0; k < 6; k++) kit.box(bronze, x + 0.16 * Math.cos(k * Math.PI / 3), y + 0.24, z + 0.16 * Math.sin(k * Math.PI / 3), 0.02, 0.44, 0.02);
  };
  const top = Math.max(...piers.map((p) => G(...p))) + 2.95;
  piers.forEach(([x, z], i) => {
    const g = G(x, z), R = new THREE.Matrix4().makeRotationY(turn).setPosition(x, 0, z);
    kit.box(brick, 0, (g - 0.4 + top) / 2, 0, 0.86, top - g + 0.4, 0.86, R); kit.box(pier, 0, top + 0.09, 0, 1.06, 0.18, 1.06, R); kit.box(pier, 0, g + 0.12, 0, 0.94, 0.24, 0.94, R);
    if (i % 2 === 0) kit.box(bronze, 0, top + 0.75, 0, 0.22, 1.2, 0.3, R);
    if (i) { const b = plate('GATE', '10', 0.62, 0.8); b.applyMatrix4(R); b.translateZ(0.45); b.position.y = top - 0.65; out.add(b); }
    if (i === 4) kit.box(bronze, 0, top - 1.8, 0.45, 0.5, 0.62, 0.05, R);
    if (i === 4) return;
    // a pair of picket leaves in a frame of paired rails, spear points above
    const [u, w] = piers[i + 1], L = Math.hypot(u - x, w - z), S = new THREE.Matrix4().makeRotationY(-Math.atan2(w - z, u - x)).setPosition(x, 0, z), lo = Math.max(g, G(u, w)) + 0.12;
    for (const y of [0.05, 0.75, 0.95, 2.05, 2.2, 2.65]) kit.box(bronze, L / 2, lo + y, 0, L - 0.9, 0.05, 0.05, S);
    for (let q = 0.5, k = 0; q < L - 0.44; q += 0.125, k++) { const post = k % 6 === 0; kit.box(bronze, q, lo + (post ? 1.45 : 1.33), 0, post ? 0.07 : 0.022, post ? 2.95 : 2.65, post ? 0.07 : 0.022, S); if (post) kit.add(bronze, new THREE.ConeGeometry(0.05, 0.16, 4).translate(q, lo + 2.98, 0), S); }
  });
  // two arched bands of dark bronze with a gold line, each over two bays; the eastern one lettered
  for (const [a, b, text] of [[0, 2, ''], [2, 4, named ? 'ROBERT A. ANCLIEN GATE' : '']]) {
    const p = piers[a], q = piers[b];
    const L = Math.hypot(q[0] - p[0], q[1] - p[1]), M = new THREE.Matrix4().makeRotationY(-Math.atan2(q[1] - p[1], q[0] - p[0])).setPosition(p[0], 0, p[1]);
    const rise = 0.075 * L, y = (u) => top + 0.75 + rise * (1 - (2 * u / L - 1) ** 2), band = (d0, d1, t, mat) => { const s = new THREE.Shape(); for (let k = 0; k <= 16; k++) s[k ? 'lineTo' : 'moveTo'](L * k / 16, y(L * k / 16) + d0); for (let k = 16; k >= 0; k--) s.lineTo(L * k / 16, y(L * k / 16) + d1); s.closePath(); kit.add(mat, slab(s, t).translate(0, 0, -t / 2), M); };
    band(0, 0.78, 0.16, bronze); band(0.05, 0.075, 0.18, goldLine); band(0.7, 0.725, 0.18, goldLine);
    if (text) { const g = new THREE.Group(); g.applyMatrix4(M); out.add(g); const n = text.length; [...text].forEach((c, k) => { if (c === ' ') return; const u = L * (0.12 + 0.76 * (k + 0.5) / n), m = words(g, c, c === 'I' || c === '.' ? 0.12 : 0.27, 0.36, '#c2a05a', u, y(u) + 0.39, 0.1); m.rotation.z = -Math.atan(4 * rise / L * (2 * u / L - 1)); }); }
  }
  // posts with lanterns; the white walls and the low stair between the two levels, the planters, the bins
  for (const [x, z] of [[230.6, 139], [240.7, 128.4], [234.4, 132.6]]) lamp(x - ox, z - oz, G(x - ox, z - oz), 3.6);
  for (const i of [1, 3]) lamp(piers[i][0], piers[i][1], top + 0.2, 0.05);
  const at = ([x, z]) => [x - ox, z - oz], y = (p) => G(...at(p)), pale = (a, b, w, h) => { const [p, q] = [at(a), at(b)], n = 4; for (let k = 0; k < n; k++) { const m = (k + 0.5) / n, x = p[0] + (q[0] - p[0]) * m, z = p[1] + (q[1] - p[1]) * m, L = Math.hypot(q[0] - p[0], q[1] - p[1]) / n; kit.box(pier, 0, G(x, z) + h - 0.5, 0, L + 0.01, 1, w, new THREE.Matrix4().makeRotationY(-Math.atan2(q[1] - p[1], q[0] - p[0])).setPosition(x, 0, z)); } };
  for (const [a, b] of [[[225.4, 118.5], [226.6, 121]], [[229.5, 116.5], [230.8, 119.1]], [[233.4, 114.6], [235.1, 118.3]]]) pale(a, b, 0.75, 0.55);
  for (let k = 0; k < 4; k++) { const t = 207.25 + k * 0.5, c = 152.5, top = G(0.442 * (t - 0.24) + 0.897 * c - ox, 0.897 * (t - 0.24) - 0.442 * c - oz); kit.box(walk, 0, top - 0.2, 0, 9, 0.44, 0.52, new THREE.Matrix4().makeRotationY(0.458).setPosition(0.442 * t + 0.897 * c - ox, 0, 0.897 * t - 0.442 * c - oz)); }
  for (const ring of [[[222.3, 117.4], [224.2, 116.4], [226, 120.3], [222.3, 122.4]], [[241.6, 120.6], [245, 118.9], [244.7, 121], [244.1, 122.3], [242.5, 123]], [[222.3, 128.1], [224.2, 131.9], [222.3, 132.7]]]) {
    const h = Math.max(...ring.map(y)), sh = new THREE.Shape(ring.map(at).map(([x, z]) => new THREE.Vector2(x, -z))); kit.add(leaf, slab(sh, 0.9).rotateX(-Math.PI / 2).translate(0, h - 0.5, 0));
    ring.forEach((a, i) => { const b = ring[(i + 1) % ring.length], [p, q] = [at(a), at(b)]; kit.box(pier, 0, h - 0.15, 0, Math.hypot(q[0] - p[0], q[1] - p[1]) + 0.3, 1.2, 0.3, new THREE.Matrix4().makeRotationY(-Math.atan2(q[1] - p[1], q[0] - p[0])).setPosition((p[0] + q[0]) / 2, 0, (p[1] + q[1]) / 2)); });
  }
  pale([225.45, 128.4], [226.55, 130.9], 0.4, 0.9); pale([241.3, 120.6], [242.4, 123.1], 0.4, 0.9);
  for (const [x, z] of [[231.8, 138.7], [239, 138.5], [242.8, 133.4]]) kit.add(bin, new THREE.CylinderGeometry(0.33, 0.3, 1, 12).translate(x - ox, ground(x - ox, z - oz) + 0.68, z - oz));
  for (const [x, z] of [[233.05, 111.4], [238.6, 109.2]]) { const g = G(x - ox, z - oz); kit.box(pier, x - ox, g + 0.5, z - oz, 0.9, 1.2, 0.9); kit.add(pier, new THREE.ConeGeometry(0.62, 1.7, 4).rotateY(Math.PI / 4).translate(x - ox, g + 1.95, z - oz)); }
  out.add(kit.group('Gate 10')); out.name = 'Gate 10'; return out;
}

// The north upper deck from behind (17 November 2012): steel rakers with long raking columns, the steps of its underside, two
// brick stair towers, the balcony of its concourse. Rakers 12.8 m apart by the cross-ratios of that photograph; the
// towers and the floors are placed by eye against them. east: where the deck ends (cut back in 2024)
export function northDeck(ox, oz, ground, { east = 218 } = {}) {
  const kit = new Kit(), clear = new Kit(), out = new THREE.Group();
  const S = (d) => 16.35 + 0.494 * d;                      // (the underside)
  const pt = (o, n, d, drop) => V(o[0] + n[0] * d - ox, S(d) - drop, o[1] + n[1] * d - oz);
  const frames = [217.4, 208, 197.5, 182.3, 169.4, 156.6, 143.8].filter((x) => x < east - 4).map((x) => ({ o: [x, -75.9], n: [0, -1], D: 33.8 }));
  if (east < 210) frames.unshift({ o: [east - 0.5, -75.9], n: [0, -1], D: 33.8 });
  frames.push({ o: [135.95, -75.9], n: [-0.2214, -1], D: 33.8 }, { o: [130, -73.1], n: [-0.427, -0.904], D: 33.8 }, { o: [124.3, -70.4], n: [-0.577, -0.844], D: 33.8 }, { o: [119.4, -65.5], n: [-0.707, -0.707], D: 33.8 });
  const foot = (x, z) => ground(x - ox, z - oz) - 0.4;
  frames.forEach(({ o, n, D }, i) => {
    girder(kit, steel, pt(o, n, 0.4, 0.75), pt(o, n, D, 0.75), 0.42, 1.15);
    // the long raking column, its foot 10 m nearer the field than its head; the inner one; the V between them
    const h = D > 30 ? 24.4 : 20, head = pt(o, n, h, 1.3), fx = o[0] + n[0] * (h - 9.5), fz = o[1] + n[1] * (h - 9.5), ft = V(fx - ox, foot(fx, fz), fz - oz), on = (k) => ft.clone().lerp(head, k);
    girder(kit, steel, ft, head, 0.62, 0.62);
    const inner = pt(o, n, 11.5, 1.3), knee = on(0.68);
    bar(kit, steel, V(inner.x, foot(inner.x + ox, inner.z + oz), inner.z), inner, 0.5, 0.5);
    bar(kit, steel, knee, pt(o, n, h - 5.5, 1.3), 0.26, 0.26); bar(kit, steel, knee, V(inner.x, inner.y - 0.8, inner.z), 0.28, 0.34); bar(kit, steel, on(0.36), V(inner.x, 11.2, inner.z), 0.24, 0.24);
  });
  // between frames: lines along the deck, and the K of rods from each frame to the middle of the line below
  for (let i = 1; i < frames.length; i++) {
    const [A, B] = [frames[i - 1], frames[i]], P = (F, k, drop) => pt(F.o, F.n, F.D * k, drop);
    for (const [k, w] of [[0.34, 0.3], [0.53, 0.3], [0.73, 0.34]]) girder(kit, steel, P(A, k, 1), P(B, k, 1), 0.3, w + 0.2);
    for (const [k, j] of [[0.98, 0.73], [0.73, 0.53]]) { const m = P(A, j, 1).lerp(P(B, j, 1), 0.5); bar(kit, steel, P(A, k, 1), m, 0.16, 0.16); bar(kit, steel, P(B, k, 1), m, 0.16, 0.16); }
    // the rim: a deep navy beam, a pale kerb, a clear screen between thin posts
    const a = pt(A.o, A.n, A.D + 1.75, 0), b = pt(B.o, B.n, B.D + 1.75, 0), L = a.distanceTo(b);
    a.y += 1.2; b.y += 1.2; girder(kit, steel, a, b, 0.6, 2.3); a.y += 1.25; b.y += 1.25; bar(kit, pier, a, b, 0.75, 0.2);
    for (let k = 0; k * 1.6 < L; k++) { const q = a.clone().lerp(b, k * 1.6 / L); kit.box(steel, q.x, q.y + 0.85, q.z, 0.06, 1.6, 0.06); }
    bar(clear, screen, a.clone().setY(a.y + 0.9), b.clone().setY(b.y + 0.9), 0.02, 1.4);
    // the stepped underside: a rib to every other row
    for (let r = 1; r < 20; r++) { const k = r / 20, d = 33.8 * k, low = d < 13.4 ? Math.max(-0.02, S(d) - 20.45) : -0.02; bar(kit, plank, P(A, k, low), P(B, k, low), 0.85, 0.42); }   // (held under the floors of the stairs' mouths)
    // the concourse 12 m up: its floor's edge beam, a rail, a block wall behind, lamps
    const e = (F, d) => V(F.o[0] + F.n[0] * d - ox, 12, F.o[1] + F.n[1] * d - oz), c = e(A, 15.6), d = e(B, 15.6), l = c.distanceTo(d);
    const q = [e(A, 0.5), e(A, 15.6), e(B, 15.6), e(B, 0.5)], sh = new THREE.Shape(q.map((v) => new THREE.Vector2(v.x, -v.z)));
    kit.add(lightBlock, slab(sh, 0.3).rotateX(-Math.PI / 2).translate(0, 11.65, 0)); girder(kit, steel, c.clone().setY(11.5), d.clone().setY(11.5), 0.4, 0.8);
    for (const y of [0.45, 0.8, 1.15]) bar(kit, rail, c.clone().setY(12 + y), d.clone().setY(12 + y), 0.045, 0.045);
    for (let k = 0; k <= l / 1.4; k++) { const v = c.clone().lerp(d, Math.min(1, k * 1.4 / l)); kit.box(rail, v.x, 12.55, v.z, 0.05, 1.15, 0.05); }
    const f = e(A, 7).setY(13.7), g = e(B, 7).setY(13.7), n = Math.hypot(g.x - f.x, g.z - f.z); if (n > 2.5) bar(kit, darkBlock, f, g.clone().lerp(f, 2.2 / n), 0.3, 3.4);
    for (const t of [0.3, 0.7]) { const v = e(A, 12.8).lerp(e(B, 12.8), t); kit.box(iron, v.x, 16.8, v.z, 0.03, 2.8, 0.03); kit.add(globe, new THREE.ConeGeometry(0.26, 0.32, 8).translate(v.x, 15.4, v.z)); }
  }
  // each end of the deck: a girder on its face under the stepped concrete, a clear screen up the side (seen at the west end, a November about 2018)
  for (const [o, n, e] of [[[Math.max(east, 196), -75.9], [0, -1], [1, 0]], [[119.1, -65.2], [-0.707, -0.707], [-0.707, 0.707]]]) {
    const at = (d, y, k) => V(o[0] + n[0] * d + e[0] * k - ox, y, o[1] + n[1] * d + e[1] * k - oz);
    girder(kit, steel, at(0.3, 15.9, 0.14), at(34.2, 34, 0.14), 0.34, 1.3);
    bar(clear, screen, at(7.9, 22.75, -0.05), at(35, 37, -0.05), 0.02, 1.15);
    if (e[0] > 0) continue;
    // its west end is closed by smooth grey panels: a wall from the ground to the concourse with one dark slot, a triangle over it up to the girder; two lamp posts at the rim
    const turn = -Math.atan2(n[1], n[0]), wall = (mat, d0, d1, y0, y1, t = 0.2, k = 0.3) => { const c = at((d0 + d1) / 2, (y0 + y1) / 2, k); kit.add(mat, new THREE.BoxGeometry(d1 - d0, y1 - y0, t).rotateY(turn).translate(c.x, c.y, c.z)); };
    const low = Math.min(...[-3, 0, 4, 8, 11].map((d) => foot(o[0] + n[0] * d, o[1] + n[1] * d)));
    for (let d = -3; d < 11.2; d += 1.42) wall(slabGrey, d + 0.012, d + 1.408, low, 11.9);
    wall(inside, 8.3, 8.75, low + 1, 11.7, 0.24);
    const tri = new THREE.Shape([[1.2, 12], [11.2, 12], [11.2, S(11.2) - 0.6], [1.2, S(1.2) - 0.6]].map(([d, y]) => new THREE.Vector2(d, y))), c = at(0, 0, 0.3);
    kit.add(slabGrey, slab(tri, 0.16).rotateY(turn).translate(c.x, 0, c.z));
    for (const d of [33.4, 34.6]) { const p = at(d, 0, -0.2); kit.box(rail, p.x, 38.2, p.z, 0.14, 4.6, 0.14); kit.box(rail, p.x, 40.5, p.z, 0.7, 0.16, 0.3); }
  }
  // the rows that come down before the front at the east end (to 2024) hang on three trusses of grey steel, and a stepped block at the end; a clear screen on it
  // (the camera of a photograph of 2009-12, fits/cm-o2-2010.json: 0.3 m; the two farther frames are placed where their columns were seen)
  if (east > 210) {
    for (const x of [200.3, 207.6, 217.4]) {
      const p = (z, y) => V(x - ox, y, z - oz), go = (z0, y0, z1, y1, t = 0.24) => bar(kit, lowSteel, p(z0, y0), p(z1, y1), t, t), g = ground(x - ox, -66.1 - oz);
      girder(kit, lowSteel, p(-62.4, 9.95), p(-76.8, 15.95), 0.3, 0.5); girder(kit, lowSteel, p(-62.2, 10.05), p(-67.9, 10.05), 0.3, 0.45);
      kit.box(lowSteel, x - ox, (g + 10) / 2, -66.1 - oz, 0.36, 10 - g, 0.36);
      go(-74.2, 14.8, -74.2, 11.2); go(-70.2, 13, -70.2, 10.9); go(-74.2, 14.8, -78.5, 12.7); go(-74.2, 14.8, -71.7, 10.9); go(-78.8, 13.4, -78.8, 15.8); go(-67.9, 10.1, -74.2, 11.3);
      kit.box(lowSteel, x - ox, 14.7, -74.2 - oz, 0.08, 0.8, 0.8);
    }
    for (const [z0, z1, y] of [[-72, -70.4, 10.9], [-70.4, -68.8, 10.2], [-68.8, -67.2, 9.5]]) kit.box(pier, 200.05 - ox, (NEH + y) / 2, (z0 + z1) / 2 - oz, 0.3, y - NEH, z1 - z0);
    clear.box(screen, 200.05 - ox, 11.55, -69.6 - oz, 0.04, 1.3, 4.8);
    // the rail along its west end, up with the rows
    const a = V(199.95 - ox, 11.2, -62.2 - oz), b = V(199.95 - ox, 18, -76.2 - oz); for (const h of [0.55, 1.05]) bar(kit, rail, a.clone().setY(a.y + h), b.clone().setY(b.y + h), 0.045, 0.045);
    for (let k = 0; k <= 10; k++) { const q = a.clone().lerp(b, k / 10); kit.box(rail, q.x, q.y + 0.5, q.z, 0.05, 1.1, 0.05); }
    const c = V(200 - ox, 12.15, -62.1 - oz), d = V(219.5 - ox, 12.15, -62.1 - oz); for (const h of [0, -0.45]) bar(kit, rail, c.clone().setY(12.15 + h), d.clone().setY(12.15 + h), 0.045, 0.045);
    for (let k = 0; k <= 13; k++) kit.box(rail, c.x + 19.5 * k / 13, 11.6, c.z, 0.05, 1.1, 0.05);
  }
  // a stair tower: u along the rim, v out from it; s: the side its stairs run down
  const tower = (x, z, turn, s) => {
    const M = new THREE.Matrix4().makeRotationY(turn).setPosition(x - ox, 0, z - oz), g = foot(x, z), B = (mat, u, y, v, w, h, d) => kit.box(mat, u, y, v, w, h, d, M);
    B(brick, 0, (g + 18.1) / 2, 0, 6, 18.1 - g, 5); for (const k of [-1, 1]) { B(brick, k * 2.6, (18.1 + 20.4) / 2, 0, 0.8, 2.3, 5); B(pier, k * 2.6, 20.52, 0, 0.95, 0.25, 5.15); B(brick, k * 2.55, (g + 18.1) / 2, 2.54, 0.9, 18.1 - g, 0.12); }
    B(brick, 0, 19.25, -2.2, 4.4, 2.3, 0.6); B(pier, 0, 18.1, 2.42, 4.5, 0.3, 0.4); B(cap, 0, 21.7, 0, 5.4, 3.4, 4.7);
    for (let k = -4; k <= 4; k++) B(cap, k * 0.6, 21.7, 2.37, 0.05, 3.4, 0.04);
    B(inside, 0, 19, 2.1, 4.4, 1.7, 0.1); for (let k = 0; k < 9; k++) B(steel, 0, 18.35 + k * 0.19, 2.25, 4.4, 0.05, 0.2); B(steel, 0, 19.1, 2.3, 0.1, 1.7, 0.14);
    for (const y of [12, 6.3]) for (const k of [-1, 1]) {
      const u = k * 4.7; B(steel, u, y - 0.35, 1.6, 3.4, 0.5, 3.2); B(lightBlock, u, y - 0.05, 1.6, 3.4, 0.1, 3.2);
      for (const h of [0.45, 0.8, 1.15]) { B(rail, u, y + h, 3.15, 3.4, 0.045, 0.045); B(rail, u + k * 1.68, y + h, 1.6, 0.045, 0.045, 3.1); }
      for (let p = 0; p < 5; p++) B(rail, u - 1.65 + p * 0.825, y + 0.55, 3.15, 0.045, 1.15, 0.045);
      B(iron, u, y - 1.1, 1.6, 0.03, 1, 0.03); kit.add(globe, new THREE.ConeGeometry(0.26, 0.32, 8).translate(u, y - 1.6, 1.6), M);
      if (y < 12) B(steel, u + k * 1.3, (g + y) / 2, 2.8, 0.3, y - g, 0.3); else B(steel, u + k * 1.3, 9, 2.8, 0.3, 5.6, 0.3);
      if (k === s) for (const h of [1.6, 0.6]) B(globe, k * 3.05, y + 1.4 + h, 0.6, 0.12, 0.2, 0.2);
    }
    for (const [y1, y0, v] of [[12, 6.3, 0.2], [6.3, g + 0.4, 0.2]]) {
      const run = (y1 - y0) / 0.62, a = V(s * 6.4, y1, v), b = V(s * (6.4 + run), y0, v), K = new Kit();
      for (const d of [-0.85, 0.85]) { bar(K, steel, a.clone().add(V(0, -0.25, d)), b.clone().add(V(0, -0.25, d)), 0.1, 0.4); for (const h of [0.55, 1]) bar(K, rail, a.clone().add(V(0, h, d)), b.clone().add(V(0, h, d)), 0.045, 0.045); for (let p = 0; p <= 6; p++) { const w = a.clone().lerp(b, p / 6); K.box(rail, w.x, w.y + 0.5, d + v, 0.04, 1, 0.04); } }
      const n = Math.round((y1 - y0) / 0.175); for (let p = 0; p < n; p++) { const w = a.clone().lerp(b, (p + 0.5) / n); K.box(steel, w.x, w.y - 0.05, v, 0.3, 0.05, 1.6); }
      for (const [m, l] of K.by) for (const q of l) kit.add(m, q, M);
    }
  };
  tower(169.4, -101.6, Math.PI, 1); tower(120.3, -96.7, Math.PI + 0.461, -1);
  // the brick wall at its foot, with a pale band and coping, and at the east the glazed entrance under a navy sign (seen 2019, 2024)
  const base = (x0, x1) => { for (let x = x0; x < x1; x += 5) { const w = Math.min(5, x1 - x), m = x + w / 2 - ox, z = -97.6 - oz, g = ground(m, z); kit.box(brick, m, g + 1.8, z, w + 0.01, 4.4, 0.45); kit.box(pier, m, g + 4.08, z, w + 0.01, 0.2, 0.62); kit.box(pier, m, g + 0.85, z - 0.04, w + 0.01, 0.35, 0.5); kit.box(rail, m, g + 4.6, z, w, 0.05, 0.05); } };
  base(133, 166.2); base(172.6, 185);
  { const g = Math.max(ground(185 - ox, -97.6 - oz), ground(195 - ox, -97.6 - oz)), x = 190 - ox, z = -98 - oz; kit.box(glass, x, g + 2.6, z, 9.6, 5.4, 0.08); kit.box(steel, x, g + 6, z - 0.15, 10.2, 1.5, 0.6); for (let i = 0; i <= 8; i++) kit.box(iron, x - 4.8 + i * 1.2, g + 2.6, z - 0.08, 0.07, 5.4, 0.16); for (let k = 0; k <= 5; k++) kit.box(iron, x, g + k * 1.06, z - 0.08, 9.6, 0.07, 0.16); for (const s of [-1, 1]) kit.box(brick, x + s * 5.4, g + 3.2, z, 0.8, 7.2, 0.9);
    words(out, 'Georgia Tech Football', 7.4, 0.62, '#ece8dc', x, g + 6, z - 0.47, Math.PI); }
  const m = kit.group('North deck frame'), s = clear.group('Clear screens'); s.traverse((o) => { o.castShadow = false; }); out.add(m, s); out.name = 'North deck frame'; return out;
}

// The platform on the north deck's topmost rows: a concrete floor level with the rim, and from 2008 a flat ribbed roof on thin posts, 8.2 m by 4.5,
// 40.05 m above the field in front and 39.65 behind (the survey of 2018). How high its floor stands is read off the photograph of 2009-12
export function rimBox(ox, oz, ground, roof) {
  const kit = new Kit(), x0 = 174 - ox, x1 = 181.8 - ox, x = (x0 + x1) / 2, z0 = -107.4 - oz, z1 = -111.7 - oz, z = (z0 + z1) / 2, floor = 36.75;
  kit.box(pier, x, floor - 1.1, z, x1 - x0, 2.2, z0 - z1);
  for (const h of [0.55, 1.05]) { kit.box(rail, x, floor + h, z0 - 0.08, x1 - x0, 0.045, 0.045); for (const u of [x0 + 0.05, x1 - 0.05]) kit.box(rail, u, floor + h, z, 0.045, 0.045, z0 - z1); }
  for (let k = 0; k <= 6; k++) kit.box(rail, x0 + 0.05 + (x1 - x0 - 0.1) * k / 6, floor + 0.55, z0 - 0.08, 0.05, 1.1, 0.05);
  if (roof) {
    for (let k = 0; k < 4; k++) for (const q of [z0 - 0.3, z1 + 0.3]) kit.box(rail, x0 + 0.15 + (x1 - x0 - 0.3) * k / 3, (floor + 39.5) / 2, q, 0.09, 39.5 - floor, 0.09);
    const tilt = Math.atan2(0.4, 4.5); kit.add(roofPale, new THREE.BoxGeometry(8.2, 0.24, 4.62).rotateX(-tilt).translate(x, 39.73, -109.6 - oz));
    for (let k = 0; k <= 20; k++) kit.add(roofPale, new THREE.BoxGeometry(0.05, 0.05, 4.62).rotateX(-tilt).translate(x - 4.08 + k * 0.408, 39.87, -109.6 - oz));
  }
  return kit.group('Platform at the rim');
}

// Gates of the west drive and the north-east corner. Gate 2 (5 December 2019) and Gate 4 (early 2020) stand under and beside the west
// stand's ramps; their places along the drive are read off what is behind them. Gate 8 (17 November 2012) stands between the
// Techwood front and the Edge Center
export function portal(ox, oz, ground, { at, turn, w, h, tone = 'bronze', gate, sign, bays = 3 }) {
  const kit = new Kit(), out = new THREE.Group(), x = at[0] - ox, z = at[1] - oz, g = ground(x, z) + 0.36, mat = { bronze, white: paint, navy: steel }[tone];
  for (let i = 0; i <= bays; i++) { const u = -w / 2 + w * i / bays; kit.box(mat, u, g + h / 2, 0, i % bays ? 0.16 : 0.34, h, i % bays ? 0.16 : 0.34); if (!(i % bays)) kit.box(pier, u, g + 0.1, 0, 0.6, 0.2, 0.6); }
  kit.box(mat, 0, g + h, 0, w + 0.34, 0.3, 0.34); kit.box(mat, 0, g + h - 1.35, 0, w, 0.12, 0.2);
  if (sign) { kit.box(mat, 0, g + h - 0.72, 0, w, 1.05, 0.12); }
  for (let i = 0; i < bays; i++) {
    const a = -w / 2 + w * i / bays + 0.14, b = a + w / bays - 0.28, m = (a + b) / 2, top = h - 1.5;
    for (const y of [0.12, 1.05, top]) kit.box(mat, m, g + y, 0.02, b - a, 0.07, 0.06); for (const u of [a, m - 0.03, m + 0.03, b]) kit.box(mat, u, g + top / 2, 0.02, 0.06, top, 0.06);
    for (let u = a + 0.13; u < b; u += 0.13) kit.box(mat, u, g + top / 2 + 0.05, 0.02, 0.014, top - 0.1, 0.014); for (let y = 0.3; y < top; y += 0.26) kit.box(mat, m, g + y, 0.02, b - a, 0.012, 0.012);
  }
  out.add(kit.group('Gate')); for (const s of [1, -1]) {
    if (sign) words(out, sign, w * 0.86, 0.42, tone === 'white' ? '#1c2b45' : '#c7a65d', 0, g + h - 0.72, s * 0.14, s > 0 ? 0 : Math.PI);
    if (gate) { const b = plate('GATE', gate, 0.62, 0.8); b.position.set(-s * (w / 2 - 0.02), g + 1.9, s * 0.2); if (s < 0) b.rotation.y = Math.PI; out.add(b); }
  }
  out.children.forEach((o) => o.applyMatrix4(new THREE.Matrix4().makeRotationY(turn * Math.PI / 180).setPosition(x, 0, z))); out.name = 'Gate ' + gate; return out;
}

// What stands round the field since 2002: the brick wall along each sideline, unbroken, with its pale coping (photographs of 2007 and 2016), and the club under the
// east deck's front: a white wall behind the last row and dark glass over it up to the deck, white posts 1.25 m apart, every second one wider (the camera of
// fits/cm-o1-2010.json); a balcony at each end, its lit board red in 2016: the words on it cannot be read, so none are drawn. There the glass is set back over the walk
export const fieldBrick = bond(std(0x84483a, 0.92), { mortar: [0.6, 0.52, 0.38], vary: 0.42, dark: 0.14, foot: 0 });   // (redder than the street's, cream joints, a few bricks dark: 2007, 2025)
const plain = std(0xf1f0ea, 0.7), clubDark = finish(std(0x2c2624, 0.6), false, 0.16, false);
const redLit = new THREE.MeshStandardMaterial({ color: 0x4a0f0c, emissive: 0xb03a26, emissiveIntensity: 0.4, roughness: 0.5 });
export function fieldside(ox, oz, what) {
  const kit = new Kit(), B = (mat, x0, y0, z0, x1, y1, z1) => kit.box(mat, (x0 + x1) / 2 - ox, (y0 + y1) / 2, (z0 + z1) / 2 - oz, Math.abs(x1 - x0), Math.abs(y1 - y0), Math.abs(z1 - z0));
  if (what === 'north') {                                      // (the club under the north deck: fits/cm-o2-2010.json)
    const C = course([[119, -65.5], [124.4, -70.5], [136, -76], [181.1, -76]].map(([x, z]) => [x - ox, z - oz])), L = C.L;
    C.put(kit, plain, 0, L, 10.6, 14.6, 0.1, 0.3); C.put(kit, glass, 0, L, 14.6, 16.62, -0.05, 0.08);
    for (let i = 0, n = Math.round(L / 1.02); i <= n; i++) { const u = Math.min(L - 0.13, i * L / n), w = i % 2 ? 0.05 : 0.12; C.put(kit, plain, u, u + w, 14.6, 16.62, 0.04, 0.12); }
    C.put(kit, clubDark, 0, L, 16.6, 17.86, 0.42, 0.4); B(clubDark, 181.1, 16.6, -75.98, 194.6, 17.86, -75.58);
    // the recess: its glass 3.5 m back, the end of the band turned into it, two low walls and the aisle between them
    B(deckFloor, 181.1, 11.7, -76, 194.7, 11.9, -79.6); B(inside, 181.1, 16.35, -75.9, 194.7, 16.5, -79.6); B(glass, 181.1, 11.9, -79.6, 194.7, 16.4, -79.5);
    for (let i = 0; i <= 11; i++) { const x = 181.16 + i * 1.225; B(plain, x - 0.03, 11.9, -79.5, x + 0.03, 16.4, -79.42); } for (const y of [14, 16.3]) B(plain, 181.1, y, -79.5, 194.7, y + 0.06, -79.42);
    B(plain, 181, 11.8, -76, 181.2, 14.6, -79.6); B(glass, 181.05, 14.6, -76, 181.15, 16.4, -79.6);
    for (const [a, b] of [[182.1, 188.5], [189.6, 194.5]]) B(plain, a, 11.9, -76.1, b, 14.35, -75.9);
    // the plain concrete beside it, a column in it with a dark head
    B(pier, 194.6, 11.7, -76.2, 199.9, 17.2, -75.95); B(inside, 196.9, 16.7, -75.95, 197.7, 17.5, -75.6);
    return kit.group('North club front');
  }
  if (what.startsWith('club')) {
    for (const [x, a, b] of [[235, -48, -30.25], [231.3, -30.25, 59], [235, 59, 78]]) {
      const low = x < 235 ? 5.6 : 6.4;
      B(plain, x + 0.25, low, a, x, 8.9, b); B(glass, x + 0.3, 8.9, a, x + 0.1, 11.25, b); B(inside, x + 0.3, 11.15, a, x - (x < 235 ? 0.3 : 4), 11.35, b);
      for (let i = 0, n = Math.round((b - a) / 1.25); i <= n; i++) { const z = a + (b - a) * i / n, w = i % 2 ? 0.05 : 0.085; B(plain, x + 0.12, 8.9, z - w, x - 0.02, 11.2, z + w); }
      if (x > 231.3) B(pier, 230.06, 6.15, a < 0 ? -40 : 59, 235, 6.45, a < 0 ? -30.25 : 78);
    }
    for (const z of [-30.25, 59]) { B(plain, 235.2, 5.6, z - 0.12, 231.3, 8.9, z + 0.12); B(glass, 235.2, 8.9, z - 0.1, 231.35, 11.25, z + 0.1); }
    for (const [a, b, c, d] of [[-48, -31.5, -41.5, -33.8], [62.4, 73, 63.3, 71]]) {
      B(paint, 235, 7.5, a, 231, 7.8, b); for (const y of [8.3, 8.9]) B(paint, 231.05, y, a, 231, y + 0.05, b);
      for (let z = a; z <= b; z += 1.5) B(paint, 231.06, 7.8, z - 0.025, 231, 8.95, z + 0.025);
      if (what !== 'club') B(iron, 230.98, 7.9, c, 230.86, 8.9, d);
      if (what === 'clubBoards') { B(redLit, 230.86, 7.96, c + 0.06, 230.84, 8.84, d - 0.06); }
    }
    return kit.group('East club front');
  }
  const top = what === 'east' ? 1.9 : 2.2;                     // (through the cameras of 2016 and 2009-12, each to 0.3 m)
  if (what === 'east') {                                       // (before the front row, and round both corners with it)
    const C = course([[207.2, -45.4], [208.79, -44.83], [210.63, -42.99], [211.2, -41.6], [211.2, 70], [210.63, 71.4], [208.8, 73.23], [207.4, 73.8]].map(([x, z]) => [x - ox, z - oz]));
    C.put(kit, fieldBrick, 0, C.L, 0, top - 0.14, 0.24, 0.24); C.put(kit, pier, 0, C.L, top - 0.14, top, 0.31, 0.38);
  } else { const x = 140.69; B(fieldBrick, x - 0.12, 0, -49.7, x + 0.12, top - 0.14, 77.2); B(pier, x - 0.19, top - 0.14, -49.7, x + 0.19, top, 77.2); }
  return kit.group('Sideline wall ' + what);
}

// The band of names along the east deck's front, 11.15 to 12.35 m up (the camera of fits/cm-o1-2010.json and the survey, which has its top 0.9 m wide); only names that a photograph
// shows, in the look of its years. They read from the south (first) or from the north. gold: the band of about 2010 on (pale still on the photographs of November 2007 and 2008), its names at their own places (z, width)
const GOLD07 = [['COLLEGE FOOTBALL', 'HALL OF FAME', -24.2, 9.4], ['MAXIE', 'BAUGHAN', -13.5, 3.75], ['GEORGE', 'MORRIS', -7.8, 2.95], ['BOBBY', 'DAVIS', -2.9, 2.25], ['PETER', 'PUND', 1.6, 2.1], ['BUCK', 'FLOWERS', 6.75, 3.5], ['JOE', 'GUYON', 12.1, 2.7],
  ['JOHN', 'HEISMAN', 19.5, 3.4], ['EVERETT', 'STRUPPER', 25.7, 3.8], ['BILL', 'FINCHER', 31.9, 3.2], ['WILLIAM', 'ALEXANDER', 38.2, 4.4], ['GEORGE', 'GARDNER', 44.7, 3.6], ['BOBBY', 'DODD', 49.9, 2.1], ['LARRY', 'MORRIS', 54.8, 2.9], ['', 'GASTON', 59.9, 3], ['RAY', 'BECK', 64.9, 2], ['RANDY', 'RHINO', 69.2, 2.3], ['PAT', 'SWILLING', 74.1, 3.2]];
export function namesBand(ox, oz, { tone, ink, names = [], from = 'south', every = 9.6, hall = false, gold = false }) {
  const out = new THREE.Group(), kit = new Kit(), mat = std(tone ?? 0xc99a4c, 0.7), x = 229.55 - ox, lo = 11.15, hi = 12.35, mid = (lo + hi) / 2, up = (y) => lo + (y - 10.22) * 1.2 / 1.36;
  const north = hall ? -48.3 : -48.4, south = 78.4;
  // the parapet it hangs on, and its underside back to the glass
  kit.box(pier, 230.25 - ox, 11.85, (north + south) / 2 - oz, 1.3, 1.36, south - north); kit.box(inside, 230.4 - ox, 11.16, (north + south) / 2 - oz, 1.6, 0.06, south - north);
  if (!gold) for (const [a, b] of [[hall ? -40.1 : -36, south]]) { const n = Math.round((b - a) / 4.8), w = (b - a) / n; for (let i = 0; i < n; i++) kit.box(mat, x, mid, a + w * (i + 0.5) - oz, 0.1, hi - lo, w - (hall ? 0.012 : 0.05)); }
  for (const y of [lo, hi + 0.1]) kit.box(paint, x - 0.02, y, (north + south) / 2 - oz, 0.16, 0.07, south - north);
  if (gold) {
    const n = 4, w = (south - north) / n, g = '#c8964a';
    for (let i = 0; i < n; i++) {
      const z0 = north + w * i, m = goldBand(w, hi - lo, g, GOLD07.map(([a, b, z, l]) => [a, b, z - z0, l]), 76 - z0); m.position.set(x - 0.05, mid, z0 + w / 2 - oz); m.rotation.y = -Math.PI / 2; out.add(m);
    }
  }
  if (hall) {
    const Q = (mat_, pts, t) => { const sh = new THREE.Shape(pts.map(([z, y]) => new THREE.Vector2(z - oz, up(y)))); kit.add(mat_, slab(sh, t).rotateY(-Math.PI / 2).translate(x + 0.05, 0, 0)); };
    Q(hallGrey, [[-48.5, 11.58], [-48.1, 10.22], [-40.25, 10.22], [-39.95, 11.58]], 0.11); Q(goldLine, [[-40.25, 10.22], [-40.1, 10.22], [-39.8, 11.58], [-39.95, 11.58]], 0.125);
  }
  out.add(kit.group('Names band'));
  if (hall) { const g = monogramFace(1.7, 1.05, '#b3a369', '#ffffff'); g.position.set(x - 0.08, mid, -46.9 - oz); g.rotation.y = -Math.PI / 2; out.add(g); words(out, 'COLLEGE HALL OF FAME', 5, 0.62, '#22252b', x - 0.08, mid, -43.3 - oz, -Math.PI / 2); }
  let z = from === 'south' ? 75.5 : hall ? -38.9 : -33.5; const d = from === 'south' ? -1 : 1;
  for (const n of names) { const w = hall ? n.length * 0.325 : Math.min(every - 1.4, n.length * 0.52); let c = z + d * w / 2; words(out, n, w, hall ? 0.66 : 0.72, ink, x - 0.07, mid, c - oz, -Math.PI / 2); z = c + d * (w / 2 + (hall ? 1.15 : 1.6)); }
  out.name = 'Names band'; return out;
}
// The small signs of the sections on the club's white wall, white on brown (the same photograph: those it shows)
export function sectionSigns(ox, oz) {
  const out = new THREE.Group();
  for (const [s, z] of [['123', -18.8], ['124', -10.5], ['CL-1', -4.6], ['CL-2', 7], ['CL-3', 22.3], ['CL-4', 34.5], ['127', 40.7], ['127-128', 43.5]]) {
    const w = s.length > 4 ? 1.35 : 0.7, m = signFace(s, w, 0.7); m.position.set(231.27 - ox, 8.3, z - oz); m.rotation.y = -Math.PI / 2; out.add(m);
  }
  // and on the wall under the Wardlaw Center (fits/cm-o3-2010.json)
  for (const [s, x] of [['132', 207.6], ['133', 192.8], ['134', 176.8], ['135', 160.3], ['136', 146.7]]) { const m = signFace(s, 0.7, 0.7); m.position.set(x - ox, 7.2, 90.44 - oz); m.rotation.y = Math.PI; out.add(m); }
  // the back of the deck above: a white ribbed sheet with a white rail over it, posts 2.4 m apart (the same photograph)
  const kit = new Kit(), X = 250.92 - ox, a = -48.5 - oz, b = 78.5 - oz, B = (x0, y0, z0, x1, y1, z1) => kit.box(plain, (x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2, x1 - x0, y1 - y0, z1 - z0);
  B(X, 24, a, X + 0.05, 25.02, b); B(X - 0.05, 24.98, a, X + 0.3, 25.06, b);
  for (let z = a + 0.2; z < b; z += 0.4) B(X - 0.05, 24, z - 0.09, X, 24.98, z + 0.09);
  for (const y of [25.5, 25.95]) B(X + 0.1, y - 0.025, a, X + 0.15, y + 0.025, b);
  for (let i = 0, n = Math.round((b - a) / 2.4); i <= n; i++) { const z = a + (b - a) * i / n; B(X + 0.095, 25, z - 0.03, X + 0.155, 25.95, z + 0.03); }
  out.add(kit.group('Back of the east deck'));
  out.name = 'Section signs and deck back'; return out;
}

// Before the north wall: the obelisk seen in 2019 (its place along the plaza is not recorded)
export function obelisk(ox, oz, ground, [x, z]) {
  const kit = new Kit(), X = x - ox, Z = z - oz, g = ground(X, Z);
  kit.box(lightBlock, X, g + 0.35, Z, 2.4, 0.9, 2.4); kit.box(pier, X, g + 0.95, Z, 1.5, 0.35, 1.5); kit.box(pier, X, g + 1.2, Z, 1.25, 0.2, 1.25);
  kit.add(pier, new THREE.CylinderGeometry(0.5, 0.78, 3.6, 4).rotateY(Math.PI / 4).translate(X, g + 3.05, Z)); kit.add(pier, new THREE.ConeGeometry(0.5, 0.6, 4).rotateY(Math.PI / 4).translate(X, g + 5.15, Z));
  kit.box(bronze, X, g + 2.3, Z - 0.52, 0.55, 0.75, 0.1); kit.box(bronze, X, g + 0.5, Z - 1.22, 0.9, 0.5, 0.05);
  return kit.group('Callaway obelisk');
}

// The north-east corner of the lower bowl since 2002: the walkway the rows stop at, with its concrete edge and a rail of upright bars, a ribbed grey
// face where it cuts the corner over the lower rows, the stepped wall of the rows that go on up at x 186.5, the glazed room under a striped awning.
// `screen`: the navy screen on its scaffold before the new building, and the sections' signs (August 2025)
const ribbed = finish(std(0x73797a, 0.7, 0.25), false, 0.25, false), ribShade = std(0x474c4f, 0.85), hallGrey = finish(std(0x74726b, 0.7), false, 0.12, false), galv = std(0x9ea3a3, 0.55, 0.45), signBlue = std(0x16294a, 0.7), deckFloor = finish(std(0x9b978d, 0.93), true, 0.3, false), awn = std(0xe4e4df, 0.8), coverGrey = std(0x6d7683, 0.8);
const NEH = 6.45, slabGrey = finish(std(0x8f908c, 0.9), false, 0.2, false);
export function cornerNE(ox, oz, ground, look) {
  const kit = new Kit(), R = (q) => [q[0] - ox, q[1] - oz], F = course(NEWALK.map(R)), B = (mat, a, y0, c, b, y1, d) => kit.box(mat, (a + b) / 2 - ox, (y0 + y1) / 2, (c + d) / 2 - oz, Math.abs(b - a), y1 - y0, Math.abs(d - c));
  // the floor, the edge, the face on the slant
  const sh = new THREE.Shape([...NEWALK, [229.9, -35.6], [229.9, -66.4], [200, -66.4], [200, -70], [186.5, -70]].map(R).map((q) => new THREE.Vector2(q[0], q[1])));
  kit.add(deckFloor, new THREE.ExtrudeGeometry(sh, { depth: 0.3, bevelEnabled: false }).rotateX(Math.PI / 2).translate(0, NEH, 0));
  const L = F.L, turn = NEWALK.slice(1, 4).reduce((q, p, i) => q + Math.hypot(p[0] - NEWALK[i][0], p[1] - NEWALK[i][1]), 0);   // (turn: the aisle where the ribbed face begins)
  F.put(kit, pier, 0, turn, NEH - 0.9, NEH + 0.12, 0.02, 0.26);
  // round the bend a steel channel and ribbed sheet under it, down to the rows (August 2025: about a metre)
  F.put(kit, ribbed, turn, L, NEH - 0.3, NEH + 0.12, 0.05, 0.3); F.put(kit, ribShade, turn, L, 4.6, NEH - 0.28, -0.05, 0.12);
  for (let u = turn + 0.1; u < L - 0.2; u += 0.36) F.put(kit, ribbed, u, u + 0.2, 4.6, NEH - 0.28, 0.02, 0.08);
  B(pier, 227.7, 4.6, -35.7, 229.7, NEH, -35.5);                                  // (the step down to the east stand's walk)
  // the rail along it
  const rails = (C, s0, s1, y) => { for (const h of [0.14, 1.07]) C.put(kit, galv, s0, s1, y + h, y + h + 0.05, -0.05, 0.05); for (let u = s0 + 0.1; u < s1; u += 0.2) { const q = C.at(u); kit.box(galv, q.x - q.nx * 0.07, y + 0.6, q.z - q.nz * 0.07, 0.024, 0.92, 0.024); } for (let u = s0; u <= s1; u += (s1 - s0) / Math.round((s1 - s0) / 2.4)) { const q = C.at(Math.min(s1 - 0.01, u + 0.01)); kit.box(galv, q.x - q.nx * 0.07, y + 0.55, q.z - q.nz * 0.07, 0.06, 1.1, 0.06); } };
  rails(F, 0, L, NEH + 0.12);
  // the wall beside the rows that go on up: its top climbs with them
  const w = new THREE.Shape(); w.moveTo(61.9, 5); w.lineTo(61.9, 7.3); w.lineTo(64.4, 7.9); w.lineTo(75.8, 12.2); w.lineTo(75.8, 5.5); w.closePath();
  kit.add(pier, new THREE.ExtrudeGeometry(w, { depth: 0.28, bevelEnabled: false }).rotateY(Math.PI / 2).translate(186.36 - ox, 0, -oz));
  // the room: dark glass between pale posts, the striped awning
  B(inside, 187, NEH, -72.8, 199.9, 8.8, -67.4); B(glass, 187, NEH + 0.1, -67.3, 199.9, 8.6, -67.2); for (let i = 0; i <= 8; i++) B(paint, 187 + 1.6 * i, NEH, -67.22, 187.1 + 1.6 * i, 8.65, -67.1); B(paint, 187, NEH, -67.25, 199.9, NEH + 0.14, -67.08); 
  if (!look || look === 'white') {                              // (before its awning: pale walls beside the glass, a plain slab and a white ledge)
    B(pier, 187, NEH, -67.3, 188.4, 8.4, -67.02); B(pier, 197.6, NEH, -67.3, 199.9, 8.4, -67.02); B(slabGrey, 187, 8.4, -67.5, 199.4, 8.86, -66.7); B(paint, 187, 8.86, -67.5, 199.4, 9.35, -67.36);
  } else B(signBlue, 187, 8.55, -67.4, 199.9, 9, -66.55);
  if (look && look !== 'white') for (let i = 0; i < 26; i++) kit.add(i % 2 ? signBlue : awn, new THREE.BoxGeometry(0.498, 0.05, 1.25).rotateX(0.32).translate(187.25 + i * 0.4985 - ox, 8.5, -66.52 - oz));
  // (the screen follows the new building's front: its place and top through the photograph's camera, to about 1 m)
  const M = course([[200.2, -62.9], [206, -63.5], [211, -64], [216.5, -64.2], [220, -63.1], [223.2, -61.2], [226.4, -58.6]].map(R)), split = 18.4;
  if (look === 'screen') {
    M.put(kit, signBlue, 0, split, NEH, 9.05, 0, 0.05); M.put(kit, awn, split, M.L, NEH + 0.2, 8.85, 0, 0.05);
    const n = Math.round(M.L / 2.45), at = (u, o, y) => { const q = M.at(Math.min(M.L - 0.01, Math.max(0.01, u))); return V(q.x + q.nx * o, y, q.z + q.nz * o); };
    for (let i = 0; i <= n; i++) {
      const u = i * M.L / n, v = u + M.L / n; for (const [o, y] of [[0.08, 9.55], [1.1, 9.35]]) bar(kit, galv, at(u, o, NEH), at(u, o, y), 0.05, 0.05);
      bar(kit, galv, at(u, 0.08, 9.45), at(u, 1.1, 9.3), 0.05, 0.05); bar(kit, galv, at(u, 1.1, NEH + 0.3), at(u, 0.08, 9.4), 0.04, 0.04);
      if (i < n) bar(kit, galv, at(u, 1.12, i % 2 ? NEH + 0.1 : 9.25), at(v, 1.12, i % 2 ? 9.25 : NEH + 0.1), 0.04, 0.04);
    }
    for (const [o, y, h] of [[0.08, 9.5, 0.06], [1.1, 9.3, 0.06], [1.1, 8.2, 0.05], [1.1, NEH + 0.4, 0.05]]) M.put(kit, galv, 0, M.L, y, y + h, o + 0.03, 0.05);
    M.put(kit, awn, 0, M.L, 9.36, 9.4, 1.1, 1);
  }
  // the cover over the players' way through the front rows: a flat roof 3.7 m wide, z -51.5 to -44.8, sloping from 3.3 m down to 2.7 (survey of 2018);
  // the way open in the aerials of 2005 and 2006, the cover white from 2008, navy in 2020, white with a grey sheet in 2022, navy and ribbed in August 2025
  const navyCover = look === 'navy' || look === 'screen', cover = (mat, z0, z1, up, t) => { const z = (z0 + z1) / 2; kit.add(mat, new THREE.BoxGeometry(3.86, t, z1 - z0).rotateX(0.1).translate(204.8 - ox, 2.72 + (-45.5 - z) * 0.1 + up, z - oz)); };
  if (look) {
    cover(navyCover ? signBlue : awn, -51.5, -44.8, 0, 0.12); if (look === 'sheet') cover(coverGrey, -50.8, -46.4, 0.01, 0.12);
    for (const x of [202.9, 206.6]) B(galv, x, 0, -44.98, x + 0.1, 2.62, -44.86);
  }
  if (look === 'screen') { B(signBlue, 202.85, 2.1, -44.9, 206.75, 2.72, -44.78); for (let x = 203; x < 206.8; x += 0.3) B(awn, x, 2.14, -44.79, x + 0.05, 2.68, -44.76); }
  const out = kit.group('Corner walkway');
  if (look === 'screen') {
    const on = (u, o = 0.05) => { const q = M.at(u); return [q.x + q.nx * o, q.z + q.nz * o, Math.atan2(q.nx, q.nz)]; };
    for (const [t, u, w, h, c] of [['', 5.2, 3, 1.7, '#b3a369'], ['RAMBLINWRECK', 13.7, 8.4, 1.15, '#c9ccd0'], ['.COM', 19.2, 2.4, 1.15, '#a9acb0'], ['', 23.6, 2.8, 1.65, '#b3a369']]) { const [x, z, r] = on(u, t.length > 5 ? 0.5 : 0.05); if (t) words(out, t, w, h, c, x, 8.15, z, r); else { const g = monogramFace(w, h, c, '#ffffff'); g.position.set(x, 8.15, z); g.rotation.y = r; out.add(g); } }
    for (const [C, u, y, t] of [[F, 6.5, NEH, '118L'], [F, turn - 5, NEH, '119'], [F, (turn + L) / 2 - 1, NEH, '120'], [F, L - 0.8, NEH, '121']]) { const q = C.at(u), b = plate('SECTION', t, 0.72, 0.92, '#1b2f55'); b.position.set(q.x + q.nx * 0.06, y + 0.72, q.z + q.nz * 0.06); b.rotation.y = Math.atan2(q.nx, q.nz); out.add(b); }
  }
  return out;
}

// A wall with openings, one solid whose reveals show: along x from 0 to L, y0 to y1, its face at z 0. holes: [u0, u1, y0, y1, lights across,
// lights high]; each gets dark glass set back, its bars, a pale sill
export function pierced(kit, mat, L, y0, y1, holes, m, { t = 0.45, bars = iron, sill = pier } = {}) {
  const sh = new THREE.Shape(); sh.moveTo(0, y0); sh.lineTo(L, y0); sh.lineTo(L, y1); sh.lineTo(0, y1); sh.closePath();
  for (const [a, b, c, d] of holes) { const h = new THREE.Path(); h.moveTo(a, c); h.lineTo(a, d); h.lineTo(b, d); h.lineTo(b, c); h.closePath(); sh.holes.push(h); }
  kit.add(mat, slab(sh, t).translate(0, 0, -t), m); const X = (q, x, y, z, w, h, d) => kit.box(q, x, y, z, w, h, d, m);
  for (const [a, b, c, d, nx = 2, ny = 3] of holes) {
    X(glass, (a + b) / 2, (c + d) / 2, -t + 0.12, b - a, d - c, 0.04); X(sill, (a + b) / 2, c - 0.05, -0.08, b - a + 0.16, 0.1, 0.3);
    for (let i = 0; i <= nx; i++) X(bars, a + (b - a) * i / nx, (c + d) / 2, -t + 0.19, i % nx ? 0.06 : 0.1, d - c, 0.12);
    for (let j = 0; j <= ny; j++) X(bars, (a + b) / 2, c + (d - c) * j / ny, -t + 0.18, b - a, j % ny ? 0.06 : 0.1, 0.1);
  }
}

// The Fanning Center and the navy ramp tower before it. No plan is published: its corners, floors and openings were found on 27 December 2026 from
// two photographs of August 2025, one from the field through its solved camera and one from the street corner behind, whose own camera
// was solved from the building's edges and the north deck's corner (evidence/grant-field/concourse.md): about 1.5 m in plan, 0.5 m in height, and
// the two agree on the window heads (12.5 m) and the parapet (14.3). The street side was not yet clad: brick there is inferred
const navy = finish(std(0x1f2d42, 0.6, 0.2), false, 0.2, false), mesh = new THREE.MeshStandardMaterial({ color: 0x55595c, roughness: 0.8, transparent: true, opacity: 0.5, side: THREE.DoubleSide }), white = finish(std(0xdfdfda, 0.6), false, 0.12, false);
const fanBrick = bond(std(0x67402d, 0.92), { mortar: [0.4, 0.34, 0.26], vary: 0.28, dark: 0.1 }), soffit = finish(std(0xc39a72, 0.75), false, 0.16, false);
export function fanning(ox, oz, ground) {
  const kit = new Kit(), X = (x) => x - ox, Z = (z) => z - oz, B = (mat, a, y0, c, b, y1, d) => kit.box(mat, X((a + b) / 2), (y0 + y1) / 2, Z((c + d) / 2), Math.abs(b - a), Math.abs(y1 - y0), Math.abs(d - c));
  const G = (x, z) => ground(X(x), Z(z)), low = Math.min(G(209, -113), G(240, -113), G(209, -66), G(240, -53)) - 0.5, R = (t, x, z) => new THREE.Matrix4().makeRotationY(t).setPosition(X(x), 0, Z(z)), P = (q) => [X(q[0]), Z(q[1])];
  const E = 240, S = -53, N = -103.5, T = -78.2, W = 233, TOP = 14.3, HIGH = 19;
  // Techwood Drive: tall windows of three lights through two storeys, the ground storey under a pale belt; three and three in the tall block at the south
  const tall = [[-102.2, -98.7], [-95.1, -91.2], [-89.3, -84.9], [-83.6, -78.8], [-77.8, -73]], short = [[-71.3, -68.2], [-66.4, -63.2], [-61.7, -58.5]], u = (z) => S - z, east = R(Math.PI / 2, E, S);
  pierced(kit, fanBrick, S - N, low, TOP, [...tall.map(([a, b]) => [u(b), u(a), 5, 12.6, 3, 4]), ...short.map(([a, b]) => [u(b), u(a), 8.8, 12.2, 2, 2]), ...tall.slice(0, 2).map(([a, b]) => [u(b), u(a), G(E, a) + 0.3, 3.8, 3, 1])], east);
  pierced(kit, fanBrick, S - T, TOP, HIGH, short.map(([a, b]) => [u(b), u(a), 14.5, 18, 2, 2]), east);
  pierced(kit, fanBrick, E - W, low, TOP, [[1.4, 3.5, 5.3, 12.5, 2, 4]], R(Math.PI, E, N));
  pierced(kit, fanBrick, E - W, low, HIGH, [[1.1, 2.7, 13, 14.35, 1, 1]], R(0, W, S)); B(fanBrick, W, TOP - 0.5, S, W + 0.4, HIGH, T); B(fanBrick, W, TOP - 0.5, T, E, HIGH, T + 0.4);
  // (the belt over the ground storey; a string at the windows' heads, where the photograph has an edge; copings)
  for (const [y, h, o] of [[4.9, 0.28, 0.08], [12.7, 0.09, 0.04]]) { B(pier, E - 0.1, y - h, S, E + o, y, N); B(pier, W, y - h, N - o, E + o, y, N + 0.1); }
  const cope = (a, b, c, d, y) => { for (const [p, q, r, s] of [[a, c, b, c], [a, d, b, d], [a, c, a, d], [b, c, b, d]]) B(white, Math.min(p, r) - 0.12, y, Math.min(q, s) - 0.12, Math.max(p, r) + 0.12, y + 0.16, Math.max(q, s) + 0.12); };
  cope(W + 0.22, E - 0.2, S - 0.2, T + 0.2, HIGH); B(white, E - 0.5, TOP, T, E + 0.06, TOP + 0.16, N - 0.06); B(white, W, TOP, N - 0.06, E, TOP + 0.16, N + 0.4);
  B(roofing, W, 18.5, S, E, 18.7, T); B(roofing, 208, 13.4, N + 0.3, E - 0.3, 13.6, T); B(inside, W, low, S - 0.6, E - 0.6, 13.3, N + 0.6); B(inside, 209.5, low, -70, W, 13.3, N);
  // the wing on the north, two storeys
  const w0 = 209.4, w1 = 233.3, wn = -113.3, wh = 10.4, bays = [[227.2, 224.5], [221.3, 218.6], [215.6, 213.1]];
  pierced(kit, fanBrick, w1 - w0, low, wh, [[232.6, 230.4], ...bays].map(([a, b]) => [w1 - a, w1 - b, G(a, wn) + 0.4, 8.6, 2, 4]), R(Math.PI, w1, wn));
  pierced(kit, fanBrick, N - wn, low, wh, [[-112.4, -110.6], [-109, -107]].map(([a, b]) => [N - b, N - a, 1.4, 8.6, 2, 4]), R(Math.PI / 2, w1, N)); B(fanBrick, w0, low, wn, w0 + 0.4, wh, N);
  B(white, w0 - 0.06, wh, wn - 0.06, w1 + 0.06, wh + 0.16, wn + 0.42); B(white, w1 - 0.42, wh, wn, w1 + 0.06, wh + 0.16, N); B(roofing, w0, wh - 0.5, wn + 0.3, w1 - 0.3, wh - 0.3, N); B(inside, w0 + 0.6, low, wn + 0.6, w1 - 0.6, wh - 0.6, N);
  B(pier, w0, 8.72, wn - 0.05, w1 + 0.05, 8.82, wn + 0.1); B(pier, w1 - 0.1, 8.72, wn, w1 + 0.05, 8.82, N);
  // the front on the field, drawn in toward the middle: nine windows (their places and widths as read), dark joints down the piers, a pale parapet
  const F = course([[207.5, -66.1], [211, -67], [214.6, -67.2], [218.5, -66.4], [221.8, -65], [224.6, -63.6], [227.3, -61.4], [229.7, -58.8], [231.4, -56.8], [233.2, -54.4]].map(P));
  const along = (x) => { let a = 0, b = F.L; for (let i = 0; i < 24; i++) { const m = (a + b) / 2; if (F.at(m).x < X(x)) a = m; else b = m; } return a; };
  const lights = [[207.6, 209.9], [210.8, 212], [212.9, 214.9], [215.9, 217.8], [218.6, 220.1], [220.9, 222.7], [223.2, 224.9], [225.2, 226.8], [227.3, 228.9]].map((q) => q.map(along));
  F.put(kit, fanBrick, 0, F.L, low, 10.4, 0, 0.45); F.put(kit, fanBrick, 0, F.L, 12.5, TOP, 0, 0.45); F.put(kit, white, 0, F.L, TOP, TOP + 0.14, 0.08, 0.62); F.put(kit, iron, 0, F.L, 12.9, 12.93, 0.006, 0.02);
  let last = 0; for (const [a, b] of lights) {
    if (a > last + 0.05) { F.put(kit, fanBrick, last, a, 10.4, 12.5, 0, 0.45); if (last) F.put(kit, iron, (a + last) / 2 - 0.02, (a + last) / 2 + 0.02, 8, TOP, 0.006, 0.02); } last = b;
    F.put(kit, glass, a, b, 10.4, 12.5, -0.3, 0.05); F.put(kit, white, a - 0.08, b + 0.08, 12.36, 12.5, 0.02, 0.35); F.put(kit, pier, a - 0.05, b + 0.05, 10.32, 10.42, 0.05, 0.4);
    const n = b - a > 1.6 ? 3 : 2; for (let i = 0; i <= n; i++) F.put(kit, rail, Math.min(b - 0.05, a + (b - a) * i / n), Math.min(b, a + (b - a) * i / n + 0.05), 10.4, 12.4, -0.24, 0.06); F.put(kit, rail, a, b, 11.85, 11.9, -0.24, 0.06);
  }
  F.put(kit, fanBrick, last, F.L, 10.4, 12.5, 0, 0.45); B(fanBrick, 207.3, low, -66.1, 207.7, TOP, -76); B(white, 207.2, TOP, -66, 207.8, TOP + 0.14, -76);
  // (a lower wall before it, with a terrace between)
  const D = course([[207.2, -64], [210.7, -64.8], [215, -65.3], [218, -65], [221.2, -63.8], [223.8, -62.1], [226.7, -58.8]].map(P)); D.put(kit, fanBrick, 0, D.L, low, 10, 0, 0.35); D.put(kit, white, 0, D.L, 10, 10.12, 0.05, 0.45); D.put(kit, walk, 0, D.L, 9.2, 9.3, -0.3, 2.4); B(fanBrick, 226.5, low, -61.6, 226.85, 10, -58.8);
  // the top storey: glass drawn back behind round columns, bars, a rail along the parapet
  const O = course([[208.4, -70], [211.4, -70.6], [214.6, -70.8], [219, -70], [222.9, -68.4], [226, -66.7], [229, -64.4], [231.4, -61.6], [233, -59.2]].map(P)), n = Math.round(O.L / 1.5);
  O.put(kit, glass, 0, O.L, 13.6, 18.35, 0, 0.05); for (let i = 0; i <= n; i++) { const a = Math.min(O.L - 0.06, i * O.L / n); O.put(kit, rail, a, a + 0.06, 13.6, 18.35, 0.06, 0.1); } for (const y of [13.6, 15.9, 18.25]) O.put(kit, rail, 0, O.L, y, y + 0.08, 0.06, 0.1);
  for (const x of [210.1, 218.8, 227.8]) { const v = F.at(along(x)); kit.add(white, new THREE.CylinderGeometry(0.23, 0.23, 4.9, 14).translate(v.x - v.nx * 0.9, 16.2, v.z - v.nz * 0.9)); }
  F.put(kit, rail, 0, along(229.8), 18.45, 18.75, -0.75, 0.24); for (const y of [0.55, 1]) F.put(kit, rail, 0, F.L, TOP + y, TOP + y + 0.04, -0.25, 0.04);
  for (let s = 0; s <= F.L; s += F.L / 16) { const v = F.at(Math.min(F.L - 0.01, s + 0.01)); kit.box(rail, v.x - v.nx * 0.27, TOP + 0.55, v.z - v.nz * 0.27, 0.05, 1, 0.05); }
  B(fanBrick, 232.6, 13.3, -62, W, 18.6, N); B(fanBrick, 208.4, 13.3, N, W, 18.6, N + 0.35); B(fanBrick, 208.2, 13.3, -70.2, 208.6, 18.4, N); B(white, 208.4, 13.6, -70.4, 232.8, 13.9, -71);
  // the roof: a thin white edge turned up all round, boarded below, beams running out under the eaves. Its west edge north of z -82 is hidden in both
  const rim = [[208.8, -63.2, 19.1], [214, -63.6, 19.2], [217.9, -62.8, 19.3], [221.7, -60.8, 19.4], [225, -58.5, 19.5], [227.4, -57.2, 19.6], [229.5, -62, 19.2], [232.7, -66, 19], [232.8, -78.5, 19], [234, -94.7, 19.6], [234.3, -109.4, 20.1], [218.6, -109.3, 20], [207.6, -82, 19]], mid = [218.5, -84], inner = rim.map(([x, z]) => [mid[0] + (x - mid[0]) * 0.72, mid[1] + (z - mid[1]) * 0.72, 18.75]);
  const skin = (mat, rows, down) => { const v = [], t = (a, b, c) => v.push(...(down ? [a, c, b] : [a, b, c]).flatMap(([x, z, y]) => [X(x), y, Z(z)])); rows(t); const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(v, 3)); g.computeVertexNormals(); kit.add(mat, g); };
  const lay = (dy) => (t) => rim.forEach((a, i) => { const j = (i + 1) % rim.length, o = (q) => [q[0], q[1], q[2] + dy], b = rim[j]; t(o(a), o(b), o(inner[i])); t(o(b), o(inner[j]), o(inner[i])); t(o(inner[i]), o(inner[j]), [mid[0], mid[1], 18.75 + dy]); });
  skin(white, lay(0.34), false); skin(soffit, lay(0), true); rim.forEach((a, i) => { const b = rim[(i + 1) % rim.length]; bar(kit, white, V(X(a[0]), a[2] + 0.17, Z(a[1])), V(X(b[0]), b[2] + 0.17, Z(b[1])), 0.08, 0.36); });
  const beam = (x, z, y, q, r) => { const d = Math.hypot(q[0] - x, q[1] - z), e = V(X(x + (q[0] - x) * 0.7 / d), y - 0.2, Z(z + (q[1] - z) * 0.7 / d)); bar(kit, soffit, e, V(X(q[0]), r, Z(q[1])), 0.24, 0.5); };
  const Y = course(rim.slice(0, 6).map(P)); for (let i = 0; i < 8; i++) { const s = 1 + (Y.L - 2) * i / 7, v = Y.at(s), y = 19.1 + 0.5 * s / Y.L; beam(v.x + ox, v.z + oz, y, [v.x + ox - v.nx * 7.5, v.z + oz - v.nz * 7.5], 18.45); }
  for (let i = 0; i < 5; i++) { const x = 220.6 + 3.1 * i; beam(x, -109.3, 19.95, [x, -102], 18.5); }
  // (a lower piece of roof on to the tall block, glazed below it)
  const low2 = new THREE.Shape([[227.8, -61.6], [233.2, -57.6], [233.2, -68], [227.8, -68]].map((q) => new THREE.Vector2(X(q[0]), Z(q[1])))); kit.add(white, slab(low2, 0.4).rotateX(Math.PI / 2).translate(0, 18.9, 0));
  // the terrace on the north under the same roof: a slab on square timber posts, a rail
  B(pier, 209, 13, -107, 231.6, 13.4, N); for (const x of [212.5, 221.1, 229.7]) B(soffit, x - 0.2, wh - 0.3, -107.4, x + 0.2, 19.2, -107); B(soffit, 211, 18.6, -107.45, 231.5, 19.05, -106.95);
  for (const y of [13.9, 14.4]) { B(rail, 209, y, -106.95, 231.6, y + 0.05, -106.9); B(rail, 231.55, y, -106.95, 231.6, y + 0.05, N); } for (let x = 209; x < 231.7; x += 1.88) B(rail, x - 0.025, 13.4, -106.95, x + 0.025, 14.45, -106.9);
  // the dark glass link to the deck's cut end, a grey box over it
  const L0 = 201.6, L1 = 209, LZ = -74; B(glass, L0, 6.8, LZ, L1, 18.7, LZ - 0.06); B(glass, L0, 6.8, LZ - 10, L1, 18.7, LZ - 10.06); B(white, L0 - 0.2, 18.7, LZ + 0.3, L1, 18.95, LZ - 10.3); B(inside, L0 + 0.5, 6.8, LZ - 0.8, L1, 18.5, LZ - 9.4);
  for (let i = 0; i <= 8; i++) for (const z of [LZ + 0.06, LZ - 10.12]) B(rail, L0 + i * 0.925 - 0.03, 6.8, z - 0.05, L0 + i * 0.925 + 0.03, 18.7, z + 0.05); for (const y of [8.6, 11.6, 13.4, 16.4]) for (const z of [LZ + 0.06, LZ - 10.12]) B(rail, L0, y, z - 0.05, L1, y + 0.07, z + 0.05);
  B(lightBlock, L0 - 1.5, low, LZ + 0.2, L0, 18.8, LZ - 10); B(lightBlock, 201.8, 18.9, LZ - 0.4, 205, 21.8, LZ - 6); B(white, 201.7, 21.8, LZ - 0.3, 205.1, 21.95, LZ - 6.1);
  // the ramp tower: a navy frame, a floor every 3 m, panels of wire mesh in frames between the posts
  const x0 = 228.6, x1 = 232.7, xm = 229.1, z0 = -52, z1 = -55.3, g = G(230, -53), H = 13; for (const x of [x0, x1]) for (const z of [z0, z1]) B(navy, x - 0.16, g - 0.4, z - 0.16, x + 0.16, H, z + 0.16);
  B(navy, x0 - 0.1, H - 0.45, z0 - 0.1, x1 + 0.1, H, z0 + 0.1); B(navy, x0 - 0.1, H - 0.45, z1 - 0.1, x1 + 0.1, H, z1 + 0.1); for (const x of [x0, x1]) B(navy, x - 0.1, H - 0.45, z1, x + 0.1, H, z0);
  const panel = (a, b, y0, y1) => { const [ax, az] = a, [bx, bz] = b, nx = Math.sign(az === bz ? 0 : 1) * -0.14, nz = az === bz ? 0.14 : 0; const Q = (mat, p, q, y, h, t) => B(mat, ax + (bx - ax) * p + nx - (nx ? t : 0), y, az + (bz - az) * p + nz - (nz ? t : 0), ax + (bx - ax) * q + nx + (nx ? t : 0), y + h, az + (bz - az) * q + nz + (nz ? t : 0)); Q(mesh, 0, 1, y0, y1 - y0, 0.004); for (const y of [y0, y1 - 0.07]) Q(galv, 0, 1, y, 0.07, 0.035); for (const p of [0, 0.985]) Q(galv, p, p + 0.018, y0, y1 - y0, 0.035); };
  for (let y = 10.15; y > g + 1.5; y -= 3.05) {
    B(navy, x0 - 0.2, y - 0.35, z1 - 0.1, x1 + 0.1, y + 0.18, z0 + 0.2); B(walk, x0, y + 0.18, z1, x1, y + 0.22, z0); panel([xm + 0.1, z0], [x1 - 0.35, z0], y + 0.4, y + 1.9); panel([x0, z1 + 0.3], [x0, (z0 + z1) / 2 - 0.1], y + 0.4, y + 1.9); panel([x0, (z0 + z1) / 2 + 0.1], [x0, z0 - 0.3], y + 0.4, y + 1.9);
    if (y - 3.05 > g) bar(kit, navy, V(X(x0 + 0.5), y - 2.9, Z(-54.4)), V(X(x1 - 0.4), y, Z(-54.4)), 1.3, 0.14);
  }
  return kit.group('Fanning Center');
}

// The names on the Beech gate and at Gate 8's ramp, as seen on 17 November 2012
export function techwoodNames(ox, oz, ground) {
  const out = new THREE.Group(), X = 247.7 - ox, m = 13.3 - oz, t = Math.PI / 2;
  words(out, 'BOBBY DODD STADIUM', 2.7, 0.2, '#3c3833', X + 0.89, 9.15, m, t); words(out, 'GRANT FIELD', 1.6, 0.2, '#3c3833', X + 0.89, 8.8, m, t); words(out, 'BEECH FAMILY GATE', 2.35, 0.24, '#c7a65d', X + 0.8, 5.85, m, t);
  for (const z of [6.9, 19.7]) { const b = plate('GATE', '9', 0.62, 0.8); b.position.set(X + 0.36, ground(X + 2, z - oz) + 2, z - oz); b.rotation.y = t; out.add(b); }
  out.name = 'Techwood Drive names'; return out;
}
