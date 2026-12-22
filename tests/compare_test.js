// Run in a scratch folder. Use a single WebGL context for all checks.
const { chromium } = require('playwright');
const fs = require('fs'), path = require('path'), assert = require('node:assert/strict');
const root = path.resolve(__dirname, '..');
const types = { '.html': 'text/html', '.js': 'text/javascript', '.json': 'application/json', '.css': 'text/css', '.png': 'image/png', '.jpg': 'image/jpeg', '.svg': 'image/svg+xml' };
(async () => {
  const browser = await chromium.launch({ executablePath: process.env.CHROMIUM, args: ['--enable-unsafe-swiftshader'] });
  try {
    const page = await browser.newPage({ viewport: { width: 1100, height: 690 }, hasTouch: true });
    const errors = [];
    page.on('pageerror', e => errors.push(e.message));
    page.on('console', m => { if (m.type() === 'error') errors.push(m.text()); });
    await page.route('http://localhost:8123/**', route => {
      const u = new URL(route.request().url());
      const file = path.join(root, decodeURIComponent(u.pathname), u.pathname.endsWith('/') ? 'index.html' : '');
      if (!file.startsWith(root + path.sep) || !fs.existsSync(file)) return route.fulfill({ status: 404 });
      return route.fulfill({ body: fs.readFileSync(file), contentType: types[path.extname(file)] || 'application/octet-stream' });
    });
    page.setDefaultTimeout(240000);
    await page.goto('http://localhost:8123/gatech/?still=1&q=low');
    await page.waitForFunction(() => window.__stillDone);
    await page.waitForFunction(() => getComputedStyle(document.querySelector('#loading')).opacity === '0');
    assert.deepEqual(await page.evaluate(() => [window.__app.clock.year, window.__app.clock.playing]), [2026, false]);
    await page.screenshot({path:'home.png'});
    await page.click('#compareBtn');
    const comparison = page.locator('#comparison');
    await comparison.waitFor();
    await page.screenshot({path:'compare.png'});
    assert.equal(await page.evaluate(() => window.__app.clock.year), 2026);
    assert.ok(await page.evaluate(() => {
      const data = id => document.getElementById(id).getContext('2d').getImageData(350,250,400,200).data;
      const a = data('leftYear'), b = data('rightYear');
      return a.some((n,i) => Math.abs(n-b[i]) > 20);
    }));
    await page.keyboard.press('ArrowRight');
    assert.equal(await page.inputValue('#compareSplit'), '51');
    await page.selectOption('[aria-label="Left year"]', '1888');
    assert.equal(await page.evaluate(() => window.__app.clock.year), 2026);
    await page.keyboard.press('Escape');
    await comparison.waitFor({state:'hidden'});
    await page.waitForFunction(() => !window.__app.rest);
    for (const width of [320, 360, 375, 428, 768, 390]) {
      await page.setViewportSize({width,height:844});
      assert.ok(await page.evaluate(() => {
        const bar = document.getElementById('viewChips');
        const brand = document.querySelector('.brand').getBoundingClientRect();
        const places = document.getElementById('placesBtn').getBoundingClientRect();
        return bar.scrollWidth <= bar.clientWidth + 1 && (brand.bottom <= places.top || brand.right <= places.left);
      }), 'Controls overlap at ' + width);
    }
    await page.evaluate(() => window.__app.step());
    await page.tap('#viewsBtn');
    await page.screenshot({path:'phone-views.png'});
    await page.tap('[data-view="spire"]');
    assert.ok(await page.locator('[data-view="spire"].on').count());
    await page.tap('#sceneBtn');
    await page.tap('#gameScene');
    assert.equal(await page.evaluate(() => window.__app.state.toggles.gameday), true);
    await page.tap('#storiesBtn');
    await page.tap('#storiesPanel button:has-text("1918")');
    assert.equal(await page.evaluate(() => window.__app.clock.year), 1918);
    assert.deepEqual(errors, []);
    console.log('Comparison, keyboard, touch controls and historical jumps passed');
  } finally { await browser.close(); }
})().catch(e => { console.error(e); process.exitCode = 1; });
