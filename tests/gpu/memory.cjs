// Does the page still fit a phone? The highest memory of the page's and the graphics process while it loads, in Safari's engine as an iPhone 13
// (guidebook 8.21). The JavaScript heap after the load says nothing about it: that test passed on the day the site closed on an iPhone.
// Needs what safari.cjs needs (README). node memory.cjs [address] [seconds at most, 90]; `PARTS=1`: what macOS counts it as. Exit 1 over budget.
// This Mac's figures, not a phone's: they hold the page to what a version known to open on one took (1,116 to 1,370 and 840 MB).
const { webkit, devices } = require('playwright-core'), { execSync } = require('child_process');
const url = process.argv[2] || 'http://127.0.0.1:8461/gatech/?tutorial=0&auto=0', most = +process.argv[3] || 90, BUDGET = { web: 1100, gpu: 950 };
const list = () => execSync('ps -axo pid,command').toString().split('\n').filter((l) => /com\.apple\.WebKit\.(WebContent|GPU)/.test(l) && !/ \/System\//.test(l)).map((l) => ({ pid: +l.trim().split(/\s+/)[0], k: /GPU/.test(l) ? 'gpu' : 'web' }));
const look = (pid) => { try { return execSync(`footprint -p ${pid} 2>/dev/null`).toString(); } catch { return ''; } };
const mb = (o) => { const m = o.match(/Footprint: ([\d.]+) (KB|MB|GB)/); return m ? m[1] * { KB: 0.001, MB: 1, GB: 1000 }[m[2]] : 0; };
(async () => {
  const before = new Set(list().map((q) => q.pid)), b = await webkit.launch({ headless: true }), p = await (await b.newContext({ ...devices['iPhone 13'] })).newPage();
  const peak = { web: 0, gpu: 0, both: 0 }, row = [], t0 = Date.now(), s = () => (Date.now() - t0) / 1000; let ready = 0, bad = '';
  p.on('crash', () => { bad = 'CLOSED at ' + s().toFixed(0) + ' s'; }); p.on('pageerror', (e) => console.log('error', e.message)); p.goto(url).catch(() => {});
  while (!bad && s() < most && !(ready && s() > ready + 12)) {
    await new Promise((r) => setTimeout(r, 600)); const f = { web: 0, gpu: 0 };
    for (const q of list()) if (!before.has(q.pid)) f[q.k] += mb(look(q.pid));
    peak.web = Math.max(peak.web, f.web); peak.gpu = Math.max(peak.gpu, f.gpu); peak.both = Math.max(peak.both, f.web + f.gpu); row.push(`${s().toFixed(0)} s ${f.web.toFixed(0)}+${f.gpu.toFixed(0)}`);
    if (!ready && await Promise.race([p.evaluate(() => !!window.__ready).catch(() => false), new Promise((r) => setTimeout(() => r(false), 200))])) ready = s();
  }
  if (process.env.PARTS) for (const q of list()) if (!before.has(q.pid)) console.log(q.k, look(q.pid).split('\n').slice(4, 14).join('\n'));
  console.log(row.filter((_, i) => i % 3 === 0).join(' | ')); const over = bad || (!peak.web || !peak.gpu ? 'NOTHING MEASURED' : '') || (!ready && 'NOT READY') || (peak.web > BUDGET.web || peak.gpu > BUDGET.gpu ? 'OVER BUDGET' : '');
  console.log(`ready ${ready.toFixed(0)} s; highest: page ${peak.web.toFixed(0)} of ${BUDGET.web} MB, graphics ${peak.gpu.toFixed(0)} of ${BUDGET.gpu} MB, together ${peak.both.toFixed(0)}. ${over || 'fits'}`);
  await b.close(); process.exit(over ? 1 : 0);
})();
