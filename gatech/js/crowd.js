// The crowd in the stands on game day (guidebook 5.37). One spectator to a seat, for every stand
// there has been: the seats are read off the stand's own steps (stadium.js: aRow, aAlong, aPlan), by
// the rule its shader paints them with, so a figure and the painted one it stands for are the same.
// By distance from the camera: real bodies (humans.js), the same bodies cut down to 500 triangles
// (data/people/more.bin), a figure of 56, and beyond those the paint. What they wear goes by the
// year, by rule: suits and hats before the war, white shirts and jackets after it, the school's
// gold, white and navy since. How many came is not claimed: nine seats in ten are filled.
import * as THREE from 'three';
import { BUILD } from './buildings.js';
import { LOD } from './cells.js';
import { CROWD } from './stadium.js';
import { Pools, peopleData, loadHumans, FT } from './humans.js';

const V = (h) => { const c = new THREE.Color(h); return [c.r, c.g, c.b]; };   // (linear)
// [share, colour], the shares running up to 1
const TOPS = [
  [1970, [[0.42, '#b09c5c'], [0.68, '#dcdad2'], [0.88, '#12284a'], [0.95, '#6f7378'], [1, '#4f7fa6']]],
  [1946, [[0.40, '#dcd9cd'], [0.55, '#5a5f68'], [0.70, '#6e5842'], [0.82, '#26324a'], [0.91, '#b09c5c'], [1, '#a9bccf']]],
  [0, [[0.22, '#dad5c6'], [0.42, '#3e4149'], [0.60, '#55422f'], [0.76, '#28324a'], [0.90, '#77736a'], [1, '#8f7d60']]],
];
const LEGS = [[1970, [[0.5, '#2c3d58'], [0.8, '#9c8a66'], [1, '#22242a']]], [0, [[0.4, '#3e4149'], [0.7, '#5d4b38'], [1, '#26324a']]]];
const SKINS = [[0.3, '#c99c7c'], [0.6, '#ab7a5a'], [0.8, '#7a5038'], [1, '#54362a']];
const HAIR = [[0.34, '#241a14'], [0.62, '#4a3220'], [0.84, '#16120f'], [0.93, '#8a7048'], [1, '#8c8a86']];
const CAPS = [[0.45, '#b09c5c'], [0.8, '#12284a'], [1, '#dcdad2']], FELTS = [[0.35, '#b59a62'], [0.7, '#42444a'], [1, '#4a3322']];
const choose = (list, h) => V((list.find(([s]) => h < s) || list[list.length - 1])[1]);
const era = (sets, y) => sets.find(([from]) => y >= from)[1];
const hatted = (y) => (y < 1946 ? 0.78 : y < 1960 ? 0.3 : y < 1975 ? 0.06 : 0.24);
const glPick = (list, h) => list.slice(0, -1).map(([s, c]) => `${h} < ${s.toFixed(3)} ? vec3(${V(c).map((v) => v.toFixed(4))}) : `).join('') + `vec3(${V(list[list.length - 1][1]).map((v) => v.toFixed(4))})`;
const glEra = (sets, h) => sets.slice(0, -1).map(([from, l]) => `uYear >= ${from}.0 ? (${glPick(l, h)}) : `).join('') + `(${glPick(sets[sets.length - 1][1], h)})`;
// (the same look for the painted figures, stadium.js, and those here; h: four numbers of the seat's own)
export const LOOK = /* glsl */`
  float fanHat() { return uYear < 1946.0 ? 0.78 : uYear < 1960.0 ? 0.3 : uYear < 1975.0 ? 0.06 : 0.24; }
  vec3 fanTop(vec4 h) { return (${glEra(TOPS, 'h.x')}) * (0.85 + 0.25 * h.w); }
  vec3 fanLegs(vec4 h) { return uYear < 1946.0 && h.x > 0.22 ? fanTop(h) : (${glEra(LEGS, 'h.y')}); }
  vec3 fanSkin(vec4 h) { return ${glPick(SKINS, 'h.y')}; }
  vec3 fanHair(vec4 h) { return ${glPick(HAIR, 'h.z')}; }
  vec3 fanCap(vec4 h) { float k = h.w / fanHat(); return uYear < 1960.0 ? (${glPick(FELTS, 'k')}) : (${glPick(CAPS, 'k')}); }`;

const fr = (x) => x - Math.floor(x), hash = (a, b) => fr(Math.sin(a * 12.9898 + b * 78.233) * 43758.5453);
const CHUNK = 14, STAND = 3;                      // (the fourth figure stands and cheers)

// a stand's seats: [x, y, z, heading, four numbers of its own, the figure]
function seatsOf(mesh) {
  const g = mesh.geometry, P = g.attributes.position.array, R = g.attributes.aRow.array, A = g.attributes.aAlong.array, N = g.attributes.aPlan.array, out = [], v = new THREE.Vector3(), f = new THREE.Vector3(), M = mesh.matrixWorld;
  const T = 0.7;                                   // (how far back on the step one sits)
  for (let q = 0; q + 6 <= R.length / 2; q += 6) {
    if (R[q * 2 + 1] !== 1) continue;              // (treads only; corners: front a, back c, front b, b, c, back d)
    const a = q, c = q + 1, b = q + 2, d = q + 5, row = Math.round(R[a * 2]);
    if (R[c * 2] <= R[a * 2]) continue;
    const al0 = A[a] + (A[c] - A[a]) * T, al1 = A[b] + (A[d] - A[b]) * T, lo = Math.min(al0, al1), hi = Math.max(al0, al1);
    if (hi - lo < 0.05) continue;
    const every = N[a * 4] > 0.5 ? N[a * 4] : 14, vr = N[a * 4 + 1], vn = N[a * 4 + 2], ve = N[a * 4 + 3];
    f.set(P[a * 3] - P[c * 3], 0, P[a * 3 + 2] - P[c * 3 + 2]).transformDirection(M);
    const yaw = Math.atan2(f.x, f.z);
    for (let k = Math.floor(lo / 0.5); k * 0.5 < hi; k++) {
      const al = (k + 0.5) * 0.5;
      if (al < lo || al >= hi) continue;
      if (Math.abs(fr(al / every + 0.5) - 0.5) * 2 > 1 - 1.5 / every) continue;                                 // an aisle
      if (ve > 0.5 && row >= vr && row < vr + vn && Math.abs(fr(al / ve + 0.5) - 0.5) * ve < 1.75) continue;    // a tunnel's mouth
      if (hash(row, k) > 0.92) continue;
      const t = (al - al0) / (al1 - al0), at = (i) => { const p = P[a * 3 + i] + (P[b * 3 + i] - P[a * 3 + i]) * t, s = P[c * 3 + i] + (P[d * 3 + i] - P[c * 3 + i]) * t; return p + (s - p) * T; };
      v.set(at(0), at(1), at(2)).applyMatrix4(M);
      const n = hash(row + 71, k + 71);
      out.push([v.x, v.y, v.z, yaw + (hash(row + 5, k) - 0.5) * 0.5, hash(row + 17, k + 17), hash(row + 31, k + 31), hash(row + 53, k + 53), hash(row + 67, k + 67), n < 0.40 ? 0 : n < 0.72 ? 1 : n < 0.86 ? 2 : STAND]);
    }
  }
  return out;
}

// ---- the two lighter figures. Regions: 0 cloth, 1 skin, 2 a hat, 3 legs, 4 hair, 7 shoes
function farFigure() {
  const pos = [], nrm = [], reg = [], idx = [];
  const section = (y0, z0, w0, d0, y1, z1, w1, d1, r) => {
    const b = pos.length / 4;
    for (const [y, z, w, d] of [[y0, z0, w0, d0], [y1, z1, w1, d1]]) for (let i = 0; i < 5; i++) { const a = i * Math.PI * 0.4 + 0.3; pos.push(w * Math.cos(a), y, z + d * Math.sin(a), r); nrm.push(Math.cos(a), 0.35, Math.sin(a)); }
    for (let i = 0; i < 5; i++) { const p = b + i, q = b + (i + 1) % 5; idx.push(p, p + 5, q, q, p + 5, q + 5); }
    for (let i = 1; i < 4; i++) idx.push(b + 5, b + 6 + i, b + 5 + i);
  };
  // (the origin is the seat, 0.45 m over the step; it faces +z)
  section(-0.42, 0.44, 0.15, 0.09, 0.08, 0.40, 0.17, 0.1, 3); section(-0.04, 0.2, 0.17, 0.26, 0.13, 0.2, 0.18, 0.26, 3);
  section(0.0, 0.02, 0.18, 0.14, 0.55, 0.06, 0.225, 0.13, 0); section(0.55, 0.07, 0.07, 0.08, 0.76, 0.1, 0.085, 0.1, 1); section(0.72, 0.09, 0.092, 0.11, 0.82, 0.09, 0.05, 0.06, 4);
  const g = new THREE.BufferGeometry();
  g.setAttribute('aP', new THREE.Float32BufferAttribute(pos, 4)); g.setAttribute('position', new THREE.Float32BufferAttribute(new Float32Array(pos.length / 4 * 3), 3));
  g.setAttribute('normal', new THREE.Float32BufferAttribute(nrm, 3)); g.setIndex(idx);
  return g;
}
function midFigure(d, i) {
  const m = d.more, L = m.head.fans[i], g = new THREE.BufferGeometry(), at = (o) => m.base + o, q = new Uint16Array(m.buf, at(L.pos), L.v * 4), p = new Float32Array(L.v * 4);
  for (let k = 0; k < L.v; k++) { for (let c = 0; c < 3; c++) p[k * 4 + c] = (q[k * 4 + c] / 65535 * 16 - 8) * FT; p[k * 4 + 3] = q[k * 4 + 3]; }
  g.setAttribute('aP', new THREE.BufferAttribute(p, 4)); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(L.v * 3), 3));
  g.setAttribute('normal', new THREE.BufferAttribute(new Int8Array(m.buf.slice(at(L.nrm), at(L.nrm) + L.v * 4)), 4, true)); g.setIndex(new THREE.BufferAttribute(new Uint16Array(m.buf.slice(at(L.idx), at(L.idx) + L.t * 6)), 1));
  g.userData.hat = new THREE.Vector3(...L.hat).multiplyScalar(FT); g.userData.stand = L.stand;
  return g;
}
function fanMaterial(form, hat = new THREE.Vector3(), stand = false) {
  const m = new THREE.MeshStandardMaterial({ roughness: 0.92 });
  m.onBeforeCompile = (sh) => {
    Object.assign(sh.uniforms, { uYear: BUILD.uYear, uEye: LOD.uEye, uFan: CROWD.uFan, uT: CROWD.uBreeze, uHatC: { value: hat } });
    sh.vertexShader = sh.vertexShader
      .replace('#include <common>', `#include <common>
        attribute vec4 aP, aSeat, aHash; uniform float uYear, uT; uniform vec3 uEye, uFan, uHatC; varying vec3 vFC; varying float vFA;${LOOK}`)
      .replace('#include <beginnormal_vertex>', 'float fc = cos(aSeat.w), fs = sin(aSeat.w); vec3 objectNormal = vec3(fc * normal.x + fs * normal.z, normal.y, fc * normal.z - fs * normal.x);')
      .replace('#include <begin_vertex>', `
        float fd = distance(uEye, aSeat.xyz + vec3(0.0, 0.8, 0.0)), r = aP.w; vec3 p = aP.xyz;
        bool there = ${form === 'mid' ? 'fd > uFan.x && fd <= uFan.y' : 'fd > uFan.y && fd <= uFan.z'};
        bool cap = aHash.w < fanHat(), up = ${form === 'mid' ? (stand ? 'true' : 'false') : 'aHash.x < -1.0'};
        if (r > 1.5 && r < 2.5 && !cap) p = uHatC;
        float high = max(p.y + ${stand ? '0.6' : '0.45'}, 0.0);
        p.x += 0.03 * smoothstep(0.4, 1.1, high) * sin(aHash.y * 31.0 + uT * (1.1 + aHash.x));
        p.y += up ? 0.05 * abs(sin(uT * (3.0 + aHash.x) + aHash.z * 20.0)) : 0.0;
        p *= 0.95 + 0.1 * aHash.z;
        vec3 transformed = there ? vec3(fc * p.x + fs * p.z, p.y + ${stand ? '2.93 * ' + FT.toFixed(4) : '0.45'}, fc * p.z - fs * p.x) + aSeat.xyz : vec3(0.0, -1e4, 0.0);
        vFC = r < 0.5 ? fanTop(aHash) : r < 1.5 ? fanSkin(aHash) : r < 2.5 ? fanCap(aHash) : r < 3.5 ? fanLegs(aHash) : r < 4.5 ? (${form === 'far' ? 'cap ? fanCap(aHash) : ' : ''}fanHair(aHash)) : vec3(0.05);
        // (packed together they keep the light from each other's legs)
        vFA = mix(0.35, 1.0, smoothstep(0.1, 1.0, high));`);
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vFC; varying float vFA;')
      .replace('#include <map_fragment>', 'diffuseColor.rgb = vFC;')
      .replace('#include <aomap_fragment>', '#include <aomap_fragment>\nreflectedLight.indirectDiffuse *= vFA; reflectedLight.directDiffuse *= mix(0.6, 1.0, vFA);');
  };
  m.customProgramCacheKey = () => 'gt-fan-' + form + stand;
  return m;
}

const SIT = [['lap', 'lap2'], ['lean', 'lean'], ['crossed', 'crossed'], ['legover', 'legover'], ['chin', 'lean'], ['lap2', 'lap']], CLAP = [['clap', 'clap2']], UP = [['cheer', 'cheer1'], ['cheer1', 'cheer'], ['applaud', 'applaud'], ['cheer', 'cheer']];

export class Crowd {
  // `seats`: the painted materials of the stands (landmarks.js); `reach`: metres for the real bodies, the 500
  // triangles and the 56, and how many real bodies at most
  constructor(root, seats, { reach, cap, shadow, small }) {
    Object.assign(this, { root, seats: new Set(seats), reach, cap, small });
    this.group = new THREE.Group(); this.group.name = 'crowd'; this.group.visible = false;
    this.bodies = new Pools(this.group, shadow);
    this.stands = null; this.last = new THREE.Vector3(1e9, 0, 0); this.key = ''; this.M = new Float32Array(16);
  }
  // the stands' meshes, each with its seats once it is near and wholly up
  list() {
    if (this.stands) return this.stands;
    this.stands = [];
    this.root.traverse((o) => { if (o.isMesh && this.seats.has(o.material)) this.stands.push({ mesh: o, chunks: null }); });
    return this.stands;
  }
  shown(o) { for (let q = o; q; q = q.parent) { if (!q.visible || (q.scale.y < 0.999 && q !== this.root)) return false; } return true; }
  make(s) {
    const g = s.mesh.geometry, cells = new Map(); s.chunks = [];
    if (!g.attributes.aRow?.array || !g.attributes.position.array) return;
    s.mesh.updateWorldMatrix(true, false);
    for (const q of seatsOf(s.mesh)) { const k = Math.floor(q[0] / CHUNK) + ':' + Math.floor(q[2] / CHUNK); (cells.get(k) || cells.set(k, []).get(k)).push(q); }
    for (const list of cells.values()) {
      list.sort((a, b) => a[8] - b[8]);
      const seat = new Float32Array(list.length * 4), own = new Uint8Array(list.length * 4), at = [0, 0, 0, 0, list.length], box = new THREE.Box3(), v = new THREE.Vector3();
      list.forEach((q, i) => { seat.set(q.slice(0, 4), i * 4); for (let c = 0; c < 4; c++) own[i * 4 + c] = q[4 + c] * 255; box.expandByPoint(v.set(q[0], q[1], q[2])); });
      for (let k = 1; k < 4; k++) { const i = list.findIndex((q) => q[8] >= k); at[k] = i < 0 ? list.length : i; }
      const sphere = box.getBoundingSphere(new THREE.Sphere()); sphere.center.y += 0.8; sphere.radius += 1.8;
      s.chunks.push({ seat, own, at, sphere, mid: null, far: null });
    }
  }
  mesh(src, mat, c, from, to) {
    const g = new THREE.InstancedBufferGeometry();
    for (const k in src.attributes) g.setAttribute(k, src.attributes[k]);
    g.setIndex(src.index); g.instanceCount = to - from; g.boundingSphere = c.sphere;
    g.setAttribute('aSeat', new THREE.InstancedBufferAttribute(c.seat.subarray(from * 4, to * 4), 4)); g.setAttribute('aHash', new THREE.InstancedBufferAttribute(c.own.subarray(from * 4, to * 4), 4, true));
    const m = new THREE.Mesh(g, mat); m.receiveShadow = true; m.matrixAutoUpdate = false; m.raycast = () => {}; m.name = 'crowd';
    this.group.add(m); return m;
  }
  update(eye, year, on = true) {
    const F = CROWD.uFan.value, [R0, R1, R2] = this.reach;
    if (!on || !CROWD.uCrowd.value) { this.group.visible = false; F.set(0, 0, 0); this.key = ''; return; }
    const box = this.box ??= new THREE.Box3();
    let waits = false, any = false; const live = [];
    for (const s of this.list()) {
      const g = s.mesh.geometry;
      if (!g.attributes.aRow) continue;            // (a stand of years not yet shown: no geometry)
      if (!g.boundingBox) g.computeBoundingBox();
      if (!s.at || !this.shown(s.mesh)) { if (!this.shown(s.mesh)) { s.off = true; continue; } s.mesh.updateWorldMatrix(true, false); s.at = g.boundingBox.clone().applyMatrix4(s.mesh.matrixWorld); }
      s.off = false;
      if (s.at.distanceToPoint(eye) > R2) { s.off = true; continue; }
      any = true;
      if (!s.chunks) { if (waits) continue; this.make(s); waits = true; }   // (one stand a frame)
      live.push(s);
    }
    this.group.visible = any;
    if (any && !peopleData()) loadHumans(this.small);
    const d = peopleData()?.more ? peopleData() : null;
    if (any && !this.far) this.far = [farFigure(), fanMaterial('far')];
    if (d && any && !this.mid) this.mid = d.more.head.fans.map((_, i) => { const g = midFigure(d, i); return [g, fanMaterial('mid', g.userData.hat, g.userData.stand)]; });
    const r1 = this.mid ? R1 : 0;
    const have = new Set(live);
    for (const s of this.stands) for (const c of s.chunks || []) {
      const D = have.has(s) ? c.sphere.center.distanceTo(eye) : 1e9, near = D - c.sphere.radius;
      const m = this.mid && near < r1, f = near < R2 && D + c.sphere.radius > r1;
      if (m && !c.mid) c.mid = this.mid.map(([g, mt], i) => (c.at[i + 1] > c.at[i] ? this.mesh(g, mt, c, c.at[i], c.at[i + 1]) : null)).filter(Boolean);
      if (f && !c.far) c.far = this.mesh(...this.far, c, 0, c.at[4]);
      if (c.mid) for (const q of c.mid) q.visible = m;
      if (c.far) c.far.visible = f;
    }
    // the real bodies: chosen again only when the camera has moved (their own movement is the shader's)
    const key = year.toFixed(1) + live.length + (d ? 'd' : '') + (waits ? Math.random() : '');
    if (d && any && (this.last.distanceTo(eye) > 0.3 || key !== this.key)) { this.last.copy(eye); this.key = key; this.near = this.seat(eye, Math.floor(year / 5) * 5, live); }
    F.set(d && any ? this.near ?? 0 : 0, r1, waits ? 0 : R2);
  }
  seat(eye, y, live) {
    const at = [], d = peopleData(), M = this.M; let R = this.reach[0];
    for (const s of live) for (const c of s.chunks || []) {
      if (c.sphere.center.distanceTo(eye) - c.sphere.radius > R) continue;
      for (let i = 0; i < c.seat.length / 4; i++) { const D = Math.hypot(c.seat[i * 4] - eye.x, c.seat[i * 4 + 1] + 0.8 - eye.y, c.seat[i * 4 + 2] - eye.z); if (D < R) at.push([D, c, i]); }
    }
    if (at.length > this.cap) { at.sort((a, b) => a[0] - b[0]); R = at[this.cap][0]; at.length = this.cap; }
    this.bodies.begin();
    for (const [D, c, i] of at) {
      if (D < 0.5) continue;                       // (the seat one looks from)
      const S = c.seat, h = [0, 1, 2, 3].map((k) => c.own[i * 4 + k] / 255), fig = i < c.at[1] ? 0 : i < c.at[2] ? 1 : i < c.at[3] ? 2 : 3, up = fig === STAND;
      const f = fig === 1, sex = f ? 'f' : 'm', g = 0.85 + 0.25 * h[3], cloth = choose(era(TOPS, y), h[0]).map((v) => v * g), suit = y < 1946 && h[0] > 0.22;
      const capped = h[3] < hatted(y), kh = h[3] / hatted(y), dark = h[1] >= 0.6, z = fr(h[2] * 7.3 + h[0] * 3.1);
      const hat = capped ? (y < 1960 ? (kh < 0.35 ? 'boater' : 'fedora') : 'cap') : null;
      const body = f ? (y < 1946 ? 'fDay' : y < 1970 ? 'fSkirt' : z < 0.6 ? 'fTee' : z < 0.8 ? 'fBig' : 'fShorts') : suit ? 'mSuit' : y < 1970 ? 'mShirt' : z < 0.5 ? 'mTee' : z < 0.72 ? 'mShirt' : z < 0.86 ? 'mShorts' : 'mBig';
      const head = f ? (dark ? (y < 1964 || z < 0.6 ? 'f2' : 'f6') : hat ? (z < 0.5 ? 'f5' : 'f3') : y < 1970 ? 'f1' : ['f0', 'f1', 'f3', 'f5'][Math.floor(z * 3.99)]) : dark ? (y < 1966 || z < 0.6 ? 'm3' : 'm4') : ['m0', 'm1', 'm2', 'm5'][Math.floor(z * 3.99)];
      const P = { skin: choose(SKINS, h[1]), pants: suit ? cloth : choose(era(LEGS, y), h[1]) };
      const s = FT * (0.95 + 0.1 * h[2]), yaw = S[i * 4 + 3], fx = Math.sin(yaw), fz = Math.cos(yaw), set = up ? UP : fig === 2 ? CLAP : SIT, [a, b] = set[Math.floor(h[2] * 0.999 * set.length)];
      M.set([fz * s, 0, -fx * s, 0, 0, s, 0, 0, fx * s, 0, fz * s, 0, S[i * 4], S[i * 4 + 1] + (up ? 2.93 * s : 0.45), S[i * 4 + 2], 1]);
      const pose = [d.pose[a], d.pose[b], (hat ? 1 : 0) + (y < 1966 ? 4 : 0) + (f ? 8 : 0), fr(h[0] * 5.7 + h[1] * 3.3 + h[2])], gait = [0, 0, fig === 2 ? -8 : up ? -2.2 : 0], lod = D < this.reach[0] * 0.4 ? 0 : 1;
      this.bodies.put('body.' + body, ['mShorts', 'fShorts', 'fSkirt', 'fDress', 'fDay'].includes(body) ? 0 : lod, M, cloth, P, pose, gait);
      this.bodies.put('head.' + head, lod, M, choose(HAIR, h[2]), P, pose, gait);
      if (hat) this.bodies.put(`hat.${sex}.${hat}`, lod, M, choose(y < 1960 ? FELTS : CAPS, kh), P, pose, gait);
    }
    this.bodies.end();
    return R;
  }
}
