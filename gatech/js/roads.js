// Streets, walks, steps and crosswalks as real geometry laid on the ground,
// so their edges stay sharp however close the camera comes: asphalt with
// gutters, double yellow centre lines and white edge lines on the main
// streets, dashed lane lines where there are several lanes, zebra
// crosswalks, broom-finished sidewalks with their joints, and steps.
//
// The clock: the streets are dirt until the 1910s and paved by about 1930;
// paint appears after 1950; the walks are gravel before the 1920s; the
// Downtown Connector arrives in 1951 (the first sections near North Avenue
// opened 1950–1952).
import * as THREE from 'three';
import { TEX } from '../../shared/engine/materials.js';
import { BUILD, freeAfterUpload } from './buildings.js';
import { inCore, inAround, AROUND, TODAY_GL, NOW } from './ground.js';
import { inRing } from './catalog.js';
import { splitMesh } from './cells.js';
import { Grow } from './grow.js';

// class: [width m, code, major (centre line), lift m]
// codes: 0 street, 1 motorway, 2 walk, 3 crosswalk, 4 steps, 5 service
const CLS = {
  motorway: [23, 1, 0, 0.07], motorway_link: [8, 1, 0, 0.07], trunk: [15, 0, 1, 0.07], trunk_link: [7, 0, 0, 0.07],
  primary: [14, 0, 1, 0.07], primary_link: [7, 0, 0, 0.07], secondary: [12.5, 0, 1, 0.07], secondary_link: [6, 0, 0, 0.07],
  tertiary: [10.5, 0, 1, 0.065], tertiary_link: [6, 0, 0, 0.065], residential: [8.5, 0, 0, 0.06], unclassified: [7.5, 0, 0, 0.06],
  living_street: [6, 0, 0, 0.06], service: [5, 5, 0, 0.055], pedestrian: [6, 2, 0, 0.085],
  footway: [2.6, 2, 0, 0.12], path: [2.0, 2, 0, 0.1], cycleway: [2.8, 2, 0, 0.12], steps: [2.8, 4, 0, 0.13], track: [3, 5, 0, 0.055],
};
// steps wider than the map's line says, by a point of theirs: the long steps up to Couch's doors (a photograph from the street)
const WIDE_STEPS = [[-882.1, -645.4]];
// what a walk is made of (OSM surface; untagged walks are concrete)
const SURF = { concrete: 0, pavers: 1, brick: 2, asphalt: 3, gravel: 4, dirt: 5, wood: 6, grass: 5, metal: 0, rubber: 3 };

// nearYear(x, z): the first year a dated building stands near a point; walks
// (their own dates are not recorded) appear with the buildings they serve.
// old: the streets of the Sanborn maps since gone ({ streets: [{ p: [[x, z]], w, gone }] }) and
// until(x, z): the year a demolished building standing on a point of today's streets was gone
// (the street was not there while it stood)
// `old.send`: puts a finished group on the graphics card at once
export function buildRoads(osm, terrain, nearYear = () => 0, old = {}) {
  const { send } = old;
  const S = osm.scale;
  const until = old.until || (() => 0);
  // (an old street may have its own first year (`y`: the first picture that shows it), and may be
  // a path (`c: 'path'`, with its surface `s` and width `w`))
  const roads = osm.roads.concat((old.streets || []).map((o) => ({
    c: o.c || (o.w <= 5 ? 'service' : o.w >= 12 ? 'tertiary' : 'residential'), name: o.name, gone: o.gone, from: o.y, s: o.s, w: o.c ? o.w : undefined,
    p: o.p.map(([x, z]) => [x * S, z * S]),
  })));
  // (the map calls Techwood Drive south of Bobby Dodd Way concrete: the county's photographs of 2000 to 2022 show the asphalt running on)
  for (const r of roads) if (r.s === 'concrete' && CLS[r.c]?.[1] === 0 && (r.name || '').startsWith('Techwood')) r.s = 'asphalt';
  const key = (p) => p[0] * 100003 + p[1];
  // (the ways round the stadium, whose junctions, kerbs and crowns are drawn in full, as in The Flats; the campus's others as ribbons end to end)
  const byStadium = (r) => r.p.some(([x, z]) => inAround(x / S, z / S));
  // (the freeway's own tunnel under Fifth Street's deck is drawn: the deck is a bridge over it)
  const skip = (r) => r.tunnel && !(r.c === 'motorway' && terrain.inCut?.(r.p[0][0] / S, r.p[0][1] / S));
  // Where one way runs into another. The carriageways near the stadium, and the drives: a street has no kerb, gutter or line across the mouth of
  // another and a dropped kerb at a drive; a drive ends at the street's edge; a walk stops at the kerb and is a marked crossing beyond it.
  // (Each way used to run on to the middle of the next: kerbs lay across every junction, and a walk crossed North Avenue as a strip of concrete)
  const widthOf = (r) => { const w = CLS[r.c][0]; return r.lanes && !CLS[r.c][1] ? Math.max(w * 0.7, Math.min(w * 1.7, r.lanes * 3.4 + 1.2)) : w; };
  const plain = (r) => CLS[r.c] && !skip(r) && !r.gone && !r.bridge && !r.tunnel;
  const waysOf = (code) => roads.filter((r) => plain(r) && CLS[r.c][1] === code).map((r) => {
    const p = r.p.map(([x, z]) => [x / S, z / S]), hw = widthOf(r) / 2;
    return { r, p, hw, x0: Math.min(...p.map((q) => q[0])) - hw, x1: Math.max(...p.map((q) => q[0])) + hw, z0: Math.min(...p.map((q) => q[1])) - hw, z1: Math.max(...p.map((q) => q[1])) + hw };
  }).filter((q) => q.x1 > AROUND.x0 && q.x0 < AROUND.x1 && q.z1 > AROUND.z0 && q.z0 < AROUND.z1);
  const STREETS = waysOf(0), DRIVES = waysOf(5);
  // the way of a list whose surface holds a point, `m` metres inside its edge (square at its two ends, so that a street that carries on under another
  // way's number does not take the last metres of the one before it)
  const within = (list, x, z, m = 0, not = null) => list.find((q) => {
    if (q.r === not || x < q.x0 || x > q.x1 || z < q.z0 || z > q.z1) return false;
    const n = q.p.length - 1;
    for (let i = 0; i < n; i++) {
      const [ax, az] = q.p[i], ex = q.p[i + 1][0] - ax, ez = q.p[i + 1][1] - az, t = ((x - ax) * ex + (z - az) * ez) / (ex * ex + ez * ez || 1);
      if ((i === 0 && t < 0) || (i === n - 1 && t > 1)) continue;
      const u = Math.max(0, Math.min(1, t));
      if (Math.hypot(x - ax - ex * u, z - az - ez * u) < q.hw - m) return true;
    }
    return false;
  });
  // a line cut where a state read along it changes: [{ is, p }]
  const cutBy = (p, is) => {
    const out = [{ is: is(...p[0]), p: [p[0]] }];
    for (let i = 1; i < p.length; i++) {
      const [ax, az] = p[i - 1], [bx, bz] = p[i], n = Math.max(1, Math.ceil(Math.hypot(bx - ax, bz - az) / 0.5)), at = (t) => [ax + (bx - ax) * t, az + (bz - az) * t];
      for (let k = 1; k <= n; k++) {
        const cur = out[out.length - 1], s = is(...at(k / n));
        if (s !== cur.is) {
          let lo = (k - 1) / n, hi = k / n;
          for (let q = 0; q < 8; q++) { const m = (lo + hi) / 2; if (is(...at(m)) === cur.is) lo = m; else hi = m; }
          cur.p.push(at(hi)); out.push({ is: s, p: [at(hi)] });
        }
      }
      out[out.length - 1].p.push(p[i]);
    }
    return out;
  };
  // the corners. Where two streets' edges meet at a junction the kerb runs round in a curve: on the county's photographs of 2018 with a radius of
  // about 4 m on Bobby Dodd Way and Fowler Street, 6 m on North Avenue, and 12 m at the stadium's own corner of it. Each: its rim (the two edges'
  // lines from where they would meet to where the curve begins, and the curve)
  const CORNERS = [], RADIUS = [[247.5, 139.5, 12]];
  {
    const at = new Map();
    for (const q of STREETS) q.r.p.forEach((p, i) => {
      const n = q.p.length - 1, k = key(p), a = at.get(k) || at.set(k, []).get(k);
      if (i < n) a.push({ q, line: q.p.slice(i) });
      if (i > 0) a.push({ q, line: q.p.slice(0, i + 1).reverse() });
    });
    // a way's edge on one side, from its first point on (as the ribbon has it: mitred at the bends)
    const edge = (line, h) => line.map(([x, z], i) => {
      const u = [i - 1, i].map((j) => { if (j < 0 || j > line.length - 2) return null; const ex = line[j + 1][0] - line[j][0], ez = line[j + 1][1] - line[j][1], l = Math.hypot(ex, ez) || 1; return [-ez / l, ex / l]; }).filter(Boolean);
      const [a, b] = [u[0], u[u.length - 1]], d = 1 + a[0] * b[0] + a[1] * b[1];
      return [x + ((a[0] + b[0]) / d) * h, z + ((a[1] + b[1]) / d) * h];
    });
    // from a point on a line's piece `i`, `T` metres on
    const run = (line, i, p, T) => {
      const out = [p];
      for (let j = i; j < line.length - 1; j++) {
        const a = out[out.length - 1], b = line[j + 1], l = Math.hypot(b[0] - a[0], b[1] - a[1]);
        if (l >= T) { out.push([a[0] + ((b[0] - a[0]) * T) / l, a[1] + ((b[1] - a[1]) * T) / l]); return out; }
        out.push(b); T -= l;
      }
      return null;
    };
    for (const [k, all] of at) {
      if (all.length < 3) continue;
      for (const m of all) m.a = Math.atan2(m.line[1][1] - m.line[0][1], m.line[1][0] - m.line[0][0]);
      all.sort((a, b) => a.a - b.a);
      all.forEach((A, i) => {
        const B = all[(i + 1) % all.length], gap = (B.a - A.a + 4 * Math.PI) % (2 * Math.PI);
        if (gap < 0.6 || gap > 2.55) return;
        const ea = edge(A.line, A.q.hw), eb = edge(B.line, -B.q.hw);
        let I = null, ia = 0, ib = 0;
        for (ia = 0; ia < ea.length - 1 && !I; ia++) for (ib = 0; ib < eb.length - 1 && !I; ib++) {
          const [p, q, s, t] = [ea[ia], ea[ia + 1], eb[ib], eb[ib + 1]], ux = q[0] - p[0], uz = q[1] - p[1], vx = t[0] - s[0], vz = t[1] - s[1], d = ux * vz - uz * vx;
          if (Math.abs(d) < 1e-6) continue;
          const m = ((s[0] - p[0]) * vz - (s[1] - p[1]) * vx) / d, n = ((s[0] - p[0]) * uz - (s[1] - p[1]) * ux) / d;
          if (m >= 0 && m <= 1 && n >= 0 && n <= 1) I = [p[0] + ux * m, p[1] + uz * m];
        }
        if (!I) return;
        ia--; ib--;
        const main = [A, B].every((m) => CLS[m.q.r.c][2]), R = RADIUS.find((q) => Math.hypot(q[0] - I[0], q[1] - I[1]) < 4)?.[2] ?? (main && [A, B].some((m) => m.q.r.c === 'trunk') ? 6 : 4), T = R / Math.tan(gap / 2);
        const sa = run(ea, ia, I, T), sb = run(eb, ib, I, T);
        if (!sa || !sb) return;
        const [p, p1] = [sa[sa.length - 1], sa[sa.length - 2]], [t, t1] = [sb[sb.length - 1], sb[sb.length - 2]], h = (4 / 3) * Math.tan((Math.PI - gap) / 4) * R;
        const to = ([x, z], [u, v]) => { const l = Math.hypot(u - x, v - z) || 1; return [x + ((u - x) * h) / l, z + ((v - z) * h) / l]; }, c1 = to(p, p1), c2 = to(t, t1), arc = [];
        for (let n = 0; n <= 10; n++) { const f = n / 10, e = 1 - f; arc.push([0, 1].map((d) => e * e * e * p[d] + 3 * e * e * f * c1[d] + 3 * e * f * f * c2[d] + f * f * f * t[d])); }
        const node = A.line[0], l = Math.hypot(node[0] - I[0], node[1] - I[1]) || 1;
        CORNERS.push({ in: [I[0] + (node[0] - I[0]) / l, I[1] + (node[1] - I[1]) / l], sides: [sa, sb], arc, ring: [...sa, ...arc, ...sb.slice().reverse()], ways: [A.q.r, B.q.r], mid: [A, B].map(({ line: [p, q] }) => [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2]), x: I[0], z: I[1], r: T + 2 });
      });
    }
  }
  const nearLine = (line, x, z, d) => line.some(([bx, bz], i) => {
    if (!i) return false;
    const [ax, az] = line[i - 1], ex = bx - ax, ez = bz - az, t = Math.max(0, Math.min(1, ((x - ax) * ex + (z - az) * ez) / (ex * ex + ez * ez || 1)));
    return Math.hypot(x - ax - ex * t, z - az - ez * t) < d;
  });
  const near = (c, x, z) => Math.abs(x - c.x) < c.r && Math.abs(z - c.z) < c.r;
  const inCorner = (x, z) => CORNERS.some((c) => near(c, x, z) && inRing(c.ring, x, z));
  const len = (q) => q.reduce((a, b, i) => a + (i ? Math.hypot(b[0] - q[i - 1][0], b[1] - q[i - 1][1]) : 0), 0);
  const pieces = roads.flatMap((r) => {
    const c = CLS[r.c], code = c?.[1];
    if (!c || !plain(r) || code < 2 || !byStadium(r)) return [r];
    const p = r.p.map(([x, z]) => [x / S, z / S]), back = (q) => q.map(([x, z]) => [x * S, z * S]), long = (q) => q.some((a, i) => i && Math.hypot(a[0] - q[i - 1][0], a[1] - q[i - 1][1]) > 0.05);
    if (r.fw === 'crossing') {
      // (it is there from the year of the streets it crosses)
      const since = Math.max(0, ...p.flatMap((a, i) => (i ? [0.25, 0.5, 0.75].map((t) => [p[i - 1][0] + (a[0] - p[i - 1][0]) * t, p[i - 1][1] + (a[1] - p[i - 1][1]) * t]) : []))
        .map(([x, z]) => { const q = within(STREETS, x, z); return q ? until(x, z, q.r.name) : 0; }));
      return cutBy(p, (x, z) => !!(within(STREETS, x, z) || within(DRIVES, x, z)) || inCorner(x, z)).filter((q) => long(q.p)).map((q) => ({ ...r, p: back(q.p), since, fw: q.is ? 'crossing' : 'kerb' }));
    }
    const m = code === 5 ? 0.3 : 1;
    if (!p.some(([x, z], i) => within(STREETS, x, z, m) || (i && within(STREETS, (x + p[i - 1][0]) / 2, (z + p[i - 1][1]) / 2, m)))) return [r];
    // (a walk is cut a metre inside, or one mapped along the kerb would come apart; an end that was cut is then brought back to the kerb)
    const trim = (q) => { const c = cutBy(q, (x, z) => !!within(STREETS, x, z, 0.1)); return c.length > 1 && c[0].is && len(c[0].p) < 3 ? c.slice(1).flatMap((k, i) => (i ? k.p.slice(1) : k.p)) : q; };
    return cutBy(p, (x, z) => !!within(STREETS, x, z, m)).filter((q) => !q.is && long(q.p)).map(({ p: q }) => {
      if (code !== 5) { if (q[0] !== p[0]) q = trim(q); if (q[q.length - 1] !== p[p.length - 1]) q = trim(q.slice().reverse()).reverse(); }
      return { ...r, p: back(q) };
    }).filter((q) => long(q.p));
  });
  // where streets meet, paint stops short of the other one's edge; where a marked crossing lies, of the crossing. Two ways that only carry each other
  // on are no junction
  const arms = new Map(), crossed = new Set();
  for (const r of roads) {
    if (!CLS[r.c] || skip(r) || r.gone) continue;
    if (r.fw === 'crossing') { for (const p of r.p) crossed.add(key(p)); continue; }
    if (CLS[r.c][1] > 1) continue;
    r.p.forEach((p, i) => { const k = key(p), a = arms.get(k) || []; for (let q = 0; q < (i > 0) + (i < r.p.length - 1); q++) a.push([r, widthOf(r) / 2]); arms.set(k, a); });
  }
  // (the stadium's paving of 2003 on, data/yards.js: its rings to the drawn kerbs, a pavement ending on the kerb's own top)
  // (to the kerb as drawn, which goes over from one way's width to the next in 12 m to each side: `other`, below)
  const ease = (t) => (t >= 1 ? 0 : 1 - t * t * (3 - 2 * t));
  const drawn = (x, z) => STREETS.some((q) => {
    if (x < q.x0 - 2 || x > q.x1 + 2 || z < q.z0 - 2 || z > q.z1 + 2) return false;
    const n = q.p.length - 1;
    q.s ||= q.p.reduce((s, p, i) => (s.push(i ? s[i - 1] + Math.hypot(p[0] - q.p[i - 1][0], p[1] - q.p[i - 1][1]) : 0), s), []);
    q.e ||= [0, n].map((i) => { const a = arms.get(key(q.r.p[i])), o = a?.length === 2 && a.find(([r]) => r !== q.r && CLS[r.c][1] === 0); return o ? (o[1] - q.hw) / 2 : 0; });
    for (let i = 0; i < n; i++) {
      const [ax, az] = q.p[i], ex = q.p[i + 1][0] - ax, ez = q.p[i + 1][1] - az, t = ((x - ax) * ex + (z - az) * ez) / (ex * ex + ez * ez || 1);
      if ((i === 0 && t < 0) || (i === n - 1 && t > 1)) continue;
      const u = Math.max(0, Math.min(1, t)), s = q.s[i] + (q.s[i + 1] - q.s[i]) * u;
      if (Math.hypot(x - ax - ex * u, z - az - ez * u) < q.hw + q.e[0] * ease(s / 12) + q.e[1] * ease((q.s[n] - s) / 12)) return true;
    }
    return false;
  });
  const last = (from, dx, dz) => { let [x, z] = from, on = false; for (let i = 0; i < 600; i++, x += dx, z += dz) { const s = drawn(x, z) || inCorner(x, z); if (s) { on = true; break; } } return on ? [x, z] : from; };
  const K = { n: (x) => last([x, 131], 0, 0.02)[1] - 0.16, t: (z) => last([244, z], 0.02, 0)[0] - 0.16, b: (x) => last([x, -131], 0, -0.02)[1] + 0.16, e: (z) => last([266, z], -0.02, 0)[0] + 0.16 };
  const cornerAt = (x, z, dz) => { const C = CORNERS.reduce((a, c) => (Math.hypot(c.x - x, c.z - z) < Math.hypot((a?.x ?? 1e6) - x, (a?.z ?? 0) - z) ? c : a), null); return C ? C.arc.map(([u, v]) => [u - 0.11, v + dz]).sort((a, b) => a[1] - b[1]) : []; };
  K.corner = cornerAt(247, 139, -0.11); K.cornerN = cornerAt(252, -137, 0.11);
  const yards = (terrain.today && old.yards) || [];
  for (const Z of yards) { Z.flat = typeof Z.ring === 'function' ? Z.ring(K) : Z.ring; Z.x0 = Math.min(...Z.flat.map((p) => p[0])); Z.x1 = Math.max(...Z.flat.map((p) => p[0])); }
  if (yards.length) terrain.yards = yards;
  const pavedFrom = (x, z) => yards.reduce((y, Z) => (x > Z.x0 && x < Z.x1 && (!y || Z.y < y) && inRing(Z.flat, x, z) ? Z.y : y), 0);
  // (a mapped walk ends where the paving is laid over it)
  const ribbons = pieces.flatMap((r) => {
    const code = CLS[r.c]?.[1];
    if ((code !== 2 && code !== 4) || r.fw === 'crossing' || r.gone || r.bridge || !yards.length || !byStadium(r)) return [r];
    const cut = cutBy(r.p.map(([x, z]) => [x / S, z / S]), pavedFrom);
    return cut.length === 1 && !cut[0].is ? [r] : cut.filter((q) => len(q.p) > 0.05).map((q) => ({ ...r, p: q.p.map(([x, z]) => [x * S, z * S]), till: q.is || undefined }));
  });
  // (only the streets of the blocks where it is asked)
  const lines = roads.filter((r) => CLS[r.c] && !CLS[r.c][1] && !r.gone && r.p.some(([x, z]) => inAround(x / S, z / S, 400))).map((r) => ({ d: CLS[r.c][0] / 2 + 5, p: r.p.map(([x, z]) => [x / S, z / S]) }));
  const alongStreet = (x, z) => lines.some(({ d, p }) => p.some(([bx, bz], i) => {
    if (!i || Math.min(bx, p[i - 1][0]) - d > x || Math.max(bx, p[i - 1][0]) + d < x || Math.min(bz, p[i - 1][1]) - d > z || Math.max(bz, p[i - 1][1]) + d < z) return false;
    const ex = bx - p[i - 1][0], ez = bz - p[i - 1][1], px = x - p[i - 1][0], pz = z - p[i - 1][1], t = Math.max(0, Math.min(1, (px * ex + pz * ez) / (ex * ex + ez * ez || 1)));
    return Math.hypot(px - ex * t, pz - ez * t) < d;
  }));
  const mouth = (r, x, z) => (within(STREETS, x, z, 0.05, r) || CORNERS.some((c) => near(c, x, z) && c.ways.includes(r) && c.sides.some((s) => nearLine(s, x, z, 0.12))) ? 1 : within(DRIVES, x, z, 0) ? 2 : 0);
  // a height brought onto the ground's own triangles: never under them, and a walk not over them either (but where it is a deck or a wall's top, far over)
  const onTop = (h, d, down) => (h < d ? Math.min(h + 0.35, d) : down && h - d < 1.2 ? d + Math.min(h - d, 0.05) + Math.max(0, h - d - 0.6) * (1.15 / 0.6) : h);
  const pos = new Grow(), uvs = new Grow(), rd = new Grow(), yr = new Grow(), gn = new Grow(), idx = new Grow(Uint32Array);
  // (dy: how much higher the ground lay before the freeway was cut, at each point of a street
  // older than it: the ribbon is laid on today's ground and lifted by this before the cut's year)
  // (and beside it the same for the ground of 2002 on round the stadium, Terrain.setToday: how much higher a point lies from then. The streets keep the
  // line they have; walks, drives and sheets lie on the new ground as it is)
  const dy = new Grow(), kDy = new Grow(), eDy = new Grow(), cutYear = terrain.cut?.year ?? -1e9;
  const newer = (x, z, y, whole) => { const t = terrain.todayAt?.(x, z, NOW); return t == null ? 0 : t - (whole ? terrain.heightAt(x, z) : y); };
  // the named streets, for their name tags (streetnames.js): points, and the year each point's
  // street is there, as drawn here
  const names = [], sameBefore = terrain.sameIn(cutYear - 1);
  const kPos = new Grow(), kYr = new Grow(), kIdx = new Grow(Uint32Array);          // kerbs
  const ePos = new Grow(), eYr = new Grow(), eGn = new Grow(), eIdx = new Grow(Uint32Array);   // the edges of the walks: the slab's side, down into the lawn
  const tips = new Map();                       // the ends of the ways at each node, to close the notch between two that meet at an angle
  let nth = 0;
  for (const r of ribbons) {
    const c = CLS[r.c];
    // (a footbridge is not on the ground: buildBridges, fronts.js)
    if (!c || skip(r) || (r.bridge && !r.fw && (r.c === 'footway' || r.c === 'path') && inAround(r.p[0][0] / S, r.p[0][1] / S))) continue;
    let [w, code, major, lift] = c;
    if (r.fw === 'crossing') { code = 3; w = 2.7; lift = 0.11; }
    if (code === 0) w = widthOf(r);
    const close = byStadium(r), isWalk = (code === 2 || code === 4) && r.fw !== 'sidewalk' && r.fw !== 'kerb', onGround = close && plain(r), draped = onGround || (plain(r) && inCore(r.p[r.p.length >> 1][0], r.p[r.p.length >> 1][1]));
    // the ground under it: a street since gone lay on the ground of its years; the freeway runs
    // under the bridges; everything else crosses on them (terrain.heightAt)
    const H = r.gone ? (x, z) => terrain.heightAt(x, z, false, r.gone - 1) : code === 1 ? (x, z) => terrain.groundAt(x, z) : (x, z) => terrain.heightAt(x, z);
    // a walk's mapped width where given (the wide walks of Tech Green)
    if ((code === 2 || code === 4) && r.w > 0.8 && r.w < 15) w = r.w;
    if (code === 4 && WIDE_STEPS.some(([x, z]) => r.p.some((q) => Math.abs(q[0] / S - x) < 1 && Math.abs(q[1] / S - z) < 1))) w = 4.6;
    // (two walks that lie over each other at one height flicker: each a few millimetres off the next)
    if (code === 2) lift += (nth++ % 5) * 0.004;
    // walks carry their surface where the streets carry their lanes
    // (and a street or drive its own surface where OpenStreetMap gives one that is not asphalt:
    // hundreds of the same number: 1 concrete, 2 pavers, 3 brick, 5 gravel, 6 bare ground)
    // (the piece of a crossing outside the street is a walk of concrete, whatever the crossing lies on)
    const lanes = code === 2 || code === 4 ? (r.fw === 'kerb' ? 0 : SURF[r.s] ?? 0) : (r.lanes || (code === 1 ? 4 : major ? 2 : 2)) + ((code === 0 || code === 5) && !r.gone && SURF[r.s] != null && r.s !== 'asphalt' ? 100 * (SURF[r.s] + 1) : 0);
    const pts = r.p.map(([x, z]) => [x / S, z / S]);
    // subdivide so the ribbon follows the ground
    const P = [], J = [];
    for (let i = 0; i < pts.length; i++) {
      const at = key(r.p[i]), a = arms.get(at), isJ = code === 0 || code === 1 ? (a?.length > 2 ? Math.max(4.5, ...a.map(([q, h]) => (q === r ? 0 : h))) - 4.5 : crossed.has(at) ? -2.6 : null) : null;
      if (i > 0) {
        const [ax, az] = pts[i - 1], [bx, bz] = pts[i];
        // (a street's kerbs begin and end exactly at the mouths of the others)
        const L = Math.hypot(bx - ax, bz - az) || 1, n = Math.max(1, Math.ceil(L / (code > 1 && onGround ? 1.5 : 3))), add = (t) => { P.push([ax + (bx - ax) * t, az + (bz - az) * t]); J.push(null); };
        const T = []; for (let k = 1; k < n; k++) T.push(k / n);
        if (code === 0 && onGround) for (const side of [-1, 1]) {
          const ox = (-(bz - az) / L) * side * (w / 2), oz = ((bx - ax) / L) * side * (w / 2);
          let t = 0;
          for (const q of cutBy([[ax + ox, az + oz], [bx + ox, bz + oz]], (x, z) => mouth(r, x, z)).slice(0, -1)) { const e = q.p[q.p.length - 1]; t = Math.hypot(e[0] - ax - ox, e[1] - az - oz) / L; T.push(Math.max(0.001, t - 0.02 / L), Math.min(0.999, t + 0.02 / L)); }
        }
        for (const t of T.sort((p, q) => p - q)) add(t);
      }
      P.push(pts[i]); J.push(isJ);
    }
    if (P.length < 2) continue;
    if (r.name && (code === 0 || code === 1)) {
      const yOf = (x, z) => {
        let y0 = 0;
        if (r.from != null) y0 = r.from;
        if (!r.gone) y0 = Math.max(y0, until(x, z, r.name));
        return code === 1 ? Math.max(y0, 1951) : y0;
      };
      names.push({ name: r.name, major: !!major || code === 1, gone: r.gone || 99999, p: pts, y: pts.map(([x, z]) => yOf(x, z)) });
    }
    // distance along, and to the nearest junction
    const s = [0];
    for (let i = 1; i < P.length; i++) s.push(s[i - 1] + Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1]));
    // (the nearest junction before and after each point, each reaching `J` metres further: the distances only grow along the way)
    const dJ = new Array(P.length);
    for (let i = 0, at = 1000; i < P.length; i++) { if (i) at += s[i] - s[i - 1]; if (J[i] != null) at = Math.min(at, -J[i]); dJ[i] = at; }
    for (let i = P.length - 1, at = 1000; i >= 0; i--) { if (i < P.length - 1) at += s[i + 1] - s[i]; if (J[i] != null) at = Math.min(at, -J[i]); dJ[i] = Math.max(0, Math.min(1000, dJ[i], at)); }
    // (where a street carries on under another way's number with more or fewer lanes, its width goes over from one to the other in 12 m to each side,
    // not in a step)
    const other = code === 0 && onGround ? [0, r.p.length - 1].map((i) => { const a = arms.get(key(r.p[i])), o = a?.length === 2 && a.find(([q]) => q !== r && CLS[q.c][1] === 0); return o ? o[1] - w / 2 : 0; }) : [0, 0];
    const wide = (i) => w + other[0] * ease(s[i] / 12) + other[1] * ease((s[s.length - 1] - s[i]) / 12);
    // (only where the ground is the lidar's, inside the cut's box: elsewhere it has no walls)
    // (the ground across each point, out to 1.5 m beyond the edges: where it spans more height
    // than a cross-slope has, the point is level at the highest; a point between two such is too)
    const lev = P.map(([x, z], i) => {
      if (code === 1 || !terrain.inCut?.(x, z)) return null;
      const a = P[Math.max(0, i - 1)], b = P[Math.min(P.length - 1, i + 1)], L = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
      const qx = -(b[1] - a[1]) / L, qz = (b[0] - a[0]) / L;
      let lo = Infinity, hi = -Infinity;
      for (let t = -1; t <= 1; t += 0.25) { const o = t * (wide(i) / 2 + 1.5), h = H(x + qx * o, z + qz * o); lo = Math.min(lo, h); hi = Math.max(hi, h); }
      return hi - lo > 0.25 * w + 0.8 ? hi : null;
    });
    for (let i = 1; i < P.length - 1; i++) if (lev[i] == null && lev[i - 1] != null && lev[i + 1] != null) lev[i] = Math.max(lev[i - 1], lev[i + 1]);
    // (and a lone level point between two draped ones is a spike in the street: draped too)
    for (let i = 0; i < P.length; i++) if (lev[i] != null && lev[i - 1] == null && lev[i + 1] == null) lev[i] = null;
    // (and along its length a street climbs no steeper than 18%, a drive 25%: where its middle
    // steps by more, onto a levelled pad or at the end of a stretch laid level along a wall, the
    // step is spread out, forwards and then back)
    let mid = null;
    if (code === 0 || code === 5) {
      const g = code === 0 ? 0.18 : 0.25;
      mid = P.map(([x, z], i) => lev[i] ?? H(x, z));
      for (let i = 1; i < P.length; i++) { const d = g * (s[i] - s[i - 1]); mid[i] = Math.min(mid[i - 1] + d, Math.max(mid[i - 1] - d, mid[i])); }
      for (let i = P.length - 2; i >= 0; i--) { const d = g * (s[i + 1] - s[i]); mid[i] = Math.min(mid[i + 1] + d, Math.max(mid[i + 1] - d, mid[i])); }
    }
    // (what the map calls a sidewalk in a court, most of it away from any street: it came with the buildings)
    const court = close && r.fw === 'sidewalk' && P.filter(([x, z]) => alongStreet(x, z)).length * 2 < P.length;
    // (a street is crowned, and the survey has the crown: laid flat from kerb to kerb the ribbon went under it in the middle, and the ground lay on the street
    // in long patches, in every year. Five points across instead of two)
    const across = w > 6 && close ? [-1, -0.5, 0, 0.5, 1] : code > 1 && onGround ? [-1, 0, 1] : [-1, 1], A = across.length;
    const base = pos.length / 3, noDy = !!(r.gone || code === 1 || !terrain.cut), CX = [], CZ = [], CY = [], CD = [];
    let prevE = -1, prevSt = [0, 0];
    for (let i = 0; i < P.length; i++) {
      const a = P[Math.max(0, i - 1)], b = P[Math.min(P.length - 1, i + 1)], w = wide(i);
      let dx = b[0] - a[0], dz = b[1] - a[1];
      const l = Math.hypot(dx, dz) || 1; dx /= l; dz /= l;
      // miter: average the two segment normals, limited
      let nx = -dz, nz = dx, k = 1;
      if (i > 0 && i < P.length - 1) {
        const d1x = P[i][0] - P[i - 1][0], d1z = P[i][1] - P[i - 1][1], l1 = Math.hypot(d1x, d1z) || 1;
        const m = (-d1z / l1) * nx + (d1x / l1) * nz;
        k = 1 / Math.max(0.5, m);
      }
      const dj = dJ[i];
      // (a way along the top of a retaining wall, its line a metre or two off the wall's edge:
      // where its two edges lie at heights no cross-slope has, it is laid level at the higher one,
      // not draped down the wall's face)
      const level = lev[i];
      // (a street is nearly level from kerb to kerb: its edge is held within a cross-slope of 4% of
      // its middle. Draped freely, an edge that meets a levelled pad, a bank or a wall's foot fell
      // or rose by metres at one point, a notch in the roadway: North Avenue at Grant Field)
      const Hc = mid ? mid[i] : null, slack = 0.04 * (w / 2) + 0.1;
      // (each point of the section is asked for up to eight times, by the kerb, the walk's edge and the ribbon: worked out once)
      let cn = 0;
      const at = (x, z) => {
        for (let q = 0; q < cn; q++) if (CX[q] === x && CZ[q] === z) return q;
        const flat = level != null, raw = flat ? null : H(x, z);
        // (and, by the stadium, not under the ground's own triangles, which stand up to a few decimetres over it in a hollow, nor over them: on the
        // crown of a bank they lie as far under it, and in 1913 a walk stood half a metre in the air by the pit of the field)
        const down = Hc == null && level == null, y0 = Hc == null ? level ?? raw : flat ? Hc : Math.min(Hc + slack, Math.max(Hc - slack, raw)), y = draped ? onTop(y0, terrain.drawnAt(x, z), down) : y0;
        CX[cn] = x; CZ[cn] = z; CY[cn] = y;
        const was = noDy ? 0 : raw != null && sameBefore(x, z) ? raw : terrain.heightAt(x, z, false, cutYear - 1);
        CD[cn] = noDy ? 0 : (draped ? onTop(was, terrain.drawnAt(x, z, cutYear - 1), down) : was) - y;
        return cn++;
      };
      const Hl = (x, z) => CY[at(x, z)];
      // (the lift to the ground before the cut, from the height drawn here: reckoned from the draped
      // height where the point was laid level, alternate points stood metres off the old ground and
      // a street beside the Connector was a saw's edge in the years before it; 9 December 2026)
      const Dl = (x, z) => CD[at(x, z)];
      let y0 = r.gone ? 0 : isWalk || code === 5 ? nearYear(P[i][0], P[i][1]) : 0;
      // (an old street or alley is there from its map's year or its own first year, not from the buildings near it)
      if (r.from != null) y0 = r.from;
      if (!r.gone && (code === 0 || code === 5)) y0 = Math.max(y0, until(P[i][0], P[i][1], r.name));
      // (a street's own pavements and crossings wait with it)
      if (r.since) y0 = Math.max(y0, r.since);
      if (r.fw === 'sidewalk' || r.fw === 'kerb' || code === 3) y0 = Math.max(y0, until(P[i][0], P[i][1], r.name));
      if (court) y0 = Math.max(y0, nearYear(P[i][0], P[i][1]));
      // (each side's own state here: 0 a kerb, 1 inside another street, 2 at the mouth of a drive)
      const st = [-1, 1].map((side) => (code === 0 && onGround ? mouth(r, P[i][0] + nx * side * (w / 2) * k, P[i][1] + nz * side * (w / 2) * k) : 0));
      // kerbs along the streets: a 15 cm face and an 18 cm top
      if (code === 0 && !r.bridge && !r.gone) {
        const kb = kPos.length / 3;
        for (const side of [-1, 1]) {
          const top = st[side > 0 ? 1 : 0] === 2 ? 0.025 : 0.15;
          for (const [o, up] of [[0, 0], [0, top], [0.18, top]]) {
            const x = P[i][0] + nx * side * (w / 2 + o) * k, z = P[i][1] + nz * side * (w / 2 + o) * k;
            kPos.push(x, Hl(x, z) + lift + up, z);
            kYr.push(y0); kDy.push(Dl(x, z), newer(x, z, 0, true));
          }
        }
        if (i > 0) for (const base6 of [0, 3]) for (const q of st[base6 / 3] === 1 || prevSt[base6 / 3] === 1 ? [] : [0, 1]) {
          const a = kb + base6 + q, b = a + 1, a0 = a - 6, b0 = b - 6;
          kIdx.push(a0, a, b0, b0, a, b);
        }
      }
      // a walk is a slab: its sides show above the grass (a sharp edge and a line of shadow)
      // (only on and round the campus, where people walk; elsewhere they are too far to see)
      if ((code === 2 || code === 4) && !r.bridge && !r.gone && r.fw !== 'crossing' && inCore(P[i][0], P[i][1])) {
        const eb = ePos.length / 3;
        for (const side of [-1, 1]) {
          const x = P[i][0] + nx * side * (w / 2) * k, z = P[i][1] + nz * side * (w / 2) * k;
          const g = Hl(x, z);
          ePos.push(x, g + lift, z, x, g - 0.08, z);
          eYr.push(y0, y0); eGn.push(r.till || 99999, r.till || 99999); { const d = Dl(x, z), t = newer(x, z, g); eDy.push(d, t, d, t); }
        }
        if (prevE >= 0) for (const o of [0, 2]) { const a = eb + o, a0 = prevE + o; eIdx.push(a0, a, a0 + 1, a0 + 1, a, a + 1); }
        prevE = eb;
      } else prevE = -1;
      for (const side of across) {
        const x = P[i][0] + nx * side * (w / 2) * k, z = P[i][1] + nz * side * (w / 2) * k;
        pos.push(x, Hl(x, z) + lift, z);
        uvs.push(s[i], side * w / 2);
        rd.push(w, code + major * 10, side && st[side > 0 ? 1 : 0] === 1 ? -4 : dj, lanes);
        yr.push(y0); gn.push(r.gone || r.till || 99999); dy.push(Dl(x, z), newer(x, z, Hl(x, z), code < 2));
      }
      if (i > 0) for (let q = 0; q < A - 1; q++) { const v = base + i * A + q, u = v - A; idx.push(u, v, u + 1, u + 1, v, v + 1); }
      prevSt = st;
      if (onGround && (code === 0 || code === 2) && (i === 0 || i === P.length - 1)) {
        const f = i === 0 ? 1 : -1, k2 = key(r.p[i === 0 ? 0 : r.p.length - 1]);
        if (!tips.has(k2)) tips.set(k2, []);
        tips.get(k2).push({ a: Math.atan2(dz * f, dx * f), code, w, rd: [w, code + major * 10, -4, lanes], x: P[i][0], z: P[i][1], y0, lift, till: r.till || 99999 });
      }
    }
  }
  // two walks (or two pieces of a street) that end at one point and leave it at an angle: the open corner between their square ends is filled
  // (of the streets also the hair's breadth between two that carry each other straight on through a junction)
  const wedges = [];
  for (const all of tips.values()) for (const code of [0, 2]) {
    const L = all.filter((q) => q.code === code).sort((p, q) => p.a - q.a);
    if (L.length < 2) continue;
    let g = -1, at = 0;
    L.forEach((q, i) => { const d = i < L.length - 1 ? L[i + 1].a - q.a : L[0].a + 2 * Math.PI - q.a; if (d > g) { g = d; at = i; } });
    const big = g < Math.PI + 0.03 ? null : [L[at], L[(at + 1) % L.length], code];
    if (big) wedges.push(big);
    if (!code) for (const A of L) for (const B of L) { const d = (B.a - A.a + 4 * Math.PI) % (2 * Math.PI) - Math.PI; if (d > 0.004 && d < 0.6 && !(big && A === big[0] && B === big[1])) wedges.push([A, B, 0]); }
  }
  const high = (px, pz, y, walk) => onTop(terrain.heightAt(px, pz, false, y), terrain.drawnAt(px, pz, y), walk);
  for (const [A, B, code] of wedges) {
    const { x, z } = A;
    const na = [-Math.sin(A.a), Math.cos(A.a)], nb = [Math.sin(B.a), -Math.cos(B.a)], dot = na[0] * nb[0] + na[1] * nb[1];
    const ring = [[x, z], [x + na[0] * A.w / 2, z + na[1] * A.w / 2]];
    if (dot > -0.35) ring.push([x + ((na[0] + nb[0]) / (1 + dot)) * Math.min(A.w, B.w) / 2, z + ((na[1] + nb[1]) / (1 + dot)) * Math.min(A.w, B.w) / 2]);
    ring.push([x + nb[0] * B.w / 2, z + nb[1] * B.w / 2]);
    const v = pos.length / 3, y0 = Math.max(A.y0, B.y0);
    for (const [px, pz] of ring) {
      const h = high(px, pz, undefined, !!code); pos.push(px, h + Math.max(A.lift, B.lift), pz); uvs.push(0.6, code ? 0.2 : 0.3); rd.push(...A.rd); yr.push(y0); gn.push(Math.min(A.till, B.till)); dy.push(terrain.cut ? high(px, pz, cutYear - 1, !!code) - h : 0, newer(px, pz, h, !code));
    }
    for (let i = 1; i < ring.length - 1; i++) idx.push(v, v + i, v + i + 1);
  }
  // the corners: the street's surface out to the curve, with its gutter, and the kerb round it
  for (const C of CORNERS) {
    const [A, B] = C.ways, [w, code, major, lift] = CLS[A.c], y0 = Math.max(until(...C.mid[0], A.name), until(...C.mid[1], B.name), A.from ?? 0, B.from ?? 0), W = Math.max(widthOf(A), widthOf(B), 2 * C.r + 2);
    const n = C.arc.length, v = pos.length / 3, kb = kPos.length / 3;
    let s = 0;
    C.arc.forEach(([x, z], i) => {
      const a = C.arc[Math.max(0, i - 1)], b = C.arc[Math.min(n - 1, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, L = Math.hypot(x - C.in[0], z - C.in[1]);
      if (i) s += Math.hypot(x - C.arc[i - 1][0], z - C.arc[i - 1][1]);
      let nx = -(b[1] - a[1]) / l, nz = (b[0] - a[0]) / l; if (nx * (x - C.in[0]) + nz * (z - C.in[1]) < 0) { nx = -nx; nz = -nz; }
      for (const t of [0, 0.5, 1 - Math.min(0.4, 0.6 / L), 1]) {
        const px = C.in[0] + (x - C.in[0]) * t, pz = C.in[1] + (z - C.in[1]) * t, h = high(px, pz);
        pos.push(px, h + lift, pz); uvs.push(s, W / 2 - (1 - t) * L); rd.push(W, code + major * 10, 0, 2); yr.push(y0); gn.push(99999); dy.push(terrain.cut ? high(px, pz, cutYear - 1) - h : 0, newer(px, pz, 0, true));
      }
      if (i) for (let q = 0; q < 3; q++) { const c = v + i * 4 + q, u = c - 4; idx.push(u, c, u + 1, u + 1, c, c + 1); }
      for (const [o, up] of [[0, 0], [0, 0.15], [0.18, 0.15]]) { const px = x + nx * o, pz = z + nz * o, h = high(px, pz); kPos.push(px, h + lift + up, pz); kYr.push(y0); kDy.push(terrain.cut ? high(px, pz, cutYear - 1) - h : 0, newer(px, pz, 0, true)); }
      if (i) for (const q of [0, 1]) { const c = kb + i * 3 + q; kIdx.push(c - 3, c, c - 2, c - 2, c, c + 1); }
    });
  }
  // paving that is no longer there (old.ground: a ring, its first year and the year it went):
  // a sheet laid on the ground in the same mesh, in the streets' material without kerbs or
  // paint. Cut finely enough to follow the ground; an edge is split by its length alone, so
  // neighbouring triangles split it alike and the sheet has no cracks.
  for (const G of old.ground || []) {
    const ring = G.ring;
    const tris = THREE.ShapeUtils.triangulateShape(ring.map(([x, z]) => new THREE.Vector2(x, z)), []).map((t) => t.map((i) => ring[i]));
    const mid = (a, b) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], long = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]) > 6;
    const done = [];
    while (tris.length) {
      const [a, b, c] = tris.pop();
      const ab = long(a, b), bc = long(b, c), ca = long(c, a), n = ab + bc + ca;
      if (!n) { done.push([a, b, c]); continue; }
      const mab = mid(a, b), mbc = mid(b, c), mca = mid(c, a);
      if (n === 3) tris.push([a, mab, mca], [mab, b, mbc], [mca, mbc, c], [mab, mbc, mca]);
      else if (n === 2) {
        if (!ab) tris.push([a, b, mbc], [a, mbc, mca], [mca, mbc, c]);
        else if (!bc) tris.push([b, c, mca], [b, mca, mab], [mab, mca, a]);
        else tris.push([c, a, mab], [c, mab, mbc], [mbc, mab, b]);
      } else if (ab) tris.push([a, mab, c], [mab, b, c]);
      else if (bc) tris.push([b, mbc, a], [mbc, c, a]);
      else tris.push([c, mca, b], [mca, a, b]);
    }
    for (const t of done) {
      const [a, b, c] = t;
      if ((b[1] - a[1]) * (c[0] - a[0]) - (b[0] - a[0]) * (c[1] - a[1]) < 0) { t[1] = c; t[2] = b; }
      const v = pos.length / 3;
      for (const [x, z] of t) {
        pos.push(x, onTop(terrain.heightAt(x, z), terrain.drawnAt(x, z), true) + 0.05, z); uvs.push(x, 0); rd.push(1000, 5, 100, 0); yr.push(G.y || 0); gn.push(G.g || 99999); dy.push(0, newer(x, z, 0, true));
      }
      idx.push(v, v + 1, v + 2);
    }
  }
  // the stadium's paving of 2003 on: decks at their own height, the rest cut at the ground's own triangles so that it lies on them
  const smooth = new Grow();
  for (const Z of yards) {
    const T = terrain.today, ground = Z.old ? (x, z) => terrain.heightAt(x, z, 0, Z.y) : (x, z) => terrain.todayAt(x, z, NOW) ?? terrain.heightAt(x, z, 0, NOW), lay = Z.h ? (x, z) => Z.h(x, z, ground) : (x, z) => ground(x, z) + Z.up + (Z.over ? Z.over(x, z) : 0), s = Z.h ? Z.fine || 3 : T.step;
    // (a sheet cut fine goes straight from corner to corner of its cells, so that two of one cut a hand apart never pass through each other)
    const set = !Z.fine ? lay : (x, z) => {
      const i = Math.floor((x - T.x0) / s), j = Math.floor((z - T.z0) / s), u = (x - T.x0) / s - i, v = (z - T.z0) / s - j, at = (a, b) => lay(T.x0 + (i + a) * s, T.z0 + (j + b) * s);
      if (u + v <= 1) { const h = at(0, 0); return h + u * (at(1, 0) - h) + v * (at(0, 1) - h); }
      const h = at(1, 1); return h + (1 - u) * (at(0, 1) - h) + (1 - v) * (at(1, 0) - h);
    };
    const cos = Math.cos(Z.turn || 0), sin = Math.sin(Z.turn || 0), [ox, oz] = Z.o || Z.flat[0];
    const put = (P) => {
      const v = pos.length / 3;
      for (const [x, z] of P) {
        pos.push(x, set(x, z), z); uvs.push((x - ox) * cos + (z - oz) * sin, (z - oz) * cos - (x - ox) * sin); rd.push(1000, 2, 100, Z.surf); yr.push(Z.y); gn.push(Z.g || 99999); dy.push(0, 0);
        const d = 0.8, n = new THREE.Vector3(lay(x - d, z) - lay(x + d, z), 2 * d, lay(x, z - d) - lay(x, z + d)).normalize(); smooth.push(pos.length / 3 - 1, n.x, n.y, n.z);
      }
      for (let i = 2; i < P.length; i++) idx.push(v, v + i - 1, v + i);
    };
    // a polygon's part on one side of the line n·p = c
    const half = (P, nx, nz, c) => { const out = []; P.forEach((a, i) => { const b = P[(i + 1) % P.length], da = a[0] * nx + a[1] * nz - c, db = b[0] * nx + b[1] * nz - c; if (da >= 0) out.push(a); if ((da > 0) !== (db > 0) && da !== db) { const t = da / (da - db); out.push([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]); } }); return out; };
    // (what lies in it at its own height, `inlay`, is cut out of it: two sheets a few centimetres apart flicker from the far side of the field)
    const holes = Z.inlay ? yards.filter((q) => q.id.startsWith(Z.inlay) && q.y >= Z.y && (q.g || 9999) <= (Z.g || 9999)).map((q) => { const F = q.flat, area = F.reduce((a, p, i) => { const r = F[(i + 1) % F.length]; return a + p[0] * r[1] - r[0] * p[1]; }, 0); return area > 0 ? F : F.slice().reverse(); }) : [];
    const less = (P, n) => {
      if (n === holes.length) { put(P); return; }
      for (let i = 0, F = holes[n]; i < F.length && P.length > 2; i++) {
        const a = F[i], b = F[(i + 1) % F.length], nx = a[1] - b[1], nz = b[0] - a[0], c = nx * a[0] + nz * a[1], out = half(P, -nx, -nz, -c);
        if (out.length > 2) less(out, n + 1);
        P = half(P, nx, nz, c);
      }
    };
    for (const t of THREE.ShapeUtils.triangulateShape(Z.flat.map(([x, z]) => new THREE.Vector2(x, z)), [])) {
      const A = t.map((i) => Z.flat[i]), i0 = Math.floor((Math.min(...A.map((p) => p[0])) - T.x0) / s), i1 = Math.ceil((Math.max(...A.map((p) => p[0])) - T.x0) / s), j0 = Math.floor((Math.min(...A.map((p) => p[1])) - T.z0) / s), j1 = Math.ceil((Math.max(...A.map((p) => p[1])) - T.z0) / s);
      for (let i = i0; i < i1; i++) {
        const x = T.x0 + i * s, col = half(half(A, 1, 0, x), -1, 0, -x - s);
        if (col.length > 2) for (let j = j0; j < j1; j++) {
          const z = T.z0 + j * s, cell = half(half(col, 0, 1, z), 0, -1, -z - s);
          if (cell.length > 2) for (const k of [1, -1]) { const P = half(cell, -k, -k, -k * (x + z + s)); if (P.length > 2) less(P, 0); }
        }
      }
    }
    // (a pavement's slab has a side)
    if (!Z.h && Z.up > 0.1) Z.flat.forEach((a, i) => {
      const b = Z.flat[(i + 1) % Z.flat.length], n = Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / 2);
      for (let q = 0; q < n; q++) {
        const v = ePos.length / 3;
        for (const t of [q / n, (q + 1) / n]) { const x = a[0] + (b[0] - a[0]) * t, z = a[1] + (b[1] - a[1]) * t; ePos.push(x, lay(x, z), z, x, ground(x, z) - 0.1, z); eYr.push(Z.y, Z.y); eGn.push(Z.g || 99999, Z.g || 99999); eDy.push(0, 0, 0, 0); }
        eIdx.push(v, v + 2, v + 1, v + 1, v + 2, v + 3);
      }
    });
  }
  // (every triangle facing up: until 23 December 2026 most were wound facing down, and a
  // double-sided material turns the normal of a back face over: the streets had no sun on them)
  faceUp(pos.a, idx.a, idx.length);
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', pos.attribute(3));
  g.setAttribute('uv', uvs.attribute(2));
  g.setAttribute('aRd', rd.attribute(4));
  g.setAttribute('aYr', yr.attribute(1));
  g.setAttribute('aGone', gn.attribute(1));
  g.setAttribute('aDy', dy.attribute(2));
  g.setIndex(idx.attribute(1));
  g.computeVertexNormals();
  const nrm = g.attributes.normal;
  for (let i = 0; i < nrm.count; i++) if (nrm.getY(i) < 0) nrm.setXYZ(i, -nrm.getX(i), -nrm.getY(i), -nrm.getZ(i));
  for (let i = 0, q = smooth.a; i < smooth.length; i += 4) nrm.setXYZ(q[i], q[i + 1], q[i + 2], q[i + 3]);
  for (const k in g.attributes) freeAfterUpload(g.attributes[k], g);
  freeAfterUpload(g.index);
  const mesh = new THREE.Mesh(g, roadMaterial(cutYear));
  mesh.receiveShadow = true;
  mesh.frustumCulled = false;
  mesh.name = 'roads';
  // (each of the three cut into cells and sent before the next is made; 8.21)
  const free = (cg) => { for (const k in cg.attributes) freeAfterUpload(cg.attributes[k], cg); freeAfterUpload(cg.index); };
  const empty = (w) => { for (const k in w.attributes) w.attributes[k].array = null; w.index.array = null; };
  const group = splitMesh(mesh, 600, 12, free); empty(g); send?.(group);
  // the kerbs, from the 1920s (dirt streets had none)
  const kg = new THREE.BufferGeometry();
  kg.setAttribute('position', kPos.attribute(3));
  kg.setAttribute('aYr', kYr.attribute(1));
  kg.setAttribute('aDy', kDy.attribute(2));
  kg.setIndex(kIdx.attribute(1));
  kg.computeVertexNormals();
  for (const k in kg.attributes) freeAfterUpload(kg.attributes[k], kg);
  freeAfterUpload(kg.index);
  const km = new THREE.MeshStandardMaterial({ color: 0x99948a, roughness: 0.9, side: THREE.DoubleSide });
  km.onBeforeCompile = (sh) => {
    sh.uniforms.uYear = BUILD.uYear;
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nuniform float uYear; attribute float aYr; attribute vec2 aDy;')
      .replace('#include <begin_vertex>', `#include <begin_vertex>\n  transformed.y += aDy.x * step(uYear, ${(cutYear - 0.5).toFixed(1)}) + aDy.y * ${TODAY_GL('position.z')};\n  if (uYear < 1922.0 || uYear < aYr - 0.5) transformed.y -= 30.0;`);
  };
  km.customProgramCacheKey = () => 'gt-kerb-5';
  const kerbs = new THREE.Mesh(kg, km);
  kerbs.receiveShadow = true; kerbs.castShadow = false; kerbs.frustumCulled = false; kerbs.name = 'kerbs';
  const kerbCells = splitMesh(kerbs, 250, 12, free, 400); empty(kg);
  // the walks' edges, with their walks' dates
  const eg = new THREE.BufferGeometry();
  eg.setAttribute('position', ePos.attribute(3));
  eg.setAttribute('aYr', eYr.attribute(1));
  eg.setAttribute('aGone', eGn.attribute(1));
  eg.setAttribute('aDy', eDy.attribute(2));
  eg.setIndex(eIdx.attribute(1));
  eg.computeVertexNormals();
  for (const k in eg.attributes) freeAfterUpload(eg.attributes[k], eg);
  freeAfterUpload(eg.index);
  const em = new THREE.MeshStandardMaterial({ color: 0x9c978e, roughness: 0.95, side: THREE.DoubleSide });
  em.onBeforeCompile = (sh) => {
    sh.uniforms.uYear = BUILD.uYear;
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nuniform float uYear; attribute float aYr, aGone; attribute vec2 aDy;')
      .replace('#include <begin_vertex>', `#include <begin_vertex>\n  transformed.y += aDy.x * step(uYear, ${(cutYear - 0.5).toFixed(1)}) + aDy.y * ${TODAY_GL('position.z')};\n  if (uYear < aYr - 0.5 || uYear < 1925.0 || uYear >= aGone - 0.01) transformed.y -= 30.0;`);
  };
  em.customProgramCacheKey = () => 'gt-walkedge-6';
  const edges = new THREE.Mesh(eg, em);
  edges.receiveShadow = true; edges.frustumCulled = false; edges.name = 'walk-edges';
  const br = buildBridges(terrain);
  // (the streets, the kerbs and the walks' edges each in cells the renderer can skip when they
  // are out of view: cells.js, guidebook 8.7. Each was one mesh over the whole map)
  // (the kerbs and the walks' edges are a hand high: from 400 m less than a pixel, and they were
  // 283 thousand of the two million triangles of a view on foot; guidebook 8.12)
  group.add(kerbCells, splitMesh(edges, 250, 12, free, 400)); empty(eg);
  if (br) group.add(br);
  group.userData.names = names;
  // (the yards' and the kerbs' functions live on with the page, and this list with them; the others were given up as they became attributes: grow.js)
  smooth.a = null;
  ribbons.length = lines.length = 0;
  return group;
}

function faceUp(pos, idx, n) {
  for (let i = 0; i < n; i += 3) {
    const a = idx[i] * 3, b = idx[i + 1] * 3, c = idx[i + 2] * 3;
    if ((pos[b + 2] - pos[a + 2]) * (pos[c] - pos[a]) - (pos[b] - pos[a]) * (pos[c + 2] - pos[a + 2]) < 0) { const t = idx[i + 1]; idx[i + 1] = idx[i + 2]; idx[i + 2] = t; }
  }
}

// The bridges over the freeway (terrain.cut.decks, tools/gen_cut.py): each a slab on the rectangle
// and at the height of the lidar's deck returns, from its year to its end (Fifth Street's bridge
// of 1951-2007, the street's width, placed; then the park deck, whose top is lawn: ground.js). The
// survey sees a deck from above only: the slab's depth (1.4 m) and the parapets (0.3 m wide, 0.9 m
// high) are nominal. Piers are drawn only where a source names one: Fifth Street's centre wall
// pier (Aspire, Winter 2008), 1.2 m thick (nominal), in the freeway's median under each of its bridges.
const DECK_DEPTH = 1.4, PARAPET = [0.3, 0.9], PIER = 1.2;
// The footbridge over North Avenue, from the deck on the south side to the bank west of the stadium: its line and the height of its floor off the
// lidar of 2018. It is there on the county's first photograph (2000) and not on the maps before it; when it was built is not known here. The slab's
// depth and the rails are nominal
const FOOTBRIDGE = { from: 2000, w: 2.4, deep: 0.45, rail: 1.17, p: [[78.15, 157, -0.87], [78.15, 128.3, -0.9], [82.9, 123.1, -1], [72.9, 115, -2], [70, 112.6, -2.25], [66.1, 109.3, -2.6], [64.2, 107.7, -3.2]] };
function buildFootbridge(quad, steel) {
  const { from, w, deep, rail, p } = FOOTBRIDGE, y1 = 99999;
  const side = p.map(([x, z], i) => {
    const u = [i - 1, i].filter((j) => j >= 0 && j < p.length - 1).map((j) => { const ex = p[j + 1][0] - p[j][0], ez = p[j + 1][1] - p[j][1], l = Math.hypot(ex, ez); return [-ez / l, ex / l]; });
    const a = u[0], b = u[u.length - 1], d = Math.max(0.35, 1 + a[0] * b[0] + a[1] * b[1]);
    return [(a[0] + b[0]) / d, (a[1] + b[1]) / d];
  });
  const at = (i, o, y) => [p[i][0] + side[i][0] * o, p[i][2] + y, p[i][1] + side[i][1] * o], mix = (a, b, t) => a.map((v, k) => v + (b[k] - v) * t);
  // a thin square bar from a to b
  const bar = (a, b, t) => {
    const d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], up = Math.abs(d[1]) > 0.9 * Math.hypot(...d), l = Math.hypot(d[0], d[2]) || 1, n = up ? [t / 2, 0, 0] : [(-d[2] / l) * t / 2, 0, (d[0] / l) * t / 2], m = up ? [0, 0, t / 2] : [0, t / 2, 0];
    const c = (q, i, j) => q.map((v, k) => v + n[k] * i + m[k] * j), R = [[-1, -1], [1, -1], [1, 1], [-1, 1]];
    for (let k = 0; k < 4; k++) steel(c(a, ...R[k]), c(b, ...R[k]), c(b, ...R[(k + 1) % 4]), c(a, ...R[(k + 1) % 4]), from, y1);
  };
  const h = w / 2;
  for (let i = 1; i < p.length; i++) {
    const a = (o, y) => at(i - 1, o, y), b = (o, y) => at(i, o, y);
    quad(a(-h, 0), a(h, 0), b(h, 0), b(-h, 0), from, y1);
    quad(a(-h, -deep), b(-h, -deep), b(h, -deep), a(h, -deep), from, y1);
    for (const s of [-h, h]) quad(a(s, -deep), a(s, 0), b(s, 0), b(s, -deep), from, y1);
    const L = Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1]), n = Math.max(1, Math.round(L / 1.8));
    for (const s of [-h + 0.08, h - 0.08]) {
      for (const y of [0.15, 0.35, 0.55, 0.75, 0.95, rail]) bar(a(s, y), b(s, y), y === rail ? 0.07 : 0.03);
      for (let k = i === 1 ? 0 : 1; k <= n; k++) bar(mix(a(s, 0), b(s, 0), k / n), mix(a(s, rail), b(s, rail), k / n), 0.06);
    }
  }
  for (const i of [0, p.length - 1]) quad(at(i, -h, -deep), at(i, h, -deep), at(i, h, 0), at(i, -h, 0), from, y1);
}
function buildBridges(terrain) {
  const decks = terrain.cut?.decks || [];
  if (!decks.length) return null;
  const pos = [], yr = [], go = [], idx = [], tone = [];
  const quad = (a, b, c, d, y0, y1) => { const v = pos.length / 3; pos.push(...a, ...b, ...c, ...d); yr.push(y0, y0, y0, y0); go.push(y1, y1, y1, y1); idx.push(v, v + 1, v + 2, v, v + 2, v + 3); };
  const steel = (...q) => { tone[pos.length / 3] = 1; quad(...q); };
  buildFootbridge(quad, steel);
  for (const D of decks) {
    const y0 = D.from, y1 = D.until ?? 99999;
    // (a park deck's own top is the lawn just above it)
    const n = Math.max(2, Math.ceil(D.L / 2)), top = (u) => D.y + D.su * u + D.q * u * u - (D.park ? 0.12 : 0.03);
    // the cross-section, anticlockwise from the north parapet's inner foot: [v, dy] (dy above the deck)
    const [pw, ph] = PARAPET, W = D.W;
    const sec = [[-W + pw, 0], [-W + pw, ph], [-W, ph], [-W, -DECK_DEPTH], [W, -DECK_DEPTH], [W, ph], [W - pw, ph], [W - pw, 0]];
    const at = (u, v, dy) => [D.cx + u * D.ex - v * D.ez, top(u) + D.sv * v + dy, D.cz + u * D.ez + v * D.ex];
    const ring = (u) => sec.map(([v, dy]) => at(u, v, dy));
    for (let i = 0; i <= n; i++) {
      const u = -D.L + (2 * D.L * i) / n, R = ring(u), b = pos.length / 3;
      // (each face has its own vertices, so its normal is its own: 8 faces, the last the deck's top)
      for (let k = 0; k < 8; k++) { pos.push(...R[k], ...R[(k + 1) % 8]); yr.push(y0, y0); go.push(y1, y1); }
      if (i > 0) for (let k = 0; k < 8; k++) { const a = b + k * 2, a0 = a - 16; idx.push(a0, a, a0 + 1, a0 + 1, a, a + 1); }
    }
    // the two ends: a wall across the slab's depth (the abutment's face)
    for (const u of [-D.L, D.L]) { const R = ring(u); quad(R[2].map((v, k) => (k === 1 ? v - ph : v)), R[3], R[4], R[5].map((v, k) => (k === 1 ? v - ph : v)), y0, y1); }
    // the centre wall pier, the length of the bridge across the freeway, down to the floor
    if (D.pier != null) {
      const u0 = D.pier - PIER / 2, u1 = D.pier + PIER / 2, m = Math.max(2, Math.ceil(W / 3));
      for (let k = 0; k < m; k++) {
        const va = -W + (2 * W * k) / m, vb = -W + (2 * W * (k + 1)) / m;
        for (const [ua, ub] of [[u0, u0], [u1, u1]]) {
          const g = (u, v) => { const p = at(u, v, 0); return [p[0], terrain.groundAt(p[0], p[2]) - 0.3, p[2]]; };
          const t = (u, v) => at(u, v, -DECK_DEPTH);
          quad(g(ua, va), g(ub, vb), t(ub, vb), t(ua, va), y0, y1);
        }
      }
      for (const v of [-W, W]) { const g = (u) => { const p = at(u, v, 0); return [p[0], terrain.groundAt(p[0], p[2]) - 0.3, p[2]]; }; quad(g(u0), g(u1), at(u1, v, -DECK_DEPTH), at(u0, v, -DECK_DEPTH), y0, y1); }
    }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('aYr', new THREE.Float32BufferAttribute(yr, 1));
  g.setAttribute('aGo', new THREE.Float32BufferAttribute(go, 1));
  // (the footbridge's rails are dark metal, the rest concrete)
  const col = new Uint8Array(pos.length).fill(255); tone.forEach((_, v) => col.set([92, 96, 98, 92, 96, 98, 92, 96, 98, 92, 96, 98], v * 3));
  g.setAttribute('color', new THREE.BufferAttribute(col, 3, true));
  g.setIndex(idx);
  g.computeVertexNormals();
  for (const k in g.attributes) freeAfterUpload(g.attributes[k], g);
  freeAfterUpload(g.index);
  const m = new THREE.MeshStandardMaterial({ color: 0xb9b4aa, roughness: 0.9, side: THREE.DoubleSide, vertexColors: true });
  // (there only from its year to its end: in the picture and in the shadow map)
  const hide = (sh) => {
    sh.uniforms.uYear = BUILD.uYear;
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nuniform float uYear; attribute float aYr, aGo;')
      .replace('#include <project_vertex>', '#include <project_vertex>\n  if (uYear < aYr - 0.5 || uYear >= aGo - 0.5) gl_Position = vec4(2.0, 2.0, 2.0, 1.0);');
  };
  m.onBeforeCompile = hide;
  m.customProgramCacheKey = () => 'gt-bridge-3';
  const mesh = new THREE.Mesh(g, m);
  mesh.customDepthMaterial = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking, side: THREE.DoubleSide });
  mesh.customDepthMaterial.onBeforeCompile = hide;
  mesh.customDepthMaterial.customProgramCacheKey = () => 'gt-bridge-depth-2';
  mesh.castShadow = mesh.receiveShadow = true; mesh.frustumCulled = false; mesh.name = 'bridges';
  return mesh;
}

// The streets as drawn (the same classes, widths and lanes as buildRoads), for keeping trunks and
// lamp posts off them: hit(x, z, margin) is the nearest street the point is on (within its half
// width and the margin), with the point on its centre line and the way out; oldGone(x, z) is the
// last year a street of the Sanborn maps, since gone, covered the point (0 if none), so a tree or
// a lamp there comes in after it.
export function streetIndex(osm, old = {}) {
  const S = osm.scale, G = 40, cells = [new Map(), new Map()];
  const add = (k, a, b, hw, gone) => {
    const m = cells[k];
    const x0 = Math.floor((Math.min(a[0], b[0]) - hw - 3) / G), x1 = Math.floor((Math.max(a[0], b[0]) + hw + 3) / G);
    const z0 = Math.floor((Math.min(a[1], b[1]) - hw - 3) / G), z1 = Math.floor((Math.max(a[1], b[1]) + hw + 3) / G);
    for (let gx = x0; gx <= x1; gx++) for (let gz = z0; gz <= z1; gz++) {
      const c = gx * 100003 + gz; if (!m.has(c)) m.set(c, []); m.get(c).push([a, b, hw, gone]);
    }
  };
  for (const r of osm.roads) {
    const c = CLS[r.c];
    if (!c || r.tunnel || r.bridge || r.fw === 'crossing') continue;
    let [w, code] = c;
    if (code !== 0 && code !== 1 && code !== 5) continue;
    if (r.lanes && code === 0) w = Math.max(w * 0.7, Math.min(w * 1.7, r.lanes * 3.4 + 1.2));
    for (let i = 0; i < r.p.length - 1; i++) add(0, [r.p[i][0] / S, r.p[i][1] / S], [r.p[i + 1][0] / S, r.p[i + 1][1] / S], w / 2, 0);
  }
  for (const o of old.streets || []) for (let i = 0; i < o.p.length - 1; i++) add(1, o.p[i], o.p[i + 1], (o.w || 8) / 2, o.gone || 0);
  const ground = old.ground || [];
  const near = (k, x, z, margin, each) => {
    for (const [a, b, hw, gone] of cells[k].get(Math.floor(x / G) * 100003 + Math.floor(z / G)) || []) {
      const dx = b[0] - a[0], dz = b[1] - a[1], L2 = dx * dx + dz * dz || 1;
      const t = Math.max(0, Math.min(1, ((x - a[0]) * dx + (z - a[1]) * dz) / L2));
      const px = a[0] + dx * t, pz = a[1] + dz * t, d = Math.hypot(x - px, z - pz);
      if (d < hw + margin) each({ px, pz, d, w: hw, gone, nx: d > 0.01 ? (x - px) / d : -dz / Math.sqrt(L2), nz: d > 0.01 ? (z - pz) / d : dx / Math.sqrt(L2) });
    }
  };
  return {
    hit(x, z, margin = 0) { let h = null; near(0, x, z, margin, (q) => { if (!h || q.d - q.w < h.d - h.w) h = q; }); return h; },
    // (and old paving: a car park of another year keeps today's trees and lamps off it until it went)
    oldGone(x, z, margin = 0.5) {
      let g = 0; near(1, x, z, margin, (q) => { g = Math.max(g, q.gone); });
      for (const G of ground) if ((G.g || 0) > g && x > G.bb[0] && x < G.bb[2] && z > G.bb[1] && z < G.bb[3] && inRing(G.ring, x, z)) g = G.g;
      return g;
    },
  };
}

// while Buzz is carried over the map, the walks and streets light up (uHi)
export const ROADU = { uHi: { value: 0 } };

function roadMaterial(cutYear) {
  const m = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.9, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -3, side: THREE.DoubleSide });
  m.onBeforeCompile = (sh) => {
    Object.assign(sh.uniforms, { uYear: BUILD.uYear, uHi: ROADU.uHi, tRoad: { value: TEX.road }, tConc: { value: TEX.concrete }, uNoise: { value: TEX.noise } });
    sh.vertexShader = sh.vertexShader
      .replace('#include <common>', '#include <common>\nuniform float uYear; attribute vec4 aRd; attribute float aYr, aGone; attribute vec2 aDy; varying vec4 vRd; varying vec2 vRUv; varying vec3 vRW; varying float vYr, vGone;')
      .replace('#include <uv_vertex>', '#include <uv_vertex>\nvRd = aRd; vRUv = uv; vYr = aYr; vGone = aGone;')
      .replace('#include <begin_vertex>', `#include <begin_vertex>\n  transformed.y += aDy.x * step(uYear, ${(cutYear - 0.5).toFixed(1)}) + aDy.y * ${TODAY_GL('position.z')};`)
      .replace('#include <fog_vertex>', '#include <fog_vertex>\nvRW = (modelMatrix * vec4(transformed, 1.0)).xyz;');
    sh.fragmentShader = sh.fragmentShader
      .replace('#include <common>', `#include <common>
        uniform float uYear, uHi; uniform sampler2D tRoad, tConc, uNoise;
        varying vec4 vRd; varying vec2 vRUv; varying vec3 vRW; varying float vYr, vGone;
        vec3 S2Lr(vec3 c) { return pow(c, vec3(2.2)); }
        // an antialiased band: 1 where |x - c| < half
        float every(float x, float p, float w) { float d = abs(fract(x / p + 0.5) - 0.5) * p - w * 0.5, f = max(fwidth(x), 1e-4); return mix(1.0 - smoothstep(-f * 0.6, f * 0.6, d), w / p, smoothstep(p * 0.4, p, f)); }
        float band(float x, float c, float hh) { float d = abs(x - c) - hh; float w = fwidth(x) * 0.75; return 1.0 - smoothstep(-w, w, d); }
        float sfOf(float l) { return floor(floor(l + 0.5) / 100.0 + 0.01); }
        float h21b(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }`)
      .replace('#include <map_fragment>', `#include <map_fragment>
        {
          // (whole numbers, carried across a triangle: rounded, or 10 came out as 9.999 at some pixels and lost its lines there)
          float kind = floor(vRd.y + 0.5), w = vRd.x, code = mod(kind, 10.0), major = step(9.5, kind), dj = vRd.z, lanes = floor(vRd.w + 0.5);
          float u = vRUv.x, v = vRUv.y, hw = w * 0.5, open = step(-0.5, dj);      // (open: 0 inside another street, where this one has no edge of its own)
          vec2 wp = vRW.xz;
          vec4 nz = texture2D(uNoise, wp / 60.0);
          if (code > 0.5 && code < 1.5 && uYear < 1951.0) discard;          // no Connector yet
          if (uYear < vYr - 0.5) discard;                                    // a walk to buildings not yet built
          if (uYear >= vGone - 0.01) discard;                                // a street of the Sanborn maps, gone (the margin: an interpolated year is not exact)
          float paved = smoothstep(1912.0, 1930.0, uYear);
          float paint = smoothstep(1948.0, 1955.0, uYear) * (1.0 - smoothstep(0.35, 0.7, fwidth(v) * 4.0));
          // asphalt in service: grey, not the black of the day it was laid (a reflectance about
          // 0.12, from 0.04 new: the binder wears off the stone in a few years; until 11 December 2026
          // every street was new tar, near black in the sun), mottled over some metres, the stone
          // showing close up, and darker where it was patched or sealed later
          float fine = texture2D(uNoise, wp * 3.1).r, patchy = texture2D(uNoise, wp / 23.0 + 0.37).b;
          // (the picture's own dark spots came round every 4 m as stains: two sizes of it, turned, evened out)
          vec3 as1 = texture2D(tRoad, wp / 4.0).rgb, as2 = texture2D(tRoad, mat2(0.8, 0.6, -0.6, 0.8) * wp / 9.7).rgb, asM = textureLod(tRoad, vec2(0.5), 12.0).rgb;
          vec3 asph = mix(asM, (as1 + as2) * 0.5, 0.62) * mix(0.88, 1.12, nz.r) * mix(0.9, 1.1, fine);
          asph = vec3(dot(asph, vec3(0.3333))) * vec3(1.06, 1.0, 0.91) * 3.0;   // (worn asphalt is grey: the picture's own cast was violet)
          asph *= mix(1.0, 0.74, smoothstep(0.6, 0.72, patchy));
          asph = mix(vec3(dot(asph, vec3(0.2126, 0.7152, 0.0722))), asph, 0.3) * vec3(1.07, 0.99, 0.86);     // (the picture's tar is violet, and the sky's light in the shade bluer still)
          vec4 grit = clamp((texture2D(uNoise, wp / 13.0 + 0.11) - 0.5) * 2.8 + 0.5, 0.0, 1.0);
          vec3 conc = texture2D(tConc, wp / 2.0).rgb;
          // bare clay, as the streets were: red where it is damp or freshly turned, dusty tan where it has dried, small stones in it. On a street the wheels
          // have beaten two smooth, sunken tracks to each side, with loose earth between and along the edges (paved < 1 only)
          vec4 cl = clamp((texture2D(uNoise, mat2(0.8, 0.6, -0.6, 0.8) * wp / 27.0) - 0.5) * 2.6 + 0.5, 0.0, 1.0), cf = texture2D(uNoise, wp / 3.7);
          vec3 dirt = S2Lr(mix(vec3(0.505, 0.375, 0.285), vec3(0.62, 0.53, 0.43), clamp(cl.r * 0.65 + nz.b * 0.6 - 0.15, 0.0, 1.0))) * mix(0.82, 1.12, cf.g) * mix(0.9, 1.08, fine);
          if (paved < 1.0 && (code < 0.5 || code > 4.5)) {
            float way = w > 7.0 ? abs(v) - min(hw * 0.42, 2.6) : abs(v), wob = (texture2D(uNoise, vec2(u / 41.0, w * 0.13)).r - 0.5) * 1.6, seen = 1.0 - smoothstep(0.25, 0.9, fwidth(v));
            float rut = exp(-pow((abs(way + wob) - 0.74) / 0.32, 2.0)), crown = smoothstep(1.3, 2.4, abs(way + wob));
            dirt *= 1.0 - (0.2 * rut * mix(0.45, 1.0, cl.g) - 0.07 * crown) * mix(0.35, 1.0, seen);
            dirt = mix(dirt, dirt * vec3(0.72, 0.68, 0.66), smoothstep(0.45, 1.0, cl.b * (0.85 + 0.2 * rut)) * 0.55);          // (still damp in the hollows)
            dirt *= 1.0 + 0.2 * smoothstep(0.62, 0.74, texture2D(uNoise, wp / 0.9).b) * (1.0 - smoothstep(0.01, 0.05, fwidth(u)));
            // grass comes in from the sides
            if (sfOf(vRd.w) < 0.5 && abs(v) > hw - 0.1 - 0.5 * smoothstep(0.35, 0.68, cf.r * 0.5 + texture2D(uNoise, wp / 11.0).b * 0.5) - 0.55 * smoothstep(0.3, 0.75, texture2D(uNoise, wp / 0.7).b) && paved < 0.5 && open > 0.5) discard;
          }
          vec3 col;
          if (code < 0.5 || (code > 0.5 && code < 1.5) || (code > 4.5)) {
            // ------------------------------------------ streets
            // (its own surface where the map gives one: concrete in slabs, pavers or brick, gravel,
            // bare ground; a gravel or dirt drive of today is taken never to have been paved)
            float sf = floor(lanes / 100.0 + 0.01); lanes = lanes - sf * 100.0;
            vec3 top = asph;
            if (sf > 0.5 && sf < 1.5) top = conc * 0.92 * (1.0 - 0.25 * max(band(fract(u / 4.5) - 0.5, 0.0, 0.012), band(v, 0.0, 0.05)));
            else if (sf > 1.5 && sf < 3.5) top = S2Lr(sf < 2.5 ? vec3(0.6, 0.56, 0.52) : vec3(0.58, 0.3, 0.24)) * mix(0.8, 1.1, texture2D(uNoise, wp * 2.3).r) * (1.0 - 0.3 * max(band(fract(u / 0.22) - 0.5, 0.0, 0.06), band(fract(v / 0.11) - 0.5, 0.0, 0.1)));
            else if (sf > 4.5 && sf < 5.5) top = mix(dirt, S2Lr(vec3(0.6, 0.58, 0.54)), 0.6) * mix(0.8, 1.12, texture2D(uNoise, wp * 1.7).g);
            else if (sf > 5.5) top = dirt;
            float loose = step(4.5, sf);
            // worn by the wheels: two darker, smoother tracks a lane (rubber and polish), and the
            // drip of oil between them; on asphalt only, and not the motorway's shoulders
            if (sf < 0.5 && code < 4.5) {
              float per0 = max(1.0, floor(lanes / 2.0 + 0.01)), lw0 = (hw - 0.6) / per0;
              float lv = mod(abs(v), lw0) - lw0 * 0.5, tr = (abs(lv) - 0.85) / 0.38, dr = lv / 0.28;
              float inl = step(abs(v), hw - 0.6) * step(2.6, lw0);
              top *= 1.0 - inl * (0.17 * exp(-tr * tr) + 0.2 * exp(-dr * dr) * smoothstep(0.2, 0.9, grit.g)) * mix(0.6, 1.2, nz.b);
              // the lanes were laid one beside the other: the joint opens first
              top *= 1.0 - 0.22 * band(abs(v) - lw0 * floor(abs(v) / lw0 + 0.5), 0.0, 0.03) * (1.0 - smoothstep(0.05, 0.2, fwidth(v))) * grit.r;
              // trenches cut for pipes and filled again: a darker or paler oblong with tarred edges, now and then
              vec2 tc = vec2(floor(u / 17.0), floor(v / lw0)); float th = h21b(tc + w), tl = fract(th * 17.3), pw = max(fwidth(u), fwidth(v));
              vec2 tq = abs(vec2(u - (tc.x + 0.5) * 17.0, v - (tc.y + 0.3 + 0.4 * tl) * lw0)) - vec2(mix(0.8, 4.5, tl), mix(0.45, 1.0, fract(th * 7.7)));
              float te = max(tq.x, tq.y), told = step(0.55, th) * (1.0 - smoothstep(0.3, 1.0, pw)) * inl;
              top *= 1.0 + told * ((th > 0.8 ? 0.14 : -0.24) * (1.0 - smoothstep(-pw, pw, te)) - 0.25 * (1.0 - smoothstep(0.03, 0.05 + pw, abs(te))));
              // dust and grit lie where no wheel goes: toward the kerb
              top *= 1.0 + 0.16 * smoothstep(hw - 2.2, hw - 0.7, abs(v)) * grit.b;
            }
            if (sf < 0.5) {
              // cracks sealed with tar: thin wandering lines, old streets only here and there
              float cr = texture2D(uNoise, wp / 17.0).g + 0.12 * texture2D(uNoise, wp / 2.3).r - 0.56, cw = fwidth(cr);
              top *= 1.0 - 0.26 * (1.0 - smoothstep(cw * 0.5, cw * 1.5 + 0.002, abs(cr))) * smoothstep(0.012, 0.004, cw) * smoothstep(0.45, 0.6, texture2D(uNoise, wp / 71.0).b) * smoothstep(0.35, 0.65, grit.b);   // (in lengths: whole, the line closed into loops)
            }
            col = mix(dirt, top, max(paved, 0.0));
            // gutter and curb at the edges
            float gut = smoothstep(hw - 0.55, hw - 0.45, abs(v)) * step(code, 4.5) * paved * (1.0 - loose) * open;
            col = mix(col, conc * mix(0.42, 0.72, grit.r), gut);
            // the gutter's own dirt, and the shade under the kerb's face
            col *= 1.0 - (0.5 * smoothstep(hw - 0.3, hw, abs(v)) + 0.12 * smoothstep(hw - 1.3, hw - 0.4, abs(v))) * step(code, 0.5) * paved * (1.0 - loose) * open;
            float m = 0.0;
            vec3 pc = vec3(0.92);
            float away = smoothstep(5.0, 8.0, dj);
            if (code < 4.5) {
              // white edge lines on the main streets and the motorway
              float edge = (major + step(0.5, code)) * band(abs(v), hw - 0.85, 0.07);
              // double yellow centre line
              float yl = major * (band(v, 0.13, 0.055) + band(v, -0.13, 0.055));
              // dashed lane lines
              float per = max(1.0, floor(lanes / 2.0 + 0.01));
              float lw = (hw - 0.6) / per, dash = step(fract(u / 12.0), 0.25);
              float ln = 0.0;
              for (int k = 1; k < 4; k++) { if (float(k) < per) ln += band(abs(v), lw * float(k), 0.06) * dash; }
              if (code > 0.5 && code < 1.5) ln += band(abs(v), 0.0, 0.06) * dash;
              col = mix(col, S2Lr(vec3(0.93, 0.92, 0.88)), clamp(edge + ln, 0.0, 1.0) * paint * away * 0.9);
              col = mix(col, S2Lr(vec3(0.95, 0.75, 0.2)), clamp(yl, 0.0, 1.0) * paint * away * 0.9);
            }
          } else if (code < 2.5) {
            // ------------------------------------------ walks, by what they are made of
            float surf = lanes;
            float near = 1.0 - smoothstep(0.02, 0.08, fwidth(u));
            // concrete: slabs about 1.5 m long, a joint down the middle of wide walks, a tooled
            // border, each slab a little different, broom finish, weathering
            float slabL = hw > 1.6 ? 1.8 : 1.5;
            float su = u / slabL;
            float jx = band(fract(su) * slabL, 0.0, 0.012) + band(fract(su) * slabL, slabL, 0.012);
            float jl = step(3.2, w) * band(v, 0.0, 0.012);
            float slab = h21b(vec2(floor(su), floor(v / max(hw, 0.1) + 2.0)));
            vec3 cc = S2Lr(vec3(0.655, 0.63, 0.585)) * mix(1.0, mix(0.8, 1.1, slab), 1.0 - smoothstep(0.3, 0.9, fwidth(su))) * mix(0.93, 1.05, nz.g) * mix(0.78, 1.08, grit.r * 0.6 + grit.a * 0.4);
            cc *= mix(1.0, 0.94 + 0.12 * texture2D(uNoise, wp * 1.7).r, near);                   // broom finish
            cc = mix(cc, cc * 1.08, smoothstep(hw - 0.1, hw - 0.04, abs(v)) * near);             // tooled border
            cc *= 1.0 - smoothstep(0.55, 0.9, texture2D(uNoise, wp / 9.0 + 0.3).b) * 0.16;          // stains
            cc *= 1.0 - max(jx, jl) * 0.45 * near;
            col = cc;
            if ((surf > 0.5 && surf < 2.5) || (surf > 6.5 && surf < 7.5)) {
              // brick pavers in running bond (red clay brick; concrete pavers buff-grey)
              vec2 q = vec2(u, v) / vec2(0.2, 0.1);
              q.x += step(1.0, mod(floor(q.y), 2.0)) * 0.5;
              vec2 f = fract(q), id = floor(q);
              float joint = 1.0 - (smoothstep(0.0, 0.06, f.x) * (1.0 - smoothstep(0.94, 1.0, f.x)) * smoothstep(0.0, 0.1, f.y) * (1.0 - smoothstep(0.9, 1.0, f.y)));
              float hb = h21b(id);
              vec3 brick = surf > 6.5 ? S2Lr(mix(vec3(0.40, 0.31, 0.27), vec3(0.50, 0.395, 0.345), hb)) : surf > 1.5 ? S2Lr(mix(vec3(0.55, 0.27, 0.2), vec3(0.66, 0.36, 0.26), hb)) : S2Lr(mix(vec3(0.62, 0.55, 0.47), vec3(0.72, 0.66, 0.58), hb));
              float pnear = 1.0 - smoothstep(0.04, 0.14, max(fwidth(q.x), fwidth(q.y)) * 0.2);
              col = mix(mix(brick, S2Lr(vec3(0.55, 0.52, 0.48)), 0.15), mix(brick, S2Lr(vec3(0.5, 0.48, 0.45)), joint * 0.8), pnear);
              // Opposing bevels on the pavers, fading before the joints alias.
              float bevel = smoothstep(0.88, 1.0, f.y) - (1.0 - smoothstep(0.0, 0.12, f.y));
              col *= mix(0.92, 1.06, nz.g) * (1.0 + 0.16 * bevel * pnear);
            } else if (surf > 2.5 && surf < 3.5) {
              col = asph * 0.95;
            } else if (surf > 3.5 && surf < 4.5) {
              col = S2Lr(vec3(0.6, 0.55, 0.47)) * mix(0.8, 1.15, texture2D(uNoise, wp * 2.3).r);
            } else if (surf > 4.5 && surf < 5.5) {
              col = mix(dirt, S2Lr(vec3(0.5, 0.42, 0.33)), 0.5) * mix(0.85, 1.1, texture2D(uNoise, wp * 0.9).g);
            } else if (surf > 5.5 && surf < 6.5) {
              float bd = band(fract(v / 0.15) * 0.15, 0.0, 0.006);
              col = S2Lr(vec3(0.5, 0.38, 0.27)) * (1.0 - bd * 0.5 * near) * mix(0.85, 1.1, h21b(vec2(floor(v / 0.15), 3.0)));
            }
            // the stadium's paving of 2003 on (data/yards.js)
            if (surf > 7.5) {
              vec3 pale = S2Lr(vec3(0.69, 0.665, 0.62)) * mix(0.84, 1.07, grit.r * 0.6 + grit.a * 0.4) * mix(0.93, 1.05, nz.g) * (1.0 - smoothstep(0.55, 0.9, texture2D(uNoise, wp / 9.0 + 0.3).b) * 0.14);
              vec3 redBrick = S2Lr(vec3(0.46, 0.33, 0.30)) * mix(0.86, 1.1, grit.r);
              if (surf < 8.5) {
                // brown straw, with darker hollows
                // (each reading turned another way and at a size no other shares: one straight, small tile of noise shows as a grid from the air)
                vec2 wr = mat2(0.8, 0.6, -0.6, 0.8) * wp, wt = mat2(0.28, -0.96, 0.96, 0.28) * wp;
                float a = texture2D(uNoise, wr * 0.31).r * 0.5 + texture2D(uNoise, wt * 1.13).r * 0.5, b = texture2D(uNoise, wt / 7.0).g, c = mix(0.5, texture2D(uNoise, wr * vec2(5.3, 2.1)).b, near);
                col = S2Lr(mix(vec3(0.28, 0.23, 0.185), vec3(0.56, 0.46, 0.37), a * 0.5 + c * 0.5)) * mix(0.75, 1.1, b);
              } else if (surf < 9.5) {
                // ivy
                vec2 wr = mat2(0.8, 0.6, -0.6, 0.8) * wp, wt = mat2(0.28, -0.96, 0.96, 0.28) * wp;
                float a = texture2D(uNoise, wr * 0.47).r * 0.5 + texture2D(uNoise, wt * 1.7).r * 0.5, b = texture2D(uNoise, wt / 6.0).g, c = mix(0.5, texture2D(uNoise, wr * 6.1).b, near);
                col = S2Lr(mix(vec3(0.15, 0.205, 0.10), vec3(0.35, 0.42, 0.21), a * 0.45 + c * 0.55)) * mix(0.7, 1.15, b);
              } else if (surf < 10.5) {
                // pale slabs parted by stripes of brick every 3 m, and a row of brick at the back
                col = pale * (1.0 - 0.3 * every(u + 1.5, 3.0, 0.02) - 0.3 * every(v - 1.6, 1.6, 0.02));
                col = mix(col, redBrick, max(every(u, 3.0, 0.36), v < 0.35 ? 1.0 : 0.0));
              } else if (surf < 11.5) {
                // dark squares in pale stripes, a thin red edge round each
                float m = max(every(u + 0.78, 6.4, 1.55), every(v + 0.78, 6.4, 1.55)), e = max(every(u + 0.78, 6.4, 1.95), every(v + 0.78, 6.4, 1.95));
                vec3 dark = S2Lr(vec3(0.40, 0.385, 0.385)) * mix(0.85, 1.1, h21b(floor(vec2(u, v) / 0.61))) * (1.0 - 0.2 * max(every(u, 0.61, 0.012), every(v, 0.61, 0.012)));
                col = mix(mix(dark, redBrick * 0.8, e), pale, m);
              } else if (surf < 12.5) {
                col = mix(pale * mix(0.94, 1.04, h21b(floor(vec2(u, v) / 2.7))), S2Lr(vec3(0.42, 0.36, 0.33)), max(every(u, 2.7, 0.28), every(v, 2.7, 0.28)));
              } else {
                col = pale * mix(0.95, 1.03, h21b(floor(vec2(u, v) / 4.5))) * (1.0 - 0.35 * max(every(u, 4.5, 0.022), every(v, 4.5, 0.022)));
                // (the courts' bays)
                if (surf < 13.5) col = mix(col, S2Lr(vec3(0.9, 0.9, 0.88)), every(u - v * 0.62, 3.75, 0.12) * step(0.0, v) * step(v, 4.6) * 0.85);
                // (worn white paint)
                if (surf > 14.5) col = mix(asph, S2Lr(vec3(0.86, 0.86, 0.83)), mix(0.45, 0.85, grit.b));
              }
            }
            // Dark soil collects at the edges of walks. Let the stain break up
            // before it reaches the lighter, more travelled centre.
            float border = 1.0 - smoothstep(0.0, 0.12 + 0.24 * nz.r, hw - abs(v));
            col *= 1.0 - border * (0.1 + 0.28 * nz.g) * (1.0 - smoothstep(0.12, 0.6, fwidth(v)));
            col = mix(mix(dirt, S2Lr(vec3(0.66, 0.62, 0.55)), 0.5), col, smoothstep(1915.0, 1935.0, uYear));
          } else if (code < 3.5) {
            // ------------------------------------------ crossings: white paint across the street
            // (the paint alone, on the street's own surface: until it was laid there is nothing to see. Two lines on the county's photograph of 2000; on
            // that of 2003 and since a ladder, its rungs in pairs, a pair every 1.82 m. Too far for the rungs, their mean)
            if (uYear < 1955.0) discard;
            float pu = max(fwidth(u), 1e-4), pv = max(fwidth(v), 1e-4);
            float side = clamp((0.15 - abs(abs(v) - (hw - 0.15))) / pv + 0.5, 0.0, 1.0) * min(1.0, 0.3 / pv);
            float rung = uYear < 2003.0 ? 0.0 : mix(clamp((0.1 - abs(abs(fract(u / 1.82) - 0.5) * 1.82 - 0.2)) / pu + 0.5, 0.0, 1.0) * min(1.0, 0.2 / pu), 0.22, smoothstep(0.4, 0.9, pu)) * step(abs(v), hw);
            float bar = max(side, rung), far = smoothstep(0.08, 0.3, max(pu, pv));
            if (bar < mix(0.5, 0.03, far)) discard;
            col = mix(asph, S2Lr(vec3(0.92, 0.92, 0.9)) * mix(0.72, 1.0, grit.b), mix(1.0, bar, far) * smoothstep(1955.0, 1962.0, uYear) * 0.9);
          } else {
            // ------------------------------------------ steps: treads and nosings
            float t = fract(u / 0.32);
            col = conc * (0.85 + 0.25 * smoothstep(0.0, 0.85, t));
          }
          // carrying Buzz: the walks glow blue, the streets a little
          col = mix(col, vec3(0.08, 0.45, 1.0), uHi * (code > 1.5 && code < 4.5 ? 0.85 : 0.35));
          diffuseColor.rgb = col;
          totalEmissiveRadiance += vec3(0.02, 0.18, 0.5) * uHi * (code > 1.5 && code < 4.5 ? 1.0 : 0.3);
        }`);
  };
  m.customProgramCacheKey = () => 'gt-roads-19';
  return m;
}
