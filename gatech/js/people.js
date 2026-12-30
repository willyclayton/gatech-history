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
import { byCell, sphereOf, cell, LOD, CUT, CUT_GL } from './cells.js';
import * as BufferGeometryUtils from 'three/addons/utils/BufferGeometryUtils.js';
import { inRing } from './catalog.js';
import { mulberry32 } from '../../shared/engine/util.js';
import { TO_SCENE } from '../../shared/engine/light.js';
import { BUILD } from './buildings.js';
import { inCore, todayFrom, NOW } from './ground.js';
import { MODELS, FAR_MODELS, ERAS, CAR_NEAR, carSurfaces } from './cars.js';

// uDrive: how far the traffic has come, in seconds at full speed (streets, freeway): it runs slower
// when the roads are full. uDens: the share of the vehicles on the road (streets, freeway).
export const MOVE = { uTime: { value: 0 }, uDrive: { value: new THREE.Vector2() }, uDens: { value: new THREE.Vector2(1, 1) },
  uHum: { value: 0 } };   // (within this of the camera a walker is drawn by humans.js)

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
// parts: 0 body, 1 left thigh, 2 right thigh, 3 left upper arm, 4 right upper arm, 5 left shin and
// shoe, 6 right, 7 left forearm and hand, 8 right, 9 what does not move with the body (a bicycle);
// colour slots: 0 top, 1 bottom, 2 skin, 3 shoes, 4 bag, 5 shirt front, 6 tie, 7 hat, 8 hair
// (5-8 vary by walker in the shader), 9 a bicycle's frame, 10 its tyres and saddle.
// Joints (the shader bends them): hip 0.87, knee 0.46, shoulder 1.41, elbow 1.11.
// Limbs and trunk are round (six- and eight-sided), as they were boxes until 9 December 2026.
// lite: the same parts and joints in a third of the triangles (limbs of three sides, a head of
// twenty faces, no hands, neck or collar), for a figure too far to show them (guidebook 8.15).
function figure({ hat = false, dress = false, bag = false, tie = false, bike = false, lite = false }) {
  const parts = [];
  const add = (g, part, slot) => {
    g = g.index ? g.toNonIndexed() : g;
    const n = g.attributes.position.count;
    g.setAttribute('aPart', new THREE.Float32BufferAttribute(new Float32Array(n).fill(part), 1));
    g.setAttribute('aSlot', new THREE.Float32BufferAttribute(new Float32Array(n).fill(slot), 1));
    parts.push(g);
  };
  const box = (w, h, d, x, y, z) => new THREE.BoxGeometry(w, h, d).translate(x, y, z);
  const cyl = (rt, rb, h, x, y, z = 0, seg = lite ? 3 : 6) => new THREE.CylinderGeometry(rt, rb, h, seg, 1, lite).translate(x, y, z);
  const R8 = lite ? 4 : 8, ICO = lite ? 0 : 1;
  for (const [sx, thigh, shin] of [[1, 1, 5], [-1, 2, 6]]) {
    const x = sx * 0.09;
    if (dress) {
      add(cyl(0.046, 0.038, 0.34, x, 0.24), thigh, 2);                       // calves below the hem
      add(box(0.09, 0.07, 0.22, x, 0.035, 0.04), thigh, 3);
    } else {
      add(cyl(0.078, 0.064, 0.43, x, 0.665), thigh, 1);
      add(cyl(0.06, 0.046, 0.4, x, 0.27), shin, 1);
      add(box(0.1, 0.075, 0.25, x, 0.038, 0.045), shin, 3);
    }
  }
  if (dress) add(new THREE.CylinderGeometry(0.16, 0.32, 0.62, lite ? 5 : 10).translate(0, 0.66, 0), 0, 1);
  else add(new THREE.CylinderGeometry(0.165, 0.16, 0.14, R8, 1, lite).scale(1, 1, 0.66).translate(0, 0.9, 0), 0, 1);   // hips
  add(new THREE.CylinderGeometry(0.2, 0.16, 0.5, R8).scale(1, 1, 0.6).translate(0, 1.2, 0), 0, 0);             // trunk
  if (!lite) add(new THREE.CylinderGeometry(0.07, 0.2, 0.06, 8).scale(1, 1, 0.6).translate(0, 1.48, 0), 0, 0);           // shoulders
  if (lite) { /* no shirt front */ } else if (tie) {                                                                 // shirt front and tie (the figure faces +z)
    add(box(0.13, 0.27, 0.012, 0, 1.31, 0.118), 0, 5);
    add(box(0.045, 0.25, 0.012, 0, 1.29, 0.126), 0, 6);
  } else if (!dress) add(box(0.15, 0.05, 0.012, 0, 1.44, 0.112), 0, 5);     // a collar
  for (const [sx, upper, fore] of [[1, 3, 7], [-1, 4, 8]]) {
    const x = sx * 0.245;
    add(cyl(0.055, 0.046, 0.32, x, 1.26), upper, 0);
    add(cyl(0.043, 0.036, 0.27, x, 0.985), fore, 0);
    if (!lite) add(box(0.06, 0.1, 0.085, x, 0.81, 0), fore, 2);                          // hands
  }
  if (!lite) add(cyl(0.05, 0.055, 0.08, 0, 1.5, 0), 0, 2);                             // neck
  add(new THREE.IcosahedronGeometry(0.118, ICO).scale(0.92, 1.08, 1).translate(0, 1.61, 0), 0, 2);   // head
  add(new THREE.IcosahedronGeometry(0.124, ICO).scale(0.94, 0.62, 1.02).translate(0, 1.675, -0.012), 0, 8);   // hair
  if (hat) {                                                                 // a fedora or a boater: brim and a low crown
    add(new THREE.CylinderGeometry(0.17, 0.17, 0.014, lite ? 6 : 12).translate(0, 1.705, 0), 0, 7);
    add(new THREE.CylinderGeometry(0.105, 0.115, 0.085, lite ? 6 : 12).translate(0, 1.755, 0), 0, 7);
  }
  if (bag) add(box(0.3, 0.38, 0.13, 0, 1.2, -0.185), 0, 4);
  if (bike) {
    // a bicycle under the rider (forward is +z; the rider's hips are 0.2 m behind its middle):
    // two wheels, a diamond frame, a fork, handlebars, a saddle
    const wheel = (z) => new THREE.TorusGeometry(0.33, 0.022, lite ? 3 : 5, lite ? 8 : 14).rotateY(Math.PI / 2).translate(0, 0.35, z);
    const tube = (y0, z0, y1, z1, r = 0.018) => { const L = Math.hypot(y1 - y0, z1 - z0); return new THREE.CylinderGeometry(r, r, L, lite ? 3 : 5, 1, lite).rotateX(Math.atan2(z1 - z0, y1 - y0)).translate(0, (y0 + y1) / 2, (z0 + z1) / 2); };
    add(wheel(0.72), 9, 10); add(wheel(-0.32), 9, 10);
    add(tube(0.35, -0.32, 0.9, -0.05), 9, 9); add(tube(0.9, -0.05, 0.32, 0.18), 9, 9);       // seat stays, seat tube
    add(tube(0.35, -0.32, 0.32, 0.18), 9, 9); add(tube(0.32, 0.18, 0.86, 0.58), 9, 9);       // chain stays, down tube
    add(tube(0.88, -0.03, 0.9, 0.56), 9, 9); add(tube(1.0, 0.54, 0.35, 0.72), 9, 9);         // top tube, fork
    add(box(0.46, 0.03, 0.03, 0, 1.01, 0.54), 9, 10); add(box(0.13, 0.04, 0.24, 0, 0.94, -0.08), 9, 10);   // bars, saddle
  }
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
// A signal's cycle (s), by rule: the lights' timings are not recorded. Each way may be entered for
// GREEN of the cycle; the lamps (furniture.js) show green from EASE seconds before it, as a waiting
// vehicle begins to roll, amber for the last 3.5 s, and both ways are red for a second between.
export const CYCLE = 40, EASE = 1.6, GREEN = 0.5 - (EASE + 1) / CYCLE;
// The lights' phases, in 32nds of a cycle: nodes within 45 m of each other are one junction and
// keep one time (a route takes them as one light). North-south has the first half, east-west the
// second: `signalPhase(base, dx, dz)` for one who travels along (dx, dz).
export function signalBases(signals) {
  const S = signals?.signals || [], root = S.map((_, i) => i);
  const find = (i) => { while (root[i] !== i) i = root[i] = root[root[i]]; return i; };
  for (let i = 0; i < S.length; i++) for (let j = 0; j < i; j++) if (Math.hypot(S[i][0] - S[j][0], S[i][1] - S[j][1]) < 45) root[find(i)] = find(j);
  return S.map((_, i) => Math.floor(((find(i) * 0.618034) % 1) * 32));
}
export const signalPhase = (base, dx, dz) => (base + (Math.abs(dx) > Math.abs(dz) ? 32 : 0)) % 64;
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
  // A walker or bicycle travels twice the length in one out-and-back cycle.
  float u = fract(tt * aMove.x / (aKind > 0.5 ? 2.0 * L : L) + aMove.y);
  float dir = 1.0;
  if (aKind > 0.5) { if (u > 0.5) { u = 1.0 - u; dir = -1.0; } u *= 2.0; }
  int id = int(aRoute.x + 0.5);
  int last = max(1, int(L / uStep + 0.5));
  int col = (id - (id / ${R}) * ${R}) * uW, row = id / ${R};
  bool done = false, thin = false;
  float brake = 0.0;
  // A street's vehicles wait at its signals (the lights' places are in the first samples' fourth
  // number: decimetres along the route, and 16384 times the light's phase in 64ths). A lap of the
  // route lasts a whole number of cycles, so every lap meets the lights alike; the vehicle and
  // the three ahead of it in its lane (their laps began aLane-ths of a lap sooner) are taken
  // through the lights in turn: one waits for green, and behind the one ahead still waiting, a
  // car's length back, moving off 1.6 s after it (checked in a port of this: no light run on red). A lap done sooner than the longest it
  // may take, the vehicle is gone until the next. A phase of 64 is a stop sign: every vehicle stops
  // there for two seconds. Stopping and starting are eased: the place is the mean of the places
  // EASE seconds before and after (worked out at each stop's two corners), so a vehicle brakes
  // and pulls away at about 3.4 m/s2 and those in a queue keep their distance; brake is set while it
  // slows or stands.
  if (aKind >= 0.0 && aKind < 0.5) {
    float sg[4], fz[4]; int nS = 0;
    for (int k = 0; k < 4; k++) {
      float a = texelFetch(uRoutes, ivec2(col + k, row), 0).a;
      if (a < 0.5) break;
      sg[k] = mod(a, 16384.0) * 0.1; fz[k] = floor(a / 16384.0) / 64.0; nS++;
    }
    if (nS > 0) {
      const float C = ${CYCLE.toFixed(1)}, CAR = 7.5, G = ${GREEN.toFixed(4)}, EASE = ${EASE.toFixed(2)};
      float v = aMove.x, T0 = L / v;
      float P = ceil((T0 + float(nS) * C * (1.0 - G) + 2.0) / C) * C;
      float r01 = (aKind - 0.002) / 0.446;
      if (uYear < 1955.0) thin = fract(r01 * 13.37) > T0 / (T0 + float(nS) * C * 0.2);   // (before the lights: no laps to wait out, so fewer vehicles for the same street)
      else {
        float lapF = fract(tt / P + aMove.y), tau = lapF * P, H = P / max(1.0, aLane);
        float g0 = fract(-aMove.y * P / C);
        float pass[4], go[4]; bool on[4]; int sl[4];
        for (int i = 0; i < 4; i++) {
          pass[i] = -float(i) * H; go[i] = pass[i]; sl[i] = 0;
          on[i] = i == 0 || (tau + float(i) * H < P && 0.002 + fract(r01 + float(i) * 0.618034) * 0.446 <= 0.45 * uDens.x);
        }
        float d = -1.0, prevS = 0.0, ease = 0.0;
        for (int k = 0; k < 4; k++) {
          if (k >= nS) break;
          float run = (sg[k] - prevS) / v;
          for (int i = 3; i >= 0; i--) {
            if (!on[i]) continue;
            float was = pass[i], arr = was + run;
            // (behind the nearest one ahead that has not crossed, or crossed within 2.5 s)
            int q = 0; float ahead = -1e9;
            for (int j = i + 1; j < 4; j++) if (on[j] && pass[j] > arr - 2.5) { q = sl[j] + 1; ahead = go[j]; break; }
            float ph = fract(arr / C + g0 + fz[k]);
            float slot = float(q) * CAR;
            bool sign = fz[k] > 0.999;
            float st = sign ? max(arr + 2.0, ahead + 1.6) : max(ph < G ? arr : arr + (1.0 - ph) * C, ahead + 1.6);
            // (held past the end of green: the next one)
            float p2 = fract((st + slot / v) / C + g0 + fz[k]);
            if (!sign && p2 >= G && p2 < 0.9999) st = max(st + (1.0 - p2) * C, ahead + 1.6);
            sl[i] = q; go[i] = st; pass[i] = st + slot / v;
            if (i == 0) {
              if (d < 0.0 && tau < pass[0]) d = tau < st ? min(prevS + (tau - was) * v, sg[k] - slot) : sg[k] - slot + (tau - st) * v;
              // (the two corners of this stop: where it would halt at once, where it would leave at once)
              float ta = arr - slot / v, e0 = max(0.0, EASE - abs(tau - ta)), e1 = max(0.0, EASE - abs(tau - st));
              ease += (e1 * e1 - e0 * e0) * v / (4.0 * EASE);
              if (st - ta > 0.3 && tau > ta - EASE && tau < st - EASE * 0.5) brake = 1.0;
            }
          }
          prevS = sg[k];
        }
        if (d < 0.0) d = prevS + (tau - pass[0]) * v;
        d += ease;
        if (d >= L) { done = true; d = L; }
        u = clamp(d / L, 0.0, 1.0);
      }
    }
  }
  float s = u * L / uStep;
  int i0 = min(int(floor(s)), last - 1);
  float f = s - float(i0);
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
  bool hide = done || thin || uYear < aYr.x || uYear >= aYr.y || (aKind < 0.5 && abs(aKind) > 0.45 * (aKind < 0.0 ? uDens.y : uDens.x));
`;

// form: ['near' | 'far', D]: a vehicle's full model is drawn within D metres of the camera, its
// far one (cars.js FAR_MODELS) beyond; which, for each vehicle, is decided here on where it is now
function moverMaterial(kind, body, routes, paint = [0.3, 0.15], form = null) {
  // (one stands in the street: a vehicle that would drive over the eye is not drawn while it does; half its length and a step)
  const F = FRONT[kind.slice(4)], half = kind !== 'walk' && form?.[0] === 'near' ? (F ? Math.max(F[0], F[3]) : 2.4) + 0.8 : 0;
  const m = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: kind === 'walk' ? 0.85 : 0.35, metalness: kind === 'walk' ? 0 : 0.45, vertexColors: kind !== 'walk' });
  m.onBeforeCompile = (sh) => {
    Object.assign(sh.uniforms, { uYear: BUILD.uYear, uTime: MOVE.uTime, uDrive: MOVE.uDrive, uDens: MOVE.uDens, uRoutes: routes.uRoutes, uStep: routes.uStep });
    if (form) sh.uniforms.uEye = LOD.uEye;
    if (kind === 'walk') sh.uniforms.uHum = MOVE.uHum;
    sh.vertexShader = sh.vertexShader
      .replace('#include <common>', `#include <common>
        uniform float uYear, uTime, uStep; uniform vec2 uDrive, uDens; uniform highp sampler2D uRoutes; const int uW = ${routes.W};${form ? ' uniform vec3 uEye;' : ''}
        attribute vec2 aRoute, aMove, aYr; attribute float aOff, aKind, aLane;
        ${kind === 'walk' ? 'uniform float uHum; attribute float aPart, aSlot; attribute vec3 aTop, aBot, aSkin; varying vec3 vPC;' + ROT : 'attribute vec3 aPaint; varying vec3 vPaint; varying float vBrake;'}`)
      .replace('#include <beginnormal_vertex>', `#include <beginnormal_vertex>
        ${PLACE}
        ${kind === 'walk' ? 'if (aKind < 1.5 || aKind > 3.5) objectNormal = vec3(objectNormal.z, objectNormal.y, -objectNormal.x); else if (aKind > 2.5) objectNormal = vec3(-objectNormal.x, objectNormal.y, -objectNormal.z);' : ''}
        objectNormal = vec3(objectNormal.x * cy + objectNormal.z * sy, objectNormal.y, -objectNormal.x * sy + objectNormal.z * cy);`)
      .replace('#include <begin_vertex>', `#include <begin_vertex>
        ${body}
        transformed *= grow;
        transformed = vec3(transformed.x * cy + transformed.z * sy, transformed.y, -transformed.x * sy + transformed.z * cy);
        transformed += vec3(p2.x, gy, p2.y);
        ${half ? 'vec2 eyeAt = uEye.xz - p2;' : ''}
        if (hide${form ? ` || distance(uEye, vec3(p2.x, gy, p2.y)) ${form[0] === 'near' ? '>' : '<='} ${form[1].toFixed(1)}` : ''}${kind === 'walk' && form?.[0] === 'near' ? ' || (distance(uEye, vec3(p2.x, gy, p2.y)) < uHum)' : ''}${half ? ` || (uEye.y - gy < 4.0 && abs(eyeAt.x * cy - eyeAt.y * sy) < ${half.toFixed(2)} && abs(eyeAt.x * sy + eyeAt.y * cy) < 1.7)` : ''}) transformed = vec3(0.0, -9999.0, 0.0);${kind === 'walk' ? '' : '\n        vBrake = brake;'}`);
    if (kind === 'walk') {
      sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vPC;')
        .replace('#include <color_fragment>', '#include <color_fragment>\ndiffuseColor.rgb = vPC;');
    } else {
      // (the head and tail lamps are lit after dusk; a buggy's lanterns too; the tail lamps brighter, by day as well, while it brakes or stands at a light)
      sh.uniforms.uNight = BUILD.uNight;
      sh.fragmentShader = carSurfaces(sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vPaint; varying float vBrake; uniform float uNight;'), 'vColor.r', 'vPaint', paint)
        .replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\n  if (pk > 0.9 && pk <= 0.975) totalEmissiveRadiance += vec3(1.0, 0.92, 0.72) * 4.0 * uNight; else if (pk > 0.2 && pk <= 0.45) totalEmissiveRadiance += vec3(1.0, 0.05, 0.03) * (2.0 * uNight + 1.8 * vBrake);');
    }
  };
  m.customProgramCacheKey = () => 'gt-mover-' + kind + '-' + routes.W + '-' + paint.join('/') + (form ? form.join('') : '');
  return m;
}

// Bodies. The figure is built facing +z and posed here by its kind (aKind): 1 walking (thighs
// swing from the hip, the knee bends as the leg comes forward, the forearm a little bent);
// 2 and 3 standing, turned to the walk's one side or the other (a pair faces each other; one of
// two moves a forearm as he talks); 4 sitting (a bench: thighs level, shins down); 5 riding (a
// bicycle: the legs turn the pedals, the trunk leans to the bars). Then it is turned to its
// heading (+x; a stander keeps +z or turns about).
const ROT = /* glsl */`
  vec3 rotJ(vec3 p, float a, float y0, float z0) { vec2 q = vec2(p.z - z0, p.y - y0); float c = cos(a), s = sin(a); return vec3(p.x, y0 + q.x * s + q.y * c, z0 + q.x * c - q.y * s); }`;
const WALK_BODY = /* glsl */`
  float hs = aMove.y + aOff * 0.37;
  float h1 = fract(hs * 91.7), h2 = fract(hs * 53.3), h3 = fract(hs * 17.1);
  // A full stride covers two steps. Vary its length a little between walkers.
  float stride = mix(1.28, 1.58, h2);
  float ph = uTime * aMove.x * (6.283185 / stride) + aMove.y * 40.0;
  bool leftLeg = aPart == 1.0 || aPart == 5.0, leg = leftLeg || aPart == 2.0 || aPart == 6.0;
  bool leftArm = aPart == 3.0 || aPart == 7.0, arm = leftArm || aPart == 4.0 || aPart == 8.0;
  float sgn = leftLeg || (arm && !leftArm) ? 1.0 : -1.0;       // (an arm swings with the other leg)
  float hip = 0.0, knee = 0.0, sh = 0.0, el = 0.0, lean = 0.0, rise = 0.0;
  if (aKind < 1.5) {
    float sw = sin(ph) * sgn, cw = cos(ph) * sgn;
    hip = sw * (0.30 * stride); knee = -0.85 * max(0.0, cw) * step(0.5, aMove.x);
    sh = sw * (0.27 + 0.13 * h3); el = 0.22 + 0.25 * max(0.0, sw);
    rise = 0.018 * (1.0 + cos(2.0 * ph));
    lean = 0.035 + 0.015 * cos(2.0 * ph);
    // Counter-rotation of shoulders and hips during weight transfer.
    float twist = sw * sgn * (arm || aPart == 0.0 ? 0.085 : -0.045);
    transformed.xz = mat2(cos(twist), sin(twist), -sin(twist), cos(twist)) * transformed.xz;
    transformed.x += 0.016 * sin(ph);
  } else if (aKind < 3.5) {
    // People in a pair share a phase. Alternate gestures with listening.
    float turn = sin(uTime * 0.88 + aMove.y * 18.0) * (aKind < 2.5 ? 1.0 : -1.0);
    float talk = smoothstep(0.1,0.75,turn) * step(0.0,sgn);
    lean = 0.025 + 0.018 * sin(uTime * 1.25 + h2 * 9.0);
    transformed.x += 0.022 * sin(uTime * 0.82 + h3 * 12.0);
    el = 0.15 + talk * (0.9 + 0.35 * sin(uTime * 2.3 + h2 * 40.0)); sh = talk * 0.25;
    hip = (h3 - 0.5) * 0.06 * sgn;
  } else if (aKind < 4.5) {
    hip = 1.5; knee = -1.5; sh = 0.35; el = 0.75; lean = 0.07 + 0.028 * sin(uTime * 0.71 + h1 * 23.0); rise = -0.35;
  } else {
    float pp = uTime * 5.5 + aMove.y * 40.0 + (sgn > 0.0 ? 0.0 : 3.1416);
    hip = 1.05 + 0.38 * sin(pp); knee = -(0.95 + 0.42 * sin(pp + 0.9));
    sh = 1.05; el = 0.12; lean = -0.5; rise = 0.1;
  }
  if (aPart < 8.5) {
    if (aPart == 5.0 || aPart == 6.0) transformed = rotJ(transformed, knee, 0.46, 0.0);
    if (leg) transformed = rotJ(transformed, hip, 0.87, 0.0);
    if (aPart == 7.0 || aPart == 8.0) transformed = rotJ(transformed, el, 1.11, 0.0);
    if (arm) transformed = rotJ(transformed, sh, 1.41, 0.0);
    if (!leg) transformed = rotJ(transformed, lean, 0.87, 0.0);
    transformed.y += rise;
  }
  if (aKind < 1.5 || aKind > 3.5) transformed = vec3(transformed.z, transformed.y, -transformed.x);
  else if (aKind > 2.5) transformed = vec3(-transformed.x, transformed.y, -transformed.z);
  // (shirt, tie, hat and hair vary by walker: a hash of the walker's phase; linear colours)
  vec3 tie = h1 < 0.33 ? vec3(0.30, 0.03, 0.04) : h1 < 0.66 ? vec3(0.04, 0.07, 0.20) : vec3(0.42, 0.30, 0.09);
  vec3 hat = h2 < 0.35 ? vec3(0.58, 0.45, 0.22) : h2 < 0.6 ? vec3(0.20, 0.20, 0.21) : h2 < 0.85 ? vec3(0.14, 0.08, 0.045) : vec3(0.05, 0.05, 0.055);
  vec3 hair = h3 < 0.4 ? vec3(0.045, 0.028, 0.016) : h3 < 0.65 ? vec3(0.012, 0.011, 0.01) : h3 < 0.85 ? vec3(0.16, 0.09, 0.04) : vec3(0.42, 0.30, 0.13);
  vec3 shirt = h2 < 0.8 ? vec3(0.78, 0.78, 0.76) : vec3(0.55, 0.63, 0.74);
  vec3 frame = h1 < 0.3 ? vec3(0.25, 0.03, 0.03) : h1 < 0.6 ? vec3(0.03, 0.08, 0.2) : h1 < 0.8 ? vec3(0.5, 0.5, 0.48) : vec3(0.03, 0.03, 0.035);
  vPC = aSlot < 0.5 ? aTop : aSlot < 1.5 ? aBot : aSlot < 2.5 ? aSkin : aSlot < 3.5 ? vec3(0.05, 0.04, 0.035)
      : aSlot < 4.5 ? aBot * 0.6 : aSlot < 5.5 ? shirt : aSlot < 6.5 ? tie : aSlot < 7.5 ? hat : aSlot < 8.5 ? hair : aSlot < 9.5 ? frame : vec3(0.012);
`;

// A cell's mesh of walkers or vehicles, made when the cell is first wanted (cells.js): the form's
// vertices (`src`), and for each instanced attribute its run [from, to) of the fleet's one array
// (`inst`: name, array, size). At the module's level, so that what waits for a cell keeps only
// these (made inside buildPeople or buildTraffic it kept all their variables, the routes'
// samples among them: playbook pitfall 92).
function moverCell(src, inst, from, to, sphere, mat) {
  return () => {
    const cg = new THREE.InstancedBufferGeometry();
    for (const k in src.attributes) cg.setAttribute(k, src.attributes[k]);
    cg.index = src.index; cg.instanceCount = to - from; cg.boundingSphere = sphere;
    for (const [name, array, size] of inst) cg.setAttribute(name, new THREE.InstancedBufferAttribute(array.subarray(from * size, to * size), size));
    const m = new THREE.Mesh(cg, mat);
    m.castShadow = false; m.receiveShadow = true;
    return m;
  };
}

// The walkers on the script's side, for the detailed figures (humans.js): who is within reach of
// the camera, and where each is now (the same sums as PLACE and WALK_BODY, by the same clock).
// It reads the cells' own arrays; the routes' samples it keeps (1 to 2 MB, else given up).
function makeFolk(RT) {
  const styles = [], cells = [];
  const at = (i) => { const s = styles.find((q) => i < q.i0 + q.n); return [s, i - s.i0]; };
  let N = 0;
  const data = RT.data;
  return {
    uHum: MOVE.uHum,
    add(st, big, exts) {
      const s = { st, i0: N, n: 0, A: Object.fromEntries(big.map(([k, a]) => [k, a])) };
      for (const list of exts) {
        const box = new THREE.Box3(), v = new THREE.Vector3();
        for (const [a, b] of list) { box.expandByPoint(v.set(...a)); box.expandByPoint(v.set(...b)); }
        cells.push({ i0: N + s.n, n: list.length, box, from: st.from, to: st.to }); s.n += list.length;
      }
      N += s.n; styles.push(s);
    },
    // those whose cell is within r of the eye and who are about in the year
    nearby(eye, r, year, out) {
      for (const c of cells) {
        if (year < c.from || year >= c.to || c.box.distanceToPoint(eye) > r) continue;
        const [s, j0] = at(c.i0), Y = s.A.aYr;
        for (let j = j0; j < j0 + c.n; j++) if (year >= Y[j * 2] && year < Y[j * 2 + 1]) out.push(s.i0 + j);
      }
    },
    kind(i) { const [s, j] = at(i); return s.A.aKind[j]; },
    person(i) {
      const [s, j] = at(i), A = s.A, c = (k) => [A[k][j * 3], A[k][j * 3 + 1], A[k][j * 3 + 2]];
      return { fig: s.st.fig, top: c('aTop'), bot: c('aBot'), skin: c('aSkin'), h: (A.aMove[j * 2 + 1] + A.aOff[j] * 0.37 + A.aRoute[j * 2] * 0.0137) % 1 + 1 };
    },
    place(i, t, o) {
      const [s, j] = at(i), A = s.A, L = Math.max(0.5, A.aRoute[j * 2 + 1]), kind = A.aKind[j], v = A.aMove[j * 2];
      let u = t * v / (2 * L) + A.aMove[j * 2 + 1], dir = 1; u -= Math.floor(u);
      if (u > 0.5) { u = 1 - u; dir = -1; } u *= 2;
      const last = Math.max(1, Math.floor(L / WALK.step + 0.5)), q = RT.offset(Math.round(A.aRoute[j * 2])), S = u * L / WALK.step, i0 = Math.min(Math.floor(S), last - 1), f = S - i0;
      const X = (k) => data[(q + k) * 4], Z = (k) => data[(q + k) * 4 + 1], a = Math.max(i0 - 1, 0), b = Math.min(i0 + 2, last);
      let dx = (X(i0 + 1) - X(a)) * (1 - f) + (X(b) - X(i0)) * f, dz = (Z(i0 + 1) - Z(a)) * (1 - f) + (Z(b) - Z(i0)) * f, l = Math.hypot(dx, dz);
      if (l < 1e-4) { dx = X(i0 + 1) - X(i0) + 1e-5; dz = Z(i0 + 1) - Z(i0); l = Math.hypot(dx, dz); }
      dx *= dir / l; dz *= dir / l;
      const off = A.aOff[j];
      o.x = X(i0) + (X(i0 + 1) - X(i0)) * f - dz * off; o.z = Z(i0) + (Z(i0 + 1) - Z(i0)) * f + dx * off;
      o.y = data[(q + i0) * 4 + 2] * (1 - f) + data[(q + i0 + 1) * 4 + 2] * f;
      if (kind < 1.5 || kind > 3.5) { o.fx = dx; o.fz = dz; } else { const k = kind < 2.5 ? 1 : -1; o.fx = -dz * k; o.fz = dx * k; }
      o.d = t * v;
    },
  };
}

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
// Besides those who walk: pairs standing at the edge of a walk, facing each other (one in ten);
// people sitting on the mapped benches (from the bench's year, about one bench in three at a
// time, one or two on it); from 1970 riders on bicycles on the walks, not on steps. How many of
// each is a rule, like the walkers' number: no count has been read.
const WALK = { W: 64, step: 2.5 };   // routes of up to 157 m, to and fro
export function buildPeople({ osm, terrain, quality, nearYear = () => 1900, records = [], benches = [], stands = [] }) {
  const S = osm.scale, rnd = mulberry32(1888);
  const scale = quality === 'low' ? 0.45 : quality === 'medium' ? 0.75 : 1;
  const FAR = quality === 'low' ? 320 : quality === 'medium' ? 420 : 600;
  // (a figure 1.8 m high is some 40 pixels from 45 m on a phone: beyond, its hands and round limbs do not show)
  const NEAR = quality === 'low' ? 45 : quality === 'medium' ? 60 : 90;
  // the campus walks as a graph; each piece exists from the year of the buildings it serves
  const edges = [];
  for (const r of osm.roads) {
    if (!['footway', 'path', 'pedestrian', 'steps'].includes(r.c) || r.tunnel) continue;
    const p = r.p.map(([x, z]) => [x / S, z / S]);
    for (let i = 0; i < p.length - 1; i++) {
      const a = p[i], b = p[i + 1], mx = (a[0] + b[0]) / 2, mz = (a[1] + b[1]) / 2;
      if (Math.hypot(b[0] - a[0], b[1] - a[1]) < 0.2 || !inCore(mx, mz)) continue;
      // (a walk under one of Grant Field's stands, landmarks.js: nobody on it in the stand's years.
      // Today's walks run through where the stands are and were; people walked through the seats
      // and under the decks until 9 December 2026)
      const under = stands.filter((o) => [a, b, [mx, mz]].some(([x, z]) => inRing(o.ring, x, z))).map((o) => [o.from, o.to]);
      edges.push({ a, b, mx, mz, under, year: Math.max(nearYear(mx, mz, 40), r.from || 0), cross: r.fw === 'crossing', steps: r.c === 'steps' });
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
  const RIDERS = { from: 1970, to: 99999, fig: { bag: true, bike: true }, n: 110, ride: true, tops: ['#b3a369', '#003057', '#ffffff', '#c8102e', '#6a6f78', '#2a2b30', '#5b8fb0', '#8fa66b'], bottoms: ['#33445c', '#2b3a52', '#1f2026', '#6b6f75', '#c9b994'] };
  const styles = [...STYLES, RIDERS];
  // who sits where: a bench's sitters by style, each style while it lasts
  const seats = styles.map(() => []);
  benches.forEach((bn, k) => styles.forEach((st, si) => {
    if (st.ride || st.fig.dress || st.to <= bn.year || rnd() > 0.34 * scale) return;
    const two = rnd() < 0.4, o = (rnd() - 0.5) * 0.6;
    seats[si].push({ k, bn, off: two ? -0.42 : o }); if (two) seats[si].push({ k, bn, off: 0.42 });
  }));
  const counts = styles.map((st, si) => { const n = Math.round(st.n * scale); const pairs = st.ride ? 0 : Math.round(n * 0.05); return { n, pairs, sit: seats[si].length }; });
  const total = benches.length + counts.reduce((s, c) => s + c.n + c.pairs, 0);
  const RT = routeTexture(total, WALK.W);
  const routes = { W: WALK.W, uRoutes: { value: RT.tex }, uStep: { value: WALK.step } };
  const H = (x, z) => terrain.heightAt(x, z);
  let last = 0;      // (the last year of the route just made: one across ground that lies otherwise from 2002 on ends then, Terrain.setToday)
  // a bench's route: from the seat towards its front, one step long (the sitter's place and heading)
  benches.forEach((bn, k) => resample([[bn.x - bn.fx * 0.04, bn.z - bn.fz * 0.04], [bn.x + bn.fx * WALK.step, bn.z + bn.fz * WALK.step]], WALK.step, WALK.W, () => terrain.heightAt(bn.x, bn.z, 0, bn.year), 0.02, RT.data, RT.offset(k)));
  let id = benches.length;
  const folk = makeFolk(RT);
  styles.forEach((st, si) => {
    const { n, pairs, sit } = counts[si], N = n + pairs * 2 + sit;
    if (!N) return;
    // (the figure whole within NEAR metres of the camera, the plain one beyond: 8.15)
    const geo = figure(st.fig), plain = figure({ ...st.fig, lite: true });
    const mat = moverMaterial('walk', WALK_BODY, routes, undefined, ['near', NEAR]), matFar = moverMaterial('walk', WALK_BODY, routes, undefined, ['far', NEAR]);
    // (the style's instances are filled here in one geometry, then put into cells: below)
    const g = new THREE.InstancedBufferGeometry();
    attrs(g, N, [['aRoute', 2], ['aMove', 2], ['aYr', 2], ['aOff', 1], ['aKind', 1], ['aTop', 3], ['aBot', 3], ['aSkin', 3]]);
    const A = (k) => g.attributes[k].array;
    const pick = (list) => C(list[Math.floor(rnd() * list.length)]).convertSRGBToLinear();
    const dressed = (i) => {
      const top = pick(st.tops), bot = st.suit && rnd() < st.suit ? top : pick(st.bottoms);   // (a suit: jacket and trousers alike)
      A('aTop').set([top.r, top.g, top.b], i * 3); A('aBot').set([bot.r, bot.g, bot.b], i * 3);
      const sk = pick(SKIN); A('aSkin').set([sk.r, sk.g, sk.b], i * 3);
    };
    // more of them as the school grows: each appears from a year in its era, weighted early
    // for the later eras (enrolment rose most after the war and again from the 1990s)
    // (a style that follows another takes over its people: as many of the new style's stand from its
    // first year as the old styles had in their last. Until 9 December 2026 every style began at
    // nobody, so the campus emptied in 1946 and in 1970 and filled again over decades.)
    const carry = st.ride ? 0 : styles.reduce((q, o) => q + (!o.ride && o.to === st.from ? o.n : 0), 0) / styles.reduce((q, o) => q + (!o.ride && o.from === st.from ? o.n : 0), 0);
    const when = () => rnd() < carry ? st.from : st.from + Math.pow(rnd(), 1.6) * Math.min(60, (Math.min(st.to, 2026) - st.from)) * 0.8;
    // a route for one who appears in `grow`: from a building standing then, a walk near it that
    // exists then (else along its front), on through the walks of that year
    const way = (grow) => {
      const pool = campus.filter((r) => r.built <= grow && r.gone > grow);
      const r = pool.length ? pool[Math.floor(rnd() * pool.length)] : campus[Math.floor(rnd() * campus.length)];
      const clear = (q) => !q.under.some(([f, t]) => f < st.to && t > grow);
      const cand = near(r.cx, r.cz, grow).filter((e) => (!st.ride || !e.steps) && clear(e));
      let pts;
      if (cand.length) {
        const e = cand[Math.floor(rnd() * cand.length)];
        const maxL = WALK.step * (WALK.W - 1), ok = (q) => q.year <= grow && !(st.ride && q.steps) && clear(q), [f, b] = rnd() < 0.5 ? [e.fwd, e.back] : [e.back, e.fwd];
        pts = route(f, maxL, rnd, ok, st.ride ? 3 : 1.5);
        // (a walk that ends soon: go on the other way from the start as well)
        const got = pts.reduce((s, p, k) => k ? s + Math.hypot(p[0] - pts[k - 1][0], p[1] - pts[k - 1][1]) : 0, 0);
        if (got < maxL - 20) pts = route(b, maxL - got, rnd, ok, st.ride ? 3 : 1.5).reverse().concat(pts.slice(2));
      } else {
        const d = Math.sqrt(r.area) / 2 + 6, ang = rnd() * Math.PI * 2, ca = Math.cos(ang), sa = Math.sin(ang);
        const ox = r.cx + ca * d, oz = r.cz + sa * d;
        pts = [[ox - sa * 12, oz + ca * 12], [ox + sa * 12, oz - ca * 12]];
      }
      last = st.to;
      return resample(pts, WALK.step, WALK.W, (x, z) => {
        const T = todayFrom(z), n = st.to > T && terrain.todayAt?.(x, z, NOW) != null ? terrain.floorAt(x, z, NOW) : null;
        if (n == null) return H(x, z);
        if (grow >= T) return n;
        const h = H(x, z); if (Math.abs(h - n) > 0.3) last = Math.min(last, T);
        return h;
      }, 0.12, RT.data, RT.offset(id));
    };
    let i = 0;
    for (let k = 0; k < n; k++, i++, id++) {
      const grow = when(), L = way(grow);
      A('aRoute').set([id, L], i * 2);
      A('aMove').set([st.ride ? 4.2 + rnd() * 1.8 : 1.1 + rnd() * 0.5, rnd()], i * 2);
      A('aYr').set([Math.max(st.from, grow), last], i * 2);
      A('aOff')[i] = (rnd() - 0.5) * (st.ride ? 0.8 : 1.2);
      A('aKind')[i] = st.ride ? 5 : 1;
      dressed(i);
    }
    for (let k = 0; k < pairs; k++, id++) {
      const grow = when(), L = way(grow), ph = rnd(), side = rnd() < 0.5 ? 1 : -1, o = 0.55 + rnd() * 0.5;
      for (const [off, kind] of [[side * o, side > 0 ? 2 : 3], [side * (o + 0.8 + rnd() * 0.25), side > 0 ? 3 : 2]]) {
        A('aRoute').set([id, L], i * 2); A('aMove').set([0, ph], i * 2);
        A('aYr').set([Math.max(st.from, grow), last], i * 2);
        A('aOff')[i] = off; A('aKind')[i] = kind; dressed(i); i++;
      }
    }
    for (const { k, bn, off } of seats[si]) {
      A('aRoute').set([k, WALK.step], i * 2); A('aMove').set([0, 0], i * 2);
      A('aYr').set([Math.max(st.from, bn.year, when()), st.to], i * 2);
      A('aOff')[i] = off; A('aKind')[i] = 4; dressed(i); i++;
    }
    // In cells by where each one's route lies (cells.js; guidebook 8.7): a walk is at most 157 m
    // long, so a cell's people stay about it, the renderer skips the cells out of view, and
    // none is drawn beyond FAR metres (a figure is then three pixels high or less). One array an
    // attribute for the whole style, in the cells' order; a cell's mesh is made when first wanted
    // and reads its part of each. Drawn only in the style's years (the cell's era).
    const mid = [], ext = [];
    for (let k = 0; k < N; k++) {
      const o = RT.offset(A('aRoute')[k * 2]), m = Math.max(1, Math.round(A('aRoute')[k * 2 + 1] / WALK.step));
      let x0 = 1e9, x1 = -1e9, z0 = 1e9, z1 = -1e9, y0 = 1e9, y1 = -1e9;
      for (let q = 0; q <= m; q++) {
        const x = RT.data[(o + q) * 4], z = RT.data[(o + q) * 4 + 1], y = RT.data[(o + q) * 4 + 2];
        x0 = Math.min(x0, x); x1 = Math.max(x1, x); z0 = Math.min(z0, z); z1 = Math.max(z1, z); y0 = Math.min(y0, y); y1 = Math.max(y1, y);
      }
      mid.push([(x0 + x1) / 2, (z0 + z1) / 2]); ext.push([[x0, y0, z0], [x1, y1 + 2, z1]]);
    }
    // (small cells: the full figures of a whole 200 m were drawn for the few within reach, 800,000 triangles behind the stands)
    const order = byCell([...Array(N).keys()], (k) => mid[k], 60);
    const big = [];
    for (const name in g.attributes) {
      const a = g.attributes[name], sz = a.itemSize, out = new Float32Array(N * sz);
      let j = 0;
      for (const list of order) for (const k of list) { for (let c = 0; c < sz; c++) out[j * sz + c] = a.array[k * sz + c]; j++; }
      big.push([name, out, sz]);
    }
    folk.add(st, big, order.map((l) => l.map((k) => ext[k])));
    const src = { index: geo.index, attributes: geo.attributes }, srcFar = { index: plain.index, attributes: plain.attributes };
    let at = 0;
    for (const list of order) {
      const from = at, to = (at += list.length);
      const sphere = sphereOf(list.flatMap((k) => ext[k]), 3);
      cell(group, sphere, 0, NEAR, moverCell(src, big, from, to, sphere, mat), [st.from, st.to]);
      cell(group, sphere, NEAR, FAR, moverCell(srcFar, big, from, to, sphere, matFar), [st.from, st.to]);
    }
  });
  RT.tex.needsUpdate = true;
  // (main.js sends the routes to the GPU at once: in a year when none of the styles is drawn
  // nothing else would, and the samples would stay in memory)
  group.userData.routes = RT.tex; group.userData.folk = folk;
  return group;
}

// Other kinds of vehicle among the cars (survey 3.8), each from a year: `at` is the share of the
// slots (a slot is a car before the year), `on` where. A rule, like the vehicles' number: no count
// of buses or lorries has been read. The years: MARTA's buses from 1972 (it took over the city's
// buses that year); lorries on the freeway from its opening; the van and the taller car are today's
// shapes, from the years such shapes were common (vans 1985, sport utilities 2000). Lorries keep
// to the slower lanes.
const NEUTRAL = [[0.92, 0.92, 0.92, 40], [0.62, 0.63, 0.65, 14], [0.08, 0.08, 0.09, 10], [0.1, 0.2, 0.42, 8], [0.55, 0.08, 0.07, 6]];
const KINDS = [
  { model: 'bus', from: 1972, on: 'street', at: [0, 0.03], paint: [0.5, 0.05], palette: [[0.95, 0.55, 0.1, 40], [0.1, 0.3, 0.6, 40], [0.75, 0.62, 0.3, 20]] },
  { model: 'lorry', from: 1952, on: 'motor', at: [0, 0.1], slow: true, paint: [0.4, 0.2], palette: [[0.92, 0.92, 0.92, 20], [0.55, 0.08, 0.07, 20], [0.1, 0.2, 0.42, 20], [0.08, 0.08, 0.09, 15], [0.1, 0.3, 0.15, 10], [0.8, 0.6, 0.1, 8]] },
  { model: 'van', from: 1985, on: 'both', at: [0.1, 0.15], paint: [0.4, 0.1], palette: [[0.92, 0.92, 0.92, 70], [0.62, 0.63, 0.65, 10], [0.45, 0.3, 0.15, 8], [0.1, 0.2, 0.42, 6]] },
  { model: 'suv', from: 2000, on: 'both', at: [0.15, 0.45], paint: [0.26, 0.2], palette: NEUTRAL },
];
// ------------------------------------------------------------------ traffic
// Vehicles keep to the lanes the street is drawn with (roads.js: the same widths and lane lines),
// several to a route: those of one lane on one route share a speed and are spread along it, so
// they keep their distance. The freeway's carriageways are driven one way (OpenStreetMap draws a
// motorway's carriageway in the direction of travel); its lanes lie on both sides of the line.
const WIDTH = { motorway: 23, trunk: 15, primary: 14, secondary: 12.5, tertiary: 10.5 };
const GAP = { motorway: 30, trunk: 90, primary: 90, secondary: 170, tertiary: 260 };   // m between a lane's vehicles, at today's evening peak
const DRIVE = { W: 256, step: 4 };   // routes of up to 1 km
export function buildTraffic({ osm, terrain, quality, until = () => 0, signals = null }) {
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
  const chosen = [], made = [], bases = signalBases(signals);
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
    // the signals this route passes (data/signals.json), in order: the stop line before the
    // junction's widest arm; two nodes of one junction are one light; four to a route
    const lights = [];
    if (!s.motor && signals?.signals) {
      let acc = 0;
      for (let k = 0; k < pts.length - 1; k++) {
        const [ax, az] = pts[k], [bx, bz] = pts[k + 1], dx = bx - ax, dz = bz - az, l = Math.hypot(dx, dz);
        if (l > 0.01) for (let j = 0; j < signals.signals.length; j++) {
          const [sx, sz, arms] = signals.signals[j];
          if (Math.min(ax, bx) - 8 > sx || Math.max(ax, bx) + 8 < sx || Math.min(az, bz) - 8 > sz || Math.max(az, bz) + 8 < sz) continue;
          const t = ((sx - ax) * dx + (sz - az) * dz) / (l * l);
          if (t < 0 || t >= 1 || Math.abs((sx - ax) * dz - (sz - az) * dx) / l > 6) continue;
          const hw = Math.max(...arms.map((q) => q[1])), at = acc + t * l - hw - 3;
          lights.push({ at, ph: signalPhase(bases[j], dx, dz) });
        }
        // a stop sign on the way (its node is the stop line; it faces those who come along its arm)
        if (l > 0.01) for (const [sx, sz, b] of signals.stops || []) {
          if (Math.min(ax, bx) - 4 > sx || Math.max(ax, bx) + 4 < sx || Math.min(az, bz) - 4 > sz || Math.max(az, bz) + 4 < sz) continue;
          const t = ((sx - ax) * dx + (sz - az) * dz) / (l * l);
          if (t < 0 || t >= 1 || Math.abs((sx - ax) * dz - (sz - az) * dx) / l > 3) continue;
          if ((Math.sin(b * Math.PI / 180) * dx - Math.cos(b * Math.PI / 180) * dz) / l > -0.5) continue;
          lights.push({ at: acc + t * l - 1, ph: 64 });
        }
        acc += l;
      }
      lights.sort((p, q) => p.at - q.at);
      for (let k = lights.length - 1; k > 0; k--) if (lights[k].at - lights[k - 1].at < 45) lights.splice(k, 1);
      while (lights.length && lights[0].at < 20) lights.shift();
      while (lights.length && lights[lights.length - 1].at > L - 6) lights.pop();
      lights.length = Math.min(lights.length, 4);
      lights.forEach((q, k) => { RT.data[(RT.offset(i) + k) * 4 + 3] = Math.round(q.at * 10) + 16384 * q.ph; });
    }
    made.push({ s, used, L, nS: lights.length });
  }
  // a route through pieces that other routes pass too carries fewer vehicles, so that every
  // street is as full as its kind: a lane's vehicles `gap` metres apart whatever passes it
  made.forEach(({ s, used, L, nS }, i) => {
    let c = 0, l = 0; for (const q of used) { c += q.cov * q.e.L; l += q.e.L; }
    const share = 1 / Math.max(1, c / Math.max(1, l));
    for (const off of s.offs) {
      // (a route with lights: its vehicles are gone for the rest of a lap done early, so more of them)
      const T0 = L / 11, lap = nS ? Math.ceil((T0 + nS * CYCLE * (1 - GREEN) + 2) / CYCLE) * CYCLE / (T0 + nS * CYCLE * 0.2) : 1;
      const m = Math.floor(L / s.gap * share * lap + rnd()), ph = rnd(), seed = rnd();
      // (one speed to a lane, the freeway's left lanes the faster: no vehicle drives through the one ahead)
      const pace = s.motor ? Math.min(1, Math.max(0, 0.5 + off / 20)) : 0.5;
      // (with lights the lane's vehicles are evenly spaced and ranked in a known order: the shader
      // works out the ones ahead from the one it draws)
      for (let k = 0; k < m; k++) chosen.push({ s, L, id: i, off, pace, m, ph: (ph + (k + (nS ? 0 : (rnd() - 0.5) * 0.5)) / m) % 1, rank: nS ? (seed + k * 0.618034) % 1 : rnd(), r: rnd() });
    }
  });
  // In cells by where each one's route lies (cells.js; guidebook 8.7). A route is up to a
  // kilometre long, so the cells are wide (800 m, by the route's middle) and a cell's sphere
  // holds its routes whole. Each cell has two meshes, made when first wanted: the full models,
  // drawn while some of the sphere is within D metres of the camera, and the far ones (a few
  // dozen triangles), drawn while some of it is beyond. From the air only the far ones are
  // drawn; on foot the full ones of the cells about the visitor. The vehicles are put in the
  // cells' order here, so a cell is a run of each attribute's one array.
  // (nearer than the parked cars': a motorway has hundreds at once, and each cell in reach is worked out whole)
  const D = (CAR_NEAR[quality] ?? 120) * 0.6, q3 = quality === 'high' ? 0.7 : 0.6;
  const span = made.map(({ L }, i) => {
    const o = RT.offset(i), m = Math.max(1, Math.round(L / DRIVE.step));
    let x0 = 1e9, x1 = -1e9, z0 = 1e9, z1 = -1e9, y0 = 1e9, y1 = -1e9;
    for (let q = 0; q <= m; q++) {
      const x = RT.data[(o + q) * 4], z = RT.data[(o + q) * 4 + 1], y = RT.data[(o + q) * 4 + 2];
      x0 = Math.min(x0, x); x1 = Math.max(x1, x); z0 = Math.min(z0, z); z1 = Math.max(z1, z); y0 = Math.min(y0, y); y1 = Math.max(y1, y);
    }
    return { mid: [(x0 + x1) / 2, (z0 + z1) / 2], ext: [[x0, y0, z0], [x1, y1 + 4, z1]] };
  });
  const runs = [];
  {
    const lists = byCell(chosen, (c) => span[c.id].mid, 800);
    chosen.length = 0;
    for (const list of lists) {
      const from = chosen.length;
      // (a route's vehicles together: the full models are drawn by route, `inCells`)
      list.sort((a, b) => a.id - b.id);
      chosen.push(...list);
      const sub = [];
      for (let i = from; i < chosen.length;) {
        const id = chosen[i].id, [lo, hi] = span[id].ext;
        let j = i; while (j < chosen.length && chosen[j].id === id) j++;
        sub.push({ from: i, to: j, sphere: sphereOf(span[id].ext, 20), box: new THREE.Box3(new THREE.Vector3(lo[0] - 20, lo[1] - 5, lo[2] - 20), new THREE.Vector3(hi[0] + 20, hi[1] + 5, hi[2] + 20)) });
        i = j;
      }
      runs.push({ from, to: chosen.length, sub, sphere: sphereOf([...new Set(list.map((c) => c.id))].flatMap((id) => span[id].ext), 20) });
    }
  }
  // a fleet's cells: `g` holds the fleet's attributes whole (and the full model's vertices), `rs`
  // the cells as runs of its instances
  const inCells = (g, rs, farGeo, near, far, era) => {
    const all = Object.entries(g.attributes), inst = all.filter(([, a]) => a.isInstancedBufferAttribute).map(([k, a]) => [k, a.array, a.itemSize]);
    const full = { index: g.index, attributes: Object.fromEntries(all.filter(([, a]) => !a.isInstancedBufferAttribute)) };
    const simple = { index: farGeo.index, attributes: farGeo.attributes };
    // (the full models by route, and only of the routes whose box is within D of the camera: by
    // the cell's sphere every vehicle of the streets around was sent whole, 420 thousand
    // triangles on foot for the dozen cars near enough to show them; guidebook 8.13)
    for (const { from, to, sphere, sub } of rs) {
      if (to <= from) continue;
      for (const q of sub) if (q.to > q.from) cell(group, q.sphere, 0, D, moverCell(full, inst, q.from, q.to, q.sphere, near), era, q.box);
      cell(group, sphere, D, Infinity, moverCell(simple, inst, from, to, sphere, far), era);
    }
  };
  RT.tex.needsUpdate = true; group.userData.routes = RT.tex;
  const n = chosen.length;
  // what every era's vehicles share: the route, the lane (one copy of each for the four eras)
  const shared = {
    aRoute: new THREE.InstancedBufferAttribute(new Float32Array(n * 2), 2),
    aOff: new THREE.InstancedBufferAttribute(new Float32Array(n), 1),
    aKind: new THREE.InstancedBufferAttribute(new Float32Array(n), 1),
    aLane: new THREE.InstancedBufferAttribute(new Float32Array(n), 1),
  };
  chosen.forEach(({ s, L, id, off, m, rank }, i) => { shared.aRoute.array.set([id, L], i * 2); shared.aOff.array[i] = off; shared.aLane.array[i] = m; shared.aKind.array[i] = (0.002 + rank * 0.446) * (s.motor ? -1 : 1); });
  // which slots are another kind of vehicle from its year on (KINDS): a car until then
  const kindOf = chosen.map(({ s, pace }, i) => {
    const q = (i * 0.7548776662 + 0.31) % 1;
    return KINDS.findIndex((K) => q >= K.at[0] && q < K.at[1] && (K.on === 'both' || (K.on === 'motor') === s.motor) && (!K.slow || pace < 0.5));
  });
  const speed = (s, model) => model === 'buggy' ? 3 : s.motor ? 22 : model === 'old' ? 9 : 11;
  const paintOf = (palette) => {
    const totalW = palette.reduce((q, c) => q + c[3], 0);
    let t = rnd() * totalW, c = palette[0];
    for (const p of palette) { if ((t -= p[3]) <= 0) { c = p; break; } }
    const col = new THREE.Color().setRGB(c[0], c[1], c[2], THREE.SRGBColorSpace);
    return [col.r, col.g, col.b];
  };
  for (const era of ERAS) {
    const geo = MODELS[era.model](q3);
    // (this mesh is not drawn: its geometry holds the era's attributes for the cells and the lights)
    const mesh = instanced(geo, n, null);
    const g = mesh.geometry;
    for (const k in shared) g.setAttribute(k, shared[k]);
    attrs(g, n, [['aMove', 2], ['aYr', 2], ['aPaint', 3]]);
    const A = (k) => g.attributes[k].array;
    chosen.forEach(({ s, ph, pace, r }, i) => {
      A('aMove').set([speed(s, era.model) * (0.85 + pace * 0.3), ph], i * 2);
      // the buggies were fewer than the cars that followed; not on the motorway
      const from = Math.max(era.from, s.y0), to = kindOf[i] < 0 ? era.to : Math.min(era.to, Math.max(KINDS[kindOf[i]].from, s.y0));
      const off = (era.share && r > era.share) || (s.motor && era.model === 'buggy') || from >= to;
      A('aYr').set(off ? [99999, 0] : [from, to], i * 2);
      A('aPaint').set(paintOf(era.palette), i * 3);
    });
    // (only in the era's own years: the cells' era)
    const mat = (form) => moverMaterial('car-' + era.model, 'vPaint = aPaint;', routes, era.paint, [form, D]);
    inCells(g, runs, FAR_MODELS[era.model](), mat('near'), mat('far'), [era.from, era.to]);
    if (era.model !== 'buggy') group.add(carLights(g, n, routes, era));
  }
  // the other kinds: each a small fleet of its own, with its slots' routes and lanes (so a slot's
  // vehicle keeps its place, its speed and its turn at the lights whatever it is)
  KINDS.forEach((K, ki) => {
    const idx = []; kindOf.forEach((k, i) => { if (k === ki) idx.push(i); });
    const m = idx.length; if (!m) return;
    const mesh = instanced(MODELS[K.model](q3), m, null);
    const g = mesh.geometry;
    attrs(g, m, [['aRoute', 2], ['aOff', 1], ['aKind', 1], ['aLane', 1], ['aMove', 2], ['aYr', 2], ['aPaint', 3]]);
    const A = (k) => g.attributes[k].array;
    idx.forEach((i, j) => {
      const { s, ph, pace } = chosen[i];
      for (const k in shared) { const sz = shared[k].itemSize; for (let c = 0; c < sz; c++) A(k)[j * sz + c] = shared[k].array[i * sz + c]; }
      A('aMove').set([speed(s, K.model) * (0.85 + pace * 0.3), ph], j * 2);
      A('aYr').set([Math.max(K.from, s.y0), 99999], j * 2);
      A('aPaint').set(paintOf(K.palette), j * 3);
    });
    // (the fleet's cells: its vehicles are in the slots' order, so in the cells')
    let j = 0;
    const cut = (q) => { const j0 = j; while (j < m && idx[j] < q.to) j++; return { ...q, from: j0, to: j }; };
    const rs = runs.map((r) => { const j0 = j, sub = r.sub.map(cut); return { from: j0, to: j, sphere: r.sphere, sub }; });
    const mat = (form) => moverMaterial('car-' + K.model, 'vPaint = aPaint;', routes, K.paint, [form, D]);
    inCells(g, rs, FAR_MODELS[K.model](), mat('near'), mat('far'), [K.from, 99999]);
    group.add(carLights(g, m, routes, { model: K.model, from: K.from, to: 99999 }));
  });
  return group;
}

// A vehicle's lights after dusk: the head lamps' beam on the road ahead, a glow at the head lamps
// and a red one at the tail lamps (they face the camera and keep a least size on the screen, so a
// street's traffic reads from the air as white and red points). The same instances as the era's
// vehicles (their attributes, no copies); nothing is drawn by day.
const FRONT = { old: [2.0, 1.0, 0.5, 1.8], forties: [2.3, 0.84, 0.66, 2.5], mid: [2.7, 0.68, 0.68, 2.7], now: [2.3, 0.7, 0.58, 2.33],
  suv: [2.36, 0.9, 0.6, 2.41], van: [2.97, 0.95, 0.7, 2.97], bus: [5.37, 0.85, 0.9, 5.37], lorry: [7.87, 1.2, 0.9, 8.01] };   // head lamps: x, y, z; tail x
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
  for (const k of ['aRoute', 'aMove', 'aYr', 'aOff', 'aKind', 'aLane']) g.setAttribute(k, src.attributes[k]);
  g.instanceCount = n;
  const mat = new THREE.ShaderMaterial({
    uniforms: { uYear: BUILD.uYear, uNight: BUILD.uNight, uTime: MOVE.uTime, uDrive: MOVE.uDrive, uDens: MOVE.uDens, uRoutes: routes.uRoutes, uStep: routes.uStep, uCut: CUT.uCut },
    transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
    vertexShader: /* glsl */`
      uniform float uYear, uNight, uTime, uStep; uniform vec2 uDrive, uDens; uniform highp sampler2D uRoutes; const int uW = ${routes.W};
      attribute vec2 aRoute, aMove, aYr, aQ; attribute float aOff, aKind, aWhich, aLane;
      varying vec2 vQ; varying float vWhich, vBrake; ${CUT_GL}
      void main() {
        vQ = aQ; vWhich = aWhich; vBrake = 0.0;
        if (uNight < 0.01) { gl_Position = vec4(0.0, 0.0, 2.0, 1.0); return; }
        ${PLACE}
        if (hide || cutAway(p2)) { gl_Position = vec4(0.0, 0.0, 2.0, 1.0); return; }
        vBrake = brake;
        vec3 t = position;
        // the beam: a fan on the road, 2 m wide at the lamps and 7 m wide 15 m on
        if (aWhich < 0.5) { float along = (aQ.y + 1.0) * 0.5; t.x += along * 15.0; t.z = aQ.x * mix(1.0, 3.5, along); }
        t = vec3(t.x * cy + t.z * sy, t.y, -t.x * sy + t.z * cy) * grow + vec3(p2.x, gy, p2.y);
        vec4 mv = viewMatrix * vec4(t, 1.0);
        if (aWhich > 0.5) mv.xy += aQ * max(0.42, -mv.z * 0.0032) * (aWhich > 1.5 ? 0.8 : 1.0);
        gl_Position = projectionMatrix * mv;
      }`,
    fragmentShader: /* glsl */`
      uniform float uNight; varying vec2 vQ; varying float vWhich, vBrake; ${TO_SCENE}
      void main() {
        float a; vec3 c;
        if (vWhich < 0.5) { float along = (vQ.y + 1.0) * 0.5; a = (1.0 - along) * (1.0 - along) * smoothstep(1.0, 0.3, abs(vQ.x)) * smoothstep(0.0, 0.06, along) * 0.42; c = vec3(1.0, 0.9, 0.68); }
        else { float d = length(vQ); a = pow(max(0.0, 1.0 - d), 2.2); c = vWhich > 1.5 ? vec3(1.0, 0.07, 0.04) : vec3(1.0, 0.93, 0.76); a *= vWhich > 1.5 ? 0.85 + 0.9 * vBrake : 1.3; }
        gl_FragColor = vec4(toScene(c * a * uNight), 1.0);
      }`,
  });
  const mesh = new THREE.Mesh(g, mat);
  mesh.frustumCulled = false; mesh.renderOrder = 4; mesh.name = 'car-lights';
  mesh.userData.era = [era.from, era.to];
  return mesh;
}
