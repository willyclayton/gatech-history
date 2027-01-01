// Trees where the 2018 lidar survey found them, as tall and as wide as measured
// (else, without the survey: the mapped trees, the lawns and woods planted at
// today's density, and street trees). Atlanta's oaks and maples, loblolly pines
// and small flowering trees; each crown is leaf-cluster cards round a trunk
// and branches in a few lobes (several shapes of each), lit as a soft ball so it reads as
// foliage, not a blob.
//
// No trunk stands in a street: a crown measured over one is a street tree,
// moved to the verge. When each came in is an illustration, not a record: the
// trees of today's woods (many crowns together) stand from the start, as the
// woods along the creeks did; lone trees in yards came in 1898-1965, street
// trees 1905-1960, each growing for fifteen years. The survey's "trees" that are masts, roof
// plant and the like (looked at on the photograph of 2018: data/canopy.js) are left out.
import * as THREE from 'three';
import * as BufferGeometryUtils from 'three/addons/utils/BufferGeometryUtils.js';
import { mulberry32 } from '../../shared/engine/util.js';
import { TEX } from '../../shared/engine/materials.js';
import { BUILD } from './buildings.js';
import { HDR } from '../../shared/engine/light.js';
import { inRing } from './catalog.js';
import { noTrees, paved90 } from './data/yards.js';
import { FELLED } from './data/northyard.js';
import { inCore, inAround, MAPPED, GRID, TODAY_GL, NOW } from './ground.js';
import { LOD, DITHER, CELL, byCell, shareGeometry, sphereOf, cell } from './cells.js';
import { NOT_TREES } from './data/canopy.js';
import { BALLPARKS } from './data/history.js';

// (aYear.y: how much higher the ground lies there from today's stadium on, or 1000 and the year the tree went)
const FELL_GL = 'bool felled() { return aYear.y > 500.0 && uYear > aYear.y - 1000.5; } float lift() { return aYear.y > 500.0 ? 0.0 : aYear.y; }';

// A tree as one geometry with two groups (bark, leaves). The crown is a few lobes (an oak's
// irregular dome; a pine's tiers), each fed by a branch from the trunk. Leaf cards face mostly
// outward from their lobe (cards seen edge-on read as slivers) and carry normals pointing out
// from the crown's centre with a darkening toward its inside (vertex colour), which is what
// makes a crown read as round. Each species has several variants (seed), so no two neighbours
// share a silhouette.
// The light in a crown (guidebook 5.35): a leaf lets a good part of the sun through it, yellower
// than it sends it back, and the light goes from leaf to leaf, so the side away from the sun and
// the inside of a crown are a glowing green, not black; less where the place itself sees little sky.
// And the greens of the leaf picture brought down to an oak's: less saturated, more olive.
const LEAF_COLOR = 'diffuseColor.rgb = mix(vec3(dot(diffuseColor.rgb, vec3(0.2126, 0.7152, 0.0722))), diffuseColor.rgb, 0.78) * vec3(1.55, 1.30, 1.30);';
const LEAF_LIGHT = `#include <lights_fragment_end>
  #if NUM_DIR_LIGHTS > 0
  { float nl = dot(geometryNormal, directionalLights[0].direction);
    reflectedLight.directDiffuse += directionalLights[0].color * diffuseColor.rgb * vec3(1.15, 1.2, 0.55) * RECIPROCAL_PI * (0.10 + 0.34 * max(-nl, 0.0)) * smoothstep(0.2, 0.75, skyS.x); }
  #endif`;

function treeGeometry({ trunkH, trunkR, crown, cards, cardSize, branches, seed, flat = 1, kind = 'broad', fine = false }) {
  // (fine: the same tree for the few nearest the eye, guidebook 5.39: rounder limbs, twigs, more and
  // smaller sprays; what is only in it is drawn by its own dice, r2, so that the lobes are the same)
  const rnd = mulberry32(seed), r2 = mulberry32(seed + 5);
  // the bark's picture by the metre: 0.4 m to a unit round the limb (a whole number of them), and along it
  const barkUv = (g, r, L) => { const u = g.attributes.uv, k = Math.max(1, Math.round(Math.PI * 2 * r / 0.4)); for (let i = 0; i < u.count; i++) u.setXY(i, u.getX(i) * k, u.getY(i) * L / 0.4); return g; };
  const bark = [], tips = [];                 // (tips: where a limb or a twig ends, each with its own spray)
  // the trunk: tapering, flared at the root, leaning a little
  const lean = (rnd() - 0.5) * 0.08;
  const t = new THREE.CylinderGeometry(trunkR * 0.6, trunkR, trunkH, fine ? 16 : 7, fine ? 14 : 3, true); t.translate(0, trunkH / 2, 0);
  barkUv(t, trunkR, trunkH);
  const tp = t.attributes.position;
  for (let i = 0; i < tp.count; i++) {
    const y = tp.getY(i);
    if (y < 0.6) { const f = 1 + (0.6 - y) * 0.55; tp.setX(i, tp.getX(i) * f); tp.setZ(i, tp.getZ(i) * f); }
    if (fine) {
      // (not a turned post: the roots run up into it as ribs, and it swells and thins)
      const a = Math.atan2(tp.getZ(i), tp.getX(i)), f = 1 + 0.16 * Math.exp(-y * 1.1) * Math.cos(a * 5 + seed) + 0.05 * Math.sin(a * 3 + y * 1.3 + seed) + 0.035 * Math.sin(y * 2.7 + seed);
      tp.setX(i, tp.getX(i) * f); tp.setZ(i, tp.getZ(i) * f);
    }
    tp.setX(i, tp.getX(i) + y * lean);
  }
  bark.push(t);
  const top = new THREE.Vector3(trunkH * lean, trunkH * 0.92, 0);
  // a limb from a to b (a tapered cylinder)
  const up = new THREE.Vector3(0, 1, 0), qq = new THREE.Quaternion();
  const limb = (a, b, r0, r1) => {
    const d = new THREE.Vector3().subVectors(b, a), L = d.length();
    if (L < 0.1) return;
    const g = new THREE.CylinderGeometry(r1, r0, L, fine && r0 > 0.05 ? 9 : 5, 1, true); g.translate(0, L / 2, 0); barkUv(g, r0, L);
    g.applyQuaternion(qq.setFromUnitVectors(up, d.normalize())); g.translate(a.x, a.y, a.z);
    bark.push(g);
  };
  // a broadleaf's limb rises and then spreads: two pieces, the bend lifted above the straight line
  // (until 4 December 2026 one straight piece each, and the limbs read as a fan of sticks)
  const bough = (a, b, r0, r1, lift = 0.18) => {
    const m = a.clone().lerp(b, 0.45); m.y += a.distanceTo(b) * lift;
    limb(a, m, r0, (r0 + r1) * 0.5); limb(m, b, (r0 + r1) * 0.5, r1); tips.push(b);
    if (fine) {
      // it divides, and divides again, on its way into the leaves
      const D = b.clone().sub(a), L = D.length(), fork = (from, dir, len, r, n) => {
        for (let k = 0; k < n; k++) {
          const w = dir.clone().normalize().add(new THREE.Vector3(r2() - 0.5, r2() * 0.7 - 0.15, r2() - 0.5).multiplyScalar(1.5)).normalize(), l = len * (0.6 + r2() * 0.6), e = from.clone().addScaledVector(w, l);
          limb(from, e, r, r * 0.4); tips.push(e); if (n > 2) fork(from.clone().lerp(e, 0.55 + r2() * 0.4), w, len * 0.55, r * 0.5, 2);
        }
      };
      fork(m, D, L * 0.42, r1 * 0.75, 3); fork(b, D, L * 0.36, r1 * 0.8, 3);
    }
  };
  // the lobes
  const C0 = new THREE.Vector3(top.x, crown.y, 0);
  const lobes = [];
  if (kind === 'pine') {
    // tiers, wide at the foot of the crown and narrowing to the tip
    const n = 4;
    for (let i = 0; i < n; i++) {
      const f = i / (n - 1);
      lobes.push({ c: new THREE.Vector3(top.x + (rnd() - 0.5) * 0.4, crown.y - crown.h * 0.75 + f * crown.h * 1.45, (rnd() - 0.5) * 0.4), r: crown.r * (1.05 - f * 0.65), h: crown.h * 0.38 });
    }
    // the trunk goes on up through the crown
    limb(new THREE.Vector3(top.x, trunkH * 0.9, 0), new THREE.Vector3(top.x, crown.y + crown.h * 0.8, 0), trunkR * 0.55, trunkR * 0.12);
  } else {
    lobes.push({ c: C0.clone().add(new THREE.Vector3(0, crown.h * 0.1, 0)), r: crown.r * 0.68, h: crown.h * 0.72 });
    const n = 3 + Math.floor(rnd() * 3);
    const a0 = rnd() * Math.PI * 2;
    for (let i = 0; i < n; i++) {
      const a = a0 + (i / n) * Math.PI * 2 + (rnd() - 0.5) * 0.9, d = crown.r * (0.38 + rnd() * 0.22);
      const r = crown.r * (0.42 + rnd() * 0.18);
      const c = new THREE.Vector3(C0.x + Math.cos(a) * d, crown.y - crown.h * (0.32 - rnd() * 0.42), Math.sin(a) * d);
      lobes.push({ c, r, h: Math.min(r * 0.85, crown.h * 0.6) });
    }
  }
  // limbs into the lobes (and a few more), from the top of the trunk
  for (const L of lobes.slice(kind === 'pine' ? 0 : 1)) {
    const end = L.c.clone().lerp(top, 0.3);
    if (kind === 'pine') { const st = new THREE.Vector3(top.x, Math.min(L.c.y, crown.y), 0); end.set(L.c.x + (rnd() - 0.5) * L.r, L.c.y - L.h * 0.3, L.c.z + (rnd() - 0.5) * L.r); limb(st, end, trunkR * 0.16, trunkR * 0.06); continue; }
    bough(top.clone().setY(top.y - rnd() * trunkH * 0.15), end, trunkR * 0.46, trunkR * 0.15);
  }
  for (let i = 0; i < branches; i++) {
    const a = rnd() * Math.PI * 2, L = crown.r * (0.5 + rnd() * 0.3);
    const st = new THREE.Vector3(top.x, trunkH * (0.7 + rnd() * 0.25), 0);
    bough(st, st.clone().add(new THREE.Vector3(Math.cos(a) * L, L * (0.5 + rnd() * 0.4), Math.sin(a) * L)), trunkR * 0.22, trunkR * 0.08, 0.12);
  }
  const vol = lobes.map((L) => L.r * L.r * L.h), tot = vol.reduce((p, q) => p + q, 0);
  const pos = [], nrm = [], uv = [], colr = [];
  const q = new THREE.Quaternion(), v = new THREE.Vector3(), n = new THREE.Vector3(), o = new THREE.Vector3(), z = new THREE.Vector3(0, 0, 1);
  const spin = new THREE.Quaternion();
  const corners = [[-0.5, -0.5, 0, 0], [0.5, -0.5, 1, 0], [0.5, 0.5, 1, 1], [-0.5, 0.5, 0, 1]];
  // the leaf cards' atlas (tools/gen_textures.py): a broadleaf spray on the left, a pine's tufts of
  // needles on the right
  const atlasU = kind === 'pine' ? 0.5 : 0;
  const placed = [];
  const card = (p, o, s, shade, turn, own) => {
    q.setFromUnitVectors(z, o); spin.setFromAxisAngle(z, turn * Math.PI * 2); q.multiply(spin);
    const hue = [1 + own * 0.42, 1 + own * 0.26, 1 + own * 0.1];
    for (const kk of [0, 1, 2, 0, 2, 3]) {
      const [x, y, u, ww] = corners[kk];
      v.set(x * s, y * s, 0).applyQuaternion(q).add(p);
      n.copy(v).sub(C0).multiplyScalar(0.6).add(o.clone().multiplyScalar(0.4 * crown.r)); n.y *= 0.85; n.normalize();
      // (near the eye each spray also takes the light a little its own way)
      if (fine) n.addScaledVector(n.dot(o) < 0 ? o.clone().negate() : o, 0.25).normalize();
      pos.push(v.x, v.y, v.z); nrm.push(n.x, n.y, n.z); uv.push(u * 0.5 + atlasU, ww); colr.push(shade * hue[0], shade * hue[1], shade * hue[2]);
    }
  };
  for (const p of tips) card(p, o.copy(p).sub(C0).normalize().add(new THREE.Vector3(r2() - 0.5, r2() - 0.1, r2() - 0.5).multiplyScalar(1.4)).normalize(), cardSize * (0.8 + r2() * 0.4), 0.82 + r2() * 0.14, r2(), fine ? r2() - 0.5 : 0);
  for (let i = 0, tries = 0; i < cards && tries < cards * 4; i++, tries++) {
    // a lobe by its size, and a point in it, denser toward the surface
    let k = 0, w = rnd() * tot; while (k < lobes.length - 1 && (w -= vol[k]) > 0) k++;
    const L = lobes[k];
    let p;
    do { p = new THREE.Vector3(rnd() * 2 - 1, rnd() * 2 - 1, rnd() * 2 - 1); } while (p.lengthSq() > 1);
    p.normalize().multiplyScalar(Math.pow(rnd(), 0.35));
    const depth = p.length();
    o.copy(p).normalize();
    p.set(p.x * L.r, p.y * L.h * (p.y < 0 ? flat : 1), p.z * L.r).add(L.c);
    // (a card alone in the air above the crown was a flying carpet: the last two thirds of them
    // go only where there are others)
    if (i > cards * 0.33 ? placed.reduce((s, r) => s + (r.distanceTo(p) < cardSize * 0.8 ? 1 : 0), 0) < 2 : p.y > crown.y + crown.h * 0.45) { i--; continue; }
    placed.push(p.clone());
    // the card faces out from its lobe, tilted at random up to about 50 degrees, spun in its plane
    o.x += (rnd() - 0.5) * 1.6; o.y += (rnd() - 0.5) * 1.6; o.z += (rnd() - 0.5) * 1.6; o.normalize();
    const turn = rnd(), s = cardSize * (0.75 + rnd() * 0.5);
    // shade: the inside of the crown and its underside darker
    const under = THREE.MathUtils.clamp((p.y - (crown.y - crown.h)) / (crown.h * 2), 0, 1);
    card(p, o, s, (0.6 + 0.4 * depth) * (0.82 + 0.18 * under), turn, fine ? r2() - 0.5 : 0);
  }
  const leaves = new THREE.BufferGeometry();
  leaves.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  leaves.setAttribute('normal', new THREE.Float32BufferAttribute(nrm, 3));
  leaves.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  leaves.setAttribute('color', new THREE.Float32BufferAttribute(colr, 3));
  const barkG = BufferGeometryUtils.mergeGeometries(bark.map((g) => (g.index ? g.toNonIndexed() : g)));
  const cnt = barkG.attributes.position.count;
  barkG.setAttribute('color', new THREE.Float32BufferAttribute(new Float32Array(cnt * 3).fill(1), 3));
  return BufferGeometryUtils.mergeGeometries([barkG, leaves], true);
}

// Both levels of detail use the same per-tree phase. Pines keep their needles.
export const foliage = { value: 0 };
const canopyShader = `
  uniform float uFoliage;
  attribute float aPhase;
  vec3 canopyTint() {
    if (aPhase < 0.0 || uFoliage == 0.0) return vec3(1.0);
    if (uFoliage < 0.0) return mix(vec3(1.1,1.16,0.84), vec3(1.85,1.44,0.67), aPhase);
    vec3 fall = mix(vec3(3.8,1.12,0.26), vec3(3.0,0.23,0.16), aPhase);
    return mix(vec3(1.0), fall, smoothstep(0.04,0.32,aPhase));
  }
`;
const SPECIES = {
  oak: { trunkH: 5.5, trunkR: 0.32, crown: { y: 9.5, r: 5.2, h: 4.4 }, cards: 72, cardSize: 2.9, branches: 3, flat: 0.7, tint: [0.22, 0.32, 0.62] },
  pine: { kind: 'pine', trunkH: 12, trunkR: 0.3, crown: { y: 15.5, r: 3.0, h: 3.8 }, cards: 52, cardSize: 2.3, branches: 0, flat: 0.5, tint: [0.25, 0.4, 0.42] },
  small: { trunkH: 2.8, trunkR: 0.16, crown: { y: 5.0, r: 2.6, h: 2.0 }, cards: 34, cardSize: 1.8, branches: 2, flat: 0.8, tint: [0.2, 0.38, 0.6] },
};

// the top of each species' tree as drawn (for fitting measured trees)
const TOP = Object.fromEntries(Object.entries(SPECIES).map(([k, s]) => [k, s.crown.y + s.crown.h]));

export function buildTrees({ breeze, osm, terrain, blocked, wasRoof = null, quality, leaves, canopy = null, streets = null, renderer = null }) {
  const S = osm.scale, rnd = mulberry32(1888);
  const pts = [];
  const okAt = (x, z) => !blocked(x, z);
  // the streets, to keep trunks off them: a crown the survey measured over a street is a street
  // tree on the verge, so its trunk goes to the verge (half the street's width and a metre more)
  // (the streets as roads.js draws them, lanes and all: streetIndex)
  const offRoad = (x, z) => {
    let moved = false;
    for (let it = 0; it < 3; it++) {
      const hit = streets?.hit(x, z, 0.9);
      if (!hit) return [x, z, moved];
      x = hit.px + hit.nx * (hit.w + 1.2); z = hit.pz + hit.nz * (hit.w + 1.2); moved = true;
    }
    return null;
  };
  if (canopy?.t?.length) {
    // the trees the 2018 lidar survey found, where they stand, as tall and as wide as measured:
    // tall narrow crowns are pines, short ones the small flowering trees. A budget by quality
    // keeps the biggest crowns (the rest of a dense wood reads the same from above).
    const u = canopy.unit || 0.5, t = canopy.t;
    const list = [];
    for (let i = 0; i < t.length; i += 4) list.push([t[i] * u, t[i + 1] * u, t[i + 2] * u, t[i + 3] * u]);
    const budget = quality === 'low' ? 9000 : quality === 'medium' ? 16000 : 26000;
    list.sort((a, b) => b[3] * b[3] * b[2] - a[3] * a[3] * a[2]);
    // when each came in (an illustration, not a record): a tree in a wood (many crowns round it)
    // stands from the start, as the woods along the creeks did; a lone tree in a yard or by a
    // street was planted as the campus and the streets were built, 1900-1965
    // (round the stadium every tree, not the biggest only, and drawn as The Flats, the model of the stadium alone, draws them: the
    // same trees with the same years stand before it in both. The rest of the campus keeps its own draw)
    const near = (x, z) => inAround(x, z, 60), C = 25;
    for (const [keep, rnd, mine] of [[list.filter((q) => near(q[0], q[1])), mulberry32(1888), near], [list.slice(0, budget), mulberry32(1888), (x, z) => !near(x, z)]]) {
    const cells = new Map();
    for (const [x, z] of keep) { const k = Math.floor(x / C) * 100003 + Math.floor(z / C); cells.set(k, (cells.get(k) || 0) + 1); }
    const around = (x, z) => { let n = 0; const cx = Math.floor(x / C), cz = Math.floor(z / C); for (let i = -1; i <= 1; i++) for (let j = -1; j <= 1; j++) n += cells.get((cx + i) * 100003 + cz + j) || 0; return n; };
    // the survey's "trees" that the photograph of 2018 shows are not (data/canopy.js), and the
    // returns off the lamps of a light tower the model draws itself
    // (and off The Varsity's V sign on its pole, landmarks.js: the survey has it as a crown)
    const masts = [...BALLPARKS.flatMap((P) => P.lights?.at || []), [462.1, 134.7]];
    const notTree = (x, z) => NOT_TREES.some(([a, b]) => Math.abs(a - x) < 0.5 && Math.abs(b - z) < 0.5) ||
      masts.some(([a, b]) => (a - x) ** 2 + (b - z) ** 2 < 16);
    for (const [x0, z0, h, r] of keep) {
      const o = offRoad(x0, z0);
      if (!o) continue;
      const [x, z, street] = o;
      if (!okAt(x, z)) continue;
      const sp = h >= 16 && r / h < 0.2 ? 'pine' : h < 8 ? 'small' : 'oak';
      const sv = h / TOP[sp], sh = Math.min(Math.max(r / SPECIES[sp].crown.r, sv * (sp === 'pine' ? 0.55 : 0.7)), sv * 1.8);
      const n = around(x0, z0), q = rnd();
      // (after the draw, so that the other trees keep their years)
      if (!mine(x0, z0) || notTree(x0, z0) || noTrees(x, z)) continue;
      let yr = street ? 1905 + q * 55 : n >= 14 ? (q < 0.8 ? 1860 : 1885 + q * 30) : n >= 6 ? 1880 + Math.pow(q, 0.9) * 55 : 1898 + q * 67;
      // not in a street of the old maps while it was there
      yr = Math.max(yr, streets?.oldGone(x, z, 1.5) || 0);
      if (wasRoof) yr = Math.max(yr, wasRoof(x, z));   // (nor on a roof: what is known to have stood there went first)
      // (no tree in the south stand nor on the pavement before its gates in 1925, 1926, 1930, 1955 and 1960, nor on aerials published in 1974 and 1982)
      if ((x > 140 && x < 224 && z > 112 && z < 150) || (z > 76 && Math.hypot(x - 177.2, z - 62.4) < 70)) yr = Math.max(yr, 1986);
      // (nor any that tops the south wall before the hall on North Avenue in October 1985, between two trees that do)
      if (z > 135 && z < 205 && h > 9 && x > 143.6 + 0.107 * (z + 27.5) && x < 143.6 + 0.371 * (z + 27.5)) yr = Math.max(yr, 1986);
      if (paved90(x, z)) yr = Math.max(yr, 2002);
      pts.push([x, z, 1, sp, sh, sv, yr]);
    }
    }
    for (const [x, z, h, r, y, g] of FELLED) { if (pts.some((p) => Math.hypot(p[0] - x, p[1] - z) < 3 && p[6] <= y)) continue; const sp = h < 8 ? 'small' : 'oak'; pts.push([x, z, 1, sp, r / SPECIES[sp].crown.r, h / TOP[sp], y, g]); }
  } else {
  for (const [x, z] of osm.trees) pts.push([x / S, z / S, 1, null]);
  // lawns and woods
  const dens = { grass: 1 / 380, wood: 1 / 70, shrub: 1 / 160 };
  for (const a of osm.areas) {
    const d = dens[a.c];
    if (!d) continue;
    const ring = a.p[0].map(([x, z]) => [x / S, z / S]);
    let x0 = Infinity, x1 = -Infinity, z0 = Infinity, z1 = -Infinity;
    for (const [x, z] of ring) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); z0 = Math.min(z0, z); z1 = Math.max(z1, z); }
    const n = Math.round((x1 - x0) * (z1 - z0) * d * (quality === 'low' ? 0.5 : 1));
    for (let i = 0; i < n; i++) {
      const x = x0 + rnd() * (x1 - x0), z = z0 + rnd() * (z1 - z0);
      if (inRing(ring, x, z) && okAt(x, z)) pts.push([x, z, a.c === 'wood' ? 1.1 : 1, a.c === 'wood' ? (rnd() < 0.45 ? 'pine' : 'oak') : null]);
    }
  }
  // street trees along the campus and neighbourhood streets
  const W = { residential: 4.3, tertiary: 5.3, secondary: 6.3, unclassified: 3.8, living_street: 3.2 };
  for (const r of osm.roads) {
    const w = W[r.c];
    if (!w || r.bridge || r.tunnel) continue;
    const p = r.p.map(([x, z]) => [x / S, z / S]);
    for (let i = 0; i < p.length - 1; i++) {
      const [ax, az] = p[i], [bx, bz] = p[i + 1];
      const L = Math.hypot(bx - ax, bz - az);
      if (L < 4) continue;
      const nx = -(bz - az) / L, nz = (bx - ax) / L;
      for (let s = 6 + rnd() * 6; s < L; s += 11 + rnd() * 8) {
        for (const side of [-1, 1]) {
          if (rnd() < (inCore(ax, az) ? 0.35 : 0.6)) continue;
          const off = w + 2.6 + rnd() * 1.5;
          const x = ax + ((bx - ax) * s) / L + nx * off * side, z = az + ((bz - az) * s) / L + nz * off * side;
          if (okAt(x, z)) pts.push([x, z, 0.9, rnd() < 0.2 ? 'small' : 'oak']);
        }
      }
    }
  }

  }
  // Past the mapped area, for 500 m: trees by rule, thinning outwards, so that the map does not end
  // in a line from the air and a low view at the rim looks into trees. No survey of them is read
  // (canopy.json ends at the rim): they stand for the canopy the ground is painted as out there,
  // about as many to the hectare as the survey's crowns just inside (one to 500 m2), of usual
  // sizes; no house or street is drawn among them, as none is known to the model.
  {
    const want = quality === 'low' ? 2500 : quality === 'medium' ? 5000 : 9000, B = 500;
    const w = MAPPED.x1 - MAPPED.x0 + 2 * B, d = MAPPED.z1 - MAPPED.z0 + 2 * B;
    for (let n = 0, tries = 0; n < want && tries < want * 12; tries++) {
      const x = MAPPED.x0 - B + rnd() * w, z = MAPPED.z0 - B + rnd() * d;
      const out = Math.hypot(Math.max(MAPPED.x0 - x, 0, x - MAPPED.x1), Math.max(MAPPED.z0 - z, 0, z - MAPPED.z1));
      if (out <= 0 || out >= B || rnd() > Math.pow(1 - out / B, 1.2)) continue;
      const sp = rnd() < 0.2 ? 'pine' : 'oak', h = sp === 'pine' ? 18 + rnd() * 10 : 11 + rnd() * 13;
      const sv = h / TOP[sp];
      pts.push([x, z, 1, sp, sv * (0.8 + rnd() * 0.5), sv, rnd() < 0.6 ? 1860 : 1885 + rnd() * 60]);
      n++;
    }
  }
  // (past the ground's own mesh a tree stands on the far ring, whose triangles are coarse: its
  // foot a little in the ground)
  const footAt = (x, z) => (x < GRID.x0 || x > GRID.x1 || z < GRID.z0 || z > GRID.z1) && terrain.landAt ? terrain.landAt(x, z) - 1.2 : terrain.heightAt(x, z) - 0.15;
  // (and how much higher the ground lies there from 2002 on: Terrain.setToday; on the beds laid over it: data/yards.js)
  const lifted = (x, z) => { const n = terrain.todayAt?.(x, z, NOW); return n == null ? 0 : Math.max(n, terrain.floorAt?.(x, z, NOW) ?? n) - terrain.heightAt(x, z); };
  // one instanced mesh per species, shape and cell (cells.js): the full tree is drawn only near
  // the camera; farther off, three cards with its picture stand for it (below)
  const lowQ = quality === 'low', medQ = quality === 'medium';
  // the full tree fades into its stand-in between these distances from the camera (m)
  const F0 = lowQ ? 240 : medQ ? 320 : 430, F1 = F0 + 90;
  const fadeV = `vFar = distance(FOOT, uEye);`;
  const leafMat = new THREE.MeshStandardMaterial({ map: leaves.map, alphaMap: leaves.alpha, alphaTest: 0.42, alphaToCoverage: true, side: THREE.DoubleSide, vertexColors: true, roughness: 0.85 });
  const barkMat = new THREE.MeshStandardMaterial({ color: 0x5b4a3b, roughness: 0.95, vertexColors: true });
  // uClose: where the nearest trees were last chosen from (x, y, z) and how far they reach (w): within
  // it the fine form stands, beyond it this one, the one giving way to the other pixel by pixel
  const uClose = { value: new THREE.Vector4(0, 0, 0, 0) };
  const patch = (m, bark = false, fine = false) => {
    m.onBeforeCompile = (sh) => {
      sh.uniforms.uYear = BUILD.uYear; sh.uniforms.uEye = LOD.uEye; sh.uniforms.uBreeze = breeze; sh.uniforms.uClose = uClose;
      const swap = !m.isMeshDepthMaterial;           // (the shadow stays the full form's, so that it need not be drawn again)
      sh.vertexShader = sh.vertexShader
        .replace('#include <common>', '#include <common>\nattribute vec2 aYear; uniform float uYear, uBreeze; uniform vec3 uEye; uniform vec4 uClose; varying float vFar, vNear;' + FELL_GL + (bark ? ' varying vec2 vBark; attribute vec2 aBuv;' : ''))
        .replace('#include <color_vertex>', bark ? '#include <color_vertex>\n  vColor = vec3(1.0); vBark = aBuv;' : '#include <color_vertex>')
        .replace('#include <begin_vertex>', `#include <begin_vertex>
          float tk = felled() ? 0.0 : clamp((uYear - aYear.x) / 15.0, 0.0, 1.0);
          ${fadeV.replace('FOOT', 'instanceMatrix[3].xyz')}
          vNear = uClose.w <= 0.0 ? 1.0 : smoothstep(uClose.w - 2.5, uClose.w, distance(instanceMatrix[3].xyz, uClose.xyz));
          transformed *= ${swap ? (fine ? 'vNear >= 1.0 || ' : 'vNear <= 0.0 || ') : ''}tk < 0.01 || vFar > ${(F1 + 5).toFixed(1)} ? 0.0 : 0.35 + 0.65 * tk;
          // Bend in world space so random tree rotations do not reverse the wind.
          // Apply the same displacement to trunks, crowns and shadow casters.
          if (vFar < 155.0 && uBreeze > 0.0) {
            vec2 foot = instanceMatrix[3].xz;
            float gust = sin(dot(foot, vec2(0.18, 0.09)) - 1.8 * uBreeze);
            float height = transformed.y * instanceMatrix[1].y;
            float bend = height * height * 0.00052 * gust * (1.0 - smoothstep(85.0,155.0,vFar));
            vec2 wind = vec2(1.0,0.36) * bend;
            vec2 axis = instanceMatrix[0].xz;
            transformed.xz += vec2(dot(wind,axis),dot(wind,instanceMatrix[2].xz)) / max(dot(axis,axis),0.001);
          }
          transformed.y += ${TODAY_GL('instanceMatrix[3].z')} * lift() / instanceMatrix[1].y;      // (on the ground of 2002 on)`);
      sh.fragmentShader = sh.fragmentShader.replace('#include <common>', `#include <common>\nvarying float vFar, vNear; ${DITHER}`)
        .replace('#include <clipping_planes_fragment>', `#include <clipping_planes_fragment>\n  if (gtDither() < smoothstep(${F0.toFixed(1)}, ${F1.toFixed(1)}, vFar)) discard;${swap ? (fine ? '\n  if (gtDither() < vNear) discard;' : '\n  if (gtDither() >= vNear) discard;') : ''}`);
      if (!bark && !m.isMeshDepthMaterial) {
        sh.uniforms.uFoliage = foliage;
        sh.vertexShader = canopyShader + sh.vertexShader.replace('#include <color_vertex>', '#include <color_vertex>\n vColor.rgb *= canopyTint();');
        if (HDR) sh.fragmentShader = sh.fragmentShader.replace('#include <lights_fragment_end>', LEAF_LIGHT).replace('#include <roughnessmap_fragment>', LEAF_COLOR + '\n#include <roughnessmap_fragment>');
      }
      // bark: dark grey-brown, furrowed up the trunk (linear albedo about 0.03 in the furrows, 0.1
      // on the ridges, an oak's or a pine's; until 4 December 2026 twice that, and the trunks and
      // limbs read in the sun as pale grey sticks; a little lighter again from 11 December, 0.045 to
      // 0.16, with the shade no longer crushed: beside a grey street the trunks were black posts)
      if (bark) {
      sh.uniforms.uNoiseB = { value: TEX.noise };
      sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec2 vBark; uniform sampler2D uNoiseB;')
        .replace('#include <map_fragment>', `#include <map_fragment>
          float barkH;
          { // plates between furrows that run up the limb and into one another; lichen on some of them
            vec4 nb = texture2D(uNoiseB, vec2(vBark.x, vBark.y * 0.16)), nf = texture2D(uNoiseB, vec2(vBark.x * 2.0, vBark.y * 0.5) + 0.3);
            float furrow = smoothstep(0.015, 0.13, abs(nb.g - 0.5 + (nf.g - 0.5) * 0.25));
            barkH = furrow * (0.7 + 0.5 * nf.a);
            vec3 c = mix(vec3(0.035, 0.028, 0.023), vec3(0.165, 0.138, 0.112), furrow * (0.55 + 0.6 * nf.b)) * mix(0.8, 1.15, nb.r);
            c = mix(c, vec3(0.17, 0.19, 0.145), smoothstep(0.6, 0.72, nf.r) * furrow * 0.45);
            // (finer than a pixel: the mean of it)
            diffuseColor.rgb = mix(c, vec3(0.118, 0.098, 0.08) * mix(0.85, 1.1, nb.r), smoothstep(0.12, 0.5, max(fwidth(vBark.x), fwidth(vBark.y * 0.4)))); }`)
        .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
          { vec3 sx = dFdx(-vViewPosition), sy = dFdy(-vViewPosition), r1 = cross(sy, normal), r2 = cross(normal, sx);
            float det = dot(sx, r1); vec2 dh = vec2(dFdx(barkH), dFdy(barkH)) * 0.016 * (1.0 - smoothstep(0.05, 0.25, fwidth(vBark.x)));
            normal = normalize(abs(det) * normal - sign(det) * (dh.x * r1 + dh.y * r2)); }`);
      }
    };
    m.customProgramCacheKey = () => `gt-tree5-${F0}-${fine}-` + (m.isMeshDepthMaterial ? 'd' : m.map ? 'leaf' : 'bark');
  };
  patch(leafMat); patch(barkMat, true);
  const leafNear = leafMat.clone(), barkNear = barkMat.clone();
  patch(leafNear, false, true); patch(barkNear, true, true);
  const dm = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking, map: leaves.map, alphaMap: leaves.alpha, alphaTest: 0.5, side: THREE.DoubleSide });
  patch(dm);
  const group = new THREE.Group(); group.name = 'trees';
  // several shapes of each species (fewer on low quality): a tree takes one at random
  const VAR = lowQ ? 2 : 4;
  const bySpecies = {};
  for (const p of pts) {
    const sp = p[3] || (rnd() < 0.18 ? 'pine' : rnd() < 0.12 ? 'small' : 'oak');
    const key = sp + ':' + Math.floor(rnd() * VAR);
    (bySpecies[key] = bySpecies[key] || []).push(p);
  }
  const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), sv = new THREE.Vector3(), col = new THREE.Color(), up = new THREE.Vector3(0, 1, 0), pv = new THREE.Vector3();
  let closeUp = null;
  const shapes = [], far = [];     // each shape's geometry, for its picture; every tree, for its stand-in
  for (const [key, list] of Object.entries(bySpecies)) {
    if (!list.length) continue;
    const [name, vi] = key.split(':');
    const spec = SPECIES[name];
    const geo = treeGeometry({ ...spec, cards: Math.round(spec.cards * (lowQ ? 0.45 : medQ ? 0.72 : 1.55)), cardSize: spec.cardSize * (lowQ ? 1.35 : medQ ? 1.12 : 0.86), seed: name.length * 97 + +vi * 7919 });
    geo.setAttribute('aBuv', geo.attributes.uv);
    const seed = name.length * 97 + +vi * 7919;
    geo.computeBoundingBox(); geo.computeBoundingSphere();
    const bb = geo.boundingBox, W = Math.max(-bb.min.x, bb.max.x, -bb.min.z, bb.max.z), H = bb.max.y, shape = shapes.length;
    shapes.push({ geo, W, H, yc: spec.crown.y, name: 'trees-' + name + '-' + vi, fine: () => {
      const g = treeGeometry({ ...spec, cards: Math.round(spec.cards * (lowQ ? 1.4 : medQ ? 2.4 : 3.8)), cardSize: spec.cardSize * (lowQ ? 0.78 : medQ ? 0.64 : 0.56), seed, fine: true });
      g.setAttribute('aBuv', g.attributes.uv); return g;
    } });
    // each tree's place, size, colour and year, in the list's order (the same trees whatever the cells)
    const trees = list.map(([x, z, k, , mh, mv, yr, till]) => {
      const s = (0.72 + rnd() * 0.5) * k, yaw = rnd() * 6.28;
      // a measured tree at its measured size; else a usual one
      const sh = mv ? mh : s, sy = mv ? mv : s * (0.85 + rnd() * 0.3);
      const [h0, sat, l0] = spec.tint;
      col.setHSL(h0 + rnd() * 0.06, sat + rnd() * 0.15, l0 + rnd() * 0.3);
      const t = { x, y: till && yr >= 1988 ? terrain.floorAt(x, z, yr) - 0.15 : footAt(x, z), z, yaw, sh, sy, r: col.r, g: col.g, b: col.b, year: Math.max(yr ?? 1885 + Math.pow(rnd(), 0.8) * 75, terrain.coverFrom ? terrain.coverFrom(x, z) : 0), shape, up: till ? 1000 + till : lifted(x, z) };
      t.phase = name === 'pine' ? -1 : yaw / 6.28;
      far.push(t);
      return t;
    });
  }
  // One array of each kind for all the trees, a cell after a cell and a shape after a shape in
  // it: a cell keeps only where each shape's part starts, and makes its meshes (one a shape) when
  // the camera first comes near. (An array, or an entry, for each cell and shape cost the phone's
  // heap megabytes: guidebook 8.5.)
  {
    const phases = new Float32Array(far.length);
    const mats = new Float32Array(far.length * 16), cols = new Float32Array(far.length * 3), year = new Float32Array(far.length * 2);
    let o = 0; const near = [];
    for (const list of byCell(far, (t) => [t.x, t.z])) {
      list.sort((a, b) => a.shape - b.shape);
      const runs = [];              // shape, start, count
      for (const t of list) {
        if (!runs.length || runs[runs.length - 3] !== t.shape) runs.push(t.shape, o, 0);
        runs[runs.length - 1]++;
        m4.compose(pv.set(t.x, t.y, t.z), q.setFromAxisAngle(up, t.yaw), sv.set(t.sh, t.sy, t.sh)).toArray(mats, o * 16);
        cols.set([t.r, t.g, t.b], o * 3);
        phases[o] = t.phase;
        year[o * 2] = t.year; year[o * 2 + 1] = t.up; o++;
      }
      const sphere = sphereOf(list.map((t) => [t.x, t.y + 10, t.z]), 30); near.push(sphere, runs);
      cell(group, sphere, 0, F1 + 5, () => {
        const g = new THREE.Group();
        for (let k = 0; k < runs.length; k += 3) {
          const sh = shapes[runs[k]], o0 = runs[k + 1], n = runs[k + 2];
          const im = new THREE.InstancedMesh(shareGeometry(sh.geo), [barkMat, leafMat], n);
          im.instanceMatrix = new THREE.InstancedBufferAttribute(mats.subarray(o0 * 16, (o0 + n) * 16), 16);
          im.instanceColor = new THREE.InstancedBufferAttribute(cols.subarray(o0 * 3, (o0 + n) * 3), 3);
          im.geometry.setAttribute('aPhase', new THREE.InstancedBufferAttribute(phases.subarray(o0, o0 + n), 1));
          im.geometry.setAttribute('aYear', new THREE.InstancedBufferAttribute(year.subarray(o0 * 2, (o0 + n) * 2), 2));
          im.castShadow = true; im.receiveShadow = true;
          im.customDepthMaterial = dm;
          im.name = sh.name;
          im.boundingSphere = sphere; im.matrixAutoUpdate = false;
          g.add(im);
        }
        return g;
      });
    }
    // The nearest trees in their fine form: at most CAP of them within REACH metres, chosen again when the
    // camera has moved two metres (the whole of a cell in it would be thousands of triangles for trees out of reach).
    const REACH = lowQ ? 22 : medQ ? 32 : 48, CAP = lowQ ? 8 : medQ ? 18 : 40, fine = [], at = [], last = new THREE.Vector3(1e9, 0, 0);
    closeUp = (eye) => {
      if (last.distanceToSquared(eye) < 4) return;
      last.copy(eye); at.length = 0;
      for (let c = 0; c < near.length; c += 2) {
        if (near[c].center.distanceTo(eye) - near[c].radius > REACH) continue;
        const runs = near[c + 1];
        for (let k = 0; k < runs.length; k += 3) for (let i = runs[k + 1]; i < runs[k + 1] + runs[k + 2]; i++) {
          const d = Math.hypot(mats[i * 16 + 12] - eye.x, mats[i * 16 + 13] - eye.y, mats[i * 16 + 14] - eye.z);
          if (d < REACH) at.push([d, runs[k], i]);
        }
      }
      let R = REACH;
      if (at.length > CAP) { at.sort((a, b) => a[0] - b[0]); R = at[CAP][0]; at.length = CAP; }
      uClose.value.set(eye.x, eye.y, eye.z, at.length ? R : 0);
      for (const f of fine) if (f) f.count = 0;
      for (const [, s, i] of at) {
        const f = fine[s] ??= (() => {
          const g = shapes[s].fine(); g.setAttribute('aPhase', new THREE.InstancedBufferAttribute(new Float32Array(CAP), 1)); g.setAttribute('aYear', new THREE.InstancedBufferAttribute(new Float32Array(CAP * 2), 2));
          const m = new THREE.InstancedMesh(g, [barkNear, leafNear], CAP); m.instanceColor = new THREE.InstancedBufferAttribute(new Float32Array(CAP * 3), 3);
          m.count = 0; m.frustumCulled = false; m.matrixAutoUpdate = false; m.receiveShadow = true; m.raycast = () => {}; m.name = 'trees-near'; group.add(m); return m;
        })(), j = f.count++, A = f.geometry.attributes;
        for (let k = 0; k < 16; k++) f.instanceMatrix.array[j * 16 + k] = mats[i * 16 + k];
        for (let k = 0; k < 3; k++) f.instanceColor.array[j * 3 + k] = cols[i * 3 + k];
        A.aPhase.array[j] = phases[i]; A.aYear.array[j * 2] = year[i * 2]; A.aYear.array[j * 2 + 1] = year[i * 2 + 1];
      }
      for (const f of fine) if (f) { f.visible = f.count > 0; f.instanceMatrix.needsUpdate = f.instanceColor.needsUpdate = f.geometry.attributes.aPhase.needsUpdate = f.geometry.attributes.aYear.needsUpdate = true; }
    };
  }
  if (closeUp) group.userData.close = closeUp;
  if (renderer && far.length) group.add(...standIns(renderer, shapes, far, leaves, F0, F1));
  // (the materials' shader patches hold this function's variables for good: the list of every tree,
  // some megabytes of objects, is emptied)
  far.length = 0;
  return group;
}

// A tree far from the camera: three cards with its picture, two upright and crossed and one
// lying flat at the crown's height (from the air the upright two are edge-on), 6 triangles for
// the full tree's 250 to 500. The pictures are taken once, at the start, of each species' shapes
// as drawn here (from the side and from above, unlit: the leaves' colours and the dark of the
// crown's inside), so a stand-in is the same tree; the tree's own tint and the light are put on
// when it is drawn, the card's normals pointing out from the crown as the leaves' do. Between F0
// and F1 metres the full tree's pixels give way to the stand-in's in a dither (cells.js).
function standIns(renderer, shapes, trees, leaves, F0, F1) {
  const NV = shapes.length, PX = 128;
  const rt = new THREE.WebGLRenderTarget(NV * PX, 2 * PX, { generateMipmaps: true, minFilter: THREE.LinearMipmapLinearFilter, magFilter: THREE.LinearFilter });
  {
    const scene = new THREE.Scene(), cam = new THREE.OrthographicCamera(-1, 1, 1, -1, 1, 400);
    const leaf = new THREE.MeshBasicMaterial({ map: leaves.map, alphaMap: leaves.alpha, alphaTest: 0.42, side: THREE.DoubleSide, vertexColors: true });
    const bark = new THREE.MeshBasicMaterial({ color: new THREE.Color(0.07, 0.058, 0.048), side: THREE.DoubleSide });
    const mesh = new THREE.Mesh(shapes[0].geo, [bark, leaf]);
    scene.add(mesh);
    const keep = { target: renderer.getRenderTarget(), color: renderer.getClearColor(new THREE.Color()), alpha: renderer.getClearAlpha(), auto: renderer.autoClear, shadow: renderer.shadowMap.autoUpdate };
    renderer.shadowMap.autoUpdate = false;
    renderer.setRenderTarget(rt);
    // (the cleared colour is a leaf's, with no alpha: the edges of the picture's smaller copies
    // blend toward it, not toward black)
    renderer.setClearColor(new THREE.Color(0.05, 0.085, 0.03), 0);
    renderer.autoClear = false;
    renderer.clear();
    shapes.forEach((s, i) => {
      mesh.geometry = s.geo;
      // from the side: x across, the ground at the picture's foot
      cam.left = -s.W; cam.right = s.W; cam.bottom = 0; cam.top = s.H; cam.up.set(0, 1, 0);
      cam.position.set(0, 0, 200); cam.lookAt(0, 0, 0); cam.position.set(0, 0, 200); cam.rotation.set(0, 0, 0);
      cam.updateProjectionMatrix(); cam.updateMatrixWorld();
      rt.viewport.set(i * PX, 0, PX, PX); rt.scissor.set(i * PX, 0, PX, PX); rt.scissorTest = true;
      renderer.setRenderTarget(rt);
      renderer.render(scene, cam);
      // from above: x across, north (-z) up
      cam.bottom = -s.W; cam.top = s.W;
      cam.position.set(0, 200, 0); cam.rotation.set(-Math.PI / 2, 0, 0);
      cam.updateProjectionMatrix(); cam.updateMatrixWorld();
      rt.viewport.set(i * PX, PX, PX, PX); rt.scissor.set(i * PX, PX, PX, PX);
      renderer.setRenderTarget(rt);
      renderer.render(scene, cam);
    });
    rt.scissorTest = false; rt.viewport.set(0, 0, NV * PX, 2 * PX);
    renderer.setRenderTarget(keep.target);
    renderer.setClearColor(keep.color, keep.alpha); renderer.autoClear = keep.auto; renderer.shadowMap.autoUpdate = keep.shadow;
    leaf.dispose(); bark.dispose();
  }
  // the three cards: x and z in half-widths, y in heights (the flat one at the crown: aTop)
  const P = [], N = [], U = [], T = [];
  const quad = (f, top) => {
    for (const [a, b] of [[-1, 0], [1, 0], [1, 1], [-1, 0], [1, 1], [-1, 1]]) {
      const [x, y, z, u, v] = f(a, b);
      P.push(x, y, z); U.push(u, v * 0.5 + (top ? 0.5 : 0)); T.push(top ? 1 : 0);
      const n = top ? new THREE.Vector3(x * 0.8, 1, z * 0.8) : new THREE.Vector3(x, (y - 0.62) * 1.6, z);
      n.normalize(); N.push(n.x, n.y, n.z);
    }
  };
  quad((a, b) => [a, b, 0, a * 0.5 + 0.5, b], false);
  quad((a, b) => [0, b, a, a * 0.5 + 0.5, b], false);
  quad((a, b) => [a, 0, 1 - 2 * b, a * 0.5 + 0.5, b], true);
  const mat = new THREE.MeshStandardMaterial({ map: rt.texture, alphaTest: 0.35, side: THREE.DoubleSide, roughness: 0.85 });
  const depth = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking, map: rt.texture, alphaTest: 0.35, side: THREE.DoubleSide });
  for (const m of [mat, depth]) {
    m.onBeforeCompile = (sh) => {
      sh.uniforms.uYear = BUILD.uYear; sh.uniforms.uEye = LOD.uEye;
      sh.vertexShader = sh.vertexShader
        .replace('#include <common>', '#include <common>\nattribute vec3 aBase, aTint; attribute vec4 aDim; attribute vec2 aYear; attribute float aTop; uniform float uYear; uniform vec3 uEye; varying float vFar; varying vec3 vTint;' + FELL_GL)
        .replace('#include <uv_vertex>', `#include <uv_vertex>\n  vMapUv = vec2((uv.x + aDim.w) / ${NV.toFixed(1)}, uv.y); vTint = aTint;`)
        .replace('#include <begin_vertex>', `float tk = felled() ? 0.0 : clamp((uYear - aYear.x) / 15.0, 0.0, 1.0);
          vFar = distance(aBase, uEye);
          float gk = tk < 0.01 || vFar < ${(F0 - 5).toFixed(1)} ? 0.0 : 0.35 + 0.65 * tk;
          vec3 transformed = aBase + vec3(0.0, ${TODAY_GL('aBase.z')} * lift(), 0.0) + vec3(position.x * aDim.x, mix(position.y * aDim.y, aDim.z, aTop), position.z * aDim.x) * gk;`);
      sh.fragmentShader = sh.fragmentShader.replace('#include <common>', `#include <common>\nvarying float vFar; varying vec3 vTint; ${DITHER}`)
        .replace('#include <clipping_planes_fragment>', `#include <clipping_planes_fragment>\n  if (gtDither() >= smoothstep(${F0.toFixed(1)}, ${F1.toFixed(1)}, vFar)) discard;`)
        .replace('#include <map_fragment>', '#include <map_fragment>\n  diffuseColor.rgb *= vTint;');
      if (!m.isMeshDepthMaterial) {
        sh.uniforms.uFoliage = foliage;
        sh.vertexShader = canopyShader + sh.vertexShader.replace('vTint = aTint;', 'vTint = aTint * canopyTint();');
        if (HDR) sh.fragmentShader = sh.fragmentShader.replace('#include <lights_fragment_end>', LEAF_LIGHT).replace('#include <roughnessmap_fragment>', LEAF_COLOR + '\n#include <roughnessmap_fragment>');
      }
      // (a card is seen from both sides with the one normal, out from the crown)
      if (!m.isMeshDepthMaterial) sh.fragmentShader = sh.fragmentShader.replace('#include <normal_fragment_begin>', '#include <normal_fragment_begin>\n  normal = normalize(vNormal); nonPerturbedNormal = normal;');
    };
    m.customProgramCacheKey = () => `gt-tree-far2-${NV}-${F0}-` + (m.isMeshDepthMaterial ? 'd' : 'c');
  }
  const out = [];
  for (const list of byCell(trees, (t) => [t.x, t.z], 2 * CELL)) {
    const g = new THREE.InstancedBufferGeometry(), n = list.length;
    g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3));
    g.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3));
    g.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2));
    g.setAttribute('aTop', new THREE.Float32BufferAttribute(T, 1));
    const base = new Float32Array(n * 3), dim = new Float32Array(n * 4), tint = new Float32Array(n * 3), year = new Float32Array(n * 2);
    list.forEach((t, i) => {
      const s = shapes[t.shape];
      base.set([t.x, t.y, t.z], i * 3); dim.set([s.W * t.sh, s.H * t.sy, s.yc * t.sy, t.shape], i * 4); tint.set([t.r, t.g, t.b], i * 3); year[i * 2] = t.year; year[i * 2 + 1] = t.up;
    });
    g.setAttribute('aPhase', new THREE.InstancedBufferAttribute(Float32Array.from(list, t => t.phase), 1));
    g.setAttribute('aBase', new THREE.InstancedBufferAttribute(base, 3));
    g.setAttribute('aDim', new THREE.InstancedBufferAttribute(dim, 4));
    g.setAttribute('aTint', new THREE.InstancedBufferAttribute(tint, 3));
    g.setAttribute('aYear', new THREE.InstancedBufferAttribute(year, 2));
    g.instanceCount = n;
    g.boundingSphere = sphereOf(list.map((t) => [t.x, t.y + 10, t.z]), 22);
    const mesh = new THREE.Mesh(g, mat);
    mesh.customDepthMaterial = depth;
    mesh.castShadow = true; mesh.receiveShadow = true;
    mesh.name = 'trees-far';
    mesh.matrixAutoUpdate = false;
    out.push(mesh);
  }
  return out;
}
