// Measured walls of the campus's later buildings (data/facades.js): a wall is put together from flat and standing pieces, side by side and floor by floor,
// where the photographs show them. They go into the buildings' own mesh (buildings.js) and rise and fall by its clock; behind them the outline's wall
// stands without the style's windows. Two kinds of surface: a solid (a material of MATS) and a pane (a kind of PANES), read by the shader below.
import { MATS, PANES } from './data/facades.js';

export const FRONT_KIND = { solid: 0.46, pane: 0.48 };
const MI = Object.fromEntries(Object.keys(MATS).map((k, i) => [k, i])), PI_ = Object.fromEntries(Object.keys(PANES).map((k, i) => [k, i]));
const rgb = (h) => [0, 2, 4].map((k) => parseInt(h.slice(k, k + 2), 16) / 255);
const f = (v) => (+v).toFixed(4), v4 = (a) => `vec4(${a.map(f).join(', ')})`;

// a side's line, left to right as one stands before it, cut at its bends: where u metres along it lies, `o` metres out
function line(p) {
  const P = []; for (let i = 0; i < p.length; i += 2) P.push([p[i], p[i + 1]]);
  const S = []; let L = 0;
  for (let i = 0; i + 1 < P.length; i++) { const dx = P[i + 1][0] - P[i][0], dz = P[i + 1][1] - P[i][1], l = Math.hypot(dx, dz); if (l < 1e-3) continue; S.push({ a: P[i], t: [dx / l, dz / l], n: [-dz / l, dx / l], u0: L, u1: L + l }); L += l; }
  return { S, L };
}
const lines = new WeakMap(), lineOf = (s) => { let l = lines.get(s); if (!l) lines.set(s, (l = line(s.p))); return l; };

// is this stretch of an outline's wall one that a measured side stands before? (then the style's windows are left off it)
export function covered(F, a, b) {
  if (F.plain || F.all) return true;
  const mx = (a[0] + b[0]) / 2, mz = (a[1] + b[1]) / 2, l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, ex = (b[0] - a[0]) / l, ez = (b[1] - a[1]) / l;
  for (const s of F.sides) for (const g of lineOf(s).S) {
    if (Math.abs(ex * g.t[0] + ez * g.t[1]) < 0.94) continue;
    const u = (mx - g.a[0]) * g.t[0] + (mz - g.a[1]) * g.t[1], d = (mx - g.a[0]) * g.n[0] + (mz - g.a[1]) * g.n[1], half = l / 2;
    if (Math.abs(d) < (s.reach || 1.2) && Math.min(u + half, g.u1 - g.u0) - Math.max(u - half, 0) > Math.min(l, g.u1 - g.u0) * 0.5) return true;
  }
  return false;
}

// a band all the way round the outline, its corners mitred, inner ones too
function eave(B, r, ring, look, life, tri, mat, y0, y1, out) {
  const P = ring.filter((p, i) => { const q = ring[(i + 1) % ring.length]; return Math.hypot(p[0] - q[0], p[1] - q[1]) > 0.05; }), n = P.length; if (n < 3) return;
  let A = 0; for (let i = 0; i < n; i++) { const p = P[i], q = P[(i + 1) % n]; A += p[0] * q[1] - q[0] * p[1]; }
  const s = A > 0 ? 1 : -1, N = P.map((p, i) => { const q = P[(i + 1) % n], l = Math.hypot(q[0] - p[0], q[1] - p[1]); return [(q[1] - p[1]) / l * s, -(q[0] - p[0]) / l * s]; });
  const O = P.map((p, i) => { const a = N[(i + n - 1) % n], b = N[i], k = out / Math.max(0.3, 1 + a[0] * b[0] + a[1] * b[1]); return [p[0] + (a[0] + b[0]) * k, p[1] + (a[1] + b[1]) * k]; });
  const lf = [life[0], life[1], life[2], y1], quad = (a, b, c, d, w, o) => { tri(B, a, b, c, w, w, w, lf, look, o); tri(B, a, c, d, w, w, w, lf, look, o); };
  for (let i = 0; i < n; i++) {
    const j = (i + 1) % n, a = P[i], b = P[j], c = O[j], d = O[i], w = [Math.atan2(N[i][1], N[i][0]), 0, MI[mat], FRONT_KIND.solid];
    quad([d[0], y0, d[1]], [c[0], y0, c[1]], [c[0], y1, c[1]], [d[0], y1, d[1]], w, [N[i][0], 0, N[i][1]]);
    quad([a[0], y1, a[1]], [b[0], y1, b[1]], [c[0], y1, c[1]], [d[0], y1, d[1]], w, [0, 1, 0]); quad([a[0], y0, a[1]], [b[0], y0, b[1]], [c[0], y0, c[1]], [d[0], y0, d[1]], w, [0, -1, 0]);
  }
}

// how high the roof stands over a point (tops: a building's parts, each its outline and height), -1 outside it
export function topAt(tops, x, z) {
  if (!tops.sorted) { tops.sort((a, b) => b.h - a.h); tops.sorted = true; }      // (the highest first: the first one over the place is the answer)
  for (const t of tops) if (x > t.x0 && x < t.x1 && z > t.z0 && z < t.z1) {
    let hit = false; const r = t.ring;
    for (let i = 0, j = r.length - 1; i < r.length; j = i++) if ((r[i][1] > z) !== (r[j][1] > z) && x < r[i][0] + (z - r[i][1]) * (r[j][0] - r[i][0]) / (r[j][1] - r[i][1])) hit = !hit;
    if (hit) return t.h;
  }
  return -1;
}

// how high a roof fitted to the survey (catalog.js, applyPitched: its faces) stands over a point, -1 beside it
function skelAt(S, x, z) {
  let h = -1;
  for (const F of S.f) {
    let hit = false; for (let i = 0, j = F.length - 1; i < F.length; j = i++) if ((F[i][2] > z) !== (F[j][2] > z) && x < F[i][0] + (z - F[i][2]) * (F[j][0] - F[i][0]) / (F[j][2] - F[i][2])) hit = !hit;
    if (!hit) continue;
    // (its plane by its largest triangle: from a sliver, corners rounded to a decimetre throw it metres out)
    const a = F[0]; let d = 0, b, c; for (let k = 1; k + 1 < F.length; k++) for (let m = k + 1; m < F.length; m++) { const p = F[k], q = F[m], e = (p[0] - a[0]) * (q[2] - a[2]) - (q[0] - a[0]) * (p[2] - a[2]); if (Math.abs(e) > Math.abs(d)) { d = e; b = p; c = q; } }
    if (Math.abs(d) < 0.5) continue;
    const u = ((x - a[0]) * (c[2] - a[2]) - (c[0] - a[0]) * (z - a[2])) / d, v = ((b[0] - a[0]) * (z - a[2]) - (x - a[0]) * (b[2] - a[2])) / d; h = Math.max(h, a[1] + u * (b[1] - a[1]) + v * (c[1] - a[1]));
  }
  return h;
}

// the walls all round an outline, as sides: corner to corner (a curve is one wall), cut where the roof over them steps; `foot`: the roof they stand on; `juts`: the wall stands before its neighbours, `nook`: behind both
function rounds(r, F) {
  const out = [];
  for (const [ring] of r.polys) {
    const P = ring.filter((p, i) => { const q = ring[(i + 1) % ring.length]; return Math.hypot(p[0] - q[0], p[1] - q[1]) > 0.05; }); let A = 0; for (let i = 0, j = P.length - 1; i < P.length; j = i++) A += P[j][0] * P[i][1] - P[i][0] * P[j][1];
    if (A > 0) P.reverse();     // (so that a wall runs left to right as one stands before it)
    const n = P.length; if (n < 3) continue;
    const D = P.map((p, i) => { const q = P[(i + 1) % n], l = Math.hypot(q[0] - p[0], q[1] - p[1]); return [(q[0] - p[0]) / l, (q[1] - p[1]) / l, l]; }), soft = (i) => { const a = D[(i + n - 1) % n], b = D[i % n]; return a[0] * b[0] + a[1] * b[1] > 0.9; };
    let s0 = 0; while (s0 < n && soft(s0)) s0++;
    for (let i = s0; i < s0 + n;) {
      const pts = [P[i % n]]; let j = i; do { pts.push(P[(j + 1) % n]); j++; } while (j < s0 + n && soft(j)); const bend = Math.acos(Math.min(1, D[i % n][0] * D[(j - 1) % n][0] + D[i % n][1] * D[(j - 1) % n][1])) > 0.5; const out90 = (k) => { const a = D[(k + n - 1) % n], b = D[k % n]; return a[0] * b[1] - a[1] * b[0] < 0; }, juts = out90(i) && out90(j), nook = !out90(i) && !out90(j); i = j;
      const l = line(pts.flat()), at = (u) => { const g = l.S.find((q) => u <= q.u1) || l.S[l.S.length - 1]; return [g.a[0] + g.t[0] * (u - g.u0), g.a[1] + g.t[1] * (u - g.u0), g.n]; };
      const N = Math.max(1, Math.ceil(l.L / (r.skel ? 1 : 1.5))), H = []; for (let k = 0; k < N; k++) { const [x, z, m] = at(((k + 0.5) / N) * l.L); H.push([r.skel && !r.zone && !F.level ? Math.max(r.h, skelAt(r.skel, x - m[0] * 0.25, z - m[1] * 0.25)) : r.zone ? r.h : r.tops ? topAt(r.tops, x - m[0] * 0.5, z - m[1] * 0.5) : r.h, r.tops ? topAt(r.tops, x + m[0] * 0.6, z + m[1] * 0.6) : -1]); }
      for (let k = 0; k < N;) {
        // (under a fitted roof the height is its own over the wall, and a gable's climbs: the wall is square up to the lowest of it, `peak` the highest)
        const own = r.skel && !r.zone && !F.level; let e = k + 1; while (e < N && Math.abs(H[e][0] - H[own ? e - 1 : k][0]) < (own ? 1.5 : 1) && Math.abs(H[e][1] - H[k][1]) < 1) e++;
        const u0 = (k / N) * l.L, u1 = (e / N) * l.L, foot = H[k][1], hs = H.slice(k, e).map((q) => q[0]), peak = Math.max(...hs), top = own ? Math.min(...hs) : Math.max(r.h, H[k][0]); k = e;
        if (u1 - u0 < (F.min ?? 2.5) || top < 0 || (r.zone ? foot < 0 : foot >= 0) || foot > top - 2) continue;     // (a part's own walls are those that stand on another part's roof; the outer ones are the outline's)
        const a = at(u0), b = at(u1), p = [a[0], a[1]]; for (const g of l.S) if (g.u1 > u0 + 0.01 && g.u1 < u1 - 0.01) p.push(g.a[0] + g.t[0] * (g.u1 - g.u0), g.a[1] + g.t[1] * (g.u1 - g.u0)); p.push(b[0], b[1]);
        const c = at((u0 + u1) / 2); if (F.sides.some((q) => lineOf(q).S.some((g) => { const u = (c[0] - g.a[0]) * g.t[0] + (c[1] - g.a[1]) * g.t[1], d = (c[0] - g.a[0]) * g.n[0] + (c[1] - g.a[1]) * g.n[1]; return Math.abs(d) < (q.reach || 1.2) && u > 0 && u < g.u1 - g.u0 && g.n[0] * c[2][0] + g.n[1] * c[2][1] > 0.7; }))) continue;
        const lo = foot < 0 ? -99 : foot, w = { top, peak, foot: lo, x: c[0], z: c[1], n: c[2], bend, juts, nook };
        out.push({ p, q: (L) => (own && top > r.h + 0.4 ? [['#', 0, L, r.h - 0.1, top]] : []).concat(F.all(L, w) || []).filter((q) => q[4] > lo + 0.4 && q[3] < Math.max(top, own ? peak : 0) - 0.2).map((q) => (q[3] < lo ? [q[0], q[1], q[2], lo, ...q.slice(4)] : q)) });
      }
    }
  }
  return out;
}

export function addFronts(B, r, F, look, life, tri) {
  const base = r.base;
  if (F.eave && !r.partOf) for (const poly of r.polys) for (const [mat, y0, y1, out] of F.eave) eave(B, r, poly[0], look, life, tri, mat, y0 + base, y1 + base, out);
  for (const s of [...(r.partOf && !r.frontOnly && !r.frontOf ? [] : F.sides), ...(F.all ? rounds(r, F) : [])]) {
    const { S, L } = lineOf(s);
    const quad = (g, u0, u1, y0, y1, o0, o1, w, lf, out) => {     // (from o0 at y0 to o1 at y1; level when y0 = y1, across the wall when u0 = u1)
      const P = (u, y, o) => [g.a[0] + g.t[0] * (u - g.u0) + g.n[0] * o, y + base, g.a[1] + g.t[1] * (u - g.u0) + g.n[1] * o];
      const A = P(u0, y0, o0), C = P(u1, y0, u0 === u1 ? o1 : o0), D = P(u1, y1, o1), E = P(u0, y1, u0 === u1 ? o0 : o1), W = [w(u0, y0), w(u1, y0), w(u1, y1), w(u0, y1)];
      tri(B, A, C, D, W[0], W[1], W[2], lf, look, out); tri(B, A, D, E, W[0], W[2], W[3], lf, look, out);
    };
    const each = (u0, u1, fn) => { for (const g of S) { const a = Math.max(u0, g.u0), b = Math.min(u1, g.u1); if (b - a > 0.004) fn(g, a, b, a === u0, b === u1); } };
    const solid = (u0, u1, y0, y1, out, mat, from = 0) => {
      const lf = [life[0], life[1], life[2], base + y1];
      if (MI[mat] === undefined) console.warn('facades: no material', mat, r.id);
      B.fine = Math.min(u1 - u0, y1 - y0) < 0.13;
      each(u0, u1, (g, a, b, first, last) => {
        const n = [g.n[0], 0, g.n[1]], t = [g.t[0], 0, g.t[1]], way = Math.atan2(g.n[1], g.n[0]), w = (u, y) => [way, y, MI[mat] ?? 0, FRONT_KIND.solid];   // (way: which way the wall faces)
        quad(g, a, b, y0, y1, out, out, w, lf, n);
        if (out - from < 0.03) return;
        quad(g, a, b, y1, y1, from, out, w, lf, [0, 1, 0]); quad(g, a, b, y0, y0, from, out, w, lf, [0, -1, 0]);
        if (first) quad(g, a, a, y0, y1, from, out, w, lf, t.map((v) => -v)); if (last) quad(g, b, b, y0, y1, from, out, w, lf, t);
      });
      B.fine = false;
    };
    const pane = (u0, u1, y0, y1, kind, o = 0.1) => {
      if (u1 - u0 > 120) { const m = (PANES[kind]?.m || 1) * 40; for (let u = u0; u < u1 - 0.01; u += m) pane(u, Math.min(u1, u + m), y0, y1, kind, o); return; }     // (a pane's width travels with its kind and a number of its own, 0 to 7, in one: width up to 127, 64 kinds)
      const W = Math.min(127.9, u1 - u0), z = ((PI_[kind] ?? 0) + 64 * Math.floor(Math.abs(Math.sin((S[0].a[0] + u0 * 1.7 + S[0].a[1]) * 12.9) * 97) % 8)) * 128 + W, w = (u, y) => [u - u0, y - y0, z, FRONT_KIND.pane], lf = [life[0], life[1], life[2], base + y1];
      if (PI_[kind] === undefined) console.warn('facades: no pane', kind, r.id);
      each(u0, u1, (g, a, b) => quad(g, a, b, y0, y1, o, o, w, lf, [g.n[0], 0, g.n[1]]));
    };
    // a gable end over the wall: a triangle with some depth behind it
    const gable = (u0, u1, y0, y1, out, mat, deep) => {
      const g = S.find((q) => (u0 + u1) / 2 <= q.u1) || S[S.length - 1], um = (u0 + u1) / 2, lf = [life[0], life[1], life[2], base + y1], way = Math.atan2(g.n[1], g.n[0]), w = [way, 0, MI[mat] ?? 0, FRONT_KIND.solid], P = (u, y, o) => [g.a[0] + g.t[0] * (u - g.u0) + g.n[0] * o, y + base, g.a[1] + g.t[1] * (u - g.u0) + g.n[1] * o], bk = deep !== undefined ? out - deep : out - (y1 - y0) * 1.6;
      tri(B, P(u0, y0, out), P(u1, y0, out), P(um, y1, out), w, w, w, lf, look, [g.n[0], 0, g.n[1]]);
      for (const [a, sg] of [[u0, -1], [u1, 1]]) { const o = [g.t[0] * sg, 1, g.t[1] * sg]; tri(B, P(a, y0, out), P(um, y1, out), P(um, y1, bk), w, w, w, lf, look, o); tri(B, P(a, y0, out), P(um, y1, bk), P(a, y0, bk), w, w, w, lf, look, o); }
    };
    // a leaning column, from u0 at y0 to u1 at y1, `d` thick
    const lean = (u0, u1, y0, y1, out, mat, d) => {
      const g = S.find((q) => (u0 + u1) / 2 <= q.u1) || S[S.length - 1], lf = [life[0], life[1], life[2], base + y1], way = Math.atan2(g.n[1], g.n[0]), w = [way, 0, MI[mat] ?? 0, FRONT_KIND.solid], h = d / 2;
      const P = (u, y, o) => [g.a[0] + g.t[0] * (u - g.u0) + g.n[0] * o, y + base, g.a[1] + g.t[1] * (u - g.u0) + g.n[1] * o], C = [[-h, -h], [h, -h], [h, h], [-h, h]];
      for (let i = 0; i < 4; i++) { const [a, b] = C[i], [c, e] = C[(i + 1) % 4], m = [(a + c) / d, (b + e) / d], o = [g.t[0] * m[0] + g.n[0] * m[1], 0, g.t[1] * m[0] + g.n[1] * m[1]], p = P(u0 + a, y0, out + b), q = P(u0 + c, y0, out + e), r2 = P(u1 + c, y1, out + e), t = P(u1 + a, y1, out + b); tri(B, p, q, r2, w, w, w, lf, look, o); tri(B, p, r2, t, w, w, w, lf, look, o); }
    };
    for (const q of s.q(L)) {
      // ['/mat', u0, u1, y0, y1, out, thick]: a leaning column
      // [kind, u0, u1, y0, y1, ...]: a pane [name, u0, u1, y0, y1, out?], or a solid ['+mat', u0, u1, y0, y1, out, from?]
      if (q[0][0] === '/') { lean(q[1], q[2], q[3], q[4], q[5] ?? 0.05, q[0].slice(1), q[6] ?? 0.3); continue; }
      if (q[2] - q[1] < 0.02 || q[4] - q[3] < 0.02) continue;
      if (q[0][0] === '^') { gable(q[1], q[2], q[3], q[4], q[5] ?? 0.05, q[0].slice(1), q[6]); continue; }
      // ('#': the building's own wall, up to the eaves a fitted roof has here: its lowest eaves are where the outline's wall stops)
      if (q[0] === '#') { each(q[1], q[2], (g, a, b) => quad(g, a, b, q[3], q[4], 0.01, 0.01, (u, y) => [u, y, 0.5, 0.02], [life[0], life[1], life[2], base + q[4]], [g.n[0], 0, g.n[1]])); continue; }
      if (q[0][0] === '+') solid(q[1], q[2], q[3], q[4], q[5] ?? 0.05, q[0].slice(1), q[6]); else pane(q[1], q[2], q[3], q[4], q[0], q[5]);
    }
  }
}

// the shader's part: tables of the materials and panes, and one function for both
export const FRONT_GLSL = /* glsl */`
  const vec4 F_MAT[${Object.keys(MATS).length}] = vec4[${Object.keys(MATS).length}](${Object.values(MATS).map((m) => v4([...rgb(m[0]), m[1]])).join(', ')});
  const vec4 F_PANE[${Object.keys(PANES).length}] = vec4[${Object.keys(PANES).length}](${Object.values(PANES).map((p) => v4([p.m || 0, p.t || 0, p.f ?? 0.05, p.deep ?? 0.12])).join(', ')});
  const vec4 F_GLASS[${Object.keys(PANES).length}] = vec4[${Object.keys(PANES).length}](${Object.values(PANES).map((p) => v4([...rgb(p.glass || '27323a'), p.kind || 0])).join(', ')});
  const vec4 F_FRAME[${Object.keys(PANES).length}] = vec4[${Object.keys(PANES).length}](${Object.values(PANES).map((p) => v4([...rgb(p.frame || 'c9c9c4'), p.shade ?? 0.25])).join(', ')});
  vec3 frontStuff(vec3 c, float cls, float along, float up, float gy, float seed, float px, float near) {
    // classes: 1 brick, 2 concrete, 3 metal or panel, 4 glazed tile
    float wx = smoothstep(0.0, 40.0, vAge) * uWeather; vec4 nz = texture2D(uNoise, vec2(along * 0.03 + seed * 7.0, up * 0.05));
    if (cls < 1.5) {
      vec2 buv = vec2(along / 1.704, up / 0.804); float crs = floor(up / 0.067), bid = h21(vec2(floor(along / 0.213 + 0.5 * mod(crs, 2.0)), crs) + seed * 17.0);
      vec4 kb = clamp((texture2D(uNoise, vec2(along / 19.0 + seed * 5.0, up / 11.0 + 0.4)) - 0.5) * 2.6 + 0.5, 0.0, 1.0);
      c = laidBrick(c, texture2D(tBrick, buv).rgb, mix(vec3(1.0), mix(vec3(0.82, 0.81, 0.85), vec3(1.13, 1.06, 0.99), bid) * (bid > 0.95 ? 0.78 : 1.0), near), near) * mix(vec3(0.88, 0.89, 0.91), vec3(1.09, 1.07, 1.04), kb.g);
      gBump = near * 0.85; gBUV = buv;
    } else if (cls < 2.5) c *= mix(1.0, dot(texture2D(tConc, vec2(along, up) / 2.0).rgb, vec3(0.33)) * 1.9, near * 0.7);
    else if (cls < 3.5) gRough = 0.5;
    else { vec2 q = abs(fract(vec2(along, up) / 0.2) - 0.5) * 0.2; c *= 1.0 - 0.22 * (1.0 - smoothstep(0.004, 0.012, min(0.1 - max(q.x, q.y), 0.1))) * (1.0 - smoothstep(0.006, 0.03, px)); gRough = 0.55; }
    vec4 sk = clamp((texture2D(uNoise, vec2(along / 2.6 + seed * 3.0, up / 38.0)) - 0.5) * 3.0 + 0.5, 0.0, 1.0);
    c *= mix(0.92, 1.06, nz.r) * mix(1.0, mix(0.88, 1.03, sk.g), wx * (cls > 1.5 && cls < 2.5 ? 1.3 : 0.7));
    return c * mix(0.8, 1.0, smoothstep(-0.1, 1.4, gy));
  }
  vec3 frontWall(float kind, float seed, vec3 wallC) {
    vec3 Nw = normalize(cross(dFdx(vWPos), dFdy(vWPos))); if (dot(Nw, cameraPosition - vWPos) < 0.0) Nw = -Nw;
    float along = abs(Nw.x) > 0.7 ? vWPos.z : vWPos.x, up = vWPos.y, gy = up - vGround;
    if (kind < 0.47) {
      if (abs(Nw.y) > 0.7) up = vWPos.z; float px = max(fwidth(along), fwidth(up));
      vec4 M = F_MAT[int(vWall.z + 0.5)]; gOut = 1.6 * vec3(cos(vWall.x), 0.0, sin(vWall.x));
      return frontStuff(M.a < 0.5 ? wallC : S2L(M.rgb), max(M.a, 1.0), along, up, abs(Nw.y) > 0.7 ? 9.0 : gy, seed, px, 1.0 - smoothstep(0.015, 0.09, px));
    }
    int i = int(floor(vWall.z / 128.0)); float own = float(i / 64); i -= (i / 64) * 64; vec4 A = F_PANE[i], G = F_GLASS[i], E = F_FRAME[i]; float W = mod(vWall.z, 128.0), x = vWall.x, y = vWall.y, H = y + vH;
    float ax = max(fwidth(x), 1e-4), ay = max(fwidth(y), 1e-4), aa = max(ax, ay), near = 1.0 - smoothstep(0.015, 0.09, aa);
    vec3 Tw = normalize(vec3(-Nw.z, 0.0, Nw.x) + vec3(1e-5)); if (dot(Tw, dFdx(vWPos)) * dFdx(x) + dot(Tw, dFdy(vWPos)) * dFdy(x) < 0.0) Tw = -Tw;
    vec3 V = normalize(vWPos - cameraPosition), d = vec3(dot(V, Tw), V.y, max(-dot(V, Nw), 0.04)); vec2 sun = vec2(0.0); float sunny = 0.0;
    #if NUM_DIR_LIGHTS > 0
    { vec3 sw = (vec4(directionalLights[0].direction, 0.0) * viewMatrix).xyz; float ln = dot(sw, Nw); if (ln > 0.02) { sun = clamp(vec2(dot(sw, Tw), sw.y) / ln, -9.0, 9.0); sunny = 1.0; } }
    #endif
    float deep = A.w * (1.0 - smoothstep(0.08, 0.3, aa)); vec2 q = vec2(x, y) + clamp(d.xy / d.z * deep, -5.0, 5.0);
    vec3 frame = S2L(E.rgb), glass = S2L(G.rgb);
    if (G.a > 0.5 && G.a < 1.5) {
      // a screen of pierced blocks: rounded openings in a lattice, dark behind, each block's own depth showing aslant
      float c = A.x; vec2 n = max(vec2(1.0), floor(vec2(W, H) / c + 0.5)), m = vec2(W, H) / n, f0 = abs(fract(vec2(x, y) / m) - 0.5), f1 = abs(fract((vec2(x, y) + clamp(d.xy / d.z * 0.14, -0.3, 0.3)) / m) - 0.5);
      vec2 e = vec2(ax / m.x, ay / m.y); float r0 = length(max(f0 - vec2(0.2), 0.0)) - 0.17, r1 = length(max(f1 - vec2(0.2), 0.0)) - 0.17, ee = max(e.x, e.y) + 0.01, far = smoothstep(0.25, 0.8, max(e.x, e.y));
      float hole = 1.0 - smoothstep(-ee, ee, r0), thru = hole * (1.0 - smoothstep(-ee, ee, r1)); hole = mix(hole, 0.5, far); thru = mix(thru, 0.36 * clamp(d.z * 1.4, 0.15, 1.0), far);
      vec3 s = frontStuff(frame, 2.0, along, up, gy, seed, aa, near); gGlass = 0.12 * thru; gEmis += vec3(1.0, 0.75, 0.45) * 0.3 * thru * uNight * step(0.5, h21(floor(vec2(x / 6.0, y / 3.0)) + seed));
      return mix(mix(s, s * 0.5, hole), glass * 0.5, thru);
    }
    // the opening's own sides, where the line of sight meets them before the glass
    vec2 lo = smoothstep(vec2(-ax, -ay), vec2(ax, ay), q), hi = 1.0 - smoothstep(vec2(W - ax, H - ay), vec2(W + ax, H + ay), q); float in1 = lo.x * lo.y * hi.x * hi.y;
    vec2 so = q + sun * deep; float sa = aa + 0.01, lit = sunny * smoothstep(-sa, sa, so.x) * (1.0 - smoothstep(W - sa, W + sa, so.x)) * smoothstep(-sa, sa, so.y) * (1.0 - smoothstep(H - sa, H + sa, so.y)); lit = mix(sunny, lit, step(0.01, deep));
    float open = step(1.5, G.a) * step(G.a, 2.5);                                                   // (2: an open ground floor: no glass)
    float n = A.x > 0.0 ? max(1.0, floor(W / A.x + 0.5)) : 1.0, m = W / n, fw = A.z * 0.5, thinX = 1.0 - smoothstep(fw * 0.7, fw * 3.0, ax), thinY = 1.0 - smoothstep(fw * 0.7, fw * 3.0, ay);
    float bx = min(abs(fract(q.x / m + 0.5) - 0.5) * m, 1e3), fx = mix(min(1.0, A.z / m), 1.0 - smoothstep(fw - ax, fw + ax, bx), thinX);
    // (t over 0: a rail so far above the foot; under 0: rails at that spacing all the way up)
    float ry = min(q.y, H - q.y), tt = abs(A.y), nt = A.y < 0.0 ? max(1.0, floor(H / tt + 0.5)) : 1.0; if (A.y > 0.0) ry = min(ry, abs(q.y - tt)); else if (A.y < 0.0) ry = abs(fract(q.y / (H / nt) + 0.5) - 0.5) * H / nt;
    float fy = mix(min(1.0, A.z * (A.y < 0.0 ? nt / H : 2.0 / H)), 1.0 - smoothstep(fw - ay, fw + ay, ry), thinY), bars = (1.0 - (1.0 - fx) * (1.0 - fy)) * step(0.001, A.z) * (1.0 - open);
    if (G.a > 2.5) {                                                                                 // (3: glass behind level sunshades)
      float lv = fract(q.y / 0.45), sh = smoothstep(0.0, 0.05 + ay * 2.0, lv) * (1.0 - smoothstep(0.42, 0.47 + ay * 2.0, lv)); bars = max(bars, mix(sh, 0.44, smoothstep(0.12, 0.4, ay)));
    }
    float fl = floor(up / 3.8), cell = floor(q.x / max(m * floor(3.2 / m + 0.5), 1.2)) + own * 3.0; float id = h21(vec2(cell, fl) + seed * 31.0), id2 = h21(vec2(fl, cell) + seed * 71.0);
    // the room behind
    float D = open > 0.5 ? 11.0 : 6.0, cy = min(H, 3.6), yy = mod(H - q.y, cy + 0.001), ty = d.y > 1e-4 ? yy / d.y : d.y < -1e-4 ? -(max(cy - yy, 0.05) + 0.4) / d.y : 1e5, t = min(D / d.z, ty), z = clamp(d.z * t / D, 0.0, 1.0);
    vec3 rc = t < ty ? S2L(mix(vec3(0.74, 0.7, 0.62), vec3(0.66, 0.7, 0.72), id)) * 0.75 : d.y > 0.0 ? S2L(vec3(0.8, 0.8, 0.77)) : S2L(vec3(0.36, 0.32, 0.27));
    if (open > 0.5) rc = t < ty ? wallC * 0.7 : d.y > 0.0 ? S2L(vec3(0.76, 0.74, 0.69)) : S2L(vec3(0.5, 0.48, 0.45));
    float on = step(id, mix(0.45, 0.12, uLate)) * uNight, seen = (1.0 - bars) * in1; vec3 room = rc * (0.16 * mix(1.0, 0.3, z) * (1.0 - uNight) + 0.95 * on) * (0.3 + 0.7 * d.z);
    if (open > 0.5) { float a = mix(0.62, 0.2, z) * (1.0 - uNight); gGlass = 0.0; return mix(wallC * 0.5, rc * a + rc * 0.25 * uNight, in1); }
    float drop = H < 4.5 && id2 < E.a ? mix(0.2, 0.9, fract(id * 9.3)) * H : 0.0, blind = drop > 0.0 ? smoothstep(H - drop - ay, H - drop + ay, q.y) : 0.0; seen *= 1.0 - blind;
    gGlass = seen * 0.95 + blind * in1 * (1.0 - bars) * 0.35; gEmis += room * seen * mix(vec3(1.0), vec3(1.0, 0.76, 0.5), uNight * (0.4 + 0.6 * id2));
    paneSlope = (vec2(h21(vec2(floor(q.x / m), fl)), h21(vec2(fl, floor(q.x / m) + 7.0))) - 0.5) * 0.03 * seen * (1.0 - smoothstep(0.1, 0.3, aa));
    vec3 g = mix(glass * mix(0.6, 1.0, id), S2L(vec3(0.74, 0.72, 0.66)), blind * 0.8); g = mix(g, frame, bars);
    float under = step(H, q.y); vec3 side = wallC * (under > 0.5 ? 0.45 : 0.72);
    gSun *= mix(0.25, 1.0, lit); return mix(side, g * mix(0.72, 1.0, smoothstep(0.0, 0.35, H - q.y)), in1);
  }
`;
