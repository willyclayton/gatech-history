// Concrete, stone, timber and steel worked out in metres in the shader: no texture, nothing to load. GUIDE: README.md, 1 and 2.
// Metre-space finishes keep the same course height across differently sized
// instances. Project in the kit's axes, before the field bearing is applied.
export function tileKit(material) {
  if (!material.map) return;
  material.map.anisotropy = 4;
  material.onBeforeCompile = shader => {
    shader.vertexShader = shader.vertexShader.replace('#include <uv_vertex>', `#include <uv_vertex>
      vec3 pKit = (instanceMatrix * vec4(position,1.)).xyz;
      vec3 nKit = abs(normalize(mat3(instanceMatrix)*normal));
      vMapUv = (nKit.y>.72 ? pKit.xz : vec2(nKit.x>nKit.z ? pKit.z : pKit.x, -pKit.y))/1.22;
    `);
  };
}

// Faint form joints, runoff, aggregate and board grain on native surfaces.
// Fade fine marks near the pixel footprint to avoid shimmer in orbit.
export const SURFACE = `
float speck(vec2 p) {
  vec3 a = fract(p.xyx*.1031);
  a += dot(a,a.yzx+33.33);
  return fract((a.x+a.y)*a.z);
}
// a line at every whole number, w of a period wide, averaged over the px periods a pixel takes in: far off it thins into
// its own mean and never beats with the pixels
float upTo(float x, float w) { return floor(x)*w+min(fract(x),w); }
float line(float x, float w, float px) {
  px = max(px,1e-4); x += .5*w;
  return (upTo(x+.5*px,w)-upTo(x-.5*px,w))/px;
}
float aged(vec3 p) {
  vec3 n = abs(cross(dFdx(p),dFdy(p)));
  vec2 q = n.y>max(n.x,n.z) ? p.xz : vec2(n.x>n.z?p.z:p.x,p.y);
  float footprint = length(fwidth(q));
  float edge = abs(fract(q.y/.18+.5)-.5);
  float form = smoothstep(.0,.046,edge)*.19+.81;
  float runoff = speck(floor(q*vec2(8.,.35)));
  float grain = speck(floor(q*vec2(7.,160.)));
  float tone = .88+.13*runoff+.09*grain;
  return mix(tone*form,1.,smoothstep(.006,.105,footprint));
}
// What stays when one steps back: patches of metres, and on upright faces the streaks rain leaves.
float vnoise(vec2 p) {
  vec2 i = floor(p), f = fract(p); f = f*f*(3.-2.*f);
  return mix(mix(speck(i),speck(i+vec2(1.,0.)),f.x),mix(speck(i+vec2(0.,1.)),speck(i+1.),f.x),f.y);
}
vec2 faceOf(vec3 p, out float upright) {
  vec3 n = abs(cross(dFdx(p),dFdy(p)));
  upright = n.y>max(n.x,n.z) ? 0. : 1.;
  return n.y>max(n.x,n.z) ? p.xz : vec2(n.x>n.z?p.z:p.x,p.y);
}
// 0 clean to 1 worn: darker, and rougher; how much of each the material says
float wear(vec3 p) {
  float up; vec2 q = faceOf(p,up);
  float w = length(fwidth(q));
  float patchy = vnoise(q*.23)*.6 + vnoise(q*.9+7.)*.4;
  float fine = mix(vnoise(q*5.3),.5,smoothstep(.05,.2,w));
  float streak = vnoise(vec2(q.x*2.6,q.y*.16))*vnoise(vec2(q.x*.7+3.,q.y*.09));
  streak = mix(streak,.25,smoothstep(.12,.5,w));
  // (a floor or a roof is washed evenly: the same patches there, as strong as on a wall, read as blots)
  return clamp(mix(.24+patchy*.17,patchy*.62,up)+fine*.22+up*(streak-.2)*.6,0.,1.);
}
// The same for what is level in steps, rows of seats: q in metres over the ground. (The streaks above belong to one face: carried from
// riser to riser they ran down a whole stand like spilt oil)
float wearLevel(vec2 q) {
  float w = length(fwidth(q));
  return clamp(.29+(vnoise(q*.23)*.6+vnoise(q*.9+7.)*.4)*.2+mix(vnoise(q*5.3),.5,smoothstep(.05,.2,w))*.22,0.,1.);
}
// the relief of a cast or sawn face, in metres: pores and swells (nothing past the size of a pixel)
float relief(vec3 p) {
  float up; vec2 q = faceOf(p,up);
  float w = length(fwidth(q));
  return (vnoise(q*38.)*.0011+vnoise(q*11.)*.0016)*(1.-smoothstep(.008,.05,w));
}
// the surface's normal tipped by a height (after Mikkelsen, as three's own bump map)
vec3 tipped(vec3 at, vec3 n, float h, float side) {
  vec3 sx = dFdx(at), sy = dFdy(at), r1 = cross(sy,n), r2 = cross(n,sx);
  float det = dot(sx,r1)*side;
  vec3 g = sign(det)*(dFdx(h)*r1+dFdy(h)*r2);
  return normalize(abs(det)*n-g);
}
`;

// (dirt: how far wear darkens it; cast: the marks of the boards it was poured in, on concrete and sawn timber only, and on
// concrete, cast === true, the lines where one pour met the next, 1.2 m apart up a wall and 4.5 m over a floor or a roof)
export function finish(mat, paving=false, dirt=.3, cast=!paving) {
  mat.customProgramCacheKey = () => 'finish4-'+paving+dirt+cast;
  mat.onBeforeCompile = sh => {
    sh.vertexShader = 'varying vec3 vStone;\n'+sh.vertexShader.replace('#include <begin_vertex>',
      '#include <begin_vertex>\nvStone=position;');
    sh.fragmentShader = 'varying vec3 vStone;\n'+SURFACE+sh.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
      ${cast ? 'diffuseColor.rgb *= aged(vStone);' : ''}
      ${cast === true ? `{ float up; vec2 q = faceOf(vStone,up), w = fwidth(q);
        diffuseColor.rgb *= 1.-.24*(up > .5 ? line(q.y/1.2,.012,w.y/1.2) : max(line(q.x/4.5,.004,w.x/4.5),line(q.y/4.5,.004,w.y/4.5))); }` : ''}
      float worn = wear(vStone);
      diffuseColor.rgb *= mix(vec3(1.09),vec3(1.-${dirt.toFixed(2)},1.-${(dirt*1.06).toFixed(3)},1.-${(dirt*1.18).toFixed(3)}),smoothstep(.2,.8,worn));
      ${paving ? `
        vec2 joint = abs(fract(vStone.xz/3.+.5)-.5);
        diffuseColor.rgb *= .67+.33*smoothstep(.001,.008,min(joint.x,joint.y));
        diffuseColor.rgb *= .89+.12*speck(floor(vStone.xz/3.));
      ` : ''}
    `).replace('#include <roughnessmap_fragment>',`#include <roughnessmap_fragment>
      roughnessFactor = clamp(roughnessFactor+(worn-.45)*.42,.16,1.);`)
      .replace('#include <normal_fragment_maps>',`#include <normal_fragment_maps>
      normal = tipped(-vViewPosition,normal,relief(vStone)*${cast||paving ? '1.' : '.25'},faceDirection);`);
  };
  return mat;
}
