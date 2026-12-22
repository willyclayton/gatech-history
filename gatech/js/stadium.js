// Grant Field, era by era: the stands, the track, the press box and the lights as the photographs
// and maps of each period show them (data/stadium.js; the evidence is in evidence/grant-field/).
//
// A stand is a stepped profile swept along the line of its front row. The line may be straight
// (a side stand), bent (a mitred corner) or curved (the horseshoe of 1925), so one routine draws
// every stand there has been; what differs is data: the line, the rows, the rake, what the back is
// (an arcade on the street, a wall, a steel frame, a bank of earth), and the years it stood.
import * as THREE from 'three';
import { mulberry32 } from '../../shared/engine/util.js';
import { BUILD } from './buildings.js';

// game day: the stands full (1 = full), drawn in the seats' own shader (no geometry)
export const CROWD = { uBreeze: { value: 0 }, uCrowd: { value: 0 } };

// seat tones (aLook.x): 0 aluminium benches (today), 1 concrete tiers with plank benches,
//                       2 timber bleachers, 3 concrete tiers with dark-painted seat boards
// backs (aLook.y):      0 a concrete frame (piers, floor bands, openings), 1 an arcade of round
//                       arches, 2 a plain wall with pilasters, 3 an open steel frame, 4 boards,
//                       5 a press box (a band of windows), 6 an earth bank (grass)
//                       7 white stucco with round-arched gateways, 8 white stucco
export const SEAT = { aluminium: 0, concrete: 1, timber: 2, dark: 3 };
export const BACK = { frame: 0, arcade: 1, wall: 2, steel: 3, boards: 4, pressbox: 5, bank: 6, gates: 7, stucco: 8 };

export const seatsMaterial = ({ painted = true } = {}) => {
  const m = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.85 });
  m.onBeforeCompile = (sh) => {
    sh.uniforms.uBreeze = CROWD.uBreeze; sh.uniforms.uCrowd = painted ? CROWD.uCrowd : { value: 0 }; sh.uniforms.uGT = BUILD.uGT;
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nattribute vec2 aRow; attribute float aAlong; attribute vec4 aLook; attribute vec4 aPlan; varying vec2 vRow; varying vec3 vSW; varying float vAlong; varying vec4 vLook; varying vec4 vPlan;')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\nvRow = aRow; vAlong = aAlong; vLook = aLook; vPlan = aPlan;')
      .replace('#include <fog_vertex>', '#include <fog_vertex>\nvSW = (modelMatrix * vec4(transformed, 1.0)).xyz;');
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nuniform float uBreeze, uCrowd, uGT; varying vec2 vRow; varying vec3 vSW; varying float vAlong; varying vec4 vLook; varying vec4 vPlan;\nfloat hCrowd(vec2 p) { return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }')
      .replace('#include <map_fragment>', `#include <map_fragment>
        {
          vec3 c;
          float seat = vLook.x, back = vLook.y;
          float aisleEvery = vPlan.x > 0.5 ? vPlan.x : 14.0;
          bool seating = vRow.y > 0.15;
          if (vRow.y > 0.5) {
            // treads in rows
            float r = fract(vRow.x);
            float fwr = max(fwidth(vRow.x), 1e-4);
            if (seat < 0.5) {
              // aluminium bench seating, the riser edge in shadow
              c = mix(vec3(0.6, 0.61, 0.62), vec3(0.4, 0.4, 0.39), smoothstep(0.7 - fwr, 0.7 + fwr, r));
              c *= 1.0 - (1.0 - smoothstep(0.02, 0.2, fwr)) * step(0.9, r) * 0.3;
              c = mix(c, vec3(0.54, 0.55, 0.555), smoothstep(0.25, 0.6, fwr));
            } else if (seat < 1.5) {
              // concrete tiers, a plank bench along the back of each: weathered wood on pale concrete
              float plank = smoothstep(0.52 - fwr, 0.52 + fwr, r) * (1.0 - smoothstep(0.86 - fwr, 0.86 + fwr, r));
              c = mix(vec3(0.63, 0.62, 0.58), vec3(0.42, 0.38, 0.32), plank);
              c *= 1.0 - (1.0 - smoothstep(0.02, 0.2, fwr)) * step(0.93, r) * 0.25;
              c = mix(c, vec3(0.565, 0.55, 0.51), smoothstep(0.25, 0.6, fwr));
            } else if (seat < 2.5) {
              // timber bleachers: a seat board and a foot board, daylight between
              float board = step(r, 0.36) + step(0.55, r) * step(r, 0.9);
              c = mix(vec3(0.2, 0.17, 0.14), vec3(0.5, 0.42, 0.32), board);
              c = mix(c, vec3(0.4, 0.34, 0.27), smoothstep(0.25, 0.6, fwr));
            } else if (seat > 3.5) {
              // chair-back seats in navy on concrete treads (Russ Chandler Stadium from 2002)
              float chair = smoothstep(0.4 - fwr, 0.4 + fwr, r) * (1.0 - smoothstep(0.86 - fwr, 0.86 + fwr, r));
              c = mix(vec3(0.6, 0.59, 0.56), vec3(0.09, 0.13, 0.25), chair);
              c *= 1.0 - (1.0 - smoothstep(0.02, 0.2, fwr)) * step(0.92, r) * 0.25;
              c = mix(c, vec3(0.3, 0.32, 0.37), smoothstep(0.25, 0.6, fwr));
            } else {
              // concrete tiers, the seat boards painted dark (the east and south stands of 1924-25)
              float plank = smoothstep(0.34 - fwr, 0.34 + fwr, r) * (1.0 - smoothstep(0.9 - fwr, 0.9 + fwr, r));
              c = mix(vec3(0.5, 0.49, 0.45), vec3(0.17, 0.19, 0.17), plank);
              c = mix(c, vec3(0.29, 0.3, 0.28), smoothstep(0.25, 0.6, fwr));
            }
          } else if (vRow.y > 0.4) {
            // a walkway: a cross-aisle or the concourse along the top
            c = vec3(0.6, 0.59, 0.56);
          } else if (vRow.y > 0.15) {
            // the risers between the rows
            // (a riser's first number: the rows below it, and how far up it: sweepStand)
            float rh = vRow.x - floor(vRow.x - 0.0005);
            float fwy = max(fwidth(vRow.x), 1e-4);
            if (seat < 0.5) {
              float edge = smoothstep(0.55 - fwy, 0.55 + fwy, rh);
              c = mix(vec3(0.2, 0.2, 0.21), vec3(0.74, 0.75, 0.76), edge);
              c = mix(c, vec3(0.5, 0.5, 0.5), smoothstep(0.3, 0.8, fwy));
            } else if (seat < 1.5) {
              c = vec3(0.5, 0.49, 0.455);
            } else if (seat < 2.5) {
              c = mix(vec3(0.1, 0.09, 0.08), vec3(0.42, 0.35, 0.27), step(0.72, rh));
            } else if (seat > 3.5) {
              c = vec3(0.55, 0.54, 0.51);
            } else {
              c = vec3(0.4, 0.39, 0.36);
            }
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
            // an open steel frame: columns, a diagonal brace in every bay, the dark under the seats
            float bw = max(vLook.z, 2.0);
            float u = fract(vAlong / bw), v = vRow.x / max(vLook.w, 0.1);
            float col = step(u, 0.05) + step(0.95, u);
            float brace = 1.0 - smoothstep(0.0, 0.035, abs(u - fract(v * 2.0)));
            float beam = step(0.94, fract(v * 2.0));
            float far = smoothstep(0.15, 0.5, fwidth(vAlong / bw));
            c = mix(vec3(0.1, 0.1, 0.11), vec3(0.42, 0.44, 0.45), clamp(col + brace + beam, 0.0, 1.0) * (1.0 - far));
            c = mix(c, vec3(0.2, 0.2, 0.21), far);
          } else if (back > 1.5) {
            // a concrete wall: pilasters, a coping, a board-marked face
            float bw = max(vLook.z, 2.0);
            float u = fract(vAlong / bw);
            float pil = step(u, 0.07) + step(0.93, u);
            float cope = step(vLook.w - 0.45, vRow.x);
            c = vec3(0.6, 0.59, 0.55) * (0.94 + 0.06 * step(0.5, fract(vRow.x / 1.2)));
            c *= 1.0 + 0.1 * max(pil, cope);
            c *= 1.0 - 0.18 * (1.0 - smoothstep(0.0, 1.6, vRow.x));       // rain-stained at the foot
          } else if (back > 0.5) {
            // an arcade of round arches on the street: piers, the arches' dark, a cornice
            float bw = max(vLook.z, 2.0), H = max(vLook.w, 1.0);
            float u = (fract(vAlong / bw) - 0.5) * bw;                    // metres from the bay's middle
            float hw = bw * 0.34;
            float spring = min(H * 0.5, 3.4);
            float inArch = step(abs(u), hw) * step(vRow.x, spring) + step(length(vec2(u, vRow.x - spring)), hw) * step(spring, vRow.x);
            inArch = clamp(inArch, 0.0, 1.0) * step(0.15, vRow.x);
            float far = smoothstep(0.2, 0.6, fwidth(vAlong / bw));
            c = vec3(0.64, 0.62, 0.57) * (0.95 + 0.05 * step(0.5, fract(vRow.x / 1.1)));
            c *= 1.0 + 0.1 * step(H - 0.5, vRow.x);                       // the cornice
            // a second tier of openings where the wall is tall enough
            float up = vRow.x - (spring + hw + 1.1);
            float tier2 = step(0.0, up) * step(up, min(2.6, H - (spring + hw + 1.1) - 0.9)) * step(abs(u), hw * 0.8);
            c = mix(c, vec3(0.1, 0.1, 0.11), max(inArch, tier2) * (1.0 - far));
            c = mix(c, vec3(0.4, 0.39, 0.36), far * 0.6);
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
          if (seating) {
            // Contact shadows below benches and alternating weathering on sections.
            float rowPhase = fract(vRow.x);
            float detail = 1.0 - smoothstep(0.12, 0.48, fwidth(vRow.x));
            float shadow = (1.0 - smoothstep(0.0, 0.32, rowPhase)) * detail;
            float section = hCrowd(vec2(floor(vAlong / 3.6), floor(vRow.x)));
            c *= 1.0 - 0.24 * shadow + (section - 0.5) * 0.095 * detail;
            // the aisles: stepped concrete along the stand
            float al = abs(fract(vAlong / aisleEvery + 0.5) - 0.5) * 2.0;
            float fa = fwidth(vAlong / aisleEvery);
            float aw = 1.0 - 1.26 / aisleEvery;                           // an aisle about 1.2 m wide
            c = mix(c, vec3(0.6, 0.59, 0.56) * (seat > 1.5 && seat < 2.5 ? 0.75 : 1.0), smoothstep(aw - fa, aw + fa, al) * (1.0 - smoothstep(0.03, 0.09, fa)));
            // vomitories: the dark mouths of the tunnels through the stand (vPlan: first row, rows, spacing)
            if (vPlan.w > 0.5) {
              float vr = vRow.x - vPlan.y;
              float vu = abs(fract(vAlong / vPlan.w + 0.5) - 0.5) * vPlan.w;
              if (vr > 0.0 && vr < vPlan.z && vu < 1.5) c = mix(vec3(0.07, 0.07, 0.08), vec3(0.62, 0.61, 0.57), step(1.2, vu) + step(vPlan.z - 0.5, vr));
            }
          }
          // game day: a spectator on most seats (a seat every 0.5 m along a row), drawn on the
          // stand's own faces: on the tread the legs, the lap and shoulders and the head from above;
          // on the riser behind, the back and shoulders; on the front of the tread above, the head
          // that stands over that riser. Shirts in the school's gold, white and navy; hair, caps and
          // skins of several tones; the aisles clear. (Until 9 December 2026 a square of shirt and
          // a square of head on the tread alone, the risers striped with shirts of row 0.)
          if (uCrowd > 0.0 && seating && !(vRow.y > 0.4 && vRow.y < 0.5)) {
            bool onTread = vRow.y > 0.5;
            float rid = floor(vRow.x - 0.0005), rr = vRow.x - rid;
            bool below = !onTread || rr < 0.3;                 // (the one sitting a row down)
            float own = below ? rid - 1.0 : rid;
            float al = abs(fract(vAlong / aisleEvery + 0.5) - 0.5) * 2.0;
            vec2 cell = vec2(own, floor(vAlong / 0.5));
            float h = hCrowd(cell), h2 = hCrowd(cell + 17.0), h3 = hCrowd(cell + 31.0), h4 = hCrowd(cell + 53.0);
            float near = 1.0 - smoothstep(0.08, 0.3, fwidth(vAlong / 0.5));
            bool tunnel = vPlan.w > 0.5 && own >= vPlan.y && own < vPlan.y + vPlan.z
              && abs(fract(vAlong / max(vPlan.w, 0.1) + 0.5) - 0.5) * vPlan.w < 1.5;
            if (!tunnel && own > -0.5 && al < 1.0 - 1.26 / aisleEvery && h < uCrowd * 0.92) {
              vec3 shirt = h2 < 0.5 ? vec3(0.70, 0.64, 0.41) : h2 < 0.8 ? vec3(0.93, 0.93, 0.9) : h2 < 0.95 ? vec3(0.1, 0.16, 0.3) : vec3(0.3, 0.3, 0.32);
              shirt *= 0.9 + 0.2 * h4;
              vec3 skin = h3 < 0.3 ? vec3(0.78, 0.6, 0.48) : h3 < 0.6 ? vec3(0.66, 0.47, 0.35) : h3 < 0.8 ? vec3(0.45, 0.3, 0.22) : vec3(0.3, 0.2, 0.15);
              vec3 hair = h4 < 0.3 ? vec3(0.1, 0.08, 0.07) : h4 < 0.55 ? vec3(0.28, 0.19, 0.12) : h4 < 0.7 ? vec3(0.62, 0.5, 0.3) : h4 < 0.8 ? vec3(0.55, 0.55, 0.55) : h4 < 0.92 ? vec3(0.70, 0.64, 0.41) : vec3(0.92, 0.92, 0.9);
              vec3 legs = h3 < 0.5 ? vec3(0.16, 0.2, 0.3) : h3 < 0.8 ? vec3(0.6, 0.53, 0.4) : vec3(0.12, 0.12, 0.13);
              // Small asynchronous shifts in the rows, filtered out from afar.
              float sway = 0.052 * sin(uBreeze * (1.2 + h2) + h * 38.0) * near;
              float sx = abs(fract(vAlong / 0.5) - 0.5 + sway) + (h4 - 0.5) * 0.04;   // (from the seat's middle; nobody sits dead centre)
              vec3 p = c; float on = 0.0;
              if (!onTread) {
                // the back: shoulders rounding in to the neck at the top of the riser
                float wd = 0.4 - 0.2 * smoothstep(0.7, 1.0, rr);
                if (sx < wd) { p = shirt * (0.82 + 0.18 * rr); on = 1.0; }
                if (rr > 0.86 && sx < 0.11) p = skin;
              } else if (rr < 0.3) {
                // the head over the riser: the face low, the hair or the cap above
                float e = length(vec2(sx / 0.2, (rr - 0.06) / 0.22));
                if (e < 1.0) { p = rr < 0.1 ? skin : hair; on = 1.0; }
              } else {
                float t = (rr - 0.3) / 0.7;
                if (t < 0.42) { if (sx > 0.07 && sx < 0.3) { p = legs; on = 1.0; } }        // the two thighs
                else if (sx < 0.4 - 0.12 * smoothstep(0.8, 1.0, t)) { p = shirt; on = 1.0; }   // lap and shoulders
                if (t > 0.5 && t < 0.86 && length(vec2(sx / 0.19, (t - 0.68) / 0.18)) < 1.0) p = hair;   // the head from above
              }
              // (far off the figures run together: the shirt's colour over most of the seat)
              c = mix(mix(c, shirt, 0.8), mix(c, p, on), near);
            }
          }
          // the GT switch: Georgia Tech's stands, their frame in old gold
          if (uGT > 0.0 && !seating && !(vRow.y > 0.4)) c = mix(c, vec3(0.86, 0.74, 0.36), 0.8 * uGT);
          diffuseColor.rgb *= pow(c, vec3(2.2)) * 1.6;
        }`);
  };
  m.customProgramCacheKey = () => 'gt-seats13';
  return m;
};

// a raked stand along a straight edge: profile in (out, up) extruded along
// (mitre: the ends run out at 45 degrees, so that a side and an end stand meet in a corner)
// (the stands since 2003, as the lidar survey measured them, and the ballparks' stands)
// (foot: how far below y0 the back wall goes down. 2 m was every stand's, so an upper deck's back
// stopped 2 m under its front row, in the air, and a lower stand's wherever the ground behind was
// more than 2 m under the field: one saw under them; found 9 December 2026)
export function stand(len, rows, { tread = 0.86, riser = 0.42, y0 = 0, out0 = 0, back = 2.0, mitre = 0, foot = 2 } = {}) {
  const pos = [], row = [], idx = [], along = [];
  const P = [];
  // profile points from the front, stepped
  let o = out0, y = y0;
  P.push([o, y0 - 2, 0]);
  P.push([o, y + 1.1, 0]);
  for (let i = 0; i < rows; i++) { P.push([o, y + 1.1 + riser, 0]); y += riser; P.push([o + tread, y + 1.1, i + 1]); o += tread; }
  P.push([o + back, y + 1.1, -1]);
  P.push([o + back, y0 - foot, -1]);
  // extrude: top surface (steps) and the back wall
  const L = (oo) => len / 2 + mitre * Math.max(0, oo - out0);
  for (let i = 0; i < P.length - 1; i++) {
    const [o1, y1, r1] = P[i], [o2, y2, r2] = P[i + 1];
    void r1;
    const base = pos.length / 3;
    const isTread = Math.abs(y1 - y2) < 1e-3 && r2 > 0;
    const isRiser = !isTread && Math.abs(o1 - o2) < 1e-3 && i > 0 && i < P.length - 2;
    for (const [oo, yy] of [[o1, y1], [o2, y2]]) for (const sg of [-1, 1]) { pos.push(sg * L(oo), yy, oo); along.push(sg * L(oo)); row.push(isTread ? (r2 - 1) + (oo - o1) / tread : isRiser ? (i - 1) / 2 + (yy - Math.min(y1, y2)) / Math.abs(y2 - y1) : 0, isTread ? 1 : isRiser ? 0.3 : 0); }
    idx.push(base, base + 2, base + 1, base + 1, base + 2, base + 3);
  }
  // the two ends (planar, slanted when mitred)
  const tris = THREE.ShapeUtils.triangulateShape(P.map(([oo, yy]) => new THREE.Vector2(oo, yy)), []);
  for (const sg of [-1, 1]) {
    const base = pos.length / 3;
    for (const [oo, yy] of P) { pos.push(sg * L(oo), yy, oo); along.push(sg * L(oo)); row.push(0, 0); }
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
  return { geo: g, top: y + 1.1, depth: o + back - out0 };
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
function profile({ rows, tread = 0.76, riser = 0.4, y0 = 0, front = 1.1, walks = [], topWalk = 0, parapet = 1.0, steeper = null }) {
  const P = [];
  let o = 0, y = y0 + front, r = 0;
  P.push({ o, y: null, kind: 'foot' });                        // the foot of the front wall (on the ground)
  P.push({ o, y, kind: 'wall' });
  for (let i = 0; i < rows; i++) {
    const w = walks.find((q) => q.after === i);
    if (w) { P.push({ o: o + w.w, y, kind: 'walk' }); o += w.w; }
    y += steeper && i >= steeper.from ? steeper.riser : riser; P.push({ o, y, kind: 'riser', row: r });
    o += tread; r += 1; P.push({ o, y, kind: 'tread', row: r });
  }
  if (topWalk) { o += topWalk; P.push({ o, y, kind: 'walk' }); }
  const top = y;
  if (parapet) { P.push({ o, y: y + parapet, kind: 'riserPlain' }); P.push({ o: o + 0.3, y: y + parapet, kind: 'walk' }); o += 0.3; }
  P.push({ o, y: null, kind: 'back' });                          // down the back to the ground
  return { P, depth: o, top, rim: y + (parapet || 0) };
}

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

// Sweep a stand along its front row.
//   pts      the front row's line, frame metres, relative to `origin` ([x, z] each)
//   centre   a point on the field's side of the line (the stand rises away from it)
//   groundAt (x, z) -> the ground's height relative to the field's level, at the stand's back
//   spec     { rows, tread, riser, y0, front, walks: [{ after, w }], topWalk, parapet,
//              seat, back, bay, aisle, voms: { row, rows, every }, mark: [x, z] (a point where an
//              aisle meets the front row: the aisles and vomitories are counted from it),
//              rim: a line the back may not pass (a stand squeezed against a street has fewer
//              rows there: the upper rows stop at the rim),
//              steeper: { from, riser } (the rows from that one up rise more),
//              deck: true (an upper deck: its front is a fascia in the air, its underside a
//              sloping soffit; only its back comes down to the ground) }
// Returns { geo, top, depth, outline } (outline: the stand's footprint, for the plan).
export function sweepStand(pts, centre, groundAt, spec) {
  pts = orient(pts, centre);
  const N = offsets(pts, centre);
  const n = pts.length;
  const tread = spec.tread ?? 0.76;
  const full = profile(spec);
  // rows at each point of the line: all of them, or as many as fit inside the rim
  const rowsAt = pts.map((p, i) => {
    if (!spec.rim) return spec.rows;
    const k = Math.hypot(N[i][0], N[i][1]);
    const d = rayToLine(p, [N[i][0] / k, N[i][1] / k], spec.rim) / k;
    if (!Number.isFinite(d)) return spec.rows;
    const walks = (spec.walks || []).reduce((s, w) => s + w.w, 0);
    return Math.max(2, Math.min(spec.rows, Math.floor((d - walks - 0.3) / tread)));
  });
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
  const sf = s.map((v) => v - zero);
  const at = (i, o) => [pts[i][0] + N[i][0] * o, pts[i][1] + N[i][1] * o];
  const seat = spec.seat ?? SEAT.concrete, back = spec.back ?? BACK.wall, bay = spec.bay ?? 6;
  const aisle = spec.aisle ?? 14, vom = spec.voms || null;
  const pos = [], row = [], along = [], look = [], plan = [];
  const push = (x, y, z, r0, r1, al, lk) => { pos.push(x, y, z); row.push(r0, r1); along.push(al); look.push(seat, lk[0], lk[1], lk[2]); plan.push(aisle, vom ? vom.row : 0, vom ? vom.rows : 0, vom ? vom.every : 0); };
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
      const p0 = at(i, pr.depth + 0.2), p1 = at(i + 1, pr.depth + 0.2), m = Math.max(1, Math.ceil(Math.hypot(p1[0] - p0[0], p1[1] - p0[1]) / 4));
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
      const v = (q, j) => {
        const e = j - i;                                             // 0 or 1: which end of the span
        const [x, z] = at(j, q.o);
        const y = q.y === null ? (isBack ? gB[e] : gFront[j]) : q.y;
        let r0 = 0, r1 = 0, al = sf[j], lk = [0, 0, 0];
        if (b.kind === 'tread') { r0 = (b.row - 1) + (q === b ? 1 : 0); r1 = 1; }
        else if (b.kind === 'walk') { r0 = 0; r1 = 0.45; }
        else if (b.kind === 'riser') { r0 = b.row + (q === b ? 1 : 0); r1 = 0.3; }
        else if (b.kind === 'riserPlain' || isFoot) { r0 = y - (isFoot ? gFront[j] : a.y); r1 = 0; lk = [BACK.wall, 3, pr.rim]; }
        else if (isBack) {
          // the back: height above its own foot, the wall's whole height, the distance along it
          const H = Math.max(0.5, pr.rim - gB[e]);
          r0 = y - gB[e]; r1 = 0; lk = [back, bay, H]; al = sb[e] - sbRun / 2;
        }
        return [x, y, z, r0, r1, al, lk];
      };
      quad(v(a, i), v(a, i + 1), v(b, i), v(b, i + 1));
    }
    if (deck) {
      // the underside: from the foot of the fascia up to the back, facing down
      const f0 = at(i, 0), f1 = at(i + 1, 0), b0 = at(i, pr.depth), b1 = at(i + 1, pr.depth);
      const lk = [BACK.steel, bay, 6];
      quad([f1[0], yFascia, f1[1], 0, 0, sf[i + 1], lk], [f0[0], yFascia, f0[1], 0, 0, sf[i], lk], [b1[0], ySoffit, b1[1], 5.5, 0, sf[i + 1], lk], [b0[0], ySoffit, b0[1], 5.5, 0, sf[i], lk]);
    }
  }
  // where two spans differ in depth (rows stopped by the rim), and at the two ends: a face across
  const endLook = spec.endBack ?? (back === BACK.arcade || back === BACK.bank ? BACK.wall : back);
  const face = (i, pr, gb, from = 0) => {
    const ring = pr.P.filter((q) => q.o >= from - 1e-6).map((q, k, arr) => ({ o: q.o, y: q.y === null ? (k === arr.length - 1 ? gb : gFront[i]) : q.y }));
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
  g.computeVertexNormals();
  const backLine = [];
  for (let i = 0; i < n; i++) { const d = spanInfo[Math.min(i, n - 2)].pr.depth; backLine.push(at(i, d)); }
  const outline = [...pts.map((p) => [p[0], p[1]]), ...backLine.slice().reverse()];
  return { geo: g, top: full.top, rim: full.rim, depth: full.depth, outline, backLine, pts, sf, normals: N };
}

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
// Build every dated piece of the stadium (data/stadium.js) round the field. `add(obj, from, to,
// grow)` puts an object on the clock (landmarks.js); `terrain.heightAt` gives the ground.
// Returns { outlines, lit }: outlines for the plan ([{ ring, hole, from, to, kind, id }]), and the
// lamps' materials (lit at night).
export function buildGrantField({ data, terrain, frame, origin, add, seats }) {
  const [ox, gy, oz] = origin;
  const rel = (p) => [p[0] - ox, p[1] - oz];
  const centre = rel(data.centre);
  const groundAt = (x, z) => terrain.heightAt(x + ox, z + oz) - gy;
  const outlines = [];
  const stands = {};
  // A piece from before the field was graded (1913, the first of data.fields) stands on the
  // hillside as it then was, not on the level of the field since: the highest ground along its
  // line in its own year (its feet go down to the rest). Until 9 December 2026 the stands of the
  // map of 1911 were set on today's level, and three of the four were under the slope, a roof
  // showing above it.
  const graded = data.fields?.[0]?.y ?? 1913;
  const liftOf = (p) => {
    const q = p.on ? data.pieces.find((o) => o.id === p.on) || p : p;
    if (!(q.y < graded) || !q.line) return 0;
    return Math.max(...linePoints(q.line).map(([x, z]) => terrain.heightAt(x, z, 0, q.y))) - gy;
  };
  const hold = (obj, p, grow = 0.85) => { const g = new THREE.Group(); g.add(obj); g.position.y = liftOf(p); frame.add(g); add(g, p.y, p.g ?? 99999, grow); return g; };
  // (a piece of an earlier year costs a phone nothing until that year is shown: its geometry is
  // made when the year bar first reaches it (landmarks.js calls userData.wake on showing it).
  // All the stands of 1911-1967 together are 2 MB of vertices, and there will be many such pieces)
  const asleep = (make, material, p) => { const m = new THREE.Mesh(EMPTY, material); const g = hold(m, p); g.userData.wake = () => { m.geometry = make(); }; return g; };
  const note = (ring, p, kind, extra = {}) => outlines.push({ ring: ring.map(([x, z]) => [x + ox, z + oz]), from: p.y, to: p.g ?? 99999, kind, id: p.id, ...extra });
  const concrete = new THREE.MeshStandardMaterial({ color: 0xb4b0a6, roughness: 0.9 });
  const steel = new THREE.MeshStandardMaterial({ color: 0x6f7376, roughness: 0.6, metalness: 0.4 });
  const timber = new THREE.MeshStandardMaterial({ color: 0x6b5b47, roughness: 0.95 });
  const roofing = { tar: new THREE.MeshStandardMaterial({ color: 0x3d3b39, roughness: 0.95, side: THREE.DoubleSide }), white: new THREE.MeshStandardMaterial({ color: 0xd9d6cc, roughness: 0.8, side: THREE.DoubleSide }) };
  const lamps = new THREE.MeshStandardMaterial({ color: 0xd9dde0, roughness: 0.4, metalness: 0.4, emissive: 0xfff2cc, emissiveIntensity: 0 });
  const cinder = new THREE.MeshStandardMaterial({ color: 0x4a4541, roughness: 1, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 });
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
  for (const p of data.pieces) {
    const c = p.centre ? rel(p.centre) : centre;
    if (p.kind === 'stand') {
      const pts = linePoints(p.line).map(rel);
      const spec = { ...p, rim: p.rim ? linePoints(p.rim).map(rel) : null, mark: p.mark ? rel(p.mark) : null };
      const up = liftOf(p), gAt = up ? (x, z) => terrain.heightAt(x + ox, z + oz, 0, p.y) - gy - up : groundAt;
      const st = sweepStand(pts, c, gAt, spec);
      st.geo.dispose(); st.geo = null;
      stands[p.id] = { ...st, p };
      asleep(() => sweepStand(pts, c, gAt, spec).geo, seats, p);
      note(st.outline, p, p.deck ? 'deck' : 'stand');
      const S = stands[p.id];
      const tread = p.tread ?? 0.76, riser = p.riser ?? 0.4;
      const geos = [];
      // vomitories: a pair of wing walls at each mouth (the stair well between them is painted dark)
      if (p.voms && p.voms.walls !== false) {
        const v = p.voms;
        const walkBefore = (r) => (p.walks || []).filter((w) => w.after <= r).reduce((q, w) => q + w.w, 0);
        const o0 = v.row * tread + walkBefore(v.row), y0 = (p.y0 ?? 0) + (p.front ?? 1.1) + v.row * riser;
        const h = v.h ?? 2.2, len = Math.min(v.rows * tread, h / riser * tread);
        for (let k = Math.ceil(S.sf[0] / v.every); k * v.every <= S.sf[S.sf.length - 1]; k++) {
          const q = along(S, k * v.every);
          for (const side of [-1.5, 1.5]) {
            // a wall 0.3 m thick, from the mouth back to where the seats reach its top
            const w = new THREE.BoxGeometry(0.3, h, len);
            w.rotateY(Math.atan2(q.nx, q.nz));
            w.translate(q.x + q.tx * side + q.nx * (o0 + len / 2), y0 + h / 2, q.z + q.tz * side + q.nz * (o0 + len / 2));
            geos.push(w);
          }
          // and a lintel over the back of the mouth
          const lt = new THREE.BoxGeometry(3.3, 0.35, 0.5);
          lt.rotateY(Math.atan2(q.nx, q.nz));
          lt.translate(q.x + q.nx * (o0 + len), y0 + h - 0.1, q.z + q.nz * (o0 + len));
          geos.push(lt);
        }
      }
      if (geos.length) hold(new THREE.Mesh(mergeBoxes(geos), concrete), p);
      // an upper deck's columns: a row under the fascia and one half way back, in every bay
      if (p.deck && p.columns !== false) {
        const cols = [], bay = p.bay ?? 8;
        const yF = (p.y0 ?? 0) + (p.front ?? 1.1) - (p.fascia ?? 1.5);
        for (let sAt = S.sf[0] + bay / 2; sAt < S.sf[S.sf.length - 1]; sAt += bay) {
          const q = along(S, sAt);
          for (const [o, top] of [[1.2, yF + 0.6], [S.depth * 0.5, yF + (S.top - yF) * 0.42]]) {
            const x = q.x + q.nx * o, z = q.z + q.nz * o, g0 = Math.min(0, groundAt(x, z)) - 0.5;
            const b = new THREE.BoxGeometry(0.45, top - g0, 0.45);
            b.translate(x, (top + g0) / 2, z);
            cols.push(b);
          }
        }
        if (cols.length) hold(new THREE.Mesh(mergeBoxes(cols), steel), p);
      }
    } else if (p.kind === 'box') {
      // a press box (or any long box) on a stand: between two fractions of its length, at its rim
      const S = stands[p.on];
      if (!S) continue;
      const y0 = p.y0 ?? S.top, o0 = p.o0 ?? S.depth - p.w;
      const line = clipLine(S.pts, p.from ?? 0, p.to ?? 1);
      asleep(() => sweepBox(line, rel(S.p.centre || data.centre), o0, o0 + p.w, y0, y0 + p.h, { look: p.look ?? BACK.pressbox, bay: p.bay ?? 3, floor: true }), seats, p);
    } else if (p.kind === 'roof') {
      // a cover over the back rows of a stand: a slab on posts (the timber cover of 1915)
      const S = stands[p.on];
      if (!S) continue;
      const tread = S.p.tread ?? 0.76, riser = S.p.riser ?? 0.4;
      const o0 = S.depth - p.w, y0 = S.top + (p.up ?? 3);
      const line = clipLine(S.pts, p.from ?? 0, p.to ?? 1);
      const g = sweepBox(line, rel(S.p.centre || data.centre), o0, S.depth + (p.over ?? 0.4), y0, y0 + (p.t ?? 0.3), { look: BACK.boards, floor: true });
      hold(new THREE.Mesh(g, roofing[p.tone || 'tar']), p);
      // the posts along its front edge, standing on the seats there
      const posts = [], yb = S.top - Math.min(S.top, Math.floor((p.w - 0.4) / tread) * riser);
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
      hold(new THREE.Mesh(mergeBoxes(posts), timber), p);
    } else if (p.kind === 'track') {
      const outer = oval(p.c[0] - ox, p.c[1] - oz, p.half, p.rOut), inner = oval(p.c[0] - ox, p.c[1] - oz, p.half, p.rIn);
      const m = new THREE.Mesh(ringBand(outer, inner, 0.33), cinder);
      m.receiveShadow = true;
      const g = hold(m, p, 0.3); g.traverse((o) => { o.castShadow = false; });
      note(outer, p, 'track', { hole: inner.map(([x, z]) => [x + ox, z + oz]) });
    } else if (p.kind === 'lights') {
      for (const [x, z, h, base] of p.at) {
        const t = p.style === 'pylon' ? pylon(h, concrete, lamps) : p.style === 'rack' ? rack(h, steel, lamps, p.bank) : p.style === 'pole' ? pole(h, steel, lamps) : lightTower(h, { mat: steel, lampMat: lamps });
        t.position.set(x - ox, base ?? groundAt(x - ox, z - oz), z - oz);
        const bank = t.userData.bank;
        // (across the field; a corner's pole at the field's middle)
        if (bank) { t.updateMatrixWorld(true); bank.lookAt(new THREE.Vector3(data.centre[0], gy + 1, p.style === 'pole' ? data.centre[1] : t.position.z + oz)); }
        hold(t, p);
      }
    } else if (p.kind === 'wall') {
      const pts = linePoints(p.line).map(rel);
      // (ground: true: a wall or a small block standing on the street outside, not on the field's
      // level: its foot on the ground as it lies there, its height above the highest of it)
      const gs = p.ground ? pts.map(([x, z]) => groundAt(x, z)) : [0];
      const y0 = p.ground ? Math.min(...gs) - 0.4 : p.y0 ?? -0.3, y1 = p.ground ? Math.max(...gs) + p.h : p.h;
      asleep(() => sweepBox(pts, c, 0, p.w ?? 0.3, y0, y1, { look: p.look ?? BACK.wall, bay: p.bay ?? 4 }), seats, p);
      if (p.plan !== false) {
        const N = offsets(orient(pts, c), c), o = orient(pts, c), w = p.w ?? 0.3;
        note(w > 1 ? [...o, ...o.map(([x, z], i) => [x + N[i][0] * w, z + N[i][1] * w]).reverse()] : [...pts, ...pts.slice().reverse().map(([x, z]) => [x + 0.01, z + 0.01])], p, w > 1 ? 'stand' : 'wall');
      }
    } else if (p.kind === 'strip') {
      // a strip of cinders laid on the ground as it lies (a sprint straight beyond the level field)
      const xs = p.ring.map((q) => q[0] - ox), zs = p.ring.map((q) => q[1] - oz);
      const x0 = Math.min(...xs), x1 = Math.max(...xs), z0 = Math.min(...zs), z1 = Math.max(...zs);
      const n = Math.max(1, Math.ceil((z1 - z0) / 3)), pos = [], idx = [];
      for (let i = 0; i <= n; i++) { const z = z0 + (z1 - z0) * i / n; for (const x of [x0, x1]) pos.push(x, Math.max(0.33, groundAt(x, z) + 0.14), z); }
      for (let i = 0; i < n; i++) { const a = i * 2; idx.push(a, a + 2, a + 1, a + 1, a + 2, a + 3); }
      const g = new THREE.BufferGeometry();
      g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals();
      const m = new THREE.Mesh(g, cinder); m.receiveShadow = true;
      hold(m, p, 0.3).traverse((o) => { o.castShadow = false; });
      note(p.ring.map(rel), p, 'track');
    } else if (p.kind === 'ramp') {
      // a tight round ramp at the end of a stand: a concrete drum, round-ended (a capsule in plan)
      const [x, z] = rel(p.at), r = p.w / 2, hs = Math.max(0, p.len / 2 - r);
      const ring = oval(x, z, hs, r, 15);
      const sh = new THREE.Shape(ring.map(([a, b]) => new THREE.Vector2(a, -b)));
      const g0 = Math.min(...ring.map(([a, b]) => groundAt(a, b))) - 0.5;
      const g = new THREE.ExtrudeGeometry(sh, { depth: p.top - g0, bevelEnabled: false });
      g.rotateX(-Math.PI / 2); g.translate(0, g0, 0);
      hold(new THREE.Mesh(g, concrete), p);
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

function mergeBoxes(geos) {
  let n = 0; for (const g of geos) n += g.toNonIndexed().attributes.position.count;
  const pos = new Float32Array(n * 3); let o = 0;
  for (const g of geos) { const a = g.toNonIndexed().attributes.position.array; pos.set(a, o); o += a.length; }
  const out = new THREE.BufferGeometry();
  out.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  out.computeVertexNormals();
  return out;
}

// a concrete floodlight pylon: a slender shaft with a bank of lamps on a cross-head
function pylon(h, mat, lampMat) {
  const g = new THREE.Group();
  const shaft = new THREE.Mesh(new THREE.BoxGeometry(0.9, h, 0.7), mat); shaft.position.y = h / 2;
  const bank = new THREE.Mesh(new THREE.BoxGeometry(5.2, 1.5, 0.6), lampMat); bank.position.y = h + 0.5;
  g.add(shaft, bank); g.userData.bank = bank;
  return g;
}

// a steel pole with a cluster of lamp heads at the top (the corners of today's bowl): the top
// of the lamps at h + 1.9
function pole(h, mat, lampMat) {
  const g = new THREE.Group();
  const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.5, h, 10), mat); shaft.position.y = h / 2;
  const bank = new THREE.Mesh(new THREE.BoxGeometry(3.6, 3.0, 0.5), lampMat); bank.position.y = h + 0.4;
  g.add(shaft, bank); g.userData.bank = bank;
  return g;
}

// a rack of lamps on a short steel frame: on the front edge of an upper deck, or on its rim
// (`bank`: [width, height] of the lamps, when measured; else 5.4 x 2.4 m)
function rack(h, mat, lampMat, [bw, bh] = [5.4, 2.4]) {
  const g = new THREE.Group();
  for (const dx of [-bw / 2 + 0.7, bw / 2 - 0.7]) { const leg = new THREE.Mesh(new THREE.BoxGeometry(0.18, h, 0.18), mat); leg.position.set(dx, h / 2, 0); g.add(leg); }
  const bank = new THREE.Mesh(new THREE.BoxGeometry(bw, bh, 0.5), lampMat); bank.position.y = h + 0.6 + (bh - 2.4) / 2;
  g.add(bank); g.userData.bank = bank;
  return g;
}

// A seated crowd for the modern bowl. One instanced draw per deck. Build it
// only when the visitor approaches on game day. Coordinates are stand-local,
// facing -z. The figures are illustrative, not an attendance estimate.
function fanGeometry() {
  const position = [], colors = [], triangles = [];
  function section(y0, z0, w0, d0, y1, z1, w1, d1, tone) {
    const base = position.length / 3;
    for (const [y,z,w,d] of [[y0,z0,w0,d0], [y1,z1,w1,d1]]) {
      for (let i = 0; i < 6; i++) {
        const a = i * Math.PI / 3;
        position.push(w * Math.cos(a), y, z + d * Math.sin(a));
        colors.push(...tone);
      }
    }
    for (let i = 0; i < 6; i++) {
      const a = base + i, b = base + (i + 1) % 6;
      triangles.push(a, a + 6, b, b, a + 6, b + 6);
    }
    for (let i = 1; i < 5; i++) triangles.push(base + 6, base + 7 + i, base + 6 + i);
  }
  section(0.06, -0.32, 0.15, 0.1, 0.48, -0.28, 0.17, 0.11, [0.04,0.06,0.09]);
  section(0.35, -0.12, 0.17, 0.28, 0.51, -0.12, 0.18, 0.28, [0.06,0.08,0.13]);
  section(0.46, 0, 0.18, 0.15, 0.96, -0.07, 0.235, 0.16, [1,1,1]);
  section(0.94, -0.09, 0.085, 0.105, 1.15, -0.1, 0.122, 0.135, [0.52,0.29,0.16]);
  section(1.11, -0.1, 0.124, 0.14, 1.22, -0.1, 0.078, 0.09, [0.05,0.03,0.02]);
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(position, 3));
  g.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
  g.setIndex(triangles);
  g.computeVertexNormals();
  return g;
}

export function modernCrowd() {
  const decks = [];
  let model, material;
  function fill(s) {
    if (!model) {
      model = fanGeometry();
      material = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.95 });
      material.onBeforeCompile = sh => {
        sh.uniforms.uMotion = CROWD.uBreeze;
        sh.vertexShader = 'uniform float uMotion;\n' + sh.vertexShader
          .replace('#include <color_vertex>', `#include <color_vertex>
            float seed = fract(dot(instanceMatrix[3].xz, vec2(0.743, 0.138)));
            if (color.r < 0.99) vColor.rgb = color * (0.45 + seed);
            if (position.y > 1.1 && color.r < 0.1 && seed > 0.66) vColor.rgb = instanceColor;`)
          .replace('#include <begin_vertex>', `#include <begin_vertex>
            transformed.x += 0.046 * smoothstep(0.5, 1.1, position.y) * sin(seed * 31.0 + uMotion * (1.3 + seed));`);
      };
    }
    const matrices = [], palette = [0xd7b762,0xc09944,0xece6d8,0xffffff,0x172d4c,0x102647];
    const random = mulberry32(s.rows * 101 + s.len);
    for (let row = 0; row < s.rows; row++) {
      const half = s.len / 2 + (s.mitre || 0) * row * s.tread;
      for (let x = -half + 0.3; x < half - 0.25; x += 0.53) {
        // Same aisles as the seat shader.
        if (Math.abs(x - Math.round(x / 14) * 14) > 6.36 || random() > 0.91) continue;
        matrices.push([x, (s.y0 || 0) + 1.1 + (row + 1) * s.riser, s.out + (row + 0.68) * s.tread]);
      }
    }
    const mesh = new THREE.InstancedMesh(model, material, matrices.length);
    const matrix = new THREE.Matrix4(), color = new THREE.Color();
    matrices.forEach(([x,y,z],i) => {
      matrix.makeScale(0.9 + 0.16 * random(), 0.85 + 0.24 * random(), 1);
      matrix.setPosition(x, y, z);
      mesh.setMatrixAt(i, matrix);
      mesh.setColorAt(i, color.set(palette[Math.floor(random() * palette.length)]).multiplyScalar(0.55 + 0.4 * random()));
    });
    mesh.receiveShadow = true;
    return mesh;
  }
  const bare = seatsMaterial({ painted: false });
  return {
    register(stand, spec) { decks.push({ stand, spec, original: stand.material }); },
    update(eye, year, detailed = true) {
      for (const d of decks) {
        const near = detailed && CROWD.uCrowd.value && year >= d.spec.y && Math.hypot(eye.x - 180, eye.y + 18, eye.z - 25) < 145;
        if (near && !d.mesh) {
          d.mesh = fill(d.spec);
          d.stand.add(d.mesh);
        }
        if (d.mesh) d.mesh.visible = !!near;
        d.stand.material = near ? bare : d.original;
      }
    },
  };
}
