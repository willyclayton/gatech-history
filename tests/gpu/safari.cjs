// The site in Safari's engine, as an iPhone 13, with the graphics memory it asks for counted call by call. A stand-in, not a phone:
// this computer's graphics, no heat, no iOS memory limit (The Flats lost the picture at about 440 MB, and is held to 180).
// Needs playwright-core 1.53 with its webkit in a scratch folder (tests/gpu/README.md). node safari.cjs [address] ["&stills=0"]
const { webkit, devices } = require('playwright-core');
const url = (process.argv[2] || 'http://127.0.0.1:8461/gatech/') + '?tutorial=0&auto=0&year=2026' + (process.argv[3] || '');
const COUNT = () => {
  const G = window.__gm = { tex: 0, buf: 0, rb: 0, peak: 0, lost: 0 }, P = WebGL2RenderingContext.prototype, T = new WeakMap(), B = new WeakMap(), R = new WeakMap(), bound = {}; let unit = 0;
  const note = () => { G.peak = Math.max(G.peak, G.tex + G.buf + G.rb); };
  const wrap = (n, f) => { const o = P[n]; P[n] = function (...a) { const r = o.apply(this, a); try { f.call(this, a, r); } catch (e) { G.err = n + ' ' + e; } return r; }; };
  const bpp = (f) => ({ 0x881A: 8, 0x8814: 16, 0x8C3A: 4, 0x8229: 1, 0x822B: 2, 0x822D: 2, 0x822F: 4, 0x81A5: 2, 0x81A6: 4, 0x8CAC: 4, 0x88F0: 4, 0x8CAD: 8, 0x822E: 4, 0x8230: 8, 0x8C41: 4, 0x8C43: 4 }[f] || 4);
  const set = (M, o, k, v, add) => { if (!o) return; const m = M.get(o) || {}; G[k] += v - (add ? 0 : m.v || 0); m.v = v + (add ? m.v || 0 : 0); M.set(o, m); note(); };
  wrap('activeTexture', (a) => { unit = a[0]; }); wrap('bindTexture', (a) => { bound[unit + ':' + a[0]] = a[1]; });
  const cur = (t) => bound[unit + ':' + (t >= 0x8515 && t <= 0x851A ? 0x8513 : t)];
  const lv = (o) => (o && (T.get(o) || (T.set(o, { l: {}, v: 0 }), T.get(o))));
  const level = (o, key, v) => { const m = lv(o); if (!m) return; m.l ||= {}; G.tex += v - (m.l[key] || 0); m.v += v - (m.l[key] || 0); m.l[key] = v; note(); };
  const ALL = new Set(), name = (o, d) => { if (o) { const m = lv(o); m.d = d; ALL.add(new WeakRef(o)); } };   // (what each large one is)
  G.list = () => { const c = {}; for (const w of ALL) { const o = w.deref(), m = o && (T.get(o) || R.get(o)); if (m && m.v > 1.5e6) { const k = (m.d || '?') + ' ' + (m.v / 1e6).toFixed(1); c[k] = (c[k] || 0) + 1; } } return Object.entries(c).sort((a, b) => b[0].split(' ').pop() * b[1] - a[0].split(' ').pop() * a[1]).slice(0, 26).map(([k, n]) => `${n} x ${k}`).join('\n   '); };
  wrap('texStorage2D', (a) => { const [t, n, f, w, h] = a; name(cur(t), `${w}x${h} levels ${n} format ${f.toString(16)}`); let v = 0; for (let i = 0; i < n; i++) v += Math.max(1, w >> i) * Math.max(1, h >> i) * bpp(f); level(cur(t), 's', v * (t === 0x8513 ? 6 : 1)); });
  wrap('texStorage3D', (a) => { const [t, n, f, w, h, d] = a; name(cur(t), `${w}x${h}x${d} format ${f.toString(16)}`); let v = 0; for (let i = 0; i < n; i++) v += Math.max(1, w >> i) * Math.max(1, h >> i) * d * bpp(f); level(cur(t), 's', v); });
  wrap('texImage2D', (a) => { let w, h; if (a.length >= 8) { w = a[3]; h = a[4]; } else { const s = a[5]; w = s.videoWidth || s.naturalWidth || s.width; h = s.videoHeight || s.naturalHeight || s.height; } level(cur(a[0]), a[0] + ':' + a[1], w * h * bpp(a[2])); });
  wrap('compressedTexImage2D', (a) => level(cur(a[0]), a[0] + ':' + a[1], a[6]?.byteLength || 0));
  wrap('generateMipmap', (a) => { const m = lv(cur(a[0])); if (m && !m.l.s && !m.l.m) level(cur(a[0]), 'm', m.v / 3); });
  wrap('deleteTexture', (a) => { const m = T.get(a[0]); if (m) { G.tex -= m.v; T.delete(a[0]); } });
  let rb = null; wrap('bindRenderbuffer', (a) => { rb = a[1]; }); wrap('renderbufferStorage', (a) => set(R, rb, 'rb', a[2] * a[3] * bpp(a[1]))); wrap('renderbufferStorageMultisample', (a) => { ALL.add(new WeakRef(rb)); set(R, rb, 'rb', Math.max(1, a[1]) * a[3] * a[4] * bpp(a[2])); R.get(rb).d = `buffer ${a[3]}x${a[4]} samples ${a[1]} format ${a[2].toString(16)}`; });
  wrap('deleteRenderbuffer', (a) => { const m = R.get(a[0]); if (m) { G.rb -= m.v; R.delete(a[0]); } });
  const bb = {}; let vao = null; const el = new WeakMap(); wrap('bindVertexArray', (a) => { vao = a[0]; }); wrap('bindBuffer', (a) => { if (a[0] === 0x8893 && vao) el.set(vao, a[1]); else bb[a[0]] = a[1]; });
  wrap('bufferData', (a) => { const o = a[0] === 0x8893 && vao ? el.get(vao) : bb[a[0]]; set(B, o, 'buf', typeof a[1] === 'number' ? a[1] : a[4] ? a[4] * a[1].BYTES_PER_ELEMENT : a[1]?.byteLength || 0); });
  wrap('deleteBuffer', (a) => { const m = B.get(a[0]); if (m) { G.buf -= m.v; B.delete(a[0]); } });
  addEventListener('webglcontextlost', () => { G.lost++; }, true);
};
(async () => {
  const b = await webkit.launch({ headless: false }), ctx = await b.newContext({ ...devices['iPhone 13'] }), p = await ctx.newPage(), logs = [];
  p.on('pageerror', (e) => logs.push('ERROR ' + e.message)); p.on('console', (m) => { if (m.type() === 'error') logs.push(m.text().slice(0, 200)); });
  await p.addInitScript(COUNT);
  const mb = async (n) => { const g = await p.evaluate(() => window.__gm), f = (v) => (v / 1e6).toFixed(0).padStart(4); console.log(n.padEnd(22), 'MB: textures', f(g.tex), 'buffers', f(g.buf), 'render', f(g.rb), '= ', f(g.tex + g.buf + g.rb), '| highest', f(g.peak), g.lost ? 'LOST' : '', g.err || ''); };
  try {
    const t0 = Date.now(); await p.goto(url); await p.waitForFunction(() => window.__app?.renderer?.info.render.frame > 0, null, { timeout: 120000 });
    console.log('first picture', Date.now() - t0, 'ms;', await p.evaluate(() => { const g = __app.renderer.getContext(), e = g.getExtension('WEBGL_debug_renderer_info'); return e ? g.getParameter(e.UNMASKED_RENDERER_WEBGL) : ''; }));
    await mb('first picture'); await p.waitForTimeout(9000); await mb('settled'); if (process.env.LIST) console.log('   ' + await p.evaluate(() => __gm.list()));
    const run = (turn) => p.evaluate((turn) => new Promise((res) => { const a = __app, c = a.camera, t = a.controls.target, P = c.position.clone(), g = []; let l = 0; const s = performance.now(); const f = (n) => { if (l) g.push(n - l); l = n; if (turn) { const k = (n - s) / 4000, x = P.x - t.x, z = P.z - t.z; c.position.set(t.x + x * Math.cos(k) - z * Math.sin(k), P.y, t.z + x * Math.sin(k) + z * Math.cos(k)); } if (n - s < 5000) requestAnimationFrame(f); else { g.sort((x, y) => x - y); res(`${g[g.length >> 1].toFixed(1)} ms, worst twentieth ${g[Math.floor(g.length * 0.95)].toFixed(1)}, keeping ${a.keeping}`); } }; requestAnimationFrame(f); }), turn);
    console.log('at rest ', await run(false)); console.log('turning ', await run(true)); await mb('after turning');
    await p.screenshot({ path: 'safari.png' });
    for (const y of [1925, 1960, 1996, 2026]) { await p.evaluate((y) => __app.clock.set(y), y); await p.waitForTimeout(1800); } await mb('after four years'); if (process.env.LIST) console.log('   ' + await p.evaluate(() => __gm.list()));
    console.log([...new Set(logs)].slice(0, 6).join('\n') || 'no errors');
  } finally { await b.close(); }
})();
