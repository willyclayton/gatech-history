// The Yearbook: the pictures of one year (yearbook cut-outs, front pages, covers, teams, campus
// views), in a big sheet above the year bar (the book button, or Y). On top, a shelf: a spine for
// every year 1885-2026, tall and bright where there are many pictures, thin and grey where there
// are none; tap or drag it to choose a year. Under it, index tabs by kind. Then the year as a
// story (one picture at a time; past the last, on to the next year with pictures) or as a grid.
// The yearbook follows the map's year and moves it. Guidebook 6.23 (the data) and 6.25 (this).
import { YEAR0, YEAR1 } from './data/site.js';

const CATS = [['all', 'All', 'All'], ['news', 'News', 'News'], ['campus', 'Campus', 'Campus'], ['life', 'Student life', 'Life'], ['sports', 'Sports', 'Sports']];
const CATNAME = { news: 'news', campus: 'campus', life: 'student life', sports: 'sports' };
const KIND = { view: 'View', event: 'Event', action: 'In action', group: 'Group', page: 'Page', portrait: 'Portrait', cover: 'Cover', team: 'Team', art: 'Art', other: 'Other' };
// the school's two names (renamed in 1948): the only eras the shelf marks
const ERAS = [[YEAR0, 1947, 'Georgia School of Technology'], [1948, YEAR1, 'Georgia Institute of Technology']];
const ICON = {
  play: '<svg viewBox="0 0 16 16" fill="currentColor"><path d="M4 2.5v11l9-5.5z"/></svg>',
  pause: '<svg viewBox="0 0 16 16" fill="currentColor"><rect x="3.5" y="2.5" width="3" height="11" rx=".8"/><rect x="9.5" y="2.5" width="3" height="11" rx=".8"/></svg>',
  note: '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.6"><path d="M3 2.5h10v11H3zM5.5 6h5M5.5 8.5h5M5.5 11h3"/></svg>',
  next: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M9 5l7 7-7 7"/></svg>',
  again: '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M3 8a5 5 0 1 0 1.5-3.6M3 2.5v2.5h2.5"/></svg>',
  grid: '<svg viewBox="0 0 16 16" fill="currentColor"><rect x="1.5" y="1.5" width="5.5" height="5.5" rx="1"/><rect x="9" y="1.5" width="5.5" height="5.5" rx="1"/><rect x="1.5" y="9" width="5.5" height="5.5" rx="1"/><rect x="9" y="9" width="5.5" height="5.5" rx="1"/></svg>',
};
const SLIDE_MS = 4500;
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const isPhone = () => matchMedia('(max-width: 760px)').matches;

export class Yearbook {
  constructor(app) {
    this.app = app;
    this.el = document.getElementById('yearbook');
    this.$ = (sel) => this.el.querySelector(sel);
    this.data = null; this.loading = null;
    this.year = null; this.cat = 'all'; this.view = 'story'; this.idx = 0; this.atEnd = false;
    this.playing = false; this.timer = null; this.gridScroll = {}; this.built = false; this.hinted = false;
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
    // picture counts for every year, all and by tab (the shelf, the tabs, the skipping of empty years)
    d.counts = {}; d.catCounts = {};
    for (const [y, rows] of Object.entries(d.years || {})) {
      d.counts[y] = rows.length;
      const c = (d.catCounts[y] = {});
      for (const r of rows) c[r[0]] = (c[r[0]] || 0) + 1;
    }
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
    document.getElementById('ybBook')?.setAttribute('aria-pressed', 'true');
    await this.load();
    if (!this.built) this.buildShelf();
    this.go(Math.round(this.app.clock.year), { scroll: 'instant', force: true });
    this.placeEras();
    if (!this.hinted) {
      this.hinted = true;
      const h = this.$('.yk-hint');
      h.textContent = isPhone() ? 'Tap or swipe for the next picture · ▦ for all' : 'Click › for the next picture · ▦ for all of them';
      h.classList.remove('gone');
      setTimeout(() => h.classList.add('gone'), 5000);
    } else this.$('.yk-hint').classList.add('gone');
  }

  close() {
    this.stopPlay(true); this.closePops();
    this.el.classList.add('hidden');
    document.body.classList.remove('yearbook-open');
    document.getElementById('ybBook')?.setAttribute('aria-pressed', 'false');
  }

  // the clock moved (the year bar, [ ], the tour): follow it while open
  follow(y) {
    y = Math.round(y);
    if (this.isOpen() && this.data && y !== this.year) this.go(y, { fromClock: true });
  }

  // -------------------------------------------------------------- data --
  cnt(y, c = this.cat) { return c === 'all' ? (this.data.counts[y] || 0) : ((this.data.catCounts[y] || {})[c] || 0); }
  rowsOf(y, c = this.cat) {
    return (this.data.years[String(y)] || [])
      .map(([cat, src, thumb, cap, credit, licence, page, building, kind]) => ({ cat, src, thumb, cap, credit, licence, page, building, kind }))
      .filter((r) => c === 'all' || r.cat === c);
  }
  rows() { return this.rowsOf(this.year); }
  stepYear(y, dir, c = this.cat) { for (let t = y + dir; t >= YEAR0 && t <= YEAR1; t += dir) if (this.cnt(t, c) > 0) return t; return null; }
  nearestWithPics(y) {
    if (this.cnt(y, 'all')) return y;
    for (let d = 1; d <= YEAR1 - YEAR0; d++) { if (this.cnt(y - d, 'all')) return y - d; if (this.cnt(y + d, 'all')) return y + d; }
    return y;
  }

  // ------------------------------------------------------------- shelf --
  buildShelf() {
    const max = Math.max(1, ...Object.values(this.data.counts));
    let html = '';
    for (let d = Math.floor(YEAR0 / 10) * 10; d <= YEAR1; d += 10) {
      const a = Math.max(d, YEAR0), b = Math.min(d + 9, YEAR1);
      let s = '';
      for (let y = a; y <= b; y++) {
        const c = this.cnt(y, 'all');
        if (!c) { s += `<div class="yk-slot empty" data-y="${y}"><i class="yk-sp"></i></div>`; continue; }
        const t = Math.sqrt(c / max);
        s += `<div class="yk-slot" data-y="${y}"><i class="yk-sp" style="height:${Math.round(9 + 21 * t)}px;--sc:hsl(43 ${Math.round(30 + 32 * t)}% ${Math.round(34 + 30 * t)}%)"></i></div>`;
      }
      html += `<div class="yk-dec" style="flex:${b - a + 1}"><div class="yk-slots">${s}</div><div class="yk-dlab">${d < YEAR0 ? YEAR0 : d + 's'}</div></div>`;
    }
    this.$('.yk-books').innerHTML = html;
    this.built = true;
  }
  slotOf(y) { return this.$(`.yk-slot[data-y="${y}"]`); }
  placeEras() {
    const box = this.$('.yk-eras');
    if (isPhone() || !this.built) { box.innerHTML = ''; return; }
    const base = this.$('.yk-shelf').getBoundingClientRect().left;
    box.innerHTML = ERAS.map(([a, b, n]) => {
      const ra = this.slotOf(a).getBoundingClientRect(), rb = this.slotOf(b).getBoundingClientRect();
      return `<div class="yk-era" style="left:${ra.left - base - 16}px;width:${rb.right - ra.left}px">${n} <b>${a}–${b === YEAR1 ? 'today' : b}</b></div>`;
    }).join('');
  }
  placeFlag(el, y) {
    const s = this.slotOf(y); if (!s) return;
    const r = s.getBoundingClientRect(), base = this.$('.yk-shelf').getBoundingClientRect();
    el.style.left = (r.left + r.width / 2 - base.left) + 'px';
  }
  shelfUpdate(scroll) {
    const books = this.$('.yk-books');
    books.querySelectorAll('.cur').forEach((e) => e.classList.remove('cur'));
    const s = this.slotOf(this.year); if (!s) return;
    s.classList.add('cur'); s.closest('.yk-dec').classList.add('cur');
    const flag = this.$('.yk-flag:not(.ghost)');
    flag.textContent = this.year; this.placeFlag(flag, this.year);
    books.setAttribute('aria-valuenow', this.year);
    books.setAttribute('aria-valuetext', `${this.year}, ${this.cnt(this.year, 'all')} pictures`);
    if (isPhone() && scroll) this.centreStrip(scroll === 'instant');
  }
  centreStrip(instant) {
    const b = this.$('.yk-books'), s = this.slotOf(this.year); if (!s) return;
    const left = b.scrollLeft + s.getBoundingClientRect().left + s.offsetWidth / 2 - b.getBoundingClientRect().left - b.clientWidth / 2;
    this.stripLock = Date.now() + 800;
    b.scrollTo({ left, behavior: instant ? 'instant' : 'smooth' });
  }
  yearAt(x) {
    let best = null, bd = 1e9;
    for (const s of this.$('.yk-books').querySelectorAll('.yk-slot')) {
      const r = s.getBoundingClientRect(), d = Math.abs(r.left + r.width / 2 - x);
      if (d < bd) { bd = d; best = +s.dataset.y; }
    }
    return best;
  }

  // -------------------------------------------------------- the year --
  // go to a year (from the shelf, the arrows, the keys, or the clock)
  go(y, o = {}) {
    y = Math.max(YEAR0, Math.min(YEAR1, y));
    const changed = y !== this.year;
    this.year = y;
    if (this.cat !== 'all' && !this.cnt(y, this.cat)) this.cat = 'all';
    this.idx = o.idx === 'last' ? Math.max(0, this.rows().length - 1) : (o.idx ?? 0);
    this.atEnd = false;
    if (changed || o.force) this.closePops();
    this.stopPlay(true);
    // the map follows the yearbook (unless the map is what moved)
    if (!o.fromClock && Math.round(this.app.clock.year) !== y) { this.app.clock.pause?.(); this.app.clock.set(y, { quiet: true }); }
    this.shelfUpdate(o.scroll ?? (o.from !== 'strip' ? 'smooth' : false));
    this.renderTabs();
    this.renderMain();
  }

  renderTabs() {
    this.$('.yk-tabs').innerHTML = CATS.map(([k, full, short]) => {
      const c = this.cnt(this.year, k);
      return `<button type="button" class="yk-tab t-${k}${k === this.cat ? ' on' : ''}" data-cat="${k}" aria-pressed="${k === this.cat}" ${c || k === 'all' ? '' : 'disabled'}>`
        + `<span class="f">${full}</span><span class="s">${short}</span><b>${c}</b></button>`;
    }).join('');
    this.el.style.setProperty('--tc', `var(--c-${this.cat})`);
    const on = this.$('.yk-tab.on'); if (on && isPhone()) on.scrollIntoView({ block: 'nearest', inline: 'nearest' });
  }

  setView(v) {
    if (this.view === 'grid') this.gridScroll[this.year + '|' + this.cat] = this.$('.yk-grid').scrollTop;
    this.view = v; this.closePops('info');
    for (const [sel, on] of [['.yk-vstory', v === 'story'], ['.yk-vgrid', v === 'grid']]) {
      this.$(sel).classList.toggle('on', on); this.$(sel).setAttribute('aria-pressed', on);
    }
    if (v === 'grid') this.stopPlay(true);
    this.renderMain();
  }

  renderMain() {
    const show = (w) => { for (const k of ['story', 'grid', 'msg']) this.$('.yk-' + k).hidden = k !== w; };
    if (!this.cnt(this.year, 'all')) { show('msg'); this.renderEmpty(); return; }
    const list = this.rows();
    if (this.view === 'grid') { show('grid'); this.renderGrid(list); return; }
    show('story'); this.renderStory(list);
  }

  notesChip() {
    const h = this.data.highlights?.[String(this.year)] || [];
    return h.length ? `<button type="button" class="yk-chip" data-notes aria-haspopup="dialog">${ICON.note}${h.length} note${h.length > 1 ? 's' : ''}</button>` : '';
  }

  renderEmpty() {
    const p = this.stepYear(this.year, -1, 'all'), q = this.stepYear(this.year, 1, 'all');
    this.$('.yk-msg').innerHTML = `<div><div class="big">${this.year}</div><p>No pictures from ${this.year} yet</p>`
      + `<div class="btns">${p ? `<button type="button" class="yk-yrbtn" data-go="${p}">‹ ${p}</button>` : ''}${q ? `<button type="button" class="yk-yrbtn" data-go="${q}">${q} ›</button>` : ''}</div>`
      + `${this.notesChip()}</div>`;
  }

  renderStory(list) {
    const n = list.length;
    if (this.idx >= n) this.idx = n - 1;
    const r = list[this.idx], story = this.$('.yk-story');
    story.classList.toggle('playing', this.playing); story.classList.toggle('end', this.atEnd);
    story.style.setProperty('--dur', SLIDE_MS + 'ms');
    this.$('.yk-prog').innerHTML = n > 60 ? '' : list.map((_, k) => `<i class="${k < this.idx || this.atEnd ? 'done' : k === this.idx ? 'now' : ''}"></i>`).join('');
    this.$('.yk-corner').innerHTML = `<span class="yk-cy">${this.year}</span><span class="yk-cn">${this.atEnd ? n : this.idx + 1} / ${n}</span>${this.notesChip()}`;
    this.$('.yk-bg').style.backgroundImage = `url("${encodeURI(r.thumb || r.src)}")`;
    const pic = this.$('.yk-pic');
    pic.innerHTML = `<img alt="${esc(r.cap)}" src="${esc(r.src)}" draggable="false">`;
    pic.firstChild.onerror = () => { pic.innerHTML = `<div class="yk-noimg">This picture can’t be loaded.<br>${esc(r.cap)}</div>`; };
    this.$('.yk-capt').textContent = r.cap;
    this.$('.yk-cap').style.setProperty('--dc', `var(--c-${r.cat})`);
    const play = this.$('.yk-play');
    play.innerHTML = this.playing ? ICON.pause : ICON.play;
    play.setAttribute('aria-label', this.playing ? 'Pause the slideshow' : 'Play a slideshow');
    this.$('.yk-nav.prev').setAttribute('aria-label', this.idx === 0 && !this.atEnd ? 'The year before' : 'Previous picture');
    this.$('.yk-nav.next').setAttribute('aria-label', this.atEnd ? 'The next year' : 'Next picture');
    if (list[this.idx + 1]) { const im = new Image(); im.src = list[this.idx + 1].src; }
    if (!this.$('.yk-info').hidden) this.renderInfo();
    this.renderEnd(list);
  }

  renderInfo() {
    const r = this.rows()[this.idx]; if (!r) return;
    const kind = KIND[r.kind] || '';
    this.$('.yk-info').innerHTML = `<button type="button" class="yk-px" data-close="info" aria-label="Close">✕</button>`
      + `<h4>${esc(CATNAME[r.cat] || r.cat)}${kind ? ' · ' + kind : ''} · ${this.year}</h4><p class="full">${esc(r.cap)}</p>`
      + `<dl><dt>Credit</dt><dd>${esc(r.credit)}</dd><dt>Licence</dt><dd>${esc(r.licence)}</dd>`
      + `<dt>Source</dt><dd>${r.page ? `<a href="${esc(r.page)}" target="_blank" rel="noopener">Open the source ↗</a>` : '—'}</dd></dl>`;
  }

  renderEnd(list) {
    const e = this.$('.yk-endc');
    if (!this.atEnd) { e.hidden = true; return; }
    e.hidden = false;
    const what = this.cat === 'all' ? 'pictures' : CATNAME[this.cat] + ' pictures';
    const q = this.stepYear(this.year, 1);
    const again = `<div class="again"><button type="button" class="yk-ghost" data-again>${ICON.again}See ${this.year} again</button>`
      + `<button type="button" class="yk-ghost" data-view="grid">${ICON.grid}All ${list.length} as a grid</button></div>`;
    if (!q) { e.innerHTML = `<div class="yk-ec"><div class="small">End of ${this.year}</div><p>That’s the last year with ${what} so far.</p>${again}</div>`; return; }
    const gap = q - this.year - 1;
    const thumbs = this.rowsOf(q).slice(0, 4).map((r) => `<img alt="" src="${esc(r.thumb || r.src)}" onerror="this.remove()">`).join('');
    e.innerHTML = `<div class="yk-ec"><div class="small">End of ${this.year}</div>`
      + `<button type="button" class="yk-nextbtn" data-go="${q}"><div class="yk-lbl"><small>Next</small><span>${q}<em>· ${this.cnt(q)} ${what}</em></span></div>`
      + `<div class="yk-thumbs">${thumbs}</div><div class="yk-go">${ICON.next}</div></button>`
      + `${gap > 0 ? `<div class="skip">Skipping ${gap === 1 ? this.year + 1 : `${this.year + 1}–${q - 1}`}: no ${what}</div>` : ''}${again}</div>`;
  }

  renderGrid(list) {
    const key = this.year + '|' + this.cat, g = this.$('.yk-grid');
    g.innerHTML = `<div class="yk-ghead"><span class="yk-cy">${this.year}</span><span class="yk-cn">${list.length} picture${list.length === 1 ? '' : 's'}</span>${this.notesChip()}</div>`
      + `<div class="yk-tiles">${list.map((r, k) => `<button type="button" class="yk-tile${k === this.idx ? ' cur' : ''}" data-k="${k}" style="--dc:var(--c-${r.cat})" aria-label="${esc(r.cap)}">`
      + `<img loading="lazy" decoding="async" alt="" src="${esc(r.thumb || r.src)}"></button>`).join('')}</div>`;
    g.querySelectorAll('.yk-tile img').forEach((im) => im.addEventListener('error', () => im.closest('.yk-tile')?.remove()));
    requestAnimationFrame(() => {
      if (this.gridScroll[key] != null) g.scrollTop = this.gridScroll[key];
      else { const t = g.querySelector('.yk-tile.cur'); if (t && this.idx > 0) t.scrollIntoView({ block: 'center' }); else g.scrollTop = 0; }
    });
  }

  // ------------------------------------------------- story navigation --
  nextPic() {
    if (!this.cnt(this.year, 'all') || this.view !== 'story' || this.atEnd) { const q = this.stepYear(this.year, 1); if (q) this.go(q); return; }
    if (this.idx < this.rows().length - 1) this.idx++;
    else { this.atEnd = true; this.stopPlay(true); }
    this.closePops('info'); this.renderMain();
  }
  prevPic() {
    if (!this.cnt(this.year, 'all') || this.view !== 'story') { const p = this.stepYear(this.year, -1); if (p) this.go(p, { idx: 'last' }); return; }
    if (this.atEnd) this.atEnd = false;
    else if (this.idx > 0) this.idx--;
    else { const p = this.stepYear(this.year, -1); if (p) this.go(p, { idx: 'last' }); return; }
    this.closePops('info'); this.renderMain();
  }
  stopPlay(quiet) {
    this.playing = false; clearInterval(this.timer); this.timer = null;
    if (quiet) this.$('.yk-story').classList.remove('playing'); else this.renderMain();
  }
  togglePlay() {
    if (this.playing) { this.stopPlay(); return; }
    if (this.atEnd) { this.atEnd = false; this.idx = 0; }
    this.playing = true;
    this.timer = setInterval(() => { this.nextPic(); if (this.atEnd) this.stopPlay(); }, SLIDE_MS);
    this.renderMain();
  }
  fullScreen() {
    const list = this.rows(); if (!list.length) return;
    this.stopPlay(true);
    this.app.ui.openGallery?.(list.map((r) => ({ src: r.src, cap: r.cap, year: this.year, credit: r.credit, licence: r.licence })), this.idx, `${this.year}`);
  }

  // ----------------------------------------------------------- popovers --
  closePops(only) {
    if (!only || only === 'info') { this.$('.yk-info').hidden = true; this.$('.yk-ibtn').setAttribute('aria-expanded', 'false'); }
    if (!only || only === 'notes') this.$('.yk-notes').hidden = true;
  }
  openInfo() {
    if (this.view !== 'story' || this.atEnd || !this.cnt(this.year, 'all')) return;
    this.renderInfo(); this.$('.yk-info').hidden = false; this.$('.yk-ibtn').setAttribute('aria-expanded', 'true'); this.stopPlay(true);
  }
  openNotes(anchor) {
    const h = this.data.highlights?.[String(this.year)] || []; if (!h.length) return;
    const n = this.$('.yk-notes');
    n.innerHTML = `<button type="button" class="yk-px" data-close="notes" aria-label="Close">✕</button><h4>${this.year} · notes</h4>`
      + h.map(([t, s, u]) => `<p>${esc(t)}<small>${u ? `<a href="${esc(u)}" target="_blank" rel="noopener">${esc(s)}</a>` : esc(s)}</small></p>`).join('');
    n.hidden = false;
    const st = this.$('.yk-stage').getBoundingClientRect(), a = anchor.getBoundingClientRect();
    n.style.top = (a.bottom - st.top + 8) + 'px';
    n.style.left = Math.max(8, Math.min(a.left - st.left, st.width - n.offsetWidth - 8)) + 'px';
  }

  // -------------------------------------------------------------- wiring --
  wire() {
    const $ = this.$;
    // the shelf: drag to scrub (desktop); a snap strip whose centre is the year (phone)
    const books = $('.yk-books'), ghost = $('.yk-flag.ghost');
    let drag = null;
    books.addEventListener('pointerdown', (e) => {
      if (isPhone()) { drag = { x: e.clientX, moved: false, phone: true }; return; }
      books.setPointerCapture(e.pointerId);
      drag = { y: this.nearestWithPics(this.yearAt(e.clientX)) };
      this.go(drag.y, { from: 'shelf' });
    });
    books.addEventListener('pointermove', (e) => {
      if (isPhone()) { if (drag && Math.abs(e.clientX - drag.x) > 8) drag.moved = true; return; }
      const y = this.yearAt(e.clientX);
      if (drag) { const n = this.nearestWithPics(y); if (n !== drag.y) { drag.y = n; this.go(n, { from: 'shelf' }); } ghost.hidden = true; return; }
      if (y === this.year) { ghost.hidden = true; return; }
      const c = this.cnt(y, 'all'); ghost.hidden = false; ghost.textContent = c ? `${y} · ${c}` : `${y} · none`; this.placeFlag(ghost, y);
    });
    books.addEventListener('pointerleave', () => { ghost.hidden = true; });
    const end = (e) => {
      if (drag?.phone && !drag.moved && e.type === 'pointerup') {
        const s = e.target.closest('.yk-slot'); if (s) this.go(this.nearestWithPics(+s.dataset.y), { scroll: true });
      }
      drag = null;
    };
    books.addEventListener('pointerup', end); books.addEventListener('pointercancel', end);
    let st = null;
    books.addEventListener('scroll', () => {
      if (!isPhone()) return;
      clearTimeout(st);
      st = setTimeout(() => {
        if (Date.now() < (this.stripLock || 0)) return;
        const r = books.getBoundingClientRect(), y = this.nearestWithPics(this.yearAt(r.left + r.width / 2));
        if (y !== this.year) this.go(y, { from: 'strip', scroll: true }); else this.centreStrip();
      }, 140);
    }, { passive: true });
    books.addEventListener('keydown', (e) => {
      if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return;
      e.preventDefault(); e.stopPropagation();
      const y = this.stepYear(this.year, e.key === 'ArrowLeft' ? -1 : 1, 'all'); if (y) this.go(y, { scroll: true });
    });

    $('.yk-tabs').addEventListener('click', (e) => {
      const b = e.target.closest('.yk-tab'); if (!b || b.disabled) return;
      if (this.view === 'grid') this.gridScroll[this.year + '|' + this.cat] = $('.yk-grid').scrollTop;
      const cur = this.rows()[this.idx];
      this.cat = b.dataset.cat;
      const k = cur ? this.rows().findIndex((r) => r.src === cur.src) : -1;
      this.idx = k >= 0 ? k : 0; this.atEnd = false; this.stopPlay(true); this.closePops();
      this.renderTabs(); this.renderMain();
    });
    $('.yk-vstory').addEventListener('click', () => this.setView('story'));
    $('.yk-vgrid').addEventListener('click', () => this.setView('grid'));
    $('.yk-close').addEventListener('click', () => this.close());
    $('.yk-nav.prev').addEventListener('click', (e) => { e.stopPropagation(); this.prevPic(); });
    $('.yk-nav.next').addEventListener('click', (e) => { e.stopPropagation(); this.nextPic(); });
    $('.yk-play').addEventListener('click', (e) => { e.stopPropagation(); this.togglePlay(); });
    $('.yk-full').addEventListener('click', (e) => { e.stopPropagation(); this.fullScreen(); });
    $('.yk-ibtn').addEventListener('click', (e) => { e.stopPropagation(); $('.yk-info').hidden ? this.openInfo() : this.closePops('info'); });
    // the buttons drawn inside the stage
    $('.yk-stage').addEventListener('click', (e) => {
      const t = e.target.closest('[data-go],[data-again],[data-view],[data-notes],[data-close],.yk-tile');
      if (!t) return;
      e.stopPropagation();
      if (t.dataset.go) this.go(+t.dataset.go, { scroll: true });
      else if (t.hasAttribute('data-again')) { this.atEnd = false; this.idx = 0; this.renderMain(); }
      else if (t.dataset.view) this.setView(t.dataset.view);
      else if (t.hasAttribute('data-notes')) { $('.yk-notes').hidden ? this.openNotes(t) : this.closePops('notes'); }
      else if (t.dataset.close) this.closePops(t.dataset.close);
      else { this.gridScroll[this.year + '|' + this.cat] = $('.yk-grid').scrollTop; this.idx = +t.dataset.k; this.atEnd = false; this.setView('story'); }
    });
    // the story: a tap on either half, or a swipe
    let p0 = null;
    const story = $('.yk-story');
    story.addEventListener('pointerdown', (e) => { p0 = e.target.closest('button,.yk-pop,a') ? null : { x: e.clientX, y: e.clientY }; });
    story.addEventListener('pointerup', (e) => {
      if (!p0) return;
      const dx = e.clientX - p0.x, dy = e.clientY - p0.y; p0 = null;
      if (!$('.yk-info').hidden || !$('.yk-notes').hidden) { this.closePops(); return; }
      if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy)) { dx < 0 ? this.nextPic() : this.prevPic(); return; }
      if (Math.abs(dx) < 10 && Math.abs(dy) < 10 && !this.atEnd) {
        const r = story.getBoundingClientRect(); (e.clientX - r.left < r.width / 2) ? this.prevPic() : this.nextPic();
      }
    });
    document.addEventListener('click', (e) => {
      if (this.isOpen() && !$('.yk-notes').hidden && !e.target.closest('.yk-pop,[data-notes]')) this.closePops('notes');
    });
    // keys: taken before the map's (arrows, WASD and G belong to the yearbook while it is open)
    addEventListener('keydown', (e) => {
      if (e.metaKey || e.ctrlKey || e.altKey || /INPUT|SELECT|TEXTAREA/.test(e.target?.tagName || '')) return;
      if (document.body.classList.contains('lb-open')) return;
      if (e.code === 'KeyY') { e.preventDefault(); this.isOpen() ? this.close() : this.open(); return; }
      if (!this.isOpen() || !this.data) return;
      const take = () => { e.preventDefault(); e.stopImmediatePropagation(); };
      switch (e.key) {
        case 'Escape': take();
          if (!$('.yk-info').hidden) this.closePops('info'); else if (!$('.yk-notes').hidden) this.closePops('notes'); else this.close();
          break;
        case 'ArrowRight': take(); this.nextPic(); break;
        case 'ArrowLeft': take(); this.prevPic(); break;
        case 'ArrowDown': take(); { const q = this.stepYear(this.year, 1); if (q) this.go(q, { scroll: true }); } break;
        case 'ArrowUp': take(); { const p = this.stepYear(this.year, -1); if (p) this.go(p, { scroll: true }); } break;
        case 'g': case 'G': take(); this.setView('grid'); break;
        case 's': case 'S': take(); this.setView('story'); break;
        case 'i': case 'I': take(); $('.yk-info').hidden ? this.openInfo() : this.closePops('info'); break;
        case 'f': case 'F': take(); this.fullScreen(); break;
        case ' ': if (this.view === 'story' && !e.target.closest?.('button')) { take(); this.togglePlay(); } break;
        case 'w': case 'W': case 'a': case 'A': case 'd': case 'D': e.stopImmediatePropagation(); break;   // no panning the map behind
      }
    }, true);
    let rt;
    addEventListener('resize', () => {
      if (!this.isOpen() || !this.built) return;
      clearTimeout(rt); rt = setTimeout(() => { this.placeEras(); this.shelfUpdate('instant'); }, 100);
    });
  }
}
