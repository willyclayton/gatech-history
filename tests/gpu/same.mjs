// Two versions of the site, the same views: how many pixels differ (for a change that must not change the picture).
// node same.mjs ADDRESS_OLD ADDRESS_NEW [desktop|phone]; what moves is left out. Pairs that differ land in the folder it is run from.
import { open, sleep } from './cdp.mjs';
import { writeFileSync } from 'node:fs';
const [, , A, B, kind = 'phone'] = process.argv, dev = kind === 'phone' ? { w: 390, h: 844, dpr: 2, mobile: true } : { w: 1440, h: 900, dpr: 1 };
const V = [['overview', 2026, 15.5, [300, 300, 360], [-170, 0, -300]], ['hill', 2026, 15.5, [70, 45, 130], [-20, 5, 10]], ['northave', 2026, 15.5, null, [60, 155, 270]], ['techgreen', 2026, 11, null, [-200, -230, 0]], ['dusk', 2026, 19.6, [70, 45, 130], [-20, 5, 10]], ['1925', 1925, 15.5, [70, 45, 130], [-20, 5, 10]], ['1960', 1960, 15.5, [-400, 160, 100], [-250, 0, -250]], ['square', 2003.4, 15.5, [520, 90, -420], [330, 20, -560]]];
const shots = [], times = [];
for (const [k, url] of [A, B].entries()) {
  const b = await open(9880 + k, dev);
  try {
    await b.send('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-reduced-motion', value: 'reduce' }] });   // (no breeze: the trees stand alike)
    const t0 = Date.now(); await b.send('Page.navigate', { url: url + '?auto=0&stills=0&tutorial=0&year=2026' });
    for (let i = 0; i < 300; i++) { await sleep(200); if (await b.ev('!!(window.__app&&__app.renderer&&__app.renderer.info.render.frame>0)').catch(() => 0)) break; }
    times.push(Date.now() - t0); await sleep(1500); await b.ev('__app.rest=true');
    for (const [i, [n, y, t, p, q]] of V.entries()) {
      const r = await b.ev(`(async()=>{const a=__app,R=a.renderer;a.benchView({year:${y}});a.clock.set(${y});a.setTime(${t});a.setOrbiting?.(false);
        ${p ? `if(a.state.mode!=='orbit')a.setMode('orbit');a.cancelFly&&a.cancelFly();a.camera.position.set(${p});a.controls.target.set(${q});a.controls.update()` : `a.walkFrom(a.camera.position.clone().set(${q[0]},0,${q[1]}),${q[2]})`};
        for(let k=0;k<4;k++){a.step();await new Promise(r=>setTimeout(r,60))}
        a.skyvis?.update(a.state.mode==='walk'?a.walk.feet:a.controls.target,30,a.skyKey(),{now:true}); a.step();
        const live=a.movers?a.movers():[a.people,a.traffic,a.humans?.group,a.crowd?.group,a.grass?.mesh,a.wreck?.car].filter(Boolean),was=live.map(o=>o.visible);live.forEach(o=>{o.visible=false});
        R.shadowMap.needsUpdate=true;a.draw(a.camera,{dt:0});a.draw(a.camera,{dt:0});const u=R.domElement.toDataURL('image/png');live.forEach((o,i)=>{o.visible=was[i]});return u})()`);
      if (!k) { shots.push(r); continue; }
      const d = await b.ev(`(async()=>{const L=async(u)=>{const i=new Image();i.src=u;await i.decode();const c=document.createElement('canvas');c.width=i.width;c.height=i.height;const g=c.getContext('2d');g.drawImage(i,0,0);return g.getImageData(0,0,c.width,c.height).data};const X=await L(${JSON.stringify(shots[i])}),Y=await L(${JSON.stringify(r)});let n=0,m=0;for(let i=0;i<X.length;i+=4){const v=Math.max(Math.abs(X[i]-Y[i]),Math.abs(X[i+1]-Y[i+1]),Math.abs(X[i+2]-Y[i+2]));if(v>4)n++;if(v>25)m++}return [400*n/X.length,400*m/X.length]})()`);
      console.log(n.padEnd(10), 'over 4 of 255:', d[0].toFixed(3), '%   over 25:', d[1].toFixed(3), '%');
      if (d[1] > 0.02) for (const [w, u] of [['old', shots[i]], ['new', r]]) writeFileSync(`same-${n}-${w}.png`, Buffer.from(u.split(',')[1], 'base64'));
    }
    if (k) console.log('first picture, old and new:', times.join(' / '), 'ms;', b.logs.filter((x) => !x.includes('stages:')).slice(0, 5).join('\n') || 'no errors');
  } finally { await b.close(); }
}
