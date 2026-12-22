// The map with a mouse (guidebook 6.33): a drag moves the ground under the pointer, a right-drag
// and a Shift-drag turn and tilt about what is looked at, the wheel zooms, a click still opens a
// building's card, a drag does not. usage: node mouse_nav.js
const { chromium } = require('playwright');
const fs = require('fs'), pathm = require('path');
const ROOT = pathm.resolve(__dirname, '..');
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.json': 'application/json', '.css': 'text/css', '.png': 'image/png', '.jpg': 'image/jpeg', '.svg': 'image/svg+xml' };
(async () => {
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 1400, height: 850 } });
  await page.route('http://localhost:8123/**', (route) => {
    let f = pathm.join(ROOT, decodeURIComponent(new URL(route.request().url()).pathname));
    if (f.endsWith('/')) f += 'index.html';
    if (!fs.existsSync(f)) return route.fulfill({ status: 404, body: 'not found' });
    route.fulfill({ status: 200, body: fs.readFileSync(f), headers: { 'content-type': TYPES[pathm.extname(f)] || 'application/octet-stream' } });
  });
  const errs = []; page.on('pageerror', (e) => errs.push(e.message));
  await page.goto('http://localhost:8123/gatech/?still=2&year=2026', { waitUntil: 'load' });
  await page.waitForFunction(() => window.__stillDone || window.__error, null, { timeout: 300000 });
  const out = [], ok = (n, p, i) => out.push(`${p ? 'PASS' : 'FAIL'} ${n}${i !== undefined ? ' (' + JSON.stringify(i) + ')' : ''}`);
  const st = () => page.evaluate(() => { const a = window.__app, c = a.camera.position, t = a.controls.target; a.step(); return { t: [t.x, t.z], d: c.distanceTo(t), az: Math.atan2(c.x - t.x, c.z - t.z), el: Math.asin((c.y - t.y) / c.distanceTo(t)), card: !document.getElementById('info').classList.contains('hidden') && document.getElementById('info').offsetHeight > 0 }; });
  // the ground point under a place on the screen (the level plane the drag grips)
  const under = (x, y) => page.evaluate(([x, y]) => { const a = window.__app; const g = a.touchMap.ground(x, y); return g ? [g.x, g.z] : null; }, [x, y]);
  const drag = async (x0, y0, x1, y1, opt = {}) => {
    if (opt.key) await page.keyboard.down(opt.key);
    await page.mouse.move(x0, y0); await page.mouse.down({ button: opt.button || 'left' });
    for (let i = 1; i <= 8; i++) await page.mouse.move(x0 + (x1 - x0) * i / 8, y0 + (y1 - y0) * i / 8);
    await page.mouse.up({ button: opt.button || 'left' });
    if (opt.key) await page.keyboard.up(opt.key);
    await page.evaluate(() => { window.__app.touchMap.vel.set(0, 0, 0); });
  };
  const a0 = await st(), g0 = await under(700, 400);
  await drag(700, 400, 450, 520);
  const a1 = await st(), g1 = await under(450, 520);
  ok('a drag moves the map: the ground stays under the pointer', Math.hypot(g1[0] - g0[0], g1[1] - g0[1]) < 3 && Math.hypot(a1.t[0] - a0.t[0], a1.t[1] - a0.t[1]) > 50, { off: +Math.hypot(g1[0] - g0[0], g1[1] - g0[1]).toFixed(1), moved: Math.round(Math.hypot(a1.t[0] - a0.t[0], a1.t[1] - a0.t[1])) });
  ok('... without turning, tilting or zooming', Math.abs(a1.az - a0.az) < 1e-3 && Math.abs(a1.el - a0.el) < 1e-3 && Math.abs(a1.d - a0.d) < 1, {});
  ok('... and opens no card', !a1.card);
  await drag(700, 400, 900, 400, { button: 'right' });
  const a2 = await st();
  ok('a right-drag across turns the map about its middle', Math.abs(a2.az - a1.az) > 0.5 && Math.hypot(a2.t[0] - a1.t[0], a2.t[1] - a1.t[1]) < 1 && Math.abs(a2.d - a1.d) < 1, { turned: +(a2.az - a1.az).toFixed(2) });
  // (55 px, not 100: the opening view is 26 degrees up since 21 December 2026, and tilted down to
  // the limit the wheel moves camera and target forward together, their distance unchanged)
  await drag(700, 400, 700, 345, { key: 'Shift' });
  const a3 = await st();
  ok('a Shift-drag up and down tilts it', Math.abs(a3.el - a2.el) > 0.2 && Math.abs(a3.az - a2.az) < 1e-3, { tilt: +(a3.el - a2.el).toFixed(2) });
  await page.mouse.move(700, 400); await page.mouse.wheel(0, -600); await page.waitForTimeout(200);
  for (let i = 0; i < 30; i++) await page.evaluate(() => window.__app.step());
  const a4 = await st();
  ok('the wheel zooms in', a4.d < a3.d * 0.9, { from: Math.round(a3.d), to: Math.round(a4.d) });
  // a click on a building: its card
  const spot = await page.evaluate(() => { const a = window.__app; const r = a.records.find((q) => q.num === '35') || a.records.find((q) => q.campus && q.name); const v = new (a.camera.position.constructor)(r.cx, a.terrain.heightAt(r.cx, r.cz) + r.h * 0.6, r.cz); a.controls.target.set(r.cx, v.y, r.cz); a.camera.position.set(r.cx + 90, v.y + 90, r.cz + 90); a.controls.update(); a.step(); v.project(a.camera); return [(v.x + 1) / 2 * innerWidth, (1 - v.y) / 2 * innerHeight]; });
  await page.mouse.click(spot[0], spot[1]); await page.waitForTimeout(600);
  ok('a click on a building opens its card', (await st()).card);
  // ... and the map comes to hover over it (since 14 December 2026): in the middle of what the
  // card and the bars leave free, the compass direction kept; a quick move that the wheel or a
  // press takes over
  const cen = await page.evaluate(() => { const a = window.__app, r = a.records.find((q) => q.num === '35'), F = a.freeRect(); a.step(); const v = a.camera.position.clone().set(r.cx, a.terrain.heightAt(r.cx, r.cz) + Math.min(r.h, 80) * 0.5, r.cz).project(a.camera); const c = a.camera.position, t = a.controls.target; return { off: Math.round(Math.hypot((v.x + 1) / 2 * innerWidth - (F.x + F.w / 2), (1 - v.y) / 2 * innerHeight - (F.y + F.h / 2))), az: Math.atan2(c.x - t.x, c.z - t.z), card: Math.round(document.getElementById('info').getBoundingClientRect().left), mid: Math.round(F.x + F.w / 2) }; });
  ok('... and the map hovers over it: the building in the middle of what the card leaves free, the heading kept', cen.off < 40 && cen.mid < cen.card && Math.abs(cen.az - Math.PI / 4) < 0.01, cen);
  const aim = () => page.evaluate(() => { const a = window.__app; a.STILL = 0; a.ui.hideInfo(); a.cancelFly(); const r = a.records.find((q) => q.num === '35'); const v = new (a.camera.position.constructor)(r.cx, a.terrain.heightAt(r.cx, r.cz) + r.h * 0.6, r.cz); a.controls.target.set(r.cx + 200, v.y, r.cz); a.camera.position.set(r.cx + 500, v.y + 300, r.cz + 300); a.controls.update(); a.step(); v.project(a.camera); return [(v.x + 1) / 2 * innerWidth, (1 - v.y) / 2 * innerHeight]; });
  const fly = () => page.evaluate(() => { const f = window.__app.fly; return f ? { free: !!f.free, ms: Math.round(f.ms) } : null; });
  let sp = await aim();
  await page.mouse.click(sp[0], sp[1]); await page.waitForTimeout(200);
  const f1 = await fly();
  ok('the move to it is quick and straight (under a second)', !!f1 && f1.free && f1.ms < 1000, f1);
  await page.mouse.wheel(0, -100); await page.waitForTimeout(100);
  ok('... the wheel takes over during it', !(await fly()));
  sp = await aim();
  await page.mouse.click(sp[0], sp[1]); await page.waitForTimeout(200);
  const f2 = await fly();
  await page.mouse.move(300, 500); await page.mouse.down(); await page.waitForTimeout(50);
  ok('... and so does a press to drag', !!f2 && !(await fly()));
  await page.mouse.up();
  await page.evaluate(() => { const a = window.__app; a.cancelFly(); a.STILL = 2; a.step(); });
  await page.screenshot({ path: 'mouse_nav.png', timeout: 150000 });
  console.log(out.join('\n') + '\n' + (errs.join('\n') || 'no errors'));
  await browser.close();
  if (out.some((l) => l.startsWith('FAIL'))) process.exit(1);
})();
