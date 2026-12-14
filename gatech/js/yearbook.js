// The Yearbook (the book button on the year bar, or Y): every year's pictures over the whole
// screen, one year after another, like a phone's photo library (guidebook 6.27).
//   - The pictures of all the years in one grid that scrolls, each year under its own heading;
//     the year at the top of the screen is the year in the head.
//   - Pinch the grid (or ctrl and the wheel, or + and -) for bigger or smaller pictures: one,
//     two, three... up to eight across on a phone. At one and two across, the captions show.
//   - Years in a moment: drag the bar at the right edge (a bubble says the year), or tap the year
//     in the head for every year at once, by decade, and tap one.
//   - A tap on a picture opens it full screen (the photograph viewer: swipe for the next, pull
//     down or Back to come back to the grid, at the same picture).
//   - A link to a year: ?yearbook=1950 opens the yearbook at 1950; the address keeps the year at
//     the top while it is open, and the share button (in the head) sends or copies it.
//   - The kinds (a row under the head): All, Campus, Student life, Sports, News; the grid, the
//     counts and the years at once then show that kind only (guidebook 6.34).
//   - To the map and back (6.34): in the viewer every picture has a button to the map of its
//     year, and a picture that comes from a building's card (its record id is in the data) one to
//     that building in that year; a card's own dated photograph has "The Yearbook of <year>",
//     which opens the grid at that year with the picture marked.
//   - The way out: Map at the foot, the ×, Esc, or the phone's Back; the map is then at the year
//     last looked at.
// Years without pictures are one line each run: why there are none, and for 1978-1994 the
// Library's scans of the Blue Print (copyrighted: linked, never shown). Guidebook 6.23 (the data).
import { YEAR0, YEAR1 } from './data/site.js';
import { typing } from '../../shared/engine/util.js';

const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

// The Library's scans of the years whose yearbooks and newspapers are in copyright (each Blue Print
// from 1978 prints a notice; guidebook 6.23.6): links only. Handles checked 4 December 2026 on
// repository.gatech.edu (the Blueprint collection, 1853/12189; the Technique, 1853/7740).
const BLUE_PRINT = { 1978: 41696, 1979: 41697, 1980: 41892, 1981: 41931, 1982: 41967, 1983: 42022, 1984: 42070, 1985: 42281,
  1986: 38532, 1987: 42619, 1988: 43069, 1989: 43407, 1990: 43976, 1991: 44113, 1992: 44125, 1993: 44310, 1994: 44459 };
const TECHNIQUE = 7740;
const hdl = (n) => `https://hdl.handle.net/1853/${n}`;

// pictures across, level by level (0: one, the biggest); a wide screen goes by a tile's width
const ACROSS_PHONE = [1, 2, 3, 4, 6, 8];
const TILE_WIDE = [620, 400, 270, 190, 130, 90];
const STEP = 1.45;                      // (a pinch spread by this much is one level)
// the kinds of picture (the data's `cat`), in the order of the row under the head
const KINDS = [['all', 'All'], ['campus', 'Campus'], ['life', 'Student life'], ['sports', 'Sports'], ['news', 'News']];
const KIND = Object.fromEntries(KINDS);

export class Yearbook {
  constructor(app) {
    this.app = app;
    this.el = document.getElementById('yearbook');
    this.$ = (sel) => this.el.querySelector(sel);
    this.scroller = this.$('.yk-scroll');
    this.allEl = this.$('.yk-all');
    this.picker = this.$('.yk-picker');
    this.data = null; this.loading = null; this.built = false;
    this.year = null;                   // the year at the top of the grid
    this.cat = 'all';                   // the kind shown
    this.sec = null;                    // its section ({ y, y1, top, el })
    this.offs = [];                     // every section, in order, with its top in the grid
    let lv = null;
    try { lv = parseInt(localStorage.getItem('gt-yb-level') ?? '', 10); } catch (e) { /* ignore */ }
    this.level = Number.isFinite(lv) ? Math.max(0, Math.min(ACROSS_PHONE.length - 1, lv)) : 2;
    const book = document.getElementById('ybBook');
    book?.addEventListener('click', () => (this.isOpen() ? this.close() : this.open()));
    // (the list of pictures is on its way as soon as the pointer or a finger is on the button)
    for (const ev of ['pointerenter', 'pointerdown', 'focus']) book?.addEventListener(ev, () => { this.load(); }, { passive: true });
    // (Back's own steps in the history land on an entry whose address is from before: set it again)
    addEventListener('popstate', () => this.syncURL());
    this.wire();
  }

  isOpen() { return !this.el.classList.contains('hidden'); }

  // the yearbook's own layer over it, for the phone's Back (shared/app/back.js)
  backLayers() {
    return [{ id: 'yb-years', el: () => this.picker, open: () => this.isOpen() && !this.picker.hidden, close: () => this.closePicker() }];
  }

  async load() {
    if (this.data) return this.data;
    if (!this.loading) {
      const u = 'data/yearbook.json', v = window.__dataV?.[u];
      this.loading = fetch(v ? `${u}?v=${v}` : u).then((r) => (r.ok ? r.json() : { years: {} })).catch(() => ({ years: {} }));
    }
    const d = await this.loading;
    // how many pictures a year, of each kind
    d.byCat = Object.fromEntries(KINDS.map(([k]) => [k, {}]));
    for (const [y, rows] of Object.entries(d.years || {})) {
      d.byCat.all[y] = rows.length;
      for (const r of rows) if (d.byCat[r[0]]) d.byCat[r[0]][y] = (d.byCat[r[0]][y] || 0) + 1;
    }
    d.counts = d.byCat.all;
    this.data = d;
    return d;
  }

  // `at`: the year to open at (a shared link); else the year the map shows
  // `src`: a picture to bring into view and mark there (from a card's photograph)
  async open(at, { src } = {}) {
    // a tour under way is held, and the years with it: it went on under the Yearbook, the grid
    // jumping after its years (`follow`) and the tour ending out of sight (the owner, 14 December)
    if (this.app.tour?.active) { if (this.app.tour.playing) this.app.tour.pause(); this.app.clock.pause(); this.app.finishFly?.(); }
    this.app.ui.hideInfo?.();
    this.app.ui.closeMore?.();          // (the menu, whichever way the yearbook was opened)
    this.app.closePlacesSheet?.();
    this.app.years?.close?.();
    this.el.classList.remove('hidden');
    document.body.classList.add('yearbook-open');
    document.getElementById('toast')?.classList.remove('on');
    document.getElementById('ybBook')?.setAttribute('aria-pressed', 'true');
    await this.load();
    if (!this.isOpen()) return;
    if (!this.built) this.build();
    const y = Math.round(at ?? this.app.clock.year);
    let mark = src ? this.all.findIndex((it) => it.r.src === src) : -1;
    if (src && mark < 0 && this.cat !== 'all') { this.setCat('all'); mark = this.all.findIndex((it) => it.r.src === src); }
    this.applyLevel();
    // the same year as when it was closed: the same place in the grid (a tap that closed it by
    // mistake costs nothing); another year: that year at the top
    if (!(this.sec && y >= this.sec.y && y <= this.sec.y1)) this.jump(y);
    else this.onScroll(true);
    this.scroller.focus({ preventScroll: true });
    if (mark >= 0) {
      this.jump(y); this.reveal(mark);
      const t = this.allEl.querySelector(`.yk-tile[data-i="${mark}"]`);
      if (t) { t.classList.add('mark'); setTimeout(() => t.classList.remove('mark'), 3200); }
    }
    this.syncURL();
    if (mark < 0) this.hint();
  }

  // `toYear`: the year the map is to show (a picture's "on the map"); else the year last looked at
  close(toYear) {
    if (!this.isOpen()) return;
    this.closePicker();
    const had = this.el.contains(document.activeElement);
    this.el.classList.add('hidden');
    document.body.classList.remove('yearbook-open');
    const b = document.getElementById('ybBook');
    b?.setAttribute('aria-pressed', 'false');
    if (had) b?.focus({ preventScroll: true });
    // the map comes to the year last looked at (a run of years without pictures: its first year,
    // unless the map is in it already)
    const s = this.sec, now = Math.round(this.app.clock.year);
    if (typeof toYear === 'number') { if (Math.floor(this.app.clock.year) !== toYear) { this.app.clock.pause?.(); this.app.clock.set(toYear, { quiet: true }); } }
    else if (s && !(now >= s.y && now <= s.y1)) { this.app.clock.pause?.(); this.app.clock.set(s.y, { quiet: true }); }
    this.syncURL();
  }

  // ------------------------------------------------------- to the map --
  // The building a picture is tied to: only where the data names a record (the picture comes from
  // that building's own card, tools/gen_yearbook.py merge), never read out of a caption.
  placeOf(r) {
    const id = r.building;
    return id && this.app.records?.some((q) => q.id === id) ? this.app.placeById?.(id) || null : null;
  }
  // the button under a picture in the viewer
  mapAction(i) {
    const it = this.all[i]; if (!it) return null;
    const p = this.placeOf(it.r);
    return p ? { label: `On the map: ${p.name0 || p.name}`, title: `Close the Yearbook and show this building on the map of ${it.y}`, run: () => this.toMap(i) }
      : { label: `The map in ${it.y}`, title: `Close the Yearbook and show the map of ${it.y}`, run: () => this.toMap(i) };
  }
  // out of the Yearbook to the map of the picture's year, and to its building where it has one
  // (a building that did not stand that year: the map says which year it shows instead, as for
  // any place, `selectPlace`)
  toMap(i) {
    const it = this.all[i]; if (!it) return;
    const app = this.app, p = this.placeOf(it.r);
    this.close(it.y);
    if (p) app.selectPlace(p.id);
    else app.ui.toast?.(`The map in ${it.y}, the year of the picture`, 4200);
  }

  // ------------------------------------------------------------ kinds --
  buildKinds() {
    const box = this.$('.yk-kinds'); if (!box) return;
    const tot = (k) => Object.values(this.data.byCat[k]).reduce((a, b) => a + b, 0);
    box.innerHTML = KINDS.map(([k, name]) => `<button type="button" data-k="${k}" aria-pressed="${k === this.cat}"${tot(k) ? '' : ' disabled'}>${name}<small>${tot(k).toLocaleString('en-US')}</small></button>`).join('');
  }
  // one kind of picture only (or all): the grid is made again, at the same year
  // (`y`: the year to be at afterwards; else the year at the top now)
  setCat(k, y = this.year) {
    if (!KIND[k] || k === this.cat || !this.built) return;
    this.cat = k;
    this.sec = null; this.zoomRun = null;
    const had = this.$('.yk-kinds')?.contains(document.activeElement);
    this.build();
    if (had) this.$('.yk-kinds button[aria-pressed="true"]')?.focus({ preventScroll: true });
    this.applyLevel();
    if (y != null) this.jump(y);
  }

  // ------------------------------------------------------------ the link --
  // ?yearbook=<the year at the top>
  link() {
    const u = new URL(location.href);
    u.search = ''; u.hash = '';
    u.searchParams.set('yearbook', this.year ?? Math.round(this.app.clock.year));
    return u.toString();
  }
  // the address bar says the year at the top while the yearbook is open, nothing once it is shut
  // (a moment later: back.js's own entry in the history is pushed a moment after it opens)
  syncURL() {
    clearTimeout(this.urlT);
    this.urlT = setTimeout(() => {
      try {
        const u = new URL(location.href);
        if (this.isOpen() && this.year != null) u.searchParams.set('yearbook', this.year); else u.searchParams.delete('yearbook');
        if (u.href !== location.href) history.replaceState(history.state, '', u);
      } catch (e) { /* a page opened from a file */ }
    }, 250);
  }
  async share() {
    const url = this.link(), title = `Georgia Tech, ${this.$('.yk-year').textContent}: the Yearbook`;
    try {
      if (navigator.share && matchMedia('(pointer: coarse)').matches) { await navigator.share({ title, url }); return; }
    } catch (e) { if (e?.name === 'AbortError') return; }
    // (the map's toast is hidden under the yearbook: the word goes in its own bubble)
    try { await navigator.clipboard.writeText(url); this.say('Link copied'); } catch (e) { prompt('Copy this link', url); }
  }

  // the clock moved (the year bar, [ ], the tour): the grid goes to that year while open
  follow(y) {
    y = Math.round(y);
    if (this.isOpen() && this.built && !(this.sec && y >= this.sec.y && y <= this.sec.y1)) this.jump(y);
  }

  // -------------------------------------------------------------- data --
  cnt(y) { return this.data?.byCat[this.cat]?.[y] || 0; }
  rowsOf(y) {
    return (this.data.years[String(y)] || []).filter((r) => this.cat === 'all' || r[0] === this.cat)
      .map(([cat, src, thumb, cap, credit, licence, page, building, kind]) => ({ cat, src, thumb, cap, credit, licence, page, building, kind }));
  }

  // ------------------------------------------------------------ the grid --
  build() {
    this.built = true;
    const all = this.all = [];          // every picture in order: { y, r }
    const html = [];
    let gap = null;
    const flush = () => { if (gap) html.push(this.gapHTML(gap.y, gap.y1)); gap = null; };
    for (let y = YEAR0; y <= YEAR1; y++) {
      const rows = this.rowsOf(y);
      if (!rows.length) { if (gap) gap.y1 = y; else gap = { y, y1: y }; continue; }
      flush();
      const tiles = rows.map((r) => {
        const i = all.push({ y, r }) - 1;
        return `<button type="button" class="yk-tile" data-i="${i}" aria-label="${esc(r.cap)}">`
          + `<span class="yk-ph"><img loading="lazy" decoding="async" alt="" src="${esc(r.thumb || r.src)}" draggable="false"></span>`
          + `<span class="yk-tc">${esc(r.cap)}</span></button>`;
      }).join('');
      html.push(`<section class="yk-yr" data-y="${y}" data-y1="${y}"><h3 class="yk-yh"><span class="yk-yn">${y}</span>`
        + `<span class="yk-yc">${rows.length} picture${rows.length === 1 ? '' : 's'}</span></h3><div class="yk-tiles">${tiles}</div></section>`);
    }
    flush();
    this.allEl.innerHTML = html.join('');
    // (a picture that does not load leaves a dark square, not a broken icon)
    this.allEl.querySelectorAll('.yk-ph img').forEach((im) => im.addEventListener('error', () => im.closest('.yk-tile')?.classList.add('bad'), { once: true }));
    this.buildPicker();
    this.buildKinds();
  }

  gapHTML(y0, y1) {
    const label = y0 === y1 ? `${y0}` : `${y0}–${y1}`;
    let note, others = 0, first = y0;
    for (let y = y1; y >= y0; y--) if (this.data.byCat.all[y]) { others += this.data.byCat.all[y]; first = y; }
    // (a kind chosen, and these years have pictures of other kinds: say so, one tap to them)
    if (others) note = `Nothing under ${esc(KIND[this.cat])} for ${y0 === y1 ? 'this year' : 'these years'}. <button type="button" class="yk-allbtn" data-y="${first}">All pictures of ${label} (${others})</button>`;
    else if (y1 >= 1978) {
      const bp = [];
      for (let y = y0; y <= y1; y++) if (BLUE_PRINT[y]) bp.push(`<a href="${hdl(BLUE_PRINT[y])}" target="_blank" rel="noopener">${y}</a>`);
      note = `No pictures here yet. The yearbooks and the student paper of ${y0 === y1 ? 'this year are' : 'these years are'} in copyright, so their photographs cannot be shown, and few openly licensed photographs of the campus were taken before 2004.`
        + ` The Georgia Tech Library has them to read: ${bp.length ? `the <i>Blue Print</i> of ${bp.join(', ')}; ` : ''}<a href="${hdl(TECHNIQUE)}" target="_blank" rel="noopener">the <i>Technique</i></a>.`;
    } else note = `No pictures of ${y0 === y1 ? 'this year' : 'these years'} have been found yet.`;
    return `<section class="yk-yr yk-gap" data-y="${y0}" data-y1="${y1}"><h3 class="yk-yh"><span class="yk-yn">${label}</span></h3><p class="yk-gapnote">${note}</p></section>`;
  }

  // pictures across at a level, for the grid's width now
  across(level = this.level) {
    const w = this.scroller.clientWidth || innerWidth;
    if (w < 600) return ACROSS_PHONE[level];
    return Math.max(2, Math.round(w / TILE_WIDE[level]));
  }
  applyLevel() {
    const n = this.across();
    this.el.style.setProperty('--yk-across', n);
    this.el.dataset.across = n <= 2 ? 'big' : n <= 4 ? 'mid' : 'small';
    this.layout();
  }

  // where each section starts (for the year in the head and the bar at the edge)
  layout() {
    const secs = this.allEl.children;
    // (the grid ends at least a screen below the last year's start, so that a jump to a year with
    // few pictures, 2026's five, brings it to the top and names it in the head)
    const last = secs[secs.length - 1];
    if (last) this.allEl.style.paddingBottom = `calc(env(safe-area-inset-bottom) + ${Math.max(96, Math.round(this.scroller.clientHeight - last.offsetHeight))}px)`;
    this.offs = [];
    for (const el of secs) this.offs.push({ y: +el.dataset.y, y1: +el.dataset.y1, top: el.offsetTop, el });
    this.drawTicks();
    this.onScroll(true);
  }
  secAt(top) {
    const o = this.offs; let lo = 0, hi = o.length - 1, k = 0;
    while (lo <= hi) { const m = (lo + hi) >> 1; if (o[m].top <= top) { k = m; lo = m + 1; } else hi = m - 1; }
    return o[k];
  }
  secOf(y) {
    for (const s of this.offs) if (y <= s.y1) return s;
    return this.offs[this.offs.length - 1];
  }
  jump(y, smooth = false) {
    const s = this.secOf(Math.max(YEAR0, Math.min(YEAR1, y)));
    if (!s) return;
    this.scroller.scrollTo({ top: s.top, behavior: smooth ? 'smooth' : 'auto' });
    this.onScroll(true);
  }
  // the year at the top of the grid: in the head, and the bar's place
  onScroll(now = false) {
    if (!now) { if (this.raf) return; this.raf = requestAnimationFrame(() => { this.raf = 0; this.onScroll(true); }); return; }
    const sc = this.scroller;
    const s = this.secAt(sc.scrollTop + 12);
    // (the head's count only once the year's own heading, which has it too, has scrolled away)
    if (s) this.$('.yk-count').classList.toggle('dup', sc.scrollTop - s.top < 34);
    if (s && s !== this.sec) {
      this.sec = s; this.year = s.y;
      this.$('.yk-year').textContent = s.y === s.y1 ? s.y : `${s.y}–${s.y1}`;
      const n = this.cnt(s.y);
      this.$('.yk-count').textContent = n ? `${n} picture${n === 1 ? '' : 's'}` : '';
      this.syncURL();
    }
    const max = sc.scrollHeight - sc.clientHeight, f = max > 0 ? sc.scrollTop / max : 0;
    const track = this.$('.yk-scrub'), th = this.$('.yk-thumb');
    const room = track.clientHeight - th.offsetHeight;
    th.style.transform = `translateY(${Math.round(f * room)}px)`;
    this.$('.yk-bubble').textContent = this.$('.yk-year').textContent;
    this.$('.yk-bubble').style.transform = `translateY(${Math.round(f * room)}px)`;
  }

  // ------------------------------------------- the bar at the right edge --
  drawTicks() {
    const sc = this.scroller, track = this.$('.yk-scrub'), ticks = this.$('.yk-ticks');
    const max = sc.scrollHeight - sc.clientHeight, room = track.clientHeight - this.$('.yk-thumb').offsetHeight;
    if (max <= 0 || room <= 0) { ticks.innerHTML = ''; return; }
    let last = -99;
    const out = [];
    for (let d = Math.ceil(YEAR0 / 10) * 10; d <= YEAR1; d += 10) {
      const s = this.secOf(d);
      const px = Math.round(Math.min(1, s.top / max) * room);
      if (px - last < 22) continue;     // (where the years are thin, the decades crowd: one in a while)
      last = px;
      out.push(`<span style="top:${px}px">${d}</span>`);
    }
    ticks.innerHTML = out.join('');
  }
  scrubTo(clientY) {
    const sc = this.scroller, track = this.$('.yk-scrub'), th = this.$('.yk-thumb');
    const r = track.getBoundingClientRect(), room = r.height - th.offsetHeight;
    const f = Math.max(0, Math.min(1, (clientY - r.top - th.offsetHeight / 2) / Math.max(1, room)));
    sc.scrollTop = f * (sc.scrollHeight - sc.clientHeight);
    this.onScroll(true);
  }

  // ---------------------------------------------------- the years at once --
  buildPicker() {
    const rows = [];
    for (let d = Math.floor(YEAR0 / 10) * 10; d <= YEAR1; d += 10) {
      const cells = [];
      for (let y = d; y < d + 10; y++) {
        if (y < YEAR0 || y > YEAR1) { cells.push('<span></span>'); continue; }
        const n = this.cnt(y);
        cells.push(`<button type="button" data-y="${y}" class="${n ? 'has' : 'none'}" aria-label="${y}: ${n ? n + ' picture' + (n === 1 ? '' : 's') : 'no pictures'}">${y}<small>${n || ''}</small></button>`);
      }
      rows.push(`<div class="yk-dec"><span class="yk-decl">${d}s</span><div class="yk-decy">${cells.join('')}</div></div>`);
    }
    this.picker.innerHTML = `<div class="yk-pk" role="dialog" aria-label="Choose a year"><div class="yk-pkhead"><span>Choose a year</span>`
      + `<button type="button" class="yk-btn yk-pkclose" aria-label="Close the years"><svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="2"><path d="M3 3l10 10M13 3L3 13"/></svg></button></div>`
      + `<div class="yk-pkbody">${rows.join('')}</div></div>`;
  }
  openPicker() {
    if (!this.built) return;
    this.picker.hidden = false;
    this.el.classList.add('picking');
    this.$('.yk-yearbtn').setAttribute('aria-expanded', 'true');
    this.picker.querySelectorAll('button[data-y]').forEach((b) => b.classList.toggle('cur', !!this.sec && +b.dataset.y >= this.sec.y && +b.dataset.y <= this.sec.y1));
    const cur = this.picker.querySelector('button.cur');
    const body = this.picker.querySelector('.yk-pkbody');
    if (cur) body.scrollTop = cur.closest('.yk-dec').offsetTop - body.clientHeight / 2 + 24;
    (cur || this.picker.querySelector('button[data-y]'))?.focus({ preventScroll: true });
  }
  closePicker() {
    if (this.picker.hidden) return;
    const had = this.picker.contains(document.activeElement);
    this.picker.hidden = true;
    this.el.classList.remove('picking');
    this.$('.yk-yearbtn').setAttribute('aria-expanded', 'false');
    if (had) this.$('.yk-yearbtn').focus({ preventScroll: true });
  }

  // --------------------------------------------------- bigger and smaller --
  // to a level, the picture under `at` (a point of the screen) kept under it; the pictures in view
  // glide from where they were to where they are now
  setLevel(level, at = null) {
    level = Math.max(0, Math.min(ACROSS_PHONE.length - 1, level));
    const sc = this.scroller, scale = this.pinchScale || 1;
    if (level === this.level && scale === 1) return;
    const sr = sc.getBoundingClientRect();
    const p = at || { x: sr.left + sr.width / 2, y: sr.top + sr.height / 3 };
    // the anchor: the picture at the point, and where on it the point is; in a run of steps at
    // the same point (three presses of +, a pinch in two goes), the picture the run began with,
    // so that it stays at the point however the rows reflow
    let anchor = null;
    const now = performance.now(), run = this.zoomRun;
    if (run && now - run.t < 1500 && Math.abs(run.x - p.x) < 6 && Math.abs(run.y - p.y) < 6) {
      const r = this.allEl.querySelector(`.yk-tile[data-i="${run.i}"]`)?.getBoundingClientRect();
      if (r && r.top <= p.y && r.bottom >= p.y) anchor = { i: run.i, fy: (p.y - r.top) / r.height };   // (not scrolled away since)
    }
    const t0 = anchor ? null : document.elementFromPoint(p.x, p.y)?.closest?.('.yk-tile');
    if (t0) { const r = t0.getBoundingClientRect(); anchor = { i: t0.dataset.i, fy: (p.y - r.top) / r.height }; }
    this.zoomRun = anchor ? { i: anchor.i, x: p.x, y: p.y, t: now } : null;
    const before = new Map();
    for (const t of this.tilesInView()) before.set(t.dataset.i, t.getBoundingClientRect());
    this.allEl.style.transform = ''; this.allEl.style.transformOrigin = ''; this.pinchScale = 1;
    this.level = level;
    try { localStorage.setItem('gt-yb-level', String(level)); } catch (e) { /* ignore */ }
    this.applyLevel();
    if (anchor) {
      const t = this.allEl.querySelector(`.yk-tile[data-i="${anchor.i}"]`);
      if (t) { const r = t.getBoundingClientRect(); sc.scrollTop += r.top + r.height * anchor.fy - p.y; }
    }
    this.onScroll(true);
    for (const t of this.tilesInView()) {
      const a = before.get(t.dataset.i); if (!a) continue;
      const b = t.getBoundingClientRect(); if (!b.width) continue;
      t.animate?.([{ transform: `translate(${a.left - b.left}px, ${a.top - b.top}px) scale(${a.width / b.width}, ${a.height / b.height})` }, { transform: 'none' }],
        { duration: 240, easing: 'cubic-bezier(.2,.7,.2,1)' });
    }
  }
  tilesInView() {
    const sc = this.scroller, top = sc.scrollTop - 40, bot = sc.scrollTop + sc.clientHeight + 40, out = [];
    for (const s of this.offs) {
      if (s.top > bot) break;
      const end = s.top + s.el.offsetHeight;
      if (end < top) continue;
      for (const t of s.el.querySelectorAll('.yk-tile')) { if (out.length > 160) return out; out.push(t); }
    }
    return out;
  }

  // ------------------------------------------------------- full screen --
  show(i) {
    const all = this.all, it = all[i]; if (!it) return;
    // the viewer gets the pictures round this one, a few years either way (a phone does not lay
    // out two thousand slides for one look), at most 120 each side, whole years
    let a = Math.max(0, i - 120), b = Math.min(all.length - 1, i + 120);
    while (a > 0 && a < i && all[a - 1].y === all[a].y) a--;
    while (b < all.length - 1 && b > i && all[b + 1].y === all[b].y) b++;
    const list = all.slice(a, b + 1).map(({ y, r }, k) => ({ src: r.src, cap: r.cap, year: y, credit: r.credit, licence: r.licence, page: r.page, i: a + k }));
    this.app.ui.openGallery?.(list, i - a, '', { byYear: true, onClose: (k) => this.reveal(a + k), action: (ph) => this.mapAction(ph.i) });
  }
  // back from the viewer: the picture last looked at is in view in the grid
  reveal(i) {
    if (!this.isOpen()) return;
    const t = this.allEl.querySelector(`.yk-tile[data-i="${i}"]`); if (!t) return;
    const sc = this.scroller, r = t.getBoundingClientRect(), sr = sc.getBoundingClientRect();
    if (r.top < sr.top + 8 || r.bottom > sr.bottom - 70) sc.scrollTop += r.top - sr.top - (sr.height - r.height) / 2;
    this.onScroll(true);
    t.focus({ preventScroll: true });
  }

  // a word on the pinch, the first two times on a touch screen
  hint() {
    if (!matchMedia('(pointer: coarse)').matches) return;
    let n = 0;
    try { n = parseInt(localStorage.getItem('gt-yb-hint') || '0', 10); localStorage.setItem('gt-yb-hint', String(n + 1)); } catch (e) { return; }
    if (n >= 2) return;
    this.say('Pinch for bigger or smaller pictures', 3200);
  }
  // a word in the bubble over the grid
  say(text, ms = 2200) {
    const h = this.$('.yk-hint');
    h.textContent = text;
    h.classList.add('on');
    clearTimeout(this.hintT); this.hintT = setTimeout(() => h.classList.remove('on'), ms);
  }

  // -------------------------------------------------------------- wiring --
  wire() {
    const $ = this.$, sc = this.scroller;
    $('.yk-close').addEventListener('click', () => this.close());
    $('.yk-share').addEventListener('click', () => this.share());
    $('.yk-back').addEventListener('click', () => this.close());
    $('.yk-yearbtn').addEventListener('click', () => (this.picker.hidden ? this.openPicker() : this.closePicker()));
    sc.addEventListener('scroll', () => { this.onScroll(); this.el.classList.add('scrolling'); clearTimeout(this.scT); this.scT = setTimeout(() => this.el.classList.remove('scrolling'), 900); }, { passive: true });
    $('.yk-kinds')?.addEventListener('click', (e) => { const b = e.target.closest('button[data-k]'); if (b) this.setCat(b.dataset.k); });
    sc.addEventListener('click', (e) => {
      if (performance.now() - (this.pinchT || 0) < 400) return;
      const ab = e.target.closest('.yk-allbtn');
      if (ab) { this.setCat('all', +ab.dataset.y || undefined); return; }
      const t = e.target.closest('.yk-tile'); if (t) this.show(+t.dataset.i);
    });
    // the years at once: a year, or the dark round them
    this.picker.addEventListener('click', (e) => {
      const b = e.target.closest('button[data-y]');
      if (b) { this.closePicker(); this.jump(+b.dataset.y); return; }
      if (e.target.closest('.yk-pkclose') || !e.target.closest('.yk-pk')) this.closePicker();
    });
    // the bar at the edge: touch it anywhere, drag it
    const track = $('.yk-scrub');
    let dragging = false;
    track.addEventListener('pointerdown', (e) => {
      dragging = true; track.setPointerCapture?.(e.pointerId);
      this.el.classList.add('scrubbing'); this.scrubTo(e.clientY); e.preventDefault();
    });
    track.addEventListener('pointermove', (e) => { if (dragging) this.scrubTo(e.clientY); });
    const up = () => { if (!dragging) return; dragging = false; setTimeout(() => this.el.classList.remove('scrubbing'), 500); };
    track.addEventListener('pointerup', up); track.addEventListener('pointercancel', up);
    // a pinch on the grid: the pictures follow the fingers, and settle at the nearest level
    let pin = null;
    const dist = (t) => Math.hypot(t[0].clientX - t[1].clientX, t[0].clientY - t[1].clientY);
    sc.addEventListener('touchstart', (e) => {
      if (e.touches.length !== 2) return;
      const t = e.touches, mx = (t[0].clientX + t[1].clientX) / 2, my = (t[0].clientY + t[1].clientY) / 2;
      const ar = this.allEl.getBoundingClientRect();
      pin = { d0: Math.max(10, dist(t)), mx, my, s: 1 };
      this.allEl.style.transformOrigin = `${mx - ar.left}px ${my - ar.top}px`;
    }, { passive: true });
    sc.addEventListener('touchmove', (e) => {
      if (!pin || e.touches.length !== 2) return;
      if (e.cancelable) e.preventDefault();
      // (past the last level either way the pictures give a little, no more)
      let s = dist(e.touches) / pin.d0;
      const lo = this.level === ACROSS_PHONE.length - 1 ? 0.9 : 0.4, hi = this.level === 0 ? 1.1 : 2.6;
      s = Math.max(lo, Math.min(hi, s));
      pin.s = s; this.pinchScale = s;
      this.allEl.style.transform = `scale(${s})`;
    }, { passive: false });
    const endPinch = () => {
      if (!pin) return;
      const p = pin; pin = null; this.pinchT = performance.now();
      const steps = Math.round(Math.log(p.s) / Math.log(STEP));
      this.setLevel(this.level - steps, { x: p.mx, y: p.my });
      if (!steps) { this.allEl.style.transform = ''; this.allEl.style.transformOrigin = ''; this.pinchScale = 1; }
    };
    sc.addEventListener('touchend', (e) => { if (pin && e.touches.length < 2) endPinch(); });
    sc.addEventListener('touchcancel', endPinch);
    // ctrl and the wheel (a laptop's pinch): a level at a time, at the pointer
    let acc = 0, accT = 0;
    sc.addEventListener('wheel', (e) => {
      if (!e.ctrlKey && !e.metaKey) return;
      e.preventDefault();
      if (performance.now() - accT > 400) acc = 0;
      accT = performance.now(); acc += e.deltaY;
      if (Math.abs(acc) < 40) return;
      this.setLevel(this.level + (acc > 0 ? 1 : -1), { x: e.clientX, y: e.clientY }); acc = -Math.sign(acc) * 200;
    }, { passive: false });
    addEventListener('resize', () => { if (this.isOpen() && this.built) { const y = this.year; this.applyLevel(); if (y != null) this.jump(y); } });
    // keys: taken before the map's while the yearbook is open
    addEventListener('keydown', (e) => {
      if (e.metaKey || e.ctrlKey || e.altKey || typing(e)) return;
      if (document.body.classList.contains('lb-open')) return;
      if (e.code === 'KeyY') { e.preventDefault(); this.isOpen() ? this.close() : this.open(); return; }
      if (!this.isOpen() || !this.built) return;
      const take = () => { e.preventDefault(); e.stopImmediatePropagation(); };
      if (e.key === 'Tab') {             // (a modal: the focus goes round inside it)
        const box = this.picker.hidden ? this.el : this.picker;
        const f = [...box.querySelectorAll('button, a[href]')].filter((b) => !b.disabled && b.offsetParent && b.getBoundingClientRect().height);
        const i = f.indexOf(document.activeElement);
        if (!f.length) { take(); return; }
        if (e.shiftKey && i <= 0) { take(); f[f.length - 1].focus(); } else if (!e.shiftKey && (i === -1 || i === f.length - 1)) { take(); f[0].focus(); }
        return;
      }
      const yearStep = (dir) => {
        const k = this.offs.indexOf(this.sec), s = this.offs[Math.max(0, Math.min(this.offs.length - 1, k + dir))];
        if (s) this.jump(s.y);
      };
      switch (e.key) {
        case 'Escape': take(); if (!this.picker.hidden) this.closePicker(); else this.close(); break;
        case 'ArrowRight': take(); yearStep(1); break;
        case 'ArrowLeft': take(); yearStep(-1); break;
        case '+': case '=': take(); this.setLevel(this.level - 1); break;
        case '-': case '_': take(); this.setLevel(this.level + 1); break;
        case 'w': case 'W': case 'a': case 'A': case 's': case 'S': case 'd': case 'D': e.stopImmediatePropagation(); break;   // no panning the map behind
        case 'ArrowUp': case 'ArrowDown': case 'PageUp': case 'PageDown': case 'Home': case 'End': case ' ':
          e.stopImmediatePropagation();  // (the grid scrolls; the map behind does not move)
          if (!this.el.contains(document.activeElement) || document.activeElement === this.el) sc.focus({ preventScroll: true });
          break;
      }
    }, true);
  }
}
