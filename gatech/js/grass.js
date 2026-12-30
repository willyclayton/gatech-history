// Grass blades round the viewer at street level: tufts of single blades on a grid that follows the camera, kept only where
// the land-cover map says lawn (not on walks, streets, plazas or water). Far
// away the lawn is the ground's own texture; within ~35 m these give it depth.
import * as THREE from 'three';
import { BUILD } from './buildings.js';
import { TEX } from '../../shared/engine/materials.js';

// one tuft of mown lawn: single blades about one root, each its own way, height and lean, 0.3 m across
// (until 23 December 2026 three crossed cards with a picture of blades: once the light was right
// they read as dark stars laid on the lawn)
function tuft(blades) {
  let s = 4242;
  const rnd = () => ((s = (s * 16807) % 2147483647) / 2147483647), pos = [], nrm = [], tip = [];
  for (let b = 0; b < blades; b++) {
    const a = rnd() * Math.PI * 2, x = (rnd() - 0.5) * 0.32, z = (rnd() - 0.5) * 0.32, w = 0.0035 + rnd() * 0.0025, h = 0.055 * (0.65 + rnd() * 0.6), lean = h * (0.25 + rnd() * 0.75), la = rnd() * Math.PI * 2;
    const c = Math.cos(a) * w, q = Math.sin(a) * w, lx = Math.cos(la) * lean, lz = Math.sin(la) * lean;
    pos.push(x - c, 0, z - q, x + c, 0, z + q, x + lx, h, z + lz); tip.push(0, 0, 1);
    const n = new THREE.Vector3(lx * 6, 0.6, lz * 6).normalize();
    for (let k = 0; k < 3; k++) nrm.push(n.x, n.y, n.z);
  }
  const g = new THREE.InstancedBufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(nrm, 3)); g.setAttribute('aTip', new THREE.Float32BufferAttribute(tip, 1));
  return g;
}

export class Grass {
  // terrain: heightAt; land: the ground's land-cover texture (r road, g grass, b paving) and its frame
  constructor({ breeze, terrain, land, walks, landFrame, quality = 'high' }) {
    this.terrain = terrain;
    this.R = quality === 'low' ? 14 : quality === 'medium' ? 20 : 26;     // radius (m)
    this.step = quality === 'low' ? 0.5 : quality === 'medium' ? 0.36 : 0.3;   // spacing (m)
    const n = Math.ceil((this.R * 2) / this.step);
    this.n = n;
    const count = n * n;
    this.offs = new Float32Array(count * 4);         // x, y, z, seed
    const ig = tuft(quality === 'high' ? 9 : 6);
    ig.instanceCount = count;
    this.attr = new THREE.InstancedBufferAttribute(this.offs, 4);
    this.attr.setUsage(THREE.DynamicDrawUsage);
    ig.setAttribute('aOff', this.attr);
    const mat = new THREE.MeshStandardMaterial({ side: THREE.DoubleSide, roughness: 0.8 });
    const U = { uBreeze: breeze, tLand: { value: land }, tWalk: { value: walks }, tCover: { value: TEX.cover }, uNoiseG: { value: TEX.noise }, tLawn: { value: TEX.lawn || TEX.grass }, uLand: { value: landFrame }, uCam: { value: new THREE.Vector3() }, uR: { value: this.R }, uYear: BUILD.uYear };
    mat.onBeforeCompile = (sh) => {
      Object.assign(sh.uniforms, U);
      sh.vertexShader = sh.vertexShader
        .replace('#include <common>', `#include <common>
          attribute vec4 aOff; attribute float aTip; uniform float uBreeze; uniform sampler2D tCover, tLand, tWalk, uNoiseG, tLawn; uniform vec3 uLand; uniform vec3 uCam; uniform float uR, uYear;
          varying float vTip; flat out vec3 vBlade; flat out vec3 vLean;`)
        .replace('#include <begin_vertex>', `#include <begin_vertex>
          vec2 luv = (aOff.xz - uLand.xy) / uLand.z;
          vec4 L = texture2D(tLand, luv), W = texture2D(tWalk, luv);
          // lawn and yards: not on streets, lots, plazas or walks
          float lawn = (1.0 - smoothstep(0.15, 0.4, L.r)) * (1.0 - smoothstep(0.15, 0.4, L.b)) * (1.0 - smoothstep(0.08, 0.3, W.g)) * step(luv.x, 1.0) * step(0.0, luv.x) * step(luv.y, 1.0) * step(0.0, luv.y);
          { vec3 K = texture2D(tCover, luv).rgb; lawn *= 1.0 - smoothstep(0.35, 0.5, mix(K.r, K.g, smoothstep(2005.0, 2012.0, uYear))) * smoothstep(1990.0, 2000.0, uYear) * (1.0 - L.g);
            lawn *= 1.0 - 0.95 * smoothstep(0.42, 0.28, K.b) * smoothstep(1990.0, 2000.0, uYear) * (1.0 - L.g); }   // (paved, or leaves and straw, by the photographs: ground.js)
          float d = length(aOff.xz - uCam.xz);
          float k = lawn * (1.0 - smoothstep(uR * 0.45, uR, d)) * step(1925.0, uYear);
          transformed.xz = mat2(gC, -gS, gS, gC) * transformed.xz * step(0.02, k);
          transformed.y *= k * (0.75 + 0.6 * fract(aOff.w * 7.3));
          // Gusts pass across adjacent tufts. Keep the roots planted.
          transformed.xz += vec2(0.012, 0.004) * sin(dot(aOff.xz, vec2(0.68, 0.34)) - uBreeze * 1.8) * aTip * k;
          transformed += aOff.xyz;
          vTip = aTip;
          // the colour is the lawn's own under it (ground.js: its picture, its greener and drier patches)
          vec4 nz = textureLod(uNoiseG, aOff.xz / 300.0, 0.0), nzl = textureLod(uNoiseG, aOff.xz / 17.0 + 0.61, 0.0);
          vBlade = textureLod(tLawn, aOff.xz / 3.0, 3.0).rgb * mix(vec3(1.42, 1.16, 1.5), vec3(1.03, 0.90, 1.5), step(140.0, aOff.x) * step(aOff.x, 215.0) * step(-60.0, aOff.z) * step(aOff.z, 125.0)) * mix(0.85, 1.05, nz.g)
            * mix(vec3(1.0), vec3(1.12, 1.04, 0.72), smoothstep(0.55, 0.8, nzl.r) * 0.55) * mix(vec3(1.0), vec3(0.82, 0.95, 0.8), smoothstep(0.5, 0.75, nzl.g) * 0.45)
            * mix(vec3(1.0), vec3(1.16, 1.06, 0.78), fract(aOff.w * 17.1) * 0.7);`)
        .replace('#include <beginnormal_vertex>', `float gA = aOff.w * 6.2831, gC = cos(gA), gS = sin(gA);
          vec3 objectNormal = normal; objectNormal.xz = mat2(gC, -gS, gS, gC) * objectNormal.xz; vLean = normalMatrix * objectNormal;`);
      sh.fragmentShader = sh.fragmentShader
        .replace('#include <common>', '#include <common>\nvarying float vTip; flat in vec3 vBlade; flat in vec3 vLean;')
        .replace('#include <map_fragment>', 'diffuseColor.rgb = vBlade * mix(0.72, 1.4, clamp(vTip, 0.0, 1.0));')
        // (one direction for the whole blade, both faces: on a blade thinner than a pixel anything
        // blended along it can land far outside its ends)
        .replace('#include <normal_fragment_begin>', 'vec3 normal = normalize(vLean); vec3 nonPerturbedNormal = normal;');
    };
    mat.customProgramCacheKey = () => 'gt-grass-3';
    this.U = U;
    this.mesh = new THREE.Mesh(ig, mat);
    this.mesh.frustumCulled = false;
    this.mesh.receiveShadow = true;
    this.mesh.name = 'grass';
    this.cell = [NaN, NaN];
  }

  // follow the camera (re-lay the grid when it moves a cell); hide when high up
  update(camera, on = true) {
    const p = camera.position;
    const g = this.terrain.heightAt(p.x, p.z, 0, this.terrain.now);
    const visible = on && p.y - g < 40;
    this.mesh.visible = visible;
    if (!visible) return;
    this.U.uCam.value.copy(p);
    const cx = Math.round(p.x / this.step), cz = Math.round(p.z / this.step);
    const Y = this.terrain.now, now = this.terrain.yards && Y >= 1967 ? Y : 0;      // (paving, and from SOUTH another ground)
    if (cx === this.cell[0] && cz === this.cell[1] && now === this.cell[2]) return;
    this.cell = [cx, cz, now];
    const n = this.n, h = Math.floor(n / 2), o = this.offs;
    let i = 0;
    for (let a = 0; a < n; a++) {
      for (let b = 0; b < n; b++) {
        const gx = cx + a - h, gz = cz + b - h;
        // a fixed jitter per grid point, so the clumps stay put as the grid moves
        const r1 = Math.abs(Math.sin(gx * 12.9898 + gz * 78.233) * 43758.5453) % 1;
        const r2 = Math.abs(Math.sin(gx * 39.346 + gz * 11.135) * 24634.6345) % 1;
        const x = (gx + r1 - 0.5) * this.step, z = (gz + r2 - 0.5) * this.step;
        // (none comes up through the stadium's paving)
        const y = this.terrain.heightAt(x, z, 0, Y);
        o[i++] = x; o[i++] = now && this.terrain.floorAt(x, z, Y) > y + 0.01 ? y - 5 : y; o[i++] = z; o[i++] = (r1 * 7.13 + r2) % 1;
      }
    }
    this.attr.needsUpdate = true;
  }
}
