// What is only seen from near is made when the camera comes near and thrown away when it has left (30 December 2026, guidebook 8.21): the
// small parts of the buildings and the dark band at their feet. Until then all of it stood in memory from the first second, for the whole
// city, and an iPhone closed the page while it loaded.
//
// A stream has cells: { sphere, make, years } (the years in which any of it stands: out of them it is not wanted). `make` is a generator that yields now and then and returns a mesh (or null: nothing there). One cell
// is made at a time, the nearest first, a few milliseconds a frame.
import { freeAfterUpload } from './buildings.js';

export class Stream {
  constructor(parent, cells, far) { this.parent = parent; this.cells = cells.map((c) => ({ ...c, mesh: undefined })); this.far = far; this.work = null; this.version = 0; }
  // `ms`: how long it may take this frame (Infinity: all that is wanted, now). True when nothing is left to make
  update(eye, year, ms = 4) {
    const t0 = performance.now(), far = this.far, away = (c) => (year < c.years[0] || year > c.years[1] ? Infinity : c.sphere.center.distanceTo(eye) - c.sphere.radius);
    for (const c of this.cells) {
      c.d = away(c);
      if (c.mesh) { c.mesh.visible = c.d < far; if (c.d > far * 1.3 + 40) this.drop(c); }
      else if (c.mesh === null && c.d > far * 1.3 + 40) c.mesh = undefined;
    }
    for (;;) {
      // (a cell left behind half made is not finished)
      if (this.work && this.work.cell.d > far * 1.3 + 40) this.work = null;
      if (!this.work) {
        let best = null;
        for (const c of this.cells) if (c.mesh === undefined && c.d < far && (!best || c.d < best.d)) best = c;
        if (!best) return true;
        this.work = { cell: best, run: best.make() };
      }
      for (;;) {
        const s = this.work.run.next();
        if (s.done) { this.put(this.work.cell, s.value); this.work = null; break; }
        if (performance.now() - t0 > ms) return false;
      }
      if (performance.now() - t0 > ms) return false;
    }
  }
  put(c, mesh) {
    c.mesh = mesh || null; if (!mesh) return;
    const g = mesh.geometry; for (const k in g.attributes) freeAfterUpload(g.attributes[k]); freeAfterUpload(g.index);
    mesh.matrixAutoUpdate = false; g.boundingSphere ??= c.sphere;
    this.parent.add(mesh); this.version++;
  }
  drop(c) { this.parent.remove(c.mesh); c.mesh.geometry.dispose(); c.mesh = undefined; this.version++; }
}
