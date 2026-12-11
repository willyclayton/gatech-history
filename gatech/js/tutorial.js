// Show me around: a first visit's walk through what the page can do, one control at a time. Each
// stop rings a control and says in a sentence or two what it is for; Next, Back and Skip; Esc and
// the phone's Back close it. It starts by itself on a first visit (once: `gatech-tutorial` in the
// browser's storage), and again at any moment from the ? button under the zoom buttons, the menu
// (Help: Show me around) or the help sheet.
// `?tutorial=1` starts it, `?tutorial=0` never. Nothing is pressed for the visitor: the page under
// it stays as it was, behind a catcher, so a stray tap changes nothing.
// A first visit is shown round over today's campus (main.js sets the year: the empty hillside of
// 1885 under a dimmed layer told a newcomer nothing), and the years play from 1885 when it closes.
//
// A stop's `at` is a list of selectors: the first one on the screen is ringed (a phone hides some
// controls in the menu), and with none the card stands in the middle.
const STOPS = [
  { title: 'Georgia Tech, year by year',
    text: 'The whole campus and the city round it, in any year from 1885 to today, built from maps, photographs and surveys. A dozen short stops show what you can do here.' },
  { at: ['#yearBar'], title: 'Change the year',
    text: 'Drag the year, step with ‹ and ›, or type one. ▶ plays the years so you can watch the campus grow; the dots mark the years something happened.' },
  { at: ['#ybBook'], title: 'The Yearbook',
    text: 'Photographs of the year you are in, and what happened then: the book opens on the current year and follows it.' },
  { title: 'Move around',
    text: 'Drag to turn the map. Pinch or scroll to zoom. Two fingers, or a right-drag, slide it. The compass turns you back to north, and the house brings you home.',
    at: ['#compass', '#homeBtn'] },
  { title: 'Ask any building',
    text: 'Tap a building, a field or a pool: the map goes there and a card opens with its name, its years, its story, and how each date is known.' },
  { at: ['#placesBtn'], title: 'Places',
    text: 'Every building by name. Search, pick one, and the map takes you to it.' },
  { at: ['#viewChips'], title: 'Views',
    text: 'Ready-made views of the campus. “GT buildings” gilds the roofs of Georgia Tech’s own; “Blueprint” draws the year as a plan.' },
  { at: ['#tourBtn'], title: 'The tour',
    text: 'A guided history: the highlights in a few minutes, or the full tour era by era. It moves the map and the year for you; touch anything to take over.' },
  { at: ['#modeSeg'], title: 'Explore or fly',
    text: 'Explore circles the place you are looking at. Fly lets go of the ground: steer freely over the whole map, down to the rooftops.' },
  { at: ['#dirBtn'], title: 'Directions',
    text: 'A walking route between any two buildings, drawn on the ground along the campus walks; you can take it on foot in street view.' },
  { at: ['#buzzBtn'], title: 'Street view and the Ramblin’ Wreck',
    text: 'Drag the car onto the map to stand there and walk the campus on foot. Or press it to request a pickup: the Ramblin’ Wreck comes and drives you round.' },
  { at: ['#timeSlider', '#settingsBtn'], title: 'Sun, night and more',
    text: 'Set the time of day and watch the shadows turn and the windows light up at dusk. The menu also has the sun’s date, game day at Grant Field, labels, picture quality, and “Your Tech years”: the campus of your own class year, to share.' },
  { at: ['#tutBtn'], title: 'That is everything',
    text: 'The ? button brings this back at any moment. On a first visit the years now play from the empty hillside of 1885 to the campus you see; drag the year whenever you like.' },
];

const KEY = 'gatech-tutorial';

// a first visit, by a person (a test's browser says it is driven: none of them expects this)
export function tutorialWanted(params) {
  if (params.get('tutorial') === '0') return false;
  if (params.get('tutorial') === '1') return true;
  if (navigator.webdriver) return false;
  try { return localStorage.getItem(KEY) !== '1'; } catch (e) { return false; }
}

export class Tutorial {
  constructor(app) {
    this.app = app;
    this.i = -1;
    this.onClose = null;
    const root = this.el = document.createElement('div');
    root.id = 'tutorial'; root.className = 'tut hidden';
    root.setAttribute('role', 'dialog'); root.setAttribute('aria-modal', 'true'); root.setAttribute('aria-labelledby', 'tutTitle');
    root.innerHTML = `<div class="tut-hole"></div>
      <div class="tut-card panel">
        <div class="tut-step" id="tutStep"></div>
        <h3 id="tutTitle"></h3>
        <p id="tutText"></p>
        <div class="tut-row">
          <button type="button" class="tut-skip" id="tutSkip">Skip</button>
          <span class="tut-gap"></span>
          <button type="button" class="tut-btn" id="tutBack">Back</button>
          <button type="button" class="tut-btn tut-next" id="tutNext">Next</button>
        </div>
      </div>`;
    document.body.appendChild(root);
    this.hole = root.querySelector('.tut-hole'); this.card = root.querySelector('.tut-card');
    const $ = (id) => root.querySelector('#' + id);
    $('tutSkip').addEventListener('click', () => this.close());
    $('tutBack').addEventListener('click', () => this.go(this.i - 1));
    $('tutNext').addEventListener('click', () => (this.i >= STOPS.length - 1 ? this.close() : this.go(this.i + 1)));
    // (the page's own keys stay out of it while it is open)
    addEventListener('keydown', (e) => {
      if (!this.isOpen()) return;
      if (e.key === 'Tab') return;
      e.preventDefault(); e.stopPropagation();
      if (e.key === 'Escape') this.close();
      else if (e.key === 'ArrowRight' || e.key === 'Enter' || e.key === ' ') $('tutNext').click();
      else if (e.key === 'ArrowLeft' && this.i > 0) this.go(this.i - 1);
    }, true);
    addEventListener('resize', () => { if (this.isOpen()) this.place(); });
    // the ? at the foot of the map's column of controls: the way in at any moment, in any mode
    const b = this.btn = document.createElement('button');
    b.id = 'tutBtn'; b.className = 'round-btn tut-open'; b.type = 'button'; b.title = 'Show me around: what everything here does';
    b.setAttribute('aria-label', 'Show me around: what everything here does');
    b.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M11 18h2v-2h-2v2zm1-16a10 10 0 1 0 0 20 10 10 0 0 0 0-20zm0 18a8 8 0 1 1 0-16 8 8 0 0 1 0 16zm0-14a4 4 0 0 0-4 4h2a2 2 0 1 1 4 0c0 2-3 1.75-3 5h2c0-2.25 3-2.5 3-5a4 4 0 0 0-4-4z"/></svg>';
    b.addEventListener('click', () => this.start());
    document.body.appendChild(b);
    // the menu's and the help sheet's ways in
    document.getElementById('tutorialBtn')?.addEventListener('click', () => { app.ui.closeMore?.(); this.start(); });
    document.getElementById('tutorialBtn2')?.addEventListener('click', () => { app.ui.showHelp?.(false); this.start(); });
  }

  isOpen() { return !this.el.classList.contains('hidden'); }

  wanted(params) { return tutorialWanted(params); }

  start(onClose = null) {
    this.onClose = onClose;
    try { localStorage.setItem(KEY, '1'); } catch (e) { /* private browsing */ }
    this.el.classList.remove('hidden');
    this.go(0);
  }

  close() {
    if (!this.isOpen()) return;
    this.el.classList.add('hidden');
    this.i = -1;
    const f = this.onClose; this.onClose = null;
    f?.();
  }

  go(i) {
    this.i = Math.max(0, Math.min(STOPS.length - 1, i));
    const s = STOPS[this.i], q = (id) => this.el.querySelector('#' + id);
    q('tutStep').textContent = `${this.i + 1} of ${STOPS.length}`;
    q('tutTitle').textContent = s.title;
    q('tutText').textContent = s.text;
    q('tutBack').style.visibility = this.i ? 'visible' : 'hidden';
    q('tutNext').textContent = this.i >= STOPS.length - 1 ? 'Done' : this.i ? 'Next' : 'Show me';
    q('tutSkip').style.visibility = this.i >= STOPS.length - 1 ? 'hidden' : 'visible';
    this.place();
    q('tutNext').focus({ preventScroll: true });
  }

  // the ring round the stop's control, and the card clear of it, both inside the screen
  place() {
    const s = STOPS[this.i]; if (!s) return;
    // (a stop about the map itself rings nothing: the map then shows through a lighter veil)
    this.el.classList.toggle('tut-open-map', !s.at);
    let r = null;
    for (const sel of s.at || []) {
      const el = document.querySelector(sel);
      if (!el) continue;
      const b = el.getBoundingClientRect();
      if (b.width > 4 && b.height > 4 && b.bottom > 0 && b.top < innerHeight && b.right > 0 && b.left < innerWidth && getComputedStyle(el).visibility !== 'hidden') { r = b; break; }
    }
    const W = innerWidth, H = innerHeight, pad = 6, h = this.hole.style, c = this.card;
    if (r) {
      const x0 = Math.max(4, r.left - pad), y0 = Math.max(4, r.top - pad), x1 = Math.min(W - 4, r.right + pad), y1 = Math.min(H - 4, r.bottom + pad);
      h.left = x0 + 'px'; h.top = y0 + 'px'; h.width = (x1 - x0) + 'px'; h.height = (y1 - y0) + 'px'; h.outlineWidth = '2px';
    } else {
      h.left = W / 2 + 'px'; h.top = H / 2 + 'px'; h.width = '0px'; h.height = '0px'; h.outlineWidth = '0px';
    }
    c.style.left = '0px'; c.style.top = '0px';
    const cw = c.offsetWidth, ch = c.offsetHeight;
    let x = (W - cw) / 2, y = (H - ch) / 2;
    if (r) {
      x = Math.max(10, Math.min(W - cw - 10, (r.left + r.right) / 2 - cw / 2));
      const above = r.top - 14 - ch, below = r.bottom + 14;
      y = (r.top + r.bottom) / 2 > H / 2 ? (above >= 8 ? above : below) : (below + ch <= H - 8 ? below : above);
      y = Math.max(8, Math.min(H - ch - 8, y));
    }
    c.style.left = Math.round(x) + 'px'; c.style.top = Math.round(y) + 'px';
  }
}
