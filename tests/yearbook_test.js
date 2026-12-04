// The Yearbook (guidebook 6.25b): the whole screen; the year at the top, one picture with ‹ ›, every
// picture inside its box and clear of the caption, the year rolling on past its last picture
// (skipping years without pictures), the grid (‹ › go from year to year there), the map's year
// following, a year without pictures, the photograph viewer, the keys, Esc, a click on the dark
// closing it and the book reopening at the same picture; then at phone size: the whole screen,
// nothing wider, the controls big enough to tap, a swipe, a tap on the dark.
// Screenshots: yearbook_desk.png, yearbook_grid.png, yearbook_phone.png, yearbook_phone_grid.png.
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
const st = (page) => page.evaluate(() => { const y = window.__app.yearbook; return { year: y.year, idx: y.idx, view: y.view, clock: Math.round(window.__app.clock.year), open: y.isOpen(), n: y.data ? y.rows().length : 0 }; });
const settle = (page) => page.waitForTimeout(250);
const shown = (page, sel) => page.$eval(sel, (e) => !!e.offsetParent && !e.hidden).catch(() => false);

(async () => {
  const browser = await chromium.launch();
  // ---------------------------------------------------------------- desktop
  {
    const { page, logs } = await load(browser, 1280, 800, 1925);
    await page.click('#ybBook'); await page.waitForSelector('.yk-pic img'); await settle(page);
    let s = await st(page);
    const full = await page.$eval('#yearbook', (e) => { const r = e.getBoundingClientRect(); return [r.left, r.top, r.width, r.height].map(Math.round).join(','); });
    ok('the yearbook fills the window', full === '0,0,1280,800', full);
    ok('the book button opens the yearbook on the map\'s year, one picture', s.open && s.year === 1925 && s.view === 'one' && s.idx === 0 && s.n > 1, JSON.stringify(s));
    ok('the year is at the top', (await page.textContent('.yk-year')).trim() === '1925');
    const head = await page.$$eval('#yearbook .yk-head button', (b) => b.length);
    ok('the head holds only the grid button and the close button', head === 2, head);
    const cap = await page.textContent('.yk-capt'), credit = await page.textContent('.yk-credit');
    ok('a caption and a credit under the picture', cap.trim().length > 0 && credit.trim().length > 0, `${cap.slice(0, 30)} | ${credit.slice(0, 40)}`);
    await page.click('.yk-nav.next'); await settle(page);
    s = await st(page); ok('› goes to the next picture', s.idx === 1 && s.year === 1925, s.idx);
    await page.screenshot({ path: 'yearbook_desk.png', timeout: 150000 });
    // every picture inside its box, clear of the caption and the arrows (1955: tall and wide ones)
    const bad = await page.evaluate(async () => {
      const y = window.__app.yearbook, out = [];
      y.go(1955);
      for (let k = 0; k < Math.min(14, y.rows().length); k++) {
        y.idx = k; y.render();
        const im = document.querySelector('.yk-pic img');
        if (!im.complete) await new Promise((r) => { im.addEventListener('load', r); setTimeout(r, 4000); });
        await new Promise((r) => requestAnimationFrame(r));
        const a = im.getBoundingClientRect(), box = document.querySelector('.yk-pic').getBoundingClientRect(), cap = document.querySelector('.yk-cap').getBoundingClientRect();
        const nl = document.querySelector('.yk-nav.prev').getBoundingClientRect(), nr = document.querySelector('.yk-nav.next').getBoundingClientRect();
        if (!im.classList.contains('fit') || a.height < box.height - 2 && a.width < box.width - 2 && a.width < im.naturalWidth * 2.5 - 2) out.push(`${k}: not as big as it could be (${Math.round(a.width)}x${Math.round(a.height)} in ${Math.round(box.width)}x${Math.round(box.height)})`);
        if (!a.height || a.top < box.top - 1 || a.bottom > box.bottom + 1 || a.left < box.left - 1 || a.right > box.right + 1 || a.bottom > cap.top + 1 || a.left < nl.right || a.right > nr.left) out.push(`${k}: ${Math.round(a.width)}x${Math.round(a.height)} at ${Math.round(a.top)}-${Math.round(a.bottom)}`);
      }
      y.go(1925, { idx: 1 });
      return out;
    });
    ok('every picture stays inside its box, clear of the caption and the arrows', !bad.length, bad.join('; '));
    // the end of the year, then on to the next year with pictures; and back
    await page.evaluate(() => { const y = window.__app.yearbook; y.idx = y.rows().length - 1; y.render(); });
    await page.click('.yk-nav.next'); await settle(page);
    s = await st(page); ok('› past the last picture goes on to the next year, and the map follows', s.year === 1926 && s.clock === 1926 && s.idx === 0, JSON.stringify(s));
    await page.keyboard.press('ArrowLeft'); await settle(page);
    s = await st(page); ok('← on the first picture goes back to the last picture of the year before', s.year === 1925 && s.idx === s.n - 1, JSON.stringify(s));
    // skipping years without pictures
    const gap = await page.evaluate(() => { const y = window.__app.yearbook; for (let t = 1888; t < 2026; t++) if (y.cnt(t) && !y.cnt(t + 1)) return [t, y.stepYear(t, 1)]; return null; });
    if (gap) {
      await page.evaluate((t) => { const y = window.__app.yearbook; y.go(t, { idx: 'last' }); }, gap[0]);
      await page.click('.yk-nav.next'); await settle(page);
      s = await st(page); ok('› skips the years without pictures', s.year === gap[1] && s.idx === 0, `${gap[0]} -> ${s.year}`);
    }
    // the grid
    await page.evaluate(() => window.__app.yearbook.go(1925)); await settle(page);
    await page.click('.yk-gridbtn'); await settle(page);
    s = await st(page);
    const tiles = await page.$$eval('.yk-tile', (e) => e.length);
    ok('the grid button shows every picture of the year', s.view === 'grid' && tiles === s.n && await shown(page, '.yk-grid') && !(await shown(page, '.yk-cap')), `${tiles} of ${s.n}`);
    await page.screenshot({ path: 'yearbook_grid.png', timeout: 150000 });
    await page.click('.yk-nav.next'); await settle(page);
    s = await st(page); ok('› in the grid goes to the next year\'s grid', s.view === 'grid' && s.year === 1926 && s.clock === 1926, JSON.stringify(s));
    await page.click('.yk-nav.prev'); await settle(page);
    s = await st(page); ok('‹ in the grid goes back a year', s.view === 'grid' && s.year === 1925, JSON.stringify(s));
    await page.click('.yk-tile[data-k="5"]'); await settle(page);
    s = await st(page); ok('a tile opens that picture', s.view === 'one' && s.idx === 5 && await shown(page, '.yk-pic img'), JSON.stringify(s));
    // full screen, and Esc closes only that
    await page.click('.yk-pic img'); await settle(page);
    ok('a click on the picture opens it full screen', await page.evaluate(() => document.body.classList.contains('lb-open')));
    await page.keyboard.press('Escape'); await settle(page);
    s = await st(page); ok('Esc closes the full screen first, not the yearbook', s.open && !(await page.evaluate(() => document.body.classList.contains('lb-open'))));
    // a year without pictures, from the map
    const empty = await page.evaluate(() => { const y = window.__app.yearbook; for (let t = 1985; t < 2026; t++) if (!y.cnt(t)) return t; return null; });
    if (empty) {
      await page.evaluate((t) => { window.__app.clock.set(t, { quiet: true }); }, empty); await settle(page);
      s = await st(page); const msg = await page.textContent('.yk-pic');
      ok('the yearbook follows the map to a year without pictures, and says so', s.year === empty && /No pictures from/.test(msg), `${empty}: ${msg.slice(0, 40)}`);
      await page.click('.yk-nav.prev'); await settle(page);
      s = await st(page); const back = await page.evaluate((t) => window.__app.yearbook.stepYear(t, -1), empty);
      ok('‹ from there goes to the last picture of the year before with pictures', s.year === back && s.idx === s.n - 1, JSON.stringify(s));
    }
    await page.keyboard.press('Escape'); await settle(page);
    s = await st(page); ok('Esc closes the yearbook', !s.open);
    await page.keyboard.press('KeyY'); await settle(page);
    s = await st(page); ok('Y opens it again', s.open);
    // a click on the dark beside the picture closes it; the book opens it again at the same picture
    await page.evaluate(() => window.__app.yearbook.go(1925, { idx: 3 })); await settle(page);
    const dark = await page.evaluate(() => { const a = document.querySelector('.yk-pic img').getBoundingClientRect(), b = document.querySelector('.yk-nav.prev').getBoundingClientRect(); return [Math.round((b.right + a.left) / 2), Math.round(a.top + 20)]; });
    await page.mouse.click(dark[0], dark[1]); await settle(page);
    s = await st(page); ok('a click on the dark beside the picture closes it', !s.open, dark.join(','));
    await page.click('#ybBook'); await settle(page);
    s = await st(page); ok('the book opens it again at the same picture', s.open && s.year === 1925 && s.idx === 3 && s.view === 'one', JSON.stringify(s));
    ok('no page errors (desktop)', !logs.length, logs.join(' | '));
    await page.close();
  }
  // ---------------------------------------------------------------- phone
  {
    const { page, logs } = await load(browser, 390, 844, 1956);
    await page.click('#ybBook'); await page.waitForSelector('.yk-pic img'); await settle(page);
    const sw = await page.evaluate(() => document.documentElement.scrollWidth);
    ok('no sideways scroll at 390 px', sw <= 390, sw);
    const small = await page.$$eval('#yearbook button', (bs) => bs.filter((b) => b.offsetParent && !b.closest('.yk-tiles')).map((b) => { const r = b.getBoundingClientRect(); return [b.className, Math.round(r.width), Math.round(r.height)]; }).filter(([, w, h]) => w < 40 || h < 40));
    ok('every control at least 40 px', !small.length, JSON.stringify(small));
    const full = await page.$eval('#yearbook', (e) => { const r = e.getBoundingClientRect(); return [r.left, r.top, r.width, r.height].map(Math.round).join(','); });
    ok('the yearbook fills the screen', full === '0,0,390,844', full);
    await page.screenshot({ path: 'yearbook_phone.png', timeout: 150000 });
    await page.click('.yk-nav.next'); await settle(page);
    let s = await st(page); ok('› on a phone', s.idx === 1, s.idx);
    const box = await page.$eval('.yk-one', (e) => { const r = e.getBoundingClientRect(); return [r.x + r.width / 2, r.y + r.height / 2]; });
    await page.mouse.move(box[0] + 80, box[1]); await page.mouse.down(); await page.mouse.move(box[0] - 20, box[1], { steps: 4 }); await page.mouse.move(box[0] - 80, box[1], { steps: 4 }); await page.mouse.up(); await settle(page);
    s = await st(page); ok('a swipe to the left goes on, and neither closes it nor opens the viewer', s.idx === 2 && s.open && !(await page.evaluate(() => document.body.classList.contains('lb-open'))), JSON.stringify(s));
    await page.click('.yk-gridbtn'); await settle(page);
    const cols = await page.$$eval('.yk-tile', (t) => new Set(t.slice(0, 8).map((e) => Math.round(e.getBoundingClientRect().left))).size);
    ok('the grid on a phone: at least three pictures a row', cols >= 3, cols);
    await page.screenshot({ path: 'yearbook_phone_grid.png', timeout: 150000 });
    await page.click('.yk-gridbtn'); await settle(page);
    const above = await page.evaluate(() => { const a = document.querySelector('.yk-pic img').getBoundingClientRect(), b = document.querySelector('.yk-body').getBoundingClientRect(); return [195, Math.round((b.top + a.top) / 2), Math.round(a.top - b.top)]; });
    if (above[2] > 24) {
      await page.mouse.click(above[0], above[1]); await settle(page);
      s = await st(page); ok('a tap on the dark above the picture closes it', !s.open, above.join(','));
    }
    ok('no page errors (phone)', !logs.length, logs.join(' | '));
    await page.close();
  }
  console.log(out.join('\n'));
  await browser.close();
  process.exit(out.some((l) => l.startsWith('FAIL')) ? 1 : 0);
})();
