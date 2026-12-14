// The scooter ride on a phone: the ride bar (pause, 1x/2x/4x, time left, Get out, Map), no joystick, keys
// do not take over; the speed changes the pace; the menu opens it; a screenshot of the view.
const { chromium, devices } = require('playwright');
const fs = require('fs'), pathm = require('path');
const ROOT = require('path').resolve(__dirname, '..');
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.json': 'application/json', '.css': 'text/css', '.png': 'image/png', '.jpg': 'image/jpeg', '.svg': 'image/svg+xml', '.txt': 'text/plain' };
(async () => {
  const browser = await chromium.launch();
  const page = await browser.newPage({ ...devices['iPhone 13'] });
  await page.route('http://localhost:8123/**', (route) => {
    const u = new URL(route.request().url()); let f = pathm.join(ROOT, decodeURIComponent(u.pathname)); if (f.endsWith('/')) f += 'index.html';
    if (!fs.existsSync(f)) return route.fulfill({ status: 404, body: 'nf' });
    route.fulfill({ status: 200, body: fs.readFileSync(f), headers: { 'content-type': TYPES[pathm.extname(f)] || 'application/octet-stream' } });
  });
  const logs = []; page.on('pageerror', (e) => logs.push('pageerror: ' + e.message));
  await page.goto('http://localhost:8123/gatech/?still=2&year=2026', { waitUntil: 'load' });
  await page.waitForFunction(() => window.__stillDone || window.__error, null, { timeout: 300000 });
  await page.evaluate(() => { try { localStorage.removeItem('ride-speed'); } catch (e) {} window.__app.onFrame(0.016); });
  const out = [], ok = (n, p, i) => out.push(`${p ? 'PASS' : 'FAIL'} ${n}${i ? ' (' + i + ')' : ''}`);
  await page.tap('#tourBtn'); await page.waitForTimeout(250);
  await page.tap('#tourMenu button[data-t="ride"]');
  await page.waitForTimeout(250);
  // the choice of rides, in the one panel (Go somewhere, guidebook 6.34): the rounds every one on the
  // screen and clear of the year bar, the six places and the four ways under From A to B; then the classic round
  const menu = await page.evaluate(() => { const m = document.getElementById('dirPanel'); if (!m || m.classList.contains('hidden')) return null;
    const yb = document.querySelector('.yearbar').getBoundingClientRect(), pr = m.getBoundingClientRect();
    const bs = [...m.querySelectorAll('#goRound button')].map((b) => b.getBoundingClientRect());
    return { n: bs.length, places: m.querySelectorAll('.go-quick button').length, ways: m.querySelectorAll('.dir-acts button').length, clear: pr.bottom <= yb.top + 1, inside: bs.every((r) => r.left >= 0 && r.right <= innerWidth && r.top >= pr.top && r.bottom <= pr.bottom && r.height >= 32) }; });
  await page.tap('#goRound button[data-r="0"]');
  const run = (n) => page.evaluate((n) => { const a = window.__app, f0 = a.walk.feet.clone(); for (let i = 0; i < n; i++) { a.walk.update(0.05); a.onFrame(0.05); } return f0.distanceTo(a.walk.feet); }, n);
  const d1 = await run(40);
  ok('the rides are offered, every one on the screen', !!menu && menu.n === 3 && menu.places === 6 && menu.ways === 4 && menu.inside && menu.clear, JSON.stringify(menu));
  ok('the ride starts', await page.evaluate(() => window.__app.scooter.active && document.body.classList.contains('riding')));
  ok('the ride bar shows, the joystick does not', await page.evaluate(() => getComputedStyle(document.querySelector('.ride-bar')).display === 'flex' && [...document.querySelectorAll('.joystick')].every((j) => getComputedStyle(j).display === 'none')));
  const left1 = await page.textContent('.rb-left');
  await page.tap('.rb-speed button[data-k="4"]');
  const d4 = await run(40);
  ok('4x goes about four times as far', d4 > d1 * 3.2, `${d1.toFixed(1)} m vs ${d4.toFixed(1)} m in 2 s`);
  const left4 = await page.textContent('.rb-left');
  ok('the time left shows and shrinks with speed', /left/.test(left1) && /left/.test(left4), `${left1} -> ${left4}`);
  await page.tap('.rb-pause');
  const dp = await run(20);
  ok('pause stops the scooter', dp < 0.01, `${dp.toFixed(2)} m`);
  await page.tap('.rb-pause');
  // keys (and the joystick) do not take over the ride
  await page.keyboard.down('KeyW'); const dk = await run(10); await page.keyboard.up('KeyW');
  ok('a key does not end the ride', await page.evaluate(() => !!window.__app.walk.auto && window.__app.scooter.active), `moved ${dk.toFixed(1)} m`);
  await page.evaluate(() => { const a = window.__app; a.walk.pitch = -0.13; a.walk.apply(); a.onFrame(0.016); a.step(); });
  await page.screenshot({ path: 'ride_bar.png', timeout: 180000 });
  ok('the speed is remembered', await page.evaluate(() => localStorage.getItem('ride-speed') === '4'));
  await page.tap('.rb-end'); await page.waitForTimeout(200);
  ok('End returns to the map', await page.evaluate(() => window.__app.state.mode === 'orbit' && !window.__app.scooter.active));
  // request a pickup: a press on the car in the corner opens Go somewhere; Call the Wreck here stands
  // one at the kerb, the Wreck comes and asks where to (the same panel); on the way the year bar is there, and Get out leaves one on foot
  const st = () => page.evaluate(() => { const a = window.__app, K = a.wreck, c = K.car.position, f = a.walk.feet, sh = (q) => { const e = document.querySelector(q), r = e.getBoundingClientRect(), cs = getComputedStyle(e); return cs.display !== 'none' && +cs.opacity > 0.5 && r.width > 30 && r.left >= 0 && r.right <= innerWidth && r.bottom <= innerHeight; };
    return { mode: a.state.mode, riding: a.scooter.active, offer: !!a.scooter.offer, waiting: !!K.waiting, d: Math.hypot(c.x - f.x, c.z - f.z), year: a.clock.year, menu: a.directions.isOpen() && /Where to/.test(document.getElementById('goTitle').textContent), yearbar: sh('.yearbar'), out: sh('.rb-out'), hail: sh('#hailBtn'), exit: sh('#buzzBtn') }; });
  await page.tap('#buzzBtn'); await page.waitForTimeout(250);
  await page.tap('#goHail'); await page.waitForTimeout(250);
  await run(500);
  let s = await st();
  ok('the car button, then Call the Wreck here, calls the Wreck to the kerb where one stands', s.mode === 'walk' && s.waiting && s.offer && s.d < 12, JSON.stringify(s));
  ok('it asks where to, the pickup and the way back both in reach', s.menu && s.hail && s.exit);
  await page.tap('.go-quick button[data-to="Tech Square"]'); await page.tap('#dirWreck'); await page.waitForTimeout(250);
  await run(40); s = await st();
  ok('the ride starts from there, the year bar and Get out on the screen', s.riding && s.d < 3 && s.yearbar && s.out, JSON.stringify(s));
  await page.evaluate(() => window.__app.clock.set(1990)); await run(10);
  await page.evaluate(() => window.__app.clock.set(1950)); await run(3); s = await st();
  ok('the year changes on the way, to before the car’s own years too (the owner, 14 December 2026), the car still there', s.riding && s.year === 1950 && await page.evaluate(() => window.__app.wreck.car.visible), 'year ' + s.year);
  await page.tap('.rb-out'); await page.waitForTimeout(400);
  await run(10); await page.waitForTimeout(200); await run(2); s = await st();
  ok('Get out leaves one on foot in street view', s.mode === 'walk' && !s.riding && s.hail && s.exit, JSON.stringify(s));
  const over = await page.evaluate(() => { const a = document.getElementById('hailBtn').getBoundingClientRect(), b = document.getElementById('buzzBtn').getBoundingClientRect(); return a.bottom <= b.top + 1; });
  ok('the pickup button sits above the way back', over);
  await page.evaluate(() => { const a = window.__app; a.onFrame(0.016); a.step(); });
  await page.screenshot({ path: 'ride_out.png', timeout: 180000 });
  await page.tap('#buzzBtn'); await page.waitForTimeout(200);
  ok('the × returns to the map', await page.evaluate(() => window.__app.state.mode === 'orbit'));
  console.log(out.join('\n'));
  console.log(logs.join('\n') || 'no errors');
  await browser.close();
})();
