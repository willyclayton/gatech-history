// Does a kept picture (keepStill) notice a change? The live page at rest, one thing changed at a time; 1.6 s later the page's last
// picture must be the one a whole drawing gives. node stale.mjs desktop|phone [site address]
import { open, sleep } from './cdp.mjs';
const phone = process.argv[2] === 'phone', url = (process.argv[3] || 'http://127.0.0.1:8461/gatech/') + '?auto=0&stills=1&tutorial=0&year=2026';
const b = await open(phone ? 9831 : 9832, phone ? { w: 390, h: 844, dpr: 3, mobile: true } : { w: 1440, h: 900, dpr: 1 });
const TRY = [['nothing', ''], ['a building chosen', 'a.showRecord(a.records.find(r=>r.id==="w42706709"))'],
  ['the year 1950', 'a.clock.set(1950)'], ['the hour 19.6', 'a.setTime(19.6)'], ['the hour 10', 'a.setTime(10)'], ['the year 2026', 'a.clock.set(2026)'], ['trees away', 'a.trees.visible=false'], ['trees back', 'a.trees.visible=true'], ['a wider window', 'a.camera.fov=40;a.camera.updateProjectionMatrix()']];
let bad = 0;
try {
  await b.send('Page.navigate', { url });
  for (let i = 0; i < 200; i++) { await sleep(300); if (await b.ev('!!(window.__app&&__app.renderer&&__app.renderer.info.render.frame>0)').catch(() => 0)) break; }
  for (let i = 0; i < 100 && !(await b.ev('!!__app.keeping')); i++) await sleep(400);   // (what loads late has come)
  await sleep(2000);
  for (const [n, js] of TRY) {
    const r = await b.ev(`(async()=>{const a=__app,R=a.renderer,c=R.domElement; ${js}; await new Promise(r=>setTimeout(r,${/hour|year|chosen/.test(n) ? 4000 : 1600}));
      // (the sky's light, worked out over some forty frames, is followed by one new picture: not caught between the two)
      for(let i=0;i<60&&!(a.keeping&&(!a.skyvis||(a.skyvis.step<0&&a._keep.light.startsWith(a.skyvis.made+','))));i++)await new Promise(r=>setTimeout(r,100));
      const was=a.keeping; a.rest=true; await new Promise(r=>setTimeout(r,120));
      const grab=()=>{const k=document.createElement('canvas');k.width=c.width>>1;k.height=c.height>>1;const g=k.getContext('2d',{willReadFrequently:true});g.drawImage(c,0,0,k.width,k.height);return g.getImageData(0,0,k.width,k.height).data};
      const L=a.movers();a.draw(a.camera,{dt:0,hold:true,keep:'use',live:L});const kept=a.post.kept,A=grab();R.shadowMap.needsUpdate=true;a.draw(a.camera,{dt:0,hold:true});const B=grab();let q=0;for(let i=0;i<A.length;i+=4)if(Math.max(Math.abs(A[i]-B[i]),Math.abs(A[i+1]-B[i+1]),Math.abs(A[i+2]-B[i+2]))>14)q++;a.rest=false;return {was,kept,off:400*q/A.length}})()`);
    const ok = r.was && r.off < 0.6; if (!ok) bad++;
    console.log(ok ? 'PASS' : 'FAIL', n, JSON.stringify(r));
  }
  console.log(b.logs.filter((x) => !x.includes('stages:')).slice(0, 5).join('\n') || 'no errors');
} finally { await b.close(); }
process.exit(bad ? 1 : 0);
