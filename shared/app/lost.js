// The browser can take the graphics card away from a page (memory short, a tab left in the background, a driver restarted). Most arrays are
// given up once they are on the card (guidebook 8.9), so the picture cannot be made again from what is left: the page loads itself again, once,
// where the visitor was. Lost again within two minutes of that, it does not go round and round: it says so, with a button. Guidebook 8.23.
const AGAIN_MS = 120000, WAIT_MS = 3000;

// what the page kept before it loaded itself again ({ pos, target, hours, year... }), read once: a reload by hand opens as always
export function readAgain(id) {
  try {
    const k = `${id}-again`, s = JSON.parse(sessionStorage.getItem(k) || 'null');
    sessionStorage.removeItem(k);
    return s && [...s.pos, ...s.target].every(Number.isFinite) ? s : null;
  } catch (e) { return null; }
}

export function watchLost(app, id) {
  const el = app.renderer.domElement, at = `${id}-lost-at`;
  const again = () => {
    // (lost while still loading: what was kept the last time goes on)
    try { const s = window.__ready ? app.keepAgain() : app.again; if (s) sessionStorage.setItem(`${id}-again`, JSON.stringify(s)); } catch (e) { /* it opens as always */ }
    location.reload();
  };
  const ask = () => {
    const msg = 'This device stopped drawing the map';
    if (window.__ready) { app.ui.toast(msg, 3.6e6, 'wide', { label: 'Load again', run: again }); return; }
    const p = document.getElementById('loadMsg'), b = document.createElement('button');
    b.type = 'button'; b.className = 'linkish'; b.textContent = 'Load again'; b.style.padding = '12px 10px'; b.addEventListener('click', again);
    p.replaceChildren(`${msg}. `, b);
  };
  el.addEventListener('webglcontextlost', () => {
    if (app.lost) return;
    app.lost = true;
    let once = false;
    try {
      const now = Date.now(), last = parseInt(sessionStorage.getItem(at) || '0', 10) || 0;
      once = now - last > AGAIN_MS;
      if (once) sessionStorage.setItem(at, String(now));
    } catch (e) { /* nothing can be remembered: ask, or it might never stop */ }
    if (!once) { ask(); return; }
    // (as soon as the card is back, or after a moment without it: some browsers give it only to a new page. In a hidden tab: when it is looked at)
    let back = false, gone = false;
    const go = () => { if (back && !gone && !document.hidden) { gone = true; again(); } };
    el.addEventListener('webglcontextrestored', () => { back = true; go(); });
    setTimeout(() => { back = true; go(); }, WAIT_MS);
    document.addEventListener('visibilitychange', go);
  });
}
