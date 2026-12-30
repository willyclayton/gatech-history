import { open, sleep } from './cdp.mjs';
// what a part of the picture costs while turning: node cost.mjs PORT 'NAME=js that turns it off' 'NAME2=js' ... ; each is run against the whole, twice, in turn
// (the js sees `a`, the app; it returns a function that puts it back)
const [, , port, ...parts] = process.argv, b = await open(9816, { w: 1440, h: 900, dpr: 1 });
try {
  await b.send('Page.navigate', { url: `http://127.0.0.1:${port}/gatech/?auto=0&tutorial=0&stills=1` });
  for (let i = 0; i < 200; i++) { await sleep(300); if (await b.ev('!!(window.__app&&__app.renderer&&__app.renderer.info.render.frame>0)').catch(() => 0)) break; }
  await sleep(14000);
  const turn = `(()=>{const a=__app,c=a.camera,t=a.controls.target,P=(window.__P??=c.position.clone());return new Promise(r=>{const g=[];let l=0,s=performance.now();const f=(n)=>{if(l)g.push(n-l);l=n;const k=(n-s)/1000*0.25,x=P.x-t.x,z=P.z-t.z;c.position.set(t.x+x*Math.cos(k)-z*Math.sin(k),P.y,t.z+x*Math.sin(k)+z*Math.cos(k));a.controls.update();if(n-s<5000)requestAnimationFrame(f);else r(Math.round((n-s)/g.length))};requestAnimationFrame(f)})})()`;
  const all = [['whole', '()=>{}'], ...parts.map((p) => [p.slice(0, p.indexOf('=')), p.slice(p.indexOf('=') + 1)])], got = {};
  for (let k = 0; k < 2; k++) for (const [n, js] of all) { await b.ev(`(()=>{const a=__app;window.__back=(${n === 'whole' ? '()=>()=>{}' : js})(a)})()`); await sleep(600); (got[n] ||= []).push(await b.ev(turn)); await b.ev('__back()'); }
  for (const [n, v] of Object.entries(got)) console.log(n.padEnd(14), v.join(' and '), 'ms');
  console.log(b.logs.filter((x) => x.startsWith('EXC')).join('\n'));
} finally { await b.close(); }
