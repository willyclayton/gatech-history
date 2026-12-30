// The model's streets with their years, for tools/gen_atlas28_streets.py and for laying over a picture: [{ y0, y1, w, walk, name, p }] in metres.
// Usage: (the site served on PORT)  node tools/model_streets.mjs PORT OUT.json
import { open, sleep } from '../tests/gpu/cdp.mjs';
import { writeFileSync } from 'node:fs';
const [, , port, out] = process.argv, b = await open(9883, { w: 960, h: 600, dpr: 1 });
setTimeout(() => { console.log('took too long'); b.close(); process.exitCode = 1; }, 110000).unref();
await b.send('Page.navigate', { url: `http://127.0.0.1:${port}/gatech/?auto=0&tutorial=0&still=1&crowd=0&stills=0` });
while (!(await b.ev('window.__ready===true').catch(() => false))) await sleep(250);
const R = await b.ev(`(() => { const B = __app.blueprint; if (!B.roads) B.prepare(); return JSON.stringify(B.roads.map((r) => ({ y0: r.y0, y1: r.y1, w: r.w, walk: r.walk, name: r.name, p: r.pts }))); })()`);
writeFileSync(out, R); console.log(JSON.parse(R).length, 'ways'); await b.close(); process.exit();
