// The Yearbook opened in the middle of a tour (node yearbook_tour_test.js): it shows (a tour used to
// hide it, and the open Yearbook hides every other control: no button was left), the tour is held
// and the years stand still under it, and closed it leaves the tour's card and the year bar.
const { chromium, devices } = require('playwright');
const fs = require('fs'), pathm = require('path');
const ROOT = pathm.resolve(__dirname, '..');
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.json': 'application/json', '.css': 'text/css', '.png': 'image/png', '.jpg': 'image/jpeg', '.svg': 'image/svg+xml' };
(async () => {
  const browser = await chromium.launch();
  const page = await (await browser.newContext({ ...devices['iPhone 13'], deviceScaleFactor: 1 })).newPage();
  await page.route('http://localhost:8123/**', (route) => {
    let f = pathm.join(ROOT, decodeURIComponent(new URL(route.request().url()).pathname)); if (f.endsWith('/')) f += 'index.html';
    if (!fs.existsSync(f)) return route.fulfill({ status: 404, body: 'nf' });
    route.fulfill({ status: 200, body: fs.readFileSync(f), headers: { 'content-type': TYPES[pathm.extname(f)] || 'application/octet-stream' } });
  });
  const logs = []; page.on('pageerror', (e) => logs.push('pageerror: ' + e.message));
  let fail = 0; const ok = (name, v, more = '') => { console.log((v ? 'PASS ' : 'FAIL ') + name + (more ? ' (' + more + ')' : '')); if (!v) fail++; };
  await page.goto('http://localhost:8123/gatech/?still=2&year=2026&q=low', { waitUntil: 'load' });
  await page.waitForFunction(() => window.__stillDone || window.__error, null, { timeout: 500000 });
  await page.evaluate(() => { const a = window.__app; a.tour.start(2); for (let i = 0; i < 3; i++) a.step(); });
  await page.waitForTimeout(500);
  ok('the tour runs', await page.evaluate(() => window.__app.tour.active && document.body.classList.contains('touring')));
  await page.evaluate(() => document.getElementById('ybBook').click());
  await page.waitForFunction(() => window.__app.yearbook.built, null, { timeout: 120000 });
  const open = await page.evaluate(() => { const a = window.__app, el = document.getElementById('yearbook'), r = el.getBoundingClientRect(), c = el.querySelector('.yk-close').getBoundingClientRect();
    return { shown: getComputedStyle(el).display !== 'none' && getComputedStyle(el).visibility === 'visible' && r.height > 300, close: c.width > 20 && c.top >= 0, held: a.tour.active && !a.tour.playing, clock: !a.clock.playing && !a.clock.anim, year: a.clock.year }; });
  ok('the Yearbook shows over the tour, with its way out', open.shown && open.close, JSON.stringify(open));
  ok('the tour is held and the years stand still', open.held && open.clock);
  await page.evaluate(() => { const a = window.__app; for (let i = 0; i < 20; i++) a.tour.tick(0.5); });
  ok('held, the tour does not go on under it', await page.evaluate((y) => window.__app.clock.year === y && !window.__app.tour.playing, open.year));
  await page.evaluate(() => document.querySelector('#yearbook .yk-close').click());
  await page.waitForTimeout(300);
  const after = await page.evaluate(() => { const vis = (s) => { const e = document.querySelector(s); if (!e) return false; const c = getComputedStyle(e), r = e.getBoundingClientRect(); return c.display !== 'none' && c.visibility !== 'hidden' && r.width > 10; };
    return { card: vis('#tour'), bar: vis('.yearbar'), tool: vis('#toolbar'), menu: vis('#settingsBtn'), open: document.body.classList.contains('yearbook-open'), active: window.__app.tour.active }; });
  ok('closed: the tour’s card, the year bar, the toolbar and the menu are there', after.card && after.bar && after.tool && after.menu && !after.open && after.active, JSON.stringify(after));
  console.log(logs.join('\n') || 'no errors'); console.log(fail ? fail + ' FAILED' : 'all passed');
  await browser.close();
})();
