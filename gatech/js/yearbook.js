// The Yearbook: the pictures of one year that belong to no one building (and those that do):
// students, teams, events, campus views, front pages. Opened from the year bar (or Y); it follows
// the year (the bar's arrows, its own arrows, the slider), with tabs by kind. Every picture
// opens full screen with its caption, credit and licence (tools/gen_yearbook.py makes the data).
import { YEAR0, YEAR1 } from './data/site.js';

const TABS = [
  ['all', 'All'], ['news', 'News'], ['campus', 'Campus'], ['life', 'Student life'], ['sports', 'Sports'],
];
const esc = (s) => String(s ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

export class Yearbook {
  constructor(app) {
    this.app = app;
    this.el = document.getElementById('yearbook');
    this.data = null; this.loading = null;
    this.year = null; this.tab = 'all';
    this.$ = (sel) => this.el.querySelector(sel);
    document.getElementById('ybBook')?.addEventListener('click', () => (this.isOpen() ? this.close() : this.open()));
    this.$('.yk-close').addEventListener('click', () => this.close());
    this.$('.yk-prev').addEventListener('click', () => this.step(-1));
    this.$('.yk-next').addEventListener('click', () => this.step(1));
    this.$('.yk-tabs').addEventListener('click', (e) => {
      const b = e.target.closest('button[data-tab]');
      if (b && !b.disabled) { this.tab = b.dataset.tab; this.render(); }
    });
    this.$('.yk-grid').addEventListener('click', (e) => {
      const f = e.target.closest('[data-i]');
      if (f) this.show(parseInt(f.dataset.i, 10));
      const j = e.target.closest('[data-year]');
      if (j) this.goYear(parseInt(j.dataset.year, 10));
    });
    addEventListener('resize', () => { if (this.isOpen() && this.data && this.columns() !== this.cols) this.render(); });
    addEventListener('keydown', (e) => {
      if (e.metaKey || e.ctrlKey || e.altKey || /INPUT|SELECT|TEXTAREA/.test(e.target?.tagName || '')) return;
      if (document.body.classList.contains('lb-open')) return;
      if (e.code === 'KeyY') { e.preventDefault(); this.isOpen() ? this.close() : this.open(); }
      else if (this.isOpen() && e.key === 'Escape') { e.stopPropagation(); this.close(); }
    }, true);
  }

  isOpen() { return !this.el.classList.contains('hidden'); }

  async load() {
    if (this.data) return this.data;
    if (!this.loading) {
      const u = 'data/yearbook.json', v = window.__dataV?.[u];
      this.loading = fetch(v ? `${u}?v=${v}` : u).then((r) => (r.ok ? r.json() : { years: {} })).catch(() => ({ years: {} }));
    }
    this.data = await this.loading;
    return this.data;
  }

  async open() {
    this.app.ui.hideInfo?.();
    this.app.ui.closeMore?.();          // (the menu, whichever way the yearbook was opened)
    this.app.closePlacesSheet?.();
    this.app.years?.close?.();
    this.el.classList.remove('hidden');
    document.body.classList.add('yearbook-open');
    document.getElementById('ybBook')?.setAttribute('aria-pressed', 'true');
    this.$('.yk-grid').innerHTML = '<p class="yk-empty">Opening the yearbook…</p>';
    await this.load();
    this.setYear(Math.round(this.app.clock.year), true);
  }

  close() {
    this.el.classList.add('hidden');
    document.body.classList.remove('yearbook-open');
    document.getElementById('ybBook')?.setAttribute('aria-pressed', 'false');
  }

  // the clock moved (the year bar): follow it while open
  follow(y) { if (this.isOpen() && this.data && Math.round(y) !== this.year) this.setYear(Math.round(y)); }

  step(d) { if (this.year != null) this.goYear(Math.max(YEAR0, Math.min(YEAR1, this.year + d))); }

  // the panel's own year buttons also move the map to that year
  goYear(y) {
    const c = this.app.clock;
    c.pause?.();
    this.setYear(y, true);
    c.set(y, { quiet: true });
  }

  items(y) {
    const rows = this.data?.years?.[String(y)] || [];
    return rows.map(([cat, src, thumb, cap, credit, licence, page, building, kind]) => ({ cat, src, thumb, cap, credit, licence, page, building, kind, year: y }));
  }

  setYear(y, resetTab = false) {
    this.year = y;
    if (resetTab) this.tab = 'all';
    this.render();
    this.$('.yk-grid').scrollTop = 0;
  }

  render() {
    const y = this.year, all = this.items(y);
    const name = y < 1948 ? 'Georgia School of Technology' : 'Georgia Institute of Technology';
    this.$('.yk-year').textContent = y;
    this.$('.yk-sub').textContent = all.length ? `${name} · ${all.length} picture${all.length === 1 ? '' : 's'}` : name;
    this.$('.yk-prev').disabled = y <= YEAR0; this.$('.yk-next').disabled = y >= YEAR1;
    const count = (t) => (t === 'all' ? all.length : all.filter((it) => it.cat === t).length);
    if (this.tab !== 'all' && !count(this.tab)) this.tab = 'all';
    this.$('.yk-tabs').innerHTML = TABS.map(([t, label]) => {
      const n = count(t);
      return `<button data-tab="${t}" role="tab" aria-selected="${t === this.tab}" class="${t === this.tab ? 'on' : ''}" ${n ? '' : 'disabled'}>${label}<span>${n}</span></button>`;
    }).join('');
    // the year's two or three highlights, each with its source (yearbook/highlights/)
    const notes = this.data?.highlights?.[String(y)] || [];
    const ul = this.$('.yk-notes');
    ul.innerHTML = notes.map(([text, source, url]) => `<li>${esc(text)} <a class="yk-src" href="${esc(url)}" target="_blank" rel="noopener" title="${esc(source)}">${esc(String(source || 'Source').split(',')[0])}</a></li>`).join('');
    ul.hidden = !notes.length;
    const list = this.tab === 'all' ? all : all.filter((it) => it.cat === this.tab);
    this.shown = list;
    const grid = this.$('.yk-grid');
    if (!list.length) {
      // the nearest years that have pictures (the highlights above still tell the year)
      const ys = Object.keys(this.data?.years || {}).map(Number).filter((k) => this.data.years[k].length);
      const before = ys.filter((k) => k < y).pop(), after = ys.find((k) => k > y);
      grid.innerHTML = `<div class="yk-empty"><p>No pictures from ${y} have been found yet that are free to show here.</p>`
        + `<p>${[before, after].filter(Boolean).map((k) => `<button data-year="${k}">See ${k}</button>`).join(' ')}</p></div>`;
      return;
    }
    // dealt across the columns (row by row), so the first row is the year's first picks: CSS
    // columns would fill the first column top to bottom
    const n = this.columns();
    const fig = (it, i) => `<figure class="yk-item cat-${esc(it.cat)}" data-i="${i}" tabindex="0">`
      + `<img loading="lazy" decoding="async" src="${esc(it.thumb || it.src)}" alt="${esc(it.cap)}">`
      + `<figcaption>${esc(it.cap)}</figcaption></figure>`;
    const cols = Array.from({ length: n }, () => []);
    list.forEach((it, i) => cols[i % n].push(fig(it, i)));
    grid.innerHTML = '<div class="yk-cols">' + cols.map((c) => `<div class="yk-col">${c.join('')}</div>`).join('') + '</div>';
    this.cols = n;
    grid.querySelectorAll('img').forEach((im) => im.addEventListener('error', () => im.closest('figure')?.remove()));
    grid.querySelectorAll('.yk-item').forEach((f) => f.addEventListener('keydown', (e) => { if (e.key === 'Enter') this.show(parseInt(f.dataset.i, 10)); }));
  }

  columns() {
    const w = this.$('.yk-grid').clientWidth || this.el.clientWidth || 800;
    return w < 560 ? 2 : Math.max(2, Math.floor((w - 28 + 12) / 232));
  }

  show(i) {
    const list = this.shown || [];
    this.app.ui.openGallery?.(list.map((it) => ({ src: it.src, cap: it.cap, year: it.year, credit: it.credit, licence: it.licence })), i, `${this.year}`);
  }
}
