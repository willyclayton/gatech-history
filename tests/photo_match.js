// The model against a photograph: the two halves the Python tool (tools/photofit.py) cannot do.
//
//   node photo_match.js heights <fit.json>             fill in each control point's height (y) from the model
//   node photo_match.js render  <fit.json> <out.png>   render the model through the fitted camera, at the photograph's size
//   node photo_match.js rings   <fit.json> <out.json>  the outlines, ground and tops of the buildings standing in the year (for photofit.py overlay)
//
// A fit file (evidence/<precinct>/fits/<id>.json) holds the photograph's size, its year, the control
// points ({ px: [u, v], xz: [x, z], on: 'ground' | 'roof' (eave) | 'top' (ridge) | <metres above the ground>, what }) and,
// once photofit.py has solved it, the camera (K, R, C). `heights` reads the ground and the eaves off
// the model itself, so that the fit and the render share one terrain; `render` hides the page's
// controls and draws the scene with the camera's own projection (roll and an off-centre principal
// point included: OrbitControls cannot hold either).
const { chromium } = require('playwright');
const fs = require('fs'), pathm = require('path');
const ROOT = pathm.resolve(__dirname, '..');
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.json': 'application/json', '.css': 'text/css', '.png': 'image/png', '.jpg': 'image/jpeg', '.svg': 'image/svg+xml' };
async function open(year, w, h) {
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: w, height: h } });
  await page.route('http://localhost:8123/**', (route) => {
    const u = new URL(route.request().url());
    let f = pathm.join(ROOT, decodeURIComponent(u.pathname));
    if (f.endsWith('/')) f += 'index.html';
    if (!fs.existsSync(f)) return route.fulfill({ status: 404, body: 'not found' });
    route.fulfill({ status: 200, body: fs.readFileSync(f), headers: { 'content-type': TYPES[pathm.extname(f)] || 'application/octet-stream' } });
  });
  page.on('pageerror', (e) => console.log('pageerror: ' + e.message));
  await page.goto(`http://localhost:8123/gatech/?still=2&year=${year}&q=high`, { waitUntil: 'load' });
  await page.waitForFunction(() => window.__stillDone || window.__error, null, { timeout: 240000 });
  return { browser, page };
}
(async () => {
  const [,, cmd, fitPath, out] = process.argv;
  const fit = JSON.parse(fs.readFileSync(fitPath));
  const year = fit.model_year ?? fit.year;
  if (cmd === 'heights') {
    const { browser, page } = await open(year, 800, 600);
    const ys = await page.evaluate(async ({ pts, year }) => {
      const app = window.__app;
      const THREE = await import('three');
      const ray = new THREE.Raycaster(); const down = new THREE.Vector3(0, -1, 0);
      const standing = (r) => r && r.built <= year && year < r.gone;
      return pts.map((p) => {
        const [x, z] = p.xz;
        const g = app.terrain.heightAt(x, z);
        if (p.on === 'ground' || p.on === undefined) return { y: g, g };
        if (typeof p.on === 'number') return { y: g + p.on, g };
        // 'roof': the eave at this corner = the lowest roof the model has within 1.5 m of it
        let eave = Infinity, top = -Infinity, name = '';
        for (let i = -1; i <= 1; i++) for (let j = -1; j <= 1; j++) {
          ray.set(new THREE.Vector3(x + i * 1.5, 400, z + j * 1.5), down);
          for (const h of ray.intersectObject(app.bmesh, false)) {
            const r = app.records[app.triRec[h.faceIndex]];
            if (!standing(r)) continue;
            if (h.point.y > g + 2.5) { eave = Math.min(eave, h.point.y); top = Math.max(top, h.point.y); name = r.name || r.id; }
            break;
          }
        }
        return Number.isFinite(eave) ? { y: p.on === 'top' ? top : eave, g, top, name } : { y: g, g, miss: true };
      });
    }, { pts: fit.points, year });
    fit.points.forEach((p, i) => { p.y = Math.round(ys[i].y * 100) / 100; p.ground = Math.round(ys[i].g * 100) / 100; if (ys[i].name) p.model = ys[i].name; if (ys[i].miss) p.miss = true; else delete p.miss; });
    fs.writeFileSync(fitPath, JSON.stringify(fit, null, 1));
    console.log(fit.points.map((p) => `${p.what}: y ${p.y}${p.miss ? '  (no roof found: ground used)' : ''}`).join('\n'));
    await browser.close();
  } else if (cmd === 'render') {
    const cam = fit.camera;
    if (!cam) throw new Error('no camera in the fit: run tools/photofit.py fit first');
    const [w0, h0] = fit.size, k = Math.min(1, 1600 / Math.max(w0, h0)), w = Math.round(w0 * k), h = Math.round(h0 * k);
    const { browser, page } = await open(year, w, h);
    await page.addStyleTag({ content: 'body > *:not(#app) { opacity: 0 !important; pointer-events: none !important; }' });
    await page.evaluate(async ({ cam, w0, h0, hour }) => {
      const app = window.__app; const THREE = await import('three');
      const C = new THREE.Vector3(...cam.C);
      // a first frame through the orbit camera at the same place, so that shadows and detail follow
      const fwd = new THREE.Vector3(cam.R[2][0], cam.R[2][1], cam.R[2][2]);
      const t = (app.terrain.heightAt(C.x, C.z) - C.y) / Math.min(-0.05, fwd.y);
      app.state.labels = false;
      if (hour !== undefined && app.setHour) app.setHour(hour);
      app.camera.position.copy(C); app.controls.target.copy(C).addScaledVector(fwd, Math.min(t, 3000)); app.controls.update();
      app.step();
      // then the photograph's own camera: world -> camera is R (x right, y down, z forward)
      const R = cam.R, m = new THREE.Matrix4().set(
        R[0][0], -R[1][0], -R[2][0], C.x,
        R[0][1], -R[1][1], -R[2][1], C.y,
        R[0][2], -R[1][2], -R[2][2], C.z,
        0, 0, 0, 1);
      const c = app.camera; c.matrixAutoUpdate = false; c.matrixWorldAutoUpdate = false;
      c.matrix.copy(m); c.matrixWorld.copy(m); c.matrixWorldInverse.copy(m).invert();
      m.decompose(c.position, c.quaternion, c.scale);
      const n = 2, f = 9000, [fx, fy, cx, cy] = [cam.fx, cam.fy ?? cam.fx, cam.cx, cam.cy];
      c.projectionMatrix.set(
        2 * fx / w0, 0, 1 - 2 * cx / w0, 0,
        0, 2 * fy / h0, 2 * cy / h0 - 1, 0,
        0, 0, -(f + n) / (f - n), -2 * f * n / (f - n),
        0, 0, -1, 0);
      c.projectionMatrixInverse.copy(c.projectionMatrix).invert();
      app.renderer.render(app.scene, c);
    }, { cam, w0, h0, hour: fit.hour });
    await page.waitForTimeout(200);
    await page.locator('canvas').first().screenshot({ path: out, timeout: 150000 });
    console.log('wrote', out, w, h);
    await browser.close();
  } else if (cmd === 'rings') {
    // every building standing in the year inside the bounds (default: 500 m round the control points):
    // its outline, the ground under it and its top, for photofit.py overlay and refine
    const { browser, page } = await open(year, 800, 600);
    const xs = fit.points.map((p) => p.xz[0]), zs = fit.points.map((p) => p.xz[1]);
    const b = fit.bounds || [Math.min(...xs) - 300, Math.min(...zs) - 300, Math.max(...xs) + 300, Math.max(...zs) + 300];
    const recs = await page.evaluate(({ b, year }) => {
      const app = window.__app, out = [];
      for (const r of app.records) {
        if (!(r.built <= year && year < r.gone) || r.hidden || r.cx < b[0] || r.cx > b[2] || r.cz < b[1] || r.cz > b[3]) continue;
        out.push({ id: r.id, name: r.name || '', built: r.built, gone: r.gone < 9999 ? r.gone : null, lost: !!r.lost, undated: !!r.undated,
          base: +(r.base ?? app.terrain.heightAt(r.cx, r.cz)).toFixed(2), h: +r.h.toFixed(2), minH: +(r.minH || 0).toFixed(2), roof: r.roof || '',
          ring: r.polys[0][0].map(([x, z]) => [+x.toFixed(2), +z.toFixed(2)]) });
      }
      return out;
    }, { b, year });
    fs.writeFileSync(out, JSON.stringify({ year, bounds: b, records: recs }));
    console.log('wrote', out, recs.length, 'records');
    await browser.close();
  } else { console.log('usage: photo_match.js heights|render|rings <fit.json> [out]'); process.exit(1); }
})().catch((e) => { console.error(e); process.exit(1); });
