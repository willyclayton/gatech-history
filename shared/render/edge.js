import * as THREE from 'three';

// A low wall along the edge where rows stop: over any line across a stand its top keeps h above the edges of the steps, however
// the line slants, and its foot hangs `down` under them, or stands at `foot`. nose: the line of the steps' edges, [[out, y], ...]; out: how far a point lies
// behind the front row. Straight runs come out as one piece, so a wall is some tens of triangles.
export function edgeWall(nose, line, out, { h = 0.9, t = 0.2, down = 0.4, foot = null } = {}) {
  const yAt = (o) => {
    if (o <= nose[0][0]) return nose[0][1];
    let i = 0; while (i < nose.length - 2 && nose[i + 1][0] < o) i++;
    const [a, p] = nose[i], [b, q] = nose[i + 1];
    return b - a < 1e-6 ? q : p + (q - p) * Math.max(0, Math.min(1, (o - a) / (b - a)));
  };
  const at = [];                                                    // [x, z, y, where along]
  let run = 0;
  for (let i = 0; i < line.length - 1; i++) {
    const [a, b] = [line[i], line[i + 1]], l = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.max(1, Math.ceil(l / 0.12));
    for (let k = i ? 1 : 0; k <= n; k++) { const x = a[0] + (b[0] - a[0]) * k / n, z = a[1] + (b[1] - a[1]) * k / n; at.push([x, z, yAt(out(x, z)), run + l * k / n, k === n || (!i && !k)]); }
    run += l;
  }
  // (only the points the wall bends at: elsewhere within 6 cm of straight)
  const keep = [0];
  for (let i = 0; i < at.length - 1;) {
    let j = i + 1;
    while (j < at.length - 1 && !at[j][4]) {
      const s = (at[j + 1][2] - at[i][2]) / (at[j + 1][3] - at[i][3]);
      let ok = true; for (let k = i + 1; k <= j && ok; k++) ok = Math.abs(at[i][2] + s * (at[k][3] - at[i][3]) - at[k][2]) < 0.06;
      if (!ok) break; j++;
    }
    keep.push(j); i = j;
  }
  const pos = [], P = keep.map((i) => at[i]), side = P.map((p, i) => {
    const a = P[Math.max(0, i - 1)], b = P[Math.min(P.length - 1, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
    return [-(b[1] - a[1]) / l * t / 2, (b[0] - a[0]) / l * t / 2];
  });
  const c = (i, s, up) => [P[i][0] + side[i][0] * s, up ? P[i][2] + h : foot ?? P[i][2] - down, P[i][1] + side[i][1] * s];
  const quad = (p, q, r, s) => pos.push(...p, ...q, ...r, ...p, ...r, ...s);
  for (let i = 0; i < P.length - 1; i++) {
    const j = i + 1;
    quad(c(i, 1, 0), c(j, 1, 0), c(j, 1, 1), c(i, 1, 1)); quad(c(j, -1, 0), c(i, -1, 0), c(i, -1, 1), c(j, -1, 1));
    quad(c(i, 1, 1), c(j, 1, 1), c(j, -1, 1), c(i, -1, 1)); quad(c(i, -1, 0), c(j, -1, 0), c(j, 1, 0), c(i, 1, 0));
  }
  const e = P.length - 1;
  quad(c(0, -1, 0), c(0, 1, 0), c(0, 1, 1), c(0, -1, 1)); quad(c(e, 1, 0), c(e, -1, 0), c(e, -1, 1), c(e, 1, 1));
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.computeVertexNormals();
  return g;
}
