// What happens to the picture between the model and the screen (guidebook 5.35). The scene is drawn
// as linear light into a multisampled half-float buffer; then:
//  - contact shading: creases, and the ground under things, darker, from the depth buffer (high): it takes away the sky's light
//    and hardly any of the sun's (each pixel's alpha says how much of its light is the sun's: light.js);
//  - glow round what is very bright: lamps, lit windows, the sun on glass;
//  - the eye adjusting: a dark place opens up and what is bright beyond it burns out a little;
//  - a slight fall-off to the corners, and grain too fine to see, which keeps the sky free of bands;
//  - the tone curve (atmosphere.js) and the screen's colours, once, last.
import * as THREE from 'three';

const quadCam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
const VERT = 'varying vec2 uv0; void main() { uv0 = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }';
const pass = (frag, uniforms, extra = {}) => new THREE.ShaderMaterial({ vertexShader: VERT, fragmentShader: frag, uniforms, depthTest: false, depthWrite: false, toneMapped: false, ...extra });
const half = (w, h) => new THREE.WebGLRenderTarget(Math.max(1, w), Math.max(1, h), { type: THREE.HalfFloatType, depthBuffer: false, generateMipmaps: false, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter });
const IGN = 'float ign(vec2 p) { return fract(52.9829189 * fract(dot(p, vec2(0.06711056, 0.00583715)))); }';
// How much of a pixel's light the creases leave (a: the narrow shading and the wide, worked out at half size; sun: the sun's share
// of the light). All of it is taken from the sky's light, warm in the crease rather than black; from the sun's only a little of the
// narrow, for the joints too fine for its map
const CREASED = 'vec3 creased(vec2 a, float sun, float k) { float s = mix(1.0, a.x * a.y, k); return mix(mix(vec3(s), pow(vec3(s), vec3(0.84, 0.96, 1.06)), 0.7), vec3(mix(1.0, a.x, 0.3 * k)), clamp(sun, 0.0, 1.0)); }';
const V = (v) => ({ value: v });

export class Post {
  // ao: contact shading (it needs the depth as a texture); mips: how many halvings the glow has
  // stills: a picture that stands still can be kept and only what moves drawn over it (`keep`, below)
  constructor({ ao = true, samples = 4, mips = 6, stills = false } = {}) {
    this.stills = stills; this.scale = 1; this.aoIn = 0;     // (scale: the scene drawn smaller than the screen)
    this.ao = ao; this.samples = samples; this.nMips = mips;
    this.glow = 0.045; this.night = 0; this.warm = 0;
    this.w = this.h = 0;
    this.quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2)); this.quad.frustumCulled = false;
    this.scene = new THREE.Scene(); this.scene.add(this.quad);
    this.white = new THREE.DataTexture(new Uint8Array([255, 255, 255, 255]), 1, 1); this.white.needsUpdate = true;
    this.mLay = new THREE.ShaderMaterial({ vertexShader: VERT, fragmentShader: CREASED + 'varying vec2 uv0; uniform sampler2D t, aoT; uniform highp sampler2D d; uniform float aoK; void main() { gl_FragColor = texture2D(t, uv0); if (aoK > 0.0) gl_FragColor.rgb *= creased(texture2D(aoT, uv0).rb, gl_FragColor.a, aoK); gl_FragDepth = texture2D(d, uv0).r; }',
      uniforms: { t: V(null), d: V(null), aoT: V(null), aoK: V(0) }, depthFunc: THREE.AlwaysDepth, toneMapped: false });
    // the same on a computer, in the scene itself: the kept picture behind what moves, with the shadows of what moves on it
    // (dark: the picture without the sun; was, now: the sun's map of what stands, and of all), and what stands put
    // back into the sun's map, so that only what moves is drawn into it again
    this.mBack = new THREE.ShaderMaterial({ vertexShader: VERT, fragmentShader: /* glsl */`
      varying vec2 uv0; uniform sampler2D t, dark, was, now; uniform highp sampler2D d; uniform mat4 out1, sunM; uniform vec4 sh; uniform float shade;
      #include <packing>
      #include <shadowmap_pars_fragment>
      bool same(vec2 p) { return all(equal(textureLod(was, p, 0.0), textureLod(now, p, 0.0))); }
      void main() {
        vec4 c = texture2D(t, uv0); float z = texture2D(d, uv0).r; gl_FragDepth = z;
        if (shade > 0.5 && z < 1.0) {
          vec3 D = texture2D(dark, uv0).rgb, S = c.rgb - D;
          if (max(S.r, max(S.g, S.b)) > 0.0005) {
            vec4 P = out1 * vec4(uv0 * 2.0 - 1.0, z * 2.0 - 1.0, 1.0); P /= P.w; P.y += sh.y;
            vec4 q = sunM * P; vec2 e = vec2(1.0 / sh.x);
            if (all(greaterThan(q.xyz, vec3(0.0))) && all(lessThan(q.xyz, vec3(1.0))) && !(same(q.xy) && same(q.xy + e) && same(q.xy - e) && same(q.xy + vec2(e.x, -e.y)) && same(q.xy + vec2(-e.x, e.y)))) {
              float a = getShadow(was, vec2(sh.x), 1.0, sh.z, sh.w, q), b = getShadow(now, vec2(sh.x), 1.0, sh.z, sh.w, q);
              vec2 ed = smoothstep(vec2(0.0), vec2(0.06), q.xy) * smoothstep(vec2(0.0), vec2(0.06), 1.0 - q.xy);
              if (a > 0.01) c.rgb = D + S * mix(1.0, clamp(b / a, 0.0, 1.0), ed.x * ed.y);
            }
          }
        }
        gl_FragColor = c;
      }`, uniforms: { t: V(null), d: V(null), dark: V(null), was: V(null), now: V(null), out1: V(new THREE.Matrix4()), sunM: V(new THREE.Matrix4()), sh: V(new THREE.Vector4()), shade: V(0) }, depthFunc: THREE.AlwaysDepth, toneMapped: false });
    this.mBack.shadowSide = THREE.DoubleSide;
    this.back = new THREE.Mesh(this.quad.geometry, this.mBack); this.back.frustumCulled = false; this.back.renderOrder = -1e9; this.back.raycast = () => {};
    this.back.customDepthMaterial = new THREE.ShaderMaterial({ vertexShader: VERT, fragmentShader: '#include <packing>\nuniform highp sampler2D t; void main() { vec4 c = texelFetch(t, ivec2(gl_FragCoord.xy), 0); gl_FragColor = c; gl_FragDepth = min(unpackRGBAToDepth(c), 1.0); }', uniforms: { t: V(null) }, depthFunc: THREE.AlwaysDepth });
    this.mSee = pass('varying vec2 uv0; uniform highp sampler2D d; void main() { float q = texture2D(d, vec2(uv0.x, 0.3)).r; gl_FragColor = vec4(q > 0.0 && q < 1.0 ? 1.0 : 0.0); }', { d: V(null) });
    this.eye = [half(1, 1), half(1, 1)]; this.eyeI = 0; this.fresh = true;
    this.mAO = pass(/* glsl */`
      varying vec2 uv0; uniform highp sampler2D depthT; uniform vec4 proj; uniform vec2 px, nf; uniform float radius, wide;
      ${IGN}
      float lin(float d) { return nf.x * nf.y / (nf.y - d * (nf.y - nf.x)); }
      vec3 at(vec2 uv) { float z = lin(textureLod(depthT, uv, 0.0).r); return vec3((uv * 2.0 - 1.0 + proj.zw) * proj.xy * z, z); }
      void main() {
        vec3 P = at(uv0);
        if (P.z > 900.0) { gl_FragColor = vec4(1.0, P.z, 1.0, 1.0); return; }
        // the surface's normal, from whichever neighbours lie on the same surface
        // (far off a stand's steps are a few pixels each: the slope is taken over more than one of them and their own depth is let
        // go, or steps and pixels beat together and the shading draws rings on the stand)
        float w = P.z * proj.y * 2.0 * px.y, far = smoothstep(0.035, 0.08, w); vec2 e = px * mix(1.0, clamp(1.3 / w, 1.0, 16.0), far);
        vec3 l = P - at(uv0 - vec2(e.x, 0.0)), r = at(uv0 + vec2(e.x, 0.0)) - P, d = P - at(uv0 - vec2(0.0, e.y)), u = at(uv0 + vec2(0.0, e.y)) - P;
        vec3 N = normalize(cross(abs(l.z) < abs(r.z) ? l : r, abs(d.z) < abs(u.z) ? d : u)); if (N.z > 0.0) N = -N;
        float a = ign(gl_FragCoord.xy) * 6.2831853, sum = 0.0;
        float R = radius * (1.0 + P.z / 49.0), rp = min(R / (P.z * proj.y * 2.0), 0.16);
                float eps = 0.006 + P.z * 0.0012 + 0.3 * far;
        if (rp > px.y * 1.5 && P.z < 460.0) for (int i = 0; i < 14; i++) {
          float t = (float(i) + 0.6) / 14.0, g = a + float(i) * 2.399963; t *= t;
          vec2 o = vec2(cos(g), sin(g)) * max(t * rp, px.y * 1.5); o.x *= px.x / px.y;
          vec3 v = at(uv0 + o) - P; float vv = dot(v, v), vn = dot(v, N) - eps;
          sum += max(1.0 - vv / (R * R), 0.0) * max(vn, 0.0) / sqrt(vv + 0.00004);
        }
        // and wide: where a wall meets the ground, under a deck or a cornice, between one row and the next
        float R2 = wide * (1.0 + P.z / 260.0), r2 = min(R2 / (P.z * proj.y * 2.0), 0.3), s2 = 0.0; eps = 0.03 + P.z * 0.0016 + 0.25 * far;
        for (int i = 0; i < 12; i++) {
          float t = (float(i) + 0.5) / 12.0, g = a + 1.3 + float(i) * 2.399963; t = pow(t, 1.4);
          vec2 o = vec2(cos(g), sin(g)) * max(t * r2, px.y * 1.5); o.x *= px.x / px.y;
          vec3 v = at(uv0 + o) - P; float vv = dot(v, v), vn = dot(v, N) - eps;
          s2 += max(1.0 - vv / (R2 * R2), 0.0) * max(vn, 0.0) / sqrt(vv + 0.0004);
        }
        gl_FragColor = vec4(clamp(1.0 - sum * 2.3 / 14.0, 0.0, 1.0), P.z, mix(clamp(1.0 - s2 * 1.9 / 12.0, 0.0, 1.0), 1.0, smoothstep(600.0, 900.0, P.z)), 1.0);
      }`, { depthT: V(null), proj: V(new THREE.Vector4()), px: V(new THREE.Vector2()), nf: V(new THREE.Vector2()), radius: V(0.8), wide: V(4.5) });
    this.mBlur = pass(/* glsl */`
      varying vec2 uv0; uniform sampler2D t; uniform vec2 step1;
      void main() { vec3 c = texture2D(t, uv0).rgb; vec2 s = c.rb; float w = 1.0;
        for (int i = -3; i <= 3; i++) { if (i == 0) continue; vec3 q = texture2D(t, uv0 + step1 * float(i)).rgb; float k = exp(-float(i * i) * 0.16) * exp(-abs(q.g - c.g) * 30.0 / (c.g + 0.3)); s += q.rb * k; w += k; }
        gl_FragColor = vec4(s.x / w, c.g, s.y / w, 1.0); }`, { t: V(null), step1: V(new THREE.Vector2()) });
    this.mDown = pass(/* glsl */`
      varying vec2 uv0; uniform sampler2D t; uniform vec2 px; uniform float first;
      vec3 s(float x, float y) { vec3 c = texture2D(t, uv0 + vec2(x, y) * px).rgb; if (!(dot(c, vec3(1.0)) < 1e5)) c = vec3(0.0); return first > 0.5 ? min(c, vec3(60.0)) : c; }
      vec3 k(vec3 c) { return first > 0.5 ? c / (1.0 + dot(c, vec3(0.2126, 0.7152, 0.0722)) * 0.25) : c; }
      void main() {
        vec3 o = (k(s(-1.0, -1.0)) + k(s(1.0, -1.0)) + k(s(-1.0, 1.0)) + k(s(1.0, 1.0))) * 0.125 + (k(s(-2.0, 0.0)) + k(s(2.0, 0.0)) + k(s(0.0, -2.0)) + k(s(0.0, 2.0))) * 0.0625
          + k(s(0.0, 0.0)) * 0.125 + (k(s(-2.0, -2.0)) + k(s(2.0, -2.0)) + k(s(-2.0, 2.0)) + k(s(2.0, 2.0))) * 0.03125;
        gl_FragColor = vec4(max(o, 0.0), 1.0); }`, { t: V(null), px: V(new THREE.Vector2()), first: V(0) });
    this.mUp = pass(/* glsl */`
      varying vec2 uv0; uniform sampler2D t, big; uniform vec2 px; uniform float k;
      void main() { vec3 o = vec3(0.0);
        for (int y = -1; y <= 1; y++) for (int x = -1; x <= 1; x++) { float w = (x == 0 ? 2.0 : 1.0) * (y == 0 ? 2.0 : 1.0); o += texture2D(t, uv0 + vec2(float(x), float(y)) * px).rgb * w; }
        gl_FragColor = vec4(mix(texture2D(big, uv0).rgb, o / 16.0, k), 1.0); }`, { t: V(null), big: V(null), px: V(new THREE.Vector2()), k: V(0.62) });
    // the eye: the middle of the picture counts most
    this.mEye = pass(/* glsl */`
      uniform sampler2D t, was; uniform float k;
      void main() { float s = 0.0, w = 0.0;
        for (int y = 0; y < 8; y++) for (int x = 0; x < 12; x++) { vec2 u = (vec2(float(x), float(y)) + 0.5) / vec2(12.0, 8.0), c = (u - vec2(0.5, 0.45)) * vec2(1.2, 1.5); float g = exp(-dot(c, c) * 2.2);
          s += log(0.004 + dot(texture2D(t, u).rgb, vec3(0.2126, 0.7152, 0.0722))) * g; w += g; }
        gl_FragColor = vec4(mix(texture2D(was, vec2(0.5)).r, s / w, k), 0.0, 0.0, 1.0); }`, { t: V(null), was: V(null), k: V(1) });
    this.mEnd = pass(/* glsl */`
      varying vec2 uv0; uniform sampler2D t, aoT, glowT, eyeT; uniform float glow, warm, aoK, night, aspect, eyeK; uniform sampler2D farT; uniform vec4 sunAt;
      ${IGN}
      ${CREASED}
      void main() {
        vec4 c4 = texture2D(t, uv0); vec3 c = min(c4.rgb, vec3(400.0));
        if (aoK > 0.0) c *= creased(texture2D(aoT, uv0).rb, c4.a, aoK);
        c = mix(c, texture2D(glowT, uv0).rgb, glow);
        // the sun's light in the haze, between the leaves and roofs that stand before it (sunAt: where it is
        // on the screen, how much; the sky's own brightness drawn out from it)
        if (sunAt.z > 0.001) {
          vec2 to = (sunAt.xy - uv0) * 0.075, q = uv0 + to * ign(gl_FragCoord.xy); float s = 0.0, w = 1.0, W = 0.0;
          for (int i = 0; i < 12; i++) { q += to; w *= 0.88; W += w; vec2 in01 = step(vec2(0.0), q) * step(q, vec2(1.0)); s += w * in01.x * in01.y * smoothstep(1.2, 5.0, dot(texture2D(farT, q).rgb, vec3(0.3333))); }
          vec2 d = (sunAt.xy - uv0) * vec2(aspect, 1.0); c += vec3(1.0, 0.8, 0.55) * s / W * sunAt.z * exp(-dot(d, d) * 1.6);
        }
        float seen = exp(texture2D(eyeT, vec2(0.5)).r), want = mix(0.42, 0.13, night);
        c *= mix(1.0, clamp(pow(want / max(seen, 0.002), 0.42), 0.88, mix(1.9, 1.7, night)), eyeK);
        // a little more contrast about middle grey
        float l = dot(c, vec3(0.2126, 0.7152, 0.0722)); c = max(c, 0.0); c *= pow(max(l, 1e-4) / 0.42, 0.05);
        // a film's grade, lightly: the shade a little cooler, the lights a little warmer, the colours fuller
        l = dot(c, vec3(0.2126, 0.7152, 0.0722)); float hi = l / (l + 0.35);
        c = max(mix(vec3(l), c, 0.98), 0.0) * mix(vec3(0.955, 0.995, 1.05), vec3(1.03, 1.0, 0.955), hi);
        // (under a low sun a camera set for daylight sees everything warm)
        c *= mix(vec3(1.0), mix(vec3(1.0, 0.98, 0.97), vec3(1.12, 1.0, 0.8), hi), warm);
        vec2 v = (uv0 - 0.5) * vec2(min(aspect, 1.4), 1.0); c *= 1.0 - 0.2 * smoothstep(0.12, 0.95, dot(v, v));
        c *= 1.0 + (ign(gl_FragCoord.xy) - 0.5) * 0.016;
        gl_FragColor = vec4(c, 1.0);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
        // the print: deeper blacks and whites that reach white, as the photographs of 2007-18 have them (their darkest and
        // brightest fiftieths stand at 6-21 and 236-254 of 255; the curve above left them at 24-36 and 207-235)
        { vec3 x = gl_FragColor.rgb; x = 1.17 * x - 0.075 * (1.0 - exp(-12.0 * x));
          // (and from the middle up a long shoulder, as film has: sunlit concrete and aluminium stood at 225-240 of 255, where those photographs
          // have them at 175-215, and lost their grain)
          vec3 y = max(x - 0.5, 0.0); gl_FragColor.rgb = clamp(min(x, 0.5) + 0.8 * (1.0 - exp(-1.25 * y)), 0.0, 1.0); }
      }`, { t: V(null), aoT: V(null), glowT: V(null), eyeT: V(null), glow: V(0), warm: V(0), aoK: V(1), night: V(0), aspect: V(1), eyeK: V(1), farT: V(null), sunAt: V(new THREE.Vector4()) }, { toneMapped: true });
  }

  setSize(w, h) {
    w = Math.round(w * this.scale); h = Math.round(h * this.scale);
    if (w === this.w && h === this.h) return;
    this.w = w; this.h = h;
    this.rt?.depthTexture?.dispose(); this.rt?.dispose(); this.over?.dispose(); this.over = null; this.kept = false;
    this.still?.depthTexture.dispose(); this.still?.dispose(); this.dark?.dispose(); this.still = this.dark = null;
    const depthTexture = this.ao || this.stills ? new THREE.DepthTexture(w, h, THREE.UnsignedIntType) : null;
    this.rt = new THREE.WebGLRenderTarget(w, h, { type: THREE.HalfFloatType, samples: this.samples, depthTexture, depthBuffer: true, generateMipmaps: false, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter });
    this.mips ??= []; this.ups ??= [];
    for (let i = 0; i < this.nMips; i++) {
      const a = Math.max(1, w >> (i + 1)), b = Math.max(1, h >> (i + 1));
      (this.mips[i] ??= half(a, b)).setSize(a, b);
      if (i < this.nMips - 1) (this.ups[i] ??= half(a, b)).setSize(a, b);
    }
  }
  // the next picture's brightness is taken as it is, without easing
  cut() { this.fresh = true; }
  draw(r, m, to) { this.quad.material = m; r.setRenderTarget(to); r.render(this.scene, quadCam); }

  // the contact shading of what is in `rt`, into aoA (the glow's first half serves for the blur between)
  contact(r, camera) {
    const u = this.mAO.uniforms, e = camera.projectionMatrix.elements, b = this.mBlur.uniforms, w = Math.ceil(this.w / 2), h = Math.ceil(this.h / 2);
    (this.aoA ??= half(1, 1)).setSize(w, h);
    u.depthT.value = this.rt.depthTexture; u.px.value.set(1 / w, 1 / h); u.nf.value.set(camera.near, camera.far);
    u.proj.value.set(1 / e[0], 1 / e[5], e[8], e[9]); this.draw(r, this.mAO, this.aoA);
    b.t.value = this.aoA.texture; b.step1.value.set(1 / w, 0); this.draw(r, this.mBlur, this.mips[0]);
    b.t.value = this.mips[0].texture; b.step1.value.set(0, 1 / h); this.draw(r, this.mBlur, this.aoA);
  }

  // the same with the contact shading and the sun's shadows of what moves (a computer too slow to draw all of it each time). What is kept
  // is copied out, so that the one large buffer serves for both. `caster`: the sun, where something that moves stands in it
  layersFine(r, scene, camera, keep, live) {
    const off = [], hide = (o) => { if (o.visible && !o.isLight && !o.isCamera) { off.push(o); o.visible = false; } }, show = () => { for (const o of off) o.visible = true; off.length = 0; };
    const sun = this.caster, S = r.shadowMap, u = this.mBack.uniforms, auto = r.autoClear, target = () => new THREE.WebGLRenderTarget(this.w, this.h, { type: THREE.HalfFloatType, depthBuffer: false, generateMipmaps: false, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter });
    this.rt.resolveDepthBuffer = true;
    const whole = () => { r.setRenderTarget(this.rt); r.clear(); r.render(scene, camera); };
    const copy = (to) => { this.mLay.uniforms.t.value = this.rt.texture; this.mLay.uniforms.d.value = this.rt.depthTexture; const need = S.needsUpdate; S.needsUpdate = false; this.draw(r, this.mLay, to); S.needsUpdate = need; };
    if (keep === 'take') {
      for (const o of live) hide(o);
      if (sun) {
        const k = sun.intensity; S.needsUpdate = true; sun.intensity = 0; whole(); sun.intensity = k;
        copy(this.dark ??= target());
      }
      whole();
      if (!this.still) { this.still = target(); this.still.depthBuffer = true; this.still.depthTexture = new THREE.DepthTexture(this.w, this.h, THREE.UnsignedIntType); }
      copy(this.still); show(); this.kept = true;
      if (sun) { const s = sun.shadow; this.map2 ??= s.map.clone(); [s.map, this.map2] = [this.map2, s.map]; }
      if (this.sees === undefined) this.sees = this.depthReads(r);
      if (!this.sees) { this.stills = this.kept = false; S.needsUpdate = true; whole(); return this.rt; }
    }
    u.t.value = this.still.texture; u.d.value = this.still.depthTexture; u.shade.value = sun ? 1 : 0;
    if (sun) {
      const s = sun.shadow; u.dark.value = this.dark.texture; u.was.value = this.back.customDepthMaterial.uniforms.t.value = this.map2.texture; u.now.value = s.map.texture;
      u.out1.value.multiplyMatrices(camera.matrixWorld, camera.projectionMatrixInverse); u.sunM.value.copy(s.matrix); u.sh.value.set(s.mapSize.x, s.normalBias, s.bias, 1);
    }
    const set = new Set(live), mw = scene.matrixWorldAutoUpdate, need = S.needsUpdate;
    for (const o of scene.children) if (!set.has(o)) hide(o);
    for (const o of live) if (o.visible) o.updateMatrixWorld();
    // (first among them: the sun's map is drawn in this order)
    this.back.castShadow = !!sun; scene.children.unshift(this.back); scene.matrixWorldAutoUpdate = false; S.needsUpdate = !!sun; r.autoClear = true;
    whole();
    scene.children.shift(); scene.matrixWorldAutoUpdate = mw; S.needsUpdate = need; r.autoClear = auto; show();
    return this.rt;
  }

  layers(r, scene, camera, keep, live, dt = 0) {
    if (this.ao) return this.layersFine(r, scene, camera, keep, live);
    const off = [], hide = (o) => { if (o.visible && !o.isLight && !o.isCamera) { off.push(o); o.visible = false; } }, back = () => { for (const o of off) o.visible = true; off.length = 0; };
    if (keep === 'take') {
      // (of a moving thing, the children marked `still` are kept as well)
      for (const o of live) { const part = o.children.filter((c) => c.userData.still); if (part.length) o.children.forEach((c) => { if (!c.userData.still) hide(c); }); else hide(o); }
      this.rt.resolveDepthBuffer = true; r.setRenderTarget(this.rt); r.clear(); r.render(scene, camera);
      back(); this.kept = true;
      if (this.sees === undefined) this.sees = this.depthReads(r);
      // (a card that does not give the depth back: all of it drawn each time, as before)
      if (!this.sees) { this.stills = this.kept = false; r.setRenderTarget(this.rt); r.clear(); r.render(scene, camera); return this.rt; }
      // (a phone has the contact shading on the picture that stands still alone: worked out once, when it is taken, and laid on
      // over half a second, so that it is not seen to come)
      const auto = r.autoClear, need = r.shadowMap.needsUpdate; r.autoClear = r.shadowMap.needsUpdate = false; this.contact(r, camera); r.autoClear = auto; r.shadowMap.needsUpdate = need;
    }
    this.over ??= new THREE.WebGLRenderTarget(this.w, this.h, { type: THREE.HalfFloatType, samples: this.samples, depthBuffer: true, resolveDepthBuffer: false, generateMipmaps: false, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter });
    const auto = r.autoClear, need = r.shadowMap.needsUpdate, set = new Set(live), mw = scene.matrixWorldAutoUpdate;
    r.autoClear = false; r.shadowMap.needsUpdate = false;
    r.setRenderTarget(this.over); r.clear();
    { const u = this.mLay.uniforms; this.aoIn = Math.min(1, this.aoIn + (dt ? Math.min(dt, 0.1) * 2 : 1)); u.t.value = this.rt.texture; u.d.value = this.rt.depthTexture; u.aoT.value = this.aoA.texture; u.aoK.value = 0.9 * this.aoIn; this.draw(r, this.mLay, this.over); u.aoK.value = 0; }
    for (const o of scene.children) if (!set.has(o)) hide(o);
    for (const o of live) for (const c of o.children) if (c.userData.still) hide(c);
    for (const o of live) if (o.visible) o.updateMatrixWorld();
    scene.matrixWorldAutoUpdate = false;
    r.render(scene, camera);
    scene.matrixWorldAutoUpdate = mw; back();
    r.autoClear = auto; r.shadowMap.needsUpdate = need;
    return this.over;
  }
  // whether the depth kept can be read: some of a row across the picture must be neither nothing nor everything
  depthReads(r) {
    const t = new THREE.WebGLRenderTarget(16, 1, { depthBuffer: false }), px = new Uint8Array(64);
    this.mSee.uniforms.d.value = this.rt.depthTexture; this.draw(r, this.mSee, t); r.readRenderTargetPixels(t, 0, 0, 16, 1, px); t.dispose();
    return px.some((v) => v > 128);
  }

  // the scene's own target, at its size, set as the one drawn into (shaders are built for the target they draw into)
  prepare(r) { const size = this._s ??= new THREE.Vector2(); r.getDrawingBufferSize(size); this.setSize(size.x, size.y); r.setRenderTarget(this.rt); }

  // dt: seconds since the last picture (0: the eye adjusts at once); hold: keep the brightness the
  // last one settled on (the second half of a comparison); eye: 0 leaves the eye out
  // keep: 'take' draws all and keeps what does not move (`live`: the scene's own children that do), 'use' draws the live ones
  // over what was kept
  render(r, scene, camera, { dt = 0, hold = false, eye = 1, keep = null, live = [] } = {}) {
    const size = this._s ??= new THREE.Vector2(); r.getDrawingBufferSize(size);
    this.setSize(size.x, size.y);
    if (keep && !this.stills) keep = null;
    if (keep === 'use' && !this.kept) keep = 'take';
    const main = keep ? this.layers(r, scene, camera, keep, live, dt) : this.rt;
    if (!keep) { this.kept = false; this.aoIn = 0; this.rt.resolveDepthBuffer = this.ao; r.setRenderTarget(this.rt); r.clear(); r.render(scene, camera); }
    const I = r.info, calls = I.render.calls, tris = I.render.triangles, need = r.shadowMap.needsUpdate, auto = r.autoClear;
    r.shadowMap.needsUpdate = false; r.autoClear = false;
    if (this.ao) {
      this.contact(r, camera);
    }
    let src = main;
    this.mips.forEach((m, i) => { const u = this.mDown.uniforms; u.t.value = src.texture; u.px.value.set(1 / src.width, 1 / src.height); u.first.value = i ? 0 : 1; this.draw(r, this.mDown, m); src = m; });
    const old = this.eye[this.eyeI]; let now = old;
    if (!hold) {
      const e = this.mEye.uniforms; now = this.eye[1 - this.eyeI];
      e.t.value = this.mips[Math.min(3, this.nMips - 1)].texture; e.was.value = old.texture; e.k.value = this.fresh || !dt ? 1 : 1 - Math.exp(-dt * 2.2);
      this.fresh = false; this.draw(r, this.mEye, now); this.eyeI = 1 - this.eyeI;
    }
    for (let i = this.nMips - 2; i >= 0; i--) { const u = this.mUp.uniforms; u.t.value = src.texture; u.px.value.set(1 / src.width, 1 / src.height); u.big.value = this.mips[i].texture; this.draw(r, this.mUp, this.ups[i]); src = this.ups[i]; }
    const u = this.mEnd.uniforms;
    u.t.value = main.texture; u.aoT.value = this.ao ? this.aoA.texture : this.white; u.aoK.value = this.ao ? 0.9 : 0;
    u.glowT.value = src.texture; u.eyeT.value = now.texture; u.eyeK.value = eye;
    u.farT.value = this.mips[Math.min(1, this.nMips - 1)].texture;
    { // (sun: the direction to it and its strength, set by the page; none by night, or behind the camera)
      const S = this.sun, a = u.sunAt.value; a.set(0, 0, 0, 0);
      if (S && S.w > 0) { const p = this._p ??= new THREE.Vector4(); p.set(S.x, S.y, S.z, 0).applyMatrix4(camera.matrixWorldInverse); const f = -p.z; if (f > 0.05) { p.applyMatrix4(camera.projectionMatrix); a.set(p.x / p.w * 0.5 + 0.5, p.y / p.w * 0.5 + 0.5, S.w * Math.min(1, f * 1.5), 0); } }
    }
    u.glow.value = this.glow + 0.05 * this.night; u.night.value = this.night; u.warm.value = this.warm; u.aspect.value = this.w / this.h;
    this.draw(r, this.mEnd, null);
    r.shadowMap.needsUpdate = need; r.autoClear = auto; I.render.calls = calls; I.render.triangles = tris;
  }
}
