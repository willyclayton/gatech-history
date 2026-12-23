// What happens to the picture between the model and the screen (guidebook 5.35). The scene is drawn
// as linear light into a multisampled half-float buffer; then:
//  - contact shading: creases, and the ground under things, darker, from the depth buffer (high);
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
const V = (v) => ({ value: v });

export class Post {
  // ao: contact shading (it needs the depth as a texture); mips: how many halvings the glow has
  constructor({ ao = true, samples = 4, mips = 6 } = {}) {
    this.ao = ao; this.samples = samples; this.nMips = mips;
    this.glow = 0.045; this.night = 0;
    this.w = this.h = 0;
    this.quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2)); this.quad.frustumCulled = false;
    this.scene = new THREE.Scene(); this.scene.add(this.quad);
    this.white = new THREE.DataTexture(new Uint8Array([255, 255, 255, 255]), 1, 1); this.white.needsUpdate = true;
    this.eye = [half(1, 1), half(1, 1)]; this.eyeI = 0; this.fresh = true;
    this.mAO = pass(/* glsl */`
      varying vec2 uv0; uniform highp sampler2D depthT; uniform vec4 proj; uniform vec2 px, nf; uniform float radius;
      ${IGN}
      float lin(float d) { return nf.x * nf.y / (nf.y - d * (nf.y - nf.x)); }
      vec3 at(vec2 uv) { float z = lin(textureLod(depthT, uv, 0.0).r); return vec3((uv * 2.0 - 1.0 + proj.zw) * proj.xy * z, z); }
      void main() {
        vec3 P = at(uv0);
        if (P.z > 460.0) { gl_FragColor = vec4(1.0, P.z, 0.0, 1.0); return; }
        // the surface's normal, from whichever neighbours lie on the same surface
        vec3 l = P - at(uv0 - vec2(px.x, 0.0)), r = at(uv0 + vec2(px.x, 0.0)) - P, d = P - at(uv0 - vec2(0.0, px.y)), u = at(uv0 + vec2(0.0, px.y)) - P;
        vec3 N = normalize(cross(abs(l.z) < abs(r.z) ? l : r, abs(d.z) < abs(u.z) ? d : u)); if (N.z > 0.0) N = -N;
        float a = ign(gl_FragCoord.xy) * 6.2831853, sum = 0.0;
        float R = radius * (1.0 + P.z / 49.0), rp = min(R / (P.z * proj.y * 2.0), 0.16);
        if (rp < px.y * 1.5) { gl_FragColor = vec4(1.0, P.z, 0.0, 1.0); return; }
        float eps = 0.006 + P.z * 0.0012;
        for (int i = 0; i < 14; i++) {
          float t = (float(i) + 0.6) / 14.0, g = a + float(i) * 2.399963; t *= t;
          vec2 o = vec2(cos(g), sin(g)) * max(t * rp, px.y * 1.5); o.x *= px.x / px.y;
          vec3 v = at(uv0 + o) - P; float vv = dot(v, v), vn = dot(v, N) - eps;
          sum += max(1.0 - vv / (R * R), 0.0) * max(vn, 0.0) / sqrt(vv + 0.00004);
        }
        gl_FragColor = vec4(clamp(1.0 - sum * 2.3 / 14.0, 0.0, 1.0), P.z, 0.0, 1.0);
      }`, { depthT: V(null), proj: V(new THREE.Vector4()), px: V(new THREE.Vector2()), nf: V(new THREE.Vector2()), radius: V(0.8) });
    this.mBlur = pass(/* glsl */`
      varying vec2 uv0; uniform sampler2D t; uniform vec2 step1;
      void main() { vec2 c = texture2D(t, uv0).rg; float s = c.r, w = 1.0;
        for (int i = -3; i <= 3; i++) { if (i == 0) continue; vec2 q = texture2D(t, uv0 + step1 * float(i)).rg; float k = exp(-float(i * i) * 0.16) * exp(-abs(q.g - c.g) * 30.0 / (c.g + 0.3)); s += q.r * k; w += k; }
        gl_FragColor = vec4(s / w, c.g, 0.0, 1.0); }`, { t: V(null), step1: V(new THREE.Vector2()) });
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
      varying vec2 uv0; uniform sampler2D t, aoT, glowT, eyeT; uniform float glow, aoK, night, aspect, eyeK; uniform sampler2D farT; uniform vec4 sunAt;
      ${IGN}
      void main() {
        vec3 c = min(texture2D(t, uv0).rgb, vec3(400.0));
        // (worked out at half size; shade the light, warm in the crease rather than black)
        float a = mix(1.0, texture2D(aoT, uv0).r, aoK); c *= mix(vec3(a), pow(vec3(a), vec3(0.82, 0.95, 1.05)), 0.6);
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
        float l = dot(c, vec3(0.2126, 0.7152, 0.0722)); c = max(c, 0.0); c *= pow(max(l, 1e-4) / 0.45, 0.045);
        // a film's grade, lightly: the shade a little cooler, the lights a little warmer, the colours fuller
        l = dot(c, vec3(0.2126, 0.7152, 0.0722)); float hi = l / (l + 0.35);
        c = max(mix(vec3(l), c, 1.08), 0.0) * mix(vec3(0.955, 0.995, 1.05), vec3(1.03, 1.0, 0.955), hi);
        vec2 v = (uv0 - 0.5) * vec2(min(aspect, 1.4), 1.0); c *= 1.0 - 0.2 * smoothstep(0.12, 0.95, dot(v, v));
        c *= 1.0 + (ign(gl_FragCoord.xy) - 0.5) * 0.016;
        gl_FragColor = vec4(c, 1.0);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`, { t: V(null), aoT: V(null), glowT: V(null), eyeT: V(null), glow: V(0), aoK: V(1), night: V(0), aspect: V(1), eyeK: V(1), farT: V(null), sunAt: V(new THREE.Vector4()) }, { toneMapped: true });
  }

  setSize(w, h) {
    if (w === this.w && h === this.h) return;
    this.w = w; this.h = h;
    this.rt?.depthTexture?.dispose(); this.rt?.dispose();
    const depthTexture = this.ao ? new THREE.DepthTexture(w, h, THREE.UnsignedIntType) : null;
    this.rt = new THREE.WebGLRenderTarget(w, h, { type: THREE.HalfFloatType, samples: this.samples, depthTexture, depthBuffer: true, generateMipmaps: false, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter });
    if (this.ao) {
      this.aoA ??= half(1, 1); this.aoB ??= half(1, 1);
      this.aoA.setSize(Math.ceil(w / 2), Math.ceil(h / 2)); this.aoB.setSize(Math.ceil(w / 2), Math.ceil(h / 2));
    }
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

  // dt: seconds since the last picture (0: the eye adjusts at once); hold: keep the brightness the
  // last one settled on (the second half of a comparison); eye: 0 leaves the eye out
  render(r, scene, camera, { dt = 0, hold = false, eye = 1 } = {}) {
    const size = this._s ??= new THREE.Vector2(); r.getDrawingBufferSize(size);
    this.setSize(size.x, size.y);
    r.setRenderTarget(this.rt); r.clear(); r.render(scene, camera);
    const I = r.info, calls = I.render.calls, tris = I.render.triangles, need = r.shadowMap.needsUpdate, auto = r.autoClear;
    r.shadowMap.needsUpdate = false; r.autoClear = false;
    if (this.ao) {
      const u = this.mAO.uniforms, e = camera.projectionMatrix.elements;
      u.depthT.value = this.rt.depthTexture; u.px.value.set(1 / this.aoA.width, 1 / this.aoA.height); u.nf.value.set(camera.near, camera.far);
      u.proj.value.set(1 / e[0], 1 / e[5], e[8], e[9]); this.draw(r, this.mAO, this.aoA);
      const b = this.mBlur.uniforms;
      b.t.value = this.aoA.texture; b.step1.value.set(1 / this.aoA.width, 0); this.draw(r, this.mBlur, this.aoB);
      b.t.value = this.aoB.texture; b.step1.value.set(0, 1 / this.aoA.height); this.draw(r, this.mBlur, this.aoA);
    }
    let src = this.rt;
    this.mips.forEach((m, i) => { const u = this.mDown.uniforms; u.t.value = src.texture; u.px.value.set(1 / src.width, 1 / src.height); u.first.value = i ? 0 : 1; this.draw(r, this.mDown, m); src = m; });
    const old = this.eye[this.eyeI]; let now = old;
    if (!hold) {
      const e = this.mEye.uniforms; now = this.eye[1 - this.eyeI];
      e.t.value = this.mips[Math.min(3, this.nMips - 1)].texture; e.was.value = old.texture; e.k.value = this.fresh || !dt ? 1 : 1 - Math.exp(-dt * 2.2);
      this.fresh = false; this.draw(r, this.mEye, now); this.eyeI = 1 - this.eyeI;
    }
    for (let i = this.nMips - 2; i >= 0; i--) { const u = this.mUp.uniforms; u.t.value = src.texture; u.px.value.set(1 / src.width, 1 / src.height); u.big.value = this.mips[i].texture; this.draw(r, this.mUp, this.ups[i]); src = this.ups[i]; }
    const u = this.mEnd.uniforms;
    u.t.value = this.rt.texture; u.aoT.value = this.ao ? this.aoA.texture : this.white; u.aoK.value = this.ao ? 0.9 : 0;
    u.glowT.value = src.texture; u.eyeT.value = now.texture; u.eyeK.value = eye;
    u.farT.value = this.mips[Math.min(1, this.nMips - 1)].texture;
    { // (sun: the direction to it and its strength, set by the page; none by night, or behind the camera)
      const S = this.sun, a = u.sunAt.value; a.set(0, 0, 0, 0);
      if (S && S.w > 0) { const p = this._p ??= new THREE.Vector4(); p.set(S.x, S.y, S.z, 0).applyMatrix4(camera.matrixWorldInverse); const f = -p.z; if (f > 0.05) { p.applyMatrix4(camera.projectionMatrix); a.set(p.x / p.w * 0.5 + 0.5, p.y / p.w * 0.5 + 0.5, S.w * Math.min(1, f * 1.5), 0); } }
    }
    u.glow.value = this.glow + 0.05 * this.night; u.night.value = this.night; u.aspect.value = this.w / this.h;
    this.draw(r, this.mEnd, null);
    r.shadowMap.needsUpdate = need; r.autoClear = auto; I.render.calls = calls; I.render.triangles = tris;
  }
}
