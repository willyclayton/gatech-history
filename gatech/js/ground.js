// The ground: the elevation model (tools/gen_terrain.py gatech) under a
// land-cover map painted from the map data (streets by class, paths and
// steps, lawns, parking, pitches and courts, the track, water), read by the
// ground shader with grass, asphalt, paver and soil textures.
//
// The clock changes the ground too: before about 1925 the streets are dirt,
// parking lots are yards until the 1940s, and the Downtown Connector only
// cuts through after the mid-1950s.
import { sheetOver } from './data/yards.js';
import * as THREE from 'three';
import { HeightField, gridLines, gridGeometry, skirtGeometry } from '../../shared/engine/heightfield.js';
import { TEX } from '../../shared/engine/materials.js';
import { HEIGHTMAP, FARMAP, SITE } from './data/site.js';
import { BUILD, freeAfterUpload } from './buildings.js';
import { obb } from './buildings.js';

// the painted area
// the mapped area (OpenStreetMap's buildings and streets): the campus and the city round it,
// Midtown, Downtown to Five Points and the Capitol, Atlantic Station, Home Park, English Avenue
// the ground mesh's own squares, metres (the elevation model's are 8)
export const FINE = { low: 12, medium: 10, high: 8 };
export const MAPPED = { x0: -2100, x1: 1800, z0: -2300, z1: 2800 };
// the ground's own mesh (the elevation model reaches a little further); beyond it the far ring
export const GRID = { x0: -2900, x1: 2600, z0: -2500, z1: 3000 };
const MID = [-150, 250];
// the land-cover maps cover it (square)
export const LAND = { x0: -2100, z0: -2300, size: 5100 };
// the campus and the streets round it, where street life is drawn in full (outside it, thinner)
export const CORE = { x0: -1450, x1: 1050, z0: -1450, z1: 650 };
// (the stadium and the blocks round it, where The Flats, the model of the stadium alone, has read its photographs street by street)
export const AROUND = { x0: -90, z0: -290, x1: 440, z1: 340 };
const FLATS_GRID = { x0: AROUND.x0, z0: AROUND.z0, step: 8 };
export const inAround = (x, z, d = 0) => x > AROUND.x0 - d && x < AROUND.x1 + d && z > AROUND.z0 - d && z < AROUND.z1 + d;
export const inCore = (x, z) => x > CORE.x0 && x < CORE.x1 && z > CORE.z0 && z < CORE.z1;
const ROADW = {
  motorway: 23, motorway_link: 8, trunk: 15, trunk_link: 7, primary: 14, primary_link: 7, secondary: 12.5, secondary_link: 6,
  tertiary: 10.5, tertiary_link: 6, residential: 8.5, unclassified: 7.5, living_street: 6, service: 5, pedestrian: 6,
  footway: 2.6, path: 2.0, cycleway: 2.8, steps: 2.8, track: 3,
};
const ORDER = ['footway', 'path', 'cycleway', 'steps', 'pedestrian', 'track', 'service', 'living_street', 'unclassified', 'residential', 'tertiary_link', 'tertiary', 'secondary_link', 'secondary', 'primary_link', 'primary', 'trunk_link', 'trunk', 'motorway_link', 'motorway'];

// The land beyond the ground's mesh, to the horizon: from each point of the mesh's edge a line
// runs straight out from the map's middle, with a vertex at each of RING metres, at the height
// of the land there (Terrain.landAt); past 13 km, where the haze has long hidden it, it sinks
// far below the horizon (2.5 km down at 26 km: seen from the air, the haze's bright side towards
// the sun then has no rim against the sky; the old skirt, which sank 160 m, was wound face down
// and never drawn from above). About 400 lines: the triangles are 55 m wide at the
// edge and 300 m at 10 km, as coarse as the far samples themselves. (Until 10 December 2026 the
// ground fell away from the mesh's edge by 80 m in 2.5 km on every side: a low view at the rim
// looked over a bare slope into the sky.)
const RING = [0, 50, 110, 190, 300, 450, 650, 900, 1250, 1700, 2300, 3100, 4200, 5600, 7500, 10000, 13000, 26000];
function ringGeometry(xs, zs, landAt, center) {
  const nx = xs.length, nz = zs.length, edge = [];
  for (let i = 0; i < nx; i++) edge.push([xs[i], zs[0]]);
  for (let j = 1; j < nz; j++) edge.push([xs[nx - 1], zs[j]]);
  for (let i = nx - 2; i >= 0; i--) edge.push([xs[i], zs[nz - 1]]);
  for (let j = nz - 2; j > 0; j--) edge.push([xs[0], zs[j]]);
  const step = Math.max(1, Math.floor(edge.length / 400));
  const pts = edge.filter((_, i) => i % step === 0), n = pts.length, m = RING.length;
  const pos = new Float32Array(n * m * 3), idx = [];
  pts.forEach(([x, z], i) => {
    const ang = Math.atan2(z - center[1], x - center[0]), cx = Math.cos(ang), cz = Math.sin(ang);
    RING.forEach((r, k) => {
      const px = x + cx * r, pz = z + cz * r, o = (i * m + k) * 3;
      pos[o] = px; pos[o + 2] = pz; pos[o + 1] = k === m - 1 ? -2500 : landAt(px, pz) - (k ? 0 : 0.05);
      if (k < m - 1) { const a = i * m + k, b = ((i + 1) % n) * m + k; idx.push(a, b, a + 1, b, b + 1, a + 1); }
    });
  });
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  g.setIndex(idx);
  g.computeVertexNormals();
  return g;
}

// The first year of the present stadium's ground, and a year to ask for it with
// (south of SPLIT the yards, courts and ramps are those of the south building of 1988: photograph of 27 June 1990, aerial of 2000)
export const TODAY = 2002, NOW = 2026, SOUTH = 1988, SPLIT = 76;
export const todayFrom = (z) => (z > SPLIT ? SOUTH : TODAY);
// the same in a shader: 1 from that year on
export const TODAY_GL = (z) => `step(${z} > ${SPLIT.toFixed(1)} ? ${(SOUTH - 0.5).toFixed(1)} : ${(TODAY - 0.5).toFixed(1)}, uYear)`;
// how far a point lies outside the kerbs of the streets a pad keeps clear of (keepStreets)
function streetsOff(f, x, z) {
  let m = Infinity;
  for (const [ax, az, bx, bz, hw] of f.keep) {
    const ux = bx - ax, uz = bz - az, q = Math.max(0, Math.min(1, ((x - ax) * ux + (z - az) * uz) / (ux * ux + uz * uz || 1)));
    const e = Math.hypot(x - ax - ux * q, z - az - uz * q) - hw;
    if (e < m) m = e;
  }
  return m;
}
export class Terrain {
  constructor(quality = 'high') {
    this.fine = FINE[quality] || 8;
    this.hf = new HeightField({ cx: HEIGHTMAP.cx, cz: HEIGHTMAP.cz, size: HEIGHTMAP.size, baseASL: SITE.baseASL, enc: HEIGHTMAP.enc });
    // level platforms cut into the slope (the stadium bowl): { cx, cz, ex, ez, L, W, h, blend }
    this.flats = [];
  }
  async load(url) {
    await this.hf.load(url);
    // (the land beyond the map: without the file the ground falls away to the horizon as it did)
    try { this.far = await new HeightField({ cx: FARMAP.cx, cz: FARMAP.cz, size: FARMAP.size, baseASL: SITE.baseASL, enc: FARMAP.enc }).load(FARMAP.url); } catch (e) { this.far = null; }
    return this;
  }
  // The ground anywhere: on the map's own mesh what one stands on; beyond its edge the lie of the
  // land round Atlanta (data/far.png), taken up over the first 500 m from the height at the edge.
  landAt(x, z) {
    const ex = Math.min(GRID.x1, Math.max(GRID.x0, x)), ez = Math.min(GRID.z1, Math.max(GRID.z0, z));
    const d = Math.hypot(x - ex, z - ez);
    if (d <= 0) return this.heightAt(x, z);
    const y = this.heightAt(ex, ez);
    if (!this.far) return y;
    const k = Math.min(1, d / 500);
    return y + (this.far.at(x, z) - y) * k * k * (3 - 2 * k);
  }
  // The Downtown Connector's cut along the campus, measured on the lidar survey
  // (data/cut.json, tools/gen_cut.py; guidebook 4.27): two grids of differences to the
  // elevation model (today's ground, and the ground before the freeway; centimetres here), and
  // the bridge decks. The elevation model alone smears the banks down to the freeway's
  // floor, and the streets that cross on bridges dipped to it.
  setCut(c) {
    this._deckBox = undefined;
    if (!c?.now) return;
    // (the file holds whole decimetres: laid on them a street is a flight of 10 cm terraces 2 m to
    // 20 m long, and waves in the light. The steps are smoothed away here, to centimetres: each
    // node the mean of those within 4 m that lie within a few decimetres of it, three times over,
    // so a slope becomes even and a wall's edge, a metre or more high, stays where it is.)
    const grid = (b64) => {
      const s = atob(b64), n = s.length, raw = new Int8Array(n), nx = c.nx, nz = c.nz;
      for (let i = 0; i < n; i++) raw[i] = (s.charCodeAt(i) << 24) >> 24;
      let cur = Float32Array.from(raw), nxt = new Float32Array(n);
      const K = [1, 4, 6, 4, 1];
      for (let pass = 0; pass < 3; pass++) {
        for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) {
          const k = j * nx + i, v = raw[k];
          let sum = 0, wt = 0;
          for (let b = -2; b <= 2; b++) { const jj = j + b; if (jj < 0 || jj >= nz) continue;
            for (let a = -2; a <= 2; a++) { const ii = i + a; if (ii < 0 || ii >= nx) continue;
              const q = jj * nx + ii, d = raw[q] - v;
              if (d > 4 || d < -4) continue;
              const w = K[a + 2] * K[b + 2] * (1 - d * d / 25);
              sum += cur[q] * w; wt += w;
            } }
          nxt[k] = sum / wt;
        }
        [cur, nxt] = [nxt, cur];
      }
      // (and eased to nothing over the last 10 m at the grid's rim: the survey's ground and the
      // elevation model differ by a few decimetres there, a step across every street that
      // leaves the box)
      const out = new Int16Array(n);
      for (let i = 0; i < n; i++) {
        const e = Math.min(i % nx, nx - 1 - (i % nx), Math.floor(i / nx), nz - 1 - Math.floor(i / nx)), t = Math.min(1, e / 5);
        out[i] = Math.round(cur[i] * 10 * t * t * (3 - 2 * t));
      }
      return out;
    };
    this.cut = { x0: c.x0, z0: c.z0, step: c.step, nx: c.nx, nz: c.nz, year: c.year, now: grid(c.now), before: grid(c.before), decks: c.decks || [],
      x1: c.x0 + (c.nx - 1) * c.step, z1: c.z0 + (c.nz - 1) * c.step };
  }
  // A bed for the streets in the lidar's ground (today's grid). The survey's ground under a
  // street carries what stood on it (cars, kerbs, the noise of the returns): draped on it a street
  // undulated and the ground came through it in bands (North Avenue at Techwood Drive, the owner's
  // remark of 9 December 2026). Along each street's middle the ground is read every 2 m and
  // smoothed (the mean over 12 m each way, twice: a hill stays, a bump goes); the grid's nodes
  // within the roadway take that height, easing back to the survey's over 4 m beyond the kerb.
  // Not under a bridge's deck (there the ground is the freeway's), not the freeway, not a tunnel.
  bedRoads(roads, S) {
    const c = this.cut;
    if (!c) return;
    const n = c.nx * c.nz, sum = new Float32Array(n), wt = new Float32Array(n), top = new Float32Array(n);
    const BED = { trunk: 15, primary: 14, secondary: 12.5, tertiary: 10.5, residential: 8.5, unclassified: 7.5, trunk_link: 7, primary_link: 7, secondary_link: 6, tertiary_link: 6 };
    for (const r of roads) {
      let w = BED[r.c];
      if (!w || r.tunnel || r.bridge || r.gone) continue;
      if (r.lanes) w = Math.max(w * 0.7, Math.min(w * 1.7, r.lanes * 3.4 + 1.2));
      // the middle line, every 2 m
      const P = [];
      for (let i = 0; i < r.p.length - 1; i++) {
        const ax = r.p[i][0] / S, az = r.p[i][1] / S, bx = r.p[i + 1][0] / S, bz = r.p[i + 1][1] / S;
        const L = Math.hypot(bx - ax, bz - az), m = Math.max(1, Math.ceil(L / 2));
        for (let k = i ? 1 : 0; k <= m; k++) P.push([ax + (bx - ax) * k / m, az + (bz - az) * k / m]);
      }
      if (P.length < 2 || !P.some(([x, z]) => this.inCut(x, z))) continue;
      // (the line is read 12 m on beyond each end, straight ahead, where the street as a rule goes
      // on as another way: smoothed only to its own ends, two ways met in a step)
      const X = 6, ext = (p, q) => Array.from({ length: X }, (_, k) => { const l = Math.hypot(p[0] - q[0], p[1] - q[1]) || 1; return [p[0] + (p[0] - q[0]) / l * 2 * (k + 1), p[1] + (p[1] - q[1]) / l * 2 * (k + 1)]; });
      const Q = [...ext(P[0], P[1]).reverse(), ...P, ...ext(P[P.length - 1], P[P.length - 2])];
      let hq = Q.map(([x, z]) => this.hf.at(x, z) + this.cutAt(x, z));
      for (let pass = 0; pass < 2; pass++) {
        const o = hq.slice();
        for (let i = 0; i < hq.length; i++) { let a = 0, m = 0; for (let k = Math.max(0, i - 6); k <= Math.min(hq.length - 1, i + 6); k++) { a += o[k]; m++; } hq[i] = a / m; }
      }
      const h = hq.slice(X, X + P.length);
      const half = w / 2 + 0.5, reach = half + 4, rc = Math.ceil(reach / c.step);
      P.forEach(([x, z], i) => {
        if (!this.inCut(x, z) || this.deckAt(x, z, 3) != null) return;
        const ci = Math.round((x - c.x0) / c.step), cj = Math.round((z - c.z0) / c.step);
        for (let j = Math.max(0, cj - rc); j <= Math.min(c.nz - 1, cj + rc); j++) for (let ii = Math.max(0, ci - rc); ii <= Math.min(c.nx - 1, ci + rc); ii++) {
          const d = Math.hypot(c.x0 + ii * c.step - x, c.z0 + j * c.step - z);
          if (d > reach) continue;
          const q = d <= half ? 1 : 1 - (d - half) / 4, k = j * c.nx + ii, u = q * q;
          sum[k] += h[i] * u; wt[k] += u; if (q > top[k]) top[k] = q;
        }
      });
    }
    for (let k = 0; k < n; k++) {
      if (!wt[k]) continue;
      const x = c.x0 + (k % c.nx) * c.step, z = c.z0 + Math.floor(k / c.nx) * c.step;
      if (this.deckAt(x, z, 1) != null) continue;
      const base = this.hf.at(x, z), was = base + c.now[k] / 100, f = top[k] * top[k] * (3 - 2 * top[k]);
      c.now[k] = Math.round((was + (sum[k] / wt[k] - was) * f - base) * 100);
    }
  }
  cutAt(x, z, year = Infinity) {
    const c = this.cut;
    if (!c || x <= c.x0 || x >= c.x1 || z <= c.z0 || z >= c.z1) return 0;
    const fx = (x - c.x0) / c.step, fz = (z - c.z0) / c.step, i = Math.floor(fx), j = Math.floor(fz), a = fx - i, b = fz - j;
    const d = year < c.year ? c.before : c.now, k = j * c.nx + i;
    return ((d[k] * (1 - a) + d[k + 1] * a) * (1 - b) + (d[k + c.nx] * (1 - a) + d[k + c.nx + 1] * a) * b) / 100;
  }
  // a bridge deck's top at a point (a slab over the freeway, from its year), or null
  deckAt(x, z, pad = 0, year = Infinity) {
    const decks = this.cut?.decks;
    if (!decks?.length) return null;
    // (nearly every point asked about is nowhere near a bridge)
    const B = this._deckBox ??= decks.reduce((b, D) => { const R = Math.hypot(D.L, D.W) + 8; return [Math.min(b[0], D.cx - R), Math.max(b[1], D.cx + R), Math.min(b[2], D.cz - R), Math.max(b[3], D.cz + R)]; }, [Infinity, -Infinity, Infinity, -Infinity]);
    if (pad <= 8 && (x < B[0] || x > B[1] || z < B[2] || z > B[3])) return null;
    for (const D of decks) {
      if (year < D.from || (D.until != null && year >= D.until)) continue;
      const u = (x - D.cx) * D.ex + (z - D.cz) * D.ez, v = -(x - D.cx) * D.ez + (z - D.cz) * D.ex;
      if (Math.abs(u) <= D.L + pad && Math.abs(v) <= D.W + pad) return D.y + D.su * u + D.sv * v + D.q * u * u;
    }
    return null;
  }
  // The ground of 2002 on round the stadium (its south part from 1988, `south`): the yards, courts, ramps and plazas laid with the stands of 2002-03, as the survey of
  // 2018 has them (data/today.json, tools/gen_today.py: nodes 2 m apart, in centimetres). Every earlier year keeps the map's own
  // ground, and so does whoever asks without a year: what is of today asks with it (NOW, or the clock's). At the grid's rim, beside
  // the streets and where the survey saw none (under the stands) the two are one.
  setToday(t) {
    if (!t?.h) return;
    const s = atob(t.h), n = t.nx * t.nz, h = new Float32Array(n), keep = this.flats.find((f) => f.from > -Infinity && f.keep);
    const south = new Float32Array(n);
    for (let k = 0; k < n; k++) {
      const i = k % t.nx, j = Math.floor(k / t.nx), x = t.x0 + i * t.step, z = t.z0 + j * t.step;
      const v = ((s.charCodeAt(2 * k) | s.charCodeAt(2 * k + 1) << 8) << 16) >> 16, rim = Math.min(i, t.nx - 1 - i, j, t.nz - 1 - j) * t.step;
      const e = Math.max(0, Math.min(1, (rim - 2) / 6)), c = keep ? Math.max(0, Math.min(1, streetsOff(keep, x, z) / 2)) : 1, w = v === -32768 ? 0 : e * e * (3 - 2 * e) * c;
      // (under the stands, where the survey saw nothing, on the squares of The Flats' own mesh, so that the two stadiums have one ground; at the rim on ours, which it meets)
      let was = 0;
      if (w < 1 || z < SPLIT) { was = this.drawnAt(x, z, SOUTH - 1); if (e > 0) was += (this.drawnAt(x, z, SOUTH - 1, FLATS_GRID) - was) * e; }
      h[k] = was + (v / 100 - was) * w;
      south[k] = z >= SPLIT ? h[k] : z >= SPLIT - 2 ? (h[k] + was) / 2 : was;
    }
    this.today = { x0: t.x0, z0: t.z0, x1: t.x0 + (t.nx - 1) * t.step, z1: t.z0 + (t.nz - 1) * t.step, step: t.step, nx: t.nx, nz: t.nz, h, south };
  }
  // (on the flat triangles of its mesh, so that what is laid on it lies on it)
  todayAt(x, z, year) {
    const t = this.today;
    if (!t || !(year >= (z >= SPLIT - 4 ? SOUTH : TODAY) && year < Infinity) || x < t.x0 || x >= t.x1 || z < t.z0 || z >= t.z1) return null;
    const fx = (x - t.x0) / t.step, fz = (z - t.z0) / t.step, i = Math.floor(fx), j = Math.floor(fz), a = fx - i, b = fz - j, k = j * t.nx + i, h = year < TODAY ? t.south : t.h;
    if (a + b <= 1) return h[k] + a * (h[k + 1] - h[k]) + b * (h[k + t.nx] - h[k]);
    const p = h[k + t.nx + 1];
    return p + (1 - a) * (h[k + t.nx] - p) + (1 - b) * (h[k + 1] - p);
  }
  todayPatch(south) {
    const t = this.today, h = south ? t?.south : t?.h, j0 = south ? (SPLIT - 4 - t.z0) / t.step : 0;
    if (!t) return null;
    const line = (a, n) => Array.from({ length: n }, (_, i) => a + i * t.step);
    return gridGeometry(line(t.x0, t.nx), line(t.z0, t.nz).slice(j0), (x, z) => h[Math.round((z - t.z0) / t.step) * t.nx + Math.round((x - t.x0) / t.step)]);
  }
  // the year a park deck (Fifth Street's: lawns, trees and walks on a bridge) first carries a
  // point that no earlier bridge carried, else 0: what stands there waits for it
  coverFrom(x, z) {
    let y = 0;
    for (const D of this.cut?.decks || []) {
      const u = (x - D.cx) * D.ex + (z - D.cz) * D.ez, v = -(x - D.cx) * D.ez + (z - D.cz) * D.ex;
      if (Math.abs(u) > D.L || Math.abs(v) > D.W) continue;
      if (!D.park) return 0;
      y = D.from;
    }
    return y;
  }
  inCut(x, z) { const c = this.cut; return !!c && x > c.x0 && x < c.x1 && z > c.z0 && z < c.z1; }
  // a park deck's top: ground (its lawns, in the ground's own material) on the deck's plane
  deckPatch() {
    const D = (this.cut?.decks || []).find((q) => q.park);
    if (!D) return null;
    const nu = Math.ceil(D.L), nv = Math.ceil(D.W);
    const us = Array.from({ length: nu + 1 }, (_, i) => -D.L + (2 * D.L * i) / nu), vs = Array.from({ length: nv + 1 }, (_, i) => -D.W + (2 * D.W * i) / nv);
    const g = gridGeometry(us, vs, (u, v) => D.y + D.su * u + D.sv * v + D.q * u * u);
    const P = g.attributes.position;
    for (let i = 0; i < P.count; i++) { const u = P.getX(i), v = P.getZ(i); P.setXYZ(i, D.cx + u * D.ex - v * D.ez, P.getY(i), D.cz + u * D.ez + v * D.ex); }
    g.computeVertexNormals(); g.computeBoundingSphere();
    for (const k in g.attributes) freeAfterUpload(g.attributes[k], g);
    freeAfterUpload(g.index);
    this.parkFrom = D.from;
    return g;
  }
  // the ground inside the cut's box on its own finer meshes, today's and the one before the
  // freeway: each on the grid's own nodes, so streets laid by heightAt lie on it exactly
  // (the main ground leaves the box out: the material's uCut)
  cutPatch(before) {
    const c = this.cut;
    if (!c) return null;
    const line = (a, n) => Array.from({ length: n }, (_, i) => a + i * c.step);
    const g = gridGeometry(line(c.x0, c.nx), line(c.z0, c.nz), (x, z) => this.groundAt(x, z, before ? c.year - 1 : Infinity));
    for (const k in g.attributes) freeAfterUpload(g.attributes[k], g);
    freeAfterUpload(g.index);
    return g;
  }
  // (year: the ground of that year; a platform cut later is not there yet)
  // what one stands on: a bridge's deck where there is one (from its year), else the ground
  heightAt(x, z, _unused, year = Infinity) {
    const d = this.cut ? this.deckAt(x, z, 0, year) : null;
    return d ?? this.groundAt(x, z, year);
  }
  // whether the ground at a point is today's in the year too: away from the cut, the bridges and the platforms cut since
  sameIn(year) {
    this.deckAt(0, 0);
    const c = this.cut, B = this._deckBox || [Infinity, -Infinity, Infinity, -Infinity];
    const F = this.flats.filter((f) => f.from > year).map((f) => [f.cx, f.cz, (Math.hypot(f.L, f.W) + f.blend + 1) ** 2]);
    return (x, z) => !(c && x > c.x0 && x < c.x1 && z > c.z0 && z < c.z1) && (x < B[0] || x > B[1] || z < B[2] || z > B[3]) && !F.some((f) => (x - f[0]) ** 2 + (z - f[1]) ** 2 < f[2]);
  }
  // what one stands on in a year with the stadium's paving in: the highest sheet or deck there (data/yards.js; `yards` set by roads.js)
  floorAt(x, z, year = Infinity) {
    const g = (a, b) => this.heightAt(a, b, 0, year);
    let h = g(x, z);
    if (this.yards && year < Infinity) h = Math.max(h, sheetOver(x, z, year, g) ?? h);
    return h;
  }
  // where one stands in the year shown (`now`, main.js onYear)
  standAt(x, z) { return this.floorAt(x, z, this.now ?? Infinity); }
  // the ground as it is drawn: on the flat triangles of its meshes, which cut the corners of the smooth surface they are taken from and in
  // a hollow stand over it. What is laid on the ground (streets, walks) goes by the higher of the two, or the lawn comes up through it
  // (`grid`: on another mesh's squares, { x0, z0, step })
  drawnAt(x, z, year = Infinity, grid = null) {
    const now = this.todayAt(x, z, year);
    if (now != null) return now;
    const FINE = grid ? grid.step : this.fine, c = this.cut, fine = c && x > c.x0 + c.step && x < c.x1 - c.step && z > c.z0 + c.step && z < c.z1 - c.step;
    if (!fine && (x <= MAPPED.x0 || x >= MAPPED.x1 - FINE || z <= MAPPED.z0 || z >= MAPPED.z1 - FINE)) return this.groundAt(x, z, year);
    const s = fine ? c.step : FINE, x0 = fine ? c.x0 : (grid || MAPPED).x0, z0 = fine ? c.z0 : (grid || MAPPED).z0, before = fine && year < c.year;
    const fx = (x - x0) / s, fz = (z - z0) / s, i = Math.floor(fx), j = Math.floor(fz), a = fx - i, b = fz - j;
    const at = (p, q) => {
      const k = (p * 4096 + q) * 4 + (fine ? 2 : 0) + (before ? 1 : 0) + (grid && !fine ? 0.5 : 0);
      let h = this._drawn.get(k);
      if (h === undefined) this._drawn.set(k, h = this.groundAt(x0 + p * s, z0 + q * s, before ? c.year - 1 : Infinity));
      return h;
    };
    this._drawn ||= new Map();
    const p10 = at(i + 1, j), p01 = at(i, j + 1);
    if (a + b <= 1) { const p = at(i, j); return p + a * (p10 - p) + b * (p01 - p); }
    const p = at(i + 1, j + 1);
    return p + (1 - a) * (p01 - p) + (1 - b) * (p10 - p);
  }
  // the ground itself (under a bridge: the freeway's floor)
  // The streets beside a levelled pad keep their own ground. A pad (Grant Field's bowl) eases back
  // to the hillside over its `blend`, 26 m at the stadium, and Techwood Drive, 8 m from the east
  // stand's foot, lay in that: at the field's level along the stand, and climbing 6 m in 20 m to
  // North Avenue (the owner's remark of 9 December 2026). Within 1.5 m of a street's kerb the
  // pad has no say, and its full say from 6.5 m; the bank that makes is under the stand.
  keepStreets(roads, S) {
    const KEEP = { trunk: 15, primary: 14, secondary: 12.5, tertiary: 10.5, residential: 8.5, unclassified: 7.5 };
    for (const f of this.flats) {
      const R = Math.max(f.L, f.W) + f.blend + 30, keep = [];
      for (const r of roads) {
        let w = KEEP[r.c];
        if (!w || r.tunnel || r.gone) continue;
        if (r.lanes) w = Math.max(w * 0.7, Math.min(w * 1.7, r.lanes * 3.4 + 1.2));
        for (let i = 0; i < r.p.length - 1; i++) {
          const ax = r.p[i][0] / S, az = r.p[i][1] / S, bx = r.p[i + 1][0] / S, bz = r.p[i + 1][1] / S;
          if (Math.abs((ax + bx) / 2 - f.cx) < R && Math.abs((az + bz) / 2 - f.cz) < R) keep.push([ax, az, bx, bz, w / 2]);
        }
      }
      if (keep.length) f.keep = keep;
    }
  }
  groundAt(x, z, year = Infinity) {
    const now = this.todayAt(x, z, year);
    if (now != null) return now;
    let h = this.hf.at(x, z) + this.cutAt(x, z, year);
    for (const f of this.flats) {
      if (year < f.from || (year >= f.to && f.to < Infinity)) continue;
      const dx = x - f.cx, dz = z - f.cz;
      const u = Math.abs(dx * f.ex + dz * f.ez) - f.L, v = Math.abs(-dx * f.ez + dz * f.ex) - f.W;
      let d = Math.hypot(Math.max(u, 0), Math.max(v, 0));
      // (its corners cut off: [a, b, c], a x + b z = c with (a, b) of length one, outward)
      if (f.cuts) for (const [a, b, c] of f.cuts) d = Math.max(d, a * x + b * z - c);
      if (d >= f.blend) continue;
      const t = d / f.blend;
      let w = 1 - t * t * (3 - 2 * t);
      // (a street beside the pad keeps its own ground: keepStreets)
      if (f.keep) {
        const k = Math.max(0, Math.min(1, (streetsOff(f, x, z) - 1.5) / 5));
        w *= k * k * (3 - 2 * k);
      }
      h += (f.h - h) * w;
    }
    return h;
  }
  // level the ground round a rectangle (centre, axis, half sizes) at the height of its centre
  // from the year it was cut (before it, the hillside as it was)
  // (trim: metres taken off a side again, { n, s, w, e } for a rectangle whose long axis runs
  // north-south: the cut need not be the same on every side: a stand built against a hillside
  // has the hill behind it, not a level yard)
  addFlat(O, padL, padW, blend, from = -Infinity, trim = {}, to = Infinity) {
    const h = O.h ?? this.hf.at(O.cx, O.cz);       // (O.h: a height measured, e.g. by the lidar)
    // the long axis (ex, ez) points south or north; the cross axis (-ez, ex) west or east
    const south = O.ez >= 0 ? 1 : -1;
    const tn = trim.n || 0, ts = trim.s || 0, tw = trim.w || 0, te = trim.e || 0;
    const du = south * (tn - ts) / 2, dv = south * (te - tw) / 2;
    this.flats.push({ cx: O.cx + O.ex * du - O.ez * dv, cz: O.cz + O.ez * du + O.ex * dv, ex: O.ex, ez: O.ez,
      L: O.L + padL - (tn + ts) / 2, W: O.W + padW - (tw + te) / 2, h, blend, from, to });
  }
  // the ground before a platform was cut: a patch over it, drawn only before that year, with any
  // smaller level cut before it (`to`: the year a flat gave way to the next)
  // (the main ground leaves the same rectangle out then: see the material's uPit)
  pitPatch() {
    const f = this.flats.find((q) => q.from > -Infinity);
    if (!f) return null;
    const hl = f.L + f.blend + 8, hw = f.W + f.blend + 8, step = 2;
    const ext = [Math.abs(f.ex) * hl + Math.abs(f.ez) * hw, Math.abs(f.ez) * hl + Math.abs(f.ex) * hw];   // (L runs along (ex, ez))
    // (on the lines of the other two meshes, and on their triangles along its edge: it stood a hand over them or under, a dark line on the grass)
    const line = (c, e) => { const a = []; for (let v = Math.floor((c - e) / step) * step; v < c + e + step; v += step) a.push(v); return a; };
    return gridGeometry(line(f.cx, ext[0]), line(f.cz, ext[1]), (x, z) => {
      const px = x - f.cx, pz = z - f.cz, in_ = Math.min(f.L + f.blend - Math.abs(px * f.ex + pz * f.ez), f.W + f.blend - Math.abs(pz * f.ex - px * f.ez));
      const t = Math.max(0, Math.min(1, (in_ - 2) / 5)), h = this.groundAt(x, z, f.from - 1);
      return t >= 1 ? h : h * t + this.drawnAt(x, z, f.from - 1) * (1 - t);
    });
  }

  build(quality = 'high') {
    const fine = this.fine;
    const xs = gridLines(GRID.x0, GRID.x1, MAPPED.x0, MAPPED.x1, fine);
    const zs = gridLines(GRID.z0, GRID.z1, MAPPED.z0, MAPPED.z1, fine);
    const h = (x, z) => this.heightAt(x, z);
    const geometry = gridGeometry(xs, zs, h);
    const skirt = this.far ? ringGeometry(xs, zs, (x, z) => this.landAt(x, z), MID)
      : skirtGeometry(xs, zs, h, { center: MID, yFar: () => -160 });
    // (the far land's samples are dropped once the trees past the rim stand: main.js)
    return { geometry, skirt };
  }

  // the land-cover maps: (road, lawn, paving) and (water, track, freeway)
  // from: { streets, ground }: boxes ([x0, z0, x1, z1], y) inside which today's streets, or
  // today's paving, are known not to have been there before the year y (data/history.js)
  paint(osm, quality = 'high', nearYear = () => 1945, from = {}) {
    // (three of these maps: 4096 px only on 'high' (desktops); phones crash with the memory)
    const N = quality === 'high' ? 4096 : 2048;
    const k = N / LAND.size, S = osm.scale;
    // (painted by the processor: given to the graphics card, these thousands of strokes held it up for eight seconds)
    const mk = () => { const c = document.createElement('canvas'); c.width = c.height = N; const g = c.getContext('2d', { willReadFrequently: true }); g.fillStyle = '#000'; g.fillRect(0, 0, N, N); return [c, g]; };
    const [c1, g1] = mk(), [c2, g2] = mk(), [c3, g3] = mk();
    const P = ([x, z]) => [(x / S - LAND.x0) * k, (z / S - LAND.z0) * k];
    const fillPoly = (g, poly, style) => {
      g.fillStyle = style; g.beginPath();
      for (const ring of poly) { ring.forEach((p, i) => { const [u, v] = P(p); if (i) g.lineTo(u, v); else g.moveTo(u, v); }); g.closePath(); }
      g.fill('evenodd');
    };
    const A = { grass: [g1, '#00ff00'], wood: [g1, '#00ff00'], shrub: [g1, '#00ff00'], pitch: [g1, '#00ff00'], turf: [g1, '#00ff00'], parking: [g1, '#960000'],
      plaza: [g1, '#0000ff'], court: [g1, '#0000ff'], pool: [g2, '#ff0000'], water: [g2, '#ff0000'], track: [g2, '#00ff00'] };
    // (swimming pools are also marked in land3 blue, so they can wait for their era)
    for (const c of ['grass', 'wood', 'shrub', 'parking', 'plaza', 'pitch', 'turf', 'court', 'track', 'water', 'pool']) {
      for (const a of osm.areas) if (a.c === c) {
        const [g, s] = A[c]; fillPoly(g, a.p, s);
        if (c === 'pool') { g3.globalCompositeOperation = 'lighter'; fillPoly(g3, a.p, '#0000ff'); g3.globalCompositeOperation = 'source-over'; }
        if ((c === 'plaza' || c === 'court') && from.ground?.length) {
          // paving a picture of an earlier year shows was not there yet: it waits for its year
          const ring = a.p[0]; let cx = 0, cz = 0; for (const [x, z] of ring) { cx += x / S / ring.length; cz += z / S / ring.length; }
          const f = from.ground.find((q) => cx > q.box[0] && cx < q.box[2] && cz > q.box[1] && cz < q.box[3]);
          if (f) {
            // (and its rim a little wider: the year must cover the paving's soft edge, or a
            // faint outline of the plaza is left on the grass)
            const col = `rgb(${Math.round(Math.min(1, (f.y - 1880) / 150) * 255)},0,0)`;
            fillPoly(g3, a.p, col); g3.strokeStyle = col; g3.lineWidth = Math.max(3, 2.5 * k); g3.lineJoin = 'round'; g3.stroke();
          }
        }
        if ((c === 'track' || c === 'pool' || c === 'water') && from.areas?.length) {
          // a track or a pool with a recorded first year (AREA_FROM): the year in land3 red,
          // painted with the same edge as its mark (land2), so that the shader can divide one by
          // the other and read the year whole even at the soft edge (no rim on the ground round it)
          const ring = a.p[0]; let cx = 0, cz = 0; for (const [x, z] of ring) { cx += x / S / ring.length; cz += z / S / ring.length; }
          const f = from.areas.find((q) => q.c === c && cx > q.box[0] && cx < q.box[2] && cz > q.box[1] && cz < q.box[3]);
          if (f) {
            g3.globalCompositeOperation = 'lighter';
            if (c === 'water') fillPoly(g3, a.p, '#0000ff');   // (a dated pond waits as a dated pool does)
            // (rounded up: an 8-bit year is 0.6 of a year coarse, and it must not come before its record)
            fillPoly(g3, a.p, `rgb(${Math.ceil(Math.min(1, (f.y - 1880) / 150) * 255)},0,0)`);
            g3.globalCompositeOperation = 'source-over';
          }
        }
        if (c === 'parking') {
          // when the lot is paved: with the first dated building near it (not before 1945)
          const ring = a.p[0]; let cx = 0, cz = 0; for (const [x, z] of ring) { cx += x / S / ring.length; cz += z / S / ring.length; }
          const y = Math.max(1945, nearYear(cx, cz, 60));
          const v = Math.round(Math.min(1, (y - 1880) / 150) * 255);
          fillPoly(g3, a.p, `rgb(${v},0,0)`);
        }
      }
    }
    // football field markings
    const field = osm.areas.find((a) => a.name && /Grant Field/.test(a.name));
    if (field) {
      const ring = field.p[0].map(([x, z]) => [x / S, z / S]);
      const O = obb(ring);
      // (its lines are painted on the field itself, landmarks.js: this map is metres to the pixel)
      this.field = O;
    }
    // the streets themselves are geometry (roads.js); the map keeps their bed under them, and the freeway's footprint (red clay before 1951).
    // (the bed two metres narrower to each side than the street: its soft rim passes through every value below it, and the one in the middle
    // means a car park, so a bed wider than the street lay beside it as a strip of dark asphalt, in 1913 too)
    g1.lineCap = g2.lineCap = 'round'; g1.lineJoin = g2.lineJoin = 'round';
    for (const cls of ORDER) {
      const w = ROADW[cls];
      if (['footway', 'path', 'cycleway', 'steps', 'pedestrian', 'track', 'service'].includes(cls)) continue;
      for (const r of osm.roads) {
        if (r.c !== cls || r.tunnel) continue;
        const g = cls.startsWith('motorway') ? g2 : g1;
        g.strokeStyle = cls.startsWith('motorway') ? '#0000ff' : '#ff0000';
        const wide = g === g2 ? w + 1.5 : (r.lanes ? Math.max(w * 0.7, Math.min(w * 1.7, r.lanes * 3.4 + 1.2)) : w) - 4;
        if (wide < 1) continue;
        g.lineWidth = Math.max(1, wide * k);
        g.beginPath();
        r.p.forEach((p, i) => { const [u, v] = P(p); if (i) g.lineTo(u, v); else g.moveTo(u, v); });
        g.stroke();
      }
    }
    // a street a map proves was not there yet: its verge waits for its year too (land3 red)
    // (the later year wins: a plaza of 2003 beside it keeps its own)
    g3.lineCap = 'butt'; g3.lineJoin = 'round'; g3.globalCompositeOperation = 'lighten';
    for (const f of from.streets || []) {
      const inBox = ([x, z]) => x / S > f.box[0] && x / S < f.box[2] && z / S > f.box[1] && z / S < f.box[3];
      g3.strokeStyle = `rgb(${Math.round(Math.min(1, (f.y - 1880) / 150) * 255)},0,0)`;
      const ends = new Set();
      for (const r of osm.roads) {
        // (the walks along it too: their paving is in the same map)
        if (r.tunnel || !ROADW[r.c] || f.name && !(r.name || '').startsWith(f.name)) continue;
        g3.lineWidth = Math.max(1, ((r.w > 0.8 && r.w < 15 ? r.w : ROADW[r.c]) + 3) * k);
        // (one line from end to end: piece by piece it left a wedge without a year on the outside of every bend)
        g3.beginPath();
        for (let i = 1, on = false; i < r.p.length; i++) {
          if (!inBox(r.p[i - 1]) && !inBox(r.p[i])) { on = false; continue; }
          if (!on) g3.moveTo(...P(r.p[i - 1]));
          g3.lineTo(...P(r.p[i])); on = true;
        }
        g3.stroke();
        // (where one way of it ends at the next, a round joint: the two square ends left a lens without a year between them)
        for (const e of [r.p[0], r.p.at(-1)]) if (ends.has(e.join())) { g3.beginPath(); g3.arc(...P(e), g3.lineWidth / 2, 0, 7); g3.fillStyle = g3.strokeStyle; g3.fill(); } else ends.add(e.join());
      }
    }
    // today's drives (service roads): the verge under them waits as the drives themselves do
    // (roads.js), for the first dated building near them. The later year wins where a drive
    // crosses a car park
    g3.globalCompositeOperation = 'lighten'; g3.lineCap = 'round';
    // (a stretch of street the USGS maps date (data/streets.json): its verge waits with it)
    for (const f of from.late || []) {
      g3.lineWidth = Math.max(1, 12 * k);
      for (let i = 1; i < f.p.length; i++) {
        const a = f.p[i - 1], b = f.p[i], y = f.yAt((a[0] + b[0]) / 2, (a[1] + b[1]) / 2);
        if (y <= 1880) continue;
        g3.strokeStyle = `rgb(${Math.round(Math.min(1, (y - 1880) / 150) * 255)},0,0)`;
        const [u0, v0] = P([a[0] * S, a[1] * S]), [u1, v1] = P([b[0] * S, b[1] * S]);
        g3.beginPath(); g3.moveTo(u0, v0); g3.lineTo(u1, v1); g3.stroke();
      }
    }
    for (const r of osm.roads) {
      if (r.c !== 'service' || r.tunnel) continue;
      g3.lineWidth = Math.max(1, ((r.w > 0.8 && r.w < 15 ? r.w : ROADW[r.c]) + 3) * k);
      for (let i = 1; i < r.p.length; i++) {
        const a = r.p[i - 1], b = r.p[i];
        const y = Math.max(nearYear(a[0] / S, a[1] / S), nearYear(b[0] / S, b[1] / S));
        if (y <= 1880) continue;
        g3.strokeStyle = `rgb(${Math.round(Math.min(1, (y - 1880) / 150) * 255)},0,0)`;
        const [u0, v0] = P(a), [u1, v1] = P(b);
        g3.beginPath(); g3.moveTo(u0, v0); g3.lineTo(u1, v1); g3.stroke();
      }
    }
    g3.globalCompositeOperation = 'source-over';
    // the walks and the streets (land3 green): where the lawn's blades stop, and the worn edge beside them
    g3.globalCompositeOperation = 'lighter';
    g3.lineCap = 'round'; g3.lineJoin = 'round'; g3.strokeStyle = '#00ff00';
    for (const r of osm.roads) {
      if (!ROADW[r.c] || r.c.startsWith('motorway') || r.tunnel || (r.bridge && r.c === 'footway' && !r.fw)) continue;
      const w0 = ROADW[r.c], w = r.w > 0.8 && r.w < 15 ? r.w : r.lanes && r.c !== 'service' ? Math.max(w0 * 0.7, Math.min(w0 * 1.7, r.lanes * 3.4 + 1.2)) : w0;
      g3.lineWidth = Math.max(1, (w + 0.4) * k);
      g3.beginPath();
      r.p.forEach((p, i) => { const [u, v] = P(p); if (i) g3.lineTo(u, v); else g3.moveTo(u, v); });
      g3.stroke();
    }
    g3.globalCompositeOperation = 'source-over';
    const tex = (c) => { const t = new THREE.CanvasTexture(c); t.flipY = false; t.colorSpace = THREE.NoColorSpace; t.anisotropy = 8; t.generateMipmaps = true; t.minFilter = THREE.LinearMipmapLinearFilter; t.onUpdate = () => { c.width = c.height = 0; t.onUpdate = null; }; return t; };   // (once on the card the canvas is let go)
    this.land1 = tex(c1); this.land2 = tex(c2); this.land3 = tex(c3);
    return { land1: this.land1, land2: this.land2 };
  }

  // patch: the material of the hillside patch (pitPatch) rather than of the main ground
  // (patch 'now' / 'before': the cut's own meshes, cutPatch)
  material(patch = false) {
    const m = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.96 });
    const f = this.flats.find((q) => q.from > -Infinity);
    const U = {
      uNoise: { value: TEX.noise }, tLand1: { value: this.land1 }, tLand2: { value: this.land2 }, tLand3: { value: this.land3 }, tLeaf: { value: this.leafTex || null }, tCover: { value: TEX.cover },
      uLand: { value: new THREE.Vector3(LAND.x0, LAND.z0, LAND.size) }, uYear: BUILD.uYear, uSource: BUILD.uSource,
      tGrass: { value: TEX.lawn || TEX.grass }, tGrassN: { value: TEX.lawnN || TEX.grassN }, tSoil: { value: TEX.soil }, tSoilN: { value: TEX.soilN },
      tCob: { value: TEX.cobble }, tCobN: { value: TEX.cobbleN }, tAsph: { value: TEX.asphalt },
      uPit: { value: new THREE.Vector4(f?.cx ?? 0, f?.cz ?? 0, f?.ex ?? 1, f?.ez ?? 0) },
      uPitS: { value: new THREE.Vector4(f ? f.L + f.blend : 0, f ? f.W + f.blend : 0, f ? f.from : -1e9, patch === true ? 1 : 0) },
      // the first ground's bare earth: its box, and the last year of it (data/stadium.js)
      uBare: { value: new THREE.Vector4(...(this.bare || [1, 1, 0, 0])) }, uBareTo: { value: patch === true && this.bare ? this.bare[4] : -1e9 },
      // the cut's box (inset a cell: the patches overlap the main ground by that much, drawn
      // behind it), and (its year, which mesh this is: 0 main, 1 today's patch, 2 the one before, 3 the hillside)
      uCut: { value: this.cut ? new THREE.Vector4(this.cut.x0 + this.cut.step, this.cut.z0 + this.cut.step, this.cut.x1 - this.cut.step, this.cut.z1 - this.cut.step) : new THREE.Vector4(1, 1, 0, 0) },
      // (4: a park deck's top, from its year, without the freeway's paint under it)
      // (the grid of the present ground: its rectangle, and whether this is its mesh; setToday)
      uNow: { value: this.today ? new THREE.Vector4(this.today.x0, this.today.z0, this.today.x1, this.today.z1) : new THREE.Vector4(1, 1, 0, 0) },
      uCutS: { value: patch === 'deck' ? new THREE.Vector2(this.parkFrom ?? 0, 4) : new THREE.Vector2(this.cut?.year ?? -1e9, patch === 'now' ? 1 : patch === 'before' ? 2 : patch === 'today' ? 3.4 : patch === 'south' ? 3.3 : patch ? 3 : 0) },
    };
    if (patch !== 'deck') { m.polygonOffset = true; m.polygonOffsetFactor = 1; m.polygonOffsetUnits = 2; }
    this.uniforms = U;
    m.onBeforeCompile = (sh) => {
      Object.assign(sh.uniforms, U);
      sh.vertexShader = sh.vertexShader
        .replace('#include <common>', '#include <common>\nvarying vec3 vWPos;\nvarying vec3 vWNrm;')
        .replace('#include <fog_vertex>', '#include <fog_vertex>\nvWPos = (modelMatrix * vec4(transformed,1.0)).xyz;\nvWNrm = normalize(mat3(modelMatrix) * objectNormal);');
      sh.fragmentShader = sh.fragmentShader
        .replace('#include <common>', `#include <common>
          varying vec3 vWPos; varying vec3 vWNrm;
          uniform sampler2D uNoise, tLand1, tLand2, tLand3, tLeaf, tCover, tGrass, tGrassN, tSoil, tSoilN, tCob, tCobN, tAsph;
          uniform vec3 uLand; uniform float uYear, uSource; uniform vec4 uPit, uPitS, uCut, uBare, uNow; uniform vec2 uCutS; uniform float uBareTo;
          float wGrass, wRoad, wPave, wSoil;`)
        .replace('void main() {', `void main() {
          vec2 pd = vWPos.xz - uPit.xy;
          bool inPit = uYear < uPitS.z && abs(dot(pd, uPit.zw)) < uPitS.x && abs(pd.y * uPit.z - pd.x * uPit.w) < uPitS.y;
          if (inPit != (uPitS.w > 0.5)) discard;
          // (the two lie over one another by a hand at the rim: cut at one line, the light came through in a row of dots)
          float lap = uCutS.y > 3.2 && uCutS.y < 3.5 ? -0.05 : 0.2;
          bool laterG = uYear > ${(SOUTH - 0.5).toFixed(1)} && vWPos.x > uNow.x + lap && vWPos.x < uNow.z - lap && vWPos.z > uNow.y + lap && vWPos.z < uNow.w - lap && (uYear > ${(TODAY - 0.5).toFixed(1)} || vWPos.z > ${(SPLIT - 4).toFixed(1)} + lap);
          if (uCutS.y < 3.5 && (laterG != (uCutS.y > 3.2) || (laterG && (uYear > ${(TODAY - 0.5).toFixed(1)}) != (uCutS.y > 3.35)))) discard;
          if (uCutS.y < 0.5) { if (vWPos.x > uCut.x && vWPos.x < uCut.z && vWPos.z > uCut.y && vWPos.z < uCut.w) discard; }
          else if (uCutS.y < 2.5 && (uYear < uCutS.x) != (uCutS.y > 1.5)) discard;
          else if (uCutS.y > 3.5 && uYear < uCutS.x - 0.5) discard;`)
        .replace('#include <map_fragment>', ALBEDO)
        .replace('#include <normal_fragment_maps>', NORMAL);
    };
    m.customProgramCacheKey = () => 'gt-ground-23';
    return m;
  }
}

const ALBEDO = /* glsl */`
  vec2 wp = vWPos.xz, gx = dFdx(wp), gy = dFdy(wp);
  #define NG(s, o) textureGrad(uNoise, wp / s + o, gx / s, gy / s)
  // (how many metres a pixel covers: past a few the grain of grass, earth and stone is less than one, and its mean does)
  float mpp = max(length(gx), length(gy));
  bool grain = mpp < 0.9;
  vec2 luv = (wp - uLand.xy) / uLand.z;
  vec4 L1 = texture2D(tLand1, luv), L2 = texture2D(tLand2, luv);
  float inside = step(0.0, luv.x) * step(luv.x, 1.0) * step(0.0, luv.y) * step(luv.y, 1.0);
  L1 *= inside; L2 *= inside;
  vec4 nz = texture2D(uNoise, wp / 300.0), nz2 = texture2D(uNoise, wp / 41.0 + 0.37), nz3 = texture2D(uNoise, wp / 7.0);
  vec3 gr0 = textureLod(tGrass, vec2(0.5), 12.0).rgb, so0 = textureLod(tSoil, vec2(0.5), 12.0).rgb;
  vec3 gr1 = gr0, gr2 = gr0, so1 = so0, so2 = so0, cb = vec3(0.0), as0 = vec3(0.0);
  if (grain) { gr1 = textureGrad(tGrass, wp / 3.0, gx / 3.0, gy / 3.0).rgb; so1 = textureGrad(tSoil, wp / 3.0, gx / 3.0, gy / 3.0).rgb; }
  if (mpp < 3.0) { gr2 = textureGrad(tGrass, wp / 11.0, gx / 11.0, gy / 11.0).rgb; so2 = textureGrad(tSoil, wp / 12.0, gx / 12.0, gy / 12.0).rgb; }
  cb = grain ? textureGrad(tCob, wp / 1.6, gx / 1.6, gy / 1.6).rgb : textureLod(tCob, vec2(0.5), 12.0).rgb;
  as0 = grain ? textureGrad(tAsph, wp / 6.0, gx / 6.0, gy / 6.0).rgb : textureLod(tAsph, vec2(0.5), 12.0).rgb;
  // (the field of Grant Field and its rim, set against their own photographs: The Flats, the model of the stadium alone, has the same)
  float onField = step(140.0, wp.x) * step(wp.x, 215.0) * step(-60.0, wp.y) * step(wp.y, 125.0);
  vec3 grass = mix(gr1, gr2, 0.35) * vec3(1.42, 1.16, 1.5);   // (a lawn's green, not a billiard table's: red and blue against green as in dated photographs, 0.88 and 0.47 on the screen)
  grass = mix(grass, mix(gr1, gr2, 0.35) * vec3(0.92, 0.80, 1.34), onField);   // (as the photographs of the field of 2006-08 have it in sun: hue 0.22-0.25, saturation 0.4-0.5, value 0.39-0.54)
  if (onField > 0.0) { // (close by, single blades: long one way and the other, light tips over the dark between them; gone before they shimmer)
    vec2 fw = fwidth(wp); float gp = sqrt(max(fw.x * fw.y, 1e-9)), near_ = 1.0 - smoothstep(0.004, 0.022, gp), mid_ = 1.0 - smoothstep(0.03, 0.16, gp);
    if (mid_ > 0.0) {
      float turn = texture2D(uNoise, wp / 1.7).r * 6.0; mat2 R = mat2(cos(turn), -sin(turn), sin(turn), cos(turn));
      float b1 = texture2D(uNoise, R * wp * vec2(1.9, 0.42)).g, b2 = texture2D(uNoise, wp.yx * vec2(1.1, 0.33) + 0.3).r, tuft = texture2D(uNoise, wp / 0.9 + 0.17).b;
      grass *= mix(1.0, 0.42 + 1.16 * smoothstep(0.25, 0.75, b1 * 0.6 + b2 * 0.4), near_) * mix(1.0, 0.72 + 0.56 * tuft, mid_);
    }
  }
  vec3 soil = mix(so1, so2, 0.4) * vec3(1.08, 0.86, 0.72);   // Georgia red clay
  vec3 asph = vec3(dot(as0, vec3(0.3333))) * vec3(1.06, 1.0, 0.91) * 1.7 * mix(0.85, 1.08, nz2.r);   // (grey: the picture's own cast was violet)
  vec3 pave = mix(cb * 1.7, vec3(0.72, 0.7, 0.66), 0.55);
  // the year decides what the streets and lots are made of
  float paved = smoothstep(1912.0, 1932.0, uYear);
  vec4 L3 = texture2D(tLand3, luv);
  float lotYear = 1880.0 + L3.r * 150.0;
  float lots = step(lotYear, uYear);
  float fwy = L2.b * step(1951.0, uYear) * step(uCutS.y, 3.5);
  float road = smoothstep(0.78, 0.95, L1.r) * lots;      // (a street not there yet: its year is in the lots' map)
  float park = smoothstep(0.3, 0.5, L1.r) * (1.0 - road);
  // (the two add up: where a street's soft edge meets a car park, max() of the two fell to one half,
  // and the yard's green showed through the asphalt as a band along the street; 4 December 2026)
  wRoad = max(clamp(road * paved + park * lots, 0.0, 1.0), fwy);
  wGrass = L1.g;
  // walks and plazas: few at first, most of today's network after the war
  wPave = L1.b * mix(0.12, 1.0, smoothstep(1900.0, 1965.0, uYear)) * lots;
  // yards and verges between everything: grass, worn to red clay in patches (more in the early years)
  float bare = mix(0.5, 0.12, smoothstep(1890.0, 1950.0, uYear));
  vec3 yard = mix(grass * mix(0.78, 0.95, nz3.r), soil, smoothstep(0.55, 0.85, nz2.g + bare * 0.5) * 0.75);
  vec3 dirt = mix(soil * 0.95, vec3(0.62, 0.5, 0.4), 0.35);
  vec3 col = yard;
  // lawns: greener and drier patches (Atlanta's lawns are rarely even), a little darker by the walks
  vec4 nzl = texture2D(uNoise, wp / 17.0 + 0.61);
  vec3 lawn = grass * mix(0.85, 1.05, nz.g);
  // (the field itself since 1995 is one kept turf: even and deeper on the photographs of 2007 to 2018)
  float kept = step(1994.5, uYear) * step(144.0, wp.x) * step(wp.x, 211.0) * step(-48.0, wp.y) * step(wp.y, 77.0);
  lawn = mix(lawn, grass * vec3(0.80, 0.86, 0.84), kept);
  lawn = mix(lawn, lawn * mix(vec3(1.12, 1.04, 0.72), vec3(1.08, 1.03, 0.82), onField), smoothstep(0.55, 0.8, nzl.r) * mix(0.55, 0.45, onField) * (1.0 - 0.85 * kept));        // drier, yellower
  lawn = mix(lawn, lawn * vec3(0.82, 0.95, 0.8), smoothstep(0.5, 0.75, nzl.g) * 0.45 * (1.0 - 0.7 * kept));          // lusher, darker
  float walkNear = L3.g;
  lawn *= 1.0 - smoothstep(0.05, 0.4, walkNear) * 0.12;
  vec4 g1 = clamp((nz2 - 0.5) * 2.8 + 0.5, 0.0, 1.0), g2 = clamp((nzl - 0.5) * 2.8 + 0.5, 0.0, 1.0), g3 = clamp((nz3 - 0.5) * 2.6 + 0.5, 0.0, 1.0);
  // the grass years of the field after the track was laid: worn through before the benches and in the half circles behind the goals, thin between
  // the hash marks (the aerial of 1952). The field's middle: 180.5, 21 (179, 24.7 before 1947)
  if (uYear > 1914.5 && uYear < 1970.99) {
    vec2 f = abs(wp - (uYear < 1946.5 ? vec2(179.0, 24.7) : vec2(180.5, 21.0))); float n = g3.r * 0.45 + g3.b * 0.3 + g2.g * 0.25;
    float bench = (1.0 - smoothstep(1.2, 3.4, abs(f.x - 28.3) + (n - 0.5) * 2.0)) * (1.0 - smoothstep(11.0, 19.0, f.y + (n - 0.5) * 8.0));
    float ends = smoothstep(63.0, 68.0, f.y) * (1.0 - smoothstep(77.0, 82.0, f.y)) * (1.0 - smoothstep(17.0, 27.0, f.x)) * smoothstep(0.3, 0.75, n);
    float mid = (1.0 - smoothstep(4.0, 14.0, f.x)) * (1.0 - smoothstep(30.0, 52.0, f.y)) * smoothstep(0.42, 0.8, n) * 0.45;
    float bare1 = clamp(max(max(bench, ends * 0.85), mid), 0.0, 1.0) * (uYear < 1946.5 ? 0.6 : 0.9);
    lawn = mix(lawn, mix(lawn * vec3(1.5, 1.25, 0.95), dirt * mix(0.62, 0.85, g3.a), smoothstep(0.35, 0.8, bare1)), bare1);
  }
  yard = mix(yard, lawn, 0.6);
  col = yard;
  col = mix(col, lawn, wGrass);
  // what lies between the mapped things, as the county's photographs show it (tools/gen_cover.py): paved (red: by 2005, green:
  // by 2022) or not, and how light. Before 2000 no photograph has been read for it: lawn and yard, as above
  vec3 K = texture2D(tCover, luv).rgb * inside;
  float seen = smoothstep(1990.0, 2000.0, uYear) * (1.0 - wGrass);
  float kp = smoothstep(0.42, 0.62, mix(K.r, K.g, smoothstep(2005.0, 2012.0, uYear)) + (nz3.r - 0.5) * 0.16) * seen;
  // (not paved and dark: leaves, pine straw and ivy under the trees, not mown grass)
  vec3 litter = mix(vec3(0.155, 0.108, 0.062), vec3(0.085, 0.11, 0.042), smoothstep(0.35, 0.65, nz2.b)) * mix(0.8, 1.25, nz3.g)
    * clamp(dot(so1 + gr1, vec3(1.6)), 0.55, 1.6);
  col = mix(col, litter, seen * (1.0 - kp) * smoothstep(0.37, 0.27, K.b + (nz3.b - 0.5) * 0.24 + (nz2.g - 0.5) * 0.1) * 0.85);
  col = mix(col, mix(asph, vec3(0.42, 0.4, 0.365) * mix(0.9, 1.06, nz2.g), smoothstep(0.45, 0.85, K.b)), kp);
  col = mix(col, dirt, road * (1.0 - paved));
  col = mix(col, grass * 0.9, park * (1.0 - lots));
  col = mix(col, asph * 0.94, wRoad);
  col = mix(col, pave, wPave);
  // before the city reached here (the 1880s–1910s): pasture and old fields, not mown lawn
  float past = 1.0 - smoothstep(1898.0, 1930.0, uYear);
  vec4 nzp = texture2D(uNoise, wp / 61.0 + 0.37);
  // (a Georgia pasture in summer: green, tufted, yellower where it is dry; red clay where trodden)
  vec3 pasture = mix(vec3(0.33, 0.4, 0.17), vec3(0.22, 0.31, 0.12), smoothstep(0.3, 0.7, nzp.r)) * mix(0.88, 1.08, nzp.g);
  pasture = mix(pasture, vec3(0.42, 0.42, 0.2), smoothstep(0.6, 0.8, nzp.a) * 0.4);                 // drier
  pasture = mix(pasture, vec3(0.5, 0.36, 0.24), smoothstep(0.72, 0.86, nzp.b) * 0.5);               // bare, trodden clay
  col = mix(col, pasture, past * (1.0 - wRoad) * (1.0 - wPave) * (1.0 - road));
  // (the ground convicts were still levelling in 1905: bare clay, and the bank they cut it from)
  if (uYear < uBareTo + 0.99) {
    vec2 e = max(uBare.xy - wp, wp - uBare.zw); float ed = max(e.x, e.y) + (nz2.g - 0.5) * 5.0, b = 1.0 - smoothstep(3.0, 9.0, ed);
    wGrass *= 1.0 - b; col = mix(col, mix(soil, dirt, nz.g) * (0.78 + 0.4 * nzl.r) * mix(0.9, 1.1, nz3.r), b);
  }
  // a running track or a pool with a recorded first year (AREA_FROM, data/history.js): the year
  // over the mark, both painted with the same edge; without one, a rule (not a record: guidebook
  // 4.23): the track's red surface from the 1960s, swimming pools from 1950. A pond with a
  // recorded year waits for it as a pool does; Lake Clara Meer and the reservoirs always
  float poolL = L3.b;
  float dated = step(0.004, L3.r) * step(0.02, max(L2.g, poolL));
  float areaYear = 1880.0 + clamp(L3.r / max(max(L2.g, poolL), 0.02), 0.0, 1.0) * 150.0;
  float areaOn = step(areaYear, uYear);
  // (uSource, the switch "only what a source of this year shows": without a record, from today's map)
  float today = step(2025.5, uYear);
  col = mix(col, vec3(0.55, 0.22, 0.17), L2.g * mix(mix(smoothstep(1958.0, 1966.0, uYear), today, uSource), areaOn, dated));
  // (the pool's own mark taken off, not multiplied: at a soft edge a product leaves a rim)
  col = mix(col, vec3(0.07, 0.17, 0.2), max(L2.r - poolL * (1.0 - mix(mix(step(1950.0, uYear), today, uSource), areaOn, dated)), 0.0));
  // beyond the mapped area: Atlanta's tree canopy over the neighbourhoods, roofs showing through
  vec2 dd = max(vec2(${(MAPPED.x0 + 30).toFixed(1)}, ${(MAPPED.z0 + 30).toFixed(1)}) - wp, wp - vec2(${(MAPPED.x1 - 30).toFixed(1)}, ${(MAPPED.z1 - 30).toFixed(1)}));
  float beyond = smoothstep(-60.0, 40.0, max(dd.x, dd.y));
  // (read only out there: on the campus these were six pictures a pixel for nothing; gx, gy keep the edge right)
  if (beyond > 0.0) {
  vec4 nzc = NG(90.0, 0.0), nzd = NG(23.0, 0.5);
  // seen from above, a forest of crowns: clumps of light and shade at tree scale, darker gaps
  vec4 nzt = NG(14.0, 0.0), nzs = NG(5.5, 0.21);
  float crowns = smoothstep(0.35, 0.75, nzt.r * 0.6 + nzs.g * 0.55);
  vec3 canopy = mix(vec3(0.07, 0.1, 0.05), vec3(0.2, 0.27, 0.11), crowns) * mix(0.75, 1.2, nzc.g);
  canopy = mix(canopy, vec3(0.26, 0.27, 0.14), smoothstep(0.62, 0.8, nzc.b) * 0.5);                 // pines and lawns
  canopy = mix(canopy, vec3(0.46, 0.45, 0.43), smoothstep(0.66, 0.72, nzd.g) * 0.6);                 // roofs through the trees
  // (from a low view the canopy read as a lawn over bare hills: it is flat ground in full sun
  // beside trees that shade themselves. Darker, and uneven at the scale of a neighbourhood: woods,
  // and streets of houses where more roof and yard shows; 9 December 2026)
  vec4 nzL = NG(430.0, 0.13);
  canopy *= 0.7 * mix(0.6, 1.25, nzL.r) * mix(0.8, 1.18, NG(140.0, 0.61).g);
  canopy = mix(canopy, vec3(0.3, 0.3, 0.26), smoothstep(0.5, 0.75, nzL.b) * 0.45);
  col = mix(col, canopy, beyond);
  }
  wGrass = mix(wGrass, 0.0, beyond); wRoad = mix(wRoad, 0.0, beyond); wPave = mix(wPave, 0.0, beyond);
  col *= mix(0.9, 1.06, nz.b) * 1.12;
  wRoad = max(wRoad, kp * (1.0 - beyond));
  wSoil = (1.0 - max(max(wGrass, wRoad), wPave));
  diffuseColor.rgb *= col;
`;
const NORMAL = /* glsl */`
  {
    vec2 wp2 = vWPos.xz;
    vec3 nG = vec3(0.0, 0.0, 1.0), nS = nG, nC = nG;
    if (grain) {
      nG = textureGrad(tGrassN, wp2 / 3.0, gx / 3.0, gy / 3.0).xyz * 2.0 - 1.0;
      nS = textureGrad(tSoilN, wp2 / 3.0, gx / 3.0, gy / 3.0).xyz * 2.0 - 1.0;
      nC = textureGrad(tCobN, wp2 / 1.6, gx / 1.6, gy / 1.6).xyz * 2.0 - 1.0;
    }
    vec3 tn = mix(nS, nG, clamp(wGrass + (1.0 - wSoil) * 0.0, 0.0, 1.0));
    tn = mix(tn, nC * 0.5, wPave);
    tn = mix(tn, vec3(0.0, 0.0, 1.0), max(wRoad * 0.85, beyond));          // (past the mapped blocks it is the tops of trees: a soil's grain, seen flat and far, looks like waves)
    vec3 Nw = normalize(normalize(vWNrm) + vec3(tn.x, 0.0, -tn.y) * 0.55);
    normal = normalize((viewMatrix * vec4(Nw, 0.0)).xyz);
  }
`;
