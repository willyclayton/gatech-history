// Outlines, [[x, z], ...], moved in or out: parapets, copings, soffits, kerbs.
// a ring pushed outward by d metres (mitred, limited at sharp corners)
export function offsetRing(ring, d) {
  const n = ring.length, o = ringOrientation(ring);
  const out = [];
  for (let i = 0; i < n; i++) {
    const a = ring[(i - 1 + n) % n], b = ring[i], c = ring[(i + 1) % n];
    const l1 = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, l2 = Math.hypot(c[0] - b[0], c[1] - b[1]) || 1;
    const n1 = [((b[1] - a[1]) / l1) * o, (-(b[0] - a[0]) / l1) * o], n2 = [((c[1] - b[1]) / l2) * o, (-(c[0] - b[0]) / l2) * o];
    let mx = n1[0] + n2[0], mz = n1[1] + n2[1];
    const ml = Math.hypot(mx, mz) || 1; mx /= ml; mz /= ml;
    const k = 1 / Math.max(0.5, mx * n1[0] + mz * n1[1]);
    out.push([b[0] + mx * d * k, b[1] + mz * d * k]);
  }
  return out;
}

// a ring drawn inward by d metres, or null where the outline is too narrow for it (an edge turned round, a
// corner outside); a hole's ring moves the other way, into the building
export function insetRing(ring, d, hole) {
  if (ring.length > 80) return null;
  const q = offsetRing(ring, hole ? d : -d);
  for (let i = 0; i < ring.length; i++) {
    const j = (i + 1) % ring.length;
    if (inRing(ring, q[i][0], q[i][1]) === !!hole) return null;
    if ((q[j][0] - q[i][0]) * (ring[j][0] - ring[i][0]) + (q[j][1] - q[i][1]) * (ring[j][1] - ring[i][1]) < 0) return null;
  }
  return q;
}

export function ringOrientation(r) { let a = 0; for (let i = 0, j = r.length - 1; i < r.length; j = i++) a += (r[j][0] - r[i][0]) * (r[j][1] + r[i][1]); return Math.sign(a) || 1; }
export function inRing(r, x, z) {
  let c = false;
  for (let i = 0, j = r.length - 1; i < r.length; j = i++) {
    const [xi, zi] = r[i], [xj, zj] = r[j];
    if ((zi > z) !== (zj > z) && x < ((xj - xi) * (z - zi)) / (zj - zi) + xi) c = !c;
  }
  return c;
}
