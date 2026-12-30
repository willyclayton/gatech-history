import * as THREE from 'three';
import { SURFACE } from './surface.js';

// A piece of turf seen from above, made once: thousands of short blades laid one over another, the longest last. r: how light
// the blade is (0.5 on the whole), g: how high it stands (0: the fill or the soil between), b and a: which way its face leans.
// The mipmaps bring it to an even green by themselves, so it cannot shimmer. `size`: metres across; it repeats
export const PILE = 0.64;
let made = null;
export function pile(px = 512, size = PILE) {
  if (made) return made;
  const o = new Uint8Array(px * px * 4); let s = 9176; const rnd = () => ((s = (s * 16807) % 2147483647) / 2147483647), k = px / size;
  for (let i = 0; i < o.length; i += 4) { o[i] = 52; o[i + 1] = 0; o[i + 2] = o[i + 3] = 128; }
  const N = Math.round(size * size * 40000);
  for (let b = 0; b < N; b++) {
    const h = b / N, a = rnd() * 6.2832, L = (0.010 + 0.016 * rnd()) * k, w = (0.0009 + 0.0008 * rnd()) * k, x0 = rnd() * px, y0 = rnd() * px, bend = (rnd() - 0.5) * 0.9, tone = 66 + 74 * h + 62 * (rnd() - 0.5), n = Math.ceil(L * 1.6), tilt = 34 + 60 * rnd(), side = rnd() < 0.5 ? 1 : -1;
    for (let q = 0, x = x0, y = y0; q <= n; q++) {
      const t = q / n, d = a + bend * t, c = Math.cos(d), e = Math.sin(d), hw = Math.max(0.5, w * (1 - 0.6 * t)); x += c * L / n; y += e * L / n;
      for (let u = -Math.ceil(hw); u <= Math.ceil(hw); u++) {
        if (Math.abs(u) > hw + 0.2) continue;
        const i = ((((Math.round(y + c * u) % px) + px) % px) * px + (((Math.round(x - e * u) % px) + px) % px)) * 4;
        o[i] = Math.max(0, Math.min(255, tone * (0.62 + 0.5 * t) * (u === 0 ? 1.08 : 0.94))); o[i + 1] = 255 * h * (0.45 + 0.55 * t); o[i + 2] = 128 - e * tilt * side; o[i + 3] = 128 + c * tilt * side;
      }
    }
  }
  // (evened out, so that far off the turf keeps the colour it was given)
  let m = 0; for (let i = 0; i < o.length; i += 4) m += o[i]; m = 127.5 * px * px / m; for (let i = 0; i < o.length; i += 4) o[i] = Math.min(255, o[i] * m);
  made = new THREE.DataTexture(o, px, px); made.wrapS = made.wrapT = THREE.RepeatWrapping; made.minFilter = THREE.LinearMipmapLinearFilter; made.magFilter = THREE.LinearFilter; made.generateMipmaps = true; made.anisotropy = 8; made.needsUpdate = true;
  return made;
}
// two readings of it, turned and sized apart and mixed in patches, so that the piece is not seen to repeat
export const PILE_GLSL = /* glsl */`
  uniform sampler2D tPile;
  vec4 pileAt(vec2 p, float n) { vec4 a = texture2D(tPile, p / ${PILE}), b = texture2D(tPile, mat2(0.809, 0.588, -0.588, 0.809) * p / ${(PILE * 1.23).toFixed(4)} + 0.37); return mix(a, b, smoothstep(0.42, 0.58, n)); }
`;
// (each blade's face takes the light its own way; wants `pl`, a reading of the pile, in the fragment before it)
export const PILE_LEAN = 'normal = normalize(normal + mat3(viewMatrix) * vec3(pl.b - 0.5, 0.0, pl.a - 0.5) * 1.5);';


// The least one needs for a lawn or a field: blades at one's feet, wear and patches farther out, one even green far off.
// The mesh lies flat; the material's colour (linear) is the turf's mean. `worn`: 0 to 1; `mown`: metres to a mower's band, or 0
export function turf(mat = new THREE.MeshStandardMaterial({ color: 0x4f6b32, roughness: 0.92 }), { worn = 0.4, mown = 0, px = 512 } = {}) {
  mat.onBeforeCompile = (sh) => {
    sh.uniforms.tPile = { value: pile(px) };
    sh.vertexShader = 'varying vec3 vGr;\n' + sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvGr = (modelMatrix * vec4(position, 1.0)).xyz;');
    sh.fragmentShader = 'varying vec3 vGr;\n' + SURFACE + PILE_GLSL + sh.fragmentShader.replace('#include <map_fragment>', `
      vec2 q = vGr.xz, w = fwidth(q); float pa = sqrt(w.x * w.y); vec4 pl = pileAt(q, vnoise(q * 1.7));
      float n1 = vnoise(q * 0.11), n2 = vnoise(q * 0.47 + 9.0), n3 = vnoise(q * 2.1 + 4.0), n4 = vnoise(q * 9.0);
      // (every term goes over to its mean before it is as small as a pixel)
      float b = 1.0 - smoothstep(0.012, 0.08, pa), c = 1.0 - smoothstep(0.04, 0.3, pa), d = 1.0 - smoothstep(0.15, 1.2, pa);
      float used = ${worn.toFixed(2)} * smoothstep(0.35, 0.75, 0.6 * n1 + 0.4 * n2);
      diffuseColor.rgb = mix(diffuseColor.rgb, dot(diffuseColor.rgb, vec3(0.3, 0.55, 0.15)) * vec3(1.35, 1.05, 0.7), 0.6 * used);
      diffuseColor.rgb *= 1.0 + 0.2 * (n1 - 0.5) + 0.2 * (n2 - 0.5) * d + 0.2 * (n3 - 0.5) * c + 0.25 * (n4 - 0.5) * b;
      ${mown ? `diffuseColor.rgb *= 1.0 + 0.09 * clamp(sin(q.x * 3.14159 / ${mown.toFixed(3)}) / max(3.14159 * w.x / ${mown.toFixed(3)}, 0.15), -1.0, 1.0) * (1.0 - smoothstep(0.3, 1.0, w.x / ${mown.toFixed(3)}));` : ''}
      diffuseColor.rgb *= mix(1.0, 0.2 + 1.6 * pl.r, 1.0 - smoothstep(0.02, 0.06, pa));`)
      .replace('#include <normal_fragment_maps>', PILE_LEAN);
  };
  mat.customProgramCacheKey = () => 'turf1-' + worn + '-' + mown;
  return mat;
}
