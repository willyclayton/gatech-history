// The north-east corner before the Fanning Center: the Edge Center of 1982-2024, the Homer Rice Center of 1996 beside it (what the
// deck of 2003 left of it stood to 2024), the ramps. Roofs, blocks and wells from the survey of 2018 and the county's aerials; the slots of
// the west front and the open ramp from the photograph of 27 June 1990. evidence/grant-field/present-day.md, section 13. Heights over the field
import * as THREE from 'three';
import { finish } from './grantFinish.js';
import { Kit, slab, pier, glass, iron, inside } from './concourse.js';
import { course, pierced } from './fronts.js';

const std = (color, roughness, metalness = 0) => new THREE.MeshStandardMaterial({ color, roughness, metalness });
const beige = finish(std(0xcdbb9c, 0.93), false, 0.17, false), joint = std(0x9c8d74, 1), rice = finish(std(0xc6c1b4, 0.93), false, 0.12, false);
const gravel = finish(std(0x9b9384, 1), true, 0.4), pale = finish(std(0xb4b2aa, 0.96), true, 0.35), tar = finish(std(0x55555a, 0.95), true, 0.35);
const unit = finish(std(0xd3d3cd, 0.6, 0.1), false, 0.25, false), galv = finish(std(0x8f979b, 0.55, 0.35), false, 0.2, false), deckGrey = finish(std(0x8a8780, 0.95), true, 0.35), shrub = finish(std(0x2c3a22, 1), true, 0.6), court = finish(std(0x6d5650, 0.95), true, 0.35);

export function edge(ox, oz, ground, look = 'main') {
  const kit = new Kit(), X = (x) => x - ox, Z = (z) => z - oz, G = (x, z) => ground(X(x), Z(z)), P = (r) => r.map(([x, z]) => [X(x), Z(z)]);
  const box = (mat, a, b, y0, y1, c, d) => kit.box(mat, X((a + b) / 2), (y0 + y1) / 2, Z((c + d) / 2), Math.abs(b - a), y1 - y0, Math.abs(d - c));
  const low = (r) => Math.min(...r.map(([x, z]) => G(x, z))) - 0.6;
  // a block of plain walls up to its roof (rings run west side southward first, so that the outside is on the right)
  const solid = (mat, ring, y0, y1, hole) => {
    const sh = new THREE.Shape(P(ring).map(([x, z]) => new THREE.Vector2(x, -z))); if (hole) sh.holes.push(new THREE.Path(P(hole).map(([x, z]) => new THREE.Vector2(x, -z))));
    kit.add(mat, slab(sh, y1 - y0, 1).rotateX(-Math.PI / 2).translate(0, y0, 0));
  };
  const block = (wall, roof, ring, y0, y1, { hole, joints = true, rim = 0.42 } = {}) => {
    solid(wall, ring, y0, y1 - 0.08, hole); solid(roof, ring, y1 - 0.08, y1, hole);
    const C = course(P([...ring, ring[0]])); C.put(kit, wall, 0, C.L, y1 - 0.1, y1 + rim, 0.03, 0.3);
    if (joints) { for (let s = 2.4; s < C.L; s += 2.4) C.put(kit, joint, s, s + 0.03, y0, y1 + rim, 0.036, 0.02); for (let y = y1 - 1.85; y > y0 + 0.6; y -= 1.85) C.put(kit, joint, 0, C.L, y, y + 0.03, 0.007, 0.02); }
  };
  const units = (list, y) => { for (const [x, z, w, d, h] of list) box(unit, x - w / 2, x + w / 2, y - 0.02, y + h, z - d / 2, z + d / 2); };
  // a walk on posts from a to b (map's x, z and the height), railed at both sides
  const posts = [], walk = (a, b, w, rails = [1, 1]) => {
    const A = new THREE.Vector3(X(a[0]), a[2], Z(a[1])), B = new THREE.Vector3(X(b[0]), b[2], Z(b[1])), d = B.clone().sub(A), L = d.length(), n = new THREE.Vector3(-d.z, 0, d.x).normalize(), m = new THREE.Matrix4();
    m.makeBasis(d.clone().normalize(), new THREE.Vector3().crossVectors(n, d).normalize(), n).setPosition(A.clone().add(B).multiplyScalar(0.5));
    kit.box(deckGrey, 0, -0.1, 0, L, 0.2, w, m); for (const s of [-1, 1]) {
      kit.box(galv, 0, -0.22, s * (w / 2 - 0.08), L, 0.4, 0.16, m); if (!rails[s < 0 ? 0 : 1]) continue;
      for (const y of [0.35, 0.72, 1.08]) kit.box(galv, 0, y, s * (w / 2 - 0.05), L, 0.05, 0.05, m);
      const k = Math.max(1, Math.round(L / 2)); for (let i = 0; i <= k; i++) kit.box(galv, -L / 2 + L * i / k, 0.5, s * (w / 2 - 0.05), 0.06, 1.1, 0.06, m);
    }
  };
  const post = (x, z, y) => { const g = G(x, z) - 0.3; box(galv, x - 0.13, x + 0.13, g, y, z - 0.13, z + 0.13); posts.push([x, z, g, y]); };
  const brace = (a, b) => { const A = new THREE.Vector3(X(a[0]), a[2], Z(a[1])), B = new THREE.Vector3(X(b[0]), b[2], Z(b[1])), g = new THREE.BoxGeometry(0.1, 0.1, A.distanceTo(B)); kit.add(galv, g.applyMatrix4(new THREE.Matrix4().lookAt(B, A, new THREE.Vector3(0, 1, 0)).setPosition(A.add(B).multiplyScalar(0.5)))); };

  if (look === 'rice' || look === 'low') {
    // (its height is that of the part that stood to 2024, and of its shadow on the aerial of 2000)
    const y = 12.7, S = look === 'rice' ? -65.5 : -110.5, ring = [[200, -131], [200, S], [220.2, S], [220.2, -131]];
    block(rice, pale, ring, low(ring), y, { joints: false });
    if (look === 'rice') {
      box(iron, 210.6, 217, y, y + 0.35, -102.8, -94.4);
      for (let i = 0; i < 3; i++) for (let k = 0; k < 4; k++) box(glass, 210.8 + i * 2.06, 212.7 + i * 2.06, y + 0.3, y + 0.42, -102.6 + k * 2.05, -100.75 + k * 2.05);
      units([[221.4 - 2, -101, 1.6, 1.6, 1], [217.2, -111.5, 1.4, 2.6, 1.1], [215.2, -105.5, 1.8, 1.4, 1], [213.6, -90, 2, 1.2, 0.8], [219, -90, 1.6, 1.2, 0.8]], y);
    } else units([[204, -116, 2.4, 2.4, 1.6], [209, -113.5, 2.6, 1.6, 0.8], [216.3, -115.2, 2.2, 2, 1]], y);
    return kit.group('Rice Center');
  }
  if (look === 'ramp') {
    // two runs side by side to a landing in the north, on steel posts: through the camera of 1990 at one height, their fall not known
    const y = 10.1; walk([220.8, -54, y], [220.8 - 1.8, -104.5, y], 4.6, [1, 1]); walk([211, -74, y], [211, -104.5, y], 4.6, [1, 1]);
    walk([208.7, -106.6, y], [221.2, -106.6, y], 4.2, [1, 0]); box(rice, 213.35, 216.7, y - 0.2, y + 0.1, -104.6, -96); box(rice, 214.9, 215.2, y, y + 1.1, -104.6, -74);
    for (const z of [-108.4, -100, -91, -82, -75]) { for (const x of [209, 213]) post(x, z, y - 0.3); post(z < -104 ? 220.8 : 221.4, z, y - 0.3); post(217, z, y - 0.3); }
    for (const x of [209, 217]) { brace([x, -108.4, y - 0.6], [x + 4, -108.4, G(x, -108.4) + 0.4]); brace([x + 4, -108.4, y - 0.6], [x, -108.4, G(x, -108.4) + 0.4]); }
    return kit.group('Ramp of 1990');
  }
  if (look === 'bridge') {
    // the open frame between the building and the east deck: two flights from 11.6 m to the level at 14.2
    for (const [z, a, b] of [[-54.6, 229, 236], [-51.9, 235, 242]]) { if (a > 230) walk([228.6, z, 11.6], [a, z, 11.6], 2.4); walk([a, z, 11.6], [b, z, 14.2], 2.4); walk([b, z, 14.2], [247.4, z, 14.2], 2.4); }
    for (const x of [230, 235.7, 241.6, 247.2]) for (const z of [-55.6, -50.9]) post(x, z, x < 231 ? 11.4 : 13.9);
    for (const z of [-55.6, -50.9]) for (const [a, b] of [[230, 235.7], [241.6, 247.2]]) { const t = a < 231 ? 11.2 : 13.7, g = 3.4; brace([a, z, t], [b, z, g]); brace([b, z, t], [a, z, g]); }
    return kit.group('Edge Center ramps');
  }

  // the tall block with the wing on the street, a square of glass pyramids let into its roof
  const W = 220.3, D = [[224, -106], [229, -100.7], [234.2, -106], [229.4, -110.8]], TOP = 19.8;
  const A = [[W + 0.44, -131], [W + 0.44, -94.5], [243.5, -94.5], [243.5, -106.2], [235, -106.2], [230.6, -111.4], [230.6, -131]];
  const foot = low([[W, -131], [243.5, -95], [W, -58], [247, -70]]);
  solid(beige, A, foot, 17.6); block(beige, gravel, A, 17.6, TOP, { hole: D });
  const ax = [(229.4 - 224) / 4, (-110.8 + 106) / 4], bx = [(229 - 224) / 4, (-100.7 + 106) / 4], turn = Math.atan2(-ax[1], ax[0]), side = Math.hypot(...ax);
  solid(iron, D, 17.55, 18);
  for (let i = 0; i < 4; i++) for (let k = 0; k < 4; k++) kit.add(glass, new THREE.ConeGeometry(side * 0.66, 0.95, 4, 1).toNonIndexed().rotateY(Math.PI / 4 + turn).translate(X(224 + ax[0] * (i + 0.5) + bx[0] * (k + 0.5)), 18.5, Z(-106 + ax[1] * (i + 0.5) + bx[1] * (k + 0.5))));
  box(beige, 222.4, 222.7, TOP, 21, -131, -109); box(beige, 224, 224.3, TOP, 20.9, -103, -96);
  units([[225.2, -121.4, 1.9, 1.4, 0.9], [236.2, -100.8, 1.7, 2.2, 0.8], [228.2, -97.2, 1.6, 1.4, 0.7], [237.6, -96.4, 1.4, 1.2, 0.6], [223.6, -100.5, 1, 1, 0.6]], TOP);
  // the lower wing, the middle with its light wells, the glazed lean-to, the two blocks at the south
  const B = [[230.6, -123], [230.6, -111.4], [235, -106.2], [243.5, -106.2], [243.5, -101.8], [248.2, -107.5], [248, -115.6], [238.2, -115.8]];
  block(beige, gravel, B, foot, 16.4);
  const M = [[W + 0.44, -94.5], [W + 0.44, -68.2], [235.6, -68.2], [235.6, -73.6], [232.1, -73.6], [232.1, -94.5]];
  block(beige, pale, M, foot, 16.4, { rim: 0.15 });
  box(tar, 232, 236.2, foot, 12.5, -94.5, -73.6); box(beige, 236.1, 236.6, foot, 17, -94.5, -73.6); for (const z of [-89.6, -84.4, -79]) box(beige, 232, 236.2, 15.9, 16.5, z - 0.2, z + 0.2);
  // (the survey has no return from the glass: its top and foot in plan from the aerials, its lower edge's height not measured)
  { const g = new THREE.BufferGeometry(), a = [X(236.6), 16.9, Z(-94.5)], b = [X(236.6), 16.9, Z(-73.6)], c = [X(242.6), 12.9, Z(-73.6)], d = [X(242.6), 12.9, Z(-94.5)];
    g.setAttribute('position', new THREE.Float32BufferAttribute([...a, ...b, ...c, ...a, ...c, ...d], 3)); g.computeVertexNormals(); kit.add(glass, g);
    for (let i = 0; i <= 14; i++) { const z = Z(-94.4 + 20.7 * i / 14), A1 = new THREE.Vector3(X(236.6), 16.95, z), B1 = new THREE.Vector3(X(242.6), 12.95, z), q = new THREE.BoxGeometry(0.07, 0.07, A1.distanceTo(B1)); kit.add(galv, q.applyMatrix4(new THREE.Matrix4().lookAt(B1, A1, new THREE.Vector3(0, 1, 0)).setPosition(A1.add(B1).multiplyScalar(0.5)))); }
    box(beige, 236.6, 242.6, foot, 12.9, -94.5, -73.6); box(galv, 242.5, 242.7, 12.8, 13, -94.5, -73.6); }
  units([[227.6, -81.4, 1.1, 1.8, 0.9], [226, -78, 0.8, 1.2, 0.6], [223, -88, 1, 1, 0.4]], 16.4);
  const F = (c) => [[W + 0.44, -68.2], ...(c ? [[W + 0.44, -60], [224, -56.2]] : [[W + 0.44, -56.2]]), [235.6, -56.2], [235.6, -68.2]];
  solid(beige, F(1), foot, 15.4); block(beige, gravel, F(0), 15.4, TOP);
  units([[229, -62.3, 1.2, 1.2, 0.8], [225.6, -59.2, 1.2, 1.4, 0.6], [225.2, -57.6, 0.8, 0.8, 0.8], [234.2, -57.8, 0.9, 1.2, 0.6], [222.6, -66.8, 0.8, 0.8, 0.5], [229, -66.6, 0.9, 0.7, 0.5]], TOP);
  block(beige, tar, [[235.6, -73.6], [235.6, -56.2], [247.4, -56.2], [247.4, -70.6], [244.6, -73.6]], foot, 16.8);
  units([[241.3, -63.8, 1.3, 1.2, 0.8], [243.4, -63.8, 1.3, 1.2, 0.8], [242.6, -68.6, 1.2, 1.8, 0.9]], 16.8);
  // the west front: long low windows in rows, one a storey, by the photograph of 1990 (four to a row in the tall block, nine along the middle)
  const west = new THREE.Matrix4().makeRotationY(-Math.PI / 2), rows = [18.2, 14.5, 10.8, 7.1, 3.4], hole = (a, b, y, z0) => [a - z0, b - z0, y, y + 0.8, 1, 1];
  const front = (z0, z1, y0, y1, holes) => pierced(kit, beige, z1 - z0, y0, y1, holes, west.clone().setPosition(X(W), 0, Z(z0)), { sill: beige });
  front(-131, -94.5, foot, TOP + 0.42, [...rows.flatMap((y) => [0, 1, 2, 3].map((i) => hole(-130.2 + i * 4.1, -126.6 + i * 4.1, y, -131))), ...rows.slice(1, 4).flatMap((y) => [0, 1].map((i) => hole(-105 + i * 5, -100.6 + i * 5, y, -131)))]);
  front(-94.5, -68.2, foot, 16.55, rows.slice(1, 4).flatMap((y) => [0, 1, 2, 3, 4].map((i) => hole(-94 + i * 5.1, -89.6 + i * 5.1, y, -94.5))));
  front(-68.2, -60, foot, 15.4, rows.slice(2, 4).map((y) => hole(-67.6, -62.6, y, -68.2))); front(-68.2, -56.2, 15.4, TOP + 0.42, [hole(-63.6, -58.6, 18.2, -68.2)]);
  { const C = course(P([[W, -131], [W, -56.2]])); for (let s = 2.05; s < C.L; s += 4.1) for (let y = 5; y < TOP; y += 3.7) C.put(kit, joint, s, s + 0.03, y, Math.min(s < 36 ? 20.2 : s > 63 ? 20.2 : 16.5, y + 2.5), 0.006, 0.02); }
  box(iron, 229.4, 231, 16.45, 18.5, -68.3, -68.24);
  // the court on the corner: a brick floor, the walls of the bent ramp beside it
  solid(court, [[230.6, -125.4], [230.6, -123], [238.2, -115.8], [241, -115.7], [240.3, -121.4], [235.4, -127], [235.4, -125.4], [230.6, -125.4]], low([[232, -128], [240, -118]]), 3.1);
  solid(court, [[235.4, -132.4], [238.8, -132.4], [238.8, -128.4], [235.4, -127]], low([[232, -128], [240, -118]]), 2.65);
  solid(court, [[235.4, -127], [238.8, -128.4], [242.4, -123.8], [247.4, -123.8], [247.4, -121.4], [240.3, -121.4]], low([[232, -128], [240, -118]]), 2.12);
  for (const r of [[[235.4, -132.6], [235.4, -127], [240.3, -121.4], [247.6, -121.4]], [[238.8, -132.6], [238.8, -128.4], [242.4, -123.8], [247.6, -123.8]]]) { const C = course(P(r)), g = low(r); C.put(kit, beige, 0, C.L, g, 3.1, 0, 0.3); }
  // the evergreens in the beds, clipped low (their tops not measured)
  for (const [x, z, r] of [[246.3, -93, 1.5], [246.4, -90, 1.6], [246.2, -87, 1.5], [246.4, -82.6, 1.5], [246.2, -79.6, 1.6], [246.4, -76.6, 1.4], [240.6, -130.6, 1], [240.4, -128.4, 1], [242.4, -125.8, 0.9], [244.6, -124.8, 0.8]]) for (let i = 0; i < 4; i++) {
    const a = i * 1.7 + x, s = r * (0.62 + 0.14 * Math.sin(a * 3)), g = new THREE.IcosahedronGeometry(s, 1);
    kit.add(shrub, g.scale(1, 0.85, 1).translate(X(x + Math.cos(a) * r * 0.42), G(x, z) + 0.45 + s * 0.55, Z(z + Math.sin(a) * r * 0.5)));
  }
  return kit.group('Edge Center');
}
