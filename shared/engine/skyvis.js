// How much of the sky each point round the place looked at can see, worked out on the graphics card
// and read by every lit surface (light.js). It makes it dim between two buildings, under a deck or
// a bridge, and open on a lawn, with no light placed by hand (guidebook 5.35).
//
// The solid parts of the model, as they stand in the year shown, are drawn as depth from 32
// directions spread evenly over the sky, one small tile each in one depth sheet (one a frame).
// Then every cell of a 3D grid asks, for each direction, whether anything stands between it and
// the sky, and keeps the share it can see and the mean direction of that share. It has nothing to
// do with the time of day. The ground is left out: it slopes more than a cell is high.
//
// The box follows what is looked at (two sizes: on foot and near the ground, and from the air) and
// is worked out again when that has moved a good part of it, or the year has changed; the grid is
// lined up with the world, so the picture does not jump.
import * as THREE from 'three';
import { SKYVIS } from './light.js';

const DIRS = 32, COLS = 8, ROWS = DIRS / COLS, LAYER = 5, L = 32, FILLS = 8;
const ABOVE = 260;   // m: what stands this far above the box still shades it
const SIZES = [420, 1300];   // m across
const dirs = Array.from({ length: DIRS }, (_, i) => {
  const y = 0.03 + 0.97 * (i + 0.5) / DIRS, r = Math.sqrt(1 - y * y), a = i * 2.399963;
  return new THREE.Vector3(Math.cos(a) * r, y, Math.sin(a) * r);
});
const VERT = 'void main() { gl_Position = vec4(position.xy, 0.0, 1.0); }';

export class SkyVis {
  // casters(): the solid meshes, standing or not (a mesh hidden by its material's year must have a
  // customDepthMaterial that hides it too, as the shadows need); ground(x, z): the ground's height
  constructor(renderer, scene, { small = false, casters, ground }) {
    this.renderer = renderer; this.scene = scene; this.casters = casters; this.ground = ground;
    this.tile = small ? 256 : 512; this.n = small ? 128 : 224;
    const vol = () => {
      const t = new THREE.WebGL3DRenderTarget(this.n, this.n, L, { type: THREE.UnsignedByteType, format: THREE.RGBAFormat, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter, depthBuffer: false, generateMipmaps: false });
      t.texture.minFilter = t.texture.magFilter = THREE.LinearFilter;   // (r170 loses the options of a 3D target: unset, the light changed by whole cells)
      return t;
    };
    this.vol = vol(); this.next = vol();
    this.lo = new THREE.Vector3(); this.hi = new THREE.Vector3();
    this.cams = dirs.map(() => new THREE.OrthographicCamera());
    this.mats = dirs.map(() => new THREE.Matrix4()); this.bias = dirs.map(() => 0);
    this.step = -1; this.ready = false; this.key = NaN;
    this.plain = new THREE.MeshDepthMaterial({ side: THREE.DoubleSide });
    this.quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2)); this.quad.frustumCulled = false;
    this.qs = new THREE.Scene(); this.qs.add(this.quad); this.qc = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
    this.mFill = new THREE.ShaderMaterial({
      depthTest: false, depthWrite: false, vertexShader: VERT,
      uniforms: { sheet: { value: null }, mats: { value: this.mats }, dirs: { value: dirs }, lo: { value: this.lo }, hi: { value: this.hi }, y: { value: 0 }, n: { value: this.n }, bias: { value: this.bias } },
      fragmentShader: /* glsl */`
        uniform highp sampler2DShadow sheet; uniform mat4 mats[${DIRS}]; uniform vec3 dirs[${DIRS}]; uniform float bias[${DIRS}]; uniform vec3 lo, hi; uniform float y, n;
        void main() {
          vec2 uv = gl_FragCoord.xy / n; vec3 cell = vec3((hi.xz - lo.xz) / n, 0.0);
          float a = 0.0; vec3 b = vec3(0.0);
          for (int i = 0; i < ${DIRS}; i++) {
            float s = 0.0;
            // two places in the cell, crossed, so that an edge comes out soft
            for (int k = 0; k < 2; k++) {
              float o = k == 0 ? -0.25 : 0.25, w = mod(float(i), 2.0) < 0.5 ? o : -o;
              vec3 p = vec3(mix(lo.x, hi.x, uv.x) + o * cell.x, y, mix(lo.z, hi.z, uv.y) + w * cell.y);
              vec3 c = (mats[i] * vec4(p, 1.0)).xyz * 0.5 + 0.5;
              c.xy = clamp(c.xy, 0.004, 0.996);
              vec2 t = (c.xy + vec2(mod(float(i), ${COLS}.0), floor(float(i) / ${COLS}.0))) / vec2(${COLS}.0, ${ROWS}.0);
              s += texture(sheet, vec3(t, c.z - bias[i])) * 0.5;
            }
            a += s; b += s * dirs[i];
          }
          gl_FragColor = vec4(a / ${DIRS}.0, b / ${DIRS}.0 * 0.5 + 0.5);
        }`,
    });
    this.mCopy = new THREE.ShaderMaterial({ depthTest: false, depthWrite: false, vertexShader: VERT, uniforms: { t: { value: null }, z: { value: 0 } },
      fragmentShader: 'precision highp sampler3D; uniform sampler3D t; uniform int z; void main() { gl_FragColor = texelFetch(t, ivec3(ivec2(gl_FragCoord.xy), z), 0); }' });
    // until the first is worked out: every cell sees the whole sky, and the strength is nought
    const keep = renderer.getClearColor(new THREE.Color()), ka = renderer.getClearAlpha(), rt = renderer.getRenderTarget();
    renderer.setRenderTarget(this.vol, 0);   // (makes the texture)
    renderer.setRenderTarget(rt); renderer.setClearColor(keep, ka);
    this.vol.texture.isTexture = false;       // (see SKYVIS)
    SKYVIS.uSkyVol.value = this.vol.texture;
  }

  // Called each frame: decides whether to begin again and does the next piece of work.
  // height: how far the camera is above the ground; busy: hold off (a phone's map being moved)
  update(focus, height, key, { busy = false, now = false } = {}) {
    if (this.step < 0) {
      const big = height > (this.size === SIZES[1] ? 130 : 170) ? 1 : 0, S = SIZES[big];
      const cell = S / this.n, snap = cell * 8;
      const cx = Math.round(focus.x / snap) * snap, cz = Math.round(focus.z / snap) * snap;
      if (this.ready && S === this.size && key === this.key && Math.hypot(cx - this.cx, cz - this.cz) < S * 0.16) return;
      if (busy && this.ready) return;
      this.size = S; this.cx = cx; this.cz = cz; this.key = key;
      let y = Infinity;
      for (let i = 0; i <= 12; i++) for (let j = 0; j <= 12; j++) y = Math.min(y, this.ground(cx + (i / 12 - 0.5) * S, cz + (j / 12 - 0.5) * S));
      const high = big ? 90 : 70;
      y = Math.floor((y - 1) / 3) * 3;
      this.lo.set(cx - S / 2, y, cz - S / 2); this.hi.set(cx + S / 2, y + high, cz + S / 2);
      this.step = 0;
    }
    do this.work(); while (now && this.step >= 0);
  }

  work() {
    const r = this.renderer, keep = { rt: r.getRenderTarget(), auto: r.autoClear, need: r.shadowMap.needsUpdate, calls: r.info.render.calls, tris: r.info.render.triangles };
    r.shadowMap.needsUpdate = false; r.autoClear = false;
    const k = this.step++;
    if (k < DIRS) this.depth(k);
    else if (k < DIRS + FILLS) {
      this.mFill.uniforms.sheet.value = this.sheet.depthTexture; this.quad.material = this.mFill;
      for (let l = (k - DIRS) * L / FILLS; l < (k - DIRS + 1) * L / FILLS; l++) {
        this.mFill.uniforms.y.value = THREE.MathUtils.lerp(this.lo.y, this.hi.y, (l + 0.5) / L);
        r.setRenderTarget(this.next, l); r.render(this.qs, this.qc);
      }
    } else {
      // all at once: into the volume the materials read, with its box
      this.mCopy.uniforms.t.value = this.next.texture; this.quad.material = this.mCopy;
      for (let l = 0; l < L; l++) { this.mCopy.uniforms.z.value = l; r.setRenderTarget(this.vol, l); r.render(this.qs, this.qc); }
      const c = this.size / this.n, h = (this.hi.y - this.lo.y) / L;
      Object.assign(SKYVIS.uSkyLo.value, { x: this.lo.x, y: this.lo.y, z: this.lo.z }); Object.assign(SKYVIS.uSkyHi.value, { x: this.hi.x, y: this.hi.y, z: this.hi.z });
      Object.assign(SKYVIS.uSkyK.value, { x: c, y: h, z: 1 });
      this.ready = true; this.step = -1; this.made = (this.made || 0) + 1;
    }
    r.setRenderTarget(keep.rt); r.autoClear = keep.auto; r.shadowMap.needsUpdate = keep.need; r.info.render.calls = keep.calls; r.info.render.triangles = keep.tris;
  }

  depth(i) {
    const T = this.tile, r = this.renderer;
    if (!this.sheet) {
      const d = new THREE.DepthTexture(T * COLS, T * ROWS, THREE.UnsignedIntType);
      d.compareFunction = THREE.LessEqualCompare; d.minFilter = d.magFilter = THREE.LinearFilter;
      this.sheet = new THREE.WebGLRenderTarget(T * COLS, T * ROWS, { depthTexture: d, format: THREE.RedFormat, type: THREE.UnsignedByteType, generateMipmaps: false });
    }
    // a camera out along the direction, framing the box exactly
    const cam = this.cams[i], d = dirs[i], c = this.lo.clone().add(this.hi).multiplyScalar(0.5);
    cam.position.copy(c).addScaledVector(d, 2000); cam.up.set(0, 1, 0); if (d.y > 0.99) cam.up.set(0, 0, 1);
    cam.lookAt(c); cam.updateMatrixWorld();
    const inv = cam.matrixWorld.clone().invert(), b = new THREE.Box3(), p = new THREE.Vector3();
    for (let k = 0; k < 8; k++) b.expandByPoint(p.set(k & 1 ? this.lo.x : this.hi.x, k & 2 ? this.lo.y : this.hi.y, k & 4 ? this.lo.z : this.hi.z).applyMatrix4(inv));
    cam.left = b.min.x; cam.right = b.max.x; cam.bottom = b.min.y; cam.top = b.max.y;
    cam.near = Math.max(1, -b.max.z - ABOVE); cam.far = -b.min.z + 5; cam.updateProjectionMatrix();
    cam.layers.set(LAYER);
    this.mats[i].multiplyMatrices(cam.projectionMatrix, inv); this.bias[i] = 0.45 / (cam.far - cam.near);
    if (i === 0) this.list = this.casters();
    const s = this.sheet, swap = [];
    for (const m of this.list) {
      if (!m.parent) { swap.push(null); continue; }
      const dm = m.customDepthMaterial ?? this.plain;
      swap.push(m.material, dm.side, dm.colorWrite); dm.side = THREE.DoubleSide; m.material = dm; m.layers.enable(LAYER);
    }
    s.scissorTest = false;
    if (i === 0) { s.viewport.set(0, 0, T * COLS, T * ROWS); r.setRenderTarget(s); r.clear(true, true, false); }
    s.viewport.set((i % COLS) * T, Math.floor(i / COLS) * T, T, T); s.scissor.copy(s.viewport); s.scissorTest = true;
    r.setRenderTarget(s);
    const bg = this.scene.background; this.scene.background = null;
    try { r.render(this.scene, cam); } finally {
      this.scene.background = bg;
      let j = 0;
      const back = [];
      for (const m of this.list) { if (swap[j] === null) { j++; continue; } back.push([m, swap[j], swap[j + 1]]); j += 3; }
      for (let q = back.length - 1; q >= 0; q--) { const [m, mat, side] = back[q]; m.material.side = side; m.material = mat; m.layers.disable(LAYER); }
    }
    if (i === DIRS - 1) this.list = null;
  }
}
