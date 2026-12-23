// Street life on the clock: parked cars of their era (tall black sedans of
// the 1920s–40s, long two-tone cars of the 1950s–70s, today's cars), in the
// surface lots and along the kerbs, and lamp posts along the walks (cast-iron
// globes before the 1960s, modern post lanterns after). Each appears with the
// dated buildings near it (nearYear), like the walks and lots.
import * as THREE from 'three';
import * as BufferGeometryUtils from 'three/addons/utils/BufferGeometryUtils.js';
import { mulberry32 } from '../../shared/engine/util.js';
import { TO_SCENE } from '../../shared/engine/light.js';
import { BUILD, obb } from './buildings.js';
import { inRing } from './catalog.js';
import { inCore } from './ground.js';
import { LOD, CELL, byCell, shareGeometry, sphereOf, cell } from './cells.js';

// vertex colour 1 = paint (instance colour), 0.86 = a bus's or trailer's white, 0.04 = black, 0.55 = chrome, 0.7 = alloy wheels, 0.08 = glass,
// 0.95 = head lamps, 0.3 = tail lamps (carSurfaces)
function partsGeometry(parts) {
  const out = parts.map(([g, c]) => {
    g = g.index ? g.toNonIndexed() : g;
    const n = g.attributes.position.count;
    g.setAttribute('color', new THREE.Float32BufferAttribute(new Float32Array(n * 3).fill(c), 3));
    return g;
  });
  return BufferGeometryUtils.mergeGeometries(out);
}
const box = (w, h, d, x, y, z) => new THREE.BoxGeometry(w, h, d).translate(x, y, z);
const wheel = (r, w, x, z) => new THREE.CylinderGeometry(r, r, w, 14).rotateX(Math.PI / 2).translate(x, r, z);

// a horse and buggy (horse at the front, +x): before the motor car took the streets
function buggy() {
  const leg = (x, z) => box(0.13, 1.0, 0.13, x, 0.5, z);
  const neck = new THREE.BoxGeometry(0.62, 0.32, 0.3).rotateZ(0.85).translate(3.0, 1.62, 0);
  const shaft = (z) => box(2.3, 0.05, 0.05, 1.55, 0.95, z);
  return partsGeometry([
    [box(1.55, 0.62, 0.58, 2.15, 1.32, 0), 1],                                            // horse: barrel
    [leg(1.55, 0.18), 1], [leg(1.55, -0.18), 1], [leg(2.75, 0.18), 1], [leg(2.75, -0.18), 1],
    [neck, 1], [box(0.55, 0.22, 0.24, 3.38, 1.92, 0).rotateZ(-0.1), 1],                     // neck, head
    [box(0.1, 0.55, 0.1, 1.35, 1.2, 0).rotateZ(-0.5), 0.04],                                // tail
    [shaft(0.45), 0.04], [shaft(-0.45), 0.04],
    [box(1.2, 0.42, 1.1, -0.15, 1.0, 0), 0.04], [box(0.9, 0.08, 1.05, -0.3, 1.32, 0), 0.04], // body, seat
    [box(0.75, 0.62, 1.12, -0.55, 1.7, 0), 0.04],                                           // folding top
    [wheel(0.7, 0.06, -0.45, 0.65), 0.04], [wheel(0.7, 0.06, -0.45, -0.65), 0.04],
    [wheel(0.5, 0.06, 0.55, 0.62), 0.04], [wheel(0.5, 0.06, 0.55, -0.62), 0.04],
  ]);
}

export const MODELS = {
  buggy,
  // a 1920s–40s sedan: narrow, tall, a long bonnet between separate black mudguards, running
  // boards, big wheels, a tall radiator, lamps on the mudguards; the windows in the cabin's sides
  // and the windscreen (until 4 December 2026 boxes on a board as wide as the car, a slab for a
  // radiator, no lamps or mudguards)
  old: () => {
    // a mudguard: a band over the wheel (cx, cy) from front to back, r0 to r1, 0.3 wide
    const guard = (cx, cy, z, r0 = 0.43, r1 = 0.5) => {
      const sh = new THREE.Shape(), n = 10;
      for (let i = 0; i <= n; i++) { const a = Math.PI * i / n; sh[i ? 'lineTo' : 'moveTo'](cx + r1 * Math.cos(a), cy + r1 * Math.sin(a)); }
      for (let i = n; i >= 0; i--) { const a = Math.PI * i / n; sh.lineTo(cx + r0 * Math.cos(a), cy + r0 * Math.sin(a)); }
      return new THREE.ExtrudeGeometry(sh, { depth: 0.3, bevelEnabled: false, curveSegments: 1 }).translate(0, 0, z - 0.15);
    };
    const lamp = (z) => new THREE.CylinderGeometry(0.1, 0.1, 0.12, 10).rotateZ(Math.PI / 2).translate(2.02, 1.0, z);
    const parts = [
      [box(2.4, 0.55, 1.42, -0.55, 0.85, 0), 1], [box(1.6, 0.65, 0.95, 1.45, 0.875, 0), 1],   // body and boot, bonnet
      [box(1.8, 0.7, 1.38, -0.35, 1.475, 0), 1], [box(1.94, 0.06, 1.46, -0.35, 1.85, 0), 1],   // cabin, roof
      [box(1.6, 0.42, 1.42, -0.33, 1.5, 0), 0.08], [box(0.03, 0.42, 1.24, 0.565, 1.5, 0), 0.08], // side windows, windscreen
      [box(0.08, 0.62, 0.82, 2.25, 0.96, 0), 0.55], [box(0.02, 0.5, 0.66, 2.3, 0.95, 0), 0.04],   // radiator: a chrome shell, the dark core
      [box(0.08, 0.1, 1.55, 2.36, 0.46, 0), 0.55], [box(0.08, 0.1, 1.5, -1.82, 0.46, 0), 0.55], // bumpers
      [lamp(0.5), 0.95], [lamp(-0.5), 0.95], [box(0.05, 0.1, 0.1, -1.78, 0.98, -0.6), 0.3],   // head lamps, tail lamp
    ];
    for (const z of [0.8, -0.8]) {
      parts.push([guard(1.35, 0.38, z), 0.04], [guard(-1.2, 0.38, z), 0.04], [box(1.55, 0.05, 0.3, 0.075, 0.41, z), 0.04]);   // mudguards, running board
      parts.push([wheel(0.38, 0.16, 1.35, z), 0.04], [wheel(0.38, 0.16, -1.2, z), 0.04]);
      for (const x of [1.35, -1.2]) parts.push([new THREE.CylinderGeometry(0.12, 0.12, 0.02, 10).rotateX(Math.PI / 2).translate(x, 0.38, z + Math.sign(z) * 0.09), 0.55]);   // hub caps
    }
    return partsGeometry(parts);
  },
  // a 1950s–70s car: long, low and wide, from a side profile extruded and rounded: a long flat
  // bonnet and boot, the wheels in arches, a glasshouse under a thin roof with a broad rear pillar,
  // chrome bumpers and hub caps, a dark grille, lamps front and back (until 4 December 2026 three
  // boxes on two black blocks as wide as the car)
  mid: () => {
    const ext = (pts, depth, bevel = 0) => new THREE.ExtrudeGeometry(new THREE.Shape(pts.map(([x, y]) => new THREE.Vector2(x, y))),
      { depth, bevelEnabled: bevel > 0, bevelSize: bevel, bevelThickness: bevel, bevelSegments: 2, curveSegments: 1 }).translate(0, 0, -depth / 2);
    // a wheel arch round (cx, 0.36), 0.42 across the wheel's 0.36, from the sill (0.3) up
    const arch = (cx, dir) => [[-0.42, 0.3], [-0.42, 0.4], [-0.36, 0.57], [-0.21, 0.72], [0, 0.78], [0.21, 0.72], [0.36, 0.57], [0.42, 0.4], [0.42, 0.3]]
      .map(([x, y]) => [cx + x * dir, y]);
    const body = ext([[-2.62, 0.3], ...arch(-1.62, 1), ...arch(1.62, 1), [2.62, 0.3], [2.66, 0.52], [2.6, 0.86], [1.0, 0.9], [-1.75, 0.92], [-2.6, 0.9], [-2.66, 0.55]], 1.9, 0.05);
    const cabin = ext([[0.85, 0.9], [0.3, 1.36], [-1.05, 1.38], [-1.7, 0.92]], 1.72);
    const roof = ext([[0.34, 1.35], [0.28, 1.42], [-1.05, 1.44], [-1.11, 1.37]], 1.76, 0.02);
    const bPillar = ext([[-0.3, 0.92], [-0.3, 1.38], [-0.38, 1.38], [-0.38, 0.92]], 1.74);
    const cPillar = ext([[-1.25, 0.92], [-0.88, 1.39], [-1.07, 1.39], [-1.62, 0.92]], 1.74);
    const parts = [
      [body, 1], [cabin, 0.08], [roof, 1], [bPillar, 1], [cPillar, 1],
      [box(0.14, 0.17, 1.96, 2.68, 0.42, 0), 0.55], [box(0.14, 0.17, 1.96, -2.7, 0.45, 0), 0.55],   // bumpers
      // (the body's rounding puts its face 0.05 out: the grille and lamps stand proud of it, or they
      // were inside it and the car had no face)
      [box(0.04, 0.2, 1.08, 2.69, 0.66, 0), 0.04],                                                  // grille
      [box(0.05, 0.18, 0.26, 2.7, 0.68, 0.68), 0.95], [box(0.05, 0.18, 0.26, 2.7, 0.68, -0.68), 0.95],     // head lamps
      [box(0.05, 0.12, 0.34, -2.7, 0.72, 0.62), 0.3], [box(0.05, 0.12, 0.34, -2.7, 0.72, -0.62), 0.3],     // tail lamps
      [box(5.1, 0.025, 2.02, 0, 0.845, 0), 0.55],                                                   // the chrome strip along the sides
    ];
    for (const x of [1.62, -1.62]) for (const z of [0.8, -0.8]) {
      parts.push([new THREE.CylinderGeometry(0.36, 0.36, 0.22, 16).rotateX(Math.PI / 2).translate(x, 0.36, z), 0.04]);
      parts.push([new THREE.CylinderGeometry(0.2, 0.2, 0.02, 14).rotateX(Math.PI / 2).translate(x, 0.36, z + Math.sign(z) * 0.115), 0.7]);   // wheel covers (as chrome they mirrored the sky: white discs)
    }
    return partsGeometry(parts);
  },
  // today's car: a side profile extruded and rounded (bonnet, windscreen, roof, boot), the cabin's
  // glass under a painted roof and pillars, wheels with hubs, lamps front and back
  now: () => {
    const ext = (pts, depth, bevel = 0) => {
      const sh = new THREE.Shape(pts.map(([x, y]) => new THREE.Vector2(x, y)));
      return new THREE.ExtrudeGeometry(sh, { depth, bevelEnabled: bevel > 0, bevelSize: bevel, bevelThickness: bevel, bevelSegments: 2, curveSegments: 1 }).translate(0, 0, -depth / 2);
    };
    const body = ext([[-2.22, 0.34], [2.22, 0.34], [2.3, 0.6], [2.12, 0.8], [0.95, 0.94], [-1.62, 0.99], [-2.2, 0.93], [-2.3, 0.62]], 1.62, 0.07);
    const cabin = ext([[0.92, 0.95], [0.26, 1.38], [-0.98, 1.4], [-1.62, 0.99]], 1.48);
    const roof = ext([[0.3, 1.36], [0.24, 1.42], [-0.98, 1.44], [-1.05, 1.38]], 1.52, 0.03);
    const pillar = (x0, x1, y1) => ext([[x0, 0.96], [x1, y1], [x1 - 0.07, y1], [x0 - 0.07, 0.96]], 1.51);
    const tyre = (x, z) => new THREE.CylinderGeometry(0.33, 0.33, 0.22, 16).rotateX(Math.PI / 2).translate(x, 0.33, z);
    const hub = (x, z) => new THREE.CylinderGeometry(0.19, 0.19, 0.02, 12).rotateX(Math.PI / 2).translate(x, 0.33, z);
    return partsGeometry([
      [body, 1], [cabin, 0.08], [roof, 1],
      [pillar(-0.3, -0.3, 1.41), 1], [pillar(-1.5, -1.0, 1.39), 1],                       // B and C pillars
      [tyre(1.42, 0.8), 0.04], [tyre(1.42, -0.8), 0.04], [tyre(-1.42, 0.8), 0.04], [tyre(-1.42, -0.8), 0.04],
      [hub(1.42, 0.915), 0.7], [hub(1.42, -0.915), 0.7], [hub(-1.42, 0.915), 0.7], [hub(-1.42, -0.915), 0.7],   // alloy wheels
      [box(0.06, 0.12, 0.34, 2.3, 0.7, 0.58), 0.95], [box(0.06, 0.12, 0.34, 2.3, 0.7, -0.58), 0.95],   // headlamps
      [box(0.06, 0.1, 0.36, -2.33, 0.78, 0.58), 0.3], [box(0.06, 0.1, 0.36, -2.33, 0.78, -0.58), 0.3], // tail lamps
      [box(0.08, 0.16, 1.5, 2.33, 0.42, 0), 0.04], [box(0.08, 0.16, 1.5, -2.35, 0.42, 0), 0.04],      // bumpers' black strips
    ]);
  },
  // Other kinds of vehicle in the traffic (people.js: KINDS). Generic shapes at real sizes, like
  // the cars: no one maker's.
  // today's taller car (a sport utility): the 'now' car's plan, a higher body and a squarer tail
  suv: () => {
    const ext = (pts, depth, bevel = 0) => new THREE.ExtrudeGeometry(new THREE.Shape(pts.map(([x, y]) => new THREE.Vector2(x, y))),
      { depth, bevelEnabled: bevel > 0, bevelSize: bevel, bevelThickness: bevel, bevelSegments: 2, curveSegments: 1 }).translate(0, 0, -depth / 2);
    const body = ext([[-2.28, 0.42], [2.28, 0.42], [2.36, 0.72], [2.2, 1.0], [1.05, 1.12], [-2.3, 1.14], [-2.38, 0.8]], 1.7, 0.07);
    const cabin = ext([[1.0, 1.13], [0.42, 1.66], [-2.05, 1.68], [-2.3, 1.14]], 1.56);
    const roof = ext([[0.46, 1.64], [0.4, 1.71], [-2.05, 1.73], [-2.12, 1.66]], 1.6, 0.03);
    const pillar = (x0, x1) => ext([[x0, 1.13], [x1, 1.68], [x1 - 0.08, 1.68], [x0 - 0.08, 1.13]], 1.59);
    const tyre = (x, z) => new THREE.CylinderGeometry(0.38, 0.38, 0.24, 16).rotateX(Math.PI / 2).translate(x, 0.38, z);
    const hub = (x, z) => new THREE.CylinderGeometry(0.22, 0.22, 0.02, 12).rotateX(Math.PI / 2).translate(x, 0.38, z);
    const parts = [[body, 1], [cabin, 0.08], [roof, 1], [pillar(-0.15, -0.15), 1], [pillar(-1.2, -1.2), 1], [pillar(-2.2, -2.0), 1],
      [box(0.06, 0.14, 0.36, 2.36, 0.9, 0.6), 0.95], [box(0.06, 0.14, 0.36, 2.36, 0.9, -0.6), 0.95],
      [box(0.06, 0.3, 0.16, -2.41, 1.0, 0.72), 0.3], [box(0.06, 0.3, 0.16, -2.41, 1.0, -0.72), 0.3],
      [box(0.08, 0.2, 1.6, 2.39, 0.5, 0), 0.04], [box(0.08, 0.2, 1.6, -2.41, 0.5, 0), 0.04], [box(0.04, 0.2, 0.9, 2.4, 0.86, 0), 0.04]];
    for (const x of [1.45, -1.45]) for (const z of [0.82, -0.82]) parts.push([tyre(x, z), 0.04], [hub(x, z + Math.sign(z) * 0.125), 0.7]);
    return partsGeometry(parts);
  },
  // a delivery van: a short bonnet, a tall box of a body with no side windows behind the cab
  van: () => {
    const ext = (pts, depth, bevel = 0) => new THREE.ExtrudeGeometry(new THREE.Shape(pts.map(([x, y]) => new THREE.Vector2(x, y))),
      { depth, bevelEnabled: bevel > 0, bevelSize: bevel, bevelThickness: bevel, bevelSegments: 2, curveSegments: 1 }).translate(0, 0, -depth / 2);
    const body = ext([[-2.9, 0.42], [2.85, 0.42], [2.95, 0.75], [2.85, 1.15], [2.2, 1.3], [1.55, 2.3], [1.3, 2.42], [-2.9, 2.45]], 1.9, 0.06);
    const tyre = (x, z) => new THREE.CylinderGeometry(0.36, 0.36, 0.24, 16).rotateX(Math.PI / 2).translate(x, 0.36, z);
    const hub = (x, z) => new THREE.CylinderGeometry(0.2, 0.2, 0.02, 12).rotateX(Math.PI / 2).translate(x, 0.36, z);
    // the windscreen on the slope (2.2, 1.3) to (1.55, 2.3), and the cab's side windows
    const screen = new THREE.BoxGeometry(0.04, 1.0, 1.7).rotateZ(Math.atan2(0.65, 1.0)).translate(1.93, 1.82, 0);
    const parts = [[body, 1], [screen, 0.08], [box(0.75, 0.6, 2.05, 1.1, 1.78, 0), 0.08],
      [box(0.06, 0.16, 0.3, 2.97, 0.95, 0.7), 0.95], [box(0.06, 0.16, 0.3, 2.97, 0.95, -0.7), 0.95],
      [box(0.06, 0.5, 0.12, -2.97, 1.3, 0.88), 0.3], [box(0.06, 0.5, 0.12, -2.97, 1.3, -0.88), 0.3],
      [box(0.1, 0.24, 1.9, 2.97, 0.5, 0), 0.04], [box(0.1, 0.2, 1.9, -2.97, 0.48, 0), 0.04], [box(0.04, 0.22, 1.0, 2.99, 0.92, 0), 0.04],
      [box(0.02, 1.9, 0.02, -2.97, 1.45, 0), 0.04]];                                      // the back doors' seam
    for (const x of [1.95, -1.75]) for (const z of [0.9, -0.9]) parts.push([tyre(x, z), 0.04], [hub(x, z + Math.sign(z) * 0.125), 0.7]);
    return partsGeometry(parts);
  },
  // a city bus of 35 feet (10.7 m by 2.55 by 3.0): a flat front, a band of windows, two doors on
  // the kerb side (its right, +z), a stripe under the windows in the paint's colour
  bus: () => {
    const parts = [
      [box(10.7, 2.5, 2.55, 0, 1.7, 0), 0.86],                                             // the body, white
      [box(10.72, 0.22, 2.57, 0, 1.22, 0), 1],                                              // the stripe
      [box(9.6, 0.95, 2.58, -0.3, 2.05, 0), 0.08],                                          // the windows' band
      [box(0.04, 1.25, 2.3, 5.36, 1.95, 0), 0.08],                                          // windscreen
      [box(0.04, 0.3, 1.5, 5.36, 2.75, 0), 0.04],                                           // the destination sign
      [box(0.04, 0.7, 1.9, -5.36, 2.1, 0), 0.08],                                           // rear window
      [box(0.9, 2.0, 0.03, 4.4, 1.5, 1.285), 0.08], [box(1.0, 2.0, 0.03, -0.9, 1.5, 1.285), 0.08],   // doors
      [box(0.06, 0.16, 0.3, 5.37, 0.85, 0.9), 0.95], [box(0.06, 0.16, 0.3, 5.37, 0.85, -0.9), 0.95],
      [box(0.06, 0.2, 0.3, -5.37, 1.0, 0.95), 0.3], [box(0.06, 0.2, 0.3, -5.37, 1.0, -0.95), 0.3],
      [box(0.12, 0.3, 2.56, 5.36, 0.55, 0), 0.04], [box(0.12, 0.3, 2.56, -5.36, 0.55, 0), 0.04],
      [box(3.2, 0.25, 1.9, -1.5, 3.07, 0), 0.86],                                           // the roof's air conditioner
    ];
    for (const x of [3.3, -3.0]) for (const z of [1.08, -1.08]) {
      parts.push([new THREE.CylinderGeometry(0.5, 0.5, 0.32, 16).rotateX(Math.PI / 2).translate(x, 0.5, z), 0.04]);
      parts.push([new THREE.CylinderGeometry(0.28, 0.28, 0.02, 12).rotateX(Math.PI / 2).translate(x, 0.5, z + Math.sign(z) * 0.17), 0.7]);
    }
    return partsGeometry(parts);
  },
  // a lorry: a bonneted tractor and a box trailer of 40 feet (16 m in all, 2.6 wide, 4.1 high)
  lorry: () => {
    const parts = [
      [box(1.9, 1.1, 2.2, 6.9, 1.45, 0), 1], [box(1.7, 2.1, 2.4, 5.2, 2.0, 0), 1],          // bonnet, cab
      [box(0.04, 0.75, 2.1, 6.06, 2.55, 0), 0.08], [box(0.9, 0.7, 2.44, 5.5, 2.55, 0), 0.08],   // windscreen, side windows
      [box(0.06, 0.9, 1.3, 7.86, 1.45, 0), 0.55],                                            // radiator
      [box(0.14, 0.3, 2.4, 7.9, 0.7, 0), 0.55],                                              // bumper
      [box(0.06, 0.18, 0.3, 7.87, 1.2, 0.9), 0.95], [box(0.06, 0.18, 0.3, 7.87, 1.2, -0.9), 0.95],
      [new THREE.CylinderGeometry(0.09, 0.09, 2.2, 8).translate(4.25, 3.0, 1.1), 0.55],     // the exhaust stack
      [box(7.9, 0.3, 1.0, 4.0, 0.85, 0), 0.04],                                              // the frame
      [box(12.2, 2.75, 2.6, -1.9, 2.72, 0), 0.86],                                           // the trailer, white
      [box(12.2, 0.12, 0.9, -1.9, 1.28, 0), 0.04],
      [box(0.06, 0.2, 0.3, -8.01, 1.2, 1.0), 0.3], [box(0.06, 0.2, 0.3, -8.01, 1.2, -1.0), 0.3],
      [box(0.1, 0.12, 2.4, -7.95, 0.6, 0), 0.04],                                            // the under-run bar
    ];
    const tyre = (x, z, w = 0.3) => parts.push([new THREE.CylinderGeometry(0.52, 0.52, w, 16).rotateX(Math.PI / 2).translate(x, 0.52, z), 0.04],
      [new THREE.CylinderGeometry(0.26, 0.26, 0.02, 12).rotateX(Math.PI / 2).translate(x, 0.52, z + Math.sign(z) * (w / 2 + 0.01)), 0.7]);
    for (const z of [1.05, -1.05]) { tyre(6.7, z); for (const x of [2.6, 1.4, -5.6, -6.85]) tyre(x, z * 0.93, 0.6); }
    return partsGeometry(parts);
  },
};
// Each parked car far from the camera (cells.js): the same car in a few dozen triangles, its side
// profile and cabin as plain prisms at the full model's sizes, the wheels a dark block under it;
// the horse and buggy as their main boxes. (The full models are 380 to 960 triangles each, and
// there are thousands of them.)
const prism = (pts, depth) => new THREE.ExtrudeGeometry(new THREE.Shape(pts.map(([x, y]) => new THREE.Vector2(x, y))), { depth, bevelEnabled: false, curveSegments: 1 }).translate(0, 0, -depth / 2);
export const FAR_MODELS = {
  buggy: () => partsGeometry([
    [box(1.55, 0.62, 0.58, 2.15, 1.32, 0), 1], [box(0.14, 1.0, 0.45, 1.55, 0.5, 0), 1], [box(0.14, 1.0, 0.45, 2.75, 0.5, 0), 1],
    [new THREE.BoxGeometry(0.9, 0.3, 0.28).rotateZ(0.7).translate(3.1, 1.7, 0), 1],
    [box(1.2, 0.5, 1.1, -0.15, 1.04, 0), 0.04], [box(0.75, 0.62, 1.12, -0.55, 1.7, 0), 0.04],
    [box(1.4, 1.3, 0.06, -0.2, 0.65, 0.65), 0.04], [box(1.4, 1.3, 0.06, -0.2, 0.65, -0.65), 0.04],
  ]),
  old: () => partsGeometry([
    [box(2.4, 0.55, 1.42, -0.55, 0.85, 0), 1], [box(1.6, 0.65, 0.95, 1.45, 0.875, 0), 1],
    [box(1.8, 0.7, 1.38, -0.35, 1.475, 0), 1], [box(1.94, 0.06, 1.46, -0.35, 1.85, 0), 1],
    [box(1.6, 0.42, 1.42, -0.33, 1.5, 0), 0.08],
    [box(3.5, 0.62, 0.3, 0.075, 0.31, 0.8), 0.04], [box(3.5, 0.62, 0.3, 0.075, 0.31, -0.8), 0.04],
  ]),
  mid: () => partsGeometry([
    [prism([[-2.62, 0.3], [2.62, 0.3], [2.66, 0.52], [2.6, 0.86], [1.0, 0.9], [-1.75, 0.92], [-2.6, 0.9], [-2.66, 0.55]], 1.98), 1],
    [prism([[0.85, 0.9], [0.3, 1.36], [-1.05, 1.38], [-1.7, 0.92]], 1.72), 0.08],
    [box(1.45, 0.07, 1.76, -0.38, 1.405, 0), 1],
    [box(4.0, 0.3, 1.82, 0, 0.15, 0), 0.04],
  ]),
  now: () => partsGeometry([
    [prism([[-2.22, 0.34], [2.22, 0.34], [2.3, 0.6], [2.12, 0.8], [0.95, 0.94], [-1.62, 0.99], [-2.2, 0.93], [-2.3, 0.62]], 1.74), 1],
    [prism([[0.92, 0.95], [0.26, 1.38], [-0.98, 1.4], [-1.62, 0.99]], 1.48), 0.08],
    [box(1.3, 0.07, 1.52, -0.37, 1.405, 0), 1],
    [box(3.5, 0.34, 1.82, 0, 0.17, 0), 0.04],
  ]),
  // (the traffic's other kinds, people.js: each full model's own main prisms and boxes)
  suv: () => partsGeometry([
    [prism([[-2.28, 0.42], [2.28, 0.42], [2.36, 0.72], [2.2, 1.0], [1.05, 1.12], [-2.3, 1.14], [-2.38, 0.8]], 1.84), 1],
    [prism([[1.0, 1.13], [0.42, 1.66], [-2.05, 1.68], [-2.3, 1.14]], 1.56), 0.08],
    [box(2.5, 0.07, 1.6, -0.8, 1.7, 0), 1],
    [box(3.66, 0.42, 1.88, 0, 0.21, 0), 0.04],
  ]),
  van: () => partsGeometry([
    [prism([[-2.9, 0.42], [2.85, 0.42], [2.95, 0.75], [2.85, 1.15], [2.2, 1.3], [1.55, 2.3], [1.3, 2.42], [-2.9, 2.45]], 2.02), 1],
    [new THREE.BoxGeometry(0.04, 1.0, 1.7).rotateZ(Math.atan2(0.65, 1.0)).translate(1.93, 1.82, 0), 0.08], [box(0.75, 0.6, 2.05, 1.1, 1.78, 0), 0.08],
    [box(4.4, 0.42, 2.04, 0.1, 0.21, 0), 0.04],
  ]),
  bus: () => partsGeometry([
    [box(10.7, 2.5, 2.55, 0, 1.7, 0), 0.86], [box(10.72, 0.22, 2.57, 0, 1.22, 0), 1], [box(9.6, 0.95, 2.58, -0.3, 2.05, 0), 0.08],
    [box(0.04, 1.25, 2.3, 5.36, 1.95, 0), 0.08], [box(3.2, 0.25, 1.9, -1.5, 3.07, 0), 0.86],
    [box(7.3, 0.5, 2.48, 0.15, 0.25, 0), 0.04],
  ]),
  lorry: () => partsGeometry([
    [box(1.9, 1.1, 2.2, 6.9, 1.45, 0), 1], [box(1.7, 2.1, 2.4, 5.2, 2.0, 0), 1], [box(0.9, 0.7, 2.44, 5.5, 2.55, 0), 0.08],
    [box(12.2, 2.75, 2.6, -1.9, 2.72, 0), 0.86],
    [box(15.2, 1.0, 2.4, -0.2, 0.5, 0), 0.04],
  ]),
};
export const ERAS = [
  // horse-drawn, fewer: bays, chestnuts, greys and blacks (the paint colour is the horse's)
  { model: 'buggy', from: 1885, to: 1917, share: 0.35, paint: [0.78, 0], palette: [[0.32, 0.18, 0.1, 40], [0.45, 0.24, 0.1, 25], [0.08, 0.06, 0.05, 15], [0.62, 0.6, 0.56, 10], [0.2, 0.12, 0.08, 10]] },
  { model: 'old', from: 1915, to: 1950, paint: [0.34, 0.05], palette: [[0.04, 0.04, 0.05, 60], [0.1, 0.16, 0.1, 10], [0.2, 0.08, 0.07, 10], [0.12, 0.13, 0.2, 10], [0.3, 0.28, 0.24, 6]] },
  { model: 'mid', from: 1950, to: 1985, paint: [0.3, 0.12], palette: [[0.45, 0.72, 0.7, 10], [0.9, 0.87, 0.76, 14], [0.66, 0.1, 0.1, 12], [0.06, 0.06, 0.07, 14], [0.95, 0.95, 0.93, 12], [0.25, 0.35, 0.6, 12], [0.5, 0.55, 0.35, 8], [0.75, 0.55, 0.2, 8], [0.55, 0.56, 0.58, 10]] },
  { model: 'now', from: 1985, to: 99999, paint: [0.26, 0.2], palette: [[0.92, 0.92, 0.92, 26], [0.08, 0.08, 0.09, 22], [0.62, 0.63, 0.65, 18], [0.36, 0.37, 0.39, 14], [0.55, 0.08, 0.07, 7], [0.1, 0.2, 0.42, 8], [0.3, 0.42, 0.55, 3], [0.82, 0.78, 0.66, 2]] },
];

// Each part of a car its own surface, told by its vertex colour (partsGeometry): the paint takes its
// colour and the era's sheen (`paint`: roughness, metalness; a horse's coat is matte); black is
// tyres, rubber and trim, matte; chrome is bright metal; glass is dark and glossy (the sky in it at
// a slant); head lamps pale, tail lamps red. (Before 4 December 2026 a parked car's parts all took
// the paint's colour and one sheen: a red car's chrome was dark red, its tyres shone like metal,
// a white car's tail lamps were white.) A modern car's wheels (0.7) are dull silver alloy, not
// chrome: as chrome they mirrored the sky and read as white discs. `part`: where the shader reads
// the vertex colour; `col`: the paint's colour. Also the traffic's (people.js).
export function carSurfaces(fs, part, col, [rough, metal]) {
  const f = (x) => x.toFixed(3);
  return fs
    .replace('#include <color_fragment>', `#include <color_fragment>
  float pRough = ${f(rough)}, pMetal = ${f(metal)}, pk = ${part};
  if (pk > 0.975) diffuseColor.rgb = ${col};
  else if (pk > 0.9) { diffuseColor.rgb = vec3(0.8, 0.8, 0.78); pRough = 0.1; pMetal = 0.0; }
  else if (pk > 0.8) { diffuseColor.rgb = vec3(0.82, 0.82, 0.8); pRough = 0.55; pMetal = 0.0; }
  else if (pk > 0.62) { diffuseColor.rgb = vec3(0.36, 0.37, 0.39); pRough = 0.45; pMetal = 0.85; }
  else if (pk > 0.45) { diffuseColor.rgb = vec3(0.72, 0.73, 0.75); pRough = 0.18; pMetal = 1.0; }
  else if (pk > 0.2) { diffuseColor.rgb = vec3(0.42, 0.015, 0.012); pRough = 0.22; pMetal = 0.0; }
  else if (pk > 0.06) { diffuseColor.rgb = vec3(0.01, 0.012, 0.014); pRough = 0.05; pMetal = 0.0; }
  else { diffuseColor.rgb = vec3(0.022, 0.022, 0.024); pRough = 0.8; pMetal = 0.0; }`)
    .replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\n  roughnessFactor = pRough;')
    .replace('#include <metalnessmap_fragment>', '#include <metalnessmap_fragment>\n  metalnessFactor = pMetal;');
}

// (gone: the instances also carry the year they went, aGone: cars on a car park since built over;
// paint: the parts told apart, as above)
// (lod: ['near' or 'far', metres]: drawn only on that side of the distance from the camera, cells.js)
function eraMaterial(from, to, extra = '', gone = false, paint = null, lod = null) {
  const m = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.32, metalness: 0.5 });
  m.onBeforeCompile = (sh) => {
    sh.uniforms.uYear = BUILD.uYear; sh.uniforms.uNight = BUILD.uNight; sh.uniforms.uEye = LOD.uEye;
    sh.vertexShader = sh.vertexShader
      .replace('#include <common>', `#include <common>\nuniform float uYear; uniform vec3 uEye; attribute float aYear;${gone ? ' attribute float aGone;' : ''}`)
      .replace('#include <begin_vertex>', `#include <begin_vertex>\n  if (uYear < max(aYear, ${from.toFixed(1)}) || uYear >= ${gone ? `min(aGone, ${to.toFixed(1)})` : to.toFixed(1)}) transformed *= 0.0;${lod ? `\n  if (distance(instanceMatrix[3].xyz, uEye) ${lod[0] === 'near' ? '>' : '<='} ${lod[1].toFixed(1)}) transformed *= 0.0;` : ''}`);
    if (extra) sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nuniform float uNight;').replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\n' + extra);
    if (paint) {
      sh.vertexShader = sh.vertexShader
        .replace('#include <common>', '#include <common>\nvarying float vPart; varying vec3 vPaint;')
        .replace('#include <color_vertex>', `#include <color_vertex>
  vPart = color.r;
  #ifdef USE_INSTANCING_COLOR
    vPaint = instanceColor.rgb;
  #else
    vPaint = vec3(1.0);
  #endif`);
      sh.fragmentShader = carSurfaces(sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying float vPart; varying vec3 vPaint;'), 'vPart', 'vPaint', paint);
    }
  };
  m.customProgramCacheKey = () => `gt-era-${from}-${to}-${extra.length}-${gone}-${paint ? paint.join('/') : ''}-${lod ? lod.join('') : ''}`;
  return m;
}

// oldLots: car parks of another year (history: OLD_GROUND), each with the rows a photograph shows
// cars in ([x0, z0, x1, z1]: a line of stalls, the cars across it); freeUntil(x, z, y): the year
// until which no building stands on a point from year y (0: one stands there in y)
export function buildCars({ osm, terrain, blocked, quality, nearYear = () => 1955, oldLots = [], freeUntil = () => 99999 }) {
  const S = osm.scale, rnd = mulberry32(1955);
  // fewer cars than a real campus has: they got in the way of walking round it
  const fill = quality === 'low' ? 0.15 : quality === 'medium' ? 0.22 : 0.28;
  const spots = [];        // [x, z, yaw, firstYear]
  // the surface lots: rows of stalls fitted to each lot
  for (const a of osm.areas) {
    if (a.c !== 'parking') continue;
    const ring = a.p[0].map(([x, z]) => [x / S, z / S]);
    if (ring.length < 3) continue;
    const O = obb(ring);
    if (O.W < 4) continue;
    const lotYear = Math.max(1945, nearYear(O.cx, O.cz, 60));
    for (let v = -O.W + 3; v < O.W - 2.6; v += 18.5) {
      for (const dv of [0, 5.6]) {
        const vv = v + dv;
        if (vv > O.W - 2.6) continue;
        for (let u = -O.L + 1.6; u < O.L - 1.4; u += 2.75) {
          if (rnd() > fill) continue;
          const cx = O.cx + O.ex * u - O.ez * vv, cz = O.cz + O.ez * u + O.ex * vv;
          const corners = [[-1.2, -2.6], [1.2, -2.6], [1.2, 2.6], [-1.2, 2.6]].map(([p, q]) => [cx + O.ex * p - O.ez * q, cz + O.ez * p + O.ex * q]);
          if (!corners.every(([x, z]) => inRing(ring, x, z)) || blocked(cx, cz)) continue;
          if (!inCore(cx, cz) && rnd() > 0.3) continue;      // thinner away from the campus
          spots.push([cx, cz, Math.atan2(-O.ex, -O.ez) + (dv ? Math.PI : 0) + (rnd() - 0.5) * 0.08, lotYear]);
        }
      }
    }
  }
  // the car parks of other years: along the rows of the photograph, about half the stalls taken
  for (const lot of oldLots) {
    for (const [x0, z0, x1, z1] of lot.rows || []) {
      const L = Math.hypot(x1 - x0, z1 - z0), dx = (x1 - x0) / L, dz = (z1 - z0) / L;
      for (let u = 1.4; u < L - 1.2; u += 2.75) {
        if (rnd() > 0.5) continue;
        const x = x0 + dx * u, z = z0 + dz * u, until = Math.min(lot.g || 99999, freeUntil(x, z, lot.y));
        if (until <= lot.y) continue;
        spots.push([x, z, Math.atan2(dx, dz) + (rnd() < 0.5 ? Math.PI : 0) + (rnd() - 0.5) * 0.08, lot.y, until]);
      }
    }
  }
  // along the kerbs of the neighbourhood and campus streets
  const KERB = { residential: 4.25, tertiary: 5.25, unclassified: 3.75, secondary: 6.25 };
  for (const r of osm.roads) {
    const hw = KERB[r.c];
    if (!hw || r.bridge || r.tunnel) continue;
    const p = r.p.map(([x, z]) => [x / S, z / S]);
    for (let i = 0; i < p.length - 1; i++) {
      const [ax, az] = p[i], [bx, bz] = p[i + 1];
      const L = Math.hypot(bx - ax, bz - az);
      if (L < 20) continue;
      const dx = (bx - ax) / L, dz = (bz - az) / L;
      for (let s = 9; s < L - 9; s += 7.5) {
        for (const side of [-1, 1]) {
          if (rnd() > fill * 0.45) continue;
          const off = hw - 1.15;
          const x = ax + dx * s - dz * off * side, z = az + dz * s + dx * off * side;
          if (blocked(x, z)) continue;
          if (!inCore(x, z) && rnd() > 0.3) continue;
          spots.push([x, z, Math.atan2(-dz, dx) + (side > 0 ? Math.PI : 0), nearYear(x, z, 50)]);
        }
      }
    }
  }
  const group = new THREE.Group(); group.name = 'cars';
  const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), up = new THREE.Vector3(0, 1, 0), sc = new THREE.Vector3(), col = new THREE.Color();
  // a car is its full model within D metres of the camera, the far one beyond (low quality: nearer)
  const D = quality === 'low' ? 110 : quality === 'medium' ? 170 : 250;
  for (const era of ERAS) {
    const geo = MODELS[era.model](), farGeo = FAR_MODELS[era.model]();
    geo.computeBoundingSphere(); farGeo.computeBoundingSphere();
    const near = eraMaterial(era.from, era.to, '', true, era.paint, ['near', D]), far = eraMaterial(era.from, era.to, '', true, era.paint, ['far', D]);
    const total = era.palette.reduce((s, c) => s + c[3], 0);
    // each car's place, size and colour in the list's order (the same cars whatever the cells)
    const all = spots.map(([x, z, yaw, y0, y1]) => {
      const a = yaw + (rnd() - 0.5) * 0.04, s = era.share && rnd() > era.share ? 0 : 0.95 + rnd() * 0.1;
      let r = rnd() * total, c = era.palette[0];
      for (const p of era.palette) { if ((r -= p[3]) <= 0) { c = p; break; } }
      return { x, z, a, s, c, y0, y1: y1 ?? 99999 };
    }).filter((t) => t.s > 0);
    // One array of each kind for the era and form, a cell after a cell: a cell keeps only where
    // its part starts. The far form in cells three times as wide: from the air every far cell is
    // drawn, and a mesh to each 200 m cell was 800 more objects on the heap at the first view.
    const pv = new THREE.Vector3();
    const pack = (items, size, d0, d1, g, mat) => {
      const N = items.length, mats = new Float32Array(N * 16), cols = new Float32Array(N * 3), years = new Float32Array(N), gone = new Float32Array(N);
      let o = 0;
      for (const list of byCell(items, (t) => [t.x, t.z], size)) {
        const n = list.length, o0 = o, pts = [];
        for (const t of list) {
          years[o] = t.y0; gone[o] = t.y1;
          const y = terrain.heightAt(t.x, t.z) + 0.05;
          pts.push([t.x, y, t.z]);
          m4.compose(pv.set(t.x, y, t.z), q.setFromAxisAngle(up, t.a), sc.set(t.s, 1, t.s)).toArray(mats, o * 16);
          col.setRGB(t.c[0], t.c[1], t.c[2], THREE.SRGBColorSpace).toArray(cols, o * 3);
          o++;
        }
        // (in the era's years only: a year draws one era's cars)
        cell(group, sphereOf(pts, 4), d0, d1, () => {
          const A = (a, k) => new THREE.InstancedBufferAttribute(a.subarray(o0 * k, (o0 + n) * k), k);
          const im = new THREE.InstancedMesh(shareGeometry(g), mat, n);
          im.instanceMatrix = A(mats, 16); im.instanceColor = A(cols, 3);
          im.geometry.setAttribute('aYear', A(years, 1)); im.geometry.setAttribute('aGone', A(gone, 1));
          im.castShadow = quality !== 'low'; im.receiveShadow = true;
          return im;
        }, [era.from, era.to]);
      }
    };
    pack(all, CELL, 0, D, geo, near);
    pack(all, 3 * CELL, D, Infinity, farGeo, far);
  }
  return group;
}

// Lamp posts along the walks: cast-iron posts with a globe until the
// mid-1960s, then lantern posts; lit at dusk.
export function buildLamps({ osm, terrain, blocked, nearYear = () => 1900, streets = null, quality = 'high' }) {
  const S = osm.scale, rnd = mulberry32(1910), FAR = quality === 'low' ? 350 : quality === 'medium' ? 500 : 700;
  const pts = [];
  for (const r of osm.roads) {
    if (!['footway', 'path', 'pedestrian'].includes(r.c) || r.fw === 'crossing' || r.tunnel) continue;
    const p = r.p.map(([x, z]) => [x / S, z / S]);
    let next = 12 + rnd() * 10;          // distance along the walk to the next lamp
    let walked = 0;
    for (let i = 0; i < p.length - 1; i++) {
      const [ax, az] = p[i], [bx, bz] = p[i + 1];
      const L = Math.hypot(bx - ax, bz - az);
      while (next <= walked + L) {
        const t = (next - walked) / L, nx = -(bz - az) / L, nz = (bx - ax) / L;
        // beside the walk, on the side away from any street (a sidewalk's street side is the
        // roadway); none where both sides are street
        const mx = ax + (bx - ax) * t, mz = az + (bz - az) * t;
        let x = mx + nx * 1.6, z = mz + nz * 1.6;
        if (streets?.hit(x, z, 0.6)) { x = mx - nx * 1.6; z = mz - nz * 1.6; }
        if (!streets?.hit(x, z, 0.6) && !blocked(x, z) && (inCore(x, z) || rnd() < 0.25)) {
          pts.push([x, z, Math.max(1905, nearYear(x, z, 40), r.from || 0, streets?.oldGone(x, z, 1) || 0)]);
        }
        next += 28;
      }
      walked += L;
    }
  }
  // the iron painted, with a little sheen; the globe or the lantern frosted glass by day, lit at dusk
  const glow = `{
    float lit = step(0.9, vColor.r);
    roughnessFactor = mix(0.55, 0.32, lit); metalnessFactor = mix(0.2, 0.0, lit);
    totalEmissiveRadiance += vec3(1.0, 0.82, 0.55) * 2.2 * uNight * lit;
  }`;
  const group = new THREE.Group(); group.name = 'lamps';
  const make = (parts, from, to) => {
    const geo = partsGeometry(parts);
    geo.computeBoundingSphere();
    // (a post is 11 to 16 cm thick: past FAR metres it is under a pixel wide and is not drawn; its
    // glow at dusk is, at any distance: lampLight)
    const mat = eraMaterial(from, to, glow, false, null, ['near', FAR]);
    const m4 = new THREE.Matrix4();
    const mats = new Float32Array(pts.length * 16), years = new Float32Array(pts.length);
    let o = 0;
    for (const list of byCell(pts, (p) => p)) {
      const n = list.length, o0 = o, at = [];
      for (const [x, z, y0] of list) { const y = terrain.heightAt(x, z); years[o] = y0; at.push([x, y + 2, z]); m4.makeTranslation(x, y, z).toArray(mats, o * 16); o++; }
      cell(group, sphereOf(at, 3), 0, FAR, () => {
        const im = new THREE.InstancedMesh(shareGeometry(geo), mat, n);
        im.instanceMatrix = new THREE.InstancedBufferAttribute(mats.subarray(o0 * 16, (o0 + n) * 16), 16);
        im.geometry.setAttribute('aYear', new THREE.InstancedBufferAttribute(years.subarray(o0, o0 + n), 1));
        im.castShadow = false; im.receiveShadow = true;
        return im;
      }, [from, to]);
    }
  };
  const cyl = (r0, r1, h, y) => new THREE.CylinderGeometry(r0, r1, h, 8).translate(0, y + h / 2, 0);
  // vertex colour > 0.9 glows (the globe, the lantern); the rest is painted iron
  make([[cyl(0.16, 0.24, 0.5, 0), 0.12], [cyl(0.06, 0.08, 3.1, 0.5), 0.12], [new THREE.SphereGeometry(0.26, 12, 8).translate(0, 3.85, 0), 1]], 1905, 1966);
  make([[cyl(0.12, 0.18, 0.4, 0), 0.12], [cyl(0.055, 0.055, 3.4, 0.4), 0.12], [cyl(0.22, 0.12, 0.45, 3.8), 1], [new THREE.ConeGeometry(0.3, 0.3, 8).translate(0, 4.4, 0), 0.12]], 1966, 99999);
  group.add(lampLight(pts, terrain));
  return group;
}

// At dusk each lamp's light: a glow round its globe or lantern, always facing the camera, and a pool
// of light on the ground under it, lying on the slope there; both added to what is behind them, so
// they read as light, not as discs. Each lamp of the year, from its year; nothing is drawn by day.
// (Before 4 December 2026 only the globe itself lit up: its light fell nowhere.)
function lampLight(pts, terrain) {
  const n = pts.length, g = new THREE.Group(); g.name = 'lamp-light';
  if (!n) return g;
  const R = 5.5;                                  // the pool's half-width (m)
  const at = new Float32Array(n * 4), hs = new Float32Array(n * 4);
  pts.forEach(([x, z, y0], i) => {
    at.set([x, terrain.heightAt(x, z), z, y0], i * 4);
    hs.set([terrain.heightAt(x - R, z - R), terrain.heightAt(x + R, z - R), terrain.heightAt(x + R, z + R), terrain.heightAt(x - R, z + R)], i * 4);
  });
  const quad = (slope) => {
    const q = new THREE.InstancedBufferGeometry();
    q.setAttribute('position', new THREE.Float32BufferAttribute([-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0], 3));
    q.setIndex([0, 1, 2, 0, 2, 3]);
    q.setAttribute('aAt', new THREE.InstancedBufferAttribute(at, 4));
    if (slope) q.setAttribute('aH', new THREE.InstancedBufferAttribute(hs, 4));
    q.instanceCount = n;
    return q;
  };
  // (both sides: the pool's quad, laid on the ground, faces down, and was culled at first)
  const mat = (vs, fs) => new THREE.ShaderMaterial({ uniforms: { uYear: BUILD.uYear, uNight: BUILD.uNight }, vertexShader: vs, fragmentShader: fs,
    transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: false, side: THREE.DoubleSide });
  const head = 'uniform float uYear, uNight; attribute vec4 aAt; varying vec2 vQ; varying float vK;';
  // (off the screen by day, and before the lamp's year)
  const off = 'vK = uNight * step(aAt.w, uYear); vQ = position.xy; if (vK < 0.001) { gl_Position = vec4(0.0, 0.0, 2.0, 1.0); return; }';
  // the glow, 3.2 m across, at the globe (to 1966) or the lantern (after: buildLamps)
  const halo = new THREE.Mesh(quad(false), mat(`${head}
    void main() {
      ${off}
      vec4 c = modelViewMatrix * vec4(aAt.x, aAt.y + (uYear < 1966.0 ? 3.85 : 4.02), aAt.z, 1.0);
      c.xy += position.xy * 1.6;
      gl_Position = projectionMatrix * c;
    }`, `varying vec2 vQ; varying float vK; ${TO_SCENE}
    void main() {
      float r2 = dot(vQ, vQ), a = (exp(-r2 * 14.0) * 0.85 + exp(-r2 * 3.5) * 0.22) * vK * (1.0 - smoothstep(0.85, 1.0, r2));
      if (a < 0.004) discard;
      gl_FragColor = vec4(toScene(vec3(1.0, 0.78, 0.5) * a), 1.0);
    }`));
  // the pool, 11 m across
  const pool = new THREE.Mesh(quad(true), mat(`${head} attribute vec4 aH;
    void main() {
      ${off}
      vec2 p = position.xy, f = p * 0.5 + 0.5;
      float y = mix(mix(aH.x, aH.y, f.x), mix(aH.w, aH.z, f.x), f.y) + 0.08;
      gl_Position = projectionMatrix * modelViewMatrix * vec4(aAt.x + p.x * ${R.toFixed(1)}, y, aAt.z + p.y * ${R.toFixed(1)}, 1.0);
    }`, `varying vec2 vQ; varying float vK; ${TO_SCENE}
    void main() {
      float r2 = dot(vQ, vQ), a = exp(-r2 * 3.2) * 0.2 * vK * (1.0 - smoothstep(0.8, 1.0, r2));
      if (a < 0.003) discard;
      gl_FragColor = vec4(toScene(vec3(1.0, 0.75, 0.45) * a * 1.25), 1.0);
    }`));
  Object.assign(pool.material, { polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -4 });
  for (const m of [halo, pool]) { m.frustumCulled = false; m.renderOrder = 3; g.add(m); }
  return g;
}
