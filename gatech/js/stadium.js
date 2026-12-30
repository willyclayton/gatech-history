import { finish, weather } from './grantFinish.js';
// Grant Field, era by era: the stands, the track, the press box and the lights as the photographs
// and maps of each period show them (data/stadium.js; the evidence is in evidence/grant-field/).
//
// A stand is a stepped profile swept along the line of its front row. The line may be straight
// (a side stand), bent (a mitred corner) or curved (the horseshoe of 1925), so one routine draws
// every stand there has been; what differs is data: the line, the rows, the rake, what the back is
// (an arcade on the street, a wall, a steel frame, a bank of earth), and the years it stood.
import * as THREE from 'three';
import { BUILD } from './buildings.js';
import { LOD } from './cells.js';
import { todayFrom, NOW } from './ground.js';
import { deckFrame, deckFeet, pressLevel, slungBox, floorBand, openGallery, pressHut, scoreboard, ribbon, southBoard, aisleSteps, lampFrame, originalWest, southPA, assembly as louvreKit } from './grantArchitecture.js';
import { northFront, northRain, frontName, southWall, pavementFence } from './northAvenue.js';
import { goals, barrier, timberRoof, westFront, westEnd, hipHut, gableBox, gridBoard, radioBox, rimRooms, frameGym, cornerStair, gangway } from './early.js';
import { streetArcade, lawnOutside, openBack, hairpin, board, techwoodFront, callaway, festival } from './concourse.js';
import * as mid from './midcentury.js';
import { wardlaw, anclien, northDeck, rimBox, portal, obelisk, fanning, cornerNE, namesBand, sectionSigns, fieldside, fieldBrick, techwoodNames } from './fronts.js';
import { edge } from './edge.js';
import { yards, yardNW, fanStair, gateOld, southBank } from './yards.js';
import { LOOK, LOOKS } from './crowd.js';
import { BENCHES, HASH } from '../../shared/render/rows.js';
import { FANS } from '../../shared/render/people.js';
import { edgeWall } from '../../shared/render/edge.js';
import { turf as lawnOf } from '../../shared/render/turf.js';
import { loose, loopBand, loopKerb } from '../../shared/render/loose.js';
import { netting, netBand } from '../../shared/render/netting.js';
import { pile, PILE_GLSL, PILE_LEAN } from './fieldPaint.js';
import { boardFace, stackFace, wingFace, ribbonFace, lettering, endPads } from './boards.js';

// game day: the stands full (1 = full), drawn in the seats' own shader (no geometry)
export const CROWD = { uField: { value: 0 }, uFill: { value: 0.92 }, uBreeze: { value: 0 }, uSway: { value: 0 }, uCrowd: { value: 0 }, uJoy: { value: 0 },
  uFan: { value: new THREE.Vector3() }, uSunAt: { value: new THREE.Vector3(0, 1, 0) } };   // (crowd.js: metres from the eye to the real bodies' end, the lighter figures', all figures'; beyond, the paint)

// seat tones (aLook.x): 0 aluminium benches (today), 1 concrete tiers with plank benches,
//                       2 timber bleachers, 3 concrete tiers with dark-painted seat boards
// backs (aLook.y):      0 a concrete frame (piers, floor bands, openings), 1 an arcade of round
//                       arches, 2 a plain wall with pilasters, 3 an open steel frame, 4 boards,
//                       5 a press box (a band of windows), 6 an earth bank (grass)
//                       7 white stucco with round-arched gateways, 8 white stucco
export const SEAT = { aluminium: 0, concrete: 1, timber: 2, dark: 3 };
export const BACK = { frame: 0, arcade: 1, wall: 2, steel: 3, boards: 4, pressbox: 5, bank: 6, gates: 7, stucco: 8, dark: 9 };
// (dark: the unlit inside of a stand, behind louvres)

export const seatsMaterial = ({ painted = true, grantField = true } = {}) => {
  const m = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.85,
    side: THREE.DoubleSide, shadowSide: THREE.DoubleSide });   // (a face seen from behind is still there; both sides throw shade, or the sun behind a stand shines through its treads in stripes)
  m.userData.grantField = grantField;
  m.onBeforeCompile = (sh) => {
    sh.uniforms.uFill = grantField ? CROWD.uFill : {value:0.92};
    sh.uniforms.uField = CROWD.uField; sh.uniforms.uBreeze = CROWD.uSway; sh.uniforms.uCrowd = painted ? CROWD.uCrowd : { value: 0 }; sh.uniforms.uGT = BUILD.uGT; sh.uniforms.uYear = BUILD.uYear; sh.uniforms.uEye = LOD.uEye; sh.uniforms.uFan = CROWD.uFan; sh.uniforms.uSunAt = CROWD.uSunAt; Object.assign(sh.uniforms, LOOKS);
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nattribute vec2 aRow; attribute float aAlong; attribute vec4 aLook; attribute vec4 aPlan; attribute vec2 aKnot; attribute vec4 aProf; varying vec4 vProf; varying vec2 vRow; varying vec3 vSW; varying float vAlong; varying vec4 vLook; varying vec4 vPlan; varying vec2 vKnot;')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\nvRow = aRow; vAlong = aAlong; vLook = aLook; vPlan = aPlan; vKnot = aKnot; vProf = aProf;')
      .replace('#include <fog_vertex>', '#include <fog_vertex>\nvSW = (modelMatrix * vec4(transformed, 1.0)).xyz; { vec3 w = (modelMatrix * vec4(sin(aProf.x), 0.0, cos(aProf.x), 0.0)).xyz; vProf.x = atan(w.x, w.z); }');
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nuniform float uYear; uniform vec3 uEye, uFan;' + weather + LOOK + '\nuniform float uBreeze, uCrowd, uGT, uFill; varying vec2 vRow; varying vec3 vSW; varying float vAlong; varying vec4 vLook; varying vec4 vPlan; varying vec2 vKnot;\nfloat gWorn = 0.5, gMetal = 0.0, gFar = 0.0; uniform float uField;\n' + HASH + '\nvarying vec4 vProf; uniform vec3 uSunAt; float gSun = 1.0, gShade = 1.0; vec3 gN = vec3(0.0); bool gTraced = false; vec4 gFan = vec4(0.0);' + BENCHES + FANS)
      .replace('#include <map_fragment>', `#include <map_fragment>
        {
          vec3 c;
          float seat = vLook.x, back = vLook.y;
          float aisleEvery = vKnot.y > 0.5 ? vKnot.y : vPlan.x > 0.5 ? vPlan.x : 14.0;
          float aisleU = vKnot.y > 0.5 ? vKnot.x + 0.5 : vAlong / aisleEvery;   // (measured aisles: whole at each)
          bool seating = vRow.y > 0.15;
          // (how much of a row a pixel takes in: once a row is a few pixels deep, tread and riser run into one tone and one
          // slope, or their edges beat with the pixels and draw rings on the stand)
          gFar = seating ? 0.98 * smoothstep(0.045, 0.11, length(vViewPosition) * length(dFdx(normalize(vViewPosition))) / 0.9) : 0.0;
          if (vRow.y > 0.5) {
            // treads in rows
            float r = fract(vRow.x);
            float fwr = max(fwidth(vRow.x), 1e-4);
            if (seat < 0.5) {
              // aluminium bench seating, the riser edge in shadow
              c = mix(vec3(0.57, 0.568, 0.558), vec3(0.4, 0.4, 0.39), smoothstep(0.7 - fwr, 0.7 + fwr, r));
              c *= 1.0 - (1.0 - smoothstep(0.02, 0.2, fwr)) * step(0.9, r) * 0.3;
              c = mix(c, vec3(0.52, 0.518, 0.508), smoothstep(0.25, 0.6, fwr));
              // the club chairs between the 25-yard lines of the lower east stand, gold
              if (vPlan.z < -0.5 && abs(vAlong) < vPlan.w) c = mix(c, vec3(0.78, 0.62, 0.27), 0.92 * mix(step(0.35, r), 0.8, smoothstep(0.25, 0.6, fwr)));
            } else if (seat < 1.5) {
              // concrete tiers, a plank bench along the back of each: weathered wood on pale concrete
              float plank = smoothstep(0.52 - fwr, 0.52 + fwr, r) * (1.0 - smoothstep(0.86 - fwr, 0.86 + fwr, r));
              c = mix(vec3(0.555, 0.545, 0.51), vec3(0.42, 0.38, 0.32), plank);
              c *= 1.0 - (1.0 - smoothstep(0.02, 0.2, fwr)) * step(0.93, r) * 0.25;
              c = mix(c, vec3(0.515, 0.5, 0.46), smoothstep(0.25, 0.6, fwr));
            } else if (seat < 2.5) {
              // timber bleachers: a seat board and a foot board, the boards under them in shade between
              float board = step(r, 0.36) + step(0.55, r) * step(r, 0.9);
              c = mix(vec3(0.37, 0.31, 0.24), vec3(0.5, 0.42, 0.32), board);
              c = mix(c, vec3(0.45, 0.38, 0.295), smoothstep(0.25, 0.6, fwr));
            } else if (seat > 3.5) {
              // chair-back seats in navy on concrete treads (Russ Chandler Stadium from 2002)
              float chair = smoothstep(0.4 - fwr, 0.4 + fwr, r) * (1.0 - smoothstep(0.86 - fwr, 0.86 + fwr, r));
              c = mix(vec3(0.6, 0.59, 0.56), vec3(0.09, 0.13, 0.25), chair);
              c *= 1.0 - (1.0 - smoothstep(0.02, 0.2, fwr)) * step(0.92, r) * 0.25;
              c = mix(c, vec3(0.3, 0.32, 0.37), smoothstep(0.25, 0.6, fwr));
            } else {
              // concrete tiers, the seat boards painted dark (the east and south stands of 1924-25)
              float plank = smoothstep(0.34 - fwr, 0.34 + fwr, r) * (1.0 - smoothstep(0.9 - fwr, 0.9 + fwr, r));
              c = mix(vec3(0.5, 0.49, 0.45), vec3(0.26, 0.285, 0.26), plank);
              c = mix(c, vec3(0.34, 0.355, 0.33), smoothstep(0.25, 0.6, fwr));
            }
          } else if (vRow.y > 0.4) {
            // a walkway: a cross-aisle or the concourse along the top
            c = vec3(0.565, 0.55, 0.495);
          } else if (vRow.y > 0.15) {
            // the risers between the rows
            // (a riser's first number: the rows below it, and how far up it: sweepStand)
            float rh = vRow.x - floor(vRow.x - 0.0005);
            float fwy = max(fwidth(vRow.x), 1e-4);
            if (seat < 0.5) {
              float edge = smoothstep(0.55 - fwy, 0.55 + fwy, rh);
              // (closed: metal in the bench's shade. It was nearly black, and read as open air under every bench)
              c = mix(vec3(0.51, 0.508, 0.5) * (1.0 - 0.2 * smoothstep(0.15, 0.55, rh)), vec3(0.669, 0.666, 0.655), edge);
              c = mix(c, vec3(0.55, 0.548, 0.538), smoothstep(0.3, 0.8, fwy));
            } else if (seat < 1.5) {
              c = vec3(0.47, 0.46, 0.43);
            } else if (seat < 2.5) {
              c = mix(vec3(0.34, 0.285, 0.22), vec3(0.44, 0.37, 0.285), step(0.72, rh));
            } else if (seat > 3.5) {
              c = vec3(0.55, 0.54, 0.51);
            } else {
              c = vec3(0.4, 0.39, 0.36);
            }
          } else if (back < -0.5) {
            // the back of the lower north stand: the piers, floor bands and louvres of the
            // street-north kit, painted where the kit stands, so the wall reads from afar too
            float y = vRow.x, fy = max(fwidth(y), 0.01), fa = max(fwidth(vAlong), 0.01);
            float u = abs(fract((vAlong - 3.64) / 8.0 + 0.5) - 0.5) * 8.0;
            float pier = 1.0 - smoothstep(0.335 - fa * 0.5, 0.335 + fa * 0.5, u);
            float d = min(abs(y - 5.84), abs(y - 10.75));
            float band = 1.0 - smoothstep(0.425 - fy * 0.5, 0.425 + fy * 0.5, d);
            float slat = smoothstep(0.45, 0.6, abs(fract((y - (y < 5.8 ? 1.12 : 6.2)) / 0.42 + 0.5) - 0.5) * 2.0);
            slat = mix(1.0 - slat, 0.52, smoothstep(0.1, 0.3, fy));
            c = mix(vec3(0.16,0.18,0.2), vec3(0.27,0.3,0.32), slat);
            c = mix(c, vec3(0.62,0.57,0.49), max(pier, band));
          } else if (back > 6.5) {
            // white stucco (the North Avenue front of 1925): a coping, and (gates) a run of
            // round-arched gateways: 3.7 m wide, the crown at 5.5 m, the gate dark to the springing
            // and the arch's head a blind panel
            float bw = max(vLook.z, 2.0), H = max(vLook.w, 1.0);
            float u = (fract(vAlong / bw) - 0.5) * bw;
            float hw = min(1.85, bw * 0.42), spring = 5.5 - hw;
            float y = vRow.x - max(0.0, H - 8.5);                           // (above the highest ground)
            float head = step(length(vec2(u, y - spring)), hw) * step(spring, y);
            float gate = step(abs(u), hw) * step(y, spring) * step(0.1, y);
            float far = smoothstep(0.2, 0.6, fwidth(vAlong / bw));
            c = vec3(0.8, 0.78, 0.72) * (0.96 + 0.04 * hCrowd(floor(vec2(vAlong, vRow.x) * 1.5)));
            c *= 1.0 + 0.08 * step(vLook.w - 0.4, vRow.x);
            if (back < 7.5) {
              c = mix(c, vec3(0.66, 0.64, 0.59), head * (1.0 - far));
              c = mix(c, vec3(0.09, 0.09, 0.1), gate * (1.0 - far));
              c = mix(c, vec3(0.5, 0.49, 0.45), far * 0.5 * step(y, 5.5));
            }
            c *= 1.0 - 0.1 * (1.0 - smoothstep(0.0, 1.2, vRow.x));
          } else if (back > 4.5 && back < 5.5) {
            // a press box: boards below, a band of windows, a flat roof's edge
            float h = vRow.x / max(vLook.w, 0.1);
            float bay = fract(vAlong / max(vLook.z, 0.5));
            float win = step(0.38, h) * step(h, 0.8) * step(0.08, bay) * step(bay, 0.92);
            c = mix(vec3(0.72, 0.71, 0.66), vec3(0.1, 0.12, 0.15), win);
            c = mix(c, vec3(0.55, 0.55, 0.53), step(0.93, h));
          } else if (back > 5.5) {
            // an earth bank behind the seats
            c = vec3(0.3, 0.42, 0.2) * (0.92 + 0.16 * hCrowd(floor(vSW.xz * 0.7)));
          } else if (back > 3.5) {
            // boards: a timber stand's back and ends
            float b = fract(vRow.x / 0.3);
            c = vec3(0.47, 0.4, 0.31) * (0.86 + 0.14 * step(0.12, b));
            c = mix(c, vec3(0.16, 0.14, 0.12), step(0.9, fract(vAlong / 2.4)) * 0.6);
          } else if (back > 2.5) {
            // an open steel frame: columns, a diagonal brace in every bay, the shade under the seats
            float bw = max(vLook.z, 2.0);
            float u = fract(vAlong / bw), v = vRow.x / max(vLook.w, 0.1);
            float col = step(u, 0.05) + step(0.95, u);
            float brace = 1.0 - smoothstep(0.0, 0.035, abs(u - fract(v * 2.0)));
            float beam = step(0.94, fract(v * 2.0));
            float far = smoothstep(0.15, 0.5, fwidth(vAlong / bw));
            c = mix(vec3(0.27, 0.28, 0.295), vec3(0.42, 0.44, 0.45), clamp(col + brace + beam, 0.0, 1.0) * (1.0 - far));
            c = mix(c, vec3(0.31, 0.32, 0.335), far);
          } else if (back > 1.5) {
            // a concrete wall: pilasters, a coping, the lines between its pours; under the coping the dark runs that rain
            // leaves, uneven along the wall, and dirt splashed up its foot (vRow.x: height over the foot; vLook.w: the wall's)
            float bw = max(vLook.z, 2.0), H = max(vLook.w, 0.3), wy = fwidth(vRow.x), wa = fwidth(vAlong);
            float u = fract(vAlong / bw), down = H - vRow.x;
            float pil = (step(u, 0.07) + step(0.93, u)) * step(1.5, H);
            float cope = 1.0 - smoothstep(-wy, wy, down - min(0.45, H * 0.2));
            c = vec3(0.555, 0.545, 0.5) * (1.0 + 0.05 * max(pil, cope));
            c *= 1.0 - 0.2 * line(vRow.x / 1.2, 0.014 / 1.2, wy / 1.2) * step(1.5, H) - 0.35 * (1.0 - cope) * (1.0 - smoothstep(0.0, 0.05 + wy, down - min(0.45, H * 0.2))) * (1.0 - smoothstep(0.03, 0.15, wy));
            float run = vnoise(vec2(vAlong * 2.1, vRow.x * 0.1)) * 0.65 + vnoise(vec2(vAlong * 6.3 + 9.0, vRow.x * 0.2)) * 0.35;
            run = mix(smoothstep(0.38, 0.9, run), 0.3, smoothstep(0.05, 0.25, wa));
            if (H < 3.0) c *= 1.0 - 0.45 * line(fract(vAlong / 4.95 + 0.5) - 0.5, 0.035 / 4.95, wa / 4.95);        // (the joints of its lengths: the colour photograph of 1961)
            c *= 1.0 - 0.1 * run * (1.0 - cope) * exp(-max(0.0, down) / min(2.4, H * 0.6)) - 0.09 * (1.0 - smoothstep(0.0, min(1.4, H * 0.45), vRow.x + 0.25 * vnoise(vec2(vAlong * 1.3, 3.0))));
          } else if (back > 0.5) {
            // behind a street arcade (concourse.js): not a wall but a passage, looked into: its back 4 m in, square columns on an
            // inner line, a flat ceiling, the floor level with the pavement (Blue Print 1926; the print of 1 August 1946)
            vec3 fx = dFdx(vSW), fy = dFdy(vSW), nn = normalize(cross(fx, fy)), v = normalize(vSW - cameraPosition);
            if (dot(nn, v) > 0.0) nn = -nn;
            vec3 tt = normalize(cross(vec3(0.0, 1.0, 0.0), nn));
            float ga = dFdx(vAlong) * dot(fx, tt) + dFdy(vAlong) * dot(fy, tt), into = max(0.02, -dot(v, nn)), dir = ga < 0.0 ? -1.0 : 1.0;
            float ceil_ = uField + 9.6, flo = uField + clamp(2.4 + (vSW.z + 48.0) * 0.0245, 1.2, 6.0);
            float tb = 4.0 / into, tc = v.y > 0.0 ? max(0.0, (ceil_ - vSW.y) / max(v.y, 1e-3)) : 1e5, tf = v.y < 0.0 ? max(0.0, (flo - vSW.y) / min(v.y, -1e-3)) : 1e5;
            float tp = 2.4 / into, uP = (vAlong + dir * tp * dot(v, tt)) / max(vLook.z, 2.0);
            float ti = min(tb, min(tc, tf)), deepIn = clamp(ti * into / 4.0, 0.0, 1.0);
            vec3 inn = tf <= min(tb, tc) ? vec3(0.44, 0.42, 0.38) : tc < tb ? vec3(0.27, 0.26, 0.24) : vec3(0.33, 0.315, 0.29);
            inn *= mix(1.0, 0.5, deepIn);
            if (tp < min(tc, tf) && abs(fract(uP + 0.5) - 0.5) * max(vLook.z, 2.0) < 0.23) inn = vec3(0.4, 0.385, 0.35);
            c = inn;
          } else {
            // the stand's back and ends: concrete frame of piers, floor bands and openings
            float along = vSW.x + vSW.z;
            float pier = step(0.86, fract(along / 6.0));
            float band = step(0.88, fract(vSW.y / 3.4));
            float open = step(0.25, fract(along / 6.0)) * step(fract(along / 6.0), 0.75) * step(0.35, fract(vSW.y / 3.4)) * step(fract(vSW.y / 3.4), 0.8);
            float far = smoothstep(0.15, 0.5, fwidth(along / 6.0));
            c = vec3(0.52, 0.51, 0.49) * (1.0 + 0.12 * max(pier, band));
            c = mix(c, vec3(0.16, 0.16, 0.17), open * (1.0 - far) * 0.8);
            c = mix(c, vec3(0.42, 0.41, 0.4), far * 0.5);
          }
          if (back > 8.5) c = vec3(0.17, 0.165, 0.155);
          vec2 oxT = vec2(sin(vProf.x), cos(vProf.x)); vec3 dT = normalize(vSW - cameraPosition);
          // (from under the stand a line of sight comes up through the steps and meets no row's top: their plain underside)
          gTraced = vProf.z > 0.2 && seating && !(vRow.y > 0.4 && vRow.y < 0.5) && dot(dT.xz, oxT) / vProf.z - dT.y / vProf.w > 0.02;
          if (gTraced) {
            // the row as it stands: board, legs, step and shade (BENCHES)
            vec2 TR = vProf.zw, ox = oxT, ax = vec2(ox.y, -ox.x);
            vec3 d3 = dT;
            vec2 F = vRow.y > 0.5 ? vec2(vRow.x, floor(vProf.y + 0.5)) : vec2(floor(vProf.y + 0.5), vRow.x - 1.0);
            vec2 d = vec2(dot(d3.xz, ox) / TR.x, d3.y / TR.y);
            if (abs(d.x) < 1e-4) d.x = 1e-4; if (abs(d.y) < 1e-4) d.y = -1e-4;
            // (what a pixel spans along the noses: from the distance and the lie of the stand, smooth over every edge)
            float dist = distance(vSW, cameraPosition), px = dist * length(vec2(length(dFdx(d3)), length(dFdy(d3)))) * 0.75;
            float len = length(TR), across = abs(d3.y * TR.x - dot(d3.xz, ox) * TR.y) / len;
            float wide = min(1.0, px / max(across, 0.02) / len), fineA = 1.0 - smoothstep(0.012, 0.05, px);
            vec3 sunP = vec3(dot(uSunAt.xz, ox) / TR.x, uSunAt.y / TR.y, 0.0); if (abs(sunP.x) < 1e-4) sunP.x = 1e-4;
            bool club = seat < 0.5 && vPlan.z < -0.5 && abs(vAlong) < vPlan.w;
            vec3 cs = vec3(0.0), ns = vec3(0.0); float su = 0.0, sh = 0.0, me = 0.0;
            for (int i = 0; i < 4; i++) {
              Row r = rowOf(F + (float(i) + 0.5 - 2.0) * 0.25 * wide, d, dot(d3.xz, ax), dist - 0.1, sunP, dot(uSunAt.xz, ax), vAlong, aisleU, aisleEvery, TR, seat, club, fineA);
              cs += r.c * r.c * r.shade; ns += r.n * r.shade; su += r.sun; sh += r.shade; me += r.metal;
            }
            c = sqrt(cs / max(sh, 0.01)); gShade = sh * 0.25; gSun = su * 0.25; gMetal = me * 0.25;
            ns = normalize(ns + vec3(0.0, 0.02, 0.0));
            gN = normalize(vec3(ns.x * ox.x, ns.y, ns.x * ox.y));
          } else if (seating) {
            // Contact shadows below benches and alternating weathering on sections.
            float rowPhase = fract(vRow.x);
            float detail = 1.0 - smoothstep(0.12, 0.48, fwidth(vRow.x));
            float shadow = (1.0 - smoothstep(0.0, 0.32, rowPhase)) * detail;
            float section = hCrowd(vec2(floor(vAlong / 3.6), floor(vRow.x)));
            c *= 1.0 - 0.24 * shadow + (section - 0.5) * (seat < 0.5 ? 0.03 : 0.07) * detail;
            // the aisles: stepped concrete along the stand
            float al = abs(fract(aisleU + 0.5) - 0.5) * 2.0;
            float fa = fwidth(aisleU);
            float aw = 1.0 - 1.1 / aisleEvery;                           // an aisle about 1.1 m wide
            c = mix(c, vec3(0.54, 0.53, 0.5) * (seat > 1.5 && seat < 2.5 ? 0.78 : seat > 2.5 ? 0.7 : 1.0), smoothstep(aw - fa, aw + fa, al) * (1.0 - smoothstep(0.03, 0.09, fa)));
            // vomitories: the dark mouths of the tunnels through the stand (vPlan: first row, rows, spacing)
            if (vPlan.w > 0.5) {
              float vr = vRow.x - vPlan.y;
              float vu = abs(fract(vAlong / vPlan.w + 0.5) - 0.5) * vPlan.w;
              if (vr > 0.0 && vr < vPlan.z && vu < 1.5) c = mix(vec3(0.07, 0.07, 0.08), vec3(0.62, 0.61, 0.57), step(1.2, vu) + step(vPlan.z - 0.5, vr));
            }
          }
          if (!gTraced && (vRow.y < 0.4 || vRow.y > 0.5)) c = mix(c, (seat < 0.5 ? (vPlan.z < -0.5 && abs(vAlong) < vPlan.w ? vec3(0.6, 0.51, 0.33) : vec3(0.525, 0.523, 0.513)) : c) * mix(1.0, 0.9, step(0.15, vRow.y)), gFar);
          if (!gTraced && gFar > 0.0) { float al = abs(fract(aisleU + 0.5) - 0.5) * 2.0, fa = fwidth(aisleU), aw = 1.0 - 1.1 / aisleEvery; c = mix(c, vec3(0.56, 0.55, 0.52), 0.75 * gFar * smoothstep(aw - fa, aw + fa, al) * (1.0 - smoothstep(0.03, 0.09, fa))); }
          if (!(seat < 0.5 && seating)) c *= aged(vSW);   // (board marks: not on extruded aluminium)
          // game day. Where the figures are drawn (crowd.js) the steps they sit on keep little light: legs, bags, coats and
          // each other's shade, by the same rule of who has come. Beyond the figures, and until they are in, painted ones (crowd.js, FANS).
          if (uCrowd > 0.0 && seating && !(vRow.y > 0.4 && vRow.y < 0.5)) {
            float al = abs(fract(aisleU + 0.5) - 0.5) * 2.0, inRow = 1.0 - smoothstep(1.0 - 1.5 / aisleEvery, 1.0 - 0.9 / aisleEvery, al);
            bool tunnel = vPlan.w > 0.5 && vRow.x >= vPlan.y && vRow.x < vPlan.y + vPlan.z && abs(fract(vAlong / max(vPlan.w, 0.1) + 0.5) - 0.5) * vPlan.w < 1.5;
            if (!tunnel) c *= 1.0 - (0.22 * inRow * uFill + 0.06 * (1.0 - inRow)) * smoothstep(0.1, 0.8, uFill);   // (squared and more further down)
            if (distance(uEye, vSW) > max(uFan.z, 16.0) && vProf.z > 0.2) {   // (never close by: a bare bench sooner than a flat figure)
              vec2 ox = vec2(sin(vProf.x), cos(vProf.x)), ax = vec2(ox.y, -ox.x); vec3 d3 = normalize(vSW - cameraPosition), fc, fn; float dist = distance(vSW, cameraPosition), lit;
              gFan.a = fans(vRow.y > 0.5 ? vec2(vRow.x, floor(vProf.y + 0.5)) : vec2(floor(vProf.y + 0.5), vRow.x - 1.0), vProf.zw, vec3(dot(d3.xz, ox), d3.y, dot(d3.xz, ax)), vAlong, aisleU, aisleEvery, vPlan, dist * length(vec2(length(dFdx(d3)), length(dFdy(d3)))) * 0.75, dist - 0.1, (fract(vProf.y + 0.5) - 0.5) * 4.0, vSW, fc, fn, lit);
              c *= 1.0 - 0.5 * inRow * uFill * smoothstep(0.1, 0.8, uFill) * (1.0 - gFan.a);   // (no feet and bags are painted: their shade, and what shows between people in the sun is nearly black)
              gFan.rgb = fc; gSun = mix(gSun, lit, gFan.a); gShade = mix(gShade, 0.3 + 0.75 * lit, gFan.a); gMetal *= 1.0 - gFan.a; gN = normalize(mix(gN, vec3(fn.x * ox.x + fn.z * ax.x, fn.y, fn.x * ox.y + fn.z * ax.y), gFan.a) + vec3(0.0, 1e-4, 0.0));
            }
          }
          // the GT switch: Georgia Tech's stands, their frame in old gold
          if (uGT > 0.0 && !seating && !(vRow.y > 0.4)) c = mix(c, vec3(0.86, 0.74, 0.36), 0.8 * uGT);
          // weather: patches and streaks one still sees from across the field; bare metal keeps the least dirt
          bool metal = seat < 0.5 && seating;
          gWorn = seating ? wearLevel(vSW.xz) : back > 1.5 && back < 2.5 ? mix(0.4, wear(vSW), 0.5) : wear(vSW);
          diffuseColor.rgb *= pow(c, vec3(2.2)) * 1.6;
          diffuseColor.rgb *= mix(vec3(1.07), metal ? vec3(uYear > 2002.5 ? 0.93 : 0.86) : vec3(0.7, 0.685, 0.655) + (uYear > 2002.5 ? 0.12 : 0.0), smoothstep(0.2, 0.8, gWorn));
          diffuseColor.rgb = mix(diffuseColor.rgb, gFan.rgb, gFan.a);   // (no dirt on the people)
          if (!gTraced) gMetal = metal && (vRow.y > 0.5 || vRow.y < 0.4) ? 1.0 : 0.0;
        }`)
      // (extruded aluminium takes a long soft shine, concrete and wood none)
      .replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\n roughnessFactor = clamp(mix(roughnessFactor, 0.68, gMetal) + (gWorn - 0.45) * 0.36, 0.2, 1.0);')
      .replace('#include <metalnessmap_fragment>', '#include <metalnessmap_fragment>\n metalnessFactor = 0.22 * gMetal;')
      .replace('#include <normal_fragment_maps>', '#include <normal_fragment_maps>\n normal = tipped(-vViewPosition, normal, relief(vSW) * (1.0 - 0.8 * gMetal), faceDirection);\n normal = normalize(mix(normal, normalize((viewMatrix * vec4(0.0, 1.0, 0.0, 0.0)).xyz), gFar * step(0.15, vRow.y)));\n if (gTraced) normal = normalize((viewMatrix * vec4(gN, 0.0)).xyz);')
      .replace('#include <lights_fragment_end>', '#include <lights_fragment_end>\n if (gTraced) { reflectedLight.directDiffuse *= gSun; reflectedLight.directSpecular *= gSun; reflectedLight.indirectDiffuse *= gShade; reflectedLight.indirectSpecular *= gShade * gShade; }');
  };
  m.customProgramCacheKey = () => 'gt-seats42';
  return m;
};

// a raked stand along a straight edge: profile in (out, up) extruded along
// (mitre: the ends run out at 45 degrees, so that a side and an end stand meet in a corner)
// (the stands since 2003, as the lidar survey measured them, and the ballparks' stands)
// (foot: how far below y0 the back wall goes down. 2 m was every stand's, so an upper deck's back
// stopped 2 m under its front row, in the air, and a lower stand's wherever the ground behind was
// more than 2 m under the field: one saw under them; found 9 December 2026)
// (front: the front wall's height above y0, the first row one riser above it; steeper: { from, riser }, the
// rows from that one up rise more; mitre: one number, or [left end, right end] seen from the field)
export function stand(len, rows, { tread = 0.86, riser = 0.42, y0 = 0, out0 = 0, back = 2.0, mitre = 0, foot = 2, front = 1.1, steeper = null } = {}) {
  const mit = Array.isArray(mitre) ? mitre : [mitre, mitre];
  const pos = [], row = [], idx = [], along = [];
  const P = [];
  // profile points from the front, stepped
  let o = out0, y = y0;
  P.push([o, y0 - 2, 0]);
  P.push([o, y + front, 0]);
  for (let i = 0; i < rows; i++) { const r = steeper && i >= steeper.from ? steeper.riser : riser; P.push([o, y + front + r, 0]); y += r; P.push([o + tread, y + front, i + 1]); o += tread; }
  P.push([o + back, y + front, -1]);
  P.push([o + back, y0 - foot, -1]);
  // extrude: top surface (steps) and the back wall
  const L = (oo, sg) => len / 2 + mit[sg < 0 ? 0 : 1] * Math.max(0, oo - out0);
  for (let i = 0; i < P.length - 1; i++) {
    const [o1, y1, r1] = P[i], [o2, y2, r2] = P[i + 1];
    void r1;
    const base = pos.length / 3;
    const isTread = Math.abs(y1 - y2) < 1e-3 && r2 > 0;
    const isRiser = !isTread && Math.abs(o1 - o2) < 1e-3 && i > 0 && i < P.length - 2;
    for (const [oo, yy] of [[o1, y1], [o2, y2]]) for (const sg of [-1, 1]) { pos.push(sg * L(oo, sg), yy, oo); along.push(sg * L(oo, sg)); row.push(isTread ? (r2 - 1) + (oo - o1) / tread : isRiser ? (i - 1) / 2 + (yy - Math.min(y1, y2)) / Math.abs(y2 - y1) : 0, isTread ? 1 : isRiser ? 0.3 : 0); }
    idx.push(base, base + 2, base + 1, base + 1, base + 2, base + 3);
  }
  // the two ends (planar, slanted when mitred)
  const tris = THREE.ShapeUtils.triangulateShape(P.map(([oo, yy]) => new THREE.Vector2(oo, yy)), []);
  for (const sg of [-1, 1]) {
    const base = pos.length / 3;
    for (const [oo, yy] of P) { pos.push(sg * L(oo, sg), yy, oo); along.push(sg * L(oo, sg)); row.push(0, 0); }
    for (const [a, b, c] of tris) idx.push(base + a, base + (sg < 0 ? b : c), base + (sg < 0 ? c : b));
  }
  let g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  // Explicit defaults for the straight, modern stands. The fourth component
  // of a missing WebGL attribute defaults to one (a spurious tunnel spacing).
  g.setAttribute('aLook', new THREE.Float32BufferAttribute(new Float32Array(row.length * 2), 4));
  g.setAttribute('aPlan', new THREE.Float32BufferAttribute(new Float32Array(row.length * 2), 4));
  g.setAttribute('aRow', new THREE.Float32BufferAttribute(row, 2));
  g.setAttribute('aAlong', new THREE.Float32BufferAttribute(along, 1));
  g.setIndex(idx);
  g = g.toNonIndexed();
  g.computeVertexNormals();
  return { geo: g, top: y + front, depth: o + back - out0 };
}

// ---------------------------------------------------------------- lines --
// a line given as points and arcs -> points: [x, z] | { arc: [cx, cz, r, deg0, deg1] } (degrees
// clockwise from north seen from above, as a compass bearing from the arc's centre)
export function linePoints(path, stepDeg = 3) {
  const out = [];
  for (const p of path) {
    if (Array.isArray(p)) { out.push([p[0], p[1]]); continue; }
    const [cx, cz, r, a0, a1] = p.arc, rz = p.rz ?? r;          // (rz: an ellipse's north-south radius)
    const n = Math.max(2, Math.ceil(Math.abs(a1 - a0) / stepDeg));
    for (let i = 0; i <= n; i++) {
      const a = (a0 + (a1 - a0) * i / n) * Math.PI / 180;
      out.push([cx + Math.sin(a) * r, cz - Math.cos(a) * rz]);
    }
  }
  // drop doubled points (an arc that starts where the line before it ended)
  return out.filter((p, i) => i === 0 || Math.hypot(p[0] - out[i - 1][0], p[1] - out[i - 1][1]) > 0.05);
}

// the outward normal and the mitre factor at every point of a line; outward = away from `centre`
function offsets(pts, centre) {
  const n = pts.length, seg = [];
  for (let i = 0; i < n - 1; i++) {
    const dx = pts[i + 1][0] - pts[i][0], dz = pts[i + 1][1] - pts[i][1], l = Math.hypot(dx, dz) || 1;
    seg.push([dz / l, -dx / l]);                                 // the segment's left-hand normal
  }
  // one sign for the whole line: the side that looks away from the centre at its middle
  const mid = pts[Math.floor(n / 2)], sm = seg[Math.min(seg.length - 1, Math.floor(n / 2))];
  const sign = (sm[0] * (mid[0] - centre[0]) + sm[1] * (mid[1] - centre[1])) >= 0 ? 1 : -1;
  const out = [];
  for (let i = 0; i < n; i++) {
    const a = seg[Math.max(0, i - 1)], b = seg[Math.min(seg.length - 1, i)];
    let nx = a[0] + b[0], nz = a[1] + b[1];
    const l = Math.hypot(nx, nz) || 1; nx /= l; nz /= l;
    const k = Math.min(3, 1 / Math.max(0.2, nx * a[0] + nz * a[1]));
    out.push([nx * sign * k, nz * sign * k]);
  }
  return out;
}

// walk the line so that the stand lies on the right of the direction of travel (the triangles
// below are wound for that: a line walked the other way is turned round)
function orient(pts, centre) {
  const n = pts.length, i = Math.min(n - 2, Math.floor(n / 2));
  const dx = pts[i + 1][0] - pts[i][0], dz = pts[i + 1][1] - pts[i][1];
  const left = dz * (pts[i][0] - centre[0]) - dx * (pts[i][1] - centre[1]);
  return left > 0 ? pts.slice().reverse() : pts;
}

// the stepped profile of a stand, from the front: [out, y, row, kind] with kind
// 'wall' (front wall), 'riser', 'tread', 'walk' (a cross-aisle or the top walk), 'back'
function profile({ rows, tread = 0.76, riser = 0.4, y0 = 0, front = 1.1, walks = [], topWalk = 0, parapet = 1.0, ledge = 0.3, steeper = null }) {
  const P = [];
  let o = 0, y = y0 + front, r = 0;
  P.push({ o, y: null, kind: 'foot' });                        // the foot of the front wall (on the ground)
  P.push({ o, y, kind: 'wall' });
  for (let i = 0; i < rows; i++) {
    const w = walks.find((q) => q.after === i);
    if (w) { P.push({ o: o + w.w, y, kind: 'walk' }); o += w.w; }
    if (w?.up) { y += w.up; P.push({ o, y, kind: 'riserPlain', row: i }); }      // (a wall behind the walk, the rows go on above it)
    const up = steeper && i >= steeper.from;
    y += up ? steeper.riser : riser; P.push({ o, y, kind: 'riser', row: r });
    o += up ? steeper.tread ?? tread : tread; r += 1; P.push({ o, y, kind: 'tread', row: r });
  }
  if (topWalk) { o += topWalk; P.push({ o, y, kind: 'walk' }); }
  const top = y;
  if (parapet) { P.push({ o, y: y + parapet, kind: 'riserPlain' }); P.push({ o: o + ledge, y: y + parapet, kind: 'walk' }); o += ledge; }
  P.push({ o, y: null, kind: 'back' });                          // down the back to the ground
  return { P, depth: o, top, rim: y + (parapet || 0) };
}

// how deep the first n rows of a stand are, without its cross-aisles
const rowDepth = (s, n) => { const t = s.tread ?? 0.76, k = s.steeper?.tread ? Math.min(n, s.steeper.from) : n; return k * t + (n - k) * (s.steeper?.tread ?? t); };

// where the ray from p along n first meets a line (points): the distance, or Infinity
function rayToLine(p, n, line) {
  let best = Infinity;
  for (let i = 0; i < line.length - 1; i++) {
    const a = line[i], b = line[i + 1];
    const ex = b[0] - a[0], ez = b[1] - a[1], den = n[0] * ez - n[1] * ex;
    if (Math.abs(den) < 1e-9) continue;
    const t = ((a[0] - p[0]) * ez - (a[1] - p[1]) * ex) / den, u = ((a[0] - p[0]) * n[1] - (a[1] - p[1]) * n[0]) / den;
    if (t > 0.5 && u >= -0.02 && u <= 1.02 && t < best) best = t;
  }
  return best;
}

// where a line from p to q lies inside a ring: [[t0, t1], ...], t from 0 to 1
function insideOf(ring, p, q) {
  const T = [0, 1], dx = q[0] - p[0], dz = q[1] - p[1];
  for (let i = 0; i < ring.length; i++) {
    const a = ring[i], b = ring[(i + 1) % ring.length], ex = b[0] - a[0], ez = b[1] - a[1], den = dx * ez - dz * ex;
    if (Math.abs(den) < 1e-9) continue;
    const t = ((a[0] - p[0]) * ez - (a[1] - p[1]) * ex) / den, u = ((a[0] - p[0]) * dz - (a[1] - p[1]) * dx) / den;
    if (t > 0 && t < 1 && u >= 0 && u <= 1) T.push(t);
  }
  T.sort((a, b) => a - b);
  const out = [];
  for (let i = 0; i < T.length - 1; i++) {
    if (T[i + 1] - T[i] < 1e-6 || !inRing(ring, p[0] + dx * (T[i] + T[i + 1]) / 2, p[1] + dz * (T[i] + T[i + 1]) / 2)) continue;
    if (out.length && T[i] - out[out.length - 1][1] < 1e-6) out[out.length - 1][1] = T[i + 1]; else out.push([T[i], T[i + 1]]);
  }
  return out;
}
export const inRing = (ring, x, z) => { let c = false; for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) { const [xi, zi] = ring[i], [xj, zj] = ring[j]; if ((zi > z) !== (zj > z) && x < (xj - xi) * (z - zi) / (zj - zi) + xi) c = !c; } return c; };

// Sweep a stand along its front row.
//   pts      the front row's line, frame metres, relative to `origin` ([x, z] each)
//   centre   a point on the field's side of the line (the stand rises away from it)
//   groundAt (x, z) -> the ground's height relative to the field's level, at the stand's back
//   spec     { rows, tread, riser, y0, front, walks: [{ after, w, up }] (up: a wall that high behind the walk), topWalk, parapet,
//              ledge (how wide the parapet's top is: 0.3; wider, the walk behind the last row),
//              seat, back, bay, aisle, voms: { row, rows, every }, mark: [x, z] (a point where an
//              aisle meets the front row: the aisles and vomitories are counted from it),
//              rim: a line the back may not pass (a stand squeezed against a street has fewer
//              rows there: the upper rows stop at the rim),
//              steeper: { from, riser, tread } (the rows from that one up rise more, on treads of their own),
//              fit: { rows, within: [x0, x1] } (where the front row lies within x0 to x1 the stand has `rows` rows and ends at the
//              rim's line, its treads narrower where that comes nearer),
//              under: { x: [x0, x1], y } (the back's wall ends at that height there: one goes in under the rows),
//              deck: true (an upper deck: its front is a fascia in the air, its underside a
//              sloping soffit; only its back comes down to the ground),
//              cuts: [{ ring, plain }] (where a building, a walkway or a mast stands in the rows: they
//              stop at the ring's edge; plain: bare concrete steps there instead, no bench and nobody) }
// Returns { geo, top, depth, outline } (outline: the stand's footprint, for the plan).
export function sweepStand(pts, centre, groundAt, spec) {
  const first = pts[0];
  pts = orient(pts, centre);
  // aisles: [[x, z], ...] and voms.at: [[x, z], ...]: measured places of the aisles and of the stair
  // mouths (off a photograph), each brought to the nearest point of the line; the line gets a point at
  // each, and the aisles are then counted between them instead of every `aisle` metres
  let aisleS = null, mouthS = null;
  if (spec.aisles || spec.voms?.at) {
    const proj = (q) => {
      let best = Infinity, at = 0, acc = 0;
      for (let i = 0; i < pts.length - 1; i++) {
        const ex = pts[i + 1][0] - pts[i][0], ez = pts[i + 1][1] - pts[i][1], l = Math.hypot(ex, ez) || 1;
        const t = Math.max(0, Math.min(1, ((q[0] - pts[i][0]) * ex + (q[1] - pts[i][1]) * ez) / (l * l)));
        const d = Math.hypot(pts[i][0] + ex * t - q[0], pts[i][1] + ez * t - q[1]);
        if (d < best) { best = d; at = acc + l * t; }
        acc += l;
      }
      return at;
    };
    aisleS = (spec.aisles || []).map(proj).sort((a, b) => a - b);
    // (a mouth may carry its own { row, rows, w }: [x, z, { ... }])
    mouthS = (spec.voms?.at || []).map((q) => ({ row: spec.voms.row, rows: spec.voms.rows, w: spec.voms.w ?? 3, ...(q[2] || {}), s: proj(q) })).sort((a, b) => a.s - b.s);
    const all = [...aisleS, ...mouthS.map((m) => m.s)].sort((a, b) => a - b), out = [pts[0]];
    let acc = 0;
    for (let i = 0; i < pts.length - 1; i++) {
      const ex = pts[i + 1][0] - pts[i][0], ez = pts[i + 1][1] - pts[i][1], l = Math.hypot(ex, ez) || 1;
      let last = acc;
      for (const u of all) if (u > last + 0.05 && u < acc + l - 0.05) { out.push([pts[i][0] + ex * (u - acc) / l, pts[i][1] + ez * (u - acc) / l]); last = u; }
      out.push(pts[i + 1]); acc += l;
    }
    pts = out;
  }
  const N = offsets(pts, centre);
  const n = pts.length;
  // skew: [first end, last end] (as the line is given): the end is cut on a slant, each metre of depth
  // carrying it that many metres further along the line
  const slant = new Array(n).fill(0);                              // (metres along, a metre of depth, at each point)
  if (spec.skew) {
    const sk = pts[0] === first || (pts[0][0] === first[0] && pts[0][1] === first[1]) ? spec.skew : [spec.skew[1], spec.skew[0]];
    for (const [i, j, t] of [[0, 1, sk[0]], [n - 1, n - 2, sk[1]]]) {
      if (!t) continue;
      const dx = pts[i][0] - pts[j][0], dz = pts[i][1] - pts[j][1], l = Math.hypot(dx, dz) || 1;
      N[i] = [N[i][0] + t * dx / l, N[i][1] + t * dz / l];
      slant[i] = i ? t : -t;
    }
  }
  const tread = spec.tread ?? 0.76;
  const full = profile(spec);
  // rows at each point of the line: all of them, or as many as fit inside the rim
  const walks = (spec.walks || []).reduce((s, w) => s + w.w, 0);
  const toRim = pts.map((p, i) => { if (!spec.rim) return Infinity; const k = Math.hypot(N[i][0], N[i][1]); return rayToLine(p, [N[i][0] / k, N[i][1] / k], spec.rim) / k; });
  const inFit = (p) => spec.fit && p[0] >= spec.fit.within[0] - 0.02 && p[0] <= spec.fit.within[1] + 0.02;
  const rowsAt = pts.map((p, i) => {
    if (spec.fit) return inFit(p) ? spec.fit.rows : spec.rows;
    return Number.isFinite(toRim[i]) ? Math.max(2, Math.min(spec.rows, Math.floor((toRim[i] - walks - 0.3) / tread))) : spec.rows;
  });
  // (fit: how much of its depth each point's rows keep; the cross-aisles and the rim's wall keep all of theirs)
  const squeeze = pts.map((p, i) => (inFit(p) ? Math.min(1, (toRim[i] - walks - 0.3) / rowDepth(spec, rowsAt[i])) : 1));
  const reach = (i, o) => {
    if (squeeze[i] === 1) return o;
    let w = 0; for (const k of spec.walks || []) { const from = rowDepth(spec, k.after) + w; if (o <= from) break; w += Math.min(k.w, o - from); }
    const deep = rowDepth(spec, rowsAt[i]), q = Math.min(o - w, deep); return q * squeeze[i] + o - q;
  };
  // arc length along the front row, centred (or counted from the mark)
  const s = [0]; for (let i = 1; i < n; i++) s.push(s[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
  const total = s[n - 1];
  let zero = total / 2;
  if (spec.mark) {
    let bd = Infinity;
    for (let i = 0; i < n - 1; i++) {
      const ax = pts[i][0], az = pts[i][1], ex = pts[i + 1][0] - ax, ez = pts[i + 1][1] - az, l2 = ex * ex + ez * ez || 1;
      const t = Math.max(0, Math.min(1, ((spec.mark[0] - ax) * ex + (spec.mark[1] - az) * ez) / l2));
      const d = Math.hypot(ax + ex * t - spec.mark[0], az + ez * t - spec.mark[1]);
      if (d < bd) { bd = d; zero = s[i] + Math.sqrt(l2) * t; }
    }
  }
  const sf = s.map((v) => v - zero + (spec.voms?.offset ?? 0));
  // fan: on a sharp bend the rows behind are much longer than the front one: how much each point's place along
  // the stand grows with a metre of depth (else a seat at the back of the bend was four seats wide)
  if (spec.fan) {
    let long = 0; for (let i = 1; i < n - 1; i++) if (s[i + 1] - s[i] > s[long + 1] - s[long]) long = i;
    const on = (i, j) => { const l = s[i + 1] - s[i] || 1; return (N[j][0] * (pts[i + 1][0] - pts[i][0]) + N[j][1] * (pts[i + 1][1] - pts[i][1])) / l; };
    slant[long] = on(long, long);
    for (let i = long; i < n - 1; i++) slant[i + 1] = slant[i] + on(i, i + 1) - on(i, i);
    for (let i = long; i > 0; i--) slant[i - 1] = slant[i] - on(i - 1, i) + on(i - 1, i - 1);
  }
  const at = (i, o) => { const r = reach(i, o); return [pts[i][0] + N[i][0] * r, pts[i][1] + N[i][1] * r]; };
  const seat = spec.seat ?? SEAT.concrete, back = spec.back ?? BACK.wall, bay = spec.bay ?? 6;
  const aisle = spec.aisle ?? 14, vom = spec.voms || null;
  const pos = [], row = [], along = [], look = [], plan = [], knot = [], prof = [];
  let lie = [0, 0, 0, 0];                                          // (which way the rows rise, the row, the tread and the rise, for the benches)
  const push = (x, y, z, r0, r1, al, lk, kc = 0, ks = 0, lean = 0) => { pos.push(x, y, z); row.push(r0, r1); along.push(al); look.push(seat, lk[0], lk[1], lk[2]); plan.push(aisle, vom ? vom.row : 0, vom ? vom.rows : 0, vom && !vom.at ? vom.every : 0); knot.push(kc, ks); prof.push(lie[0], lie[1] + Math.max(-1.8, Math.min(1.8, lean)) / 4, lie[2], lie[3]); };
  // measured aisles: a count that is whole at each aisle, and the width of the section there (aKnot)
  const aisleP = spec.fan && aisleS ? aisleS.map((v) => s.findIndex((q) => Math.abs(q - v) < 0.06)) : null;
  const knotOf = (sv, mid, o = 0) => {
    const m = aisleS ? aisleS.length : 0;
    if (!m) return [0, 0];
    let A = aisleS, first = 0, total = s[n - 1];
    if (aisleP) { let k = -1; while (k < m - 1 && mid >= aisleS[k + 1]) k++; A = aisleP.map((p) => s[p] + slant[p] * o); first = slant[0] * o; total += slant[n - 1] * o; mid = k < 0 ? A[0] - 1 : k > m - 2 ? A[m - 1] + 1 : (A[k] + A[k + 1]) / 2; }
    if (mid < A[0]) { const d = Math.max(A[0] - first, 0.5); return [-0.5 * (A[0] - sv) / d, 2 * d]; }
    if (mid >= A[m - 1]) { const d = Math.max(total - A[m - 1], 0.5); return [m - 1 + 0.5 * (sv - A[m - 1]) / d, 2 * d]; }
    let k = 0; while (k < m - 2 && mid >= A[k + 1]) k++;
    return [k + (sv - A[k]) / (A[k + 1] - A[k]), A[k + 1] - A[k]];
  };
  const mouthU = mouthS && mouthS.length ? mouthS.map((m) => ({ ...m, u: m.s - zero + (vom.offset ?? 0), hw: m.w / 2, k: s.reduce((b, v, i) => (Math.abs(v - m.s) < Math.abs(s[b] - m.s) ? i : b), 0) })) : null;
  const quad = (A, B, C, D) => { for (const v of [A, C, B, B, C, D]) push(...v); };
  const deck = !!spec.deck;
  const yFascia = (spec.y0 ?? 0) + (spec.front ?? 1.1) - (spec.fascia ?? 1.5);
  const gFront = pts.map((p, i) => {
    if (deck) return yFascia;
    let lo = Math.min(0, groundAt(p[0], p[1]));
    for (const q of [pts[i - 1], pts[i + 1]]) if (q) { const m = Math.ceil(Math.hypot(q[0] - p[0], q[1] - p[1]) / 4); for (let k = 1; k < m; k++) lo = Math.min(lo, groundAt(p[0] + (q[0] - p[0]) * k / m, p[1] + (q[1] - p[1]) * k / m)); }
    return lo - 0.6;
  });
  const ySoffit = full.top - (spec.soffit ?? 2.6);
  const profs = new Map();
  const profOf = (rows) => { if (!profs.has(rows)) profs.set(rows, rows === spec.rows ? full : profile({ ...spec, rows })); return profs.get(rows); };
  const depthAt = [], rimAt = [], gBackAt = [];
  let sbRun = 0, prevBack = null;
  const spanInfo = [];
  for (let i = 0; i < n - 1; i++) {
    const rows = Math.min(rowsAt[i], rowsAt[i + 1]);
    const pr = profOf(rows);
    // the back's foot: the lowest ground along the span's back line, read every 4 m (a straight
    // stand is one span: read at its two ends only, its wall hung in the air wherever the ground
    // between them dipped, and people walked under it; found 9 December 2026)
    const gB = (() => {
      if (deck) return [ySoffit,ySoffit];
      const p0 = at(i, pr.depth + 0.2), p1 = at(i + 1, pr.depth + 0.2), m = Math.max(1, Math.ceil(Math.hypot(p1[0] - p0[0], p1[1] - p0[1]) / 4));
      if (spec.under && Math.abs((p0[0] + p1[0]) / 2 - (spec.under.x[0] + spec.under.x[1]) / 2) < (spec.under.x[1] - spec.under.x[0]) / 2 + 2.5) return [spec.under.y, spec.under.y];
      let lo = Infinity;
      for (let k = 0; k <= m; k++) lo = Math.min(lo, groundAt(p0[0] + (p1[0] - p0[0]) * k / m, p0[1] + (p1[1] - p0[1]) * k / m));
      return [lo - 0.5, lo - 0.5];
    })();
    const b0 = at(i, pr.depth), b1 = at(i + 1, pr.depth);
    if (prevBack) sbRun += Math.hypot(b0[0] - prevBack[0], b0[1] - prevBack[1]);
    const sb0 = sbRun; sbRun += Math.hypot(b1[0] - b0[0], b1[1] - b0[1]); prevBack = b1;
    spanInfo.push({ pr, gB, sb: [sb0, sbRun] });
  }
  for (let i = 0; i < n - 1; i++) {
    const { pr, gB, sb } = spanInfo[i];
    const P = pr.P;
    for (let k = 0; k < P.length - 1; k++) {
      const a = P[k], b = P[k + 1];
      const isBack = b.kind === 'back', isFoot = a.kind === 'foot';
      if (b.kind === 'riser' || b.kind === 'tread') {
        const ex = pts[i + 1][0] - pts[i][0], ez = pts[i + 1][1] - pts[i][1], st = spec.steeper;
        const row = b.kind === 'riser' ? b.row : b.row - 1;
        lie = [Math.atan2(-ez, ex), row, (st && row >= st.from ? st.tread ?? tread : tread) * (squeeze[i] + squeeze[i + 1]) / 2, st && row >= st.from ? st.riser : spec.riser ?? 0.4];
      } else lie = [0, 0, 0, 0];
      // (how much the count along the stand runs on with a metre straight back, on this span: carried with the row, a quarter of it, for the painted
      // people. Without it those of the rows before and behind stood metres off to the side by a bend, drawn out into long streaks)
      const run = [pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1]].map((q) => q / (s[i + 1] - s[i] || 1));
      let bare = false, spare = false;                                              // (concrete steps with no bench, where something stands; 'spare': a bench, and nobody on it)
      const v = (q, j) => {
        const e = j - i;                                             // 0 or 1: which end of the span
        const [x, z] = at(j, q.o);
        const y = q.y === null ? (isBack ? gB[e] : gFront[j]) : q.y;
        let r0 = 0, r1 = 0, al = sf[j] + slant[j] * reach(j, q.o), lk = [0, 0, 0];
        if (bare && (b.kind === 'tread' || b.kind === 'riser')) { r0 = 0; r1 = 0.45; }
        else if (b.kind === 'tread') { r0 = (b.row - 1) + (q === b ? 1 : 0); r1 = spare ? 0.98 : 1; }
        else if (b.kind === 'walk') { r0 = 0; r1 = 0.45; }
        else if (b.kind === 'riser') { r0 = b.row + (q === b ? 1 : 0); r1 = 0.3; }
        else if (b.kind === 'riserPlain' || isFoot) { r0 = y - (isFoot ? gFront[j] : a.y); r1 = 0; lk = [BACK.wall, 3, isFoot ? b.y - gFront[j] : b.y - a.y]; }
        else if (isBack) {
          // the back: height above its own foot, the wall's whole height, the distance along it
          const H = Math.max(0.5, pr.rim - gB[e]);
          r0 = y - gB[e]; r1 = 0; lk = [back, bay, H]; al = sb[e] - sbRun / 2;
        }
        const [kc, ks] = isBack ? [0, 0] : knotOf(s[j] + slant[j] * reach(j, q.o), (s[i] + s[i + 1]) / 2, q.o);
        return [x, y, z, r0, r1, al, lk, kc, ks, lie[2] ? slant[j] - N[j][0] * run[0] - N[j][1] * run[1] : 0];
      };
      // Split each affected row into quads so both the tread and the
      // crowd generator stop at the cheeks of the stairwell.
      const rowIndex = b.kind === 'tread' ? b.row-1 : b.kind === 'riser' ? b.row : isFoot ? -1 : b.row ?? -2;   // (-1: the front wall, cut by a tunnel)
      const holed = vom && (mouthU ? mouthU.some((m) => rowIndex >= (m.tunnel ? -1 : m.row) && rowIndex < m.row+m.rows) : deck && vom.hole !== false && rowIndex >= vom.row && rowIndex < vom.row+vom.rows);
      const cut = isFoot || !spec.cuts ? [] : spec.cuts.flatMap((c) => {
        // (along the band's two edges, so that a slanting cut comes out straight; where only one edge meets the ring, its middle)
        const A = insideOf(c.ring, at(i, a.o), at(i + 1, a.o)), B = insideOf(c.ring, at(i, b.o), at(i + 1, b.o)), o = (a.o + b.o) / 2;
        return A.length === B.length ? A.map((t, k) => [t[0], t[1], B[k][0], B[k][1], c.plain]) : insideOf(c.ring, at(i, o), at(i + 1, o)).map((t) => [...t, ...t, c.plain]);
      });
      if (holed || cut.length) {
        const lo=sf[i], hi=sf[i+1];
        const sample=(q,t)=>{
          const left=v(q,i), right=v(q,i+1);
          for (const j of [0,2,5,7,9]) left[j]+=t*(right[j]-left[j]);
          return left;
        };
        // (a row further back is longer or shorter where the stand's end is slanted or the line bends: each edge of the band by its own length)
        const tx=(pts[i+1][0]-pts[i][0])/(hi-lo), tz=(pts[i+1][1]-pts[i][1])/(hi-lo), sl0=N[i][0]*tx+N[i][1]*tz, sl1=N[i+1][0]*tx+N[i+1][1]*tz;
        const T=(u,o)=>{ const p=sl0*reach(i,o), q=sl1*reach(i+1,o); return Math.max(0,Math.min(1,(u-lo-p)/(hi+q-lo-p))); }, hole=(u,w,plain)=>[T(u-w,a.o),T(u+w,a.o),T(u-w,b.o),T(u+w,b.o),plain];
        // (the benches run to a stair's cheek walls, with nobody on the last place: a shoulder in the wall)
        const beside=(u,hw)=>rowIndex<0?[]:[u-hw-0.275,u+hw+0.275].map((c)=>hole(c,0.275,'spare')).filter((c)=>c[1]>c[0]||c[3]>c[2]);
        // (a raking mouth's walls run square to the line at its own point, whichever way the spans beside it lean: the rows are cut to the walls)
        const between=(m,w,to,kind)=>{ const n=N[m.k], l=Math.hypot(n[0],n[1]), t=[n[1]/l,-n[0]/l], f=(o,c)=>{ const [A,B]=[at(i,o),at(i+1,o)].map((q)=>(q[0]-pts[m.k][0])*t[0]+(q[1]-pts[m.k][1])*t[1]); return Math.max(0,Math.min(1,(c-A)/(B-A))); }; return [f(a.o,w),f(a.o,to),f(b.o,w),f(b.o,to),kind]; }, some=(c)=>c[1]>c[0]||c[3]>c[2];
        if (holed) {
          if (vom.rake) { for (const m of mouthU) if (rowIndex >= m.row && rowIndex < m.row+m.rows && Math.abs((lo+hi)/2-m.u) < 14) { const w=m.hw+0.1; cut.push(...[between(m,-w,w,false),between(m,-w-0.36,-w,'spare'),between(m,w,w+0.36,'spare')].filter(some)); } }
          else if (mouthU) { for (const m of mouthU) if (rowIndex >= (m.tunnel ? -1 : m.row) && rowIndex < m.row+m.rows) {
            // (a mouth near a bend: its walls stand square to its own span, so the span beside it is cut only where they reach over the bend)
            let k=0; while (k<n-2 && sf[k+1]<m.u) k++;
            if (k===i) cut.push(...[hole(m.u,m.hw,false)].filter(some), ...beside(m.u,m.hw));
            else if (Math.abs(k-i)===1) {
              const l=sf[k+1]-sf[k], t=[(pts[k+1][0]-pts[k][0])/l,(pts[k+1][1]-pts[k][1])/l], c=m.u-sf[k], on=(o)=>[at(i,o),at(i+1,o)].map((q)=>(q[0]-pts[k][0])*t[0]+(q[1]-pts[k][1])*t[1]);
              const over=(w,to,kind)=>{ const q=[a.o,b.o].flatMap((o)=>{ const [A,B]=on(o); return [w,to].map((s)=>Math.max(0,Math.min(1,(c+s-A)/(B-A)))); }); return [...q,kind]; };
              cut.push(...[over(-m.hw,m.hw,false),...(rowIndex<0?[]:[over(-m.hw-0.55,-m.hw,'spare'),over(m.hw,m.hw+0.55,'spare')])].filter(some));
            }
          } }
          else for (let u=Math.ceil((lo+1.75)/vom.every)*vom.every; u<hi-1.75; u+=vom.every) cut.push(hole(u,1.51,false), ...beside(u,1.51));
        }
        const band=(p,q)=>{ if (Math.max(q[0]-p[0],q[1]-p[1])*(hi-lo)>0.01) quad(sample(a,p[0]),sample(a,q[0]),sample(b,p[1]),sample(b,q[1])); };
        cut.sort((p,q)=>p[0]+p[2]-q[0]-q[2]);
        let from=[0,0];
        for (const [a0,a1,b0,b1,plain] of cut) {
          band(from,[Math.max(from[0],a0),Math.max(from[1],b0)]);
          if (plain) { bare=plain===true; spare=!bare; band([Math.max(from[0],a0),Math.max(from[1],b0)],[a1,b1]); bare=spare=false; }
          from=[Math.max(from[0],a1),Math.max(from[1],b1)];
        }
        band(from,[1,1]);
      } else quad(v(a, i), v(a, i + 1), v(b, i), v(b, i + 1));
    }
    lie = [0, 0, 0, 0];
    if (deck) {
      // the underside: from the foot of the fascia up to the back, facing down
      const f0 = at(i, 0), f1 = at(i + 1, 0), b0 = at(i, pr.depth), b1 = at(i + 1, pr.depth);
      const lk = [BACK.wall, bay, 6];   // (the slab's underside: concrete, not the dark panels of a back)
      quad([f1[0], yFascia, f1[1], 0, 0, sf[i + 1], lk], [f0[0], yFascia, f0[1], 0, 0, sf[i], lk], [b1[0], ySoffit, b1[1], 5.5, 0, sf[i + 1], lk], [b0[0], ySoffit, b0[1], 5.5, 0, sf[i], lk]);
    }
  }
  // where two spans differ in depth (rows stopped by the rim), and at the two ends: a face across
  const endLook = spec.endBack ?? (back === BACK.arcade || back === BACK.bank ? BACK.wall : back);
  const face = (i, pr, gb, from = 0) => {
    const gone = (spec.cuts || []).filter((c) => !c.plain), stop = gone.length ? pr.P.findIndex((q) => { const [x, z] = at(i, q.o); return q.o > 0 && gone.some((c) => inRing(c.ring, x, z)); }) : -1;
    const P = stop < 0 ? pr.P : [...pr.P.slice(0, stop), { o: pr.P[stop - 1].o, y: null }];
    if (P[P.length - 1].o <= from) return;
    const ring = P.filter((q) => q.o >= from - 1e-6).map((q, k, arr) => ({ o: q.o, y: q.y === null ? (k === arr.length - 1 ? gb : gFront[i]) : q.y }));
    if (from > 0) ring.unshift({ o: from, y: gb });
    const lo = Math.min(gFront[i], gb);
    const tris = THREE.ShapeUtils.triangulateShape(ring.map((q) => new THREE.Vector2(q.o, q.y)), []);
    for (const t of tris) for (const order of [t, [t[0], t[2], t[1]]])
      for (const j of order) { const q = ring[j]; const [x, z] = at(i, q.o); push(x, q.y, z, q.y - lo, 0, q.o - pr.depth / 2, [endLook, Math.max(3, bay), pr.rim - lo]); }
  };
  face(0, spanInfo[0].pr, deck ? ySoffit : spanInfo[0].gB[0]);
  face(n - 1, spanInfo[n - 2].pr, deck ? ySoffit : spanInfo[n - 2].gB[1]);
  for (let i = 1; i < n - 1; i++) {
    const A = spanInfo[i - 1], B = spanInfo[i];
    if (A.pr === B.pr) continue;
    const deep = A.pr.depth > B.pr.depth ? A : B, shallow = deep === A ? B : A;
    face(i, deep.pr, deep === A ? A.gB[1] : B.gB[0], shallow.pr.depth - 0.31);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('aRow', new THREE.Float32BufferAttribute(row, 2));
  g.setAttribute('aAlong', new THREE.Float32BufferAttribute(along, 1));
  g.setAttribute('aLook', new THREE.Float32BufferAttribute(look, 4));
  g.setAttribute('aPlan', new THREE.Float32BufferAttribute(plan, 4));
  g.setAttribute('aKnot', new THREE.Float32BufferAttribute(knot, 2));
  g.setAttribute('aProf', new THREE.Float32BufferAttribute(prof, 4));
  g.computeVertexNormals();
  const backLine = [];
  for (let i = 0; i < n; i++) { const d = spanInfo[Math.min(i, n - 2)].pr.depth; backLine.push(at(i, d)); }
  const outline = [...pts.map((p) => [p[0], p[1]]), ...backLine.slice().reverse()];
  // (the line of the steps' edges, [out, y]: what a wall that climbs beside them follows)
  const nose = full.P.filter((q) => q.kind === 'wall' || q.kind === 'riser' || q.kind === 'walk' || (q.kind === 'riserPlain' && q.row !== undefined)).map((q) => [q.o, q.y]);
  return { geo: g, nose, reach, top: full.top, rim: full.rim, depth: full.depth, outline, backLine, pts, sf, normals: N, mouths: mouthU, aisles: aisleS ? aisleS.map((a) => a - zero + (vom?.offset ?? 0)) : null };
}

// The steps and rails of the aisles on a line that bends: each aisle's flight runs square to the line at its own place, all in one mesh
function bentSteps(st, s) {
  const geos = []; let mesh = null;
  for (const u of st.aisles || []) {
    const i = st.sf.reduce((b, v, k) => (Math.abs(v - u) < Math.abs(st.sf[b] - u) ? k : b), 0), [px, pz] = st.pts[i], [nx, nz] = st.normals[i], k = Math.hypot(nx, nz);
    const to = (x, z) => [px + nz / k * x + nx / k * z, pz - nx / k * x + nz / k * z];
    const m = aisleSteps({ ...s, tread: s.tread * k, walks: s.walks?.map((w) => ({ ...w, w: w.w * k })), aisleX: [0], cutAt: s.cuts && ((x, z) => s.cuts.some((c) => inRing(c.ring, ...to(x, z)))),
      mouthX: st.mouths?.map((q) => ({ x: q.u - u, row: q.row, rows: q.rows, w: q.w })) });
    if (!m.geometry.attributes.position.count) continue;
    m.geometry.applyMatrix4(new THREE.Matrix4().makeRotationY(Math.atan2(nx, nz)).setPosition(px, 0, pz)); geos.push(m.geometry); mesh ??= m;
  }
  if (!mesh) return null;
  const g = new THREE.BufferGeometry(), index = []; let n = 0;
  for (const q of geos) { for (let i = 0; i < q.index.count; i++) index.push(q.index.getX(i) + n); n += q.attributes.position.count; }
  for (const name of Object.keys(geos[0].attributes)) {
    const a = geos[0].attributes[name], all = new a.array.constructor(n * a.itemSize); let o = 0;
    for (const q of geos) { all.set(q.attributes[name].array, o); o += q.attributes[name].array.length; }
    g.setAttribute(name, new THREE.BufferAttribute(all, a.itemSize, a.normalized));
  }
  g.setIndex(index); mesh.geometry = g; return mesh;
}

// how far a point lies behind a straight front row
const behind = (pts) => { const [a, b] = [pts[0], pts.at(-1)], dx = b[0] - a[0], dz = b[1] - a[1], l = Math.hypot(dx, dz); return (x, z) => Math.abs((x - a[0]) * dz - (z - a[1]) * dx) / l; };

// a box swept along a line (a press box on a stand's rim, a wall, a fence): from `o0` to `o1`
// out from the line, from y0 to y1
export function sweepBox(pts, centre, o0, o1, y0, y1, { look = BACK.pressbox, bay = 3, seat = SEAT.concrete, floor = false } = {}) {
  pts = orient(pts, centre);
  const N = offsets(pts, centre), n = pts.length;
  const s = [0]; for (let i = 1; i < n; i++) s.push(s[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
  const at = (i, o) => [pts[i][0] + N[i][0] * o, pts[i][1] + N[i][1] * o];
  const H = y1 - y0;
  const pos = [], row = [], along = [], lookA = [], plan = [];
  const push = (x, y, z, r0, r1, al, lk) => { pos.push(x, y, z); row.push(r0, r1); along.push(al); lookA.push(seat, lk, bay, H); plan.push(0, 0, 0, 0); };
  const quad = (A, B, C, D) => { for (const v of [A, C, B, B, C, D]) push(...v); };
  for (let i = 0; i < n - 1; i++) {
    for (const [o, flip] of [[o0, false], [o1, true]]) {
      const a = at(i, o), b = at(i + 1, o);
      const A = [a[0], y0, a[1], 0, 0, s[i], look], B = [b[0], y0, b[1], 0, 0, s[i + 1], look], C = [a[0], y1, a[1], H, 0, s[i], look], D = [b[0], y1, b[1], H, 0, s[i + 1], look];
      if (flip) quad(B, A, D, C); else quad(A, B, C, D);
    }
    // the roof
    const a0 = at(i, o0), b0 = at(i + 1, o0), a1 = at(i, o1), b1 = at(i + 1, o1);
    quad([a0[0], y1, a0[1], 0, 0.45, s[i], 0], [b0[0], y1, b0[1], 0, 0.45, s[i + 1], 0], [a1[0], y1, a1[1], 0, 0.45, s[i], 0], [b1[0], y1, b1[1], 0, 0.45, s[i + 1], 0]);
    // and the floor, seen from below where the box hangs over (a cantilever)
    if (floor) quad([b0[0], y0, b0[1], 0, 0.45, s[i + 1], 0], [a0[0], y0, a0[1], 0, 0.45, s[i], 0], [b1[0], y0, b1[1], 0, 0.45, s[i + 1], 0], [a1[0], y0, a1[1], 0, 0.45, s[i], 0]);
  }
  for (const i of [0, n - 1]) {
    const a = at(i, o0), b = at(i, o1), w = o1 - o0;
    const A = [a[0], y0, a[1], 0, 0, 0, look], B = [b[0], y0, b[1], 0, 0, w, look], C = [a[0], y1, a[1], H, 0, 0, look], D = [b[0], y1, b[1], H, 0, w, look];
    quad(A, B, C, D); quad(B, A, D, C);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('aRow', new THREE.Float32BufferAttribute(row, 2));
  g.setAttribute('aAlong', new THREE.Float32BufferAttribute(along, 1));
  g.setAttribute('aLook', new THREE.Float32BufferAttribute(lookA, 4));
  g.setAttribute('aPlan', new THREE.Float32BufferAttribute(plan, 4));
  g.computeVertexNormals();
  return g;
}

// a flat band between two closed lines (the running track): triangles on the level
export function ringBand(outer, inner, y) {
  const shape = new THREE.Shape(outer.map(([x, z]) => new THREE.Vector2(x, z)));
  if (inner) shape.holes.push(new THREE.Path(inner.map(([x, z]) => new THREE.Vector2(x, z))));
  const g = new THREE.ShapeGeometry(shape);
  // ShapeGeometry lies in x/y: turn it onto the ground (x, z), facing up
  const p = g.attributes.position;
  for (let i = 0; i < p.count; i++) { const zz = p.getY(i); p.setXYZ(i, p.getX(i), y, zz); }
  const idx = g.index.array;
  for (let i = 0; i < idx.length; i += 3) { const t = idx[i + 1]; idx[i + 1] = idx[i + 2]; idx[i + 2] = t; }
  g.computeVertexNormals();
  return g;
}

// an oval: two straights and two half circles (a running track), about the long axis north-south
export function oval(cx, cz, halfStraight, r, step = 6) {
  const pts = [];
  for (let a = -90; a <= 90; a += step) { const t = a * Math.PI / 180; pts.push([cx + Math.sin(t) * r, cz - halfStraight - Math.cos(t) * r]); }
  for (let a = 90; a <= 270; a += step) { const t = a * Math.PI / 180; pts.push([cx + Math.sin(t) * r, cz + halfStraight - Math.cos(t) * r]); }
  return pts;
}

// The lanes of 1971-85, read on the photograph of October 1985 through its camera: 1.07 m (42 inches) wide, five lines round the oval, which on the
// west straight keep 1.62 m off the inner edge and are six; there they run on north past the curve as the start of the sprints, dashed where they
// cross the oval's own. at: the place in the world, q: metres from the inner line and along, over: 2 on the paving that is no part of the ring
const LANES85 = `float g = 1.62 * smoothstep(-41.0, -27.0, at.y) * (1.0 - smoothstep(72.0, 86.0, at.y)) * step(at.x, 181.4), L = (q.x - g) / 1.07;
        m = line(L, 0.047, fwidth(q.x) / 1.07) * step(0.5, L) * step(L, 5.5) * step(over, 1.5);
        float S = (147.78 - at.x) / 1.07, da = mix(step(fract(at.y / 0.91), 0.66), 0.66, smoothstep(0.2, 0.6, fwidth(at.y) / 0.91)), crossing = step(at.y, -27.0) * step(L, 5.0) * step(over, 1.5);
        m = max(m, line(S, 0.047, fwidth(at.x) / 1.07) * step(0.5, S) * step(S, 6.5) * step(at.y, 72.0) * step(at.x, 149.5) * mix(1.0, da, crossing));
        m *= 0.45 + 0.45 * smoothstep(0.30, 0.52, n3);`;

// a running track given by its inner and outer edges (closed lines of the same make): the line a share
// `t` of the way from the inner edge (0) to the outer (1)
export function trackRing(p, t, step = 2) {
  const a = linePoints(p.inner, step), b = linePoints(p.outer, step), n = a.length, ring = [...b, b[0]];
  return a.map((q, i) => {                                         // (square out from the inner edge as far as the outer)
    const r = a[(i + n - 1) % n], s = a[(i + 1) % n], l = Math.hypot(s[0] - r[0], s[1] - r[1]) || 1, u = [(s[1] - r[1]) / l, (r[0] - s[0]) / l], w = Math.min(12, rayToLine(q, u, ring));
    return [q[0] + u[0] * w * t, q[1] + u[1] * w * t];
  });
}

// a floodlight tower: a steel lattice mast (drawn as four legs and rings) with a bank of lamps
export function lightTower(h, { bankW = 4.5, bankH = 2.6, mat, lampMat }) {
  const g = new THREE.Group();
  const legGeo = new THREE.CylinderGeometry(0.09, 0.12, h, 5);
  for (const [dx, dz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) {
    const leg = new THREE.Mesh(legGeo, mat);
    leg.position.set(dx * 0.75, h / 2, dz * 0.75);
    leg.rotation.z = -dx * 0.012; leg.rotation.x = dz * 0.012;
    g.add(leg);
  }
  const ringGeo = new THREE.BoxGeometry(1.7, 0.08, 1.7);
  for (let y = 3; y < h; y += 3.2) { const r = new THREE.Mesh(ringGeo, mat); r.position.y = y; g.add(r); }
  const bank = new THREE.Mesh(new THREE.BoxGeometry(bankW, bankH, 0.5), lampMat);
  bank.position.y = h + bankH / 2 - 0.4;
  g.add(bank);
  g.userData.bank = bank;
  return g;
}

// ------------------------------------------------------------ Grant Field --
// the part of a line between two values of x, cut at them
function clipX(pts, x0, x1) {
  const out = [], inside = (x) => x >= x0 && x <= x1;
  pts.forEach((p, i) => { if (i && inside(p[0]) !== inside(pts[i - 1][0])) { const q = pts[i - 1], X = (p[0] > x1 || q[0] > x1) ? x1 : x0, k = (X - q[0]) / (p[0] - q[0]); out.push([X, q[1] + (p[1] - q[1]) * k]); } if (inside(p[0])) out.push(p); });
  return out;
}
// The pieces of 1912-46 and the North Avenue front that are neither a stand nor a wall (early.js, northAvenue.js): what to put up, or null
function earlyPiece(p, { ox, oz, c, stands, land }) {
  const S = stands[p.on];
  if (p.kind === 'cornerstair') return [cornerStair(ox, oz)];
  if (p.kind === 'gangway') return [gangway(ox, oz)];
  if (p.kind === 'goals') return [goals(p.x - ox, p.z.map((z) => z - oz), p.neck)];
  if (p.kind === 'barrier') return p.lines.map((l) => barrier(l.map(([x, z]) => [x - ox, z - oz]), p.level === undefined ? land : () => p.level, p));
  if (p.kind === 'gridboard') { const o = gridBoard(p.w, p.h, p.top, p.dark); o.position.set(p.at[0] - ox, 0, p.at[1] - oz); return [o]; }
  if (p.kind === 'westfront') return [westFront(ox, oz, land, p.look)];
  if (p.kind === 'rimrooms') return [rimRooms(ox, oz, p)];
  if (p.kind === 'framegym') return [frameGym(p.ring[0] - ox, p.ring[1] - oz, p.ring[2] - ox, p.ring[3] - oz, land)];
  if (p.kind === 'westend') return [westEnd(ox, oz, land, {})];
  if (p.kind === 'pavefence') return [pavementFence(ox, oz, land)];
  if (p.kind === 'frontrain') return [northRain(ox, oz)];
  if (p.kind === 'frontname') return [frontName(ox, oz)];
  if (p.kind === 'southwall') return [southWall(S, c, p.x[0] - ox, p.x[1] - ox, S.top + 0.45, p.top, p.rakes.map((x) => x - ox))];
  if (p.kind === 'roof' && p.timber) return [timberRoof({ ...p.timber, x0: p.timber.x0 - ox, x1: p.timber.x1 - ox, z0: p.timber.z0 - oz, z1: p.timber.z1 - oz, post: { x: p.timber.post.x - ox, y: p.timber.post.y } })];
  if (p.kind === 'hut' && (p.hip || p.gable || p.radio)) {
    const o = p.radio ? radioBox(p.len, p.h, p.w, p.radio) : p.hip ? hipHut(p.len, p.h, p.w) : gableBox(p.len, p.w, p.h, p.ridge), x = p.at[0] - ox;
    o.position.set(x, p.y0, p.at[1] - oz); o.rotation.y = x < c[0] ? Math.PI / 2 : -Math.PI / 2; return [o];
  }
  return null;
}

// Build every dated piece of the stadium (data/stadium.js) round the field. `add(obj, from, to,
// grow)` puts an object on the clock (landmarks.js); `terrain.heightAt` gives the ground.
// Returns { outlines, lit }: outlines for the plan ([{ ring, hole, from, to, kind, id }]), and the
// lamps' materials (lit at night).
const FRONTS = { edge, yards, southBank, yardNW, fanStair, gateOld, wardlaw, anclien, northDeck, portal, obelisk, fanning, cornerNE, rimBox, names: (ox, oz, _, o) => namesBand(ox, oz, o), signs: sectionSigns, field: (ox, oz, _, o) => fieldside(ox, oz, o), techwoodNames };
export function buildGrantField({ data, terrain, frame, origin, add, seats }) {
  const [ox, gy, oz] = origin;
  CROWD.uField.value = gy;
  const rel = (p) => [p[0] - ox, p[1] - oz];
  const centre = rel(data.centre);
  // the ground a piece stands on: that of 2002 on round what was built then, the lower of the two where it stood on both
  const groundOf = (p) => (x, z) => {
    const T = todayFrom(z + oz), h = p.y >= T ? Infinity : terrain.heightAt(x + ox, z + oz);
    return (p.y >= T || (p.g ?? 99999) > T ? Math.min(h, terrain.heightAt(x + ox, z + oz, 0, NOW)) : h) - gy;
  };
  const outlines = [];
  const stands = {};
  // A piece from before the county graded the field (1913) stands on the
  // hillside as it then was, not on the level of the field since: the highest ground along its
  // line in its own year (its feet go down to the rest). Until 9 December 2026 the stands of the
  // map of 1911 were set on today's level, and three of the four were under the slope, a roof
  // showing above it.
  const graded = data.first?.g ?? 1913;
  const liftOf = (p) => {
    const q = p.on ? data.pieces.find((o) => o.id === p.on) || p : p;
    if (!(q.y < graded) || !q.line) return 0;
    return Math.max(...linePoints(q.line).map(([x, z]) => terrain.heightAt(x, z, 0, q.y))) - gy;
  };
  const hold = (obj, p, grow = 0.85) => { const g = new THREE.Group(); g.name = p.id; g.add(obj); g.position.y = liftOf(p); frame.add(g); add(g, p.y, p.g ?? 99999, grow); return g; };
  // (a piece of an earlier year costs a phone nothing until that year is shown: its geometry is
  // made when the year bar first reaches it (landmarks.js calls userData.wake on showing it).
  // All the stands of 1911-1967 together are 2 MB of vertices, and there will be many such pieces)
  const asleep = (make, material, p) => { const m = new THREE.Mesh(EMPTY, material); const g = hold(m, p); g.userData.wake = () => { m.geometry = make(); }; return g; };
  const note = (ring, p, kind, extra = {}) => outlines.push({ ring: ring.map(([x, z]) => [x + ox, z + oz]), from: p.y, to: p.g ?? 99999, kind, id: p.id, ...extra });
  const concrete = new THREE.MeshStandardMaterial({ color: 0xb4b0a6, roughness: 0.9 });
  const steel = new THREE.MeshStandardMaterial({ color: 0x6f7376, roughness: 0.6, metalness: 0.4 });
  const timber = new THREE.MeshStandardMaterial({ color: 0x6b5b47, roughness: 0.95 });
  const white = new THREE.MeshStandardMaterial({ color: 0xd8d8d2, roughness: 0.6, metalness: 0.2 }); finish(white, false, 0.2, false);
  const painted = finish(new THREE.MeshStandardMaterial({ color: 0xdedbd2, roughness: 0.72 }), false, 0.3, false);   // (white paint, some years old)
  finish(concrete); finish(steel, false, 0.25, false); finish(timber, false, 0.3, 'sawn');
  const roofing = { tar: new THREE.MeshStandardMaterial({ color: 0x3d3b39, roughness: 0.95, side: THREE.DoubleSide }), white: new THREE.MeshStandardMaterial({ color: 0xd9d6cc, roughness: 0.8, side: THREE.DoubleSide }) };
  const lamps = new THREE.MeshStandardMaterial({ color: 0xd9dde0, roughness: 0.4, metalness: 0.4, emissive: 0xfff2cc, emissiveIntensity: 0 });
  const paved = new THREE.MeshStandardMaterial({ color: 0xa9a59b, roughness: 0.95, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 }); finish(paved, false, 0.34, false);
  // (cinders: near black in 1952, a dark grey in the colour photograph of 1961 and in 1964, as pale as the grass in 1957 alone)
  const flat = (color) => new THREE.MeshStandardMaterial({ color, roughness: 1, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 });
  const cinder = loose(flat(0x5e564d)), kerb = finish(new THREE.MeshStandardMaterial({ color: 0xd6d2c6, roughness: 0.85 }), false, 0.35, false);
  const turf = lawnOf(new THREE.MeshStandardMaterial({ color: 0x59653a, roughness: 1, side: THREE.DoubleSide }), { worn: 0.6 });
  const slabs = finish(new THREE.MeshStandardMaterial({ color: 0xa7a296, roughness: 0.93, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 }), true);
  const surfaced = loose(flat(0x4a4238), { rake: 0, worn: 0.6, damp: 0.7, marks: LANES85 });
  const mesh = netting(new THREE.MeshStandardMaterial({ color: 0x74766f, roughness: 0.7, side: THREE.DoubleSide }), { cell: 0.071, wire: 0.0035 }), post = new THREE.MeshStandardMaterial({ color: 0x3a3c3b, roughness: 0.75 });
  const lit = [lamps];
  // the point and the outward direction at a distance along a stand's front row (from its mark)
  const along = (S, sAt) => {
    const L = S.pts, sf = S.sf;
    let i = 0; while (i < L.length - 2 && sf[i + 1] < sAt) i++;
    const sl = Math.hypot(L[i + 1][0] - L[i][0], L[i + 1][1] - L[i][1]) || 1;
    const tx = (L[i + 1][0] - L[i][0]) / sl, tz = (L[i + 1][1] - L[i][1]) / sl;
    const d = sAt - sf[i];
    return { x: L[i][0] + tx * d, z: L[i][1] + tz * d, tx, tz, nx: -tz, nz: tx };    // (the stand is on the right)
  };
  // The legs that come down through a stand's rows (through: the deck's ids): where each stands the bench stops, and nobody sits
  const legsThrough = (p) => (p.through || []).flatMap((id) => {
    const d = data.pieces.find((o) => o.id === id), on = d.on ? data.pieces.find((o) => o.id === d.on) : d;
    const row = orient(linePoints(on.line).map(rel), on.centre ? rel(on.centre) : centre), pts = d.on ? clipLine(row, d.from ?? 0, d.to ?? 1) : row, [a, b] = [pts[0], pts.at(-1)];
    const len = Math.hypot(b[0] - a[0], b[1] - a[1]), tx = (b[0] - a[0]) / len, tz = (b[1] - a[1]) / len, m = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
    const pr = d.on ? null : profile(d), feet = d.on ? mid.piers47(len).map(([x, z, w, h]) => [x, z + d.o0, w, h]) : deckFeet(d, len, pr.depth, pr.top);
    return feet.map(([x, z, w, h]) => ({ plain: true, y: d.y, g: d.g,
      ring: [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([i, j]) => { const u = x + i * (w / 2 + 0.22), o = z + j * (h / 2 + 0.2); return [m[0] + tx * u - tz * o, m[1] + tz * u + tx * o]; }) }));
  });
  for (const p of data.pieces) {
    const c = p.centre ? rel(p.centre) : centre, groundAt = groundOf(p);
    const old = earlyPiece(p, { ox, oz, c, stands, land: (x, z) => terrain.heightAt(x + ox, z + oz, 0, p.y) - gy });
    if (old) for (const o of old) hold(o, p);
    else if (p.kind === 'original') {
      const west = originalWest(p.rows,p.id === 'westRemnant',p.paint,p.benches), L13 = data.pieces.find((o) => o.id === 'west13').line;
      west.rotation.y = -Math.PI/2;
      west.position.set(L13[0][0]-ox,0,(L13[0][1]+L13[1][1])/2-oz);
      hold(west,p);
    } else if (p.kind === 'speaker') {
      const bank = southPA();
      bank.position.set(177.75-ox,groundAt(177.75-ox,136.6-oz)+8.5,136.6-oz);
      hold(bank,p);
    } else if (p.kind === 'stand') {
      const pts = linePoints(p.line).map(rel);
      const spec = { ...p, rim: p.rim ? linePoints(p.rim).map(rel) : null, fit: p.fit && { ...p.fit, within: p.fit.within.map((x) => x - ox) }, under: p.under && { ...p.under, x: p.under.x.map((x) => x - ox) }, mark: p.mark ? rel(p.mark) : null, aisles: p.aisles ? p.aisles.map(rel) : null, cuts: p.cuts?.map((q) => ({ ...q, ring: q.ring.map(rel) })), voms: p.voms?.at ? { ...p.voms, at: p.voms.at.map((q) => [...rel(q), q[2]]) } : p.voms };
      const up = liftOf(p), gAt = up ? (x, z) => terrain.heightAt(x + ox, z + oz, 0, p.y) - gy - up : groundAt;
      const st = sweepStand(pts, c, gAt, spec);
      st.geo.dispose(); st.geo = null;
      stands[p.id] = { ...st, p };
      // (a cut may have years of its own, those of what stands there: the rows are made anew for each stretch of years between)
      const dated = [...(spec.cuts || []), ...legsThrough(p)], T0 = p.y, T1 = p.g ?? 99999;
      const turns = [...new Set([T0, T1, ...dated.flatMap((q) => [q.y ?? T0, q.g ?? T1])])].filter((y) => y >= T0 && y <= T1).sort((a, b) => a - b);
      for (let i = 0; i < turns.length - 1; i++) {
        const live = dated.filter((q) => (q.y ?? T0) <= turns[i] && (q.g ?? T1) >= turns[i + 1]);
        asleep(() => sweepStand(pts, c, gAt, { ...spec, cuts: live }).geo, seats, turns.length === 2 ? p : { ...p, y: turns[i], g: turns[i + 1] });
      }
      // the walls that climb with the rows at a stand's ends, each named by the end of its front row
      for (const e of p.rakes || []) {
        const i = Math.hypot(st.pts[0][0] + ox - e.at[0], st.pts[0][1] + oz - e.at[1]) < 1 ? 0 : st.pts.length - 1, [a, n, b] = [st.pts[i], st.normals[i], st.pts[i ? i - 1 : 1]];
        const l = Math.hypot(a[0] - b[0], a[1] - b[1]), w = [(a[0] - b[0]) / l * 0.1, (a[1] - b[1]) / l * 0.1], q = [a[0] + w[0], a[1] + w[1]];   // (half its thickness past the last seat)
        const geo = edgeWall(st.nose, [q, [q[0] + n[0] * st.depth, q[1] + n[1] * st.depth]], behind([a, b]), e);
        for (const [y, g, m] of [[p.y, e.paint ?? 99999, concrete], [e.paint ?? 99999, 99999, painted]]) { const y0 = Math.max(y, p.y), y1 = Math.min(g, T1); if (y1 > y0) hold(named(new THREE.Mesh(geo, m), 'End wall'), { ...p, y: y0, g: y1 }); }
      }
      note(st.outline, p, p.deck ? 'deck' : 'stand');
      const S = stands[p.id];
      const tread = p.tread ?? 0.76, riser = p.riser ?? 0.4;
      const geos = [];
      const wells = [];
      mouthParts(S, p, geos, wells);
      if (wells.length) hold(named(new THREE.Mesh(mergeBoxes(wells), wellDark), 'Stair wells'), p);
      // (their low walls are white on the photographs: the west's from 2007, the east deck's from 2016)
      if (geos.length) {
        const paint = /^west/.test(p.id) ? 2007 : /^east62/.test(p.id) ? 2016 : Infinity, to = p.g ?? 99999, geo = mergeBoxes(geos);
        if (p.y < paint) hold(named(new THREE.Mesh(geo, concrete), 'Stair mouths'), { ...p, g: Math.min(to, paint) });
        if (to > paint) hold(named(new THREE.Mesh(geo, painted), 'Stair mouths'), { ...p, y: Math.max(p.y, paint) });
      }
      const land = groundAt;
      if (p.arcade) {
        // (a lawn outside the curve, level with the arches' feet and falling to the streets: the elevation model, 8 m between
        // its points, has the field's level ground run out under it. The arches' crowns are 3.4 m over the ground: 14 November 1925)
        const lawn = p.arcade.lawn, foot = lawn && st.rim - p.arcade.under - lawn;
        const runs = p.arcade.gap ? [clipX(st.backLine, -Infinity, p.arcade.gap[0] - ox), clipX(st.backLine, p.arcade.gap[1] - ox, Infinity)] : [st.backLine];
        for (const run of runs) hold(streetArcade(run, c, lawn ? (x, z) => Math.max(foot, land(x, z)) : land, st.rim, { ...p.arcade, tall: p.arcade.tall && p.arcade.tall - ox }), { ...p, g: p.arcade.g ?? p.g });
        if (lawn) for (const run of runs) { const m = new THREE.Mesh(lawnOutside(run, c, land, foot, [[1, 0, 249 - ox], [-1, 0, ox - 113], [0, 1, 134 - oz], [1, 0.22, 272.6 - ox - 0.22 * oz], [1, 0.4, 294.2 - ox - 0.4 * oz]]), turf); m.receiveShadow = true; hold(m, p, 0.3); }
      }
      if (p.back47) {
        // (its walk, louvres and columns: the wall drawn at the stand's back is the dark behind them)
        const [e0, e1] = [st.backLine[0], st.backLine.at(-1)], along47 = [e0, e1].sort((q, r) => q[1] - r[1]);
        hold(openBack(along47[0], along47[1], c, land, st.top, p.back47), p);
      }
      if (p.deck && !(p.frame?.own && p.frame.rail === false && !p.voms) && S.sf.at(-1) - S.sf[0] > 3) {
        const len = S.sf.at(-1) - S.sf[0], q = along(S,(S.sf[0] + S.sf.at(-1)) / 2);   // (the middle, wherever the aisles are counted from)
        const truss = deckFrame(p,len,S.depth,S.top);
        truss.rotation.y = Math.atan2(q.nx,q.nz);
        truss.position.set(q.x,0,q.z);
        hold(truss,p);
      }
    } else if (p.kind === 'box') {
      // a press box (or any long box) on a stand: between two fractions of its length, at its rim
      const S = stands[p.on];
      if (!S) continue;
      const y0 = p.y0 ?? S.top + (p.up ?? 0), o0 = p.o0 ?? S.depth - p.w;
      const line = clipLine(S.pts, p.from ?? 0, p.to ?? 1);
      // (the line's two ends: a stand's line has a point at every measured aisle and mouth)
      const L0 = line[0], L1 = line[line.length-1];
      const q = { ...along(S,0), x: (L0[0]+L1[0])/2, z: (L0[1]+L1[1])/2 };
      const gallery = (p.make ? mid[p.make] : p.open ? openGallery : p.style === 'slung' ? slungBox : p.style === 'band' ? floorBand : pressLevel)(Math.hypot(L1[0]-L0[0],L1[1]-L0[1]),p.h,p.w,p.bay,p.out);
      gallery.position.set(q.x+q.nx*o0,y0,q.z+q.nz*o0);
      gallery.rotation.y = Math.atan2(q.nx,q.nz);
      // (the words on the box's lower band, read on the photographs of 1989 and 2007; whether they were there before is not known)
      if (p.style === 'slung' && p.y >= 1992) { const words = lettering('WELCOME TO BOBBY DODD STADIUM AT HISTORIC GRANT FIELD',Math.hypot(L1[0]-L0[0],L1[1]-L0[1])*0.58,0.52,'#3a3f4a'); words.position.set(0,p.h*0.14,-0.05); words.rotation.y = Math.PI; gallery.add(words); }
      hold(gallery,p);
    } else if (p.kind === 'roof') {
      // a cover over the back rows of a stand: a slab on posts (the timber cover of 1915)
      const S = stands[p.on];
      if (!S) continue;
      const tread = S.p.tread ?? 0.76, riser = S.p.riser ?? 0.4;
      const o0 = S.depth - p.w + (p.back ?? 0), y0 = S.top + (p.up ?? 3), o1 = o0 + p.w + (p.over ?? 0.4);
      const line = clipLine(S.pts, p.from ?? 0, p.to ?? 1);
      const g = sweepBox(line, rel(S.p.centre || data.centre), o0, o1, y0, y0 + (p.t ?? 0.3), { look: BACK.boards, floor: true });
      hold(new THREE.Mesh(g, roofing[p.tone || 'tar']), p);
      // the posts along its front edge, standing on the seats there
      const posts = [], yb = S.top - Math.min(S.top, Math.max(0, Math.floor((p.w - (p.back ?? 0) - 0.4) / tread)) * riser);
      const d = [0]; for (let i = 1; i < line.length; i++) d.push(d[i - 1] + Math.hypot(line[i][0] - line[i - 1][0], line[i][1] - line[i - 1][1]));
      const bays = Math.max(1, Math.round(d[d.length - 1] / (p.posts ?? 5)));
      const N = offsets(line, rel(S.p.centre || data.centre));
      for (let k = 0; k <= bays; k++) {
        const sAt = d[d.length - 1] * k / bays;
        let i = 1; while (i < d.length - 1 && d[i] < sAt) i++;
        const t = (sAt - d[i - 1]) / Math.max(1e-6, d[i] - d[i - 1]);
        const x = line[i - 1][0] + (line[i][0] - line[i - 1][0]) * t + N[i][0] * (o0 + 0.3), z = line[i - 1][1] + (line[i][1] - line[i - 1][1]) * t + N[i][1] * (o0 + 0.3);
        const b = new THREE.BoxGeometry(0.22, y0 - yb, 0.22); b.translate(x, (y0 + yb) / 2, z); posts.push(b);
      }
      hold(new THREE.Mesh(mergeBoxes(posts), p.paint === 'white' ? white : timber), p);
    } else if (p.kind === 'hut' || p.kind === 'board') {
      // a press hut or a scoreboard at a point on a stand's rim, facing the field
      const S = stands[p.on], [x, z] = rel(p.at);
      const o = p.kind === 'hut' ? pressHut(p.len, p.h, p.w, p.paint === 'white' ? 0xe6e2d6 : undefined) : scoreboard(p.style, p.w, p.h, p.up);
      o.position.set(x, (p.y0 ?? S.top) + p.up, z);
      o.rotation.y = p.kind === 'hut' ? (x < centre[0] ? Math.PI / 2 : -Math.PI / 2) : p.north ? 0 : Math.PI;
      hold(o, p);
    } else if (p.kind === 'mid') {
      // (the outside of 1939-85: midcentury.js; a board stands at `at`, facing the field)
      const o = mid[p.make]({ p, ox, oz, ground: (x, z) => groundAt(x - ox, z - oz), S: stands[p.on], ring: p.inner && trackRing(p, -0.12, 3) });
      if (p.at && p.up !== undefined) { o.position.x = p.at[0] - ox; o.position.z = p.at[1] - oz; o.rotation.y = p.north ? 0 : Math.PI; }
      hold(o, p);
    } else if (p.kind === 'techwood') {
      hold(techwoodFront(ox, oz, groundAt, p.look), p);
    } else if (p.kind === 'callaway') {
      hold(callaway(ox, oz, groundAt), p, 0.3);
    } else if (p.kind === 'front') {
      // (the outsides since 1988, fronts.js)
      hold(FRONTS[p.what](ox, oz, groundAt, p.look), p);
    } else if (p.kind === 'festival') {
      hold(festival(p.at.map(rel), groundAt), p);
    } else if (p.kind === 'signs') {
      // boards: [text, x, z, height over the field, w, h, facing (degrees), vertical]
      const g = new THREE.Group();
      for (const [t, x, z, y, w, h, face, v] of p.at) { const b = board(t, w, h, v); b.position.set(x - ox, y ?? groundAt(x - ox, z - oz) + 4.45, z - oz); b.rotation.y = face * Math.PI / 180; g.add(b); }
      hold(g, p);
    } else if (p.kind === 'flagpole') {
      const g = new THREE.CylinderGeometry(0.06, 0.16, p.h, 8); g.translate(p.at[0] - ox, p.h / 2, p.at[1] - oz);
      hold(new THREE.Mesh(g, painted), p);
    } else if (p.kind === 'fence') {
      // round the inside of the track, as far as the north stand
      const line = trackRing(p, -0.12, 5).map(rel).filter(([, z]) => z + oz > -38.5);
      const k = line.reduce((b, q, i) => (i && Math.hypot(q[0] - line[i - 1][0], q[1] - line[i - 1][1]) > b[1] && q[1] < line[i - 1][1] ? [i, 0] : b), [0, 0])[0];
      const run = [...line.slice(k), ...line.slice(0, k)], geos = [], wire = [], net = [];
      for (let i = 1; i < run.length; i++) {
        const [ax, az] = run[i - 1], [bx, bz] = run[i], L = Math.hypot(bx - ax, bz - az), a = Math.atan2(bx - ax, bz - az);
        if (Math.abs(az - bz) < 1 && L > 20) continue;                 // (the gap at the north stand)
        const bar = (h, t, list) => { const b = new THREE.BoxGeometry(t, h[1], L); b.rotateY(a); b.translate((ax + bx) / 2, h[0], (az + bz) / 2); list.push(b); };
        bar([p.h, 0.042], 0.042, geos); if (p.board) bar([0.42, 0.05], 0.3, wire); else { bar([0.06, 0.03], 0.03, geos); net.push([run[i - 1], run[i]]); }
        for (let j = 0, n = Math.max(1, Math.round(L / 3)); j < n; j++) { const b = new THREE.BoxGeometry(p.board ? 0.07 : 0.05, p.h, p.board ? 0.07 : 0.05); b.translate(ax + (bx - ax) * j / n, p.h / 2, az + (bz - az) * j / n); geos.push(b); }
      }
      hold(new THREE.Mesh(mergeBoxes(geos), p.dark ? post : steel), p);
      if (p.board) hold(new THREE.Mesh(mergeBoxes(wire), timber), p); else { const g = hold(new THREE.Mesh(netBand(net, 0.03, p.h + 0.02), mesh), p); g.traverse((o) => { o.castShadow = false; }); }
    } else if (p.kind === 'track') {
      const outer = trackRing(p, 1).map(rel), inner = trackRing(p, 0).map(rel);
      const m = new THREE.Mesh(loopBand(inner, outer, 0.03), p.lanes ? surfaced : cinder);
      if (p.kerb) { const k = new THREE.Mesh(loopKerb(trackRing(p, -p.kerb / 7).map(rel), inner, -0.1, 0.13), kerb); k.receiveShadow = true; m.add(k); }
      if (p.straight) {                                                        // (the straight's paving, past the curve as far as [x, z])
        const [x0, z0] = p.straight, side = trackRing(p, 1).filter(([x, z]) => x < 149.4 && z > z0 && z < -24).sort((a, b) => b[1] - a[1]), end = side[side.length - 1], poly = [[x0, -24], ...side, [end[0], z0], [x0, z0]];
        const q = new THREE.ShapeGeometry(new THREE.Shape(poly.map(([x, z]) => new THREE.Vector2(x, -z)))), at = q.getAttribute('position'), lie = new Float32Array(at.count * 3);
        for (let i = 0; i < at.count; i++) lie.set([149.4 - at.getX(i), -at.getY(i), 2], i * 3);
        q.setAttribute('aLie', new THREE.BufferAttribute(lie, 3)); q.rotateX(-Math.PI / 2); q.translate(-ox, 0.03, -oz);
        const s = new THREE.Mesh(q, surfaced); s.receiveShadow = true; m.add(s);
      }
      m.receiveShadow = true;
      const g = hold(m, p, 0.3); g.traverse((o) => { o.castShadow = false; });
      note(outer, p, 'track', { hole: inner.map(([x, z]) => [x + ox, z + oz]) });
    } else if (p.kind === 'lights') {
      for (const [x, z, h, base] of p.at) {
        const t = p.style === 'early' ? earlyBank(h,steel,lamps,concrete) : p.style === 'pylon' ? pylon(h, concrete, lamps) : p.style === 'gantry' ? gantry(h, p.paint === 'white' ? painted : white, lamps, p.lamps, p.led, p.bank)
          : p.style === 'trestle' ? (p.paint === 'white' ? rackFrame(painted, lamps, p.lamps) : trestle(h, steel, lamps, p.lamps)) : p.style === 'pole' ? pole(h, steel, lamps) : latticeTower(h, steel, lamps);
        t.position.set(x - ox, base ?? groundAt(x - ox, z - oz), z - oz);
        const bank = t.userData.bank;
        // (across the field; a corner's pole at the field's middle)
        // The assembly is still unparented, so aim in field coordinates.
        if (t.userData.face) t.rotation.y = Math.atan2(centre[0] - t.position.x, p.style === 'pole' ? centre[1] - t.position.z : 0);
        else if (bank) {
          t.updateMatrixWorld(true);
          bank.lookAt(centre[0], 1, p.style === 'pole' ? centre[1] : t.position.z);
        }
        hold(t, p);
      }
    } else if (p.kind === 'wall') {
      const pts = linePoints(p.line).map(rel);
      // (ground: true: a wall or a small block standing on the street outside, not on the field's
      // level: its foot on the ground as it lies there, its height above the highest of it)
      const gs = p.ground ? pts.map(([x, z]) => groundAt(x, z)) : [0];
      const y0 = p.ground ? Math.min(...gs) - 0.4 : p.y0 ?? -0.3, y1 = p.ground ? Math.max(...gs) + p.h : p.h;
      if (p.id === 'front25') hold(northFront(ox, oz, groundAt), p);
      else if (p.id !== 'towerW25' && p.id !== 'towerE25') asleep(() => sweepBox(pts, c, 0, p.w ?? 0.3, y0, y1, { look: p.look ?? BACK.wall, bay: p.bay ?? 4 }), seats, p);
      if (p.plan !== false) {
        const N = offsets(orient(pts, c), c), o = orient(pts, c), w = p.w ?? 0.3;
        note(w > 1 ? [...o, ...o.map(([x, z], i) => [x + N[i][0] * w, z + N[i][1] * w]).reverse()] : [...pts, ...pts.slice().reverse().map(([x, z]) => [x + 0.01, z + 0.01])], p, w > 1 ? 'stand' : 'wall');
      }
    } else if (p.kind === 'strip') {
      // a strip of cinders laid on the ground as it lies (a sprint straight beyond the level field)
      const xs = p.ring.map((q) => q[0] - ox), zs = p.ring.map((q) => q[1] - oz);
      const x0 = Math.min(...xs), x1 = Math.max(...xs), z0 = Math.min(...zs), z1 = Math.max(...zs);
      const n = Math.max(1, Math.ceil((z1 - z0) / 3)), k = p.slab ? Math.ceil((x1 - x0) / 2) : 1, pos = [], lie = [], idx = [];
      const h = (x, z) => (p.slab ? groundAt(x, z) + 0.37 : Math.max(0.04, groundAt(x, z) + 0.14));
      for (let i = 0; i <= n; i++) { const z = z0 + (z1 - z0) * i / n; for (let j = 0; j <= k; j++) { const x = x0 + (x1 - x0) * j / k; pos.push(x, h(x, z), z); lie.push(x1 - x, z - z0); } }
      for (let i = 0; i < n; i++) for (let j = 0; j < k; j++) { const a = i * (k + 1) + j, b = a + k + 1; idx.push(a, b, a + 1, a + 1, b, b + 1); }
      const g = new THREE.BufferGeometry();
      g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('aLie', new THREE.Float32BufferAttribute(lie, 2)); g.setIndex(idx); g.computeVertexNormals();
      const m = new THREE.Mesh(g, p.slab ? slabs : cinder); m.receiveShadow = true;
      hold(m, p, 0.3).traverse((o) => { o.castShadow = false; });
      note(p.ring.map(rel), p, 'track');
    } else if (p.kind === 'ground') {
      // a paved surface between the stands: its corners [x, z, height above the field], a skirt to the ground
      const P = p.ring.map(([x, z, h = 0.06]) => [x - ox, h, z - oz]), pos = [], idx = [];
      for (const q of P) pos.push(...q);
      for (const [a, b, c] of THREE.ShapeUtils.triangulateShape(P.map((q) => new THREE.Vector2(q[0], q[2])), [])) idx.push(...((P[b][0] - P[a][0]) * (P[c][2] - P[a][2]) - (P[b][2] - P[a][2]) * (P[c][0] - P[a][0]) > 0 ? [a, c, b] : [a, b, c]));
      for (let i = 0; i < P.length; i++) {
        const a = P[i], b = P[(i + 1) % P.length];
        if (Math.max(a[1], b[1]) < 0.6) continue;
        const k = pos.length / 3;
        pos.push(a[0], a[1], a[2], b[0], b[1], b[2], a[0], -1, a[2], b[0], -1, b[2]);
        idx.push(k, k + 1, k + 2, k + 1, k + 3, k + 2);      // (once: drawn both ways round its normals cancelled, and it was black)
      }
      const g = new THREE.BufferGeometry();
      g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals();
      const m = new THREE.Mesh(g, paved); m.receiveShadow = true;
      hold(m, p, 0.3);
    } else if (p.kind === 'ramp') {
      // a hairpin at an end of the west stand of 1947 (concourse.js). at: its middle; the landing is at the end away from the stand
      const [x, z] = rel(p.at), r = p.w / 2, hs = Math.max(0, p.len / 2 - r), ring = oval(x, z, hs, r, 15), out = Math.sign(z - centre[1]) || 1;
      const land = (dz) => groundAt(x, z + dz), S = stands[p.on];
      const ramp = hairpin(p.w, p.len, S.top, land(out * (p.len / 2 - r)), land(-out * p.len / 2), { side: out, painted: p.painted });
      ramp.position.set(x, 0, z - out * p.len / 2); if (out < 0) ramp.rotation.y = Math.PI;
      hold(ramp, p);
      note(ring, p, 'ramp');
    }
  }
  return { outlines, lit };
}

const EMPTY = new THREE.BufferGeometry().setAttribute('position', new THREE.Float32BufferAttribute([], 3));

// part of a line between two fractions of its length
function clipLine(pts, f0, f1) {
  const d = [0]; for (let i = 1; i < pts.length; i++) d.push(d[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
  const T = d[d.length - 1], a = f0 * T, b = f1 * T, out = [];
  const at = (s) => { let i = 1; while (i < d.length - 1 && d[i] < s) i++; const k = (s - d[i - 1]) / Math.max(1e-6, d[i] - d[i - 1]); return [pts[i - 1][0] + (pts[i][0] - pts[i - 1][0]) * k, pts[i - 1][1] + (pts[i][1] - pts[i - 1][1]) * k]; };
  out.push(at(a));
  for (let i = 0; i < pts.length; i++) if (d[i] > a + 0.01 && d[i] < b - 0.01) out.push(pts[i]);
  out.push(at(b));
  return out;
}

const named = (m, name) => { m.name = name; return m; };
// A stand's stair mouths: a pair of cheek walls and a lintel at each (into `walls`); where the mouths are
// measured ones, cut through the steps, also the well's floor and the dark way in under the seats behind
// it (into `wells`). S: what sweepStand returned; p: the stand's record
const wellDark = new THREE.MeshStandardMaterial({ color: 0x1d1d20, roughness: 1 });
const bowlConcrete = finish(new THREE.MeshStandardMaterial({ color: 0xb4b0a6, roughness: 0.9 }));
function mouthParts(S, p, walls, wells) {
  const v = p.voms;
  if (!v || v.walls === false) return;
  const tread = p.tread ?? 0.76, riser = p.riser ?? 0.4, L = S.pts, sf = S.sf;
  const along = (u) => {
    let i = 0; while (i < L.length - 2 && sf[i + 1] < u) i++;
    const sl = Math.hypot(L[i + 1][0] - L[i][0], L[i + 1][1] - L[i][1]) || 1, tx = (L[i + 1][0] - L[i][0]) / sl, tz = (L[i + 1][1] - L[i][1]) / sl, d = u - sf[i];
    return { x: L[i][0] + tx * d, z: L[i][1] + tz * d, tx, tz, nx: -tz, nz: tx };
  };
  const walkBefore = (r) => (p.walks || []).filter((w) => w.after <= r).reduce((q, w) => q + w.w, 0);
  const rise = (r) => { let y = (p.walks || []).reduce((q, w) => q + (w.after < r && w.up || 0), 0); for (let k = 0; k < r; k++) y += p.steeper && k >= p.steeper.from ? p.steeper.riser : riser; return y; };   // (up to row r: a wall behind a walk before r counts, one at r itself stands beside the mouth)
  const at = S.mouths ?? (() => { const out = []; for (let k = Math.ceil(sf[0] / v.every); k * v.every <= sf[sf.length - 1]; k++) out.push({ u: k * v.every, row: v.row, rows: v.rows, hw: 1.5 }); return out; })();
  for (const m of at) {
    // (tunnel: true: a way through the front rows at the field's level, the front wall cut with it)
    const o0 = m.row * tread + walkBefore(m.row), y0 = m.tunnel ? (p.y0 ?? 0) : (p.y0 ?? 0) + (p.front ?? 1.1) + rise(m.row), lift = m.tunnel ? (p.front ?? 1.1) : 0;
    const h = v.h ?? 2.2, len = Math.min(m.rows * tread, h / (p.steeper && m.row >= p.steeper.from ? p.steeper.riser : riser) * tread), hw = m.hw;
    const q = along(m.u), yaw = Math.atan2(q.nx, q.nz);
    const putter = (q, yaw) => (list, w, hh, d, side, y, o) => { const g = new THREE.BoxGeometry(w, hh, d); g.rotateY(yaw); g.translate(q.x + q.tx * side + q.nx * o, y, q.z + q.tz * side + q.nz * o); list.push(g); };
    const put = putter(q, yaw);
    if (v.rake) {
      // a stair open to the sky: a wall each side whose top climbs with the rows, an upright at the walk, a wall with the
      // doorway across the head (photographs of 1926, 1930 and 1933)
      let i = 0; sf.forEach((u, k) => { if (Math.abs(u - m.u) < Math.abs(sf[i] - m.u)) i = k; });
      const N = S.normals[i], l = Math.hypot(N[0], N[1]), reach = (r) => S.reach(i, rowDepth(p, r) + walkBefore(r)) * l, o0 = reach(m.row), deep = reach(m.row + m.rows) - o0;
      const q = { x: L[i][0], z: L[i][1], nx: N[0] / l, nz: N[1] / l }, yaw = Math.atan2(q.nx, q.nz); Object.assign(q, { tx: q.nz, tz: -q.nx });
      const put = putter(q, yaw), up = rise(m.row + m.rows) - rise(m.row), over = v.over ?? 0.98, door = v.door ?? 2.05, head = Math.max(0.35, up + over - door), s = new THREE.Shape();
      s.moveTo(0, -0.3); s.lineTo(0, 1.17); s.lineTo(0.16, 1.17); s.lineTo(deep + 0.1, up + over); s.lineTo(deep + 0.1, -0.3); s.closePath();
      for (const side of [-hw - 0.22, hw]) { const g = new THREE.ExtrudeGeometry(s, { depth: 0.22, bevelEnabled: false }); g.rotateY(-Math.PI / 2); g.translate(side + 0.22, y0, o0); g.applyMatrix4(new THREE.Matrix4().makeRotationY(yaw)); g.translate(q.x, 0, q.z); walls.push(g); }
      put(walls, hw * 2 + 0.44, head, 0.24, 0, y0 + door + head / 2, o0 + deep + 0.02);
      put(wells, hw * 2, 0.2, deep + 0.1, 0, y0 - 0.1, o0 + deep / 2);
      put(wells, hw * 2, door + 0.05, 0.2, 0, y0 + door / 2, o0 + deep + 0.15);
      continue;
    }
    if (v.rail) {
      // a well open to the sky: a low wall each side stepping up with the rows, and a wall across its head
      for (let r = 0; r < m.rows; r++) {
        const up = rise(m.row + r + 1) - rise(m.row) + 0.9 + lift;
        for (const side of [-hw - 0.1, hw + 0.1]) put(walls, 0.2, up + 0.1, tread, side, y0 + up / 2 - 0.05, o0 + (r + 0.5) * tread);
      }
      const up = rise(m.row + m.rows) - rise(m.row) + 0.9 + lift;
      put(walls, hw * 2 + 0.4, Math.max(0.3, up - 2.1), 0.2, 0, y0 + 2.1 + Math.max(0.3, up - 2.1) / 2, o0 + m.rows * tread + 0.1);
      put(walls, hw * 2, 0.2, m.rows * tread + 0.1, 0, y0 - 0.1, o0 + m.rows * tread / 2);   // (a concrete floor, open to the sky: only the doorway is dark)
      put(wells, hw * 2, 2.1, 0.2, 0, y0 + 1.05, o0 + m.rows * tread + 0.15);
      continue;
    }
    // a hooded mouth: a wall 0.3 m thick each side, from the mouth back to where the seats reach its top, and a lintel
    const deep = S.mouths ? m.rows * tread : len;
    for (const side of [-hw - 0.15, hw + 0.15]) put(walls, 0.3, h, len, side, y0 + h / 2, o0 + len / 2);
    put(walls, hw * 2 + 0.6, 0.35, 0.5, 0, y0 + h - 0.17, o0 + len + 0.1);
    if (S.mouths) {
      put(wells, hw * 2, 0.2, deep + 0.1, 0, y0 - 0.1, o0 + deep / 2);         // the well's floor, level with the walk
      put(wells, hw * 2, h, 0.2, 0, y0 + h / 2 - 0.2, o0 + deep + 0.15);      // the way in, under the seats
      if (deep > len + 0.1) for (const side of [-hw - 0.1, hw + 0.1]) put(wells, 0.2, h, deep - len, side, y0 + h / 2, o0 + (len + deep) / 2);
    }
  }
}
function mergeBoxes(geos) {
  const flat = geos.map((g) => (g.index ? g.toNonIndexed() : g));
  let n = 0; for (const g of flat) n += g.attributes.position.count;
  const pos = new Float32Array(n * 3); let o = 0;
  for (const g of flat) { const a = g.attributes.position.array; pos.set(a, o); o += a.length; }
  const out = new THREE.BufferGeometry();
  out.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  out.computeVertexNormals();
  return out;
}

// a concrete floodlight pylon: a slender shaft with a bank of lamps on a cross-head
function earlyBank(h,steel,lamps,pale) {
  const g = new THREE.Group(), bank = new THREE.Group();
  // (a square lattice mast: four legs, rings and one diagonal a side to each)
  const bars = [], n = Math.round(h/2.4), wd = 1.2;
  const bar = (a,b,t) => { const d = new THREE.Vector3().subVectors(b,a), q = new THREE.BoxGeometry(t,d.length(),t); q.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0,1,0),d.clone().normalize())); q.translate((a.x+b.x)/2,(a.y+b.y)/2,(a.z+b.z)/2); bars.push(q); };
  const P = (k,y) => new THREE.Vector3([-1,1,1,-1][k%4]*wd/2,y,[-1,-1,1,1][k%4]*wd/2);
  for (let k=0;k<4;k++) { bar(P(k,0),P(k,h),0.1); for (let i=0;i<n;i++) { bar(P(k,i*h/n),P(k+1,(i+1)*h/n),0.05); bar(P(k,(i+1)*h/n),P(k+1,(i+1)*h/n),0.05); } }
  for (let k=0;k<4;k++) bar(P(k,h-2.6),P(k,h-1.3).multiply(new THREE.Vector3(1.9,1,1.15)),0.07);      // (brackets under the platform)
  const post = new THREE.Mesh(mergeBoxes(bars),pale);
  // (the lamps hang apart on a frame of pipe 4.5 m by 2.5, sky between them, a pale platform below: photographs of 1927-46, gta-67999)
  const pipes = [[4.5,0.07,0,1.22],[4.5,0.07,0,0.56],[4.5,0.07,0,-0.5],[0.07,2.5,-2.22,0],[0.07,2.5,2.22,0],[0.07,2.5,-0.74,0],[0.07,2.5,0.74,0]].map(([w,t,x,y]) => new THREE.BoxGeometry(w,t,0.07).translate(x,y,0));
  bank.add(new THREE.Mesh(mergeBoxes(pipes),steel));
  const deck = new THREE.Mesh(mergeBoxes([new THREE.BoxGeometry(4.3,0.12,1.5),new THREE.BoxGeometry(4.3,0.05,0.05).translate(0,1,-0.72)]),pale); deck.position.y = -1.25; bank.add(deck);
  // (each a small lens in a deep dark housing, two rows 1.15 m apart hung under the pipes: the towers seen from the west rim, 1932)
  const lenses = [], cans = [];
  for (const x of [-1.65,-0.55,0.55,1.65]) for (const y of [-0.8,0.35]) {
    lenses.push(new THREE.CylinderGeometry(0.27,0.27,0.03,12).rotateX(Math.PI/2).translate(x,y,0.4));
    cans.push(new THREE.CylinderGeometry(0.29,0.17,0.46,10).rotateX(Math.PI/2).translate(x,y,0.15), new THREE.BoxGeometry(0.05,0.3,0.05).translate(x,y+0.4,0.1));
  }
  bank.add(new THREE.Mesh(mergeBoxes(cans),new THREE.MeshStandardMaterial({ color: 0x3c3f3e, roughness: 0.7, metalness: 0.3 })));
  const heads = new THREE.Mesh(mergeBoxes(lenses),lamps);
  heads.name = 'Eight floodlights';
  bank.add(heads);
  bank.position.y = h;
  g.add(post,bank);
  g.userData.bank = bank;
  return g;
}

function pylon(h, mat, lampMat) {
  const g = new THREE.Group();
  // (a round platform with three tiers of lamps, as on the photographs of 1950, 1954 and 1958)
  const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.55, h, 14), mat); shaft.position.y = h / 2;
  const plate = new THREE.Mesh(new THREE.CylinderGeometry(2.4, 2.4, 0.22, 24), mat); plate.position.y = h;
  const bank = new THREE.Group(); bank.position.y = h + 1.5;
  const lens = [], cage = [];
  for (let t = 0; t < 3; t++) {
    const r = 2.15 - t * 0.12, y = h + 0.6 + t * 0.95;
    const ring = new THREE.TorusGeometry(r - 0.12, 0.05, 5, 24); ring.rotateX(Math.PI / 2); ring.translate(0, y, 0); cage.push(ring);
    for (let k = 0; k < 9; k++) { const a = (k - 4) * 0.36, l = new THREE.CylinderGeometry(0.33, 0.24, 0.34, 10); l.rotateZ(-Math.PI / 2 - 0.25); l.translate(r, 0, 0); l.rotateY(a); l.translate(0, y, 0); lens.push(l); }
  }
  const heads = new THREE.Mesh(mergeBoxes(lens), lampMat), frame = new THREE.Mesh(mergeBoxes(cage), mat); heads.name = 'Three tiers of floodlights';
  g.add(shaft, plate, bank, heads, frame); g.userData.bank = bank;
  return g;
}

// a steel pole with a cluster of lamp heads at the top (the corners of today's bowl): the top
// of the lamps at h + 1.9
function pole(h, mat, lampMat) {
  const B = barsOf(), lens = [];
  const shaft = new THREE.CylinderGeometry(0.28, 0.5, h, 10); shaft.translate(0, h / 2, 0); B.list.push(shaft);
  for (let j = 0; j < 3; j++) B.bar([-1.8, h - 0.9 + j * 1.1, 0], [1.8, h - 0.9 + j * 1.1, 0], 0.12);     // three cross-arms
  lampRows(4, 3, 3.6, 3.3, h - 1.3, 0.1, 0.25, 0.3, B, lens);
  return lightGroup(B, lens, mat, lampMat, 'Floodlights');
}

// ---- floodlights as built things (24 December 2026: the banks were flat boards on two sticks) ----
// steel members between points, as one geometry
function barsOf() {
  const list = [], up = new THREE.Vector3(0, 1, 0);
  const bar = (a, b, t = 0.12, w = t) => {
    const d = new THREE.Vector3(b[0] - a[0], b[1] - a[1], b[2] - a[2]), q = new THREE.BoxGeometry(w, d.length(), t);
    q.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(up, d.clone().normalize()));
    q.translate((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2); list.push(q);
  };
  return { bar, list, geo: () => mergeBoxes(list) };
}
// lamp heads in rows on a frame w wide and h high whose foot is at (0, y0, z0), leaning `lean` forward (to +z):
// each a round reflector with its lens (the lit material) and a housing behind
function lampRows(cols, rows, w, h, y0, z0, lean, r, B, lens) {
  const s = Math.sin(lean), c = Math.cos(lean), at = (x, u, d = 0) => [x, y0 + u * c - d * s, z0 + u * s + d * c];
  for (let j = 0; j < rows; j++) {
    const u = h * (j + 0.5) / rows;
    B.bar(at(-w / 2, u - r - 0.08), at(w / 2, u - r - 0.08), 0.09);                 // the rail the row hangs on
    for (let i = 0; i < cols; i++) {
      const x = -w / 2 + w * (i + 0.5) / cols;
      const bowl = new THREE.CylinderGeometry(r, r * 0.45, r * 1.1, 10, 1, true); bowl.rotateX(Math.PI / 2 + lean + 0.2); bowl.translate(...at(x, u, 0.15)); B.list.push(bowl);
      const face = new THREE.CircleGeometry(r * 0.93, 10); face.rotateX(lean + 0.2); face.translate(...at(x, u, 0.15 + r * 0.5)); lens.push(face);
    }
  }
  for (const x of [-w / 2, w / 2]) B.bar(at(x, 0), at(x, h), 0.14);
  for (let k = 1; k < 4; k++) B.bar(at(-w / 2 + w * k / 4, 0), at(-w / 2 + w * k / 4, h), 0.08);
  B.bar(at(-w / 2, 0), at(w / 2, 0), 0.14); B.bar(at(-w / 2, h), at(w / 2, h), 0.14);
  return at;
}
const lightGroup = (B, lens, mat, lampMat, name) => {
  const g = new THREE.Group(), frame = new THREE.Mesh(B.geo(), mat), heads = new THREE.Mesh(mergeBoxes(lens), lampMat);
  heads.name = name; g.add(frame, heads); g.userData.face = true;       // (the whole thing is turned to the field)
  return g;
};

// The west deck's racks of 1967 (progress prints of 25 July and 28 August 1967, the colour print of 26 August
// 1989, the photograph of 2018): a braced steel frame over the top rows and the walk behind them, two raked
// sides leaning to the field, and on top a lamp frame 12 m wide leaning about 10 degrees, a grated catwalk
// behind each tier and a ladder post. `lampsOf`: [lamps a row, rows]. Origin: the foot of the front legs.
function gantry(h, mat, lampMat, [cols, rows] = [13, 3], led = false, bank = null) {
  // Through the cameras of 25 July 1967 (fits/gta-va494.json, 0.3 m), 1989 and 1995: two stub posts on the rim, two
  // girders 9.6 m apart running 8.1 m forward and rising 2.8 m, posts at their tips, and on the posts the lamp frame,
  // 11.4 m wide, its foot h above the rim, leaning 10 degrees. The origin is at the girders' tips, at the rim's level.
  const B = barsOf(), lens = [], W = 9.6, back = -8.1, y1 = 1.6, tip = 4.4, bw = 11.4, [f0, bh] = bank || [h, 5], k = bank && bank[1] < 6 ? 1.4 : 1;   // (since 1998 a stouter frame: the photograph of 2007)
  for (const x of [-W / 2, W / 2]) {
    B.bar([x, 0, back], [x, y1, back], 0.26 * k);                                                    // the stub on the rim
    B.bar([x, y1, back], [x, tip, 0], 0.3 * k);                                                      // the girder
    B.bar([x, tip, 0], [x, f0 + bh * 0.6, 0.9], 0.22 * k);                                       // the post at its tip
    if (k > 1) B.bar([x, tip + 0.3, 0.1], [x * 0.62, f0, 0.95], 0.2);                            // a knee under the bank
    B.bar([x, y1 + 0.2, back], [x, -2.4, back - 0.5], 0.2);                                      // the bracket down the back of the deck
  }
  for (const t of [0, 0.5, 1]) B.bar([-W / 2, y1 + (tip - y1) * t, back * (1 - t)], [W / 2, y1 + (tip - y1) * t, back * (1 - t)], 0.2 * k);
  for (const [a, b] of [[0, 0.5], [0.5, 1]]) for (const sgn of [-1, 1])
    B.bar([-sgn * W / 2, y1 + (tip - y1) * a, back * (1 - a)], [sgn * W / 2, y1 + (tip - y1) * b, back * (1 - b)], 0.09 * k);
  for (let i = 0; i <= 8; i++) { const t = i / 8, y = y1 + (tip - y1) * t, z = back * (1 - t); B.bar([-W / 2, y, z], [-W / 2, y + 1, z], 0.04); }
  B.bar([-W / 2, y1 + 1, back], [-W / 2, tip + 1, 0], 0.04);                                     // the handrail up the north girder
  h = f0;
  const at = led ? lampRows(cols, rows, bw, 1.5, h + bh - 1.5, 1.2 + (bh - 1.5) * 0.17, 0.17, 0.2, B, lens) : lampRows(cols, rows, bw, bh, h, 1.2, 0.17, Math.min(0.36, bh / rows * 0.36), B, lens);
  if (led) for (const x of [-bw / 2, bw / 2]) B.bar([x, h, 1.2], [x, h + bh - 1.5, 1.2 + (bh - 1.5) * 0.17], 0.14);
  for (let t = 0; t < 3; t++) {                                                                  // the catwalks and their rails
    const y = h + 0.2 + t * 2, z = 1.2 + (y - h) * 0.17 - 0.75;
    const deck = new THREE.BoxGeometry(bw, 0.05, 0.8); deck.translate(0, y, z); B.list.push(deck);
    B.bar([-bw / 2, y + 1, z - 0.4], [bw / 2, y + 1, z - 0.4], 0.05);
    for (let k = 0; k <= 6; k++) { const x = -bw / 2 + bw * k / 6; B.bar([x, y, z - 0.4], [x, y + 1, z - 0.4], 0.05); B.bar([x, y - 0.5, z + 0.5], [x, y, z - 0.4], 0.06); }
  }
  B.bar([0, h, 0], [0, h + bh + 0.6, 0], 0.16);                                                  // the ladder post
  for (let y = h + 0.4; y < h + bh; y += 0.4) B.bar([-0.25, y, 0], [0.25, y, 0], 0.03);
  void at;
  return lightGroup(B, lens, mat, lampMat, led ? 'LED floodlights' : `${cols * rows} floodlights`);
}

// The east deck's racks (the game photograph of 1962-66, the vertical of 1968, Techwood Drive in 2013): an
// open steel trestle on the rear rail, a platform with a rail, two rows of large floodlights, a ladder.
function trestle(h, mat, lampMat, [cols, rows] = [10, 2]) {
  // (4.9 m wide, the bank 9 m long and 2 m high: the camera of the game photograph of 1962-66)
  const B = barsOf(), lens = [], W = 4.9, D = 2.2, bw = 9;
  for (const x of [-W / 2, W / 2]) for (const z of [-D, 0]) B.bar([x, 0, z], [x, h, z], 0.18);
  const n = Math.max(2, Math.round(h / 2.6));
  for (let k = 0; k < n; k++) {
    const a = h * k / n, b = h * (k + 1) / n;
    for (const z of [-D, 0]) { B.bar([-W / 2, b, z], [W / 2, b, z], 0.1); B.bar([-W / 2, a, z], [W / 2, b, z], 0.07); B.bar([W / 2, a, z], [-W / 2, b, z], 0.07); }
    for (const x of [-W / 2, W / 2]) { B.bar([x, b, -D], [x, b, 0], 0.1); B.bar([x, a, -D], [x, b, 0], 0.07); }
  }
  const deck = new THREE.BoxGeometry(bw, 0.08, D + 0.6); deck.translate(0, h, -D / 2); B.list.push(deck);
  for (const x of [-bw / 2, bw / 2]) B.bar([x, h, -D / 2], [(x > 0 ? 1 : -1) * W / 2, h - 2, -D / 2], 0.1);     // the platform's brackets
  B.bar([-bw / 2, h + 1.05, -D - 0.3], [bw / 2, h + 1.05, -D - 0.3], 0.05);
  for (let k = 0; k <= 5; k++) { const x = -bw / 2 + bw * k / 5; B.bar([x, h, -D - 0.3], [x, h + 1.05, -D - 0.3], 0.05); }
  lampRows(cols, rows, bw, 2, h + 0.95, 0.2, 0.2, 0.38, B, lens);
  for (const x of [-bw / 2, bw / 2]) B.bar([x, h, 0.2], [x, h + 0.95, 0.2], 0.12);
  for (const x of [-0.25, 0.25]) B.bar([W / 2 + x * 0 + 0.3 + x, 0, -D], [W / 2 + 0.3 + x, h + 1, -D], 0.05);   // the ladder
  for (let y = 0.4; y < h + 1; y += 0.4) B.bar([W / 2 + 0.05, y, -D], [W / 2 + 0.55, y, -D], 0.03);
  return lightGroup(B, lens, mat, lampMat, `${cols * rows} floodlights`);
}

// The same racks on the photograph of 2007 (and in 2016): a flat white frame of two bays 9.6 m wide in all, each crossed in two storeys, propped from
// behind, with three rows of lamps across its top third
function rackFrame(mat, lampMat, [cols, rows] = [12, 2]) {
  const B = barsOf(), lens = [], W = 9.6, H = 8.9, m = H * 0.75;
  for (const x of [-W / 2, 0, W / 2]) { B.bar([x, 0, 0], [x, H, 0], 0.3); B.bar([x, 0, -2.2], [x, m, -2.2], 0.22); B.bar([x, m, -2.2], [x, H, 0], 0.14); B.bar([x, m / 2, -2.2], [x, m / 2, 0], 0.12); }
  for (const y of [m / 2, m, H]) B.bar([-W / 2, y, 0], [W / 2, y, 0], 0.16);
  for (const s of [-1, 1]) for (const k of [0, 1]) { const a = k * m / 2, b = (k + 1) * m / 2; B.bar([0, a, 0], [s * W / 2, b, 0], 0.11); B.bar([s * W / 2, a, 0], [0, b, 0], 0.11); }
  lampRows(cols, rows, W - 0.8, H - m, m, 0.25, 0.12, 0.37, B, lens);
  return lightGroup(B, lens, mat, lampMat, `${cols * rows} floodlights`);
}

// The east stand's towers of 1947 (the commencement print of 1950-55, the game photographs of 1947 and 1950):
// a square shaft of angle steel 2.1 m a side, crossed in panels, a ladder up one face, and a box cage two and
// a half times as wide at the top with three rows of eight lamps on its field face.
function latticeTower(h, mat, lampMat) {
  const B = barsOf(), lens = [], w = 1.05, hh = 3.4, top = h - hh, n = Math.round(top / 2.4), cw = 2.9, cd = 1.45;
  const P = (k, y) => [[-1, 1, 1, -1][k % 4] * w, y, [-1, -1, 1, 1][k % 4] * w];
  for (let k = 0; k < 4; k++) {
    B.bar(P(k, 0), P(k, top), 0.14);
    for (let i = 0; i < n; i++) { const a = top * i / n, b = top * (i + 1) / n; B.bar(P(k, b), P(k + 1, b), 0.07); B.bar(P(k, a), P(k + 1, b), 0.06); B.bar(P(k + 1, a), P(k, b), 0.06); }
  }
  for (const x of [-0.25, 0.25]) B.bar([x, 0, -w - 0.1], [x, top, -w - 0.1], 0.05);
  for (let y = 0.4; y < top; y += 0.4) B.bar([-0.25, y, -w - 0.1], [0.25, y, -w - 0.1], 0.03);
  const floor = new THREE.BoxGeometry(cw * 2, 0.1, cd * 2); floor.translate(0, top, 0); B.list.push(floor);
  for (const x of [-cw, cw]) for (const z of [-cd, cd]) B.bar([x, top, z], [x, h, z], 0.1);
  for (const y of [top + 1.1, h]) { for (const z of [-cd, cd]) B.bar([-cw, y, z], [cw, y, z], 0.08); for (const x of [-cw, cw]) B.bar([x, y, -cd], [x, y, cd], 0.08); }
  for (const x of [-cw, cw]) B.bar([x, top, 0], [Math.sign(x) * w, top - 2.2, 0], 0.08);
  lampRows(8, 3, cw * 2, hh, top, cd, 0.08, 0.3, B, lens);
  return lightGroup(B, lens, mat, lampMat, 'Twenty-four floodlights');
}

// Artificial turf: the pile lies one way and then the other in the rolls it is laid in (15 ft, across the field), so it is lighter
// looked at along the lie; its blades (pile() in fieldPaint.js, the same the paint breaks on), the dark fill between them, and what a
// season of feet leaves: dulled patches, fill kicked about, seams that do not quite close. Since 2020 it runs from wall to wall (photographs
// of 2020 and 2025: darker beyond the lines in the one, a broad white border in the other).
function carpet(era) {
  const m = new THREE.MeshStandardMaterial({ color: era.synthetic, roughness: 0.88 });
  m.onBeforeCompile = (sh) => {
    sh.uniforms.tPile = { value: pile() };
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec2 vT, vW; varying vec3 vTE;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvT = position.xz; vW = (modelMatrix * vec4(position, 1.0)).xz; vTE = transpose(mat3(modelMatrix)) * (cameraPosition - (modelMatrix * vec4(position, 1.0)).xyz);');
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', `#include <common>
      varying vec2 vT, vW; varying vec3 vTE; float tz(vec2 p) { p = fract(p * vec2(0.1031, 0.1030)); p += dot(p, p.yx + 33.33); return fract((p.x + p.y) * p.x); }
      float tn(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(tz(i), tz(i + vec2(1.0, 0.0)), f.x), mix(tz(i + vec2(0.0, 1.0)), tz(i + 1.0), f.x), f.y); }${PILE_GLSL}`)
      .replace('#include <map_fragment>', `
        vec2 w = fwidth(vT); float px = max(w.x, w.y), pa = sqrt(w.x * w.y); vec3 E = normalize(vTE);
        float roll = floor(vT.x / 4.572), lie = mod(roll, 2.0) * 2.0 - 1.0, along = E.z * lie, low = 1.0 - clamp(E.y, 0.0, 1.0);
        float n1 = tn(vT * 0.11), n2 = tn(vT * 0.47 + 9.0), n3 = tn(vT * 2.1 + 4.0), n4 = tn(vT * 9.0 + 2.0), n5 = tn(vT * 31.0 + 5.0);
        float a = 1.0 - smoothstep(0.004, 0.03, pa), b = 1.0 - smoothstep(0.012, 0.08, pa), c = 1.0 - smoothstep(0.04, 0.3, pa), d = 1.0 - smoothstep(0.15, 1.2, pa);
        vec4 pl = pileAt(vW, tn(vT * 1.7 + 60.0));
        // the lie of each roll, and its dye: one a little olive, the next a little blue
        diffuseColor.rgb *= 1.0 + 0.11 * along * low + 0.05 * (tz(vec2(roll, 3.0)) - 0.5) + ${era.round ? "0.0" : "0.03"} * lie;
        diffuseColor.rgb *= mix(vec3(1.05, 1.0, 0.93), vec3(0.94, 1.0, 1.09), lie * ${era.round ? 0.05 : 0.3} + 0.5 + 0.4 * (n2 - 0.5));
        // the seam between two rolls
        float s = abs(fract(vT.x / 4.572 + 0.5) - 0.5) * 4.572; diffuseColor.rgb *= 1.0 - 0.3 * clamp((0.012 + 0.5 * w.x - s) / w.x, 0.0, 1.0) * min(1.0, 0.024 / w.x);
        // feet: dull and flat where the play is and by the benches, in patches of every size
        float av = abs(vT.y), au = abs(vT.x), at = max((1.0 - smoothstep(6.0, 17.0, av)) * (1.0 - smoothstep(28.0, 50.0, au)), 0.9 * smoothstep(25.6, 27.0, av) * (1.0 - smoothstep(30.0, 33.0, av)) * (1.0 - smoothstep(18.0, 34.0, au)));
        float used = clamp(at * (0.35 + 0.5 * n2 + 0.3 * n3) + 0.25 * (n1 - 0.4), 0.0, 1.0);
        diffuseColor.rgb = mix(diffuseColor.rgb, dot(diffuseColor.rgb, vec3(0.3, 0.55, 0.15)) * vec3(1.06, 1.0, 0.86), 0.38 * used);
        diffuseColor.rgb *= 1.0 + 0.16 * (n1 - 0.5) + 0.16 * (n2 - 0.5) * d + 0.17 * (n3 - 0.5) * c + 0.22 * (n4 - 0.5) * b + 0.30 * (n5 - 0.5) * a;
        // the blades, gone where a pixel is wider than they are; looked down on, the ground between them shows
        diffuseColor.rgb *= mix(1.0, ${era.wall ? '0.10 + 1.8' : '0.28 + 1.44'} * pl.r, 1.0 - smoothstep(0.02, 0.06, pa));
        ${era.wall ? 'diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.022, 0.020, 0.017) * (0.6 + 0.9 * n5), clamp((1.0 - low) * 1.3 + 0.35, 0.0, 1.0) * (0.5 + 0.5 * used) * mix(0.16, smoothstep(0.42, 0.12, pl.g + 0.12 * (n4 - 0.5)), a));' : '/* (the short nylon carpet of 1971-94 had no fill) */'}
        ${era.wall === 1 ? 'float outside = max(abs(vT.x) - 56.7, abs(vT.y) - 26.2); diffuseColor.rgb *= mix(1.0, 0.62, smoothstep(-0.02, 0.02, outside));' : ''}`)
      .replace('#include <normal_fragment_maps>', PILE_LEAN);
  };
  m.customProgramCacheKey = () => 'gt-carpet-5-' + (era.wall || 0) + (era.round ? 'r' : '');
  return m;
}

// Local x runs along a row. At the north end positive x points west.
// Keep the same field rotation as the paint, independent of OSM ring winding.
const endWhite = new THREE.MeshStandardMaterial({ color: 0xf2f1ec, roughness: 0.6 });
export function buildBowl(stands,frame,add,seats,F,stadiumOutlines = [],track = null) {
  const yaw = Math.atan2(-F.ez,F.ex);
  const fieldYaw = Math.sign(yaw)*Math.PI/2;
  const angles = {N:Math.PI,S:0,W:-Math.PI/2,E:Math.PI/2};
  // Surface below main's transparent field markings, shared with GLBs
  // that leave painting the pitch to the native renderer. The green of 2020 on follows the photograph
  // of 2025 (img/yb/2025/cm_d6dc6bed54bd.jpg), laid that summer; 2020-24's the darker one of the photograph of
  // 31 October 2020; the carpet relaid in 1979 is by eye from the hazy print of 1985, that of 1971 illustrative.
  for (const era of [{y:1971,g:1979,c:[180.5,21],synthetic:'#4b5a38',all:true}, {y:1979,g:1985.95,c:[180.5,21],synthetic:'#525f42',all:true},
    {y:1985.95,g:1995,c:[180.5,21],synthetic:'#515b3b'}, {y:1995,g:2002,c:[180.5,21],synthetic:'#56634f',round:true}, {y:2020,g:2025,synthetic:'#465834',wall:1}, {y:2025,synthetic:'#5a6b3f',wall:2}]) {
    // (all: the carpet filled the whole inside of the track in 1985, up to the north stand)
    const infield = () => { const ring = (track ? trackRing(track,-0.03).map(([x,z]) => [x-180.5,z-21]) : oval(0,0,47,32.4,6)).map(([x,z]) => new THREE.Vector2(-Math.max(z,-64),-x)); const q = new THREE.ShapeGeometry(new THREE.Shape(ring)); q.rotateX(-Math.PI/2); return q; };
    // (round: with the grass of 1995 a green carpet was left all round it, out to the paving: the slide of September 1995, the county's aerial of 2000)
    const round = () => {
      const P = (R) => R.map(([x,z]) => new THREE.Vector2(21-z,180.5-x)), s = new THREE.Shape(P([[151.5,-38.3],[149.6,-32],[148.6,-20],[148.1,-3.8],[147.1,-3.6],[146.9,44],[147.6,44.2],[147.6,76.5],[142.2,85.5],[139.6,88],[139.6,90.4],[222,90.4],[222,88.2],[218.8,87.8],[216.5,84],[212.4,76.4],[212.6,43.5],[213.2,43.3],[213.2,-3.6],[212.8,-3.8],[212.9,-20],[211.8,-32],[209.8,-38.3]]));
      s.holes.push(new THREE.Path(P([[153,-35.9],[152,-34.9],[152,78.6],[153.2,79.8],[207.2,79.8],[208.5,78.6],[208.5,-34.9],[207.5,-35.9]]))); return new THREE.ShapeGeometry(s).rotateX(-Math.PI/2);
    };
    const turf = new THREE.Mesh(era.round ? round() : era.all ? infield() : (era.wall ? new THREE.PlaneGeometry(120.4,73.2) : new THREE.PlaneGeometry(109.7,48.8)).rotateX(-Math.PI/2), carpet(era));
    turf.name = 'Synthetic turf '+era.y;
    turf.userData.field = true;
    turf.position.y = 0.05;
    if (era.c) {
      turf.position.set(era.c[0]-F.cx,0.05,era.c[1]-F.cz).applyAxisAngle(new THREE.Vector3(0,1,0),-yaw);
      turf.rotation.y = Math.PI/2-yaw;
    }
    frame.add(turf);
    if (era.round) turf.position.y = 0.08;
    add(turf,era.y,era.g ?? 99999,0.01);
    turf.castShadow = false;
  }
  const screen = southBoard();
  // (what hangs on the Wardlaw Center is placed by the map's x: here x runs east from the frame's middle, z from its midfield.
  // Through a camera of 2009 to 2012, fits/cm-o3-2010.json: the board x 166.4 to 195.2, its top 31.6 m above the field, its face at z 92.6)
  const EX = (x) => x-F.cx, BOARD_X = EX(180.8), BOARD_X0 = EX(178.9);
  screen.position.set(BOARD_X,24.17,78.75);
  screen.rotation.y = Math.PI;
  screen.position.applyAxisAngle(new THREE.Vector3(0,1,0),-fieldYaw);
  screen.rotation.y -= fieldYaw;
  frame.add(screen);
  add(screen,2009);
  // what it shows, the lettering beside it, and the ribbons on the Wardlaw Center (boards.js): the picture of 2012, and
  // from 2016, when the board was replaced at the same size, that of 2020
  const southEnd = (o,x,y,z,from,to) => {
    o.position.set(x,y,z).applyAxisAngle(new THREE.Vector3(0,1,0),-fieldYaw); o.rotation.y = Math.PI-fieldYaw;
    frame.add(o); add(o,from,to ?? 99999,0.01);
  };
  for (const [late,a,b] of [[false,2009,2016],[true,2016]]) {
    southEnd(boardFace(late),BOARD_X,24.17,78.2,a,b);
    for (const s of [-1,1]) southEnd(wingFace(late),BOARD_X+s*21.8,25,78.25,a,b);
  }
  southEnd(lettering('WELCOME TO BOBBY DODD STADIUM',23.1,0.95,'#3d3b36'),EX(204),21.7,78.33,2009);
  southEnd(lettering('AT HISTORIC GRANT FIELD',15.7,0.95,'#3d3b36'),EX(157.7),21.7,78.33,2009);
  // on the base wall: three louvred panels with a post in the middle and gold letters, both there on 24 November 2007
  { const {box,mesh} = louvreKit('Base wall louvres'); for (let x of [172.85,181,189.2]) { x = -EX(x); box(x,7.22,0,5.6,1.76,0.04,0x4d4740); for (let y=6.45;y<8.1;y+=0.18) box(x,y,0.03,5.5,0.09,0.06,0x8a8279); box(x,7.22,0.05,0.12,1.76,0.08,0xb9b4a9); } const m = mesh(); m.position.set(0,0,76).applyAxisAngle(new THREE.Vector3(0,1,0),-fieldYaw); m.rotation.y = Math.PI-fieldYaw; frame.add(m); add(m,2007,99999,0.01); }
  southEnd(lettering('Georgia Tech',12.6,1.2,'#a8843c'),EX(181.1),9.15,75.96,2007,2020);
  southEnd(lettering('GEORGIA INSTITUTE OF TECHNOLOGY',32,1.35,'#8d7a4d'),EX(181.1),8.95,75.96,2020);
  for (const [x,len] of [[205.1,22.6],[155.4,21.7]]) southEnd(ribbonFace(len,1.5),EX(x),14.1,78.3,2009);
  // the board before it: seen by 1995 and in 2005-08. Through the camera of a photograph of 2007 (fits/cm3254-2007.json,
  // to 1.5 m) a free-standing stack x 168.8 to 189, its top 34.2 m above the field, the screen 11.2 by 8.3 m from 20.3 m,
  // on two legs down to 14.2 m (the '32 by 24 ft' read before does not fit the screen seen)
  const old = scoreboard('stack',20.2,15.2,4.8);
  old.position.set(BOARD_X0,19,79.2).applyAxisAngle(new THREE.Vector3(0,1,0),-fieldYaw);
  old.rotation.y = Math.PI-fieldYaw;
  frame.add(old);
  add(old,1995,2009);
  // its face, and the row of white arch-topped plaques along the parapet, nine left of it and ten right (seen in 2005 and 2007,
  // gone by 2012; their badges cannot be read)
  southEnd(stackFace(),BOARD_X0,26.6,78.75,2005,2009);
  const plaques = [], tab = (x) => { const a = new THREE.Shape(); a.moveTo(-0.9,0); a.lineTo(0.9,0); a.lineTo(0.9,1.1); a.absarc(0,1.1,0.9,0,Math.PI); a.lineTo(-0.9,0); plaques.push(new THREE.ShapeGeometry(a,8).translate(x,0,0)); };
  for (let i = 0; i < 9; i++) tab(-34.6+i*2.75);
  for (let i = 0; i < 10; i++) tab(9.6+i*2.75);
  southEnd(named(new THREE.Mesh(mergeBoxes(plaques),endWhite),'Plaques'),EX(180.7),22.82,78.5,2005,2008);
  // the pale board between the two halves of the front, the school's name in script on it, on the same photograph of 1990
  { const {box,mesh} = louvreKit('Board of 1990'); box(-EX(180.95),20.1,0,19.3,5.8,0.12,0xdcd9d0); southEnd(mesh(),0,0,78.4,1990,1995); southEnd(lettering('Georgia Tech',7.6,1.25,'#8d8a80'),EX(185.2),21.7,78.25,1990,1995); }
  // a dark box on the roof at the centre on the aerial photograph of 27 June 1990 (fits/gsu-ajc-5253.json): 10 m wide,
  // from the roof to 32 m above the field; the stack stands in its place by September 1995
  const box90 = scoreboard('video',10,8.6,0);
  box90.position.set(EX(180.6),23.4,81.55).applyAxisAngle(new THREE.Vector3(0,1,0),-fieldYaw);
  box90.rotation.y = Math.PI-fieldYaw;
  frame.add(box90);
  add(box90,1990,1995);
  // The ribbon boards on the two old decks' fronts (as installed in 2009: 150 ft on the west, two of 24 ft
  // on the east. The east ones hang on the balconies at the deck's two ends, red on the photograph of 2016 (fronts.js, 'club');
  // the west one's place is not measured: it is drawn in two halves clear of the press box). The decks
  // themselves are pieces of data/stadium.js: they were not rebuilt in 2003
  for (const [side,mid,y,out,runs] of [['W',2.3,23.28,69.66,[[-36,22.9],[36,22.9]]]]) {
    const turn = angles[side]-fieldYaw;
    for (const [at,len] of runs) {
      const strip = ribbon(len), lit = ribbonFace(len,0.96);
      lit.position.z = -0.13; lit.rotation.y = Math.PI; strip.add(lit);   // (a stand's +z is away from the field)
      strip.position.set(mid+at,y,out).applyAxisAngle(new THREE.Vector3(0,1,0),turn);
      strip.rotation.y = turn;
      frame.add(strip);
      add(strip,2009);
    }
  }
  const padMat = new THREE.MeshStandardMaterial({ color: 0x0b1a2e, roughness: 0.7 });
  // Every stand of 2002 on is given by its front line on the map; the rows are that line carried out, corner by corner
  const map = ([x,z,o]) => [F.cx-x,F.cz-z,o];
  for (const s of stands) {
    if (s.y<2002 || s.y >= (s.g ?? 99999)) continue;
    const group = new THREE.Group();
    group.name = s.side + ' ' + s.y;
    group.rotation.y = angles.N-fieldYaw;
    frame.add(group);
    const base = new THREE.Group();
    group.add(base);
    const under = s.side==='NU';                                    // (its back is what the street sees under the deck)
    const spec = {...s,deck:!!s.deck,fan:true,seat:SEAT.aluminium,back:under ? -1 : BACK.wall,endBack:BACK.wall,
      mark:s.mark && map(s.mark),aisles:s.aisles?.map(map),voms:s.voms ? {...s.voms,at:s.voms.at.map(map)} : null,cuts:s.cuts?.map((c) => ({...c,ring:c.ring.map(map)}))};
    const line = s.line.map((q) => map(q).slice(0,2)), st = sweepStand(line,[0,0],() => (s.deck ? 0 : -8.4),spec);
    const {aLook,aRow,aPlan,position} = st.geo.attributes;
    if (under) for (let i=0;i<aLook.count;i++) if (aLook.getY(i)===-1) aRow.setXY(i,position.getY(i),0);
    if (s.side==='E' && (s.mark || !s.line)) for (let i=0;i<aPlan.count;i++) { aPlan.setZ(i,-1); aPlan.setW(i,23.45); }
    base.add(new THREE.Mesh(st.geo,seats));
    const walls = [], wells = [];
    mouthParts(st,spec,walls,wells);
    if (walls.length) base.add(named(new THREE.Mesh(mergeBoxes(walls),bowlConcrete),'Stair mouths'));
    if (wells.length) base.add(named(new THREE.Mesh(mergeBoxes(wells),wellDark),'Stair wells'));
    const steps = bentSteps(st,spec);
    if (steps) base.add(steps);
    // (a deck's rail along its front, one length for each straight part of the line)
    if (s.deck) for (let i=0;i<line.length-1;i++) {
      const [a,b] = [line[i],line[i+1]], len = Math.hypot(b[0]-a[0],b[1]-a[1]);
      if (len<3) continue;
      const run = deckFrame({...spec,frame:{...spec.frame,ends:[i===0,i===line.length-2]}},len,st.depth,st.top);
      run.position.set((a[0]+b[0])/2,0,(a[1]+b[1])/2);
      run.rotation.y = Math.atan2(-(b[1]-a[1]),b[0]-a[0]);
      base.add(run);
    }
    // the walls that climb with the rows at a stand's free ends: 0 the line's first, 1 its last
    for (const e of s.ends || []) {
      const p = line[e ? line.length-1 : 0], q = line[e ? line.length-2 : 1], i = st.pts.reduce((m,v,k) => (Math.hypot(v[0]-p[0],v[1]-p[1]) < Math.hypot(st.pts[m][0]-p[0],st.pts[m][1]-p[1]) ? k : m),0), n = st.normals[i];
      base.add(named(new THREE.Mesh(edgeWall(st.nose,[p,[p[0]+n[0]*st.depth,p[1]+n[1]*st.depth]],behind([p,q]),{foot:s.deck ? null : -0.6,h:0.9}),bowlConcrete),'End wall'));
    }
    // The wall before the front row at the two ends of the field (from x0 to x1): white (2007 and 2008, advertisers' marks left out), padded
    // (photographs of 2012, 2013 and 2020), its pads plain (August 2025). It stops at the way onto the field (`cut`)
    if (s.wall) {
      const [x0,x1,z,cut=x1] = s.wall, span = (a,b) => ({wide:b-a,m:map([(a+b)/2,z])}), left = span(x0,cut), out = Math.sign(left.m[1]);
      const place = (o,m,y0,y1) => { const g = new THREE.Group(); g.add(o); g.position.set(m[0],0,m[1]-out*0.14); g.rotation.y = out>0 ? 0 : Math.PI; base.add(g); add(g,y0,y1,0.01); };
      const pads = ({wide},plain) => { const g = new THREE.Group(), bar = new THREE.Mesh(new THREE.BoxGeometry(wide,1.64,0.16),padMat), f = endPads(wide,1.64,plain); bar.name = f.name = 'Wall pads'; f.rotation.y = Math.PI; f.position.z = -0.085; g.add(bar,f); g.position.y = 0.86; return g; };
      const white = named(new THREE.Mesh(new THREE.BoxGeometry(left.wide,1.78,0.16),endWhite),'End wall'); white.position.y = 0.91;
      place(white,left.m,2007,2012); place(pads(left),left.m,2012,2025); place(pads(left,true),left.m,2025,99999);
      if (cut<x1) { const b = named(new THREE.Mesh(new THREE.BoxGeometry(0.6,1.76,0.2),fieldBrick),'Field wall by the way out'); b.position.y = 0.88; place(b,map([x1-0.2,z]),2007,99999); }
    }
    let ring = s.ring ? s.ring.map(map) : st.outline;
    // Project the actual deck and mitred bowl corners through the same
    // hierarchy as the seats. Blueprint and walk collision use world metres.
    ring = ring.map(([x,z]) => {
      const v = base.localToWorld(new THREE.Vector3(x,0,z));
      return [v.x,v.z];
    });
    stadiumOutlines.push({ ring, from:s.y, to:s.g ?? 99999,
      kind:s.deck ? 'deck' : 'stand', id:(s.key || s.side) + s.y });
    add(group,s.y,s.g??99999,s.y===2024 ? 0.01 : 0.85);
  }
}
