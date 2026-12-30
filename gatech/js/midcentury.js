// The outside of Grant Field, 1939 to 1985: the two steel walkways, the ends and edges of the upper decks, the press gallery
// of 1947, the pool's front with its scoreboard, the boards of 1958 and 1982, the drive's gate. Sources, sizes and what is not
// known: evidence/grant-field/concourse.md. x, z are the site's; heights are over the field; ground(x, z) is the terrain's.
import * as THREE from 'three';
import { finish } from './grantFinish.js';
import { board } from './concourse.js';

const paint = finish(new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.72 }), false, 0.3, false);
const cast = finish(new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.92 }), false, 0.42);      // (concrete: the marks of its boards)
const wire = new THREE.MeshStandardMaterial({ color: 0xaeb4b2, roughness: 0.6, transparent: true, opacity: 0.2, depthWrite: false, side: THREE.DoubleSide });
const BLUE = 0xa9b5b9, PALE = 0xcfccc1, STONE = 0xbab5a8, DARK = 0x24272a, IRON = 0x2a2d30, STUCCO = 0xd9d4c5, GREEN = 0x24382c, RED = 0xa5352a;

class Kit {
  constructor() { this.by = new Map(); this.up = new THREE.Vector3(0, 1, 0); }
  add(g, tone, mat = paint) {
    g = g.index ? g.toNonIndexed() : g; const n = g.attributes.position.count, c = new THREE.Color(tone), a = new Float32Array(n * 3);
    for (let i = 0; i < n; i++) { a[i * 3] = c.r; a[i * 3 + 1] = c.g; a[i * 3 + 2] = c.b; }
    g.setAttribute('color', new THREE.BufferAttribute(a, 3)); if (!this.by.has(mat)) this.by.set(mat, []); this.by.get(mat).push(g); return this;
  }
  box(x, y, z, w, h, d, tone, mat, yaw = 0) { const g = new THREE.BoxGeometry(w, h, d); if (yaw) g.rotateY(yaw); return this.add(g.translate(x, y, z), tone, mat); }
  // a member between two points, its width level
  bar(a, b, w, h, tone, mat) {
    const A = new THREE.Vector3(...a), D = new THREE.Vector3(...b).sub(A), g = new THREE.BoxGeometry(w, h, D.length()), z = D.clone().normalize();
    const x = Math.abs(z.y) > 0.999 ? new THREE.Vector3(1, 0, 0) : new THREE.Vector3().crossVectors(this.up, z).normalize(), y = new THREE.Vector3().crossVectors(z, x);
    g.applyMatrix4(new THREE.Matrix4().makeBasis(x, y, z).setPosition(A.addScaledVector(D, 0.5))); return this.add(g, tone, mat);
  }
  // an outline in (x, y), `t` thick from z
  plate(pts, z, t, tone, mat, holes = []) {
    const s = new THREE.Shape(pts.map((p) => new THREE.Vector2(...p))); for (const h of holes) s.holes.push(new THREE.Path(h.map((p) => new THREE.Vector2(...p))));
    return this.add(new THREE.ExtrudeGeometry(s, { depth: t, bevelEnabled: false }).translate(0, 0, z), tone, mat);
  }
  quad(a, b, c, d, tone, mat) { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute([...a, ...b, ...c, ...a, ...c, ...d], 3)); g.computeVertexNormals(); return this.add(g, tone, mat); }
  group(name, ox = 0, oz = 0) {
    const out = new THREE.Group(); out.name = name; out.position.set(-ox, 0, -oz);
    for (const [mat, list] of this.by) {
      const g = new THREE.BufferGeometry(), n = list.reduce((q, p) => q + p.attributes.position.count, 0);
      for (const k of ['position', 'normal', 'color']) { const a = new Float32Array(n * 3); let w = 0; for (const p of list) { a.set(p.attributes[k].array, w); w += p.attributes[k].array.length; } g.setAttribute(k, new THREE.BufferAttribute(a, 3)); }
      const m = new THREE.Mesh(g, mat); m.name = name; m.castShadow = mat !== wire; m.receiveShadow = true; out.add(m);
    }
    return out;
  }
}

// ---- the steel walkways: a floor between two edge beams, pipe rails with mesh, braced bents under it
// path: [x, z, height of the floor, width]; bents: how far along (m) they stand
function walkway(k, path, bents, ground, tone = BLUE) {
  const n = path.length, side = path.map((p, i) => {
    const a = path[Math.max(0, i - 1)], b = path[Math.min(n - 1, i + 1)], u = (q, r) => { const l = Math.hypot(r[0] - q[0], r[1] - q[1]) || 1; return [(r[0] - q[0]) / l, (r[1] - q[1]) / l]; };
    const t0 = i ? u(a, p) : u(p, b), t1 = i < n - 1 ? u(p, b) : t0, m = [t0[0] + t1[0], t0[1] + t1[1]], l = Math.hypot(...m), t = [m[0] / l, m[1] / l], w = p[3] / 2 / Math.max(0.6, t[0] * t0[0] + t[1] * t0[1]);
    return [-1, 1].map((s) => [p[0] - t[1] * w * s, p[1] + t[0] * w * s]);
  });
  const P = (i, s, y) => [side[i][s][0], path[i][2] + y, side[i][s][1]];
  let run = 0; const at = [];
  for (let i = 0; i < n - 1; i++) {
    const L = Math.hypot(path[i + 1][0] - path[i][0], path[i + 1][1] - path[i][1]);
    k.quad(P(i, 0, 0), P(i, 1, 0), P(i + 1, 1, 0), P(i + 1, 0, 0), 0x9b9a93); k.quad(P(i, 0, -0.12), P(i + 1, 0, -0.12), P(i + 1, 1, -0.12), P(i, 1, -0.12), 0x5d6365);
    const step = Math.max(1, Math.round(L / 2.2));
    for (const s of [0, 1]) {
      k.bar(P(i, s, -0.16), P(i + 1, s, -0.16), 0.1, 0.5, tone); k.bar(P(i, s, 0.06), P(i + 1, s, 0.06), 0.2, 0.05, tone);       // the edge beam and its flange
      k.bar(P(i, s, 1.12), P(i + 1, s, 1.12), 0.06, 0.06, tone); k.bar(P(i, s, 0.6), P(i + 1, s, 0.6), 0.045, 0.045, tone);
      k.quad(P(i, s, 0.08), P(i + 1, s, 0.08), P(i + 1, s, 1.1), P(i, s, 1.1), 0xffffff, wire);
      for (let j = 0; j < step + (i === n - 2 ? 1 : 0); j++) { const f = j / step, a = P(i, s, 0), b = P(i + 1, s, 0); k.box(a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f + 0.55, a[2] + (b[2] - a[2]) * f, 0.055, 1.15, 0.055, tone); }
    }
    for (let j = 0; j < step; j++) { const f = (j + 0.5) / step, m = (s) => [0, 1, 2].map((q) => P(i, s, -0.3)[q] + (P(i + 1, s, -0.3)[q] - P(i, s, -0.3)[q]) * f); k.bar(m(0), m(1), 0.09, 0.26, 0x7f8a8e); }   // floor beams
    for (const b of bents) if (b >= run && b < run + L) { const f = (b - run) / L, q = (s) => [0, 1, 2].map((c) => P(i, s, 0)[c] + (P(i + 1, s, 0)[c] - P(i, s, 0)[c]) * f); at.push([q(0), q(1)]); }
    run += L;
  }
  const feet = at.map((b) => b.map((q) => [q[0], ground(q[0], q[2]), q[2]])), H = (b, f, u) => [b[0], f[1] + (b[1] - 0.4 - f[1]) * u, b[2]];
  const cross = (a, fa, b, fb, u0, u1) => { k.bar(H(a, fa, u0), H(b, fb, u1), 0.07, 0.07, tone); k.bar(H(a, fa, u1), H(b, fb, u0), 0.07, 0.07, tone); };
  at.forEach((b, i) => {
    for (const s of [0, 1]) { k.bar([b[s][0], feet[i][s][1] - 0.3, b[s][2]], H(b[s], feet[i][s], 1), 0.24, 0.24, tone); k.box(b[s][0], feet[i][s][1] + 0.05, b[s][2], 0.6, 0.35, 0.6, STONE, cast); }
    k.bar(H(b[0], feet[i][0], 1), H(b[1], feet[i][1], 1), 0.16, 0.34, tone); k.bar(H(b[0], feet[i][0], 0.5), H(b[1], feet[i][1], 0.5), 0.13, 0.13, tone);
    cross(b[0], feet[i][0], b[1], feet[i][1], 0.5, 1); cross(b[0], feet[i][0], b[1], feet[i][1], 0.02, 0.5);
  });
  return { bents: at, feet, H, cross };
}

// From the east deck's north corner west over the passage by the north stand, then north. The dark slot in its last
// 14 m is seen from the air (published 1977); that a stair goes down in it is placed. short: the first leg alone, as in
// autumn 1981, when a new building stands where the second ran
export function walkNE({ p, ox, oz, ground }) {
  const k = new Kit();
  if (p.short) { walkway(k, [[231.6, -51, 12.5, 5], [226, -51.4, 11.9, 5], [221, -51.2, 11.4, 5.2], [216.8, -51.2, 11.3, 5.4]], [3, 12], ground); return k.group('North-east walkway', ox, oz); }
  walkway(k, [[231.6, -51, 12.5, 5], [226, -51.4, 11.9, 5], [221, -51.2, 11.4, 5.2], [218.3, -54.2, 11.3, 5.6], [218.3, -88, 11.1, 5.6]], [3, 12, 24, 34, 45], ground);
  // round the slot: a strip each side and one across its end
  walkway(k, [[216.4, -88, 11.1, 1.8], [216.4, -102.5, 11.1, 1.8]], [13], ground); walkway(k, [[220.3, -88, 11.1, 1.6], [220.3, -102.5, 11.1, 1.6]], [13], ground);
  const g0 = ground(218.4, -101), n = 34, z = (i) => -88.2 - i * 0.37, y = (i) => 11.1 - (11.1 - g0) * i / n;
  for (let i = 1; i < n; i++) k.box(218.4, y(i), z(i), 1.9, 0.05, 0.3, 0x8d918f);
  for (const s of [-0.98, 0.98]) { k.bar([218.4 + s, 10.9, z(0)], [218.4 + s, g0, z(n)], 0.07, 0.3, BLUE); k.bar([218.4 + s, 12, z(0)], [218.4 + s, g0 + 1, z(n)], 0.05, 0.05, BLUE); for (let i = 0; i <= n; i += 5) k.box(218.4 + s, y(i) + 0.5, z(i), 0.05, 1, 0.05, BLUE); }
  return k.group('North-east walkway', ox, oz);
}

// From the east deck's south end round outside the curve, down a hairpin by the east tower
export function walkSE({ ox, oz, ground }) {
  const k = new Kit(), g = ground(244.4, 112);
  walkway(k, [[236.5, 79, 13.1, 5], [241.5, 84.5, 12.9, 5], [245.2, 95, 12.4, 5], [247.2, 104, 12, 5], [245, 113.5, 11.1, 4.8], [240.6, 122, 10.2, 4.2], [235.4, 130, 9.4, 3.6], [232.4, 133.6, 9.1, 3.4], [232.6, 136.4, 9, 3.4],
    [235, 137.6, 8.9, 3.4], [237.6, 135.6, 8.7, 3.4], [240, 129.4, 8.2, 3], [243, 121, 7.3, 3], [245.6, 112.5, Math.max(g, 5.6) + 0.2, 3]], [6, 16, 26, 36, 46, 55, 62, 71], ground, PALE);
  return k.group('South-east walkway', ox, oz);
}

// ---- the upper decks' edges
// west, 1967: panels of cast concrete down both ends and along the back, floors' ends between the columns, as on the print of 28 August 1967
export function deckWest({ ox, oz, S }) {
  const k = new Kit(), xb = Math.min(...S.backLine.map((q) => q[0])) + ox, top = S.rim;
  const panels = (z, t) => {
    const F = [107.45, 23.55], R = [xb - 0.1, 33.75], n = 11, at = (f, d) => [F[0] + (R[0] - F[0]) * f, F[1] + (R[1] - F[1]) * f - d];
    for (let i = 0; i < n; i++) { const a = (i + 0.012) / n, b = (i + 0.988) / n; k.plate([at(a, 2.1), at(a, 0), at(b, 0), at(b, 2.1)], z, t, i % 3 ? PALE : 0xc6c3b8, cast); }
    for (const p of [[[100.2, 20.4], [91.2, 20.4], [91.2, 22.5], [95.7, 22.5], [95.7, 27.5], [100.2, 25.2]], [[105.9, 16.6], [101.4, 17.1], [101.4, 19.5], [105.9, 18]], [[100.5, 16.6], [91.4, 16.6], [91.4, 19.4], [100.5, 19.4]],
      ...(z < 0 ? [[[90.5, 16.3], [86, 16.3], [86, 18.7], [90.5, 18.7]]] : []), [[100.8, 11.7], [96.3, 11.7], [96.3, 14.3], [100.8, 14.3]], [[96, 11.4], [91.5, 11.4], [91.5, 12.4], [96, 12.4]]]) k.plate(p, z, t, STONE, cast);
  };
  panels(-51.45, 0.3); panels(84.65, 0.3);
  const n = 56, w = 135.9 / n;
  for (let i = 0; i < n; i++) k.box(xb - 0.12, top - 1.05, -51.2 + (i + 0.5) * w, 0.2, 2.1, w - 0.03, i % 4 ? PALE : 0xc6c3b8, cast);
  k.box(xb + 0.02, top - 2.4, 16.75, 0.12, 0.7, 135.7, DARK);
  return k.group('West deck panels', ox, oz);
}
// east, 1962: ribbed metal along the front, a pale band along the back over the dark underside, raking bands at the ends
export function deckEast({ ox, oz, S }) {
  const k = new Kit(), xb = Math.max(...S.backLine.map((q) => q[0])) + ox, top = S.rim, z0 = -48.5, z1 = 78.5, L = z1 - z0, m = (z0 + z1) / 2;
  k.box(230.8, 10.75, m, 0.1, 1.25, L + 0.2, 0xbfc1bb);
  for (let i = 0; i <= 212; i++) k.box(230.72, 10.75, z0 + i * L / 212, 0.09, 1.25, 0.16, 0xd2d3cc);
  k.box(230.76, 11.4, m, 0.22, 0.07, L + 0.3, PALE); k.box(230.76, 10.1, m, 0.22, 0.07, L + 0.3, 0x9da09c);
  k.box(230.74, 9.25, m, 0.05, 1.6, L, 0x2b2e2f);                                                          // (the underside in shade)
  k.box(xb + 0.1, top - 0.65, m, 0.16, 1.3, L + 0.3, PALE, cast); k.box(xb + 0.02, top - 2.2, m, 0.12, 1.8, L, DARK);
  for (let z = z0; z <= z1 + 0.1; z += 4.885) k.box(xb + 0.19, top - 0.65, z, 0.04, 1.3, 0.12, 0xb3b0a6);
  for (const z of [z0 - 0.25, z1 + 0.05]) k.plate([[230.7, 10.2], [230.7, 11.35], [xb + 0.18, top], [xb + 0.18, top - 1.1]], z, 0.2, PALE, cast);
  return k.group('East deck edges', ox, oz);
}

// ---- the press gallery of 1947: a thin roof drawn out to an edge, a balcony like a hull, piers with gaps under it
// (len along x, +z away from the field; y 0 its floor's underside)
export const piers47 = (len) => { const n = Math.round(len / 5.2); return Array.from({ length: n + 1 }, (_, j) => [(len - 0.6) * (j / n - 0.5), 3.6, 0.5, 0.7]); };   // (those that stand on the rows: along, back, wide, deep)
export function gallery47(len, h, d) {
  const k = new Kit(), S = STONE, side = (pts, x, t, tone) => { const g = new THREE.ExtrudeGeometry(new THREE.Shape(pts.map((p) => new THREE.Vector2(...p))), { depth: t, bevelEnabled: false }); g.rotateY(-Math.PI / 2).translate(x + t, 0, 0); k.add(g, tone, cast); };
  const hull = [[-0.35, 1.12], [-0.3, 0.75], [0.7, -0.2], [2.4, -0.75], [d, -0.75], [d, 0.12], [0.75, 0.12], [-0.12, 1.12]];
  side(hull, -len / 2, len, S);
  side([[-1.1, h + 0.02], [3, h - 0.35], [d - 2.8, h - 0.8], [d, h - 0.8], [d, h + 0.16], [-1.1, h + 0.16]], -len / 2 - 0.2, len + 0.4, S);
  side([[d - 0.25, 0], [d + 0.25, h], [d, h], [d - 0.5, 0]], -len / 2, len, 0xa9a498);
  k.box(0, h / 2 - 0.4, d - 3, len - 0.3, h - 0.9, 0.12, 0x3b3a37);                                       // (the room's front, in shade)
  for (const s of [-1, 1]) side([[d - 2.9, 0.1], [d - 2.9, h - 0.7], [d, h - 0.1], [d, 0.1]], s * (len / 2 - 0.15) - 0.15, 0.3, S);
  const n = Math.round(len / 5.2);
  for (let j = 0; j <= n; j++) {
    const x = (len - 0.6) * (j / n - 0.5);
    side([[2, 0.1], [3.2, h - 0.4], [d - 2.9, h - 0.8], [d - 2.9, 0.1]], x - 0.08, 0.16, 0xc9c4b6);       // partitions
    k.box(x, -1.7, 3.6, 0.5, 2, 0.7, S, cast); k.box(x, -1.7, d - 0.9, 0.5, 2.2, 0.8, S, cast);             // piers on the top rows and on the walk
    if (j < n) k.box(x + len / n / 2, h - 0.6, 2.6, 1.5, 0.08, 0.25, 0xfff5da);
  }
  k.box(0, 0.86, 0.35, len - 0.4, 0.06, 0.5, 0x78503b);                                                     // the writing shelf
  for (const y of [0.55, 1.05]) k.box(0, h + 0.16 + y, -0.9, len, 0.05, 0.05, PALE);
  for (let j = 0; j <= n * 2; j++) k.box((len - 0.1) * (j / (n * 2) - 0.5), h + 0.68, -0.9, 0.05, 1.05, 0.05, PALE);
  return k.group('Press gallery of 1947');
}
// its upper deck of 1956: a platform and an open frame of pipe
export function platform56(len, h, d) {
  const k = new Kit(), n = Math.round(len / 3.2);
  k.box(0, 0, d / 2, len, 0.22, d, STONE, cast);
  for (const z of [0.1, d - 0.1]) {
    for (let j = 0; j <= n; j++) k.box((len - 0.1) * (j / n - 0.5), h / 2, z, 0.08, h, 0.08, PALE);
    for (const y of [0.55, 1.05, h]) k.box(0, y, z, len, 0.06, 0.06, PALE);
  }
  for (let j = 0; j <= n; j++) k.box((len - 0.1) * (j / n - 0.5), h, d / 2, 0.06, 0.06, d, PALE);
  return k.group('Upper press platform');
}
// the press box of 1967: a thin white roof, a dark band of glass, a thin sill
export function slim67(len, h, d) {
  const k = new Kit(), n = Math.round(len / 1.9);
  k.box(0, h - 0.1, d / 2 - 0.35, len + 0.6, 0.2, d + 1, 0xe2e0d8); k.box(0, 0.22, d / 2, len, 0.44, d, 0xe2e0d8);
  k.box(0, h / 2 + 0.1, d / 2 + 0.12, len - 0.3, h - 0.55, d - 0.5, 0x1c2529);
  for (let j = 0; j <= n; j++) k.box((len - 0.36) * (j / n - 0.5), h / 2 + 0.1, 0.34, 0.06, h - 0.6, 0.08, 0x8a8f8f);
  return k.group('Press box of 1967');
}

// ---- lettered faces
const say = (c, s, x, y, h, colour, w) => { c.save(); c.translate(x, y); c.font = '700 10px Arial, Helvetica, sans-serif'; c.textAlign = 'center'; c.fillStyle = colour; const kx = w ? w / c.measureText(s).width : h / 7.16; c.scale(kx, h / 7.16); c.fillText(s, 0, 3.58); c.restore(); };
function face(w, h, px, draw) {
  if (typeof document === 'undefined') return new THREE.Mesh(new THREE.PlaneGeometry(w, h), paint);
  const cv = document.createElement('canvas'); cv.width = Math.round(w * px); cv.height = Math.round(h * px);
  const c = cv.getContext('2d'); c.scale(px, px); draw(c);
  const map = new THREE.CanvasTexture(cv); map.colorSpace = THREE.SRGBColorSpace; map.anisotropy = 8;
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshStandardMaterial({ map, roughness: 0.7, alphaTest: 0.5 })); m.receiveShadow = true; return m;
}
// a lamp window, its lamps out (as on the photographs taken between games)
const lamps = (c, x, y, w, h) => { c.fillStyle = '#0d1210'; c.fillRect(x, y, w, h); c.fillStyle = '#39423d'; for (let i = 0.07; i < w; i += 0.13) for (let j = 0.07; j < h; j += 0.13) c.fillRect(x + i - 0.02, y + j - 0.02, 0.04, 0.04); };

// The boards of 1958 (south) and 1966 (north): a stepped green board on lattice legs. Lettering white, yellow by 1979. The
// advertiser's panel is left plain
export function board58({ p, S }) {
  const g = new THREE.Group(), k = new Kit(), W = p.w, H = p.h, u = W / 11.5, v = H / 5, leg = p.leg ?? 3.2;
  for (const [x, y, w, h] of [[-3.6, 2.35, 4.3, 3], [3.8, 2.35, 3.9, 3], [0.15, 2.95, 4.7, 4.1], [0.35, 0.5, 7, 1]]) k.box(x * u, y * v, -0.2, w * u, h * v, 0.36, GREEN);
  for (const x of [-4.6, -1.6, 1.9, 4.9]) {
    const a = [x * u, -leg, -0.5], b = [x * u, 1.2, -0.5], c = [x * u, -leg, -2.1], e = [x * u, 1.2, -1.1];
    k.bar(a, b, 0.09, 0.09, 0x8d9493); k.bar(c, e, 0.09, 0.09, 0x8d9493); for (let i = 0; i < 4; i++) { const q = (A, B, t) => A.map((n, j) => n + (B[j] - n) * t); k.bar(q(a, b, i / 4), q(c, e, (i + 1) / 4), 0.05, 0.05, 0x8d9493); k.bar(q(a, b, i / 4), q(c, e, i / 4), 0.05, 0.05, 0x8d9493); }
  }
  for (const y of [-leg * 0.75, -leg * 0.3]) k.box(0.15 * u, y, -0.5, 9.6 * u, 0.07, 0.07, 0x8d9493);
  for (const [a, b] of [[-4.6, -1.6], [-1.6, 1.9], [1.9, 4.9]]) { k.bar([a * u, -leg, -0.5], [b * u, 0.4, -0.5], 0.05, 0.05, 0x8d9493); k.bar([b * u, -leg, -0.5], [a * u, 0.4, -0.5], 0.05, 0.05, 0x8d9493); }
  for (const x of [-5, -2.4, 3.2, 5.2]) k.bar([x * u, (Math.abs(x) > 3 ? 3.85 : 5) * v, 0], [x * u, (Math.abs(x) > 3 ? 4.1 : 5.2) * v, 0.8], 0.05, 0.05, IRON);
  g.add(k.group('Scoreboard'));
  const f = face(W, H, 44, (c) => {
    c.scale(u, v); const L = p.ink || '#e9e6da', X = (x) => x + 5.75, Y = (y) => 5 - y;
    c.fillStyle = '#24382c'; for (const [x, y, w, h] of [[-3.6, 2.35, 4.3, 3], [3.8, 2.35, 3.9, 3], [0.15, 2.95, 4.7, 4.1], [0.35, 0.5, 7, 1]]) c.fillRect(X(x - w / 2), Y(y + h / 2), w, h);
    c.fillStyle = '#ddd9cd'; c.fillRect(X(-1.65), Y(4.8), 3.7, 1.42); c.fillStyle = '#a5352a'; c.fillRect(X(-1.55), Y(4.7), 3.5, 1.22);
    c.fillStyle = '#ddd9cd'; c.fillRect(X(-1.75), Y(3.1), 4, 1.25); c.fillStyle = '#1b2a21'; c.fillRect(X(-1.67), Y(3.02), 3.84, 1.09);
    for (const x of [-1.2, -0.4, 0.75, 1.5]) lamps(c, X(x) - 0.25, Y(2.9), 0.56, 0.85);
    say(c, 'GA TECH', X(-3.95), Y(3.45), 0.42, L, 2.4); say(c, 'VISITOR', X(-3.95), Y(2.05), 0.42, L, 2.4); say(c, 'DOWN', X(4), Y(3.35), 0.42, L, 1.5); say(c, 'YDS TO GO', X(4), Y(1.95), 0.42, L, 2.9);
    for (const y of [2.98, 1.58]) { for (const x of [-4.3, -3.75]) lamps(c, X(x), Y(y), 0.45, 0.55); lamps(c, X(3.8), Y(y - 0.1), 0.45, 0.55); }
    say(c, 'QTR', X(-0.1), Y(1.35), 0.42, L, 1); lamps(c, X(0.8), Y(1.62), 0.42, 0.55);
    say(c, 'BALL ON', X(-1.85), Y(0.5), 0.42, L, 2.2); lamps(c, X(-0.4), Y(0.78), 0.42, 0.55); lamps(c, X(0.12), Y(0.78), 0.42, 0.55); say(c, 'YD. LINE', X(2.3), Y(0.5), 0.42, L, 2.3);
  }); f.position.set(0, H / 2, 0.02); g.add(f);
  g.position.y = p.y0 ?? S.top + p.up; return g;
}

// The board of 1982: a white panel, the dark lamp board, a red panel, a play clock at its right, loudspeakers on top
export function board82({ p, S }) {
  // (sizes in the board's own metres, u to the viewer's right: the photograph of October 1985 through its camera)
  const g = new THREE.Group(), k = new Kit(), W = p.w, H = p.h, s = W / 18.6, GREY = 0x8b8f8e, POST = 0xdcd9cf;   // (s: the panels' sizes are shares of 18.6)
  k.box(0, H / 2, -0.35, W, H, 0.7, 0x2b2e30); k.box(-7.65 * s, H / 2, 0.05, 3.2 * s, H - 0.12, 0.16, 0xe6e3da); k.box(-0.15 * s, H / 2, 0.05, 11.7 * s, H - 0.12, 0.16, 0x33383a); k.box(7.55 * s, H / 2, 0.05, 3.5 * s, H - 0.12, 0.16, RED);
  k.box(-0.4 * s, H + 0.12, 0, 15 * s, 0.2, 0.34, 0xd9d8d0);                                                                       // the lamps' trough
  k.box(0, H + 1.45, -0.5, 2.8, 2.5, 0.9, GREY); k.box(0, H + 4.5, -0.5, 3.7, 2.7, 0.9, 0xa3a6a3);
  for (let i = -1; i <= 1; i++) for (const y of [3.75, 5.2]) k.box(i * 1.2, H + y, 0, 1.0, 1.15, 0.1, i || y > 5 ? 0x5c605f : DARK);
  for (const e of [-1, 1]) { const h = new THREE.CylinderGeometry(0.62, 0.2, 0.9, 12); h.rotateX(Math.PI / 2); h.translate(e * 2.35, H + 4.6, -0.1); k.add(h, 0xa3a6a3); k.bar([e * 2.6, H, -0.7], [e * 2.6, H + 5.9, -0.7], 0.12, 0.12, 0x4c5050); }
  k.box(0, H + 5.9, -0.7, 5.3, 0.12, 0.12, 0x4c5050); k.box(0, H + 2.85, -0.75, 5.3, 0.1, 0.1, 0x4c5050);
  for (const u of [-7.9, -2.3, 2.3, 7.7]) { const x = u * s; k.bar([x, -p.up, 0], [x, 0.3, 0], 0.17, 0.17, POST); k.bar([x, -p.up + 0.5, -1.5], [x, 0.2, -0.6], 0.1, 0.1, GREY); }
  k.box(W / 2 + 0.85, 0.35, -0.1, 1.5, 1, 0.3, 0x15181a); g.add(k.group('Scoreboard'));
  const D = 11.5 * s, f = face(D, H - 0.3, 44, (c) => {
    c.scale(D / 9.7, (H - 0.3) / 5.24);
    const h = 5.24, L = '#e6e3da', A = '#d9a640'; c.fillStyle = '#1a1f21'; c.fillRect(0, 0, 9.7, h); c.strokeStyle = L; c.lineWidth = 0.05; c.strokeRect(0.1, 0.1, 9.5, h - 0.2);
    lamps(c, 0.35, 0.3, 9, 1.65);
    say(c, 'GA TECH', 1.6, 2.35, 0.36, A, 1.9); say(c, 'VISITOR', 8.1, 2.35, 0.36, A, 1.9);
    for (const x of [0.6, 7.1]) { c.strokeRect(x, 2.7, 2, 0.9); lamps(c, x + 0.12, 2.8, 1.76, 0.7); }
    c.strokeRect(3.3, 2.1, 3.1, 0.95); lamps(c, 3.45, 2.22, 2.8, 0.7);
    say(c, 'TIME OUTS LEFT', 1.75, 3.98, 0.28, L, 2.2); say(c, 'TIME OUTS LEFT', 7.95, 3.98, 0.28, L, 2.2); lamps(c, 3, 3.8, 0.3, 0.38); lamps(c, 6.4, 3.8, 0.3, 0.38);
    [['DOWN', 1.4, 0.9, 0.5], ['TO GO', 3.7, 0.9, 2.45], ['BALL ON', 5.7, 1.2, 6.45], ['QTR', 8.3, 0.65, 8.8]].forEach(([s, x, w, l]) => { say(c, s, x, 4.65, 0.32, L, w); lamps(c, l, 4.45, 0.36, 0.42); });
  }); f.position.set(-0.15 * s, H / 2, 0.15); g.add(f);
  g.position.y = p.y0 ?? S.top + p.up; return g;
}

// ---- the pool's front (built 1939): five tall windows of small panes set back in a plain wall; lower strips with small windows.
// Read on the print of 2 October 1948 through its camera; the camera is loose here (to about 4 m), so the widths are fitted to
// the building's own ends and parapet
export function poolFront({ ox, oz }) {
  const k = new Kit(), z = -65.48, T = 0.42, holes = [[167.2, 170.8], [172, 175.4], [176.8, 180], [181.4, 184.8], [186, 189.4]], rect = (a, b, c, d) => [[a, b], [c, b], [c, d], [a, d]];
  const lights = (x0, x1, y0, y1, sx, sy) => {
    k.box((x0 + x1) / 2, (y0 + y1) / 2, z + 0.03, x1 - x0, y1 - y0, 0.04, 0x26343a);
    const nx = Math.round((x1 - x0) / sx), ny = Math.round((y1 - y0) / sy);
    for (let i = 1; i < nx; i++) k.box(x0 + (x1 - x0) * i / nx, (y0 + y1) / 2, z + 0.08, i % 4 ? 0.035 : 0.08, y1 - y0, 0.06, 0xb9b6aa);
    for (let i = 1; i < ny; i++) k.box((x0 + x1) / 2, y0 + (y1 - y0) * i / ny, z + 0.08, x1 - x0, i % 4 ? 0.035 : 0.08, 0.06, 0xb9b6aa);
    k.box((x0 + x1) / 2, y0 - 0.06, z + T, x1 - x0 + 0.2, 0.14, 0.3, 0xc9c5b7, cast);
  };
  k.plate(rect(161.7, -0.6, 194, 12.05), z, T, STUCCO, cast, holes.map(([a, b]) => rect(a, 1.15, b, 7.95).reverse()));
  for (const [a, b] of holes) lights(a, b, 1.15, 7.95, 0.3, 0.42);
  k.box(177.85, 12.1, z + T / 2, 32.5, 0.16, T + 0.16, 0xcdc8ba, cast); k.box(177.85, 8.72, z + T + 0.03, 32.3, 0.1, 0.1, 0xcdc8ba, cast); k.box(177.85, 0.25, z + T + 0.04, 32.3, 0.5, 0.12, 0xb8b3a6, cast);
  for (const [a, b, w0, w1] of [[154.8, 161.7, 158.9, 160.3], [194, 198.7, 195.2, 196.4]]) {
    k.plate(rect(a, -0.6, b, 8.55), z, T - 0.12, STUCCO, cast, [rect(w0, 1.9, w1, 4.4).reverse(), rect(w0, 5.6, w1, 7.2).reverse()]); lights(w0, w1, 1.9, 4.4, 0.35, 0.42); lights(w0, w1, 5.6, 7.2, 0.35, 0.42);
    k.box((a + b) / 2, 8.6, z + 0.2, b - a, 0.16, 0.5, 0xcdc8ba, cast);
  }
  for (const x of [169.3, 173.9, 178.5, 183.2, 187.8]) k.box(x, 0.32, z + T + 0.09, 0.55, 0.22, 0.05, DARK);
  k.box(162.7, 6, z + T + 0.08, 0.14, 12, 0.14, 0x8c8a80);                                                     // the downpipe
  return k.group('Pool front', ox, oz);
}
// its scoreboard, 1947-56: names and score at the left, a panel above the parapet, downs at the right. The panel: a drink maker's white script across its top
// (only its band is drawn; red as that maker's boards were, the pictures being black and white), under it a clock's dial with one hand
export function poolBoard({ p, ox, oz }) {
  const g = new THREE.Group(), k = new Kit(), z = -65.02;
  if (p.first) {
    // (the same wall square-on, about 1940, its window bays the ruler and its parapet the level: a tall clock panel through the parapet, names and score left of it, downs right, four horns; the panel's colour is not known)
    k.box(178.5, 11.05, z, 4, 4.2, 0.24, 0x9c978b); k.box(178.5, 10.95, z + 0.14, 0.24, 1.5, 0.05, PALE);
    for (let i = 0; i < 12; i++) { const a = i * Math.PI / 6; k.box(178.5 + Math.sin(a) * 1.1, 10.4 + Math.cos(a) * 1.1, z + 0.14, 0.17, 0.2, 0.04, PALE); }
    for (const y of [11, 9.75]) k.box(169.35, y, z, 4.1, 0.7, 0.12, IRON);
    for (let i = 0; i < 4; i++) k.box(172.27 + i * 1.07, 10.45, z, 0.93, 2, 0.12, IRON);
    for (const [x, y, w] of [[184.65, 11, 0.6], [189.5, 11, 0.95], [186.3, 9.75, 1.1], [187.8, 9.75, 0.95], [189.5, 9.75, 0.95]]) k.box(x, y, z, w, 0.7, 0.12, IRON);
    for (const x of [173.3, 175.3, 181.5, 183.7]) { const h = new THREE.CylinderGeometry(0.34, 0.1, 0.7, 12); h.rotateX(Math.PI / 2); h.translate(x, 12.45, z); k.add(h, IRON); k.box(x, 12.2, z - 0.25, 0.06, 0.5, 0.06, IRON); }
    g.add(k.group('Gymnasium scoreboard'));
    for (const [t, x, y, w] of [['DOWN', 182.4, 11, 2.75], ['YDS TO GO', 187.1, 11, 2.8], ['PENALTY', 183.15, 9.75, 4.2]]) { const b = board(t, w, 0.7); b.position.set(x, y, z); g.add(b); }
    g.position.set(-ox, 0, -oz); return g;
  }
  k.box(178.6, 10.6, z, 4.7, 4.1, 0.24, 0x74261f); k.box(178.6, 11.85, z + 0.13, 3.5, 0.34, 0.04, PALE);
  { const d = new THREE.CylinderGeometry(1.2, 1.2, 0.06, 36); d.rotateX(Math.PI / 2); d.translate(178.6, 9.95, z + 0.14); k.add(d, PALE); k.bar([178.6, 9.95, z + 0.19], [179.2, 10.7, z + 0.19], 0.1, 0.03, IRON); }
  k.box(178.6, 6.9, z + 0.1, 5.2, 2.3, 0.14, 0xd9d5c8); k.box(178.6, 6.9, z + 0.16, 4.95, 2.05, 0.1, IRON);
  for (let i = 0; i < 4; i++) k.box(172.45 + i * 1.06, 10, z, 0.96, 2.1, 0.12, IRON);
  for (const [x, y, w, h] of [[185, 10.5, 0.55, 0.75], [189.6, 10.5, 0.7, 0.75], [186, 9.15, 0.8, 0.8], [187.4, 9.15, 0.7, 0.8], [188.8, 9.15, 0.7, 0.8]]) k.box(x, y, z, w, h, 0.12, IRON);
  g.add(k.group('Pool scoreboard'));
  for (const [t, x, y, w] of [['GA. TECH', 169.1, 10.55, 4.1], ['VISITORS', 169.1, 9.35, 4.1], ['DOWN', 182.8, 10.5, 2.9], ['YARDS', 187.4, 10.5, 2.7], ['PENALTY', 183.1, 9.15, 4]]) { const b = board(t, w, 0.78); b.position.set(x, y, z); g.add(b); }
  g.position.set(-ox, 0, -oz); return g;
}

// ---- the drive at Third Street, 5 December 1966: two open leaves of iron pickets on posts, kerbs, and the stepped wall of
// concrete blocks from the Athletic Association's building to the hairpin
export function driveGate({ ox, oz, ground }) {
  const k = new Kit(), z = -126;
  for (const [x, s] of [[93.6, 1], [101.2, -1]]) {
    const y = ground(x, z); k.box(x, y + 1.1, z, 0.16, 2.4, 0.16, IRON);
    const e = [x + s * 0.5, z + 2.9], n = 17;
    for (let i = 0; i <= n; i++) { const f = i / n; k.box(x + (e[0] - x) * f, y + 1.2, z + (e[1] - z) * f, 0.035, 2, 0.035, 0x6d7270); }
    for (const q of [0.3, 0.55, 1.95, 2.15]) k.bar([x, y + q, z], [e[0], y + q, e[1]], 0.05, 0.05, 0x6d7270);
  }
  for (const x of [104.4, 107.4]) k.box(x, ground(x, z) + 0.8, z, 0.18, 1.9, 0.18, 0x767770);
  const a = [109, -106], b = [107.2, -72], n = 17, L = Math.hypot(b[0] - a[0], b[1] - a[1]), yaw = Math.atan2(b[0] - a[0], b[1] - a[1]);
  for (let i = 0; i < n; i++) {
    const f = (i + 0.5) / n, x = a[0] + (b[0] - a[0]) * f, q = a[1] + (b[1] - a[1]) * f, g0 = ground(x, q), top = g0 + 3.4;
    k.box(x, (g0 - 0.4 + top) / 2, q, 0.24, top - g0 + 0.4, L / n, 0xa29f95, cast, yaw); k.box(x, top + 0.06, q, 0.34, 0.12, L / n, 0xb3b0a6, cast, yaw);
    for (let y = g0 + 0.4; y < top; y += 0.6) k.box(x, y, q, 0.255, 0.025, L / n, 0x807d74, paint, yaw);          // every third course's joint
  }
  return k.group('Drive gate and block wall', ox, oz);
}

// ---- Techwood Drive: GATE boards out from the piers over the pavement, plank fences in the arches (1966, 1968)
export function techwoodBoards({ p, ox, oz, ground, S }) {
  const g = new THREE.Group(), k = new Kit(), x = Math.max(...S.backLine.map((q) => q[0])) + ox + 0.5, zs = 79.5;
  for (const [t, i] of p.gates) {
    const z = zs - i * 4.82, y = ground(x + 1, z) + 4.4, b = board(t, 2, 0.72); b.position.set(x + 1.15, y, z); g.add(b);
    k.box(x + 1.1, y + 0.42, z, 2.2, 0.05, 0.05, IRON); k.bar([x, y + 1.1, z], [x + 1.9, y + 0.44, z], 0.025, 0.025, IRON);
  }
  for (let i = p.fence[0]; i <= p.fence[1]; i++) {
    const z = zs - (i + 0.5) * 4.82, y = Math.max(...[0, 1, 2, 3, 4, 5, 6].map((q) => ground(x - 0.5 + q, z)));       // (the arches' feet: concourse.js)
    for (let j = 0; j < 12; j++) k.box(x - 0.24, y + 0.45, z - 1.7 + j * 0.31, 0.05, 3 + (j % 3) * 0.02, 0.29, j % 2 ? 0x6e685d : 0x777166);
    k.box(x - 0.2, y + 2, z, 0.1, 0.14, 3.7, 0xcfcabd);
  }
  g.add(k.group('Techwood gate fences')); g.position.set(-ox, 0, -oz); return g;
}

// ---- round the grass: section numbers on the fence (at its nearest point to where they were read), plank benches inside it
const nearest = (ring, x, z) => {
  let best = null, d = Infinity;
  ring.forEach((a, i) => { const b = ring[(i + 1) % ring.length], u = [b[0] - a[0], b[1] - a[1]], f = Math.min(1, Math.max(0, ((x - a[0]) * u[0] + (z - a[1]) * u[1]) / (u[0] ** 2 + u[1] ** 2 || 1))), q = [a[0] + u[0] * f, a[1] + u[1] * f], e = Math.hypot(q[0] - x, q[1] - z); if (e < d) { d = e; best = q; } });
  return best;
};
// The stand's side of the south wall in October 1985: a dark board under each tower's gable with the doorway below it shut, section
// numbers on dark squares, a thin dark rail at the wall's foot. at: number, x, height; the wall runs round (182.11, 6.04) at 130.2 m
export function wall85({ p, ox, oz }) {
  const g = new THREE.Group(), k = new Kit(), R = 130.13, on = (x, r = R) => { const a = Math.asin((x - 182.11) / r); return [x, 6.04 + Math.cos(a) * r, Math.PI + a]; };
  for (const [t, x, y] of p.at) { const b = board(t, 0.95, 0.92), [u, v, a] = on(x); b.position.set(u, y, v); b.rotation.y = a; g.add(b); }
  for (const [x, w] of p.towers) { k.box(x, 15.75, 131.6, 3.3, 2.35, 0.14, 0x1d2022); k.box(x, 15.75, 131.52, 3.15, 2.2, 0.03, 0x25292b); k.box(x + w, 13.2, 131.66, 2.5, 2.7, 0.1, 0xb9bab2, cast); for (const s of [-1, 1]) k.box(x + w + s * 1.27, 13.2, 131.6, 0.08, 2.7, 0.12, 0x6f726d); }
  for (let x = 153.6; x < 209.2; x += 2.75) { const a = on(x), b = on(Math.min(209.6, x + 2.75)); k.bar([a[0], 12.55, a[1]], [b[0], 12.55, b[1]], 0.09, 0.16, 0x3a3d3c); }
  g.add(k.group('South wall in 1985')); g.position.set(-ox, 0, -oz); return g;
}

// The wall before the west stand's rows, on the same photograph. high, low: the middles of its openings along z
export function westWall85({ p, ox, oz }) {
  const k = new Kit(), [z0, z1] = p.z, x = p.x + 0.02, H = 1.8, SAGE = 0x8d967e, face = x + 0.09;
  k.box(x, H / 2, (z0 + z1) / 2, 0.18, H, z1 - z0, SAGE, cast); k.box(x, H + 0.02, (z0 + z1) / 2, 0.24, 0.05, z1 - z0, 0x99a08b, cast);
  k.box(face + 0.06, 0.09, (z0 + z1) / 2, 0.13, 0.2, z1 - z0, 0xa08d64, cast);
  for (const [list, y] of [[p.high, 1.59], [p.low, 1.0]]) for (const z of list) { k.box(face + 0.004, y, z, 0.02, 0.34, 0.8, 0x15170f); k.box(face + 0.02, y - 0.19, z, 0.05, 0.04, 0.9, 0x99a08b, cast); }
  return k.group('West wall in 1985', ox, oz);
}

export function fenceBoards({ p, ox, oz, ring }) {
  const g = new THREE.Group(), k = new Kit();
  for (const [t, u0, v0] of p.at) { const [x, z] = nearest(ring, u0, v0), b = board(t, 0.85, 0.85), a = Math.atan2(x - 180.5, z - 21); b.position.set(x + Math.sin(a) * 0.12, 0.65, z + Math.cos(a) * 0.12); b.rotation.y = a; g.add(b);
    const u = [Math.cos(a), -Math.sin(a)], c = [x - Math.sin(a) * 1.3 + u[0] * 4, z - Math.cos(a) * 1.3 + u[1] * 4]; k.box(c[0], 0.46, c[1], 5.5, 0.06, 0.3, 0x6d5b45, paint, a); for (const s of [-2, 0, 2]) k.box(c[0] + u[0] * s, 0.22, c[1] + u[1] * s, 0.08, 0.44, 0.28, IRON, paint, a); }
  g.add(k.group('Field benches')); g.position.set(-ox, 0, -oz); return g;
}
