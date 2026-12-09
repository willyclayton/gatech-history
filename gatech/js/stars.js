// Stars after dark. A look, not a chart: the points are scattered by rule (no star catalogue is
// read, so no constellation is to be found), brighter ones fewer. How many show is the city's
// doing: a dark sky over the Atlanta of 1885, a few dozen of the brightest over today's glow
// (a rule too: the sky's brightness by year is not recorded). Drawn on the far plane, behind
// everything; dimmed towards the horizon, where the haze and the glow are.
import * as THREE from 'three';
import { mulberry32 } from '../../shared/engine/util.js';
import { BUILD } from './buildings.js';

export function buildStars(n = 2200) {
  const rnd = mulberry32(1885), pos = new Float32Array(n * 3), mag = new Float32Array(n);
  for (let i = 0; i < n; i++) {
    const y = 0.03 + rnd() * 0.97, r = Math.sqrt(1 - y * y), a = rnd() * Math.PI * 2;
    pos.set([Math.cos(a) * r, y, Math.sin(a) * r], i * 3);
    mag[i] = Math.pow(rnd(), 3.2);   // (0 faint ... 1 the few bright ones)
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  geo.setAttribute('aMag', new THREE.BufferAttribute(mag, 1));
  const mat = new THREE.ShaderMaterial({
    uniforms: { uNight: BUILD.uNight, uYear: BUILD.uYear, uPx: { value: 1 } },
    transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: false,
    vertexShader: /* glsl */`
      uniform float uNight, uYear, uPx; attribute float aMag; varying float vA;
      void main() {
        // the faintest star that shows: all of them in 1885, the brightest tenth today
        float glow = smoothstep(1885.0, 2026.0, uYear);
        float limit = mix(0.0, 0.42, glow);
        float a = smoothstep(limit, limit + 0.12, aMag + 0.05) * mix(0.35, 1.0, aMag);
        a *= smoothstep(0.03, 0.3, position.y) * smoothstep(0.75, 1.0, uNight) * mix(1.0, 0.7, glow);
        vA = a;
        vec4 p = projectionMatrix * vec4(mat3(viewMatrix) * position, 1.0);
        gl_Position = a < 0.01 ? vec4(0.0, 0.0, 2.0, 1.0) : p.xyww;
        gl_PointSize = uPx * mix(1.3, 2.6, aMag);
      }`,
    fragmentShader: /* glsl */`
      varying float vA;
      void main() {
        float d = length(gl_PointCoord - 0.5) * 2.0;
        gl_FragColor = vec4(vec3(0.92, 0.95, 1.0) * vA * smoothstep(1.0, 0.2, d), 1.0);
      }`,
  });
  const mesh = new THREE.Points(geo, mat);
  mesh.name = 'stars'; mesh.frustumCulled = false; mesh.renderOrder = -5;
  mesh.onBeforeRender = (renderer) => { mat.uniforms.uPx.value = renderer.getPixelRatio(); };
  return mesh;
}
