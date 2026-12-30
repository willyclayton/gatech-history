// The stadium here against The Flats': serve each repository on a port of its own, run this on both, and compare the two files (same lists, same numbers):
//   node tests/gpu/stadium_same.mjs PORT out.json
// every mesh near the field in twenty years, by its box and corners, and the ground there. Stops itself after 112 s
import { open, sleep } from './cdp.mjs';
import { writeFileSync } from 'node:fs';
const [port, out] = process.argv.slice(2);
const b = await open(9880 + (+port % 7), { w: 480, h: 300, dpr: 1 });
setTimeout(async () => { console.log('stopped by the clock'); await b.close(); process.exit(1); }, 112000);
await b.send('Page.addScriptToEvaluateOnNewDocument', { source: `window.__raw=new WeakMap();` });
await b.send('Page.navigate', { url: `http://127.0.0.1:${port}/gatech/?auto=0&tutorial=0&still=1&stills=0` });
while (!(await b.ev('window.__ready===true').catch(() => false))) await sleep(250);
const r = await b.ev(`(()=>{const a=__app,T=a.terrain,out={view:a.camera.view,field:T.field,heights:{},meshes:{}};a.explore?.hold?.();
 const L=a.landmarks.group;
 for(const y of [1906,1911,1914,1920,1926,1935,1949,1960,1968,1975,1985,1987,1990,1997,2002,2003,2009,2018,2021,2026]){
  a.syncYear(y);const seen=[];L.updateWorldMatrix(true,true);
  (function go(o){if(!o.visible)return;if(o.isMesh&&o.geometry?.attributes?.position){if(!o.geometry.boundingBox){try{o.geometry.computeBoundingBox()}catch(e){}}const g=o.geometry.boundingBox;if(g&&isFinite(g.min.x)){const q=g.clone().applyMatrix4(o.matrixWorld),cx=(q.min.x+q.max.x)/2,cz=(q.min.z+q.max.z)/2;if(cx>95&&cx<262&&cz>-140&&cz<150&&!(o.name||'').startsWith('trees'))seen.push([...q.min.toArray(),...q.max.toArray()].map(v=>v.toFixed(2)).join(',')+' n'+o.geometry.attributes.position.count);}}for(const c of o.children)go(c)})(L);
  out.meshes[y]=seen.sort();
  const h=[];for(let x=100;x<=260;x+=8)for(let z=-130;z<=145;z+=11)h.push(+T.floorAt(x,z,y).toFixed(3));out.heights[y]=h;}
 return JSON.stringify(out)})()`);
writeFileSync(out, r); console.log(port, 'ok', r.length); await b.close(); process.exit(0);
