// Physical sky + sun for a real location: solar position from date/time,
// Preetham sky, image-based lighting regenerated from the sky, horizon-matched
// fog, and a sun shadow that follows the area of interest.
import * as THREE from 'three';
import { Sky } from 'three/addons/objects/Sky.js';
import { clamp, smoothstep, lerp } from './util.js';
import { HDR } from './light.js';

const RAD = Math.PI / 180;

// Low-precision solar position (accurate to ~0.1°).  Returns altitude and
// azimuth (from north, clockwise) in radians.
export function solarPosition(dateUTC, lat, lon) {
  const d = (dateUTC.getTime() - Date.UTC(2000, 0, 1, 12)) / 86400000;
  const g = (357.529 + 0.98560028 * d) * RAD;
  const q = 280.459 + 0.98564736 * d;
  const L = (q + 1.915 * Math.sin(g) + 0.02 * Math.sin(2 * g)) * RAD;
  const e = (23.439 - 0.00000036 * d) * RAD;
  const ra = Math.atan2(Math.cos(e) * Math.sin(L), Math.cos(L));
  const dec = Math.asin(Math.sin(e) * Math.sin(L));
  let gmst = (18.697374558 + 24.06570982441908 * d) % 24;
  if (gmst < 0) gmst += 24;
  const lst = gmst * 15 + lon;
  const ha = (lst - ra / RAD) * RAD;
  const phi = lat * RAD;
  const alt = Math.asin(Math.sin(phi) * Math.sin(dec) + Math.cos(phi) * Math.cos(dec) * Math.cos(ha));
  const az = Math.atan2(-Math.sin(ha), Math.tan(dec) * Math.cos(phi) - Math.sin(phi) * Math.cos(ha));
  return { alt, az: (az + 2 * Math.PI) % (2 * Math.PI), dec };
}

// Hours of sunrise / sunset (local clock) for the given day.
export function dayLength(dateLocalMidnightUTC, lat, lon, utcOffset) {
  let rise = null, set = null, prev = null;
  for (let m = 0; m <= 24 * 60; m += 5) {
    const t = new Date(dateLocalMidnightUTC.getTime() + (m - utcOffset * 60) * 60000);
    const { alt } = solarPosition(t, lat, lon);
    if (prev !== null) {
      if (prev < -0.833 * RAD && alt >= -0.833 * RAD && rise === null) rise = m / 60;
      if (prev >= -0.833 * RAD && alt < -0.833 * RAD) set = m / 60;
    }
    prev = alt;
  }
  return { rise: rise ?? 6, set: set ?? 18 };
}

// Hours ahead of UTC in an IANA time zone at a given instant (daylight saving
// included), or null if the browser cannot tell.
export function zoneOffset(timeZone, date) {
  try {
    const f = new Intl.DateTimeFormat('en-US', { timeZone, hourCycle: 'h23', year: 'numeric', month: 'numeric', day: 'numeric', hour: 'numeric', minute: 'numeric' });
    const p = Object.fromEntries(f.formatToParts(date).map((x) => [x.type, x.value]));
    const asUTC = Date.UTC(+p.year, +p.month - 1, +p.day, +p.hour, +p.minute);
    return Math.round((asUTC - Math.floor(date.getTime() / 60000) * 60000) / 900000) / 4;
  } catch (e) { return null; }
}

// The low sun and the hour after it. The day's formula (Preetham) knows only a sun that is up: as it
// sank the whole sky went brown and then black. Here, by the sun's height: gold along the horizon
// under a low sun; after it has set, orange and rose where it went down, a deep blue overhead, the
// earth's own shadow opposite; then night, with the city's glow low down (uCity: 0 none, 1 today's).
// The colours are set by eye, in the scene's own light.
const TWILIGHT = /* glsl */`
  vec3 twilight( vec3 day, vec3 d, vec3 sun ) {
    float e = sun.y, h = max( d.y, 0.0 );
    vec2 a = normalize( d.xz + vec2( 1e-5 ) ), b = normalize( sun.xz + vec2( 1e-5 ) );
    float az = 0.5 + 0.5 * dot( a, b );
    float gold = smoothstep( 0.34, 0.05, e ) * smoothstep( -0.07, 0.03, e );
    vec3 c = day * smoothstep( -0.045, 0.05, e );
    c += vec3( 0.80, 0.34, 0.075 ) * gold * exp( -h * 5.5 ) * ( 0.10 + 0.90 * az * az * az );
    c += vec3( 0.20, 0.075, 0.085 ) * gold * exp( -h * 2.6 ) * az;
    float dusk = smoothstep( 0.05, -0.03, e ), late = smoothstep( -0.05, -0.27, e );
    if ( dusk > 0.0 ) {
      vec3 t = mix( vec3( 0.030, 0.070, 0.205 ), vec3( 0.135, 0.175, 0.330 ), exp( -h * 3.2 ) );
      t += vec3( 0.42, 0.135, 0.150 ) * exp( -h * 5.0 ) * ( 0.12 + 0.88 * az );
      t += vec3( 1.50, 0.50, 0.105 ) * exp( -h * 11.0 ) * az * az * az;
      t *= mix( vec3( 1.0 ), vec3( 0.72, 0.78, 0.95 ), ( 1.0 - az ) * exp( -h * 9.0 ) );
      vec3 n = vec3( 0.0045, 0.0095, 0.0290 ) + vec3( 0.050, 0.030, 0.022 ) * uCity * exp( -h * 8.0 );
      // (the glow of the sunset sinks to the horizon and goes last)
      c += dusk * mix( t, n + t * 0.10 * exp( -h * 6.0 ), late );
    }
    return c;
  }
`;

// three's Sky, changed: its light kept within what the picture's buffer holds; as a light on things
// (`env`) without the sun's disc and the glare close round it (the sun is a light of its own), with
// ground below the horizon, and a little less blue than it looks, as a camera set for daylight sees it
// (the sky as seen, not as it lights: Preetham's is a pale cyan; a camera's is blue, deepest away from the sun and high up.
// Matched to photographs of 13 October 2007 and November 2016: evidence/grant-field/fits/cm0584-2007, cmd47f-2016; and muted on
// 27 December 2026 to that of August 2025, cmfan2-2025: 85, 125, 179 high up and 110, 152, 198 low down, of 255)
const SKY_SEEN = `{
        float k = smoothstep( 0.02, 0.32, vSunDirection.y ), up = smoothstep( -0.06, 0.34, direction.y ), off = 0.5 - 0.5 * dot( direction, vSunDirection );
        float g = dot( retColor, vec3( 0.2126, 0.7152, 0.0722 ) ), deep = up * ( 0.45 + 0.55 * off );
        vec3 c = max( mix( vec3( g ), retColor, 1.0 + 0.10 * k ), 0.0 );
        c *= mix( vec3( 0.86, 0.83, 0.90 ), vec3( 0.35, 0.345, 0.55 ), deep );
        retColor = mix( retColor, c, k ); }`;
// (an overcast sky, uGrey 1: no sun to be seen, brighter toward the horizon's gaps and mottled by the cloud's own thickness)
const OVERCAST = `
  float gN( vec2 p ) { vec2 i = floor( p ), f = fract( p ); f = f * f * ( 3.0 - 2.0 * f ); vec4 h = fract( sin( vec4( dot( i, vec2( 12.99, 78.23 ) ), dot( i + vec2( 1.0, 0.0 ), vec2( 12.99, 78.23 ) ), dot( i + vec2( 0.0, 1.0 ), vec2( 12.99, 78.23 ) ), dot( i + 1.0, vec2( 12.99, 78.23 ) ) ) ) * 43758.5 ); return mix( mix( h.x, h.y, f.x ), mix( h.z, h.w, f.x ), f.y ); }
  vec3 overcast( vec3 c, vec3 d, vec3 sun ) {
    if ( uGrey <= 0.0 ) return c;
    vec2 p = d.xz / ( max( d.y, 0.0 ) + 0.16 ); float m = gN( p * 0.9 ) * 0.5 + gN( p * 2.1 + 7.0 ) * 0.3 + gN( p * 4.7 + 3.0 ) * 0.2, k = smoothstep( -0.08, 0.4, sun.y );
    vec3 g = mix( vec3( 0.34, 0.36, 0.39 ), vec3( 0.66, 0.68, 0.70 ), smoothstep( 0.2, 0.8, m ) ) * mix( 1.12, 0.92, smoothstep( 0.0, 0.5, d.y ) );
    return mix( c, max( g * k, c * 0.3 * ( 1.0 - k ) ), uGrey );
  }
`;
function makeSky(env) {
  const s = new Sky(), m = s.material;
  m.uniforms.uGround = { value: new THREE.Color(0, 0, 0) };
  m.uniforms.uCity = { value: 1 }; m.uniforms.uGrey = { value: 0 };
  m.fragmentShader = 'uniform vec3 uGround; uniform float uCity, uGrey;\n' + TWILIGHT + OVERCAST + m.fragmentShader
    .replace('L0 += ( vSunE * 19000.0 * Fex ) * sundisk;', env ? '' : '$&')
    .replace('gl_FragColor = vec4( retColor, 1.0 );', env ? `
      retColor = overcast( twilight( retColor, direction, vSunDirection ), direction, vSunDirection );
      retColor = min( retColor, vec3( 4.0 ) );
      retColor = mix( retColor, vec3( dot( retColor, vec3( 0.2126, 0.7152, 0.0722 ) ) ), 0.3 );
      retColor = mix( retColor, uGround, smoothstep( 0.0, -0.12, direction.y ) );
      gl_FragColor = vec4( retColor, 1.0 );` : SKY_SEEN + '\n retColor = overcast( twilight( retColor, direction, vSunDirection ), direction, vSunDirection );\n gl_FragColor = vec4( min( retColor, vec3( 60.0 ) ), 1.0 );');
  return s;
}

export class SkySystem {
  // timeZone (IANA name) sets the clock for each date, daylight saving
  // included; utcOffset is the fallback when the browser cannot tell.
  constructor(renderer, scene, { lat, lon, utcOffset = 0, timeZone = null, shadowSize = 4096, wide = false } = {}) {
    this.renderer = renderer; this.scene = scene;
    this.lat = lat; this.lon = lon; this.utcOffset = utcOffset;
    this.timeZone = timeZone; this.baseOffset = utcOffset;
    this.sky = makeSky(false);
    this.sky.scale.setScalar(400000);
    this.sky.frustumCulled = false;
    const u = this.sky.material.uniforms;
    u.turbidity.value = 8; u.rayleigh.value = 1.2;
    u.mieCoefficient.value = 0.0055; u.mieDirectionalG.value = 0.82;
    scene.add(this.sky);

    this.sunDir = new THREE.Vector3(0, 1, 0);
    this.sun = new THREE.DirectionalLight(0xffffff, 3);
    this.sun.castShadow = true;
    this.sun.shadow.mapSize.set(shadowSize, shadowSize);
    this.sun.shadow.camera.near = 1;
    this.sun.shadow.camera.far = 4000;
    this.sun.shadow.bias = -0.0002;
    scene.add(this.sun, this.sun.target);

    // the same sun again with a coarse shadow map of the wide surroundings, and no light of its own
    // (light.js): the first map covers only the place looked at (90 m round a walker)
    if (wide) {
      const w = this.sunWide = new THREE.DirectionalLight(0xffffff, 0);
      w.castShadow = true; w.shadow.mapSize.set(2048, 2048); w.shadow.autoUpdate = false;
      w.shadow.camera.near = 1;
      scene.add(w, w.target);
    }

    this.hemi = new THREE.HemisphereLight(0xbfd4ff, 0xb39b78, 0.6);
    scene.add(this.hemi);
    // the night's own light (moon and the city's glow): cool, from above, no shadows. Without it
    // the ground and the walls were black after sunset and nothing could be found
    this.night = new THREE.HemisphereLight(0x9fb4e6, 0x3a4050, 0);
    scene.add(this.night);

    this.fog = new THREE.FogExp2(0xc9cdd0, 0.00017);
    scene.fog = this.fog;
    this.fogBase = 0.00013;

    // environment
    this.pmrem = new THREE.PMREMGenerator(renderer);
    this.envScene = new THREE.Scene();
    this.envSky = makeSky(true);
    this.envSky.scale.setScalar(1000);
    this.envScene.add(this.envSky);
    this.envRT = null;
    this.lastEnvDir = new THREE.Vector3(0, -1, 0);
    this.cubeRT = new THREE.WebGLCubeRenderTarget(16, { type: THREE.HalfFloatType });
    this.cubeCam = new THREE.CubeCamera(1, 2000, this.cubeRT);
    this.envScene.add(this.cubeCam);

    this.interior = 0;           // 0 outdoors .. 1 deep inside (eye adaptation)
    this.exposureBase = 0.62;
    this.envDay = 0.60;       // (0.46 until 11 December 2026: shade under a clear sky was near black; 0.62 until 27 December: shade was as light as an overcast day)
    this.date = new Date();
    this.hours = 15.5;
    this.updateOffset();
  }

  // the site's UTC offset on the current date (at local noon)
  updateOffset() {
    if (!this.timeZone) return;
    const d = this.date;
    const o = zoneOffset(this.timeZone, new Date(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate(), 12 - this.baseOffset)));
    this.utcOffset = o ?? this.baseOffset;
  }

  // the date and time (hours) on the clock at the site right now
  siteNow() {
    const now = new Date();
    const o = this.timeZone ? zoneOffset(this.timeZone, now) ?? this.baseOffset : this.baseOffset;
    const t = new Date(now.getTime() + o * 3600000);
    return { date: new Date(t.getUTCFullYear(), t.getUTCMonth(), t.getUTCDate()), hours: t.getUTCHours() + t.getUTCMinutes() / 60 };
  }

  setDate(d) { this.date = d; this.updateOffset(); this.apply(); }

  setLocalTime(hours) { this.hours = hours; this.apply(); }

  utcDate() {
    const d = this.date;
    const mid = Date.UTC(d.getFullYear(), d.getMonth(), d.getDate());
    return new Date(mid + (this.hours - this.utcOffset) * 3600000);
  }

  dayInfo() {
    const d = this.date;
    return dayLength(new Date(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate())), this.lat, this.lon, this.utcOffset);
  }

  apply() {
    const { alt, az } = solarPosition(this.utcDate(), this.lat, this.lon);
    this.alt = alt; this.az = az;
    const ca = Math.cos(alt);
    this.sunDir.set(Math.sin(az) * ca, Math.sin(alt), -Math.cos(az) * ca).normalize();
    const u = this.sky.material.uniforms, ue = this.envSky.material.uniforms;
    for (const uu of [u, ue]) {
      uu.sunPosition.value.copy(this.sunDir);
      uu.turbidity.value = u.turbidity.value; uu.rayleigh.value = u.rayleigh.value;
      uu.uCity.value = this.city ?? 1; uu.uGrey.value = this.grey ?? 0;
      uu.mieCoefficient.value = u.mieCoefficient.value; uu.mieDirectionalG.value = u.mieDirectionalG.value;
    }
    const altDeg = alt / RAD;
    const day = smoothstep(-4, 6, altDeg);
    const low = 1 - smoothstep(3, 42, altDeg);
    // sun colour: warm near the horizon (Mie + Rayleigh extinction)
    const c = new THREE.Color().setRGB(1.0, lerp(0.95, 0.55, low), lerp(0.88, 0.32, low));
    this.sun.color.copy(c);
    this.sunIntensity = 4.7 * day * lerp(1, 0.86, low * low) * (1 - 0.93 * (this.grey ?? 0));
    this.sun.intensity = this.sunIntensity * (1 - this.interior);
    // the sky dome itself comes from the environment map; the hemisphere light
    // only adds warm light bounced off the sand (upward-facing surfaces get none)
    this.hemiIntensity = lerp(0.05, 0.75, day) * lerp(1, 0.75, low);
    this.hemi.intensity = this.hemiIntensity * (1 - this.interior * 0.97);
    this.nightIntensity = (HDR ? 2.2 : 1) * lerp(1.15, 0, smoothstep(-8, 8, altDeg)) + 0.35 * low * day;   // (and a lift at dusk)
    this.night.intensity = this.nightIntensity * (1 - this.interior * 0.97);
    this.hemi.color.setRGB(0.10, 0.11, 0.13);
    if (HDR) this.hemi.groundColor.setRGB(0.40, 0.36, 0.27); else this.hemi.groundColor.setRGB(0.80, 0.62, 0.42);
    // the ground as the sky's light sees it: lit by the sun and the sky
    { const g = this.sunIntensity * Math.max(0, this.sunDir.y) / Math.PI + 0.4 * day; ue.uGround.value.setRGB(0.20 * g, 0.19 * g, 0.14 * g); }
    this.needsEnv = true;
  }

  // Regenerate IBL + fog colour (throttled by caller)
  updateEnvironment() {
    if (!this.needsEnv) return;
    this.needsEnv = false;
    if (this.envRT) this.envRT.dispose();
    this.envRT = this.pmrem.fromScene(this.envScene, 0.02, 0.1, 2000);
    this.scene.environment = this.envRT.texture;
    // horizon colour for fog
    this.cubeCam.update(this.renderer, this.envScene);
    // (read without waiting, but the first time: the wait for the graphics card stopped the picture for a third of a second)
    if (this.lazy && this.horizon) {
      const n = this._reads = (this._reads || 0) + 1, R = this.renderer;
      // (three leaves its buffer bound, and every plain reading after it would fail)
      const gl = R.getContext(), free = (v) => { gl.bindBuffer(gl.PIXEL_PACK_BUFFER, null); return v; };
      const reads = [0, 1, 4, 5].map((f) => R.readRenderTargetPixelsAsync(this.cubeRT, 0, 7, 16, 1, new Uint16Array(64), f).then(free));
      free();
      Promise.all(reads).then((bufs) => { if (n === this._reads) this.setHorizon(bufs); }, () => {});
      return;
    }
    const bufs = [];
    try { this.renderer.getContext().getError(); } catch (e) { /* ignore */ }
    for (const face of [0, 1, 4, 5]) {
      const buf = new Uint16Array(16 * 4);
      this.renderer.readRenderTargetPixels(this.cubeRT, 0, 7, 16, 1, buf, face); bufs.push(buf);
    }
    this.setHorizon(bufs);
  }

  setHorizon(bufs) {
    let r = 0, g = 0, b = 0, n = 0;
    for (const buf of bufs) {
      for (let i = 0; i < 16; i++) {
        r += THREE.DataUtils.fromHalfFloat(buf[i * 4]);
        g += THREE.DataUtils.fromHalfFloat(buf[i * 4 + 1]);
        b += THREE.DataUtils.fromHalfFloat(buf[i * 4 + 2]);
        n++;
      }
    }
    r /= n; g /= n; b /= n;
    if (!(r + g + b > 1e-4) || !isFinite(r + g + b)) {
      // read-back not supported on this GPU: estimate the horizon colour
      const alt = this.alt / RAD, low = 1 - smoothstep(0, 25, alt), day = smoothstep(-6, 4, alt);
      r = lerp(0.78, 1.05, low) * day; g = lerp(0.82, 0.72, low) * day; b = lerp(0.88, 0.55, low) * day;
    }
    // the sky shader output is pre-tonemapping radiance; scale into scene units
    const k = HDR ? 1 : 0.44;
    this.horizon = HDR ? new THREE.Color(r, g, b) : new THREE.Color(r * k * 1.08, g * k, b * k);
    this.applyFog();
  }

  applyFog() {
    if (!this.horizon) return;
    const inside = this.interior;
    this.fog.color.copy(this.horizon).multiplyScalar(1 - inside * 0.98);
    this.scene.environmentIntensity = (lerp(this.envDay * (1 + 1.1 * (this.grey ?? 0)) * (1 + 0.75 * (1 - smoothstep(8, 34, this.alt / RAD))), 0.02, inside) * smoothstep(-16, 1, this.alt / RAD) + 0.03);   // (a low sun leaves more of the light to the sky: the shaded field of 2016 and 2020)
  }

  setInterior(v) {
    this.interior = v;
    this.sun.intensity = this.sunIntensity * (1 - v);
    this.hemi.intensity = this.hemiIntensity * (1 - v * 0.97);
    this.night.intensity = (this.nightIntensity || 0) * (1 - v * 0.97);
    this.applyFog();
  }

  // The wide map, drawn again only when the sun has moved, the year has changed (key) or the place
  // looked at has gone a tenth of the map. True if it is to be drawn now.
  fitWide(center, key) {
    const w = this.sunWide;
    if (!w) return false;
    const L = this._wide ??= { c: new THREE.Vector3(1e9, 0, 0), sun: new THREE.Vector3(), key: NaN };
    if (L.key === key && this.sunDir.dot(L.sun) > 1 - 1e-6 && L.c.distanceTo(center) < 90) return false;
    L.c.copy(center); L.sun.copy(this.sunDir); L.key = key;
    this.fitShadow(center, 900, w);
    w.shadow.needsUpdate = true;
    return true;
  }

  // Fit the shadow frustum around a focus point with texel snapping.
  fitShadow(center, radius, light = this.sun) {
    const cam = light.shadow.camera;
    const r = clamp(radius, 25, 1300);
    const size = light.shadow.mapSize.x;
    const texel = (2 * r) / size;
    const dir = this.sunDir.y > 0.02 ? this.sunDir : new THREE.Vector3(0.3, 0.02, -0.5).normalize();
    // light basis
    const zA = dir.clone();
    const xA = new THREE.Vector3(0, 1, 0).cross(zA).normalize();
    if (xA.lengthSq() < 1e-6) xA.set(1, 0, 0);
    const yA = zA.clone().cross(xA).normalize();
    let px = center.dot(xA), py = center.dot(yA);
    const pz = center.dot(zA);
    px = Math.round(px / texel) * texel; py = Math.round(py / texel) * texel;
    const c = xA.clone().multiplyScalar(px).add(yA.clone().multiplyScalar(py)).add(zA.clone().multiplyScalar(pz));
    const dist = Math.max(600, r * 2.5);
    light.position.copy(c).addScaledVector(dir, dist);
    light.target.position.copy(c);
    light.target.updateMatrixWorld();
    cam.left = -r; cam.right = r; cam.top = r; cam.bottom = -r;
    cam.near = 1; cam.far = dist + r * 2 + 300;
    cam.updateProjectionMatrix();
    light.shadow.normalBias = texel * 1.2;
    light.shadow.bias = -0.00015;
    // (the map's width against its depth: how wide a shadow's edge gets, light.js sunSoft; 0 leaves it hard)
    if (this.sunWide) light.shadow.radius = this.soft === false ? 0 : (2 * r) / (cam.far - cam.near);
  }
}
