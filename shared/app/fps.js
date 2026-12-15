// How smoothly the page runs, measured on the device itself (docs/rendering-plan.md, step 0).
//
//   ?fps=1    a small read-out at the top of the map: the time a frame takes (the median of the
//             last two seconds and the worst tenth), the triangles and draw calls of the last
//             frame, and how far the page has lightened itself (main.js: govern).
//   ?bench    the site's fixed views (config.bench) one after another: each settles for three
//             seconds and is measured for five; then a table to copy. ?bench=3 measures only the
//             third. While it runs the page does not lighten itself, so two runs compare.
//   ?bench=foot   the same as ?bench=parts, on foot alone
//   ?bench=parts  what each part of the picture costs: two views timed whole and with one part
//             left out at a time (the site's benchParts).
//
// Frame times are the gaps between the browser's animation frames, which is what a visitor sees:
// a frame the page or the graphics card cannot finish in time shows as a longer gap. A screen
// that refreshes 60 times a second never shows less than 16.7 ms.
import * as THREE from 'three';

const wait = (ms) => new Promise((r) => setTimeout(r, ms));
const frame = () => new Promise((r) => requestAnimationFrame(r));
const pct = (sorted, p) => sorted[Math.min(sorted.length - 1, Math.floor(sorted.length * p))];
function stats(gaps) {
  const s = [...gaps].sort((a, b) => a - b);
  return { n: s.length, median: pct(s, 0.5), worst: pct(s, 0.9) };
}
const ms = (v) => (v >= 100 ? v.toFixed(0) : v.toFixed(1));
const big = (n) => (n >= 1e6 ? (n / 1e6).toFixed(2) + ' M' : n >= 1e3 ? Math.round(n / 1e3) + ' k' : String(n));

function box(css) {
  const el = document.createElement('div');
  el.style.cssText = 'position:fixed;z-index:9999;font:12px/1.45 ui-monospace,Menlo,Consolas,monospace;color:#fff;background:rgba(10,14,20,.86);border-radius:8px;' + css;
  document.body.appendChild(el);
  return el;
}

// gaps between frames for `time` ms (at least `least` frames, at most `most` ms), with the
// triangles and draw calls of each frame
async function record(app, time, least = 10, most = 40000) {
  const gaps = [], tris = [], calls = [];
  const t0 = performance.now();
  let last = await frame();
  for (;;) {
    const now = await frame();
    gaps.push(now - last); last = now;
    tris.push(app.renderer.info.render.triangles); calls.push(app.renderer.info.render.calls);
    const el = now - t0;
    if ((el >= time && gaps.length >= least) || el >= most) break;
  }
  const mid = (a) => pct([...a].sort((x, y) => x - y), 0.5);
  return { ...stats(gaps), triangles: mid(tris), calls: mid(calls) };
}

function setView(app, v) {
  app.benchView?.(v);   // (the site's own: its year, nothing playing)
  app.setTime(v.t ?? 15.5);
  if (v.walk) {
    const [x, z, yaw] = v.walk;
    app.walkFrom(new THREE.Vector3(x, 0, z), yaw);
    return;
  }
  if (app.state.mode !== 'orbit') app.setMode('orbit');
  app.cancelFly?.();
  app.camera.position.set(...v.pos); app.controls.target.set(...v.target); app.controls.update();
}

function device(app) {
  const gl = app.renderer.getContext();
  let gpu = '';
  try { const e = gl.getExtension('WEBGL_debug_renderer_info'); if (e) gpu = gl.getParameter(e.UNMASKED_RENDERER_WEBGL); } catch (e) { /* not told */ }
  const c = app.renderer.domElement;
  return `${innerWidth}x${innerHeight} at ${devicePixelRatio}x, drawn ${c.width}x${c.height} · quality ${app.quality}${gpu ? ' · ' + gpu : ''}`;
}

// the table at the end, with Copy and Close
function report(text, data) {
  const panel = box('left:50%;top:50%;transform:translate(-50%,-50%);padding:14px 16px;width:min(94vw,760px);max-height:86vh;overflow:auto');
  const pre = document.createElement('pre');
  pre.textContent = text; pre.style.cssText = 'margin:0 0 12px;white-space:pre-wrap;word-break:break-word;font:inherit;user-select:text;-webkit-user-select:text';
  const btn = (label, fn) => { const b = document.createElement('button'); b.textContent = label; b.style.cssText = 'font:600 14px system-ui,sans-serif;padding:10px 16px;margin-right:8px;border-radius:8px;border:0;background:#b3a369;color:#111;min-height:40px'; b.onclick = fn; panel.appendChild(b); return b; };
  panel.appendChild(pre);
  const copy = btn('Copy', async () => {
    try { await navigator.clipboard.writeText(text); copy.textContent = 'Copied'; }
    catch (e) { const r = document.createRange(); r.selectNodeContents(pre); const s = getSelection(); s.removeAllRanges(); s.addRange(r); copy.textContent = 'Selected: copy it'; }
  });
  btn('Close', () => panel.remove());
  window.__bench = { ...data, text }; window.__benchDone = true;
}
const head = (app, what) => [`Georgia Tech, ${what} · ${new Date().toISOString().slice(0, 16).replace('T', ' ')} UTC`, device(app), navigator.userAgent, ''];

// ?bench=parts: what each part of the picture costs on this device. In two views (the first of
// the site's list and its first on foot) the frame is timed whole, then with one part left out
// at a time (the site's benchParts: shadows, trees, cars...), the whole frame timed afresh before
// each. What a part "saves" is that whole frame's time less the time without it; the parts overlap (shadows are
// cast by trees), so the savings do not add up to the frame.
// ?bench=foot: the view on foot alone, on a phone still cool (half the time; a phone slows as it warms).
async function parts(app, footOnly = false) {
  const all = app.cfg.bench || [], list = app.benchParts?.() || [];
  const views = (footOnly ? [all.find((v) => v.walk)] : [all[0], all.find((v) => v.walk)]).filter(Boolean);
  const el = box('left:50%;top:64px;transform:translateX(-50%);padding:8px 12px;max-width:92vw;pointer-events:none;text-align:center');
  const lines = [], rows = [];
  await wait(1500);
  for (const v of views) {
    setView(app, v);
    el.textContent = `${v.name}: settling …`;
    await wait(3000);
    // (the frame whole is timed again before each part: a phone warms up and slows down over the
    // two minutes, and against one first figure every later part seemed to cost nothing)
    const first = await record(app, 3000, 8, 30000);
    const at = lines.length; lines.push('');
    let last = first;
    for (const p of list) {
      el.textContent = `${v.name}: without ${p.name} …`;
      const whole = await record(app, 2000, 6, 20000);
      p.set(true);
      await wait(1200);
      const r = await record(app, 2000, 6, 20000);
      p.set(false);
      await wait(800);
      last = whole;
      rows.push({ view: v.name, part: p.name, ...r, whole: whole.median, saves: whole.median - r.median });
      lines.push(`  without ${p.name.padEnd(24)} ${ms(r.median).padStart(5)} ms of ${ms(whole.median).padStart(5)} · saves ${ms(whole.median - r.median).padStart(6)} · ${big(r.triangles)} triangles · ${r.calls} calls`);
    }
    lines[at] = `${v.name}: ${ms(first.median)} ms whole at first, ${ms(last.median)} at the end · ${big(first.triangles)} triangles · ${first.calls} calls`;
    lines.push('');
  }
  el.remove();
  if (all[0] && !all[0].walk) setView(app, all[0]);
  report([...head(app, 'what each part costs'), ...lines].join('\n'), { rows });
}

// ?bench=soak: does the device slow down under the load, and does a rest bring the speed back?
// One view (the first) held for a minute and a half, the frame's gap and the page's own work in
// it (the loop's JavaScript, which ends when the drawing is handed to the graphics card) every
// five seconds; then twenty seconds with nothing drawn and the view again; then the view at
// dusk after another rest, to tell the dusk's own cost from the heat of the views before it.
async function soak(app) {
  const all = app.cfg.bench || [], v = all[0], dusk = all.find((x) => (x.t ?? 15.5) > 18 || (x.t ?? 15.5) < 7);
  if (!v) return;
  const el = box('left:50%;top:64px;transform:translateX(-50%);padding:8px 12px;max-width:92vw;pointer-events:none;text-align:center');
  const lines = [], rows = [];
  const five = async (label) => {
    const js = [], t0 = performance.now();
    const tick = () => { js.push(app.loopMs || 0); if (performance.now() - t0 < 5000) requestAnimationFrame(tick); };
    requestAnimationFrame(tick);
    const r = await record(app, 5000);
    const mid = pct(js.sort((a, b) => a - b), 0.5) || 0;
    rows.push({ label, ...r, js: mid });
    lines.push(`${label.padEnd(26)} ${ms(r.median).padStart(5)} ms (${String(Math.round(1000 / r.median)).padStart(2)} a second) · worst tenth ${ms(r.worst).padStart(5)} · the page's own work ${ms(mid).padStart(5)} ms · ${big(r.triangles)} triangles`);
  };
  const rest = async (s) => {
    app.rest = true;
    for (let i = s; i > 0; i -= 1) { el.textContent = `Resting, nothing drawn: ${i} s …`; await wait(1000); }
    app.rest = false;
    await wait(600);
  };
  await wait(1500);
  setView(app, v);
  await wait(2000);
  for (let i = 0; i < 18; i++) {
    el.textContent = `${v.name}, held: ${i * 5} of 90 s …`;
    await five(`${v.name} at ${String(i * 5).padStart(2)} s`);
  }
  await rest(20);
  el.textContent = `${v.name} after the rest …`;
  await five(`${v.name}, rested 20 s`);
  if (dusk) {
    await rest(20);
    setView(app, dusk);
    await wait(1500);
    el.textContent = `${dusk.name}, rested …`;
    await five(`${dusk.name}, rested`);
    await five(`${dusk.name}, 5 s on`);
    await rest(20);
    setView(app, v);
    await wait(1500);
    el.textContent = `${v.name} once more …`;
    await five(`${v.name}, rested again`);
  }
  el.remove();
  report([...head(app, 'held under load, then rested'), ...lines].join('\n'), { rows });
}

async function bench(app, only) {
  const views = app.cfg.bench || [];
  const el = box('left:50%;top:64px;transform:translateX(-50%);padding:8px 12px;max-width:92vw;pointer-events:none;text-align:center');
  const rows = [];
  await wait(1500);
  for (let i = 0; i < views.length; i++) {
    if (only && only !== i + 1) continue;
    const v = views[i];
    setView(app, v);
    el.textContent = `Measuring ${i + 1} of ${views.length}: ${v.name} …`;
    await wait(3000);
    if (window.__benchShot) await window.__benchShot(i + 1);
    rows.push({ view: i + 1, name: v.name, ...(await record(app, 5000)) });
  }
  el.remove();
  if (views[0] && !views[0].walk) setView(app, views[0]);
  const w = Math.max(...rows.map((r) => r.name.length));
  const text = [...head(app, 'frame times'),
    ...rows.map((r) => `${r.view} ${r.name.padEnd(w)}  ${ms(r.median).padStart(5)} ms (${Math.round(1000 / r.median)} a second) · worst tenth ${ms(r.worst)} ms · ${big(r.triangles)} triangles · ${r.calls} calls · ${r.n} frames`)].join('\n');
  report(text, { rows });
}

function meter(app) {
  const el = box('left:50%;top:64px;transform:translateX(-50%);padding:4px 10px;pointer-events:none;white-space:nowrap');
  let gaps = [], last = 0, shown = 0;
  const tick = (now) => {
    if (last) gaps.push([now, now - last]);
    last = now;
    if (now - shown > 500) {
      shown = now;
      gaps = gaps.filter(([t]) => now - t < 2000);
      if (gaps.length > 3) {
        const s = stats(gaps.map((g) => g[1])), I = app.renderer.info.render;
        el.textContent = `${ms(s.median)} ms (${Math.round(1000 / s.median)}/s) · worst ${ms(s.worst)} · ${big(I.triangles)} tri · ${I.calls} calls${app.govLevel ? ' · lightened ' + app.govLevel : ''}`;
      }
    }
    requestAnimationFrame(tick);
  };
  requestAnimationFrame(tick);
}

export function startMeter(app, params) {
  if (params.get('bench') === 'soak') soak(app).catch((e) => { window.__error = String(e); });
  else if (params.has('bench')) (params.get('bench') === 'parts' || params.get('bench') === 'foot' ? parts(app, params.get('bench') === 'foot') : bench(app, parseInt(params.get('bench'), 10) || 0)).catch((e) => { window.__error = String(e); console.error(e); });
  else meter(app);
}
