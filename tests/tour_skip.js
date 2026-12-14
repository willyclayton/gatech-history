// The tour's controls on a phone, in real time (node tour_skip.js): Next during a move answers at once
// (the card is the next stop's before the frame is drawn), a tap on the map during a move puts the camera
// at the stop and holds the tour, Play and Back, a piece of the bar, the end. Read the lines it prints.
const { chromium, devices } = require('playwright');
const fs = require('fs'), pathm = require('path');
const ROOT = pathm.resolve(__dirname, '..');
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.json': 'application/json', '.css': 'text/css', '.png': 'image/png', '.jpg': 'image/jpeg', '.svg': 'image/svg+xml' };
(async () => {
  const browser = await chromium.launch();
  const page = await browser.newPage({ ...devices['iPhone 13'], viewport: { width: 390, height: 844 }, deviceScaleFactor: 1 });
  await page.route('http://localhost:8123/**', (route) => {
    const u = new URL(route.request().url()); let f = pathm.join(ROOT, decodeURIComponent(u.pathname)); if (f.endsWith('/')) f += 'index.html';
    if (!fs.existsSync(f)) return route.fulfill({ status: 404, body: 'nf' });
    route.fulfill({ status: 200, body: fs.readFileSync(f), headers: { 'content-type': TYPES[pathm.extname(f)] || 'application/octet-stream' } });
  });
  page.on('pageerror', (e) => console.log('pageerror: ' + e.message));
  await page.goto('http://localhost:8123/gatech/?year=2026&q=low', { waitUntil: 'load' });
  await page.waitForFunction(() => window.__app && window.__app.tour && window.__app.bmesh && window.__app.time > 0.5, null, { timeout: 400000 });
  await page.waitForTimeout(2000);
  page.setDefaultTimeout(200000);
  await page.evaluate(() => document.getElementById('tourBtn').click()); await page.waitForTimeout(400);
  await page.evaluate(() => document.querySelector('#tourMenu button[data-t="history"]').click());
  console.log('started:', await page.evaluate(() => { const a = window.__app; return [a.tour.active, a.tour.index, !!a.fly, document.getElementById('tourStep').textContent, document.getElementById('tourTitle').textContent]; }));
  // Next at once, while the first move is still on
  const t = await page.evaluate(() => { const a = window.__app; const t0 = performance.now(); document.getElementById('tourNext').click(); return [Math.round(performance.now() - t0), a.tour.index, document.getElementById('tourStep').textContent, document.getElementById('tourTitle').textContent, !!a.fly, a.fly && Math.round(a.fly.ms)]; });
  console.log('Next during the move [ms to answer, index, step, title, moving, move ms]:', t);
  // a tap on the map during the move: the camera is at the stop at once, the tour held
  const box = { x: 195, y: 250 };
  const before = await page.evaluate(() => { const a = window.__app; return a.fly ? { t1: a.fly.t1.toArray().map(Math.round), r: Math.round(a.fly.o1.radius) } : null; });
  await page.touchscreen.tap(box.x, box.y);
  const after = await page.evaluate(() => { const a = window.__app; return { moving: !!a.fly, target: a.controls.target.toArray().map(Math.round), dist: Math.round(a.camera.position.distanceTo(a.controls.target)), playing: a.tour.playing, active: a.tour.active, index: a.tour.index, play: document.getElementById('tourPlay').textContent, info: !document.getElementById('info').classList.contains('hidden') }; });
  console.log('the move was going to', before, '; after a tap:', after);
  // Play resumes; Back goes back at once
  const b = await page.evaluate(() => { const a = window.__app; document.getElementById('tourPlay').click(); const p = a.tour.playing; const t0 = performance.now(); document.getElementById('tourPrev').click(); return [p, Math.round(performance.now() - t0), a.tour.index, document.getElementById('tourTitle').textContent]; });
  console.log('Play then Back [playing, ms, index, title]:', b);
  // the bar: a tap on the 5th piece goes to stop 5
  await page.evaluate(() => document.querySelector('.tour-seg:nth-child(5)').click());
  console.log('bar piece 5:', await page.evaluate(() => [window.__app.tour.index, document.getElementById('tourStep').textContent, document.querySelectorAll('.tour-seg.done').length]));
  // the phone's Back ends the tour
  await page.evaluate(() => window.__app.tour.stop());
  console.log('stopped:', await page.evaluate(() => [window.__app.tour.active, document.getElementById('tour').classList.contains('hidden'), !!window.__app.fly]));
  await browser.close();
})();
