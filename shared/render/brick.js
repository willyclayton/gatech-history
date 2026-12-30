import { SURFACE } from './surface.js';

// Brickwork in running bond: courses of 67.7 mm, bricks 203 mm long. Three things keep it honest at every distance: the
// share of the pixel that is mortar is reckoned exactly (a box filter), and goes over to its mean before a course is as small as a pixel, or the two
// beat; the bricks' own tones go the same way; and what is left far off is patches of a metre or two, soot under ledges' runs and damp at the foot.
// o: mortar (linear), vary: how far one brick differs from the next, dark: the share of overburnt ones, foot: the height of the ground it stands on
export function bond(mat, { mortar = [0.42, 0.38, 0.34], vary = 0.3, dark = 0.07, foot = null } = {}) {
  const f3 = (a) => a.map((v) => v.toFixed(3)).join(',');
  mat.customProgramCacheKey = () => 'bond1-' + [f3(mortar), vary, dark, foot].join('|');
  mat.onBeforeCompile = (sh) => {
    sh.vertexShader = 'varying vec3 vStone;\n' + sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvStone = position;');
    sh.fragmentShader = 'varying vec3 vStone;\n' + SURFACE + sh.fragmentShader.replace('#include <color_fragment>', `#include <color_fragment>
    float laid = 0.0, set = 0.0;
    { float up; vec2 q = faceOf(vStone, up), size = vec2(0.203, 0.0677), w = fwidth(q) / size + 1e-4, h = vec2(0.05, 0.15);
      float row = floor(q.y / size.y); vec2 b = vec2(q.x / size.x + 0.5 * mod(row, 2.0), q.y / size.y);
      vec2 a = b - w * 0.5 + h * 0.5, z = a + w, m = (floor(z) * h + min(fract(z), h) - floor(a) * h - min(fract(a), h)) / w;
      m = mix(m, h, smoothstep(vec2(0.45), vec2(1.1), w));
      laid = m.x + m.y - m.x * m.y; set = 1.0 - smoothstep(0.1, 0.4, w.y);
      float one = speck(vec2(floor(b.x), row)), near = 1.0 - smoothstep(0.35, 1.0, max(w.x, w.y));
      float tone = 1.0 + ${vary.toFixed(3)} * mix(0.0, one - 0.5, near) - 0.32 * mix(${dark.toFixed(3)}, step(1.0 - ${dark.toFixed(3)}, speck(vec2(row, floor(b.x) + 9.0))), near);
      vec3 clay = diffuseColor.rgb * tone * mix(vec3(1.0), vec3(1.06, 0.98, 0.9), (one - 0.5) * near);
      clay *= 0.93 + 0.14 * vnoise(q * vec2(0.55, 0.8));
      diffuseColor.rgb = mix(clay, vec3(${f3(mortar)}), laid * 0.85) * (1.07 - 0.26 * wear(vStone));
      ${foot === null ? '' : `diffuseColor.rgb *= 1.0 - 0.28 * (1.0 - smoothstep(0.0, 0.9, vStone.y - ${(+foot).toFixed(2)} - 0.5 * vnoise(q * vec2(0.9, 0.2))));`} }`)
      // (raked joints: 3 mm behind the bricks' faces, only while they are larger than a pixel)
      .replace('#include <normal_fragment_maps>', '#include <normal_fragment_maps>\nif (set > 0.01) normal = tipped(-vViewPosition, normal, -0.003 * laid * set, faceDirection);');
  };
  return mat;
}
