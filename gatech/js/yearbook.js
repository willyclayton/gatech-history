// The Yearbook: the pictures of one year, one at a time, over the whole screen (the book button,
// or Y). The year is at the top. ‹ and › go through its pictures and on into the next year that
// has pictures (or back into the one before); the grid button shows all of the year's pictures at
// once (there ‹ › go from year to year), and a tap on one goes back to it. A tap on the picture
// opens it in the photograph viewer, to zoom; a swipe goes on or back. Under the picture, its
// caption and its credit (linked to the source: some licences ask for the credit to be shown).
// ×, Esc, or a tap on the dark around the picture closes it; opened again on the same year, it is
// at the same picture. The yearbook follows the map's year and moves it. Guidebook 6.23 (the
// data) and 6.25b (this, as made simple on 4 December 2026).
import { YEAR0, YEAR1 } from './data/site.js';

const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
// "Public domain (published 1955 without a copyright notice)" -> "Public domain"
const shortLicence = (l) => String(l || '').split(' (')[0];

export class Yearbook {
  constructor(app) {
    this.app = app;
    this.el = document.getElementById('yearbook');
    this.$ = (sel) => this.el.querySelector(sel);
    this.data = null; this.loading = null;
    this.year = null; this.idx = 0; this.view = 'one';
    this.swipeT = 0;                    // (when a swipe ended: the click that follows it is not a tap)
    document.getElementById('ybBook')?.addEventListener('click', () => (this.isOpen() ? this.close() : this.open()));
    this.wire();
  }

  isOpen() { return !this.el.classList.contains('hidden'); }

  async load() {
    if (this.data) return this.data;
    if (!this.loading) {
      const u = 'data/yearbook.json', v = window.__dataV?.[u];
      this.loading = fetch(v ? `${u}?v=${v}` : u).then((r) => (r.ok ? r.json() : { years: {} })).catch(() => ({ years: {} }));
    }
    const d = await this.loading;
    d.counts = {};
    for (const [y, rows] of Object.entries(d.years || {})) d.counts[y] = rows.length;
    this.data = d;
    return d;
  }

  async open() {
    this.app.ui.hideInfo?.();
    this.app.ui.closeMore?.();          // (the menu, whichever way the yearbook was opened)
    this.app.closePlacesSheet?.();
    this.app.years?.close?.();
    this.el.classList.remove('hidden');
    document.body.classList.add('yearbook-open');
    document.getElementById('toast')?.classList.remove('on');
    document.getElementById('ybBook')?.setAttribute('aria-pressed', 'true');
    this.el.focus({ preventScroll: true });
    await this.load();
    const y = Math.round(this.app.clock.year);
    this.view = 'one';
    // the same year as when it was closed: the same picture (a tap that closed it by mistake costs nothing)
    if (y === this.year) this.render(); else this.go(y);
  }

  close() {
    if (!this.isOpen()) return;
    const had = this.el.contains(document.activeElement);
    this.el.classList.add('hidden');
    document.body.classList.remove('yearbook-open');
    const b = document.getElementById('ybBook');
    b?.setAttribute('aria-pressed', 'false');
    if (had) b?.focus({ preventScroll: true });
  }

  // the clock moved (the year bar, [ ], the tour): follow it while open
  follow(y) {
    y = Math.round(y);
    if (this.isOpen() && this.data && y !== this.year) this.go(y, { fromClock: true });
  }

  // -------------------------------------------------------------- data --
  cnt(y) { return this.data?.counts[y] || 0; }
  rowsOf(y) {
    return (this.data.years[String(y)] || [])
      .map(([cat, src, thumb, cap, credit, licence, page, building, kind]) => ({ cat, src, thumb, cap, credit, licence, page, building, kind }));
  }
  rows() { return this.rowsOf(this.year); }
  // the next (dir 1) or last (dir -1) year with pictures, or null
  stepYear(y, dir) { for (let t = y + dir; t >= YEAR0 && t <= YEAR1; t += dir) if (this.cnt(t)) return t; return null; }

  // ------------------------------------------------------------ moving --
  go(y, o = {}) {
    y = Math.max(YEAR0, Math.min(YEAR1, y));
    this.year = y;
    const n = this.cnt(y);
    this.idx = o.idx === 'last' ? Math.max(0, n - 1) : Math.min(o.idx ?? 0, Math.max(0, n - 1));
    // the map follows the yearbook (unless the map is what moved)
    if (!o.fromClock && Math.round(this.app.clock.year) !== y) { this.app.clock.pause?.(); this.app.clock.set(y, { quiet: true }); }
    this.render();
  }
  next() {
    if (this.view === 'one' && this.idx < this.cnt(this.year) - 1) { this.idx++; this.render(); return; }
    const q = this.stepYear(this.year, 1); if (q) this.go(q);
  }
  prev() {
    if (this.view === 'one' && this.idx > 0) { this.idx--; this.render(); return; }
    const p = this.stepYear(this.year, -1); if (p) this.go(p, { idx: this.view === 'one' ? 'last' : 0 });
  }
  setView(v) { this.view = v; this.render(); }
  fullScreen() {
    const list = this.rows(); if (!list.length) return;
    this.app.ui.openGallery?.(list.map((r) => ({ src: r.src, cap: r.cap, year: this.year, credit: r.credit, licence: r.licence })), this.idx, `${this.year}`);
  }

  // ----------------------------------------------------------- drawing --
  render() {
    const list = this.rows(), n = list.length, grid = this.view === 'grid';
    this.$('.yk-year').textContent = this.year;
    const gb = this.$('.yk-gridbtn');
    gb.classList.toggle('on', grid); gb.setAttribute('aria-pressed', grid);
    gb.setAttribute('aria-label', grid ? 'Back to one picture' : 'All the pictures of this year');
    this.$('.yk-one').hidden = grid; this.$('.yk-grid').hidden = !grid;
    const pv = this.$('.yk-nav.prev'), nx = this.$('.yk-nav.next');
    pv.disabled = !((!grid && this.idx > 0) || this.stepYear(this.year, -1) != null);
    nx.disabled = !((!grid && this.idx < n - 1) || this.stepYear(this.year, 1) != null);
    pv.setAttribute('aria-label', grid ? 'The year before' : 'Previous picture');
    nx.setAttribute('aria-label', grid ? 'The year after' : 'Next picture');
    const cap = this.$('.yk-cap');
    if (!n) {
      const none = `<div class="yk-none">No pictures from ${this.year}</div>`;
      this.$('.yk-pic').innerHTML = none; this.$('.yk-grid').innerHTML = none; cap.hidden = true;
      return;
    }
    if (grid) { this.renderGrid(list); cap.hidden = true; return; }
    const r = list[this.idx], pic = this.$('.yk-pic');
    pic.innerHTML = `<img alt="${esc(r.cap)}" src="${esc(r.src)}" draggable="false">`;
    // drawn as big as the screen allows once its size is known (style.css, .yk-pic img.fit)
    const im = pic.firstChild, at = r.src;
    const fit = () => { if (!im.naturalWidth) return; im.style.setProperty('--r', (im.naturalWidth / im.naturalHeight).toFixed(4)); im.style.setProperty('--w', `${Math.round(im.naturalWidth * 2.5)}px`); im.classList.add('fit'); };
    if (im.complete) fit(); else im.addEventListener('load', fit);
    // a dropped load is tried once more; then it says so, and a tap tries again
    im.onerror = () => {
      if (!im.isConnected) return;
      if (!im.dataset.retry) { im.dataset.retry = '1'; setTimeout(() => { if (im.isConnected) im.src = `${at}${at.includes('?') ? '&' : '?'}retry=1`; }, 1000); return; }
      pic.innerHTML = `<button type="button" class="yk-none">This picture did not load. Tap to try again.</button>`;
      pic.firstChild.onclick = (e) => { e.stopPropagation(); this.render(); };
    };
    cap.hidden = false;
    this.$('.yk-capt').textContent = r.cap;
    const a = this.$('.yk-credit');
    a.textContent = [shortLicence(r.licence), r.credit].filter(Boolean).join(' · ');
    a.title = [r.credit, r.licence].filter(Boolean).join(' · ');
    if (r.page) a.href = r.page; else a.removeAttribute('href');
    if (list[this.idx + 1]) { const im = new Image(); im.src = list[this.idx + 1].src; }
  }

  renderGrid(list) {
    const g = this.$('.yk-grid');
    g.innerHTML = `<div class="yk-tiles">${list.map((r, k) => `<button type="button" class="yk-tile${k === this.idx ? ' cur' : ''}" data-k="${k}" aria-label="${esc(r.cap)}">`
      + `<img loading="lazy" decoding="async" alt="" src="${esc(r.thumb || r.src)}"></button>`).join('')}</div>`;
    g.querySelectorAll('.yk-tile img').forEach((im) => im.addEventListener('error', () => im.closest('.yk-tile')?.remove()));
    requestAnimationFrame(() => {
      const t = g.querySelector('.yk-tile.cur');
      if (t && this.idx > 0) t.scrollIntoView({ block: 'center' }); else g.scrollTop = 0;
    });
  }

  // -------------------------------------------------------------- wiring --
  wire() {
    const $ = this.$;
    $('.yk-gridbtn').addEventListener('click', () => this.setView(this.view === 'grid' ? 'one' : 'grid'));
    $('.yk-close').addEventListener('click', () => this.close());
    $('.yk-nav.prev').addEventListener('click', (e) => { e.stopPropagation(); this.prev(); });
    $('.yk-nav.next').addEventListener('click', (e) => { e.stopPropagation(); this.next(); });
    $('.yk-grid').addEventListener('click', (e) => {
      const t = e.target.closest('.yk-tile'); if (!t) return;
      this.idx = +t.dataset.k; this.setView('one');
    });
    // a swipe across the picture goes on or back
    let p0 = null;
    const one = $('.yk-one');
    one.addEventListener('pointerdown', (e) => { p0 = e.target.closest('button') ? null : { x: e.clientX, y: e.clientY }; });
    one.addEventListener('pointercancel', () => { p0 = null; });
    one.addEventListener('pointerup', (e) => {
      if (!p0) return;
      const dx = e.clientX - p0.x, dy = e.clientY - p0.y; p0 = null;
      if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy)) { this.swipeT = performance.now(); dx < 0 ? this.next() : this.prev(); }
    });
    // a click: on the picture, the photograph viewer; on the dark around it, close
    this.el.addEventListener('click', (e) => {
      if (performance.now() - this.swipeT < 500) return;
      const t = e.target;
      if (t.closest('.yk-pic img')) { this.fullScreen(); return; }
      if (t.closest('button, a, .yk-capt, .yk-year, .yk-none')) return;
      this.close();
    });
    // keys: taken before the map's while the yearbook is open
    addEventListener('keydown', (e) => {
      if (e.metaKey || e.ctrlKey || e.altKey || /INPUT|SELECT|TEXTAREA/.test(e.target?.tagName || '')) return;
      if (document.body.classList.contains('lb-open')) return;
      if (e.code === 'KeyY') { e.preventDefault(); this.isOpen() ? this.close() : this.open(); return; }
      if (!this.isOpen() || !this.data) return;
      const take = () => { e.preventDefault(); e.stopImmediatePropagation(); };
      if (e.key === 'Tab') {             // (a modal: the focus goes round inside it)
        const f = [...this.el.querySelectorAll('button, a[href]')].filter((b) => !b.disabled && b.offsetParent);
        const i = f.indexOf(document.activeElement);
        if (!f.length) { take(); return; }
        if (e.shiftKey && i <= 0) { take(); f[f.length - 1].focus(); } else if (!e.shiftKey && (i === -1 || i === f.length - 1)) { take(); f[0].focus(); }
        return;
      }
      switch (e.key) {
        case 'Escape': take(); this.close(); break;
        case 'ArrowRight': take(); this.next(); break;
        case 'ArrowLeft': take(); this.prev(); break;
        case 'ArrowDown': take(); { const q = this.stepYear(this.year, 1); if (q) this.go(q); } break;
        case 'ArrowUp': take(); { const p = this.stepYear(this.year, -1); if (p) this.go(p); } break;
        case 'g': case 'G': take(); this.setView(this.view === 'grid' ? 'one' : 'grid'); break;
        case 'f': case 'F': take(); this.fullScreen(); break;
        case 'w': case 'W': case 'a': case 'A': case 's': case 'S': case 'd': case 'D': e.stopImmediatePropagation(); break;   // no panning the map behind
      }
    }, true);
  }
}
