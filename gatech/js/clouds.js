// Fair-weather cumulus over Atlanta: a layer of vapour from 1,200 to 2,100 m, walked through ray
// by ray with the sun's light coming into it. That is far too much work for every frame, so it is
// done once for a place of the sun, into a round map of the whole sky, a strip a frame, and again
// when the sun has moved 1.5 degrees (guidebook 5.35). The map holds how much of the sun's and of
// the sky's light each cloud sends to the eye and how much sky it hides; the colours are put on
// when it is drawn, so they follow the time of day at once. Where the clouds stand is made up.
// (Until 23 December 2026: a flat sheet of noise 1.8 km up.)
import * as THREE from 'three';

const NOISE = 64, STRIPS = 8, COVER = 0.45;
const VERT = 'void main() { gl_Position = vec4(position.xy, 0.0, 1.0); }';

const NOISE_FRAG = /* glsl */`
  uniform float z;
  vec3 h33(vec3 p, float n) { p = mod(p, n); p = fract(p * vec3(0.1031, 0.1030, 0.0973)); p += dot(p, p.yxz + 33.33); return fract((p.xxy + p.yxx) * p.zyx); }
  float worley(vec3 p, float n) { p *= n; vec3 i = floor(p), f = fract(p); float d = 1.0;
    for (int x = -1; x <= 1; x++) for (int y = -1; y <= 1; y++) for (int w = -1; w <= 1; w++) { vec3 o = vec3(float(x), float(y), float(w)), q = o + h33(i + o, n) - f; d = min(d, dot(q, q)); }
    return 1.0 - sqrt(d); }
  float grad(vec3 p, float n) { p *= n; vec3 i = floor(p), f = fract(p), u = f * f * f * (f * (f * 6.0 - 15.0) + 10.0); float s = 0.0;
    for (int k = 0; k < 8; k++) { vec3 o = vec3(float(k & 1), float((k >> 1) & 1), float((k >> 2) & 1)); vec3 w = mix(1.0 - u, u, o); s += w.x * w.y * w.z * dot(h33(i + o, n) * 2.0 - 1.0, f - o); } return s; }
  void main() { vec3 p = vec3(gl_FragCoord.xy, z) / ${NOISE}.0;
    float pf = 0.5 + 0.5 * (grad(p, 4.0) + grad(p, 8.0) * 0.5 + grad(p, 16.0) * 0.25) * 1.5;
    float w0 = worley(p, 4.0) * 0.625 + worley(p, 8.0) * 0.25 + worley(p, 16.0) * 0.125, w1 = worley(p, 8.0) * 0.6 + worley(p, 16.0) * 0.4;
    gl_FragColor = vec4(clamp(mix(w0, 1.0, pf * 0.75) - 0.25, 0.0, 1.0), w1, worley(p, 16.0), pf); }`;

const BAKE_FRAG = /* glsl */`
  precision highp sampler3D; uniform sampler3D noise; uniform vec3 sun; uniform float cover, size;
  const float LO = 1200.0, HI = 2120.0, RE = 6371000.0;
  float remap(float x, float a, float b) { return clamp((x - a) / (b - a), 0.0, 1.0); }
  float dens(vec3 p, bool fine) {
    float h = (p.y - LO) / (HI - LO); if (h < 0.0 || h > 1.0) return 0.0;
    // where the puffs stand: broad patches of cloud and of clear sky, flat at the base, rounded and thinner at the top
    float w = textureLod(noise, vec3(p.xz / 15800.0, 0.31), 0.0).a, v = textureLod(noise, vec3(p.zx / 6400.0, 0.77), 0.0).a;
    float cov = clamp(cover + (w - 0.5) * 0.75 + (v - 0.5) * 0.5, 0.0, 1.0);
    float shape = textureLod(noise, p / vec3(3500.0, 2750.0, 3500.0), 0.0).r * smoothstep(0.0, 0.07, h) * (1.0 - smoothstep(0.15 + cov * 0.55, 0.45 + cov * 0.75, h));
    float d = remap(shape, 1.0 - cov, 1.0); if (d <= 0.0) return 0.0;
    if (fine) { vec4 f = textureLod(noise, p / 790.0, 0.0); float e = f.g * 0.65 + f.b * 0.35; d = remap(d, mix(e, 1.0 - e, clamp(h * 4.0, 0.0, 1.0)) * 0.42, 1.0); }
    return d;
  }
  float hg(float c, float g) { return (1.0 - g * g) / pow(1.0 + g * g - 2.0 * g * c, 1.5) * 0.0795775; }
  void main() {
    vec2 q = gl_FragCoord.xy / size * 2.0 - 1.0; float r2 = dot(q, q); gl_FragColor = vec4(0.0);
    vec3 n = vec3(2.0 * q.x, 1.0 - r2, 2.0 * q.y) / (1.0 + r2); if (n.y < 0.008) return;
    // the layer curves with the earth, so clouds come down to the horizon
    float b = RE * n.y, t0 = -b + sqrt(b * b + 2.0 * RE * LO), t1 = -b + sqrt(b * b + 2.0 * RE * HI); t1 = min(t1, t0 + 7900.0);
    const int N = 40; float dt = (t1 - t0) / float(N), j = fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(0.06711056, 0.00583715))));
    float T = 1.0, sunS = 0.0, skyS = 0.0, c = dot(n, sun), ph = mix(hg(c, 0.72), hg(c, -0.18), 0.45) * 7.5;
    for (int i = 0; i < N; i++) {
      float t = t0 + (float(i) + j) * dt; vec3 p = n * t; p.y += (p.x * p.x + p.z * p.z) / (2.0 * RE);
      float s = dens(p, true); if (s <= 0.0) continue;
      float od = 0.0, l = 40.0; vec3 lp = p; for (int k = 0; k < 5; k++) { lp += sun * l; od += dens(lp, k < 2) * l; l *= 1.75; }
      float h = clamp((p.y - LO) / (HI - LO), 0.0, 1.0), sig = s * 0.0203, x = od * 0.0203;
      // light straight from the sun, light scattered many times inside, and the dark edge seen from the sun's side
      float beer = exp(-x) * ph + exp(-x * 0.28) * 0.42 + exp(-x * 0.09) * 0.16; beer *= mix(1.0, 1.0 - exp(-x * 2.0 - s * 1.6), 0.35 * clamp(0.5 - 0.5 * c + 0.3, 0.0, 1.0));
      float a = 1.0 - exp(-sig * dt); sunS += T * a * beer; skyS += T * a * (0.42 + 0.58 * h); T *= 1.0 - a; if (T < 0.01) break;
    }
    gl_FragColor = vec4(min(sunS * 0.9, 1.0), min(skyS * 0.62, 1.0), 0.0, 1.0 - T);
  }`;

export function buildClouds(renderer, sky, size = 1024) {
  const U = { tMap: { value: null }, uLit: { value: new THREE.Color() }, uShade: { value: new THREE.Color() }, uHaze: { value: new THREE.Color() } };
  const mat = new THREE.ShaderMaterial({
    uniforms: U, transparent: true, depthWrite: false, fog: false, side: THREE.BackSide,
    // (a dome that goes with the camera, behind everything)
    vertexShader: /* glsl */`
      varying vec3 vD;
      void main() { vD = position; vec4 p = projectionMatrix * vec4(mat3(viewMatrix) * position * 100.0, 1.0); gl_Position = p.xyww; }`,
    fragmentShader: /* glsl */`
      uniform sampler2D tMap; uniform vec3 uLit, uShade, uHaze; varying vec3 vD;
      void main() {
        vec3 n = normalize(vD); if (n.y <= 0.0) discard;
        vec4 k = texture2D(tMap, n.xz / (1.0 + n.y) * 0.5 + 0.5);
        float hide = k.a * smoothstep(0.012, 0.10, n.y);
        if (hide < 0.004) discard;
        vec3 body = (uLit * k.r + uShade * k.g) / max(k.a, 0.02);
        body = mix(uHaze, body, smoothstep(0.0, 0.26, n.y) * 0.9 + 0.1);   // (far ones sink into the haze)
        gl_FragColor = vec4(body, hide);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`,
  });
  const geo = new THREE.SphereGeometry(1, 32, 10, 0, Math.PI * 2, 0, Math.PI / 2);
  const dome = () => { const m = new THREE.Mesh(geo, mat); m.name = 'clouds'; m.renderOrder = -4; m.frustumCulled = false; m.visible = false; m.raycast = () => {}; return m; };
  const mesh = dome(), inEnv = dome();   // (the second lights the model: sky.js)
  sky.envScene.add(inEnv);

  const quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2)); quad.frustumCulled = false;
  const qs = new THREE.Scene(), qc = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1); qs.add(quad);
  let noise = null, maps = null, shown = 0, strip = -1, bake = null;
  const forSun = new THREE.Vector3();
  const step = () => {
    const r = renderer, keep = { rt: r.getRenderTarget(), auto: r.autoClear, need: r.shadowMap.needsUpdate, calls: r.info.render.calls, tris: r.info.render.triangles };
    r.autoClear = false; r.shadowMap.needsUpdate = false;
    if (!noise) {
      noise = new THREE.WebGL3DRenderTarget(NOISE, NOISE, NOISE, { type: THREE.UnsignedByteType, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter, depthBuffer: false, generateMipmaps: false });
      noise.texture.wrapS = noise.texture.wrapT = noise.texture.wrapR = THREE.RepeatWrapping;
      const m = quad.material = new THREE.ShaderMaterial({ vertexShader: VERT, uniforms: { z: { value: 0 } }, depthTest: false, depthWrite: false, fragmentShader: NOISE_FRAG });
      for (let i = 0; i < NOISE; i++) { m.uniforms.z.value = i + 0.5; r.setRenderTarget(noise, i); r.render(qs, qc); }
      m.dispose();
      maps = [0, 1].map(() => new THREE.WebGLRenderTarget(size, size, { type: THREE.UnsignedByteType, depthBuffer: false, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter, generateMipmaps: false }));
      bake = new THREE.ShaderMaterial({ vertexShader: VERT, depthTest: false, depthWrite: false, fragmentShader: BAKE_FRAG,
        uniforms: { noise: { value: noise.texture }, sun: { value: new THREE.Vector3() }, cover: { value: COVER }, size: { value: size } } });
    }
    const to = maps[1 - shown], y0 = Math.floor(strip * size / STRIPS), y1 = Math.floor((strip + 1) * size / STRIPS);
    const s = bake.uniforms.sun.value.copy(forSun); if (s.y < 0.03) { s.y = 0.03; s.normalize(); }
    to.scissorTest = true; to.scissor.set(0, y0, size, y1 - y0); to.viewport.set(0, 0, size, size);
    quad.material = bake; r.setRenderTarget(to); r.render(qs, qc);
    r.setRenderTarget(keep.rt); r.autoClear = keep.auto; r.shadowMap.needsUpdate = keep.need; r.info.render.calls = keep.calls; r.info.render.triangles = keep.tris;
    if (++strip >= STRIPS) { strip = -1; shown = 1 - shown; U.tMap.value = to.texture; mesh.visible = inEnv.visible = true; sky.needsEnv = true; }
  };
  let hid = false;
  return {
    mesh,
    // now: all of it at once (a still picture)
    update(now = false) {
      const s = sky.sunDir;
      if (sky.grey) { mesh.visible = inEnv.visible = false; hid = true; return; }   // (an overcast sky is the dome's own: sky.js)
      if (hid) { hid = false; mesh.visible = inEnv.visible = !!U.tMap.value; }      // (none yet if the page opened on the grey day)
      if (strip < 0 && s.y > -0.25 && forSun.dot(s) < Math.cos(1.5 * Math.PI / 180)) { forSun.copy(s); strip = 0; }
      if (strip >= 0) do step(); while (now && strip >= 0);
      // the light on them: the sun's, whitened by the cloud; the sky's; at night the city's glow
      const c = sky.sun.color, I = sky.sunIntensity ?? 0, h = sky.horizon, d = THREE.MathUtils.clamp((s.y + 0.08) / 0.3, 0, 1);
      U.uLit.value.setRGB(c.r * I * 0.36, c.g * I * 0.36, c.b * I * 0.36);
      // (after sunset the sun still reaches them from below: rose, then nothing)
      const af = THREE.MathUtils.smoothstep(-s.y, -0.05, 0.02) * (1 - THREE.MathUtils.smoothstep(-s.y, 0.05, 0.17));
      U.uLit.value.r += 0.42 * af; U.uLit.value.g += 0.13 * af; U.uLit.value.b += 0.13 * af;
      if (h) {
        const g = (h.r + h.g + h.b) / 3;
        U.uShade.value.setRGB(g * 0.62 * d + 0.010 + 0.025 * af, g * 0.66 * d + 0.011 + 0.03 * af, g * 0.74 * d + 0.018 + 0.075 * af);
        // (the horizon's mean light is brighter than the sky behind most of them once the sun is down)
        U.uHaze.value.copy(h).multiplyScalar(THREE.MathUtils.lerp(0.22, 1, THREE.MathUtils.smoothstep(s.y, -0.10, 0.05)));
      }
    },
  };
}
