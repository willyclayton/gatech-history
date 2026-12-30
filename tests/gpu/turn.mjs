// pictures a second at rest and turning: node turn.mjs PORT NAME desktop|phone [prof|-] ["&stills=0"]
import { open, sleep } from './cdp.mjs';
const [, , port, name, kind, prof, more = ""] = process.argv;   // (prof: "prof" or "-"; more: added to the address, as "&stills=0")
const b = await open(9500 + Math.floor(Math.random() * 300), kind === 'phone' ? { w: 390, h: 844, dpr: 3, mobile: true } : { w: 1440, h: 900, dpr: 1 });
try {
  if (prof === "prof") { await b.send('Profiler.enable'); await b.send('Profiler.setSamplingInterval', { interval: 1000 }); await b.send('Profiler.start'); }
  const t0 = Date.now(); await b.send('Page.navigate', { url: `http://127.0.0.1:${port}/gatech/?auto=0${more}` });
  for (let i = 0; i < 200; i++) { await sleep(200); if (await b.ev('!!(window.__app&&__app.renderer&&__app.step&&__app.renderer.info.render.frame>2)').catch(() => 0)) break; }
  const tf = Date.now() - t0;
  if (prof === "prof") { const { profile: P } = await b.send('Profiler.stop'); const n = new Map(P.nodes.map(x => [x.id, x])), self = new Map(), par = new Map(); for (const x of P.nodes) for (const c of x.children || []) par.set(c, x.id);
    P.samples.forEach((s, i) => self.set(s, (self.get(s) || 0) + P.timeDeltas[i] / 1000)); const tot = {}, slf = {};
    for (const [id, ms] of self) { const seen = new Set(); let k = id, first = true; while (k) { const f = n.get(k).callFrame, key = f.functionName + ' ' + f.url.split('/').pop().split('?')[0] + ':' + f.lineNumber; if (first) { slf[key] = (slf[key] || 0) + ms; first = false; } if (!seen.has(key)) { seen.add(key); tot[key] = (tot[key] || 0) + ms; } k = par.get(k); } }
    const top = (o, m) => Object.entries(o).sort((a, b) => b[1] - a[1]).slice(0, m).map(([k, v]) => `${(v / 1000).toFixed(2)}s ${k}`).join('\n  '); console.log('first frames', tf, 'ms\nSELF\n  ' + top(slf, 16) + '\nTOTAL\n  ' + top(tot, 42)); }
  await sleep(9000);
  const r = await b.ev(`(async()=>{const a=__app,c=a.camera,t=a.controls.target,P=c.position.clone();const run=(turn)=>new Promise(res=>{const g=[];let l=0,s=performance.now();const f=(n)=>{if(l)g.push(n-l);l=n;if(turn){const k=(n-s)/1000*0.25,x=P.x-t.x,z=P.z-t.z;c.position.set(t.x+x*Math.cos(k)-z*Math.sin(k),P.y,t.z+x*Math.sin(k)+z*Math.cos(k));a.controls.update()}if(n-s<6000)requestAnimationFrame(f);else{g.sort((x,y)=>x-y);res({ms:+g[g.length>>1].toFixed(1),worst:+g[Math.floor(g.length*.95)].toFixed(1),n:g.length,moved:+c.position.distanceTo(P).toFixed(0)})}};requestAnimationFrame(f)});const rest=await run(false);const turned=await run(true);return JSON.stringify({rest,turned})})()`);
  console.log(name, kind, r, b.logs.filter(x => x.startsWith('EXC')).join());
} finally { await b.close(); }
