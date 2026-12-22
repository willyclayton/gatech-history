// The whole looked over (guidebook 6.40): Back and Esc close the panels under the chips and
// Compare one at a time, Space presses a focused button, a milestone goes to its place, Walk does
// not open on a wall, notes keep off the panels, nothing lies over Descend in flight.
//   node experience_test.js phone|desktop
const { chromium, devices } = require('playwright');
const fs = require('fs'), path = require('path');
const ROOT = path.resolve(__dirname, '..');
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.json': 'application/json', '.css': 'text/css', '.png': 'image/png', '.jpg': 'image/jpeg' };
const phone = (process.argv[2] || 'phone') === 'phone';
(async () => {
  const browser = await chromium.launch();
  const page = await browser.newPage(phone ? { ...devices['iPhone 13'], deviceScaleFactor: 1 } : { viewport: { width: 1366, height: 768 } });
  const errors = []; page.on('pageerror', (e) => errors.push(e.message));
  await page.route('http://localhost:8123/**', (route) => {
    let f = path.join(ROOT, decodeURIComponent(new URL(route.request().url()).pathname)); if (f.endsWith('/')) f += 'index.html';
    if (!fs.existsSync(f)) return route.fulfill({ status: 404, body: 'nf' });
    route.fulfill({ status: 200, body: fs.readFileSync(f), headers: { 'content-type': TYPES[path.extname(f)] || 'application/octet-stream' } });
  });
  let failed = 0;
  const ok = (what, good, note = '') => { if (!good) failed++; console.log((good ? 'ok   ' : 'FAIL ') + what + (note === '' ? '' : ' ' + note)); };
  const press = (s) => (phone ? page.tap(s) : page.click(s));
  const run = (s, n = 20) => page.evaluate(async ([s, n]) => { const a = window.__app; for (let i = 0; i < n; i++) { a.onFrame(s / n); await new Promise((r) => setTimeout(r, 10)); } a.finishFly?.(); a.step(); }, [s, n]);
  const has = (sel) => page.evaluate((q) => !!document.querySelector(q), sel);
  await page.goto('http://localhost:8123/gatech/?still=2&q=low&year=1950');
  await page.waitForFunction(() => window.__stillDone || window.__error, null, { timeout: 300000 });
  await run(0.1, 3);

  const panels = [['#viewsBtn', '#viewsPanel:popover-open'], ['#sceneBtn', '#scenePanel:popover-open'], ['#storiesBtn', '#storiesPanel:popover-open'], ['#compareBtn', '#comparison[open]']];
  if (phone) {
    for (const [btn, open] of panels) {
      await press(btn); await page.waitForTimeout(500);
      const was = await has(open);
      await page.evaluate(() => history.back()); await page.waitForTimeout(500);
      ok(`Back closes ${open}, and stays on the page`, was && !(await has(open)) && page.url().includes('/gatech/'));
    }
    // a note goes when a control is pressed
    await page.evaluate(() => window.__app.ui.toast('a note', 60000, 'wide'));
    await press('#placesBtn'); await page.waitForTimeout(300);
    ok('a note goes as Places opens', !(await has('#toast.on')));
    await press('#placesClose'); await page.waitForTimeout(300);
    await press('#modeSeg [data-v=fly]'); await run(0.5, 5); await page.waitForTimeout(700);
    const free = await page.evaluate(() => ['flyUp', 'flyDown', 'buzzBtn'].map((id) => { const r = document.getElementById(id).getBoundingClientRect(); return [id, document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2)?.closest('button')?.id, r.top > 0 && r.bottom < innerHeight]; }));
    ok('Climb, Descend and the car each take their own tap', free.every(([id, hit, on]) => id === hit && on), JSON.stringify(free));
    await press('#modeSeg [data-v=orbit]'); await run(0.5, 5);
  } else {
    await page.evaluate(() => window.__app.selectPlace('stadium', { instant: true })); await page.waitForTimeout(400);
    await press('#viewsBtn'); await page.keyboard.press('Escape');
    ok('Esc closes Views and leaves the card', !(await has('#viewsPanel:popover-open')) && await has('#info:not(.hidden)'));
    await page.keyboard.press('Escape'); ok('Esc again closes the card', await has('#info.hidden'));
    await page.focus('#labelsBtn'); await page.keyboard.press('Shift+Tab'); await page.keyboard.press('Tab');
    const st = () => page.evaluate(() => [window.__app.state.labels, window.__app.clock.playing]);
    await page.keyboard.press('Space'); let s = await st();
    ok('Space presses the button the keyboard is on', s[0] === false && s[1] === false, JSON.stringify(s));
    await press('#labelsBtn'); await page.keyboard.press('Space'); s = await st();
    ok('Space plays the years after a click of the mouse', s[0] === true && s[1] === true, JSON.stringify(s));
    await page.evaluate(() => window.__app.clock.pause());
    await press('#placesBtn'); await page.fill('#search', 'library'); await page.waitForTimeout(300);
    const q = await page.evaluate(() => { const p = document.getElementById('places').getBoundingClientRect(), x = document.getElementById('placesClose').getBoundingClientRect(), y = document.getElementById('yearBar').getBoundingClientRect();
      return { counts: [...document.querySelectorAll('.pl-group:not(.hidden)')].every((g) => +g.querySelector('.pl-n').textContent === g.querySelectorAll('.pl-item:not(.hidden)').length), inside: x.right <= p.right, clear: p.bottom <= y.top }; });
    ok('Places: counts the matches, its × inside it, above the year bar', q.counts && q.inside && q.clear, JSON.stringify(q));
    await press('#placesClose');
  }
  // a milestone goes to its place, from anywhere, and it is on the screen
  await press('#viewsBtn'); await press('#viewsPanel [data-view=west]'); await run(0.3, 3);
  await press('#storiesBtn'); await page.locator('#storiesPanel button', { hasText: '1913' }).click(); await run(0.3, 3);
  const at = await page.evaluate(() => { const a = window.__app, p = a.places.find((q) => q.id === 'stadium'), v = a.placeWorldPos(p).clone().project(a.camera); return { year: a.clock.year, x: v.x, y: v.y, z: v.z }; });
  ok('Milestones, 1913: the year and Grant Field in view', at.year === 1913 && Math.abs(at.x) < 0.8 && Math.abs(at.y) < 0.8 && at.z < 1, JSON.stringify(at));
  ok('every milestone names a place of the map', await page.evaluate(async () => { const { MILESTONES } = await import('./js/data/site.js'); return MILESTONES.every((m) => !m.at || window.__app.places.some((p) => p.id === m.at)); }));
  // Walk from three views: open ground ahead
  for (const v of ['main', 'west', 'stadium']) {
    await press('#viewsBtn'); await press(`#viewsPanel [data-view=${v}]`); await run(0.2, 2);
    await press('#modeSeg [data-v=walk]'); await run(0.2, 2);
    const d = await page.evaluate(() => { const a = window.__app, f = a.walk.feet, y = a.walk.yaw; let t = 1; for (; t < 60; t++) if (a.groundedAt(f.x - Math.sin(y) * t, f.z - Math.cos(y) * t)) break; return t; });
    ok(`Walk from ${v}: no wall within 15 m`, d >= 15, d + ' m');
    if (v === 'main') await page.screenshot({ path: `ex_${phone ? 'phone' : 'desktop'}_walk.png`, timeout: 150000 });
    await press('#modeSeg [data-v=orbit]'); await run(0.2, 2);
  }
  ok('no errors', !errors.length, errors.join(' | '));
  await browser.close();
  process.exit(failed ? 1 : 0);
})();
