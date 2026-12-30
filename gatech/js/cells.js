// Detail by distance from the camera (docs/rendering-plan.md, step 1; guidebook 8.5).
//
// The many small things (trees, parked cars, lamp posts) were each one instanced mesh over the
// whole map, never culled: every one of them went through the vertex shader in every frame, and
// again for the shadows, wherever the camera looked. Here they are split by a grid of cells, one
// mesh a cell with its own bounding sphere, so the renderer skips the cells off screen (and
// those outside the shadow's square); and a mesh can have a range of distances from the camera
// outside which it is not drawn at all (`cell`), so that a full form is drawn near and a
// stand-in of a few triangles far. Which of the two a single tree or car shows is decided in its
// vertex shader on the distance from the camera to its own foot (uEye), so the change does not
// follow the cells' edges; a mesh's range only saves the draw.
import * as THREE from 'three';

export const CELL = 200;
// uEye: the camera's place, for the shaders (the shadow pass has the sun's camera, not this one);
// meshes: those with a range
// far: the cells of a split mesh that are not drawn beyond a distance (`splitMesh`'s `far`)
// outside: (sphere) => is it wholly outside the cut-out model (cutout.js)
// uTree: the same for the trees, but far overhead while `inside` (a seat, the field: the stands hide the near trees): all stand-ins
export const LOD = { uEye: { value: new THREE.Vector3() }, uTree: { value: new THREE.Vector3() }, inside: false, meshes: [], far: [], outside: null };
// the edge of what is drawn (x0, z0, x1, z1), for the shaders the clipping planes do not reach: the lights
export const CUT = { uCut: { value: new THREE.Vector4(-1e6, -1e6, 1e6, 1e6) } };
export const CUT_GL = 'uniform vec4 uCut; bool cutAway(vec2 p) { return p.x < uCut.x || p.y < uCut.y || p.x > uCut.z || p.y > uCut.w; }';

// the items of a list by cell: an array of lists, each of one cell's items in their first order
export function byCell(items, xz, size = CELL) {
  const cells = new Map();
  for (const it of items) {
    const [x, z] = xz(it), k = Math.floor(x / size) + ':' + Math.floor(z / size);
    let c = cells.get(k);
    if (!c) cells.set(k, (c = []));
    c.push(it);
  }
  return [...cells.values()];
}

// a geometry of its own for a cell's mesh (for its instanced attributes) on the same buffers
export function shareGeometry(geo) {
  const g = new THREE.BufferGeometry();
  for (const k in geo.attributes) g.setAttribute(k, geo.attributes[k]);
  g.index = geo.index;
  g.groups = geo.groups;
  g.boundingBox = geo.boundingBox; g.boundingSphere = geo.boundingSphere;
  return g;
}

// the sphere round some points (x, y, z), `pad` round each
export function sphereOf(pts, pad = 0) {
  const box = new THREE.Box3();
  const v = new THREE.Vector3();
  for (const p of pts) box.expandByPoint(v.set(p[0], p[1], p[2]));
  const s = box.getBoundingSphere(new THREE.Sphere());
  s.radius += pad;
  return s;
}

// A cell's mesh, drawn only while some of its sphere is between `near` and `far` metres from the
// camera, and only in its era's years ([from, to), if given). The mesh itself is made (`make`)
// the first time it is wanted: there are several thousand cells of each kind, form and era, a
// mesh is some kilobytes of script objects, and made all at the start they took the phone's heap
// from 207 to 232 MB (budget 250, guidebook 8.3); a visit sees a small part of them. What a
// cell keeps until then is its instances' typed arrays.
// `box`: a closer bound for the near limit (a street's vehicles lie along a line: a sphere round
// a kilometre of street is near everywhere).
export function cell(parent, sphere, near, far, make, era = null, box = null) {
  LOD.meshes.push({ parent, sphere, near, far, make, era, box, mesh: null });
}

// each frame: the camera's place to the shaders, and each cell's mesh on or off
export function updateCells(camera, year) {
  const e = LOD.uEye.value.copy(camera.position);
  LOD.uTree.value.copy(e); if (LOD.inside) LOD.uTree.value.y += 1e4;
  for (const c of LOD.meshes) {
    const d = e.distanceTo(c.sphere.center);
    const on = !(c.near < 0 && LOD.inside) && (c.box ? c.box.distanceToPoint(e) : d - c.sphere.radius) < c.far && d + c.sphere.radius > c.near && (!c.era || (year >= c.era[0] && year < c.era[1]));
    if (on && !c.mesh) {
      const m = c.mesh = c.make();
      if (m.isInstancedMesh) m.boundingSphere = c.sphere;
      m.frustumCulled = true;
      m.matrixAutoUpdate = false;       // (it stands at the origin: not composed each frame)
      if (LOD.outside?.(c.sphere)) m.layers.set(1);
      c.parent.add(m);
    }
    if (c.mesh) c.mesh.visible = on;
  }
  // (on the graphics card only while they are near: their arrays are kept, and sent again when the camera is back; 8.21)
  for (const m of LOD.far) {
    const d = e.distanceTo(m.geometry.boundingSphere.center) - m.geometry.boundingSphere.radius;
    if ((m.visible = d < m.userData.far)) m.userData.sent = true;
    else if (m.userData.sent && d > m.userData.far * 1.5) { m.geometry.dispose(); m.userData.sent = false; }
  }
}

// GLSL: a pattern over the screen's pixels, even and without clumps (interleaved gradient noise),
// to fade one form into another without transparency
export const DITHER = 'float gtDither() { return fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(0.06711056, 0.00583715)))); }';

// (outside splitMesh: a function made inside it would keep the whole first geometry alive,
// playbook pitfall 92)
const nothing = () => {};
function cullFromNow() { this.frustumCulled = true; this.onAfterRender = nothing; this.userData.seen = true; }

// A merged mesh of things that stand still (the streets, the kerbs) cut by a grid into one mesh
// a cell, each with its own bounding sphere, so the renderer skips the cells out of view: on foot
// most of the map's streets are behind the visitor or off to the sides. A triangle goes to the
// cell of its middle; vertices are shared within a cell as they were. `pad`: how far the shader
// may move a vertex (a street's bed, the year's ground). The first geometry is given up; the
// children of the mesh pass to the group that takes its place. `far`: the cells farther than
// this from the camera are not drawn (kerbs: a hand high, less than a pixel from 400 m).
export function splitMesh(mesh, size = 600, pad = 12, after = null, far = Infinity) {
  const g = mesh.geometry, pos = g.attributes.position.array;
  const idx = g.index ? g.index.array : null, nT = (idx ? idx.length : pos.length / 3) / 3;
  // (which cell each triangle is in, the cells in the order they are met; then the triangles gathered by cell, in their order)
  const cells = new Map(), of = new Int32Array(nT), count = [];
  for (let t = 0; t < nT; t++) {
    let x = 0, z = 0;
    for (let k = 0; k < 3; k++) { const v = idx ? idx[t * 3 + k] : t * 3 + k; x += pos[v * 3]; z += pos[v * 3 + 2]; }
    const key = (Math.floor(x / 3 / size) + 32768) * 65536 + Math.floor(z / 3 / size) + 32768;
    let c = cells.get(key);
    if (c === undefined) { cells.set(key, (c = count.length)); count.push(0); }
    of[t] = c; count[c]++;
  }
  const from = new Int32Array(count.length + 1);
  for (let c = 0; c < count.length; c++) from[c + 1] = from[c] + count[c];
  const list = new Int32Array(nT), fill = from.slice();
  for (let t = 0; t < nT; t++) list[fill[of[t]]++] = t;
  const group = new THREE.Group();
  group.name = mesh.name; group.userData = mesh.userData;
  const names = Object.keys(g.attributes), remap = new Int32Array(pos.length / 3).fill(-1);
  const met = new Int32Array(remap.length);
  for (let c = 0; c < count.length; c++) {
    const index = new Uint32Array(count[c] * 3);
    let nv = 0;
    for (let q = from[c], j = 0; q < from[c + 1]; q++) for (let k = 0; k < 3; k++, j++) {
      const v = idx ? idx[list[q] * 3 + k] : list[q] * 3 + k;
      if (remap[v] < 0) { remap[v] = nv; met[nv++] = v; }
      index[j] = remap[v];
    }
    const verts = met.slice(0, nv);
    for (let j = 0; j < nv; j++) remap[verts[j]] = -1;
    const cg = new THREE.BufferGeometry();
    for (const name of names) {
      const a = g.attributes[name], n = a.itemSize, A = a.array, out = new A.constructor(nv * n);
      for (let j = 0, o = 0; j < nv; j++) for (let k = 0, i = verts[j] * n; k < n; k++) out[o++] = A[i + k];
      cg.setAttribute(name, new THREE.BufferAttribute(out, n, a.normalized));
    }
    cg.setIndex(new THREE.BufferAttribute(verts.length > 65535 ? index : new Uint16Array(index), 1));
    cg.computeBoundingSphere(); cg.boundingSphere.radius += pad;
    const near = far < Infinity;      // (kept, with the normals in four bytes instead of twelve)
    if (near) { if (cg.attributes.normal) cg.setAttribute('normal', smallNormals(cg.attributes.normal)); } else after?.(cg);
    const m = new THREE.Mesh(cg, mesh.material);
    m.castShadow = mesh.castShadow; m.receiveShadow = mesh.receiveShadow; m.renderOrder = mesh.renderOrder;
    if (mesh.customDepthMaterial) m.customDepthMaterial = mesh.customDepthMaterial;
    m.matrixAutoUpdate = false; m.name = mesh.name + '-cell';
    // (drawn once wherever it is, then only in view: a cell's arrays are given up when they
    // reach the graphics card, `after`, and those of the cells never yet seen stayed in memory:
    // 70 MB of streets on a phone)
    if (near) { m.userData.far = far; m.visible = false; LOD.far.push(m); } else { m.frustumCulled = false; m.onAfterRender = cullFromNow; }
    group.add(m);
  }
  for (const c of [...mesh.children]) group.add(c);
  g.dispose();
  return group;
}

// What a material's own shader hides (by the year, by the distance) must be hidden from the sun as well, or it still casts its shadow:
// the depth material with the same rule. decl, rule: as put after <common> and <begin_vertex> of the material's own vertex shader
export function shadowOf(uniforms, decl, rule, key) {
  const m = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking });
  m.onBeforeCompile = (sh) => {
    Object.assign(sh.uniforms, uniforms);
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\n' + decl).replace('#include <begin_vertex>', '#include <begin_vertex>\n' + rule);
  };
  m.customProgramCacheKey = () => 'gt-shadow-' + key;
  return m;
}

// What only the graphics card reads (no ray is sent at it, no script reads it back): normals in four bytes a corner instead of twelve (a
// quarter of a degree, on walls and steps that no eye tells), and each array given up once it is on the card
export function packStill(group) {
  const done = new Map(), sent = new Set();
  const pack = (a) => {
    if (!a.isBufferAttribute || a.itemSize !== 3 || !(a.array instanceof Float32Array) || a.isInstancedBufferAttribute) return a;
    let b = done.get(a);
    if (!b) done.set(a, b = smallNormals(a));
    return b;
  };
  group.traverse((o) => {
    const g = o.geometry;
    if (!g || !o.isMesh || sent.has(g)) return;
    sent.add(g);
    if (!g.boundingSphere) g.computeBoundingSphere();
    if (!g.boundingBox) g.computeBoundingBox();      // (what is left to check the shape by: tests/gpu/stadium_same.mjs)
    if (g.attributes.normal && !g.attributes.tangent) g.setAttribute('normal', pack(g.attributes.normal));
    for (const a of [...Object.values(g.attributes), g.index]) if (a?.isBufferAttribute && !a.isInstancedBufferAttribute && a.usage === THREE.StaticDrawUsage) a.onUpload(gone);
  });
}
function gone() { this.array = null; }
function smallNormals(a) {
  const A = a.array, out = new Int8Array((A.length / 3) * 4);
  for (let i = 0, j = 0; i < A.length; i += 3, j += 4) for (let k = 0; k < 3; k++) out[j + k] = Math.round(Math.max(-1, Math.min(1, A[i + k])) * 127);
  return new THREE.BufferAttribute(out, 4, true);
}
