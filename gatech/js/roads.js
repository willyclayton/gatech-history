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
import { inCore } from './ground.js';
import { inRing } from './catalog.js';
import { splitMesh } from './cells.js';

// class: [width m, code, major (centre line), lift m]
// codes: 0 street, 1 motorway, 2 walk, 3 crosswalk, 4 steps, 5 service
const CLS = {
  motorway: [23, 1, 0, 0.07], motorway_link: [8, 1, 0, 0.07], trunk: [15, 0, 1, 0.07], trunk_link: [7, 0, 0, 0.07],
  primary: [14, 0, 1, 0.07], primary_link: [7, 0, 0, 0.07], secondary: [12.5, 0, 1, 0.07], secondary_link: [6, 0, 0, 0.07],
  tertiary: [10.5, 0, 1, 0.065], tertiary_link: [6, 0, 0, 0.065], residential: [8.5, 0, 0, 0.06], unclassified: [7.5, 0, 0, 0.06],
  living_street: [6, 0, 0, 0.06], service: [5, 5, 0, 0.055], pedestrian: [6, 2, 0, 0.085],
  footway: [2.6, 2, 0, 0.12], path: [2.0, 2, 0, 0.1], cycleway: [2.8, 2, 0, 0.12], steps: [2.8, 4, 0, 0.13], track: [3, 5, 0, 0.055],
};
// what a walk is made of (OSM surface; untagged walks are concrete)
const SURF = { concrete: 0, pavers: 1, brick: 2, asphalt: 3, gravel: 4, dirt: 5, wood: 6, grass: 5, metal: 0, rubber: 3 };

// nearYear(x, z): the first year a dated building stands near a point; walks
// (their own dates are not recorded) appear with the buildings they serve.
// old: the streets of the Sanborn maps since gone ({ streets: [{ p: [[x, z]], w, gone }] }) and
// until(x, z): the year a demolished building standing on a point of today's streets was gone
// (the street was not there while it stood)
export function buildRoads(osm, terrain, nearYear = () => 0, old = {}) {
  const S = osm.scale;
  const until = old.until || (() => 0);
  // (an old street may have its own first year (`y`: the first picture that shows it), and may be
  // a path (`c: 'path'`, with its surface `s` and width `w`))
  const roads = osm.roads.concat((old.streets || []).map((o) => ({
    c: o.c || (o.w <= 5 ? 'service' : o.w >= 12 ? 'tertiary' : 'residential'), name: o.name, gone: o.gone, from: o.y, s: o.s, w: o.c ? o.w : undefined,
    p: o.p.map(([x, z]) => [x * S, z * S]),
  })));
  // nodes shared by two or more ways are junctions: paint stops short of them
  const key = (p) => p[0] * 100003 + p[1];
  const count = new Map();
  // (the freeway's own tunnel under Fifth Street's deck is drawn: the deck is a bridge over it)
  const skip = (r) => r.tunnel && !(r.c === 'motorway' && terrain.inCut?.(r.p[0][0] / S, r.p[0][1] / S));
  for (const r of roads) {
    if (!CLS[r.c] || skip(r)) continue;
    for (const p of r.p) count.set(key(p), (count.get(key(p)) || 0) + 1);
  }
  const pos = [], uvs = [], rd = [], yr = [], gn = [], idx = [];
  // (dy: how much higher the ground lay before the freeway was cut, at each point of a street
  // older than it: the ribbon is laid on today's ground and lifted by this before the cut's year)
  const dy = [], kDy = [], eDy = [], cutYear = terrain.cut?.year ?? -1e9;
  // the named streets, for their name tags (streetnames.js): points, and the year each point's
  // street is there, as drawn here
  const names = [], sameBefore = terrain.sameIn(cutYear - 1);
  const kPos = [], kYr = [], kIdx = [];          // kerbs
  const ePos = [], eYr = [], eIdx = [];   // the edges of the walks: the slab's side, down into the lawn
  for (const r of roads) {
    const c = CLS[r.c];
    if (!c || skip(r)) continue;
    let [w, code, major, lift] = c;
    if (r.fw === 'crossing') { code = 3; w = 3.2; lift = 0.11; }
    if (r.lanes && code === 0) w = Math.max(w * 0.7, Math.min(w * 1.7, r.lanes * 3.4 + 1.2));
    const isWalk = (code === 2 || code === 4) && r.fw !== 'sidewalk';
    // the ground under it: a street since gone lay on the ground of its years; the freeway runs
    // under the bridges; everything else crosses on them (terrain.heightAt)
    const H = r.gone ? (x, z) => terrain.heightAt(x, z, false, r.gone - 1) : code === 1 ? (x, z) => terrain.groundAt(x, z) : (x, z) => terrain.heightAt(x, z);
    // a walk's mapped width where given (the wide walks of Tech Green)
    if ((code === 2 || code === 4) && r.w > 0.8 && r.w < 15) w = r.w;
    // walks carry their surface where the streets carry their lanes
    // (and a street or drive its own surface where OpenStreetMap gives one that is not asphalt:
    // hundreds of the same number: 1 concrete, 2 pavers, 3 brick, 5 gravel, 6 bare ground)
    const lanes = code === 2 || code === 4 ? (SURF[r.s] ?? 0) : (r.lanes || (code === 1 ? 4 : major ? 2 : 2)) + ((code === 0 || code === 5) && !r.gone && SURF[r.s] != null && r.s !== 'asphalt' ? 100 * (SURF[r.s] + 1) : 0);
    const pts = r.p.map(([x, z]) => [x / S, z / S]);
    // subdivide so the ribbon follows the ground
    const P = [], J = [];
    for (let i = 0; i < pts.length; i++) {
      const isJ = (count.get(key(r.p[i])) || 0) > 1 || i === 0 || i === pts.length - 1;
      if (i > 0) {
        const [ax, az] = pts[i - 1], [bx, bz] = pts[i];
        const L = Math.hypot(bx - ax, bz - az), n = Math.max(1, Math.ceil(L / 3));
        for (let k = 1; k < n; k++) { P.push([ax + ((bx - ax) * k) / n, az + ((bz - az) * k) / n]); J.push(false); }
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
    // (the nearest junction before and after each point: the distances only grow along the way)
    const dJ = new Array(P.length);
    for (let i = 0, at = 0; i < P.length; i++) { if (J[i]) at = s[i]; dJ[i] = Math.abs(at - s[i]); }
    for (let i = P.length - 1, at = s[P.length - 1]; i >= 0; i--) { if (J[i]) at = s[i]; dJ[i] = Math.min(dJ[i], Math.abs(at - s[i])); }
    // (only where the ground is the lidar's, inside the cut's box: elsewhere it has no walls)
    // (the ground across each point, out to 1.5 m beyond the edges: where it spans more height
    // than a cross-slope has, the point is level at the highest; a point between two such is too)
    const lev = P.map(([x, z], i) => {
      if (code === 1 || !terrain.inCut?.(x, z)) return null;
      const a = P[Math.max(0, i - 1)], b = P[Math.min(P.length - 1, i + 1)], L = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
      const qx = -(b[1] - a[1]) / L, qz = (b[0] - a[0]) / L;
      let lo = Infinity, hi = -Infinity;
      for (let t = -1; t <= 1; t += 0.25) { const o = t * (w / 2 + 1.5), h = H(x + qx * o, z + qz * o); lo = Math.min(lo, h); hi = Math.max(hi, h); }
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
    const base = pos.length / 3, noDy = !!(r.gone || code === 1 || !terrain.cut), CX = [], CZ = [], CY = [], CD = [];
    let prevE = -1;
    for (let i = 0; i < P.length; i++) {
      const a = P[Math.max(0, i - 1)], b = P[Math.min(P.length - 1, i + 1)];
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
        const y = Hc == null ? level ?? raw : flat ? Hc : Math.min(Hc + slack, Math.max(Hc - slack, raw));
        CX[cn] = x; CZ[cn] = z; CY[cn] = y;
        CD[cn] = noDy ? 0 : (raw != null && sameBefore(x, z) ? raw : terrain.heightAt(x, z, false, cutYear - 1)) - y;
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
      // (a street's own pavements wait with it)
      if (r.fw === 'sidewalk') y0 = Math.max(y0, until(P[i][0], P[i][1], r.name));
      // kerbs along the streets: a 15 cm face and an 18 cm top
      if (code === 0 && !r.bridge && !r.gone) {
        const kb = kPos.length / 3;
        for (const side of [-1, 1]) {
          for (const [o, up] of [[0, 0], [0, 0.15], [0.18, 0.15]]) {
            const x = P[i][0] + nx * side * (w / 2 + o) * k, z = P[i][1] + nz * side * (w / 2 + o) * k;
            kPos.push(x, Hl(x, z) + lift + up, z);
            kYr.push(y0); kDy.push(Dl(x, z));
          }
        }
        if (i > 0) for (const base6 of [0, 3]) for (const q of [0, 1]) {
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
          eYr.push(y0, y0); { const d = Dl(x, z); eDy.push(d, d); }
        }
        if (prevE >= 0) for (const o of [0, 2]) { const a = eb + o, a0 = prevE + o; eIdx.push(a0, a, a0 + 1, a0 + 1, a, a + 1); }
        prevE = eb;
      } else prevE = -1;
      for (const side of [-1, 1]) {
        const x = P[i][0] + nx * side * (w / 2) * k, z = P[i][1] + nz * side * (w / 2) * k;
        pos.push(x, Hl(x, z) + lift, z);
        uvs.push(s[i], side * w / 2);
        rd.push(w, code + major * 10, dj, lanes);
        yr.push(y0); gn.push(r.gone || 99999); dy.push(Dl(x, z));
      }
      if (i > 0) { const v = base + i * 2; idx.push(v - 2, v, v - 1, v - 1, v, v + 1); }
    }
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
        pos.push(x, terrain.heightAt(x, z) + 0.05, z); uvs.push(x, 0); rd.push(1000, 5, 100, 0); yr.push(G.y || 0); gn.push(G.g || 99999); dy.push(0);
      }
      idx.push(v, v + 1, v + 2);
    }
  }
  // (every triangle facing up: until 23 December 2026 most were wound facing down, and a
  // double-sided material turns the normal of a back face over: the streets had no sun on them)
  faceUp(pos, idx);
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  g.setAttribute('aRd', new THREE.Float32BufferAttribute(rd, 4));
  g.setAttribute('aYr', new THREE.Float32BufferAttribute(yr, 1));
  g.setAttribute('aGone', new THREE.Float32BufferAttribute(gn, 1));
  g.setAttribute('aDy', new THREE.Float32BufferAttribute(dy, 1));
  g.setIndex(idx);
  g.computeVertexNormals();
  const nrm = g.attributes.normal;
  for (let i = 0; i < nrm.count; i++) if (nrm.getY(i) < 0) nrm.setXYZ(i, -nrm.getX(i), -nrm.getY(i), -nrm.getZ(i));
  for (const k in g.attributes) freeAfterUpload(g.attributes[k], g);
  freeAfterUpload(g.index);
  const mesh = new THREE.Mesh(g, roadMaterial(cutYear));
  mesh.receiveShadow = true;
  mesh.frustumCulled = false;
  mesh.name = 'roads';
  // the kerbs, from the 1920s (dirt streets had none)
  const kg = new THREE.BufferGeometry();
  kg.setAttribute('position', new THREE.Float32BufferAttribute(kPos, 3));
  kg.setAttribute('aYr', new THREE.Float32BufferAttribute(kYr, 1));
  kg.setAttribute('aDy', new THREE.Float32BufferAttribute(kDy, 1));
  kg.setIndex(kIdx);
  kg.computeVertexNormals();
  for (const k in kg.attributes) freeAfterUpload(kg.attributes[k], kg);
  freeAfterUpload(kg.index);
  const km = new THREE.MeshStandardMaterial({ color: 0xb4afa6, roughness: 0.9, side: THREE.DoubleSide });
  km.onBeforeCompile = (sh) => {
    sh.uniforms.uYear = BUILD.uYear;
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nuniform float uYear; attribute float aYr, aDy;')
      .replace('#include <begin_vertex>', `#include <begin_vertex>\n  transformed.y += aDy * step(uYear, ${(cutYear - 0.5).toFixed(1)});\n  if (uYear < 1922.0 || uYear < aYr - 0.5) transformed.y -= 0.3;`);
  };
  km.customProgramCacheKey = () => 'gt-kerb-2';
  const kerbs = new THREE.Mesh(kg, km);
  kerbs.receiveShadow = true; kerbs.castShadow = false; kerbs.frustumCulled = false; kerbs.name = 'kerbs';
  // the walks' edges, with their walks' dates
  const eg = new THREE.BufferGeometry();
  eg.setAttribute('position', new THREE.Float32BufferAttribute(ePos, 3));
  eg.setAttribute('aYr', new THREE.Float32BufferAttribute(eYr, 1));
  eg.setAttribute('aDy', new THREE.Float32BufferAttribute(eDy, 1));
  eg.setIndex(eIdx);
  eg.computeVertexNormals();
  for (const k in eg.attributes) freeAfterUpload(eg.attributes[k], eg);
  freeAfterUpload(eg.index);
  const em = new THREE.MeshStandardMaterial({ color: 0x9c978e, roughness: 0.95, side: THREE.DoubleSide });
  em.onBeforeCompile = (sh) => {
    sh.uniforms.uYear = BUILD.uYear;
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nuniform float uYear; attribute float aYr, aDy;')
      .replace('#include <begin_vertex>', `#include <begin_vertex>\n  transformed.y += aDy * step(uYear, ${(cutYear - 0.5).toFixed(1)});\n  if (uYear < aYr - 0.5 || uYear < 1925.0) transformed.y -= 0.5;`);
  };
  em.customProgramCacheKey = () => 'gt-walkedge-2';
  const edges = new THREE.Mesh(eg, em);
  edges.receiveShadow = true; edges.frustumCulled = false; edges.name = 'walk-edges';
  const br = buildBridges(terrain);
  // (the streets, the kerbs and the walks' edges each in cells the renderer can skip when they
  // are out of view: cells.js, guidebook 8.7. Each was one mesh over the whole map)
  const free = (cg) => { for (const k in cg.attributes) freeAfterUpload(cg.attributes[k], cg); freeAfterUpload(cg.index); };
  const group = splitMesh(mesh, 600, 12, free);
  // (the kerbs and the walks' edges are a hand high: from 400 m less than a pixel, and they were
  // 283 thousand of the two million triangles of a view on foot; guidebook 8.12)
  group.add(splitMesh(kerbs, 250, 12, free, 400), splitMesh(edges, 250, 12, free, 400));
  if (br) group.add(br);
  group.userData.names = names;
  return group;
}

function faceUp(pos, idx) {
  for (let i = 0; i < idx.length; i += 3) {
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
function buildBridges(terrain) {
  const decks = terrain.cut?.decks || [];
  if (!decks.length) return null;
  const pos = [], yr = [], go = [], idx = [];
  const quad = (a, b, c, d, y0, y1) => { const v = pos.length / 3; pos.push(...a, ...b, ...c, ...d); yr.push(y0, y0, y0, y0); go.push(y1, y1, y1, y1); idx.push(v, v + 1, v + 2, v, v + 2, v + 3); };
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
  g.setIndex(idx);
  g.computeVertexNormals();
  for (const k in g.attributes) freeAfterUpload(g.attributes[k], g);
  freeAfterUpload(g.index);
  const m = new THREE.MeshStandardMaterial({ color: 0xb9b4aa, roughness: 0.9, side: THREE.DoubleSide });
  // (there only from its year to its end: in the picture and in the shadow map)
  const hide = (sh) => {
    sh.uniforms.uYear = BUILD.uYear;
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nuniform float uYear; attribute float aYr, aGo;')
      .replace('#include <project_vertex>', '#include <project_vertex>\n  if (uYear < aYr - 0.5 || uYear >= aGo - 0.5) gl_Position = vec4(2.0, 2.0, 2.0, 1.0);');
  };
  m.onBeforeCompile = hide;
  m.customProgramCacheKey = () => 'gt-bridge-2';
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
      .replace('#include <common>', '#include <common>\nuniform float uYear; attribute vec4 aRd; attribute float aYr, aGone, aDy; varying vec4 vRd; varying vec2 vRUv; varying vec3 vRW; varying float vYr, vGone;')
      .replace('#include <uv_vertex>', '#include <uv_vertex>\nvRd = aRd; vRUv = uv; vYr = aYr; vGone = aGone;')
      .replace('#include <begin_vertex>', `#include <begin_vertex>\n  transformed.y += aDy * step(uYear, ${(cutYear - 0.5).toFixed(1)});`)
      .replace('#include <fog_vertex>', '#include <fog_vertex>\nvRW = (modelMatrix * vec4(transformed, 1.0)).xyz;');
    sh.fragmentShader = sh.fragmentShader
      .replace('#include <common>', `#include <common>
        uniform float uYear, uHi; uniform sampler2D tRoad, tConc, uNoise;
        varying vec4 vRd; varying vec2 vRUv; varying vec3 vRW; varying float vYr, vGone;
        vec3 S2Lr(vec3 c) { return pow(c, vec3(2.2)); }
        // an antialiased band: 1 where |x - c| < half
        float band(float x, float c, float hh) { float d = abs(x - c) - hh; float w = fwidth(x) * 0.75; return 1.0 - smoothstep(-w, w, d); }
        float h21b(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }`)
      .replace('#include <map_fragment>', `#include <map_fragment>
        {
          float w = vRd.x, code = mod(vRd.y, 10.0), major = step(9.5, vRd.y), dj = vRd.z, lanes = vRd.w;
          float u = vRUv.x, v = vRUv.y, hw = w * 0.5;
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
          vec3 conc = texture2D(tConc, wp / 2.0).rgb;
          vec3 dirt = S2Lr(vec3(0.62, 0.47, 0.36)) * mix(0.85, 1.1, nz.g);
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
              top *= 1.0 - inl * (0.13 * exp(-tr * tr) + 0.07 * exp(-dr * dr)) * mix(0.6, 1.2, nz.b);
            }
            if (sf < 0.5) {
              // cracks sealed with tar: thin wandering lines, old streets only here and there
              float cr = texture2D(uNoise, wp / 17.0).g + 0.12 * texture2D(uNoise, wp / 2.3).r - 0.56, cw = fwidth(cr);
              top *= 1.0 - 0.2 * (1.0 - smoothstep(cw * 0.5, cw * 1.5 + 0.002, abs(cr))) * smoothstep(0.012, 0.004, cw) * smoothstep(0.45, 0.6, texture2D(uNoise, wp / 71.0).b);
            }
            col = mix(dirt, top, max(paved, 0.0));
            // gutter and curb at the edges
            float gut = smoothstep(hw - 0.55, hw - 0.45, abs(v)) * step(code, 4.5) * paved * (1.0 - loose);
            col = mix(col, conc * 0.85, gut);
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
            vec3 cc = S2Lr(vec3(0.74, 0.72, 0.68)) * mix(0.9, 1.07, slab) * mix(0.93, 1.05, nz.g);
            cc *= mix(1.0, 0.94 + 0.12 * texture2D(uNoise, wp * 1.7).r, near);                   // broom finish
            cc = mix(cc, cc * 1.08, smoothstep(hw - 0.1, hw - 0.04, abs(v)) * near);             // tooled border
            cc *= 1.0 - smoothstep(0.55, 0.9, texture2D(uNoise, wp / 9.0 + 0.3).b) * 0.16;          // stains
            cc *= 1.0 - max(jx, jl) * 0.45 * near;
            col = cc;
            if (surf > 0.5 && surf < 2.5) {
              // brick pavers in running bond (red clay brick; concrete pavers buff-grey)
              vec2 q = vec2(u, v) / vec2(0.2, 0.1);
              q.x += step(1.0, mod(floor(q.y), 2.0)) * 0.5;
              vec2 f = fract(q), id = floor(q);
              float joint = 1.0 - (smoothstep(0.0, 0.06, f.x) * (1.0 - smoothstep(0.94, 1.0, f.x)) * smoothstep(0.0, 0.1, f.y) * (1.0 - smoothstep(0.9, 1.0, f.y)));
              float hb = h21b(id);
              vec3 brick = surf > 1.5 ? S2Lr(mix(vec3(0.55, 0.27, 0.2), vec3(0.66, 0.36, 0.26), hb)) : S2Lr(mix(vec3(0.62, 0.55, 0.47), vec3(0.72, 0.66, 0.58), hb));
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
            } else if (surf > 5.5) {
              float bd = band(fract(v / 0.15) * 0.15, 0.0, 0.006);
              col = S2Lr(vec3(0.5, 0.38, 0.27)) * (1.0 - bd * 0.5 * near) * mix(0.85, 1.1, h21b(vec2(floor(v / 0.15), 3.0)));
            }
            // Dark soil collects at the edges of walks. Let the stain break up
            // before it reaches the lighter, more travelled centre.
            float border = 1.0 - smoothstep(0.0, 0.12 + 0.24 * nz.r, hw - abs(v));
            col *= 1.0 - border * (0.1 + 0.28 * nz.g) * (1.0 - smoothstep(0.12, 0.6, fwidth(v)));
            col = mix(mix(dirt, S2Lr(vec3(0.66, 0.62, 0.55)), 0.5), col, smoothstep(1915.0, 1935.0, uYear));
          } else if (code < 3.5) {
            // ------------------------------------------ crosswalks: white bars across the street
            col = mix(dirt, asph, paved);
            float bar = step(fract(u / 1.2), 0.5) * step(abs(v), hw - 0.2) * (1.0 - smoothstep(0.4, 0.8, fwidth(u) * 3.0));
            col = mix(col, S2Lr(vec3(0.92, 0.92, 0.9)), bar * smoothstep(1955.0, 1962.0, uYear) * 0.9);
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
  m.customProgramCacheKey = () => 'gt-roads-6';
  return m;
}
