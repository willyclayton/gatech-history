// The Yearbook (guidebook 6.25): the shelf, the tabs, Story and Grid, the year rolling on past its
// last picture (skipping years without pictures), the map's year following, the keys, Esc; then
// at phone size: nothing wider than the screen, the controls big enough to tap, the tabs reachable.
// Screenshots: yearbook_desk.png, yearbook_grid.png, yearbook_end.png, yearbook_phone.png.
const { chromium } = require('playwright');
const fs = require('fs'), pathm = require('path');
const ROOT = pathm.resolve(__dirname, '..');
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.json': 'application/json', '.css': 'text/css', '.png': 'image/png', '.jpg': 'image/jpeg', '.svg': 'image/svg+xml', '.txt': 'text/plain' };
const serve = (page) => page.route('http://localhost:8123/**', (route) => {
  const u = new URL(route.request().url()); let f = pathm.join(ROOT, decodeURIComponent(u.pathname)); if (f.endsWith('/')) f += 'index.html';
  if (!fs.existsSync(f)) return route.fulfill({ status: 404, body: 'nf' });
  route.fulfill({ status: 200, body: fs.readFileSync(f), headers: { 'content-type': TYPES[pathm.extname(f)] || 'application/octet-stream' } });
});
const out = [], ok = (n, p, i) => out.push(`${p ? 'PASS' : 'FAIL'} ${n}${i !== undefined ? ' (' + i + ')' : ''}`);

async function load(browser, w, h, year) {
  const page = await browser.newPage({ viewport: { width: w, height: h } });
  await serve(page);
  const logs = []; page.on('pageerror', (e) => logs.push('pageerror: ' + e.message));
  await page.goto(`http://localhost:8123/gatech/?still=2&year=${year}`, { waitUntil: 'load' });
  await page.waitForFunction(() => window.__stillDone || window.__error, null, { timeout: 300000 });
  return { page, logs };
}
const st = (page) => page.evaluate(() => { const y = window.__app.yearbook; return { year: y.year, idx: y.idx, end: y.atEnd, view: y.view, cat: y.cat, clock: Math.round(window.__app.clock.year), open: y.isOpen() }; });
const settle = (page) => page.waitForTimeout(250);

(async () => {
  const browser = await chromium.launch();
  // ---------------------------------------------------------------- desktop
  {
    const { page, logs } = await load(browser, 1400, 850, 1925);
    await page.click('#ybBook'); await page.waitForSelector('.yk-story:not([hidden]) img'); await settle(page);
    let s = await st(page);
    ok('the book button opens the yearbook on the map\'s year, as a story', s.open && s.year === 1925 && s.view === 'story' && s.idx === 0, JSON.stringify(s));
    const spines = await page.$$eval('.yk-slot', (e) => e.length);
    ok('a spine for every year 1885-2026', spines === 2026 - 1885 + 1, spines);
    await page.click('.yk-nav.next'); await settle(page);
    s = await st(page); ok('› goes to the next picture', s.idx === 1, s.idx);
    await page.screenshot({ path: 'yearbook_desk.png', timeout: 150000 });
    await page.click('.yk-ibtn'); await settle(page);
    const info = await page.textContent('.yk-info');
    ok('i shows credit and licence', /Credit/.test(info) && /Licence/.test(info), info.slice(0, 60));
    await page.keyboard.press('Escape'); await settle(page);
    s = await st(page); ok('Esc closes the credit first, not the yearbook', s.open && await page.$eval('.yk-info', (e) => e.hidden));
    // a tab
    await page.click('.yk-tab[data-cat="sports"]'); await settle(page);
    s = await st(page); const n = await page.$$eval('.yk-prog i', (e) => e.length);
    ok('the Sports tab plays only the sports pictures', s.cat === 'sports' && n === await page.evaluate(() => window.__app.yearbook.rows().length) && n > 0, n);
    await page.click('.yk-tab[data-cat="all"]'); await settle(page);
    // the grid, and a tile back into the story
    await page.click('.yk-vgrid'); await settle(page);
    const tiles = await page.$$eval('.yk-tile', (e) => e.length);
    ok('Grid shows every picture of the year', tiles === await page.evaluate(() => window.__app.yearbook.rows().length), tiles);
    await page.screenshot({ path: 'yearbook_grid.png', timeout: 150000 });
    await page.click('.yk-tile[data-k="5"]'); await settle(page);
    s = await st(page); ok('a tile opens the story at that picture', s.view === 'story' && s.idx === 5, JSON.stringify(s));
    // the end of the year, then on to the next year with pictures
    await page.evaluate(() => { const y = window.__app.yearbook; y.idx = y.rows().length - 1; y.renderMain(); });
    await page.click('.yk-nav.next'); await settle(page);
    s = await st(page); ok('past the last picture: the end-of-year card', s.end && !(await page.$eval('.yk-endc', (e) => e.hidden)));
    await page.screenshot({ path: 'yearbook_end.png', timeout: 150000 });
    await page.click('.yk-nextbtn'); await settle(page);
    s = await st(page); ok('Next goes on to the next year, and the map follows', s.year === 1926 && s.clock === 1926 && s.idx === 0, JSON.stringify(s));
    await page.keyboard.press('ArrowLeft'); await settle(page);
    s = await st(page); ok('← on the first picture goes back to the last picture of the year before', s.year === 1925 && s.idx === (await page.evaluate(() => window.__app.yearbook.rows().length - 1)), JSON.stringify(s));
    // skipping years without pictures
    const gap = await page.evaluate(() => { const y = window.__app.yearbook; for (let t = 1890; t < 2026; t++) if (y.cnt(t, 'all') && !y.cnt(t + 1, 'all')) return [t, y.stepYear(t, 1, 'all')]; return null; });
    if (gap) {
      await page.evaluate((t) => window.__app.yearbook.go(t), gap[0]);
      await page.keyboard.press('ArrowDown'); await settle(page);
      s = await st(page); ok('↓ skips the years without pictures', s.year === gap[1], `${gap[0]} -> ${s.year}`);
    }
    // the shelf
    const box = await page.$eval('.yk-slot[data-y="1956"]', (e) => { const r = e.getBoundingClientRect(); return [r.x + r.width / 2, r.y + r.height / 2]; });
    await page.mouse.click(box[0], box[1]); await settle(page);
    s = await st(page); ok('a tap on a spine opens that year, and the map follows', s.year === 1956 && s.clock === 1956, JSON.stringify(s));
    const empty = await page.evaluate(() => { const y = window.__app.yearbook; for (let t = 1990; t < 2026; t++) if (!y.cnt(t, 'all')) return t; return null; });
    if (empty) {
      await page.evaluate((t) => { window.__app.clock.set(t, { quiet: true }); }, empty); await settle(page);
      s = await st(page); const msg = await page.$eval('.yk-msg', (e) => !e.hidden && e.textContent);
      ok('the yearbook follows the map to a year without pictures, and says so', s.year === empty && /No pictures/.test(msg || ''), `${empty}: ${(msg || '').slice(0, 40)}`);
    }
    await page.keyboard.press('Escape'); await settle(page);
    s = await st(page); ok('Esc closes the yearbook', !s.open);
    await page.keyboard.press('KeyY'); await settle(page);
    s = await st(page); ok('Y opens it again', s.open);
    ok('no page errors (desktop)', !logs.length, logs.join(' | '));
    await page.close();
  }
  // ---------------------------------------------------------------- phone
  {
    const { page, logs } = await load(browser, 390, 844, 1956);
    await page.click('#ybBook'); await page.waitForSelector('.yk-story:not([hidden]) img'); await settle(page);
    const sw = await page.evaluate(() => document.documentElement.scrollWidth);
    ok('no sideways scroll at 390 px', sw <= 390, sw);
    const small = await page.$$eval('#yearbook button', (bs) => bs.filter((b) => b.offsetParent && !b.closest('.yk-tiles,.yk-pop,.yk-endc,.yk-msg')).map((b) => { const r = b.getBoundingClientRect(); return [b.className, Math.round(r.width), Math.round(r.height)]; }).filter(([, w, h]) => w < 40 || h < 40));
    ok('every control at least 40 px', !small.length, JSON.stringify(small));
    const ybar = await page.evaluate(() => { const a = document.getElementById('yearbook').getBoundingClientRect(), b = document.querySelector('.yearbar').getBoundingClientRect(); return a.bottom <= b.top + 1; });
    ok('the sheet stays above the year bar', ybar);
    await page.screenshot({ path: 'yearbook_phone.png', timeout: 150000 });
    await page.click('.yk-nav.next'); await settle(page);
    let s = await st(page); ok('› on a phone', s.idx === 1, s.idx);
    await page.$eval('.yk-tab[data-cat="sports"]', (e) => e.scrollIntoView({ inline: 'nearest' }));
    await page.click('.yk-tab[data-cat="sports"]'); await settle(page);
    s = await st(page); ok('the Sports tab can be reached and tapped', s.cat === 'sports', s.cat);
    ok('no page errors (phone)', !logs.length, logs.join(' | '));
    await page.close();
  }
  console.log(out.join('\n'));
  await browser.close();
  process.exit(out.some((l) => l.startsWith('FAIL')) ? 1 : 0);
})();
