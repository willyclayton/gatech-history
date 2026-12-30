// Every building on one mesh, drawn by the clock: each vertex knows its
// building (aRec), whose years, base, style and colours are in a small
// texture, so moving the date only changes a uniform. A building goes up
// floor by floor through the year before its completion (bare frame and
// floor slabs, then the finished facade), and comes
// down floor by floor in the months before it is demolished.
//
// Memory: the mesh has ~4 million vertices, so a vertex carries only what
// differs within a building (position, wall coordinates, ground, the top of
// its part, a style override): 11 floats, built in typed arrays. (With 27
// floats per vertex in plain arrays the build took ~1 GB and phones crashed.)
//
// Facades are drawn in the shader on plain extruded footprints, by style:
// windows by storey and bay fitted to each wall, trim, plinth and parapet,
// brick texture close up, glass that reflects the sky; flat roofs (gravel,
// membrane, green or solar), and hipped, gabled or pyramid roofs.
import { offsetRing, insetRing, inRing as inRingB, ringOrientation } from '../../shared/render/rings.js';
import * as THREE from 'three';
import { TEX } from '../../shared/engine/materials.js';
import { ELEVATIONS } from '../../shared/render/elevations.js';
import { addHall, hallSheet } from './halls.js';
import { Grow } from './grow.js';
import { topAt, addFronts, covered, FRONT_GLSL } from './facades.js';

export const LOOKS = ['oldbrick', 'brick', 'buff', 'concrete', 'modern', 'glass', 'house', 'deck', 'shed', 'mech', 'brickglass', 'granite', 'brick30s', 'chimney', 'gothic', 'dorm'];   // (the last two: halls.js)
const KIND = { wall: 0, door: 0.25, flat: 1, pitched: 2, under: 3, green: 4, solar: 5 };

// ------------------------------------------------------------ geometry --
class Buf {
  // ground(x, z): the ground under each vertex, for the facade (plinth, doors, lower floors)
  constructor(ground = null, cap = 1 << 16) {
    this.cap = cap; this.n = 0;
    this.pos = new Float32Array(this.cap * 3); this.wall = new Float32Array(this.cap * 4);
    this.gnd = new Float32Array(this.cap); this.misc = new Float32Array(this.cap * 2);
    this.ground = ground; this.look = null;
  }
  grow() {
    const c = this.cap * 2, g = (a, k) => { const b = new Float32Array(c * k); b.set(a); return b; };
    this.pos = g(this.pos, 3); this.wall = g(this.wall, 4); this.gnd = g(this.gnd, 1); this.misc = g(this.misc, 2); this.cap = c;
  }
  get count() { return this.n; }
  // (a wall's six corners stand on two points, and the next piece starts on one of them)
  groundOnce(x, z) {
    const K = this.last ??= { x: new Float64Array(4).fill(NaN), z: new Float64Array(4), h: new Float64Array(4), n: 0 };
    for (let i = 0; i < 4; i++) if (K.x[i] === x && K.z[i] === z) return K.h[i];
    const i = K.n++ & 3; K.x[i] = x; K.z[i] = z;
    return (K.h[i] = this.ground(x, z));
  }
}

const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const norm = (v) => { const l = Math.hypot(...v) || 1; return [v[0] / l, v[1] / l, v[2] / l]; };

// a triangle facing `out` (or up when out is null)
// a record's years as the shader reads them: x < 0, shown at once from |x| (no confirmed date,
// or a building that takes over from its own earlier units: `show`); y < 0, gone at once at |y|
// (a unit handing over to the whole building: `swap`), otherwise pulled down before y
const lifeX = (r) => (r.show ? -r.show : r.undated ? -r.built : r.built);
const lifeY = (r) => (r.swap ? -r.gone : r.gone);
// the first year a building's own source shows it, for one shown earlier by a rule (a house
// of Home Park north of the atlas of 1928: its own first map, photograph or survey); 0 for the rest
export const sourceYear = (r) => (r.nbhd ? Math.max(r.built, r.seenOwn || 0) : 0);

function tri(B, a, b, c, wa, wb, wc, life, look, out) {
  // (only which way it faces is wanted, for a million triangles: no arrays are made for it)
  const ux = b[0] - a[0], uy = b[1] - a[1], uz = b[2] - a[2], vx = c[0] - a[0], vy = c[1] - a[1], vz = c[2] - a[2];
  const n1 = uz * vx - ux * vz;
  if (n1 !== n1) return;   // (the eaves of a wall 0.3 m thick have no inside: no piece, not one at nowhere)
  if (out ? (uy * vz - uz * vy) * out[0] + n1 * out[1] + (ux * vy - uy * vx) * out[2] < 0 : n1 < 0) { let t = b; b = c; c = t; t = wb; wb = wc; wc = t; }
  // (the style is the building's, except for its rooftop plant)
  const over = look === B.look ? -1 : look[0];
  // (the fine parts, `B.fine`, are kept apart: they follow the cell's plain shapes in the arrays,
  // so a cell far off is drawn without them; guidebook 8.11)
  const T = B.fine && B.side ? B.side : B;
  corner(B, T, a, wa, life[3], over); corner(B, T, b, wb, life[3], over); corner(B, T, c, wc, life[3], over);
}
function corner(B, T, p, w, top, over) {
  if (T.n >= T.cap) T.grow();
  const i = T.n++;
  T.pos[i * 3] = p[0]; T.pos[i * 3 + 1] = p[1]; T.pos[i * 3 + 2] = p[2];
  T.gnd[i] = B.ground && w[3] < 0.5 ? B.groundOnce(p[0], p[2]) : -1e4;
  T.wall[i * 4] = w[0]; T.wall[i * 4 + 1] = w[1]; T.wall[i * 4 + 2] = w[2]; T.wall[i * 4 + 3] = w[3];
  T.misc[i * 2] = top; T.misc[i * 2 + 1] = over;
}

// the strip of a flat roof beside its parapet: the same surface, with 2 (at the wall) to 3 (clear of it) in
// vWall.z, so the shader can lay the dirt and the shade that gather there
function roofEdge(B, wall, clear, y, life, look) {
  for (let i = 0, n = wall.length; i < n; i++) {
    const j = (i + 1) % n, P = (p) => [p[0], y, p[1]], w = (p, t) => [p[0], p[1], t, KIND.flat];
    const [a, b, c, d] = [wall[i], wall[j], clear[j], clear[i]];
    tri(B, P(a), P(b), P(c), w(a, 2), w(b, 2), w(c, 3), life, look, [0, 1, 0]);
    tri(B, P(a), P(c), P(d), w(a, 2), w(c, 3), w(d, 3), life, look, [0, 1, 0]);
  }
}

// a band between two rings at the same height (soffits, cornice tops): fan of quads
function bandFlat(B, inner, outer, y, kind, life, look, wallV) {
  const n = inner.length, up = kind === KIND.under ? [0, -1, 0] : [0, 1, 0];
  for (let i = 0; i < n; i++) {
    const j = (i + 1) % n;
    const A = [inner[i][0], y, inner[i][1]], Bq = [inner[j][0], y, inner[j][1]], C = [outer[j][0], y, outer[j][1]], D = [outer[i][0], y, outer[i][1]];
    const w = (P) => [P[0], wallV ?? P[2], 1, kind];
    tri(B, A, Bq, C, w(A), w(Bq), w(C), life, look, up);
    tri(B, A, C, D, w(A), w(C), w(D), life, look, up);
  }
}



// the highest roof of a building's parts over a place (metres over its base; -1: none)

// walls round one ring, in runs of edges that turn gently (so curved walls
// get windows along their whole length)
function walls(B, ring, hole, y0, y1, base, life, look, door = false) {
  const n = ring.length;
  const o = ringOrientation(ring) * (hole ? -1 : 1);
  // break the ring where it turns sharply
  const turn = (i) => {
    const a = ring[(i - 1 + n) % n], b = ring[i], c = ring[(i + 1) % n];
    const d1 = Math.atan2(b[1] - a[1], b[0] - a[0]), d2 = Math.atan2(c[1] - b[1], c[0] - b[0]);
    return Math.abs(Math.atan2(Math.sin(d2 - d1), Math.cos(d2 - d1)));
  };
  let start = 0;
  for (let i = 0; i < n; i++) if (turn(i) > 0.5) { start = i; break; }
  const runs = [];
  let cur = null;
  for (let k = 0; k < n; k++) {
    const i = (start + k) % n;
    if (!cur || turn(i) > 0.5) { cur = []; runs.push(cur); }
    cur.push(i);
  }
  // the longest run of an outer wall has the entrance
  let longest = -1, best = 0;
  if (!hole && door) runs.forEach((run, ri) => { let L = 0; for (const i of run) { const a = ring[i], b = ring[(i + 1) % n]; L += Math.hypot(b[0] - a[0], b[1] - a[1]); } if (L > best) { best = L; longest = ri; } });
  runs.forEach((run, ri) => {
    const kindW = ri === longest ? KIND.door : KIND.wall;
    let len = 0;
    const segs = run.map((i) => { const a = ring[i], b = ring[(i + 1) % n]; const l = Math.hypot(b[0] - a[0], b[1] - a[1]); const s = { a, b, u0: len, u1: len + l }; len += l; return s; });
    for (const s of segs) {
      if (s.u1 - s.u0 < 0.05) continue;
      const dx = s.b[0] - s.a[0], dz = s.b[1] - s.a[1];
      const out = [dz * o, 0, -dx * o];
      // (a wall that a photograph shows, data/facades.js: without the style's windows, which want a wall longer than this says)
      const bare = B.blank || B.front && covered(B.front, s.a, s.b), w = (u, y) => [u, y - base, bare ? 0.5 : len, bare && B.front && !B.edging ? 0.02 : bare ? KIND.wall : kindW];
      const pieces = B.ground ? Math.max(1, Math.ceil((s.u1 - s.u0) / (B.tops ? 2.5 : 8))) : 1, ol = Math.hypot(out[0], out[2]);
      for (let k = 0; k < pieces; k++) {
        const t0 = k / pieces, t1 = (k + 1) / pieces;
        const a = [s.a[0] + dx * t0, s.a[1] + dz * t0], b = [s.a[0] + dx * t1, s.a[1] + dz * t1];
        const u0 = s.u0 + (s.u1 - s.u0) * t0, u1 = s.u0 + (s.u1 - s.u0) * t1;
        // (a building of several roofs, `tops`: this stretch of wall belongs to the roof over it; what trims a lower roof's edge is not drawn against a higher part's wall)
        let lf = life;
        if (B.tops) { const mx = (a[0] + b[0]) / 2, mz = (a[1] + b[1]) / 2, top = topAt(B.tops, mx - out[0] / ol * 0.5, mz - out[2] / ol * 0.5); if (B.edging) { if (Math.max(top, topAt(B.tops, mx + out[0] / ol * 0.5, mz + out[2] / ol * 0.5)) > B.edging + 0.3) continue; } else if (top > y1 - base) lf = [life[0], life[1], life[2], base + top]; }
        const A0 = [a[0], y0, a[1]], B0 = [b[0], y0, b[1]], B1 = [b[0], y1, b[1]], A1 = [a[0], y1, a[1]];
        tri(B, A0, B0, B1, w(u0, y0), w(u1, y0), w(u1, y1), lf, look, out);
        tri(B, A0, B1, A1, w(u0, y0), w(u1, y1), w(u0, y1), lf, look, out);
      }
    }
  });
}

function flatCap(B, poly, y, kind, life, look, down = false) {
  const contour = poly[0].map(([x, z]) => new THREE.Vector2(x, z));
  const holes = poly.slice(1).map((h) => h.map(([x, z]) => new THREE.Vector2(x, z)));
  let idx;
  try { idx = THREE.ShapeUtils.triangulateShape(contour, holes); } catch (e) { return; }
  const pts = [...contour, ...holes.flat()];
  const out = down ? [0, -1, 0] : [0, 1, 0];
  for (const [a, b, c] of idx) {
    const P = (i) => [pts[i].x, y, pts[i].y];
    const W = (i) => [pts[i].x, pts[i].y, 0, kind];
    tri(B, P(a), P(b), P(c), W(a), W(b), W(c), life, look, out);
  }
}

// minimum-area rectangle round a ring: centre, unit long axis, half sizes
export function obb(ring) {
  let best = null;
  for (let i = 0; i < ring.length; i++) {
    const a = ring[i], b = ring[(i + 1) % ring.length];
    const l = Math.hypot(b[0] - a[0], b[1] - a[1]);
    if (l < 0.5) continue;
    const ex = (b[0] - a[0]) / l, ez = (b[1] - a[1]) / l;
    let u0 = Infinity, u1 = -Infinity, v0 = Infinity, v1 = -Infinity;
    for (const [x, z] of ring) { const u = x * ex + z * ez, v = -x * ez + z * ex; u0 = Math.min(u0, u); u1 = Math.max(u1, u); v0 = Math.min(v0, v); v1 = Math.max(v1, v); }
    const area = (u1 - u0) * (v1 - v0);
    if (!best || area < best.area) best = { area, ex, ez, u: (u0 + u1) / 2, v: (v0 + v1) / 2, hu: (u1 - u0) / 2, hv: (v1 - v0) / 2 };
  }
  let { ex, ez, hu, hv } = best;
  // the centre, from the axes it was measured on
  const cx = best.u * best.ex - best.v * best.ez, cz = best.u * best.ez + best.v * best.ex;
  // the long axis first
  if (hv > hu) { [hu, hv] = [hv, hu]; [ex, ez] = [-ez, ex]; }
  return { cx, cz, ex, ez, L: hu, W: hv };
}

// a pitched roof over a ring: every eave edge rises to the ridge
// (`O`: the ridge's axis where it is not the outline's longer side)
function pitchedRoof(B, ring, y, kind, base, life, look, rise, style, O = obb(ring)) {
  const { cx, cz, ex, ez, L, W } = O;
  let r0, r1;
  if (kind === 'pyramid') r0 = r1 = 0;
  else if (kind === 'gable') { r0 = -L; r1 = L; }
  else { r0 = -Math.max(0, L - W); r1 = -r0; }
  const top = y + rise;
  const ridge = (p) => { const t = Math.max(r0, Math.min(r1, (p[0] - cx) * ex + (p[1] - cz) * ez)); return [cx + ex * t, top, cz + ez * t]; };
  const C = [cx, y + rise * 0.3, cz];
  for (let i = 0; i < ring.length; i++) {
    const a = ring[i], b = ring[(i + 1) % ring.length];
    const A = [a[0], y, a[1]], Bp = [b[0], y, b[1]], Ra = ridge(a), Rb = ridge(b);
    const faces = [[A, Bp, Rb]];
    if (Math.hypot(Ra[0] - Rb[0], Ra[2] - Rb[2]) > 0.05) faces.push([A, Rb, Ra]);
    for (const [p, q, r] of faces) {
      const m = [(p[0] + q[0] + r[0]) / 3, (p[1] + q[1] + r[1]) / 3, (p[2] + q[2] + r[2]) / 3];
      const n = norm(cross(sub(q, p), sub(r, p)));
      // (a pyramid has no gable ends: Tech Tower's spire, at 74 degrees, is roof all over)
      const steepWall = kind !== 'pyramid' && Math.abs(n[1]) < 0.3;
      const out = sub(m, C);
      // gable ends are wall; slopes are roof
      const w = (P) => steepWall ? [(P[0] - a[0]) * (b[0] - a[0]) / Math.max(0.01, Math.hypot(b[0] - a[0], b[1] - a[1])) + (P[2] - a[1]) * (b[1] - a[1]) / Math.max(0.01, Math.hypot(b[0] - a[0], b[1] - a[1])), P[1] - base, Math.hypot(b[0] - a[0], b[1] - a[1]), KIND.wall]
        : [P[0], P[2], P[1] - y, KIND.pitched];
      tri(B, p, q, r, w(p), w(q), w(r), life, look, out);
    }
  }
}

// a roof fitted to the lidar survey (catalog.js, applyPitched): its faces as measured planes,
// its gable walls, the ceiling under it and the soffit of its overhanging eaves
function skelRoof(B, r, poly, y1, life, look) {
  const S = r.skel, b0 = r.base;
  if (S.over) {      // a thin roof that hangs over its walls (history, `over`): its top, its underside, its edge
    const { ring, top, thick } = S.over, lf = [life[0], life[1], life[2], b0 + Math.max(...top)], P = ring.map(([x, z], i) => [x, b0 + top[i], z]), D = P.map(([x, y, z]) => [x, y - thick, z]), n = P.length;
    const [mx, mz] = ring.reduce((a, q) => [a[0] + q[0] / n, a[1] + q[1] / n], [0, 0]);
    if (!S.extra) flatCap(B, poly, y1, KIND.flat, life, look);
    for (const O of S.over.more || []) skelRoof(B, { ...r, skel: { over: O, extra: true } }, poly, y1, life, look);      // (more slabs of the same piece: an outside stair's)
    const plain = (Q, no) => { const L = Math.hypot(Q[1][0] - Q[0][0], Q[1][2] - Q[0][2]), w = (u, q) => [u, q[1] - b0, 0.5, 0.02]; tri(B, Q[0], Q[1], Q[2], w(0, Q[0]), w(L, Q[1]), w(L, Q[2]), lf, look, no); tri(B, Q[0], Q[2], Q[3], w(0, Q[0]), w(L, Q[2]), w(0, Q[3]), lf, look, no); };
    if (S.over.slats) {      // open slats in a frame, `at` degrees from east toward south, `pitch` apart, `wide` across; the braces under them
      const { at, pitch, wide, braces = [] } = S.over.slats, a = (at * Math.PI) / 180, d = [Math.cos(a), Math.sin(a)], m = [-d[1], d[0]], y = b0 + top[0] - 0.08, K = ring.map((q) => q[0] * m[0] + q[1] * m[1]);
      for (let k = Math.min(...K) + pitch / 2; k < Math.max(...K); k += pitch) {
        const T = []; for (let i = 0; i < n; i++) { const j = (i + 1) % n; if (K[i] > k !== K[j] > k) { const f = (k - K[i]) / (K[j] - K[i]); T.push((ring[i][0] + (ring[j][0] - ring[i][0]) * f) * d[0] + (ring[i][1] + (ring[j][1] - ring[i][1]) * f) * d[1]); } }
        T.sort((p, q) => p - q);
        for (let i = 0; i + 1 < T.length; i += 2) { const P4 = [[T[i], k - wide / 2], [T[i + 1], k - wide / 2], [T[i + 1], k + wide / 2], [T[i], k + wide / 2]].map(([u, v], q) => [u * d[0] + v * m[0], y - (q > 1 ? 0.1 : 0), u * d[1] + v * m[1]]); plain(P4, [0, 1, 0]); }
      }
      for (const [x0, z0, x1, z1] of braces) { const L = Math.hypot(x1 - x0, z1 - z0), ex = (-(z1 - z0) / L) * 0.09, ez = ((x1 - x0) / L) * 0.09, Y = y - 0.12, V = y - 0.36; for (const g of [-1, 1]) plain([[x0 + g * ex, V, z0 + g * ez], [x1 + g * ex, V, z1 + g * ez], [x1 + g * ex, Y, z1 + g * ez], [x0 + g * ex, Y, z0 + g * ez]], [g * ex * 11, 0, g * ez * 11]); plain([[x0 - ex, V, z0 - ez], [x1 - ex, V, z1 - ez], [x1 + ex, V, z1 + ez], [x0 + ex, V, z0 + ez]], [0, -1, 0]); }
    } else for (const [i, j, k] of THREE.ShapeUtils.triangulateShape(ring.map((q) => new THREE.Vector2(q[0], q[1])), [])) {
      tri(B, P[i], P[j], P[k], ...[i, j, k].map((q) => [P[q][0], P[q][2], 1, KIND.flat]), lf, look, [0, 1, 0]); tri(B, D[i], D[j], D[k], ...[i, j, k].map((q) => [P[q][0], P[q][2], 0, KIND.under]), lf, look, [0, -1, 0]);
    }
    for (let i = 0; i < n; i++) {
      const j = (i + 1) % n, L = Math.hypot(P[j][0] - P[i][0], P[j][2] - P[i][2]) || 1; let nx = (P[j][2] - P[i][2]) / L, nz = -(P[j][0] - P[i][0]) / L; if (nx * (P[i][0] - mx) + nz * (P[i][2] - mz) < 0) { nx = -nx; nz = -nz; }
      const w = (u, q) => [u, q[1] - b0, 0.5, 0.02]; tri(B, D[i], D[j], P[j], w(0, D[i]), w(L, D[j]), w(L, P[j]), lf, look, [nx, 0, nz]); tri(B, D[i], P[j], P[i], w(0, D[i]), w(L, P[j]), w(0, P[i]), lf, look, [nx, 0, nz]);
    }
    return;
  }
  const top = b0 + r.h + (r.rise || 0);
  const lifeR = [life[0], life[1], life[2], top];
  flatCap(B, poly, y1, KIND.flat, life, look);            // the ceiling, in case the roof leaves gaps
  // the soffit: the roof's edge hangs below the wall's top, outside the walls
  let edge = Infinity;
  for (const f of S.f) for (const p of f) edge = Math.min(edge, p[1]);
  if (edge < Infinity) flatCap(B, [S.eave], b0 + edge - 0.02, KIND.under, life, look, true);
  const [cx, cz] = poly[0].reduce((a, p) => [a[0] + p[0] / poly[0].length, a[1] + p[1] / poly[0].length], [0, 0]);
  for (const f of S.f) {
    if (f.length < 3) continue;
    let idx;
    try { idx = THREE.ShapeUtils.triangulateShape(f.map((p) => new THREE.Vector2(p[0], p[2])), []); } catch (e) { continue; }
    // a level face is a deck (membrane), a sloping one the roof's covering
    const level = f.every((p) => Math.abs(p[1] - f[0][1]) < 0.02);
    const w = (P) => level ? [P[0], P[2], 1, KIND.flat] : [P[0], P[2], P[1] - y1, KIND.pitched];
    for (const [i, j, k] of idx) {
      const P = [f[i], f[j], f[k]].map((p) => [p[0], b0 + p[1], p[2]]);
      tri(B, P[0], P[1], P[2], w(P[0]), w(P[1]), w(P[2]), lifeR, look, [0, 1, 0]);
    }
  }
  // gable walls: the wall carried up to the roof's line (the wall's two ends, then that line back)
  for (const g of S.g) {
    if (g.length < 3) continue;
    const a = g[0], b = g[1], run = Math.hypot(b[0] - a[0], b[2] - a[2]) || 1;
    const ux = (b[0] - a[0]) / run, uz = (b[2] - a[2]) / run;
    const along = (p) => (p[0] - a[0]) * ux + (p[2] - a[2]) * uz;
    let idx;
    try { idx = THREE.ShapeUtils.triangulateShape(g.map((p) => new THREE.Vector2(along(p), p[1])), []); } catch (e) { continue; }
    const mid = [(a[0] + b[0]) / 2, (a[2] + b[2]) / 2];
    const out = [mid[0] - cx, 0, mid[1] - cz];
    // (outward: square to the wall, on the side away from the building's middle)
    const nx = -uz, nz = ux, s = nx * out[0] + nz * out[2] < 0 ? -1 : 1;
    const w = (P) => [along([P[0], 0, P[2]]), P[1] - b0, B.front ? 0.5 : run, B.front ? 0.02 : KIND.wall];      // (a building drawn from photographs: a plain wall, none of the style's windows)
    for (const [i, j, k] of idx) {
      const P = [g[i], g[j], g[k]].map((p) => [p[0], b0 + p[1], p[2]]);
      tri(B, P[0], P[1], P[2], w(P[0]), w(P[1]), w(P[2]), lifeR, look, [nx * s, 0, nz * s]);
    }
  }
}

// a dome over a ring: rings drawn in toward the centre, rising on a quarter circle
function domeRoof(B, ring, y, rise, life, look) {
  const [cx, cz] = ring.reduce((a, p) => [a[0] + p[0] / ring.length, a[1] + p[1] / ring.length], [0, 0]);
  const N = 7;
  const at = (p, k) => { const t = (k / N) * Math.PI / 2, s = Math.cos(t); return [cx + (p[0] - cx) * s, y + rise * Math.sin(t), cz + (p[1] - cz) * s]; };
  const w = (P) => [P[0], P[2], P[1] - y, KIND.pitched];
  for (let k = 0; k < N; k++) {
    for (let i = 0; i < ring.length; i++) {
      const a = ring[i], b = ring[(i + 1) % ring.length];
      const A0 = at(a, k), B0 = at(b, k), A1 = at(a, k + 1), B1 = at(b, k + 1);
      const mid = [(A0[0] + B0[0]) / 2 - cx, 0.3, (A0[2] + B0[2]) / 2 - cz];
      tri(B, A0, B0, B1, w(A0), w(B0), w(B1), life, look, mid);
      if (k < N - 1) tri(B, A0, B1, A1, w(A0), w(B1), w(A1), life, look, mid);
    }
  }
}

// one building record into the buffers
function addRecord(B, r, idx, look) {
  const life = [lifeX(r), lifeY(r), r.base, r.base + r.h];
  const seed = look[1], selIdx = look[3];
  B.look = look;
  if (r.hall) { addHall(B, r, r.hall, look, tri, KIND); return; }
  B.front = r.front || null; B.tops = r.tops || null; B.blank = !!r.blank; B.edging = 0;
  if (r.front && (!r.partOf || r.frontOnly || (r.front.all || r.frontOf) && !r.blank)) { addFronts(B, r, r.front, look, life, tri); if (r.frontOnly) return; }
  // walls down to below the lowest ground under them
  const y0 = r.minH > 0 ? r.base + r.minH : Math.min(r.base, r.low ?? r.base) - 1.5;
  const y1 = r.base + r.h;
  const holes = r.polys.some((p) => p.length > 1);
  for (const poly of r.polys) {
    // (a record's own rise where a source gives the dome's proportions: `domeRise`)
    const domeRise = r.roof === 'dome' && !holes ? (() => { const O = obb(poly[0]); return Math.min(r.domeRise || Infinity, Math.max(O.L, O.W) * 0.55, r.domeRise ? r.h * 0.9 : r.h * 0.5); })() : 0;
    poly.forEach((ring, k) => walls(B, ring, k > 0, y0, y1 - domeRise, r.base, life, look, k === 0 && !r.minH && r.look !== 'deck' && r.look !== 'mech' && r.area > 40));
    if (r.minH > 0 && !r.zone) { B.fine = true; flatCap(B, poly, y0, KIND.under, life, look, true); B.fine = false; }
    // an open roof's posts (catalog.js: placed, not mapped): at the corners of its outline, or
    // of the box round it where the outline has many
    if (r.openRoof) {
      const O = obb(poly[0]);
      const at = poly[0].length <= 6 ? poly[0] : [[1, 1], [1, -1], [-1, -1], [-1, 1]].map(([u, v]) => [O.cx + O.ex * u * O.L + -O.ez * v * O.W, O.cz + O.ez * u * O.L + O.ex * v * O.W]);
      const [mx, mz] = [O.cx, O.cz];
      for (const [px, pz] of at) {
        const d = Math.hypot(mx - px, mz - pz) || 1, k = Math.min(0.6, d * 0.3) / d;
        const qx = px + (mx - px) * k, qz = pz + (mz - pz) * k, w = 0.11;
        let post = [[qx - w, qz - w], [qx + w, qz - w], [qx + w, qz + w], [qx - w, qz + w]];
        if (ringOrientation(post) !== ringOrientation(poly[0])) post = post.reverse();
        walls(B, post, false, Math.min(r.base, r.low ?? r.base) - 1.5, y0, r.base, [life[0], life[1], life[2], y0], look);
      }
    }
    if (domeRise) {
      // the walls stop where the dome springs; the record's height is the top of the dome
      const lifeD = [life[0], life[1], life[2], y1];
      domeRoof(B, poly[0], y1 - domeRise, domeRise, lifeD, look);
      continue;
    }
    if (r.skel) { skelRoof(B, r, poly, y1, life, look); continue; }
    const pitched = ['hip', 'gable', 'pyramid'].includes(r.roof) && !holes && poly[0].length <= 60;
    const corniced = ['oldbrick', 'brick', 'buff', 'brickglass', 'concrete', 'brick30s'].includes(r.look) && !r.bare && r.area > 80 && !holes && poly[0].length <= 80 && !r.pitchHost;
    if (pitched) {
      let O = obb(poly[0]);
      // a ridge across the outline's shorter side, where a picture shows the gable on the long side
      if (r.ridge === 'across') O = { ...O, ex: -O.ez, ez: O.ex, L: O.W, W: O.L };
      // the rise measured by lidar, else a usual pitch for the span
      // (Tech Tower's spire is measured: steeper than any roof, 11.4 m on a 6.6 m shaft)
      let rise = r.rise ? Math.min(r.rise, O.W * (r.tower ? 4 : 2.2)) : r.roof === 'pyramid' ? (r.tower ? 9 : Math.min(O.W * 1.1, 9)) : Math.min(O.W * (r.look === 'house' ? 0.62 : 0.5), r.look === 'house' ? 4.2 : 6);
      B.fine = true; flatCap(B, poly, y1, KIND.flat, life, look); B.fine = false;   // the ceiling, in case the roof leaves gaps
      // the roof overhangs the walls (eaves), with a soffit under it; the spire rises from
      // within the tower's cornice, where the TECH signs stand
      const eave = r.tower ? 0 : r.look === 'house' ? 0.45 : 0.6;
      const ringE = eave ? offsetRing(poly[0], eave) : poly[0];
      if (eave) { B.fine = true; bandFlat(B, poly[0], ringE, y1 - 0.02, KIND.under, life, look); B.fine = false; }
      pitchedRoof(B, ringE, y1 + 0.02, r.roof, r.base, [life[0], life[1], life[2], y1 + rise], look, rise, r.look, r.ridge === 'across' ? { ...obb(ringE), ex: O.ex, ez: O.ez, L: O.L + eave, W: O.W + eave } : undefined);
    } else {
      flatCap(B, poly, y1, r.roof === 'green' ? KIND.green : r.roof === 'solar' ? KIND.solar : KIND.flat, life, look);
      // a projecting cornice at the roof line: a lit face, a shadowed underside
      if (corniced) {
        B.fine = true;
        const proj = r.look === 'oldbrick' ? 0.42 : r.look === 'concrete' ? 0.5 : 0.3;
        const ringC = offsetRing(poly[0], proj);
        const c0 = y1 - (r.look === 'oldbrick' ? 0.55 : 0.35), c1 = y1 + 0.12;
        const lifeC = [life[0], life[1], life[2], y1];
        for (let i = 0; i < ringC.length; i++) {
          const a = ringC[i], b = ringC[(i + 1) % ringC.length];
          if (r.tops) { const l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, o = ringOrientation(poly[0]) * (proj + 0.5), mx = (a[0] + b[0]) / 2, mz = (a[1] + b[1]) / 2; if (Math.max(topAt(r.tops, mx - (b[1] - a[1]) / l * o, mz + (b[0] - a[0]) / l * o), topAt(r.tops, mx, mz)) > r.h + 0.3) continue; }
          const A0 = [a[0], c0, a[1]], B0 = [b[0], c0, b[1]], B1 = [b[0], c1, b[1]], A1 = [a[0], c1, a[1]];
          const out = [(b[1] - a[1]) * ringOrientation(poly[0]), 0, -(b[0] - a[0]) * ringOrientation(poly[0])];
          const w = () => [0, r.h, 1, KIND.wall];
          tri(B, A0, B0, B1, w(), w(), w(), lifeC, look, out);
          tri(B, A0, B1, A1, w(), w(), w(), lifeC, look, out);
        }
        bandFlat(B, poly[0], ringC, c0, KIND.under, lifeC, look);
        bandFlat(B, poly[0], ringC, c1, KIND.wall, lifeC, look, r.h);
        B.fine = false;
      }
      // a parapet round the roof: the outer wall carried up, faced inside too
      if (r.look !== 'house' && r.area > 60 && !r.front?.flush && !r.pitchHost && r.crown !== 'pencil') {
        const para = r.look === 'deck' ? 1.1 : 0.9;
        const lifeP = [life[0], life[1], life[2], y1 + para];
        B.fine = true; B.edging = r.h;
        poly.forEach((ring, k) => {
          // (0.3 m thick under its coping, which catches the light; only a surface's thickness, no source needed; not past the campus and its blocks, where it is finer than a pixel)
          const back = r.cx > -1450 && r.cx < 1050 && r.cz > -1450 && r.cz < 650 && insetRing(ring, 0.3, k > 0), clear = back && r.look !== 'deck' && insetRing(ring, 1.9, k > 0);
          walls(B, ring, k > 0, y1, y1 + para, r.base, lifeP, look); walls(B, back || ring, k === 0, y1, y1 + para, r.base, lifeP, look);
          if (back) bandFlat(B, back, ring, y1 + para, KIND.wall, lifeP, look, r.h + para);
          if (clear) roofEdge(B, back, clear, y1 + 0.05, lifeP, look);
        });
        B.fine = false; B.edging = 0;
      }
    }
  }
  // rooftop plant measured by lidar: air handlers, stair and lift overruns, where they stand
  B.fine = true;
  if (r.plant) {
    const lookM = [LOOKS.indexOf('mech'), seed, 3, selIdx];
    for (const p of r.plant) {
      const lookP = p.look ? [LOOKS.indexOf(p.look), seed, 3, selIdx] : lookM;
      const c = Math.cos(p.a), s = Math.sin(p.a);
      const box = [[-p.w / 2, -p.d / 2], [p.w / 2, -p.d / 2], [p.w / 2, p.d / 2], [-p.w / 2, p.d / 2]].map(([u, v]) => [p.x + u * c - v * s, p.z + u * s + v * c]);
      const top = r.base + Math.min(p.top, r.h + 8), bot = Math.min(y1, top) - 0.3;
      if (top - bot < 0.5) continue;
      const lifeM = [life[0], life[1], life[2], top];
      walls(B, box, false, bot, top, bot, lifeM, lookP);
      flatCap(B, [box], top, KIND.flat, lifeM, lookP);
    }
  }
  B.fine = false;
  // the Shop's tower (1888–1892): its own design on the photograph of 1888, not the Academic
  // Building's. Its size, heights and place are measured on that photograph (history.js
  // `spire`: at, w, h, rise; guidebook 4.16.4)
  if (r.spire) {
    const S = r.spire, hw = S.w / 2;
    const ring = [[-hw, -hw], [hw, -hw], [hw, hw], [-hw, hw]].map(([u, v]) => [S.at[0] + u, S.at[1] + v]);
    const top = r.base + S.h;
    // (its own top in the vertex's life: above the Shop's eaves the shader would draw trim)
    walls(B, ring, false, r.base - 1, top, r.base, [life[0], life[1], life[2], top], look);
    pitchedRoof(B, ring, top, 'pyramid', r.base, [life[0], life[1], life[2], top + S.rise], look, S.rise, r.look);
  }
}

// A facade record (history.js `fac`, guidebook 4.15) as one texel; every value is optional, and
// what a photograph does not give stays the style's:
// [bay width m (0: the style's) + 1000 * the rows of windows (0: as many as the wall holds),
//  the storey's height in cm, whole + window width (share of the bay) as the fraction (0: the style's),
//  sill*1000 + head (shares of the storey; 0: the style's),
//  head shape + 4 * the top storey's head shape + 16 * (style + 1) + 1024 * the basement's height in cm].
// `rows`: the storeys of windows counted on the wall (none are drawn above them); `storey`: a
// storey's height in metres where a picture gives it, or `span` for rows that fill the wall's own
// height `h` (a hall); `base`: the basement or plinth under the rows, in storeys. The style is
// there so the rooftop plant keeps its own. `ends: false`: no windows on walls under 30 m (a slab's blank ends; 500 on the bay).
export const HEADS = { flat: 0, round: 1, segmental: 2, pointed: 3 };
function facTexel(f, style, h, storey0) {
  const s0 = Math.round(Math.min(0.9, Math.max(0, f.sill ?? 0.2)) * 1000), s1 = Math.min(0.999, Math.max(0.05, f.head ?? 0.8));
  const rows = Math.max(0, Math.round(f.rows || 0)), base = Math.max(0, f.base || 0);
  const st = f.storey || (f.span && rows ? Math.max(2, (h - 0.9) / (rows + base)) : 0);
  return [Math.min(499, f.bay || 0) + (f.ends === false ? 500 : 0) + 1000 * rows, (f.ww == null ? 0 : Math.min(0.999, Math.max(0.05, f.ww))) + Math.floor(st * 100),
    f.sill == null && f.head == null ? 0 : s0 + s1,
    (HEADS[f.top] || 0) + 4 * (HEADS[f.topUp ?? f.top] || 0) + 16 * (style + 1) + 1024 * Math.round(base * (st || storey0) * 100)];
}

// The plain shapes of every building (walls, roofs). The fine parts (parapets, cornices, eaves' soffits, the plant on the roofs) are made near
// the camera only: `fine` is their cells, for a Stream (stream.js, guidebook 8.21)
export function buildBuildings(records, terrain = null) {
  const B = new Buf(terrain ? (x, z) => terrain.heightAt(x, z) : null);
  const ranges = [];
  const idxOf = new Map(records.map((r, i) => [r.id, i]));
  // each building's whole height (its parts included), for going up floor by floor together
  const total = new Float32Array(records.length);
  records.forEach((r, i) => {
    const hi = r.partOf ? idxOf.get(r.partOf) ?? i : i;
    total[hi] = Math.max(total[hi], r.h + (r.rise || 0), (r.minH || 0) + 0.5);
  });
  // per building: [built, gone, base, whole height] [style, seed, storey, highlight index] [roof colour] [wall colour]
  const W = 1024, rows = Math.ceil((records.length * 4) / W);
  const data = new Float32Array(W * rows * 4);
  const facRows = Math.ceil(records.length / W), fac = new Float32Array(W * facRows * 4);
  const todo = [], CELL = 300;
  records.forEach((r, i) => {
    const hi = r.partOf ? idxOf.get(r.partOf) ?? i : i;
    // a building's parts share its colouring (seed) and its highlight when selected
    const seed = ((Math.sin((hi) * 12.9898 + records[hi].cx * 0.0137) * 43758.5453) % 1 + 1) % 1;
    const look = [LOOKS.indexOf(r.look), seed, r.storey, hi];
    const o = i * 16;
    data.set([lifeX(r), lifeY(r), r.base, total[hi] || r.h], o);
    data.set(look, o + 4);
    // the roof's colour on the county's latest aerial photograph, where measured
    const rc = r.roof === 'dome' && r.domeC ? r.domeC : r.roofC;
    // (alpha: 1 = a measured roof colour, + 2 = Georgia Tech's, for the GT switch)
    const gtF = records[hi]?.campus && !records[hi]?.sanborn ? 2 : 0;
    data.set(rc ? [rc[0], rc[1], rc[2], 1 + gtF] : [0, 0, 0, gtF], o + 8);
    // the facade's material where a source describes it (w = 1), or the tint of its glass (w = 2)
    if (r.wallC) data.set([...r.wallC, 1], o + 12); else if (r.glassC) data.set([...r.glassC, 2], o + 12);
    // the facade as counted on a photograph (bay width, window width, sill and head, the head's
    // shape): one texel, read through the host's index, so a building's parts share it
    if (r.fac && !r.partOf) fac.set(facTexel(r.fac, look[0], r.wallH || r.h, r.storey), i * 4);
    if (r.hidden) return;
    // (`past`: gone before today: in cells of their own, on the graphics card only while their years are shown; `ofYear`, 8.21)
    todo.push({ r, i, look, past: r.gone < 2026 ? 1 : 0, cell: (Math.floor((r.cx || 0) / CELL) + 2048) * 4096 + Math.floor((r.cz || 0) / CELL) + 2048 });
  });
  // (cell by cell: each cell's buildings lie together in the arrays, so a cell is drawn as a
  // range of the one geometry, and the cells out of view are not drawn at all; guidebook 8.9)
  todo.sort((a, b) => a.past - b.past || a.cell - b.cell || a.i - b.i);
  // (each cell's corners are shared as soon as it is done, and only those kept: written out whole first, the campus took 336 MB, twice over
  // while the arrays grew, and an iPhone closed the page; 30 December 2026, guidebook 8.21)
  const cellSpans = [], chunks = [], S = (B.side = new Buf()); let base = 0, nv = 0, from = 0;
  const flush = () => {
    const c = cellSpans[cellSpans.length - 1];
    if (!c) return;
    c.end = base + B.n;
    const k = shareCorners(B, ranges, from, base, B.n, 0); chunks.push(k); k.base = base; k.from = from; k.to = ranges.length; base += B.n; nv += k.count; from = ranges.length; B.n = 0;
  };
  for (const t of todo) {
    const last = cellSpans[cellSpans.length - 1];
    if (!last || last.cell !== t.cell || last.past !== t.past) { if (last) flush(); cellSpans.push({ cell: t.cell, past: t.past, start: base + B.count, items: [] }); }
    cellSpans[cellSpans.length - 1].items.push(t);
    const s = B.count;
    addRecord(B, t.r, t.i, t.look); S.n = 0;
    ranges.push({ start: base + s, end: base + B.count, rec: t.i });
  }
  flush();
  const n = base; B.pos = B.wall = B.gnd = B.misc = S.pos = S.wall = S.gnd = S.misc = null;
  const tex = new THREE.DataTexture(data, W, rows, THREE.RGBAFormat, THREE.FloatType);
  tex.magFilter = tex.minFilter = THREE.NearestFilter; tex.needsUpdate = true;
  REC.tRec.value = tex;
  const facTex = new THREE.DataTexture(fac, W, facRows, THREE.RGBAFormat, THREE.FloatType);
  facTex.magFilter = facTex.minFilter = THREE.NearestFilter; facTex.needsUpdate = true;
  REC.tFac.value = facTex;
  const mat = buildingMaterial();
  const mesh = new THREE.Mesh(new THREE.BufferGeometry(), mat);
  mesh.customDepthMaterial = depthMaterial();
  mesh.frustumCulled = false;
  mesh.name = 'buildings';
  mesh.userData.recData = data; mesh.userData.recTex = tex;
  // picking: a ray is tried against each record's box, and only the triangles of the records
  // it passes through are tested (three's own test walks every triangle of the campus and the
  // city, 14 ms a ray on a laptop: on foot, the name under the crosshair cost more than the frame)
  const rays = [];
  // what is drawn: a mesh a cell, each with its own arrays (given up once on the graphics card; those of the past are kept, to be sent when
  // their years come) and its own sphere. `mesh` itself is not in the scene: it answers the rays and carries the records' texture
  const shown = new THREE.Group(), fine = []; shown.name = 'buildings';
  cellSpans.forEach((c, q) => {
    const k = chunks[q]; chunks[q] = null;
    if (c.end === c.start) return;
    const cg = cellGeometry(k);
    if (!c.past) { for (const a in cg.attributes) freeAfterUpload(cg.attributes[a]); freeAfterUpload(cg.index); }
    rays.push(raysIn(k, ranges, cg, c.past));
    const m = new THREE.Mesh(cg, mat);
    m.castShadow = true; m.receiveShadow = true; m.customDepthMaterial = mesh.customDepthMaterial;
    m.matrixAutoUpdate = false; m.name = 'buildings-cell';
    // (the years in which any of it stands, with room for its going up and coming down)
    const years = [Infinity, -Infinity]; for (const { r } of c.items) { years[0] = Math.min(years[0], r.built - 2); years[1] = Math.max(years[1], r.gone + 2); }
    m.userData.years = years; m.userData.past = c.past;
    shown.add(m); fine.push({ sphere: cg.boundingSphere, years, make: () => fineParts(c.items, terrain, m) });
  });
  mesh.raycast = raysOf(mesh, rays);
  // triangle -> record, for picking
  const triRec = new (records.length < 65536 ? Uint16Array : Int32Array)(n / 3);
  for (const rg of ranges) triRec.fill(rg.rec, rg.start / 3, rg.end / 3);
  shown.userData.all = n / 3;
  return { mesh, triRec, shown, fine };
}

const cellGeometry = (k) => {
  const g = new THREE.BufferGeometry();
  for (const [name, key, size] of [['position', 'pos', 3], ['aWall', 'wall', 4], ['aGround', 'gnd', 1], ['aTop', 'top', 1], ['aId', 'ids', 2]]) g.setAttribute(name, new THREE.BufferAttribute(k[key], size));
  g.setIndex(new THREE.BufferAttribute(k.count > 65535 ? k.index : new Uint16Array(k.index), 1));
  g.computeBoundingSphere(); g.boundingSphere.radius += 6;
  return g;
};
// the cells of the year shown: the rest are not drawn, and those of the past leave the graphics card when their years are well behind
export function ofYear(shown, year) {
  if (shown.userData.year === year) return; shown.userData.year = year;
  for (const m of shown.children) {
    const [a, b] = m.userData.years, on = m.visible = year >= a && year <= b;
    if (on) m.userData.sent = true;
    else if (m.userData.past && m.userData.sent && (year < a - 8 || year > b + 8)) { m.geometry.dispose(); m.userData.sent = false; }
  }
}

// the fine parts of one cell's buildings, a building at a time (stream.js); `plain`: the cell's own mesh, whose materials they share
function* fineParts(items, terrain, plain) {
  const B = new Buf(terrain ? (x, z) => terrain.heightAt(x, z) : null, 1 << 12), S = (B.side = new Buf(null, 1 << 12)), ranges = [];
  for (const t of items) {
    const f = S.n; addRecord(B, t.r, t.i, t.look); B.n = 0;
    if (S.n > f) ranges.push({ start: f, end: S.n, rec: t.i });
    yield;
  }
  if (!S.n) return null;
  const g = cellGeometry(shareCorners(S, ranges, 0, 0, S.n, 0));
  const m = new THREE.Mesh(g, plain.material);
  m.castShadow = m.receiveShadow = true; m.customDepthMaterial = plain.customDepthMaterial; m.name = 'buildings-fine'; m.userData.near = true;
  return m;
}

// The corners a record's triangles share, kept once, and an index to them (29 December 2026): 37 in a hundred of those
// written differ, and as written they took 201 MB of a phone's graphics memory. The order of the triangles stays, so the runs of the
// cells and the triangle's record do too. The arrays of `B` are gathered in place (a corner never moves back)
// `from`, `base`: the first run of these corners, and how many corners were written before them; `before`: how many were kept before them
function shareCorners(B, ranges, from, base, n, before) {
  const index = new Uint32Array(n), P = B.pos, W = B.wall, G = B.gnd, M = B.misc, bits = (a) => new Uint32Array(a.buffer, a.byteOffset, a.length), p = bits(P), w = bits(W), m = bits(M), gd = bits(G);
  const ids = new Uint16Array(n * 2), top = new Float32Array(n);
  let table = new Int32Array(1 << 12), u = 0, at = 0;
  for (let z = from; z < ranges.length; z++) {
    const { rec } = ranges[z], start = ranges[z].start - base, end = ranges[z].end - base;
    if (start !== at) throw new Error('buildings: runs out of order'); at = end;
    let size = table.length; while (size < (end - start) * 2) size *= 2;
    if (size !== table.length) table = new Int32Array(size);
    const mask = size - 1, first = u, used = [];
    for (let v = start; v < end; v++) {
      const a = p[v * 3], b = p[v * 3 + 1], c = p[v * 3 + 2], d = w[v * 4], e = w[v * 4 + 1], f = w[v * 4 + 2], k = w[v * 4 + 3], h1 = m[v * 2], h2 = m[v * 2 + 1], gr = gd[v];
      let h = Math.imul(a, 73856093) ^ Math.imul(b, 19349663) ^ Math.imul(c, 83492791) ^ Math.imul(d, 50331653) ^ Math.imul(e, 25165843) ^ Math.imul(f, 12582917); h = (h ^ (h >>> 15)) & mask;
      let q;
      while ((q = table[h]) !== 0) {
        q = first + q - 1;
        if (p[q * 3] === a && p[q * 3 + 1] === b && p[q * 3 + 2] === c && w[q * 4] === d && w[q * 4 + 1] === e && w[q * 4 + 2] === f && w[q * 4 + 3] === k && m[q * 2] === h1 && m[q * 2 + 1] === h2 && gd[q] === gr) break;
        h = (h + 1) & mask;
      }
      if (table[h] === 0) {
        q = u++; table[h] = q - first + 1; used.push(h);
        ids[q * 2] = rec; ids[q * 2 + 1] = M[v * 2 + 1] + 1; top[q] = M[v * 2];
        p[q * 3] = a; p[q * 3 + 1] = b; p[q * 3 + 2] = c; w[q * 4] = d; w[q * 4 + 1] = e; w[q * 4 + 2] = f; w[q * 4 + 3] = k; m[q * 2] = h1; m[q * 2 + 1] = h2; gd[q] = gr;
      }
      index[v] = before + q;
    }
    for (const h of used) table[h] = 0;
  }
  return { index, count: u, ids: ids.slice(0, u * 2), pos: P.slice(0, u * 3), wall: W.slice(0, u * 4), gnd: G.slice(0, u), top: top.slice(0, u) };
}

// drop an attribute's array once it is uploaded (it is never read again on the CPU)
// (give its geometry a bounding sphere first: the renderer asks for one when sorting)
export function freeAfterUpload(attr, geo = null) {
  if (geo && !geo.boundingSphere) geo.computeBoundingSphere();
  if (attr) attr.onUpload(function () { this.array = null; });
}

// ------------------------------------------------------------ material --
export { REC };
// uGT: Georgia Tech's buildings marked (gold roofs, the rest greyed), 0..1
export const BUILD = { uYear: { value: 2026 }, uSel: { value: -1 }, uDim: { value: 0 }, uNight: { value: 0 }, uGT: { value: 0 }, uWeather: { value: 1 }, uSource: { value: 0 }, uLate: { value: 0 } };   // (uWeather: how much the years show on the walls and roofs, 0–1)

// the per-building texture, and reading it in a vertex shader
const REC = { tRec: { value: null }, tFac: { value: null }, uGrowT: { value: 0.85 } };   // (uGrowT: how long a building takes to go up, in years)
const REC_GLSL = /* glsl */`
  attribute vec2 aId; attribute float aTop;   // (aId: the record, and the style of its roof's plant + 1; aTop: the height of the wall)
  #define aRec aId.x
  #define aMisc vec2(aTop, aId.y - 1.0)
  uniform highp sampler2D tRec; uniform float uGrowT;
  vec4 recT(int k) { int i = int(aRec + 0.5) * 4 + k; return texelFetch(tRec, ivec2(i % 1024, i / 1024), 0); }
`;
// L.x < 0: no confirmed date, shown from |x| at once (no construction). A building goes up
// floor by floor in the year before it is finished (vLevel: the height reached) and comes down
// floor by floor in the months before it is pulled down; out of its years it is out of sight.
const GROW = /* glsl */`
  vec4 L = recT(0), K = recT(1);
  float gb = abs(L.x), gd = L.x < 0.0 ? 0.0005 : uGrowT;
  // (an undated building is whole from its year: a step, as float precision at ~2000 is 1e-4)
  float gk = L.x < 0.0 ? step(gb - 0.01, uYear) : clamp((uYear - (gb - gd)) / gd, 0.0, 1.0);
  float gs = L.y < 0.0 ? 1.0 - step(-L.y - 0.01, uYear) : clamp((L.y - uYear) / 0.35, 0.0, 1.0);
  float vis = min(gk, gs);
  vK = gk;
  float total = max(1.0, L.w), nF = max(1.0, ceil(total / max(2.8, K.z)));
  vLevel = vis >= 0.999 ? 1e6 : L.z + (floor(vis * nF) + smoothstep(0.0, 0.85, fract(vis * nF))) / nF * total + 0.05;
  // (the plant on the roofs was measured in 2018. Which year each unit came no source says; on a building of before 1960 it is
  // left off until 1965, a rule and not a record: central air conditioning came to old halls after that)
  bool early = abs(aMisc.y - ${LOOKS.indexOf('mech')}.0) < 0.5 && gb < 1960.0 && uYear < 1965.0;
  if (vis <= 0.0 || early) transformed.y = L.z - 60.0;
`;

function depthMaterial() {
  const m = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking });
  m.onBeforeCompile = (sh) => {
    Object.assign(sh.uniforms, REC, { uYear: BUILD.uYear });
    sh.vertexShader = sh.vertexShader
      .replace('#include <common>', '#include <common>\nuniform float uYear; varying float vK; varying float vLevel; varying float vWY;\n' + REC_GLSL)
      .replace('#include <begin_vertex>', '#include <begin_vertex>\n' + GROW + '\n vWY = (modelMatrix * vec4(transformed, 1.0)).y;');
    sh.fragmentShader = sh.fragmentShader
      .replace('#include <common>', '#include <common>\nvarying float vK; varying float vLevel; varying float vWY;')
      .replace('void main() {', 'void main() {\n if (vK <= 0.0 || vWY > vLevel) discard;');
  };
  m.customProgramCacheKey = () => 'gt-bld-depth-4';
  return m;
}

const FRAG = /* glsl */`
  vec3 S2L(vec3 c) { return pow(c, vec3(2.2)); }
  float h21(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
  // the head of a window opening w wide and h high (metres from its centre line and its sill):
  // 1 round, 2 segmental, 3 pointed; d widens (+) or narrows (-) the opening, a is a pixel
  float headIn(float head, float lx, float ly, float w, float h, float d, float a) {
    float hw = w * 0.5;
    if (head < 0.5) return 1.0 - smoothstep(h + d - a, h + d + a, ly);
    if (head < 1.5) { float yc = h - hw; return ly < yc ? 1.0 : 1.0 - smoothstep(hw + d - a, hw + d + a, length(vec2(lx, ly - yc))); }
    if (head < 2.5) { float rise = w * 0.14, R = (hw * hw + rise * rise) / (2.0 * rise), yc = h - R; return ly < h - rise ? 1.0 : 1.0 - smoothstep(R + d - a, R + d + a, length(vec2(lx, ly - yc))); }
    float yc = max(0.0, h - 0.866 * w);
    return ly < yc ? 1.0 : 1.0 - smoothstep(w + d - a, w + d + a, max(length(vec2(lx - hw, ly - yc)), length(vec2(lx + hw, ly - yc))));
  }
`;

// Facade parameters by style (index into LOOKS):
//   wall colours (two, by the building's seed), trim, glass, bay width (m),
//   window width (share of the bay), sill and head (share of the storey),
//   frame width (m), and flags: brick texture, ribbon windows, curtain wall,
//   double-hung sashes, stone sills and lintels, quoins.
const STYLE = /* glsl */`
  vec3 wallA, wallB, trimC, frameC, glassC;
  float bay, ww, s0, s1, fw, brickT, ribbon, curtain, sash, stoneSill, quoin, groundShop, band;
  // brick close up and from afar: the picture's pale joints are mortar, greyer and paler than the wall's red, and the bricks between keep the wall's colour. What a
  // pixel mixes keeps the same mean at every distance (a fifth of a wall is mortar), so that a wall does not change as one comes nearer
  vec3 laidBrick(vec3 wall, vec3 pic, vec3 tint, float near) {
    vec3 mortar = mix(dot(wall, vec3(0.2126, 0.7152, 0.0722)) * vec3(1.1, 1.0, 0.9), vec3(0.32, 0.27, 0.21), 0.5);
    float l = dot(pic, vec3(0.3, 0.55, 0.15)), joint = clamp((l - 0.115) / 0.325, -0.12, 1.15);
    return mix(wall * 0.95 * tint * (1.0 + min(joint, 0.0) * 2.0), mortar * mix(1.0, 0.8 + 0.45 * l, near), mix(0.2, max(joint, 0.0), near));
  }
  void styleOf(int st) {
    glassC = vec3(0.14, 0.18, 0.21); frameC = vec3(0.9, 0.9, 0.88); fw = 0.07;
    ribbon = 0.0; curtain = 0.0; sash = 0.0; stoneSill = 0.0; quoin = 0.0; brickT = 0.0; groundShop = 0.0; band = 0.0;
    if (st == 0) { wallA = vec3(0.50, 0.22, 0.15); wallB = vec3(0.60, 0.30, 0.20); trimC = vec3(0.82, 0.80, 0.74); bay = 3.1; ww = 0.4; s0 = 0.2; s1 = 0.8; brickT = 1.0; sash = 1.0; stoneSill = 1.0; quoin = 1.0; }
    else if (st == 1) { wallA = vec3(0.56, 0.28, 0.19); wallB = vec3(0.68, 0.40, 0.28); trimC = vec3(0.84, 0.81, 0.74); bay = 3.0; ww = 0.46; s0 = 0.26; s1 = 0.8; brickT = 1.0; sash = 1.0; stoneSill = 1.0; }
    else if (st == 2) { wallA = vec3(0.70, 0.58, 0.43); wallB = vec3(0.80, 0.69, 0.54); trimC = vec3(0.82, 0.80, 0.76); frameC = vec3(0.55, 0.57, 0.58); bay = 1.6; ww = 0.92; s0 = 0.36; s1 = 0.84; ribbon = 1.0; brickT = 0.7; fw = 0.05; }
    else if (st == 3) { wallA = vec3(0.62, 0.61, 0.58); wallB = vec3(0.74, 0.72, 0.68); trimC = vec3(0.78, 0.76, 0.72); frameC = vec3(0.32, 0.33, 0.34); bay = 1.7; ww = 0.62; s0 = 0.3; s1 = 0.86; fw = 0.05; }
    else if (st == 4) { wallA = vec3(0.58, 0.34, 0.25); wallB = vec3(0.84, 0.83, 0.80); trimC = vec3(0.55, 0.57, 0.6); frameC = vec3(0.22, 0.23, 0.25); bay = 2.4; ww = 0.7; s0 = 0.16; s1 = 0.9; fw = 0.06; groundShop = 1.0; }
    else if (st == 5) { wallA = vec3(0.56, 0.58, 0.6); wallB = vec3(0.62, 0.64, 0.66); trimC = vec3(0.62, 0.64, 0.66); frameC = vec3(0.5, 0.52, 0.55); glassC = vec3(0.16, 0.24, 0.29); bay = 1.5; ww = 1.0; s0 = 0.0; s1 = 1.0; curtain = 1.0; fw = 0.05; groundShop = 1.0; }
    else if (st == 6) { wallA = vec3(0.9, 0.89, 0.85); wallB = vec3(0.6, 0.32, 0.23); trimC = vec3(0.94, 0.93, 0.9); bay = 3.6; ww = 0.3; s0 = 0.28; s1 = 0.78; sash = 1.0; fw = 0.08; }
    else if (st == 7) { wallA = vec3(0.68, 0.67, 0.64); wallB = vec3(0.72, 0.71, 0.68); trimC = wallA; glassC = vec3(0.05, 0.05, 0.06); frameC = wallA; bay = 8.5; ww = 0.94; s0 = 0.32; s1 = 0.9; fw = 0.0; }
    else if (st == 8) { wallA = vec3(0.70, 0.69, 0.66); wallB = vec3(0.60, 0.57, 0.52); trimC = wallA * 0.9; frameC = vec3(0.4); bay = 6.0; ww = 0.25; s0 = 0.55; s1 = 0.8; }
    else if (st == 9) { wallA = vec3(0.62, 0.63, 0.64); wallB = vec3(0.7, 0.71, 0.72); trimC = wallA; bay = 100.0; ww = 0.0; s0 = 0.0; s1 = 0.0; }
    // dark granite towers: narrow piers between strips of dark glass, the vertical lines of a
    // skyscraper of the 1980s–90s (Bank of America Plaza)
    else if (st == 11) { wallA = vec3(0.23, 0.15, 0.13); wallB = vec3(0.29, 0.19, 0.16); trimC = vec3(0.33, 0.22, 0.19); frameC = vec3(0.12, 0.1, 0.1); glassC = vec3(0.05, 0.06, 0.08); bay = 1.55; ww = 0.56; s0 = 0.03; s1 = 0.97; fw = 0.03; groundShop = 1.0; }
    // brick of the 1930s (Techwood Homes): metal six-over-six sashes, stone sills, a stone band at the third-floor sills
    else if (st == 12) { wallA = vec3(0.53, 0.26, 0.18); wallB = vec3(0.62, 0.33, 0.23); trimC = vec3(0.86, 0.84, 0.78); bay = 2.6; ww = 0.38; s0 = 0.25; s1 = 0.8; brickT = 1.0; sash = 1.0; stoneSill = 1.0; band = 1.0; }
    // a brick chimney stack: no windows
    else if (st == 13) { wallA = vec3(0.5, 0.24, 0.17); wallB = vec3(0.56, 0.28, 0.19); trimC = vec3(0.7, 0.68, 0.64); bay = 100.0; ww = 0.0; s0 = 0.0; s1 = 0.0; brickT = 1.0; }
    // the halls east of the field (halls.js): the brick and stone of 1925-31, and the plainer, redder dormitories of 1939-47
    else if (st == 14) { wallA = vec3(0.451, 0.294, 0.229); wallB = vec3(0.493, 0.343, 0.276); trimC = vec3(0.79, 0.755, 0.67); frameC = vec3(0.80, 0.79, 0.74); glassC = vec3(0.12, 0.14, 0.16); brickT = 1.0; }
    else if (st == 15) { wallA = vec3(0.433, 0.235, 0.16); wallB = vec3(0.471, 0.279, 0.202); trimC = vec3(0.82, 0.80, 0.74); frameC = vec3(0.86, 0.85, 0.82); glassC = vec3(0.12, 0.14, 0.16); brickT = 1.0; }
    else { wallA = vec3(0.55, 0.27, 0.18); wallB = vec3(0.66, 0.36, 0.25); trimC = vec3(0.86, 0.84, 0.78); frameC = vec3(0.2, 0.21, 0.22); bay = 3.6; ww = 0.62; s0 = 0.1; s1 = 0.92; brickT = 1.0; stoneSill = 1.0; groundShop = 1.0; fw = 0.06; }
  }
`;

// A wall of the halls (halls.js; its kinds, SURF): brick with toothed stone at the corners, stone, or a drawn window or door (hallParts.js) with its depth,
// its shade and a room behind the glass
const HALL = /* glsl */`
  vec3 hallWall(float kind, float seed, vec3 wallC, vec3 trim, vec3 frame, vec3 glass) {
    vec3 Nw = normalize(cross(dFdx(vWPos), dFdy(vWPos))); if (dot(Nw, cameraPosition - vWPos) < 0.0) Nw = -Nw;
    bool pane = kind > 0.28; float along = abs(Nw.x) > 0.7 ? vWPos.z : vWPos.x, up = vWPos.y, px = max(fwidth(along), fwidth(up)), gy = vWPos.y - vGround;
    float near = 1.0 - smoothstep(0.015, 0.09, px), wx = smoothstep(0.0, 40.0, vAge) * uWeather;
    if (kind > 0.19 && kind < 0.21) { gRough = 0.6; return S2L(vec3(0.24, 0.235, 0.22)) * (0.8 + 0.4 * texture2D(uNoise, vec2(along, up) / 2.0).r); }   // (gutters and pipes)
    vec2 p = vWall.xy, dx = dFdx(p), dy = dFdy(p); float flags = floor(vWall.z), id = fract(vWall.z * 37.7);
    vec3 e = vec3(0.0); float lit = 1.0, back = 0.0; bool faced = kind > 0.17 && kind < 0.19 || pane && flags > 3.5, dark = false, tall = mod(flags, 4.0) > 1.5;
    vec3 d = vec3(0.0, 0.0, 1.0);
    if (pane) {
      dark = kind > 0.38 && uYear > (kind < 0.43 ? 2008.5 : 2018.5); if (dark) p.y += 2.4;
      vec3 Th = normalize(vec3(-Nw.z, 0.0, Nw.x) + vec3(1e-5)); if (dot(Th, dFdx(vWPos)) * dx.x + dot(Th, dFdy(vWPos)) * dy.x < 0.0) Th = -Th;
      vec3 V = normalize(vWPos - cameraPosition); d = vec3(dot(V, Th), V.y, max(-dot(V, Nw), 0.03)); vec2 sun = vec2(99.0);
      #if NUM_DIR_LIGHTS > 0
        vec3 Ls = (vec4(directionalLights[0].direction, 0.0) * viewMatrix).xyz; float ln = dot(Ls, Nw);
        if (ln > 0.02) { sun = vec2(dot(Ls, Th), Ls.y) / ln; sun *= min(1.0, 6.0 / max(length(sun), 0.01)); }
      #endif
      e = elevation(p, dx, dy, d, sun, lit, back);
    } else if (!faced) {
      // the corner's long and short stones
      float q = floor((kind - 0.1) / 0.02 + 0.5), w = mix(0.3, 0.52, mod(floor(p.y / 0.31), 2.0));
      e.x = max(step(0.5, mod(q, 2.0)) * (1.0 - smoothstep(w - px, w + px, p.x)), step(1.5, q) * (1.0 - smoothstep(w - px, w + px, vWall.z - p.x)));
    }
    if (faced) e.x = 1.0 - min(1.0, e.y + e.z);
    // brick, course by course; patches from many kilns; then the years on it
    vec2 buv = vec2(along / 1.704, up / 0.804); float crs = floor(up / 0.067), bid = h21(vec2(floor(along / 0.213 + 0.5 * mod(crs, 2.0)), crs) + seed * 17.0), wall = clamp(1.0 - e.x - e.y - e.z, 0.0, 1.0);
    vec4 nz = texture2D(uNoise, vec2(along * 0.03 + seed * 7.0, up * 0.05)), kb = clamp((texture2D(uNoise, vec2(along / 19.0 + seed * 5.0, up / 11.0 + 0.4)) - 0.5) * 2.6 + 0.5, 0.0, 1.0);
    vec3 brick = laidBrick(wallC, texture2D(tBrick, buv).rgb, mix(vec3(1.0), mix(vec3(0.8, 0.79, 0.83), vec3(1.15, 1.07, 0.99), bid) * (bid > 0.93 ? 0.72 : 1.0), near), near)
      * mix(0.9, 1.08, nz.r) * mix(vec3(0.84, 0.85, 0.87), vec3(1.12, 1.09, 1.05), kb.g);
    gBump = near * 0.85 * wall; gBUV = buv;
    // stone in courses, no two blocks alike
    float sc = floor(up / 0.31), bl = along / 0.62 + 0.5 * mod(sc, 2.0), close = 1.0 - smoothstep(0.02, 0.1, px);
    vec3 stone = trim * (0.8 + 0.22 * h21(vec2(floor(bl), sc)) * close + 0.11 * (1.0 - close)) * mix(0.86, 1.08, nz.a) * (0.9 + 0.2 * texture2D(uNoise, vec2(along, up) / 0.9).g);
    if (faced) stone *= 1.0 - 0.3 * close * (1.0 - smoothstep(0.012, 0.03, min(fract(up / 0.31) * 0.31, fract(bl) * 0.62)));
    vec4 sk = clamp((texture2D(uNoise, vec2(along / 2.6 + seed * 3.0, up / 38.0)) - 0.5) * 3.0 + 0.5, 0.0, 1.0); float bz = clamp((texture2D(uNoise, vec2(along / 37.0 + seed * 9.0, up / 23.0)).r - 0.5) * 2.5 + 0.5, 0.0, 1.0);
    float worn = mix(1.0, mix(0.84, 1.05, bz) * mix(0.92, 1.02, sk.g) * 0.97, wx) * mix(0.82, 1.0, smoothstep(0.0, 4.0, gy)) * mix(0.7, 1.0, smoothstep(-0.1, 0.8, gy));
    stone = mix(stone, stone * vec3(0.7, 0.69, 0.64), wx * 0.55 * smoothstep(0.35, 0.95, sk.r));
    // the leaves of the windows; the wood of the doors, which lie deepest
    vec3 leaf = dark ? S2L(vec3(0.17, 0.165, 0.16)) : frame * mix(1.0, 0.86, wx * nz.g), g = glass * mix(0.5, 1.2, id);
    float door = smoothstep(0.37, 0.4, back) * (1.0 - smoothstep(0.44, 0.455, back)) * float(pane), hole = smoothstep(0.42, 0.55, back) * wall;
    float drop = fract(id * 17.3) < 0.55 ? mix(0.15, 1.3, fract(id * 5.9)) : 0.0, blind = drop > 0.0 && !tall ? step(vH, drop) : 0.0, open = e.y * (1.0 - blind) * (1.0 - door);
    g = mix(g, S2L(mix(vec3(0.62, 0.57, 0.46), vec3(0.78, 0.76, 0.7), fract(id * 31.3))), blind * 0.8);
    g = mix(g, S2L(vec3(0.27, 0.17, 0.1)), door);
    // (the room: its ceiling, floor and back wall, met by the line of sight; a hall two floors high has no floor in sight)
    vec3 room = vec3(0.0);
    if (open > 0.01) {
      float D = tall ? 9.0 : 4.6, F = tall ? 6.0 : 2.7, ty = d.y > 1e-4 ? vH / d.y : d.y < -1e-4 ? (vH - F) / d.y : 1e5, t = min(D / d.z, ty), z = clamp(d.z * t / D, 0.0, 1.0);
      vec3 rc = t < ty ? S2L(mix(vec3(0.8, 0.75, 0.64), vec3(0.72, 0.74, 0.74), id)) * 0.75 : d.y > 0.0 ? S2L(vec3(0.85, 0.84, 0.8)) : S2L(vec3(0.36, 0.27, 0.19));
      float on = step(fract(id * 9.7), mix(tall ? 1.0 : 0.42, tall ? 0.0 : 0.1, uLate)) * uNight;
      // (at night the lamp's light also hangs in the curtains and on the glass, so that a lit room glows from any side)
      room = (rc * (0.15 * mix(1.0, 0.25, z) * (1.0 - uNight) + 1.1 * on) * (0.3 + 0.7 * d.z) + 0.24 * on * (0.6 + 0.4 * id)) * mix(vec3(1.0), vec3(1.0, 0.68, 0.38), uNight);
    }
    gGlass = open * 0.95 + e.y * blind * 0.35; gEmis += room * open;
    float px2 = max(length(dx), length(dy)), told = 1.0 - smoothstep(0.1, 0.3, px2);
    if (pane && !tall) paneSlope = (vec2(id, fract(id * 53.1)) - 0.5) * 0.03 * open * told;
    float shade = mix(0.4, 1.0, lit) * mix(1.0, 0.72, smoothstep(0.02, 0.35, back));
    return (brick * worn * wall * (1.0 - hole) + stone * worn * e.x + leaf * e.z + g * e.y) * shade + vec3(0.006) * hole;
  }
`;

function buildingMaterial() {
  // flat faces: normals from the screen derivatives (no normal attribute); both sides drawn, so
  // a building going up shows its floor slab where it is cut off (the inside of its walls)
  const m = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.86, metalness: 0.0, flatShading: true, side: THREE.DoubleSide });
  m.onBeforeCompile = (sh) => {
    Object.assign(sh.uniforms, BUILD, REC, { tBrick: { value: TEX.gtbrick || TEX.brick }, tBrickN: { value: TEX.gtbrickN || TEX.brickN || null }, tConc: { value: TEX.concrete || null }, uNoise: { value: TEX.noise }, tElev: { value: hallSheet().texture }, uElev: { value: hallSheet().scale } });
    sh.vertexShader = sh.vertexShader
      .replace('#include <common>', `#include <common>
        attribute vec4 aWall; attribute float aGround;
        uniform float uYear;
        ${REC_GLSL}
        varying vec4 vWall; flat varying vec4 vLook; varying float vK; varying float vH; varying vec3 vWPos; varying float vGround; varying vec4 vTint; varying vec4 vWallC; varying float vLevel; varying float vAge;`)
      .replace('#include <begin_vertex>', `#include <begin_vertex>
        ${GROW}
        bool plant = aMisc.y >= 0.0;
        vWall = aWall; vLook = vec4(plant ? aMisc.y : K.x, K.y, plant ? 3.0 : K.z, K.w);
        vH = aMisc.x - (aWall.w > 0.28 && aWall.w < 0.5 ? position.y : L.z); vGround = aGround;   // (behind a drawn window: how far below the room's ceiling)
        vTint = plant ? vec4(0.0) : recT(2); vWallC = plant ? vec4(0.0) : recT(3);
        // years of weather: from completion; an undated building is older than its first record,
        // so it starts part-weathered (a look, not a date: nothing on the card comes from it)
        vAge = max(uYear - abs(L.x), 0.0) + (L.x < 0.0 ? 12.0 : 0.0);
        vWPos = (modelMatrix * vec4(transformed, 1.0)).xyz;`);
    sh.fragmentShader = sh.fragmentShader
      .replace('#include <common>', `#include <common>
        uniform sampler2D tBrick, tBrickN, tConc, uNoise; uniform highp sampler2D tFac; uniform float uSel, uYear, uDim, uNight, uGT, uWeather, uLate;
        varying vec4 vWall; flat varying vec4 vLook; varying float vK; varying float vH; varying vec3 vWPos; varying float vGround; varying vec4 vTint; varying vec4 vWallC; varying float vLevel; varying float vAge;
        vec2 paneSlope = vec2(0.0); float gGlass = 0.0; float gRough = 0.86; vec3 gEmis = vec3(0.0);
        float gBump = 0.0; vec2 gBUV = vec2(0.0); float gSun = 1.0; vec3 gOut = vec3(0.0);
        #define SKY_OUT gOut
        // (gSun: how much of the sun a set-back or overhung spot gets)
        ${FRAG}
        ${ELEVATIONS}
        ${STYLE}`)
      .replace('void main() {', HALL + FRONT_GLSL + '\nvoid main() {\n  if (vK <= 0.0 || vWPos.y > vLevel) discard;')   // (after the lights are declared: its windows' shade needs the sun)
      .replace('#include <map_fragment>', `#include <map_fragment>
        {
          int st = int(vLook.x + 0.5);
          styleOf(st);
          // the facade counted on a photograph, where there is one (not for the rooftop plant)
          float head = 0.0, yb = 0.0, rowsN = 999.0;
          float seed = vLook.y, storey = vLook.z;
          { int fi = int(vLook.w + 0.5); vec4 F = texelFetch(tFac, ivec2(fi % 1024, fi / 1024), 0);
            if (F.w > 15.5 && abs(mod(floor(F.w / 16.0), 64.0) - 1.0 - vLook.x) < 0.5) {
              float fb = mod(F.x, 1000.0);
              if (fb > 0.0) bay = fb;
              if (F.x >= 1000.0) rowsN = floor(F.x / 1000.0);
              if (bay >= 500.0) { bay -= 500.0; if (vWall.z < 30.0) rowsN = 0.0; }
              if (fract(F.y) > 0.0) ww = fract(F.y);
              if (F.y >= 1.0) storey = floor(F.y) / 100.0;
              if (F.z > 0.0) { s0 = floor(F.z) / 1000.0; s1 = fract(F.z); }
              yb = floor(F.w / 1024.0) / 100.0;
              // (the top storey: the highest one whose whole window fits under the coping)
              float topFl = min(rowsN - 1.0, floor((vH - 0.9 - yb) / storey - s1 + 0.001));
              head = floor((vWall.y - yb) / storey) > topFl - 0.5 ? floor(mod(F.w, 16.0) / 4.0) : mod(F.w, 4.0);
            } }
          float kind = vWall.w;
          float x = vWall.x, y = vWall.y, len = vWall.z;
          float H = vH;
          vec3 col = vec3(0.7);
          vec3 ws = mix(wallA, wallB, seed);
          if (st == 4) ws = seed < 0.45 ? wallA * mix(1.0, 1.12, seed * 2.0) : wallB * mix(0.94, 1.0, seed);
          if (st == 6 && seed < 0.2 && vWallC.a < 0.5) brickT = 1.0;
          if (st == 6) ws = seed < 0.2 ? wallB : mix(wallA, vec3(0.83, 0.78, 0.68), fract(seed * 3.7));
          // the material a source gives: its colour, with a little variation between buildings
          if (vWallC.a > 0.5 && vWallC.a < 1.5) { ws = vWallC.rgb * mix(0.97, 1.03, seed); trimC = brickT > 0.5 ? vec3(0.60, 0.58, 0.54) : min(ws * 1.12, vec3(1.0)); }
          // curtain walls: the glass a source gives, else one of the usual tints (blue-grey,
          // green-grey, neutral or bronze-grey), so the towers are not all alike
          if (vWallC.a > 1.5) glassC = vWallC.rgb;
          else if (st == 5) {
            float gs = fract(seed * 7.13);
            glassC = gs < 0.4 ? vec3(0.16, 0.24, 0.29) : gs < 0.65 ? vec3(0.17, 0.26, 0.25) : gs < 0.88 ? vec3(0.2, 0.21, 0.23) : vec3(0.24, 0.21, 0.19);
            frameC = gs < 0.65 ? vec3(0.5, 0.52, 0.55) : vec3(0.62, 0.63, 0.64);
          }
          if (st == 4 && seed < 0.45) brickT = 1.0;
          // (the light and the print push a red toward orange: brick starts a little greyer, and comes out as photographed)
          if (brickT > 0.0) ws = mix(vec3(dot(ws, vec3(0.3, 0.59, 0.11))), ws, 0.52) * mix(vec3(0.88, 0.9, 0.87), vec3(1.0, 0.97, 0.91), fract(seed * 11.3));
          vec3 wallC = S2L(ws);
          vec3 trim = S2L(trimC), frame = S2L(frameC), glass = S2L(glassC);
          if (kind > 0.05 && kind < 0.22 || kind > 0.28 && kind < 0.455) col = hallWall(kind, seed, wallC, trim, frame, glass);
          else if (kind > 0.455 && kind < 0.5) col = frontWall(kind, seed, wallC);
          else if (kind < 0.5) {
            // ------------------------------------------------ walls
            float nb = max(1.0, floor(len / bay + 0.5));
            float bayW = len / nb;
            float u = x / bayW;
            float lx = (fract(u) - 0.5) * bayW;                 // metres from the bay's centre
            float fl = floor((y - yb) / storey), fy = fract((y - yb) / storey);
            float gy = vWPos.y - vGround;                         // metres above the ground here
            float above = vWPos.y - y - vGround;                  // the ground floor's height above the ground here
            float shop = groundShop * step(abs(fl), 0.5);
            float a0 = mix(s0, 0.06, shop), a1 = mix(s1, 0.92, shop);
            float winW = (curtain > 0.5 ? bayW : ww * bayW), winH = (a1 - a0) * storey;
            float ly = (fy - a0) * storey;                        // metres above the sill
            // (bays and storeys are lost each at its own distance: a tower seen aslant keeps its floors as bands)
            float fadeU = smoothstep(0.25, 0.7, fwidth(u)), fadeV = smoothstep(0.25, 0.7, fwidth((y - yb) / storey)), fade = max(fadeU, fadeV);
            float ok = step(0.7, gy) * step(yb, y) * step(fl, rowsN - 0.5) * step(y, H - 0.9) * step(1.6, len) * step(0.45, x) * step(x, len - 0.45) * step(0.01, ww);
            // antialiased edges: everything is measured in metres and smoothed over a pixel
            // (of x and y themselves: lx and ly start again at each bay and floor, which drew a hair line there)
            float ax = max(fwidth(x), 1e-4), ay = max(fwidth(y), 1e-4);
            float inX = 1.0 - smoothstep(winW * 0.5 - ax, winW * 0.5 + ax, abs(lx));
            float aa = max(ax, ay);
            float inY = smoothstep(-ay, ay, ly) * headIn(head, lx, ly, winW, winH, 0.0, head < 0.5 ? ay : aa);
            // the entrance's bay on the ground floor has its door, not a window behind it
            float glassDoor = (st == 4 || st == 5 || st == 10 || st == 3) ? 1.0 : 0.0;
            float isBay = step(0.2, kind) * step(abs(floor(u) - floor(nb * 0.5)), 0.1) * step(abs(fl), 0.5) * step(3.0, len) * step(above, 0.9);
            ok *= 1.0 - isBay * (1.0 - glassDoor);
            float inside = inX * inY * ok;
            // The wall's own frame: along it (Tw, the way x runs), up, out of it (Nw); the eye's line (d: into
            // the wall) and the sun's (sd: out of it) in that frame.
            vec3 Nw = normalize(cross(dFdx(vWPos), dFdy(vWPos)));
            if (dot(Nw, cameraPosition - vWPos) < 0.0) Nw = -Nw;
            vec3 Tw = normalize(vec3(-Nw.z, 0.0, Nw.x) + vec3(1e-5));
            if (dot(Tw, dFdx(vWPos)) * dFdx(x) + dot(Tw, dFdy(vWPos)) * dFdy(x) < 0.0) Tw = -Tw;
            vec3 V = normalize(vWPos - cameraPosition), d = vec3(dot(V, Tw), V.y, max(-dot(V, Nw), 0.03)), sd = vec3(0.0, 0.0, -1.0);
            #if NUM_DIR_LIGHTS > 0
            { vec3 sw = (vec4(directionalLights[0].direction, 0.0) * viewMatrix).xyz; sd = vec3(dot(sw, Tw), sw.y, dot(sw, Nw)); }
            #endif
            vec2 sunUp = sd.z > 0.02 ? sd.xy / sd.z : vec2(0.0);
            // The window stands back in the wall (guidebook 5.39): the eye's line is followed to its plane
            // (qx, qy: where it meets it) and shows the opening's sides on the way; the sun, followed back
            // out from there, leaves the wall's shadow on it.
            float deep = curtain > 0.5 || st == 7 || ww < 0.01 ? 0.0 : (st == 6 ? 0.06 : st == 3 || st == 11 ? 0.22 : ribbon > 0.5 ? 0.12 : 0.15) * (1.0 - smoothstep(0.02, 0.07, aa));
            vec2 slip = clamp(d.xy / d.z * deep, -4.0, 4.0);
            float qx = lx + slip.x, qy = ly + slip.y;
            float set = inside * (1.0 - smoothstep(winW * 0.5 - ax, winW * 0.5 + ax, abs(qx))) * smoothstep(-ay, ay, qy) * headIn(head, qx, qy, winW, winH, 0.0, head < 0.5 ? ay : aa);
            float cheek = 0.0; vec3 cheekC = vec3(1.0);
            if (deep > 0.0) {
              vec2 so = vec2(qx, qy) + sunUp * deep; float sa = aa + 0.006;
              float open = (1.0 - smoothstep(winW * 0.5 - sa, winW * 0.5 + sa, abs(so.x))) * smoothstep(-sa, sa, so.y) * headIn(head, so.x, so.y, winW, winH, 0.0, sa);
              cheek = inside * (1.0 - set);
              // (a side of the opening: which one, how squarely the sun strikes it, how much sky it sees)
              bool under = qy < 0.0, over = qy > winH || (head > 0.5 && abs(qx) < winW * 0.5 && !under);
              float strike = under ? sd.y : over ? 0.0 : -sign(qx) * sd.x;
              cheekC = vec3(under ? 0.95 : over ? 0.42 : 0.66);
              gSun = mix(gSun, open, set);
              gSun = mix(gSun, sd.z > 0.02 ? clamp(strike / max(sd.z, 0.12), 0.0, 2.2) * (under ? open : 1.0) : 0.0, cheek);
            }
            float inner = (1.0 - smoothstep(winW * 0.5 - fw - ax, winW * 0.5 - fw + ax, abs(qx))) * smoothstep(fw - ay, fw + ay, qy) * headIn(head, qx, qy, winW, winH, -fw, head < 0.5 ? ay : aa);
            float fr = inside * (1.0 - inner) * step(0.001, fw);
            float bar = 0.0, barFar = 0.18;
            if (sash > 0.5) bar = 1.0 - smoothstep(0.035 - ay, 0.035 + ay, abs(qy - winH * 0.52));
            if (ribbon > 0.5) { float dv = abs(fract((x + slip.x) / 1.6) - 0.5) * 1.6; bar = smoothstep(0.75 - ax, 0.75 + ax, dv); }
            if (curtain > 0.5) {
              float vx = smoothstep(bayW * 0.5 - 0.05 - ax, bayW * 0.5 - 0.05 + ax, abs(lx));
              float hy = 1.0 - smoothstep(0.12 * storey - ay, 0.12 * storey + ay, fy * storey);
              bar = max(vx, hy); barFar = max(mix(vx, 0.1 / bayW, fadeU), mix(hy, 0.12, fadeV));
            }
            bar *= inside;
            // thin lines vanish into the average at a distance instead of shimmering
            float thin = 1.0 - smoothstep(0.02, 0.06, max(ax, ay));
            fr *= thin; bar *= mix(1.0, thin, step(curtain, 0.5));
            vec2 cell = vec2(floor(u), fl);
            float var = h21(cell + seed * 31.0);
            // which rooms are lit after dark: more in a house in the evening and in the glass
            // buildings, fewer in the rest, one building more than another; late at night (uLate) a
            // few, the houses nearly dark; half by the room, half by its floor, so whole floors
            // are lit or dark
            bool home = st == 6, glassy = st == 4 || st == 5 || st == 10;
            float share = (home ? 0.55 : glassy ? 0.42 : 0.3) * mix(0.55, 1.3, fract(seed * 7.3));
            share *= mix(1.0, home ? 0.1 : glassy ? 0.3 : 0.22, uLate);
            float litW = step(home ? var : mix(var, h21(vec2(cell.y + seed * 91.0, 3.7)), 0.45), share);
            // glass: dark and reflective; blinds in some
            vec3 g = glass * mix(0.55, 0.9, var);
            g = mix(g, S2L(vec3(0.62, 0.7, 0.76)), clamp(qy / max(winH, 0.1), 0.0, 1.0) * 0.18);
            // Roller shades stop at different heights. Filter the slats at distance.
            float drop = winH * mix(0.18, 0.88, fract(var * 19.7));
            float blind = step(0.74, var) * smoothstep(drop - ay, drop + ay + 0.001, qy);
            float slat = cos((qy - drop) * 125.66) * (1.0 - smoothstep(0.008, 0.025, ay));
            g = mix(g, S2L(vec3(0.78, 0.74, 0.66)) * (0.76 + 0.14 * slat), blind * 0.85 * (1.0 - curtain));
            // reveal: the top and one side of the opening in shadow
            // (where it stands back, only the light of the sky that the opening keeps off)
            float held = deep > 0.0 ? 0.6 : 1.0;
            float reveal = (smoothstep(winH - 0.3, winH, qy) * 0.55 + smoothstep(winW * 0.5 - 0.15, winW * 0.5, qx) * 0.25) * held;
            // Recess shading on both jambs, filtered out on distant facades.
            float jamb = smoothstep(winW * 0.5 - 0.11, winW * 0.5, abs(qx));
            g *= 1.0 - min(0.85, reveal + 0.23 * jamb * thin) * (1.0 - curtain);
            // dust in the bottom of the panes, more on old windows
            g = mix(g, S2L(vec3(0.42, 0.4, 0.36)), (1.0 - smoothstep(0.0, 0.35, qy)) * 0.3 * smoothstep(0.0, 40.0, vAge) * uWeather * (1.0 - curtain));
            // the room behind the glass (interior mapping): a box a bay or two wide, a storey
            // high and 4.5 m deep (7 m behind curtain walls), seen in perspective through the pane
            vec3 room = vec3(0.0);
            if (fade < 0.99 && st != 7 && st != 9) {
              float rw = max(bayW * 0.5, 1.9), D = curtain > 0.5 ? 7.0 : 4.5, ceilH = storey - 0.3;
              vec3 p0 = vec3(clamp(qx, -rw, rw), clamp(fy * storey + slip.y, 0.01, ceilH - 0.01), 0.0);
              float tx = abs(d.x) > 1e-4 ? ((d.x > 0.0 ? rw : -rw) - p0.x) / d.x : 1e5;
              float ty = d.y > 1e-4 ? (ceilH - p0.y) / d.y : d.y < -1e-4 ? -p0.y / d.y : 1e5;
              float tz = D / d.z;
              float t = min(tx, min(ty, tz));
              vec3 hp = p0 + d * t;
              vec3 wallIn = S2L(mix(vec3(0.8, 0.76, 0.68), vec3(0.72, 0.76, 0.8), step(0.6, var)));
              vec3 rc;
              if (t == tz) rc = wallIn * mix(0.55, 1.0, step(0.9, hp.y)) * mix(1.0, 0.75, step(0.5, fract(hp.x * 0.37 + var)) * step(hp.y, 2.0) * step(0.9, hp.y) * 0.0);
              else if (t == tx) rc = wallIn * 0.8;
              else if (d.y < 0.0) rc = S2L(var > 0.5 ? vec3(0.42, 0.3, 0.2) : vec3(0.33, 0.35, 0.4)) * 0.8;
              else {
                vec2 pq = vec2(hp.x / 1.2 + 0.2, hp.z / 1.8);
                float panel = step(fract(pq.x), 0.32) * step(fract(pq.y), 0.4);
                // ceiling lights finer than a pixel (seen edge-on) blend to their average
                vec2 pw = fwidth(pq);
                panel = mix(panel, 0.128, max(smoothstep(0.12, 0.45, max(pw.x, pw.y)), smoothstep(8.0, 14.0, t)));
                rc = S2L(vec3(0.86, 0.86, 0.84)) * (1.0 + panel * 2.5 * step(var, 0.55));
              }
              // daylight from the window falls off into the room; at night some rooms are lit
              float daylight = mix(1.0, 0.25, clamp(hp.z / D, 0.0, 1.0));
              float litN = litW * uNight;
              room = rc * (0.16 * daylight * (1.0 - uNight) + 0.9 * litN);
              room *= (0.25 + 0.75 * d.z) * (1.0 - blind) * (1.0 - reveal * 0.6);
            }
            // the wall: brick close up, weathering, sills and lintels, quoins, plinth, coping
            float near = 1.0 - smoothstep(0.015, 0.09, fwidth(x));
            // weathering: none when new, most of it in the first forty years; some buildings
            // (by seed) weather faster than others
            float wx = smoothstep(0.0, 40.0, vAge) * mix(0.55, 1.0, fract(seed * 5.3)) * uWeather;
            vec3 wc = wallC;
            if (brickT > 0.0) {
              vec2 buv = vec2(x / 1.704, y / 0.804);
              vec3 b = texture2D(tBrick, buv).rgb;
              float l = dot(b, vec3(0.3, 0.55, 0.15));
              // each brick a little different: darker headers, a few burnt or pale ones
              float crs = floor(y / 0.067);
              float bid = h21(vec2(floor(x / 0.213 + 0.5 - 0.5 * mod(crs, 2.0)), crs) + seed * 17.0);
              vec3 bk = mix(vec3(0.78, 0.76, 0.8), vec3(1.16, 1.08, 1.0), bid) * (bid > 0.93 ? 0.62 : 1.0) * clamp(l * 6.6, 0.55, 1.5);
              // the joints in their own colour, a pale lime-and-sand (until 23 December 2026 they were the
              // brick's red made brighter, and glowed orange); far off, brick and joint in one mean colour
              float jf = 1.0 - step(0.010, fract(x / 0.213 + 0.5 - 0.5 * mod(crs, 2.0)) * 0.213), jy = step(0.057, fract(y / 0.067) * 0.067);
              float joint = max(jf, jy) * (1.0 - smoothstep(0.004, 0.016, aa)), some = 0.19 * smoothstep(0.004, 0.016, aa) * near + 0.19 * (1.0 - near);
              float wl = dot(wallC, vec3(0.3, 0.55, 0.15));
              vec3 lime = mix(wallC * 1.3, vec3(0.36, 0.33, 0.28) * mix(0.75, 1.0, smoothstep(0.03, 0.2, wl)), 0.78) * mix(1.0, 0.72, wx);
              wc *= mix(vec3(1.0), mix(mix(vec3(0.94), bk, near), lime / max(wallC, vec3(0.004)), max(joint, some)), brickT);
              gBump = near * brickT * 0.9; gBUV = buv;
            }
            vec4 nz = texture2D(uNoise, vec2(x * 0.03 + seed * 7.0, y * 0.05));
            wc *= mix(0.9, 1.08, nz.r);
            // brick was laid from many kilns and pointed again in parts: patches a few metres across, redder,
            // browner or paler, which still show when the courses are too fine to
            if (brickT > 0.0) {
              vec4 kb = clamp((texture2D(uNoise, vec2(x / 19.0 + seed * 5.0, y / 11.0 + 0.4)) - 0.5) * 2.6 + 0.5, 0.0, 1.0);
              wc *= mix(vec3(1.0), mix(vec3(0.78, 0.8, 0.84), vec3(1.16, 1.12, 1.06), kb.g) * mix(0.9, 1.08, kb.a), brickT);
            }
            // concrete: the board-formed or precast surface close up, and the form-tie holes
            if (st == 3 || st == 7) {
              float cl = dot(texture2D(tConc, vec2(x, y) / 2.0).rgb, vec3(0.33));
              float tie = (1.0 - smoothstep(0.025, 0.04, length(vec2(fract(x / 0.61) - 0.5, fract(y / 0.61) - 0.5) * 0.61))) * (st == 3 ? 1.0 : 0.0);
              wc *= mix(1.0, cl * 1.9, near * 0.8) * (1.0 - tie * 0.45 * near);
            }
            // a house's lap siding: a shadow line under each board
            if (st == 6 && (seed >= 0.2)) {
              float ab = max(fwidth(y / 0.2), 1e-4);
              float lap = 1.0 - smoothstep(0.0, 0.12 + ab, fract(y / 0.2));
              wc *= 1.0 - 0.34 * lap * (1.0 - smoothstep(0.2, 0.6, ab));
              paneSlope.y += 0.10 * (1.0 - smoothstep(0.2, 0.6, ab)) * (1.0 - inside);   // (each board leans out to its foot)
              wc *= mix(1.0, 0.9, wx * nz.g);     // the paint chalks and fades
            }
            if (st == 3) wc *= 1.0 - 0.18 * (step(0.97, fract((y - yb) / storey)) + step(0.985, fract(x / 3.0))) * (1.0 - fade);   // panel joints
            if (st == 8) wc *= 1.0 - 0.12 * step(0.8, fract(x / 0.9)) * (1.0 - fade);                                        // ribbed metal
            float sill = stoneSill * ok * step(abs(lx), winW * 0.5 + 0.1) * step(-0.14, ly) * step(ly, 0.0);
            float lintel = stoneSill * ok * step(abs(lx), winW * 0.5 + 0.14) * step(winH, ly) * step(ly, winH + 0.24);
            // an arched head has its arch (a ring of brick or stone over the opening) instead
            if (head > 0.5) lintel = stoneSill * ok * step(abs(lx), winW * 0.5 + 0.24) * step(winH - (head < 1.5 ? 0.5 : head < 2.5 ? 0.14 : 0.866) * winW, ly) * headIn(head, lx, ly, winW, winH, 0.24, aa) * (1.0 - inX * inY);
            float plinth = step(gy, 0.7);
            float coping = step(H - 0.35, y) * (1.0 - step(0.01, kind) * step(kind, 0.03));   // (0.02: a wall drawn from a photograph, whose parapet has the only coping)
            float course = max(quoin * step(fract((y - yb) / storey), 0.028) * step(abs(fl - 1.0), 0.1),          // one band over the ground floor
              band * step(fract((y - yb) / storey) - 0.2, 0.06) * step(0.19, fract((y - yb) / storey)) * step(abs(fl - 2.0), 0.1)) * step(0.7, y);   // or at the third-floor sills
            col = wc;
            float dressed = max(max(sill * 0.95, lintel * 0.9), max(coping, course * 0.9));
            // (dressed stone: its own grain close up, not the brick's courses)
            vec3 stone = mix(trim, wallC, 0.22) * mix(1.0, 0.8 + 0.4 * texture2D(uNoise, vec2(x, y) * 1.9).a, near) * mix(0.92, 1.06, nz.g);
            col = mix(col, stone, dressed);
            gBump *= 1.0 - dressed;
            // what stands out from the wall throws its shadow on it: the sills, the band, the coping
            if (sd.z > 0.02 && curtain < 0.5) {
              float dn = sunUp.y, e = aa + 0.004;
              #define CAST(edge, out1) (smoothstep(0.0, e, (edge) - y) * smoothstep(-e, e, y + dn * (out1) - (edge)))
              float shade = CAST(H - 0.35, 0.09);
              if (quoin > 0.5) shade = max(shade, CAST(yb + storey, 0.05));
              if (stoneSill > 0.5) shade = max(shade, ok * (1.0 - step(winW * 0.5 + 0.1, abs(lx + sunUp.x * 0.05))) * CAST(y - ly - 0.14, 0.05));
              gSun *= 1.0 - shade * (1.0 - fade);
            }
            col = mix(col, wc * 0.7, plinth);
            // grime toward the ground
            col *= mix(0.84, 1.0, smoothstep(0.0, 5.0, gy)) * mix(0.68, 1.0, smoothstep(-0.1, 0.9, gy));
            // under the cornice or the coping less of the sky is seen
            if (y < H - 0.5) col *= mix(0.68, 1.0, smoothstep(0.0, 1.1, H - 0.5 - y));
            // --- weather. Rain runs off the sills and the coping and streaks the wall below
            // them; water rises from the ground (damp, splash); soot and stains in broad
            // patches. All of it grows with the years.
            if (wx > 0.01 && curtain < 0.5) {
              // (the noise sits mostly between 0.3 and 0.7: stretch it before thresholds)
              vec4 sk = clamp((texture2D(uNoise, vec2(x / 2.6 + seed * 3.0, y / 38.0)) - 0.5) * 3.0 + 0.5, 0.0, 1.0);   // long thin streaks
              float under = -ly;                                                    // metres below the sill
              float col1 = (1.0 - smoothstep(winW * 0.5, winW * 0.5 + 0.15, abs(lx))) * ok * step(0.01, ww) * step(0.0, under);
              float sillRun = col1 * (1.0 - smoothstep(0.0, mix(0.5, 1.8, sk.r), under)) * mix(0.3, 1.0, sk.b);
              float topRun = (1.0 - smoothstep(0.0, mix(1.2, 5.0, sk.g), H - y)) * mix(0.15, 1.0, sk.a) * step(y, H - 0.35);
              float streak = clamp(sillRun + topRun * 0.85, 0.0, 1.0) * wx * (1.0 - fade * 0.5);
              col *= 1.0 - streak * 0.6;                            // (albedo is linear: 0.6 reads as about a third darker)
              // damp at the foot: a ragged band up to a metre, darker and a little green
              float dh = 0.3 + 0.9 * clamp((texture2D(uNoise, vec2(x / 6.0 + seed, 0.37)).g - 0.5) * 2.5 + 0.5, 0.0, 1.0);
              float damp = (1.0 - smoothstep(dh - 0.25, dh + 0.05, gy)) * wx;
              col = mix(col, col * vec3(0.48, 0.53, 0.42), damp * 0.8);
              // broad stains (soot, run-off) and the overall darkening of an old wall
              float bz = clamp((texture2D(uNoise, vec2(x / 37.0 + seed * 9.0, y / 23.0)).r - 0.5) * 2.5 + 0.5, 0.0, 1.0);
              col *= mix(1.0, mix(0.58, 1.05, bz) * 0.86, wx);
            }
            // put the window in
            vec3 win = mix(g, frame, max(fr, bar));
            float cover = ww * (a1 - a0) * ok;
            vec3 avgWin = mix(glass * 1.05, frame, 0.18);
            // (the sides of the opening: stone below, the wall's own stuff at the sides and over it)
            col = mix(col, mix(wallC * mix(0.9, 1.08, nz.r), qy < 0.0 && stoneSill > 0.5 ? stone : st == 6 ? frame : wallC, 0.7) * cheekC, cheek * (1.0 - fade));
            col = mix(col, win, set * (1.0 - fade));
            gBump *= 1.0 - inside;
            col = mix(col, mix(col, avgWin, cover), fade);
            gGlass = set * (1.0 - max(fr, bar)) * (1.0 - blind) * (1.0 - fade) + cover * fade * 0.8;
            if (st == 7) gGlass = 0.0;
            // Slight bow and mounting differences break up the continuous sky reflection.
            paneSlope += (vec2(fract(u) - 0.5, qy / max(winH, 0.1) - 0.5)
              + vec2(var, fract(var * 53.1)) - 0.5) * (0.034 * gGlass * (1.0 - fade));
            // the room shows through the glass; far away, lit windows at night become an average glow
            float pane = set * (1.0 - max(fr, bar));
            float lit = litW * uNight * (st == 7 ? 0.25 : 1.0);
            gEmis += room * pane * (1.0 - fade) * mix(vec3(1.0, 0.91, 0.8), mix(vec3(1.0, 0.57, 0.29), vec3(0.82, 0.93, 1.0), home ? var * 0.38 : var), uNight);
            // (from afar: each room its own lamp, offices whiter than homes, some bright and some dim)
            float hv = h21(cell * 1.7 + seed * 13.0), office = glassy ? step(0.38, fract(seed * 5.7)) : 0.0;
            vec3 lampC = mix(mix(vec3(1.0, 0.56, 0.24), vec3(1.0, 0.76, 0.48), hv), mix(vec3(1.0, 0.86, 0.66), vec3(0.78, 0.90, 1.0), hv), office);
            gEmis += lampC * mix(0.16, 0.95, hv * hv) * lit * cover * 0.62 * fade;
            // from afar a curtain wall's panes do not lie quite in one plane: the sky breaks up in it
            if (curtain > 0.5) {
              vec2 pc = floor(vec2(x / (bayW * 2.0), (y - yb) / (storey * 2.0)));
              float seenP = 1.0 - smoothstep(0.35, 1.1, max(fwidth(x / (bayW * 2.0)), fwidth(y / (storey * 2.0))));
              paneSlope += (vec2(h21(pc + seed * 3.0), h21(pc.yx + seed * 11.0)) - 0.5) * 0.05 * fade * seenP;
            }
            // the entrance: a door in the middle bay of the main wall, on the ground floor
            if (kind > 0.2) {
              float dw = st == 6 ? 1.0 : min(bayW * 0.8, 2.0), dh = st == 6 ? 2.1 : 2.6;
              // only where the ground floor meets the ground (not over a lower floor out of the slope)
              float dx2 = max(fwidth(x), 1e-4), dy2 = max(fwidth(y), 1e-4);
              float dm = isBay * (1.0 - smoothstep(dw * 0.5 - dx2, dw * 0.5 + dx2, abs(lx))) * (1.0 - smoothstep(dh - dy2, dh + dy2, y)) * step(0.05, y);
              float dfr = dm * (1.0 - (1.0 - smoothstep(dw * 0.5 - 0.1 - dx2, dw * 0.5 - 0.1 + dx2, abs(lx))) * (1.0 - smoothstep(dh - 0.1 - dy2, dh - 0.1 + dy2, y)));
              vec3 leaf = glassDoor > 0.5 ? glass * 0.7 : S2L(vec3(0.24, 0.14, 0.08));
              float transom = (1.0 - glassDoor) * step(dh - 0.6, y);
              leaf = mix(leaf, glass, transom);
              // Finish the existing entrance without changing its opening.
              float pairDoor = step(1.5, dw);
              float split = (1.0 - smoothstep(0.015, 0.035, abs(lx))) * pairDoor;
              float detail = 1.0 - smoothstep(0.015, 0.065, max(dx2,dy2));
              float edgeDist = min(dw * 0.5 - abs(lx), dh - y);
              leaf *= 0.64 + 0.36 * smoothstep(0.09,0.24,edgeDist);
              float pullX = mix(lx - dw * 0.30, abs(lx) - 0.12, pairDoor);
              float pull = (1.0 - smoothstep(0.013,0.03,abs(pullX))) *
                (1.0 - smoothstep(0.14,0.17,abs(y-1.04))) * detail;
              float rail = (1.0 - smoothstep(0.025,0.045,abs(y-dh+0.6))) * (1.0-glassDoor);
              leaf = mix(leaf, frame, rail);
              leaf = mix(leaf, vec3(0.58,0.48,0.30), pull);
              leaf = mix(leaf, vec3(0.19,0.18,0.16), (1.0-smoothstep(0.12,0.15,y))*detail);
              vec3 doorCol = mix(leaf, frame * (glassDoor > 0.5 ? 1.0 : 0.6), max(dfr, split * dm));
              col = mix(col, doorCol, dm * (1.0 - fade));
              gGlass = mix(gGlass, max(glassDoor,transom) * (1.0 - max(dfr,split)) * (1.0-pull) * (1.0-rail) * 0.8, dm);
              // the door's surround in stone on the older buildings
              float sur = isBay * (1.0 - glassDoor) * step(abs(lx), dw * 0.5 + 0.25) * step(y, dh + 0.3) * (1.0 - dm);
              col = mix(col, trim * mix(1.0, 0.82 + 0.36 * texture2D(uNoise, vec2(x, y) * 1.9).a, near), sur * stoneSill * (1.0 - fade));
              gBump *= 1.0 - max(dm, sur * stoneSill);
              gEmis *= 1.0 - dm * (1.0 - fade);
            }
          } else if (kind < 1.5 || kind > 3.5) {
            // ------------------------------------------------ flat roofs: membrane, gravel, green or solar
            vec4 nz = texture2D(uNoise, vWall.xy / 23.0);
            vec4 nz2 = texture2D(uNoise, vWall.xy / 4.0);
            bool light = (st == 3 || st == 4 || st == 5 || st == 9);
            // (tar and gravel, a dark grey: the aerial photograph of 1952. White sheets come with a new roof, some time from 1976 on)
            bool old = uYear < 1976.0 + 22.0 * fract(seed * 5.7);
            vec3 r = st == 7 ? vec3(0.36, 0.355, 0.345) : mix(vec3(0.1, 0.097, 0.092), vec3(0.2, 0.19, 0.175), clamp(fract(seed * 9.1) * 0.8 + nz.g * 0.3, 0.0, 1.0));
            if (light) r = old ? r * 1.25 : mix(vec3(0.4), vec3(0.52), nz.g);
            vec2 rp = vWall.xy;
            float pw = max(length(dFdx(rp)), length(dFdy(rp)));      // a pixel, in metres of roof
            if (kind > 3.5 && kind < 4.5) r = mix(vec3(0.17, 0.27, 0.1), vec3(0.3, 0.38, 0.16), nz2.r);
            if (kind > 4.5) {
              vec2 q = fract(vWall.xy / vec2(1.7, 1.05));
              float gap = max(step(0.95, q.x), step(0.93, q.y));
              r = mix(vec3(0.05, 0.08, 0.14), vec3(0.7), gap);
              gGlass = (1.0 - gap) * 0.7;
            }
            // the colour measured on the aerial photograph, with the same membrane/gravel grain
            if (mod(floor(vTint.a + 0.5), 2.0) > 0.5 && kind < 3.5) {
              // (a white roof is burnt out on the photograph: old white membrane sends back about 0.6 of the light, and it is
              // never even: dust lies in washes a few metres wide and the laps between its sheets keep it)
              r = S2L(vTint.rgb) * 0.92; r /= 1.0 + 0.45 * r;
              float pale = smoothstep(0.3, 0.55, r.g), wash = texture2D(uNoise, vWall.xy / 37.0 + 0.71).b * 0.6 + nz2.r * 0.4;
              r *= mix(vec3(mix(0.95, 1.04, nz.g)), mix(vec3(0.74, 0.72, 0.67), vec3(1.05), smoothstep(0.28, 0.66, wash)), pale);
            }
            col = r * mix(0.94, 1.05, nz2.g);
            if (kind < 3.5) {
              float wr = smoothstep(0.0, 30.0, vAge) * uWeather;
              vec4 n3 = clamp((texture2D(uNoise, rp / 11.0 + 0.37) - 0.5) * 3.0 + 0.5, 0.0, 1.0);
              vec4 n4 = clamp((texture2D(uNoise, rp / 47.0 + seed) - 0.5) * 3.0 + 0.5, 0.0, 1.0);
              // felt or membrane in sheets a metre wide: each its own tone, lapped along its edge, and joined end to end
              float row = floor(rp.x), run = rp.y / 11.0 + h21(vec2(row, seed)), sheet = 1.0 - smoothstep(0.25, 0.8, pw);
              float tone = h21(vec2(row, floor(run)) + seed * 7.0) - 0.5;
              float lap = 1.0 - smoothstep(0.03, 0.06 + pw, min(fract(rp.x), fract(run) * 11.0));
              col *= 1.0 + sheet * (0.26 * tone - 0.34 * lap * (1.0 - smoothstep(0.08, 0.3, pw)));
              // gravel, or the grit of an old sheet
              col *= 1.0 + (texture2D(uNoise, rp / 0.9).a - 0.5) * (light ? 0.35 : 0.8);
              // mended places: a square of new felt here and there
              vec2 pc = floor(rp / 6.0), ph = vec2(h21(pc + seed * 3.0), h21(pc.yx + seed * 5.0));
              vec2 pq = abs(rp - (pc + 0.3 + 0.4 * ph) * 6.0) - mix(vec2(0.4), vec2(1.5), fract(ph.yx * 9.7));
              float mend = step(0.62, fract(ph.x * 5.3 + ph.y)) * (1.0 - smoothstep(-pw, pw, max(pq.x, pq.y))) * wr;
              col *= mix(1.0, ph.y > 0.6 ? 1.14 : 0.72, mend);
              // broad dirt; where water stands and dries, a dark low place with a paler rim
              col *= mix(1.0, mix(0.72, 1.06, n4.g) * mix(0.86, 1.05, n3.r), wr);
              float pond = smoothstep(0.62, 0.82, n3.b);
              col *= 1.0 - wr * 0.24 * pond * (1.0 - 0.6 * smoothstep(0.9, 1.0, n3.b));
              col = mix(col, col * vec3(1.05, 0.98, 0.88), wr * 0.5);
              // beside the parapet: less sky, and the dirt that washes there
              if (vWall.z > 1.99) { float e = clamp(vWall.z - 2.0, 0.0, 1.0); col *= mix(0.55, 1.0, sqrt(e)) * mix(mix(0.75, 1.0, n3.a), 1.0, e); }
            }
            gRough = 0.92;
          } else if (kind < 2.5) {
            // ------------------------------------------------ pitched roofs: slate or shingles
            vec4 nz = texture2D(uNoise, vWall.xy / 9.0);
            vec3 r = st == 6 ? mix(vec3(0.2, 0.19, 0.18), vec3(0.34, 0.25, 0.2), seed) : mix(vec3(0.2, 0.21, 0.23), vec3(0.27, 0.28, 0.3), nz.r);
            if (mod(floor(vTint.a + 0.5), 2.0) > 0.5) { r = S2L(vTint.rgb) * 0.85; r *= mix(0.9, 1.1, nz.r) / (1.0 + 0.45 * r); }
            // (before today's covering, what every aerial photograph to the 1960s shows: a grey no paler than the brick)
            if (mod(floor(vTint.a + 0.5), 2.0) > 0.5 && uYear < 1976.0 + 22.0 * fract(seed * 5.7)) r *= min(1.0, (0.13 + 0.07 * fract(seed * 9.1)) / max(dot(r, vec3(0.3, 0.59, 0.11)), 1e-3));
            // the black streaks of algae on Southern shingle roofs, running down the slope, and
            // moss along the eaves; slate and metal stay cleaner
            float wr = smoothstep(5.0, 35.0, vAge) * mix(0.4, 1.0, fract(seed * 3.1)) * uWeather;
            vec3 Nr = cross(dFdx(vWPos), dFdy(vWPos));
            vec2 dn = normalize(Nr.xz + vec2(1e-5));
            float across = dot(vWall.xy, vec2(-dn.y, dn.x));                 // along the eaves
            // slates and shingles lie in courses, each half over its neighbours below and each a little its own shade
            float cr = floor(vWall.z / 0.17), sl = across / 0.26 + 0.5 * mod(cr, 2.0), near = 1.0 - smoothstep(0.05, 0.16, max(fwidth(across / 0.26), fwidth(vWall.z / 0.17)) * 0.17), one = h21(vec2(floor(sl), cr));
            float lap = max(1.0 - smoothstep(0.0, 0.14, fract(vWall.z / 0.17)), 0.6 * (1.0 - smoothstep(0.0, 0.07, fract(sl))));
            col = r * mix(0.85, 1.1, nz.g) * mix(1.0, mix(0.82, 1.14, one), near) * (1.0 - 0.4 * near * lap);
            if (st > 13) {
              // the halls': each its own grey, brown or green; what the photograph of 1961 shows, and the survey's year too
              vec4 nb = clamp((texture2D(uNoise, vWall.xy / 5.0) - 0.5) * 2.4 + 0.5, 0.0, 1.0);
              r = mix(vec3(0.17, 0.165, 0.152), vec3(0.27, 0.262, 0.236), clamp(nb.r * 0.7 + nz.g * 0.4, 0.0, 1.0));
              r *= mix(1.0, mix(0.72, 1.2, one), near) * (1.0 - 0.45 * near * lap);
              col = mix(r, r * vec3(1.12, 0.98, 0.86), step(0.86, fract(one * 7.7)) * near);
            }
            float alg = smoothstep(0.35, 0.85, clamp((texture2D(uNoise, vec2(across / 3.0 + seed * 5.0, vWall.z / 30.0)).b - 0.5) * 3.0 + 0.5, 0.0, 1.0));
            col *= 1.0 - wr * alg * (st == 6 ? 0.45 : 0.22);
            col = mix(col, col * vec3(0.8, 0.95, 0.6), wr * (1.0 - smoothstep(0.0, 1.2, vWall.z)) * 0.5);
            gRough = st > 13 ? 0.82 : 0.93;                     // (any glossier and a flat view of a dark roof is a picture of the sky)
          } else {
            col = vec3(0.12);
          }
          // under construction: the bare frame and floor slabs
          if (vK < 0.999) {
            float slab = step(fract(y / storey), 0.14);
            vec3 frm = mix(vec3(0.32, 0.31, 0.3), vec3(0.62, 0.6, 0.56), slab);
            // The envelope trails the structure by roughly one storey.
            float behind = (vLevel - vWPos.y) / max(storey, 2.8);
            float finish = max(smoothstep(0.3, 1.6, behind), smoothstep(0.86, 0.999, vK));
            if (kind < 0.5) {
              float pier = 1.0 - smoothstep(0.08, 0.18, abs(fract(x / 3.6 + 0.5) - 0.5) * 3.6);
              frm *= mix(0.34, 1.0, max(pier, slab));
            }
            col = mix(frm, col, finish);
            gGlass *= finish;
            gEmis *= finish;
          }
          // selected
          if (abs(vLook.w - uSel) < 0.5) { col = mix(col, vec3(1.0, 0.82, 0.42), 0.26); gEmis += vec3(0.30, 0.2, 0.06); }
          col = mix(col, vec3(dot(col, vec3(0.33))), uDim);
          // the GT switch: Georgia Tech's roofs in old gold, its walls warmed; everyone else's pale grey
          if (uGT > 0.0) {
            if (vTint.a > 1.5) {
              if (kind > 0.5 && kind < 2.5) col = mix(col, S2L(vec3(0.86, 0.74, 0.36)), 0.9 * uGT);
              else col = mix(col, col * vec3(1.12, 1.0, 0.78), 0.6 * uGT);
              gEmis += S2L(vec3(0.86, 0.74, 0.36)) * 0.05 * uGT;
            } else {
              col = mix(col, vec3(dot(col, vec3(0.3, 0.55, 0.15))) * 0.8 + 0.1, 0.85 * uGT);
              gGlass *= 1.0 - 0.7 * uGT;
            }
          }
          // a building going up, seen over its top: the floor slab where the work has reached
          // (on a finished one a face seen from behind is a gable that stands over a lower roof: its own wall, not a slab)
          if (!gl_FrontFacing && vLevel > 1e5) { if (st > 13) { col = wallC * 0.5; gGlass = 0.0; gEmis = vec3(0.0); } }
          else if (!gl_FrontFacing) { col = vec3(0.36, 0.35, 0.33) * mix(0.9, 1.05, texture2D(uNoise, vWPos.xz / 7.0).r); gGlass = 0.0; gEmis = vec3(0.0); }
          diffuseColor.rgb = col;
        }`)
      .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
        {
          // brick relief close up: the mortar joints set back (the normal map, on a frame from
          // the screen derivatives, taken outside the branch so they are defined)
          vec3 q0 = dFdx(-vViewPosition), q1 = dFdy(-vViewPosition);
          vec2 st0 = dFdx(gBUV), st1 = dFdy(gBUV);
          if (gBump > 0.01 && gl_FrontFacing) {
            vec3 nm = texture2D(tBrickN, gBUV).xyz * 2.0 - 1.0;
            nm.xy *= 0.9;
            vec3 N = normal;
            vec3 q1p = cross(q1, N), q0p = cross(N, q0);
            vec3 T = q1p * st0.x + q0p * st1.x, B = q1p * st0.y + q0p * st1.y;
            float det = max(dot(T, T), dot(B, B));
            float sc = det == 0.0 ? 0.0 : inversesqrt(det);
            normal = normalize(mix(N, normalize(T * (nm.x * sc) + B * (nm.y * sc) + N * nm.z), gBump));
          }
        }
        if (dot(paneSlope, paneSlope) > 0.0) {
          vec3 up = viewMatrix[1].xyz;
          normal = normalize(normal + cross(up, normal) * paneSlope.x + up * paneSlope.y);
        }
        if (!gl_FrontFacing && (vLevel < 1e5 || vLook.x > 13.5)) normal = normalize((viewMatrix * vec4(0.0, 1.0, 0.0, 0.0)).xyz);`)
      .replace('#include <roughnessmap_fragment>', `#include <roughnessmap_fragment>
        roughnessFactor = mix(gRough, 0.05, gGlass);`)
      .replace('#include <metalnessmap_fragment>', `#include <metalnessmap_fragment>
        metalnessFactor = mix(0.0, 0.55, gGlass);`)
      .replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
        totalEmissiveRadiance += gEmis;`)
      .replace('#include <lights_fragment_end>', `#include <lights_fragment_end>
        reflectedLight.directDiffuse *= gSun; reflectedLight.directSpecular *= gSun;`);
  };
  m.customProgramCacheKey = () => 'gt-buildings-40';
  return m;
}

// ---------------------------------------------------- contact shading --
// A soft dark band on the ground round each building's foot, on the
// building's own dates (the ground does not know which buildings stand).
// (2.6 m wide and fading outward: a pixel and a half from 600 m; made near the camera only, by cell: stream.js)
export function skirtCells(records, terrain, size = 250) {
  const cells = new Map(), mat = skirtMaterial();
  for (const r of records) {
    if (r.hidden || r.minH > 0.5 || r.look === 'deck' && r.minH > 0) continue;
    const k = (r.gone < 2026 ? 'p' : '') + Math.floor((r.cx || 0) / size) + ':' + Math.floor((r.cz || 0) / size);
    let c = cells.get(k); if (!c) cells.set(k, (c = { items: [], box: new THREE.Box3(), years: [Infinity, -Infinity] }));
    c.items.push(r); c.years[0] = Math.min(c.years[0], r.built - 2); c.years[1] = Math.max(c.years[1], r.gone + 2);
    for (const p of r.polys) for (const [x, z] of p[0]) c.box.expandByPoint(_b.set(x, r.base, z));
  }
  return [...cells.values()].map((c) => { const sphere = c.box.getBoundingSphere(new THREE.Sphere()); sphere.radius += 14; return { sphere, years: c.years, make: () => skirts(c.items, terrain, mat) }; });
}
function* skirts(records, terrain, mat) {
  const pos = new Grow(), life = new Grow(), alpha = new Grow(), idx = new Grow(Uint32Array);
  const W = 2.6;
  for (const r of records) {
    yield;
    // (z: the year its own source shows it, for a building placed by a rule (0: not one); the
    // switch "only what a source of this year shows", main.js setSourceOnly)
    const L = [lifeX(r), r.gone, sourceYear(r), 0];
    for (const poly of r.polys) {
      const ring = poly[0];
      const o = ringOrientation(ring);
      for (let i = 0; i < ring.length; i++) {
        const a = ring[i], b = ring[(i + 1) % ring.length];
        const len = Math.hypot(b[0] - a[0], b[1] - a[1]);
        if (len < 0.3) continue;
        const nx = ((b[1] - a[1]) / len) * o, nz = (-(b[0] - a[0]) / len) * o;
        const steps = Math.max(1, Math.ceil(len / 6));
        // (a pair of corners a step, the wall's foot and W out: each once, with an index)
        for (let k = 0; k <= steps; k++) {
          const t = k / steps, x = a[0] + (b[0] - a[0]) * t, z = a[1] + (b[1] - a[1]) * t, v = alpha.length;
          pos.push(x, terrain.heightAt(x, z) + 0.05, z, x + nx * W, terrain.heightAt(x + nx * W, z + nz * W) + 0.05, z + nz * W);
          life.push(...L, ...L); alpha.push(1, 0);
          if (k) idx.push(v - 2, v, v + 1, v - 2, v + 1, v - 1);
        }
      }
    }
  }
  if (!idx.length) return null;
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', pos.attribute(3));
  g.setAttribute('aLife', life.attribute(4));
  g.setAttribute('aA', alpha.attribute(1));
  g.setIndex(idx.attribute(1)); g.computeBoundingSphere(); g.boundingSphere.radius += 2;
  const mesh = new THREE.Mesh(g, mat);
  mesh.renderOrder = 1; mesh.name = 'contact-shadows';
  return mesh;
}
function skirtMaterial() {
  const m = new THREE.MeshBasicMaterial({ color: 0x000000, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2, side: THREE.DoubleSide });
  m.onBeforeCompile = (sh) => {
    sh.uniforms.uYear = BUILD.uYear; sh.uniforms.uSource = BUILD.uSource;
    sh.vertexShader = sh.vertexShader
      .replace('#include <common>', '#include <common>\nattribute vec4 aLife; attribute float aA; uniform float uYear, uSource; varying float vK; varying float vA;')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\n  float lx = uSource > 0.5 && aLife.z > 0.5 ? -aLife.z : aLife.x;\n  float gb = abs(lx), gd = lx < 0.0 ? 0.0005 : 0.85;\n  float gk = lx < 0.0 ? step(gb - 0.01, uYear) : clamp((uYear - (gb - gd)) / gd, 0.0, 1.0);\n  gk = min(gk, clamp((aLife.y - uYear) / 0.3, 0.0, 1.0));\n  vK = gk; vA = aA;');
    sh.fragmentShader = sh.fragmentShader
      .replace('#include <common>', '#include <common>\nvarying float vK; varying float vA;')
      .replace('#include <alphamap_fragment>', '#include <alphamap_fragment>\n  float a2 = vA * vA, a8 = a2 * a2 * a2 * a2;\n  diffuseColor.a = (0.34 * a2 + 0.34 * a8) * vK;');
  };
  m.customProgramCacheKey = () => 'gt-skirt-3';
  return m;
}

// `spans`: [first vertex, end) of each piece (a record; a run of the ground's triangles); with
// none given, runs of `run` triangles in the geometry's own order (a grid's rows lie together)
export function quickRays(mesh, spans = null, run = 128) {
  const g = mesh.geometry, P = g.attributes.position.array, I = g.index ? g.index.array : null;
  const count = I ? I.length : P.length / 3;
  if (!spans) { spans = []; for (let v = 0; v < count; v += run * 3) spans.push([v, Math.min(count, v + run * 3)]); }
  const boxes = new Float32Array(spans.length * 6), sp = new Uint32Array(spans.length * 2);
  spans.forEach(([from, to], k) => {
    let x0 = Infinity, y0 = Infinity, z0 = Infinity, x1 = -Infinity, y1 = -Infinity, z1 = -Infinity;
    for (let v = from; v < to; v++) {
      const q = (I ? I[v] : v) * 3, x = P[q], y = P[q + 1], z = P[q + 2];
      if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; if (z < z0) z0 = z; if (z > z1) z1 = z;
    }
    boxes.set([x0, y0, z0, x1, y1, z1], k * 6); sp[k * 2] = from; sp[k * 2 + 1] = to;
  });
  mesh.raycast = rayOf(mesh, P, I, boxes, sp, null);
}

// the same for the buildings, a cell at a time: the positions in 16 bits, steps of a centimetre, which a click never tells (those of the past are
// in memory anyway: `keep`), and the cell's own index. A hit's face is counted over all the cells, from `base`
function raysIn(k, ranges, g, keep) {
  const N = k.to - k.from, boxes = new Float32Array(N * 6), sp = new Uint32Array(N * 2), all = [Infinity, Infinity, Infinity, -Infinity, -Infinity, -Infinity];
  for (let q = 0; q < N; q++) {
    const b = [Infinity, Infinity, Infinity, -Infinity, -Infinity, -Infinity], { start, end } = ranges[k.from + q];
    for (let v = start - k.base; v < end - k.base; v++) for (let a = 0; a < 3; a++) { const x = k.pos[k.index[v] * 3 + a]; if (x < b[a]) b[a] = x; if (x > b[a + 3]) b[a + 3] = x; }
    boxes.set(b, q * 6); sp[q * 2] = start - k.base; sp[q * 2 + 1] = end - k.base;
    for (let a = 0; a < 3; a++) { all[a] = Math.min(all[a], b[a]); all[a + 3] = Math.max(all[a + 3], b[a + 3]); }
  }
  if (keep) return { P: k.pos, I: g.index.array, C: null, boxes, sp, all, base: k.base };
  const C = [...all.slice(0, 3), ...[0, 1, 2].map((a) => (all[a + 3] - all[a]) / 65535 || 1)], Q = new Uint16Array(k.pos.length);
  for (let v = 0; v < Q.length; v++) { const a = v % 3; Q[v] = Math.round((k.pos[v] - C[a]) / C[a + 3]); }
  return { P: Q, I: g.index.array, C, boxes, sp, all, base: k.base };
}
const raysOf = (mesh, cells) => (raycaster, hits) => {
  for (const c of cells) {
    _box.min.fromArray(c.all); _box.max.fromArray(c.all, 3);
    if (raycaster.ray.intersectsBox(_box)) rayPieces(mesh, c.P, c.I, c.boxes, c.sp, c.C, raycaster, hits, c.base);
  }
};

const _box = new THREE.Box3(), _a = new THREE.Vector3(), _b = new THREE.Vector3(), _c = new THREE.Vector3(), _p = new THREE.Vector3();
// (at the module's level: a function made inside a builder would keep all it built)
const rayOf = (mesh, P, I, boxes, sp, C) => (raycaster, hits) => rayPieces(mesh, P, I, boxes, sp, C, raycaster, hits);
const NONE = [0, 0, 0, 1, 1, 1];
function rayPieces(mesh, P, I, boxes, spans, C, raycaster, hits, base = 0) {
  const [cx, cy, cz, sx, sy, sz] = C || NONE;
  const ray = raycaster.ray, cull = mesh.material.side === THREE.FrontSide;
  for (let k = 0, n = spans.length / 2; k < n; k++) {
    const o = k * 6;
    _box.min.set(boxes[o], boxes[o + 1], boxes[o + 2]); _box.max.set(boxes[o + 3], boxes[o + 4], boxes[o + 5]);
    if (!ray.intersectsBox(_box)) continue;
    for (let v = spans[k * 2], e = spans[k * 2 + 1]; v < e; v += 3) {
      const i = (I ? I[v] : v) * 3, j = (I ? I[v + 1] : v + 1) * 3, l = (I ? I[v + 2] : v + 2) * 3;
      _a.set(P[i] * sx + cx, P[i + 1] * sy + cy, P[i + 2] * sz + cz); _b.set(P[j] * sx + cx, P[j + 1] * sy + cy, P[j + 2] * sz + cz); _c.set(P[l] * sx + cx, P[l + 1] * sy + cy, P[l + 2] * sz + cz);
      if (!ray.intersectTriangle(_a, _b, _c, cull, _p)) continue;
      const distance = ray.origin.distanceTo(_p);
      if (distance < raycaster.near || distance > raycaster.far) continue;
      hits.push({ distance, point: _p.clone(), faceIndex: (base + v) / 3, object: mesh });
    }
  }
}
