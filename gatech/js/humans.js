// The people seen close: real bodies, faces, clothes and hair (guidebook 5.36). Those within some
// tens of metres of the camera are drawn with these in place of the plain figures of people.js: the
// same people, at the same places and paces, in the same colours; the plain ones beyond.
//
// The figures are MakeHuman's (CC0: Data Collection AB, Joel Palmius, Jonas Hauquier, and the
// community's Margaret Toigo, Elvaerwyn, culturalibre, RehmanPolanski, aethelraed, mindfront,
// wdg), shaped, dressed, posed and thinned by scripts/people/build.py of the owner's model of
// Wrigley Field into data/people: people.bin (shapes, weights, poses), color.webp and normal.webp
// (one atlas for all). A person is three pieces on one skeleton: an outfit, a head with its hair,
// and perhaps a hat. The pictures hold only the detail of a cloth, a skin, a head of hair about
// its mean; the colour is each person's own. No face is meant to be a real person's.
//
// Nothing here is needed for the first picture: until the files (1.9 MB) are in, or if they never
// are, the plain figures stand everywhere.
import * as THREE from 'three';
import { stamped } from '../../shared/engine/materials.js';

export const FT = 0.3048;
const STRIDE = 4.1;   // (the figures are in feet; a full stride of their walk)
const BARE = new Set(['mShorts', 'fShorts', 'fSkirt', 'fDress', 'fDay']);
const HAIR = 4, CUP = 6;   // (regions of a figure: 0 cloth, 1 skin, 2 hat, 3 trousers, 5 as painted, 7 shoes)
let data = null, asked = null;

export function loadHumans(small = false) {
  return asked ??= (async () => {
    try {
      if (typeof DecompressionStream === 'undefined') return false;
      const get = async (f) => { const r = await fetch(stamped('data/people/' + f)); if (!r.ok) throw new Error(f + ': ' + r.status); return r; };
      const pic = async (f, srgb) => {
        const b = new Blob([await (await get(f)).arrayBuffer()], { type: 'image/webp' }), full = await createImageBitmap(b, { premultiplyAlpha: 'none', colorSpaceConversion: 'none' });
        const im = small ? await createImageBitmap(full, { resizeWidth: full.width / 2, resizeHeight: full.height / 2, premultiplyAlpha: 'none', resizeQuality: 'high' }) : full;
        const t = new THREE.Texture(im); t.flipY = false; if (srgb) t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = small ? 2 : 4; t.needsUpdate = true; return t;
      };
      const bin = (f) => get(f).then((r) => new Response(r.body.pipeThrough(new DecompressionStream('gzip'))).arrayBuffer());
      const [raw, extra, color, normal] = await Promise.all([bin('people.bin'), bin('more.bin'), pic('color.webp', true), pic('normal.webp', false)]);
      const n = new DataView(raw).getUint32(4, true), head = JSON.parse(new TextDecoder().decode(new Uint8Array(raw, 8, n))), base = 8 + n;
      const names = head.sexes.m.poses, W = head.bones.length * 3, each = names.length + 16, H = each * 2, px = new Float32Array(W * H * 4), row = { m: 0, f: each };   // (sixteen more: a turn of a bicycle's pedals)
      const n2 = new DataView(extra).getUint32(0, true), more = { head: JSON.parse(new TextDecoder().decode(new Uint8Array(extra, 4, n2))), base: 4 + n2, buf: extra };
      for (const s of ['m', 'f']) {
        px.set(new Float32Array(raw, base + head.sexes[s].at, W * names.length * 4), row[s] * W * 4);
        px.set(new Float32Array(extra, more.base + more.head.ride[s], W * 16 * 4), (row[s] + names.length) * W * 4);
      }
      const bones = new THREE.DataTexture(px, W, H, THREE.RGBAFormat, THREE.FloatType);
      bones.minFilter = bones.magFilter = THREE.NearestFilter; bones.needsUpdate = true;
      data = { head, buf: raw, base, more, each, ride: names.length - names.indexOf('walk00'), bones, pose: Object.fromEntries(names.map((k, i) => [k, i])), color, normal };
      return true;
    } catch (e) { console.info('detailed figures not loaded; the plain ones stay', e); return false; }
  })();
}

// ---- shapes
const shapes = new Map();
function shape(piece, lod) {
  const key = piece + '|' + lod, hit = shapes.get(key); if (hit) return hit;
  const d = data, L = d.head.pieces[piece][lod], at = (o) => d.base + o, P = new Uint16Array(d.buf, at(L.pos), L.v * 3), pos = new Float32Array(L.v * 3);
  for (let i = 0; i < pos.length; i++) pos[i] = P[i] / 65535 * 16 - 8;
  const b3 = new Uint8Array(d.buf, at(L.bone), L.v * 3), w3 = new Uint8Array(d.buf, at(L.wgt), L.v * 3), reg = new Uint8Array(d.buf, at(L.reg), L.v), ao = new Uint8Array(d.buf, at(L.ao), L.v), bone = new Uint8Array(L.v * 4), wgt = new Uint8Array(L.v * 4);
  for (let i = 0; i < L.v; i++) { for (let k = 0; k < 3; k++) { bone[i * 4 + k] = b3[i * 3 + k]; wgt[i * 4 + k] = w3[i * 3 + k]; } bone[i * 4 + 3] = reg[i]; wgt[i * 4 + 3] = ao[i]; }
  const N = new Int8Array(d.buf, at(L.nrm), L.v * 3), nrm = new Int8Array(L.v * 4);
  for (let i = 0; i < L.v; i++) for (let k = 0; k < 3; k++) nrm[i * 4 + k] = N[i * 3 + k];
  // (the pictures are not flipped: an ImageBitmap cannot be; so v runs down)
  const U = new Uint16Array(d.buf, at(L.uv), L.v * 2), uv = new Uint16Array(L.v * 2);
  for (let i = 0; i < L.v; i++) { uv[i * 2] = U[i * 2]; uv[i * 2 + 1] = 65535 - U[i * 2 + 1]; }
  const s = { position: new THREE.BufferAttribute(pos, 3), normal: new THREE.BufferAttribute(nrm, 4, true), uv: new THREE.BufferAttribute(uv, 2, true), aBone: new THREE.BufferAttribute(bone, 4), aWgt: new THREE.BufferAttribute(wgt, 4, true), index: new THREE.BufferAttribute(new Uint16Array(d.buf.slice(at(L.idx), at(L.idx) + L.t * 6)), 1) };
  shapes.set(key, s);
  return s;
}

// ---- drawing
const uT = { value: 0 };
let mats = null;
function vertexHead() {
  const d = data, id = (k) => d.pose[k], jm = d.head.sexes.m.joints, jf = d.head.sexes.f.joints, f = (x) => x.toFixed(4);
  return `
uniform highp sampler2D uBones; uniform float uT;
attribute vec4 aBone, aWgt, iPose; attribute vec3 iGait;
vec4 hA, hB, hC;
void row(float r, float k) {
  if (k <= 0.001) return;
  for (int i = 0; i < 3; i++) {
    float w = aWgt[i] * k; if (w <= 0.0) continue; int x = int(aBone[i] + 0.5) * 3, y = int(r + 0.5);
    hA += w * texelFetch(uBones, ivec2(x, y), 0); hB += w * texelFetch(uBones, ivec2(x + 1, y), 0); hC += w * texelFetch(uBones, ivec2(x + 2, y), 0);
  }
}
// the three rows of this vertex's matrix; the head is turned in the resting figure first
void human(inout vec3 p, inout vec3 n) {
  hA = hB = hC = vec4(0.0);
  float fl = mod(iPose.z, 8.0), base = floor(iPose.z / 8.0), sd = iPose.w, s2 = fract(sd * 7.31 + 0.27), s3 = fract(sd * 13.7 + 0.61), reg = aBone.w;
  vec3 J = base < 0.5 ? vec3(${f(jm.head[1])}, ${f(jm.head[2])}, ${f(jm.hat[0])}) : vec3(${f(jf.head[1])}, ${f(jf.head[2])}, ${f(jf.hat[0])});
  // (hair goes up under a hat)
  if (reg > ${HAIR - 0.5} && reg < ${HAIR + 0.5} && mod(fl, 2.0) > 0.5) { float over = max(smoothstep(-0.03, 0.10, p.y - J.z + 0.12 * (0.1 - p.z)), smoothstep(0.12, 0.2, p.z) * smoothstep(-0.32, -0.2, p.y - J.z)); vec3 c = vec3(0.0, J.z - 0.05, ${f(jm.hat[1])}); p = mix(p, c + (p - c) * vec3(0.80, 0.72, 0.80), over); }
  float hw = 0.0; for (int i = 0; i < 3; i++) { float b = aBone[i]; hw += b > 3.5 && b < 4.5 ? aWgt[i] : b > 2.5 && b < 3.5 ? aWgt[i] * 0.4 : 0.0; }
  float yaw = 0.34 * (s2 - 0.5) + 0.22 * sin(uT * (0.23 + 0.2 * s2) + sd * 6.2831853), nod = 0.05 + 0.10 * (s3 - 0.3) + 0.03 * sin(uT * 0.9 + s3 * 20.0) * (1.0 - iGait.y);
  if (hw > 0.0) {
    float a = yaw * hw, c = cos(a), s = sin(a), b = nod * hw, cb = cos(b), sb = sin(b); vec3 q = p - vec3(0.0, J.x, J.y);
    q.yz = vec2(cb * q.y - sb * q.z, sb * q.y + cb * q.z); n.yz = vec2(cb * n.y - sb * n.z, sb * n.y + cb * n.z);
    q.xz = vec2(c * q.x + s * q.z, c * q.z - s * q.x); n.xz = vec2(c * n.x + s * n.z, c * n.z - s * n.x); p = q + vec3(0.0, J.x, J.y);
  }
  // walking (iGait: how far through a stride, 1; ${d.ride} on: through a turn of the pedals), or one of two
  // poses, shifted between (iGait.z below nothing: quickly, a clap or a cheer, by fits)
  float o = base * ${d.each}.0, w = iGait.y, fr = fract(iGait.x) * 16.0, a0 = floor(fr), a1 = mod(a0 + 1.0, 16.0), k = fr - a0;
  float kAB = iPose.y == iPose.x ? 0.0 : iGait.z < -0.5 ? smoothstep(-0.5, 0.5, sin(-iGait.z * (0.9 + 0.2 * sd) * uT + sd * 40.0)) * smoothstep(-0.3, 0.1, sin(0.5 * uT + sd * 17.0)) : smoothstep(0.35, 0.8, sin(0.42 * uT + sd * 6.2831853));
  if (w > 0.5) o += iGait.z;
  row(o + ${id('walk00')}.0 + a0, w * (1.0 - k)); row(o + ${id('walk00')}.0 + a1, w * k);
  row(o + iPose.x, (1.0 - w) * (1.0 - kAB)); row(o + iPose.y, (1.0 - w) * kAB);
  if (reg > ${CUP - 0.5} && reg < ${CUP + 0.5}) { hA = hB = hC = vec4(0.0); }
  n = vec3(dot(hA.xyz, n), dot(hB.xyz, n), dot(hC.xyz, n)); vec4 v = vec4(p, 1.0); p = vec3(dot(hA, v), dot(hB, v), dot(hC, v));
  float up = clamp((p.y + 2.93) / 5.0, 0.0, 1.0) * (1.0 - w); p.x += up * 0.05 * sin(uT * (0.5 + 0.4 * sd) + sd * 6.2831853);
}
`;
}
function materials() {
  if (mats) return mats;
  const d = data, vh = vertexHead(), uni = (sh) => { sh.uniforms.uBones = { value: d.bones }; sh.uniforms.uT = uT; };
  const look = new THREE.MeshStandardMaterial({ roughness: 1, metalness: 0, map: d.color, normalMap: d.normal, side: THREE.DoubleSide, alphaTest: 0.42, normalScale: new THREE.Vector2(0.9, 0.9) });
  look.onBeforeCompile = (sh) => {
    uni(sh);
    sh.vertexShader = sh.vertexShader
      .replace('#include <common>', '#include <common>\nattribute vec3 iA, iB, iC;\nvarying vec4 vTint; varying vec4 vHu;\n' + vh)
      .replace('#include <beginnormal_vertex>', `
        vec3 hp = position, objectNormal = normal; float reg = aBone.w, fl0 = mod(iPose.z, 8.0), sd0 = iPose.w;
        human(hp, objectNormal);
        // the palette's light skins are screen colours, brighter than any skin is: down to what skin sends back, a little warmer
        float sl = dot(iB, vec3(0.2126, 0.7152, 0.0722)); vec3 skin = iB * mix(vec3(1.0), vec3(0.74, 0.69, 0.65), smoothstep(0.10, 0.50, sl)) * mix(1.5, 1.0, smoothstep(0.05, 0.22, sl));   // (and the darkest up: in shade they lost their features)
        // (the pictures are stored at half strength, so a tint is doubled)
        float early = floor(fl0 / 4.0), sh1 = fract(sd0 * 31.7);
        vec3 shoe = early > 0.5 ? mix(vec3(0.030, 0.018, 0.012), vec3(0.11, 0.045, 0.02), sh1) : sh1 < 0.42 ? vec3(0.55, 0.55, 0.53) : sh1 < 0.66 ? vec3(0.035) : sh1 < 0.86 ? vec3(0.16, 0.17, 0.19) : vec3(0.09, 0.05, 0.03);
        vTint = reg < 0.5 ? vec4(iA * 2.0, 0.93) : reg < 1.5 ? vec4(skin * 2.0, 0.56) : reg < 2.5 ? vec4(iA * 2.0, 0.9) : reg < 3.5 ? vec4(iC * 2.0, 0.92) : reg < 4.5 ? vec4(iA * 2.0, 0.5) : reg < 5.5 ? vec4(vec3(1.0), 0.6) : reg < 6.5 ? vec4(1.0) : reg < 7.5 ? vec4(shoe * 2.0, 0.5) : vec4(vec3(0.05, 0.05, 0.07), 0.6);
        vHu = vec4(aWgt.w, reg, 0.0, 0.0);`)
      .replace('#include <begin_vertex>', 'vec3 transformed = hp;');
    sh.fragmentShader = sh.fragmentShader
      .replace('#include <common>', '#include <common>\nvarying vec4 vTint; varying vec4 vHu;')
      .replace('#include <map_fragment>', `vec4 tx = texture2D(map, vMapUv); diffuseColor = vec4(tx.rgb * vTint.rgb, vHu.y > ${HAIR - 0.5} && vHu.y < ${HAIR + 0.5} ? tx.a : 1.0);`)
      .replace('#include <roughnessmap_fragment>', 'float roughnessFactor = vTint.w;')
      // (hair is shaded as one rounded mass from either side; skin and hair have no cloth folds)
      .replace('#include <normal_fragment_maps>', `if (vHu.y > ${HAIR - 0.5} && vHu.y < ${HAIR + 0.5}) normal = normalize(vNormal); else if (vHu.y < 0.5 || (vHu.y > 1.5 && vHu.y < 3.5)) {\n#include <normal_fragment_maps>\n}`)
      // how much sky the spot sees past the rest of the figure: under the chin, the arms, a hat's brim
      // (a little more from round about than from the sky alone: a sunlit walk lights a face from below)
      .replace('#include <aomap_fragment>', '#include <aomap_fragment>\nfloat hAo = clamp(vHu.x * 1.12, 0.0, 1.0); reflectedLight.indirectDiffuse *= mix(0.18, 1.0, hAo) * (vHu.y > 0.5 && vHu.y < 1.5 ? 1.6 : 1.15); reflectedLight.indirectSpecular *= hAo; reflectedLight.directDiffuse *= mix(0.62, 1.0, hAo);');
  };
  look.customProgramCacheKey = () => 'gt-human-2';
  const depth = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking, side: THREE.DoubleSide });
  depth.onBeforeCompile = (sh) => { uni(sh); sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\n' + vh).replace('#include <begin_vertex>', 'vec3 transformed = position, hn = vec3(0.0, 1.0, 0.0); human(transformed, hn);'); };
  depth.customProgramCacheKey = () => 'gt-human-depth-2';
  // a rucksack, its pocket and straps: worn, so placed with its bearer (metres)
  const bag = new THREE.MeshStandardMaterial({ roughness: 0.9 });
  // the soft dark under each one, where no shadow map shows it (a phone's comes twice a second)
  const blob = new THREE.MeshBasicMaterial({ color: 0x000000, transparent: true, depthWrite: false, opacity: 0.5, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -8 });
  blob.onBeforeCompile = (sh) => {
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec2 vQ;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvQ = position.xz;');
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec2 vQ;').replace('#include <map_fragment>', 'float q2 = dot(vQ, vQ); diffuseColor.a *= exp(-q2 * 3.5) * (1.0 - smoothstep(0.7, 1.0, q2));');
  };
  blob.customProgramCacheKey = () => 'gt-human-blob-1';
  return (mats = { look, depth, bag, blob });
}
function bagGeometry() {
  // a rounded box: a sphere's points pushed out to a box's faces
  const round = (w, h, d, x, y, z, e) => {
    const g = new THREE.SphereGeometry(1, 14, 10), p = g.attributes.position, s = (v) => Math.sign(v) * Math.pow(Math.abs(v), e);
    for (let i = 0; i < p.count; i++) p.setXYZ(i, x + s(p.getX(i)) * w / 2, y + s(p.getY(i)) * h / 2, z + s(p.getZ(i)) * d / 2);
    g.computeVertexNormals(); return g;
  };
  const parts = [round(0.29, 0.43, 0.17, 0, 1.22, -0.215, 0.45), round(0.22, 0.19, 0.07, 0, 1.12, -0.305, 0.5)];
  const pos = [], nrm = [], idx = [];
  for (const g of parts) { const b = pos.length / 3; pos.push(...g.attributes.position.array); nrm.push(...g.attributes.normal.array); for (const i of g.index.array) idx.push(i + b); }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(nrm, 3)); g.setIndex(idx);
  return g;
}

// ---- who is who
const fr = (x) => x - Math.floor(x), rnd = (h, k) => fr(Math.sin(h * 127.1 + k * 311.7) * 43758.5453), lum = (c, o = 0) => 0.2126 * c[o] + 0.7152 * c[o + 1] + 0.0722 * c[o + 2];
const HATS = { straw: [0.62, 0.50, 0.28], felt: [[0.20, 0.20, 0.21], [0.14, 0.08, 0.045], [0.05, 0.05, 0.055]] };
const HAIRS = [[0.045, 0.028, 0.016], [0.012, 0.011, 0.01], [0.16, 0.09, 0.04], [0.42, 0.30, 0.13]];
// The share of women among those about since 1970, by rule: it follows Georgia Tech's enrolment in
// outline only (few in 1970, a fifth by the mid 1980s, over a third today); a look, not a count.
const women = (y) => y < 1985 ? 0.04 + 0.14 * (y - 1970) / 15 : y < 2000 ? 0.18 + 0.1 * (y - 1985) / 15 : Math.min(0.4, 0.28 + 0.12 * (y - 2000) / 24);
/** One of people.js's walkers in detailed clothes: the same colours, the cut by the year. */
export function dress(w, y) {
  const h = w.h, a = rnd(h, 1), b = rnd(h, 2), c = rnd(h, 3), d = rnd(h, 4), fig = w.fig, tone = lum(w.skin);
  const woman = fig.dress || (y >= 1970 && a < women(y)), sex = woman ? 'f' : 'm';
  let body, cloth = w.top, pants = w.bot, hat = null, hatC = HATS.felt[0];
  if (fig.dress) body = b < 0.6 ? 'fSkirt' : 'fDay';
  else if (woman) body = b < 0.5 ? 'fTee' : b < 0.82 && y >= 1974 ? 'fShorts' : 'fBig';
  else if (y < 1946) body = fig.tie ? 'mSuit' : 'mShirt';
  else if (y < 1970) body = fig.tie || b < 0.8 ? 'mShirt' : 'mTee';
  else body = b < 0.46 ? 'mTee' : b < 0.7 && y >= 1974 ? 'mShorts' : b < 0.86 ? 'mShirt' : 'mBig';
  if (body === 'mSuit') { cloth = [w.top[0] * 0.55, w.top[1] * 0.55, w.top[2] * 0.55]; pants = [w.bot[0] * 0.55, w.bot[1] * 0.55, w.bot[2] * 0.55]; }   // (the palette was lightened for the plain figure's flat light)
  if (body === 'fDay') cloth = pants = w.bot;
  if (fig.hat) { hat = d < 0.35 ? 'boater' : 'fedora'; hatC = d < 0.35 ? HATS.straw : HATS.felt[Math.floor(c * 2.99)]; }
  else if (y >= 1978 && d < 0.13) { hat = 'cap'; hatC = d < 0.05 ? [0.45, 0.36, 0.14] : d < 0.09 ? [0.01, 0.03, 0.09] : [0.6, 0.6, 0.58]; }
  let head;
  if (sex === 'm') head = tone < 0.2 ? (c < 0.55 || y < 1966 ? 'm3' : 'm4') : body === 'mBig' && c < 0.5 ? 'm6' : c < 0.32 ? 'm0' : c < 0.6 ? 'm1' : c < 0.76 ? 'm2' : c < 0.88 || y < 1960 ? 'm5' : 'm6';
  else if (tone < 0.2) head = c < 0.6 || y < 1964 ? 'f2' : 'f6';
  else head = hat ? (c < 0.5 ? 'f5' : 'f3') : y < 1970 ? (c < 0.7 ? 'f1' : 'f4') : c < 0.42 ? 'f0' : c < 0.62 ? 'f1' : c < 0.8 ? 'f3' : 'f5';
  const hair = tone < 0.2 ? HAIRS[1] : HAIRS[d < 0.45 ? 0 : d < 0.68 ? 1 : d < 0.87 ? 2 : 3];
  return { sex, body, head, hat, early: y < 1966, cloth, skin: w.skin, pants, hatC, hair, bag: !!fig.bag, h };
}
export const peopleData = () => data;
export const POSES = { stand: [['stand', 'stand'], ['pockets', 'pockets'], ['foldarms', 'foldarms'], ['stand', 'pockets'], ['stand', 'foldarms']], sit: [['lap', 'lap2'], ['lean', 'lean'], ['legover', 'legover'], ['chin', 'lean'], ['lap', 'lap']] };

// ---- the pools: one instanced mesh a piece and level of detail, filled afresh each frame
const nothing = () => {};
export class Pools {
  constructor(parent, shadow) { this.parent = parent; this.shadow = shadow; this.pools = new Map(); }
  pool(key, piece, lod, cap, old) {
    const g = new THREE.BufferGeometry(), s = shape(piece, lod), mk = (n) => { const x = new THREE.InstancedBufferAttribute(new Float32Array(cap * n), n); x.setUsage(THREE.DynamicDrawUsage); return x; };
    for (const k of ['position', 'normal', 'uv', 'aBone', 'aWgt']) g.setAttribute(k, s[k]);
    g.setIndex(s.index);
    for (const [k, n] of [['iA', 3], ['iB', 3], ['iC', 3], ['iPose', 4], ['iGait', 3]]) g.setAttribute(k, mk(n));
    const m = materials(), mesh = new THREE.InstancedMesh(g, m.look, cap);
    mesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage); mesh.customDepthMaterial = m.depth;
    mesh.castShadow = this.shadow; mesh.receiveShadow = true; mesh.frustumCulled = false; mesh.raycast = nothing; mesh.name = 'human'; mesh.matrixAutoUpdate = false;
    const p = { mesh, cap, n: 0, g };
    if (old) {
      for (const k of ['iA', 'iB', 'iC', 'iPose', 'iGait']) g.attributes[k].array.set(old.g.attributes[k].array);
      mesh.instanceMatrix.array.set(old.mesh.instanceMatrix.array); p.n = old.n;
      // (the shape's own buffers stay, for the pools that share them)
      this.parent.remove(old.mesh); old.mesh.dispose(); for (const k of ['position', 'normal', 'uv', 'aBone', 'aWgt']) old.g.deleteAttribute(k); old.g.setIndex(null); old.g.dispose();
    }
    this.parent.add(mesh); this.pools.set(key, p);
    return p;
  }
  begin() { for (const p of this.pools.values()) p.n = 0; }
  put(piece, lod, m, A, w, pose, gait) {
    const key = piece + '|' + lod; let p = this.pools.get(key);
    if (!p) p = this.pool(key, piece, lod, 8); else if (p.n >= p.cap) p = this.pool(key, piece, lod, p.cap * 2, p);
    const j = p.n++, a = p.g.attributes;
    p.mesh.instanceMatrix.array.set(m, j * 16);
    a.iA.array.set(A, j * 3); a.iB.array.set(w.skin, j * 3); a.iC.array.set(w.pants, j * 3); a.iPose.array.set(pose, j * 4); a.iGait.array.set(gait, j * 3);
  }
  end() {
    for (const p of this.pools.values()) {
      p.mesh.count = p.n; p.mesh.visible = p.n > 0;
      if (!p.n) continue;
      const up = (a) => { a.clearUpdateRanges(); a.addUpdateRange(0, p.n * a.itemSize); a.needsUpdate = true; };
      up(p.mesh.instanceMatrix); for (const k of ['iA', 'iB', 'iC', 'iPose', 'iGait']) up(p.g.attributes[k]);
    }
  }
}

// ---- bicycles (metres; the crank, saddle and grips where gen_people.py's riders expect them)
const PEDAL = 4.6, WHEEL = 0.34;                  // (metres to a turn of the pedals, the wheel's radius)
const LEANT = new THREE.Matrix4().makeTranslation(0, 1.05, -0.08).multiply(new THREE.Matrix4().makeRotationX(0.6)).multiply(new THREE.Matrix4().makeTranslation(0, -0.95, 0));
const PAINT = [0x9c1f1c, 0x15325c, 0x1c1d20, 0xc9ccd0, 0x2c6e6a, 0xb3a369, 0x5a6068];
function parts(list) {
  const pos = [], nrm = [], col = [], idx = [];
  for (const [g, c] of list) {
    const b = pos.length / 3; for (const v of g.attributes.position.array) pos.push(v); for (const v of g.attributes.normal.array) nrm.push(v);
    for (let i = 0; i < g.attributes.position.count; i++) col.push(...c); for (const i of g.index.array) idx.push(i + b);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(nrm, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); g.setIndex(idx);
  return g;
}
function bicycle() {
  const Y = new THREE.Vector3(0, 1, 0), P = [1, 1, 1], K = [0.025, 0.025, 0.028], S = [0.5, 0.5, 0.52];
  const tube = (a, b, r, n = 7) => { const A = new THREE.Vector3(...a), d = new THREE.Vector3(...b).sub(A), L = d.length(); return new THREE.CylinderGeometry(r, r, L, n).applyQuaternion(new THREE.Quaternion().setFromUnitVectors(Y, d.normalize())).translate((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2); };
  const bb = [0, 0.29, 0.16], top = [0, 0.80, -0.035], hd = [0, 0.885, 0.445], hl = [0, 0.75, 0.49], F = [];
  F.push([tube(bb, top, 0.016), P], [tube([0, 0.78, -0.03], [0, 0.865, 0.45], 0.015), P], [tube(bb, hl, 0.019), P], [tube(hl, hd, 0.02), P]);
  for (const x of [-0.055, 0.055]) F.push([tube([x * 0.7, 0.29, 0.13], [x, WHEEL, -0.36], 0.009, 5), P], [tube([x * 0.3, 0.79, -0.035], [x, WHEEL, -0.36], 0.008, 5), P], [tube([x * 0.8, 0.735, 0.495], [x, WHEEL, 0.64], 0.012, 6), P]);
  F.push([tube([-0.05, 0.735, 0.495], [0.05, 0.735, 0.495], 0.016), P], [tube(top, [0, 0.935, -0.08], 0.013), S], [tube(hd, [0, 0.99, 0.42], 0.014), S], [tube([0, 0.985, 0.42], [0, 1.03, 0.49], 0.015), S], [tube([-0.3, 1.03, 0.49], [0.3, 1.03, 0.49], 0.012), S]);
  for (const x of [-1, 1]) F.push([tube([x * 0.2, 1.03, 0.49], [x * 0.31, 1.03, 0.49], 0.017), K], [tube([x * 0.19, 1.02, 0.52], [x * 0.27, 0.99, 0.55], 0.005, 4), S]);
  const sad = new THREE.SphereGeometry(1, 12, 8), p = sad.attributes.position;
  for (let i = 0; i < p.count; i++) { const z = p.getZ(i); p.setXYZ(i, p.getX(i) * (z < 0 ? 0.075 : 0.075 - 0.055 * Math.min(1, z * 1.4)), 0.945 + p.getY(i) * 0.024, -0.09 + z * 0.135); }
  sad.computeVertexNormals(); F.push([sad, K]);
  const W = [[new THREE.TorusGeometry(WHEEL - 0.014, 0.014, 6, 32).rotateY(Math.PI / 2), K], [new THREE.TorusGeometry(WHEEL - 0.032, 0.009, 5, 32).rotateY(Math.PI / 2), S], [new THREE.CylinderGeometry(0.018, 0.018, 0.09, 8).rotateZ(Math.PI / 2), S]];
  for (let i = 0; i < 18; i++) { const a = i / 18 * Math.PI * 2, t = a + (i % 2 ? 0.35 : -0.35); W.push([tube([(i % 4 < 2 ? 1 : -1) * 0.03, Math.cos(t) * 0.018, Math.sin(t) * 0.018], [0, Math.cos(a) * (WHEEL - 0.035), Math.sin(a) * (WHEEL - 0.035)], 0.0014, 3), S]); }
  // (the crank at rest: the left foot's straight up, as the riders' first pose has it)
  const C = [[new THREE.TorusGeometry(0.088, 0.006, 4, 24).rotateY(Math.PI / 2).translate(-0.045, 0, 0), S]];
  for (const s of [1, -1]) C.push([tube([s * 0.06, 0, 0], [s * 0.075, s * 0.17, 0], 0.011, 6), S], [tube([s * 0.08, s * 0.17, 0], [s * 0.16, s * 0.17, 0], 0.017, 6), K]);
  for (let i = 0; i < 5; i++) { const a = i / 5 * Math.PI * 2; C.push([tube([-0.045, 0, 0], [-0.045, Math.cos(a) * 0.085, Math.sin(a) * 0.085], 0.006, 4), S]); }
  return [parts(F), parts(W), parts(C)];
}
class Bikes {
  constructor(group, n, shadow) { Object.assign(this, { group, length: n, shadow }); this.b = new THREE.Matrix4(); this.r = new THREE.Matrix4(); this.c = new THREE.Color(); }
  make() {
    const mt = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.35, metalness: 0.35 }), n = this.length;
    this.m = bicycle().map((g, i) => { const m = new THREE.InstancedMesh(g, mt, i === 1 ? n * 2 : n); m.frustumCulled = false; m.raycast = nothing; m.matrixAutoUpdate = false; m.name = 'human'; m.castShadow = this.shadow; m.receiveShadow = true; this.group.add(m); return m; });
    this.m[0].setColorAt(0, this.c.set(0xffffff));
  }
  set(i, px, py, pz, fx, fz, dist, turn, h) {
    if (!this.m) this.make();
    const [F, W, C] = this.m, b = this.b.set(fz, 0, fx, px, 0, 1, 0, py, -fx, 0, fz, pz, 0, 0, 0, 1), r = this.r, roll = dist / WHEEL % (Math.PI * 2);
    F.setMatrixAt(i, b); F.setColorAt(i, this.c.set(PAINT[Math.floor(rnd(h, 11) * PAINT.length)]));
    [-0.36, 0.64].forEach((z, k) => W.setMatrixAt(i * 2 + k, r.makeRotationX(roll).setPosition(0, WHEEL, z).premultiply(b)));
    C.setMatrixAt(i, r.makeRotationX(turn * Math.PI * 2).setPosition(0, 0.29, 0.16).premultiply(b));
  }
  end(n) { this.m?.forEach((m, i) => { m.count = i === 1 ? n * 2 : n; m.visible = n > 0; m.instanceMatrix.needsUpdate = true; if (m.instanceColor) m.instanceColor.needsUpdate = true; }); }
}

/** The people near the camera. `folk`: people.js's walkers (place(i, t, out) says where one is). */
export class Humans {
  constructor(folk, { radius, cap, close, shadow, small }) {
    Object.assign(this, { folk, radius, cap, close, small });
    this.group = new THREE.Group(); this.group.name = 'humans';
    this.pools = new Pools(this.group, shadow);
    this.near = []; this.count = 0; this.m = new Float32Array(16);
  }
  get ready() { return !!data; }
  // t: people.js's clock; eye: the camera; folk.uHum is set to how far from it the plain figures give way
  update(t, year, eye) {
    const F = this.folk;
    uT.value = t % 10000;
    const near = this.near; near.length = 0;
    F.nearby(eye, this.radius, year, near);
    if (near.length && !data) { loadHumans(this.small); F.uHum.value = 0; return; }
    if (!data) return;
    let R = this.radius;
    const o = this.o ??= { x: 0, y: 0, z: 0, fx: 0, fz: 1, d: 0 }, at = [];
    for (const i of near) {
      F.place(i, t, o);
      const d = Math.hypot(o.x - eye.x, o.y - eye.y, o.z - eye.z);
      if (d < R) at.push([d, i, o.x, o.y, o.z, o.fx, o.fz, o.d]);
    }
    if (at.length > this.cap) { at.sort((a, b) => a[0] - b[0]); R = at[this.cap][0]; at.length = this.cap; }
    F.uHum.value = R;
    this.count = at.length;
    if (!at.length && !this.shown) return;
    this.shown = at.length;
    this.pools.begin();
    let bags = 0, bikes = 0; const x = this.extra(), M = this.m;
    at.forEach(([d, i, px, py, pz, fx, fz, dist], j) => {
      const k = F.kind(i), P = this.person(i, year), lod = d < this.close ? 0 : 1, sit = k === 4, ride = k === 5;
      const s = FT * (P.sex === 'f' ? 0.985 : 1.0) * (0.95 + 0.1 * rnd(P.h, 7)) * (ride ? 1 / (0.95 + 0.1 * rnd(P.h, 7)) / (P.sex === 'f' ? 0.985 : 1) : 1), y = py + (sit ? 0.43 : 2.93 * s);
      M.set([fz * s, 0, -fx * s, 0, 0, s, 0, 0, fx * s, 0, fz * s, 0, px, y, pz, 1]);
      const set = POSES[sit ? 'sit' : 'stand'], [a, b] = set[Math.floor(rnd(P.h, 5) * set.length)];
      const pose = [data.pose[a], data.pose[b], (P.hat ? 1 : 0) + (P.early ? 4 : 0) + (P.sex === 'f' ? 8 : 0), rnd(P.h, 9)];
      const gait = ride ? [fr(dist / PEDAL + P.h), 1, data.ride] : [fr(dist / (STRIDE * s) + P.h), k === 1 ? 1 : 0, 0];
      // (the reduced shapes lost their calves where the leg is bare: those keep the full one)
      this.pools.put('body.' + P.body, BARE.has(P.body) ? 0 : lod, M, P.cloth, P, pose, gait);
      this.pools.put('head.' + P.head, lod, M, P.hair, P, pose, gait);
      if (P.hat) this.pools.put(`hat.${P.sex}.${P.hat}`, lod, M, P.hatC, P, pose, gait);
      const g = s / FT;
      if (ride && bikes < x.bikes.length) x.bikes.set(bikes++, px, py, pz, fx, fz, dist, gait[0], P.h);
      if (ride && P.bag) {
        // (on a back bent forward over the bars)
        x.m.set(fz, 0, fx, px, 0, 1, 0, py, -fx, 0, fz, pz, 0, 0, 0, 1).multiply(LEANT);
        x.bag.setMatrixAt(bags, x.m); x.bag.setColorAt(bags++, x.c.setRGB(P.pants[0] * 0.6 + 0.01, P.pants[1] * 0.6 + 0.01, P.pants[2] * 0.6 + 0.01));
      } else if (P.bag && !sit) {
        // (it rises and falls with the step)
        const bob = k === 1 ? -0.017 * Math.cos(4 * Math.PI * gait[0]) - 0.026 : 0;
        const back = P.sex === 'f' ? 0.085 : 0.055;   // (against the back: hers is slighter)
        x.m.set(fz * g, 0, fx * g, px + fx * back, 0, g, 0, py + bob, -fx * g, 0, fz * g, pz + fz * back, 0, 0, 0, 1);
        x.bag.setMatrixAt(bags, x.m); x.bag.setColorAt(bags++, x.c.setRGB(P.pants[0] * 0.6 + 0.01, P.pants[1] * 0.6 + 0.01, P.pants[2] * 0.6 + 0.01));
      }
      x.m.set(0.42, 0, 0, px, 0, 1, 0, py + 0.015, 0, 0, 0.42, pz, 0, 0, 0, 1); x.blob.setMatrixAt(j, x.m);
    });
    this.pools.end(); x.bikes.end(bikes);
    x.bag.count = bags; x.bag.visible = bags > 0; x.blob.count = at.length; x.blob.visible = at.length > 0;
    x.bag.instanceMatrix.needsUpdate = x.blob.instanceMatrix.needsUpdate = true; if (x.bag.instanceColor) x.bag.instanceColor.needsUpdate = true;
  }
  person(i, year) {
    // (the cut of the clothes goes by the decade, so that a walker does not change with every year)
    const y = Math.floor(year / 5) * 5, C = this.who ??= new Map(), hit = C.get(i);
    if (hit && hit.y === y) return hit.p;
    const p = dress(this.folk.person(i), y);
    if (C.size > 600) C.clear();
    C.set(i, { y, p });
    return p;
  }
  extra() {
    if (this.x) return this.x;
    const m = materials(), bag = new THREE.InstancedMesh(bagGeometry(), m.bag, this.cap), blob = new THREE.InstancedMesh(new THREE.CircleGeometry(1, 16).rotateX(-Math.PI / 2), m.blob, this.cap);
    bag.setColorAt(0, new THREE.Color(1, 1, 1));
    bag.castShadow = this.pools.shadow; bag.receiveShadow = true;
    for (const o of [bag, blob]) { o.frustumCulled = false; o.raycast = nothing; o.matrixAutoUpdate = false; o.name = 'human'; this.group.add(o); }
    blob.renderOrder = 2;
    return (this.x = { bag, blob, bikes: new Bikes(this.group, this.small ? 8 : 24, this.pools.shadow), m: new THREE.Matrix4(), c: new THREE.Color() });
  }
}
