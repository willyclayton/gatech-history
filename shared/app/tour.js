// Guided tour engine: a narrated sequence of stops shown in the #tour card.
// Each stop is { title, text, dur (seconds; 0 = wait for the visitor), run }
// where run() is an async function that moves the camera (see the helpers in
// SpotApp.tourHelpers: place, view, walkPath, cutaway). Touching the view or
// the joystick pauses the tour.
const $ = (id) => document.getElementById(id);

export function createTour(app, stops) {
  let i = -1, playing = false, waiting = false, timer = 0, token = 0, active = false;
  const base = stops;          // the spot's main tour; start(at, list) runs another one
  const card = $('tour');

  function render() {
    const s = stops[i];
    $('tourStep').textContent = `${i + 1} / ${stops.length}`;
    $('tourTitle').textContent = s.title;
    $('tourText').textContent = s.text;
    $('tourPrev').disabled = i === 0;
    $('tourNext').textContent = i === stops.length - 1 ? 'Finish' : 'Next ›';
    $('tourPlay').textContent = playing ? 'Pause' : 'Play';
    $('tourPlay').classList.toggle('hidden', stops[i].dur === 0);
    segments();
  }

  // the progress bar is one piece a stop: those behind are full, the one on screen fills as its
  // time runs, and a click on any piece goes to that stop
  let segFor = null, cur = null;
  function segments() {
    const bar = card.querySelector('.tour-bar');
    if (!bar) return;
    if (segFor !== stops) {
      segFor = stops;
      bar.innerHTML = '';
      bar.removeAttribute('aria-hidden');
      bar.setAttribute('role', 'group'); bar.setAttribute('aria-label', 'Tour stops');
      stops.forEach((s, n) => {
        const b = document.createElement('button'); b.type = 'button'; b.className = 'tour-seg';
        b.title = `${n + 1}. ${s.title}`; b.setAttribute('aria-label', `Stop ${n + 1}: ${s.title}`);
        b.appendChild(document.createElement('i'));
        b.addEventListener('click', () => { if (n !== i) go(n); });
        bar.appendChild(b);
      });
    }
    [...bar.children].forEach((b, n) => {
      b.classList.toggle('done', n < i); b.classList.toggle('cur', n === i);
      if (n === i) b.setAttribute('aria-current', 'step'); else b.removeAttribute('aria-current');
      b.firstChild.style.width = n < i ? '100%' : '0%';
      if (n === i) cur = b.firstChild;
    });
  }
  const progress = (f) => { if (cur) cur.style.width = Math.min(100, f * 100) + '%'; };
  let lastTick = 0;

  async function go(n) {
    if (n < 0 || n >= stops.length) return;
    const my = ++token;
    app.walk.cancelAuto(false);
    app.tourPrepare?.();          // (the spot's own: leave a walk, a ride, a route...)
    i = n; timer = 0; waiting = true;
    playing = true;
    render();
    progress(0);
    try { await stops[n].run(); } catch (e) { console.warn('tour', e); }
    if (my !== token) return;
    waiting = false;
    if (stops[n].dur === 0) { playing = false; render(); }
  }

  const tour = {
    get active() { return active; },
    get stops() { return stops; },
    get index() { return i; },
    get waiting() { return waiting; },
    get playing() { return playing; },
    start(at = 0, list = null) {
      stops = list || base;
      active = true;
      document.body.classList.add('touring');
      card.classList.remove('hidden');
      app.ui.hideInfo?.();
      go(at);
    },
    stop() {
      token++; active = false; playing = false;
      app.cancelFly?.();           // (a flight on its way to the next stop ends with the tour)
      app.tourOrbit = null;
      app.tourCleanup?.();
      app.walk.cancelAuto(false);
      app.walk.paused = false;
      document.body.classList.remove('touring');
      card.classList.add('hidden');
    },
    next() { if (i >= stops.length - 1) tour.stop(); else go(i + 1); },
    prev() { go(i - 1); },
    pause() { playing = false; app.walk.paused = true; render(); },
    resume() { playing = true; app.walk.paused = false; if (!waiting && timer >= (stops[i]?.dur || 0)) tour.next(); render(); },
    toggle() { playing ? tour.pause() : tour.resume(); },
    // called every frame
    tick(dt) {
      // (by the clock on the wall where frames are slow: the shell caps a frame's dt at 0.1 s, and
      // on a slow machine a stop of 7 s took half a minute)
      const now = performance.now(), real = lastTick ? Math.min(1, (now - lastTick) / 1000) : 0;
      lastTick = now;
      if (!active || !playing || waiting) return;
      const d = stops[i].dur;
      if (!d) return;
      timer += Math.max(dt, real);
      progress(timer / d);
      if (timer >= d) tour.next();
    },
    // the visitor grabbed the view or the joystick: hold the tour here
    userInterrupt() { if (active && playing) tour.pause(); },
  };

  $('tourPrev').addEventListener('click', () => tour.prev());
  $('tourNext').addEventListener('click', () => tour.next());
  $('tourPlay').addEventListener('click', () => tour.toggle());
  $('tourExit').addEventListener('click', () => tour.stop());
  return tour;
}
