// Things on the ground that are not buildings: running tracks, swimming pools, ball fields,
// pitches and courts. Each gets a record that says how its year is known, as a building's does,
// so that a click can show it and the audit can count it (docs/mapping-findings.md, C5;
// guidebook 4.24). Nothing here draws: ground.js paints the areas, landmarks.js the ball fields.
//
// A record: { id, kind, name, ring ([x, z] in metres), cx, cz, area, from (the first year it is
// drawn), gone (a ball field's layout), ev, src, drawn, place }.
//   ev: 'record' (a written source gives the year), 'photo' (the first aerial photograph that
//       shows it), 'map' (on today's map only: shown from today), 'placed' (a field put where a
//       text says, its shape not from a picture), 'rule' (no source: the renderer's rule),
//       'none' (on today's map, drawn as plain lawn or paving in every year: nothing to date).
//   drawn: false for the kinds the ground shows no differently from lawn or paving.
//   place: the id of the place whose card tells the story (a ball field's stadium).
import { AREA_FROM, BALLPARKS } from './data/history.js';

// the renderer's rules for an area without a record (ground.js: the track's surface comes in
// over 1958-1966, pools from 1950)
export const AREA_RULE = { track: 1962, pool: 1950 };
const TODAY = 2026;
const KIND = { track: 'Running track', pool: 'Swimming pool', pitch: 'Sports pitch', turf: 'Sports pitch', court: 'Court', field: 'Ball field' };

function centroid(ring) { let x = 0, z = 0; for (const p of ring) { x += p[0] / ring.length; z += p[1] / ring.length; } return [x, z]; }
function areaOf(ring) { let a = 0; for (let i = 0; i < ring.length; i++) { const p = ring[i], q = ring[(i + 1) % ring.length]; a += p[0] * q[1] - q[0] * p[1]; } return Math.abs(a / 2); }
export function inRing(ring, x, z) {
  let c = false;
  for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
    const [xi, zi] = ring[i], [xj, zj] = ring[j];
    if ((zi > z) !== (zj > z) && x < ((xj - xi) * (z - zi)) / (zj - zi) + xi) c = !c;
  }
  return c;
}

export function buildGrounds(osm) {
  const S = osm.scale, out = [];
  osm.areas.forEach((a, i) => {
    if (!KIND[a.c]) return;
    const ring = a.p[0].map(([x, z]) => [x / S, z / S]);
    const [cx, cz] = centroid(ring);
    const rec = { id: `g-${a.c}-${i}`, kind: a.c, name: a.name || '', ring, cx, cz, area: areaOf(ring), from: 0, gone: null, ev: 'none', src: '', drawn: false, place: '' };
    if (a.c === 'track' || a.c === 'pool') {
      // (the same test as ground.js's paint: the box the area's middle lies in)
      const f = AREA_FROM.find((q) => q.c === a.c && cx > q.box[0] && cx < q.box[2] && cz > q.box[1] && cz < q.box[3]);
      rec.drawn = true;
      if (f) {
        rec.from = f.y; rec.src = f.src;
        if (f.name && !/^a /.test(f.name)) rec.name = f.name;
        rec.ev = /today's map only/.test(f.src) ? 'map' : /^first on the county/.test(f.src) ? 'photo' : 'record';
      } else { rec.from = AREA_RULE[a.c]; rec.ev = 'rule'; }
    }
    out.push(rec);
  });
  // the ball fields: one record for each layout that has walls (its own years and shape)
  for (const P of BALLPARKS) {
    P.layouts.forEach((L, k) => {
      const ring = L.walls ? L.walls.map(([x, z]) => [x, z]) : null;
      const [cx, cz] = ring ? centroid(ring) : L.home;
      out.push({ id: `g-field-${P.id}-${k}`, kind: 'field', name: P.name, ring, cx, cz, area: ring ? areaOf(ring) : 0, from: L.y, gone: L.g ?? null,
        ev: L.placed ? 'placed' : 'photo', src: L.src || P.src || '', drawn: true, place: P.id });
    });
  }
  return out;
}

// the record under a point of the ground in a year, the smallest first (a pool inside a track's box)
// (sourceOnly: the switch "only what a source of this year shows": a thing shown by a rule counts
// from today's map)
export function groundAt(grounds, x, z, year, sourceOnly = false) {
  let best = null;
  for (const g of grounds) {
    if (!g.drawn || !g.ring || year < (sourceOnly && g.ev === 'rule' ? TODAY : g.from) || (g.gone != null && year >= g.gone)) continue;
    if (!inRing(g.ring, x, z)) continue;
    if (!best || g.area < best.area) best = g;
  }
  return best;
}

// the card of a ground record (the shell's place object)
export function groundPlace(g, heightAt) {
  const what = KIND[g.kind], yr = Math.floor(g.from);
  const facts = [['What', what]];
  let desc;
  if (g.kind === 'field') {
    const span = g.gone ? `from ${yr} until ${Math.floor(g.gone)}` : `since ${yr}`;
    desc = `The field of ${g.name} as it has been laid out ${span}.`;
    facts.push(['This layout', g.gone ? `${yr}–${Math.floor(g.gone)}` : `${yr} to today`]);
    if (g.src) facts.push(['Drawn from', g.src]);
    return { id: g.id, name: g.name, group: '', kind: 'feature', prio: 3, world: [g.cx, heightAt(g.cx, g.cz) + 6, g.cz],
      view: { dist: Math.max(90, Math.sqrt(g.area) * 4), yaw: 160, pitch: 30 }, desc, facts, year: g.from, photos: [], ground: true };
  }
  if (g.ev === 'record') { desc = `${what === g.name ? 'It' : what} shown from ${yr}, the year a written source gives.`; facts.push(['Shown from', String(yr)], ['Date from', g.src]); }
  else if (g.ev === 'photo' && yr <= 2000) { desc = 'When it was built is not recorded here. It is on Fulton County’s aerial photograph of 2000, the earliest the county has (it was there by then, and may be much older); it is shown from 2000.'; facts.push(['Shown from', '2000 (there by then)'], ['Seen', g.src]); }
  else if (g.ev === 'photo') { desc = `When it was built is not recorded here. It is shown from ${yr}, the first of Fulton County’s aerial photographs on which it is finished (the county’s photographs begin in 2000).`; facts.push(['Shown from', String(yr)], ['Seen', g.src]); }
  else if (g.ev === 'map') { desc = 'It is on today’s map, but on none of Fulton County’s aerial photographs (2000–2022), so it is shown only today. When it was built is not recorded here.'; facts.push(['Shown from', 'today'], ['Looked for', g.src]); }
  else { desc = `It is on today’s map. When it was built is not recorded here: the model shows a ${g.kind === 'pool' ? 'pool' : 'track'} without a record from ${g.kind === 'pool' ? '1950' : 'the early 1960s'}, which is a rule of the model’s and not a date. It may be much later.`; facts.push(['Shown from', 'a rule, not a record']); }
  facts.push(['Outline', '© OpenStreetMap contributors (today’s map)']);
  return { id: g.id, name: g.name || what, group: '', kind: 'feature', prio: 3, world: [g.cx, heightAt(g.cx, g.cz) + 6, g.cz],
    view: { dist: Math.max(90, Math.sqrt(g.area) * 4), yaw: 160, pitch: 30 }, desc, facts, year: g.from, photos: [], ground: true };
}
