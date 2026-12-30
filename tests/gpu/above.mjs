import { open, sleep } from './cdp.mjs';
// the model from straight above, north up, over a rectangle of the frame (to lay beside a county photograph of the same metres):
// node above.mjs X0 Z0 SIZE YEAR HOUR OUT.jpg [site address]; 1,600 pixels a side, no haze, labels off; __cam is set so that a point of the frame can be found again
const [x0, z0, size, year, hour] = process.argv.slice(2, 7).map(Number), out = process.argv[7], url = (process.argv[8] || 'http://127.0.0.1:8461/gatech/') + '?auto=0&tutorial=0';
const b = await open(9813, { w: 1600, h: 1600, dpr: 1 });
try {
  await b.send('Page.navigate', { url });
  for (let i = 0; i < 200; i++) { await sleep(300); if (await b.ev('!!(window.__app&&__app.renderer&&__app.step)').catch(() => 0)) break; }
  await sleep(8000);
  await b.ev(`(()=>{const a=__app;a.benchView({year:${year}});a.setTime(${hour});document.querySelectorAll('body > *:not(#app):not(script)').forEach(e=>{if(!e.querySelector('canvas'))e.style.opacity=0});
    if(a.state.mode!=='orbit')a.setMode('orbit');a.cancelFly&&a.cancelFly();const H=${size}*4,c=a.camera;a.sky.fog.density=0;a.controls.maxDistance=1e6;for(const s of Object.values(a.streams||{}))s.far=1e6;
    c.fov=2*Math.atan(${size}/2/H)*180/Math.PI;c.updateProjectionMatrix();const x=${x0 + size / 2},z=${z0 + size / 2};c.position.set(x,H,z+0.5);a.controls.target.set(x,0,z);a.controls.update()})()`);
  await sleep(5000); await b.shot(out); console.log(await b.ev('JSON.stringify({p:__app.camera.position.toArray(),fov:__app.camera.fov})'), b.logs.slice(0, 4).join('\n'));
} finally { await b.close(); }
