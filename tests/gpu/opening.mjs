import { open, sleep } from './cdp.mjs'; import { writeFileSync } from 'node:fs'; import { fileURLToPath } from 'node:url';
// the two stills the loading screen shows (gatech/textures/open_wide.webp, open_tall.webp): the opening view as the model draws it,
// without names or controls. Make them again after any change to the look or to MAIN_VIEW: node opening.mjs [port], then tools/stamp.py
const port = process.argv[2] || 8461, dir = fileURLToPath(new URL('../../gatech/textures/', import.meta.url));
for (const [name, w, h, dpr, q] of [['open_wide', 2000, 1000, 1, 62], ['open_tall', 430, 860, 2, 55]]) {
  const b = await open(9815, { w, h, dpr });
  try {
    await b.send('Page.navigate', { url: `http://127.0.0.1:${port}/gatech/?auto=0&tutorial=0` });
    for (let i = 0; i < 200 && !(await b.ev('window.__ready===true').catch(() => false)); i++) await sleep(300);
    await b.ev(`document.querySelectorAll('body *').forEach((e) => { if (!e.querySelector('canvas') && e.tagName !== 'CANVAS') e.style.opacity = 0; })`);
    await sleep(14000);   // (settled: the shadows and the trees at their full form)
    const d = Buffer.from((await b.send('Page.captureScreenshot', { format: 'webp', quality: q })).data, 'base64');
    writeFileSync(`${dir}${name}.webp`, d); console.log(name, w * dpr, h * dpr, Math.round(d.length / 1024), 'KB', b.logs.slice(0, 3).join(' '));
  } finally { await b.close(); }
}
