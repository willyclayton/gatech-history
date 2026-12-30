// The model measured from straight above: the height drawn every 0.5 m, in a year given, to set against the survey (tools/check_heights.py; guidebook 4.31).
//   node tools/model_heights.mjs OUT YEAR X0 Z0 X1 Z1 [PORT]     the site served on PORT (8461) -> OUT.bin (Float32, metres of the model's y) and OUT.json
// The campus: node tools/model_heights.mjs /tmp/top18 2019.3 -1500 -1560 700 640   (2019.3: the survey flew on 22 April 2019). Needs a browser, see tests/gpu/cdp.mjs.
import { open, sleep } from '../tests/gpu/cdp.mjs';
import { writeFileSync } from 'node:fs';
const [out, year, X0, Z0, X1, Z1] = [process.argv[2], ...process.argv.slice(3).map(Number)], PORT = process.argv[9] || 8461, N = 400, D = 200;
const b = await open(9873, { w: 400, h: 300, dpr: 1 });
await b.send('Page.navigate', { url: `http://127.0.0.1:${PORT}/gatech/?auto=0&tutorial=0&still=1&crowd=0&stills=0` });
while (!(await b.ev('window.__ready===true').catch(() => false))) await sleep(250);
await b.ev(`(async()=>{const T=await import(performance.getEntriesByType('resource').map(r=>r.name).find(n=>/three\\.module/.test(n)));const a=__app,R=a.renderer;window.TT=T;
 const c=new T.OrthographicCamera(-${D / 2},${D / 2},${D / 2},-${D / 2},0,1000);c.up.set(0,0,-1);
 const t=new T.WebGLRenderTarget(${N},${N},{depthTexture:new T.DepthTexture(${N},${N},T.FloatType)});const f=new T.WebGLRenderTarget(${N},${N},{type:T.FloatType,minFilter:T.NearestFilter,magFilter:T.NearestFilter});
 const q=new T.Mesh(new T.PlaneGeometry(2,2),new T.ShaderMaterial({uniforms:{d:{value:t.depthTexture}},depthTest:false,depthWrite:false,vertexShader:'void main(){gl_Position=vec4(position.xy,0.,1.);}',fragmentShader:'uniform highp sampler2D d;void main(){gl_FragColor=vec4(texelFetch(d,ivec2(gl_FragCoord.xy),0).r,0.,0.,1.);}'}));q.frustumCulled=false;const s2=new T.Scene();s2.add(q);
 window.top_=(x,z)=>{c.position.set(x,500,z);c.lookAt(x,0,z);c.updateMatrixWorld();c.updateProjectionMatrix();
  a.renderYear(${year},c);
  const keep=/^(terrain|buildings|landmarks|roads)/,was=[];for(const o of a.scene.children){was.push([o,o.visible]);if(!keep.test(o.name)&&!o.isLight)o.visible=false;}
  const sm=R.shadowMap.autoUpdate;R.shadowMap.autoUpdate=false;R.setRenderTarget(t);R.clear();R.render(a.scene,c);R.setRenderTarget(f);R.render(s2,c);
  const p=new Float32Array(${N * N * 4});R.readRenderTargetPixels(f,0,0,${N},${N},p);R.setRenderTarget(null);R.shadowMap.autoUpdate=sm;for(const [o,v] of was)o.visible=v;
  const h=new Float32Array(${N * N});for(let i=0;i<h.length;i++)h[i]=500-1000*p[i*4];
  const u=new Uint8Array(h.buffer);let s='';for(let i=0;i<u.length;i+=32768)s+=String.fromCharCode(...u.subarray(i,i+32768));return btoa(s)};return 1})()`);
const nx = Math.ceil((X1 - X0) / D), nz = Math.ceil((Z1 - Z0) / D), W = nx * N, H = nz * N, g = new Float32Array(W * H);
for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) {
  const s = await b.ev(`top_(${X0 + (i + 0.5) * D},${Z0 + (j + 0.5) * D})`), u = Buffer.from(s, 'base64'), h = new Float32Array(u.buffer.slice(u.byteOffset, u.byteOffset + u.length));
  for (let r = 0; r < N; r++) g.set(h.subarray((N - 1 - r) * N, (N - r) * N), (j * N + r) * W + i * N); // bottom row first: turned so that row 0 is north
}
writeFileSync(out + '.bin', Buffer.from(g.buffer)); writeFileSync(out + '.json', JSON.stringify({ X0, Z0, W, H, m: D / N }));
console.log('ok', W, H, b.logs.slice(0, 5).join('\n').slice(0, 800)); await b.close(); process.exit(0);
