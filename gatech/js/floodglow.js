// The stadium's floodlights as the eye sees them at a night game: a hard white star at each bank of
// lamps, and the haze over the bowl lit from inside. The light on the field and the stands is the
// point light in main.js; this is only what hangs in the air. The banks are found in the stadium's
// own geometry (whatever carries the lamps' material in the year shown), so nothing here has to
// know where they are.
import * as THREE from 'three';
import { setBanks } from './floodlight.js';

const MAX = 24;

export class FloodGlow {
  constructor(app) {
    this.app = app; this.key = '';
    const geo = new THREE.InstancedBufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(new Float32Array([-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0]), 3));
    geo.setIndex([0, 1, 2, 0, 2, 3]);
    this.at = new THREE.InstancedBufferAttribute(new Float32Array(MAX * 4), 4);
    geo.setAttribute('aAt', this.at); geo.instanceCount = 0;
    this.mat = new THREE.ShaderMaterial({
      uniforms: { uOn: { value: 0 } }, transparent: true, depthWrite: false, depthTest: true, fog: false, blending: THREE.AdditiveBlending,
      vertexShader: /* glsl */`
        attribute vec4 aAt; varying vec2 vP; varying float vHaze;
        void main() {
          vP = position.xy; vHaze = step(20.0, aAt.w);
          vec4 c = viewMatrix * vec4(aAt.xyz, 1.0);
          // (a star keeps some size on the screen however far off it is; and stands before its own lamps)
          float s = vHaze > 0.5 ? aAt.w : max(aAt.w, -c.z * 0.030);
          c.xy += position.xy * s * (vHaze > 0.5 ? vec2(1.0, 0.42) : vec2(1.0));
          c.xyz *= 1.0 - min(13.0 / max(-c.z, 7.0), 0.5) * (1.0 - vHaze);
          gl_Position = projectionMatrix * c;
        }`,
      fragmentShader: /* glsl */`
        uniform float uOn; varying vec2 vP; varying float vHaze;
        void main() {
          float r = length(vP); if (r > 1.0) discard;
          float a;
          if (vHaze > 0.5) a = pow(1.0 - r, 2.0) * 0.075;
          else {
            float core = exp(-r * r * 60.0) * 7.0, halo = pow(1.0 - r, 3.0) * 0.34;
            float ray = pow(max(0.0, 1.0 - abs(vP.y) * 26.0), 2.0) * pow(1.0 - abs(vP.x), 4.0) * 0.45;
            a = core + halo + ray;
          }
          gl_FragColor = vec4(vec3(0.93, 0.97, 1.0) * a * uOn, 1.0);
          #include <tonemapping_fragment>
          #include <colorspace_fragment>
        }`,
    });
    this.mesh = new THREE.Mesh(geo, this.mat);
    this.mesh.name = 'flood-glow'; this.mesh.frustumCulled = false; this.mesh.renderOrder = 6; this.mesh.visible = false; this.mesh.raycast = () => {};
    app.scene.add(this.mesh);
  }
  // the banks of the year: the middle of every mesh that carries lamps, near ones taken together
  find() {
    const { landmarks, terrain } = this.app, F = terrain.field, mats = new Set(landmarks.litMats || []), out = [];
    const box = new THREE.Box3(), c = new THREE.Vector3();
    landmarks.group.updateWorldMatrix(true, true);
    const go = (o) => {
      if (!o.visible) return;
      if (o.isMesh && mats.has(o.material) && o.geometry.attributes.position) {
        if (!o.geometry.boundingBox) o.geometry.computeBoundingBox();
        box.copy(o.geometry.boundingBox).applyMatrix4(o.matrixWorld).getCenter(c);
        const near = Math.hypot(c.x - F.cx, c.z - F.cz) < 170 && box.max.y - box.min.y < 14;
        if (near && !out.some((q) => q.distanceTo(c) < 5)) out.push(c.clone());
      }
      for (const k of o.children) go(k);
    };
    go(landmarks.group);
    return out.slice(0, MAX - 1);
  }
  update(on) {
    this.mesh.visible = on > 0.02;
    if (!this.mesh.visible) return;
    this.mat.uniforms.uOn.value = on;
    const key = Math.floor(this.app.clock.year);
    if (key === this.key) return;
    this.key = key;
    const L = this.find(), F = this.app.terrain.field;
    L.forEach((p, i) => this.at.setXYZW(i, p.x, p.y, p.z, 11));
    if (L.length) this.at.setXYZW(L.length, F.cx, this.app.terrain.heightAt(F.cx, F.cz) + 30, F.cz, 175);
    this.mesh.geometry.instanceCount = L.length ? L.length + 1 : 0;
    this.at.needsUpdate = true; this.count = L.length;
    setBanks(L, F, this.app.terrain.heightAt(F.cx, F.cz));
  }
}
