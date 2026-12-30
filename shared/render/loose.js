import * as THREE from 'three';
import { SURFACE } from './surface.js';

// Loose ground laid by hand: cinders, clay, crushed stone, a sanded walk; or, with rake: 0, old asphalt and rubber. Worked out in metres
// in the shader from the band's own places (aLie), so that the marks of the drag follow a bend. The material's colour is its mean.
//  rake: how strongly the drag's marks show; worn: metres from the inner edge to the middle of the beaten lane (0: none); damp: 0 to 1;
//  marks: lines painted on it, as GLSL that sets the float m (0 to 1) from the place in the world (vec2 at: x, z), from q (metres from the inner line,
//  metres along), over (aLie.z) and the noises n1 n2 n3 (drawn here, not as strips laid over: those broke into dashes far away)
export function loose(mat, { rake = 0.5, worn = 1.2, damp = 0.5, marks = '' } = {}) {
  mat.onBeforeCompile = (sh) => {
    const at = marks ? 'varying vec3 vMarkAt;\n' : '';
    sh.vertexShader = 'attribute vec3 aLie; varying vec2 vLie;\n' + at + sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvLie = aLie.xy;' + (marks ? ' vMarkAt = vec3((modelMatrix * vec4(position, 1.0)).xz, aLie.z);' : ''));
    sh.fragmentShader = 'varying vec2 vLie;\n' + at + SURFACE + sh.fragmentShader.replace('#include <color_fragment>', `#include <color_fragment>
      vec2 q = vLie, w = fwidth(q); w.y = min(w.y, 2.0); float pa = max(w.x, min(w.y, 4.0 * w.x));
      float n1 = vnoise(q * vec2(0.31, 0.055)), n2 = vnoise(q * vec2(0.9, 0.35) + 5.0), n3 = mix(vnoise(q * vec2(4.1, 2.3) + 9.0), 0.5, smoothstep(0.08, 0.35, pa));
      float grain = mix(speck(floor(q * 70.0)), 0.5, smoothstep(0.004, 0.02, pa)), grit = mix(vnoise(q * 26.0), 0.5, smoothstep(0.012, 0.06, pa));
      float tone = 1.0 + 0.42 * (n1 - 0.5) + 0.34 * (n2 - 0.5) + 0.26 * (n3 - 0.5) + 0.26 * (grit - 0.5) + 0.34 * (grain - 0.5);
      ${rake ? `{ float u = q.x + 0.10 * vnoise(vec2(q.x * 0.7, q.y * 0.21)), a = line(u / 0.11, 0.42, w.x / 0.11), b = line(u / 1.9 + 0.3, 0.10, w.x / 1.9);   // (a drag's teeth, and its edges)
        tone *= 1.0 - ${rake.toFixed(2)} * (0.20 * (a - 0.42) + 0.30 * (b - 0.10)); }` : ''}
      ${worn ? `{ float d = (q.x - ${worn.toFixed(2)}) / 0.75; tone *= 1.0 + 0.20 * exp(-d * d) * (0.5 + n2); }                                 // (the beaten lane: packed, paler)` : ''}
      tone *= 1.0 - ${(0.55 * damp).toFixed(3)} * smoothstep(0.56, 0.86, n1 * 0.6 + n2 * 0.4);                                                 // (where water lay)
      diffuseColor.rgb *= tone;
      ${marks ? `{ vec2 at = vMarkAt.xy; float over = vMarkAt.z, m = 0.0; ${marks}
        diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.80, 0.78, 0.71) * (0.75 + 0.25 * grit), clamp(m, 0.0, 1.0)); }` : ''}`)
      .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
      { float far = smoothstep(0.012, 0.06, max(fwidth(vLie.x), fwidth(vLie.y))); if (far < 1.0) normal = tipped(-vViewPosition, normal, (vnoise(vLie * 26.0) * 0.006 + vnoise(vLie * 61.0) * 0.003) * (1.0 - far), faceDirection); }`);
  };
  mat.customProgramCacheKey = () => ['loose3', rake, worn, damp, marks].join();
  return mat;
}

// A closed band between two lines with as many points each (a running track), level at y; aLie: metres from the inner line, metres along, share of the way across
export function loopBand(inner, outer, y) {
  const n = inner.length, pos = [], lie = [], idx = [];
  let s = 0;
  for (let i = 0; i <= n; i++) {
    const a = inner[i % n], b = outer[i % n], p = i ? inner[i - 1] : a, q = i ? outer[i - 1] : b;
    s += Math.hypot((a[0] + b[0] - p[0] - q[0]) / 2, (a[1] + b[1] - p[1] - q[1]) / 2);
    pos.push(a[0], y, a[1], b[0], y, b[1]); lie.push(0, s, 0, Math.hypot(b[0] - a[0], b[1] - a[1]), s, 1);
  }
  // (facing up whichever way round the lines run)
  let area = 0; for (let i = 0; i < n; i++) { const a = inner[i], b = inner[(i + 1) % n]; area += a[0] * b[1] - b[0] * a[1]; }
  for (let i = 0; i < n; i++) { const k = i * 2; if (area > 0) idx.push(k, k + 2, k + 1, k + 1, k + 2, k + 3); else idx.push(k, k + 1, k + 2, k + 1, k + 3, k + 2); }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('aLie', new THREE.Float32BufferAttribute(lie, 3));
  g.setIndex(idx); g.computeVertexNormals();
  return g;
}

// A kerb round such a band: its top and its two sides, between two closed lines
export function loopKerb(inner, outer, y0, y1) {
  const n = inner.length, pos = [];
  const quad = (a, ya, b, yb, c, yc, d, yd) => pos.push(a[0], ya, a[1], b[0], yb, b[1], c[0], yc, c[1], a[0], ya, a[1], c[0], yc, c[1], d[0], yd, d[1]);
  let area = 0; for (let i = 0; i < n; i++) { const a = inner[i], b = inner[(i + 1) % n]; area += a[0] * b[1] - b[0] * a[1]; }
  const [I, O] = area > 0 ? [inner, outer] : [inner.slice().reverse(), outer.slice().reverse()];
  for (let i = 0; i < n; i++) {
    const j = (i + 1) % n;
    quad(I[i], y1, I[j], y1, O[j], y1, O[i], y1); quad(O[i], y1, O[j], y1, O[j], y0, O[i], y0); quad(I[j], y1, I[i], y1, I[i], y0, I[j], y0);
  }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.computeVertexNormals();
  return g;
}
