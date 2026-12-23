// DOM wiring for the page: places list, info card, toolbar,
// cutaway bar, settings, help, compass and walk HUD. The page supplies the
// markup (see gatech/index.html); the app supplies places, names and actions.
import { swipeToClose } from './back.js';
import { typing } from '../engine/util.js';

const $ = (id) => document.getElementById(id);

// The page magnified by the browser's pinch (left so by the photograph viewer, or by a browser that
// ignores touch-action) is put back to its own size: a largest scale of 1 in the viewport's line
// makes the browser do it, and the line is then given back so the viewer can be magnified again.
function unzoomPage() {
  const vv = window.visualViewport, b = document.body;
  if (!vv || vv.scale <= 1.01 || b.classList.contains('lb-open')) { b.classList.remove('page-zoomed'); return; }
  b.classList.add('page-zoomed');
  const m = document.querySelector('meta[name=viewport]');
  if (!m || m.dataset.own) return;
  m.dataset.own = m.content; m.content = m.dataset.own + ', maximum-scale=1';
  setTimeout(() => { m.content = m.dataset.own; delete m.dataset.own; if (vv.scale <= 1.01) b.classList.remove('page-zoomed'); }, 400);
}
let unzoomT = 0;
window.visualViewport?.addEventListener('resize', () => { clearTimeout(unzoomT); unzoomT = setTimeout(unzoomPage, 250); });

export function createUI(app, act) {
  const { state, cfg } = app;
  const PLACES = app.places, GROUPS = app.groups;
  const key = (k) => `${cfg.id}-${k}`;
  const eras = cfg.eras;
  const coarse = matchMedia('(pointer: coarse)').matches;
  let toastT = 0, placeT = 0;

  // ---------------------------------------------------------- places ---
  const list = $('placeList');
  const items = new Map();
  // a name in Greek capitals alone (a chapter house: ΑΔΧ) is also given spelled out, to read and to search
  const GREEK = { Α: 'Alpha', Β: 'Beta', Γ: 'Gamma', Δ: 'Delta', Ε: 'Epsilon', Ζ: 'Zeta', Η: 'Eta', Θ: 'Theta', Ι: 'Iota', Κ: 'Kappa', Λ: 'Lambda', Μ: 'Mu',
    Ν: 'Nu', Ξ: 'Xi', Ο: 'Omicron', Π: 'Pi', Ρ: 'Rho', Σ: 'Sigma', Τ: 'Tau', Υ: 'Upsilon', Φ: 'Phi', Χ: 'Chi', Ψ: 'Psi', Ω: 'Omega' };
  const spelled = (name) => (/^[\u0391-\u03A9\s]+$/.test(name) ? [...name].map((c) => GREEK[c] || '').filter(Boolean).join(' ') : '');
  // (a long list: each group folds under its heading, which stays in view and says how many it holds)
  for (const g of GROUPS) {
    const mine = PLACES.filter((q) => q.group === g.id);
    if (!mine.length) continue;
    const sec = document.createElement('div');
    sec.className = 'pl-group collapsed';
    const h = document.createElement('h3');
    const hb = document.createElement('button'); hb.type = 'button'; hb.setAttribute('aria-expanded', 'false');
    hb.innerHTML = '<span class="pl-gn"></span><span class="pl-n"></span><svg viewBox="0 0 16 16" aria-hidden="true"><path d="M4 6l4 4 4-4" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>';
    hb.querySelector('.pl-gn').textContent = g.name; hb.querySelector('.pl-n').textContent = mine.length;
    hb.addEventListener('click', () => { const c = sec.classList.toggle('collapsed'); hb.setAttribute('aria-expanded', String(!c)); });
    h.appendChild(hb); sec.appendChild(h);
    for (const p of mine) {
      const b = document.createElement('button');
      b.className = `pl-item k-${p.kind}`;
      b.setAttribute('role', 'listitem');
      b.innerHTML = `<span class="dot"></span><span class="nm"></span>${p.era === 'today' ? '<span class="tag">today</span>' : ''}`;
      b.querySelector('.nm').textContent = p.name;
      const sp = spelled(p.name);
      if (sp) { const t = document.createElement('span'); t.className = 'tag'; t.textContent = sp; b.appendChild(t); p.nameQ = (p.name + ' ' + sp).toLowerCase(); }
      b.addEventListener('click', () => { act.selectPlace(p.id); if (mobile()) togglePlaces(false); });
      sec.appendChild(b);
      items.set(p.id, { b, p, sec });
    }
    list.appendChild(sec);
  }
  const none = document.createElement('p'); none.className = 'pl-none hidden'; none.setAttribute('role', 'status');
  list.appendChild(none);
  $('search').addEventListener('input', (e) => {
    const q = e.target.value.trim().toLowerCase();
    let n = 0;
    for (const { b, p } of items.values()) {
      // (the description without its citations in brackets: "library" should not find every
      // building whose source is the Library of Congress)
      const hit = !q || (p.nameQ ??= p.name.toLowerCase()).includes(q) || (p.descQ ??= (p.desc || '').replace(/\([^)]*\)/g, '').toLowerCase()).includes(q);
      b.classList.toggle('hidden', !hit);
      if (hit) n++;
    }
    list.classList.toggle('searching', !!q);       // (while searching every group is open)
    // (a heading counts what is listed under it: while searching, the matches)
    for (const sec of list.querySelectorAll('.pl-group')) {
      const m = sec.querySelectorAll('.pl-item:not(.hidden)').length;
      sec.classList.toggle('hidden', !m);
      sec.querySelector('.pl-n').textContent = m;
    }
    none.textContent = n ? '' : `No places match “${e.target.value.trim()}”.`;
    none.classList.toggle('hidden', !!n);
  });
  // (Esc in the search box: empty it first, then put the list away)
  $('search').addEventListener('keydown', (e) => {
    if (e.key !== 'Escape') return;
    e.stopPropagation();
    if (e.target.value) { e.target.value = ''; e.target.dispatchEvent(new Event('input')); } else { e.target.blur(); togglePlaces(false); }
  });
  // the list opens ready to type in (not on a touch screen, where that would bring the keyboard up)
  const focusSearch = () => { if (!coarse) setTimeout(() => $('search').focus({ preventScroll: true }), 30); };
  // the group of the place on show is open
  const openGroupOf = (id) => { const it = items.get(id); if (it) { it.sec.classList.remove('collapsed'); it.sec.querySelector('h3 button')?.setAttribute('aria-expanded', 'true'); } };
  const mobile = () => innerWidth <= 860;
  const togglePlaces = (open) => {
    const el = $('places');
    if (!mobile()) {
      const o = open ?? document.body.classList.contains('places-collapsed');
      document.body.classList.toggle('places-collapsed', !o);
      $('placesBtn').setAttribute('aria-expanded', String(o));
      try { localStorage.setItem(key('places'), o ? '1' : '0'); } catch (e) { /* ignore */ }
      if (o && open === undefined) focusSearch();
      return;
    }
    const o = open ?? !el.classList.contains('open');
    const was = el.classList.contains('open');
    el.classList.toggle('open', o);
    $('placesBtn').setAttribute('aria-expanded', String(o));
    if (o && !was) focusSearch();
    if (o && !$('info').classList.contains('hidden')) hideInfo();
  };
  let placesPref = null;
  try { placesPref = localStorage.getItem(key('places')); } catch (e) { /* ignore */ }
  if (placesPref !== '1') document.body.classList.add('places-collapsed');
  if (new URLSearchParams(location.search).has('noplaces')) document.body.classList.add('places-collapsed');
  if (new URLSearchParams(location.search).has('clean')) document.body.classList.add('clean');
  $('placesBtn').addEventListener('click', () => togglePlaces());
  $('placesClose').addEventListener('click', () => togglePlaces(false));

  // ------------------------------------------------------------ info ---
  const groupName = Object.fromEntries(GROUPS.map((g) => [g.id, g.name]));
  // first sentence (or two short ones) as the summary; the rest behind "More"
  const summary = (t) => {
    const parts = t.split(/(?<=[.!?])\s+/).map((x) => x + ' ');
    let out = parts[0];
    if (out.length < 70 && parts[1]) out += parts[1];
    return out.trim();
  };
  let shownP = null;
  function showInfo(p) {
    $('toast')?.classList.remove('on');      // (a passing note would sit over the card)
    for (const { b } of items.values()) b.classList.remove('sel');
    items.get(p.id)?.b.classList.add('sel');
    openGroupOf(p.id);
    $('infoKicker').textContent = groupName[p.group] || '';
    $('infoTitle').textContent = p.name;
    const short = summary(p.desc);
    const rest = p.desc.slice(short.length).trim();
    $('infoDesc').textContent = short;
    $('infoMore').textContent = rest;
    const dl = $('infoFacts');
    dl.innerHTML = '';
    for (const [k, v] of p.facts || []) {
      const dt = document.createElement('dt'); dt.textContent = k;
      const dd = document.createElement('dd'); dd.textContent = v;
      dl.append(dt, dd);
    }
    // photographs, where the spot has them: a strip that scrolls sideways, each with its credit
    let strip = $('infoPhotos');
    if (!strip) { strip = document.createElement('div'); strip.id = 'infoPhotos'; strip.className = 'photos'; $('infoDesc').after(strip); }
    // a spot with more than one set of photographs (the stadium: the stands, and the game being
    // played) gets a switch between them over the strip
    let sw = $('infoPhotoSets');
    if (!sw) { sw = document.createElement('div'); sw.id = 'infoPhotoSets'; sw.className = 'ph-sets'; sw.setAttribute('role', 'tablist'); strip.before(sw); }
    const sets = (p.photoSets || []).filter((s) => s.photos && s.photos.length);
    const fill = (list) => {
      strip.innerHTML = '';
      strip.scrollLeft = 0;
      strip.hidden = !(list && list.length);
      // (each opens the photographs full screen, here: never another site)
      (list || []).forEach((ph, i) => {
        const fig = document.createElement('figure');
        const a = document.createElement('button'); a.type = 'button'; a.className = 'ph-open'; a.setAttribute('aria-label', 'Open photograph ' + (i + 1) + ' full screen');
        a.addEventListener('click', (e) => { e.preventDefault(); openGallery(list, i, p.name); });
        const img = document.createElement('img'); img.loading = 'lazy'; img.decoding = 'async'; img.src = ph.thumb || ph.src; img.alt = ph.cap || p.name;
        img.addEventListener('error', () => fig.remove());
        a.appendChild(img);
        const cap = document.createElement('figcaption');
        cap.textContent = [ph.year, ph.credit, ph.licence].filter(Boolean).join(' · ');
        cap.title = ph.cap || '';
        fig.append(a, cap);
        strip.appendChild(fig);
      });
    };
    sw.innerHTML = '';
    sw.hidden = sets.length < 2;
    if (sets.length > 1) {
      sets.forEach((s, k) => {
        const b = document.createElement('button'); b.type = 'button'; b.setAttribute('role', 'tab');
        b.innerHTML = `${s.label} <span>${s.photos.length}</span>`;
        b.setAttribute('aria-selected', String(k === 0));
        b.addEventListener('click', () => {
          sw.querySelectorAll('button').forEach((x) => x.setAttribute('aria-selected', String(x === b)));
          fill(s.photos);
        });
        sw.appendChild(b);
      });
      fill(sets[0].photos);
    } else fill(p.photos);
    // the card's actions, quietly: "Read more" under the description; a place's own extras (the
    // stadium's tour, game day) as small chips; one row of the main ones, sharing as an icon
    const info = $('info');
    const ICON = {
      dir: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M21.7 11.3 12.7 2.3a1 1 0 0 0-1.4 0l-9 9a1 1 0 0 0 0 1.4l9 9a1 1 0 0 0 1.4 0l9-9a1 1 0 0 0 0-1.4zM14 14.5V12h-4v3H8v-4a1 1 0 0 1 1-1h5V7.5l3.5 3.5-3.5 3.5z"/></svg>',
      walk: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M13.5 5.5a2 2 0 1 0 0-4 2 2 0 0 0 0 4zM9.8 8.9 7 23h2.1l1.8-8 2.1 2v6h2v-7.5l-2.1-2 .6-3A7.3 7.3 0 0 0 19 13v-2c-1.9 0-3.5-1-4.3-2.4l-1-1.6c-.4-.6-1-1-1.7-1-.3 0-.5.1-.8.1L6 8.3V13h2V9.6l1.8-.7"/></svg>',
      cut: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2 1 21h22L12 2zm0 4.2L19.5 19H12V6.2z"/></svg>',
      share: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M18 16a3 3 0 0 0-2.4 1.2l-6.7-3.4a3 3 0 0 0 0-1.6l6.7-3.4A3 3 0 1 0 15 7a3 3 0 0 0 .1.8L8.4 11.2a3 3 0 1 0 0 3.6l6.7 3.4A3 3 0 1 0 18 16z"/></svg>',
    };
    let rm = $('infoReadMore');
    if (!rm) {
      rm = document.createElement('button'); rm.id = 'infoReadMore'; rm.type = 'button'; rm.className = 'read-more';
      rm.addEventListener('click', () => { rm.textContent = info.classList.toggle('expanded') ? 'Less' : 'Read more'; });
      $('infoDesc').after(rm);
    }
    const hasMore = !!(rest || (p.facts && p.facts.length));
    rm.hidden = !hasMore; rm.textContent = 'Read more';
    const acts = $('infoActions');
    acts.innerHTML = '';
    const extras = (p.actions || []).filter((a) => a.icon !== 'dir');
    if (extras.length) {
      const row = document.createElement('div'); row.className = 'act-extras';
      for (const a of extras) { const b = document.createElement('button'); b.type = 'button'; b.className = 'chip-sm'; b.textContent = a.label; b.addEventListener('click', () => a.run()); row.appendChild(b); }
      acts.appendChild(row);
    }
    const main = document.createElement('div'); main.className = 'act-main';
    acts.appendChild(main);
    const btn = (label, fn, icon, cls = '') => {
      const b = document.createElement('button'); b.type = 'button'; b.className = 'act' + (cls ? ' ' + cls : '');
      b.innerHTML = (ICON[icon] || '') + `<span>${label}</span>`;
      b.addEventListener('click', fn); main.appendChild(b);
      return b;
    };
    const interior = app.isInterior(p);
    for (const a of (p.actions || []).filter((q) => q.icon === 'dir')) btn(a.label, () => a.run(), 'dir');
    if (interior && (state.mode !== 'orbit' || (!state.section && !state.xray))) btn('Cutaway', () => { act.setMode('orbit'); act.selectPlace(p.id); }, 'cut');
    if (p.walk || !interior) btn(interior ? 'Walk inside' : 'Walk here', () => app.enterWalkAt(p), 'walk');
    // (a phone's card opens short, without its photographs: how many there are, the first one
    // small, and a tap opens the card whole; guidebook 6.26)
    const allPh = sets.length > 1 ? sets.flatMap((s) => s.photos) : (p.photos || []);
    if (allPh.length) {
      const b = btn(`${allPh.length}`, () => growInfo(), null, 'act-photos');
      b.title = `${allPh.length} photograph${allPh.length === 1 ? '' : 's'}`;
      const im = document.createElement('img'); im.alt = ''; im.decoding = 'async'; im.src = allPh[0].thumb || allPh[0].src;
      im.addEventListener('error', () => im.remove());
      b.prepend(im);
      b.setAttribute('aria-label', `${allPh.length} photograph${allPh.length === 1 ? '' : 's'}: open the whole card`);
    }
    const sh = btn('', () => {
      const u = new URL(location.href); u.search = ''; u.searchParams.set('place', p.id);
      app.shareParams?.(u, p);          // (the spot's own: the year on show)
      if (navigator.share && coarse) navigator.share({ title: p.name, url: u.toString() }).catch(() => {});
      else navigator.clipboard?.writeText(u.toString()).then(() => toast('Link copied'), () => toast(u.toString()));
    }, 'share', 'act-icon');
    sh.title = 'Share a link to this place'; sh.setAttribute('aria-label', 'Share a link to this place');
    shownP = p;
    app.onInfo?.(p);                    // (a spot's own part of the card: the stories, guidebook 6.41)
    info.classList.remove('expanded', 'full', 'stories-open');
    info.scrollTop = 0;
    info.classList.remove('hidden');
    if (innerWidth <= 860) togglePlaces(false);
    // (the address names the place; the history entry's own state, back.js's, is kept)
    try { const u = new URL(location.href); u.searchParams.set('place', p.id); history.replaceState(history.state, '', u); } catch (e) { /* file:// */ }
  }
  // a phone's card has two heights (guidebook 6.26): short when it opens (the name, two lines, the
  // main actions, the map in view above it) and whole (every word, the photographs), pulled up or
  // tapped; pulled down, the whole card goes back to short, and the short one away
  function growInfo() {
    const info = $('info');
    if (info.classList.contains('hidden') || info.classList.contains('full') || innerWidth > 860) return false;
    info.classList.add('full', 'expanded');
    info.scrollTop = 0;
    return true;
  }
  function shrinkInfo() {
    const info = $('info');
    if (!info.classList.contains('full')) return false;
    info.classList.remove('full', 'expanded', 'stories-open');
    const rm = $('infoReadMore'); if (rm) rm.textContent = 'Read more';
    info.scrollTop = 0;
    return true;
  }
  // (a tap on the short card's words opens it whole; its buttons, links and photographs are their own)
  $('info').addEventListener('click', (e) => {
    if (innerWidth > 860 || $('info').classList.contains('full')) return;
    if (e.target.closest('button, a, input, select, label, figure, .info-close')) return;
    growInfo();
  });
  function hideInfo() {
    $('info').classList.add('hidden');
    app.labels.select(null);
    state.selected = null;
    for (const { b } of items.values()) b.classList.remove('sel');
    // (the address no longer names a place)
    // (a moment later: closing the card may first step back over the page's own history entry,
    // back.js, and that entry's address is the one to clear)
    clearTimeout(placeT);
    placeT = setTimeout(() => {
      if (!$('info').classList.contains('hidden')) return;
      try { const u = new URL(location.href); if (u.searchParams.has('place')) { u.searchParams.delete('place'); history.replaceState(history.state, '', u); } } catch (e) { /* file:// */ }
    }, 350);
  }
  $('infoClose').addEventListener('click', hideInfo);

  // --------------------------------------------------------- toolbar ---
  const seg = (id, fn) => {
    const el = $(id);
    el.querySelectorAll('button').forEach((b) => b.addEventListener('click', () => fn(b.dataset.v)));
    return (v) => el.querySelectorAll('button').forEach((b) => { const on = b.dataset.v === v; b.classList.toggle('on', on); b.setAttribute('aria-checked', String(on)); });
  };
  const syncMode = seg('modeSeg', (v) => act.setMode(v));
  const syncEraSeg = seg('eraSeg', (v) => act.setEra(v));
  const syncPlane = seg('secPlane', (v) => { act.setSection(true, { plane: v }); syncSectionBar(); });
  const press = (id, on) => $(id).setAttribute('aria-pressed', String(on));
  $('secBtn').addEventListener('click', () => act.setSection(!state.section));
  $('xrayBtn').addEventListener('click', () => act.setXray(!state.xray));
  $('labelsBtn').addEventListener('click', () => act.setLabels(!state.labels));
  $('helpBtn')?.addEventListener('click', () => showHelp(true));
  $('helpBtn2')?.addEventListener('click', () => { closeMore(); showHelp(true); });
  $('labelsChk').addEventListener('change', (e) => act.setLabels(e.target.checked));
  $('xrayChk')?.addEventListener('change', (e) => { closeMore(); act.setXray(e.target.checked); });
  $('tourBtn').addEventListener('click', () => { closeMore(); app.tour.active ? app.tour.stop() : app.tour.start(); });
  $('eraBtn').addEventListener('click', () => act.setEra(state.era === 'today' ? 'built' : 'today'));
  // welcome screen
  const closeWelcome = () => $('welcome').classList.add('hidden');
  $('welcomeTour').addEventListener('click', () => { closeWelcome(); app.tour.start(); });
  $('welcomeExplore').addEventListener('click', () => { closeWelcome(); });
  $('welcomeHelp').addEventListener('click', () => { closeWelcome(); showHelp(true); });
  // the menu: a drawer that slides in from the left over a dimmed map (the site's tools,
  // settings and help in one place). `hidden` on #settings is what says it is closed, at once
  // (Back, Esc and the tests read it); `closing` only keeps it drawn while it slides away.
  // The keyboard goes into it when it opens (Tab stays inside) and back to the button when the
  // keyboard closed it; closed with a finger or the mouse, the keys go back to the map.
  let menuT = 0, menuOpener = null;
  const menuKids = () => [...$('settings').querySelectorAll('button, [href], input, select, summary')].filter((el) => el.offsetParent && el.tabIndex >= 0);
  function closeMore(o) {
    const s = $('settings'), sc = $('drawerScrim');
    if (s.classList.contains('hidden')) return;
    const inside = s.contains(document.activeElement);
    s.classList.add('hidden'); sc?.classList.add('hidden');
    press('settingsBtn', false); $('settingsBtn').setAttribute('aria-expanded', 'false');
    document.body.classList.remove('menu-open');
    if (!matchMedia('(prefers-reduced-motion: reduce)').matches) {
      s.classList.add('closing'); sc?.classList.add('closing');
      clearTimeout(menuT); menuT = setTimeout(() => { s.classList.remove('closing'); sc?.classList.remove('closing'); }, 200);
    }
    if (o?.keys && menuOpener?.isConnected) menuOpener.focus();
    else if (inside) document.activeElement.blur();
    menuOpener = null;
  }
  function openMore() {
    app.yearbook?.close?.();
    if (innerWidth <= 860) togglePlaces(false);
    const s = $('settings'), sc = $('drawerScrim');
    clearTimeout(menuT); s.classList.remove('closing'); sc?.classList.remove('closing');
    menuOpener = $('settingsBtn');
    s.classList.remove('hidden'); sc?.classList.remove('hidden');
    press('settingsBtn', true); $('settingsBtn').setAttribute('aria-expanded', 'true');
    document.body.classList.add('menu-open');
    const body = s.querySelector('.dr-body'); if (body) body.scrollTop = 0;
    $('menuClose')?.focus({ preventScroll: true });
  }
  // (a click made with a key has no detail: Enter or Space on the ×)
  $('menuClose')?.addEventListener('click', (e) => closeMore({ keys: e.detail === 0 }));
  $('drawerScrim')?.addEventListener('click', () => closeMore());
  $('settings').addEventListener('keydown', (e) => {
    if (e.key !== 'Tab') return;
    const k = menuKids(); if (!k.length) return;
    const first = k[0], last = k[k.length - 1];
    if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
    else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
  });
  // (every item of the menu does its thing and puts the menu away)
  $('settings').addEventListener('click', (e) => { if (e.target.closest('.dr-item')) closeMore(); });
  $('menuYearbook')?.addEventListener('click', () => app.yearbook?.open());
  $('menuTour')?.addEventListener('click', () => setTimeout(() => $('tourBtn').click(), 0));
  $('menuPlaces')?.addEventListener('click', () => setTimeout(() => { if (!$('places').classList.contains('open') || innerWidth > 860) $('placesBtn').click(); }, 0));
  $('menuDirections')?.addEventListener('click', () => setTimeout(() => (app.directions?.open ? app.directions.open() : $('dirBtn')?.click()), 0));
  $('helpClose').addEventListener('click', () => showHelp(false));
  $('help').addEventListener('click', (e) => { if (e.target.id === 'help') showHelp(false); });
  $('settingsBtn').addEventListener('click', () => ($('settings').classList.contains('hidden') ? openMore() : closeMore()));

  // time of day: limit the slider to daylight (plus twilight) for the date
  const timeSlider = $('timeSlider');
  const fmt = (h) => { const hh = Math.floor(h), mm = Math.round((h - hh) * 60); return `${String(hh + (mm === 60 ? 1 : 0)).padStart(2, '0')}:${String(mm % 60).padStart(2, '0')}`; };
  const timeSlider2 = $('timeSlider2');
  function setDayRange() {
    const { rise, set } = app.sky.dayInfo();
    for (const t of [timeSlider, timeSlider2]) { t.min = (rise - 0.5).toFixed(2); t.max = (set + 0.5).toFixed(2); }
  }
  setDayRange();
  const keepTime = (h) => { try { sessionStorage.setItem(key('time'), String(h)); } catch (e) { /* ignore */ } };
  timeSlider.addEventListener('input', () => { act.setTime(parseFloat(timeSlider.value)); keepTime(timeSlider.value); });
  timeSlider2.addEventListener('input', () => { act.setTime(parseFloat(timeSlider2.value)); keepTime(timeSlider2.value); });
  // (a slider dragged with the mouse gives the keyboard back to the map)
  addEventListener('pointerup', (e) => { if (e.pointerType === 'mouse' && e.target?.type === 'range') e.target.blur(); });
  const syncTime = (h) => { timeSlider.value = h; timeSlider2.value = h; $('timeOut').textContent = fmt(h); $('timeOut2').textContent = fmt(h); };

  // ------------------------------------------------------- cutaway bar ---
  const off = $('secOffset');
  function syncSectionBar() {
    const s = app.section;
    $('secTarget').value = s.target;
    syncPlane(s.plane);
    const [lo, hi] = s.range();
    off.min = lo.toFixed(1); off.max = hi.toFixed(1); off.value = s.offset;
    const L = cfg.section?.labels || { x: 'Move cut  W ↔ E', z: 'Move cut  N ↔ S' };
    $('secOffsetLabel').textContent = L[s.plane];
  }
  $('secTarget').addEventListener('change', (e) => {
    const sel = PLACES.find((q) => q.id === state.selected);
    if (sel && sel.struct && sel.struct !== e.target.value) hideInfo();
    act.setSection(true, { target: e.target.value }); syncSectionBar();
  });
  off.addEventListener('input', () => { app.section.set({ offset: parseFloat(off.value) }); });
  $('secFlip').addEventListener('click', () => {
    app.section.set({ flip: !app.section.flip });
    const vp = app.section.viewpoint();
    app.flyTo(new app.camera.position.constructor(...vp.pos), new app.camera.position.constructor(...vp.target));
  });
  $('secView').addEventListener('click', () => {
    const vp = app.section.viewpoint();
    app.flyTo(new app.camera.position.constructor(...vp.pos), new app.camera.position.constructor(...vp.target));
  });

  // ---------------------------------------------------------- settings ---
  const qs = $('qualitySel');
  qs.value = app.quality;
  qs.addEventListener('change', () => {
    try { localStorage.setItem(key('quality'), qs.value); } catch (e) { /* ignore */ }
    const u = new URL(location.href); u.searchParams.set('q', qs.value);
    app.shareParams?.(u, null);        // (the scene comes back at the year it was showing)
    location.href = u.toString();
  });
  const di = $('dateInput');
  const d0 = app.sky.date;
  di.value = `${d0.getFullYear()}-${String(d0.getMonth() + 1).padStart(2, '0')}-${String(d0.getDate()).padStart(2, '0')}`;
  di.addEventListener('change', () => {
    const [y, m, d] = di.value.split('-').map(Number);
    if (!y) return;
    app.sky.setDate(new Date(y, m - 1, d));
    setDayRange();
  });
  // site-specific on/off settings: <input type="checkbox" data-toggle="name">
  document.querySelectorAll('input[data-toggle]').forEach((el) => {
    const name = el.dataset.toggle;
    if (name in state.toggles) el.checked = state.toggles[name];
    // (data-keep: remembered for this visit, so a reload, or a change of quality, keeps it)
    const keep = el.hasAttribute('data-keep');
    if (keep) {
      let v = null;
      try { v = sessionStorage.getItem(key('toggle-' + name)); } catch (e) { /* ignore */ }
      if (v !== null && (v === '1') !== el.checked) { el.checked = v === '1'; act.setToggle(name, el.checked); }
    }
    el.addEventListener('change', () => {
      act.setToggle(name, el.checked);
      if (keep) try { sessionStorage.setItem(key('toggle-' + name), el.checked ? '1' : '0'); } catch (e) { /* ignore */ }
    });
  });
  $('nowBtn').addEventListener('click', () => {
    const { date, hours: h } = app.sky.siteNow();
    app.sky.setDate(date);
    setDayRange();
    act.setTime(Math.min(Math.max(h, parseFloat(timeSlider.min)), parseFloat(timeSlider.max)));
    di.value = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
    toast(h < parseFloat(timeSlider.min) || h > parseFloat(timeSlider.max) ? `It is night in ${cfg.name} — showing twilight` : `Sun set to the current time in ${cfg.name}`);
  });

  $('homeBtn').addEventListener('click', () => { app.tour?.active && app.tour.stop(); act.flyHome(); });

  // ---------------------------------------------------------- compass ---
  const rose = document.querySelector('#compass .rose');
  const fwd = new app.camera.position.constructor();
  $('compass').addEventListener('click', faceNorth);
  $('compass').addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') faceNorth(); });
  function faceNorth() {
    if (state.mode === 'walk') { app.walk.yaw = 0; return; }
    const t = app.controls.target, c = app.camera.position;
    const d = Math.hypot(c.x - t.x, c.z - t.z);
    app.flyTo(new c.constructor(t.x, c.y, t.z + d), t.clone(), 700);
  }
  function updateCompass(cam) {
    cam.getWorldDirection(fwd);
    const heading = Math.atan2(fwd.x, -fwd.z) * 180 / Math.PI;
    rose.style.transform = `rotate(${-heading}deg)`;
  }

  // ---------------------------------------------------------- walk HUD ---
  function setWalkHint(locked) {
    if (state.mode === 'fly') {
      if (cfg.fly?.style === 'block') {
        $('walkHint').textContent = coarse ? 'Joystick to fly · drag to look · ▲▼ up and down'
          : locked ? 'W A S D fly · Space up · Shift down · double-tap W to sprint · wheel: speed · Esc frees the mouse'
            : cfg.fly.lock === false ? 'Drag to look · W A S D fly · Space up · Shift down · wheel: speed · click a building for its story · Esc to leave'
              : 'Click the view to look with the mouse · W A S D fly · Space up · Shift down';
        return;
      }
      $('walkHint').textContent = coarse ? 'Joystick to fly · drag to look · ▲▼ climb' : 'W A S D fly · Q / E down, up · drag to look · Shift faster';
      return;
    }
    // a spot may word its own (cfg.walkHint: { touch, mouse })
    $('walkHint').textContent = coarse
      ? (cfg.walkHint?.touch || 'Joystick to move · drag to look · tap Explore to leave')
      : locked ? 'W A S D move · Shift run · F torch · Esc releases the mouse'
        : (cfg.walkHint?.mouse || 'Click the view to look around · W A S D to move · V or Explore to leave');
  }
  let hintT = 0;
  function flashHint() {
    const h = $('walkHint'); h.classList.remove('faded');
    clearTimeout(hintT); hintT = setTimeout(() => h.classList.add('faded'), 6000);
  }
  let whereLast = null;
  function setWhere(s) {
    if (s === whereLast) return;
    whereLast = s;
    $('whereTag').textContent = !s ? '' : state.mode === 'walk' ? 'Inside the ' + s : s;
  }

  // ------------------------------------------------------------- sync ---
  const ui = {
    showInfo,
    toast,
    closeMore,
    togglePlaces,
    showHelp,
    syncMode(m) {
      syncMode(m);
      $('walkHud').classList.toggle('hidden', m === 'orbit');
      setWalkHint(false);
      if (m !== 'orbit') flashHint();
      document.body.classList.toggle('walking', m === 'walk');
      document.body.classList.toggle('flying', m === 'fly');
      if (m !== 'walk') setWhere('');
      const sel = PLACES.find((q) => q.id === state.selected);
      if (sel && !$('info').classList.contains('hidden')) showInfo(sel);
    },
    syncEra(e) {
      syncEraSeg(e);
      const other = e === 'today' ? 'built' : 'today';
      $('eraBtnLabel').textContent = eras[other].short;
      press('eraBtn', e === 'built');
      $('eraBadge').textContent = eras[e].long;
    },
    syncXray(on) { press('xrayBtn', on); $('xrayChk').checked = on; },
    syncSection(on) {
      press('secBtn', on);
      $('sectionBar').classList.toggle('hidden', !on);
      if (on) syncSectionBar();
    },
    syncLabels(on) { press('labelsBtn', on); $('labelsChk').checked = on; },
    hideInfo, growInfo, shrinkInfo, shown: () => shownP,
    // pixels at the bottom of the screen covered by a sheet (used to re-centre the view)
    bottomCover() {
      let c = 0;
      const t = $('tour');
      if (!t.classList.contains('hidden')) c = Math.max(c, innerHeight - t.getBoundingClientRect().top);
      if (mobile()) {
        const i = $('info');
        if (!i.classList.contains('hidden')) c = Math.max(c, innerHeight - i.getBoundingClientRect().top);
      }
      return Math.max(0, c);
    },
    // how far to raise the picture so that its middle is the middle of what a sheet leaves free.
    // The dock under a phone's card covers the foot of the screen with or without the card, so
    // the card adds only half its own height (half of everything covered put the subject about
    // 60 px above the middle of the free band over a short card); the tour's card as before
    bottomLift() {
      let l = 0;
      const t = $('tour');
      if (!t.classList.contains('hidden')) l = Math.max(l, (innerHeight - t.getBoundingClientRect().top) / 2);
      if (mobile()) {
        const i = $('info');
        if (!i.classList.contains('hidden')) l = Math.max(l, i.getBoundingClientRect().height / 2);
      }
      return Math.max(0, l);
    },
    maybeShowWelcome() {
      let seen = false;
      try { seen = localStorage.getItem(key('welcome')) === '1'; } catch (e) { /* ignore */ }
      const q = new URLSearchParams(location.search);
      if (seen || q.has('still') || q.has('place') || q.has('walk') || q.has('section') || q.has('yearbook')) return;
      $('welcome').classList.remove('hidden');
      try { localStorage.setItem(key('welcome'), '1'); } catch (e) { /* ignore */ }
    },
    syncTime,
    updateCompass, setWalkHint, setWhere, toast, openGallery,
  };

  function showHelp(on) { $('help').classList.toggle('hidden', !on); if (on) $('helpClose').focus(); }

  // the photographs full screen: swipe (or scroll, or the arrows, or the arrow keys) from one to
  // the next; each with its caption, year, credit and licence. Nothing here leaves the page.
  // the photographs full screen: swipe (or ‹ ›) from one to the next; ×, Esc, a tap on the dark
  // round one, pulling it down, or the phone's Back close it. `opts.onClose(i)` hears which one
  // was in view when it closed (the yearbook's grid comes back to it)
  function openGallery(list, at = 0, title = '', opts = {}) {
    let lb = $('lightbox');
    if (!lb) {
      lb = document.createElement('div'); lb.id = 'lightbox'; lb.className = 'lightbox'; lb.setAttribute('role', 'dialog'); lb.setAttribute('aria-modal', 'true'); lb.setAttribute('aria-label', 'Photographs');
      lb.innerHTML = '<div class="lb-track"></div><div class="lb-top"><span class="lb-count"></span><button class="lb-close" type="button" aria-label="Close">×</button></div>'
        + '<button class="lb-nav lb-prev" type="button" aria-label="Previous photograph">‹</button><button class="lb-nav lb-next" type="button" aria-label="Next photograph">›</button>';
      document.body.appendChild(lb);
      const track = lb.querySelector('.lb-track');
      const close = () => {
        if (!lb.classList.contains('on')) return;
        const i = Math.round(track.scrollLeft / Math.max(1, track.clientWidth));
        lb.classList.remove('on'); document.body.classList.remove('lb-open'); unzoomPage();
        const f = lb._onClose; lb._onClose = null;
        try { f?.(i); } catch (e) { console.error(e); }
      };
      // (pulled down on a phone, at its own size: zoomed in, a finger moves the photograph instead)
      swipeToClose(lb, close, { when: () => coarse && (window.visualViewport?.scale ?? 1) <= 1.01 });
      const go = (d) => { const w = track.clientWidth; track.scrollTo({ left: Math.round(track.scrollLeft / w + d) * w, behavior: 'smooth' }); };
      lb.querySelector('.lb-close').addEventListener('click', close);
      lb._close = close;
      lb.querySelector('.lb-prev').addEventListener('click', () => go(-1));
      lb.querySelector('.lb-next').addEventListener('click', () => go(1));
      // a tap on the dark around a photograph closes; a tap on the photograph does nothing
      track.addEventListener('click', (e) => { if (e.target.classList.contains('lb-slide')) close(); });
      addEventListener('keydown', (e) => {
        if (!lb.classList.contains('on')) return;
        if (e.key === 'Escape') { e.stopPropagation(); close(); }
        else if (e.key === 'ArrowRight') { e.preventDefault(); e.stopPropagation(); go(1); }
        else if (e.key === 'ArrowLeft') { e.preventDefault(); e.stopPropagation(); go(-1); }
      }, true);
      const count = () => { const n = track.children.length, i = Math.round(track.scrollLeft / Math.max(1, track.clientWidth));
        // only the photograph in view and its neighbours load: a year can hold 40, and starting
        // them all at once let one fail on a slow connection (a broken picture, no second try)
        for (let k = Math.max(0, i - 1); k <= Math.min(n - 1, i + 1); k++) lbLoad(track.children[k]);
        // (the Yearbook's viewer counts within the picture's own year, as its grid does: "1934 · 3 / 15")
        const ys = lb._years; let txt = n > 1 ? `${i + 1} / ${n}` : '';
        if (ys && ys[i] !== undefined) { let a = i, b = i; while (a > 0 && ys[a - 1] === ys[i]) a--; while (b < n - 1 && ys[b + 1] === ys[i]) b++; txt = `${ys[i]} · ${i - a + 1} / ${b - a + 1}`; }
        lb.querySelector('.lb-count').textContent = txt;
        lb.querySelector('.lb-prev').disabled = i <= 0; lb.querySelector('.lb-next').disabled = i >= n - 1; };
      track.addEventListener('scroll', () => requestAnimationFrame(count), { passive: true });
      lb._count = count;
    }
    const track = lb.querySelector('.lb-track');
    track.innerHTML = '';
    for (const ph of list) {
      const s = document.createElement('figure'); s.className = 'lb-slide';
      const img = document.createElement('img'); img.decoding = 'async'; img.dataset.src = ph.src; img.alt = ph.cap || title;
      const cap = document.createElement('figcaption');
      const c = document.createElement('span'); c.className = 'lb-cap'; c.textContent = ph.cap || title;
      // (the credit links to the picture's own page where it has one: some licences ask for it)
      const m = document.createElement(ph.page ? 'a' : 'span'); m.className = 'lb-meta'; m.textContent = [ph.year, ph.credit, ph.licence].filter(Boolean).join(' · ');
      if (ph.page) { m.href = ph.page; m.target = '_blank'; m.rel = 'noopener'; }
      cap.append(c, m);
      // (a photograph's own way on, where it has one: the Yearbook's "show on the map", a card's
      // "the Yearbook of that year"; the viewer closes first)
      const go = ph.action || opts.action?.(ph) || (opts.action === undefined ? app.photoAction?.(ph) : null);
      if (go) {
        const b = document.createElement('button'); b.type = 'button'; b.className = 'lb-act'; b.textContent = go.label;
        if (go.title) b.title = go.title;
        // (shown only once it is known to lead somewhere)
        if (go.when) { b.hidden = true; go.when.then((ok) => { b.hidden = !ok; }, () => {}); }
        b.addEventListener('click', (e) => { e.stopPropagation(); lb._close(); go.run(); });
        cap.appendChild(b);
      }
      s.append(img, cap); track.appendChild(s);
    }
    lb.classList.toggle('single', list.length < 2);
    lb._onClose = opts.onClose || null;
    lb._years = opts.byYear ? list.map((ph) => ph.year) : null;
    lb.classList.add('on'); document.body.classList.add('lb-open');
    track.scrollLeft = at * track.clientWidth;
    requestAnimationFrame(() => { track.scrollLeft = at * track.clientWidth; lb._count(); });
  }
  // start one lightbox slide's photograph; a failed load is tried twice more (after 1 s and 4 s),
  // then the slide says so and a tap on it tries again
  function lbLoad(slide) {
    const img = slide?.querySelector('img');
    if (!img || img.dataset.state) return;
    let tries = 0;
    const start = () => {
      img.dataset.state = 'loading'; slide.classList.remove('lb-failed');
      img.src = tries ? `${img.dataset.src}${img.dataset.src.includes('?') ? '&' : '?'}retry=${tries}` : img.dataset.src;
    };
    img.addEventListener('load', () => { img.dataset.state = 'done'; });
    img.addEventListener('error', () => {
      if (++tries <= 2) { setTimeout(start, tries === 1 ? 1000 : 4000); return; }
      img.dataset.state = 'failed'; slide.classList.add('lb-failed');
    });
    img.addEventListener('click', () => { if (img.dataset.state === 'failed') { tries = 0; start(); } });
    start();
  }
  // cls: an extra class for this note only (e.g. 'wide' for a two-line note)
  // action: { label, run } adds a button to the note (the way back to the year you were on)
  function toast(msg, ms = 2600, cls = '', action = null) {
    const t = $('toast'); t.textContent = msg; t.className = 'on' + (cls ? ' ' + cls : '') + (action ? ' has-act' : '');
    if (action) {
      const b = document.createElement('button'); b.type = 'button'; b.textContent = action.label;
      b.addEventListener('click', () => { t.classList.remove('on'); action.run(); });
      t.appendChild(b);
    }
    $('walkHint')?.classList.add('faded');   // the two sit in the same place
    clearTimeout(toastT); toastT = setTimeout(() => t.classList.remove('on'), ms);
  }

  // a note is about what was just done: it goes as soon as a control is pressed (it lay over the
  // places list, the menu and the panels). One with a button of its own stays, and the map and
  // the walk's joystick leave it be.
  addEventListener('pointerdown', (e) => {
    const t = $('toast');
    if (!t.classList.contains('on') || t.classList.contains('has-act') || t.contains(e.target)) return;
    if (e.target === app.renderer.domElement || e.target.closest?.('#walkHud, #labels')) return;
    t.classList.remove('on');
  }, true);

  // -------------------------------------------------------- keyboard ---
  addEventListener('keydown', (e) => {
    // (Esc closes a panel from inside its text box too; a box with its own Esc stops the event)
    if (typing(e) && e.key !== 'Escape') return;
    if (e.metaKey || e.ctrlKey || e.altKey) return;
    // (the menu is a dialog: under it the map's keys rest; Esc closes it)
    if (e.key !== 'Escape' && !$('settings').classList.contains('hidden')) return;
    // (Esc puts an open popover away by the browser's own hand: nothing under it closes with it)
    if (e.key === 'Escape' && document.querySelector('[popover]') && [...document.querySelectorAll('[popover]')].some((p) => p.matches(':popover-open'))) return;
    switch (e.code) {
      case 'KeyV': act.setMode(state.mode === 'walk' ? 'orbit' : 'walk'); break;
      case 'KeyG': act.setMode(state.mode === 'fly' ? 'orbit' : 'fly'); break;
      case 'KeyO': act.setMode('orbit'); break;
      case 'KeyC': act.setSection(!state.section); break;
      case 'KeyX': act.setXray(!state.xray); break;
      case 'KeyB': act.setEra(state.era === 'today' ? 'built' : 'today'); break;
      case 'KeyE': if (state.mode === 'orbit') act.setEra(state.era === 'today' ? 'built' : 'today'); break;
      case 'KeyL': act.setLabels(!state.labels); break;
      case 'KeyH': showHelp($('help').classList.contains('hidden')); break;
      case 'Home': act.flyHome(); break;
      case 'KeyT': app.tour.active ? app.tour.stop() : app.tour.start(); break;
      case 'KeyF': if (state.mode === 'walk') act.setTorch(!state.torch); break;
      case 'Escape': {
        // one thing at a time, what lies on top first: help, the menu, the places sheet, the
        // spot's own panels, the card, the tour, then flying
        const isOpen = (id) => !$(id).classList.contains('hidden');
        const done = () => e.stopImmediatePropagation();
        if (isOpen('help') || isOpen('settings') || isOpen('welcome')) { showHelp(false); closeMore({ keys: true }); $('welcome').classList.add('hidden'); done(); break; }
        if (mobile() && $('places').classList.contains('open')) { togglePlaces(false); done(); break; }
        if (app.onEscape?.()) { done(); break; }
        if (isOpen('info')) { hideInfo(); done(); break; }
        if (app.tour?.active) { app.tour.stop(); done(); break; }
        // (with the mouse captured, the browser takes the first Esc to free it)
        if (state.mode === 'fly' && !document.pointerLockElement) act.setMode('orbit');
        break;
      }
      default: break;
    }
  });
  // stop camera fly when the user grabs the view
  app.renderer.domElement.addEventListener('pointerdown', () => {
    // (in a tour the move is not left half way: the camera is at the stop at once, and held there)
    if (app.tour?.active && state.mode === 'orbit') app.finishFly?.(); else app.cancelFly?.();
    if (state.mode !== 'walk') app.tour?.userInterrupt();
  });
  app.renderer.domElement.addEventListener('wheel', () => app.cancelFly?.(), { passive: true });

  return ui;
}
