// The way back to the map, the same everywhere (guidebook 6.26):
//   - the phone's back gesture, or the browser's Back button, closes what is open, the last
//     thing opened first, instead of leaving the page. While anything is open (a card, a sheet,
//     the menu, the yearbook, a photograph, walking, flying, the tour) the page keeps one entry
//     of its own in the history; Back takes the visitor to the one before it, the page closes the
//     last layer opened and, if more are still open, puts its entry back. When the last layer is
//     closed another way (its ×, Esc, a tap on the map) the page steps back over its entry
//     itself, so the history holds nothing of the page's once the map is all there is.
//     (One entry, not one a layer: a layer that opens as another closes, the yearbook over a
//     card, changes nothing in the history, and the browser's moves, which come later than they
//     are asked for, never cross.)
//   - a sheet at the foot of a phone's screen (a building's card, the places list) goes away
//     when it is pulled down (`swipeToClose`).

export class Back {
  constructor() {
    this.stack = [];          // [{ id, close }], the last opened last
    this.armed = false;       // the page's entry is the history's current one
    this.pending = false;     // a step back of the page's own is on its way (its popstate is not the visitor's)
    this.closing = null;      // the layer being closed by the visitor's Back
    this.timer = 0;
    addEventListener('popstate', () => {
      if (this.pending) { this.pending = false; this.settle(); return; }
      this.armed = false;
      const top = this.stack.pop();
      if (top) {
        this.closing = top.id;
        try { top.close(); } catch (e) { console.error(e); } finally { this.closing = null; }
      }
      this.settle();
    });
  }

  isOpen(id) { return this.stack.some((l) => l.id === id); }

  // a layer opened
  open(id, close) {
    const have = this.stack.find((l) => l.id === id);
    if (have) { have.close = close; return; }
    this.stack.push({ id, close });
    this.settle();
  }

  // a layer closed by its own controls
  closed(id) {
    if (this.closing === id) return;
    const i = this.stack.findIndex((l) => l.id === id);
    if (i < 0) return;
    this.stack.splice(i, 1);
    this.settle();
  }

  // one entry of the page's in the history while anything is open, none when nothing is; looked
  // at a moment after a change, so that a layer closing as another opens is no change at all
  settle() {
    clearTimeout(this.timer);
    this.timer = setTimeout(() => {
      if (this.pending) return;                 // (looked at again when that step back arrives)
      const want = this.stack.length > 0;
      try {
        if (want && !this.armed) { history.pushState({ back: true }, ''); this.armed = true; }
        else if (!want && this.armed) { this.armed = false; this.pending = true; history.back(); }
      } catch (e) { this.pending = false; /* (a page opened from a file) */ }
    }, 60);
  }
}

// Keep Back's layers the same as what is on the screen: each layer says how to tell it is open
// (a class on the page or on its element) and how to close it. Watched by the class attributes of
// the page and of the layers' own elements, so every way of opening or closing one (a button, a
// key, a tour taking over) is seen without each having to tell Back.
//   layers: [{ id, el: () => element whose class to watch (or null: the page), open: () => bool,
//              close: () => void }], in the order they stack (a later one over an earlier one)
export function watchLayers(back, layers) {
  const sync = () => {
    for (const L of layers) {
      let on = false;
      try { on = !!L.open(); } catch (e) { on = false; }
      if (on && !back.isOpen(L.id)) back.open(L.id, L.close);
      else if (!on && back.isOpen(L.id)) back.closed(L.id);
    }
  };
  const mo = new MutationObserver(sync);
  const seen = new Set();
  const observe = () => {
    for (const L of layers) {
      const el = L.el?.() || document.body;
      if (el && !seen.has(el)) { seen.add(el); mo.observe(el, { attributes: true, attributeFilter: ['class', 'hidden', 'open'] }); }
    }
  };
  observe();
  // (some layers' elements are made later, the first time they open: look again now and then)
  const t = setInterval(() => { observe(); sync(); }, 1500);
  sync();
  return { sync, stop: () => { mo.disconnect(); clearInterval(t); } };
}

// A sheet at the foot of the screen follows a finger pulling it down and goes away past a
// third of its height (or on a quick flick); otherwise it springs back. It starts only where the
// sheet's content is scrolled to its top and the pull is downward, so scrolling the content,
// a strip of photographs scrolled sideways and the sliders keep working. Phones only.
// A sheet with two heights (the card) passes `grow` and `shrink`: a pull up (where its content
// does not scroll) calls `grow`; a pull down calls `shrink` first, and only a sheet that was short
// already (`shrink` returns false) goes away.
export function swipeToClose(el, close, { when = () => innerWidth <= 860, grow = null, shrink = null } = {}) {
  let s = null;
  const scroller = (t) => {
    for (let n = t; n && n !== el.parentNode; n = n.parentNode) {
      if (n.nodeType !== 1) continue;
      const o = getComputedStyle(n).overflowY;
      if ((o === 'auto' || o === 'scroll') && n.scrollHeight > n.clientHeight + 1) return n;
      if (n === el) break;
    }
    return null;
  };
  el.addEventListener('touchstart', (e) => {
    s = null;
    if (e.touches.length !== 1 || !when()) return;
    if (e.target.closest('input, select, textarea, [data-noswipe]')) return;
    const t = e.touches[0];
    s = { x0: t.clientX, y0: t.clientY, y: t.clientY, t: e.timeStamp, v: 0, sc: scroller(e.target), drag: 0 };
  }, { passive: true });
  el.addEventListener('touchmove', (e) => {
    if (!s) return;
    if (e.touches.length !== 1) { s = null; el.style.transform = ''; return; }
    const t = e.touches[0], dx = t.clientX - s.x0, dy = t.clientY - s.y0;
    if (!s.drag) {
      if (Math.abs(dx) > 10 && Math.abs(dx) > Math.abs(dy)) { s = null; return; }      // sideways: a strip's
      if (s.sc && (dy < 0 || s.sc.scrollTop > 0)) { s = null; return; }                 // the content scrolls
      if (dy < -6 && !grow) { s = null; return; }
      if (Math.abs(dy) < 8) return;
      s.drag = dy > 0 ? 1 : -1;
      el.style.transition = 'none';
    }
    e.preventDefault();
    const now = e.timeStamp;
    s.v = (t.clientY - s.y) / Math.max(8, now - s.t); s.y = t.clientY; s.t = now;
    // (down: the sheet follows the finger; up: it gives a little, then opens whole)
    el.style.transform = `translateY(${s.drag > 0 ? Math.max(0, dy) : Math.max(-36, Math.min(0, dy) * 0.35)}px)`;
  }, { passive: false });
  const end = () => {
    const was = s; s = null;
    if (!was || !was.drag) return;
    const off = was.y - was.y0, h = el.getBoundingClientRect().height;
    el.style.transition = 'transform .2s ease-out';
    if (was.drag < 0) {
      el.style.transform = '';
      if (off < -28 || (was.v < -0.4 && off < -12)) grow?.();
      setTimeout(() => { el.style.transition = ''; }, 220);
      return;
    }
    if (off > Math.min(140, h / 3) || (was.v > 0.5 && off > 24)) {
      if (shrink?.()) { el.style.transform = ''; setTimeout(() => { el.style.transition = ''; }, 220); return; }
      el.style.transform = `translateY(${Math.round(h + 60)}px)`;
      setTimeout(() => { el.style.transition = 'none'; el.style.transform = ''; close(); requestAnimationFrame(() => { el.style.transition = ''; }); }, 190);
    } else {
      el.style.transform = '';
      setTimeout(() => { el.style.transition = ''; }, 220);
    }
  };
  el.addEventListener('touchend', end);
  el.addEventListener('touchcancel', end);
}
