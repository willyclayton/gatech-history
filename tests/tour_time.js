// A tour as a visitor has it, in real time (node tour_time.js main|stadium phone|desk [prefix] [stops to
// photograph, e.g. 2,5]): for every stop the moves (ms each), the time to arrive and to settle on this
// machine, the wait before the next (dur), how far the camera stands, and the subject's box on the screen
// (w: of the width; h: of the height above the tour's card; cx, cy: its middle from the middle of that
// part, px; under/over: px of it behind the card or off the top). Slow: a page without ?still draws
// every frame in software.
const { chromium, devices } = require('playwright');
const fs = require('fs'), pathm = require('path');
const ROOT = pathm.resolve(__dirname, '..'), which = process.argv[2] || 'main', dev = process.argv[3] || 'phone', out = process.argv[4] || 'tour_time';
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.json': 'application/json', '.css': 'text/css', '.png': 'image/png', '.jpg': 'image/jpeg', '.svg': 'image/svg+xml' };
(async () => {
  const browser = await chromium.launch();
  const page = await browser.newPage(dev === 'phone' ? { ...devices['iPhone 13'], viewport: { width: 390, height: 844 }, deviceScaleFactor: 1 } : { viewport: { width: 1280, height: 800 } });
  await page.route('http://localhost:8123/**', (route) => {
    const u = new URL(route.request().url()); let f = pathm.join(ROOT, decodeURIComponent(u.pathname)); if (f.endsWith('/')) f += 'index.html';
    if (!fs.existsSync(f)) return route.fulfill({ status: 404, body: 'nf' });
    route.fulfill({ status: 200, body: fs.readFileSync(f), headers: { 'content-type': TYPES[pathm.extname(f)] || 'application/octet-stream' } });
  });
  page.on('pageerror', (e) => console.log('pageerror: ' + e.message));
  await page.goto('http://localhost:8123/gatech/?year=2026&q=low', { waitUntil: 'load' });
  await page.waitForFunction(() => window.__app && window.__app.tour && window.__app.bmesh && window.__app.time > 0.5, null, { timeout: 400000 });
  await page.waitForTimeout(3000);
  const n = await page.evaluate((which) => {
    const a = window.__app;
    // record every flight
    const f0 = a.flyTo.bind(a); a.__fl = [];
    a.flyTo = (...x) => { const p = f0(...x); const e = { ms: a.fly ? Math.round(a.fly.ms) : 0, t: performance.now() }; a.__fl.push(e); p.then(() => { e.end = performance.now(); }); return p; };
    a.__start = () => { if (which === 'stadium') a.startStadiumTour(); else a.tour.start(); };
    a.__start(); const n = a.tour.stops.length; a.tour.stop(); return n;
  }, which);
  const only = (process.argv[5] || '').split(',').filter(Boolean).map(Number);
  for (let i = 0; i < n; i++) {
    const r = await page.evaluate(async (i) => {
      const a = window.__app, T = a.tour;
      const t0 = performance.now(); a.__fl.length = 0; a.tourSubject = null;
      if (i > 0) T.next(); else a.__start();
      T.pause();
      const y0 = a.clock.year;
      await new Promise((r) => setTimeout(r, 60));
      let tArr = 0, frames = 0; const fr = () => { frames++; if (T.waiting || a.clock.anim) requestAnimationFrame(fr); }; requestAnimationFrame(fr);
      while (performance.now() - t0 < 90000) {
        if (!tArr && !a.fly && (a.clock.anim || !T.waiting)) tArr = performance.now() - t0;
        if (!T.waiting && !a.clock.anim) break;
        await new Promise((r) => setTimeout(r, 50));
      }
      const tAll = performance.now() - t0;
      await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
      const s = T.stops[T.index], cam = a.camera, tg = a.controls.target;
      const card = document.getElementById('tour').getBoundingClientRect();
      const tb = document.getElementById('toolbar').getBoundingClientRect();
      const top = tb.bottom < innerHeight / 2 ? tb.bottom : 0;
      let box = null; const S = a.tourSubject;
      if (S) {
        let x0 = 1e9, x1 = -1e9, yy0 = 1e9, yy1 = -1e9; const v = cam.position.clone();
        for (const x of [S.x0, S.x1]) for (const y of [S.y0, S.y1]) for (const z of [S.z0, S.z1]) { v.set(x, y, z).project(cam); const px = (v.x + 1) / 2 * innerWidth, py = (1 - v.y) / 2 * innerHeight; x0 = Math.min(x0, px); x1 = Math.max(x1, px); yy0 = Math.min(yy0, py); yy1 = Math.max(yy1, py); }
        box = { w: +((x1 - x0) / innerWidth).toFixed(2), h: +((yy1 - yy0) / (card.top - top)).toFixed(2), cx: Math.round((x0 + x1) / 2 - innerWidth / 2), cy: Math.round((yy0 + yy1) / 2 - (top + card.top) / 2), under: Math.round(Math.max(0, yy1 - card.top)), over: Math.round(Math.max(0, top - yy0)) };
      }
      return { i: i + 1, title: s.title, year0: +y0.toFixed(1), year: +a.clock.year.toFixed(1), flights: a.__fl.map((f) => f.ms), arriveMs: Math.round(tArr), settleMs: Math.round(tAll), dur: s.dur, frames, dist: Math.round(cam.position.distanceTo(tg)), camY: Math.round(cam.position.y), cardTop: Math.round(card.top), cardH: Math.round(card.height), textLen: s.text.length, shown: document.getElementById('tourText').textContent.length, box };
    }, i);
    console.log(JSON.stringify(r));
    if (!only.length || only.includes(i + 1)) await page.screenshot({ path: `${out}_${String(i + 1).padStart(2, '0')}.png`, timeout: 200000 });
  }
  await browser.close();
})();
