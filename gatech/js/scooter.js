// Rides: the Ramblin' Wreck's round in its rumble seat (the Tour menu), and a scooter
// along a set of walking directions, or round the campus on a
// loop past its landmarks. Quick (about 25 km/h) but the view is free: drag to
// look round, and it turns back to the road ahead after a moment. The scooter
// (deck, stem and handlebar) stays pointing the way it rolls; as you pass a
// named building its name and year come up, with the side it is on.
import * as THREE from 'three';
import { standing } from './catalog.js';
import { WRECK_FROM, CORNERS } from './wreck.js';

const SPEED = 7;          // m/s
const EYE = 1.85;         // standing on the deck
const EYE_WRECK = 2.45;   // standing in the Wreck's rumble seat, well over the top (1.9, sitting, until 9 December 2026: uphill the roof hid the road)
// The rides on the Wreck. A round passes its stops in order by the shortest way along the streets
// and comes back to the first (wreck.js roundPath); the first is the Wreck's own round.
const RIDES = [
  { name: 'The classic round', note: 'Tech Tower, North Avenue, the stadium, up Freshman Hill', stops: null },
  { name: 'The whole campus', note: 'The classic round, then Fifth Street, Ferst Drive and the west campus', stops: [[-68, 146], [251, 148], [248, -470], [-497, -643], [-718, -270], [-600, -122], [-66, -142]] },
  { name: 'Tech Square and The Varsity', note: 'Over the Fifth Street bridge, down Spring Street, home by North Avenue', stops: [[-66, -142], [257, -141], [248, -470], [551, -430], [549, 150], [251, 148], [-68, 146]] },
];
const START = [-66, 20];   // Cherry Street, in front of Tech Tower
const GOES = [
  { name: 'Bobby Dodd Stadium', to: [257, 10] }, { name: 'Tech Square', to: [483, -468] }, { name: 'The Varsity', to: [480, 150] },
  { name: 'Student Center', to: [-405, -150] }, { name: 'Campus Recreation Center', to: [-718, -330] }, { name: 'McCamish Pavilion', to: [130, -890] },
];
const SEAT = 1.33;        // the rumble seat, behind the middle of the car (wreck.js)

// the loop: Tech Tower, the Hill, Tech Green, the library, Clough Commons,
// Klaus, the Student Center, Bobby Dodd Stadium, and back
const LOOP = ['Tech Tower', 'Tech Green', 'Price Gilbert Library', 'Clough Commons', 'Klaus Advanced Computing Building', 'Student Center', 'Bill Moore Student Success Center', 'Tech Tower'];

function scooterMesh() {
  const g = new THREE.Group(); g.name = 'scooter';
  const dark = new THREE.MeshStandardMaterial({ color: 0x1d1f22, roughness: 0.6, metalness: 0.3 });
  const alu = new THREE.MeshStandardMaterial({ color: 0xc9ccd0, roughness: 0.35, metalness: 0.7 });
  const gold = new THREE.MeshStandardMaterial({ color: 0xb3a369, roughness: 0.4, metalness: 0.4 });
  // (the rider stands at the back of the deck, under the camera: the scooter reaches forward
  // from there, its bar where a rider sees it at the foot of the view)
  const deck = new THREE.Mesh(new THREE.BoxGeometry(0.17, 0.05, 0.62), dark); deck.position.set(0, 0.12, -0.42);
  const trim = new THREE.Mesh(new THREE.BoxGeometry(0.175, 0.015, 0.54), gold); trim.position.set(0, 0.15, -0.42);
  const wheel = (z) => { const w = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.1, 0.05, 20).rotateZ(Math.PI / 2), dark); w.position.set(0, 0.1, z); return w; };
  const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.022, 1.08, 10), alu);
  stem.position.set(0, 0.68, -0.8); stem.rotation.x = 0.06;
  const bar = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.014, 0.52, 10).rotateZ(Math.PI / 2), alu); bar.position.set(0, 1.22, -0.83);
  const grip = (x) => { const m = new THREE.Mesh(new THREE.CylinderGeometry(0.021, 0.021, 0.11, 10).rotateZ(Math.PI / 2), dark); m.position.set(x, 1.22, -0.83); return m; };
  const screen = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.014, 0.055), new THREE.MeshStandardMaterial({ color: 0x0b2a4a, emissive: 0x16466f, emissiveIntensity: 0.6 }));
  screen.position.set(0, 1.245, -0.82); screen.rotation.x = 0.5;
  const lamp = new THREE.Mesh(new THREE.SphereGeometry(0.025, 10, 8), new THREE.MeshStandardMaterial({ color: 0xffffff, emissive: 0xfff4d6, emissiveIntensity: 1 }));
  lamp.position.set(0, 1.05, -0.87);
  g.add(deck, trim, wheel(-0.12), wheel(-0.8), stem, bar, grip(-0.26), grip(0.26), screen, lamp);
  g.traverse((o) => { if (o.isMesh) { o.castShadow = true; o.frustumCulled = false; } });
  return g;
}

// round the corners of a route (two passes of Chaikin), then even steps of about 1.5 m
function smooth(pts) {
  let p = pts.map(([x, z]) => [x, z]);
  for (let k = 0; k < 2; k++) {
    const q = [p[0]];
    for (let i = 0; i < p.length - 1; i++) {
      const [ax, az] = p[i], [bx, bz] = p[i + 1];
      q.push([ax * 0.75 + bx * 0.25, az * 0.75 + bz * 0.25], [ax * 0.25 + bx * 0.75, az * 0.25 + bz * 0.75]);
    }
    q.push(p[p.length - 1]); p = q;
  }
  const out = [p[0]];
  let carry = 0;
  for (let i = 1; i < p.length; i++) {
    const [ax, az] = p[i - 1], [bx, bz] = p[i], L = Math.hypot(bx - ax, bz - az);
    let t = 1.5 - carry;
    while (t < L) { out.push([ax + ((bx - ax) * t) / L, az + ((bz - az) * t) / L]); t += 1.5; }
    carry = L - (t - 1.5);
  }
  out.push(p[p.length - 1]);
  return out;
}

export class Scooter {
  constructor(app) {
    this.app = app;
    this.mesh = scooterMesh(); this.mesh.visible = false;
    app.scene.add(this.mesh);
    this.heading = 0; this.active = false;
    this.cap = document.createElement('div'); this.cap.className = 'ride-cap'; this.cap.setAttribute('aria-live', 'polite');
    document.body.appendChild(this.cap);
    // the ride's controls: pause, how fast (remembered), the time left, and the way out. No
    // steering: the scooter follows the route; the view is free (drag to look round)
    try { this.k = +(localStorage.getItem('ride-speed') || 1) || 1; } catch (e) { this.k = 1; }
    const bar = this.bar = document.createElement('div');
    bar.className = 'ride-bar'; bar.setAttribute('role', 'toolbar'); bar.setAttribute('aria-label', 'Ride');
    bar.innerHTML = `<button class="rb-pause" type="button" aria-label="Pause the ride">❚❚</button>
      <div class="rb-speed" role="radiogroup" aria-label="Speed">${[1, 2, 4].map((k) => `<button type="button" role="radio" data-k="${k}">${k}×</button>`).join('')}</div>
      <span class="rb-left" aria-live="off"></span>
      <button class="rb-out" type="button" title="Leave the ride and walk on from here">Get out</button>
      <button class="rb-end" type="button" title="Back to the map">Map</button>`;
    document.body.appendChild(bar);
    const sync = () => bar.querySelectorAll('.rb-speed button').forEach((b) => { const on = +b.dataset.k === this.k; b.classList.toggle('on', on); b.setAttribute('aria-checked', on); });
    sync();
    bar.querySelector('.rb-speed').addEventListener('click', (e) => {
      const b = e.target.closest('button'); if (!b) return;
      this.k = +b.dataset.k; sync();
      try { localStorage.setItem('ride-speed', String(this.k)); } catch (err) { /* private mode */ }
      if (app.walk.auto) app.walk.auto.speed = SPEED * this.k;
    });
    bar.querySelector('.rb-pause').addEventListener('click', (e) => {
      const W = app.walk; W.paused = !W.paused;
      e.currentTarget.textContent = W.paused ? '▶' : '❚❚';
      e.currentTarget.setAttribute('aria-label', W.paused ? 'Go on' : 'Pause the ride');
    });
    bar.querySelector('.rb-end').addEventListener('click', () => { this.stop(); app.streetView?.exit(); });
    bar.querySelector('.rb-out').addEventListener('click', () => this.getOut());
    this.buildMenu();
  }

  // the Tour button offers the tours: the highlights, the full history, the scooter loop, Bobby Dodd
  buildMenu() {
    const app = this.app, btn = document.getElementById('tourBtn');
    if (!btn) return;
    const fresh = btn.cloneNode(true); btn.replaceWith(fresh);      // (drop the default handler)
    const m = document.createElement('div'); m.id = 'tourMenu'; m.className = 'panel tour-menu hidden'; m.setAttribute('role', 'menu');
    m.innerHTML = `
      <button role="menuitem" data-t="history"><b>Quick tour: the highlights</b><span>Tech Tower to Tech Square, about a minute and a half</span></button>
      <button role="menuitem" data-t="full"><b>Full history tour</b><span>Era by era, 1885 to today, about three minutes</span></button>
      <button role="menuitem" data-t="ride"><b>Ride the Ramblin’ Wreck</b><span>Choose a round, or a place to be driven to</span></button>
      <button role="menuitem" data-t="stadium"><b>Bobby Dodd Stadium</b><span>Grant Field, stand by stand</span></button>`;
    document.body.appendChild(m);
    const close = () => m.classList.add('hidden');
    fresh.addEventListener('click', (e) => {
      e.stopPropagation();
      if (app.tour.active) { app.tour.stop(); return; }
      if (this.active) { this.stop(); return; }
      const r = fresh.getBoundingClientRect();
      m.style.left = Math.max(8, Math.min(innerWidth - 300, r.left)) + 'px';
      // (above the year bar, which nothing may cover)
      const yb = document.getElementById('yearBar')?.getBoundingClientRect();
      // (in street view the year bar is a strip at the top: then the menu sits on the toolbar)
      m.style.bottom = (innerHeight - Math.min(r.top, yb && yb.height && yb.top > innerHeight / 2 ? yb.top : r.top) + 10) + 'px';
      m.classList.toggle('hidden');
    });
    addEventListener('pointerdown', (e) => { if (!m.contains(e.target) && e.target !== fresh) close(); });
    m.addEventListener('click', async (e) => {
      const b = e.target.closest('button'); if (!b) return;
      close();
      if (b.dataset.t === 'history') app.tour.start();
      else if (b.dataset.t === 'full') app.startFullTour?.();
      else if (b.dataset.t === 'stadium') app.startStadiumTour?.();
      else setTimeout(() => this.rideMenu(m), 0);   // (after this click's own pointerdown has closed nothing)
    });
  }

  // the campus loop, worked out on the walks from the landmarks' doors
  loop() {
    const D = this.app.directions;
    if (!D) return;
    D.dest = D.destinations();
    const stops = LOOP.map((n) => D.find(n)).filter(Boolean);
    let pts = [];
    for (let i = 0; i < stops.length - 1; i++) {
      const r = D.route(stops[i], stops[i + 1]);
      if (r) pts = pts.concat(pts.length ? r.pts.slice(1) : r.pts);
    }
    if (pts.length < 2) { this.app.ui.toast?.('No route for the ride this year'); return; }
    this.ride({ pts }, 'Riding round campus · drag to look round · choose the speed below');
  }

  // Ride the Ramblin' Wreck (wreck.js): one round of its own, from where it is, in the rumble seat
  // behind the top. The car is the one that drives the round anyway: for the ride it is held under
  // the rider and goes at the ride's speed. (It took the scooter loop's place in the Tour menu on
  // 9 December 2026, the owner's wish; the scooter still rides a route from Directions.)
  // which: one of RIDES (a round) or of GOES (from Tech Tower to a place); nothing: the classic round
  // from: where the hailed car waits ([x, z]); then the ride starts there, not at Tech Tower
  wreckRide(which = RIDES[0], from = null) {
    const app = this.app, K = app.wreck;
    if (!K?.path) { app.ui.toast?.('No round for the Wreck here'); return; }
    this.since();
    this.stop(); this.hailed = false; this.offer = false;
    const to = which.to ? [from || START, which.to] : null;
    // (a round from where one was picked up: there, round, and back there)
    const P = K.take(to || (from ? [from, ...(which.stops || CORNERS)] : which.stops) || null);
    if (!P) { K.take(null); app.ui.toast?.('No way there along the streets'); return; }
    // (a round: all of it, from where the car is; to a place: from the start to where the line passes it)
    const v = new THREE.Vector3(), pts = [], s0 = K.s, L = to ? Math.max(40, P.marks[1] - 6) : P.L;
    for (let d = 0; d <= L; d += 2) { K.at(s0 + d - SEAT, v); pts.push([v.x, v.z]); }
    this.ride({ pts }, `${which.name} · drag to look round`, { s0 });
  }

  // the Wreck is not drawn before 1974: a ride is in a year it is in
  since() {
    const app = this.app;
    if (app.clock.year >= WRECK_FROM) return;
    app.clock.pause(); app.clock.set(WRECK_FROM); app.ui.toast?.('The Wreck is shown from 1974, the year of its gold and white');
  }

  // Request a pickup (the corner button, streetview.js): the Wreck comes along the streets to
  // where one stands, waits, and asks where to
  // (kerb: a press on the map named no exact spot, so one is stood at the kerb where it will stop)
  hail(kerb = false) {
    const app = this.app, K = app.wreck, W = app.walk;
    if (!K?.path || app.state.mode !== 'walk' || this.active) return;
    this.since();
    if (this.offer && K.waiting) { this.rideMenu(null, this.from); return; }
    if (this.hailed) { app.ui.toast?.('The Wreck is on its way'); return; }
    const f = W.feet;
    if (!K.call(f.x, f.z)) { K.take(null); app.ui.toast?.('No street near here for the Wreck'); return; }
    this.hailed = true; this.offer = false;
    const v = new THREE.Vector3(), u = new THREE.Vector3();
    K.at(K.until + 1, v); K.at(K.until - 3, u);
    if (kerb && Math.hypot(v.x - f.x, v.z - f.z) > 9) {
      const dx = v.x - u.x, dz = v.z - u.z, l = Math.hypot(dx, dz) || 1;
      app.streetView.enter(v.x - dz / l * 3.4, v.z + dx / l * 3.4);
    }
    // look the way it comes
    K.at(K.until - 30, v);
    if (Math.hypot(v.x - f.x, v.z - f.z) > 4) { W.yaw = Math.atan2(-(v.x - f.x), -(v.z - f.z)); W.pitch = 0; W.apply(); }
    app.ui.toast?.('The Ramblin’ Wreck is on its way');
  }
  // while it comes, and while it waits with the question open
  hailTick() {
    const app = this.app, K = app.wreck;
    if (app.state.mode !== 'walk' || app.clock.year < WRECK_FROM) { this.hailed = this.offer = false; K.release(); this.rm?.classList.add('hidden'); return; }
    if (this.hailed && K.waiting) {
      this.hailed = false; this.offer = true;
      const c = K.car.position; this.from = [c.x, c.z];
      const f = app.walk.feet, far = Math.hypot(c.x - f.x, c.z - f.z) > 30;
      app.ui.toast?.(far ? 'The Wreck is waiting on the nearest street' : 'Your ride is here');
      this.rideMenu(null, this.from);
      this.offerT = performance.now();
    } else if (this.offer && !this.rm?.classList.contains('hidden')) this.offerT = performance.now();
    // (the question closed and nobody got in: it waits half a minute, the car button asks again)
    else if (this.offer && performance.now() - this.offerT > 30000) { this.offer = false; K.release(); }
  }
  // leave the ride where it is and walk on: a step to the kerb side, and the car drives off
  getOut() {
    if (!this.active) return;
    const W = this.app.walk, h = this.heading, was = this.onWreck;
    this.stop();
    if (was) { W.feet.x += Math.cos(h) * 2.2; W.feet.z -= Math.sin(h) * 2.2; W.feet.y = this.app.terrain.heightAt(W.feet.x, W.feet.z); W.viewY = undefined; W.apply(); }
    this.app.ui.toast?.('On foot: tap the ground to walk · the car button calls the Wreck again');
  }

  // the choice of rides, in the Tour menu's place: the rounds, then the places to be taken to
  // (from: the hailed car waits there, and the menu is its question, in the middle of the screen)
  rideMenu(anchor, from = null) {
    this.menuFrom = from;
    let m = this.rm;
    if (!m) {
      m = this.rm = document.createElement('div'); m.id = 'rideMenu'; m.className = 'panel tour-menu ride-menu hidden'; m.setAttribute('role', 'menu');
      m.innerHTML = '<div class="rm-head rm-q">Where to?</div>' + RIDES.map((r, i) => `<button role="menuitem" data-r="${i}"><b>${r.name}</b><span>${r.note}</span></button>`).join('')
        + '<div class="rm-head rm-to"></div><div class="rm-go">' + GOES.map((g, i) => `<button role="menuitem" data-g="${i}">${g.name}</button>`).join('') + '</div>';
      document.body.appendChild(m);
      addEventListener('pointerdown', (e) => { if (!m.contains(e.target)) m.classList.add('hidden'); });
      m.addEventListener('click', (e) => {
        const b = e.target.closest('button'); if (!b) return;
        m.classList.add('hidden');
        this.wreckRide(b.dataset.r !== undefined ? RIDES[+b.dataset.r] : GOES[+b.dataset.g], this.menuFrom);
      });
    }
    m.classList.toggle('hailed', !!from);
    m.querySelector('.rm-to').textContent = from ? 'Or take me to' : 'Or take me from Tech Tower to';
    m.classList.remove('hidden');
    if (from) { m.style.left = Math.max(8, (innerWidth - m.offsetWidth) / 2) + 'px'; m.style.bottom = 'calc(max(14px, env(safe-area-inset-bottom)) + 84px)'; }
    else { m.style.left = anchor.style.left; m.style.bottom = anchor.style.bottom; }
  }

  // ride a route ({ pts: [[x, z], ...] }); wreck: on the Ramblin' Wreck ({ s0: where on its round })
  ride(route, hint = 'Riding · drag to look round · choose the speed below', wreck = null) {
    const app = this.app, W = app.walk;
    if (!W || !app.streetView) return;
    const P = wreck ? route.pts : smooth(route.pts);   // (the Wreck's round is smooth already)
    const [x, z] = P[0];
    app.streetView.enter(x, z);
    const eye = wreck ? EYE_WRECK : EYE;
    W.eye = eye; W.eyeCur = eye; W.ride = true; W.ridePitch = wreck ? -0.1 : -0.13;
    // a wider view on wheels: the bar in sight, and the sense of speed
    this.fov = app.camera.fov; app.camera.fov = 68; app.camera.updateProjectionMatrix();
    const [nx, nz] = P[Math.min(4, P.length - 1)];
    W.yaw = Math.atan2(-(nx - x), -(nz - z)); W.apply();
    this.heading = W.yaw; this.last = W.feet.clone();
    this.active = true; this.mesh.visible = !wreck; this.seen = new Set();
    this.onWreck = wreck; if (wreck) app.wreck.hold = true;
    document.body.classList.add('riding');
    const pts = P.slice(1).map(([px, pz]) => new THREE.Vector3(px, app.terrain.heightAt(px, pz), pz));
    // the distance left from each point to the end (for the time left)
    this.rest = new Float32Array(pts.length + 1);
    for (let i = pts.length - 2; i >= 0; i--) this.rest[i] = this.rest[i + 1] + Math.hypot(pts[i + 1].x - pts[i].x, pts[i + 1].z - pts[i].z);
    this.pts = pts; this.rest0 = this.rest[0] + Math.hypot(pts[0].x - x, pts[0].z - z);
    W.paused = false;
    this.bar.querySelector('.rb-out').textContent = wreck ? 'Get out' : 'Get off';
    const pb = this.bar.querySelector('.rb-pause'); pb.textContent = '❚❚'; pb.setAttribute('aria-label', 'Pause the ride');
    W.autoWalk(pts, { speed: SPEED * this.k }).then((done) => { this.stop(); if (done) { app.ui.toast?.('End of the ride'); app.directions?.clear(); } });
    app.ui.toast?.(hint);
  }

  stop() {
    if (!this.active) return;
    const W = this.app.walk;
    this.active = false; this.mesh.visible = false;
    if (this.onWreck) { this.app.wreck.release(); this.onWreck = null; }
    W.eye = 1.62; W.ride = false; W.ridePitch = 0; W.paused = false;
    if (this.fov) { this.app.camera.fov = this.fov; this.app.camera.updateProjectionMatrix(); this.fov = 0; }
    if (W.auto) W.cancelAuto(false);
    this.cap.classList.remove('on');
    document.body.classList.remove('riding');
  }

  update(dt) {
    if (this.hailed || this.offer) this.hailTick();
    if (!this.active) return;
    const app = this.app, W = app.walk;
    // (the year can be changed on the way; not to before the car is drawn)
    if (this.onWreck && app.clock.year < WRECK_FROM) this.since();
    if (app.state.mode !== 'walk') { this.stop(); return; }
    // the scooter under the rider, turned the way it rolls
    const f = W.feet, dx = f.x - this.last.x, dz = f.z - this.last.z;
    if (dx * dx + dz * dz > 1e-4) {
      const want = Math.atan2(-dx, -dz);
      let d = want - this.heading; d = Math.atan2(Math.sin(d), Math.cos(d));
      this.heading += d * Math.min(1, dt * 6);
    }
    this.last.copy(f);
    // the time left, at this speed
    if (W.auto && this.pts) {
      const i = Math.min(W.auto.i, this.pts.length - 1), p = this.pts[i];
      const dist = Math.hypot(p.x - f.x, p.z - f.z) + this.rest[i], left = dist / (SPEED * this.k);
      // (the Wreck under the rider: as far round as the rider has come, its seat where the rider is)
      if (this.onWreck) {
        const K = app.wreck; K.s = this.onWreck.s0 + (this.rest0 - dist);
        // (the view tips with the road: up a hill one looks up it, not into the roof)
        const q = this.pts[Math.min(i + 6, this.pts.length - 1)], run = Math.hypot(q.x - f.x, q.z - f.z);
        const grade = run > 3 ? Math.max(-0.2, Math.min(0.2, (q.y - app.terrain.heightAt(f.x, f.z)) / run)) : 0;
        W.ridePitch += ((-0.12 + grade * 0.8) - W.ridePitch) * Math.min(1, dt * 2);
      }
      const t = Math.max(0, Math.round(left));
      const txt = W.paused ? 'Paused' : `${Math.floor(t / 60)}:${String(t % 60).padStart(2, '0')} left`;
      if (txt !== this.leftTxt) { this.leftTxt = txt; this.bar.querySelector('.rb-left').textContent = txt; }
    }
    this.mesh.position.set(f.x, (W.viewY ?? f.y), f.z);
    this.mesh.rotation.y = this.heading;
    // the buildings going by: name, year, and which side
    this.capT = (this.capT || 0) - dt;
    if (this.capT <= 0) {
      this.capT = 0.4;
      const y = app.clock.year, fx = -Math.sin(this.heading), fz = -Math.cos(this.heading);
      let best = null, bd = Infinity;
      for (const r of app.records) {
        if (!r.campus || r.partOf || !r.name || r.name === 'Building' || this.seen.has(r.name) || !standing(r, y)) continue;
        const ex = r.cx - f.x, ez = r.cz - f.z, d = Math.hypot(ex, ez);
        const reach = Math.sqrt(r.area) / 2 + 18;
        if (d > reach || d > 70) continue;
        // alongside or just ahead, not behind
        if ((ex * fx + ez * fz) / (d || 1) < -0.2) continue;
        if (d - reach < bd) { bd = d - reach; best = { r, side: fx * ez - fz * ex > 0 ? 'right' : 'left' }; }
      }
      if (best) {
        this.seen.add(best.r.name);
        const yr = best.r.undated ? '' : ` · ${best.r.yt || best.r.built}`;
        this.cap.innerHTML = `<span class="side">On your ${best.side}</span><b></b><span class="yr"></span>`;
        this.cap.querySelector('b').textContent = best.r.name;
        this.cap.querySelector('.yr').textContent = yr;
        this.cap.classList.add('on');
        clearTimeout(this.capHide); this.capHide = setTimeout(() => this.cap.classList.remove('on'), 3200);
      }
    }
  }
}
