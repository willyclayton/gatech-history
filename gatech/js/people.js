// People and traffic on the clock, moved on the GPU (no per-frame work on the CPU and little memory):
//  - walkers on the campus walks, dressed for their era: suits in greys and browns, shirt and tie,
//    fedoras and boaters to 1945; slacks, shirts
//    and (from 1952, when women were admitted) skirts to 1969; jeans, T-shirts and backpacks
//    after; more of them as enrolment grows; only on walks that exist then (nearYear);
//  - moving traffic on the main streets: buggies, 1920s sedans, 1950s cars, today's; the Downtown
//    Connector from 1952.
// Each follows a route through the junctions (resampled into a float texture; see `routeTexture`)
// and carries its route, speed, phase and years; the vertex shader places it: walkers go to and fro,
// vehicles drive on and come round again.
import * as THREE from 'three';
import * as BufferGeometryUtils from 'three/addons/utils/BufferGeometryUtils.js';
import { mulberry32 } from '../../shared/engine/util.js';
import { BUILD } from './buildings.js';
import { inCore } from './ground.js';
import { MODELS, ERAS, carSurfaces } from './cars.js';

// uDrive: how far the traffic has come, in seconds at full speed (streets, freeway): it runs slower
// when the roads are full. uDens: the share of the vehicles on the road (streets, freeway).
export const MOVE = { uTime: { value: 0 }, uDrive: { value: new THREE.Vector2() }, uDens: { value: new THREE.Vector2(1, 1) } };

// How full the roads are, by rule (no traffic counts have been read: a look, like the number of
// walkers): more vehicles with the years, the freeway fuller sooner than the streets; over the
// day a morning peak, a higher one about a quarter past five, little at night. A freeway near
// full crawls. `advance` is called every frame (main.js).
const ramp = (pts, x) => { if (x <= pts[0][0]) return pts[0][1]; for (let i = 1; i < pts.length; i++) if (x <= pts[i][0]) { const [a, b] = [pts[i - 1], pts[i]]; return a[1] + (b[1] - a[1]) * (x - a[0]) / (b[0] - a[0]); } return pts[pts.length - 1][1]; };
const BY_YEAR = { street: [[1900, 0.1], [1925, 0.22], [1950, 0.4], [1975, 0.62], [2000, 0.85], [2026, 1]], motor: [[1952, 0.14], [1965, 0.3], [1980, 0.5], [1995, 0.72], [2010, 0.9], [2026, 1]] };
const BY_HOUR = [[0, 0.22], [4, 0.16], [6, 0.4], [8, 0.86], [10, 0.62], [15, 0.7], [16.3, 0.9], [17.25, 1], [18.5, 0.85], [20, 0.55], [24, 0.22]];
export function trafficAt(year, hour) {
  const h = ((hour % 24) + 24) % 24, load = ramp(BY_HOUR, h);
  const street = ramp(BY_YEAR.street, year) * load, motor = ramp(BY_YEAR.motor, year) * load;
  // (full speed until six tenths full; at full, the freeway moves at a sixth of it, a street at half)
  const jam = (d) => Math.pow(Math.min(1, Math.max(0, (d - 0.6) / 0.4)), 1.4);
  return { street, motor, vStreet: 1 - 0.5 * jam(street), vMotor: 1 - 0.84 * jam(motor) };
}
export function advanceTraffic(dt, year, hour) {
  const t = trafficAt(year, hour);
  MOVE.uDens.value.set(t.street, t.motor);
  MOVE.uDrive.value.x += dt * t.vStreet; MOVE.uDrive.value.y += dt * t.vMotor;
  return t;
}

// ------------------------------------------------------------------ the figure
// parts: 0 body, 1 left leg, 2 right leg, 3 left arm, 4 right arm; colour slots: 0 top, 1 bottom,
// 2 skin, 3 shoes, 4 bag, 5 shirt front, 6 tie, 7 hat, 8 hair (5-8 vary by walker in the shader)
function figure({ hat = false, dress = false, bag = false, tie = false }) {
  const parts = [];
  const add = (g, part, slot) => {
    g = g.index ? g.toNonIndexed() : g;
    const n = g.attributes.position.count;
    g.setAttribute('aPart', new THREE.Float32BufferAttribute(new Float32Array(n).fill(part), 1));
    g.setAttribute('aSlot', new THREE.Float32BufferAttribute(new Float32Array(n).fill(slot), 1));
    parts.push(g);
  };
  const box = (w, h, d, x, y, z) => new THREE.BoxGeometry(w, h, d).translate(x, y, z);
  if (dress) {
    add(new THREE.CylinderGeometry(0.17, 0.33, 0.78, 8).translate(0, 0.52, 0), 0, 1);
    add(box(0.1, 0.14, 0.12, 0.08, 0.07, 0.02), 1, 3); add(box(0.1, 0.14, 0.12, -0.08, 0.07, 0.02), 2, 3);
  } else {
    add(box(0.15, 0.84, 0.17, 0.095, 0.42, 0), 1, 1); add(box(0.15, 0.84, 0.17, -0.095, 0.42, 0), 2, 1);
    add(box(0.15, 0.08, 0.24, 0.095, 0.04, 0.04), 1, 3); add(box(0.15, 0.08, 0.24, -0.095, 0.04, 0.04), 2, 3);
  }
  add(box(0.4, 0.6, 0.23, 0, 1.15, 0), 0, 0);                               // torso
  if (tie) {                                                                 // shirt front and tie (the figure faces +z)
    add(box(0.14, 0.27, 0.012, 0, 1.31, 0.118), 0, 5);
    add(box(0.045, 0.25, 0.012, 0, 1.29, 0.126), 0, 6);
  } else if (!dress) add(box(0.16, 0.05, 0.012, 0, 1.43, 0.118), 0, 5);     // a collar
  add(box(0.1, 0.58, 0.12, 0.26, 1.13, 0), 3, 0); add(box(0.1, 0.58, 0.12, -0.26, 1.13, 0), 4, 0);
  add(box(0.08, 0.1, 0.1, 0.26, 0.8, 0), 3, 2); add(box(0.08, 0.1, 0.1, -0.26, 0.8, 0), 4, 2);  // hands
  add(box(0.09, 0.07, 0.09, 0, 1.48, 0), 0, 2);                             // neck
  add(new THREE.IcosahedronGeometry(0.118, 1).scale(0.92, 1.08, 1).translate(0, 1.6, 0), 0, 2);   // head
  add(new THREE.IcosahedronGeometry(0.124, 1).scale(0.94, 0.62, 1.02).translate(0, 1.665, -0.012), 0, 8);   // hair
  if (hat) {                                                                 // a fedora or a boater: brim and a low crown
    add(new THREE.CylinderGeometry(0.17, 0.17, 0.014, 12).translate(0, 1.695, 0), 0, 7);
    add(new THREE.CylinderGeometry(0.105, 0.115, 0.085, 12).translate(0, 1.745, 0), 0, 7);
  }
  if (bag) add(box(0.32, 0.4, 0.14, 0, 1.15, -0.19), 0, 4);
  return BufferGeometryUtils.mergeGeometries(parts);
}

// the styles: [years, figure, share, palettes]. Before the war: suits of grey, brown, tan and
// navy (black was for evening and funerals), a shirt and tie, a fedora or a straw boater; some
// bareheaded, some in shirt-sleeves or a sweater
const C = (h) => new THREE.Color(h);
// (lighter than the cloth looks: in linear light and shade a mid grey reads as black)
const SUITS = ['#7a828e', '#94826c', '#aaa395', '#76849a', '#b9ab8c', '#5f6f86', '#9a8f80', '#c8bea6', '#86827a', '#8c6f55'];
const STYLES = [
  { from: 1888, to: 1946, fig: { hat: true, tie: true }, n: 250, suit: 0.7, tops: SUITS, bottoms: SUITS },
  { from: 1888, to: 1946, fig: { tie: true }, n: 100, suit: 0.7, tops: SUITS, bottoms: SUITS },
  { from: 1888, to: 1946, fig: {}, n: 90, tops: ['#ece8dc', '#d8d2c2', '#c9b994', '#9aa3ad', '#e6e0cf', '#7a2f35', '#3b4a63'], bottoms: ['#4a4338', '#5b5a55', '#6b5d4a', '#3c3d42', '#8a8170'] },
  { from: 1946, to: 1970, fig: {}, n: 380, tops: ['#f2f0ea', '#d9dfe8', '#8a9bb0', '#6b5d4a', '#2f3440', '#c9c2a9'], bottoms: ['#8a8170', '#5a5850', '#3c3d42', '#b7a98a', '#2c2f38'] },
  { from: 1946, to: 1970, fig: { tie: true }, n: 140, tops: ['#f2f0ea', '#d9dfe8', '#e8e2d0', '#c9d8e8'], bottoms: ['#8a8170', '#5a5850', '#3c3d42', '#b7a98a', '#2c2f38'] },
  { from: 1952, to: 1970, fig: { dress: true }, n: 130, tops: ['#f2f0ea', '#e8d3d6', '#c9d8e8', '#f0e2b6'], bottoms: ['#7a2f35', '#2f4b6e', '#5d6a3a', '#3c3c44', '#a5733f'] },
  { from: 1970, to: 99999, fig: { bag: true }, n: 1100, tops: ['#b3a369', '#003057', '#ffffff', '#c8102e', '#6a6f78', '#2a2b30', '#5b8fb0', '#e8e2d0', '#8fa66b', '#d98f3e'], bottoms: ['#33445c', '#2b3a52', '#1f2026', '#6b6f75', '#c9b994', '#3d4a5e'] },
  { from: 1970, to: 99999, fig: {}, n: 650, tops: ['#b3a369', '#003057', '#ffffff', '#c8102e', '#e0b8c8', '#2a2b30', '#5b8fb0', '#e8e2d0'], bottoms: ['#33445c', '#2b3a52', '#1f2026', '#c9b994', '#50565e'] },
];
const SKIN = ['#e8c4a6', '#d9a982', '#b98563', '#8d5b3e', '#6a412b', '#f1d3bd'];

// ------------------------------------------------------------------ routes
// Walkers and vehicles follow routes through the junctions of the walk and street graphs. Each
// route is resampled every `step` metres along its length, with the ground height, into a float
// texture (W samples a route, R routes a texture row); the vertex shader reads the samples about
// it (texelFetch) and turns the heading smoothly through corners. The samples leave the JS heap
// once the texture is on the GPU.
const q01 = (v) => Math.round(v * 10);
function graph(edges) {
  // edges: { a: [x, z], b: [x, z], ...props, oneway }; nodes where coordinates meet
  const nodes = new Map(), key = (p) => q01(p[0]) * 1e7 + q01(p[1]);
  const node = (p) => { const k = key(p); if (!nodes.has(k)) nodes.set(k, { p, out: [] }); return nodes.get(k); };
  for (const e of edges) {
    const A = node(e.a), B = node(e.b);
    e.L = Math.hypot(e.b[0] - e.a[0], e.b[1] - e.a[1]);
    e.fwd = { e, to: B, from: A }; A.out.push(e.fwd);
    if (!e.oneway) { e.back = { e, to: A, from: B }; B.out.push(e.back); }
  }
  return nodes;
}
// a route from a directed edge on, through junctions, up to maxL metres; `ok(edge)` says which
// edges it may take; `straight` how strongly it keeps its heading (cars more than walkers)
function route(first, maxL, rnd, ok, straight, used = null) {
  const pts = [first.from.p, first.to.p];
  used?.push(first);
  let len = first.e.L, cur = first;
  const seen = new Set([first.e]);
  while (len < maxL) {
    const dx = cur.to.p[0] - cur.from.p[0], dz = cur.to.p[1] - cur.from.p[1], dl = Math.hypot(dx, dz) || 1;
    const opts = [];
    for (const o of cur.to.out) {
      if (o.e === cur.e || seen.has(o.e) || !ok(o.e)) continue;
      const ex = o.to.p[0] - o.from.p[0], ez = o.to.p[1] - o.from.p[1], el = Math.hypot(ex, ez) || 1;
      const c = (dx * ex + dz * ez) / dl / el;                 // 1 straight on, -1 back
      if (c < -0.5) continue;                                  // no hairpins
      opts.push([o, Math.pow(1.6 + c, straight)]);
    }
    if (!opts.length) break;
    let t = rnd() * opts.reduce((s, o) => s + o[1], 0), pick = opts[0][0];
    for (const [o, w] of opts) if ((t -= w) <= 0) { pick = o; break; }
    seen.add(pick.e); pts.push(pick.to.p); len += pick.e.L; cur = pick; used?.push(pick);
  }
  return pts;
}
// resample a polyline every `step` m (at most W samples), with ground heights; returns the length
function resample(pts, step, W, heightAt, lift, out, o) {
  let seg = 0, acc = 0, n = 0;
  const segL = []; for (let i = 0; i < pts.length - 1; i++) segL.push(Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1]));
  const total = segL.reduce((s, v) => s + v, 0);
  const count = Math.min(W, Math.floor(total / step) + 1);
  for (let k = 0; k < count; k++) {
    const d = k * step;
    while (seg < segL.length - 1 && acc + segL[seg] < d) { acc += segL[seg]; seg++; }
    const f = segL[seg] > 0 ? Math.min(1, (d - acc) / segL[seg]) : 0;
    const x = pts[seg][0] + (pts[seg + 1][0] - pts[seg][0]) * f, z = pts[seg][1] + (pts[seg + 1][1] - pts[seg][1]) * f;
    out.set([x, z, heightAt(x, z) + lift, 0], (o + k) * 4); n++;
  }
  return (n - 1) * step;
}
const R = 4;   // routes a texture row
function routeTexture(n, W) {
  const rows = Math.max(1, Math.ceil(n / R));
  const data = new Float32Array(W * R * rows * 4);
  const tex = new THREE.DataTexture(data, W * R, rows, THREE.RGBAFormat, THREE.FloatType);
  tex.minFilter = tex.magFilter = THREE.NearestFilter;
  tex.generateMipmaps = false;
  // (once uploaded the samples are only needed on the GPU)
  tex.onUpdate = () => { tex.image.data = null; };
  return { tex, data, offset: (i) => ((Math.floor(i / R) * R * W) + (i % R) * W) };
}

// the place, heading and stride of an instance (shared by walkers and vehicles): the distance along
// its route (walkers to and fro, vehicles on and round again), the samples about it, the heading
const PLACE = /* glsl */`
  float L = max(0.5, aRoute.y);
  // (a vehicle's aKind: its rank among the vehicles, 0 to 0.45, below zero on the freeway)
  float tt = aKind > 0.5 ? uTime : aKind < 0.0 ? uDrive.y : uDrive.x;
  float u = fract(tt * aMove.x / L + aMove.y);
  float dir = 1.0;
  if (aKind > 0.5) { if (u > 0.5) { u = 1.0 - u; dir = -1.0; } u *= 2.0; }
  int id = int(aRoute.x + 0.5);
  int last = max(1, int(L / uStep + 0.5));
  float s = u * L / uStep;
  int i0 = min(int(floor(s)), last - 1);
  float f = s - float(i0);
  int col = (id - (id / ${R}) * ${R}) * uW, row = id / ${R};
  vec4 P0 = texelFetch(uRoutes, ivec2(col + i0, row), 0);
  vec4 P1 = texelFetch(uRoutes, ivec2(col + i0 + 1, row), 0);
  vec4 Pm = texelFetch(uRoutes, ivec2(col + max(i0 - 1, 0), row), 0);
  vec4 P2 = texelFetch(uRoutes, ivec2(col + min(i0 + 2, last), row), 0);
  vec2 dA = P1.xy - Pm.xy, dB = P2.xy - P0.xy;
  vec2 dd = mix(dA, dB, f);
  vec2 d2 = (length(dd) > 1e-4 ? normalize(dd) : normalize(P1.xy - P0.xy + vec2(1e-5, 0.0))) * dir;
  vec2 side = vec2(-d2.y, d2.x);
  vec2 p2 = mix(P0.xy, P1.xy, f) + side * aOff;
  float gy = mix(P0.z, P1.z, f);
  float yaw = atan(-d2.y, d2.x);
  float cy = cos(yaw), sy = sin(yaw);
  // (vehicles come and go at a route's ends: grown and shrunk over the first and last metres)
  float grow = aKind > 0.5 ? 1.0 : clamp(min(u * L, (1.0 - u) * L) / 4.0, 0.0, 1.0);
  bool hide = uYear < aYr.x || uYear >= aYr.y || (aKind < 0.5 && abs(aKind) > 0.45 * (aKind < 0.0 ? uDens.y : uDens.x));
`;

function moverMaterial(kind, body, routes, paint = [0.3, 0.15]) {
  const m = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: kind === 'walk' ? 0.85 : 0.35, metalness: kind === 'walk' ? 0 : 0.45, vertexColors: kind !== 'walk' });
  m.onBeforeCompile = (sh) => {
    Object.assign(sh.uniforms, { uYear: BUILD.uYear, uTime: MOVE.uTime, uDrive: MOVE.uDrive, uDens: MOVE.uDens, uRoutes: routes.uRoutes, uStep: routes.uStep });
    sh.vertexShader = sh.vertexShader
      .replace('#include <common>', `#include <common>
        uniform float uYear, uTime, uStep; uniform vec2 uDrive, uDens; uniform highp sampler2D uRoutes; const int uW = ${routes.W};
        attribute vec2 aRoute, aMove, aYr; attribute float aOff, aKind;
        ${kind === 'walk' ? 'attribute float aPart, aSlot; attribute vec3 aTop, aBot, aSkin; varying vec3 vPC;' : 'attribute vec3 aPaint; varying vec3 vPaint;'}`)
      .replace('#include <beginnormal_vertex>', `#include <beginnormal_vertex>
        ${PLACE}
        ${kind === 'walk' ? 'objectNormal = vec3(objectNormal.z, objectNormal.y, -objectNormal.x);' : ''}
        objectNormal = vec3(objectNormal.x * cy + objectNormal.z * sy, objectNormal.y, -objectNormal.x * sy + objectNormal.z * cy);`)
      .replace('#include <begin_vertex>', `#include <begin_vertex>
        ${body}
        transformed *= grow;
        transformed = vec3(transformed.x * cy + transformed.z * sy, transformed.y, -transformed.x * sy + transformed.z * cy);
        transformed += vec3(p2.x, gy, p2.y);
        if (hide) transformed = vec3(0.0, -9999.0, 0.0);`);
    if (kind === 'walk') {
      sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vPC;')
        .replace('#include <color_fragment>', '#include <color_fragment>\ndiffuseColor.rgb = vPC;');
    } else {
      // (the head and tail lamps are lit after dusk; a buggy's lanterns too)
      sh.uniforms.uNight = BUILD.uNight;
      sh.fragmentShader = carSurfaces(sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vPaint; uniform float uNight;'), 'vColor.r', 'vPaint', paint)
        .replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\n  if (pk > 0.9 && pk <= 0.975) totalEmissiveRadiance += vec3(1.0, 0.92, 0.72) * 4.0 * uNight; else if (pk > 0.2 && pk <= 0.45) totalEmissiveRadiance += vec3(1.0, 0.05, 0.03) * 2.0 * uNight;');
    }
  };
  m.customProgramCacheKey = () => 'gt-mover-' + kind + '-' + routes.W + '-' + paint.join('/');
  return m;
}

// walkers' bodies: legs and arms swing about the hip and shoulder with the stride; the figure is
// built facing +z: turn it to face +x (the shader's heading)
const WALK_BODY = /* glsl */`
  float ph = uTime * aMove.x * 2.6 + aMove.y * 40.0;
  float sw = sin(ph) * 0.45;
  if (aPart > 0.5 && aPart < 2.5) { float a = (aPart < 1.5 ? sw : -sw); float y0 = 0.86; vec2 q = vec2(transformed.z, transformed.y - y0); transformed.z = q.x * cos(a) - q.y * sin(a); transformed.y = y0 + q.x * sin(a) + q.y * cos(a); }
  if (aPart > 2.5) { float a = (aPart < 3.5 ? -sw : sw) * 0.8; float y0 = 1.4; vec2 q = vec2(transformed.z, transformed.y - y0); transformed.z = q.x * cos(a) - q.y * sin(a); transformed.y = y0 + q.x * sin(a) + q.y * cos(a); }
  transformed.y += abs(cos(ph)) * 0.03;
  transformed = vec3(transformed.z, transformed.y, -transformed.x);
  // (shirt, tie, hat and hair vary by walker: a hash of the walker's phase; linear colours)
  float h1 = fract(aMove.y * 91.7), h2 = fract(aMove.y * 53.3), h3 = fract(aMove.y * 17.1);
  vec3 tie = h1 < 0.33 ? vec3(0.30, 0.03, 0.04) : h1 < 0.66 ? vec3(0.04, 0.07, 0.20) : vec3(0.42, 0.30, 0.09);
  vec3 hat = h2 < 0.35 ? vec3(0.58, 0.45, 0.22) : h2 < 0.6 ? vec3(0.20, 0.20, 0.21) : h2 < 0.85 ? vec3(0.14, 0.08, 0.045) : vec3(0.05, 0.05, 0.055);
  vec3 hair = h3 < 0.4 ? vec3(0.045, 0.028, 0.016) : h3 < 0.65 ? vec3(0.012, 0.011, 0.01) : h3 < 0.85 ? vec3(0.16, 0.09, 0.04) : vec3(0.42, 0.30, 0.13);
  vec3 shirt = h2 < 0.8 ? vec3(0.78, 0.78, 0.76) : vec3(0.55, 0.63, 0.74);
  vPC = aSlot < 0.5 ? aTop : aSlot < 1.5 ? aBot : aSlot < 2.5 ? aSkin : aSlot < 3.5 ? vec3(0.05, 0.04, 0.035)
      : aSlot < 4.5 ? aBot * 0.6 : aSlot < 5.5 ? shirt : aSlot < 6.5 ? tie : aSlot < 7.5 ? hat : hair;
`;

function instanced(geo, n, mat) {
  const g = new THREE.InstancedBufferGeometry().copy(geo);
  g.instanceCount = n;
  const mesh = new THREE.Mesh(g, mat);
  mesh.frustumCulled = false; mesh.castShadow = false; mesh.receiveShadow = true;
  return mesh;
}

function attrs(g, n, list) {
  for (const [name, size] of list) g.setAttribute(name, new THREE.InstancedBufferAttribute(new Float32Array(n * size), size));
}

// ------------------------------------------------------------------ walkers
const WALK = { W: 64, step: 2.5 };   // routes of up to 157 m, to and fro
export function buildPeople({ osm, terrain, quality, nearYear = () => 1900, records = [] }) {
  const S = osm.scale, rnd = mulberry32(1888);
  const scale = quality === 'low' ? 0.45 : quality === 'medium' ? 0.75 : 1;
  // the campus walks as a graph; each piece exists from the year of the buildings it serves
  const edges = [];
  for (const r of osm.roads) {
    if (!['footway', 'path', 'pedestrian', 'steps'].includes(r.c) || r.tunnel) continue;
    const p = r.p.map(([x, z]) => [x / S, z / S]);
    for (let i = 0; i < p.length - 1; i++) {
      const a = p[i], b = p[i + 1], mx = (a[0] + b[0]) / 2, mz = (a[1] + b[1]) / 2;
      if (Math.hypot(b[0] - a[0], b[1] - a[1]) < 0.2 || !inCore(mx, mz)) continue;
      edges.push({ a, b, mx, mz, year: Math.max(nearYear(mx, mz, 40), r.from || 0), cross: r.fw === 'crossing' });
    }
  }
  graph(edges);
  const group = new THREE.Group(); group.name = 'people';
  // the campus's buildings with their years: each walker goes about one standing in their year
  const campus = records.filter((r) => r.campus && !r.partOf && !r.hidden && !r.undated && r.built < 9000 && r.area > 150);
  if (!edges.length || !campus.length) return group;
  const CELL = 40, grid = new Map();
  edges.forEach((e) => {
    if (e.cross || e.L < 4) return;   // (walkers start on a walk, not a crossing)
    const key = Math.floor(e.mx / CELL) * 65536 + Math.floor(e.mz / CELL);
    if (!grid.has(key)) grid.set(key, []); grid.get(key).push(e);
  });
  const near = (x, z, year) => {
    const out = [];
    for (let i = -2; i <= 2; i++) for (let j = -2; j <= 2; j++) for (const e of grid.get((Math.floor(x / CELL) + i) * 65536 + Math.floor(z / CELL) + j) || []) {
      if (e.year <= year && Math.hypot(e.mx - x, e.mz - z) < 70) out.push(e);
    }
    return out;
  };
  const total = STYLES.reduce((s, st) => s + Math.round(st.n * scale), 0);
  const RT = routeTexture(total, WALK.W);
  const routes = { W: WALK.W, uRoutes: { value: RT.tex }, uStep: { value: WALK.step } };
  let id = 0;
  for (const st of STYLES) {
    const n = Math.round(st.n * scale);
    const geo = figure(st.fig);
    const mesh = instanced(geo, n, moverMaterial('walk', WALK_BODY, routes));
    const g = mesh.geometry;
    attrs(g, n, [['aRoute', 2], ['aMove', 2], ['aYr', 2], ['aOff', 1], ['aKind', 1], ['aTop', 3], ['aBot', 3], ['aSkin', 3]]);
    const A = (k) => g.attributes[k].array;
    for (let i = 0; i < n; i++, id++) {
      // more of them as the school grows: each appears from a year in its era, weighted early
      // for the later eras (enrolment rose most after the war and again from the 1990s)
      const grow = st.from + Math.pow(rnd(), 1.6) * Math.min(60, (Math.min(st.to, 2026) - st.from)) * 0.8;
      // a building standing then, and a walk near it that exists then (else along its front);
      // from there on through the walks of that year
      const pool = campus.filter((r) => r.built <= grow && r.gone > grow);
      const r = pool.length ? pool[Math.floor(rnd() * pool.length)] : campus[Math.floor(rnd() * campus.length)];
      const cand = near(r.cx, r.cz, grow);
      let pts;
      if (cand.length) {
        const e = cand[Math.floor(rnd() * cand.length)];
        const maxL = WALK.step * (WALK.W - 1), ok = (q) => q.year <= grow, [f, b] = rnd() < 0.5 ? [e.fwd, e.back] : [e.back, e.fwd];
        pts = route(f, maxL, rnd, ok, 1.5);
        // (a walk that ends soon: go on the other way from the start as well)
        const got = pts.reduce((s, p, k) => k ? s + Math.hypot(p[0] - pts[k - 1][0], p[1] - pts[k - 1][1]) : 0, 0);
        if (got < maxL - 20) pts = route(b, maxL - got, rnd, ok, 1.5).reverse().concat(pts.slice(2));
      } else {
        const d = Math.sqrt(r.area) / 2 + 6, ang = rnd() * Math.PI * 2, ca = Math.cos(ang), sa = Math.sin(ang);
        const ox = r.cx + ca * d, oz = r.cz + sa * d;
        pts = [[ox - sa * 12, oz + ca * 12], [ox + sa * 12, oz - ca * 12]];
      }
      const L = resample(pts, WALK.step, WALK.W, terrain.heightAt.bind(terrain), 0.12, RT.data, RT.offset(id));
      A('aRoute').set([id, L], i * 2);
      A('aMove').set([1.1 + rnd() * 0.5, rnd()], i * 2);
      A('aYr').set([Math.max(st.from, grow), st.to], i * 2);
      A('aOff')[i] = (rnd() - 0.5) * 1.2;
      A('aKind')[i] = 1;
      const pick = (list) => C(list[Math.floor(rnd() * list.length)]).convertSRGBToLinear();
      const top = pick(st.tops), bot = st.suit && rnd() < st.suit ? top : pick(st.bottoms);   // (a suit: jacket and trousers alike)
      A('aTop').set([top.r, top.g, top.b], i * 3); A('aBot').set([bot.r, bot.g, bot.b], i * 3);
      const sk = pick(SKIN); A('aSkin').set([sk.r, sk.g, sk.b], i * 3);
    }
    group.add(mesh);
  }
  RT.tex.needsUpdate = true;
  return group;
}

// ------------------------------------------------------------------ traffic
// Vehicles keep to the lanes the street is drawn with (roads.js: the same widths and lane lines),
// several to a route: those of one lane on one route share a speed and are spread along it, so
// they keep their distance. The freeway's carriageways are driven one way (OpenStreetMap draws a
// motorway's carriageway in the direction of travel); its lanes lie on both sides of the line.
const WIDTH = { motorway: 23, trunk: 15, primary: 14, secondary: 12.5, tertiary: 10.5 };
const GAP = { motorway: 30, trunk: 90, primary: 90, secondary: 170, tertiary: 260 };   // m between a lane's vehicles, at today's evening peak
const DRIVE = { W: 256, step: 4 };   // routes of up to 1 km
export function buildTraffic({ osm, terrain, quality, until = () => 0 }) {
  const S = osm.scale, rnd = mulberry32(1913);
  const thin = quality === 'low' ? 2.2 : quality === 'medium' ? 1.5 : 1;
  const per = 260 * thin;   // m of street per route
  const edges = [];
  for (const r of osm.roads) {
    const w0 = WIDTH[r.c];
    if (!w0 || r.tunnel && !(r.c === 'motorway' && terrain.inCut?.(r.p[0][0] / S, r.p[0][1] / S))) continue;
    const motor = r.c === 'motorway';
    // the lanes as roads.js draws them: lines every lw from the middle, the kerb 0.6 m in
    const w = r.lanes && !motor ? Math.max(w0 * 0.7, Math.min(w0 * 1.7, r.lanes * 3.4 + 1.2)) : w0;
    const side = Math.max(1, Math.floor((r.lanes || (motor ? 4 : 2)) / 2 + 0.01)), lw = (w / 2 - 0.6) / side;
    const offs = [];
    for (let k = 0; k < Math.min(side, 4); k++) { offs.push(-lw * (k + 0.5)); if (motor) offs.push(lw * (k + 0.5)); }
    const p = r.p.map(([x, z]) => [x / S, z / S]);
    for (let i = 0; i < p.length - 1; i++) {
      const a = p[i], b = p[i + 1];
      if (Math.hypot(b[0] - a[0], b[1] - a[1]) < 0.2) continue;
      // a street through houses of the Sanborn maps came after them
      const y0 = Math.max(until(a[0], a[1], r.name), until(b[0], b[1], r.name), until((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, r.name), motor ? 1952 : 0);
      edges.push({ a, b, offs, gap: GAP[r.c] * thin, y0, motor, oneway: motor || !!r.oneway });
    }
  }
  const nodes = graph(edges);
  const steps = []; for (const nd of nodes.values()) steps.push(...nd.out);
  const total = edges.reduce((s, q) => s + q.L, 0);
  const nR = Math.round(total / per);
  const group = new THREE.Group(); group.name = 'traffic';
  if (!nR) return group;
  // start on a street piece picked by length, in a direction it may be driven; drive on
  // through the junctions on streets of the same kind that were there as early
  const cum = []; let acc = 0; for (const o of steps) { acc += o.e.L; cum.push(acc); }
  const pickStep = () => { const t = rnd() * acc; let lo = 0, hi = cum.length - 1; while (lo < hi) { const m = (lo + hi) >> 1; if (cum[m] < t) lo = m + 1; else hi = m; } return steps[lo]; };
  const RT = routeTexture(nR, DRIVE.W);
  const routes = { W: DRIVE.W, uRoutes: { value: RT.tex }, uStep: { value: DRIVE.step } };
  const chosen = [], made = [];
  for (let i = 0; i < nR; i++) {
    // (of a dozen pieces picked, the one fewest routes pass yet: the traffic is spread over the
    // streets, not bunched where routes happen to overlap)
    let o = pickStep();
    for (let k = 0; k < 11; k++) { const c = pickStep(); if ((c.cov || 0) < (o.cov || 0)) o = c; }
    const s = o.e, used = [];
    const pts = route(o, DRIVE.step * (DRIVE.W - 1), rnd, (q) => q.motor === s.motor && q.y0 <= s.y0, 6, used);
    for (const q of used) q.cov = (q.cov || 0) + 1;
    // (the freeway's cars keep to its floor under the bridges; the streets' cars cross on them)
    const L = resample(pts, DRIVE.step, DRIVE.W, s.motor && terrain.groundAt ? terrain.groundAt.bind(terrain) : terrain.heightAt.bind(terrain), 0.08, RT.data, RT.offset(i));
    made.push({ s, used, L });
  }
  // a route through pieces that other routes pass too carries fewer vehicles, so that every
  // street is as full as its kind: a lane's vehicles `gap` metres apart whatever passes it
  made.forEach(({ s, used, L }, i) => {
    let c = 0, l = 0; for (const q of used) { c += q.cov * q.e.L; l += q.e.L; }
    const share = 1 / Math.max(1, c / Math.max(1, l));
    for (const off of s.offs) {
      const m = Math.floor(L / s.gap * share + rnd()), ph = rnd();
      // (one speed to a lane, the freeway's left lanes the faster: no vehicle drives through the one ahead)
      const pace = s.motor ? Math.min(1, Math.max(0, 0.5 + off / 20)) : 0.5;
      for (let k = 0; k < m; k++) chosen.push({ s, L, id: i, off, pace, ph: (ph + (k + (rnd() - 0.5) * 0.5) / m) % 1, r: rnd() });
    }
  });
  RT.tex.needsUpdate = true;
  const n = chosen.length;
  // what every era's vehicles share: the route, the lane (one copy of each for the four eras)
  const shared = {
    aRoute: new THREE.InstancedBufferAttribute(new Float32Array(n * 2), 2),
    aOff: new THREE.InstancedBufferAttribute(new Float32Array(n), 1),
    aKind: new THREE.InstancedBufferAttribute(new Float32Array(n), 1),
  };
  chosen.forEach(({ s, L, id, off }, i) => { shared.aRoute.array.set([id, L], i * 2); shared.aOff.array[i] = off; shared.aKind.array[i] = (0.002 + rnd() * 0.446) * (s.motor ? -1 : 1); });
  for (const era of ERAS) {
    const geo = MODELS[era.model]();
    const mesh = instanced(geo, n, moverMaterial('car-' + era.model, 'vPaint = aPaint;', routes, era.paint));
    const g = mesh.geometry;
    for (const k in shared) g.setAttribute(k, shared[k]);
    attrs(g, n, [['aMove', 2], ['aYr', 2], ['aPaint', 3]]);
    const A = (k) => g.attributes[k].array;
    const totalW = era.palette.reduce((s, c) => s + c[3], 0);
    chosen.forEach(({ s, ph, pace, r }, i) => {
      const v = era.model === 'buggy' ? 3 : s.motor ? 22 : era.model === 'old' ? 9 : 11;
      A('aMove').set([v * (0.85 + pace * 0.3), ph], i * 2);
      // the buggies were fewer than the cars that followed; not on the motorway
      const off = (era.share && r > era.share) || (s.motor && era.model === 'buggy');
      A('aYr').set(off ? [99999, 0] : [Math.max(era.from, s.y0), era.to], i * 2);
      let t = rnd() * totalW, c = era.palette[0];
      for (const p of era.palette) { if ((t -= p[3]) <= 0) { c = p; break; } }
      const col = new THREE.Color().setRGB(c[0], c[1], c[2], THREE.SRGBColorSpace);
      A('aPaint').set([col.r, col.g, col.b], i * 3);
    });
    // (main.js draws only the year's own era)
    mesh.userData.era = [era.from, era.to];
    group.add(mesh);
    if (era.model !== 'buggy') group.add(carLights(g, n, routes, era));
  }
  return group;
}

// A vehicle's lights after dusk: the head lamps' beam on the road ahead, a glow at the head lamps
// and a red one at the tail lamps (they face the camera and keep a least size on the screen, so a
// street's traffic reads from the air as white and red points). The same instances as the era's
// vehicles (their attributes, no copies); nothing is drawn by day.
const FRONT = { old: [2.0, 1.0, 0.5, 1.8], mid: [2.7, 0.68, 0.68, 2.7], now: [2.3, 0.7, 0.58, 2.33] };   // head lamps: x, y, z; tail x
function carLights(src, n, routes, era) {
  const [fx, fy, fz, tx] = FRONT[era.model];
  const pos = [], which = [], uv = [], idx = [];
  const quad = (w, at) => { const b = pos.length / 3; for (const [a, c] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) { pos.push(...at); uv.push(a, c); which.push(w); } idx.push(b, b + 1, b + 2, b, b + 2, b + 3); };
  quad(0, [fx, 0.04, 0]);
  quad(1, [fx + 0.06, fy, fz]); quad(1, [fx + 0.06, fy, -fz]);
  quad(2, [-tx - 0.06, fy + 0.05, fz]); quad(2, [-tx - 0.06, fy + 0.05, -fz]);
  const g = new THREE.InstancedBufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('aQ', new THREE.Float32BufferAttribute(uv, 2));
  g.setAttribute('aWhich', new THREE.Float32BufferAttribute(which, 1));
  g.setIndex(idx);
  for (const k of ['aRoute', 'aMove', 'aYr', 'aOff', 'aKind']) g.setAttribute(k, src.attributes[k]);
  g.instanceCount = n;
  const mat = new THREE.ShaderMaterial({
    uniforms: { uYear: BUILD.uYear, uNight: BUILD.uNight, uTime: MOVE.uTime, uDrive: MOVE.uDrive, uDens: MOVE.uDens, uRoutes: routes.uRoutes, uStep: routes.uStep },
    transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
    vertexShader: /* glsl */`
      uniform float uYear, uNight, uTime, uStep; uniform vec2 uDrive, uDens; uniform highp sampler2D uRoutes; const int uW = ${routes.W};
      attribute vec2 aRoute, aMove, aYr, aQ; attribute float aOff, aKind, aWhich;
      varying vec2 vQ; varying float vWhich;
      void main() {
        vQ = aQ; vWhich = aWhich;
        if (uNight < 0.01) { gl_Position = vec4(0.0, 0.0, 2.0, 1.0); return; }
        ${PLACE}
        if (hide) { gl_Position = vec4(0.0, 0.0, 2.0, 1.0); return; }
        vec3 t = position;
        // the beam: a fan on the road, 2 m wide at the lamps and 7 m wide 15 m on
        if (aWhich < 0.5) { float along = (aQ.y + 1.0) * 0.5; t.x += along * 15.0; t.z = aQ.x * mix(1.0, 3.5, along); }
        t = vec3(t.x * cy + t.z * sy, t.y, -t.x * sy + t.z * cy) * grow + vec3(p2.x, gy, p2.y);
        vec4 mv = viewMatrix * vec4(t, 1.0);
        if (aWhich > 0.5) mv.xy += aQ * max(0.42, -mv.z * 0.0032) * (aWhich > 1.5 ? 0.8 : 1.0);
        gl_Position = projectionMatrix * mv;
      }`,
    fragmentShader: /* glsl */`
      uniform float uNight; varying vec2 vQ; varying float vWhich;
      void main() {
        float a; vec3 c;
        if (vWhich < 0.5) { float along = (vQ.y + 1.0) * 0.5; a = (1.0 - along) * (1.0 - along) * smoothstep(1.0, 0.3, abs(vQ.x)) * smoothstep(0.0, 0.06, along) * 0.42; c = vec3(1.0, 0.9, 0.68); }
        else { float d = length(vQ); a = pow(max(0.0, 1.0 - d), 2.2); c = vWhich > 1.5 ? vec3(1.0, 0.07, 0.04) : vec3(1.0, 0.93, 0.76); a *= vWhich > 1.5 ? 0.85 : 1.3; }
        gl_FragColor = vec4(c * a * uNight, 1.0);
      }`,
  });
  const mesh = new THREE.Mesh(g, mat);
  mesh.frustumCulled = false; mesh.renderOrder = 4; mesh.name = 'car-lights';
  mesh.userData.era = [era.from, era.to];
  return mesh;
}
