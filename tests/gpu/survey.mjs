import { open, sleep } from './cdp.mjs';
// ten fixed views as pictures: node survey.mjs desktop|phone [site address] ; pictures land in the folder it is run from
const phone = process.argv[2] === 'phone', url = (process.argv[3] || 'http://127.0.0.1:8461/gatech/') + '?auto=0';
const b = await open(phone ? 9811 : 9812, phone ? { w: 390, h: 844, dpr: 3, mobile: true } : { w: 1440, h: 900, dpr: 1 });
const V = phone ? [['open']] : [['overview', 2026, 15.5, [300, 300, 360], [-170, 0, -300]], ['hill', 2026, 15.5, [70, 45, 130], [-20, 5, 10]], ['hill-walk', 2026, 15.5, null, [20, 95, 20]], ['northave-walk', 2026, 15.5, null, [60, 155, 270]], ['techgreen-walk', 2026, 15.5, null, [-200, -230, 0]], ['stadium', 2026, 15.5, [330, 130, 260], [180, 0, 20]], ['hill-1925', 1925, 15.5, [70, 45, 130], [-20, 5, 10]], ['overview-1925', 1925, 15.5, [300, 300, 360], [-170, 0, -300]], ['klaus-coda', 2026, 15.5, [520, 90, -420], [330, 20, -560]], ['dusk', 2026, 19.6, [70, 45, 130], [-20, 5, 10]]];
try {
  const t0 = Date.now(); await b.send('Page.navigate', { url });
  const marks = {}; for (let i = 0; i < 200; i++) { await sleep(300); const s = await b.ev(`({f: !!(window.__app&&__app.renderer&&__app.renderer.info.render.frame>0), a: !!(window.__app&&__app.records)})`).catch(() => ({})); if (s.a && !marks.records) marks.records = Date.now() - t0; if (s.f) { marks.frame = Date.now() - t0; break; } }
  await b.shot(`sv-first${phone ? '-phone' : ''}.jpg`); await sleep(9000);
  console.log(phone ? 'phone' : 'desktop', 'load', JSON.stringify(marks), 'files', b.net.n, (b.net.bytes / 1e6).toFixed(1), 'MB');
  await b.shot(`sv-open${phone ? '-phone' : ''}.jpg`);
  for (const [n, y, t, p, q] of V) { if (n === 'open') continue;
    await b.ev(`(()=>{const a=__app;a.benchView({year:${y}});a.setTime(${t});document.querySelectorAll('body > *:not(#app):not(script)').forEach(e=>{if(!e.querySelector('canvas'))e.style.opacity=0});${p ? `if(a.state.mode!=='orbit')a.setMode('orbit');a.cancelFly&&a.cancelFly();a.camera.position.set(${p});a.controls.target.set(${q});a.controls.update()` : `const V=a.camera.position.constructor;a.walkFrom(new V(${q[0]},0,${q[1]}),${q[2]})`}})()`);
    await sleep(3500); await b.shot(`sv-${n}.jpg`); }
  console.log(b.logs.slice(0, 6).join('\n') || 'no errors');
} finally { await b.close(); }
