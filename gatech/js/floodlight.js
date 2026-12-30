// A night game's light on those who watch it. One point light over midfield lights the field and whatever is built (main.js);
// a crowd has its back to it, so people are lit here by the banks themselves, where the year's lamps stand (floodglow.js finds
// them): full where a bank is aimed, a spill behind it, and what the bright field and the stand opposite send back.
// How strong each is, is by eye: no measurement of these lamps is used.
import * as THREE from 'three';

const N = 8;
const U = { uBank: { value: Array.from({ length: N }, () => new THREE.Vector4()) }, uBankOn: { value: 0 }, uBankAt: { value: new THREE.Vector3(177, 0, 20) } };

// away from the field the light over it falls off: the lamps are aimed at the grass (a bench took as much, and burnt white)
{ const C = THREE.ShaderChunk, from = 'getPointLightInfo( pointLight, geometryPosition, directLight );';
  if (!C.lights_fragment_begin.includes(from)) throw new Error('floodlight.js: three.js chunk changed: lights_fragment_begin');
  C.lights_fragment_begin = C.lights_fragment_begin.replace(from, () => from + `
		{ vec2 fo = max( abs( ( ( vec4( geometryPosition, 1.0 ) - viewMatrix[ 3 ] ) * viewMatrix ).xz - vec2( 178.0, 20.0 ) ) - vec2( 26.0, 56.0 ), 0.0 ); directLight.color *= mix( 1.0, 0.3, smoothstep( 5.0, 26.0, length( fo ) ) ); }`); }

/** The year's banks, near ones taken together until there are eight at most; F: the field's middle, y its height. */
export function setBanks(list, F, y) {
  const b = list.map((p) => ({ x: p.x, y: p.y, z: p.z, n: 1 }));
  while (b.length > N) {
    let bi = 0, bj = 1, bd = Infinity;
    for (let i = 0; i < b.length; i++) for (let j = i + 1; j < b.length; j++) { const d = Math.hypot(b[i].x - b[j].x, b[i].y - b[j].y, b[i].z - b[j].z); if (d < bd) { bd = d; bi = i; bj = j; } }
    const p = b[bi], q = b[bj], n = p.n + q.n; for (const k of ['x', 'y', 'z']) p[k] = (p[k] * p.n + q[k] * q.n) / n; p.n = n; b.splice(bj, 1);
  }
  U.uBankAt.value.set(F.cx, y, F.cz);
  // (each by its lamps, and all so that midfield, looked at from above, gets 1)
  let sum = 0; for (const p of b) { const dx = p.x - F.cx, dy = p.y - y, dz = p.z - F.cz, d = Math.hypot(dx, dy, dz); sum += p.n * dy / (d * d * d); }
  U.uBank.value.forEach((v, i) => (b[i] ? v.set(b[i].x, b[i].y, b[i].z, b[i].n / sum) : v.set(0, 0, 0, 0)));
}
export const setFlood = (on) => { U.uBankOn.value = on; };

const GLSL = /* glsl */`
uniform vec4 uBank[${N}]; uniform float uBankOn; uniform vec3 uBankAt;
// n, p: in the world; open: how much of the sky is seen from there (a deck overhead hides the banks behind it)
vec3 floodRound( vec3 n, vec3 p, float open ) {
  vec2 o = max( abs( p.xz - uBankAt.xz ) - vec2( 26.0, 56.0 ), 0.0 ); float bowl = 1.0 - smoothstep( 62.0, 92.0, length( o ) );
  if ( bowl <= 0.0 ) return vec3( 0.0 );
  float e = 0.0;
  for ( int i = 0; i < ${N}; i ++ ) {
    vec4 b = uBank[ i ]; if ( b.w <= 0.0 ) continue;
    vec3 l = b.xyz - p; float d2 = max( dot( l, l ), 3600.0 ); l /= sqrt( dot( l, l ) );
    float aimed = smoothstep( 0.4, 0.95, dot( - l, normalize( uBankAt - b.xyz ) ) );
    e += b.w / d2 * mix( 0.07 * open, 0.36, aimed ) * max( 0.0, ( dot( n, l ) + 0.12 ) / 1.12 );
  }
  // from the field, low and before them; and from the bright house all round
  vec3 f = normalize( uBankAt + vec3( 0.0, 4.0, 0.0 ) - p );
  e = min( e, 0.8 ) + 0.06 * max( 0.0, 0.35 + 0.65 * dot( n, f ) ) + 0.012;
  return vec3( 0.97, 0.985, 1.0 ) * e * uBankOn * bowl;
}
`;
/** A person's material lit by the banks in place of the one light over midfield. `sh`: as onBeforeCompile gives it. */
export function litByBanks(sh) {
  Object.assign(sh.uniforms, U);
  sh.fragmentShader = sh.fragmentShader
    .replace('#include <common>', '#include <common>\n' + GLSL)
    .replace('#include <lights_fragment_begin>', () => THREE.ShaderChunk.lights_fragment_begin.replace('( NUM_POINT_LIGHTS > 0 )', '( NUM_POINT_LIGHTS > 99 )'))
    .replace('#include <aomap_fragment>', `if ( uBankOn > 0.01 ) reflectedLight.directDiffuse += floodRound( inverseTransformDirection( normal, viewMatrix ), ( ( vec4( - vViewPosition, 1.0 ) - viewMatrix[ 3 ] ) * viewMatrix ).xyz, smoothstep( 0.1, 0.6, skyS.x ) ) * BRDF_Lambert( material.diffuseColor );
#include <aomap_fragment>`);
}
