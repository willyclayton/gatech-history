// The halls east of the field as they are built, from their measured blocks (data/halls.js): steep slate roofs cut off at a flat deck, gables with copings and
// kneelers, bays, towers and porches; windows and doors are drawn parts set into the walls (hallParts.js, shared/render/elevations.js). They go into the
// buildings' own mesh (buildings.js), so they rise and fall by its clock. Wall kinds: SURF, read by its shader.
import * as THREE from 'three';
import { elevations } from '../../shared/render/elevations.js';
import { HALL_PARTS, TWIN } from './hallParts.js';
import { hallTop } from './data/halls.js';

export const SURF = { brick: 0.1, stone: 0.18, metal: 0.2, pane: 0.3 };     // (brick: + 0.02 with quoins where the run begins, + 0.04 where it ends; pane: + 0.1 or 0.15 where the sashes were changed later)
let sheet = null;
export const hallSheet = () => (sheet ||= elevations(THREE, HALL_PARTS));

const OUT = { w: [-1, 0, 0], e: [1, 0, 0], n: [0, 0, -1], s: [0, 0, 1] }, EDGE = { w: 0, n: 1, e: 2, s: 3 };
const EAVE = 0.35, RAISED = 0.3, BAND = 0.22, TOOTH = 0.15;
const at = (side, plane, t, y, out = 0) => (side === 'w' ? [plane - out, y, t] : side === 'e' ? [plane + out, y, t] : side === 'n' ? [t, y, plane - out] : [t, y, plane + out]);
const alongX = (side) => side === 'n' || side === 's';
const spanOf = (b, side) => (alongX(side) ? [b.box[0], b.box[2]] : [b.box[1], b.box[3]]);

// a block with its slopes worked out: s, metres up for each in; D, how far in the deck begins
function solve(b) {
  if (b.flat) return { ...b, hips: '', g: [], D: 0 };
  let s = b.s || 1; const [x0, z0, x1, z1] = b.box, rise = b.top - b.e;
  for (const [pair, w] of [['we', x1 - x0], ['ns', z1 - z0]]) if ([...pair].every((c) => b.hip.includes(c)) && rise / s > 0.43 * w) s = rise / (w / 2);
  const D = rise / s;
  return { ...b, s, D, hips: b.hip, g: (b.g || []).map(([side, a, c, e, r]) => ({ side, a, c, m: (a + c) / 2, e, r, k: (r - e) / ((c - a) / 2), deep: Math.min(D, (r - b.e) / s) })) };
}
// how high a block stands at a place (its roof there)
function solid(b, x, z, pad = 0) {
  const [x0, z0, x1, z1] = b.box; if (x < x0 - pad || x > x1 + pad || z < z0 - pad || z > z1 + pad) return -Infinity;
  const d = { w: x - x0, n: z - z0, e: x1 - x, s: z1 - z }; let v = b.top;
  if (b.flat) return b.deck !== undefined && Math.min(d.w, d.n, d.e, d.s) > 0.3 ? b.deck : v;
  for (const c of b.hips) v = Math.min(v, b.e + b.s * Math.max(0, d[c]));
  for (const g of b.g) { const t = alongX(g.side) ? x : z; if (t > g.a && t < g.c && d[g.side] < g.deep) v = Math.max(v, g.e + g.k * Math.min(t - g.a, g.c - t)); }
  return v;
}

export function addHall(B, r, H, look, tri, KIND) {
  const S = hallSheet(), base = H.base, life = [r.show ? -r.show : r.undated ? -r.built : r.built, r.swap ? -r.gone : r.gone, r.base, base + hallTop(H)];
  const bl = H.b.map(solve), ground = (x, z) => (B.ground ? B.ground(x, z) - base : 0);
  const up = (p) => [p[0], p[1] + base, p[2]];
  const quad = (a, b, c, d, wa, wb, wc, wd, out, lf = life) => { tri(B, up(a), up(b), up(c), wa, wb, wc, lf, look, out); tri(B, up(a), up(c), up(d), wa, wc, wd, lf, look, out); };
  const plain = (kind) => [0, 0, 1, kind];
  const face = (a, b, c, d, kind, out) => quad(a, b, c, d, plain(kind), plain(kind), plain(kind), plain(kind), out);
  const box = (x0, y0, z0, x1, y1, z1, kind, lid = kind) => {
    face([x0, y0, z0], [x0, y0, z1], [x0, y1, z1], [x0, y1, z0], kind, OUT.w); face([x1, y0, z0], [x1, y0, z1], [x1, y1, z1], [x1, y1, z0], kind, OUT.e);
    face([x0, y0, z0], [x1, y0, z0], [x1, y1, z0], [x0, y1, z0], kind, OUT.n); face([x0, y0, z1], [x1, y0, z1], [x1, y1, z1], [x0, y1, z1], kind, OUT.s);
    face([x0, y1, z0], [x1, y1, z0], [x1, y1, z1], [x0, y1, z1], lid, [0, 1, 0]);
  };
  const boxOn = (side, plane, t0, t1, y0, y1, o0, o1, kind, lid) => { const p = at(side, plane, t0, y0, o0), q = at(side, plane, t1, y1, o1); box(Math.min(p[0], q[0]), y0, Math.min(p[2], q[2]), Math.max(p[0], q[0]), y1, Math.max(p[2], q[2]), kind, lid); };
  const slate = (p, e) => [p[0], p[2], p[1] - e, KIND.pitched], deck = (p) => [p[0], p[2], 1, KIND.flat];
  const fan = (pts, w, out) => { for (let i = 1; i + 1 < pts.length; i++) tri(B, up(pts[0]), up(pts[i]), up(pts[i + 1]), w(pts[0]), w(pts[i]), w(pts[i + 1]), life, look, out); };

  // one drawn part, its foot's middle at p0; T: the way along it (unit), t0..t1 and y0..y1: the piece of it to draw (from its middle and its foot)
  const later = !H.dark ? 0 : H.dark < 2015 ? 0.1 : 0.15;
  const pane = (name, p0, T, out, t0, t1, y0, y1, stone = false) => {
    const a = S.at[name], h = heightOf(name), twin = h < a.h, id = Math.abs(Math.sin(p0[0] * 12.9 + p0[1] * 37.7 + p0[2] * 78.2) * 43758.5) % 1;
    const flags = Math.min(0.999, id) + (h > 4 ? 2 : 0) + (stone ? 4 : 0), kind = SURF.pane + (twin ? later : 0), lf = [life[0], life[1], life[2], base + p0[1] + h - 0.3];
    const P = (t, y) => [p0[0] + T[0] * t, p0[1] + y, p0[2] + T[2] * t], w = (t, y) => [a.x + t, a.y + y, flags, kind];
    quad(P(t0, y0), P(t1, y0), P(t1, y1), P(t0, y1), w(t0, y0), w(t1, y0), w(t1, y1), w(t0, y1), out, lf);
  };
  // the places a bay, a door or a stack takes up on a wall: no window there
  const taken = [...(H.oriel || []).map((q) => [q[0], q[1], q[2] - q[3] / 2, q[2] + q[3] / 2, q[6], q[7] + (q[8] || 0)]), ...(H.part || []).map((q) => [q[0], q[1], q[2] - S.at[q[4]].w / 2, q[2] + S.at[q[4]].w / 2, q[3], q[3] + S.at[q[4]].h])];

  bl.forEach((b, i) => {
    // the highest other block just outside this wall; a wall in one plane with an earlier block's is that block's
    const cover = (side, t) => { const p = at(side, b.box[EDGE[side]], t, 0, 0.15); let v = -Infinity; bl.forEach((o, j) => { if (j !== i) { const n = solid(o, p[0], p[2]); v = Math.max(v, n, j < i && n === -Infinity ? solid(o, p[0], p[2], 0.16) + RAISED : -Infinity); } }); return v; };
    for (const side of 'wens') {
      const plane = b.box[EDGE[side]], [t0, t1] = spanOf(b, side), out = OUT[side], T = alongX(side) ? [1, 0, 0] : [0, 0, 1], hip = b.hips.includes(side), gs = b.g.filter((g) => g.side === side);
      const [lo, hi] = alongX(side) ? 'we' : 'ns', inG = (t) => gs.find((g) => t > g.a && t < g.c);
      // the wall's top at t, and whether it stands up there as a gable with a coping
      const top = (t) => { if (b.flat) return b.top; const g = inG(t); if (hip) return g ? g.e + g.k * Math.min(t - g.a, g.c - t) : b.e; return Math.min(b.top, b.hips.includes(lo) ? b.e + b.s * (t - t0) : 99, b.hips.includes(hi) ? b.e + b.s * (t1 - t) : 99); };
      const raised = (t) => !b.flat && (!hip || !!inG(t));
      const turns = [t0, t1, ...gs.flatMap((g) => [g.a, g.m, g.c])];
      if (!b.flat && !hip) { if (b.hips.includes(lo)) turns.push(t0 + b.D); if (b.hips.includes(hi)) turns.push(t1 - b.D); }
      const meets = bl.flatMap((o, j) => (j === i ? [] : [spanOf(o, side)[0], spanOf(o, side)[1]]));
      const cuts = (more) => [...turns, ...more].map((t) => Math.min(t1, Math.max(t0, t))).sort((p, q) => p - q).filter((t, k, a) => !k || t - a[k - 1] > 0.01);
      const spans = (list) => list.slice(1).map((t, k) => [list[k], t]);
      const seen = (a, c) => Math.min(cover(side, a + 0.02), cover(side, (a + c) / 2), cover(side, c - 0.02));
      const land = (t) => { const p = at(side, plane, t, 0, 0.1); return ground(p[0], p[2]); };

      // the windows
      const wins = [], rows = b.rows || [], step = rows.length > 1 ? rows[1] - rows[0] : 9, all = [...rows]; for (let y = rows[0] - step; y > -8; y -= step) all.push(y);
      const put = (t, name, sills) => { for (const sill of sills) {
        const w = S.at[name].w / 2, y0 = sill - HALL_PARTS[name][3], y1 = y0 + heightOf(name), whole = name === 'stairdoor' || name === 'stair' || name === 'arcade';
        if (t - w < t0 - 0.02 || t + w > t1 + 0.02 || y1 > Math.min(top(t - w), top(t + w)) - (raised(t) ? -0.1 : 0.12)) continue;
        if (!whole && sill < Math.max(land(t - w), land(t + w)) + 0.3 || Math.max(cover(side, t - w), cover(side, t), cover(side, t + w)) > y0) continue;
        if (taken.some((q) => q[0] === side && Math.abs(q[1] - plane) < 2 && q[3] > t - w + 0.25 && q[2] < t + w - 0.25 && q[5] > y0 + 0.1 && q[4] < y1 - 0.1)) continue;
        if (wins.some((q) => q.t1 > t - w && q.t0 < t + w && q.y1 > y0 && q.y0 < y1)) continue;
        wins.push({ t, t0: t - w, t1: t + w, y0, y1, name });
      } };
      if (b.on?.[side]) for (const [t, name, sills] of b.on[side]) put(t, name, sills || all);
      else if (rows.length) {
        const open = (t) => cover(side, t) < b.top - (b.flat ? 1 : b.top - b.e + 1); let from = null;
        const stretch = (a, c) => { if (c - a < 1.7) return; const n = Math.max(1, Math.round((c - a) / (b.bays?.[side] || H.bay || 3.3))); for (let k = 0; k < n; k++) put(a + (k + 0.5) * (c - a) / n, H.win, all); };
        for (const [a, c] of spans(cuts(meets))) if (open((a + c) / 2)) { if (from === null) from = a; if (gs.some((g) => Math.abs(g.a - c) < 0.02 || Math.abs(g.c - c) < 0.02)) { stretch(from, c); from = null; } } else if (from !== null) { stretch(from, a); from = null; }
        if (from !== null) stretch(from, t1);
      }

      // the wall, strip by strip from the ground (or the roof it rises from) to its top
      const free = (t, d) => { const p = at(side, plane, t + d, 0, -0.15); return !bl.some((o, j) => j !== i && solid(o, p[0], p[2]) > b.top - 4); }, q0 = free(t0, -0.15), q1 = free(t1, 0.15), quoin = H.quoin || b.quoin;
      for (const [a, c] of spans(cuts([...meets, ...wins.flatMap((w) => [w.t0, w.t1])]))) {
        const par = raised((a + c) / 2) ? RAISED : 0, ya = top(a + 1e-4) + par, yc = top(c - 1e-4) + par, cov = seen(a, c), foot = cov > -99 ? cov - RAISED : Math.min(land(a), land(c)) - 1;
        if (foot > Math.max(ya, yc) - 0.02) continue;
        const g = inG((a + c) / 2), run = g ? [g.a, g.c] : [t0, t1], q = quoin ? (g && g.a > t0 + 0.1 || q0 && run[0] < t0 + 0.1 ? 1 : 0) + (g && g.c < t1 - 0.1 || q1 && run[1] > t1 - 0.1 ? 2 : 0) : 0;
        const kind = b.stone ? SURF.stone : SURF.brick + 0.02 * q, w = (t, y) => [t - run[0], y, run[1] - run[0], kind];
        const blank = (y0, y1, y2 = y1) => { if (Math.max(y1, y2) - y0 > 0.005) quad(at(side, plane, a, y0), at(side, plane, c, y0), at(side, plane, c, y2), at(side, plane, a, y1), w(a, y0), w(c, y0), w(c, y2), w(a, y1), out); };
        let y = foot;
        for (const p of wins.filter((p) => p.t0 < a + 0.02 && p.t1 > c - 0.02 && p.y0 >= foot).sort((p, q) => p.y0 - q.y0)) { if (p.y0 > y) blank(y, p.y0); pane(p.name, at(side, plane, p.t, p.y0), T, out, a - p.t, c - p.t, 0, p.y1 - p.y0, !!b.stone); y = p.y1; }
        blank(y, Math.max(y, ya), Math.max(y, yc));
      }
      // stone bands, clear of the windows
      B.fine = true;
      for (const y of b.band || []) for (const [a, c] of spans(cuts([...meets, ...wins.filter((w) => w.y0 < y + BAND && w.y1 > y).flatMap((w) => [w.t0, w.t1])]))) {
        const m = (a + c) / 2; if (cover(side, m) > y || land(m) > y - 0.1 || Math.min(top(a + 1e-3), top(c - 1e-3)) < y + BAND || wins.some((w) => w.t0 < m && w.t1 > m && w.y0 < y + BAND && w.y1 > y) || c - a < 0.03) continue;
        const P = (t, h, o) => at(side, plane, t, h, o), a_ = a < t0 + 0.01 && q0 ? a - 0.07 : a, c_ = c > t1 - 0.01 && q1 ? c + 0.07 : c;
        face(P(a_, y, 0.07), P(c_, y, 0.07), P(c_, y + BAND, 0.07), P(a_, y + BAND, 0.07), SURF.stone, out); face(P(a_, y + BAND, 0.07), P(c_, y + BAND, 0.07), P(c, y + BAND + 0.05, 0), P(a, y + BAND + 0.05, 0), SURF.stone, [0, 1, 0]);
      }
      B.fine = false;
      if (b.flat) continue;
      // copings along the gables, with a kneeler where each begins
      for (const [a, c] of spans(cuts([]))) {
        const m = (a + c) / 2; if (!raised(m) || cover(side, m) > top(m)) continue;
        const ya = top(a + 1e-4) + RAISED, yc = top(c - 1e-4) + RAISED, P = (t, y, o) => at(side, plane, t, y, o);
        face(P(a, ya + 0.1, 0.07), P(c, yc + 0.1, 0.07), P(c, yc + 0.1, -0.36), P(a, ya + 0.1, -0.36), SURF.stone, [0, 1, 0]);
        face(P(a, ya - 0.06, 0.07), P(c, yc - 0.06, 0.07), P(c, yc + 0.1, 0.07), P(a, ya + 0.1, 0.07), SURF.stone, out);
        face(P(a, ya - 0.6, -0.36), P(c, yc - 0.6, -0.36), P(c, yc + 0.1, -0.36), P(a, ya + 0.1, -0.36), SURF.stone, out.map((v) => -v));
        for (const [t, y, y2, d] of [[a, ya, yc, 1], [c, yc, ya, -1]]) if (y2 > y + 0.5) { B.fine = true; boxOn(side, plane, t - d * 0.1, t + d * 0.42, y - 0.42, y + 0.3, -0.38, 0.1, SURF.stone); B.fine = false; }
      }
      if (!hip) continue;
      // the slope, and its eaves with a gutter beyond the wall
      const lo_ = b.hips.includes(lo) ? b.D : 0, hi_ = b.hips.includes(hi) ? b.D : 0, w = (p) => slate(p, b.e);
      fan([at(side, plane, t0, b.e), at(side, plane, t1, b.e), at(side, plane, t1 - hi_, b.top, -b.D), at(side, plane, t0 + lo_, b.top, -b.D)], w, [0, 1, 0]);
      for (const [a, c] of spans(cuts(meets))) {
        const m = (a + c) / 2; if (inG(m) || cover(side, m) > b.e - 0.3) continue;
        const a_ = a < t0 + 0.01 && b.hips.includes(lo) ? a - EAVE : a, c_ = c > t1 - 0.01 && b.hips.includes(hi) ? c + EAVE : c, y = b.e - EAVE * b.s;
        fan([at(side, plane, a, b.e), at(side, plane, c, b.e), at(side, plane, c_, y, EAVE), at(side, plane, a_, y, EAVE)], w, [0, 1, 0]);
        face(at(side, plane, a_, y - 0.14, EAVE), at(side, plane, c_, y - 0.14, EAVE), at(side, plane, c_, y + 0.01, EAVE), at(side, plane, a_, y + 0.01, EAVE), SURF.metal, out);
        B.fine = true; face(at(side, plane, a_, y - 0.13, EAVE), at(side, plane, c_, y - 0.13, EAVE), at(side, plane, c, y - 0.13), at(side, plane, a, y - 0.13), KIND.under, [0, -1, 0]); B.fine = false;
      }
      // the gables' own roofs, back to where they meet the slope
      for (const g of gs) for (const [t, o] of [[g.a, -1], [g.c, 1]]) {
        const d0 = Math.max(0, (g.e - b.e) / b.s), n = at(side, 0, o, 1, 0);
        fan([at(side, plane, t, g.e), at(side, plane, g.m, g.r), at(side, plane, g.m, g.r, -Math.max(g.deep, d0)), at(side, plane, t, g.e, -d0)], (p) => slate(p, g.e), alongX(side) ? [o, 1, 0] : [0, 1, o]);
        if (d0 > 0.05) fan([at(side, plane, t, b.e), at(side, plane, t, g.e), at(side, plane, t, g.e, -d0)], () => plain(SURF.brick), alongX(side) ? [o, 0, 0] : [0, 0, o]);
      }
    }
    const [x0, z0, x1, z1] = b.box;
    if (b.flat) {
      // a parapet with its coping round a low roof; battlements
      const t = 0.3, y = b.top, f = b.deck ?? y - 0.45, ix0 = x0 + t, iz0 = z0 + t, ix1 = x1 - t, iz1 = z1 - t;
      if (ix1 - ix0 < 0.4 || iz1 - iz0 < 0.4) { face([x0, y, z0], [x1, y, z0], [x1, y, z1], [x0, y, z1], SURF.stone, [0, 1, 0]); return; }
      for (const [a, c, d, e] of [[[x0, z0], [x1, z0], [ix1, iz0], [ix0, iz0]], [[x1, z0], [x1, z1], [ix1, iz1], [ix1, iz0]], [[x1, z1], [x0, z1], [ix0, iz1], [ix1, iz1]], [[x0, z1], [x0, z0], [ix0, iz0], [ix0, iz1]]]) {
        face([a[0], y, a[1]], [c[0], y, c[1]], [d[0], y, d[1]], [e[0], y, e[1]], SURF.stone, [0, 1, 0]);
        const n = [(x0 + x1) / 2 - (d[0] + e[0]) / 2, 0, (z0 + z1) / 2 - (d[1] + e[1]) / 2]; face([e[0], f - 0.05, e[1]], [d[0], f - 0.05, d[1]], [d[0], y, d[1]], [e[0], y, e[1]], SURF.brick, n);
      }
      fan([[ix0, f, iz0], [ix1, f, iz0], [ix1, f, iz1], [ix0, f, iz1]], deck, [0, 1, 0]);
      if (b.merlons) for (const side of 'wens') { const [a, c] = spanOf(b, side), n = Math.round((c - a - 0.6) / 1.2), k = (c - a - 0.6) / n; for (let j = alongX(side) ? 1 : 0; j <= n - (alongX(side) ? 1 : 0); j++) boxOn(side, b.box[EDGE[side]], a + j * k, a + j * k + 0.6, y - 0.02, y + b.merlons, -t, 0, SURF.brick, SURF.stone); }
      if (b.posts) for (const x of [x0 - 0.12, x1 - 0.68]) for (const z of [z0 - 0.12, z1 - 0.68]) { box(x, y - 2, z, x + 0.8, y + 1, z + 0.8, SURF.brick, SURF.stone); box(x - 0.06, y + 0.72, z - 0.06, x + 0.86, y + 1.05, z + 0.86, SURF.stone); }
    } else {
      const d = (c) => (b.hips.includes(c) ? b.D : 0), p = [x0 + d('w'), z0 + d('n'), x1 - d('e'), z1 - d('s')];
      if (p[2] - p[0] > 0.05 && p[3] - p[1] > 0.05) fan([[p[0], b.top, p[1]], [p[2], b.top, p[1]], [p[2], b.top, p[3]], [p[0], b.top, p[3]]], deck, [0, 1, 0]);
    }
  });

  // bays and oriels: stone, canted, with a window on each face
  for (const [side, plane, t, w, f, dep, foot, top, rise, rows] of H.oriel || []) {
    const y0 = foot > -0.9 ? foot : ground(...((p) => [p[0], p[2]])(at(side, plane, t, 0, dep))) - 0.5, pts = [[t - w / 2, 0], [t - f / 2, dep], [t + f / 2, dep], [t + w / 2, 0]], P = ([a, o], y) => at(side, plane, a, y, o);
    for (let k = 0; k < 3; k++) {
      const a = pts[k], c = pts[k + 1], A = P(a, 0), C = P(c, 0), L = Math.hypot(C[0] - A[0], C[2] - A[2]), T = [(C[0] - A[0]) / L, 0, (C[2] - A[2]) / L], o = at(side, 0, k - 1, 0, k === 1 ? 1 : 0.6); o[1] = 0; if (L < 0.1) continue;
      const mid = [(A[0] + C[0]) / 2, 0, (A[2] + C[2]) / 2]; let y = y0; const Q = (u, h) => [mid[0] + T[0] * u, h, mid[2] + T[2] * u];
      for (const [sill, front, flank] of rows) { const name = k === 1 ? front : flank; if (!name || S.at[name].w > L + 0.02) continue; const pw = S.at[name].w / 2, a0 = sill - HALL_PARTS[name][3], h = heightOf(name);
        face(Q(-L / 2, y), Q(L / 2, y), Q(L / 2, a0), Q(-L / 2, a0), SURF.stone, o); pane(name, [mid[0], a0, mid[2]], T, o, -pw, pw, 0, h, true);
        if (L / 2 - pw > 0.01) for (const s of [-1, 1]) face(Q(s * L / 2, a0), Q(s * pw, a0), Q(s * pw, a0 + h), Q(s * L / 2, a0 + h), SURF.stone, o); y = a0 + h; }
      face(Q(-L / 2, y), Q(L / 2, y), Q(L / 2, top), Q(-L / 2, top), SURF.stone, o);
      if (rise) fan([P(a, top), P(c, top), at(side, plane, t + (c[0] - t) * 0.55, top + rise, 0), at(side, plane, t + (a[0] - t) * 0.55, top + rise, 0)], () => plain(SURF.metal), [o[0], 1, o[2]]);
      if (foot > -0.9) fan([P(a, y0), P(c, y0), at(side, plane, t, y0 - 0.9, 0)], () => plain(SURF.stone), [o[0], -1, o[2]]);
    }
    if (!rise) fan(pts.map((p) => P(p, top)), () => plain(SURF.stone), [0, 1, 0]);
  }
  for (const [side, plane, t, foot, name] of H.part || []) { const a = S.at[name], T = alongX(side) ? [1, 0, 0] : [0, 0, 1], p = at(side, plane, t, foot), stone = bl.some((b) => b.stone && Math.abs(b.box[EDGE[side]] - plane) < 0.1 && spanOf(b, side)[0] < t && spanOf(b, side)[1] > t) || (H.oriel || []).some((q) => q[0] === side && Math.abs(q[2] - t) < 0.2 && Math.abs(q[1] - plane) > 0.3); pane(name, p, T, OUT[side], -a.w / 2, a.w / 2, 0, a.h, stone); }
  for (const [side, plane, ts, w, d, foot, y1, y2] of H.butt || []) for (const t of ts) {
    boxOn(side, plane, t - w / 2, t + w / 2, foot, y1, 0, d, SURF.brick); const P = (s, y, o) => at(side, plane, t + s * (w / 2 + 0.05), y, o);
    face(P(-1, y1 - 0.12, d + 0.06), P(1, y1 - 0.12, d + 0.06), P(1, y1 + 0.35, d + 0.06), P(-1, y1 + 0.35, d + 0.06), SURF.stone, OUT[side]); face(P(-1, y1 + 0.35, d + 0.06), P(1, y1 + 0.35, d + 0.06), P(1, y2, 0), P(-1, y2, 0), SURF.stone, OUT[side].map((v, k) => (k === 1 ? 1 : v)));
    for (const s of [-1, 1]) fan([P(s, y1 - 0.12, 0), P(s, y1 - 0.12, d + 0.06), P(s, y1 + 0.35, d + 0.06), P(s, y2, 0)], () => plain(SURF.stone), alongX(side) ? [s, 0, 0] : [0, 0, s]);
  }
  for (const [x0, z0, x1, z1, top] of H.stack || []) { box(x0, top - 6, z0, x1, top - 0.3, z1, SURF.brick); box(x0 - 0.08, top - 0.3, z0 - 0.08, x1 + 0.08, top, z1 + 0.08, SURF.stone, SURF.metal); }
  B.fine = true;
  for (const [side, plane, t, y0, y1] of H.pipe || []) { boxOn(side, plane, t - 0.06, t + 0.06, y0, y1, 0.02, 0.14, SURF.metal); boxOn(side, plane, t - 0.16, t + 0.16, y1 - 0.35, y1, 0, 0.26, SURF.metal); }
  B.fine = false;
}
const heightOf = (name) => { const h = HALL_PARTS[name][1]; return /^(g\d|s6|attic|m2|m4|p\d)/.test(name) ? h - TWIN : h; };
