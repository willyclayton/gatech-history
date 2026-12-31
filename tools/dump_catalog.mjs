// Print a spot's building catalogue as JSON (for the map tools): the dates
// from sources only (no map-derived dates), with the outlines of lost buildings.
//
// Usage:  node tools/dump_catalog.mjs gatech [--full | --page | --audit] > catalog.json
//         (--no-structures: without the years of the county's structures map, what gen_structures.py reads)
//         node tools/dump_catalog.mjs gatech --grounds > grounds.json   (tracks, pools, fields: grounds.js)
import fs from 'fs';
import path from 'path';
import { fileURLToPath, pathToFileURL } from 'url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const site = process.argv[2] || 'gatech';
const { buildCatalog, evidenceOf } = await import(pathToFileURL(path.join(root, site, 'js', 'catalog.js')));
const osm = JSON.parse(fs.readFileSync(path.join(root, site, 'data', 'osm.json')));
// --grounds: the things on the ground that are not buildings, with how each one's year is known
// (tools/gen_audit.py's third argument)
if (process.argv.includes('--grounds')) {
  const { buildGrounds } = await import(pathToFileURL(path.join(root, site, 'js', 'grounds.js')));
  const r1 = (v) => Math.round(v * 10) / 10;
  process.stdout.write(JSON.stringify(buildGrounds(osm).map((g) => ({ id: g.id, kind: g.kind, name: g.name, from: g.from, gone: g.gone, ev: g.ev, src: g.src, drawn: g.drawn,
    cx: Math.round(g.cx), cz: Math.round(g.cz), area: Math.round(g.area), ring: g.ring ? g.ring.map(([x, z]) => [r1(x), r1(z)]) : null }))), () => process.exit(0));
  await new Promise(() => {});
}
// --full: the catalogue as the site builds it (with the maps, photographs, lidar and the rest),
// every outline included, but without the inventory's changes (it is what gen_inventory.py
// reads; add --inventory to apply them, as the site does)
// --page: the same with the inventory and the Sanborn houses, as the page itself builds it (what
// tools/sheet_crop.py should be given when comparing the model with a registered sheet)
const page = process.argv.includes('--page') || process.argv.includes('--audit');
const full = process.argv.includes('--full') || page;
const opt = (f) => { try { return JSON.parse(fs.readFileSync(path.join(root, site, 'data', f))); } catch (e) { return null; } };
const recs = full
  ? buildCatalog(osm, { heightAt: () => 0 }, opt('topo.json'), { survey: opt('atlsurvey.json') || {}, aerial: opt('aerial.json'), lidar: opt('lidar.json'), pitched: process.argv.includes('--no-pitched') ? null : opt('pitched.json'), roofs: opt('roofs.json'), wiki: opt('wiki.json') || {}, factbook: opt('factbook.json'), inventory: process.argv.includes('--inventory') || page ? opt('inventory.json') : null, sanborn: page ? opt('sanborn.json') : null,
    structures: process.argv.includes('--no-structures') ? null : opt('structures.json'), airread: opt('airread.json'), atlas28: page && !process.argv.includes('--no-atlas') ? opt('atlas1928.json') : null, map1965: page && !process.argv.includes('--no-map65') ? opt('map1965.json') : null, air1949: page && !process.argv.includes('--no-air49') ? opt('air1949.json') : null, flights: page && !process.argv.includes('--no-flights') ? opt('flights.json') : null })
  : buildCatalog(osm, { heightAt: () => 0 }, null);
// --audit: every record as the page builds it, with how it is known (tools/gen_audit.py)
if (process.argv.includes('--audit')) {
  const byId = new Map(recs.map((r) => [r.id, r]));
  process.stdout.write(JSON.stringify(recs.map((r) => {
    const host = r.partOf ? byId.get(r.partOf) || r : r;
    return { id: r.id, partOf: r.partOf || '', name: r.name || '', num: r.num || '', campus: !!host.campus, built: r.built, gone: r.gone < 9999 ? r.gone : null,
      undated: !!r.undated, hidden: !!r.hidden, from: r.from, src: r.src || '', ev: evidenceOf(r), seenBy: r.seenBy || null, seenHow: r.seenHow || '', own: r.seenOwn || null,
      nbhd: r.nbhd || '', schematic: !!r.schematic, lost: !!r.lost, goneText: r.goneText || '', cx: Math.round(r.cx), cz: Math.round(r.cz), area: Math.round(r.area) };
  })), () => process.exit(0));
} else if (full) {
  process.stdout.write(JSON.stringify(recs.map((r) => ({ id: r.id, partOf: r.partOf || '', name: r.name || '', num: r.num || '', campus: !!r.campus, built: r.built, gone: r.gone < 9999 ? r.gone : null,
    undated: !!r.undated, seenBy: r.seenOwn || r.seenBy || null, seenHow: r.seenHow || '', hidden: !!r.hidden, stage: !!r.stage, show: r.show || null, from: r.from, src: r.src || '', h: Math.round(r.h), levels: r.levels, storey: r.storey, look: r.look, roof: r.roof, cx: Math.round(r.cx), cz: Math.round(r.cz), area: Math.round(r.area),
    ring: r.polys[0][0].map(([x, z]) => [Math.round(x * 10) / 10, Math.round(z * 10) / 10]) }))), () => process.exit(0));   // (exit once written: a pipe takes 64 KB at a time)
} else {
  const out = recs.filter((r) => !r.techwood && !r.schematic).map((r) => ({
    id: r.id, partOf: r.partOf || null, name: r.name, num: r.num, campus: r.campus, built: r.built, gone: r.gone,
    undated: !!r.undated, seenBy: r.seenBy, nbhd: r.nbhd || '', lost: !!r.lost, cx: Math.round(r.cx), cz: Math.round(r.cz),
    area: Math.round(r.area), ring: r.lost ? r.polys[0][0].map(([x, z]) => [Math.round(x), Math.round(z)]) : undefined,
  }));
  process.stdout.write(JSON.stringify(out));
}
