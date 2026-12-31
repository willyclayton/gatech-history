// Street furniture where OpenStreetMap maps it: benches (wood slats on black
// iron), litter bins, bicycle racks, fountains, drinking fountains and
// flagpoles. Benches and racks turn to the nearest walk; each piece appears
// with the dated buildings near it.
import * as THREE from 'three';
import * as BufferGeometryUtils from 'three/addons/utils/BufferGeometryUtils.js';
import { BUILD } from './buildings.js';
import { MOVE, CYCLE, GREEN, EASE, signalBases, signalPhase } from './people.js';
import { cell, byCell, shareGeometry, sphereOf, shadowOf } from './cells.js';

// How far a piece is drawn: a bench or a bin is under two pixels from 300 m on a phone; a
// fountain's basin, a flagpole and a signal's lamps show from farther.
const FAR = { bench: 300, bin: 250, bike: 300, water: 250, fountain: 700, flag: 700, signal: 500, stop: 350 };

// Pieces of one kind in cells (cells.js; guidebook 8.14): each was one instanced mesh over the
// whole map, never culled and drawn again for the shadows. `items`: [x, y, z, yaw, year, phase].
// A cell's mesh is made when the camera first comes within `far` of it, on runs of the kind's
// arrays (they are made for that, exact size).
function inCells(group, name, geo, mat, items, far, { shadow = true, phase = false } = {}) {
  const n = items.length;
  if (!n) return;
  const mats = new Float32Array(n * 16), years = new Float32Array(n), phs = phase ? new Float32Array(n) : null;
  const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), up = new THREE.Vector3(0, 1, 0), one = new THREE.Vector3(1, 1, 1), v = new THREE.Vector3();
  let o = 0;
  for (const list of byCell(items, (t) => [t[0], t[2]])) {
    const o0 = o, m = list.length;
    for (const [x, y, z, yaw, year, ph] of list) {
      m4.compose(v.set(x, y, z), q.setFromAxisAngle(up, yaw), one).toArray(mats, o * 16);
      years[o] = year; if (phs) phs[o] = ph;
      o++;
    }
    const sphere = sphereOf(list.map((t) => [t[0], t[1] + 4, t[2]]), 10);
    cell(group, sphere, 0, far, () => {
      const im = new THREE.InstancedMesh(shareGeometry(geo), mat, m);
      im.instanceMatrix = new THREE.InstancedBufferAttribute(mats.subarray(o0 * 16, (o0 + m) * 16), 16);
      im.geometry.setAttribute('aYear', new THREE.InstancedBufferAttribute(years.subarray(o0, o0 + m), 1));
      if (phs) im.geometry.setAttribute('aPh', new THREE.InstancedBufferAttribute(phs.subarray(o0, o0 + m), 1));
      im.castShadow = shadow; im.receiveShadow = true; im.customDepthMaterial = HIDDEN;
      im.name = name;
      return im;
    });
  }
}

const S2L = (c) => Math.pow(c, 2.2);
function partsRGB(parts) {
  return BufferGeometryUtils.mergeGeometries(parts.map(([g, rgb]) => {
    g = g.index ? g.toNonIndexed() : g;
    const n = g.attributes.position.count, col = new Float32Array(n * 3);
    for (let i = 0; i < n; i++) { col[i * 3] = S2L(rgb[0]); col[i * 3 + 1] = S2L(rgb[1]); col[i * 3 + 2] = S2L(rgb[2]); }
    g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
    return g;
  }));
}
const box = (w, h, d, x, y, z) => new THREE.BoxGeometry(w, h, d).translate(x, y, z);
const IRON = [0.09, 0.09, 0.1], WOOD = [0.52, 0.36, 0.22], STEEL = [0.62, 0.63, 0.64], STONE = [0.72, 0.7, 0.66], WATER = [0.22, 0.38, 0.45];

// a park bench, 1.8 m, facing +z
function bench() {
  const p = [];
  for (let i = 0; i < 4; i++) p.push([box(1.8, 0.035, 0.09, 0, 0.45, -0.18 + i * 0.12), WOOD]);           // seat
  for (let i = 0; i < 3; i++) p.push([box(1.8, 0.09, 0.03, 0, 0.6 + i * 0.13, -0.28).rotateX(-0.12), WOOD]);  // back
  for (const x of [-0.75, 0.75]) {
    p.push([box(0.05, 0.45, 0.05, x, 0.225, 0.15), IRON], [box(0.05, 0.85, 0.05, x, 0.425, -0.27), IRON]);
    p.push([box(0.05, 0.04, 0.5, x, 0.43, -0.04), IRON], [box(0.05, 0.04, 0.4, x, 0.66, 0.0), IRON]);            // arm
  }
  return partsRGB(p);
}
function bin() {
  return partsRGB([[new THREE.CylinderGeometry(0.3, 0.27, 0.95, 12).translate(0, 0.475, 0), IRON], [new THREE.CylinderGeometry(0.33, 0.33, 0.08, 12).translate(0, 0.99, 0), IRON]]);
}
// a row of inverted-U racks, along x
function bikes() {
  const p = [];
  for (let i = 0; i < 4; i++) {
    const x = -1.35 + i * 0.9;
    p.push([box(0.05, 0.85, 0.05, x, 0.425, -0.35), STEEL], [box(0.05, 0.85, 0.05, x, 0.425, 0.35), STEEL], [box(0.05, 0.05, 0.75, x, 0.85, 0), STEEL]);
  }
  return partsRGB(p);
}
function fountain() {
  const ring = new THREE.TorusGeometry(2.6, 0.22, 6, 32).rotateX(Math.PI / 2).translate(0, 0.35, 0);
  const water = new THREE.CircleGeometry(2.55, 32).rotateX(-Math.PI / 2).translate(0, 0.3, 0);
  const jet = new THREE.ConeGeometry(0.25, 1.4, 8).translate(0, 1.0, 0);
  return partsRGB([[ring, STONE], [water, WATER], [jet, [0.85, 0.9, 0.93]]]);
}
function drink() { return partsRGB([[new THREE.CylinderGeometry(0.16, 0.2, 0.9, 10).translate(0, 0.45, 0), STEEL], [box(0.35, 0.08, 0.3, 0, 0.92, 0), STEEL]]); }
function flag() { return partsRGB([[new THREE.CylinderGeometry(0.05, 0.08, 10, 8).translate(0, 5, 0), [0.85, 0.85, 0.85]], [new THREE.SphereGeometry(0.1, 8, 6).translate(0, 10.05, 0), [0.8, 0.65, 0.25]]]); }

// a traffic signal on its post, its three lenses facing +z: a 4.9 m post with the head on top
// (the form is nominal: OpenStreetMap maps that a junction is signalled, not its posts)
function signal() {
  const p = [[new THREE.CylinderGeometry(0.07, 0.1, 3.8, 8).translate(0, 1.9, 0), [0.2, 0.22, 0.2]], [box(0.34, 1.05, 0.28, 0, 4.35, 0), [0.12, 0.12, 0.11]],
    [box(0.5, 1.21, 0.03, 0, 4.35, -0.13), [0.1, 0.1, 0.1]]];                                    // the backplate
  [[0.95, 0.12, 0.1], [0.95, 0.7, 0.1], [0.15, 0.8, 0.35]].forEach((c, i) => {
    p.push([new THREE.CircleGeometry(0.11, 12).translate(0, 4.68 - i * 0.33, 0.145), c]);
    p.push([box(0.26, 0.03, 0.16, 0, 4.81 - i * 0.33, 0.2), [0.1, 0.1, 0.1]]);                    // its visor
  });
  return partsRGB(p);
}
// a stop sign facing +z: a red octagon 0.75 m across on a 2.1 m post, a white band round it
function stopSign() {
  const oct = (r, z) => new THREE.CircleGeometry(r, 8, Math.PI / 8).translate(0, 2.3, z);
  return partsRGB([[box(0.05, 2.1, 0.04, 0, 1.05, 0), [0.45, 0.46, 0.45]], [oct(0.41, 0.03), [0.95, 0.95, 0.93]], [oct(0.37, 0.035), [0.75, 0.08, 0.1]],
    [box(0.5, 0.11, 0.004, 0, 2.3, 0.037), [0.95, 0.95, 0.93]], [oct(0.41, 0.025).rotateY(Math.PI).translate(0, 0, 0.05), [0.6, 0.61, 0.6]]]);
}

// signals: tools/gen_signals.py's file (the signalled junctions and stop signs of OpenStreetMap);
// streetYear(x, z): the year the street at a point is there
const HIDDEN = shadowOf({ uYear: BUILD.uYear }, 'uniform float uYear; attribute float aYear;', '  if (uYear < aYear) transformed *= 0.0;', 'furniture');
export function buildFurniture({ osm, terrain, nearYear = () => 1960, signals = null, streetYear = () => 0 }) {
  const S = osm.scale;
  const items = osm.furn || [];
  // the walks' segments on a grid, to turn a bench to the nearest walk
  const G = 20, grid = new Map();
  for (const r of osm.roads) {
    if (!['footway', 'path', 'pedestrian', 'cycleway', 'service', 'residential'].includes(r.c)) continue;
    for (let i = 0; i < r.p.length - 1; i++) {
      const a = [r.p[i][0] / S, r.p[i][1] / S], b = [r.p[i + 1][0] / S, r.p[i + 1][1] / S];
      const k = `${Math.floor((a[0] + b[0]) / 2 / G)},${Math.floor((a[1] + b[1]) / 2 / G)}`;
      if (!grid.has(k)) grid.set(k, []);
      grid.get(k).push([a, b]);
    }
  }
  const nearest = (x, z) => {
    let best = null, bd = 12;
    const gx = Math.floor(x / G), gz = Math.floor(z / G);
    for (let i = -1; i <= 1; i++) for (let j = -1; j <= 1; j++) for (const [a, b] of grid.get(`${gx + i},${gz + j}`) || []) {
      const dx = b[0] - a[0], dz = b[1] - a[1], L2 = dx * dx + dz * dz || 1;
      const t = Math.max(0, Math.min(1, ((x - a[0]) * dx + (z - a[1]) * dz) / L2));
      const px = a[0] + dx * t, pz = a[1] + dz * t, d = Math.hypot(x - px, z - pz);
      if (d < bd) { bd = d; best = { px, pz, dx, dz, d }; }
    }
    return best;
  };
  const KINDS = { bench: bench(), bin: bin(), bike: bikes(), fountain: fountain(), water: drink(), flag: flag() };
  const group = new THREE.Group(); group.name = 'furniture'; group.userData.benches = [];
  const mat = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.65, metalness: 0.25 });
  mat.onBeforeCompile = (sh) => {
    sh.uniforms.uYear = BUILD.uYear;
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nuniform float uYear; attribute float aYear;')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\n  if (uYear < aYear) transformed *= 0.0;');
  };
  mat.customProgramCacheKey = () => 'gt-furniture';
  for (const [kind, geo] of Object.entries(KINDS)) {
    const list = items.filter((f) => f[2] === kind);
    if (!list.length) continue;
    const at = [];
    list.forEach(([X, Z]) => {
      const x = X / S, z = Z / S;
      const n = nearest(x, z);
      // racks and bins along the walk; a bench faces it (its front is +z, its length x)
      let yaw = 0;
      if (n) yaw = kind === 'bench' && n.d > 0.3 ? Math.atan2(n.px - x, n.pz - z) : Math.atan2(-n.dz, n.dx);
      const year = Math.max(1925, nearYear(x, z, 40));
      at.push([x, terrain.heightAt(x, z, 0, year) + (kind === 'fountain' ? -0.1 : 0.02), z, yaw, year, 0]);
      // (where people may sit: people.js)
      if (kind === 'bench') group.userData.benches.push({ x, z, fx: Math.sin(yaw), fz: Math.cos(yaw), year });
    });
    inCells(group, 'furniture-' + kind, geo, mat, at, FAR[kind], { shadow: kind !== 'fountain' });
  }
  grid.clear();                                             // (the material's closure would hold its 9 MB for good)
  // Traffic signals and stop signs (data/signals.json). A signal node at a junction has a post for
  // each arm traffic comes along, on the junction's far side, to the driver's right, facing him (the
  // American rule; the posts' own places are not mapped); a node on an approach has its post
  // beside it. They are there with their streets, and not before 1955: when each junction was
  // signalled is not recorded, and this is the year the model's streets get their paint.
  const rad = Math.PI / 180, place = [[], []];
  const put = (k, x, z, bearing, ph = 0) => place[k].push([x, z, Math.PI - bearing * rad, Math.max(1955, streetYear(x, z)), ph]);
  const bases = signalBases(signals);
  (signals?.signals || []).forEach(([x, z, arms], j) => {
    for (const [b, hw, away] of arms) {
      if (away) continue;
      const ax = Math.sin(b * rad), az = -Math.cos(b * rad);           // out along the arm; traffic comes the other way
      // the far side: beyond the widest street crossing this one
      let far = 0;
      if (arms.length > 2) { far = hw; for (const [b2, hw2] of arms) { const d = Math.abs(((b2 - b + 540) % 360) - 180); if (d > 45 && d < 135) far = Math.max(far, hw2); } far += 1.5; }
      const side = hw + 1.5;
      put(0, x - ax * far + az * side, z - az * far - ax * side, b, signalPhase(bases[j], ax, az) / 64);
    }
  });
  for (const [x, z, b, hw] of signals?.stops || []) {
    const ax = Math.sin(b * rad), az = -Math.cos(b * rad);
    put(1, x + az * (hw + 1.2), z - ax * (hw + 1.2), b);
  }
  // The lamps change with the lights the traffic obeys (people.js: the same cycle and phases, on
  // the traffic's own clock, which runs slower when the streets are full): green from the moment
  // a waiting vehicle begins to roll, amber for the last 3.5 s, red. The lamp that is on glows,
  // the other two are dark glass. A lens is told by its vertex colour.
  const lit = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.65, metalness: 0.25 });
  lit.onBeforeCompile = (sh) => {
    Object.assign(sh.uniforms, { uYear: BUILD.uYear, uNight: BUILD.uNight, uDrive: MOVE.uDrive });
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nuniform float uYear; uniform vec2 uDrive; attribute float aYear, aPh; varying float vLamp;')
      .replace('#include <color_vertex>', `#include <color_vertex>
  {
    float lens = color.g > 0.3 ? (color.r > 0.5 ? 2.0 : 3.0) : color.r > 0.5 ? 1.0 : 0.0;
    float f = fract(uDrive.x / ${CYCLE.toFixed(1)} + aPh);
    float now = f >= ${(1 - EASE / CYCLE).toFixed(4)} || f < ${(GREEN - 3.5 / CYCLE).toFixed(4)} ? 3.0 : f < ${GREEN.toFixed(4)} ? 2.0 : 1.0;
    vLamp = lens < 0.5 ? 0.0 : lens == now ? 1.0 : -1.0;
  }`)
      .replace('#include <begin_vertex>', '#include <begin_vertex>\n  if (uYear < aYear) transformed *= 0.0;');
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nuniform float uNight; varying float vLamp;')
      .replace('#include <color_fragment>', '#include <color_fragment>\n  if (vLamp < -0.5) diffuseColor.rgb *= 0.06;')
      .replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\n  if (vLamp > 0.5) totalEmissiveRadiance += vColor.rgb * (1.5 + 2.5 * uNight);');
  };
  lit.customProgramCacheKey = () => 'gt-signal';
  [signal, stopSign].forEach((make, k) => {
    if (!place[k].length) return;
    const at = place[k].map(([x, z, yaw, y, ph]) => [x, terrain.heightAt(x, z) + 0.02, z, yaw, y, ph]);
    inCells(group, k ? 'stop-signs' : 'traffic-signals', make(), k ? mat : lit, at, k ? FAR.stop : FAR.signal, { phase: !k });
  });
  return group;
}
