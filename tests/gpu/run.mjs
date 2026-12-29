// the page's own benchmark on the real graphics card: node run.mjs 'ADDRESS?bench' desktop|phone NAME [seconds]
import { open, sleep } from './cdp.mjs';
const [, , url, kind, tag, maxS = '170'] = process.argv;
const k = kind === 'phone' ? { w: 390, h: 844, dpr: 3, mobile: true } : { w: 1440, h: 900, dpr: 1 };
const b = await open(9400 + Math.floor(Math.random() * 400), k); const t0 = Date.now();
try {
  await b.send('Page.navigate', { url });
  let first = 0, done = false;
  while ((Date.now() - t0) / 1000 < +maxS) { await sleep(500);
    const s = await b.ev(`({f: !!(document.querySelector("canvas") && window.__app && __app.renderer && __app.renderer.info.render.frame>0), d: !!window.__benchDone, e: window.__error||''})`).catch(() => ({}));
    if (s.f && !first) first = Date.now() - t0; if (s.d || s.e) { done = true; if (s.e) console.log('ERR', s.e); break; } }
  console.log(`== ${tag} ${kind}: first frame ${first} ms, ${b.net.n} files ${(b.net.bytes / 1e6).toFixed(1)} MB, finished ${done}`);
  console.log(await b.ev('window.__bench ? window.__bench.text : "no table"'));
  console.log(await b.ev(`(()=>{try{gc()}catch(e){};const i=window.__app&&__app.renderer&&__app.renderer.info;return 'heap '+(performance.memory.usedJSHeapSize/1e6).toFixed(0)+' MB; '+(i?JSON.stringify(i.memory)+' programs '+i.programs.length:'')})()`));
  await b.shot(`${tag}-${kind}.jpg`);
  console.log(b.logs.slice(0, 8).join('\n') || 'no errors');
} finally { await b.close(); }
