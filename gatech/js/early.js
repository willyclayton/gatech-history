// Grant Field from 1912 to 1946: the brick front on the west street, the timber roofs, the press huts, the goalposts and
// the fences. Heights over the field; [ox, oz] is the frame's origin on the map. Sources: evidence/grant-field/concourse.md
import * as THREE from 'three';
import { finish } from './grantFinish.js';
import { Kit, slab, iron, inside, glass, brick } from './concourse.js';
import { plaster } from './northAvenue.js';

const oldBrick = brick.clone(); oldBrick.color.set(0x6b5046); oldBrick.onBeforeCompile = brick.onBeforeCompile; oldBrick.customProgramCacheKey = brick.customProgramCacheKey;

const timber = finish(new THREE.MeshStandardMaterial({ color: 0x6f6251, roughness: 0.95 }), false, 0.3, 'sawn'), dark = finish(new THREE.MeshStandardMaterial({ color: 0x3f3831, roughness: 0.96 }), false, 0.3, 'sawn');
const paint = finish(new THREE.MeshStandardMaterial({ color: 0xdad6ca, roughness: 0.75 }), false, 0.24, false), grey = finish(new THREE.MeshStandardMaterial({ color: 0xb6ae9d, roughness: 0.9 }), false, 0.3);
const tar = finish(new THREE.MeshStandardMaterial({ color: 0xa8a294, roughness: 0.95 }), false, 0.3, false), shingle = finish(new THREE.MeshStandardMaterial({ color: 0x55504a, roughness: 0.96 }), false, 0.3, 'sawn');
const plain = finish(new THREE.MeshStandardMaterial({ color: 0xa8a294, roughness: 0.92 }), false, 0.35);
const stone = finish(new THREE.MeshStandardMaterial({ color: 0xc4bca9, roughness: 0.92 }), false, 0.35);
const wire = new THREE.MeshStandardMaterial({ color: 0x7d807b, roughness: 0.6, metalness: 0.4, transparent: true, opacity: 0.2, depthWrite: false, side: THREE.DoubleSide });

// a bar from a to b
function bar(kit, mat, a, b, w, d = w) {
  const p = new THREE.Vector3(...a), q = new THREE.Vector3(...b), v = q.clone().sub(p), g = new THREE.BoxGeometry(w, v.length(), d);
  kit.add(mat, g, new THREE.Matrix4().compose(p.add(q).multiplyScalar(0.5), new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), v.normalize()), new THREE.Vector3(1, 1, 1)));
}

// The posts of the photographs, white timber. 'neck': the feet behind the goal line, the bar and uprights carried forward over
// it on arms and braces (1912-22); else a plain pair joined by the bar. z: the line; out: which way is off the field
export function goal(kit, x, z, out, neck) {
  const W = 5.64 / 2, B = 3.05, T = 6.4, t = 0.13;
  if (!neck) { for (const s of [-1, 1]) kit.box(paint, x + s * W, T / 2, z, t, T, t); kit.box(paint, x, B, z, W * 2, t, t); return; }
  const f = z + out * 2.7;
  for (const s of [-1, 1]) {
    kit.box(paint, x + s * W, (B + 0.1) / 2, f, t, B + 0.1, t); bar(kit, paint, [x + s * W, B, f], [x + s * W, B, z], 0.11);
    bar(kit, paint, [x + s * W, B, z], [x + s * W, T + 0.3, z], 0.1); bar(kit, paint, [x + s * W, 1.7, f], [x + s * W, B - 0.05, z + out * 1.2], 0.08);
    bar(kit, paint, [x + s * W, T - 0.6, z], [x + s * W, B, f], 0.07); bar(kit, paint, [x + s * W, 0.05, f + out * 1.5], [x + s * W, 1.9, f], 0.08);
  }
  kit.box(paint, x, B, f, W * 2, 0.11, 0.11); kit.box(paint, x, B, z, W * 2, 0.11, 0.11);
}
// Where two stands of different rows meet. The south-east corner (1961, from above): the east stand's cross-aisle ends at a short
// flight between two raking cheeks, up to the south's; its nine steps are what the two aisles' heights leave. The south-west
// (1952, from the air): the south's cross-aisle runs back beside the west stand's end to the ramp, its upper rows stopping
// short. x, y: from the front of the flight or the landing to its back; z: its two sides
export function cornerStair(ox, oz) {
  const kit = new Kit(), side = (pts, z, t) => { const g = new THREE.ExtrudeGeometry(new THREE.Shape(pts.map((q) => new THREE.Vector2(...q))), { depth: t, bevelEnabled: false }); g.translate(0, 0, z); kit.add(plain, g); };
  const [x0, x1, y0, y1, za, zb] = [233.2, 238.54, 5.305, 7.49, 77.92, 79.3], n = 9, r = (y1 - y0) / n, t = (x1 - x0) / n;
  for (let i = 0; i < n; i++) kit.box(grey, (x0 + i * t + x1) / 2, y0 + r * (i + 0.5) - (i ? 0 : 0.2), (za + zb) / 2, x1 - x0 - i * t, r + (i ? 0 : 0.4), zb - za);
  kit.box(grey, x0 - 0.75, y0 - 0.2, (za + zb) / 2, 1.5, 0.4, zb - za);                                      // (the east aisle's end, level with it)
  for (const z of [za, zb - 0.13]) side([[x0 - 0.05, y0 - 0.3], [x0 - 0.05, y0 + 0.6], [x0 + 0.12, y0 + 0.75], [x1, y1 + 0.85], [x1, y0 - 0.3]], z, 0.13);
  return moved(kit.group('Corner stair'), ox, oz);
}
export function gangway(ox, oz) {
  const kit = new Kit(), [x0, x1, y, za, zb] = [124.5, 114.9, 7.49, 77.8, 80.9], xs = 122.96;
  kit.box(grey, (x0 + x1) / 2, y / 2 - 0.4, (za + zb) / 2, x0 - x1, y + 0.8, zb - za);
  const g = new THREE.ExtrudeGeometry(new THREE.Shape([[x0, y - 0.3], [x0, y + 0.55], [xs, y + 0.55], [x1, y + 0.55 + (xs - x1) / 0.595 * 0.2745], [x1, y - 0.3]].map((q) => new THREE.Vector2(...q))), { depth: 0.16, bevelEnabled: false });
  g.translate(0, 0, zb - 0.08); kit.add(stone, g);                                                          // (the rows' end, plain)
  return moved(kit.group('Gangway'), ox, oz);
}
const moved = (g, ox, oz) => { g.position.set(-ox, 0, -oz); return g; };
export function goals(x, zs, neck) { const kit = new Kit(); zs.forEach((z, i) => goal(kit, x, z, i ? 1 : -1, neck)); return kit.group('Goalposts'); }

// A fence along points [x, z], its foot on the ground. style: board (upright boards, h high), picket, rail (posts and two rails),
// line (posts, a top rail), wire
export function barrier(pts, ground, { style = 'board', h = 2.4, tone, every } = {}) {
  const kit = new Kit(), mat = tone === 'white' ? paint : tone === 'pale' ? grey : tone === 'iron' ? iron : dark;
  for (let i = 1; i < pts.length; i++) {
    const [ax, az] = pts[i - 1], [bx, bz] = pts[i], L = Math.hypot(bx - ax, bz - az), n = Math.max(1, Math.round(L / (every ?? 2.4)));
    for (let k = 0; k < n; k++) {
      const P = (t) => [ax + (bx - ax) * t, az + (bz - az) * t], [x0, z0] = P(k / n), [x1, z1] = P((k + 1) / n), g0 = ground(x0, z0), g1 = ground(x1, z1), len = Math.hypot(x1 - x0, z1 - z0);
      const M = new THREE.Matrix4().makeRotationY(-Math.atan2(z1 - z0, x1 - x0)).setPosition(x0, 0, z0), tilt = Math.atan2(g1 - g0, len);
      const rail = (y, th, m = mat, hh = th, off = 0) => { const g = new THREE.BoxGeometry(Math.hypot(len, g1 - g0), hh, th); g.rotateZ(tilt); g.translate(len / 2, (g0 + g1) / 2 + y, off); kit.add(m, g, M); };
      const post = (u, y, w) => kit.box(mat, u, (u ? g1 : g0) + y / 2 - 0.15, 0.02, w, y + 0.3, w, M);
      post(0, h + (style === 'board' ? -0.1 : 0), style === 'wire' ? 0.05 : 0.1); if (i === pts.length - 1 && k === n - 1) post(len, h, 0.1);
      if (style === 'board') { for (let u = 0; u < len - 0.01; u += 0.3) { const w = Math.min(0.285, len - u), y = g0 + (g1 - g0) * (u + w / 2) / len, j = ((Math.round(u * 10) * 7 + k * 5) % 5) * 0.012; kit.box(mat, u + w / 2, y + h / 2 - 0.1 + j, -0.05, w, h + 0.2, 0.025, M); } }
      else if (style === 'picket') { for (let u = 0.07; u < len; u += 0.16) kit.box(mat, u, g0 + (g1 - g0) * u / len + h / 2, -0.05, 0.075, h, 0.02, M); rail(h * 0.3, 0.05); rail(h * 0.8, 0.05); }
      else if (style === 'rail') { rail(h - 0.05, 0.1, mat, 0.09); rail(h * 0.5, 0.05, mat, 0.09); }
      else if (style === 'line') rail(h, 0.09, mat, 0.05);
      else { rail(h, 0.035); rail(h / 2, 0.01, wire, h); }
    }
  }
  const out = kit.group('Fence'); out.traverse((o) => { if (o.material === wire) o.castShadow = false; }); return out;
}

// A timber roof over a stand that runs north to south. x0: its field edge, x1: its back edge, z0 < z1; y: its underside at the
// field edge, yb at the back; post: { x, y (their feet), n bays }; boards: how far down the back is boarded
export function timberRoof({ x0, x1, z0, z1, y, yb = y, post, bays, boards = 0, ends = 0 }) {
  const kit = new Kit(), out = Math.sign(x1 - x0), D = Math.abs(x1 - x0), L = z1 - z0, m = (z0 + z1) / 2, at = (x) => y + (yb - y) * (x - x0) / (x1 - x0), a = Math.atan2(yb - y, x1 - x0);
  const plane = (mat, off, th, xa = x0, xb = x1, len = L) => { const g = new THREE.BoxGeometry(Math.hypot(xb - xa, at(xb) - at(xa)), th, len); g.rotateZ(out > 0 ? a : a - Math.PI); g.translate((xa + xb) / 2, (at(xa) + at(xb)) / 2 + off, m); kit.add(mat, g); };
  plane(dark, 0.2, 0.05); plane(tar, 0.26, 0.06, x0 - out * 0.06, x1 + out * 0.06, L + 0.12);
  // (the edge: a pale board at the field and at the ends: 1914, 1922)
  kit.box(paint, x0 - out * 0.05, y + 0.12, m, 0.06, 0.3, L + 0.1);
  for (const s of [-1, 1]) { const g = new THREE.BoxGeometry(D, 0.26, 0.06); g.rotateZ(out > 0 ? a : -Math.PI + a); g.translate((x0 + x1) / 2, (y + yb) / 2 + 0.12, m + s * (L / 2 + 0.04)); kit.add(paint, g); }
  const w = L / bays, py = at(post.x);
  for (let i = 0; i <= bays; i++) {
    const z = z0 + 0.12 + (L - 0.24) * i / bays;
    kit.box(timber, post.x, (py + post.y) / 2, z, 0.24, py - post.y, 0.24);
    // knee braces, bent: along the row and forward under the edge
    const brace = (dx, dz) => { let p = null; for (let k = 0; k <= 5; k++) { const t = k / 5 * Math.PI / 2, q = [post.x + dx * (1 - Math.cos(t)), py - 1.35 + 1.25 * Math.sin(t), z + dz * (1 - Math.cos(t))]; if (p) bar(kit, timber, p, q, 0.11); p = q; } };
    if (i) brace(0, -1.15); if (i < bays) brace(0, 1.15); brace(-out * Math.min(1.1, Math.abs(post.x - x0)), 0);
    bar(kit, timber, [x0, at(x0) + 0.06, z], [x1, at(x1) + 0.06, z], 0.14, 0.18);
    if (i < bays) for (let k = 1; k < 5; k++) { const q = z + w * k / 5; bar(kit, timber, [x0, at(x0) + 0.1, q], [x1, at(x1) + 0.1, q], 0.05, 0.12); }
  }
  kit.box(timber, post.x, py - 0.06, m, 0.2, 0.26, L);
  if (boards) for (let q = z0; q < z1; q += 0.3) kit.box(dark, x1 - out * 0.1, yb - boards / 2 + 0.1, q + 0.15, 0.04, boards, 0.285);
  if (ends) for (const z of [z0, z1]) for (let q = 0; q < D; q += 0.3) { const x = x0 + out * (q + 0.15), low = post.y + (Math.abs(x - x0) - Math.abs(post.x - x0)) * 0.47; if (Math.abs(x - x0) > ends) kit.box(dark, x, (at(x) + low) / 2, z, 0.285, at(x) - low, 0.04); }
  return kit.group('Timber roof');
}

// The front of the first west stand on its street: a brick wall with four arched ways in, their piers banded with stone, and a
// walk behind it level with the top row. deck: that level; top: the wall's; doors: the ways' middles; annex: the low white
// building at the north end, with three small windows (1914)
export function westFront(ox, oz, ground, { x = 109.8, inner = 114, z0 = -31, z1 = 79, deck = 9.35, top = 12.6, doors, annex = false }) {
  const kit = new Kit(), X = (q) => q - ox, Z = (q) => q - oz, st = (q) => ground(X(x - 1.2), Z(q)), T = 0.36;
  const wall = new THREE.Shape(), low = 5; wall.moveTo(Z(z0), low); wall.lineTo(Z(z1), low); wall.lineTo(Z(z1), top); wall.lineTo(Z(z0), top); wall.closePath();
  const hole = (q, w, y0, spring) => { const h = new THREE.Path(), r = w / 2, p = Z(q); h.moveTo(p - r, y0); h.lineTo(p - r, spring); h.absarc(p, spring, r, Math.PI, 0, true); h.lineTo(p + r, y0); h.closePath(); wall.holes.push(h); };
  const slot = (q, y, w = 0.62, h = 0.72) => { const e = new THREE.Path(), p = Z(q); e.moveTo(p - w / 2, y); e.lineTo(p - w / 2, y + h); e.lineTo(p + w / 2, y + h); e.lineTo(p + w / 2, y); e.closePath(); wall.holes.push(e); kit.box(glass, X(x + 0.26), y + h / 2, p, 0.03, h, w); kit.box(stone, X(x - 0.04), y - 0.05, p, 0.2, 0.1, w + 0.2); };
  for (const d of doors) {
    const g = st(d) + 0.1, s = g + 1.75, r = 1.15, p = Z(d); hole(d, 2.3, low + 0.1, s);
    for (const k of [-1, 1]) {
      kit.box(oldBrick, X(x - 0.22), (low + s + 1.7) / 2, p + k * 1.68, 0.86, s + 1.7 - low, 0.86);
      for (let y = g + 0.45; y < s + 1.5; y += 0.62) kit.box(stone, X(x - 0.22), y, p + k * 1.68, 0.92, 0.24, 0.92);
      kit.box(stone, X(x - 0.22), s + 1.76, p + k * 1.68, 1.06, 0.16, 1.06);
    }
    // (the arch's stone ring, and the stepped gable over it)
    const a = new THREE.Shape(); a.absarc(0, 0, r + 0.26, 0, Math.PI, false); a.absarc(0, 0, r, Math.PI, 0, true); a.closePath();
    kit.add(stone, slab(a, 0.2, 14).rotateY(-Math.PI / 2).translate(X(x - 0.02), s, p));
    kit.box(oldBrick, X(x + 0.02), s + 1.62, p, 0.5, 0.7, 2.6); kit.box(stone, X(x + 0.02), s + 2.02, p, 0.62, 0.12, 2.7);
    kit.box(stone, X(x - 0.45), g - 0.08, p, 1.2, 0.2, 2.5);
    // open leaves, folded back inside
    for (const k of [-1, 1]) kit.box(timber, X(x + 0.95), g + 1.1, p + k * 1.1, 1.1, 2.2, 0.06);
  }
  const mids = doors.slice(1).map((d, i) => (d + doors[i]) / 2);
  for (const d of [doors[0] + 5.2, ...mids, doors.at(-1) + 5.4]) if (Math.abs(d) < 200) for (const k of [-1, 0, 1]) slot(d + k * 0.95, Math.max(st(d) + 1.35, top - 2.1) - (top > 12 ? 0 : 0.2));
  kit.add(oldBrick, slab(wall, T, 12).rotateY(-Math.PI / 2).translate(X(x) + T, 0, 0));
  for (let q = z0; q <= z1 + 0.1; q += 5.24) if (!doors.some((d) => Math.abs(d - q) < 2.4)) kit.box(oldBrick, X(x - 0.06), (low + top) / 2, Z(q), 0.2, top - low, 0.5);
  if (top < 12.4) kit.box(stone, X(x + T / 2), top + 0.05, Z((z0 + z1) / 2), T + 0.14, 0.12, z1 - z0 + 0.1);
  // the walk, and the brick that closes its ends
  kit.box(stone, X((x + T + inner) / 2), deck - 0.1, Z((z0 + z1) / 2), inner - x - T - 0.04, 0.2, z1 - z0 - 0.8);
  for (const [q, k] of [[z0, 1], [z1, -1]]) { kit.box(oldBrick, X((x + inner) / 2), (2 + top) / 2, Z(q + k * 0.18), inner - x, top - 2, T); }
  // the south end's pale-framed window (1914)
  kit.box(paint, X(111.6), deck + 1.7, Z(z1 + 0.01), 0.9, 1.2, 0.06); kit.box(glass, X(111.6), deck + 1.7, Z(z1 + 0.03), 0.7, 1, 0.06);
  if (annex) {
    // (its length and height by proportion to the brick front beside it)
    const a0 = z0 - 8.5, g = ground(X(x), Z(a0)), h = 3; kit.box(plaster, X(x + 2.1), g + h / 2 - 0.8, Z(z0 - 4.25), 4.2, h + 1.6, 8.5);
    kit.box(tar, X(x + 2.1), g + h + 0.06, Z(z0 - 4.25), 5, 0.14, 9.1); kit.box(paint, X(x - 0.42), g + h, Z(z0 - 4.25), 0.05, 0.22, 9.1);
    for (const k of [-1, 0, 1]) { kit.box(inside, X(x - 0.005), g + 1.85, Z(z0 - 5.4 + k * 1.3), 0.03, 0.65, 0.65); kit.box(stone, X(x - 0.04), g + 1.48, Z(z0 - 5.4 + k * 1.3), 0.14, 0.08, 0.8); }
    kit.box(dark, X(x + 1.9), g + 1, Z(a0 - 3.2), 3.4, 2.6, 6.4); kit.box(tar, X(x + 1.9), g + 2.36, Z(a0 - 3.2), 3.9, 0.1, 6.8);
  }
  return kit.group('West street front');
}

// The south end of that stand: brick under the raking coping, a broad arched door with white glazed leaves, and the flight up
// the bank beside it with a pipe rail on both sides (photographs of 1914)
export function westEnd(ox, oz, ground, { z = 79, xf = 131.5, tread = 0.762, riser = 0.356, rows = 23, y0 = 1.2 }) {
  const kit = new Kit(), X = (q) => q - ox, zz = z - oz, a = Math.atan2(riser, tread), run = rows * tread, L = Math.hypot(run, rows * riser);
  const end = new THREE.Shape(); end.moveTo(0, -0.4); end.lineTo(0, y0 + 0.25); end.lineTo(-run, y0 + rows * riser + 0.25); end.lineTo(-run, -0.4); end.closePath();
  const door = new THREE.Path(), dx = 116.2 - xf, g = 3.45, r = 1.45; door.moveTo(dx - r, g); door.lineTo(dx - r, g + 2); door.quadraticCurveTo(dx - r * 0.8, g + 2.75, dx, g + 2.85); door.quadraticCurveTo(dx + r * 0.8, g + 2.75, dx + r, g + 2); door.lineTo(dx + r, g); door.closePath(); end.holes.push(door);
  for (const s of [z + 0.02, -31.42]) kit.add(oldBrick, slab(s === z + 0.02 ? end : new THREE.Shape(end.getPoints()), 0.4).translate(X(xf), 0, s - oz));
  for (const s of [zz + 0.22, -31.22 - oz]) kit.box(stone, X(xf - run / 2), y0 + rows * riser / 2 + 0.31, s, L, 0.14, 0.52, null), kit.by.get(stone).at(-1).translate(-X(xf - run / 2), -(y0 + rows * riser / 2 + 0.31), 0).rotateZ(-a).translate(X(xf - run / 2), y0 + rows * riser / 2 + 0.31, 0);
  // the leaves: white frames over dark glass, a panel below
  const D = X(xf + dx); kit.box(inside, D, g + 1.4, zz + 0.26, 2.9, 2.9, 0.04); kit.box(glass, D, g + 1.75, zz + 0.3, 2.8, 2.1, 0.03);
  for (const u of [-1.4, -0.72, 0, 0.72, 1.4]) kit.box(paint, D + u, g + 1.3, zz + 0.33, 0.11, 2.7, 0.07);
  kit.box(stone, D, g - 0.15, zz + 1.3, 3.4, 0.25, 1.9); for (const y of [0.05, 0.75, 1.45, 2.05, 2.45]) kit.box(paint, D, g + y, zz + 0.33, 2.8, 0.09, 0.07); kit.box(paint, D, g + 0.4, zz + 0.32, 2.8, 0.7, 0.06);
  // the flight
  const xa = 114.6, xb = 106.4, n = 24, za = zz + 1.4; let prev = null;
  for (let i = 0; i < n; i++) { const x = xa + (xb - xa) * (i + 0.5) / n, h = Math.max(g, ground(X(x), za)) + 0.12; kit.box(stone, X(x), h - 0.3, za, Math.abs(xb - xa) / n + 0.03, 0.75, 1.7); if (i % 4 === 0) { for (const s of [-0.85, 0.85]) { kit.box(iron, X(x), h + 0.5, za + s, 0.05, 1, 0.05); if (prev) { bar(kit, iron, [prev[0], prev[1] + 1, za + s], [X(x), h + 1, za + s], 0.045); bar(kit, iron, [prev[0], prev[1] + 0.52, za + s], [X(x), h + 0.52, za + s], 0.035); } } prev = [X(x), h]; } }
  return kit.group('West stand, south end');
}

// the hut on the west roof (1920-24): boarded, open to the field over a low front, under a wide hipped roof. +z to the field
export function hipHut(len, h, d) {
  const kit = new Kit();
  kit.box(timber, 0, h * 0.22, d / 2 - 0.05, len, h * 0.44, 0.08); kit.box(timber, 0, h / 2, -d / 2 + 0.05, len, h, 0.08); for (const s of [-1, 1]) kit.box(timber, s * (len / 2 - 0.04), h / 2, 0, 0.08, h, d);
  for (let i = 0; i <= 4; i++) kit.box(paint, (i / 4 - 0.5) * (len - 0.1), h / 2, d / 2 - 0.05, 0.1, h, 0.1); kit.box(paint, 0, h * 0.45, d / 2, len, 0.08, 0.16); kit.box(inside, 0, h / 2, 0, len - 0.3, h - 0.2, 0.05);
  const w = len / 2 + 0.75, q = d / 2 + 0.75, k = 1.15, r = w - q, P = [[-w, h, q], [w, h, q], [w, h, -q], [-w, h, -q], [-r, h + k, 0], [r, h + k, 0]], f = [[0, 1, 5], [0, 5, 4], [2, 3, 4], [2, 4, 5], [1, 2, 5], [3, 0, 4], [0, 2, 1], [0, 3, 2]], g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(f.flat().flatMap((i) => P[i]), 3)); g.computeVertexNormals(); kit.add(shingle, g);
  for (const s of [-1, 1]) { kit.box(paint, 0, h - 0.02, s * q, w * 2, 0.14, 0.05); kit.box(paint, s * w, h - 0.02, 0, 0.05, 0.14, q * 2); }
  return kit.group('Press hut');
}

// the press box on the east stand (photographs of 1926, 1930 and 1933): a plain front on the top rows, a band of openings in four
// lights under the eave, a shingled roof with its ridge along the stand, a boarded window in each gable. +z to the field, y 0 its foot
export function gableBox(len, d, eave, ridge) {
  const kit = new Kit(), z = d / 2, open = 1.2, low = eave - open - 0.15, T = 0.14;
  const end = new THREE.Shape(); end.moveTo(-z, -1.4); end.lineTo(z, -1.4); end.lineTo(z, eave); end.lineTo(0, ridge - 0.12); end.lineTo(-z, eave); end.closePath();
  const w = new THREE.Path(); w.moveTo(-1.55, low - 0.15); w.lineTo(-1.55, eave - 0.2); w.lineTo(1.55, eave - 0.2); w.lineTo(1.55, low - 0.15); w.closePath(); end.holes.push(w);
  for (const s of [-1, 1]) { kit.add(grey, slab(end, T).rotateY(-Math.PI / 2).translate(s * (len / 2) + (s > 0 ? 0 : T), 0, 0)); kit.box(timber, s * (len / 2 - 0.12), (low + eave) / 2 - 0.17, 0, 0.05, open, 3.1); for (let u = -1.4; u < 1.5; u += 0.31) kit.box(timber, s * (len / 2 - 0.08), (low + eave) / 2 - 0.17, u, 0.05, open, 0.26); }
  kit.box(paint, 0, (low - 1.4) / 2, z - T / 2, len, low + 1.4, T); kit.box(paint, 0, low + 0.03, z + 0.02, len + 0.1, 0.1, 0.3); kit.box(grey, 0, eave - 0.07, z - T / 2, len, 0.18, T);
  kit.box(grey, 0, (eave - 1.4) / 2, -z + T / 2, len, eave + 1.4, T); kit.box(inside, 0, low + 0.5, z - 1.6, len - 0.3, open + 1, 0.05); kit.box(timber, 0, low - 0.1, z - 0.9, len - 0.3, 0.08, 1.4);
  for (let i = 0; i <= 4; i++) kit.box(grey, (i / 4 - 0.5) * (len - 0.14), low + open / 2, z - T / 2, 0.16, open + 0.1, T);
  for (let i = 0; i < 12; i++) if (i % 3) kit.box(paint, (i / 12 - 0.5) * (len - 0.14), low + open / 2, z - T / 2, 0.05, open, 0.05);
  const over = 0.85, a = Math.atan2(ridge - eave, z), L = Math.hypot(ridge - eave, z) + over;
  for (const s of [-1, 1]) {
    const g = new THREE.BoxGeometry(len + 1.2, 0.09, L); g.translate(0, 0, L / 2); g.rotateX(a); if (s < 0) g.rotateY(Math.PI); g.translate(0, ridge, 0); kit.add(shingle, g);
    for (let k = 1; k < 14; k++) { const q = new THREE.BoxGeometry(len + 1.24, 0.03, 0.03); q.translate(0, 0.055, L * k / 14); q.rotateX(a); if (s < 0) q.rotateY(Math.PI); q.translate(0, ridge, 0); kit.add(shingle, q); }
    for (let i = 0; i <= 14; i++) { const q = new THREE.BoxGeometry(0.06, 0.12, over + 0.3); q.translate(0, -0.1, L - over / 2 - 0.15); q.rotateX(a); if (s < 0) q.rotateY(Math.PI); q.translate((i / 14 - 0.5) * (len + 0.9), ridge, 0); kit.add(timber, q); }
  }
  kit.box(shingle, 0, ridge + 0.05, 0, len + 1.2, 0.08, 0.3);
  return kit.group('Press box');
}

// a board on posts ruled into a grid, no words on it: the score by quarters, the line-ups (1921; dark in 1934-36). +z its front
export function gridBoard(w, h, top, black) {
  const kit = new Kit(), body = black ? dark : paint, line = black ? grey : dark, y = top - h / 2;
  kit.box(body, 0, y, 0, w, h, 0.08); for (const s of [-1, 1]) kit.box(timber, s * (w / 2 - 0.4), (top - 0.3) / 2, -0.12, 0.16, top - 0.3, 0.16);
  const n = Math.round(w / 0.9), m = Math.round(h / 0.6); for (let i = 0; i <= n; i++) kit.box(line, (i / n - 0.5) * w, y, 0.05, 0.035, h, 0.03); for (let j = 0; j <= m; j++) kit.box(line, 0, top - h * j / m, 0.05, w, 0.035, 0.03);
  return kit.group('Scoreboard');
}

// The two broadcasters' boxes on the west rim, 1939-46: white boards upright below, over them a band open between `n` pairs of posts, and a
// thin pale roof that comes out all round (photographs of 1941). The front toward +z
export function radioBox(len, h, w, n) {
  const kit = new Kit(), sill = h * 0.46, z = w / 2;
  kit.box(paint, 0, sill / 2, z, len, sill, 0.08); kit.box(paint, 0, h / 2, -z, len, h, 0.08); for (const s of [-1, 1]) kit.box(paint, s * len / 2, h / 2, 0, 0.08, h, w);
  for (let q = -len / 2 + 0.3; q < len / 2 - 0.1; q += 0.3) kit.box(grey, q, sill / 2, z + 0.05, 0.03, sill, 0.02);
  kit.box(dark, 0, (sill + h) / 2, -z + 0.06, len - 0.1, h - sill, 0.03); kit.box(dark, 0, 0.06, 0, len - 0.1, 0.1, w - 0.1);
  kit.box(paint, 0, sill, z + 0.03, len + 0.1, 0.07, 0.24); kit.box(paint, 0, h - 0.13, z, len, 0.26, 0.1);
  for (let i = 0; i <= n; i++) kit.box(paint, (i / n - 0.5) * (len - 0.12), h / 2, z, 0.14, h, 0.12);
  kit.box(paint, 0, h + 0.07, 0, len + 1, 0.12, w + 1); kit.box(tar, 0, h + 0.14, 0, len + 0.9, 0.03, w + 0.9);
  return kit.group('Broadcasting box');
}

// Under the gallery between them: a white boarded room before each arched way, a doorway in its middle, and dark boards behind the top row
export function rimRooms(ox, oz, { doors, z: [z0, z1] }, x = 113.2, y = 9.35, top = 13) {
  const kit = new Kit(), X = (q) => q - ox, Z = (q) => q - oz, h = top - y, W = 4.7, D = 1.7;
  kit.box(dark, X(110.1), (11.3 + top) / 2, Z((z0 + z1) / 2), 0.06, top - 11.3, z1 - z0);
  for (const d of doors) {
    for (const s of [-1, 1]) { const w = (W - D) / 2; kit.box(paint, X(x), y + h / 2, Z(d) + s * (D + w) / 2, 0.08, h, w); kit.box(paint, X(x - 1.5), y + h / 2, Z(d) + s * W / 2, 3, h, 0.08); kit.box(grey, X(x + 0.05), y + 2.35, Z(d) + s * (D + w) / 2, 0.02, 0.05, w); }
    kit.box(paint, X(x), top - 0.35, Z(d), 0.08, 0.7, D); for (const s of [-1, 1]) kit.box(grey, X(x + 0.05), y + (h - 0.7) / 2, Z(d) + s * D / 2, 0.04, h - 0.7, 0.1);
  }
  return kit.group('Rooms under the gallery');
}

// The frame gymnasium of 1925, burned about 1930: a gabled nave with a row of small windows over two lean-to aisles, dark boards edged in white,
// a door between two windows in the south end
export function frameGym(x0, z0, x1, z1, ground, { nave = 20, aisle = 4.2, eave = 7.8, ridge = 11 } = {}) {
  const kit = new Kit(), xm = (x0 + x1) / 2, zm = (z0 + z1) / 2, L = z1 - z0, H = (x1 - x0) / 2, n = nave / 2;
  const g = ground(xm, z1), foot = Math.min(...[x0, x1].flatMap((x) => [z0, z1].map((z) => ground(x, z)))) - 0.4 - g;
  const e = new THREE.Shape(); [[-H, foot], [H, foot], [H, aisle], [n, aisle + 0.9], [n, eave], [0, ridge], [-n, eave], [-n, aisle + 0.9], [-H, aisle]].forEach(([x, y], i) => (i ? e.lineTo(x, y) : e.moveTo(x, y)));
  for (const z of [z0, z1 - 0.2]) kit.add(timber, slab(e, 0.2, 1).translate(xm, g, z));
  for (const s of [-1, 1]) {
    kit.box(timber, xm + s * (H - 0.1), g + (foot + aisle) / 2, zm, 0.2, aisle - foot, L); kit.box(timber, xm + s * (n - 0.1), g + (aisle + eave) / 2, zm, 0.2, eave - aisle, L);
    const roof = (mat, a, b, o) => bar(kit, mat, [xm + s * a[0], g + a[1] + o, zm], [xm + s * b[0], g + b[1] + o, zm], 0.14, L + 0.8);
    roof(tar, [0, ridge], [n + 0.5, eave - 0.16], 0.1); roof(tar, [n, aisle + 0.9], [H + 0.4, aisle - 0.05], 0.1);
    for (const z of [z0 - 0.42, z1 + 0.42]) { bar(kit, paint, [xm, g + ridge, z], [xm + s * (n + 0.5), g + eave - 0.16, z], 0.3, 0.06); bar(kit, paint, [xm + s * n, g + aisle + 0.9, z], [xm + s * (H + 0.4), g + aisle - 0.05, z], 0.3, 0.06); }
    for (const z of [z0, z1]) for (const [x, a, b] of [[H, foot, aisle], [n, aisle + 0.9, eave]]) kit.box(paint, xm + s * x, g + (a + b) / 2, z, 0.26, b - a, 0.26);
    for (let i = 0; i < 12; i++) { const z = z0 + L * (i + 0.5) / 12; kit.box(paint, xm + s * n, g + eave - 1, z, 0.1, 1.1, 1.9); kit.box(glass, xm + s * (n + 0.04), g + eave - 1, z, 0.06, 0.8, 1.6); }
    kit.box(paint, xm + s * 3.4, g + 2.5, z1 + 0.04, 1.3, 3, 0.08); kit.box(glass, xm + s * 3.4, g + 2.5, z1 + 0.08, 0.8, 2.5, 0.06);
  }
  kit.box(paint, xm, g + 1.6, z1 + 0.04, 2.8, 3.2, 0.08); kit.box(inside, xm, g + 1.4, z1 + 0.08, 2.1, 2.7, 0.06);
  return kit.group('Frame gymnasium');
}
