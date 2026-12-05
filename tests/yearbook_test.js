// The Yearbook (guidebook 6.27): the whole screen; every year's pictures in one grid that scrolls,
// like a phone's photo library.
// Desktop: it opens at the map's year, the year and how many pictures in the head; the years at
// once (a click on the year) go to any year in one click, a year without pictures to its run, which
// says why and where the Library has them; the last year comes to the top too; the bar at the
// right edge goes across the years in one drag; - and + (and ctrl with the wheel) make the pictures
// smaller or bigger, the picture under the pointer staying put; ← → go a year at a time; a picture
// opens full screen and Esc comes back to it; the map's clock moving takes the grid along; Map,
// × and Esc close it and leave the map at the year last looked at, and it opens again where it was.
// Phone (real touches, DevTools touch input): the whole screen and nothing wider, every control
// big enough; a pinch changes how many pictures a row and opens nothing; a finger drags the bar at
// the edge; a picture opens full screen and a pull down closes it; the phone's Back closes the
// years, then the yearbook, and leaves nothing in the history.
// A link to a year (?yearbook=1950): the yearbook opens at that year over the map of that year, the
// address follows the year at the top, the share button copies the link, and once it is closed
// (×, or Back) the address says nothing of the yearbook.
// Screenshots: yearbook_desk.png, yearbook_years.png, yearbook_big.png, yearbook_phone.png, yearbook_phone_small.png.
const { chromium, devices } = require('playwright');
const fs = require('fs'), pathm = require('path');
const ROOT = pathm.resolve(__dirname, '..');
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.json': 'application/json', '.css': 'text/css', '.png': 'image/png', '.jpg': 'image/jpeg', '.svg': 'image/svg+xml', '.txt': 'text/plain' };
const serve = (page) => page.route('http://localhost:8123/**', (route) => {
  const u = new URL(route.request().url()); let f = pathm.join(ROOT, decodeURIComponent(u.pathname)); if (f.endsWith('/')) f += 'index.html';
  if (!fs.existsSync(f)) return route.fulfill({ status: 404, body: 'nf' });
  route.fulfill({ status: 200, body: fs.readFileSync(f), headers: { 'content-type': TYPES[pathm.extname(f)] || 'application/octet-stream' } });
});
const out = [];
const ok = (n, p, i) => { const l = `${p ? 'PASS' : 'FAIL'} ${n}${i !== undefined && i !== '' ? ' (' + i + ')' : ''}`; out.push(l); console.log(l); };

async function load(browser, opts, year, q) {
  const page = await browser.newPage(opts);
  await serve(page);
  const logs = []; page.on('pageerror', (e) => logs.push('pageerror: ' + e.message));
  await page.goto(`http://localhost:8123/gatech/?still=2&${q || `year=${year}`}`, { waitUntil: 'load' });
  await page.waitForFunction(() => window.__stillDone || window.__error, null, { timeout: 300000 });
  return { page, logs };
}
// what the yearbook shows
const st = (page) => page.evaluate(() => {
  const y = window.__app.yearbook, sc = y.scroller;
  return { open: y.isOpen(), year: y.year, y1: y.sec?.y1, head: document.querySelector('.yk-year').textContent, count: document.querySelector('.yk-count').textContent,
    across: +getComputedStyle(y.el).getPropertyValue('--yk-across'), level: y.level, top: Math.round(sc.scrollTop), clock: Math.round(window.__app.clock.year),
    lb: document.body.classList.contains('lb-open'), years: !y.picker.hidden };
});
const settle = (page, ms = 300) => page.waitForTimeout(ms);
// the section of a year: its top against the grid's scroll
const secTop = (page, y) => page.evaluate((y) => { const yb = window.__app.yearbook, s = yb.secOf(y); return { y: s.y, y1: s.y1, top: s.top, scroll: yb.scroller.scrollTop, max: yb.scroller.scrollHeight - yb.scroller.clientHeight }; }, y);
// the picture at a point of the screen (the tile's number), and how many pictures a row has
const tileAt = (page, p) => page.evaluate(([x, y]) => document.elementFromPoint(x, y)?.closest?.('.yk-tile')?.dataset.i ?? null, p);
const rowOf = (page, y) => page.evaluate((y) => {
  const sec = document.querySelector(`.yk-yr[data-y="${y}"]`); if (!sec) return 0;
  const t = [...sec.querySelectorAll('.yk-tile')], top = Math.round(t[0]?.getBoundingClientRect().top ?? 0);
  return t.filter((e) => Math.abs(Math.round(e.getBoundingClientRect().top) - top) < 2).length;
}, y);

(async () => {
  const browser = await chromium.launch();
  // ---------------------------------------------------------------- desktop
  {
    const { page, logs } = await load(browser, { viewport: { width: 1280, height: 800 } }, 1925);
    const counts = await page.evaluate(async () => { const d = await window.__app.yearbook.load(); return d.counts; });
    await page.click('#ybBook'); await page.waitForSelector('.yk-tile img'); await settle(page);
    let s = await st(page);
    const full = await page.$eval('#yearbook', (e) => { const r = e.getBoundingClientRect(); return [r.left, r.top, r.width, r.height].map(Math.round).join(','); });
    ok('the yearbook fills the window', full === '0,0,1280,800', full);
    ok('the book button opens it at the map\'s year, the year and how many pictures in the head', s.open && s.year === 1925 && s.head === '1925' && s.count === `${counts[1925]} pictures`, JSON.stringify(s));
    let t = await secTop(page, 1925);
    ok('...that year at the top of the grid', Math.abs(t.top - t.scroll) < 2, JSON.stringify(t));
    const per = await rowOf(page, 1925);
    ok('pictures across as the head says (about 270 px each)', per === s.across && s.across === 5, `${per} a row, --yk-across ${s.across}`);
    const boxes = await page.evaluate(() => [...document.querySelectorAll('.yk-yr[data-y="1925"] .yk-tile')].slice(0, 12).map((t) => {
      const a = t.querySelector('.yk-ph').getBoundingClientRect(), b = t.getBoundingClientRect();
      return Math.abs(a.width - a.height) < 2 && a.left >= b.left - 1 && a.right <= b.right + 1;
    }).every(Boolean));
    ok('square tiles at five a row', boxes);
    await page.screenshot({ path: 'yearbook_desk.png', timeout: 150000 });

    // the years at once
    await page.click('.yk-yearbtn'); await settle(page);
    const yrs = await page.evaluate(() => {
      const p = document.querySelector('.yk-picker'), b = [...p.querySelectorAll('button[data-y]')];
      return { shown: !p.hidden && !!p.getClientRects().length, n: b.length, first: b[0]?.dataset.y, last: b[b.length - 1]?.dataset.y, cur: p.querySelector('button.cur')?.dataset.y,
        exp: document.querySelector('.yk-yearbtn').getAttribute('aria-expanded'), none: b.filter((x) => x.classList.contains('none')).length };
    });
    ok('a click on the year shows every year at once, this one marked', yrs.shown && yrs.n === 2026 - 1885 + 1 && yrs.first === '1885' && yrs.last === '2026' && yrs.cur === '1925' && yrs.exp === 'true', JSON.stringify(yrs));
    await page.screenshot({ path: 'yearbook_years.png', timeout: 150000 });
    await page.click('.yk-picker button[data-y="2005"]'); await settle(page);
    s = await st(page); t = await secTop(page, 2005);
    ok('...a year there: the grid at that year, in one click', !s.years && s.year === 2005 && s.head === '2005' && Math.abs(t.top - t.scroll) < 2, JSON.stringify(s));
    // a year without pictures: its run of years, why, and where to read them
    await page.click('.yk-yearbtn'); await settle(page, 150);
    await page.click('.yk-picker button[data-y="1990"]'); await settle(page);
    s = await st(page);
    const run = await page.evaluate(() => { const yb = window.__app.yearbook, sc = yb.secOf(1990); return { y: sc.y, y1: sc.y1 }; });
    const gap = await page.evaluate((y) => {
      const sec = document.querySelector(`.yk-yr.yk-gap[data-y="${y}"]`); if (!sec) return null;
      const links = [...sec.querySelectorAll('a')].map((a) => ({ t: a.textContent, h: a.href, tg: a.target, rel: a.rel }));
      return { note: sec.querySelector('.yk-gapnote').textContent, links };
    }, run.y);
    ok('a year without pictures: its run of years in the head', s.year === run.y && s.y1 === run.y1 && s.head === `${run.y}–${run.y1}` && run.y <= 1990 && run.y1 >= 1990 && s.count === '', JSON.stringify([s.head, s.count, run]));
    ok('...saying why there are none, and where the Library has them',
      !!gap && /copyright/.test(gap.note) && gap.links.some((l) => l.t === '1990' && l.h === 'https://hdl.handle.net/1853/43976') && gap.links.some((l) => /Technique/.test(l.t) && l.h === 'https://hdl.handle.net/1853/7740')
      && gap.links.every((l) => l.tg === '_blank' && /noopener/.test(l.rel)), gap ? gap.note.slice(0, 90) + '… ' + gap.links.length + ' links' : 'no note');
    // the last year comes to the top as well (2026 has five pictures)
    await page.click('.yk-yearbtn'); await settle(page, 150);
    await page.click('.yk-picker button[data-y="2026"]'); await settle(page);
    s = await st(page); t = await secTop(page, 2026);
    ok('the last year comes to the top too, and the head names it', s.head === '2026' && Math.abs(t.top - t.scroll) < 2, JSON.stringify(t));
    // a year at a time
    await page.keyboard.press('ArrowLeft'); await settle(page);
    s = await st(page);
    ok('← goes back a year', s.year === 2025 && s.head === '2025', s.head);
    await page.keyboard.press('ArrowRight'); await settle(page);
    s = await st(page);
    ok('→ goes on a year', s.year === 2026, s.head);

    // the bar at the right edge: across the years in one drag
    const bar = await page.$eval('.yk-scrub', (e) => { const r = e.getBoundingClientRect(); return { x: r.left + r.width / 2, top: r.top, bottom: r.bottom }; });
    await page.mouse.move(bar.x, bar.top + 3); await page.mouse.down(); await settle(page, 100);
    s = await st(page);
    const scrub0 = await page.evaluate(() => ({ cls: document.getElementById('yearbook').classList.contains('scrubbing'), bubble: document.querySelector('.yk-bubble').textContent }));
    ok('the bar at the edge: its top is the first year', s.year === 1885 && scrub0.cls && scrub0.bubble === s.head, `${s.head}, bubble ${scrub0.bubble}`);
    await page.mouse.move(bar.x, (bar.top + bar.bottom) / 2, { steps: 6 }); await settle(page, 100);
    const mid = await st(page);
    await page.mouse.move(bar.x, bar.bottom - 2, { steps: 6 }); await settle(page, 100);
    s = await st(page);
    ok('...dragged to its foot, the last; the middle, a year between', s.year === 2026 && mid.year > 1900 && mid.year < 2020, `${mid.head}, then ${s.head}`);
    await page.mouse.up(); await settle(page, 700);
    ok('...and the bubble goes when it is let go', await page.evaluate(() => !document.getElementById('yearbook').classList.contains('scrubbing')));

    // smaller and bigger, the picture under the pointer kept in its row (the grid reflows: with
    // another number a row it may be a column or two over, never a row up or down)
    await page.click('.yk-yearbtn'); await settle(page, 150);
    await page.click('.yk-picker button[data-y="1925"]'); await settle(page);
    const sr = await page.$eval('.yk-scroll', (e) => { const r = e.getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 3]; });
    const kept = (i) => page.evaluate(([i, y]) => { const r = document.querySelector(`.yk-tile[data-i="${i}"]`).getBoundingClientRect(); return r.top <= y && r.bottom >= y; }, [i, sr[1]]);
    const a0 = await tileAt(page, sr);
    let n0 = (await st(page)).across;
    await page.keyboard.press('-'); await settle(page, 450);
    s = await st(page);
    ok('- makes the pictures smaller, more a row; the picture in the middle stays in its row', s.across > n0 && await kept(a0), `${n0} -> ${s.across} a row; picture ${a0} under the pointer now ${await tileAt(page, sr)}`);
    n0 = s.across;
    for (let k = 0; k < 3; k++) { await page.keyboard.press('+'); await settle(page, 450); }
    s = await st(page);
    const big = await page.evaluate(() => ({ mode: document.getElementById('yearbook').dataset.across, cap: getComputedStyle(document.querySelector('.yk-yr[data-y="1925"] .yk-tc')).display }));
    ok('+ makes them bigger, fewer a row; at two a row each picture whole, with its caption', s.across === 2 && big.mode === 'big' && big.cap !== 'none' && await kept(a0), `${n0} -> ${s.across} a row, ${JSON.stringify(big)}`);
    await page.screenshot({ path: 'yearbook_big.png', timeout: 150000 });
    // ctrl and the wheel (a laptop's pinch)
    n0 = s.across;
    await page.mouse.move(sr[0], sr[1]);
    await page.keyboard.down('Control'); await page.mouse.wheel(0, 120); await page.keyboard.up('Control'); await settle(page, 450);
    s = await st(page);
    ok('ctrl with the wheel down: smaller', s.across > n0, `${n0} -> ${s.across}`);
    await page.evaluate(() => window.__app.yearbook.setLevel(2)); await settle(page, 400);

    // a picture full screen, and back to it
    const pick = await page.evaluate(() => { const t = document.querySelectorAll('.yk-yr[data-y="1925"] .yk-tile')[2]; return { i: t.dataset.i, src: window.__app.yearbook.all[+t.dataset.i].r.src, page: window.__app.yearbook.all[+t.dataset.i].r.page }; });
    await page.click(`.yk-tile[data-i="${pick.i}"]`); await settle(page, 600);
    const lb = await page.evaluate(() => {
      const tr = document.querySelector('.lb-track'), k = Math.round(tr.scrollLeft / tr.clientWidth), sl = tr.children[k];
      const im = sl.querySelector('img'), meta = sl.querySelector('.lb-meta');
      return { on: document.body.classList.contains('lb-open'), src: im.dataset.src || im.getAttribute('src'), tag: meta?.tagName, href: meta?.href };
    });
    ok('a click on a picture opens it full screen', lb.on && lb.src === pick.src, JSON.stringify(lb));
    ok('...its credit a link to where it was found', !pick.page || (lb.tag === 'A' && lb.href === pick.page), `${lb.tag} ${lb.href}`);
    await page.keyboard.press('Escape'); await settle(page, 400);
    s = await st(page);
    const back = await page.evaluate((i) => document.activeElement?.dataset?.i === i, pick.i);
    ok('Esc closes the full screen, not the yearbook, and comes back to the picture', s.open && !s.lb && back, JSON.stringify({ open: s.open, lb: s.lb, focus: back }));

    // the map's clock moving takes the grid along
    await page.evaluate(() => window.__app.clock.set(1962, { quiet: true })); await settle(page);
    s = await st(page);
    ok('the map\'s year changing takes the grid there', s.year === (await page.evaluate(() => window.__app.yearbook.secOf(1962).y)), s.head);

    // Map closes it, at the year last looked at
    await page.click('.yk-yearbtn'); await settle(page, 150);
    await page.click('.yk-picker button[data-y="1955"]'); await settle(page);
    const top55 = (await st(page)).top;
    await page.click('.yk-back'); await settle(page);
    s = await st(page);
    ok('Map closes it, and the map is at the year last looked at', !s.open && s.clock === 1955, JSON.stringify({ open: s.open, clock: s.clock }));
    await page.click('#ybBook'); await settle(page);
    s = await st(page);
    ok('...the book opens it again where it was', s.open && s.year === 1955 && Math.abs(s.top - top55) < 2, `${s.head} at ${s.top} (was ${top55})`);
    // the way out: ×, Esc (the years first), Y
    await page.click('.yk-close'); await settle(page);
    ok('× closes it', !(await st(page)).open);
    await page.keyboard.press('KeyY'); await settle(page);
    ok('Y opens it', (await st(page)).open);
    await page.click('.yk-yearbtn'); await settle(page, 150);
    await page.keyboard.press('Escape'); await settle(page, 150);
    s = await st(page);
    ok('Esc closes the years first', s.open && !s.years);
    await page.keyboard.press('Escape'); await settle(page);
    ok('...then the yearbook', !(await st(page)).open);
    // the keys stay inside while it is open
    await page.click('#ybBook'); await settle(page);
    let inside = true;
    for (let k = 0; k < 12; k++) { await page.keyboard.press('Tab'); inside = inside && await page.evaluate(() => document.getElementById('yearbook').contains(document.activeElement)); }
    ok('Tab goes round inside it', inside);
    ok('no page errors (desktop)', !logs.length, logs.join(' | '));
    await page.close();
  }
  // ---------------------------------------------------------------- phone
  {
    const { page, logs } = await load(browser, { ...devices['iPhone 13'] }, 1956);
    const cdp = await page.context().newCDPSession(page);
    const touch = (type, pts) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: pts.map(([x, y], i) => ({ x, y, id: i + 1, radiusX: 6, radiusY: 6, force: 1 })) });
    const gesture = async (from, to, n = 12, dt = 16) => {
      await touch('touchStart', from);
      for (let k = 1; k <= n; k++) { await touch('touchMove', from.map(([x, y], i) => [x + (to[i][0] - x) * k / n, y + (to[i][1] - y) * k / n])); await page.waitForTimeout(dt); }
      await touch('touchEnd', []);
    };
    await page.tap('#ybBook'); await page.waitForSelector('.yk-tile img'); await settle(page, 500);
    let s = await st(page);
    const W = await page.evaluate(() => [innerWidth, innerHeight]);
    const full = await page.$eval('#yearbook', (e) => { const r = e.getBoundingClientRect(); return [r.left, r.top, r.width, r.height].map(Math.round).join(','); });
    ok('the yearbook fills the screen', full === `0,0,${W[0]},${W[1]}`, full);
    const wide = await page.evaluate(() => ({ page: document.documentElement.scrollWidth, grid: document.querySelector('.yk-scroll').scrollWidth - document.querySelector('.yk-scroll').clientWidth }));
    ok('nothing wider than the screen', wide.page <= W[0] && wide.grid <= 0, JSON.stringify(wide));
    const small = await page.evaluate(() => [...document.querySelectorAll('#yearbook .yk-head button, #yearbook .yk-back, #yearbook .yk-scrub')].map((b) => { const r = b.getBoundingClientRect(); return [b.className, Math.round(r.width), Math.round(r.height)]; }).filter(([, w, h]) => w < 40 || h < 40));
    ok('every control at least 40 px', !small.length, JSON.stringify(small));
    ok('three pictures a row to begin with, at the map\'s year', s.across === 3 && await rowOf(page, s.year) === 3 && s.year === 1956, JSON.stringify(s));
    ok('a word on the pinch, the first time', await page.evaluate(() => document.querySelector('.yk-hint').classList.contains('on')));
    await page.screenshot({ path: 'yearbook_phone.png', timeout: 150000 });

    // a pinch: bigger (fewer a row), then smaller (more), and nothing opened
    const g = await page.$eval('.yk-scroll', (e) => { const r = e.getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; });
    await gesture([[g[0], g[1] - 50], [g[0], g[1] + 50]], [[g[0], g[1] - 120], [g[0], g[1] + 120]]); await settle(page, 600);
    s = await st(page);
    ok('fingers spread: bigger pictures, fewer a row', s.across < 3 && s.open && !s.lb, `${s.across} a row`);
    await gesture([[g[0], g[1] - 120], [g[0], g[1] + 120]], [[g[0], g[1] - 40], [g[0], g[1] + 40]]); await settle(page, 600);
    await gesture([[g[0], g[1] - 120], [g[0], g[1] + 120]], [[g[0], g[1] - 40], [g[0], g[1] + 40]]); await settle(page, 600);
    s = await st(page);
    ok('fingers pinched: smaller pictures, more a row', s.across >= 6 && s.open && !s.lb, `${s.across} a row`);
    ok('...and the page itself does not zoom', await page.evaluate(() => (window.visualViewport?.scale ?? 1) === 1));
    await page.screenshot({ path: 'yearbook_phone_small.png', timeout: 150000 });
    await page.evaluate(() => window.__app.yearbook.setLevel(2)); await settle(page, 400);

    // the bar at the edge, with a finger
    const bar = await page.$eval('.yk-scrub', (e) => { const r = e.getBoundingClientRect(); return { x: r.left + r.width / 2, top: r.top, bottom: r.bottom }; });
    await gesture([[bar.x, bar.top + 3]], [[bar.x, bar.bottom - 3]], 10, 20); await settle(page, 300);
    s = await st(page);
    ok('a finger drags the bar at the edge to the last year', s.year === 2026, s.head);
    await gesture([[bar.x, bar.bottom - 3]], [[bar.x, (bar.top + bar.bottom) / 2]], 8, 20); await settle(page, 300);
    s = await st(page);
    ok('...and back to the middle years', s.year > 1900 && s.year < 2020, s.head);

    // a picture full screen; a pull down closes it, back to the grid
    await page.evaluate(() => window.__app.yearbook.jump(1956)); await settle(page, 300);
    const tile = await page.$eval('.yk-yr[data-y="1956"] .yk-tile', (e) => { const r = e.getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; });
    await touch('touchStart', [tile]); await page.waitForTimeout(60); await touch('touchEnd', []); await settle(page, 700);
    s = await st(page);
    ok('a tap on a picture opens it full screen', s.lb, JSON.stringify(s));
    await gesture([[W[0] / 2, W[1] / 2]], [[W[0] / 2, W[1] / 2 + 260]], 10, 20); await settle(page, 600);
    s = await st(page);
    ok('...a pull down closes it, and the yearbook stays', !s.lb && s.open, JSON.stringify({ lb: s.lb, open: s.open }));

    // the phone's Back: the years, then the yearbook; nothing left in the history
    await page.tap('.yk-yearbtn'); await settle(page, 300);
    ok('the years at once fit the screen', await page.evaluate(() => { const r = document.querySelector('.yk-pk').getBoundingClientRect(); return r.left >= 0 && r.right <= innerWidth && r.bottom <= innerHeight; }));
    await page.evaluate(() => history.back()); await settle(page, 500);
    s = await st(page);
    ok('Back closes the years, and leaves the yearbook', s.open && !s.years, JSON.stringify({ open: s.open, years: s.years }));
    await page.evaluate(() => history.back()); await settle(page, 500);
    s = await st(page);
    const h = await page.evaluate(() => history.state);
    ok('...Back again closes the yearbook, and nothing of the page\'s is left in the history', !s.open && !h?.back, JSON.stringify(h));
    await page.tap('#ybBook'); await settle(page, 400);
    await page.tap('.yk-back'); await settle(page, 400);
    ok('Map, at the foot, closes it', !(await st(page)).open);
    ok('no page errors (phone)', !logs.length, logs.join(' | '));
    await page.close();
  }
  // ------------------------------------------------------- a link to a year
  {
    const { page, logs } = await load(browser, { viewport: { width: 1280, height: 800 }, permissions: ['clipboard-read', 'clipboard-write'] }, null, 'yearbook=1950');
    await page.waitForFunction(() => window.__app.yearbook.isOpen() && window.__app.yearbook.year != null, null, { timeout: 60000 }); await settle(page, 500);
    const addr = () => page.evaluate(() => new URL(location.href).searchParams.get('yearbook'));
    let s = await st(page);
    ok('?yearbook=1950 opens the yearbook at 1950, over the map of 1950', s.open && s.year === 1950 && s.head === '1950' && s.clock === 1950, JSON.stringify(s));
    ok('...without the welcome', await page.evaluate(() => document.getElementById('welcome')?.classList.contains('hidden') ?? true));
    ok('...and the address keeps the year', (await addr()) === '1950', await page.evaluate(() => location.href));
    await page.evaluate(() => window.__app.yearbook.jump(1960)); await settle(page, 500);
    ok('another year at the top: the address follows', (await addr()) === '1960', await page.evaluate(() => location.href));
    await page.click('.yk-share'); await settle(page, 300);
    const clip = await page.evaluate(() => navigator.clipboard.readText());
    ok('the share button copies the link to the year, and says so', clip === 'http://localhost:8123/gatech/?yearbook=1960'
      && await page.evaluate(() => { const h = document.querySelector('.yk-hint'); return h.classList.contains('on') && h.textContent === 'Link copied'; }), clip);
    await page.click('.yk-close'); await settle(page, 600);
    s = await st(page);
    ok('× closes it: the map at 1960, the address without the yearbook', !s.open && s.clock === 1960 && (await addr()) === null, await page.evaluate(() => location.href));
    await page.click('#ybBook'); await settle(page, 600);
    ok('opened again: the address says the year', (await addr()) === '1960', await page.evaluate(() => location.href));
    await page.evaluate(() => history.back()); await settle(page, 700);
    s = await st(page);
    ok('Back closes it, and the address says nothing of it', !s.open && (await addr()) === null && !(await page.evaluate(() => history.state))?.back, await page.evaluate(() => location.href));
    ok('no page errors (link)', !logs.length, logs.join(' | '));
    await page.close();
  }
  await browser.close();
  process.exit(out.some((l) => l.startsWith('FAIL')) ? 1 : 0);
})();
