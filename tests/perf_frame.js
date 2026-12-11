// Frame times in the six fixed views (?bench; shared/app/fps.js, docs/rendering-plan.md): as a
// phone (an iPhone 13's screen, `medium`) and as a desktop (1440 x 900, `high`). This machine has
// no graphics card, so its times only compare one build with another; triangles and draw calls
// are the same on any device. A screenshot of each view goes to the current folder.
// usage: node perf_frame.js [phone|desktop|both] [parts]   (parts: ?bench=parts, what each part costs)
const { chromium, devices } = require('playwright');
const fs = require('fs'), pathm = require('path');
const ROOT = pathm.resolve(__dirname, '..');
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.json': 'application/json', '.css': 'text/css', '.png': 'image/png', '.jpg': 'image/jpeg', '.svg': 'image/svg+xml' };
(async () => {
  const which = process.argv[2] || 'both';
  const browser = await chromium.launch();
  for (const kind of ['phone', 'desktop']) {
    if (which !== 'both' && which !== kind) continue;
    const ctx = await browser.newContext(kind === 'phone' ? { ...devices['iPhone 13'] } : { viewport: { width: 1440, height: 900 } });
    const page = await ctx.newPage();
    await page.route('http://localhost:8123/**', (route) => {
      let f = pathm.join(ROOT, decodeURIComponent(new URL(route.request().url()).pathname));
      if (f.endsWith('/')) f += 'index.html';
      if (!fs.existsSync(f)) return route.fulfill({ status: 404, body: 'not found' });
      route.fulfill({ status: 200, body: fs.readFileSync(f), headers: { 'content-type': TYPES[pathm.extname(f)] || 'application/octet-stream' } });
    });
    const logs = [];
    page.on('pageerror', (e) => logs.push('pageerror: ' + e.message));
    await page.exposeFunction('__benchShot', async (i) => { await page.screenshot({ path: `bench_${kind}_${i}.png`, timeout: 150000 }).catch((e) => logs.push('shot: ' + e.message)); });
    await page.goto('http://localhost:8123/gatech/?bench' + (process.argv[3] ? '=' + process.argv[3] : ''), { waitUntil: 'load' });
    await page.waitForFunction(() => window.__benchDone || window.__error, null, { timeout: 1500000 });
    const r = await page.evaluate(() => window.__bench);
    console.log(`--- ${kind}\n${r ? r.text : 'no result'}\n${logs.join('\n') || 'no errors'}`);
    await ctx.close();
  }
  await browser.close();
})();
