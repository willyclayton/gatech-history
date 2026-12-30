// A list of numbers that is filled first and handed to the graphics card after, kept in a typed array all along: a plain list takes 8 bytes a
// number and lives on beside the typed copy made of it (the streets' took 210 MB while a phone loaded the page; guidebook 8.21).
import * as THREE from 'three';
export class Grow {
  constructor(Kind = Float32Array) { this.a = new Kind(1 << 14); this.length = 0; }
  push(...v) {
    const n = this.length, m = n + v.length;
    if (m > this.a.length) { const b = new this.a.constructor(Math.max(m, Math.ceil(this.a.length * 1.6))); b.set(this.a); this.a = b; }
    for (let i = 0; i < v.length; i++) this.a[n + i] = v[i];
    return (this.length = m);
  }
  // the numbers as an attribute of exactly their size; the list is empty after it
  attribute(size) { const a = this.a.slice(0, this.length); this.a = null; this.length = 0; return new THREE.BufferAttribute(a, size); }
}

// Everything under `root` to the graphics card now, not with the first picture: the arrays marked `freeAfterUpload` are given up here, stage by
// stage, instead of all standing in memory together until the end of the load (8.21). It draws nothing: each geometry is bound with a count of 0.
let one = null;
export function sendNow(renderer, ...roots) {
  if (!one) {
    const scene = new THREE.Scene(), mesh = new THREE.Mesh(new THREE.BufferGeometry(), new THREE.ShaderMaterial({ vertexShader: 'void main() { gl_Position = vec4(position, 1.0); }', fragmentShader: 'void main() { gl_FragColor = vec4(0.0); }' }));
    mesh.frustumCulled = false; scene.add(mesh); one = { scene, mesh, cam: new THREE.Camera(), rt: new THREE.WebGLRenderTarget(1, 1, { depthBuffer: false }) };
  }
  const was = renderer.getRenderTarget(), auto = renderer.shadowMap.autoUpdate, need = renderer.shadowMap.needsUpdate, none = one.mesh.geometry;
  renderer.shadowMap.autoUpdate = renderer.shadowMap.needsUpdate = false; renderer.setRenderTarget(one.rt);
  for (const r of roots) r?.traverse((o) => {
    const g = o.geometry; if (o.userData.past || o.userData.far || !g?.attributes?.position || !g.attributes.position.array) return;
    if (!g.boundingSphere) g.computeBoundingSphere();
    const { start, count } = g.drawRange; g.setDrawRange(0, 0); one.mesh.geometry = g; renderer.render(one.scene, one.cam); g.setDrawRange(start, count);
  });
  one.mesh.geometry = none; renderer.setRenderTarget(was); renderer.shadowMap.autoUpdate = auto; renderer.shadowMap.needsUpdate = need;
}
