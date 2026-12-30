// A motor car's body as one smooth surface (guidebook 5.38): sections across the car, from the sill
// over the shoulder and the roof to the middle line, lofted from nose to tail along the car's own
// side line; the windows, lamps, grille and wheel arches are cut into it along their outlines, so
// each edge is a clean curve and the shading runs on across the panels. Generic shapes at real
// sizes, no maker's. Returns [geometry, part] pairs for partsGeometry (cars.js), x forward.
import * as THREE from 'three';

const clamp = (x) => Math.min(1, Math.max(0, x));
// a line through [x, y] points, eased between them
const line = (pts) => (x) => {
  if (x <= pts[0][0]) return pts[0][1];
  for (let i = 1; i < pts.length; i++) if (x <= pts[i][0]) { const a = pts[i - 1], b = pts[i], t = (x - a[0]) / (b[0] - a[0]), m = (p, q) => (p && q ? (q[1] - p[1]) / (q[0] - p[0]) : 0), h = b[0] - a[0], ma = m(pts[i - 2], b), mb = m(a, pts[i + 1]), t2 = t * t, t3 = t2 * t; return (2 * t3 - 3 * t2 + 1) * a[1] + (t3 - 2 * t2 + t) * h * ma + (3 * t2 - 2 * t3) * b[1] + (t3 - t2) * h * mb; }
  return pts[pts.length - 1][1];
};
const crm = (p, t) => { const n = p.length - 1, f = Math.min(n - 1e-6, t * n), i = Math.floor(f), u = f - i, a = p[Math.max(0, i - 1)], b = p[i], c = p[i + 1], d = p[Math.min(n, i + 2)]; return [0, 1].map((k) => 0.5 * (2 * b[k] + (c[k] - a[k]) * u + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * u * u + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * u * u * u)); };

/* S: L half length, W half width, n how square the plan is; top, belt, sill: heights along x; roof: half
   width of the roof; cabin [windscreen's foot, its head, rear window's head, its foot]; wheel [r, x front, x rear, arch] */
export function carBody(S, fine = 1) {
  const top = line(S.top), belt = line(S.belt), sill = line(S.sill), [c0, c1, c2, c3] = S.cabin, NU = Math.round(34 * fine), NV = Math.round(12 * fine), V3 = 3 / 6, V4 = 4 / 6;
  const at = (a, v) => {                            // a: -1 (tail) to 1 (nose), v: 0 (sill) to 1 (the middle line)
    const s = Math.sin(a * Math.PI / 2), c = Math.cos(a * Math.PI / 2), x = S.L * Math.sign(s) * Math.pow(Math.abs(s), 2 / S.n), w = S.W * Math.pow(Math.max(c, 0), 2 / S.n);
    const yt = top(x), yb = Math.min(belt(x), yt - 0.015), ys = sill(x), up = clamp((yt - yb - 0.05) / 0.4), wt = w * ((1 - up) * 0.8 + up * S.roof / S.W);
    const [z, y] = crm([[w * 0.93, ys], [w * 0.995, ys + (yb - ys) * 0.36], [w, ys + (yb - ys) * 0.74], [w * 0.955, yb], [wt, yt - 0.02 - 0.055 * up], [wt * 0.62, yt - 0.006], [0, yt]], v);
    return [x, y, Math.max(z, 0), v];
  };
  // the grid, with smooth normals from its own slopes
  const tris = [], P = [];
  for (let i = 0; i <= NU; i++) for (let j = 0; j <= NV; j++) {
    // (more sections at the ends, where the plan turns)
    const q = i / NU * 2 - 1, a = Math.sign(q) * (1 - Math.pow(1 - Math.abs(q), 1.25)), v = j / NV, e = 0.004;
    const p = at(a, v), a0 = at(Math.max(-0.9995, a - e), v), a1 = at(Math.min(0.9995, a + e), v), v0 = at(Math.max(-0.99, Math.min(0.99, a)), Math.max(0, v - e)), v1 = at(Math.max(-0.99, Math.min(0.99, a)), Math.min(1, v + e));
    const A = new THREE.Vector3(a1[0] - a0[0], a1[1] - a0[1], a1[2] - a0[2]), B = new THREE.Vector3(v1[0] - v0[0], v1[1] - v0[1], v1[2] - v0[2]), n = A.cross(B);
    if (n.lengthSq() < 1e-14) n.set(Math.sign(a), 0, 0); n.normalize();
    if (n.z * 1 + n.y * Math.max(0, v - 0.4) * 2 + n.x * Math.sign(a) * 0.3 < 0) n.negate();
    if (v === 1) n.z = 0; n.normalize();
    P.push([...p, n.x, n.y, n.z]);                   // x y z v nx ny nz
  }
  const id = (i, j) => P[i * (NV + 1) + j];
  for (let i = 0; i < NU; i++) for (let j = 0; j < NV; j++) tris.push([id(i, j), id(i + 1, j), id(i + 1, j + 1)], [id(i, j), id(i + 1, j + 1), id(i, j + 1)]);
  // cut a list of polygons along f = 0: [where f > 0, the rest]
  const cut = (polys, f) => {
    const a = [], b = [];
    for (const p of polys) {
      const d = p.map(f);
      if (d.every((x) => x > 0)) { a.push(p); continue; } if (d.every((x) => x <= 0)) { b.push(p); continue; }
      const A = [], B = [];
      p.forEach((q, i) => { const k = (i + 1) % p.length, r = p[k]; (d[i] > 0 ? A : B).push(q); if (d[i] > 0 !== d[k] > 0) { const t = d[i] / (d[i] - d[k]), m = q.map((x, c) => x + (r[c] - x) * t); A.push(m); B.push(m); } });
      a.push(A); b.push(B);
    }
    return [a, b];
  };
  const all = (polys, fs) => { const out = []; let inn = polys.filter((p) => (fs.some((f) => p.every((q) => f(q) <= 0)) ? (out.push(p), false) : true));   // (one wholly outside stays whole)
    for (const f of fs) { const [a, b] = cut(inn, f); inn = a; out.push(...b); } return [inn, out]; };
  let paint = tris; const out = [];
  const take = (part, ...fs) => { const [a, b] = all(paint, fs); paint = b; if (part != null && a.length) out.push([a, part]); };
  const [r, xf, xr, R] = S.wheel;
  for (const cx of [xf, xr]) take(null, (q) => 0.45 - q[3], (q) => R * R - (q[0] - cx) ** 2 - (q[1] - r) ** 2);
  const between = (a, b) => [(q) => q[0] - a, (q) => b - q[0]];
  // glass: the windscreen, the rear window, the side windows (the pillars are what is left)
  take(0.08, (q) => q[3] - V4 - 0.02, ...between(c1 + 0.03, c0 - 0.05)); take(0.08, (q) => q[3] - V4 - 0.02, ...between(c3 + 0.06, c2 - 0.03));
  const side = [(q) => q[3] - V3 - 0.018, (q) => V4 - 0.03 - q[3]], xs = [c0 - 0.2, ...S.pillars, c3 + 0.24];
  for (let i = 0; i + 1 < xs.length; i++) take(0.08, ...side, ...between(xs[i + 1] + (i + 2 < xs.length ? 0.035 : 0), xs[i] - (i ? 0.035 : 0)));
  // the face and the tail
  for (const [part, end, y0, y1, z0, z1] of S.face) take(part, (q) => (end > 0 ? q[0] - end : end - q[0]), (q) => q[1] - y0, (q) => y1 - q[1], (q) => q[2] - z0, (q) => z1 - q[2], (q) => 0.62 - q[3]);
  if (S.skirt) take(0.04, (q) => sill(q[0]) + S.skirt - q[1]);
  if (S.strip) take(0.55, (q) => q[1] - S.strip, (q) => S.strip + 0.03 - q[1], ...between(-S.L * 0.96, S.L * 0.93));
  if (fine >= 1) for (const x of S.seams) take(0.04, (q) => V3 - q[3], (q) => 0.006 - Math.abs(q[0] - x));
  out.push([paint, 1]);
  const list = out.map(([polys, part]) => {
    const pos = [], nrm = [];
    for (const s of [1, -1]) for (const p of polys) for (let i = 1; i + 1 < p.length; i++) for (const q of s > 0 ? [p[0], p[i], p[i + 1]] : [p[0], p[i + 1], p[i]]) { pos.push(q[0], q[1], q[2] * s); nrm.push(q[4], q[5], q[6] * s); }
    return [geo(pos, nrm), part];
  });
  // the wheels: a rounded tyre, a rim with spokes over the dark of the brake; the arch's own dark inside
  const add = (g, part) => list.push([g, part]), seg = fine < 1 ? 12 : 18, tw = S.tyre || 0.22;
  for (const cx of [xf, xr]) for (const s of [1, -1]) {
    const z = s * (S.W - 0.03 - tw / 2), h = tw / 2, face = z + s * h, spin = (g) => g.rotateX(Math.PI / 2 * s).translate(cx, r, z);
    const lathe = (pts) => spin(new THREE.LatheGeometry(pts.map(([a, b]) => new THREE.Vector2(a, b)), seg));
    add(lathe([[r * 0.66, -h], [r * 0.93, -h], [r, -h * 0.72], [r, h * 0.72], [r * 0.93, h], [r * 0.68, h * 0.96]]), 0.04);
    add(lathe([[r * 0.69, h * 0.97], [r * 0.645, h * 0.9], [r * 0.62, h * 0.25]]), S.rim);
    add(new THREE.CircleGeometry(r * 0.64, seg).rotateY(s > 0 ? 0 : Math.PI).translate(cx, r, face - s * h * 0.75), 0.04);
    if (S.cover) add(lathe([[r * 0.6, h * 0.86], [r * 0.45, h * 1.02], [r * 0.2, h * 1.06], [0.001, h * 1.14]]), S.rim);
    else for (let k = 0; k < 5; k++) { const a = k / 5 * Math.PI * 2 + 0.3, sp = new THREE.BoxGeometry(r * 0.17, r * 0.64, 0.02).translate(0, r * 0.32, 0); add(sp.rotateZ(a).translate(cx, r, face - s * h * 0.22), S.rim); }
    // (inside the arch: a dark wall and its roof)
    add(new THREE.CircleGeometry(R + 0.03, seg).rotateY(s > 0 ? 0 : Math.PI).translate(cx, r, s * (S.W - 0.34)), 0.04);
    const roof = new THREE.CylinderGeometry(R, R, 0.33, seg, 1, true, 0, Math.PI).rotateX(Math.PI / 2).rotateZ(0).translate(cx, r, s * (S.W - 0.18)), I = roof.index.array;
    for (let i = 0; i < I.length; i += 3) { const t = I[i]; I[i] = I[i + 1]; I[i + 1] = t; }
    add(roof, 0.04);
  }
  add(new THREE.BoxGeometry(S.L * 1.8, 0.1, S.W * 1.5).translate(0, sill(0) + 0.04, 0), 0.04);       // the floor
  const ball = (x, y, z, a, b, c, part) => add(new THREE.SphereGeometry(1, 10, 7).scale(a, b, c).translate(x, y, z), part);
  for (const s of [1, -1]) { if (!S.wings) ball(c0 - 0.34, belt(c0) + 0.09, s * (S.W + 0.06), 0.07, 0.07, 0.1, S.cover ? 0.55 : 1); if (fine >= 1) for (const x of S.handles) add(new THREE.BoxGeometry(0.17, 0.025, 0.025).translate(x, belt(x) - 0.09, s * (S.W + 0.004)), S.cover ? 0.55 : 1); }
  // (wings that stand out from the body: rounded shells over the wheels, open underneath; round lamps let into the front pair)
  for (const [x, y, z, a, b, c] of S.wings || []) for (const s of [1, -1]) add(new THREE.SphereGeometry(1, fine < 1 ? 10 : 16, fine < 1 ? 4 : 6, 0, Math.PI * 2, 0, Math.PI / 2).scale(a, b, c).translate(x, y, s * z), 1);
  if (S.lamps) for (const s of [1, -1]) { const [x, y, z, k] = S.lamps; ball(x, y, s * z, k * 0.7, k, k, 0.95); ball(x - 0.03, y, s * z, k * 0.7, k * 1.16, k * 1.16, 0.55); }
  if (S.bumper) for (const e of [1, -1]) { add(new THREE.CapsuleGeometry(0.075, S.W * 1.86, 3, 8).rotateX(Math.PI / 2).scale(0.8, 1.15, 1).translate(e * (S.L + 0.03), 0.45, 0), 0.55); }
  add(new THREE.BoxGeometry(0.02, 0.12, 0.31).translate(-S.L - 0.004, S.plate, 0), 0.86);
  return list;
}
function geo(pos, nrm) {
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(nrm, 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute(new Float32Array(pos.length / 3 * 2), 2));
  return g;
}

export const BODIES = {
  // today's saloon, 4.6 m
  now: { L: 2.31, W: 0.91, n: 5.2, roof: 0.57, cabin: [0.98, 0.18, -1.0, -1.78], wheel: [0.33, 1.4, -1.38, 0.385], rim: 0.7, plate: 0.72, skirt: 0.05,
    top: [[-2.31, 0.86], [-2.15, 1.0], [-1.78, 1.045], [-1.4, 1.22], [-0.95, 1.4], [-0.35, 1.455], [0.18, 1.4], [0.62, 1.18], [0.98, 0.985], [1.5, 0.9], [2.05, 0.78], [2.31, 0.66]],
    belt: [[-2.31, 0.84], [-1.6, 0.97], [0, 0.93], [1.0, 0.89], [2.31, 0.66]], sill: [[-2.31, 0.36], [-1.9, 0.22], [1.9, 0.2], [2.31, 0.26]],
    pillars: [-0.36], seams: [0.72, -0.36, -1.2], handles: [-0.2, -1.05],
    face: [[0.95, 1.98, 0.61, 0.71, 0.46, 0.95], [0.04, 2.1, 0.3, 0.52, 0, 0.6], [0.3, -2.02, 0.76, 0.88, 0.42, 0.95], [0.04, -2.2, 0.3, 0.44, 0, 0.7]] },
  // today's taller car, 4.7 m
  suv: { L: 2.37, W: 0.95, n: 5.6, roof: 0.64, cabin: [1.08, 0.36, -1.75, -2.24], wheel: [0.38, 1.44, -1.42, 0.44], rim: 0.7, tyre: 0.25, plate: 0.8, skirt: 0.11,
    top: [[-2.37, 1.0], [-2.24, 1.16], [-2.05, 1.42], [-1.75, 1.67], [-0.8, 1.74], [0, 1.72], [0.36, 1.65], [0.75, 1.4], [1.08, 1.17], [1.6, 1.09], [2.1, 0.99], [2.37, 0.84]],
    belt: [[-2.37, 1.0], [-1.6, 1.14], [0, 1.1], [1.1, 1.06], [2.37, 0.83]], sill: [[-2.37, 0.46], [-1.9, 0.32], [1.9, 0.3], [2.37, 0.38]],
    pillars: [-0.22, -1.2], seams: [0.85, -0.22, -1.15], handles: [-0.05, -1.0],
    face: [[0.95, 2.0, 0.79, 0.9, 0.48, 0.98], [0.04, 2.15, 0.58, 0.8, 0, 0.5], [0.04, 2.15, 0.38, 0.52, 0, 0.78], [0.3, -2.1, 0.86, 1.02, 0.5, 0.98], [0.04, -2.2, 0.4, 0.55, 0, 0.8]] },
  // a car of about 1938 to 1953, 5 m: tall and round-backed, its wings standing out from a narrower bonnet
  forties: { L: 2.47, W: 0.92, n: 3.4, roof: 0.6, cabin: [0.68, 0.26, -0.98, -1.62], wheel: [0.36, 1.5, -1.45, 0.4], rim: 0.7, cover: true, bumper: true, plate: 0.74, skirt: 0.06,
    top: [[-2.47, 0.7], [-2.3, 0.95], [-1.95, 1.16], [-1.6, 1.34], [-1.0, 1.6], [-0.4, 1.69], [0.22, 1.61], [0.45, 1.39], [0.68, 1.15], [1.2, 1.12], [1.9, 1.05], [2.3, 0.9], [2.47, 0.7]],
    belt: [[-2.47, 0.68], [-1.6, 0.99], [0.6, 1.0], [1.6, 0.9], [2.47, 0.66]], sill: [[-2.47, 0.4], [-2.1, 0.3], [2.1, 0.3], [2.47, 0.4]],
    pillars: [-0.4], seams: [0.55, -0.4], handles: [-0.25, -0.55],
    wings: [[1.52, 0.68, 0.7, 0.86, 0.3, 0.25], [-1.5, 0.66, 0.73, 0.74, 0.3, 0.22]], lamps: [2.2, 0.84, 0.66, 0.09],
    face: [[0.55, 2.16, 0.5, 0.74, 0, 0.5], [0.3, -2.3, 0.7, 0.78, 0.55, 0.68]] },
  // a car of the 1950s to 70s, 5.4 m: long level lines, chrome at both ends and along the side
  mid: { L: 2.66, W: 0.98, n: 8, roof: 0.62, cabin: [0.92, 0.32, -1.02, -1.68], wheel: [0.36, 1.62, -1.6, 0.42], rim: 0.7, cover: true, bumper: true, strip: 0.68, plate: 0.62,
    top: [[-2.66, 0.87], [-2.5, 0.95], [-1.68, 0.985], [-1.35, 1.17], [-1.02, 1.36], [-0.4, 1.42], [0.32, 1.36], [0.62, 1.15], [0.92, 0.97], [1.6, 0.95], [2.5, 0.9], [2.66, 0.84]],
    belt: [[-2.66, 0.87], [-1.7, 0.93], [0.9, 0.9], [2.66, 0.84]], sill: [[-2.66, 0.36], [-2.1, 0.27], [2.1, 0.26], [2.66, 0.34]],
    pillars: [-0.36], seams: [0.75, -0.36], handles: [-0.2, -1.1],
    face: [[0.95, 2.5, 0.63, 0.79, 0.55, 0.88], [0.04, 2.5, 0.56, 0.78, 0, 0.5], [0.3, -2.5, 0.66, 0.79, 0.45, 0.92]] },
};
