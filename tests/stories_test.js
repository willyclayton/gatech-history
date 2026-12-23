// The stories on the cards (guidebook 6.41).
//   node stories_test.js phone|desktop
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
  const run = (s, n = 10) => page.evaluate(async ([s, n]) => { const a = window.__app; for (let i = 0; i < n; i++) { a.onFrame(s / n); await new Promise((r) => setTimeout(r, 10)); } a.finishFly?.(); a.step(); }, [s, n]);
  await page.goto('http://localhost:8123/gatech/?still=2&q=low&year=2026');
  await page.waitForFunction(() => window.__stillDone || window.__error, null, { timeout: 300000 });
  await page.evaluate(() => window.__app.stories.ready);

  // every story: its place is on the map and its card counts it
  const all = await page.evaluate(() => {
    const a = window.__app, bad = [];
    for (const s of a.stories.all) {
      const p = a.places.find((q) => q.id === s.at || q.rec === s.at), r = a.records.find((q) => q.id === s.at);
      if (!p && !r) bad.push(s.head);
    }
    return { n: a.stories.all.length, bad };
  });
  ok('every story has its place', all.n > 0 && !all.bad.length, JSON.stringify(all));

  const few = await page.evaluate(() => { const a = window.__app; return [...a.stories.by.entries()].sort((p, q) => q[1].length - p[1].length)[0][0]; });
  await page.evaluate((id) => { const a = window.__app; a.places.some((p) => p.id === id) ? a.selectPlace(id) : a.showRecord(a.records.find((r) => r.id === id)); }, few);
  await run(0.3);
  const card = () => page.evaluate(() => {
    const b = document.getElementById('infoStoriesBtn'), i = document.getElementById('info').getBoundingClientRect(), r = b?.getBoundingClientRect(), y = document.getElementById('yearBar').getBoundingClientRect();
    const box = document.getElementById('infoStories'), q = [...box.querySelectorAll('.story')];
    return { btn: b?.textContent, h: r?.height, shown: getComputedStyle(box).display !== 'none', n: q.length, long: Math.max(...q.map((e) => e.querySelector('p').textContent.length)),
      links: q.every((e) => /^https:/.test(e.querySelector('a').href) && e.querySelector('a').title), clear: innerWidth > 860 || i.bottom <= y.top + 1 };
  });
  let c = await card();
  ok('one word on the card, the stories shut', /^Stor(y|ies)$/.test(c.btn) && c.h >= 28 && !c.shown && c.clear, JSON.stringify(c));
  await press('#infoStoriesBtn'); await page.waitForTimeout(300); c = await card();
  ok('a tap opens them: two at most, short, each with its source', c.shown && c.n <= 2 && c.long <= 245 && c.links && c.clear, JSON.stringify(c));
  // a place without any: no button, no empty section
  await page.evaluate(() => { const a = window.__app; a.showRecord(a.records.find((r) => r.name && !r.partOf && !a.stories.by.has(r.id) && !a.places.some((p) => p.rec === r.id && a.stories.of(p).length))); });
  ok('a building without stories shows none', await page.evaluate(() => !document.getElementById('infoStoriesBtn') && !document.getElementById('infoStories')));

  if (!phone) { await page.keyboard.press('Escape'); ok('Esc closes the card', await page.evaluate(() => document.getElementById('info').classList.contains('hidden'))); }
  console.log(errors.length ? errors : 'no errors');
  await browser.close();
  process.exit(failed || errors.length ? 1 : 0);
})();
