// The kept picture (keepStill, post.js layers) against the whole one, at one frozen moment: how many pixels differ.
// node stills.mjs desktop|phone [site address]; the pairs land in the folder it is run from. Under 0.6 % is as The Flats has it.
import { open, sleep } from './cdp.mjs';
import { writeFileSync } from 'node:fs';
const phone = process.argv[2] === 'phone', url = (process.argv[3] || 'http://127.0.0.1:8461/gatech/') + '?auto=0&stills=1&tutorial=0';
const b = await open(phone ? 9821 : 9822, phone ? { w: 390, h: 844, dpr: 3, mobile: true } : { w: 1440, h: 900, dpr: 1 });
const V = [['overview', 2026, 15.5, [300, 300, 360], [-170, 0, -300]], ['hill', 2026, 15.5, [70, 45, 130], [-20, 5, 10]], ['northave', 2026, 15.5, null, [60, 155, 270]], ['dusk', 2026, 19.6, [70, 45, 130], [-20, 5, 10]], ['hill-1925', 1925, 15.5, [70, 45, 130], [-20, 5, 10]]];
try {
  await b.send('Page.navigate', { url });
  for (let i = 0; i < 200; i++) { await sleep(400); if (await b.ev('!!(window.__app&&__app.renderer&&__app.renderer.info.render.frame>0)').catch(() => 0)) break; }
  await sleep(4000);
  for (const [n, y, t, p, q] of V) {
    await b.ev(`(()=>{const a=__app;a.benchView({year:${y}});a.setTime(${t});${p ? `if(a.state.mode!=='orbit')a.setMode('orbit');a.cancelFly&&a.cancelFly();a.camera.position.set(${p});a.controls.target.set(${q});a.controls.update()` : `a.walkFrom(a.camera.position.clone().set(${q[0]},0,${q[1]}),${q[2]})`}})()`);
    await sleep(5000);
    const r = await b.ev(`(async()=>{const a=__app,R=a.renderer,c=R.domElement; a.rest=true; await new Promise(r=>setTimeout(r,300)); a.post.scale=1;
      const grab=()=>{const k=document.createElement('canvas');k.width=c.width;k.height=c.height;const g=k.getContext('2d',{willReadFrequently:true});g.drawImage(c,0,0);return [g.getImageData(0,0,k.width,k.height).data,k.toDataURL('image/jpeg',.85)]};
      const L=a.movers(), shot=(keep)=>{R.shadowMap.needsUpdate=true;a.draw(a.camera,{dt:0,keep,live:keep?L:[]});return grab()};
      shot(null); const [A,ja]=shot(null),[A2]=shot(null); shot('take'); const [B,jb]=shot('use'); const calls=R.info.render.calls;
      const d=(X,Y)=>{let n=0,big=0;for(let i=0;i<X.length;i+=4){const m=Math.max(Math.abs(X[i]-Y[i]),Math.abs(X[i+1]-Y[i+1]),Math.abs(X[i+2]-Y[i+2]));if(m>12)n++;if(m>40)big++}return [n,big].map(v=>(400*v/X.length).toFixed(3)+' %')};
      a.rest=false; return {same:d(A,A2),kept:d(A,B),calls,stills:a.post.stills,ja,jb}})()`);
    writeFileSync(`st-${n}-whole.jpg`, Buffer.from(r.ja.split(',')[1], 'base64')); writeFileSync(`st-${n}-kept.jpg`, Buffer.from(r.jb.split(',')[1], 'base64'));
    console.log(process.argv[2], n.padEnd(10), 'whole twice', r.same.join(' '), '| kept against whole: over 12 of 255', r.kept[0], 'over 40', r.kept[1], '|', r.calls, 'calls when kept |', r.stills ? 'on' : 'OFF');
  }
  console.log(b.logs.slice(0, 10).join('\n') || 'no errors');
} finally { await b.close(); }
