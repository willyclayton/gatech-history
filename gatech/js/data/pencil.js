// Bank of America Plaza (the "pencil building") as the 2018 lidar survey measured it
// (guidebook 4.28). Heights are the survey's, in the model's frame (metres above Tech Tower's
// ground; the street here is at about 14). Plans are in the tower's own frame: u and v along
// its faces, which stand at 45.5 degrees to the frame's axes, from its centre.
export const PENCIL = {
  on: 'USGS lidar survey (2018): the corner steps, the roof, the crown and the obelisk',
  c: [799.45, 196.42], deg: 45.5,
  // the shaft: a square of 50.2 m with stepped corners. One corner's steps, from the +u face to
  // the +v face, for the three plans; the lower two reach further into the corner and end lower.
  shaft: { top: 244.6, notch: [[25.1, 12.7], [19, 12.7], [19, 19], [12.7, 19], [12.7, 25.1]] },
  // the corner pieces that end below the roof (rectangles [u0, v0, u1, v1]; each is mirrored
  // across the corner's diagonal and turned to the four corners)
  corners: [
    { top: 226.6, box: [19, 12.7, 25.1, 16] },
    { top: 183.1, box: [19, 16, 25.1, 18.6] },
  ],
  // the crown: eight-sided, its section at a height the square |u|, |v| <= a cut by the
  // corners |u| + |v| <= d: [height, a, d] (98th percentiles of the returns in 2 m bands)
  crown: [[250, 25.1, 35.4], [256, 22.8, 31.2], [264, 18.7, 24.7], [272, 14.8, 18.4], [280, 11.7, 13.3], [288, 9.0, 9.8], [296, 5.4, 6.2], [300, 4.6, 5.7]],
  // the closed levels inside it (the survey's dense levels): [from, to, a, d]
  decks: [[244.6, 250, 24.3, 34.4], [250, 257, 22.3, 28], [257, 270, 12.5, 21]],
  // the obelisk: half its width at its foot and under its point, and the highest return
  obelisk: { y0: 300, a0: 2.0, y1: 322, a1: 1.0, tip: 324.3 },
};
const A = (PENCIL.deg * Math.PI) / 180, CA = Math.cos(A), SA = Math.sin(A);
// the tower's frame to the model's
export const pencilXZ = ([u, v]) => [PENCIL.c[0] + u * CA - v * SA, PENCIL.c[1] + u * SA + v * CA];
const turn = (pts, k) => pts.map(([u, v]) => (k === 0 ? [u, v] : k === 1 ? [-v, u] : k === 2 ? [-u, -v] : [v, -u]));
// the shaft's outline (a corner's steps, turned four times)
export function pencilShaft() {
  const ring = [];
  for (let k = 0; k < 4; k++) ring.push(...turn(PENCIL.shaft.notch, k));
  return ring.map(pencilXZ);
}
// the corner pieces: [{ top, ring }]
export function pencilCorners() {
  const out = [];
  PENCIL.corners.forEach(({ top, box: [u0, v0, u1, v1] }) => {
    const rect = [[u0, v0], [u1, v0], [u1, v1], [u0, v1]];
    const both = [rect, rect.map(([u, v]) => [v, u]).reverse()];
    for (const r of both) for (let k = 0; k < 4; k++) out.push({ top, ring: turn(r, k).map(pencilXZ) });
  });
  return out;
}
// the eight corners of a section (a, d), anticlockwise from the +u face
export function pencilOct(a, d) {
  const e = Math.max(0.05, Math.min(d - a, a));
  return [[a, -e], [a, e], [e, a], [-e, a], [-a, e], [-a, -e], [-e, -a], [e, -a]];
}
