// The concourses: what one walks past, under and behind the stands. Sources, sizes and what is not known:
// evidence/grant-field/concourse.md. Heights over the field; ground(x, z) is the terrain's.
import * as THREE from 'three';
import { finish } from './grantFinish.js';
import { bond } from '../../shared/render/brick.js';
export { bond };

// (the coping's: the stands' concrete, greyer than the stucco under it: 1961 from above)
const coping = finish(new THREE.MeshStandardMaterial({ color: 0xbdb6a4, roughness: 0.94 }), false, 0.32, false);
export const stucco = finish(new THREE.MeshStandardMaterial({ color: 0xe2dbc9, roughness: 0.94 }), false, 0.32, false);
const bare = finish(new THREE.MeshStandardMaterial({ color: 0x9d998e, roughness: 0.92 }), false, 0.42);     // (streaked grey: the prints of 1966-67)
const white = finish(new THREE.MeshStandardMaterial({ color: 0xd3d6d6, roughness: 0.7 }), false, 0.18);      // (painted by 2020)
export const iron = new THREE.MeshStandardMaterial({ color: 0x23262a, roughness: 0.6, metalness: 0.4 });
export const louvre = new THREE.MeshStandardMaterial({ color: 0xc9cccb, roughness: 0.6 });
export const inside = new THREE.MeshStandardMaterial({ color: 0x2c2b29, roughness: 1 });

// boxes and other solids into one mesh a material
export class Kit {
  constructor() { this.by = new Map(); }
  add(mat, g, m) { g = g.index ? g.toNonIndexed() : g; if (m) g.applyMatrix4(m); if (!this.by.has(mat)) this.by.set(mat, []); this.by.get(mat).push(g); return this; }
  box(mat, x, y, z, w, h, d, m, rx = 0) { const g = new THREE.BoxGeometry(w, h, d); if (rx) g.rotateX(rx); g.translate(x, y, z); return this.add(mat, g, m); }
  group(name) {
    const out = new THREE.Group(); out.name = name;
    for (const [mat, list] of this.by) {
      const g = new THREE.BufferGeometry();
      for (const k of ['position', 'normal']) { const a = new Float32Array(list.reduce((q, p) => q + p.attributes[k].array.length, 0)); let w = 0; for (const p of list) { a.set(p.attributes[k].array, w); w += p.attributes[k].array.length; } g.setAttribute(k, new THREE.BufferAttribute(a, 3)); }
      const mesh = new THREE.Mesh(g, mat); mesh.name = name; mesh.castShadow = mesh.receiveShadow = true; out.add(mesh);
    }
    return out;
  }
}
export const lengths = (pts) => { const d = [0]; for (let i = 1; i < pts.length; i++) d.push(d[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1])); return d; };
export const pointAt = (pts, d, s) => { let i = 1; while (i < d.length - 1 && d[i] < s) i++; const k = (s - d[i - 1]) / (d[i] - d[i - 1] || 1); return [pts[i - 1][0] + (pts[i][0] - pts[i - 1][0]) * k, pts[i - 1][1] + (pts[i][1] - pts[i - 1][1]) * k]; };
// axes at a, u toward b, +z to the side away from `c`
export function frameOf(a, b, c) {
  const L = Math.hypot(b[0] - a[0], b[1] - a[1]), t = [(b[0] - a[0]) / L, (b[1] - a[1]) / L]; let n = [-t[1], t[0]];
  if (n[0] * (a[0] - c[0]) + n[1] * (a[1] - c[1]) < 0) n = [-n[0], -n[1]];
  return { L, n, m: new THREE.Matrix4().makeBasis(new THREE.Vector3(t[0], 0, t[1]), new THREE.Vector3(0, 1, 0), new THREE.Vector3(n[0], 0, n[1])).setPosition(a[0], 0, a[1]), flip: t[0] * n[1] - t[1] * n[0] < 0 };
}
// (a frame of the other hand turns the faces inside out: put them back)
export const seat = (g, f) => { g = g.index ? g.toNonIndexed() : g; g.applyMatrix4(f.m); if (f.flip) for (const k of ['position', 'normal']) { const a = g.attributes[k]; for (let i = 0; i < a.count; i += 3) { const p = [a.getX(i + 1), a.getY(i + 1), a.getZ(i + 1)]; a.setXYZ(i + 1, a.getX(i + 2), a.getY(i + 2), a.getZ(i + 2)); a.setXYZ(i + 2, ...p); } } return g; };
export const slab = (sh, depth, seg = 10) => new THREE.ExtrudeGeometry(sh, { depth, bevelEnabled: false, curveSegments: seg });
function shield(w, h) {
  const s = new THREE.Shape(); s.moveTo(-w / 2, h / 2); s.lineTo(w / 2, h / 2); s.quadraticCurveTo(w / 2, -h / 4, 0, -h / 2); s.quadraticCurveTo(-w / 2, -h / 4, -w / 2, h / 2);
  return s;
}
// a shield between two swags, on a face at depth z
function relief(kit, f, x, y, z) {
  kit.add(stucco, seat(slab(shield(0.62, 0.95), 0.1, 5).translate(x, y, z), f));
  for (const s of [-1, 1]) { const g = new THREE.TorusGeometry(0.52, 0.075, 5, 8, Math.PI * 0.62); g.rotateZ(s > 0 ? Math.PI * 1.06 : Math.PI * 1.32); g.translate(x + s * 0.62, y + 0.42, z + 0.03); kit.add(stucco, seat(g, f)); }
}

// A board with lettering, lit by the day: white capitals on black
export function board(text, w, h, vertical = false) {
  const g = new THREE.Group(), body = new THREE.Mesh(new THREE.BoxGeometry(w, h, 0.05), iron); body.castShadow = true; g.add(body); g.name = 'Sign ' + text;
  if (typeof document === 'undefined') return g;
  const c = document.createElement('canvas'), H = 128; c.height = vertical ? Math.round(H * h / w) : H; c.width = vertical ? H : Math.round(H * w / h);
  const q = c.getContext('2d'); q.fillStyle = '#17181a'; q.fillRect(0, 0, c.width, c.height); q.strokeStyle = '#dedbd0'; q.lineWidth = 3; q.strokeRect(5, 5, c.width - 10, c.height - 10);
  q.fillStyle = '#ece9de'; q.textAlign = 'center'; q.textBaseline = 'middle';
  if (vertical) { const n = text.length, s = c.height / (n + 0.8); q.font = `bold ${s * 0.86}px Arial, sans-serif`; [...text].forEach((t, i) => q.fillText(t, c.width / 2, s * (i + 0.95))); }
  else { q.font = `bold ${H * 0.62}px Arial, sans-serif`; q.fillText(text, c.width / 2, H * 0.54, c.width * 0.9); }
  const map = new THREE.CanvasTexture(c); map.colorSpace = THREE.SRGBColorSpace; map.anisotropy = 4;
  const mat = new THREE.MeshStandardMaterial({ map, roughness: 0.7 });
  for (const s of [1, -1]) { const p = new THREE.Mesh(new THREE.PlaneGeometry(w, h), mat); p.position.z = s * 0.03; if (s < 0) p.rotation.y = Math.PI; g.add(p); }
  return g;
}

// The arcade of 1924-25 on the street. The crowns run level, `under` below the coping, and the pavement climbs
// past them, so the arches are 7 m high at one end and 4 m at the other. o: { bay, w, under, start: plain wall before the first bay,
// rest: plain wall where the bays do not fill the length, raised: the bays with a stepped parapet and a shield, blind: closed bays,
// tall: the coping stands higher beyond that x, rail, fence: across the arches' feet }
export function streetArcade(pts, c, ground, top, o) {
  if (o.rest && pts[0][1] < pts.at(-1)[1]) pts = pts.slice().reverse();      // (a straight one is counted from its south end)
  const kit = new Kit(), D = 0.5, d = lengths(pts), len = d.at(-1), from = o.start ?? 0, n = Math.floor((len - from) / o.bay + 0.02), step = o.rest ? o.bay : len / n;
  const wall = (s0, s1, i) => {
    const a = pointAt(pts, d, s0), b = pointAt(pts, d, s1), f = frameOf(a, b, c), L = f.L, m = L / 2;
    const out = (p) => { let h = -9; for (let k = 0; k < 7; k++) h = Math.max(h, ground(p[0] + f.n[0] * k, p[1] + f.n[1] * k)); return h; };
    const ga = out(a), gb = out(b), gm = (ga + gb) / 2, foot = Math.min(ga, gb) - 0.6, up = o.raised?.includes(i), r = (up ? o.wRaised ?? o.w : o.w) / 2, crown = top - o.under, spring = crown - r, T = top + (up ? 0.3 : o.tall && (a[0] + b[0]) / 2 > o.tall ? 0.4 : 0);
    const sh = new THREE.Shape(), arch = i !== null && !o.blind?.includes(i) && crown > gm + 1.2;
    sh.moveTo(0, foot);
    if (arch) {
      const low = Math.max(spring, foot + 0.05), half = spring > foot ? r : Math.sqrt(Math.max(0.1, r * r - (low - spring) ** 2)), a0 = Math.asin(Math.min(1, Math.max(0, (low - spring) / r)));
      sh.lineTo(m - half, foot); sh.lineTo(m - half, low); sh.absarc(m, spring, r, Math.PI - a0, a0, true); sh.lineTo(m + half, foot);
    }
    sh.lineTo(L, foot); sh.lineTo(L, T); sh.lineTo(0, T); sh.closePath();
    kit.add(stucco, seat(slab(sh, D), f));
    kit.add(coping, seat(new THREE.BoxGeometry(L + 0.06, 0.16, D + 0.18).translate(m, T + 0.08, D / 2), f));
    if (up) {
      kit.add(coping, seat(new THREE.BoxGeometry(L * 0.84, 0.3, D + 0.12).translate(m, T + 0.3, D / 2), f));
      for (const s of [-1, 1]) kit.add(stucco, seat(new THREE.BoxGeometry(0.42, T - foot, 0.12).translate(m + s * (L / 2 - 0.24), (T + foot) / 2, D + 0.05), f));
      relief(kit, f, m, top - 0.62, D);
    }
    // (and to the ground where the stand's back steps with its rows)
    if (arch && o.rail) kit.add(inside, seat(new THREE.BoxGeometry(L, T - foot - 0.3, 0.08).translate(m, (T + foot) / 2 - 0.1, 0.05), f));
    // (two pipes across, on posts: 1926, 1931)
    if (arch && o.rail) { const y = Math.max(gm, foot + 0.6); for (const q of [0.5, 1]) kit.add(iron, seat(new THREE.BoxGeometry(r * 2, 0.045, 0.045).translate(m, y + q, 0.24), f)); for (const u of [-r + 0.1, 0, r - 0.1]) kit.add(iron, seat(new THREE.BoxGeometry(0.05, 1.1, 0.05).translate(m + u, y + 0.5, 0.24), f)); }
    if (arch && o.fence) {
      // iron pickets about 2 m high across the foot
      const y = gm - 0.05, h = Math.min(2, crown - gm - 0.5);
      for (let u = -r + 0.1; u < r; u += 0.17) kit.add(iron, seat(new THREE.BoxGeometry(0.022, h, 0.022).translate(m + u, y + h / 2, 0.2), f));
      for (const q of [0.18, h - 0.16]) kit.add(iron, seat(new THREE.BoxGeometry(r * 2, 0.05, 0.05).translate(m, y + q, 0.2), f));
    }
  };
  if (from) wall(0, from, null);
  for (let i = 0; i < n; i++) wall(from + i * step, Math.min(len, from + (i + 1) * step), i);
  if (len - from - n * step > 0.3) wall(from + n * step, len, null);
  return kit.group('Street arcade');
}

// Behind the west stand of 1947: a row of flat-oval columns, white louvres in every bay, and over them the walk,
// hung out over the drive on tapered beams behind a solid parapet with one pipe rail.
// a, b: the ends of the column line; y: the walk; over: how far it hangs out; painted: white, as in 2020
export function openBack(a, b, c, ground, y, { bay = 4.8, over = 2.4, painted = false } = {}) {
  const kit = new Kit(), f = frameOf(a, b, c), n = Math.round(f.L / bay), w = f.L / n, conc = painted ? white : bare, soffit = y - 0.3;
  const OUT = 0.62;      // (the row stands clear of the dark behind it)
  const put = (mat, g) => kit.add(mat, seat(g.translate(0, 0, OUT), f)), at = (u, o) => ground(a[0] + (b[0] - a[0]) * u / f.L + f.n[0] * o, a[1] + (b[1] - a[1]) * u / f.L + f.n[1] * o);
  const oval = new THREE.Shape(); oval.moveTo(-0.42, -0.2); oval.absarc(0, -0.2, 0.42, Math.PI, 0, false); oval.lineTo(0.42, 0.2); oval.absarc(0, 0.2, 0.42, 0, Math.PI, false); oval.closePath();
  const beam = new THREE.Shape(); beam.moveTo(-0.4, soffit); beam.lineTo(over - 0.2, soffit); beam.lineTo(over - 0.2, soffit - 0.22); beam.lineTo(0.5, soffit - 0.75); beam.lineTo(-0.4, soffit - 0.75); beam.closePath();
  for (let i = 0; i <= n; i++) {
    const u = i * w, g = at(u, 0) - 0.5;
    put(conc, slab(oval, soffit - g, 8).rotateX(-Math.PI / 2).translate(u, g, 0));
    put(conc, slab(beam, 0.4).rotateY(-Math.PI / 2).translate(u + 0.2, 0, 0));
    if (i === n) continue;
    const g1 = Math.max(at(u, 0), at(u + w, 0)), y0 = g1 + 0.22, y1 = soffit - 0.12, m = u + w / 2;
    put(conc, new THREE.BoxGeometry(w - 0.8, 0.7, 0.22).translate(m, g1 - 0.13, -0.28));           // (a low kerb)
    for (let k = 0; k <= 4; k++) put(louvre, new THREE.BoxGeometry(0.07, y1 - y0, 0.1).translate(u + 0.42 + (w - 0.84) * k / 4, (y0 + y1) / 2, -0.34));
    for (let q = y0 + 0.1; q < y1; q += 0.2) put(louvre, new THREE.BoxGeometry(w - 0.84, 0.095, 0.022).rotateX(0.5).translate(m, q, -0.28));
    // an enamel shade every other bay
    if (i % 2 === 0) { put(iron, new THREE.CylinderGeometry(0.012, 0.012, 0.35, 5).translate(m, soffit - 0.17, over * 0.55)); put(painted ? white : louvre, new THREE.CylinderGeometry(0.07, 0.23, 0.17, 12).translate(m, soffit - 0.42, over * 0.55)); }
  }
  put(conc, new THREE.BoxGeometry(f.L + 0.8, 0.3, over + 0.6).translate(f.L / 2, y - 0.15, over / 2 - 0.3));
  put(conc, new THREE.BoxGeometry(f.L + 0.8, 1.95, 0.2).translate(f.L / 2, y + 0.1, over - 0.1));
  put(louvre, new THREE.CylinderGeometry(0.035, 0.035, f.L + 0.8, 6).rotateZ(Math.PI / 2).translate(f.L / 2, y + 1.24, over - 0.1));
  return kit.group('West concourse');
}

// A hairpin ramp of 1947: from the walk down one lane to a half-round landing on a single column, and back beside a
// thick middle wall down to the ground. +z runs from the stand to the landing; side: which x the upper lane is on
export function hairpin(w, len, y, gLand, gFoot, { side = 1, painted = false } = {}) {
  const kit = new Kit(), conc = painted ? white : bare, r = w / 2, run = len - r, land = Math.min(y - 0.6, gLand + 3.1), lane = r - 0.12, P = 1.05, T = 0.3;
  const flight = (x, ya, yb) => {          // from z 0 (height ya) to z run (yb)
    const a = Math.atan2(ya - yb, run), L = Math.hypot(run, ya - yb), m = (ya + yb) / 2, out = x + Math.sign(x) * (lane / 2 - 0.1);
    kit.box(conc, x, m - T / 2, run / 2, lane, T, L, null, a);
    kit.box(conc, out, m + (P - 0.85) / 2, run / 2, 0.2, P + 0.85, L, null, a);
    kit.box(louvre, out, m + P + 0.17, run / 2, 0.06, 0.06, L, null, a);
  };
  flight(side * r / 2, y, land); flight(-side * r / 2, gFoot + 0.12, land);
  const mid = new THREE.Shape(); mid.moveTo(0, Math.min(gFoot, gLand) - 0.4); mid.lineTo(run, gLand - 0.4 < land - 1 ? land - 0.5 : gLand); mid.lineTo(run, land + P); mid.lineTo(0, y + P); mid.closePath();
  kit.add(conc, slab(mid, 0.36).rotateY(-Math.PI / 2).translate(0.18, 0, 0));
  // the landing: a half round, its parapet, the beams that fan under it, the column
  const half = new THREE.Shape(); half.absarc(0, 0, r, 0, Math.PI, false); half.closePath();
  kit.add(conc, slab(half, T, 20).rotateX(Math.PI / 2).translate(0, land, run));
  for (let k = 0; k < 18; k++) { const t = Math.PI * (k + 0.5) / 18, m = new THREE.Matrix4().makeRotationY(Math.PI / 2 - t).setPosition(Math.cos(t) * (r - 0.1), 0, run + Math.sin(t) * (r - 0.1)); kit.box(conc, 0, land + (P - 0.85) / 2, 0, r * Math.PI / 18 + 0.06, P + 0.85, 0.2, m); kit.box(louvre, 0, land + P + 0.17, 0, r * Math.PI / 18 + 0.03, 0.06, 0.06, m); }
  for (let k = 0; k <= 6; k++) { const t = Math.PI * k / 6, m = new THREE.Matrix4().makeRotationY(Math.PI / 2 - t).setPosition(0, 0, run + 0.5); kit.box(conc, 0, land - T - 0.2, r / 2 - 0.2, 0.28, 0.45, r - 0.6, m); }
  kit.add(conc, new THREE.CylinderGeometry(0.58, 0.58, land - T - gLand + 0.5, 20).translate(0, (land - T + gLand - 0.5) / 2, run + 0.7));
  return kit.group('Hairpin ramp');
}

// a bank of grass from a wall's foot out to where the ground is reached. edges: the lines it stops at, [a, b, d] for a x + b z < d. Its
// height is a mean of the foot's and of the ground's along each line, each by its nearness, so it has no crease; it is laid on a grid whose
// points past a line go under the ground (the edge is then where the two meet, and clean), and those behind the wall are brought to it.
// (Until 28 December 2026 it was a fan of rays: they crossed in the hollows and left folds and a sawn edge.)
export function lawnOutside(pts, c, ground, foot, edges, step = 1.5) {
  const E = edges.map(([a, b, d]) => { const l = Math.hypot(a, b); return [a / l, b / l, d / l]; }), low = pts[0][1] > pts.at(-1)[1] ? 0 : pts.length - 1, end = pts.at(low ? 0 : -1), q = pts.at(low ? 1 : -2), tip = pts[low];
  // (it ends straight down the map from the wall's lower end, and square to the wall at the other)
  const l = Math.hypot(end[0] - q[0], end[1] - q[1]) || 1, sx = Math.sign(end[0] - tip[0]) || 1, sides = [[-sx, 0, -sx * tip[0]], [(end[0] - q[0]) / l, (end[1] - q[1]) / l, ((end[0] - q[0]) * end[0] + (end[1] - q[1]) * end[1]) / l]];
  const wall = (x, z) => {                  // the nearest point of the wall, and how far outside it (x, z) is
    let best = [1e9];
    for (let i = 1; i < pts.length; i++) {
      const [ax, az] = pts[i - 1], ex = pts[i][0] - ax, ez = pts[i][1] - az, L = ex * ex + ez * ez; if (L < 1e-6) continue;
      const t = Math.max(0, Math.min(1, ((x - ax) * ex + (z - az) * ez) / L)), wx = ax + ex * t, wz = az + ez * t, d = Math.hypot(x - wx, z - wz);
      if (d < best[0] - 1e-6) { let nx = ez, nz = -ex; if (nx * (wx - c[0]) + nz * (wz - c[1]) < 0) { nx = -nx; nz = -nz; } best = [d, wx, wz, nx * (x - wx) + nz * (z - wz) < 0 ? -1 : 1]; }
    }
    return best;
  };
  const xs = pts.map((p) => p[0]), zs = pts.map((p) => p[1]), x0 = Math.min(...xs) - 34, z0 = Math.min(...zs) - 2 * step, nx = Math.ceil((Math.max(...xs) + 34 - x0) / step), nz = Math.ceil((Math.max(...zs) + 34 - z0) / step);
  const at = new Int32Array((nx + 1) * (nz + 1)).fill(-1), pos = [], idx = [], on = [];
  for (let j = 0; j <= nz; j++) for (let i = 0; i <= nx; i++) {
    let x = x0 + i * step, z = z0 + j * step, out = false;
    for (const [a, b, d] of sides) { const o = a * x + b * z - d; if (o > 1.5 * step) out = true; else if (o > 0) { x -= a * o; z -= b * o; } }
    if (out) continue;
    const past = Math.max(...E.map(([a, b, d]) => a * x + b * z - d)); if (past > 1.5 * step) continue;
    let [dw, wx, wz, side] = wall(x, z), k = 0; if (side < 0) { if (dw > 1.5 * step) continue; x = wx; z = wz; dw = 0; k = 1; }
    let y;
    if (past >= 0) { y = ground(x, z) - 0.02 - 0.25 * past; k = 2; }
    else { let w = 1 / (dw * dw + 0.02), s = foot * w; for (const [a, b, d] of E) { const o = d - a * x - b * z, v = 1 / (o * o + 0.02); s += v * ground(x + a * o, z + b * o); w += v; } y = Math.max(s / w, ground(x, z) + 0.05 * Math.min(1, -past)); }
    at[j * (nx + 1) + i] = pos.length / 3; pos.push(x, y, z); on.push(k);
  }
  for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) {
    const a = at[j * (nx + 1) + i], b = at[j * (nx + 1) + i + 1], d = at[(j + 1) * (nx + 1) + i], e = at[(j + 1) * (nx + 1) + i + 1];
    for (const t of (i + j) % 2 ? [[a, d, b], [b, d, e]] : [[a, d, e], [a, e, b]]) if (t.every((v) => v >= 0) && !t.every((v) => on[v])) idx.push(...t);
  }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals();
  return g;
}

export const pier = finish(new THREE.MeshStandardMaterial({ color: 0xbdb4ab, roughness: 0.9 }), false, 0.3);
export const brick = bond(new THREE.MeshStandardMaterial({ color: 0x7a5244, roughness: 0.92 }));
export const glass = new THREE.MeshStandardMaterial({ color: 0x1b242b, roughness: 0.12, metalness: 0.5 });
export const paint = finish(new THREE.MeshStandardMaterial({ color: 0xe9e9e6, roughness: 0.55 }), false, 0.14, false);
const cloth = new THREE.MeshStandardMaterial({ color: 0xded4c1, roughness: 0.9, side: THREE.DoubleSide });
export const lightBlock = finish(new THREE.MeshStandardMaterial({ color: 0xb3a69f, roughness: 0.95 }), false, 0.2, false), darkBlock = finish(new THREE.MeshStandardMaterial({ color: 0x847469, roughness: 0.95 }), false, 0.2, false);

// The front on Techwood Drive since the works of 1992: brick and pale piers under a white steel gallery hung over the
// pavement, 23 bays of 4.93 m with both ends cut at 45 degrees (measured on the aerial of 2018); its look from the photograph of 14
// March 2013. x, z in the map's frame less the origin; the Beech gate's three arches are in it
export function techwoodFront(ox, oz, ground, { z0 = -41.7, bays = 23, bay = 4.93, x = 247.7, out = 251.7, under = 9.7, only = null } = {}) {
  const kit = new Kit(), X = x - ox, O = out - ox, Z = (i) => z0 + i * bay - oz, B = (mat, x0, y0, za, x1, y1, zb) => kit.box(mat, (x0 + x1) / 2, (y0 + y1) / 2, (za + zb) / 2, Math.abs(x1 - x0), Math.abs(y1 - y0), Math.abs(zb - za));
  const floor = under + 0.9, eave = floor + 3.4;
  if (only === 'canopy') {
    for (let i = 0; i < bays; i++) { const a = [X - 0.3, eave + 1.5], b = [O + 0.25, eave + 0.05], L = Math.hypot(b[0] - a[0], b[1] - a[1]), g = new THREE.BoxGeometry(L, 0.04, bay - 0.08); g.rotateZ(Math.atan2(b[1] - a[1], b[0] - a[0])); g.translate((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, Z(i + 0.5)); kit.add(cloth, g); }
    return kit.group('Gallery canopy');
  }
  // The wall by its own bays, wider than the gallery's: by the cross-ratios of the photograph of 14 March 2013 a wide bay with windows
  // and two of brick make 15.6 m, and the arches come after three such from the south end (z 7 to 19.5); that of 17 November
  // 2012, from the north, has the same order. The courses are level, and the pavement falls 3.5 m past them to the north
  const zS = Z(bays), U = 15.58, run = [['b', 0.33], ...[0, 1, 2].flatMap(() => [['w', 0.45], ['b', 0.275], ['b', 0.275]]), ['a', 0.267], ['a', 0.267], ['a', 0.267], ...[0, 1, 2].flatMap(() => [['b', 0.275], ['b', 0.275], ['w', 0.45]])];
  const k0 = (zS - Z(0)) / (U * run.reduce((q, r) => q + r[1], 0)), post = (z, half = 0.36) => {
    // a pale pier, stepped where the spandrels meet it, a small lamp above
    const f = ground(X, z) - 0.5; B(pier, X - 0.5, f, z - half, X + 0.3, 5.35, z + half); B(pier, X - 0.5, 5.35, z - half + 0.05, X + 0.24, 5.62, z + half - 0.05); B(pier, X - 0.5, 5.62, z - half, X + 0.33, 5.8, z + half); B(pier, X - 0.5, 5.8, z - half + 0.07, X + 0.2, under - 0.22, z + half - 0.07); B(pier, X - 0.5, under - 0.22, z - half, X + 0.32, under, z + half);
    B(paint, X + 0.2, 6.55, z - 0.11, X + 0.4, 6.95, z + 0.11);
  };
  let zb0 = zS, arch = 0; post(zS, 0.55);
  for (const [kind, f] of run) {
    const b = zb0, a = b - f * U * k0, m = (a + b) / 2, g = ground(X + 2.5, m), foot = Math.min(ground(X, a), ground(X, b), g) - 0.5, w = (b - a) / 2 - 0.36; zb0 = a;
    if (kind === 'a') {
      // a white arch: glass in the half round, a bolted lintel, open leaves, a tan block wall behind with a lamp
      const r = 1.62, mid = arch++ === 1, lin = 5.75, d = mid ? 0.32 : 0, half = (b - a) / 2, sh = new THREE.Shape();
      sh.moveTo(-half, foot); sh.lineTo(-r, foot); sh.lineTo(-r, lin + 0.45); sh.absarc(0, lin + 0.45, r, Math.PI, 0, true); sh.lineTo(r, foot); sh.lineTo(half, foot); sh.lineTo(half, under); sh.lineTo(-half, under); sh.closePath();
      kit.add(paint, slab(sh, 0.6, 20).rotateY(Math.PI / 2).translate(X - 0.05 + d, 0, m));
      const ring = new THREE.Shape(); ring.absarc(0, 0, r + 0.17, 0, Math.PI, false); ring.absarc(0, 0, r - 0.02, Math.PI, 0, true); kit.add(paint, slab(ring, 0.68, 20).rotateY(Math.PI / 2).translate(X - 0.05 + d, lin + 0.45, m));
      kit.add(glass, slab(new THREE.Shape().absarc(0, 0, r, 0, Math.PI, false), 0.05, 18).rotateY(Math.PI / 2).translate(X + 0.15 + d, lin + 0.45, m));
      for (const u of [-0.8, 0, 0.8]) B(paint, X + 0.18 + d, lin + 0.45, m + u - 0.035, X + 0.3 + d, lin + 0.45 + Math.sqrt(r * r - u * u), m + u + 0.035);
      B(iron, X + 0.05 + d, lin - 0.3, m - r, X + 0.42 + d, lin + 0.45, m + r); for (let u = -1.4; u < 1.5; u += 0.4) B(louvre, X + 0.42 + d, lin - 0.2, m + u, X + 0.45 + d, lin - 0.15, m + u + 0.05);
      for (const s of [-1, 1]) { for (let k = 0; k < 9; k++) B(iron, X + 0.45 + d + k * 0.15, g + 0.1, m + s * (r - 0.06) - 0.015, X + 0.48 + d + k * 0.15, g + 2.6, m + s * (r - 0.06) + 0.015); for (const y of [0.15, 1.2, 2.5]) B(iron, X + 0.42 + d, g + y, m + s * (r - 0.06) - 0.03, X + 1.72 + d, g + y + 0.07, m + s * (r - 0.06) + 0.03); B(iron, X + 0.42 + d, g, m + s * (r - 0.06) - 0.04, X + 0.5 + d, g + 2.7, m + s * (r - 0.06) + 0.04); }
      B(lightBlock, X - 4.2, foot, a, X - 4, under, b); B(inside, X - 4, under - 0.3, a, X, under - 0.1, b); B(iron, X - 1.8, lin - 0.6, m - 0.015, X - 1.77, under, m + 0.015); kit.add(globe, new THREE.ConeGeometry(0.28, 0.34, 10).translate(X - 1.78, lin - 0.7, m));
      if (!mid) { const M = new THREE.Matrix4().makeBasis(new THREE.Vector3(0, 0, -1), new THREE.Vector3(0, 1, 0), new THREE.Vector3(1, 0, 0)).setPosition(X + 0.55, 8.95, m); kit.box(navyMark, 0, 0.24, 0.03, 0.62, 0.2, 0.06, M); kit.box(navyMark, 0, -0.08, 0.03, 0.2, 0.6, 0.06, M); for (const s of [-1, 1]) { const t = new THREE.TorusGeometry(0.3, 0.05, 5, 8, Math.PI * 0.7); t.rotateZ(s > 0 ? -Math.PI * 0.3 : Math.PI * 0.6); t.translate(s * 0.6, 0.05, 0.03); kit.add(paint, t, M); } }
      continue;
    }
    post(a, kind === 'w' || f > 0.3 ? 0.36 : 0.3);
    B(brick, X - 0.4, 8.5, m - w - 0.1, X + 0.05, under - 0.22, m + w + 0.1); B(pier, X - 0.4, under - 0.22, m - w - 0.1, X + 0.14, under, m + w + 0.1);
    B(pier, X - 0.4, 8.1, m - w - 0.1, X + 0.16, 8.5, m + w + 0.1);
    if (kind === 'b') {
      B(brick, X - 0.4, foot, m - w - 0.1, X + 0.05, 8.1, m + w + 0.1); for (const y of [5.3, 5.38, 3.95, 7.2]) if (y > g + 0.3) B(darkCourse, X, y, m - w, X + 0.065, y + 0.065, m + w);
      continue;
    }
    // wide: two pairs of windows, each of two by three panes, over a moulded pale sill; grilles in a dark opening below; two louvres above
    B(inside, X - 0.75, foot, m - w - 0.1, X - 0.68, 8.1, m + w + 0.1);
    for (const s of [-1, 1]) { B(louvre, X + 0.04, 8.85, m + s * w * 0.5 - 0.45, X + 0.09, 9.2, m + s * w * 0.5 + 0.45); for (const y of [8.93, 9.05]) B(iron, X + 0.09, y, m + s * w * 0.5 - 0.42, X + 0.1, y + 0.04, m + s * w * 0.5 + 0.42); }
    for (const [u, v] of [[-w, -0.25], [0.25, w]]) {
      B(glass, X - 0.42, 6.3, m + u + 0.35, X - 0.36, 8.1, m + v - 0.35); for (const q of [u, v - 0.35]) B(pier, X - 0.5, 6.2, m + q, X - 0.05, 8.1, m + q + 0.35);
      const l = v - u - 0.7; for (let k = 0; k <= 4; k++) B(paint, X - 0.36, 6.3, m + u + 0.35 + l * k / 4 - (k === 2 ? 0.05 : 0.025), X - 0.29, 8.1, m + u + 0.35 + l * k / 4 + (k === 2 ? 0.05 : 0.025)); for (const y of [6.32, 6.9, 7.48, 8.05]) B(paint, X - 0.36, y - 0.025, m + u + 0.35, X - 0.3, y + 0.025, m + v - 0.35);
      const lo = Math.min(g + 0.15, 4.9); for (let q = u + 0.12; q < v; q += 0.14) B(iron, X - 0.3, lo, m + q, X - 0.275, 5.5, m + q + 0.024); for (const y of [lo, (lo + 5.5) / 2, 5.4]) B(iron, X - 0.32, y, m + u, X - 0.26, y + 0.06, m + v);
    }
    B(pier, X - 0.5, foot, m - 0.25, X + 0.02, 8.1, m + 0.25);
    B(pier, X - 0.5, 5.5, m - w - 0.1, X + 0.1, 6.2, m + w + 0.1); B(pier, X - 0.5, 6.12, m - w - 0.1, X + 0.24, 6.3, m + w + 0.1); B(pier, X - 0.5, 5.5, m - w - 0.1, X + 0.18, 5.62, m + w + 0.1);
    if (g < 3.6) B(stucco, X - 0.5, foot, m - w - 0.1, X + 0.03, g + 0.9, m + w + 0.1);
  }
  // the gallery: beams at each frame, ribbed deck, a deep fascia, posts, bars and rails, an eave tube; double frames at two joints
  const cut = O - X, za = Z(0), zb = Z(bays);
  const floorSh = new THREE.Shape(); floorSh.moveTo(X, -(za - cut)); floorSh.lineTo(O, -za); floorSh.lineTo(O, -zb); floorSh.lineTo(X, -(zb + cut)); floorSh.closePath();
  kit.add(paint, slab(floorSh, 0.25).rotateX(-Math.PI / 2).translate(0, floor - 0.3, 0));
  const edge = [[X, za - cut], [O, za], [O, zb], [X, zb + cut]];
  const span = (p, q, n, first) => {
    const L = Math.hypot(q[0] - p[0], q[1] - p[1]), M = new THREE.Matrix4().makeRotationY(Math.atan2(q[0] - p[0], q[1] - p[1])).setPosition(p[0], 0, p[1]);
    kit.box(paint, 0, floor - 0.42, L / 2, 0.16, 0.95, L, M);
    for (const y of [floor + 1.08, floor + 2.05, eave]) kit.box(paint, 0, y, L / 2, y === eave ? 0.16 : 0.06, y === eave ? 0.16 : 0.06, L, M);
    for (let i = first ? 0 : 1; i <= n; i++) kit.box(paint, 0, (floor + eave) / 2, L * i / n, 0.13, eave - floor, 0.13, M);
    for (let i = 0; i < n; i++) for (let k = 1; k < 24; k++) if (k % 6) kit.box(paint, 0, floor + 0.56, L * (i + k / 24) / n, 0.022, 1.02, 0.022, M);
  };
  span(edge[0], edge[1], 1, true); span(edge[1], edge[2], bays, false); span(edge[2], edge[3], 1, false);
  for (let i = 0; i <= bays; i++) for (const e of i === 8 || i === 16 ? [-0.25, 0.25] : [0]) {
    const z = Z(i) + e;
    B(paint, X - 0.2, under + 0.05, z - 0.11, O, under + 0.55, z + 0.11);
    const g = new THREE.BoxGeometry(Math.hypot(cut + 0.3, 1.5), 0.12, 0.12); g.rotateZ(-Math.atan2(1.5, cut + 0.3)); g.translate((X - 0.3 + O) / 2, eave + 0.75, z); kit.add(paint, g);
    B(paint, X - 0.38, floor, z - 0.08, X - 0.22, eave + 1.5, z + 0.08);
  }
  for (let q = za; q < zb; q += 0.62) B(paint, X, floor - 0.38, q, O - 0.1, floor - 0.3, q + 0.3);
  for (let i = 1; i < bays; i += 3) { kit.add(paint, new THREE.CylinderGeometry(0.2, 0.3, 0.16, 12).translate((X + O) / 2, under + 0.02, Z(i + 0.5))); kit.add(globe, new THREE.CylinderGeometry(0.24, 0.16, 0.12, 12).translate((X + O) / 2, under - 0.12, Z(i + 0.5))); }
  // south of it the wall of the ramp up to the deck: bands of two-tone block, falling away south, over a plain base; a round-headed
  // door by the brick; the ramp's own parapet above (14 March 2013; until 25 December 2026 it was drawn at the north end, in error)
  const s0 = zb + 0.55, len = 21, low = ground(X + 2, s0 + 2), at = (z) => low + 6.6 - Math.max(0, z - s0 - 4.4) * 0.13;
  for (let k = 0; k < 24; k++) { const y0 = low + 2 + k * 0.2, y1 = y0 + 0.2, z1 = Math.min(s0 + len, s0 + 4.4 + Math.max(0, (low + 6.6 - y1) / 0.13)); if (y1 <= low + 6.81) B(k % 2 ? darkBlock : lightBlock, X - 0.5, y0, s0, X + 0.05, y1, y1 > low + 6.6 ? s0 + 3.2 : z1); }
  B(pier, X - 0.5, low - 0.8, s0, X + 0.16, low + 2, s0 + len);
  { const r = new THREE.BoxGeometry(0.35, 1.5, len - 4.2); r.rotateX(Math.atan(0.13)); r.translate(X - 0.35, at(s0 + (len + 4.4) / 2) + 0.75, s0 + (len + 4.4) / 2); kit.add(pier, r); }
  const nd = new THREE.Shape(); nd.moveTo(-1.5, low + 2); nd.absarc(0, low + 3.2, 1.5, Math.PI, 0, true); nd.lineTo(1.5, low + 2); nd.lineTo(1.2, low + 2); nd.lineTo(1.2, low + 3.2); nd.absarc(0, low + 3.2, 1.2, 0, Math.PI, false); nd.lineTo(-1.2, low + 2); nd.closePath();
  kit.add(pier, slab(nd, 0.2, 14).rotateY(Math.PI / 2).translate(X + 0.03, 0, s0 + 1.9)); B(inside, X + 0.1, low, s0 + 1.45, X + 0.18, low + 2.45, s0 + 2.35); B(pier, X, low + 2.45, s0 + 1.3, X + 0.3, low + 2.62, s0 + 2.5);
  return kit.group('Techwood Drive front');
}

// Callaway Plaza. first: as dedicated on 26 April 1996 (slide of May 1996): a tan wall falling both ways from a black
// granite middle, an obelisk before it and nine flags. Its place is that on the county's photograph of 2000. The paving since 2003 is data/yards.js'
export function callaway(ox, oz, ground) {
  const kit = new Kit();
  const X = 174 - ox, Z = -128.7 - oz, g = ground(X, Z), w = new THREE.Shape(); w.moveTo(-11, g - 0.4); w.lineTo(11, g - 0.4); w.lineTo(11, g + 0.7); w.lineTo(2.3, g + 3); w.lineTo(-2.3, g + 3); w.lineTo(-11, g + 0.7); w.closePath();
  kit.add(tan, slab(w, 0.45).translate(X, 0, Z)); kit.box(granite, X, g + 1.55, Z - 0.05, 4.4, 2.5, 0.2);
  kit.box(tan, X, g + 0.3, Z - 4.2, 20, 0.8, 0.4); for (const s of [-1, 1]) kit.box(tan, X + s * 10, g + 0.55, Z - 4.2, 0.9, 1.3, 0.9);
  const o = new THREE.CylinderGeometry(0.33, 0.62, 3.7, 4); o.rotateY(Math.PI / 4); o.translate(X, g + 2.6, Z - 2.8); kit.add(white, o); const t = new THREE.ConeGeometry(0.33, 0.5, 4); t.rotateY(Math.PI / 4); t.translate(X, g + 4.7, Z - 2.8); kit.add(white, t);
  kit.add(tan, new THREE.CylinderGeometry(1.5, 1.7, 0.8, 24).translate(X, g + 0.4, Z - 2.8)); kit.add(tan, new THREE.CylinderGeometry(2.8, 2.8, 0.3, 32).translate(X, g + 0.15, Z - 2.8));
  for (let i = -4; i <= 4; i++) { const h = 8.2 - Math.abs(i) * 0.45; kit.add(iron, new THREE.CylinderGeometry(0.045, 0.075, h, 8).translate(X + i * 2.3, g + h / 2, Z + 1.6)); kit.add(gold, new THREE.SphereGeometry(0.11, 8, 6).translate(X + i * 2.3, g + h + 0.08, Z + 1.6)); }
  const out = kit.group('Callaway Plaza of 1996'), b = board('CALLAWAY PLAZA', 3.4, 0.42); b.position.set(X, g + 2.1, Z - 0.2); b.rotation.y = Math.PI; out.add(b);
  return out;
}
const tan = finish(new THREE.MeshStandardMaterial({ color: 0xc2a48a, roughness: 0.85 }), false, 0.15, false), granite = new THREE.MeshStandardMaterial({ color: 0x131018, roughness: 0.18, metalness: 0.2 }), gold = new THREE.MeshStandardMaterial({ color: 0xc9a24a, roughness: 0.35, metalness: 0.8 });

// The Richards Festival, the west concourse of 1992: pale square posts with quarter-round arms like a station canopy's, a ring in
// each spandrel, globe lamps, chequered bases, dark banners (the football guide's one photograph). at: [x, z] of each post
export function festival(at, ground, h = 4.6) {
  const kit = new Kit();
  at.forEach(([x, z], i) => {
    const g = ground(x, z) + 0.37;
    kit.box(paint, x, g + h / 2, z, 0.26, h, 0.26);
    for (let a = 0; a < 4; a++) for (let b = 0; b < 4; b++) for (const f of [[0, 1], [0, -1], [1, 0], [-1, 0]]) { const u = (a - 1.5) * 0.16, y = g + 0.08 + b * 0.16; kit.box((a + b) % 2 ? iron : paint, x + (f[0] ? f[0] * 0.32 : u), y, z + (f[1] ? f[1] * 0.32 : u), f[0] ? 0.02 : 0.16, 0.16, f[1] ? 0.02 : 0.16); }
    for (let k = 0; k < 4; k++) {
      const R = new THREE.Matrix4().makeRotationY(k * Math.PI / 2).setPosition(x, 0, z);
      kit.add(paint, new THREE.TorusGeometry(1.15, 0.045, 6, 12, Math.PI / 2).rotateZ(Math.PI / 2).translate(1.28, g + h - 1.2, 0), R);
      kit.add(paint, new THREE.TorusGeometry(0.17, 0.028, 5, 12).translate(0.36, g + h - 0.3, 0), R);
      kit.box(paint, 0.65, g + h - 0.03, 0, 1.3, 0.1, 0.1, R);
      if (k % 2) kit.add(globe, new THREE.SphereGeometry(0.17, 12, 8).translate(0.75, g + h - 1.15, 0), R), kit.box(iron, 0.75, g + h - 0.6, 0, 0.02, 0.8, 0.02, R);
    }
    if (i % 2) kit.box(navy, x + 0.17, g + h - 1.55, z, 0.03, 1.4, 0.8);
  });
  return kit.group('Richards Festival');
}
export const globe = new THREE.MeshStandardMaterial({ color: 0xf4efe0, roughness: 0.3, emissive: 0xffe2b0, emissiveIntensity: 0.25 });
const navyMark = new THREE.MeshStandardMaterial({ color: 0x35322f, roughness: 0.8 }), darkCourse = new THREE.MeshStandardMaterial({ color: 0x4a2f28, roughness: 0.95 });
export const navy = new THREE.MeshStandardMaterial({ color: 0x14243a, roughness: 0.9 });
