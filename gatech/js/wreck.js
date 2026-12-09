// The Ramblin' Wreck: Georgia Tech's 1930 Ford Model A Sport Coupe, on a round of the main campus
// (North Avenue, Techwood Drive, Bobby Dodd Way, Cherry Street: round Grant Field and the Hill).
// One hand-made car, to be found; a tap on it opens its card.
//
// Modelled from a photograph of 2006 (Wikimedia Commons, File:Ramblinwreck.jpg, public domain;
// evidence/ramblin-wreck/) and the Model A's published size (wheelbase 103.5 in, 19 in wire
// wheels): old gold body and bonnet, white wings, aprons and soft top, black running boards, gold
// wire wheels in whitewall tyres, a chrome radiator shell with a stone guard, head lamps on a bar,
// a horn under the left one, twin-bar bumpers, the white GT on the doors, the rumble seat open,
// the spare under a white cover, and the two pennants on staffs at the front bumper ("To Hell
// With Georgia" on the left, "Give 'Em Hell Tech" on the right). What the photograph does not show
// (the right side, the back) is the left side mirrored and a Model A coupe's back.
// Shown from 1974, the year these colours were chosen (Wikipedia, "Ramblin' Wreck"); the car has
// led the team out since 30 September 1961, but its paint of 1961-73 is not recorded here, so it
// is not drawn in those years. The round it drives is the model's, not a record.
import * as THREE from 'three';
import { BUILD } from './buildings.js';

export const WRECK_FROM = 1974;
const SPEED = 6.5;                    // m/s, about 15 mph
const AX = 1.314, TR = 0.71, WR = 0.365;   // half the wheelbase, half the track, the wheel's radius

// a body part lofted through cross-sections along the car: each [x, half width, bottom, top,
// corner radius of the top]; smooth along its length, capped at both ends
function loft(secs, n = 5) {
  const ring = ([x, hw, y0, y1, r]) => {
    const p = [[-hw, y0], [-hw, y1 - r]];
    for (let i = 1; i <= n; i++) { const a = Math.PI - (i / n) * Math.PI / 2; p.push([-hw + r + Math.cos(a) * r, y1 - r + Math.sin(a) * r]); }
    for (let i = 0; i <= n; i++) { const a = Math.PI / 2 - (i / n) * Math.PI / 2; p.push([hw - r + Math.cos(a) * r, y1 - r + Math.sin(a) * r]); }
    p.push([hw, y0]);
    return p.map(([z, y]) => [x, y, z]);
  };
  // (from the front back: the faces wound to look outward)
  const rings = secs.slice().sort((p, q) => q[0] - p[0]).map(ring), M = rings[0].length, pos = [], idx = [];
  for (const rg of rings) for (const p of rg) pos.push(...p);
  for (let i = 0; i < rings.length - 1; i++) for (let j = 0; j < M; j++) {
    const a = i * M + j, b = i * M + (j + 1) % M, c = a + M, d = b + M;
    idx.push(a, c, b, b, c, d);
  }
  for (const [i, flip] of [[0, false], [rings.length - 1, true]]) {
    const base = pos.length / 3;
    for (const p of rings[i]) pos.push(...p);
    for (let j = 1; j < M - 1; j++) flip ? idx.push(base, base + j + 1, base + j) : idx.push(base, base + j, base + j + 1);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setIndex(idx); g.computeVertexNormals();
  return g;
}
// a band of sheet metal along a line in the car's side view (x, y), `t` thick, from z0 to z1
function band(path, t, z0, z1) {
  const up = [], dn = [];
  path.forEach(([x, y], i) => {
    const a = path[Math.max(0, i - 1)], b = path[Math.min(path.length - 1, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
    const nx = -(b[1] - a[1]) / l, ny = (b[0] - a[0]) / l;
    up.push([x + nx * t / 2, y + ny * t / 2]); dn.push([x - nx * t / 2, y - ny * t / 2]);
  });
  const sh = new THREE.Shape([...up, ...dn.reverse()].map(([x, y]) => new THREE.Vector2(x, y)));
  return new THREE.ExtrudeGeometry(sh, { depth: z1 - z0, bevelEnabled: true, bevelSize: 0.012, bevelThickness: 0.012, bevelSegments: 2, curveSegments: 1 }).translate(0, 0, z0);
}
const arc = (cx, cy, r, a0, a1, n = 14) => Array.from({ length: n + 1 }, (_, i) => { const a = (a0 + (a1 - a0) * i / n) * Math.PI / 180; return [cx + Math.cos(a) * r, cy + Math.sin(a) * r]; });
const box = (w, h, d, x, y, z) => new THREE.BoxGeometry(w, h, d).translate(x, y, z);
const rod = (r, a, b, n = 8) => {
  const A = new THREE.Vector3(...a), B = new THREE.Vector3(...b), L = A.distanceTo(B);
  const g = new THREE.CylinderGeometry(r, r, L, n);
  g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), B.clone().sub(A).normalize()));
  return g.translate((A.x + B.x) / 2, (A.y + B.y) / 2, (A.z + B.z) / 2);
};
function canvasTex(w, h, draw) {
  const cv = document.createElement('canvas'); cv.width = w; cv.height = h;
  draw(cv.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4;
  return t;
}

function wheel(M) {
  const g = new THREE.Group();
  const add = (geo, mat) => { const m = new THREE.Mesh(geo, mat); g.add(m); return m; };
  add(new THREE.TorusGeometry(WR - 0.06, 0.06, 12, 36).scale(1, 1, 0.85), M.tyre);
  // the whitewall on both sides
  for (const s of [-1, 1]) { const w = add(new THREE.RingGeometry(0.245, WR - 0.028, 36), M.white); w.position.z = s * 0.0522; if (s < 0) w.rotation.y = Math.PI; }
  add(new THREE.TorusGeometry(0.235, 0.022, 8, 32), M.wheel);                          // the rim
  add(new THREE.CylinderGeometry(0.235, 0.235, 0.09, 32, 1, true).rotateX(Math.PI / 2), M.wheel);
  add(new THREE.CylinderGeometry(0.075, 0.075, 0.1, 16).rotateX(Math.PI / 2), M.wheel);  // the hub
  add(new THREE.CylinderGeometry(0.05, 0.035, 0.05, 14).rotateX(Math.PI / 2).translate(0, 0, 0.07), M.chrome);   // its cap
  add(new THREE.CylinderGeometry(0.14, 0.14, 0.05, 20).rotateX(Math.PI / 2).translate(0, 0, -0.05), M.black);   // the brake drum
  // thirty wire spokes, laced: from the hub's two flanges to the rim, alternately leaning each way
  const sp = [];
  for (let i = 0; i < 30; i++) {
    const a = (i / 30) * Math.PI * 2, lean = (i % 2 ? 1 : -1) * 0.5, zf = (i % 3 === 0 ? -1 : 1) * 0.04;
    sp.push(rod(0.0055, [Math.cos(a + lean) * 0.07, Math.sin(a + lean) * 0.07, zf], [Math.cos(a) * 0.225, Math.sin(a) * 0.225, 0], 5));
  }
  add(mergeAll(sp), M.wheel);
  return g;
}
function mergeAll(list) {
  let n = 0, ni = 0;
  const L = list.map((g) => (g.index ? g : (() => { const q = g.clone(); q.setIndex([...Array(q.attributes.position.count).keys()]); return q; })()));
  for (const g of L) { n += g.attributes.position.count; ni += g.index.count; }
  const pos = new Float32Array(n * 3), nor = new Float32Array(n * 3), uv = new Float32Array(n * 2), idx = new Uint32Array(ni);
  let o = 0, oi = 0;
  for (const g of L) {
    pos.set(g.attributes.position.array, o * 3);
    if (!g.attributes.normal) g.computeVertexNormals();
    nor.set(g.attributes.normal.array, o * 3);
    if (g.attributes.uv) uv.set(g.attributes.uv.array, o * 2);
    for (let i = 0; i < g.index.count; i++) idx[oi + i] = g.index.array[i] + o;
    o += g.attributes.position.count; oi += g.index.count;
  }
  const out = new THREE.BufferGeometry();
  out.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  out.setAttribute('normal', new THREE.BufferAttribute(nor, 3));
  out.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
  out.setIndex(new THREE.BufferAttribute(idx, 1));
  return out;
}

export function wreckModel() {
  const car = new THREE.Group(); car.name = 'ramblin-wreck';
  const M = {
    gold: new THREE.MeshStandardMaterial({ color: 0x9d7b34, roughness: 0.3, metalness: 0.55 }),
    white: new THREE.MeshStandardMaterial({ color: 0xf1efe8, roughness: 0.42, metalness: 0.05 }),
    top: new THREE.MeshStandardMaterial({ color: 0xe9e6dc, roughness: 0.85 }),
    chrome: new THREE.MeshStandardMaterial({ color: 0xdfe3e8, roughness: 0.12, metalness: 1 }),
    black: new THREE.MeshStandardMaterial({ color: 0x0e0e10, roughness: 0.7 }),
    tyre: new THREE.MeshStandardMaterial({ color: 0x0b0b0c, roughness: 0.92 }),
    wheel: new THREE.MeshStandardMaterial({ color: 0x8f6f2c, roughness: 0.35, metalness: 0.6 }),
    glass: new THREE.MeshStandardMaterial({ color: 0x1a2228, roughness: 0.05, metalness: 0.2, transparent: true, opacity: 0.32, side: THREE.DoubleSide }),
    lens: new THREE.MeshStandardMaterial({ color: 0xf4f1e4, roughness: 0.15, emissive: 0xfff0c8, emissiveIntensity: 0 }),
    red: new THREE.MeshStandardMaterial({ color: 0x7a0a08, roughness: 0.3, emissive: 0xff1a10, emissiveIntensity: 0 }),
    skin: new THREE.MeshStandardMaterial({ color: 0xd9a982, roughness: 0.8 }),
    shirt: new THREE.MeshStandardMaterial({ color: 0xf4f2ea, roughness: 0.85 }),
  };
  const parts = {};
  const put = (k, g) => (parts[k] = parts[k] || []).push(g);

  // ---- the gold body: bonnet (narrowing to the radiator), scuttle, the cabin below the belt, the tail
  put('gold', loft([[1.44, 0.3, 0.62, 1.13, 0.1], [1.2, 0.36, 0.6, 1.16, 0.11], [0.62, 0.5, 0.58, 1.2, 0.12]]));
  put('gold', loft([[0.62, 0.52, 0.52, 1.21, 0.12], [0.42, 0.62, 0.5, 1.22, 0.08], [-0.62, 0.66, 0.5, 1.22, 0.05], [-0.8, 0.66, 0.5, 1.22, 0.05]]));
  put('gold', loft([[-0.8, 0.66, 0.5, 1.2, 0.07], [-1.25, 0.63, 0.52, 1.1, 0.12], [-1.7, 0.56, 0.56, 0.93, 0.14], [-1.86, 0.5, 0.6, 0.8, 0.12]]));
  // the bonnet's centre hinge and the belt moulding, the louvres in the bonnet's sides
  put('chrome', rod(0.008, [0.62, 1.205, 0], [1.44, 1.135, 0]));
  for (const s of [-1, 1]) {
    put('gold', box(1.45, 0.03, 0.012, -0.08, 1.2, s * 0.668));
    for (let i = 0; i < 18; i++) { const x = 0.72 + i * 0.034, hw = 0.5 - (x - 0.62) * 0.2; put('gold', box(0.016, 0.2, 0.014, x, 0.83, s * (hw + 0.004))); }
    // the cabin above the belt: screen pillars, the door's window frame, the quarter panel
    put('gold', box(0.05, 0.44, 0.04, 0.44, 1.43, s * 0.6));
    put('gold', box(0.04, 0.42, 0.03, -0.22, 1.42, s * 0.645));
    put('gold', box(0.72, 0.035, 0.03, 0.11, 1.615, s * 0.63));
    put('glass', box(0.62, 0.36, 0.008, 0.1, 1.41, s * 0.645));
    put('gold', box(0.56, 0.42, 0.03, -0.51, 1.42, s * 0.647));
    // the door: its cut lines, the handle, the hinges
    for (const x of [0.4, -0.22]) put('black', box(0.008, 0.7, 0.004, x, 0.86, s * (x > 0 ? 0.625 : 0.662)));
    put('chrome', rod(0.011, [-0.16, 1.12, s * 0.675], [-0.04, 1.12, s * 0.675], 6));
    // the scuttle lamp, the landau iron on the top's quarter
    put('chrome', new THREE.SphereGeometry(0.035, 10, 8).scale(1.5, 1, 1).translate(0.47, 1.16, s * 0.6));
    put('chrome', rod(0.011, [-0.66, 1.3, s * 0.668], [-0.36, 1.56, s * 0.668], 6));
    // ---- white: the wings (front: over the wheel and swept down to the running board; back: up
    // from the board and over the wheel), the aprons below the body
    put('white', band([...arc(AX, WR, 0.47, -28, 150), [0.98, 0.68], [0.84, 0.5], [0.74, 0.43]], 0.03, s > 0 ? 0.46 : -0.88, s > 0 ? 0.88 : -0.46));
    put('white', band([[-0.74, 0.43], [-0.86, 0.56], ...arc(-AX, WR, 0.47, 42, 196)], 0.03, s > 0 ? 0.5 : -0.88, s > 0 ? 0.88 : -0.5));
    put('white', box(1.5, 0.12, 0.02, 0, 0.47, s * 0.63));
    // the running board: black, a bright edge
    put('black', box(1.5, 0.035, 0.24, 0, 0.415, s * 0.76));
    put('chrome', box(1.5, 0.018, 0.012, 0, 0.415, s * 0.885));
    // the head lamp: a chrome bowl, its rim and lens
    put('chrome', new THREE.SphereGeometry(0.115, 18, 12, 0, Math.PI * 2, 0, Math.PI / 2).rotateZ(Math.PI / 2).scale(1.25, 1, 1).translate(1.5, 0.97, s * 0.4));
    put('chrome', new THREE.TorusGeometry(0.113, 0.012, 8, 24).rotateY(Math.PI / 2).translate(1.5, 0.97, s * 0.4));
    put('lens', new THREE.CircleGeometry(0.108, 24).rotateY(Math.PI / 2).translate(1.505, 0.97, s * 0.4));
    put('chrome', rod(0.014, [1.4, 0.83, s * 0.4], [1.43, 0.9, s * 0.4]));
    // the bumpers: two bright bars in front, right across; two short ones each side behind
    put('chrome', rod(0.012, [1.62, 0.52, s * 0.3], [1.93, 0.545, s * 0.3], 6));
    for (const y of [0.5, 0.59]) put('chrome', box(0.012, 0.05, 0.5, -2.0, y, s * 0.6));
    put('chrome', rod(0.012, [-1.8, 0.52, s * 0.55], [-2.0, 0.545, s * 0.55], 6));
    // the pennant's staff, at the bumper's end
    put('white', rod(0.009, [1.94, 0.5, s * 0.86], [1.94, 2.12, s * 0.86], 6));
    put('chrome', new THREE.ConeGeometry(0.016, 0.06, 8).translate(1.94, 2.15, s * 0.86));
  }
  for (const y of [0.5, 0.59]) put('chrome', box(0.014, 0.052, 1.78, 1.94, y, 0));
  put('chrome', box(0.02, 0.15, 0.04, 1.945, 0.545, 0));
  // the lamp bar, the horn under the left lamp (a trumpet), the radiator's cap
  put('chrome', rod(0.013, [1.42, 0.86, -0.42], [1.42, 0.86, 0.42]));
  put('chrome', new THREE.CylinderGeometry(0.05, 0.016, 0.2, 14).rotateZ(-Math.PI / 2).translate(1.55, 0.79, -0.33));
  put('black', new THREE.CircleGeometry(0.047, 14).rotateY(Math.PI / 2).translate(1.651, 0.79, -0.33));
  put('chrome', new THREE.CylinderGeometry(0.03, 0.036, 0.04, 12).translate(1.46, 1.16, 0));
  put('chrome', new THREE.ConeGeometry(0.02, 0.07, 8).rotateZ(-0.5).translate(1.47, 1.21, 0));
  // the radiator shell: a chrome frame round the core
  put('chrome', loft([[1.44, 0.305, 0.6, 1.14, 0.1], [1.5, 0.3, 0.6, 1.135, 0.1]]));
  // the screen's frame and glass, the visor over it
  put('gold', box(0.035, 0.035, 1.22, 0.44, 1.635, 0)); put('gold', box(0.035, 0.03, 1.22, 0.44, 1.225, 0));
  put('glass', box(0.008, 0.38, 1.16, 0.445, 1.43, 0));
  // ---- the white soft top: its roof and back, the visor, the small back window
  put('top', loft([[0.6, 0.6, 1.63, 1.7, 0.05], [0.4, 0.655, 1.62, 1.75, 0.07], [-0.5, 0.665, 1.62, 1.76, 0.08], [-0.76, 0.66, 1.6, 1.72, 0.08]]));
  put('top', loft([[-0.76, 0.665, 1.22, 1.72, 0.08], [-0.84, 0.66, 1.22, 1.62, 0.1]]));
  put('glass', box(0.006, 0.14, 0.5, -0.845, 1.47, 0));
  // the rumble seat, open: its lid stood up as the seat's back, white cushions
  put('gold', box(0.05, 0.5, 0.86, -1.62, 1.16, 0).rotateZ(0));
  put('white', box(0.1, 0.4, 0.8, -1.56, 1.14, 0));
  put('white', box(0.42, 0.1, 0.8, -1.33, 0.98, 0));
  put('black', box(0.5, 0.02, 0.84, -1.3, 1.105, 0));
  // inside: the white seat, the wheel on its column
  put('white', box(0.16, 0.5, 1.1, -0.6, 1.1, 0)); put('white', box(0.5, 0.12, 1.1, -0.36, 0.88, 0));
  put('black', new THREE.TorusGeometry(0.19, 0.013, 6, 20).rotateY(Math.PI / 2).rotateZ(-0.45).translate(0.08, 1.2, -0.3));
  put('black', rod(0.012, [0.08, 1.2, -0.3], [0.42, 0.95, -0.3], 6));
  // the driver (the Reck Club's elected driver; a figure, no one's portrait)
  put('shirt', loft([[-0.42, 0.19, 0.95, 1.42, 0.08], [-0.2, 0.19, 0.95, 1.42, 0.08]]).translate(0, 0, -0.3));
  put('skin', new THREE.SphereGeometry(0.1, 14, 10).translate(-0.3, 1.52, -0.3));
  for (const s of [-1, 1]) put('shirt', rod(0.04, [-0.26, 1.33, -0.3 + s * 0.2], [0.04, 1.24, -0.3 + s * 0.15], 6));
  // the spare behind, under its white cover; the tail lamp; the exhaust
  put('white', new THREE.CylinderGeometry(0.375, 0.375, 0.16, 28).rotateX(Math.PI / 2).rotateY(Math.PI / 2).rotateZ(0.16).translate(-2.0, 0.86, 0));
  put('red', new THREE.CylinderGeometry(0.04, 0.04, 0.04, 12).rotateZ(Math.PI / 2).translate(-1.99, 0.78, -0.62));
  put('black', rod(0.02, [-1.3, 0.3, 0.4], [-1.98, 0.3, 0.4], 8));
  // the chassis: the rails, the axles, the sump (what shows under the body)
  for (const s of [-1, 1]) put('black', box(3.5, 0.08, 0.05, -0.05, 0.44, s * 0.42));
  for (const x of [AX, -AX]) put('black', rod(0.03, [x, WR, -TR], [x, WR, TR], 8));
  put('black', box(0.6, 0.2, 0.3, 0.9, 0.42, 0));

  for (const k in parts) { const m = new THREE.Mesh(mergeAll(parts[k]), M[k]); m.castShadow = k !== 'glass'; m.receiveShadow = true; car.add(m); }

  // the radiator's core behind the stone guard: a bright mesh on black
  const grille = new THREE.Mesh(new THREE.PlaneGeometry(0.52, 0.5).rotateY(Math.PI / 2).translate(1.503, 0.85, 0), new THREE.MeshStandardMaterial({
    map: canvasTex(128, 128, (c, w, h) => { c.fillStyle = '#0c0c0d'; c.fillRect(0, 0, w, h); c.strokeStyle = '#cfd3d8'; c.lineWidth = 1.2; for (let i = -h; i < w; i += 7) { c.beginPath(); c.moveTo(i, 0); c.lineTo(i + h, h); c.moveTo(i + h, 0); c.lineTo(i, h); c.stroke(); } }),
    roughness: 0.3, metalness: 0.8 }));
  // the plate on the guard: "1930"
  const plate = new THREE.Mesh(new THREE.PlaneGeometry(0.24, 0.14).rotateY(Math.PI / 2).translate(1.512, 0.74, 0), new THREE.MeshStandardMaterial({
    map: canvasTex(128, 76, (c, w, h) => { c.fillStyle = '#f3f1ea'; c.fillRect(0, 0, w, h); c.strokeStyle = '#20304a'; c.lineWidth = 4; c.strokeRect(3, 3, w - 6, h - 6); c.fillStyle = '#20304a'; c.font = 'bold 34px Georgia, serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('1930', w / 2, h / 2 + 2); }), roughness: 0.5 }));
  car.add(grille, plate);
  // the GT on each door: white block letters, the T set into the G's opening (as on the car)
  const gt = canvasTex(256, 192, (c, w, h) => {
    c.clearRect(0, 0, w, h); c.fillStyle = '#f4f2ea'; c.textBaseline = 'alphabetic';
    c.lineJoin = 'round'; c.strokeStyle = '#f4f2ea'; c.lineWidth = 7;
    c.font = '900 150px Rockwell, "Roboto Slab", Georgia, serif'; c.strokeText('G', 8, 140); c.fillText('G', 8, 140);
    c.font = '900 118px Rockwell, "Roboto Slab", Georgia, serif'; c.strokeText('T', 118, 172); c.fillText('T', 118, 172);
  });
  for (const s of [-1, 1]) {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(0.5, 0.375), new THREE.MeshStandardMaterial({ map: gt, transparent: true, roughness: 0.45, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 }));
    m.position.set(0.09, 0.86, s * 0.664); if (s < 0) m.rotation.y = Math.PI;
    car.add(m);
  }
  // the pennants: gold felt, a white border and white letters, streaming back from their staffs
  const flags = [];
  // (felt printed on both faces: each face has its own picture, so the words read from either side)
  for (const [s, text] of [[-1, 'TO HELL WITH GEORGIA'], [1, "GIVE 'EM HELL TECH"]]) {
    const face = (left) => canvasTex(512, 160, (c, w, h) => {
      c.clearRect(0, 0, w, h);
      const hx = left ? 0 : w, tx = left ? w : 0;      // the hoist at the picture's left or right
      c.beginPath(); c.moveTo(hx, 0); c.lineTo(tx, h / 2); c.lineTo(hx, h); c.closePath();
      c.fillStyle = '#c8701c'; c.fill(); c.lineWidth = 9; c.strokeStyle = '#f6f3ea'; c.stroke();
      c.fillStyle = '#f6f3ea'; c.font = 'bold 44px Impact, "Arial Narrow", sans-serif'; c.textBaseline = 'middle';
      c.textAlign = left ? 'left' : 'right'; c.fillText(text, left ? 16 : w - 16, h / 2 + 2, w * 0.62);
    });
    const mat = (map, side) => new THREE.MeshStandardMaterial({ map, transparent: true, alphaTest: 0.3, side, roughness: 0.9 });
    // (the staff is at the plane's +x edge: seen from the car's right, the plane's front, that is
    // the picture's right; from its left, the back, the picture's left, its u turned)
    const g = new THREE.PlaneGeometry(0.85, 0.3, 12, 1).translate(-0.425, 0, 0);
    const m = new THREE.Mesh(g, mat(face(false), THREE.FrontSide));
    const g2 = g.clone(); g2.setAttribute('position', g.attributes.position);
    { const uv = g2.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setX(i, 1 - uv.getX(i)); }
    m.add(new THREE.Mesh(g2, mat(face(true), THREE.BackSide)));
    m.position.set(1.94, 1.93, s * 0.86); m.castShadow = true;
    m.userData.base = Float32Array.from(g.attributes.position.array); m.userData.ph = s;
    flags.push(m); car.add(m);
  }
  // the wheels
  const wheels = [];
  for (const x of [AX, -AX]) for (const s of [-1, 1]) {
    const w = wheel(M), hold = new THREE.Group(); hold.position.set(x, WR, s * TR); if (s < 0) hold.rotation.y = Math.PI;
    w.traverse((o) => { if (o.isMesh) o.castShadow = true; });
    w.userData.dir = s < 0 ? 1 : -1;
    hold.add(w); wheels.push(w); car.add(hold);
  }
  car.userData = { wheels, flags, M };
  car.traverse((o) => { o.frustumCulled = false; });
  return car;
}

// ---- the round: the shortest way along the streets through the four corners, in the right-hand lane
export const CORNERS = [[-68, 146], [251, 148], [257, -141], [-66, -142]];
const DRIVE = /^(trunk|primary|secondary|tertiary|residential|unclassified)$/;
// (stops: the places the line passes, in order, and back to the first: the round's four corners,
// or a ride's own, scooter.js)
export function roundPath(osm, terrain, stops = CORNERS) {
  const S = osm.scale, nodes = new Map();
  const node = (p) => { const k = p[0] + ',' + p[1]; if (!nodes.has(k)) nodes.set(k, { x: p[0] / S, z: p[1] / S, out: [] }); return nodes.get(k); };
  for (const r of osm.roads) {
    if (!DRIVE.test(r.c) || r.tunnel || r.gone) continue;
    for (let i = 0; i < r.p.length - 1; i++) {
      const a = node(r.p[i]), b = node(r.p[i + 1]);
      if (Math.abs(a.x) > 1300 || Math.abs(a.z) > 1300) continue;
      const l = Math.hypot(b.x - a.x, b.z - a.z); a.out.push([b, l]); b.out.push([a, l]);
    }
  }
  const all = [...nodes.values()].filter((n) => n.out.length);
  const near = ([x, z]) => all.reduce((b, n) => (Math.hypot(n.x - x, n.z - z) < Math.hypot(b.x - x, b.z - z) ? n : b), all[0]);
  const way = (a, b) => {
    const dist = new Map([[a, 0]]), prev = new Map(), open = [a], done = new Set();
    while (open.length) {
      let bi = 0; for (let i = 1; i < open.length; i++) if (dist.get(open[i]) < dist.get(open[bi])) bi = i;
      const n = open.splice(bi, 1)[0];
      if (n === b) break;
      if (done.has(n)) continue; done.add(n);
      for (const [m, l] of n.out) { const d = dist.get(n) + l; if (d < (dist.get(m) ?? Infinity)) { dist.set(m, d); prev.set(m, n); open.push(m); } }
    }
    const out = []; for (let n = b; n; n = prev.get(n)) out.unshift([n.x, n.z]);
    return out[0] && out[0][0] === a.x && out[0][1] === a.z ? out : null;
  };
  if (all.length < 4) return null;
  const c = stops.map(near);
  let pts = [];
  for (let i = 0; i < c.length; i++) { const w = way(c[i], c[(i + 1) % c.length]); if (!w) return null; pts.push(...w.slice(0, -1)); }
  // round the corners (Chaikin, three times, on the closed line), then even steps of a metre
  for (let k = 0; k < 3; k++) { const q = []; for (let i = 0; i < pts.length; i++) { const a = pts[i], b = pts[(i + 1) % pts.length]; if (Math.hypot(b[0] - a[0], b[1] - a[1]) < 6) { q.push(a); continue; } q.push([a[0] * 0.75 + b[0] * 0.25, a[1] * 0.75 + b[1] * 0.25], [a[0] * 0.25 + b[0] * 0.75, a[1] * 0.25 + b[1] * 0.75]); } pts = q; }
  const out = [];
  for (let i = 0; i < pts.length; i++) {
    const a = pts[i], b = pts[(i + 1) % pts.length], l = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.max(1, Math.round(l));
    for (let k = 0; k < n; k++) out.push([a[0] + (b[0] - a[0]) * k / n, a[1] + (b[1] - a[1]) * k / n]);
  }
  // the right-hand lane, 1.8 m off the middle (the line smoothed once more: no kinks in the offset)
  const N = out.length, lane = out.map((p, i) => {
    const a = out[(i - 4 + N) % N], b = out[(i + 4) % N], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
    return [p[0] - (b[1] - a[1]) / l * 1.8, p[1] + (b[0] - a[0]) / l * 1.8];
  });
  const sm = lane.map((_, i) => { let x = 0, z = 0; for (let k = -3; k <= 3; k++) { const q = lane[(i + k + N) % N]; x += q[0]; z += q[1]; } return [x / 7, z / 7]; });
  const X = new Float32Array(N), Z = new Float32Array(N), Y = new Float32Array(N), D = new Float32Array(N + 1);
  sm.forEach(([x, z], i) => { X[i] = x; Z[i] = z; Y[i] = terrain.heightAt(x, z); });
  for (let i = 0; i < N; i++) D[i + 1] = D[i] + Math.hypot(X[(i + 1) % N] - X[i], Z[(i + 1) % N] - Z[i]);
  // where along the line each stop is passed (the first at 0): a ride to a place ends there
  const marks = stops.map(([x, z], k) => {
    if (!k) return 0;
    let bi = 0, bd = Infinity;
    for (let i = 0; i < N; i++) { const d = Math.hypot(X[i] - x, Z[i] - z); if (d < bd - 25 || (d < bd && i < bi + 40)) { bd = d; bi = i; } }
    return D[bi];
  });
  return { X, Z, Y, D, N, L: D[N], marks };
}

export class Wreck {
  constructor(app) {
    this.app = app;
    this.path = this.home = roundPath(app.osm, app.terrain);
    if (!this.path) return;
    this.car = wreckModel();
    this.s = this.path.L * 0.02; this.t = 0;
    app.scene.add(this.car);
    this.update(0);
  }
  at(s, out) {
    const P = this.path, u = ((s % P.L) + P.L) % P.L;
    let lo = 0, hi = P.N;
    while (hi - lo > 1) { const m = (lo + hi) >> 1; if (P.D[m] <= u) lo = m; else hi = m; }
    const j = (lo + 1) % P.N, f = (u - P.D[lo]) / Math.max(1e-6, P.D[lo + 1] - P.D[lo]);
    return out.set(P.X[lo] + (P.X[j] - P.X[lo]) * f, P.Y[lo] + (P.Y[j] - P.Y[lo]) * f, P.Z[lo] + (P.Z[j] - P.Z[lo]) * f);
  }
  // for a ride: another line through `stops` (null: the round again); the car starts at its head
  take(stops) {
    this.until = null; this.away = false;
    if (!stops) { if (this.path !== this.home) { this.path = this.home; this.s = this.home.L * 0.02; } return this.path; }
    const P = roundPath(this.app.osm, this.app.terrain, stops);
    if (!P) return null;
    this.path = P; this.s = 0;
    return P;
  }
  // hailed: along the streets to (x, z) from where it is, the last `lead` metres of the way in
  // sight, and wait there (`waiting`) until it is taken or let go
  call(x, z, lead = 150) {
    const c = this.car.position;
    // (it is here already: it stops where it is)
    if (Math.hypot(c.x - x, c.z - z) < 25) { this.away = false; this.until = this.s; return true; }
    const P = this.take([[c.x, c.z], [x, z]]);
    if (!P || !(P.L > 1)) return false;
    const end = Math.max(6, P.marks[1] - 4);
    this.s = Math.max(0, end - lead); this.until = end;
    return true;
  }
  get waiting() { return this.until != null && this.s >= this.until; }
  // let go (the rider got out, or nobody got in): it drives on, and is back on its round once
  // it is out of sight
  release() {
    this.hold = false; this.until = null;
    if (this.path !== this.home) this.away = true;
  }
  get shown() { return !!this.car && this.app.clock.year >= WRECK_FROM && !this.app.cityHidden; }
  update(dt) {
    const car = this.car;
    if (!car) return;
    car.visible = this.app.clock.year >= WRECK_FROM;
    if (!car.visible) return;
    // (hold: someone is riding it, and scooter.js says how far round it is)
    if (!this.hold && !this.waiting) this.s += SPEED * dt;
    if (this.away && (this.s > this.path.L || car.position.distanceTo(this.app.camera.position) > 260)) this.take(null);
    this.t += dt;
    const f = this._f || (this._f = new THREE.Vector3()), b = this._b || (this._b = new THREE.Vector3());
    this.at(this.s + AX, f); this.at(this.s - AX, b);
    car.position.set((f.x + b.x) / 2, (f.y + b.y) / 2 + 0.03 + Math.sin(this.t * 9) * 0.004, (f.z + b.z) / 2);
    const dx = f.x - b.x, dz = f.z - b.z, run = Math.hypot(dx, dz) || 1;
    car.rotation.set(0, -Math.atan2(dz, dx), Math.atan2(f.y - b.y, run), 'YZX');
    const { wheels, flags, M } = car.userData;
    for (const w of wheels) w.rotation.z = w.userData.dir * this.s / WR;
    // the pennants stream and ripple
    for (const m of flags) {
      const p = m.geometry.attributes.position, base = m.userData.base;
      for (let i = 0; i < p.count; i++) { const x = -base[i * 3] / 0.85; p.array[i * 3 + 2] = Math.sin(this.t * 11 - x * 7 + m.userData.ph) * 0.05 * x; p.array[i * 3 + 1] = base[i * 3 + 1] + Math.sin(this.t * 7 - x * 5) * 0.015 * x; }
      p.needsUpdate = true;
    }
    const night = BUILD.uNight.value;
    M.lens.emissiveIntensity = 2.2 * night; M.red.emissiveIntensity = 1.4 * night;
  }
  // a tap within the car's picture on the screen (generous: it moves)
  pickAt(x, y) {
    if (!this.shown || this.hold || this.until != null) return false;
    const app = this.app, r = app.renderer.domElement.getBoundingClientRect();
    const p = (this._p || (this._p = new THREE.Vector3())).copy(this.car.position); p.y += 0.9;
    const d = p.distanceTo(app.camera.position);
    p.project(app.camera);
    if (p.z > 1 || p.z < -1) return false;
    const sx = r.left + (p.x + 1) / 2 * r.width, sy = r.top + (1 - p.y) / 2 * r.height;
    const px = (2.4 / d) * (r.height / 2) / Math.tan(THREE.MathUtils.degToRad(app.camera.fov / 2));
    return Math.hypot(sx - x, sy - y) < Math.max(22, px);
  }
  place() {
    const c = this.car.position;
    return {
      id: 'ramblin-wreck', name: 'The Ramblin’ Wreck', group: '', kind: 'feature', prio: 3, world: [c.x, c.y + 3, c.z],
      view: { dist: 30, yaw: 200, pitch: 18 }, year: WRECK_FROM, photos: [], ground: true,
      desc: 'You found it. Georgia Tech’s mechanical mascot: a 1930 Ford Model A Sport Coupe, kept running by the students of the Ramblin’ Reck Club. It first led the football team onto Grant Field on 30 September 1961, against Rice, and has at every home game since. Its old gold body and white soft top are the colours Bobby Dodd chose in 1974, so the model shows it from that year: its paint of 1961–73 is not recorded here. The round it drives here, past Tech Tower and round the stadium, is the model’s own.',
      facts: [['What', '1930 Ford Model A Sport Coupe'], ['Tech’s since', '1961'], ['Shown from', '1974, the year of today’s colours'],
        ['Modelled from', 'a photograph of 2006 (Wikimedia Commons, “Ramblinwreck.jpg”, public domain) and the Model A’s published size'],
        ['Source', 'Wikipedia, “Ramblin’ Wreck”']],
    };
  }
}
