// The way back to the map on a phone (guidebook 6.26), with real touches (DevTools touch input):
// a tap on a building opens its card, short, and the map comes quickly to hover over the building
// (since 14 December 2026, the owner's wish; until then it stayed put): the heading kept, the
// building in the middle of what the card leaves free; two quick taps zoom and open nothing;
// a tap on open ground puts the card away; a drag or a pinch that starts on a name moves the map
// and does not tap the name; the card pulled up opens whole, pulled down goes back to short and
// then away; the phone's Back closes the last thing opened, and never leaves the page while
// something is open; a card closed with its × leaves nothing in the history.
const { chromium, devices } = require('playwright');
const fs = require('fs'), pathm = require('path');
const ROOT = require('path').resolve(__dirname, '..');
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.json': 'application/json', '.css': 'text/css', '.png': 'image/png', '.jpg': 'image/jpeg', '.svg': 'image/svg+xml' };
(async () => {
  const browser = await chromium.launch();
  const page = await browser.newPage({ ...devices['iPhone 13'] });
  await page.route('http://localhost:8123/**', (route) => {
    const u = new URL(route.request().url()); let f = pathm.join(ROOT, decodeURIComponent(u.pathname)); if (f.endsWith('/')) f += 'index.html';
    if (!fs.existsSync(f)) return route.fulfill({ status: 404, body: 'nf' });
    route.fulfill({ status: 200, body: fs.readFileSync(f), headers: { 'content-type': TYPES[pathm.extname(f)] || 'application/octet-stream' } });
  });
  const logs = []; page.on('pageerror', (e) => logs.push('pageerror: ' + e.message));
  await page.goto('http://localhost:8123/gatech/?still=2&year=2026', { waitUntil: 'load' });
  await page.waitForFunction(() => window.__stillDone || window.__error, null, { timeout: 300000 });
  const err = await page.evaluate(() => window.__error);
  if (err) { console.log('FAIL the page did not build: ' + err); await browser.close(); process.exit(1); }
  const home = page.url();
  // (from here the page moves as it would for a visitor: flights take their time, the view
  // slides above a card; the frames are drawn on demand)
  await page.evaluate(() => { const a = window.__app; a.STILL = 0; a.controls.enableDamping = false; });
  const frame = (n = 1) => page.evaluate((n) => { const a = window.__app; for (let i = 0; i < n; i++) { a.onFrame(0.016); a.step(); } }, n);
  const finishFly = () => page.evaluate(() => { const a = window.__app; for (let i = 0; i < 80 && a.fly; i++) a.stepFly(performance.now() + 9000); a.controls.update(); });
  // (the picture lifted above a card at once, as it is a moment after the card opens)
  const settle = async () => { await finishFly(); await page.evaluate(() => { const a = window.__app; a.applyViewOffset(1); a.onFrame(0.016); a.step(); }); };
  const cdp = await page.context().newCDPSession(page);
  const touch = async (type, pts) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: pts.map(([x, y], i) => ({ x, y, id: i + 1, radiusX: 6, radiusY: 6, force: 1 })) });
  // (the frame on the screen before the finger comes down: a software GPU takes seconds to draw
  // one, and a lift that reaches the page seconds after the touch is a long press, not a tap)
  const drawn = () => page.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))));
  const tap = async (p, hold = 60, wait = true) => { if (wait) await drawn(); await touch('touchStart', [p]); await page.waitForTimeout(hold); await touch('touchEnd', []); };
  const gesture = async (from, to, n = 12, dt = 16) => {
    await touch('touchStart', from);
    for (let k = 1; k <= n; k++) { await touch('touchMove', from.map(([x, y], i) => [x + (to[i][0] - x) * k / n, y + (to[i][1] - y) * k / n])); await page.waitForTimeout(dt); }
    await touch('touchEnd', []);
  };
  const state = () => page.evaluate(() => { const a = window.__app, c = a.camera.position, t = a.controls.target; return { dist: c.distanceTo(t), head: Math.atan2(c.x - t.x, c.z - t.z), t: [t.x, t.y, t.z], fly: !!a.fly, free: !!a.fly?.free, ms: a.fly?.ms || 0 }; });
  const cardOpen = () => page.evaluate(() => !document.getElementById('info').classList.contains('hidden'));
  const title = () => page.evaluate(() => document.getElementById('infoTitle').textContent);
  const hist = () => page.evaluate(() => ({ state: history.state, url: location.href }));
  const moved = (a, b) => Math.hypot(a.t[0] - b.t[0], a.t[2] - b.t[2]);
  // a record's point on the screen (the camera as drawn, its card's lift included)
  const onScreen = (num, up = 9) => page.evaluate(([num, up]) => {
    const a = window.__app, r = a.records.find((q) => q.num === num);
    const v = a.camera.position.clone().set(r.cx, r.base + up, r.cz).project(a.camera);
    const b = a.renderer.domElement.getBoundingClientRect();
    return [b.left + (v.x + 1) / 2 * b.width, b.top + (1 - v.y) / 2 * b.height];
  }, [num, up]);
  // where a building's middle is drawn (the picture as lifted above a card), the foot of the top
  // bar and the top of the card (the screen's foot when there is none)
  const seen = (num) => page.evaluate((num) => {
    const a = window.__app, r = a.records.find((q) => q.num === num || q.id === num);
    const h = Math.min(r.h || 10, 80);
    const v = a.camera.position.clone().set(r.cx, a.terrain.heightAt(r.cx, r.cz) + h * 0.5, r.cz).project(a.camera);
    const b = a.renderer.domElement.getBoundingClientRect(), info = document.getElementById('info');
    const tb = document.querySelector('.topbar')?.getBoundingClientRect();
    const F = a.freeRect();
    return { x: b.left + (v.x + 1) / 2 * b.width, y: b.top + (1 - v.y) / 2 * b.height, bar: tb ? tb.bottom : 0, fx: F.x + F.w / 2, fy: F.y + F.h / 2,
      top: info.classList.contains('hidden') ? innerHeight : info.getBoundingClientRect().top };
  }, num);
  const kept = (a, b) => Math.abs(a.dist - b.dist) < 1 && Math.abs(Math.atan2(Math.sin(a.head - b.head), Math.cos(a.head - b.head))) < 0.01;
  // (the move to a building that was tapped: quick and straight, the compass direction kept, the
  // building then within 40 px of the middle of what the card and the bars leave free)
  const quick = (s) => s.fly && s.free && s.ms < 1000;
  const heading = (a, b) => Math.abs(Math.atan2(Math.sin(a.head - b.head), Math.cos(a.head - b.head))) < 0.01;
  const centred = (at) => Math.hypot(at.x - at.fx, at.y - at.fy) < 40;
  // (the names look again whether they are hidden behind a building six a frame, and all but the
  // main ones stay down for a moment after the view moves: here every one looks from this view at
  // once, the view is taken as stopped, and the names are placed as they are a moment later)
  const freshNames = () => page.evaluate(() => {
    const a = window.__app, L = a.labels, c = a.container;
    for (const it of L?.items || []) if (it.occlusion) { it.getPos(it.pos); it.occluded = it.occlusion(it.pos, a.camera.position); }
    a.onFrame(0.016); a.step();
    L._moving = 0; L._lastPos.copy(a.camera.position); L._lastQ.copy(a.camera.quaternion);
    L.update(c.clientWidth, c.clientHeight, 0.016);
  });
  // the view of touch_test.js (Tech Tower just above the middle of the screen)
  const towerView = async () => {
    // (the flight is stepped to its end here: the page draws only on demand)
    await page.evaluate(() => { const a = window.__app; a.ui.hideInfo(); a.cancelFly(); const c = a.camera.position.clone(); a.flyTo(c.clone().set(120, 90, 170), c.clone().set(8, 10, 18), 1, { free: true }); });
    await finishFly(); await frame(3);
  };
  const out = [];
  const ok = (name, pass, info) => { const l = `${pass ? 'PASS' : 'FAIL'} ${name}${info ? ' (' + info + ')' : ''}`; out.push(l); console.log(l); };

  // 1 a tap on a building: its card, and the map where it was
  await towerView();
  let s0 = await state();
  await tap(await onScreen('35'));
  await page.waitForTimeout(150);
  ok('the card waits for a second tap that may follow', !(await cardOpen()));
  await page.waitForTimeout(450); await frame(1);
  let s1 = await state();
  ok('a tap on a building opens its card', await cardOpen(), await title());
  const short = await page.evaluate(() => {
    const i = document.getElementById('info'), r = i.getBoundingClientRect(), vis = (q) => { const e = i.querySelector(q); return !!e && !!e.getClientRects().length; };
    return { h: Math.round(r.height), H: innerHeight, full: i.classList.contains('full'), photos: vis('#infoPhotos'), count: vis('.act-photos') };
  });
  ok('...short: the name, two lines and the actions, the map in view above it', !short.full && short.h < short.H * 0.36 && !short.photos, JSON.stringify(short));
  // (the map comes to hover over the building: a quick straight move, the heading kept)
  await settle();
  let s2 = await state(), at = await seen('35');
  ok('...and the map comes to hover over it: a quick move (under a second), its heading kept', quick(s1) && heading(s0, s2), `${Math.round(s1.ms)} ms, ${moved(s0, s2).toFixed(1)} m, ${s0.dist.toFixed(0)} -> ${s2.dist.toFixed(0)} m away`);
  ok('...and the building is in the middle of what the card leaves free', centred(at) && at.y > at.bar && at.y < at.top, `at ${at.x.toFixed(0)},${at.y.toFixed(0)} px, the middle ${at.fx.toFixed(0)},${at.fy.toFixed(0)}, bar to ${at.bar.toFixed(0)}, card from ${at.top.toFixed(0)}`);
  // (closing the card leaves the camera where it is)
  await page.evaluate(() => window.__app.ui.hideInfo()); await page.waitForTimeout(100); await frame(2);
  { const s3 = await state(); ok('...and closing the card does not move the camera', !s3.fly && moved(s2, s3) < 0.5 && kept(s2, s3), `${moved(s2, s3).toFixed(1)} m`); }
  await tap(await onScreen('35')); await page.waitForTimeout(600); await frame(1); await settle();
  const cardTop = at.top;

  // 2 a tap on open ground puts the card away
  // (the card still open: the lawn south of the tower seen from above, and a point of it above the
  // card with no building within a finger's width, found by the app's own picking)
  await page.evaluate(() => { const a = window.__app; a.cancelFly(); const c = a.camera.position.clone(); a.flyTo(c.clone().set(45, 230, 210), c.clone().set(45, 0, 100), 1, { free: true }); });
  await finishFly(); await frame(4);
  const spot = await page.evaluate(() => {
    const a = window.__app;
    const top = document.getElementById('info').getBoundingClientRect().top;
    const bar = document.querySelector('.topbar')?.getBoundingClientRect().bottom || 0;
    for (let y = bar + 16; y < top - 24; y += 12) for (let x = 30; x < innerWidth - 30; x += 12) {
      if (document.elementFromPoint(x, y) !== a.renderer.domElement) continue;
      if (!a.pickRecordAt(x, y, 24)) return [x, y];
    }
    return null;
  });
  if (spot && await cardOpen()) {
    s0 = await state();
    await tap(spot);
    await page.waitForTimeout(600);
    s1 = await state();
    ok('a tap on open ground puts the card away', !(await cardOpen()), `at ${spot.map(Math.round)}`);
    ok('...and the map stays where it was', !s1.fly && moved(s0, s1) < 0.5);
  } else ok('a tap on open ground puts the card away', false, spot ? 'the card was not open' : 'no open ground found above the card');

  // 3 a building low on the screen, under where the card will be: the map shows it above the card
  // (the tower's view of step 1 looked at from further along, until the tower is low on the screen,
  // under the card's top and above the year bar; the picture lifted above the card, and the map
  // slid if that is not enough, never flown round)
  await page.evaluate(() => { const a = window.__app; a.ui.hideInfo(); });
  let low = null;
  for (let k = 0.2; k <= 1.6 && !low; k += 0.05) {
    await page.evaluate((k) => { const a = window.__app; a.cancelFly(); const c = a.camera.position.clone(); a.flyTo(c.clone().set(120 - 112 * k, 90, 170 - 152 * k), c.clone().set(8 - 112 * k, 10, 18 - 152 * k), 1, { free: true }); }, k);
    await settle();
    low = await page.evaluate((cardTop) => {
      const a = window.__app, r = a.records.find((q) => q.num === '35');
      const v = a.camera.position.clone().set(r.cx, r.base + 9, r.cz).project(a.camera);
      const b = a.renderer.domElement.getBoundingClientRect();
      const x = b.left + (v.x + 1) / 2 * b.width, y = b.top + (1 - v.y) / 2 * b.height;
      if (y < cardTop + 60) return null;                                              // (not low enough)
      if (document.elementFromPoint(x, y) !== a.renderer.domElement) return null;     // (under the year bar)
      const rec = a.pickRecordAt(x, y, 0), host = rec && (rec.partOf || rec.id);
      return host === r.id ? { x, y, id: r.id } : null;
    }, cardTop);
  }
  if (low) {
    s0 = await state();
    await tap([low.x, low.y]);
    await page.waitForTimeout(600);
    s1 = await state();
    ok('a tap on a building low on the screen opens its card', await cardOpen(), `${await title()}, tapped at ${Math.round(low.y)} px, the card's top at ${Math.round(cardTop)} px`);
    await settle();
    s2 = await state();
    const lo = await seen('35');
    ok('...and the map comes to it quickly, its heading kept', quick(s1) && heading(s0, s2), `${Math.round(s1.ms)} ms, ${moved(s0, s2).toFixed(1)} m, ${s0.dist.toFixed(0)} -> ${s2.dist.toFixed(0)} m away`);
    ok('...and the building is in the middle of what the card leaves free, above the card', centred(lo) && lo.y < lo.top - 10 && lo.y > lo.bar, `building at ${lo.y.toFixed(0)} px, card from ${lo.top.toFixed(0)} px, bar to ${lo.bar.toFixed(0)} px`);
    await page.evaluate(() => window.__app.ui.hideInfo()); await page.waitForTimeout(300);
  } else ok('a tap on a building low on the screen opens its card', false, 'no view put the tower low on the screen');

  // 4 two quick taps zoom in where they are, and open no card
  await towerView();
  s0 = await state();
  const tt = await onScreen('35');
  await tap(tt, 40); await page.waitForTimeout(90); await tap(tt, 40, false);
  await page.waitForTimeout(500);
  s1 = await state();
  ok('two quick taps open no card', !(await cardOpen()), await cardOpen() ? await title() : '');
  await finishFly(); await frame(1);
  s2 = await state();
  ok('...and zoom in where they are', s2.dist < s0.dist * 0.8, `${s0.dist.toFixed(0)} -> ${s2.dist.toFixed(0)} m`);

  // 5 a drag that starts on a name moves the map, and does not tap the name
  await towerView(); await freshNames();
  const lbl = await page.evaluate(() => {
    for (const el of document.querySelectorAll('#labels .lbl.on')) {
      const r = (el.querySelector('.txt') || el).getBoundingClientRect(), x = r.left + r.width / 2, y = r.top + r.height / 2;
      if (y < 160 || y > innerHeight - 200 || x < 40 || x > innerWidth - 40) continue;
      if (document.elementFromPoint(x, y)?.closest('.lbl') === el) return { x, y, text: el.textContent };
    }
    return null;
  });
  if (lbl) {
    s0 = await state();
    await gesture([[lbl.x, lbl.y]], [[lbl.x, lbl.y - 120]], 12, 30);
    await page.waitForTimeout(500); await frame(1);
    s1 = await state();
    const vp = await page.evaluate(() => ({ scale: visualViewport.scale, sy: scrollY }));
    ok('a drag that starts on a name moves the map', moved(s0, s1) > 3, `"${lbl.text}", ${moved(s0, s1).toFixed(0)} m`);
    ok('...and opens no card', !(await cardOpen()));
    ok('...and the page itself neither scrolls nor zooms', vp.scale === 1 && vp.sy === 0, `scale ${vp.scale}, scroll ${vp.sy}`);

    // 6 a pinch with one finger on a name zooms the map
    await towerView(); await freshNames();
    const l2 = await page.evaluate(() => {
      for (const el of document.querySelectorAll('#labels .lbl.on')) {
        const r = (el.querySelector('.txt') || el).getBoundingClientRect(), x = r.left + r.width / 2, y = r.top + r.height / 2;
        // (the other finger beside it, on the side with room, and both above the year bar)
        if (y < 160 || y > innerHeight - 250 || x < 40 || x > innerWidth - 40) continue;
        if (document.elementFromPoint(x, y)?.closest('.lbl') === el) return { x, y, s: x > innerWidth / 2 ? -1 : 1 };
      }
      return null;
    });
    if (l2) {
      s0 = await state();
      await drawn();
      await gesture([[l2.x, l2.y], [l2.x + 90 * l2.s, l2.y + 40]], [[l2.x - 40 * l2.s, l2.y - 20], [l2.x + 130 * l2.s, l2.y + 60]]);
      await page.waitForTimeout(400); await frame(1);
      s1 = await state();
      ok('a pinch with a finger on a name zooms the map', s1.dist < s0.dist * 0.8, `${s0.dist.toFixed(0)} -> ${s1.dist.toFixed(0)} m`);
      ok('...and opens no card', !(await cardOpen()));
    } else ok('a pinch with a finger on a name zooms the map', false, 'no name in the middle of the screen');

    // 7 a tap on a name opens its card, and the map comes to the place as after a tap on the building
    await towerView(); await freshNames();
    const l3 = await page.evaluate(() => {
      for (const el of document.querySelectorAll('#labels .lbl.on')) {
        const r = (el.querySelector('.txt') || el).getBoundingClientRect(), x = r.left + r.width / 2, y = r.top + r.height / 2;
        if (y < 160 || y > 330 || x < 40 || x > innerWidth - 40) continue;
        if (document.elementFromPoint(x, y)?.closest('.lbl') === el) return { x, y, text: el.textContent };
      }
      return null;
    });
    if (l3) {
      s0 = await state();
      await tap([l3.x, l3.y]);
      await page.waitForTimeout(500);
      s1 = await state();
      ok('a tap on a name opens its card', await cardOpen(), `"${l3.text}" -> ${await title()}`);
      ok('...and the map comes to it quickly, its heading kept (no long flight to a view of its own)', quick(s1) && heading(s0, s1), `${Math.round(s1.ms)} ms`);
    } else ok('a tap on a name opens its card', false, 'no name high on the screen');
  } else {
    const names = await page.evaluate(() => [...document.querySelectorAll('#labels .lbl')].filter((el) => el.classList.contains('on') || getComputedStyle(el).visibility !== 'hidden').slice(0, 8).map((el) => {
      const r = (el.querySelector('.txt') || el).getBoundingClientRect(), x = r.left + r.width / 2, y = r.top + r.height / 2, e = document.elementFromPoint(x, y);
      return `${el.textContent.slice(0, 16)} ${el.className.replace(/\s+/g, '.')} @${Math.round(x)},${Math.round(y)} ${Math.round(r.width)}x${Math.round(r.height)} under: ${e ? (e.id || e.tagName + '.' + e.className) : '-'}`;
    }));
    ok('a drag that starts on a name moves the map', false, 'no name in the middle of the screen: ' + names.join(' | '));
  }

  // 8 a card pulled down goes away
  await towerView();
  await tap(await onScreen('35')); await page.waitForTimeout(600);
  const card = await page.evaluate(() => { const r = document.getElementById('info').getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + 14 }; });
  await gesture([[card.x, card.y]], [[card.x, card.y + 220]], 10, 20);
  await page.waitForTimeout(500);
  ok('a short card pulled down goes away', !(await cardOpen()));
  // ...and a short pull springs back
  await tap(await onScreen('35')); await page.waitForTimeout(600);
  await gesture([[card.x, card.y]], [[card.x, card.y + 30]], 10, 40);
  await page.waitForTimeout(500);
  const after = await page.evaluate(() => { const i = document.getElementById('info'); return { open: !i.classList.contains('hidden'), tr: i.style.transform, top: Math.round(i.getBoundingClientRect().top) }; });
  ok('...a short slow pull leaves it where it was', after.open && !after.tr, JSON.stringify(after) + `, pulled from ${Math.round(card.y)} px`);
  // ...pulled up, it opens whole; the whole card pulled down goes back to short; a tap on its
  // words opens it whole
  const full = () => page.evaluate(() => { const i = document.getElementById('info'); return { open: !i.classList.contains('hidden'), full: i.classList.contains('full'), top: Math.round(i.getBoundingClientRect().top), photos: !!document.querySelector('#infoPhotos')?.getClientRects().length }; });
  const c2 = await page.evaluate(() => { const r = document.getElementById('info').getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + 14 }; });
  await gesture([[c2.x, c2.y]], [[c2.x, c2.y - 120]], 10, 20);
  await page.waitForTimeout(400);
  let f = await full();
  ok('a short card pulled up opens whole, its photographs in it', f.open && f.full && f.photos, JSON.stringify(f));
  const c3 = await page.evaluate(() => { const r = document.getElementById('info').getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + 14 }; });
  await gesture([[c3.x, c3.y]], [[c3.x, c3.y + 200]], 10, 20);
  await page.waitForTimeout(500);
  f = await full();
  ok('...the whole card pulled down goes back to short, and stays open', f.open && !f.full, JSON.stringify(f));
  const words = await page.evaluate(() => { const r = document.getElementById('infoDesc').getBoundingClientRect(); return [r.left + 30, r.top + r.height / 2]; });
  await tap(words); await page.waitForTimeout(400);
  f = await full();
  ok('...a tap on its words opens it whole', f.open && f.full, JSON.stringify(f));
  await page.evaluate(() => window.__app.ui.hideInfo()); await page.waitForTimeout(300);

  // 9 Back closes what is open, the last opened first, and leaves the page only when nothing is
  await towerView(); await page.waitForTimeout(200);
  await tap(await onScreen('35')); await page.waitForTimeout(600);
  ok('a card puts one entry of the page\'s in the history', (await hist()).state?.back === true);
  const count = await page.$('#infoActions .act-photos');
  if (count) { await count.tap(); await page.waitForTimeout(400); }
  ok('the photographs\' count opens the card whole', await page.evaluate(() => document.getElementById('info').classList.contains('full')));
  const photo = await page.$('#infoPhotos .ph-open');
  if (photo) {
    await photo.tap(); await page.waitForTimeout(400);
    ok('a photograph opens full screen over the card', await page.evaluate(() => document.body.classList.contains('lb-open')));
    await page.evaluate(() => history.back()); await page.waitForTimeout(500);
    ok('Back closes the photograph, and leaves the card', await page.evaluate(() => !document.body.classList.contains('lb-open')) && await cardOpen());
    ok('...and keeps an entry for the card', (await hist()).state?.back === true);
  } else ok('a photograph opens full screen over the card', false, 'no photograph on the card');
  await page.evaluate(() => history.back()); await page.waitForTimeout(500);
  ok('Back closes the card', !(await cardOpen()));
  ok('...and the page is still there, with nothing of its own left in the history', page.url().split('?')[0] === home.split('?')[0] && !(await hist()).state?.back, (await hist()).url);
  // the yearbook, then Back
  await page.evaluate(() => window.__app.yearbook.open()); await page.waitForTimeout(500);
  await page.evaluate(() => history.back()); await page.waitForTimeout(500);
  ok('Back closes the yearbook', await page.evaluate(() => !window.__app.yearbook.isOpen()));

  // 10 a card closed with its × leaves no entry behind
  await tap(await onScreen('35')); await page.waitForTimeout(600);
  const hOpen = await hist();
  await page.tap('#infoClose'); await page.waitForTimeout(500);
  const hShut = await hist();
  ok('the card\'s × takes its entry out of the history', hOpen.state?.back === true && !hShut.state?.back, JSON.stringify([hOpen.state, hShut.state]));

  // 11 the yearbook over a card: one entry, and Back closes the yearbook
  await tap(await onScreen('35')); await page.waitForTimeout(600);
  await page.evaluate(() => window.__app.yearbook.open()); await page.waitForTimeout(500);
  await page.evaluate(() => history.back()); await page.waitForTimeout(500);
  ok('the yearbook opened over a card: Back closes it, and nothing more is open', await page.evaluate(() => !window.__app.yearbook.isOpen()) && !(await cardOpen()) && !(await hist()).state?.back);

  // 12 a two-finger tap zooms out and opens no card (a finger on a building included)
  await towerView();
  s0 = await state();
  const t2 = await onScreen('35');
  await drawn();
  await touch('touchStart', [t2, [t2[0] + 90, t2[1] + 10]]); await page.waitForTimeout(80); await touch('touchEnd', []);
  await page.waitForTimeout(600);
  ok('a two-finger tap opens no card', !(await cardOpen()));
  await finishFly(); await frame(1);
  s1 = await state();
  ok('...and zooms out', s1.dist > s0.dist * 1.3, `${s0.dist.toFixed(0)} -> ${s1.dist.toFixed(0)} m`);

  console.log(logs.join('\n') || 'no errors');
  await browser.close();
  process.exit(out.some((l) => l.startsWith('FAIL')) ? 1 : 0);
})();
