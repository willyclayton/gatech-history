// How light reaches every surface: changes to three.js r170's own shader chunks, so that no
// material has to know about them (guidebook 5.35; the recipe is the owner's, from his model of
// Wrigley Field). Installed by atmosphere.js, before any material is compiled.
//  1. HDR: the scene is drawn as linear light into a half-float buffer and tone-mapped once, at
//     the end (post.js). A shader that paints a colour meant for the screen turns it back into
//     light with `toScene`.
//  2. Sky light: a small volume round the place looked at says how much of the sky each point can
//     see (skyvis.js); the light and the reflections of the sky are cut by it.
//  3. The sun's shadows: a second, coarse shadow map of the wide surroundings where the first,
//     fine one ends.
import * as THREE from 'three';

const params = new URLSearchParams(typeof location === 'undefined' ? '' : location.search);

// whether the graphics card can draw into a half-float buffer; without it (or with ?hdr=0) all
// is drawn straight to the screen, as before 23 December 2026
export const HDR = (() => {
  if (typeof document === 'undefined' || params.get('hdr') === '0') return false;
  try {
    const g = document.createElement('canvas').getContext('webgl2');
    if (!g) return false;
    const ok = !!(g.getExtension('EXT_color_buffer_float') || g.getExtension('EXT_color_buffer_half_float'));
    g.getExtension('WEBGL_lose_context')?.loseContext();
    return ok;
  } catch (e) { return false; }
})();

export const EXPOSURE = 0.62;   // (the renderer's, out of doors)

// GLSL: a colour as painted for the screen (sRGB) to the light that tone-maps to it (three's ACES
// curve run backwards)
export const TO_SCENE = /* glsl */`
  vec3 toScene(vec3 s) {
    ${HDR ? /* glsl */`
    s = clamp(s, 0.0, 0.985);
    vec3 c = mix(s / 12.92, pow((s + 0.055) / 1.055, vec3(2.4)), step(0.04045, s));
    const mat3 OI = mat3(vec3(0.64304, 0.05927, 0.00596), vec3(0.31119, 0.93144, 0.06393), vec3(0.04578, 0.00929, 0.93011));
    const mat3 II = mat3(vec3(1.76474, -0.14703, -0.03634), vec3(-0.67578, 1.16025, -0.16244), vec3(-0.08896, -0.01322, 1.19877));
    vec3 y = clamp(OI * c, 0.0, 0.985);
    vec3 A = 1.0 - 0.983729 * y, B = 0.0245786 - 0.432951 * y, C = -0.000090537 - 0.238081 * y;
    vec3 v = (-B + sqrt(max(B * B - 4.0 * A * C, 0.0))) / (2.0 * A);
    return max(II * v, 0.0) * 0.6 / ${EXPOSURE.toFixed(2)};` : 'return s;'}
  }`;

// The volume's uniforms, shared by every lit material. three.js copies a material's uniforms when
// it compiles it, but a plain object goes along as itself: so these are plain objects (and the
// texture has its isTexture taken off, or it would be copied).
//  uSkyLo, uSkyHi: the box; uSkyK: how far off a surface to ask (across, up), the strength, the
//  light left in deep shade
export const SKYVIS = {
  uSkyVol: { value: null },
  uSkyLo: { value: { x: -1, y: -1, z: -1 } }, uSkyHi: { value: { x: 1, y: 1, z: 1 } },
  uSkyK: { value: { x: 1, y: 1, z: 0, w: 0.52 } },
};

const C = THREE.ShaderChunk;
function must(name, from, to) {
  if (!C[name].includes(from)) throw new Error('light.js: three.js chunk changed: ' + name);
  C[name] = C[name].replace(from, () => to);
}

let done = false;
// sky: with the volume; wide: with the second shadow map (the number of lights must then be two)
export function installLight({ sky = true, wide = false } = {}) {
  if (done) return;
  done = true;
  // A triangle seen almost edge on is sampled outside itself where edges are smoothed, and its colour
  // there can be anything (4,500 was measured, and below nothing). The screen's own range hid it;
  // here one such pixel lit up everything round it (a soft shadow's alpha of -900). No surface sends back more than it gets.
  must('lights_physical_fragment', 'material.diffuseColor = diffuseColor.rgb * ( 1.0 - metalnessFactor );', 'diffuseColor.rgb = clamp( diffuseColor.rgb, 0.0, 1.3 ); material.diffuseColor = diffuseColor.rgb * ( 1.0 - clamp( metalnessFactor, 0.0, 1.0 ) );');
  if (HDR) must('opaque_fragment', 'gl_FragColor = vec4( outgoingLight, diffuseColor.a );', 'gl_FragColor = vec4( clamp( outgoingLight, 0.0, 60.0 ), clamp( diffuseColor.a, 0.0, 1.0 ) );');
  if (sky) {
    for (const lib of [THREE.ShaderLib.standard, THREE.ShaderLib.physical]) for (const k in SKYVIS) lib.uniforms[k] = SKYVIS[k];
    // The texture: r = the share of the sky's half-sphere a point sees, gba = the mean direction of
    // what it sees, times that share, packed into 0..1. The share of an even sky's light that
    // reaches a surface facing n is 0.5 r + dot(gba, n): in the open 0.5 + 0.5 n.y, exactly.
    C.lights_physical_pars_fragment += /* glsl */`
      uniform highp sampler3D uSkyVol; uniform vec3 uSkyLo, uSkyHi; uniform vec4 uSkyK;
      vec4 skySeen( vec3 wp, vec3 wn ) {
        vec3 q = ( wp + wn * uSkyK.xyx - uSkyLo ) / ( uSkyHi - uSkyLo );
        vec4 t = textureLod( uSkyVol, clamp( q.xzy, 0.0, 1.0 ), 0.0 );
        t.yzw = t.yzw * 2.0 - 1.0;
        vec2 e = smoothstep( vec2( 0.0 ), vec2( 0.12 ), q.xz ) * smoothstep( vec2( 0.0 ), vec2( 0.12 ), 1.0 - q.xz );
        float k = e.x * e.y * ( 1.0 - smoothstep( 0.8, 1.0, q.y ) ) * uSkyK.z;
        return mix( vec4( 1.0, 0.0, 0.5, 0.0 ), t, k );
      }
      float skyShare( vec4 s, vec3 n ) {
        float open = 0.5 + 0.5 * n.y, sky = clamp( 0.5 * s.x + dot( s.yzw, n ), 0.0, 1.0 );
        float near = smoothstep( 0.0, 0.55, s.x ), low = uSkyK.w;
        // the sky it sees; the lit ground below, as far as the place is open; and what bounces about where neither is seen
        return min( sky + ( 1.0 - open ) * mix( low, 1.0, near ) + max( open - sky, 0.0 ) * mix( low, 0.30, near ), 1.0 );
      }`;
    must('lights_fragment_begin', '#if defined( RE_IndirectSpecular )', /* glsl */`
      float skyDiffuse = 1.0, skySpecular = 1.0;
      #ifdef STANDARD
        vec3 skyWP = ( ( vec4( geometryPosition, 1.0 ) - viewMatrix[ 3 ] ) * viewMatrix ).xyz;
        vec3 skyWN = inverseTransformDirection( geometryNormal, viewMatrix );
        vec4 skyS = skySeen( skyWP, skyWN );
        skyDiffuse = skyShare( skyS, skyWN );
        vec3 skyR = inverseTransformDirection( reflect( - geometryViewDir, geometryNormal ), viewMatrix );
        skySpecular = skyShare( skyS, normalize( mix( skyR, skyWN, 0.3 ) ) );
        skySpecular *= skySpecular;
        irradiance *= skyDiffuse;
      #endif
      #if defined( RE_IndirectSpecular )`);
    must('lights_fragment_maps', 'iblIrradiance += getIBLIrradiance( geometryNormal );', 'iblIrradiance += getIBLIrradiance( geometryNormal ) * skyDiffuse;');
    must('lights_fragment_maps', 'radiance += getIBLRadiance( geometryViewDir, geometryNormal, material.roughness );', 'radiance += getIBLRadiance( geometryViewDir, geometryNormal, material.roughness ) * skySpecular;');
  }
  if (wide) {
    // Light 0 is the sun with the fine map of the place looked at; light 1 the same sun with a map
    // of the wide surroundings, and no light of its own (sky.js).
    const src = C.lights_fragment_begin, from = '#if ( NUM_DIR_LIGHTS > 0 ) && defined( RE_Direct )';
    if (!src.includes(from)) throw new Error('light.js: three.js chunk changed: lights_fragment_begin (sun)');
    const call = (i) => `getShadow( directionalShadowMap[ ${i} ], s${i}.shadowMapSize, 1.0, s${i}.shadowBias, s${i}.shadowRadius, vDirectionalShadowCoord[ ${i} ] )`;
    C.lights_fragment_begin = src.replace(from, () => /* glsl */`
#if NUM_DIR_LIGHTS == 2 && defined( RE_Direct )
	{
		DirectionalLight sun = directionalLights[ 0 ];
		getDirectionalLightInfo( sun, directLight );
		#if defined( USE_SHADOWMAP ) && NUM_DIR_LIGHT_SHADOWS == 2
		if ( receiveShadow && dot( geometryNormal, sun.direction ) > 0.0 ) {
			DirectionalLightShadow s0 = directionalLightShadows[ 0 ], s1 = directionalLightShadows[ 1 ];
			vec3 nc = vDirectionalShadowCoord[ 0 ].xyz / vDirectionalShadowCoord[ 0 ].w;
			vec2 ed = smoothstep( vec2( 0.0 ), vec2( 0.06 ), nc.xy ) * smoothstep( vec2( 0.0 ), vec2( 0.06 ), 1.0 - nc.xy );
			float nearK = ed.x * ed.y * step( nc.z, 1.0 ) * step( 0.0, nc.z ), lit = 1.0;
			if ( nearK < 0.999 ) lit = ${call(1)};
			if ( nearK > 0.001 ) lit = mix( lit, ${call(0)}, nearK );
			directLight.color *= lit;
		}
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
#elif ( NUM_DIR_LIGHTS > 0 ) && defined( RE_Direct )
`);
  }
}
