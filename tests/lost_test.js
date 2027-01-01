// The graphics card taken away from the page (WEBGL_lose_context): it loads itself again once, on the same view, year and hour; lost again at
// once, it asks with a button instead; a loss while loading is the same; a reload by hand opens as always. Desktop and iPhone 13. Guidebook 8.23.
// usage (from a scratch folder, real card; `desktop` or `phone` alone, to run the two at once): node -r <repo>/tests/gpu/real.js <repo>/tests/lost_test.js [desktop|phone [view|loading]]
const { chromium, devices } = require('playwright');
const fs = require('fs'), pathm = require('path');
const ROOT = pathm.resolve(__dirname, '..');
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.json': 'application/json', '.css': 'text/css', '.png': 'image/png', '.jpg': 'image/jpeg', '.svg': 'image/svg+xml', '.webp': 'image/webp' };
const URL0 = 'http://localhost:8123/gatech/';

async function open(browser, ctx, url) {
  const c = await browser.newContext(ctx), page = await c.newPage(), errs = [];
  await page.route('http://localhost:8123/**', (route) => {
    const u = new URL(route.request().url()); let f = pathm.join(ROOT, decodeURIComponent(u.pathname)); if (f.endsWith('/')) f += 'index.html';
    if (!fs.existsSync(f)) return route.fulfill({ status: 404, body: 'nf' });
    route.fulfill({ status: 200, body: fs.readFileSync(f), headers: { 'content-type': TYPES[pathm.extname(f)] || 'application/octet-stream' } });
  });
  // (three.js reads the log of a shader that is gone, in the frame in which the card goes: nothing is shown of it)
  page.on('pageerror', (e) => { if (!/reading 'trim'/.test(e.message)) errs.push(e.message); });
  page.loads = 0; page.on('load', () => page.loads++);
  await page.goto(url, { waitUntil: 'load', timeout: 180000 });
  return { c, page, errs };
}
const ready = (page) => page.waitForFunction(() => window.__ready && !window.__app.lost, null, { timeout: 180000 });
const lose = (page, back) => page.evaluate((b) => { const x = window.__app.renderer.getContext().getExtension('WEBGL_lose_context'); window.__x = x; x.loseContext(); if (b) setTimeout(() => x.restoreContext(), 300); }, back);
const where = (page) => page.evaluate(() => { const a = window.__app; return { pos: a.camera.position.toArray(), target: a.controls.target.toArray(), year: a.clock.year, hours: a.sky.hours, mode: a.state.mode }; });
const far = (a, b) => Math.hypot(...a.map((v, i) => v - b[i]));

const tap = (page, b) => page.mouse.click(b.x + b.width / 2, b.y + b.height / 2);

async function run(browser, name, ctx) {
  const bad = [], ok = (t, label) => { console.log(name, t ? 'ok  ' : 'FAIL', label); if (!t) bad.push(label); };
  let c, page, errs;
  if (process.argv[3] !== 'loading') {
  ({ c, page, errs } = await open(browser, ctx, URL0));
  await ready(page); await page.waitForTimeout(1500);
  await page.evaluate(() => { const a = window.__app; a.follow = false; a.clock.pause(); a.clock.set(1949.5, { quiet: true }); a.setTime(9.5); a.camera.position.set(420, 160, 380); a.controls.target.set(150, 20, 60); a.controls.update(); });
  await page.waitForTimeout(1200);
  const was = await where(page); let n = page.loads;
  await lose(page, true);
  await page.waitForFunction(() => window.__app?.lost, null, { timeout: 5000 }).catch(() => {});
  await page.waitForEvent('load', { timeout: 60000 }).catch(() => {});
  await ready(page); await page.waitForTimeout(1500);
  const is = await where(page);
  ok(page.loads === n + 1, 'loads itself again once');
  ok(far(was.pos, is.pos) < 3 && far(was.target, is.target) < 3, `same view (${far(was.pos, is.pos).toFixed(2)} m off)`);
  ok(Math.abs(is.year - was.year) < 0.01 && Math.abs(is.hours - was.hours) < 0.01, `same year and hour (${is.year}, ${is.hours})`);
  await page.screenshot({ path: `lost_${name}_again.png`, timeout: 150000 });
  // at once again: no second load by itself, a button
  n = page.loads; await lose(page, false); await page.waitForTimeout(5000);
  ok(page.loads === n, 'lost again at once: does not go round');
  const b = page.locator('#toast.on button'); ok(await b.isVisible(), 'a button is there');
  await page.screenshot({ path: `lost_${name}_ask.png`, timeout: 150000 });
  const box = await b.boundingBox(), vw = page.viewportSize().width; ok(box && box.x >= 0 && box.x + box.width <= vw, 'the button is on the screen');
  await Promise.all([page.waitForEvent('load', { timeout: 60000 }), b.click()]);
  await ready(page); await page.waitForTimeout(800);
  ok(far(was.pos, (await where(page)).pos) < 3, 'the button loads it on the same view');
  // by hand: as always
  await page.goto(URL0, { waitUntil: 'load' }); await ready(page); await page.waitForTimeout(800);
  ok(far(was.pos, (await where(page)).pos) > 50, 'a visit by hand opens as always');
  ok(!errs.length, `no errors ${errs.slice(0, 3)}`);
  await c.close();
  }
  if (process.argv[3] === 'view') return bad;
  // while loading, never given back
  ({ c, page, errs } = await open(browser, ctx, URL0 + '?year=1972'));
  await page.waitForFunction(() => window.__app?.renderer && !window.__ready, null, { timeout: 60000, polling: 20 });
  const n = page.loads; await lose(page, false);
  await page.waitForEvent('load', { timeout: 60000 }).catch(() => {});
  await page.waitForFunction(() => window.__app?.renderer && !window.__ready && !window.__app.lost, null, { timeout: 60000, polling: 20 });
  ok(page.loads === n + 1, 'lost while loading: loads again');
  await lose(page, false); await page.waitForTimeout(5000);
  ok(page.loads === n + 1 && await page.locator('#loadMsg button').isVisible(), 'and again while loading: a button');
  const at = await page.locator('#loadMsg button').boundingBox(); ok(at && at.height >= 40, 'big enough for a thumb');
  await page.screenshot({ path: `lost_${name}_loading.png`, timeout: 150000 });
  await Promise.all([page.waitForEvent('load', { timeout: 60000 }), tap(page, at)]);
  await ready(page); ok(Math.floor((await where(page)).year) === 1972, 'the button opens the page');
  await c.close();
  return bad;
}
(async () => {
  const browser = await chromium.launch({ args: ['--use-gl=angle'] });
  const { defaultBrowserType, ...iphone } = devices['iPhone 13'];
  const only = process.argv[2], bad = [];
  if (only !== 'phone') bad.push(...await run(browser, 'desktop', { viewport: { width: 1280, height: 800 } }));
  if (only !== 'desktop') bad.push(...await run(browser, 'phone', iphone));
  await Promise.race([browser.close(), new Promise((r) => setTimeout(r, 8000))]); console.log(bad.length ? 'FAIL' : 'PASS'); process.exit(bad.length ? 1 : 0);
})();
