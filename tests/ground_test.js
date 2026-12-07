// Things on the ground that are not buildings (grounds.js, guidebook 4.24): a click on a track, a
// pool or a ball field opens a card that says how its year is known; before its year, or on
// plain ground, a click puts the card away. A screenshot of the track's card.
// usage (from a scratch folder): node ground_test.js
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
  await page.goto('http://localhost:8123/gatech/?still=2&year=2026', { waitUntil: 'load', timeout: 180000 });
  await page.waitForFunction(() => window.__stillDone || window.__error, null, { timeout: 300000 });
  const bad = [];
  // look straight down at a point from 260 m, in a year, and click the middle of the map
  const click = async (x, z, year) => {
    await page.evaluate(async ([x, z, y]) => {
      const app = window.__app; app.ui.hideInfo(); app.clock.set(y);
      const V = app.camera.position.clone(), gy = app.terrain.heightAt(x, z);
      await app.flyTo(V.clone().set(x, gy + 260, z + 30), V.clone().set(x, gy, z), 0, { free: true });
      app.step();
    }, [x, z, year]);
    await page.waitForTimeout(400);
    const at = await page.evaluate(([x, z]) => {
      const app = window.__app, p = app.camera.position.clone().set(x, app.terrain.heightAt(x, z), z).project(app.camera);
      const r = app.renderer.domElement.getBoundingClientRect();
      return [r.left + (p.x + 1) / 2 * r.width, r.top + (1 - p.y) / 2 * r.height];
    }, [x, z]);
    await page.mouse.click(at[0], at[1]);
    await page.waitForTimeout(500);
    return page.evaluate(() => ({ open: !document.getElementById('info').classList.contains('hidden'), title: document.getElementById('infoTitle').textContent,
      desc: document.getElementById('infoDesc').textContent + ' ' + document.getElementById('infoMore').textContent, facts: document.getElementById('infoFacts').textContent }));
  };
  const want = (name, c, ok) => { console.log((ok ? 'ok   ' : 'FAIL ') + name + ': ' + (c.open ? c.title + ' | ' + c.facts.slice(0, 110) : 'no card')); if (!ok) bad.push(name); };

  // a point just inside a record's outline (a step from a vertex toward its middle)
  const inside = (id) => page.evaluate((id) => { const g = window.__app.grounds.find((q) => q.id === id || (q.name === id && q.area > 5000)); const v = g.ring[0];
    return { id: g.id, from: g.from, x: v[0] + (g.cx - v[0]) * 0.04, z: v[1] + (g.cz - v[1]) * 0.04, cx: g.cx, cz: g.cz }; }, id);
  // Griffin Track's red surface, today and before 1985
  const tr = await inside('Griffin Track');
  let c = await click(tr.x, tr.z, 2026);
  want('track 2026', c, c.open && c.title === 'Griffin Track' && /1985/.test(c.facts) && /media guide/.test(c.facts));
  await page.evaluate(() => window.__app.step());
  await page.screenshot({ path: 'ground_track.png', timeout: 150000 });
  c = await click(tr.x, tr.z, 1980);
  want('track 1980 (not built)', c, !c.open || c.title !== 'Griffin Track');
  // pools dated by their first photograph: the first that is not on a roof, in 2026 and the year before its own
  const pools = await page.evaluate(() => window.__app.grounds.filter((q) => q.kind === 'pool' && q.ev === 'photo').map((q) => ({ x: q.cx, z: q.cz, from: q.from })));
  let found = false;
  for (const p of pools.slice(0, 12)) {
    c = await click(p.x, p.z, 2026);
    if (!(c.open && /pool/i.test(c.title))) continue;
    found = true;
    want('pool 2026', c, new RegExp(String(p.from)).test(c.facts) && /not recorded/.test(c.desc));
    c = await click(p.x, p.z, p.from - 1);
    want(`pool ${p.from - 1} (not built)`, c, !c.open || !/pool/i.test(c.title));
    break;
  }
  if (!found) { console.log('FAIL pool: none of the first 12 opened a card'); bad.push('pool'); }
  // a pool without a record: the card says the year is a rule, and gives no year as its date
  const rp = await page.evaluate(() => window.__app.grounds.filter((q) => q.kind === 'pool' && q.ev === 'rule').sort((a, b) => b.area - a.area).slice(0, 12).map((q) => ({ x: q.cx, z: q.cz })));
  found = false;
  for (const p of rp) {
    c = await click(p.x, p.z, 2026);
    if (!(c.open && /pool/i.test(c.title))) continue;
    found = true;
    want('pool by rule', c, /a rule, not a record/.test(c.facts) && /not a date/.test(c.desc));
    break;
  }
  if (!found) { console.log('FAIL rule pool: none opened'); bad.push('rule pool'); }
  // the outfield of Russ Chandler Stadium: its stadium's own card
  c = await click(40, -575, 2026);
  want('ball field', c, c.open && c.title === 'Russ Chandler Stadium');
  // Mewborn Field's outfield: the layout of 2009
  c = await click(180, -695, 2026);
  want('softball field', c, c.open && c.title === 'Mewborn Field' && /2009/.test(c.facts));
  // every drawn ground record has a way it is known, and a rule never reads as a date
  const sum = await page.evaluate(() => { const g = window.__app.grounds; return { n: g.length, noEv: g.filter((q) => !q.ev).length, kinds: [...new Set(g.map((q) => q.kind))].sort().join(' ') }; });
  console.log('records', JSON.stringify(sum));
  if (!sum.n || sum.noEv) bad.push('records');
  console.log(errs.length ? 'errors: ' + errs.join(' | ') : 'no errors');
  console.log(bad.length ? 'FAILED: ' + bad.join(', ') : 'all passed');
  await browser.close();
  process.exit(bad.length || errs.length ? 1 : 0);
})();
