import * as THREE from 'three';
import { FANS, FANS_NEEDS, PLAIN_CLOTHES } from './people.js';

export const HASH = 'float hCrowd(vec2 p) { return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }';

// The benches, worked out in the seats' shader and not built: the stands are steps, and on every step stands a board on
// legs, with the dark under it and its shadow on the step. A stand is one profile, the same in every row, so the line of
// sight is followed in that profile alone: down through the line of the rows' noses to a tread or a riser, past the
// boards of the rows before it. Four lines to a pixel, spread over what the pixel takes in; once that is a whole row they
// give its true mean, so rows run into one tone far off by themselves and never beat with the pixels.
// (uv: along the profile in rows and rises; all lengths in metres)
export const BENCHES = /* glsl */`
struct Row { vec3 c, n; float sun, shade, metal; };
// where a line meets a board (normalised profile): the distance and the face, 1 top, 2 front, 3 back, 4 under
float board(vec2 p, vec2 d, vec4 box, out float face) {
  vec2 inv = 1.0 / d, a = (box.xy - p) * inv, b = (box.zw - p) * inv, lo = min(a, b), hi = max(a, b);
  float t = max(lo.x, lo.y);
  face = lo.x > lo.y ? (d.x > 0.0 ? 2.0 : 3.0) : (d.y < 0.0 ? 1.0 : 4.0);
  return t < min(hi.x, hi.y) ? t : 1e5;
}
bool benchAt(float u, float every) { return (0.5 - abs(fract(u + 0.5) - 0.5)) * every > 0.55; }   // (an aisle is where u is a whole and a half)
Row rowOf(vec2 F, vec2 d, float dAlong, float reach, vec3 sun, float sunAlong, float along, float aisleU, float every, vec2 TR, float seat, bool club, float fine) {
  // (F: a point of the line; into the profile where it crosses the noses)
  float s = (F.x - F.y) / max(d.x - d.y, 1e-3), q = F.x - s * d.x, k = floor(q), t0 = -s;
  float tTread = d.y < 0.0 ? (q - k) / -d.y : 1e5, tRise = d.x > 0.0 ? (k + 1.0 - q) / d.x : 1e5, t = min(tTread, tRise), face = tTread < tRise ? 5.0 : 6.0;
  vec2 mid = vec2(0.7, 0.125 / TR.x);
  vec4 B = vec4(mid.x - mid.y, (seat > 1.5 && seat < 2.5 ? 0.40 : 0.395) / TR.y, mid.x + mid.y, 0.44 / TR.y);
  vec4 K = vec4(mid.x + mid.y + 0.01 / TR.x, 0.46 / TR.y, mid.x + mid.y + 0.05 / TR.x, 0.84 / TR.y);   // (a chair's back)
  float row = k, dir = d.x > 0.0 ? -1.0 : 1.0; vec2 p = vec2(q - k);
  bool leg = false;
  for (int i = 0; i < 3; i++) {
    float j = float(i) * dir, f; vec2 pj = p - j;
    if (k + j < -0.5) continue;
    float h = board(pj, d, B, f);
    if (h < t && h - t0 > -reach && benchAt(aisleU + dAlong * (h + t0) / every, every)) { t = h; face = f; row = k + j; leg = false; }
    if (club) { h = board(pj, d, K, f); if (h < t && h - t0 > -reach) { float a = abs(fract((along + dAlong * (h + t0)) / 0.5) - 0.5); if (a < 0.46 && pj.y + d.y * h < K.w - 0.09 / TR.y * smoothstep(0.26, 0.46, a) && benchAt(aisleU + dAlong * (h + t0) / every, every)) { t = h; face = 7.0 + step(0.5, abs(f - 1.0)); row = k + j; leg = false; } } }
    // its legs, every 1.5 m (under aluminium broad T-shaped brackets every 1.2 m): flat bars under the middle of the board
    if (fine > 0.0 && abs(d.x) > 1e-3) {
      h = (mid.x - pj.x) / d.x; float y = pj.y + d.y * h;
      if (h < t && h - t0 > -reach && y > 0.0 && y < B.y && abs(fract((along + dAlong * (h + t0)) / (seat < 0.5 ? 1.2 : 1.5)) - 0.5) < (seat < 0.5 ? (y > B.y * 0.75 ? 0.1 : 0.04) : 0.02) && benchAt(aisleU + dAlong * (h + t0) / every, every)) { t = h; face = 2.0; row = k + j; leg = true; }
    }
  }
  vec2 at = p + d * t - (row - k);                     // (in the row's own cell: 0 to 1 along the tread, up from it)
  float al = along + dAlong * (t + t0), aU = aisleU + dAlong * (t + t0) / every; bool has = benchAt(aU, every);
  Row r; r.metal = 0.0; r.shade = 1.0; r.sun = 1.0;
  float plankId = hCrowd(vec2(floor(al / 3.66 + row * 0.37), row)), wood = seat > 0.5 ? 1.0 : 0.0;
  bool onBoard = face < 4.5 || face > 6.5;
  r.n = face == 1.0 || face == 5.0 || face == 7.0 ? vec3(0.0, 1.0, 0.0) : face == 3.0 ? vec3(1.0, 0.0, 0.0) : face == 4.0 ? vec3(0.0, -1.0, 0.0) : vec3(-1.0, 0.0, 0.0);
  if (onBoard) {
    if (leg) { r.c = seat < 0.5 ? vec3(0.44, 0.45, 0.46) : vec3(0.3, 0.3, 0.29); r.shade = seat < 0.5 ? 0.72 : 0.55; }
    else {
      if (club) { r.c = vec3(0.65, 0.54, 0.315); if (face > 6.5) r.c *= 1.0 - 0.3 * fine * pow(2.0 * abs(fract(al / 0.5) - 0.5), 4.0); }      // (a shell of plastic, its edges turned from one)
      else if (seat < 0.5) { r.c = vec3(0.72, 0.715, 0.7); r.metal = 1.0; if (face == 1.0) r.c *= 1.0 - 0.13 * fine * step(0.72, fract((at.x - B.x) * TR.x / 0.05)); }
      else if (seat < 1.5) r.c = vec3(0.43, 0.415, 0.365);
      else if (seat < 2.5) r.c = vec3(0.54, 0.455, 0.35);
      else r.c = vec3(0.285, 0.31, 0.285);
      r.c *= 1.0 + (plankId - 0.5) * mix(0.07, 0.3, wood);
      if (wood > 0.5) r.c *= 1.0 + (hCrowd(vec2(floor(at.x * TR.x / 0.012), floor(al / 0.7) + row)) - 0.5) * 0.16 * fine;
      if (face == 1.0) r.c *= 1.0 - 0.45 * fine * step(abs(fract(al / 3.66 + row * 0.37) - 0.5), 0.0016) ;      // (where two boards meet)
      r.shade = face == 1.0 || face > 6.5 ? 1.0 : face == 2.0 ? 0.8 : 0.36;
    }
  } else {
    vec3 floorC = seat < 0.5 ? vec3(0.64, 0.636, 0.62) : seat < 1.5 ? vec3(0.53, 0.518, 0.48) : seat < 2.5 ? vec3(0.46, 0.39, 0.305) : vec3(0.5, 0.49, 0.45);
    if (face == 5.0) {
      r.c = has ? (club ? vec3(0.42, 0.39, 0.33) : floorC) : vec3(0.55, 0.535, 0.485) * (seat > 1.5 && seat < 2.5 ? 0.78 : 1.0);
      // litter, spills and feet leave the middle of the step darker than its nose; the nose worn pale
      float o = at.x * TR.x;
      r.c *= 1.0 - 0.1 * smoothstep(0.03, 0.12, o) + 0.05 * (1.0 - smoothstep(0.0, 0.035, o));
      r.shade = has ? 1.0 - 0.28 * smoothstep(B.x * TR.x - 0.3, B.x * TR.x + 0.06, o) : 1.0 - 0.1 * smoothstep(TR.x - 0.3, TR.x, o);
      if (has && wood > 0.5) r.c *= mix(vec3(1.0), vec3(1.0, 0.965, 0.89), smoothstep(0.1, 0.5, o));                 // (leaves and earth under the boards)
      if (seat > 1.5 && seat < 2.5) r.c *= 1.0 - 0.6 * fine * step(0.93, fract(o / 0.255));                    // (gaps between the foot boards)
    } else {
      r.c = has ? floorC * (seat < 0.5 ? 0.93 : 0.98) : vec3(0.52, 0.505, 0.455) * (seat > 1.5 && seat < 2.5 ? 0.8 : 1.0);
      if (seat > 1.5 && seat < 2.5) r.c *= at.y > 0.62 ? 1.0 : 0.45;                                          // (open under a timber row)
      r.shade = has ? 0.7 + 0.2 * smoothstep(0.7, 1.0, at.y) : 0.85 + 0.15 * at.y;   // (the board before it takes half its sky)
    }
  }
  // the sun: past the row's own board, the two toward it, and the noses above
  if (sun.y > 0.0) {
    vec2 l = vec2(sun.x, sun.y); vec2 o = at + r.n.xy * 0.004 / TR; float f;
    if (dot(r.n.xy, sun.xy * TR) <= 0.0) r.sun = 0.0;
    else for (int i = 0; i < 2; i++) {
      float j = float(i) * (l.x > 0.0 ? 1.0 : -1.0), h = board(o - j, l, B, f);
      if (onBoard && i == 0) continue;
      if (h > 0.0 && h < 1e4 && benchAt(aU + sunAlong * h / every, every)) r.sun = 0.0;
      if (club) { h = board(o - j, l, K, f); if (h > 0.0 && h < 1e4) r.sun = 0.0; }
    }
    if (l.x > 0.0 && o.y + (1.0 - o.x) * l.y / l.x < 1.0) r.sun = 0.0;
    // (a step in a board's shade is never as dark as open shade: the sunlit concrete an arm's length off throws a fifth of its light on it)
    if (!onBoard) r.sun = max(r.sun, 0.2);
  }
  return r;
}`;

// The steps themselves, bare: a straight stand in its own axes. x runs along the front, z into the stand, y up; the first
// tread's front edge is at the origin. Two rows of numbers are all the shader needs.
export function stepsGeometry({ rows, length, tread = 0.76, rise = 0.4 }) {
  const pos = [], q = (a, b, c, d) => pos.push(...a, ...b, ...c, ...a, ...c, ...d), L = length / 2;
  for (let k = 0; k < rows; k++) {
    const y = k * rise, z = k * tread;
    q([-L, y, z], [-L, y, z + tread], [L, y, z + tread], [L, y, z]);
    if (k) q([-L, y - rise, z], [-L, y, z], [L, y, z], [L, y - rise, z]);
  }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.computeVertexNormals();
  return g;
}

// A material for those steps: benches, and people on them, all in the shader.
//  kind: 0 aluminium, 1 weathered boards on concrete, 2 timber, 3 dark painted boards; aisle: metres from one to the next;
//  crowd: 0 to 1, how full (null: none compiled in); clothes: GLSL as PLAIN_CLOTHES; topMean: the clothes' mean colour, linear.
//  material.userData: fill, breeze (uniforms). The mesh may be moved and turned, not stretched. The first light must be the sun.
export function rowsMaterial({ tread = 0.76, rise = 0.4, kind = 0, aisle = 12, crowd = null, clothes = PLAIN_CLOTHES, topMean = [0.36, 0.3, 0.28] } = {}) {
  const m = new THREE.MeshStandardMaterial({ roughness: 0.85, side: THREE.DoubleSide, shadowSide: THREE.DoubleSide }), people = crowd !== null;
  const U = m.userData = { fill: { value: crowd ?? 0 }, breeze: { value: 0 } };
  m.onBeforeCompile = (sh) => {
    Object.assign(sh.uniforms, { uFill: U.fill, uBreeze: U.breeze, uTopM: { value: new THREE.Vector3(...topMean) } });
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vAt, vEye; varying mat3 vTurn;')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\nvAt = position; vTurn = mat3(modelMatrix); vEye = transpose(vTurn) * (cameraPosition - modelMatrix[3].xyz);');
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', `#include <common>
      varying vec3 vAt, vEye; varying mat3 vTurn; float gSun = 1.0, gShade = 1.0, gMetal = 0.0; vec3 gN;
      ${HASH}\n${BENCHES}\n${people ? FANS_NEEDS + clothes + FANS : ''}`)
      .replace('#include <map_fragment>', `{
        const vec2 TR = vec2(${tread.toFixed(4)}, ${rise.toFixed(4)}); const float every = ${aisle.toFixed(3)};
        vec3 way = vAt - vEye, d3 = normalize(way), sun = vec3(0.0, -1.0, 0.0); float dist = length(way);
        #if NUM_DIR_LIGHTS > 0
          sun = transpose(vTurn) * (vec4(directionalLights[0].direction, 0.0) * viewMatrix).xyz;
        #endif
        vec2 F = vAt.zy / TR; if (abs(normalize(cross(dFdx(vAt), dFdy(vAt))).y) > 0.5) F.y = floor(F.y + 0.5); else F.x = floor(F.x + 0.5);
        vec2 d = d3.zy / TR; if (abs(d.x) < 1e-4) d.x = 1e-4; if (abs(d.y) < 1e-4) d.y = -1e-4;
        float px = dist * length(vec2(length(dFdx(d3)), length(dFdy(d3)))) * 0.75, across = abs(d3.y * TR.x - d3.z * TR.y) / length(TR);
        float wide = min(1.0, px / max(across, 0.02) / length(TR)), fine = 1.0 - smoothstep(0.012, 0.05, px), aisleU = vAt.x / every;
        vec3 s = vec3(sun.z / TR.x, sun.y / TR.y, 0.0); if (abs(s.x) < 1e-4) s.x = 1e-4;
        vec3 c = vec3(0.0), n = vec3(0.0); float su = 0.0, sh = 0.0, me = 0.0;
        if (d.x - d.y < 0.02) { c = vec3(0.24); gShade = 0.6; gSun = 1.0; gN = normalize(cross(dFdx(vAt), dFdy(vAt))); if (dot(gN, d3) > 0.0) gN = -gN; }   // (from under the stand: no row's top is met, only the steps' plain underside)
        else {
        for (int i = 0; i < 4; i++) {
          Row r = rowOf(F + (float(i) - 1.5) * 0.25 * wide, d, d3.x, dist - 0.1, s, sun.x, vAt.x, aisleU, every, TR, ${kind.toFixed(1)}, false, fine);
          c += r.c * r.c * r.shade; n += r.n * r.shade; su += r.sun; sh += r.shade; me += r.metal;
        }
        c = pow(sqrt(c / max(sh, 0.01)), vec3(2.2)) * 1.6; gShade = sh * 0.25; gSun = su * 0.25; gMetal = me * 0.25; n = normalize(n + vec3(0.0, 0.02, 0.0));
        gN = vec3(0.0, n.y, n.x);
        ${people ? `vec3 fc, fn; float lit, a = fans(F, TR, d3.zyx, vAt.x, aisleU, every, vec4(0.0), px, dist - 0.1, 0.0, (vTurn * vAt), fc, fn, lit);
        if (benchAt(aisleU, every)) c *= 1.0 - 0.5 * uFill * (1.0 - a);   // (feet, bags and coats nobody painted)
        c = mix(c, fc, a); gSun = mix(gSun, lit, a); gShade = mix(gShade, 0.72 + 0.5 * lit, a); gMetal *= 1.0 - a; gN = normalize(mix(gN, fn.zyx, a) + vec3(0.0, 1e-4, 0.0));` : ''}
        }
        diffuseColor.rgb *= c;
      }`)
      .replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\nroughnessFactor = mix(roughnessFactor, 0.68, gMetal);')
      .replace('#include <metalnessmap_fragment>', '#include <metalnessmap_fragment>\nmetalnessFactor = 0.22 * gMetal;')
      .replace('#include <normal_fragment_maps>', 'normal = normalize(mat3(viewMatrix) * (vTurn * gN));')
      // (what is painted takes its own light, not that of the step it is painted on)
      .replace('#include <lights_fragment_end>', '#include <lights_fragment_end>\nreflectedLight.directDiffuse *= gSun; reflectedLight.directSpecular *= gSun; reflectedLight.indirectDiffuse *= gShade; reflectedLight.indirectSpecular *= gShade * gShade;');
  };
  m.customProgramCacheKey = () => ['rows13', tread, rise, kind, aisle, people, clothes.length].join();
  return m;
}
