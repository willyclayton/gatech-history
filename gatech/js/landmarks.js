// The landmarks the footprints alone cannot draw, each on the clock:
//   - Grant Field: the pitch and the stands as they were added round it,
//     from the students' first stand of 1913 to the north upper deck of 2003;
//   - Tech Tower's TECH signs (1918), lit at dusk, and its top stage (dormers and turrets);
//   - the Coliseum's dome, 1956, kept when it became McCamish Pavilion;
//   - the Kessler Campanile and its fountain, 1996;
//   - the Holland plant's chimney.
import * as THREE from 'three';
import { TEX } from '../../shared/engine/materials.js';
import { BUILD } from './buildings.js';
import * as BufferGeometryUtils from 'three/addons/utils/BufferGeometryUtils.js';
import { STADIUM, BALLPARKS } from './data/history.js';
import { GRANT_FIELD } from './data/stadium.js';
import { PENCIL, pencilOct } from './data/pencil.js';
import { CROWD, seatsMaterial, stand, buildGrantField } from './stadium.js';
export { CROWD };
import { obb } from './buildings.js';

const centroidOf = (r) => r.reduce((a, p) => [a[0] + p[0] / r.length, a[1] + p[1] / r.length], [0, 0]);

export function buildLandmarks({ terrain, osm, records, ground, lidar = null }) {
  const group = new THREE.Group(); group.name = 'landmarks';
  const timed = [];
  let signsMat = null;
  const add = (obj, from, to = 99999, grow = 0.85) => { obj.traverse((o) => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } }); if (!obj.parent) group.add(obj); timed.push({ obj, from, to, grow, sy: obj.scale.y }); return obj; };
  const concrete = new THREE.MeshStandardMaterial({ color: 0xa9a59c, roughness: 0.9 });
  let stadiumOutlines = [], stadiumLit = [];

  // ------------------------------------------------------------ Grant Field
  const painted = [];   // (the stands' materials: crowd.js finds the seats by them)
  const F = ground.field;
  if (F) {
    const gy = terrain.heightAt(F.cx, F.cz) - 0.3;
    const yaw = Math.atan2(-F.ez, F.ex);            // the field's long axis
    const frame = new THREE.Group(); frame.position.set(F.cx, gy, F.cz); frame.rotation.y = yaw;
    group.add(frame);
    const seats = seatsMaterial(); painted.push(seats);
    // (the pieces from the photographs and maps are set in the world's own axes, not the pitch's)
    const world = new THREE.Group(); world.position.set(F.cx, gy, F.cz); group.add(world);
    // the field's paint, sharp at any distance: lines and numbers from 1913 (with the mower's
    // stripes), and from the rebuilding of 2003 GT at midfield and GEORGIA TECH in the end zones
    // (gold edged in navy)
    const fieldPaint = (draw, from, to, order, at = null) => {
      const W = 2048, H = Math.round(2048 * 48.8 / 109.7);
      const mat = new THREE.MeshStandardMaterial({ transparent: true, roughness: 0.85, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -4 - order, polygonOffsetUnits: -4 - order });
      const draft = () => {
        const cv = document.createElement('canvas'); cv.width = W; cv.height = H;
        draw(cv.getContext('2d'), W, H, W / 109.7);
        const tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 8;
        mat.map = tex; mat.needsUpdate = true;
        return cv;
      };
      const paint = new THREE.Mesh(new THREE.PlaneGeometry(109.7, 48.8).rotateX(-Math.PI / 2), mat);
      paint.position.y = 0.37 + order * 0.01; paint.renderOrder = 2 + order; paint.receiveShadow = true;
      // (at: the middle of a field of an earlier era, its long axis north-south. Its paint is
      // drawn the first time its years are shown and the canvas let go once the picture is on the
      // graphics card: three more of these canvases cost a phone 13 MB of its memory)
      if (at) {
        paint.rotation.y = Math.PI / 2; paint.position.set(at[0] - F.cx, 0.37 + order * 0.01, at[1] - F.cz); world.add(paint);
        mat.opacity = 0;                             // (drawn, so that the renderer asks for it)
        paint.onBeforeRender = () => {
          paint.onBeforeRender = () => {};
          const cv = draft(); mat.opacity = 1; mat.map.onUpdate = () => { mat.map.onUpdate = null; cv.width = cv.height = 1; };
        };
      } else { draft(); frame.add(paint); }
      add(paint, from, to, 0.3);
      paint.castShadow = false;
    };
    const gridiron = ({ numbers = true } = {}) => (c, W, H, m) => {
      const X = (u) => W / 2 + u * m, Y = (v) => H / 2 + v * m, yd = 0.9144;
      // the mower's stripes, five yards wide
      for (let k = -10; k < 12; k++) { c.fillStyle = k % 2 ? 'rgba(255,255,255,0.05)' : 'rgba(0,30,0,0.06)'; c.fillRect(X((k * 5 - 0) * yd), 0, 5 * yd * m, H); }
      c.fillStyle = 'rgba(250,250,245,0.95)';
      const lw = 0.13 * m;
      const line = (u0, v0, u1, v1, w = lw) => { if (u0 === u1) c.fillRect(X(u0) - w / 2, Y(v0), w, Y(v1) - Y(v0)); else c.fillRect(X(u0), Y(v0) - w / 2, X(u1) - X(u0), w); };
      const hw = 24.38, hl = 54.86;
      line(-hl, -hw, hl, -hw, 0.2 * m); line(-hl, hw, hl, hw, 0.2 * m);           // sidelines
      line(-hl, -hw, -hl, hw, 0.2 * m); line(hl, -hw, hl, hw, 0.2 * m);           // end lines
      for (let k = -10; k <= 10; k++) line(k * 5 * yd, -hw, k * 5 * yd, hw);         // goal and yard lines
      // hash marks every yard: by the sidelines and 60 ft in from them
      for (let k = -49; k <= 49; k++) {
        if (k % 5 === 0) continue;
        const u = k * yd;
        for (const v of [-hw + 0.3, hw - 0.9 - 0.3, -hw + 18.29 - 0.3, hw - 18.29 - 0.3]) line(u, v, u, v + 0.6);
      }
      // the numbers, every ten yards, upright to each sideline
      if (!numbers) return;
      c.font = `bold ${Math.round(1.83 * m)}px Georgia, "Times New Roman", serif`;
      c.textAlign = 'center'; c.textBaseline = 'middle';
      for (let k = 1; k <= 9; k++) {
        const n = String(k <= 5 ? k * 10 : (10 - k) * 10), u = (k * 10 - 50) * yd;
        for (const [v, rot] of [[-hw + 8.2, Math.PI], [hw - 8.2, 0]]) { c.save(); c.translate(X(u), Y(v)); c.rotate(rot); c.fillText(n, 0, 0); c.restore(); }
      }
    };
    fieldPaint(gridiron(), 2003, 99999, 0);
    // the fields before 2003, where the photographs of their years show them (data/stadium.js):
    // yard lines and hash marks, no numbers; the end zones hatched in diamonds where a picture
    // shows it (The Blue Print 1952)
    for (const f of GRANT_FIELD.fields) {
      fieldPaint(gridiron({ numbers: false }), f.y, f.g, 0, f.c);
      if (f.hatch) fieldPaint((c, W, H, m) => {
        c.strokeStyle = 'rgba(250,250,245,0.9)'; c.lineWidth = 0.14 * m;
        const ez = 9.144 * m, x0 = W / 2 - 54.86 * m, y0 = H / 2 - 24.38 * m, hh = 48.76 * m, d = hh / 8;
        for (const xs of [x0, W / 2 + 54.86 * m - ez]) {
          c.save(); c.beginPath(); c.rect(xs, y0, ez, hh); c.clip();
          for (let k = -2; k < 10; k++) { c.beginPath(); c.moveTo(xs, y0 + k * d); c.lineTo(xs + ez, y0 + k * d + ez); c.moveTo(xs, y0 + k * d + ez); c.lineTo(xs + ez, y0 + k * d); c.stroke(); }
          c.restore();
        }
      }, f.hatch[0], f.hatch[1], 1, f.c);
    }
    fieldPaint((c, W, H) => {
      const gold = '#c4a85a', navy = '#0b2a4a';
      c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineJoin = 'round';
      c.font = `bold ${Math.round(H * 0.36)}px Georgia, "Times New Roman", serif`;
      c.lineWidth = H * 0.035; c.strokeStyle = navy; c.strokeText('GT', W / 2, H / 2);
      c.fillStyle = gold; c.fillText('GT', W / 2, H / 2);
      const ez = W * (9.14 / 109.7);
      for (const [x, rot] of [[ez / 2, -Math.PI / 2], [W - ez / 2, Math.PI / 2]]) {
        c.save(); c.translate(x, H / 2); c.rotate(rot);
        c.font = `bold ${Math.round(ez * 0.5)}px Georgia, "Times New Roman", serif`;
        c.lineWidth = ez * 0.06; c.strokeStyle = navy; c.strokeText('GEORGIA TECH', 0, 0);
        c.fillStyle = gold; c.fillText('GEORGIA TECH', 0, 0);
        c.restore();
      }
    }, 2003, 99999, 1);
    const halfL = 60, halfW = 24.4 + 5.5;          // touchline to the front row
    // the four sides: holder angle, outward direction in the world, end or side
    const cand = [
      { a: 0, d: [F.ex, F.ez], end: true }, { a: Math.PI, d: [-F.ex, -F.ez], end: true },
      { a: -Math.PI / 2, d: [-F.ez, F.ex], end: false }, { a: Math.PI / 2, d: [F.ez, -F.ex], end: false },
    ];
    const ends = cand.filter((c) => c.end).sort((p, q) => p.d[1] - q.d[1]);     // north first
    const sides = cand.filter((c) => !c.end).sort((p, q) => p.d[0] - q.d[0]);   // west first
    const spec = {
      N: { ...ends[0], len: 64, out: halfL + 8 }, S: { ...ends[1], len: 64, out: halfL + 8 },
      W: { ...sides[0], len: 118, out: halfW }, E: { ...sides[1], len: 118, out: halfW },
    };
    const lower = {};
    // the stands before 2003 from their recorded rows; from the rebuilding of 2003, as the 2018
    // lidar survey measured them (each side's front, depth and height: see STADIUM)
    // before 2003: every stand, the track, the press box and the lights from the photographs and
    // maps of their years (data/stadium.js, drawn by stadium.js), in the world's own axes
    const gf = buildGrantField({ data: GRANT_FIELD, terrain, frame: world, origin: [F.cx, gy, F.cz], add, seats });
    stadiumOutlines = gf.outlines; stadiumLit = gf.lit;
    for (const s of STADIUM.stands) {
      if (s.y >= (s.g ?? 99999) || s.y < 2002) continue;
      const upper = s.side.length > 1, side = s.side[0];
      const sp = spec[side];
      const lw = lower[s.lower || side];
      const o = s.out !== undefined ? { y0: s.y0 ?? 0, out0: s.out, riser: s.riser, tread: s.tread, mitre: s.mitre ?? 0 }
        : upper && lw ? { y0: lw.top + 4.5, out0: sp.out + lw.depth * 0.55, riser: 0.55, tread: 0.82 } : { y0: 0, out0: sp.out };
      // (the back wall down into the ground whatever its height behind: the ground falls 5 m north of the field)
      o.foot = o.y0 + 9;
      const st = stand(s.len ?? sp.len, s.rows, o);
      if (!upper) { lower[s.key || side] = st; if (!lower[side]) lower[side] = st; }
      const m = new THREE.Mesh(st.geo, seats);
      m.rotation.y = Math.PI / 2;                 // the stand's outward axis to the holder's +x
      if (s.shift) m.position.z = -s.shift;       // along the stand, toward the north end (+) or the south
      const holder = new THREE.Group(); holder.rotation.y = sp.a; holder.add(m);
      const pivot = new THREE.Group(); pivot.add(holder);
      frame.add(pivot);
      add(pivot, s.y, s.g ?? 99999);
      // a press box on top of the west upper deck
      if (s.side === 'W2') {
        const pb = new THREE.Mesh(new THREE.BoxGeometry(9, 8, s.y >= 2003 ? 96 : 72), new THREE.MeshStandardMaterial({ color: 0x8f949a, roughness: 0.35, metalness: 0.3 }));
        pb.position.set(o.out0 + st.depth - 5, st.top + 4, s.shift ? -s.shift : 0);
        const ph = new THREE.Group(); ph.rotation.y = sp.a; ph.add(pb);
        const pg = new THREE.Group(); pg.add(ph); frame.add(pg); add(pg, s.y, s.g ?? 99999);
      }
    }
  }

  // ------------------------------------------------ the ballparks (history.js BALLPARKS)
  // The field's paint for each layout (a canvas in the frame's own axes, drawn the first time
  // its years are shown and let go once it is on the graphics card), the walls, the seating
  // rakes, the halls, the light towers, and the schematic stands of the years before the
  // photographs.
  const seatsBP = seatsMaterial(); painted.push(seatsBP);
  const bpMat = {
    pad: new THREE.MeshStandardMaterial({ color: 0x1d2a2c, roughness: 0.85 }),
    brick: new THREE.MeshStandardMaterial({ color: 0x8a4a37, roughness: 0.92, side: THREE.DoubleSide }),
    light: new THREE.MeshStandardMaterial({ color: 0xc9c5bc, roughness: 0.85, side: THREE.DoubleSide }),
    steel: new THREE.MeshStandardMaterial({ color: 0x8b9095, roughness: 0.5, metalness: 0.5 }),
    frame: new THREE.MeshStandardMaterial({ color: 0x3a3e42, roughness: 0.6, metalness: 0.4 }),
    lamps: new THREE.MeshStandardMaterial({ color: 0xdfe3e6, roughness: 0.35, metalness: 0.3, emissive: 0xfff4d6, emissiveIntensity: 0 }),
  };
  const roofMats = new Map();
  const roofMat = (c) => { if (!roofMats.has(c)) roofMats.set(c, new THREE.MeshStandardMaterial({ color: c, roughness: 0.7, metalness: 0.15, side: THREE.DoubleSide })); return roofMats.get(c); };
  stadiumLit.push(bpMat.lamps);
  const meshOf = (pos, idx, mat) => {
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx);
    const ng = g.toNonIndexed(); g.dispose(); ng.computeVertexNormals();
    return new THREE.Mesh(ng, mat);
  };
  const quad = (pos, idx, a, b, c, d) => { const k = pos.length / 3; pos.push(...a, ...b, ...c, ...d); idx.push(k, k + 1, k + 2, k, k + 2, k + 3); };
  // a convex ring moved inward by d (its winding either way)
  const inset = (ring, d) => {
    const n = ring.length; let A = 0;
    for (let i = 0; i < n; i++) { const p = ring[i], q = ring[(i + 1) % n]; A += p[0] * q[1] - q[0] * p[1]; }
    const sg = A > 0 ? 1 : -1, lines = [];
    for (let i = 0; i < n; i++) {
      const p = ring[i], q = ring[(i + 1) % n], L = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1;
      const nx = -(q[1] - p[1]) / L * sg, nz = (q[0] - p[0]) / L * sg;           // inward
      lines.push([p[0] + nx * d, p[1] + nz * d, (q[0] - p[0]) / L, (q[1] - p[1]) / L]);
    }
    const out = [];
    for (let i = 0; i < n; i++) {
      const [ax, az, adx, adz] = lines[(i + n - 1) % n], [bx, bz, bdx, bdz] = lines[i];
      const den = adx * bdz - adz * bdx;
      if (Math.abs(den) < 1e-6) { out.push([bx, bz]); continue; }
      const t = ((bx - ax) * bdz - (bz - az) * bdx) / den;
      out.push([ax + adx * t, az + adz * t]);
    }
    return out;
  };
  for (const P of BALLPARKS) {
    const last = P.layouts[P.layouts.length - 1];
    const fy = terrain.heightAt(...last.home);                    // the field's level
    const layoutAt = (y) => P.layouts.find((L) => L.y <= y && y < (L.g ?? 99999)) || last;
    // ---- the paint, one canvas per layout
    for (const Lo of P.layouts) {
      const H = Lo.home, bis = new THREE.Vector2(...Lo.cf).normalize();
      const reach = Lo.walls ? 0 : Lo.fences ? Math.max(...Lo.fences) + 6 : P.skin + 8;
      let x0, z0, x1, z1;
      if (Lo.walls) {
        x0 = Math.min(...Lo.walls.map((p) => p[0])) - 1; x1 = Math.max(...Lo.walls.map((p) => p[0])) + 1;
        z0 = Math.min(...Lo.walls.map((p) => p[1])) - 1; z1 = Math.max(...Lo.walls.map((p) => p[1])) + 1;
      } else { x0 = H[0] - reach; x1 = H[0] + reach; z0 = H[1] - reach; z1 = H[1] + reach; }
      const k = Math.min(16, 2048 / Math.max(x1 - x0, z1 - z0));
      const cw = Math.round((x1 - x0) * k), ch = Math.round((z1 - z0) * k);
      const draw = (c) => {
        const X = (x) => (x - x0) * k, Y = (z) => (z - z0) * k;
        const ring = (r) => { c.beginPath(); r.forEach(([x, z], i) => (i ? c.lineTo(X(x), Y(z)) : c.moveTo(X(x), Y(z)))); c.closePath(); };
        const dirt = '#a46f48', chalk = 'rgba(250,250,245,0.95)';
        // the playing ground: the track along the walls, the turf inside it (the mower's stripes,
        // the two ways of the foul lines, as on the photographs from 2003)
        if (Lo.walls) {
          ring(Lo.walls); c.fillStyle = Lo.tc === 'pale' ? '#cbc6b8' : '#9b6747'; c.fill();
          c.save(); ring(Lo.turf || inset(Lo.walls, Lo.track)); c.clip();
          c.fillStyle = Lo.stripes ? '#4e7f33' : '#557a3c'; c.fillRect(0, 0, cw, ch);
          if (Lo.stripes) {
            c.save(); c.translate(X(H[0]), Y(H[1])); c.rotate(Math.atan2(bis.y, bis.x) + Math.PI / 4);
            const w = 4.6 * k, R = 200 * k;
            for (let i = -45; i < 45; i++) {
              c.fillStyle = i % 2 ? 'rgba(255,255,240,0.05)' : 'rgba(0,25,0,0.05)';
              c.fillRect(i * w, -R, w, 2 * R); c.fillRect(-R, i * w, 2 * R, w);
            }
            c.restore();
          }
          c.restore();
        }
        // the diamond, in its own axes: u toward centre field, w across (to the left)
        c.save(); c.translate(X(H[0]), Y(H[1])); c.rotate(Math.atan2(bis.y, bis.x)); c.scale(k, k);
        const pt = (r, deg) => [r * Math.cos(deg * Math.PI / 180), r * Math.sin(deg * Math.PI / 180)];
        const M = P.mound, b = P.bases, h = b / Math.SQRT2;
        if (Lo.fences) {
          // (a parametric outfield, where no picture has been read: the softball field)
          const fence = (deg) => { const t = deg / 45, [l, m, r] = Lo.fences; return t >= 0 ? m + (l - m) * t * t : m + (r - m) * t * t; };
          c.beginPath();
          for (let d = -45; d <= 45; d += 1) { const [u, w] = pt(fence(d), d); d === -45 ? c.moveTo(u, w) : c.lineTo(u, w); }
          for (let d = 45; d >= -45; d -= 1) { const [u, w] = pt(fence(d) - 4.5, d); c.lineTo(u, w); }
          c.closePath(); c.fillStyle = dirt; c.fill();
        }
        // the skin: an arc round the pitcher's plate between the lines, the base paths along the
        // lines from home, the home circle
        c.fillStyle = dirt;
        c.beginPath(); c.moveTo(0, 0);
        for (let d = -45; d <= 45; d += 1) {
          const a = d * Math.PI / 180, cs = Math.cos(a);
          const r = M * cs + Math.sqrt(Math.max(0, P.skin * P.skin - M * M * (1 - cs * cs)));
          const [u, w] = pt(r, d); c.lineTo(u, w);
        }
        c.closePath(); c.fill();
        for (const sg of [-1, 1]) { c.save(); c.rotate(sg * Math.PI / 4); c.fillRect(0, -0.95, b, 1.9); c.restore(); }
        c.beginPath(); c.arc(0, 0, 3.96, 0, Math.PI * 2); c.fill();
        // the infield grass, 0.9 m inside the base lines, cut round first and third base (none on a
        // skinned infield: the softball field's is all dirt)
        const g0 = 0.95 * Math.SQRT2;
        if (!P.skinned) {
          c.save(); c.globalCompositeOperation = 'destination-out';
          c.beginPath(); c.moveTo(g0, 0); c.lineTo(h, h - g0); c.lineTo(2 * h - g0, 0); c.lineTo(h, -(h - g0)); c.closePath(); c.fill();
          c.restore();
          // (the turf under it shows through: on a walled layout the grass was painted, so put it back)
          if (Lo.walls) {
            c.save(); c.globalCompositeOperation = 'destination-over';
            c.fillStyle = Lo.stripes ? '#4e7f33' : '#557a3c';
            c.beginPath(); c.moveTo(g0, 0); c.lineTo(h, h - g0); c.lineTo(2 * h - g0, 0); c.lineTo(h, -(h - g0)); c.closePath(); c.fill();
            c.restore();
          }
        }
        c.fillStyle = dirt;
        for (const [u, w] of [[h, -h], [h, h]]) { c.beginPath(); c.arc(u, w, 3.96, 0, Math.PI * 2); c.fill(); }
        c.beginPath(); c.arc(M, 0, 2.74, 0, Math.PI * 2); c.fill();
        // chalk: the foul lines (to the walls), the batters' boxes, the bases, the plate, the rubber
        c.strokeStyle = chalk; c.fillStyle = chalk; c.lineWidth = 0.1;
        const lineTo = Lo.walls ? 160 : Lo.fences ? null : 34;
        for (const d of [-45, 45]) {
          let r = lineTo;
          if (r === null) { const t = d / 45, [l, m, rr] = Lo.fences; r = t >= 0 ? m + (l - m) : m + (rr - m); }
          const [u, w] = pt(r, d); c.beginPath(); c.moveTo(0, 0); c.lineTo(u, w); c.stroke();
        }
        for (const sg of [-1, 1]) c.strokeRect(-0.9, sg > 0 ? 0.45 : -1.65, 1.8, 1.2);
        const bs = 0.38;
        for (const [u, w] of [[h, -h], [2 * h, 0], [h, h], [0, 0]]) c.fillRect(u - bs / 2, w - bs / 2, bs, bs);
        c.fillRect(M - 0.3, -0.08, 0.6, 0.16);
        c.restore();
        // the foul lines stop at the walls
        if (Lo.walls) {
          c.save(); c.globalCompositeOperation = 'destination-in'; ring(Lo.walls); c.fill(); c.restore();
        }
      };
      const mat = new THREE.MeshStandardMaterial({ transparent: true, roughness: 0.95, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4, opacity: 0 });
      const plane = new THREE.Mesh(new THREE.PlaneGeometry(x1 - x0, z1 - z0).rotateX(-Math.PI / 2), mat);
      plane.position.set((x0 + x1) / 2, fy + 0.32, (z0 + z1) / 2);
      plane.renderOrder = 2; plane.receiveShadow = true;
      // (drawn the first time the renderer asks for it, the canvas let go once uploaded)
      plane.onBeforeRender = () => {
        plane.onBeforeRender = () => {};
        const cv = document.createElement('canvas'); cv.width = cw; cv.height = ch;
        draw(cv.getContext('2d'));
        const tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 8;
        tex.onUpdate = () => { tex.onUpdate = null; cv.width = cv.height = 1; };
        mat.map = tex; mat.opacity = 1; mat.needsUpdate = true;
      };
      group.add(plane);
      add(plane, Lo.y, Lo.g ?? 99999, 0.3); plane.castShadow = false;
    }
    // ---- the walls
    for (const Wl of P.walls || []) {
      const boxes = [];
      for (let i = 0; i < Wl.p.length - 1; i++) {
        const [ax, az] = Wl.p[i], [bx, bz] = Wl.p[i + 1], L = Math.hypot(bx - ax, bz - az);
        const bx3 = new THREE.BoxGeometry(L + 0.3, Wl.h + 1, 0.3);
        bx3.rotateY(-Math.atan2(bz - az, bx - ax)); bx3.translate((ax + bx) / 2, fy + (Wl.h - 1) / 2, (az + bz) / 2);
        boxes.push(bx3);
      }
      const m = new THREE.Mesh(BufferGeometryUtils.mergeGeometries(boxes), bpMat[Wl.c] || bpMat.brick);
      boxes.forEach((g) => g.dispose());
      group.add(m); add(m, Wl.y, Wl.g ?? 99999, 0.3);
    }
    // ---- the seating rakes: rows between the front and the back edge, stepped
    for (const R of P.rakes || []) {
      const f0 = R.f[0], f1 = R.f[1], b0 = R.b[1], b1 = R.b[0];
      const lerp = (p, q, t) => [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t];
      const depth = (Math.hypot(b0[0] - f0[0], b0[1] - f0[1]) + Math.hypot(b1[0] - f1[0], b1[1] - f1[1])) / 2;
      const n = Math.max(3, Math.round(depth / 0.85));
      const len = Math.hypot(f1[0] - f0[0], f1[1] - f0[1]);
      const yAt = (i) => R.hf + (R.hb - R.hf) * i / (n - 1), base = -3;
      const edge = (i) => [lerp(f0, b0, i / n), lerp(f1, b1, i / n)];      // the line at the front of tread i
      const pos = [], row = [], along = [];
      const push = (p, y, r, kind, u) => { pos.push(p[0], fy + y, p[1]); row.push(r, kind); along.push(u * len); };
      const tri = (a, b, c) => { for (const v of [a, b, c]) push(...v); };
      const quadV = (a, b, c, d) => { tri(a, b, c); tri(a, c, d); };
      const [F0, F1] = edge(0);
      quadV([F0, base, 0, 0, 0], [F1, base, 0, 0, 1], [F1, R.hf, 1, 0.3, 1], [F0, R.hf, 1, 0.3, 0]);   // the front wall
      for (let i = 0; i < n; i++) {
        const [a0, a1] = edge(i), [c0, c1] = edge(i + 1), y = yAt(i);
        if (i > 0) { const yp = yAt(i - 1); quadV([a0, yp, 0, 0.3, 0], [a1, yp, 0, 0.3, 1], [a1, y, 1, 0.3, 1], [a0, y, 1, 0.3, 0]); }
        quadV([a0, y, i, 1, 0], [a1, y, i, 1, 1], [c1, y, i + 1, 1, 1], [c0, y, i + 1, 1, 0]);
      }
      const [B0, B1] = edge(n);
      quadV([B1, base, 0, 0, 1], [B0, base, 0, 0, 0], [B0, R.hb, R.hb - base, 0, 0], [B1, R.hb, R.hb - base, 0, 1]);   // the back
      // the two ends: the stepped profile down to the foundations
      for (const end of [0, 1]) {
        const prof = [[0, base], [0, R.hf]];
        for (let i = 0; i < n; i++) { const y = yAt(i); if (i > 0) prof.push([i / n, y]); prof.push([(i + 1) / n, y]); }
        prof.push([1, base]);
        const P0 = end ? f1 : f0, P1 = end ? b1 : b0, D = Math.hypot(P1[0] - P0[0], P1[1] - P0[1]);
        const tris = THREE.ShapeUtils.triangulateShape(prof.map(([t, y]) => new THREE.Vector2(t * D, y)), []);
        for (const t3 of tris) {
          const vs = (end ? t3 : [t3[0], t3[2], t3[1]]).map((j) => [lerp(P0, P1, prof[j][0]), prof[j][1], prof[j][1] - base, 0, end]);
          tri(...vs);
        }
      }
      // (the faces wound to look up and out whichever way the front runs)
      if ((f1[1] - f0[1]) * (b0[0] - f0[0]) - (f1[0] - f0[0]) * (b0[1] - f0[1]) < 0) {
        for (let t = 0; t < pos.length / 9; t++) for (const [arr, w] of [[pos, 3], [row, 2], [along, 1]]) {
          const i1 = (t * 3 + 1) * w, i2 = (t * 3 + 2) * w;
          for (let j = 0; j < w; j++) { const v = arr[i1 + j]; arr[i1 + j] = arr[i2 + j]; arr[i2 + j] = v; }
        }
      }
      const g = new THREE.BufferGeometry();
      g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
      g.setAttribute('aRow', new THREE.Float32BufferAttribute(row, 2));
      g.setAttribute('aAlong', new THREE.Float32BufferAttribute(along, 1));
      const nv = pos.length / 3;
      g.setAttribute('aLook', new THREE.Float32BufferAttribute(new Array(nv).fill(0).flatMap(() => [R.seat ?? 0, 0, 6, 4]), 4));
      g.setAttribute('aPlan', new THREE.Float32BufferAttribute(new Array(nv).fill(0).flatMap(() => [9, 0, 0, 0]), 4));
      g.computeVertexNormals();
      const m = new THREE.Mesh(g, seatsBP); group.add(m); add(m, R.y, R.g ?? 99999);
    }
    // ---- the halls: brick walls with a gable along ring[0]->ring[1], or a flat roof
    for (const Hh of P.halls || []) {
      const r = Hh.ring, base = -4, top = Hh.top ?? Hh.eaves;
      const wpos = [], widx = [];
      for (let i = 0; i < r.length; i++) {
        const p = r[i], q = r[(i + 1) % r.length];
        quad(wpos, widx, [p[0], fy + base, p[1]], [q[0], fy + base, q[1]], [q[0], fy + top, q[1]], [p[0], fy + top, p[1]]);
      }
      const rpos = [], ridx = [];
      if (Hh.ridge) {
        const [A, B, C, D] = r, mA = [(A[0] + D[0]) / 2, (A[1] + D[1]) / 2], mB = [(B[0] + C[0]) / 2, (B[1] + C[1]) / 2];
        const e = fy + Hh.eaves, rd = fy + Hh.ridge;
        quad(rpos, ridx, [A[0], e, A[1]], [B[0], e, B[1]], [mB[0], rd, mB[1]], [mA[0], rd, mA[1]]);
        quad(rpos, ridx, [C[0], e, C[1]], [D[0], e, D[1]], [mA[0], rd, mA[1]], [mB[0], rd, mB[1]]);
        // the gable ends, in the walls' brick
        let k = wpos.length / 3;
        wpos.push(B[0], e, B[1], C[0], e, C[1], mB[0], rd, mB[1]); widx.push(k, k + 1, k + 2, k, k + 2, k + 1);
        k = wpos.length / 3;
        wpos.push(D[0], e, D[1], A[0], e, A[1], mA[0], rd, mA[1]); widx.push(k, k + 1, k + 2, k, k + 2, k + 1);
      } else {
        const tris = THREE.ShapeUtils.triangulateShape(r.map(([x, z]) => new THREE.Vector2(x, z)), []);
        for (const [a, b2, c2] of tris) { const k = rpos.length / 3; for (const j of [a, b2, c2]) rpos.push(r[j][0], fy + top, r[j][1]); ridx.push(k, k + 1, k + 2); }
      }
      const g = new THREE.Group();
      // (both faces drawn: the rings' winding is not fixed)
      g.add(meshOf(wpos, widx, bpMat[Hh.wall] || bpMat.brick), meshOf(rpos, ridx, roofMat(Hh.roof ?? 0x6d7175)));
      group.add(g); add(g, Hh.y, Hh.g ?? 99999);
    }
    // ---- the light towers: a steel pole, a frame of lamps at the top facing the field
    if (P.lights) {
      const fc = new THREE.Vector2(...last.home).addScaledVector(new THREE.Vector2(...last.cf).normalize(), P.lights.aim ?? 55);
      const poles = [], frames = [], heads = [];
      for (const [x, z, t] of P.lights.at) {
        const gy0 = terrain.heightAt(x, z), topY = fy + t, hPole = topY - 3 - gy0;
        const face = Math.atan2(fc.x - x, fc.y - z);
        const pole = new THREE.CylinderGeometry(0.24, 0.42, hPole, 10); pole.translate(x, gy0 + hPole / 2, z); poles.push(pole);
        const fr = new THREE.BoxGeometry(5.0, 3.2, 0.35); fr.rotateX(0.22); fr.rotateY(face); fr.translate(x + Math.sin(face) * 0.4, topY - 1.6, z + Math.cos(face) * 0.4); frames.push(fr);
        for (let i = 0; i < 4; i++) for (let j = 0; j < 3; j++) {
          const lh = new THREE.BoxGeometry(0.85, 0.7, 0.3);
          lh.translate(-1.8 + i * 1.2, -1.05 + j * 1.0, 0.3); lh.rotateX(0.22); lh.rotateY(face);
          lh.translate(x + Math.sin(face) * 0.4, topY - 1.6, z + Math.cos(face) * 0.4); heads.push(lh);
        }
      }
      const lg = new THREE.Group();
      for (const [list, mat] of [[poles, bpMat.steel], [frames, bpMat.frame], [heads, bpMat.lamps]]) {
        lg.add(new THREE.Mesh(BufferGeometryUtils.mergeGeometries(list.map((g) => g.toNonIndexed())), mat));
        list.forEach((g) => g.dispose());
      }
      group.add(lg); add(lg, P.lights.y, P.lights.g ?? 99999);
    }
    // ---- the schematic stands of the years before the photographs, facing that year's field
    for (const S of P.stands) {
      const Lo = layoutAt(S.y), fc = new THREE.Vector2(...Lo.home).addScaledVector(new THREE.Vector2(...Lo.cf).normalize(), 40);
      const a = new THREE.Vector2(...S.a), e = new THREE.Vector2(...S.b);
      const alongV = e.clone().sub(a), len = alongV.length(); alongV.normalize();
      const m2 = a.clone().add(e).multiplyScalar(0.5);
      let nn = new THREE.Vector2(-alongV.y, alongV.x);
      if (nn.dot(m2.clone().sub(fc)) < 0) nn.negate();                       // outward, away from the field
      const st = stand(len, S.rows, { out0: S.off, riser: S.riser ?? 0.45, tread: S.tread ?? 0.85, mitre: 0.6 });
      const mesh = new THREE.Mesh(st.geo, seatsBP);
      const g = new THREE.Group();
      g.position.set(m2.x, terrain.heightAt(m2.x, m2.y) - 0.3, m2.y);
      g.rotation.y = Math.atan2(nn.x, nn.y);
      g.add(mesh); group.add(g);
      add(g, S.y, S.g ?? 99999);
    }
  }

  // --------------------------------------------- Tech Tower: the TECH signs
  const towerRec = records.find((r) => r.tower);
  if (towerRec) {
    const ring = towerRec.polys[0][0];
    const O = obb(ring);
    const cx = O.cx, cz = O.cz, base = towerRec.base;
    const side = Math.max(O.L, O.W);
    // one sign on each face, the word across it: 4-foot letters standing on the tower's cornice,
    // in front of the spire's foot (the photographs of 2019; the survey's returns at 26-27.8 m)
    const cv = document.createElement('canvas'); cv.width = 512; cv.height = 128;
    const g = cv.getContext('2d');
    g.clearRect(0, 0, 512, 128);
    g.font = 'bold 112px "Times New Roman", Georgia, serif';
    g.textAlign = 'center'; g.textBaseline = 'middle';
    'TECH'.split('').forEach((ch, i) => {
      const x = 64 + i * 128;
      g.lineWidth = 9; g.strokeStyle = '#f7f1e1'; g.strokeText(ch, x, 68);     // white neon outline
      g.fillStyle = '#e8b93e'; g.fillText(ch, x, 68);                           // gold letter
    });
    const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
    const mat = new THREE.MeshStandardMaterial({ map: t, transparent: true, alphaTest: 0.25, emissive: 0xffd36a, emissiveMap: t, emissiveIntensity: 0.25, roughness: 0.4, metalness: 0.2, side: THREE.DoubleSide });
    const signs = new THREE.Group();
    const letter = 1.22, top = base + towerRec.h + letter * 0.55 + 0.05;
    for (let k = 0; k < 4; k++) {
      const ox = [O.ex, -O.ez, -O.ex, O.ez][k], oz = [O.ez, O.ex, -O.ez, -O.ex][k];
      // (the letters stand out on the cornice, in front of the turrets' shafts)
      const half = (k % 2 === 0 ? O.L : O.W) + 0.45;
      const p = new THREE.Mesh(new THREE.PlaneGeometry(letter * 4.4, letter * 1.1), mat);
      p.position.set(cx + ox * half, top, cz + oz * half);
      p.lookAt(cx + ox * (half + 5), top, cz + oz * (half + 5));
      signs.add(p);
    }
    add(signs, 1918, 99999, 0.3);
    signsMat = mat;

    // The tower's top stage (guidebook 4.16.3), on each face: a brick dormer with a gable and a
    // round-arched window, between two round brick turrets with white conical caps, and a low
    // parapet from each turret to the corner. The form and the proportions are read on a
    // close photograph (Wikimedia Commons, TechTowerSign.jpg): turrets 3.2 m apart and 0.65 m
    // thick; the heights are tied to the lidar survey of 2018 (returns to 29-29.6 m).
    {
      const H = base + towerRec.h;
      const T = { gap: 1.6, r: 0.325, shaft: 2.57, cap: 2.85, capR: 0.45, tip: 3.3, foot: 2.0, apex: 3.6, parapet: 0.9, win: 0.8, spring: 1.0 };
      const brickP = [], whiteP = [], slateP = [], glassP = [];
      const slope = (towerRec.rise || 11.4) / (side || 3.3);          // the spire's faces: rise per metre inward
      for (let k = 0; k < 4; k++) {
        const ox = [O.ex, -O.ez, -O.ex, O.ez][k], oz = [O.ez, O.ex, -O.ez, -O.ex][k];
        const half = k % 2 === 0 ? O.L : O.W, wide = k % 2 === 0 ? O.W : O.L;
        const tx = -oz, tz = ox;
        // a along the face, y above the cornice, d inward from the wall
        const P = (a, y, d = 0) => [cx + ox * (half - d) + tx * a, H + y, cz + oz * (half - d) + tz * a];
        const tri = (arr, p, q, r) => arr.push(...p, ...q, ...r);
        const quad = (arr, p, q, r, t) => { tri(arr, p, q, r); tri(arr, p, r, t); };
        const g0 = T.gap - T.r;                                         // the gable wall's half width
        // the dormer's wall and gable, its cheeks and its roof running back into the spire
        quad(brickP, P(-g0, 0, -0.02), P(g0, 0, -0.02), P(g0, T.foot, -0.02), P(-g0, T.foot, -0.02));
        tri(brickP, P(-g0, T.foot, -0.02), P(g0, T.foot, -0.02), P(0, T.apex, -0.02));
        const dF = T.foot / slope, dA = T.apex / slope;
        for (const sg of [-1, 1]) {
          tri(brickP, P(sg * g0, 0), P(sg * g0, T.foot), P(sg * g0, T.foot, dF));
          quad(slateP, P(sg * g0, T.foot), P(0, T.apex), P(0, T.apex, dA), P(sg * g0, T.foot, dF));
          // the white raking cornice
          const L = Math.hypot(g0, T.apex - T.foot), nx = (T.apex - T.foot) / L * 0.2, ny = -g0 / L * 0.2;
          quad(whiteP, P(sg * (g0 + 0.1), T.foot - 0.12, -0.06), P(0, T.apex + 0.02, -0.06), P(-sg * nx * 0, T.apex + 0.02 + ny * 1.3, -0.06), P(sg * (g0 + 0.1 - nx), T.foot - 0.12 + ny, -0.06));
          // the parapet to the corner, with its coping
          const a0 = sg * (T.gap + T.r), a1 = sg * wide;
          quad(brickP, P(a0, 0, -0.01), P(a1, 0, -0.01), P(a1, T.parapet - 0.15, -0.01), P(a0, T.parapet - 0.15, -0.01));
          quad(whiteP, P(a0, T.parapet - 0.15, -0.05), P(a1, T.parapet - 0.15, -0.05), P(a1, T.parapet, -0.05), P(a0, T.parapet, -0.05));
          quad(whiteP, P(a0, T.parapet, -0.05), P(a1, T.parapet, -0.05), P(a1, T.parapet, 0.3), P(a0, T.parapet, 0.3));
          // the turret: shaft, moulding, cone
          const N = 24, ac = sg * T.gap;
          for (let i = 0; i < N; i++) {
            const t0 = i / N * Math.PI * 2, t1 = (i + 1) / N * Math.PI * 2;
            const C = (rr, y, t) => P(ac + Math.cos(t) * rr, y, Math.sin(t) * rr);
            quad(brickP, C(T.r, 0, t0), C(T.r, 0, t1), C(T.r, T.shaft, t1), C(T.r, T.shaft, t0));
            quad(whiteP, C(T.r + 0.03, T.shaft, t0), C(T.r + 0.03, T.shaft, t1), C(T.capR, T.cap, t1), C(T.capR, T.cap, t0));
            tri(whiteP, C(T.capR, T.cap, t0), C(T.capR, T.cap, t1), P(ac, T.tip, 0));
          }
        }
        // the round-arched window in the dormer (behind the letters)
        // Give the arch a projecting brick reveal, with a return to the glass.
        // The depth and edge treatment are illustrative.
        const wn = 24;
        for (const side of [-1, 1]) {
          const a = T.win * side, b = (T.win + 0.13) * side;
          quad(brickP, P(a, 0.15, -0.14), P(b, 0.15, -0.14), P(b, T.spring, -0.14), P(a, T.spring, -0.14));
          for (const x of [a, b]) quad(brickP, P(x, 0.15), P(x, 0.15, -0.14), P(x, T.spring, -0.14), P(x, T.spring));
        }
        const arch = (i, r, depth) => P(r * Math.cos(i * Math.PI / wn), T.spring + r * Math.sin(i * Math.PI / wn), depth);
        for (let i = 0; i < wn; i++) {
          const a = T.win, b = a + 0.13;
          quad(brickP, arch(i, a, -0.14), arch(i, b, -0.14), arch(i+1, b, -0.14), arch(i+1, a, -0.14));
          for (const r of [a,b]) quad(brickP, arch(i,r,0), arch(i,r,-0.14), arch(i+1,r,-0.14), arch(i+1,r,0));
        }
        quad(glassP, P(-T.win, 0.15, -0.04), P(T.win, 0.15, -0.04), P(T.win, T.spring, -0.04), P(-T.win, T.spring, -0.04));
        for (let i = 0; i < wn; i++) {
          const t0 = i / wn * Math.PI, t1 = (i + 1) / wn * Math.PI;
          tri(glassP, P(0, T.spring, -0.04), P(Math.cos(t0) * T.win, T.spring + Math.sin(t0) * T.win, -0.04), P(Math.cos(t1) * T.win, T.spring + Math.sin(t1) * T.win, -0.04));
        }
      }
      const stage = new THREE.Group();
      const mk = (arr, color, rough) => {
        const geo = new THREE.BufferGeometry();
        geo.setAttribute('position', new THREE.Float32BufferAttribute(new Float32Array(arr), 3));
        geo.computeVertexNormals();
        const material = new THREE.MeshStandardMaterial({ color, roughness: rough, side: THREE.DoubleSide, flatShading: true });
        if (arr === brickP && TEX.gtbrick) {
          // Keep the same course height as the main facade on every face and shaft.
          const uv = [], n = geo.attributes.normal;
          for (let i = 0; i < arr.length; i += 3) {
            const across = Math.abs(n.getX(i / 3)) > Math.abs(n.getZ(i / 3)) ? arr[i+2] : arr[i];
            uv.push(across / 1.704, (arr[i+1] - H) / 0.804);
          }
          geo.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
          material.color.set(0xd4b3a0);
          material.map = TEX.gtbrick;
          material.normalMap = TEX.gtbrickN;
          material.normalScale.setScalar(0.65);
        }
        stage.add(new THREE.Mesh(geo, material));
      };
      mk(brickP, 0x8c422d, 0.9); mk(whiteP, 0xe9e6dc, 0.7); mk(slateP, towerRec.roofC ? new THREE.Color().setRGB(...towerRec.roofC, THREE.SRGBColorSpace) : 0x7f8b85, 0.8); mk(glassP, 0x232c33, 0.35);
      add(stage, towerRec.built, towerRec.gone ?? 99999, 0.3);
    }
  }

  // --------------------------------------------------- the Coliseum's dome
  const lostCol = records.find((r) => r.id === 'lost-coliseum');
  if (lostCol) {
    const cx = lostCol.cx, cz = lostCol.cz, R = 41;
    const base = lostCol.base;
    const rise = 11;
    // spherical cap of radius rc through the rim
    const rc = (R * R + rise * rise) / (2 * rise);
    const theta = Math.asin(R / rc);
    const geo = new THREE.SphereGeometry(rc, 64, 16, 0, Math.PI * 2, 0, theta);
    geo.translate(0, -(rc - rise), 0);
    const dm = new THREE.MeshStandardMaterial({ color: 0xc9ccce, roughness: 0.45, metalness: 0.55 });
    dm.onBeforeCompile = (sh) => {
      sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vLP;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvLP = position;');
      sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vLP;')
        .replace('#include <map_fragment>', `#include <map_fragment>
          { float a = atan(vLP.z, vLP.x) / 6.2831853 * 32.0; float rib = smoothstep(0.42, 0.5, abs(fract(a) - 0.5));
            float ring = step(0.9, fract(length(vLP.xz) / 6.0));
            diffuseColor.rgb *= mix(1.0, 0.62, max(rib, ring * 0.6)); }`);
    };
    const dome = new THREE.Mesh(geo, dm);
    const H = lostCol.h;
    dome.position.set(cx, base + H, cz);
    add(dome, 1956, 99999);
  }

  // ---------------------------------------------------- the Kessler Campanile
  // An 80-ft (24.4 m) obelisk of 244 stainless-steel plates, each turned a
  // little so the surface spirals as it rises, with a peak like Tech Tower's;
  // in a round fountain within a tiered lawn.
  {
    const cx = -315.8, cz = -185.6;
    const y = terrain.heightAt(cx, cz);
    const steel = new THREE.MeshStandardMaterial({ color: 0xe8ebee, roughness: 0.18, metalness: 0.95 });
    const plates = [], n = 61, H = 21.2;
    for (let i = 0; i < n; i++) {
      const t = i / n, w = 2.3 * (1 - t * 0.62), h = H / n;
      const b = new THREE.BoxGeometry(w, h * 0.96, w);
      b.rotateY(t * 1.35);
      b.translate(0, h * (i + 0.5), 0);
      plates.push(b);
    }
    const tip = new THREE.ConeGeometry(0.62, 3.2, 4, 1); tip.rotateY(1.35 + Math.PI / 4); tip.translate(0, H + 1.6, 0);
    plates.push(tip.toNonIndexed());
    const geo = BufferGeometryUtils.mergeGeometries(plates.map((g) => (g.index ? g.toNonIndexed() : g)));
    const c = new THREE.Mesh(geo, steel);
    c.position.set(cx, y, cz);
    const water = new THREE.Mesh(new THREE.CylinderGeometry(6.5, 6.5, 0.5, 48), new THREE.MeshStandardMaterial({ color: 0x2f4b55, roughness: 0.08, metalness: 0.4 }));
    water.position.set(cx, y + 0.15, cz);
    const rim = new THREE.Mesh(new THREE.TorusGeometry(6.7, 0.25, 6, 48), new THREE.MeshStandardMaterial({ color: 0xbdb7ab, roughness: 0.8 }));
    rim.rotation.x = Math.PI / 2; rim.position.set(cx, y + 0.45, cz);
    const grass = new THREE.MeshStandardMaterial({ color: 0x5f7d3c, roughness: 0.95 });
    const stone = new THREE.MeshStandardMaterial({ color: 0xb9b2a4, roughness: 0.85 });
    const g = new THREE.Group(); g.add(c, water, rim);
    // the tiered lawn: stepped rings round the fountain
    for (let k = 0; k < 4; k++) {
      const r0 = 9 + k * 3.2;
      const tier = new THREE.Mesh(new THREE.CylinderGeometry(r0 + 2.6, r0 + 2.6, 0.45, 56, 1, true, -1.2, 3.6), stone);
      tier.position.set(cx, y + 0.2 + k * 0.45, cz);
      const top = new THREE.Mesh(new THREE.RingGeometry(r0 + 0.4, r0 + 2.6, 56, 1, -1.2 + Math.PI / 2, 3.6), grass);
      top.rotation.x = -Math.PI / 2; top.position.set(cx, y + 0.43 + k * 0.45, cz);
      g.add(tier, top);
    }
    add(g, 1996, 99999);
  }

  // ------------------------------------------------ the Holland plant's chimney
  {
    const cx = 3.9, cz = -61.3, y = terrain.heightAt(cx, cz);
    const ch = new THREE.Mesh(new THREE.CylinderGeometry(1.5, 2.3, 38, 16), new THREE.MeshStandardMaterial({ color: 0x8a4a35, roughness: 0.9 }));
    ch.position.set(cx, y + 19, cz);
    add(ch, 1914, 99999);
  }

  // ------------------------------- Bank of America Plaza: the pencil's crown
  // as the lidar survey measured it (data/pencil.js, guidebook 4.28): above the roof an open
  // eight-sided pyramid of steel, gilded and lit yellow-orange at night, closed levels inside its
  // foot, and on it the obelisk covered in gold leaf. The girders' own pattern is not measured:
  // the hips, a ring at each measured level and the braces between them are drawn.
  let crownMat = null;
  for (const r of records) {
    if (r.crown !== 'pencil') continue;
    const gold = new THREE.MeshStandardMaterial({ color: 0xd9a843, roughness: 0.32, metalness: 0.9, emissive: 0xff9a2a, emissiveIntensity: 0.1 });
    crownMat = gold;
    const parts = [];
    const beam = (a, b, t = 0.45) => {
      const d = new THREE.Vector3().subVectors(b, a), len = d.length();
      if (len < 0.05) return;
      const g = new THREE.CylinderGeometry(t, t, len, 4, 1);
      g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.clone().normalize()));
      g.translate((a.x + b.x) / 2, (a.y + b.y) / 2, (a.z + b.z) / 2);
      parts.push(g.toNonIndexed());
    };
    const L = PENCIL.crown.map(([y, a, d]) => pencilOct(a, d).map(([u, v]) => new THREE.Vector3(u, y, v)));
    for (let i = 0; i < L.length; i++) for (let k = 0; k < 8; k++) {
      beam(L[i][k], L[i][(k + 1) % 8], i === 0 ? 0.5 : 0.32);               // a ring at each level
      if (i === L.length - 1) continue;
      beam(L[i][k], L[i + 1][k], 0.55);                                    // the hips
      beam(L[i][k], L[i + 1][(k + 1) % 8], 0.24); beam(L[i][(k + 1) % 8], L[i + 1][k], 0.24);   // braces
    }
    const pyramid = new THREE.Mesh(BufferGeometryUtils.mergeGeometries(parts), gold);
    // the closed levels inside its foot
    const dark = new THREE.MeshStandardMaterial({ color: 0x3a3532, roughness: 0.8 });
    const decks = PENCIL.decks.map(([y0, y1, a, d]) => {
      const sh = new THREE.Shape(pencilOct(a, d).map(([u, v]) => new THREE.Vector2(u, -v)));
      return new THREE.ExtrudeGeometry(sh, { depth: y1 - y0, bevelEnabled: false }).rotateX(-Math.PI / 2).translate(0, y0, 0);
    });
    const O = PENCIL.obelisk, hOb = O.y1 - O.y0;
    // (a four-sided cylinder's "radius" is to its corners; its faces are turned to the tower's)
    const ob = new THREE.CylinderGeometry(O.a1 * Math.SQRT2, O.a0 * Math.SQRT2, hOb, 4, 1).rotateY(Math.PI / 4).translate(0, O.y0 + hOb / 2, 0);
    const tip = new THREE.ConeGeometry(O.a1 * Math.SQRT2, O.tip - O.y1, 4).rotateY(Math.PI / 4).translate(0, (O.y1 + O.tip) / 2, 0);
    const leaf = new THREE.MeshStandardMaterial({ color: 0xf0c45a, roughness: 0.22, metalness: 1.0, emissive: 0xffa640, emissiveIntensity: 0.05 });
    const crown = new THREE.Group();
    crown.add(pyramid, new THREE.Mesh(BufferGeometryUtils.mergeGeometries(decks), dark), new THREE.Mesh(ob, leaf), new THREE.Mesh(tip, leaf));
    for (const m of crown.children) m.castShadow = true;
    crown.position.set(PENCIL.c[0], 0, PENCIL.c[1]);
    crown.rotation.y = -(PENCIL.deg * Math.PI) / 180;
    add(crown, r.built, r.gone, 0.3);
  }

  // ------------------------------------- crowns the sources describe on other towers
  const partsOf = new Map();
  for (const r of records) if (r.partOf) { if (!partsOf.has(r.partOf)) partsOf.set(r.partOf, []); partsOf.get(r.partOf).push(r); }
  const topOf = (r) => r.base + r.h + (r.rise || 0);
  const lit = new THREE.MeshStandardMaterial({ color: 0xe9e2d2, roughness: 0.55, metalness: 0.0, emissive: 0xffd9a0, emissiveIntensity: 0.0 });
  const goldPeak = new THREE.MeshStandardMaterial({ color: 0xe8b84a, roughness: 0.25, metalness: 1.0 });
  const finGlass = new THREE.MeshStandardMaterial({ color: 0x8fb3c8, roughness: 0.06, metalness: 0.7, transparent: true, opacity: 0.42, side: THREE.DoubleSide, depthWrite: false });
  const litMats = [lit];
  for (const r of records) {
    if (!r.crown || r.crown === 'pencil' || r.partOf) continue;
    const ps = [r, ...(partsOf.get(r.id) || [])].filter((q) => !q.hidden);
    const top = ps.reduce((a, q) => (topOf(q) > topOf(a) ? q : a), ps[0]);
    if (r.crown === 'finial') {
      // One Atlantic Center: the gold peak on its copper pyramid
      const [cx, cz] = centroidOf(top.polys[0][0]);
      const g = new THREE.Group();
      const ball = new THREE.Mesh(new THREE.SphereGeometry(1.5, 16, 10), goldPeak); ball.position.y = 1.2;
      const spike = new THREE.Mesh(new THREE.ConeGeometry(0.55, 6.5, 10), goldPeak); spike.position.y = 5.2;
      g.add(ball, spike); g.position.set(cx, topOf(top) - 0.6, cz);
      add(g, r.built, r.gone, 0.3);
    } else if (r.crown === 'twin') {
      // 191 Peachtree: each of its two towers carries a crown, lit at night: on the photograph,
      // an open octagonal lantern in the middle and a round domed turret at each corner
      const towers = ps.filter((q) => q.crownBase);
      for (const t of towers) {
        const O = obb(t.polys[0][0]);
        const g = new THREE.Group();
        const H = 8.5, rad = Math.min(O.L, O.W) * 0.42;
        const cols = 16;
        for (let i = 0; i < cols; i++) {
          const a = (i / cols) * Math.PI * 2;
          const c = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.5, H, 8), lit);
          c.position.set(Math.cos(a) * rad, H / 2, Math.sin(a) * rad); g.add(c);
        }
        const ring = new THREE.Mesh(new THREE.CylinderGeometry(rad + 0.9, rad + 0.9, 1.6, 8, 1, true), lit); ring.position.y = H + 0.8; g.add(ring);
        const cap = new THREE.Mesh(new THREE.ConeGeometry(rad + 0.9, rad * 0.45, 8), lit); cap.position.y = H + 1.6 + rad * 0.225; g.add(cap);
        for (const [su, sv] of [[1, 1], [1, -1], [-1, 1], [-1, -1]]) {
          const u = su * (O.L - 2.6), v = sv * (O.W - 2.6);
          const tur = new THREE.Mesh(new THREE.CylinderGeometry(2.1, 2.1, 6, 12), lit); tur.position.set(u, 3, v); g.add(tur);
          const dome = new THREE.Mesh(new THREE.SphereGeometry(2.1, 12, 6, 0, Math.PI * 2, 0, Math.PI / 2), lit); dome.position.set(u, 6, v); g.add(dome);
        }
        g.position.set(O.cx, topOf(t), O.cz);
        g.rotation.y = -Math.atan2(O.ez, O.ex);
        add(g, r.built, r.gone, 0.3);
      }
    } else if (r.crown === 'fins') {
      // 1180 Peachtree: two sweeping glass fins rising from its north and south walls
      const O = obb(top.polys[0][0]);
      // the long sides, the ones facing most nearly north and south
      const ns = Math.abs(O.ez) < Math.abs(O.ex);     // long axis runs east-west
      const y0 = topOf(top) - 24;
      for (const sgn of [-1, 1]) {
        const half = ns ? O.L : O.W, off = (ns ? O.W : O.L) + 0.6;
        const shape = new THREE.Shape();
        // a sail: rising along the wall from one end to the other above the roof
        shape.moveTo(-half, 0); shape.lineTo(half, 0); shape.lineTo(half, 24 + 15); shape.quadraticCurveTo(-half * 0.2, 24 + 7, -half, 24 + 1); shape.lineTo(-half, 0);
        const geo = new THREE.ShapeGeometry(shape, 12);
        const m = new THREE.Mesh(geo, finGlass);
        // the plane: along the long side, offset outward
        const ax = ns ? [O.ex, O.ez] : [-O.ez, O.ex], nx = ns ? [-O.ez, O.ex] : [O.ex, O.ez];
        m.position.set(O.cx + nx[0] * off * sgn, y0, O.cz + nx[1] * off * sgn);
        m.rotation.y = -Math.atan2(ax[1], ax[0]);
        m.castShadow = false;
        add(m, r.built, r.gone, 0.3);
      }
    }
  }

  // The Varsity (guidebook 4.26): the V sign on its pole at the corner of the lot and the
  // drive-in canopy west of the building. Places and heights from the lidar survey of 2018
  // (the sign's board lies east-west at x 459-465.2, z 134.7, its top 11.5 m above the lot,
  // the wings' tops at 13.1 and 14.1 m; the canopy's roof is 473.3-481.8 by 89.2-134.5, 4.5 m
  // up); forms and colours from a photograph (Wikimedia Commons, The_Varsity_-_panoramio.jpg).
  // The sign is shown from 2016, the photograph's year: when it was put up is not recorded here.
  const varsity = records.find((r) => r.name === 'The Varsity' && !r.partOf);
  if (varsity) {
    const V = new THREE.Group();
    const red = new THREE.MeshStandardMaterial({ color: 0xc4161c, roughness: 0.45, metalness: 0.1 });
    const white = new THREE.MeshStandardMaterial({ color: 0xf1efe8, roughness: 0.5 });
    const steel = new THREE.MeshStandardMaterial({ color: 0xb9bcbf, roughness: 0.35, metalness: 0.7 });
    const dark = new THREE.MeshStandardMaterial({ color: 0x2a2523, roughness: 0.7 });
    const box = (w, h, d, x, y, z, m) => { const b = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); b.position.set(x, y, z); V.add(b); return b; };
    // --- the sign
    const sx = 462.1, sz = 134.7, g0 = terrain.heightAt(sx, sz), TH = 0.5;
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.4, 0.4, 9.8, 16), steel); pole.position.set(sx, g0 + 4.9, sz); V.add(pole);
    // the V (a second photograph, Varsity_Diner.jpg of 2008, square-on from a distance): solid
    // from its tip on the pole (7.3 m, 0.8 m wide) to 3 m wide behind the board; above the
    // board two wings, more upright, 4.7 m across at their tops. It glows red at night.
    const glow = new THREE.MeshStandardMaterial({ color: 0xc4161c, roughness: 0.45, metalness: 0.1, emissive: 0xff2a22, emissiveIntensity: 0 });
    litMats.push(glow);
    const slab = (pts) => {
      const sh = new THREE.Shape(pts.map(([x, y]) => new THREE.Vector2(x, y)));
      const m = new THREE.Mesh(new THREE.ExtrudeGeometry(sh, { depth: TH, bevelEnabled: false }), glow);
      m.position.set(sx, g0, sz - TH / 2); V.add(m);
    };
    slab([[-0.4, 7.3], [0.4, 7.3], [1.5, 9.8], [1.62, 10.6], [-1.62, 10.6], [-1.5, 9.8]]);       // the solid V, up behind the board
    slab([[-1.75, 11.5], [-0.45, 11.5], [-0.85, 13.8], [-2.35, 14.05]]);                         // the west wing, the taller
    slab([[0.45, 11.5], [1.75, 11.5], [2.35, 13.25], [0.85, 13.15]]);                            // the east wing
    // the board: VARSITY in red on white, on both faces
    const cv = document.createElement('canvas'); cv.width = 1024; cv.height = 256;
    const c2 = cv.getContext('2d');
    c2.fillStyle = '#f1efe8'; c2.fillRect(0, 0, 1024, 256);
    c2.fillStyle = '#c4161c'; c2.font = 'bold 170px Arial, Helvetica, sans-serif'; c2.textAlign = 'center'; c2.textBaseline = 'middle';
    'VARSITY'.split('').forEach((ch, i) => c2.fillText(ch, 86 + i * 142, 136));
    const tx = new THREE.CanvasTexture(cv); tx.colorSpace = THREE.SRGBColorSpace; tx.anisotropy = 8;
    const face = new THREE.MeshStandardMaterial({ map: tx, roughness: 0.5, emissive: 0xffffff, emissiveMap: tx, emissiveIntensity: 0 });
    litMats.push(face);
    box(6.2, 1.7, TH + 0.2, sx, g0 + 10.65, sz, [white, white, white, white, face, face]);
    box(5.0, 0.45, TH + 0.1, sx, g0 + 9.55, sz, dark);                                                       // the smaller dark board under it
    box(0.9, 0.5, TH, sx, g0 + 11.75, sz, dark);                                                             // "THE"
    const disc = new THREE.Mesh(new THREE.CylinderGeometry(0.5, 0.5, TH * 0.6, 24), red); disc.rotation.x = Math.PI / 2; disc.position.set(sx, g0 + 12.5, sz); V.add(disc);
    // --- the drive-in canopy: a flat roof on red posts, its edge in red and white bands
    add(V, 2016, varsity.gone ?? 99999, 0.3);
  }
  // (the canopy is on the map, as a building dated by the county's photographs: drawn here as
  // the open roof it is, over that record's own rectangle and years)
  const canopy = records.find((r) => r.id === 'w234941899');
  if (canopy) {
    const V = new THREE.Group();
    const red = new THREE.MeshStandardMaterial({ color: 0xc4161c, roughness: 0.45, metalness: 0.1 });
    const white = new THREE.MeshStandardMaterial({ color: 0xf1efe8, roughness: 0.5 });
    const box = (w, h, d, x, y, z, m) => { const b = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); b.position.set(x, y, z); V.add(b); return b; };
    const cr = canopy.polys[0][0], xs = cr.map((p) => p[0]), zs = cr.map((p) => p[1]);
    const cx0 = Math.min(...xs), cx1 = Math.max(...xs), cz0 = Math.min(...zs), cz1 = Math.max(...zs), cg = terrain.heightAt((cx0 + cx1) / 2, (cz0 + cz1) / 2), ctop = cg + 4.5;
    const mx = (cx0 + cx1) / 2, mz = (cz0 + cz1) / 2, cw = cx1 - cx0, cl = cz1 - cz0;
    box(cw, 0.5, cl, mx, ctop - 0.25, mz, white);
    box(cw + 0.12, 0.12, cl + 0.12, mx, ctop - 0.1, mz, red);
    box(cw + 0.12, 0.12, cl + 0.12, mx, ctop - 0.41, mz, red);
    // (the posts: red, in two rows; their number is not measured, about 7.5 m apart)
    for (let k = 0; k < 7; k++) for (const px of [cx0 + 1.2, cx1 - 1.2]) {
      const pz = cz0 + 1.2 + k * (cl - 2.4) / 6;
      box(0.22, 4.0, 0.22, px, terrain.heightAt(px, pz) + 2.0, pz, red);
    }
    add(V, canopy.built, canopy.gone ?? 99999, 0.3);
  }

  function update(year) {
    for (const t of timed) {
      const k = THREE.MathUtils.clamp((year - (t.from - t.grow)) / t.grow, 0, 1) * (year < t.to ? 1 : 0);
      t.obj.visible = k > 0.001;
      if (t.obj.visible && t.obj.userData.wake) { t.obj.userData.wake(); t.obj.userData.wake = null; }   // (stadium.js)
      t.obj.scale.y = Math.max(0.001, k) * t.sy;
    }
  }
  return { group, update, painted, signs: signsMat, crownMat, litMats: [...litMats, ...stadiumLit], stadiumOutlines };
}
