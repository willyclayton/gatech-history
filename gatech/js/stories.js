// The stories (guidebook 6.41): at most two short ones on a building, behind one word on its card.
// `data/lore.json` (tools/gen_lore.py) holds them by record or place, each with its source.
// Fetched after the page has opened: nothing on the map waits for it.
const SURE = { legend: 'A legend. ', disputed: 'Disputed. ' };

export class Stories {
  constructor(app, url) {
    this.app = app;
    this.by = new Map();
    this.ready = fetch(url).then((r) => (r.ok ? r.json() : null)).catch(() => null).then((d) => {
      this.all = d?.stories || [];
      for (const s of this.all) { if (!this.by.has(s.at)) this.by.set(s.at, []); this.by.get(s.at).push(s); }
      const p = app.ui?.shown?.();              // (a card already open gets its own)
      if (p && !document.getElementById('info').classList.contains('hidden')) this.card(p);
    });
  }

  // a place's stories: under its building's id, or its own
  of(p) { return this.by.get(p.rec) || this.by.get(p.id) || []; }

  // `ui.js` calls it for every card it opens
  card(p) {
    const info = document.getElementById('info'), mine = this.of(p);
    document.getElementById('infoStoriesBtn')?.remove();
    document.getElementById('infoStories')?.remove();
    if (!mine.length) return;
    const box = document.createElement('section'); box.id = 'infoStories'; box.setAttribute('aria-label', 'Stories');
    for (const s of mine) {
      const el = document.createElement('article'); el.className = 'story';
      const h = document.createElement('h3');
      if (s.y) { const y = document.createElement('span'); y.textContent = s.y; h.append(y); }
      h.append(s.head);
      const t = document.createElement('p'), a = document.createElement('a');
      a.href = s.url; a.target = '_blank'; a.rel = 'noopener noreferrer'; a.textContent = 'Source'; a.title = s.src;
      t.append((SURE[s.sure] || '') + s.text + ' ', a);
      el.append(h, t); box.append(el);
    }
    info.append(box);
    const b = document.createElement('button'); b.type = 'button'; b.id = 'infoStoriesBtn'; b.className = 'stories-btn';
    b.textContent = mine.length > 1 ? 'Stories' : 'Story'; b.setAttribute('aria-expanded', 'false');
    b.addEventListener('click', () => {
      this.app.ui.growInfo?.();
      const on = info.classList.toggle('stories-open');
      b.setAttribute('aria-expanded', String(on));
      if (on) requestAnimationFrame(() => box.scrollIntoView({ block: 'nearest' }));
    });
    document.getElementById('infoReadMore').after(b);
  }
}
