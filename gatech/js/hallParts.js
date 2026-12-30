// The windows, doors and arches of the halls east of the field, drawn flat in metres (shared/render/elevations.js) from photographs of 1926 to 2019:
// evidence/facades/halls.md says which, and what was measured. Each: [width, height, drawing, height of the sill in it].
import { STONE, GLASS, FRAME, WALL } from '../../shared/render/elevations.js';

// (a window with steel or timber casements has a second drawing TWIN metres higher, the dark sashes that are in it today: the shader takes one or the other)
export const TWIN = 2.4;
const DOOR = [0, 0.75, 0.05];                    // (dark wood and glass)
const S = 0.03, IN = -0.1;

function lights(p, x0, y0, x1, y1, n, dark, mull = 0.09, mat = FRAME) {
  const w = (x1 - x0 - (n - 1) * mull) / n;
  p.rect(x0, y0, x1, y1, mat, IN + (mat === STONE ? 0.06 : 0));
  for (let i = 0; i < n; i++) { const x = x0 + i * (w + mull); if (dark) p.leaf(x, y0, x + w, y1, 1, 2, { edge: 0.06, bar: 0.05, depth: IN - 0.03 }); else p.leaf(x, y0, x + w, y1, w > 0.62 ? 2 : 1, 3, { depth: IN - 0.02 }); }
}
// in a surround of pale stone with toothed edges
const cased = (w, h, n, stone = false) => [w + 0.92, TWIN + h + 0.55, (p) => {
  for (const [y, dark] of [[0, false], [TWIN, true]]) {
    p.toothed(-w / 2, y + 0.04, w / 2, y + 0.25 + h + 0.25, 0.24, 0.18, 0.31, STONE, S);
    p.rect(-w / 2 - 0.3, y + 0.1, w / 2 + 0.3, y + 0.25, STONE, 0.07);
    lights(p, -w / 2, y + 0.25, w / 2, y + 0.25 + h, n, dark, stone ? 0.14 : 0.09, stone ? STONE : FRAME);
  }
}, 0.25];
// plain in the brick, on a white stone sill
const plain = (w, h, n) => [w + 0.3, TWIN + h + 0.3, (p) => {
  for (const [y, dark] of [[0, false], [TWIN, true]]) {
    p.rect(-w / 2 - 0.12, y + 0.07, w / 2 + 0.12, y + 0.22, STONE, 0.06);
    if (dark) lights(p, -w / 2, y + 0.22, w / 2, y + 0.22 + h, n, true);
    else { p.leaf(-w / 2, y + 0.22, w / 2, y + 0.22 + h, w > 1.2 ? 3 : 2, 4, { depth: IN - 0.02, edge: 0.05 }); if (w > 1.2) p.rect(-w / 6 - 0.03, y + 0.22, -w / 6 + 0.03, y + 0.22 + h, FRAME, IN - 0.02); }
  }
}, 0.22];
// lights between thin stone mullions, on a bay's faces (its stone goes on all round)
const mullioned = (w, h, n, rows = 1) => [w + 0.12, h + 0.12, (p) => {
  p.rect(-w / 2 - 0.06, 0, w / 2 + 0.06, h + 0.12, STONE, 0);
  const m = 0.11, k = (w - (n - 1) * m) / n, t = (h - (rows - 1) * m) / rows;
  for (let i = 0; i < n; i++) for (let j = 0; j < rows; j++) { const x = -w / 2 + i * (k + m), y = 0.06 + j * (t + m); p.leaf(x, y, x + k, y + t, k > 0.5 ? 2 : 1, 3, { depth: -0.12, edge: 0.04 }); }
}, 0.06];
const doors = (p, w, spring, rise, head, y = 0) => {
  p.arch(0, y, w, spring, rise, head, DOOR, -0.42);
  p.rect(-0.025, y, 0.025, spring + rise * 0.8, WALL, -0.45);
  for (const s of [-1, 1]) for (const [a, b] of [[0.25, 0.95], [1.1, 1.75]]) p.rect(s * w * 0.25 - w * 0.15, y + a, s * w * 0.25 + w * 0.15, y + b, GLASS, -0.46);
};

export const HALL_PARTS = {
  g10: cased(1.0, 1.6, 1), g14: cased(1.4, 1.6, 2), g17: cased(1.65, 1.65, 2), g19: cased(1.9, 1.65, 2), g30: cased(2.9, 1.65, 4), s6: cased(0.55, 1.3, 1), attic: cased(1.0, 1.1, 2),
  m2: cased(1.35, 1.75, 2, true), m4: cased(2.35, 1.5, 4, true),
  p10: plain(0.95, 1.5, 1), p15: plain(1.45, 1.5, 2), p20: plain(2.0, 1.6, 2),
  b1: mullioned(0.42, 1.65, 1), b3: mullioned(1.25, 1.65, 3), b5: mullioned(2.9, 2.35, 5), b5t: mullioned(2.7, 3.7, 5, 3),
  // the narrow slit in a gable, with the short stone band across it
  slit: [1.5, 1.7, (p) => { p.toothed(-0.13, 0.05, 0.13, 1.5, 0.12, 0.1, 0.3, STONE, S); p.rect(-0.7, 1.12, 0.7, 1.3, STONE, S); p.rect(-0.13, 0.15, 0.13, 1.35, WALL, -0.55); }, 0.15],
  // a doorway under a four-centred arch in a square stone frame
  tdoor: [2.7, 3.4, (p) => {
    p.toothed(-1.05, 0, 1.05, 3.2, 0.1, 0.14, 0.31, STONE, 0.05); p.rect(-1.25, 3.05, 1.25, 3.25, STONE, 0.13); p.rect(-1.0, 2.35, 1.0, 2.95, STONE, 0.0);
    p.arch(0, 0, 1.8, 1.95, 0.72, 'tudor', STONE, 0.0); p.arch(0, 0, 1.62, 1.95, 0.62, 'tudor', STONE, -0.12); doors(p, 1.45, 1.95, 0.52, 'tudor');
  }, 0],
  // two pointed arches of pale stone side by side (Smith's porch)
  parch: [5.2, 4.2, (p) => { for (const x of [-1.27, 1.27]) { p.arch(x, 0, 2.5, 1.9, 2.15, 'pointed', STONE, 0.05); p.arch(x, 0, 1.95, 1.9, 1.72, 'pointed', STONE, -0.12); p.arch(x, 0, 1.7, 1.9, 1.5, 'pointed', WALL, -0.6); } }, 0],
  // the stair's windows one over another in a tall round-headed recess of stone (Glenn, Towers)
  stair: [2.7, 9.4, (p) => {
    p.arch(0, 0, 2.3, 7.95, 1.15, 'round', STONE, 0.04); p.arch(0, 0, 1.7, 7.95, 0.85, 'round', STONE, -0.22);
    for (const y of [1.0, 3.95, 6.9]) p.leaf(-0.68, y, 0.68, y + 1.6, 3, 4, { depth: -0.3, edge: 0.05 });
    p.rect(-0.85, 0, 0.85, 0.12, STONE, 0.05);
  }, 0],
  stairdoor: [2.7, 9.4, (p) => {
    p.arch(0, 0, 2.3, 7.95, 1.15, 'round', STONE, 0.04); p.arch(0, 0, 1.7, 7.95, 0.85, 'round', STONE, -0.22);
    for (const y of [3.6, 6.35]) p.leaf(-0.68, y, 0.68, y + 1.5, 3, 4, { depth: -0.3, edge: 0.05 });
    p.rect(-0.72, 0, 0.72, 2.5, DOOR, -0.42); p.rect(-0.02, 0, 0.02, 2.5, WALL, -0.45); p.rect(-0.55, 1.2, 0.55, 2.2, GLASS, -0.46);
  }, 0],
  // Brittain (photographs of 1928 and 2007): the dining hall's tall window
  hallwin: [2.8, 4.75, (p) => {
    p.toothed(-0.9, 0.0, 0.9, 4.5, 0.2, 0.22, 0.46, STONE, S); p.rect(-1.2, 0.08, 1.2, 0.25, STONE, 0.09); p.rect(-0.9, 0.25, 0.9, 4.2, STONE, -0.06);
    for (const x of [-0.61, 0, 0.61]) {
      p.rect(x - 0.24, 0.25, x + 0.24, 1.2, FRAME, -0.14); p.leaf(x - 0.24, 0.27, x + 0.24, 1.18, 1, 2, { depth: -0.14, edge: 0.04 });
      p.arch(x, 1.32, 0.48, 2.55, 0.42, 'pointed', FRAME, -0.14); p.arch(x, 1.36, 0.4, 2.5, 0.36, 'pointed', GLASS, -0.18);
      for (const y of [1.75, 2.15]) p.rect(x - 0.2, y - 0.012, x + 0.2, y + 0.012, FRAME, -0.15);
      for (const d of [-0.12, 0.12]) p.arch(x + d, 3.12, 0.19, 3.75, 0.22, 'pointed', GLASS, -0.18);
    }
  }, 0.25],
  // the two tall windows of its tower over the oriel, from the stone band up
  lancets: [3.5, 8.75, (p) => {
    p.rect(-1.75, 0, 1.75, 0.38, STONE, 0.08);
    for (const x of [-0.8, 0.8]) {
      p.arch(x, 0.38, 1.36, 7.25, 1.25, 'pointed', STONE, 0.05);
      for (let k = 0; k < 14; k += 2) p.rect(x - 0.8, 0.8 + k * 0.45, x + 0.8, 1.25 + k * 0.45, STONE, 0.05);
      p.arch(x, 2.4, 0.98, 7.2, 0.98, 'pointed', STONE, -0.08);
      p.fill((c) => { for (const [a, b] of [[0, 0.13], [0, -0.13], [0.13, 0], [-0.13, 0]]) { c.moveTo(x + a + 0.13, 7.9 + b); c.arc(x + a, 7.9 + b, 0.13, 0, 7); } }, GLASS, -0.2);
      for (const d of [-0.2, 0.2]) p.arch(x + d, 6.72, 0.3, 7.35, 0.26, 'pointed', GLASS, -0.2);
      p.arch(x, 3.1, 0.72, 6.2, 0.42, 'pointed', FRAME, -0.18); p.arch(x, 3.14, 0.64, 6.16, 0.38, 'pointed', GLASS, -0.22);
      for (const y of [3.7, 4.3, 4.9, 5.5, 6.1]) p.rect(x - 0.32, y - 0.014, x + 0.32, y + 0.014, FRAME, -0.19);
      p.rect(x - 0.4, 2.36, x + 0.4, 2.82, STONE, 0.0); for (const [a, b] of [[-0.2, -0.1], [0, 0.1], [0.2, -0.1]]) p.rect(x + a - 0.06, 2.56 + b * 0.5, x + a + 0.06, 2.68 + b * 0.5, STONE, -0.12);
      p.leaf(x - 0.24, 0.72, x + 0.24, 1.8, 2, 4, { depth: -0.16, edge: 0.035, bar: 0.02 });
    }
  }, 0],
  brdoor: [3.5, 4.5, (p) => {
    p.toothed(-1.35, 0, 1.35, 4.35, 0.12, 0.16, 0.42, STONE, 0.06); p.rect(-1.75, 4.05, 1.75, 4.4, STONE, 0.12);
    p.arch(0, 0, 2.5, 2.35, 1.4, 'pointed', STONE, -0.04); p.arch(0, 0, 2.25, 2.35, 1.22, 'pointed', STONE, -0.18); doors(p, 2.0, 2.35, 1.05, 'pointed', 0.95);
    p.rect(-1.0, 0, 1.0, 0.95, STONE, -0.1);
  }, 0],
  // two arches of the walk under its terrace
  arcade: [3.75, 3.75, (p) => {
    for (const x of [-0.81, 0.81]) { p.arch(x, 0, 1.62, 2.35, 1.25, 'pointed', STONE, 0.03); p.arch(x, 0, 1.3, 2.35, 1.05, 'pointed', STONE, -0.12); p.arch(x, 0, 1.08, 2.35, 0.92, 'pointed', WALL, -0.6); p.rect(x - 0.62, 1.3, x + 0.62, 1.42, STONE, -0.2); p.rect(x - 0.54, 0, x + 0.54, 1.3, WALL, -0.3); }
  }, 0],
};
