import * as THREE from 'three';
import { SURFACE } from './surface.js';

// Woven wire: chain-link fences, backstops, nets. The wires are drawn in the shader while they can be told apart (cell: the diamond's
// height in metres, wire: its thickness), and farther off the net is an even veil as dense as the wires are for the angle one looks
// through it at: thin square-on, nearly shut along its length. No picture, no cut-out edges that crawl. The mesh writes no depth and
// should cast no shadow of its own (a solid one is worse than none).
export function netting(mat, { cell = 0.06, wire = 0.0045, dense = 1 } = {}) {
  mat.transparent = true; mat.depthWrite = false; mat.side = THREE.DoubleSide;
  mat.onBeforeCompile = (sh) => {
    sh.vertexShader = 'attribute vec2 aLie; varying vec2 vNet; varying vec3 vNetAt;\n' + sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvNet = aLie; vNetAt = (modelMatrix * vec4(position, 1.0)).xyz;');
    sh.fragmentShader = 'varying vec2 vNet; varying vec3 vNetAt;\n' + SURFACE + sh.fragmentShader.replace('#include <color_fragment>', `#include <color_fragment>
      { vec2 q = vNet / ${cell.toFixed(4)}, d = vec2(q.x + q.y, q.x - q.y), w = fwidth(d);
        vec3 face = normalize(cross(dFdx(vNetAt), dFdy(vNetAt)));
        float t = ${(1.42 * wire / cell).toFixed(4)}, open = max(0.12, abs(dot(face, normalize(vNetAt - cameraPosition))));
        float near = 1.0 - (1.0 - line(d.x, t, w.x)) * (1.0 - line(d.y, t, w.y)), far = 1.0 - pow(1.0 - 2.0 * t, 1.0 / open);
        diffuseColor.a *= min(0.92, ${dense.toFixed(2)} * mix(near, far, smoothstep(0.25, 0.8, max(w.x, w.y)))); }`);
  };
  mat.customProgramCacheKey = () => ['net1', cell, wire, dense].join();
  return mat;
}

// An upright band along points [x, z], from y0 to y1; aLie: metres along, metres up
export function netBand(runs, y0, y1) {
  const pos = [], lie = [];
  for (const [[ax, az], [bx, bz]] of runs) {
    const L = Math.hypot(bx - ax, bz - az), v = [[ax, y0, az, 0], [bx, y0, bz, L], [bx, y1, bz, L], [ax, y1, az, 0]];
    for (const i of [0, 1, 2, 0, 2, 3]) { pos.push(v[i][0], v[i][1], v[i][2]); lie.push(v[i][3], v[i][1]); }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('aLie', new THREE.Float32BufferAttribute(lie, 2)); g.computeVertexNormals();
  return g;
}
