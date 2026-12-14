// The guided tours: the campus in order of its history, and Grant Field stand
// by stand. Each stop takes a span of years: the camera first flies to frame
// every campus building that went up in those years (close in when there is
// only one), then the clock runs through them while the camera turns slowly,
// so each building is seen going up, floor by floor.
import * as THREE from 'three';
import { REC } from './buildings.js';

// the camera that frames a set of footprints (with the buildings' heights)
export function frameRecords(app, recs, { az = null, elev = 0.62, minR = 28, pad = 14 } = {}) {
  let x0 = Infinity, x1 = -Infinity, z0 = Infinity, z1 = -Infinity, top = 0;
  for (const r of recs) {
    for (const [x, z] of r.polys[0][0]) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); z0 = Math.min(z0, z); z1 = Math.max(z1, z); }
    top = Math.max(top, r.h + (r.rise || 0));
  }
  if (!isFinite(x0)) return null;
  const cx = (x0 + x1) / 2, cz = (z0 + z1) / 2;
  const R = Math.max(minR, Math.hypot(x1 - x0, z1 - z0) / 2 + pad, top * 0.8);
  const cam = app.camera;
  // the year bar and the toolbar cover the bottom of the screen: fit in what is left
  const vfov = THREE.MathUtils.degToRad(cam.fov) * 0.72;
  const hfov = 2 * Math.atan(Math.tan(THREE.MathUtils.degToRad(cam.fov) / 2) * cam.aspect) * 0.9;
  const d = R / Math.sin(Math.min(vfov, hfov) / 2);
  const g = app.terrain.heightAt(cx, cz);
  const t = app.controls.target, p = cam.position;
  const a = az ?? Math.atan2(p.x - t.x, p.z - t.z);
  const target = new THREE.Vector3(cx, g + top * 0.25, cz);
  const pos = new THREE.Vector3(cx + Math.sin(a) * Math.cos(elev) * d, g + Math.sin(elev) * d + top * 0.25, cz + Math.cos(a) * Math.cos(elev) * d);
  return { pos, target, R };
}

// The camera that shows a box of the model (x0..x1, z0..z1, y0..y1) as large as the screen allows:
// its eight corners fitted into the part of the screen that the top bar and the tour's card leave
// free, and its middle in the middle of that part. (frameRecords fits a sphere round the box into
// the narrower of the two angles: on a phone's upright screen that stood 300 m from Tech Tower and
// two kilometres from the Coliseum.) `az` is where the camera stands (0 south of the subject, +
// to the east): one direction, or a list to choose from, or none: then it stays south of the
// subject, looking between north-west and north-east (the map does not spin from stop to stop).
// Of several it takes the one that brings it closest with the least turning: an upright phone
// looks along a long subject, a wide screen across it.
export function fitBox(app, B, { az = null, elev = 0.6, margin = 0.07, minD = 60 } = {}) {
  const cam = app.camera, W = app.container.clientWidth, H = app.container.clientHeight;
  const card = document.getElementById('tour');
  const bottom = card && !card.classList.contains('hidden') ? card.getBoundingClientRect().top : H * 0.82;
  const top = Math.min(84, H * 0.1);                 // (the title, the menu and the compass)
  const lift = app.ui.bottomLift?.() || 0;           // (applyViewOffset raises the picture by this)
  const m = margin * Math.min(W, bottom - top), aw = W - 2 * m, ah = bottom - top - 2 * m, my = (top + bottom) / 2;
  const c = fitBox.cam || (fitBox.cam = new THREE.PerspectiveCamera());
  c.fov = cam.fov; c.aspect = W / H; c.near = 1; c.far = 1e5; c.updateProjectionMatrix();
  const tan = Math.tan(THREE.MathUtils.degToRad(cam.fov) / 2), v = new THREE.Vector3();
  const solve = (a) => {
    const dir = new THREE.Vector3(Math.sin(a) * Math.cos(elev), Math.sin(elev), Math.cos(a) * Math.cos(elev));
    const right = new THREE.Vector3(Math.cos(a), 0, -Math.sin(a)), fwd = new THREE.Vector3(-Math.sin(a), 0, -Math.cos(a));
    const target = new THREE.Vector3((B.x0 + B.x1) / 2, B.y0 + (B.y1 - B.y0) * 0.3, (B.z0 + B.z1) / 2);
    let d = Math.max(minD, Math.hypot(B.x1 - B.x0, B.z1 - B.z0, B.y1 - B.y0));
    for (let it = 0; it < 10; it++) {
      c.position.copy(target).addScaledVector(dir, d); c.lookAt(target); c.updateMatrixWorld();
      let x0 = Infinity, x1 = -Infinity, y0 = Infinity, y1 = -Infinity;
      for (const x of [B.x0, B.x1]) for (const y of [B.y0, B.y1]) for (const z of [B.z0, B.z1]) {
        v.set(x, y, z).project(c);
        const px = (v.x + 1) / 2 * W, py = (1 - v.y) / 2 * H - lift;
        x0 = Math.min(x0, px); x1 = Math.max(x1, px); y0 = Math.min(y0, py); y1 = Math.max(y1, py);
      }
      const mpp = 2 * d * tan / H;                     // metres to the pixel, at the target
      target.addScaledVector(right, ((x0 + x1) / 2 - W / 2) * mpp).addScaledVector(fwd, -(((y0 + y1) / 2 - my) * mpp) / Math.sin(elev));
      d = Math.max(minD, d * Math.max((x1 - x0) / aw, (y1 - y0) / ah));
    }
    return { pos: target.clone().addScaledVector(dir, d), target, d, az: a };
  };
  app.tourSubject = B;                               // (what the view is of: the tests measure it on the screen)
  if (typeof az === 'number') return solve(az);
  const t = app.controls.target, p = cam.position, now = Math.atan2(p.x - t.x, p.z - t.z);
  let best = null;
  for (const a of az || [-1.2, -0.9, -0.6, -0.3, 0, 0.3, 0.6, 0.9, 1.2]) {
    const f = solve(a), turn = Math.abs(Math.atan2(Math.sin(a - now), Math.cos(a - now)));
    f.cost = f.d * (1 + 0.12 * Math.min(turn, 1.6));
    if (!best || f.cost < best.cost) best = f;
  }
  return best;
}
// the box of a set of records (footprints, the ground they stand on, their tops)
export function boxOf(app, recs) {
  const B = { x0: Infinity, x1: -Infinity, z0: Infinity, z1: -Infinity, y0: Infinity, y1: -Infinity };
  for (const r of recs) {
    for (const [x, z] of r.polys[0][0]) { B.x0 = Math.min(B.x0, x); B.x1 = Math.max(B.x1, x); B.z0 = Math.min(B.z0, z); B.z1 = Math.max(B.z1, z); }
    const g = app.terrain.heightAt(r.cx, r.cz);
    B.y0 = Math.min(B.y0, g); B.y1 = Math.max(B.y1, g + r.h + (r.rise || 0));
  }
  return isFinite(B.x0) ? B : null;
}
const fitRecords = (app, recs, o) => { const B = boxOf(app, recs); return B ? fitBox(app, B, o) : null; };
// A tour's move from stop to stop: straight there (no rise on the way: a climb shows the whole
// town and a phone slows under it), and short: half a second for a turn on the spot, 1.3 s at
// most across the campus. (flyTo's own time runs to 3.6 s.) A tap on the map ends it at once at
// the place it was going to (shell `finishFly`), and so does Next, which goes on from there.
export function glide(app, f) {
  if (!f) return Promise.resolve();
  const t0 = app.controls.target, p0 = app.camera.position;
  const r0 = Math.max(1, p0.distanceTo(t0)), r1 = Math.max(1, f.pos.distanceTo(f.target));
  const a0 = Math.atan2(p0.x - t0.x, p0.z - t0.z), a1 = Math.atan2(f.pos.x - f.target.x, f.pos.z - f.target.z);
  const turn = Math.abs(Math.atan2(Math.sin(a1 - a0), Math.cos(a1 - a0)));
  const ms = THREE.MathUtils.clamp(400 + 230 * Math.log2(1 + t0.distanceTo(f.target) / 200) + 180 * Math.abs(Math.log(r1 / r0)) + 170 * turn, 500, 1300);
  return app.flyTo(f.pos, f.target, ms, { free: true });
}
// how long a stop waits before the next: the time to read its card (26 letters a second and a
// second to look up), between 4 and 8 s
const read = (text) => Math.round(THREE.MathUtils.clamp(1 + text.length / 26, 4, 8) * 2) / 2;

// the buildings a span of years added (by default Georgia Tech's own)
const builtIn = (app, from, to, test = (r) => r.campus) => app.records.filter((r) =>
  !r.partOf && !r.hidden && !r.schematic && !r.undated && r.built > from && r.built <= to && test(r));

// A span's buildings as "places": the buildings of one year in one part of the campus (a year
// that built in far-apart places, like the Olympic Village of 1996, makes several, up to four).
const box = (c, r) => ({ x0: Math.min(c.x0, r.cx), x1: Math.max(c.x1, r.cx), z0: Math.min(c.z0, r.cz), z1: Math.max(c.z1, r.cz) });
const diag = (b) => Math.hypot(b.x1 - b.x0, b.z1 - b.z0);
function places(recs, maxD) {
  const byYear = new Map();
  for (const r of recs) { if (!byYear.has(r.built)) byYear.set(r.built, []); byYear.get(r.built).push(r); }
  const out = [];
  for (const [year, rs] of [...byYear].sort((p, q) => p[0] - q[0])) {
    const cl = [];
    for (const r of rs.sort((p, q) => q.area - p.area)) {
      const c = cl.find((c) => diag(box(c, r)) <= maxD);
      if (c) { Object.assign(c, box(c, r)); c.recs.push(r); } else cl.push({ recs: [r], x0: r.cx, x1: r.cx, z0: r.cz, z1: r.cz });
    }
    while (cl.length > 4) {      // the smallest joins the nearest
      cl.sort((p, q) => p.recs.length - q.recs.length);
      const c = cl.shift(), cx = (c.x0 + c.x1) / 2, cz = (c.z0 + c.z1) / 2;
      const d = cl.reduce((b, o) => (Math.hypot((o.x0 + o.x1) / 2 - cx, (o.z0 + o.z1) / 2 - cz) < Math.hypot((b.x0 + b.x1) / 2 - cx, (b.z0 + b.z1) / 2 - cz) ? o : b));
      for (const r of c.recs) { Object.assign(d, box(d, r)); d.recs.push(r); }
    }
    cl.sort((p, q) => q.recs.length - p.recs.length).forEach((c, k) => out.push({ ...c, year, k, n: cl.length }));
  }
  return out;
}
// The tour goes part by part: consecutive places that fit in one view (about 500 m across), as
// few parts as that allows (up to seven; wider if not). Places of the same year go up one after
// another within that year (shift: the fraction of the year), so that each is watched.
export function chunks(recs, { start = 500, most = 7 } = {}) {
  let parts = [];
  for (let maxD = start; maxD < 2400; maxD *= 1.25) {
    parts = [];
    let cur = null;
    for (const u of places(recs, maxD)) {
      u.shift = u.n > 1 ? (u.k * 0.8) / u.n : 0;
      if (cur) {
        const b = { x0: Math.min(cur.x0, u.x0), x1: Math.max(cur.x1, u.x1), z0: Math.min(cur.z0, u.z0), z1: Math.max(cur.z1, u.z1) };
        if (diag(b) <= maxD) { Object.assign(cur, b); cur.recs.push(...u.recs); cur.units.push(u); cur.to = u.year + u.shift; continue; }
      }
      cur = { recs: [...u.recs], units: [u], x0: u.x0, x1: u.x1, z0: u.z0, z1: u.z1, to: u.year + u.shift };
      parts.push(cur);
    }
    if (parts.length <= most) break;
  }
  return parts;
}

// The tour stays on the main campus: a building far from the heart of the campus of the year
// (more than 650 m from the middle of what stands) is flown to only if it went up with others
// round it (three or more within 300 m in the same stop). A lone far one still goes up, out of
// shot, and the card still names it; the camera does not cross the campus and back for it.
function mainCampus(app, recs, to) {
  const stand = app.records.filter((r) => r.campus && !r.partOf && !r.hidden && !r.undated && r.built <= to && !(r.gone <= to));
  if (stand.length < 4) return recs;
  const med = (a) => { const b = a.slice().sort((p, q) => p - q); return b[b.length >> 1]; };
  const mx = med(stand.map((r) => r.cx)), mz = med(stand.map((r) => r.cz));
  const keep = recs.filter((r) => Math.hypot(r.cx - mx, r.cz - mz) <= 650
    || recs.filter((o) => Math.hypot(o.cx - r.cx, o.cz - r.cz) <= 300).length >= 3);
  return keep.length ? keep : recs;
}

// for the length of a stop: shift the buildings of staggered places within their year (in the
// per-building texture the shader reads; the cards and the year shown are not touched), and
// shorten the time a building takes to go up so the places do not overlap
function stagger(app, parts) {
  unstagger(app);
  const { recData, recTex } = app.bmesh.userData;
  const at = app._recAt || (app._recAt = new Map(app.records.map((r, i) => [r.id, i])));
  const kids = app._recKids || (app._recKids = app.records.reduce((m, r) => { if (r.partOf) (m[r.partOf] = m[r.partOf] || []).push(r.id); return m; }, {}));
  const saved = [];
  let most = 1;
  for (const P of parts) {
    for (const u of P.units) {
      if (!u.shift) continue;
      most = Math.max(most, u.n);
      for (const r of u.recs) {
        for (const id of [r.id, ...(kids[r.id] || [])]) {
          const i = at.get(id); if (i === undefined || recData[i * 16] < 0) continue;
          saved.push([i, recData[i * 16]]); recData[i * 16] += u.shift;
        }
      }
    }
  }
  if (!saved.length) return;
  app._staggered = saved;
  REC.uGrowT.value = Math.min(0.85, 0.8 / most);
  recTex.needsUpdate = true;
}
export function unstagger(app) {
  REC.uGrowT.value = 0.85;
  if (!app._staggered) return;
  const { recData, recTex } = app.bmesh.userData;
  for (const [i, v] of app._staggered) recData[i * 16] = v;
  app._staggered = null;
  recTex.needsUpdate = true;
}

// a sentence naming what went up (the biggest first), from the data itself
function named(recs, max = 5) {
  const seen = new Set(), out = [];
  for (const r of [...recs].sort((a, b) => b.area * (b.h || 1) - a.area * (a.h || 1))) {
    // (a name a visitor can read: not a chapter's Greek letters alone)
    if (!r.name || r.name === 'Building' || seen.has(r.name) || !/[A-Za-z]{3}/.test(r.name)) continue;
    const y = String(r.yt || r.built);
    seen.add(r.name); out.push(r.name.includes(y) ? r.name : `${r.name} (${y})`);
    if (out.length >= max) break;
  }
  return out.join(', ');
}

export function gtTour(app, { view }, { quick = false } = {}) {
  // what every stop begins with: on the map, the card and the last stop's turning put away
  const begin = () => {
    if (app.state.mode !== 'orbit') app.setMode('orbit');
    app.ui.hideInfo();
    app.tourOrbit = null;
    unstagger(app);
    app.clock.pause();
  };
  // (for tests: is all of this view's subject on the screen?)
  const note = (title, recs, part, of) => {
    if (!app.tourFrames) return;
    const v = new THREE.Vector3(); let on = 0; const off = [];
    app.camera.updateMatrixWorld();      // (the move has just ended: before the next frame is drawn)
    for (const r of recs) { v.set(r.cx, r.base + r.h / 2, r.cz).project(app.camera); if (v.z < 1 && Math.abs(v.x) < 0.98 && v.y > -0.5 && v.y < 0.92) on++; else off.push(r.name); }
    app.tourFrames.push({ stop: title, part, of, n: recs.length, on, off: off.slice(0, 4) });
  };
  // A stop of the highlights: one close, steady view of each landmark it is about (two at most:
  // `views`, each `{ pick, to }`), reached by a short move, while the clock runs through the
  // stop's years. The first view's years run, then the camera moves on to the second.
  const show = (from, to, views, { secs = 3, extra = [], elev = 0.55 } = {}) => async () => {
    begin();
    // the clock only goes back if the visitor went back (Back, or a later year)
    if (app.clock.year > to + 0.01 || app.clock.year < from) app.clock.set(from);
    const T = app.tour, me = T.index, list = T.stops;
    const gone = () => !T.active || T.index !== me || T.stops !== list;
    for (let k = 0; k < views.length; k++) {
      const v = views[k], last = k === views.length - 1;
      const hl = [...app.records.filter((r) => !r.partOf && !r.hidden && r.built <= to && !(r.gone <= from) && v.pick(r)), ...extra.filter((r) => v.pick(r))];
      app.tourOrbit = null;
      await glide(app, fitRecords(app, hl, { az: v.az ?? null, elev }));
      if (gone()) return;
      app.tourOrbit = { rate: 0.02 };
      app.clock.animateTo(last ? to : v.to, secs);
      note(list[me]?.title, hl, k + 1, views.length);
      if (last) return;
      await new Promise((res) => { const t = setInterval(() => { if (!app.clock.anim || gone()) { clearInterval(t); res(); } }, 80); });
      if (gone()) return;
      await new Promise((r) => setTimeout(r, 500));
      if (gone()) return;
    }
  };
  const V = (x, y, z) => new THREE.Vector3(x, y, z);
  // a span of years: frame what it added, then run the clock through it. Where the span built
  // in more than one part of the campus, it goes part by part, in the order they went up: each
  // part is framed before its years run, so nothing goes up out of sight
  const span = (from, to, { test, az = null, secs = 8, area, orbit = 0.025, lead = '', extra = [], most = 3 } = {}) => async () => {
    begin();
    // the clock only goes back if the visitor went back (Back, or a later year): a stop starts
    // where the one before it ended, so nothing built in the last stop disappears
    if (app.clock.year > to + 0.01 || app.clock.year < from) app.clock.set(from);
    const T = app.tour, me = T.index, list = T.stops;
    const gone = () => !T.active || T.index !== me || T.stops !== list;
    const until = (f) => new Promise((res) => { const t = setInterval(() => { if (f() || gone()) { clearInterval(t); res(); } }, 80); });
    const say = (t) => { const e = document.getElementById('tourText'); if (e && t) e.textContent = t; };
    if (area) {
      const recs = app.records.filter((r) => !r.partOf && !r.hidden && r.cx > area[0] && r.cx < area[1] && r.cz > area[2] && r.cz < area[3] && r.built <= to);
      await glide(app, fitRecords(app, recs, { az }));
      if (gone()) return;
      app.tourOrbit = { rate: orbit };
      app.clock.animateTo(to, secs);
      return;
    }
    const recs = [...builtIn(app, from, to, test), ...extra.filter((r) => r.built > from && r.built <= to)];
    // fewer, wider views: what is far off on its own is not flown to (mainCampus)
    const shown = mainCampus(app, recs, to);
    const parts = shown.length ? chunks(shown, { start: 800, most }) : [];
    stagger(app, parts);
    if (!parts.length) {
      await glide(app, fitRecords(app, app.records.filter((r) => r.campus && !r.partOf && r.built <= to), { az }));
      if (!gone()) { app.tourOrbit = { rate: orbit }; app.clock.animateTo(to, secs); }
      return;
    }
    for (let k = 0; k < parts.length; k++) {
      const P = parts[k], last = k === parts.length - 1;
      app.tourOrbit = null;
      await glide(app, fitRecords(app, P.recs, { az }));
      if (gone()) return;
      // (the last view also names what went up out of shot)
      const n = named(last ? [...P.recs, ...recs.filter((r) => !shown.includes(r))] : P.recs, 4);
      say((lead ? lead + ' ' : '') + (n ? (parts.length > 1 ? 'Here: ' : 'New: ') + n + '.' : ''));
      app.tourOrbit = { rate: orbit };
      // time for this part's share of the span: more buildings, a little longer
      const t = Math.min(secs, Math.max(3, secs * Math.sqrt(P.recs.length / shown.length)));
      app.clock.animateTo(last ? Math.max(to, P.to + 0.02) : P.to + 0.02, t);
      note(list[me]?.title, P.recs, k + 1, parts.length);
      if (last) return;
      await until(() => !app.clock.anim);
      if (gone()) return;
      await new Promise((r) => setTimeout(r, 400));
    }
  };
  const g = app.terrain.field || { cx: 177, cz: 14 };
  // Grant Field's stands are not buildings in the catalog: stand-ins, so the stop frames them
  const ring = [[g.cx - 70, g.cz - 95], [g.cx + 70, g.cz - 95], [g.cx + 70, g.cz + 95], [g.cx - 70, g.cz + 95]];
  const stands = [[1913, 'Grant Field, the west stands'], [1924, 'Grant Field, the east stands'], [1925, 'Grant Field, the south stands']]
    .map(([y, name]) => ({ id: 'stands-' + y, name, built: y, yt: String(y), cx: g.cx, cz: g.cz, area: 140 * 190, h: 12, base: app.terrain.heightAt(g.cx, g.cz), polys: [[ring]] }));
  const campusOrTechwood = (r) => r.campus || r.techwood;

  // The highlights: a stop per landmark the campus is known by, each seen close, the clock running
  // on through the years between (about a minute; each stop waits as long as its card takes to
  // read). A stop is something going up: the bare site of 1885 is where the first one begins.
  const is = (...names) => (r) => names.some((n) => (n instanceof RegExp ? n.test(r.name || '') : r.name === n));
  const stop = (title, text, run, dur = read(text)) => ({ title, text, run, dur });
  const today = async () => { app.tourOrbit = null; unstagger(app); app.clock.animateTo(2026, 1.5); const f = app.campusFrame?.(); await (f ? glide(app, f) : view('default')()); };
  if (quick) return [
    stop('Tech Tower, 1888', '13 October 1885: Georgia charters a technical school on the edge of Atlanta. It opens in 1888: the Academic Building, Tech Tower to everyone since, and the Shop beside it.',
      show(1885, 1888.9, [{ pick: is('Tech Tower', /^The Shop/) }], { secs: 3.5 })),
    stop('The Hill, 1889–1912', 'The Hill fills in round Tech Tower: the French textile building (1898), Swann dormitory (1900), the Carnegie library and Lyman Hall (1906).',
      show(1888.9, 1912, [{ pick: is('Tech Tower', 'A. French Building', 'Swann Building', 'Lyman Hall', 'Carnegie Building') }], { secs: 4 })),
    stop('Grant Field, 1913–1925', 'Students build Grant Field’s first stands in 1913; by 1925 it is a horseshoe holding 30,000. It is still where Tech plays.',
      show(1912, 1925, [{ pick: (r) => /^stands-/.test(r.id) }], { extra: stands, secs: 4 })),
    stop('Techwood Homes, 1936', 'Techwood Homes opens beside the campus: the first federally funded public housing in the United States, dedicated by President Roosevelt in 1935.',
      show(1925, 1939, [{ pick: (r) => r.techwood }], { secs: 3.5 })),
    stop('Library and Coliseum, 1953–56', 'After the war: the Price Gilbert Library (1953) and the Coliseum’s dome (1956). Women are admitted from 1952.',
      show(1939, 1956.9, [{ pick: is('Price Gilbert Library'), to: 1953.9 }, { pick: is('Alexander Memorial Coliseum') }], { secs: 2.5 }), 4),
    stop('The modern campus, 1957–72', 'Concrete and glass for science and engineering: Skiles, Van Leer, Howey Physics, Crosland Tower and the Student Center (1970).',
      show(1956.9, 1972, [{ pick: is('Skiles Building', 'Crosland Tower', 'Weber SST I', 'Weber SST III'), to: 1968.9 }, { pick: is('Van Leer Building', 'Bunger-Henry Building', 'Howey Physics Building', 'Student Center') }], { secs: 2.5 }), 4),
    stop('The Olympic Village, 1996', 'The campus houses the athletes of the 1996 Summer Olympics; the North Avenue Apartments, built as their village, become dormitories.',
      show(1972, 1996.9, [{ pick: is('North Avenue Apartments') }], { secs: 3.5 })),
    stop('Technology Square, 2003', 'Tech crosses the Downtown Connector: Technology Square, with the business school, opens on Fifth Street in 2003.',
      show(1996.9, 2005, [{ pick: is('Scheller College of Business', 'Technology Square Parking Deck', /^Technology Square/, /Global Learning/, /Georgia Tech Hotel/) }], { secs: 3.5 })),
    stop('Clough Commons and today', 'Clough Commons (2011) and the renewed library at the heart of the campus; the Kendeda Building, one of the greenest buildings in the South, follows in 2019.',
      show(2005, 2026, [{ pick: is('Clough Commons', 'Price Gilbert Library', 'Crosland Tower'), to: 2011.9 }, { pick: is(/Kendeda/) }], { secs: 2.5 }), 4.5),
    stop('Georgia Tech today', 'That was the quick tour. The full tour (Tour menu) goes era by era. Or drag the year, or click any building for its story.', today, 0),
  ];

  // each stop starts where the one before it ended: the clock never runs back (a stop's years
  // run in 7 s at most, and it waits no longer than they run)
  return [
    { title: 'North Avenue, 1885', dur: 5,
      run: async () => { begin(); app.clock.set(1885); await glide(app, { pos: V(150, 95, 200), target: V(-10, 0, 0) }); },
      text: '13 October 1885: Georgia charters a technical school on the edge of Atlanta, on land at the end of North Avenue.' },
    { title: 'The school opens, 1888', dur: 7, run: span(1885, 1888.9, { secs: 5 }),
      text: 'October 1888: the Academic Building (Tech Tower) and the Shop, with twin towers.' },
    { title: 'The Shop burns, 1892', dur: 7, run: span(1888.9, 1892.5, { secs: 4, area: [-110, 40, -70, 40] }),
      text: 'Fire takes the Shop and its spire; it is rebuilt the same year.' },
    { title: 'The Hill fills in, 1893–1912', dur: 7, run: span(1892.5, 1912, { secs: 7, lead: 'Dormitories, the textile school and the Carnegie library round the Academic Building.' }),
      text: 'Dormitories, the textile school and the Carnegie library round the Academic Building.' },
    { title: 'Grant Field and the east, 1913–1925', dur: 7,
      run: span(1912, 1925, { secs: 7, extra: stands, lead: 'Students build Grant Field’s first stands in 1913; the east stands follow in 1924 and the south stands in 1925, when it holds 30,000.' }),
      text: 'Students build Grant Field’s first stands in 1913; the east stands follow in 1924 and the south stands in 1925, when it holds 30,000.' },
    { title: 'Between the wars, 1926–1935', dur: 7, run: span(1925, 1935.5, { secs: 7, lead: 'The campus spreads over the hill east and north.' }),
      text: 'The campus spreads over the hill east and north.' },
    { title: 'Techwood Homes and the New Deal, 1936–1939', dur: 7,
      run: span(1935.5, 1939, { secs: 7, test: campusOrTechwood, lead: 'Techwood Homes, the first federally funded public housing in the United States, opens beside the campus (dedicated by President Roosevelt at Grant Field in 1935); New Deal money builds on the campus.' }),
      text: 'Techwood Homes, the first federally funded public housing in the United States, opens beside the campus (dedicated by President Roosevelt at Grant Field in 1935); New Deal money builds on the campus.' },
    { title: 'After the war, 1940–1955', dur: 7, run: span(1939, 1955, { secs: 7, lead: 'Veterans pour in; women are admitted in 1952.' }),
      text: 'Veterans pour in; women are admitted in 1952.' },
    { title: 'The modern campus, 1956–1972', dur: 7, run: span(1955, 1972, { secs: 7, lead: 'The Coliseum’s dome, the Student Center, and West Campus beyond.' }),
      text: 'The Coliseum’s dome, the Student Center, and West Campus beyond.' },
    { title: 'Research and the 1970s–80s, 1973–1990', dur: 7, run: span(1972, 1990, { secs: 7 }),
      text: 'Research buildings of the 1970s and 80s.' },
    { title: 'The Olympic Village, 1991–1996', dur: 7, run: span(1990, 1996.9, { secs: 7, lead: 'The athletes’ village of the 1996 Games.' }),
      text: 'The athletes’ village of the 1996 Games.' },
    { title: 'Tech Green and Tech Square, 1997–2005', dur: 7, run: span(1996.9, 2005, { secs: 7, lead: 'Hightower comes down for Tech Green; Technology Square opens across the Connector.' }),
      text: 'Hightower comes down for Tech Green; Technology Square opens across the Connector.' },
    { title: 'The 2000s to today, 2006–2026', dur: 7, run: span(2005, 2026, { secs: 7 }),
      text: 'The newest buildings.' },
    { title: 'Today', dur: 7, run: today,
      text: 'The campus today: about 400 acres in the middle of Atlanta. Drag the car in the corner onto it to stand there, or press it to go somewhere: on foot, on a scooter, or in the Ramblin’ Wreck.' },
    { title: 'Your turn', dur: 0, run: async () => { app.tourOrbit = null; app.clock.pause(); },
      text: 'Drag the year, type one, press play, click any building, or drag the car in the corner onto the campus.' },
  ];
}

// Grant Field / Bobby Dodd Stadium, stand by stand (see STADIUM in data/history.js)
export function stadiumTour(app) {
  const g = app.terrain.field || { cx: 177, cz: 14 };
  const V = (x, y, z) => new THREE.Vector3(x, y, z);
  const y0 = app.terrain.heightAt(g.cx, g.cz);
  // A stop is one or more views, each `[year, box, az]`: the part of the stadium that changes then
  // (a box in the frame: west, east, north, south, and its height over the field; the stands' own
  // lines are in data/stadium.js), seen from a side its seats face (az: where the camera may
  // stand, 0 south of it, + to the east), as close as the screen above the card allows (fitBox),
  // and the clock run to the year. A stop of several views shows them one after another.
  const step = (views, { secs = 3, set = null } = {}) => async () => {
    if (app.state.mode !== 'orbit') app.setMode('orbit');
    app.ui.hideInfo(); app.tourOrbit = null;
    if (set !== null) { app.clock.pause(); app.clock.set(set); }
    const T = app.tour, me = T.index, list = T.stops;
    const gone = () => !T.active || T.index !== me || T.stops !== list;
    for (let k = 0; k < views.length; k++) {
      const [year, [x0, x1, z0, z1, h], az] = views[k];
      app.tourOrbit = null;
      await glide(app, fitBox(app, { x0, x1, z0, z1, y0, y1: y0 + h }, { az, elev: 0.55 }));
      if (gone()) return;
      app.tourOrbit = { rate: 0.02 };
      if (set === null) app.clock.animateTo(year, secs);
      if (k === views.length - 1) return;
      await new Promise((res) => { const t = setInterval(() => { if (!app.clock.anim || gone()) { clearInterval(t); res(); } }, 80); });
      if (gone()) return;
      await new Promise((r) => setTimeout(r, 400));
      if (gone()) return;
    }
  };
  const stop = (title, text, run, dur = read(text)) => ({ title, text, run, dur });
  const SOUTH = [-0.9, -0.6, -0.3, 0, 0.3, 0.6, 0.9], EAST = [0.3, 0.6, 0.9, 1.2, 1.5], WEST = [-0.3, -0.6, -0.9, -1.2, -1.5], NORTH = [2.5, 2.8, 3.1, -2.8, -2.5];
  const ALL = [94, 258, -76, 140, 28];
  return [
    stop('Before the stands, 1912', 'A field on the slope east of the Hill, with the wooden stands the students built from 1905, as the map of 1911 draws them.',
      step([[1912, [125, 252, 12, 94, 8], SOUTH]], { set: 1912 })),
    stop('The west stands, 1913–1915', 'In 1913 John W. Grant pays for concrete stands on the west side; students help build them. Half is ready for 1914, the whole by 1915. The field is named for his son, Hugh Inman Grant.',
      step([[1915.5, [98, 152, -50, 66, 10], EAST]])),
    stop('East and south, 1924–1925', 'East stands finished in 1924, south stands in 1925: a horseshoe holding 30,000.',
      step([[1925.2, [150, 256, -52, 140, 14], WEST]])),
    stop('Steel north stands, 1958', 'Steel stands close the north end in 1958.',
      step([[1958.3, [144, 217, -66, -10, 14], SOUTH]])),
    stop('Upper decks, 1962 and 1967', 'An upper deck on the east side in 1962, and on the west side in 1967 (some sources say 1968), with a press box.',
      step([[1962.9, [200, 260, -56, 80, 30], WEST], [1967.5, [88, 150, -62, 82, 32], EAST]], { secs: 2.5 }), 4),
    stop('The south end opens, 1985–1988', 'The south stands come down in 1985; the Wardlaw Center is finished at the south end in 1988.',
      step([[1988.5, [118, 242, 40, 142, 16], SOUTH]])),
    stop('West and north, 1992–1996', 'Knowles Dormitory (1897) is demolished in 1992; the Bill Moore Student Success Center (1996) is built on its site on the west side. The Heisman Gymnasium behind the north stand is cleared in 1995. The steel north stand of 1958 stays until 2001.',
      step([[1993, [50, 112, -14, 62, 16], WEST], [1995.5, [146, 218, -130, -36, 16], SOUTH], [1996.6, [50, 112, -14, 62, 16], WEST]], { secs: 2 }), 4),
    stop('The rebuilding, 2001–2003', 'Ground is broken in November 2001. For 2002 the lower east stand is rebuilt under its deck, a new stand closes the north end and seats return at the south end; the free-standing north upper deck follows in 2003.',
      step([[2003.6, ALL, SOUTH]], { secs: 4 })),
    stop('Bobby Dodd Stadium today', 'The stadium as the 2018 lidar survey measured it: Hyundai Field at Bobby Dodd Stadium, the oldest stadium in the top division of college football.',
      step([[2026, ALL, NORTH]], { secs: 2 })),
    stop('From the stands', 'The view from a seat in the west stands. Drag to look round; move the year to see the stands change round you.', async () => {
      app.tourOrbit = null; app.clock.pause();
      // a seat in the west stands, about twenty rows up (on the rake the 2018 survey measured:
      // 50 m from the middle of the field, 10 m above it), looking across
      await glide(app, { pos: V(g.cx - 50, y0 + 10.8, g.cz + 4), target: V(g.cx + 10, y0 + 1, g.cz) });
    }, 0),
  ];
}
