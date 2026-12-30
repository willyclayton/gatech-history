// Atmosphere and film look, installed globally by patching three.js shader
// chunks (call before any material is compiled).
//
//  * Aerial perspective: haze that thickens with distance and is densest
//    near the ground (exponential height falloff), so valleys and the far
//    city fade while the sky above stays clear.
//  * Sun-tinted haze: looking toward the sun, the haze glows with the sun's
//    colour (forward scattering).
//  * Film grade: ACES with a touch more saturation, a gentle S-curve and a
//    slightly warm balance (use renderer.toneMapping = THREE.CustomToneMapping).
import * as THREE from 'three';
import { HDR, installLight } from './light.js';

export function installAtmosphere({ groundY = -45, scaleHeight = 320, sunGlow = 0.55, sky = true, wide = false, veil = null } = {}) {
  installLight({ sky, wide });
  const C = THREE.ShaderChunk;
  C.fog_pars_vertex = `#ifdef USE_FOG
    varying float vFogDepth;
    varying vec3 vFogView;
    varying float vFogWorldY;
  #endif`;
  C.fog_vertex = `#ifdef USE_FOG
    vFogDepth = - mvPosition.z;
    vFogView = mvPosition.xyz;
    vFogWorldY = ( transpose( mat3( viewMatrix ) ) * ( mvPosition.xyz - viewMatrix[ 3 ].xyz ) ).y;
  #endif`;
  C.fog_pars_fragment = `#ifdef USE_FOG
    uniform vec3 fogColor;
    varying float vFogDepth;
    varying vec3 vFogView;
    varying float vFogWorldY;
    #ifdef FOG_EXP2
      uniform float fogDensity;
    #else
      uniform float fogNear;
      uniform float fogFar;
    #endif
  #endif`;
  C.fog_fragment = `#ifdef USE_FOG
    #ifdef FOG_EXP2
      float fDist = length( vFogView );
      // mean haze density along the ray for an exponential atmosphere
      float fy0 = max( cameraPosition.y - ( ${groundY.toFixed(1)} ), 0.0 );
      float fy1 = max( vFogWorldY - ( ${groundY.toFixed(1)} ), 0.0 );
      float fe0 = exp( - fy0 / ${scaleHeight.toFixed(1)} ), fe1 = exp( - fy1 / ${scaleHeight.toFixed(1)} );
      float fDyH = fy1 - fy0;
      float fAvg = abs( fDyH ) > 0.5 ? ${scaleHeight.toFixed(1)} * ( fe0 - fe1 ) / fDyH : fe0;
      fAvg = 0.25 + 0.75 * clamp( fAvg, 0.0, 1.0 );
      // (the density's whole part is a veil, in eighths: haze that starts at the edge of what is shown and lies low, VEIL)
      float fVeil = floor( fogDensity ) / 8.0, fLaid = 0.0, fTint = 0.0, fThin = fract( fogDensity );
      ${HDR ? '// (mixed as light, before the tone curve: the plain exponential of real haze)\n      float fogFactor = 1.0 - exp( - fThin * fDist * fAvg * 0.42 );' : 'float fogFactor = 1.0 - exp( - pow( fThin * fDist * fAvg * 1.45, 1.45 ) );'}
      ${veil ? `if ( fVeil > 0.0 ) {
        vec2 vp = cameraPosition.xz + ( transpose( mat3( viewMatrix ) ) * vFogView ).xz, vq = max( max( vec2( ${veil.x0.toFixed(1)}, ${veil.z0.toFixed(1)} ) - vp, vp - vec2( ${veil.x1.toFixed(1)}, ${veil.z1.toFixed(1)} ) ), 0.0 );
        float vh = max( vFogWorldY - ( ${veil.y.toFixed(1)} ), 0.0 ), vd = length( vq );
        float vk = ( 1.0 - exp( - vd * vd / ( vd + ${(veil.soft ?? 60).toFixed(1)} ) * ${veil.k.toFixed(5)} * exp( - vh / ${veil.h.toFixed(1)} ) ) );
        fLaid = fVeil * vk; fTint = ${veil.own ? 'fVeil' : 'fLaid'} * smoothstep( 0.0, 40.0, vd ) * exp( - vd / ${(veil.fade ?? 5000).toFixed(1)} ); fogFactor = 1.0 - ( 1.0 - fogFactor ) * ( 1.0 - fLaid );
      }` : ''}
    #else
      float fogFactor = smoothstep( fogNear, fogFar, vFogDepth );
    #endif
    vec3 fogCol = fogColor;
    #ifdef FOG_EXP2
    // (the veil: a cool blue grey, so that the brick and the crowd stand warm before it, and a little of the hour's own light)
    { float fl = dot( fogColor, vec3( 0.3333 ) ); fogCol = mix( fogCol, vec3( fl ) * vec3( ${(veil?.tint ?? [0.108, 0.168, 0.275]).map((v) => v.toFixed(3)).join(', ')} ), fTint ); }
    #endif
    #if defined( STANDARD ) && NUM_DIR_LIGHTS > 0
      vec3 sunC = directionalLights[ 0 ].color;
      float sunPeak = max( sunC.r, max( sunC.g, sunC.b ) );
      if ( sunPeak > 1e-3 ) {
        #ifdef FOG_EXP2
        fogCol *= mix( vec3( 1.0 ), pow( sunC / sunPeak, vec3( 0.3 ) ), fTint );
        #endif
        float sd = max( dot( normalize( vFogView ), directionalLights[ 0 ].direction ), 0.0 );
        fogCol = mix( fogCol, fogCol * ( sunC / sunPeak ) * 1.7, pow( sd, 7.0 ) * ${sunGlow.toFixed(2)} );
      }
    #endif
    gl_FragColor.rgb = mix( gl_FragColor.rgb, fogCol, fogFactor );
    // (haze lies before the corners: they must not darken it, light.js)
    #if defined( STANDARD ) && defined( OPAQUE )
      gl_FragColor.a = mix( gl_FragColor.a, 1.0, fogFactor );
    #endif
  #endif`;
  C.tonemapping_pars_fragment = C.tonemapping_pars_fragment.replace(
    'vec3 CustomToneMapping( vec3 color ) { return color; }',
    `vec3 CustomToneMapping( vec3 color ) {
      vec3 c = ACESFilmicToneMapping( color );
      float l = dot( c, vec3( 0.2126, 0.7152, 0.0722 ) );
      c = mix( vec3( l ), c, 1.0 );                       // a little richer colour
      c = mix( c, c * c * ( 3.0 - 2.0 * c ), 0.08 );       // gentle S-curve (0.18 until 11 December 2026: it crushed the shade)
      c *= vec3( 1.018, 1.0, 0.972 );                      // warm desert light
      return saturate( c );
    }`,
  );
}
