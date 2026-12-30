// Windows, doors and carved surrounds drawn once, flat, in metres, and set into walls as a picture with depth: tracery, toothed stone and
// arches, which geometry would pay for a thousand times over. The wall's own surface (brick, plaster) shows wherever nothing was drawn.
//
//   const E = elevations(THREE, { door: [2.2, 3.4, (p) => { p.rect(-1.1, 0, 1.1, 3.2, STONE, 0.03); … }] }, { ppm: 64, size: 1024 });
//   E.at.door   { w, h, x, y }: its size, and the place of its foot's middle in the sheet, in metres. A wall's corner u across and v up from there has
//               the coordinate (x + u, y + v); hand that to the fragment shader and give it to `elevation()` (ELEVATIONS, below)
//   uniforms: tElev: E.texture, uElev: E.scale
//
// Drawn in the page's own canvas at the start (30 ms), so there is no file to load.
export const STONE = [1, 0, 0], GLASS = [0, 1, 0], FRAME = [0, 0, 1], WALL = [0, 0, 0];
const DEEP = 0.75, LOW = -0.6;                    // (depths kept: 0.6 m behind the wall's face to 0.15 m before it)

// the drawing hand: metres from the middle of the part's foot, y up; every stroke lays down a material and its depth (m, + before the wall's face)
class Hand {
  constructor(col, dep, ppm) { this.c = [col, dep]; this.ppm = ppm; }
  fill(shape, mat, depth) {
    const g = Math.round((Math.min(0.15, Math.max(LOW, depth)) - LOW) / DEEP * 255);
    this.c.forEach((c, i) => { c.fillStyle = i ? `rgb(${g},${g},${g})` : `rgb(${mat.map((v) => Math.round(v * 255)).join(',')})`; c.beginPath(); shape(c); c.fill(); });
  }
  rect(x0, y0, x1, y1, mat, depth) { this.fill((c) => c.rect(x0, y0, x1 - x0, y1 - y0), mat, depth); }
  poly(pts, mat, depth) { this.fill((c) => { pts.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y))); c.closePath(); }, mat, depth); }
  // an opening w wide about x, from y to `spring`, with a head `rise` high: 'pointed', 'tudor' (four-centred), 'round' or flat
  arch(x, y, w, spring, rise, head, mat, depth) { this.fill((c) => archPath(c, x, y, w, spring, rise, head), mat, depth); }
  // stone round an opening with its outer edge toothed: long and short courses in turn, `t` and `t + tooth` wide
  toothed(x0, y0, x1, y1, t, tooth, course, mat, depth) {
    this.rect(x0 - t, y0, x1 + t, y1, mat, depth);
    for (let y = y0, k = 0; y < y1 - 0.05; y += course, k++) if (k % 2 === 0) this.rect(x0 - t - tooth, y, x1 + t + tooth, Math.min(y1, y + course), mat, depth);
  }
  // a leaf of a window: its frame and its panes (cols by rows), bars `bar` wide
  leaf(x0, y0, x1, y1, cols, rows, { edge = 0.055, bar = 0.028, depth = -0.12, mat = FRAME, pane = GLASS } = {}) {
    this.rect(x0, y0, x1, y1, mat, depth);
    const w = (x1 - x0 - 2 * edge - (cols - 1) * bar) / cols, h = (y1 - y0 - 2 * edge - (rows - 1) * bar) / rows;
    for (let i = 0; i < cols; i++) for (let j = 0; j < rows; j++) { const x = x0 + edge + i * (w + bar), y = y0 + edge + j * (h + bar); this.rect(x, y, x + w, y + h, pane, depth - 0.03); }
  }
}
export function archPath(c, x, y, w, spring, rise, head) {
  const a = w / 2, t = spring + rise;
  c.moveTo(x - a, y); c.lineTo(x - a, spring);
  if (head === 'pointed') { c.bezierCurveTo(x - a, spring + rise * 0.52, x - a * 0.42, spring + rise * 0.86, x, t); c.bezierCurveTo(x + a * 0.42, spring + rise * 0.86, x + a, spring + rise * 0.52, x + a, spring); }
  else if (head === 'tudor') { c.bezierCurveTo(x - a, spring + rise * 0.6, x - a * 0.72, spring + rise * 0.8, x, t); c.bezierCurveTo(x + a * 0.72, spring + rise * 0.8, x + a, spring + rise * 0.6, x + a, spring); }
  else if (head === 'round') { c.bezierCurveTo(x - a, spring + rise * 0.552, x - a * 0.552, t, x, t); c.bezierCurveTo(x + a * 0.552, t, x + a, spring + rise * 0.552, x + a, spring); }
  else { c.lineTo(x - a, t); c.lineTo(x + a, t); c.lineTo(x + a, spring); }
  c.lineTo(x + a, y); c.closePath();
}

export function elevations(THREE, parts, { ppm = 64, size = 1024, gap = 0.12, aniso = 4 } = {}) {
  // tallest first, along shelves; the gap keeps the smaller copies of neighbours apart
  const names = Object.keys(parts).sort((a, b) => parts[b][1] - parts[a][1]), at = {}, W = size / ppm;
  let x = 0, y = 0, shelf = 0;
  for (const n of names) {
    const [w, h] = parts[n]; if (x + w + gap > W) { x = 0; y += shelf + gap; shelf = 0; }
    at[n] = { w, h, x: x + gap / 2 + w / 2, y: -(y + gap / 2 + h) }; x += w + gap; shelf = Math.max(shelf, h);
  }
  const H = Math.ceil((y + shelf + gap) * ppm / 256) * 256;
  const ctx = [0, 1].map((i) => { const c = Object.assign(document.createElement('canvas'), { width: size, height: H }).getContext('2d', { willReadFrequently: true }); const g = Math.round(-LOW / DEEP * 255); c.fillStyle = i ? `rgb(${g},${g},${g})` : '#000'; c.fillRect(0, 0, size, H); return c; });
  for (const n of names) {
    const a = at[n], [w, h, draw] = parts[n];
    for (const c of ctx) { c.save(); c.setTransform(ppm, 0, 0, -ppm, a.x * ppm, -a.y * ppm); c.beginPath(); c.rect(-w / 2, 0, w, h); c.clip(); }
    draw(new Hand(ctx[0], ctx[1], ppm));
    for (const c of ctx) c.restore();
  }
  const [col, dep] = ctx.map((c) => c.getImageData(0, 0, size, H).data);
  for (let i = 0; i < col.length; i += 4) col[i + 3] = dep[i];
  const texture = new THREE.DataTexture(new Uint8Array(col.buffer), size, H, THREE.RGBAFormat);
  texture.minFilter = THREE.LinearMipmapLinearFilter; texture.magFilter = THREE.LinearFilter; texture.generateMipmaps = true; texture.anisotropy = aniso; texture.needsUpdate = true;
  texture.onUpdate = () => { texture.image.data = null; texture.onUpdate = null; };      // (once on the graphics card, not kept twice)
  for (const c of ctx) c.canvas.width = c.canvas.height = 0;
  return { texture, scale: new THREE.Vector2(ppm / size, -ppm / H), at, height: H };
}

// p: the place in the sheet, metres. look: the line of sight in the wall's frame (along the coordinate's x, up, into the wall). sun: along and up for each metre out toward the sun,
// or a length over 20 for a wall with its back to it. Out: how much of the sun reaches the place (`lit`), and how far behind the wall's face it lies (`back`, metres).
// Returns the shares of stone, glass and frame; what is left is the wall itself
export const ELEVATIONS = /* glsl */`
  uniform sampler2D tElev; uniform vec2 uElev;
  float elevDeep(vec2 p, vec2 dx, vec2 dy) { return textureGrad(tElev, p * uElev, dx, dy).a * 0.75 - 0.6; }
  vec3 elevation(vec2 p, vec2 dpx, vec2 dpy, vec3 look, vec2 sun, out float lit, out float back) {
    vec2 dx = dpx * uElev, dy = dpy * uElev;
    float px = max(length(dpx), length(dpy)), fine = 1.0 - smoothstep(0.08, 0.3, px);
    // (what the look meets: once from the face, once more from the depth found there)
    vec2 slope = clamp(look.xy / max(look.z, 0.05), -2.5, 2.5) * fine;
    float d = max(0.0, -elevDeep(p, dx, dy)); vec2 q = p + slope * d;
    d = min(d, max(0.0, -elevDeep(q, dx, dy))); q = p + slope * d;
    vec4 e = textureGrad(tElev, q * uElev, dx, dy);
    float z = e.a * 0.75 - 0.6; back = max(0.0, -z); lit = 1.0;
    if (dot(sun, sun) < 400.0) for (int i = 0; i < 3; i++) { float s = i == 0 ? 0.06 : i == 1 ? 0.16 : 0.34; lit = min(lit, 1.0 - smoothstep(0.0, 0.03 + px, elevDeep(q + sun * s, dx, dy) - z - s + 0.03)); }
    return clamp(e.rgb, 0.0, 1.0);
  }`;
