// The Yearbook joined to the map, and its kinds (guidebook 6.34).
// Phone (390x844): in the viewer a picture tied to a building by the data (a record id: it comes
// from that building's card) has "On the map: <name>": the viewer and the Yearbook close, the map
// is at the picture's year, the building's card is open; a picture tied to none has "The map in
// <year>" and opens no card; no picture without a record id ever offers a building. The kinds:
// Sports shows only sports pictures, the counts follow, a year with none says so and one tap
// brings all back. The phone's Back after "on the map" closes the card and leaves the page's
// history as it was. Desktop: a card's dated photograph has "The Yearbook of <year>", which opens
// the Yearbook at that year with the picture marked.
// Screenshots: ybmap_view_phone.png, ybmap_map_phone.png, ybmap_kinds_phone.png, ybmap_view_desk.png, ybmap_card_desk.png, ybmap_mark_desk.png.
const { chromium } = require('playwright');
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
const shot = (page, name) => page.screenshot({ path: name, timeout: 150000 });
async function load(browser, opts, q) {
  const page = await browser.newPage(opts);
  await serve(page);
  const logs = []; page.on('pageerror', (e) => logs.push('pageerror: ' + e.message));
  await page.goto(`http://localhost:8123/gatech/?still=2&${q}`, { waitUntil: 'load' });
  await page.waitForFunction(() => window.__stillDone || window.__error, null, { timeout: 400000 });
  return { page, logs };
}
const cur = (page) => page.evaluate(() => { const t = document.querySelector('.lb-track'); const s = t.children[Math.round(t.scrollLeft / t.clientWidth)];
  const b = s.querySelector('.lb-act'); const r = b?.getBoundingClientRect();
  return { act: b?.textContent || null, w: r ? Math.round(r.width) : 0, h: r ? Math.round(r.height) : 0, right: r ? Math.round(r.right) : 0, bottom: r ? Math.round(r.bottom) : 0, cap: s.querySelector('.lb-cap').textContent }; });
const state = (page) => page.evaluate(() => { const a = window.__app; return { yb: a.yearbook.isOpen(), lb: document.body.classList.contains('lb-open'), year: Math.floor(a.clock.year), sel: a.state.selected,
  card: !document.getElementById('info').classList.contains('hidden'), title: document.getElementById('infoTitle').textContent, hist: history.length, url: location.search }; });

// the button of the photograph in view (every slide has its own)
const press = async (page, tap) => {
  const r = await page.evaluate(() => { const t = document.querySelector('.lb-track'); const b = t.children[Math.round(t.scrollLeft / t.clientWidth)].querySelector('.lb-act').getBoundingClientRect(); return [b.left + b.width / 2, b.top + b.height / 2]; });
  if (tap) await page.touchscreen.tap(r[0], r[1]); else await page.mouse.click(r[0], r[1]);
};
(async () => {
  const browser = await chromium.launch();
  // ------------------------------------------------------------ phone --
  {
    const { page, logs } = await load(browser, { viewport: { width: 390, height: 844 }, deviceScaleFactor: 1, hasTouch: true, isMobile: true }, 'year=1950');
    const h0 = await page.evaluate(() => history.length);
    await page.click('#ybBook'); await page.waitForSelector('.yk-tile img', { timeout: 60000 }); await page.waitForTimeout(800);
    // the data: every picture with a record id names a record and a place; none without
    const d = await page.evaluate(() => { const a = window.__app, yb = a.yearbook; let tied = 0, bad = 0, loose = 0;
      for (let i = 0; i < yb.all.length; i++) { const r = yb.all[i].r, m = yb.mapAction(i);
        if (r.building) { tied++; if (!yb.placeOf(r) || !/^On the map: /.test(m.label)) bad++; } else if (!/^The map in \d{4}$/.test(m.label) || yb.placeOf(r)) loose++; }
      return { n: yb.all.length, tied, bad, loose }; });
    ok('every picture with a record id leads to that record, and no other picture to a building', d.tied > 50 && d.bad === 0 && d.loose === 0, JSON.stringify(d));
    // a picture of 1925 tied to a building (the Textile Building's, from its card)
    const pick = await page.evaluate(() => { const yb = window.__app.yearbook; const i = yb.all.findIndex((x) => x.y === 1925 && x.r.building); const it = yb.all[i];
      return { i, id: it.r.building, name: window.__app.placeById(it.r.building).name }; });
    await page.evaluate((i) => window.__app.yearbook.show(i), pick.i); await page.waitForTimeout(900);
    const v = await cur(page);
    ok('phone: a picture from a building\'s card offers that building on the map', v.act === `On the map: ${pick.name}`, JSON.stringify(v));
    ok('phone: the button is big enough and inside the screen', v.h >= 40 && v.w >= 120 && v.right <= 390 && v.bottom <= 844, `${v.w}x${v.h}, right ${v.right}, bottom ${v.bottom}`);
    await shot(page, 'ybmap_view_phone.png');
    await press(page, true); await page.waitForTimeout(900);
    const s1 = await state(page);
    ok('phone: it closes the viewer and the Yearbook, sets the year and opens the building\'s card', !s1.yb && !s1.lb && s1.year === 1925 && s1.sel === pick.id && s1.card, JSON.stringify(s1));
    await page.evaluate(() => window.__app.step?.());
    await shot(page, 'ybmap_map_phone.png');
    await page.goBack().catch(() => {}); await page.waitForTimeout(700);
    const s2 = await state(page);
    ok('phone: Back then closes the card, on the same page', !s2.card && !s2.yb && /year=/.test(s2.url) === /year=/.test(s1.url), JSON.stringify(s2));
    await page.waitForTimeout(400);
    const h1 = await page.evaluate(() => history.length);
    ok('phone: nothing of the page\'s is left in the history', h1 - h0 <= 1, `${h0} -> ${h1}`);
    // a picture tied to no building: the map of its year, no card
    await page.click('#ybBook'); await page.waitForTimeout(700);
    const loose = await page.evaluate(() => { const yb = window.__app.yearbook; return yb.all.findIndex((x) => x.y === 1938 && !x.r.building); });
    await page.evaluate((i) => window.__app.yearbook.show(i), loose); await page.waitForTimeout(900);
    const v2 = await cur(page);
    await press(page, true); await page.waitForTimeout(700);
    const s3 = await state(page);
    ok('phone: a picture tied to no building offers the map of its year only', v2.act === 'The map in 1938' && !s3.yb && !s3.lb && s3.year === 1938 && !s3.card, JSON.stringify({ v2, s3 }));
    // the kinds
    await page.click('#ybBook'); await page.waitForTimeout(700);
    const k0 = await page.evaluate(() => [...document.querySelectorAll('.yk-kinds button')].map((b) => { const r = b.getBoundingClientRect(); return [b.dataset.k, b.textContent, Math.round(r.height), b.getAttribute('aria-pressed')]; }));
    ok('phone: the kinds are a row of five, each big enough, All chosen', k0.length === 5 && k0.every((k) => k[2] >= 40) && k0[0][3] === 'true', JSON.stringify(k0));
    await page.tap('.yk-kinds button[data-k="sports"]'); await page.waitForTimeout(700);
    const k1 = await page.evaluate(() => { const yb = window.__app.yearbook; return { cat: yb.cat, n: yb.all.length, only: yb.all.every((x) => x.r.cat === 'sports'), tiles: document.querySelectorAll('.yk-tile').length,
      year: yb.year, head: document.querySelector('.yk-year').textContent, cnt: yb.cnt(yb.year), in: yb.all.filter((x) => x.y === yb.year).length, pressed: document.querySelector('.yk-kinds button[aria-pressed="true"]').dataset.k,
      wide: document.documentElement.scrollWidth }; });
    ok('phone: Sports shows the sports pictures only, at the same year, the count its own', k1.cat === 'sports' && k1.only && k1.n === k1.tiles && k1.n > 100 && k1.n < 600 && k1.year === 1938 && k1.cnt === k1.in && k1.pressed === 'sports' && k1.wide <= 390, JSON.stringify(k1));
    await shot(page, 'ybmap_kinds_phone.png');
    // a year with pictures but none of the kind: says so, one tap to all of them
    const g = await page.evaluate(() => { const yb = window.__app.yearbook, d = yb.data.byCat; const y = Object.keys(d.all).map(Number).find((q) => d.all[q] && !d.sports[q]);
      yb.jump(y); const b = yb.sec.el.querySelector('.yk-allbtn'); return { y, gap: yb.sec.el.classList.contains('yk-gap'), note: yb.sec.el.querySelector('.yk-gapnote')?.textContent, btn: !!b, h: b ? Math.round(b.getBoundingClientRect().height) : 0 }; });
    ok('phone: a year with none of the kind says so and offers all its pictures', g.gap && /Nothing under Sports/.test(g.note || '') && g.btn && g.h >= 40, JSON.stringify(g));
    await page.tap('.yk-allbtn:visible'); await page.waitForTimeout(700);
    const k2 = await page.evaluate(() => { const yb = window.__app.yearbook; return { cat: yb.cat, n: yb.all.length, year: yb.year }; });
    ok('phone: the tap brings all the pictures back, at the first of those years that has any', k2.cat === 'all' && k2.n === d.n && k2.year === g.y, JSON.stringify(k2));
    ok('phone: no errors', logs.length === 0, logs.join('; '));
    await page.close();
  }
  // ---------------------------------------------------------- desktop --
  {
    const { page, logs } = await load(browser, { viewport: { width: 1280, height: 800 }, deviceScaleFactor: 1 }, 'year=2020');
    // a building whose card has a dated photograph that the Yearbook has too
    const pick = await page.evaluate(async () => { const a = window.__app, d = await a.yearbook.load();
      for (const [y, rows] of Object.entries(d.years)) for (const r of rows) { if (!r[7]) continue; const p = a.placeById(r[7]); const k = (p?.photos || []).findIndex((ph) => ph.src === r[1] && ph.year === +y); if (k >= 0) return { id: r[7], k, y: +y, src: r[1], n: p.photos.length }; }
      return null; });
    ok('desktop: a card photograph that is in the Yearbook is found', !!pick, JSON.stringify(pick));
    await page.evaluate((id) => window.__app.selectPlace(id), pick.id); await page.waitForTimeout(600);
    await page.evaluate(() => document.getElementById('info').classList.add('expanded'));
    await page.evaluate((k) => document.querySelectorAll('#infoPhotos .ph-open')[k].click(), pick.k); await page.waitForTimeout(1200);
    const v = await cur(page);
    ok('desktop: a card\'s dated photograph offers the Yearbook of its year', v.act === `The Yearbook of ${pick.y}` && v.h >= 40, JSON.stringify(v));
    await shot(page, 'ybmap_card_desk.png');
    await press(page, false); await page.waitForSelector('.yk-tile.mark', { timeout: 30000 }); await page.waitForTimeout(600);
    const m = await page.evaluate(() => { const yb = window.__app.yearbook, t = document.querySelector('.yk-tile.mark'), r = t.getBoundingClientRect(), sr = yb.scroller.getBoundingClientRect();
      return { open: yb.isOpen(), lb: document.body.classList.contains('lb-open'), src: yb.all[+t.dataset.i].r.src, y: yb.all[+t.dataset.i].y, inView: r.top >= sr.top - 1 && r.bottom <= sr.bottom + 1, head: document.querySelector('.yk-year').textContent }; });
    ok('desktop: it opens the Yearbook at that year with the picture marked and in view', m.open && !m.lb && m.src === pick.src && m.y === pick.y && m.inView, JSON.stringify(m));
    await shot(page, 'ybmap_mark_desk.png');
    // and from there back to the building: the picture's own button
    await page.click('.yk-tile.mark'); await page.waitForTimeout(900);
    const v2 = await cur(page);
    await shot(page, 'ybmap_view_desk.png');
    await press(page, false); await page.waitForTimeout(700);
    const s = await state(page);
    ok('desktop: and the picture there leads back to the building on the map of that year', /^On the map: /.test(v2.act || '') && !s.yb && !s.lb && s.sel === pick.id && s.card && s.year === pick.y, JSON.stringify({ act: v2.act, s }));
    // a card photograph without a year offers nothing
    const none = await page.evaluate(() => window.__app.photoAction({ src: 'x.jpg', year: null }) === null && window.__app.photoAction({ src: 'x.jpg', year: '1960s' }) === null);
    ok('desktop: a photograph without a year offers no Yearbook', none);
    ok('desktop: no errors', logs.length === 0, logs.join('; '));
    await page.close();
  }
  console.log(`\n${out.filter((l) => l.startsWith('PASS')).length} passed, ${out.filter((l) => l.startsWith('FAIL')).length} failed`);
  await browser.close();
})();
