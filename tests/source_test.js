// The switch "Only what a source of each year shows" (guidebook 4.25): the houses placed by a rule
// wait for their own first map or photograph, the tracks and pools without a record for today's
// map; nothing else moves, and switching off puts everything back. Two screenshots of 1950.
// usage (from a scratch folder): node source_test.js
const { chromium } = require('playwright');
const fs = require('fs'), pathm = require('path');
const ROOT = pathm.resolve(__dirname, '..');
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.json': 'application/json', '.css': 'text/css', '.png': 'image/png', '.jpg': 'image/jpeg', '.svg': 'image/svg+xml' };

(async () => {
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 1300, height: 800 } });
  await page.route('http://localhost:8123/**', (route) => {
    const u = new URL(route.request().url()); let f = pathm.join(ROOT, decodeURIComponent(u.pathname)); if (f.endsWith('/')) f += 'index.html';
    if (!fs.existsSync(f)) return route.fulfill({ status: 404, body: 'nf' });
    route.fulfill({ status: 200, body: fs.readFileSync(f), headers: { 'content-type': TYPES[pathm.extname(f)] || 'application/octet-stream' } });
  });
  const errs = []; page.on('pageerror', (e) => errs.push(e.message));
  await page.goto('http://localhost:8123/gatech/?still=2&year=1950', { waitUntil: 'load', timeout: 180000 });
  await page.waitForFunction(() => window.__stillDone || window.__error, null, { timeout: 300000 });
  const bad = [];
  const ok = (name, pass, note = '') => { console.log((pass ? 'ok   ' : 'FAIL ') + name + (note ? ' (' + note + ')' : '')); if (!pass) bad.push(name); };

  // a view of the West Hemphill neighbourhood and Home Park beyond it, in 1950
  await page.evaluate(async () => { const app = window.__app, V = app.camera.position.clone(); await app.flyTo(V.clone().set(-700, 520, -150), V.clone().set(-700, 0, -720), 0, { free: true }); app.step(); });
  // the per-building first years, a West Hemphill house (the atlas of 1928) and a Home Park house, and what a click finds
  const state = () => page.evaluate(() => {
    const app = window.__app, d = app.bmesh.userData.recData, R = app.records;
    const iS = R.findIndex((r) => r.from === 'atlas28' && r.gone > 1960 && r.gone < 1967 && r.area > 90);
    const iH = R.findIndex((r) => r.nbhd === 'homepark' && !r.partOf && !r.hidden && r.seenOwn > 1950);
    const pick = (r) => {
      const p = app.camera.position.clone().set(r.cx, app.terrain.heightAt(r.cx, r.cz) + r.h * 0.6, r.cz).project(app.camera);
      const b = app.renderer.domElement.getBoundingClientRect();
      const hit = app.pickRecordAt(b.left + (p.x + 1) / 2 * b.width, b.top + (1 - p.y) / 2 * b.height, 0);
      return hit ? hit.id : null;
    };
    let sum = 0; for (let i = 0; i < R.length; i++) sum += d[i * 16];
    const g = app.grounds.find((q) => q.ev === 'rule' && q.kind === 'pool');
    return { sum, sch: [R[iS].id, d[iS * 16], pick(R[iS])], hp: [R[iH].id, d[iH * 16], R[iH].seenOwn, pick(R[iH])], rule: R.filter((r) => r.nbhd).length,
      poolRule: !!g, checked: document.querySelector('[data-toggle="source"]')?.checked };
  });
  const off0 = await state();
  await page.screenshot({ path: 'source_off.png', timeout: 150000 });
  ok('off: a West Hemphill house and a Home Park house stand in 1950 and take a click', Math.abs(off0.sch[1]) === 1928 && off0.sch[2] === off0.sch[0] && Math.abs(off0.hp[1]) < 1951, JSON.stringify([off0.sch, off0.hp]));
  await page.evaluate(() => { window.__app.setToggle('source', true); window.__app.step(); });
  const on = await state();
  await page.waitForTimeout(300);
  await page.screenshot({ path: 'source_on.png', timeout: 150000 });
  ok('on: the West Hemphill house stays, its own source shows it', Math.abs(on.sch[1]) === 1928 && on.sch[2] === on.sch[0], JSON.stringify(on.sch));
  ok('on: the Home Park house waits for its own first evidence', Math.abs(on.hp[1]) === on.hp[2] && on.hp[3] !== on.hp[0], JSON.stringify(on.hp));
  ok('on: the box in the menu is ticked', on.checked === true);
  // a pool shown by a rule: clickable in 1990 with the switch off, not with it on
  const pool = async () => page.evaluate(async () => {
    const app = window.__app, g = app.grounds.filter((q) => q.ev === 'rule' && q.kind === 'pool');
    app.clock.set(1990);
    let n = 0;
    for (const q of g.slice(0, 40)) {
      const V = app.camera.position.clone(), gy = app.terrain.heightAt(q.cx, q.cz);
      await app.flyTo(V.clone().set(q.cx, gy + 200, q.cz + 20), V.clone().set(q.cx, gy, q.cz), 0, { free: true }); app.step();
      const p = V.clone().set(q.cx, gy, q.cz).project(app.camera), b = app.renderer.domElement.getBoundingClientRect();
      if (app.groundThingAt(b.left + (p.x + 1) / 2 * b.width, b.top + (1 - p.y) / 2 * b.height)) n++;
    }
    return n;
  });
  const pOn = await pool();
  await page.evaluate(() => { window.__app.setToggle('source', false); window.__app.step(); });
  const pOff = await pool();
  ok('rule-dated pools take a click in 1990 only with the switch off', pOn === 0 && pOff > 0, `on ${pOn}, off ${pOff} of 40`);
  const off1 = await state();
  ok('off again: every first year is back as it was', off1.sum === off0.sum && off1.sch[1] === off0.sch[1] && off1.hp[1] === off0.hp[1], `${off0.rule} rule-placed records`);
  console.log(errs.length ? 'errors: ' + errs.join(' | ') : 'no errors');
  console.log(bad.length ? 'FAILED: ' + bad.join(', ') : 'all passed');
  await browser.close();
  process.exit(bad.length || errs.length ? 1 : 0);
})();
