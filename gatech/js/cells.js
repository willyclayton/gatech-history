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
export const LOD = { uEye: { value: new THREE.Vector3() }, meshes: [] };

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
export function cell(parent, sphere, near, far, make, era = null) {
  LOD.meshes.push({ parent, sphere, near, far, make, era, mesh: null });
}

// each frame: the camera's place to the shaders, and each cell's mesh on or off
export function updateCells(camera, year) {
  const e = LOD.uEye.value.copy(camera.position);
  for (const c of LOD.meshes) {
    const d = e.distanceTo(c.sphere.center);
    const on = d - c.sphere.radius < c.far && d + c.sphere.radius > c.near && (!c.era || (year >= c.era[0] && year < c.era[1]));
    if (on && !c.mesh) {
      const m = c.mesh = c.make();
      if (m.isInstancedMesh) m.boundingSphere = c.sphere;
      m.frustumCulled = true;
      m.matrixAutoUpdate = false;       // (it stands at the origin: not composed each frame)
      c.parent.add(m);
    }
    if (c.mesh) c.mesh.visible = on;
  }
}

// GLSL: a pattern over the screen's pixels, even and without clumps (interleaved gradient noise),
// to fade one form into another without transparency
export const DITHER = 'float gtDither() { return fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(0.06711056, 0.00583715)))); }';
