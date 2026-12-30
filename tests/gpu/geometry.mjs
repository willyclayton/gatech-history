import { open, sleep } from './cdp.mjs';
import { writeFileSync, readFileSync, existsSync } from 'node:fs';
// a fingerprint of every array the page sends to the graphics card up to its settled first view, for a change that must not change the geometry:
// node geometry.mjs PORT OUT.json [phone|desktop] [COMPARE.json]     (chance is seeded, the page is still; also prints the time to the first picture)
const [, , port, out, kind = 'desktop', cmp] = process.argv, phone = kind === 'phone';
const b = await open(9400 + Math.floor(Math.random() * 90), phone ? { w: 390, h: 844, dpr: 3, mobile: true } : { w: 1440, h: 900, dpr: 1 });
try {
  await b.send('Page.addScriptToEvaluateOnNewDocument', { source: `(()=>{let s=12345;Math.random=()=>((s=(s*16807)%2147483647)/2147483647);window.__fp={};const P=WebGL2RenderingContext.prototype,o=P.bufferData;
    P.bufferData=function(t,d,u,...r){if(d&&d.byteLength>2000&&u===this.STATIC_DRAW){const v=new Uint32Array(d.buffer,d.byteOffset,d.byteLength>>2);let h=2166136261;for(let i=0;i<v.length;i++)h=Math.imul(h^v[i],16777619);const k=d.constructor.name+':'+d.length+':'+(h>>>0);__fp[k]=(__fp[k]||0)+1}return o.call(this,t,d,u,...r)}})()` });
  const t0 = Date.now(); await b.send('Page.navigate', { url: `http://127.0.0.1:${port}/gatech/?still=2&auto=0&year=2026` });
  for (let i = 0; i < 300; i++) { await sleep(150); if (await b.ev('!!(window.__app&&__app.renderer&&__app.renderer.info.render.frame>0)').catch(() => 0)) break; }
  const t = Date.now() - t0; let n = -1;
  for (let i = 0; i < 12; i++) { await sleep(2500); const m = await b.ev('Object.keys(__fp).length'); if (m === n) break; n = m; }
  const f = await b.ev('__fp'); writeFileSync(out, JSON.stringify(f)); console.log(kind, 'first picture', t, 'ms;', Object.keys(f).length, 'arrays', b.logs.filter((x) => x.startsWith('EXC')).join('\n'));
  if (cmp && existsSync(cmp)) { const a = JSON.parse(readFileSync(cmp)), gone = Object.keys(a).filter((k) => !f[k]), neu = Object.keys(f).filter((k) => !a[k]); console.log(gone.length + neu.length ? 'DIFFERENT: ' + gone.length + ' gone, ' + neu.length + ' new\n' + [...gone.slice(0, 6).map((k) => '- ' + k), ...neu.slice(0, 6).map((k) => '+ ' + k)].join('\n') : 'the same'); }
} finally { await b.close(); }
