// The menu (the drawer behind the three lines, top left) as a visitor uses it, at each size given
// (node menu_test.js [390x844,360x640,1280x800]): it slides in on a tap, focus goes into it, every
// row is 44 px or more and on one line, switches turn and are kept, More settings unfolds, the head
// stays while the body scrolls; it closes by the backdrop, Esc (focus back on the button) and the
// phone's Back; Tab stays inside; reduced motion: no slide. Screenshots: drive_<size>_*.png
const { chromium } = require('playwright');
const fs = require('fs'), pathm = require('path');
const ROOT = require('path').resolve(__dirname, '..');
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.json': 'application/json', '.css': 'text/css', '.png': 'image/png', '.jpg': 'image/jpeg', '.svg': 'image/svg+xml' };
const sizes = (process.argv[2] || '390x844,360x640,1280x800').split(',');
let fails = 0;
const ok = (name, v, extra = '') => { console.log((v ? 'ok   ' : 'FAIL ') + name + (extra ? '  ' + extra : '')); if (!v) fails++; };
(async () => {
  const browser = await chromium.launch();
  for (const s of sizes) {
    const [w, h] = s.split('x').map(Number);
    const phone = w < 800;
    console.log('--- ' + s);
    const ctx = await browser.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: 1, hasTouch: phone, isMobile: phone });
    const page = await ctx.newPage();
    await page.route('http://localhost:8123/**', (route) => {
      const u = new URL(route.request().url()); let f = pathm.join(ROOT, decodeURIComponent(u.pathname)); if (f.endsWith('/')) f += 'index.html';
      if (!fs.existsSync(f)) return route.fulfill({ status: 404, body: 'nf' });
      route.fulfill({ status: 200, body: fs.readFileSync(f), headers: { 'content-type': TYPES[pathm.extname(f)] || 'application/octet-stream' } });
    });
    page.on('pageerror', (e) => { console.log('pageerror: ' + e.message); fails++; });
    await page.goto('http://localhost:8123/gatech/?still=2&q=low&year=1950', { waitUntil: 'load' });
    await page.waitForFunction(() => window.__stillDone || window.__error, null, { timeout: 400000 });
    const open = () => page.evaluate(() => !document.getElementById('settings').classList.contains('hidden'));
    const drawn = () => page.evaluate(() => !!document.getElementById('settings').offsetParent || getComputedStyle(document.getElementById('settings')).display !== 'none');
    const tapOn = async (sel) => { const b = await page.locator(sel).boundingBox(); if (phone) await page.touchscreen.tap(b.x + b.width / 2, b.y + b.height / 2); else await page.mouse.click(b.x + b.width / 2, b.y + b.height / 2); };
    const hist0 = await page.evaluate(() => history.length);
    await page.screenshot({ path: `drive_${s}_0_closed.png`, timeout: 180000 });
    await tapOn('#settingsBtn');
    // mid-slide, then at rest
    await page.waitForTimeout(60);
    const midX = await page.evaluate(() => document.getElementById('settings').getBoundingClientRect().x);
    await page.waitForTimeout(500);
    ok('opens by a tap', await open());
    const st = await page.evaluate(() => { const m = document.getElementById('settings'), r = m.getBoundingClientRect(), a = document.activeElement;
      return { x: r.x, w: r.width, h: r.height, focus: a?.id, expanded: document.getElementById('settingsBtn').getAttribute('aria-expanded'), ring: a?.matches(':focus-visible'),
        scrim: getComputedStyle(document.getElementById('drawerScrim')).display, headTop: m.querySelector('.dr-head').getBoundingClientRect().top }; });
    ok('slid in from the left (mid-slide x<0 or already home)', midX <= 0 && st.x === 0, `mid ${midX.toFixed(0)} rest ${st.x}`);
    ok('focus went to the ×', st.focus === 'menuClose', `ring:${st.ring}`);
    ok('button says expanded, backdrop shown', st.expanded === 'true' && st.scrim === 'block');
    ok('leaves a strip of backdrop to tap', innerWidthOk(w, st.w), `${w - st.w}px`);
    // every control at least 44 px tall and inside the drawer
    const small = await page.evaluate(() => { const m = document.getElementById('settings');
      document.getElementById('menuMore').open = true;
      const out = [...m.querySelectorAll('.dr-item, label.row, summary, #menuClose')].filter((e) => e.offsetParent).map((e) => { const r = e.getBoundingClientRect(); return { n: e.id || e.textContent.trim().slice(0, 28), h: Math.round(r.height), over: r.right > m.getBoundingClientRect().right + 0.5 }; }).filter((e) => e.h < 44 || e.over);
      document.getElementById('menuMore').open = false; return out; });
    ok('every row 44 px or more, none wider than the drawer', small.length === 0, JSON.stringify(small));
    const wraps = await page.evaluate(() => [...document.querySelectorAll('#settings .dr-item b, #settings .row.check > span, #settings summary b')].filter((e) => e.offsetParent && !e.querySelector('small') && e.getBoundingClientRect().height > 26).map((e) => e.textContent.trim()));
    ok('labels on one line', wraps.length === 0, JSON.stringify(wraps));
    await page.screenshot({ path: `drive_${s}_1_open.png`, timeout: 180000 });
    // two settings: the city off, game day on (both data-keep), by a tap on their rows
    const before = await page.evaluate(() => ({ city: document.querySelector('[data-toggle="city"]').checked, game: document.querySelector('[data-toggle="gameday"]').checked, lab: document.getElementById('labelsChk').checked }));
    await page.locator('#settings label.row:has([data-toggle="city"])').scrollIntoViewIfNeeded();
    await tapOn('#settings label.row:has([data-toggle="city"])');
    await tapOn('#settings label.row:has([data-toggle="gameday"])');
    await tapOn('#settings label.row:has(#labelsChk)');
    await page.waitForTimeout(300);
    const after = await page.evaluate(() => ({ city: document.querySelector('[data-toggle="city"]').checked, game: document.querySelector('[data-toggle="gameday"]').checked, lab: document.getElementById('labelsChk').checked,
      sCity: sessionStorage.getItem(Object.keys(sessionStorage).find((k) => k.endsWith('toggle-city'))), sGame: sessionStorage.getItem(Object.keys(sessionStorage).find((k) => k.endsWith('toggle-gameday'))),
      appCity: window.__app.state?.toggles?.city, appGame: window.__app.state?.toggles?.gameday, appLab: window.__app.state?.labels, labBtn: document.getElementById('labelsBtn').getAttribute('aria-pressed'), still: !document.getElementById('settings').classList.contains('hidden') }));
    ok('the three switches turned', after.city === !before.city && after.game === !before.game && after.lab === !before.lab, JSON.stringify(after));
    ok('kept for the visit (sessionStorage)', after.sCity === (after.city ? '1' : '0') && after.sGame === (after.game ? '1' : '0'));
    ok('the app heard them', after.appCity === after.city && after.appGame === after.game && after.appLab === after.lab && after.labBtn === String(after.lab));
    ok('a switch leaves the menu open', after.still);
    // More settings opens by a tap
    await page.locator('#menuMore summary').scrollIntoViewIfNeeded();
    await tapOn('#menuMore summary'); await page.waitForTimeout(300);
    ok('More settings unfolds', await page.evaluate(() => document.getElementById('menuMore').open && !!document.getElementById('qualitySel').offsetParent && !!document.getElementById('reverseWheel').offsetParent));
    await page.locator('#settings label.row:has(#reverseWheel)').scrollIntoViewIfNeeded();
    await tapOn('#settings label.row:has(#reverseWheel)'); await page.waitForTimeout(200);
    ok('reverse scroll stored', await page.evaluate(() => localStorage.getItem('reverse-wheel') === '1' && window.__app.reverseWheel === true));
    await tapOn('#settings label.row:has(#reverseWheel)');
    await page.evaluate(() => { document.querySelector('#settings .dr-body').scrollTop = 1e5; });
    await page.waitForTimeout(300);
    await page.screenshot({ path: `drive_${s}_2_more.png`, timeout: 180000 });
    ok('the head stays while the body scrolls', await page.evaluate(() => document.getElementById('menuClose').getBoundingClientRect().top >= 0 && document.querySelector('#settings .dr-body').scrollTop > 0));
    // closes by the backdrop
    if (phone) await page.touchscreen.tap(w - 12, h / 2); else await page.mouse.click(w - 200, h / 2);
    const hidNow = !(await open()); const stillDrawn = await page.evaluate(() => getComputedStyle(document.getElementById('settings')).display !== 'none');
    await page.waitForTimeout(500);
    ok('the backdrop closes it', hidNow, `sliding out: ${stillDrawn}`);
    ok('gone after the slide', await page.evaluate(() => getComputedStyle(document.getElementById('settings')).display === 'none' && getComputedStyle(document.getElementById('drawerScrim')).display === 'none' && document.activeElement === document.body));
    // reopened at the top; settings as left
    await tapOn('#settingsBtn'); await page.waitForTimeout(500);
    ok('reopens at its top, switches as left', await page.evaluate((a) => document.querySelector('#settings .dr-body').scrollTop === 0 && document.querySelector('[data-toggle="city"]').checked === a.city && document.querySelector('[data-toggle="gameday"]').checked === a.game, after));
    // Tab stays inside
    await page.keyboard.press('Shift+Tab');
    const f1 = await page.evaluate(() => document.getElementById('settings').contains(document.activeElement) && document.activeElement.id !== 'menuClose');
    await page.keyboard.press('Tab');
    ok('Tab goes round inside the menu', f1 && await page.evaluate(() => document.activeElement.id === 'menuClose'));
    // a map key does nothing under the menu
    await page.keyboard.press('KeyL');
    ok('the map’s keys rest under the menu', await page.evaluate((a) => window.__app.state.labels === a.lab, after));
    await page.keyboard.press('Escape'); await page.waitForTimeout(500);
    ok('Esc closes it, focus back on the button', !(await open()) && await page.evaluate(() => document.activeElement.id === 'settingsBtn'));
    // Back
    await page.evaluate(() => document.activeElement.blur());
    await tapOn('#settingsBtn'); await page.waitForTimeout(600);
    ok('open again', await open());
    await page.goBack().catch(() => {}); await page.waitForTimeout(800);
    ok('Back closes it, the page stays', !(await open()) && page.url().includes('/gatech/') && await page.evaluate(() => !!window.__app));
    // an item does its thing and puts the menu away
    await tapOn('#settingsBtn'); await page.waitForTimeout(500);
    await page.locator('#helpBtn2').scrollIntoViewIfNeeded(); await page.waitForTimeout(200);
    await tapOn('#helpBtn2'); await page.waitForTimeout(500);
    ok('"How to move around" opens help and closes the menu', !(await open()) && await page.evaluate(() => !document.getElementById('help').classList.contains('hidden')));
    await page.keyboard.press('Escape'); await page.waitForTimeout(300);
    // put the switches back
    await page.evaluate(() => { for (const q of ['[data-toggle="city"]', '[data-toggle="gameday"]', '#labelsChk']) document.querySelector(q).click(); });
    await page.waitForTimeout(300);
    await page.screenshot({ path: `drive_${s}_3_after.png`, timeout: 180000 });
    // a reload keeps the kept ones
    await page.evaluate(() => document.querySelector('[data-toggle="gameday"]').click());
    await page.reload({ waitUntil: 'load' });
    await page.waitForFunction(() => window.__stillDone || window.__error, null, { timeout: 400000 });
    ok('game day still on after a reload', await page.evaluate(() => document.querySelector('[data-toggle="gameday"]').checked === true));
    // reduced motion: no slide, gone at once
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await tapOn('#settingsBtn'); await page.waitForTimeout(200);
    const rm1 = await page.evaluate(() => document.getElementById('settings').getBoundingClientRect().x === 0 && getComputedStyle(document.getElementById('settings')).animationName === 'none');
    await page.keyboard.press('Escape');
    const rm2 = await page.evaluate(() => getComputedStyle(document.getElementById('settings')).display === 'none');
    ok('reduced motion: no slide in, none out', rm1 && rm2);
    await ctx.close();
  }
  await browser.close();
  console.log(fails ? `${fails} FAILED` : 'all ok');
  process.exit(fails ? 1 : 0);
})();
function innerWidthOk(w, mw) { return w - mw >= 43; }
