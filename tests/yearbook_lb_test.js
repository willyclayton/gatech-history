// The Yearbook's full-screen viewer on a slow line: the grid asks only for small pictures; the
// viewer, opened on a picture, starts only the photograph in view and its neighbours (not all of
// the 200-odd it is given), a failed load is tried again and then shows, a
// photograph that never loads says so and loads on a tap. Desktop size, year 1945.
const { chromium } = require('playwright');
const fs = require('fs'), pathm = require('path');
const ROOT = pathm.resolve(__dirname, '..');
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.json': 'application/json', '.css': 'text/css', '.png': 'image/png', '.jpg': 'image/jpeg', '.svg': 'image/svg+xml', '.txt': 'text/plain' };
(async () => {
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 1280, height: 800 } });
  const full = [];                          // full-size yearbook pictures asked for, in order
  let failFirst = 'bp1945_athletics194_p1_4_4.jpg', failAlways = null, failed = 0;
  await page.route('http://localhost:8123/**', (route) => {
    const u = new URL(route.request().url()); let f = pathm.join(ROOT, decodeURIComponent(u.pathname)); if (f.endsWith('/')) f += 'index.html';
    if (/\/img\/yb\/.*[^s]\.jpg$/.test(u.pathname) && !u.pathname.endsWith('_s.jpg')) {
      full.push(u.pathname.split('/').pop() + u.search);
      const name = u.pathname.split('/').pop();
      if ((name === failFirst && !u.search) || name === failAlways) { failed++; return route.abort('connectionreset'); }
    }
    if (!fs.existsSync(f)) return route.fulfill({ status: 404, body: 'nf' });
    route.fulfill({ status: 200, body: fs.readFileSync(f), headers: { 'content-type': TYPES[pathm.extname(f)] || 'application/octet-stream' } });
  });
  const logs = []; page.on('pageerror', (e) => logs.push('pageerror: ' + e.message));
  await page.goto('http://localhost:8123/gatech/?still=2&year=1945', { waitUntil: 'load' });
  await page.waitForFunction(() => window.__stillDone || window.__error, null, { timeout: 300000 });
  const out = [], ok = (n, p, i) => out.push(`${p ? 'PASS' : 'FAIL'} ${n}${i ? ' (' + i + ')' : ''}`);
  // the Yearbook opens on its grid at 1945 (small pictures only); the full-screen viewer is opened
  // from there (a tap on a picture) at the 1945 athletics photograph
  await page.click('#ybBook'); await page.waitForSelector('.yk-tile img', { timeout: 30000 });
  await page.waitForTimeout(1500);
  const i = await page.evaluate(() => { const yb = window.__app.yearbook; return yb.all.findIndex(({ r }) => r.src.includes('bp1945_athletics194_p1_4_4')); });
  const full0 = full.length;
  full.length = 0;
  await page.evaluate((k) => window.__app.yearbook.show(k), i);
  await page.waitForTimeout(600);
  const n = await page.$$eval('.lb-slide', (s) => s.length);
  ok('the grid asks for no full-size picture', full0 === 0, `${full0}`);
  ok('the viewer opens with only the photograph in view and its neighbours asked for', i >= 0 && full.length <= 3 && n > 10, `at ${i}; ${full.length} of ${n}: ${full.join(', ')}`);
  await page.waitForTimeout(2500);
  const st = await page.evaluate(() => { const s = [...document.querySelectorAll('.lb-slide')][Math.round(document.querySelector('.lb-track').scrollLeft / document.querySelector('.lb-track').clientWidth)];
    const im = s.querySelector('img'); return { src: im.getAttribute('src'), w: im.naturalWidth, state: im.dataset.state }; });
  ok('a dropped load is tried again and shows', failed === 1 && st.w > 0 && /retry=1/.test(st.src), JSON.stringify(st));
  await page.screenshot({ path: 'yearbook_lb.png', timeout: 150000 });
  // the next photograph never loads: after two more tries it says so; a tap loads it once the line is back
  const before = full.length;
  await page.click('.lb-next'); await page.waitForTimeout(900);
  const nextName = await page.evaluate(() => { const t = document.querySelector('.lb-track'); const k = Math.round(t.scrollLeft / t.clientWidth) + 1;
    return t.children[k]?.querySelector('img').dataset.src.split('/').pop(); });
  ok('moving on asks for the next neighbour only', full.length - before <= 1, full.slice(before).join(', '));
  // one far down the list (never asked for yet) never loads: after two more tries it says so
  const far = await page.evaluate(() => { const t = document.querySelector('.lb-track'); const k = Math.min(t.children.length - 1, Math.round(t.scrollLeft / t.clientWidth) + 10);
    return { k, name: t.children[k].querySelector('img').dataset.src.split('/').pop() }; });
  failAlways = far.name;
  await page.evaluate((k) => { const t = document.querySelector('.lb-track'); t.scrollLeft = k * t.clientWidth; }, far.k);
  await page.waitForTimeout(6500);
  const f = await page.evaluate(() => { const t = document.querySelector('.lb-track'); const s = t.children[Math.round(t.scrollLeft / t.clientWidth)];
    return { failed: s.classList.contains('lb-failed'), msg: getComputedStyle(s.querySelector('figcaption'), '::before').content }; });
  ok('a photograph that never loads says so', f.failed && /did not load/.test(f.msg), JSON.stringify(f));
  await page.screenshot({ path: 'yearbook_lb_failed.png', timeout: 150000 });
  failAlways = null;
  await page.click('.lb-slide.lb-failed img', { timeout: 5000 }); await page.waitForTimeout(1200);
  const g = await page.evaluate(() => { const t = document.querySelector('.lb-track'); const s = t.children[Math.round(t.scrollLeft / t.clientWidth)];
    return { failed: s.classList.contains('lb-failed'), w: s.querySelector('img').naturalWidth, on: document.getElementById('lightbox').classList.contains('on') }; });
  ok('a tap on it tries again, and the viewer stays open', !g.failed && g.w > 0 && g.on, JSON.stringify(g));
  console.log(out.join('\n'));
  console.log(logs.join('\n') || 'no errors');
  await browser.close();
})();
