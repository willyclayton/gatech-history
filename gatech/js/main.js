// Georgia Tech, year by year: the campus from the charter of 1885 to today.
// The scene and the site hooks for the shared app shell
// (shared/app/shell.js), the year clock, picking buildings and walking
// among them.
import * as THREE from 'three';
import { SpotApp } from '../../shared/app/shell.js';
import { TEX, loadTextures, stamped } from '../../shared/engine/materials.js';
import { Stories } from './stories.js';
import { SITE, HEIGHTMAP, FIELD, YEAR0, YEAR1, MILESTONES } from './data/site.js';
import { STREET_FROM, OLD_STREETS, STREET_FIX, GROUND_FROM, OLD_GROUND, NEW_GROUND, WALK_FROM, AREA_FROM, BALLPARKS } from './data/history.js';
import { GROUPS, makePlaces, placeFor, yearText } from './data/places.js';
import { Blueprint } from './blueprint.js';
import { buildGrounds, groundAt, groundPlace } from './grounds.js';
import { buildCatalog, inPolys, inRing, standing } from './catalog.js';
import { Terrain, LAND, inCore, TODAY, SOUTH } from './ground.js';
import { GRANT_FIELD } from './data/stadium.js';
import { YARDS } from './data/yards.js';
import { FloodGlow } from './floodglow.js';
import { setFlood } from './floodlight.js';
import { Grass } from './grass.js';
import { buildFurniture } from './furniture.js';
import { habsFor } from './data/habs.js';
import { trackDock } from './layout.js';
import { Scooter } from './scooter.js';
import { Wreck } from './wreck.js';
import { StreetView } from './streetview.js';
import { buildClouds } from './clouds.js';
import { HDR, SKYVIS } from '../../shared/engine/light.js';
import { Humans, loadHumans } from './humans.js';
import { Crowd } from './crowd.js';
import { SkyVis } from '../../shared/engine/skyvis.js';
import { buildStars } from './stars.js';
import { Directions } from './directions.js';
import { sendNow } from './grow.js';
import { Stream } from './stream.js';
import { buildBuildings, skirtCells, ofYear, quickRays, freeAfterUpload, BUILD, obb, sourceYear } from './buildings.js';
import { buildRoads, streetIndex } from './roads.js';
import { StreetNames } from './streetnames.js';
import { TechYears } from './years.js';
import { Yearbook } from './yearbook.js';
import { buildPeople, buildTraffic, MOVE, advanceTraffic } from './people.js';
import { buildCars, buildLamps } from './cars.js';
import { buildLandmarks, CROWD } from './landmarks.js';
import { buildTrees, foliage } from './trees.js';
import { updateCells, LOD, splitMesh, packStill } from './cells.js';
import { Tutorial, tutorialWanted } from './tutorial.js';
import { bindComparison } from './compare.js';
import { YearClock } from './clock.js';
import { gtTour, stadiumTour, unstagger, frameRecords } from './tour.js';
import { typing } from '../../shared/engine/util.js';

const NEAR8 = [[1, 0], [0.707, 0.707], [0, 1], [-0.707, 0.707], [-1, 0], [-0.707, -0.707], [0, -1], [0.707, -0.707]];

// the opening view (mainFrame): the middle of the ground shown [x, z], the radius seen round it
// (m), where the camera stands (degrees east of south) and how high it looks from (degrees)
const MAIN_VIEW = { wide: [78, 16, 121, 25, 26], portrait: [22, 18, 78, 32, 31] };

const CONFIG = {
  id: 'gatech', name: 'Atlanta',
  site: { lat: SITE.lat, lon: SITE.lon, utcOffset: SITE.utcOffset, timeZone: SITE.timeZone },
  atmosphere: { groundY: -40, scaleHeight: 260, sunGlow: 0.45 },
  bounds: { x0: -2100, x1: 1800, z0: -2300, z1: 2800 },
  fly: { margin: 500, yMax: 1800, style: 'block', lock: false },   // creative-mode flight; drag to look (the mouse is never captured)
  maxDistance: 4600,
  hour: 15.2,
  fogDensity: 0.00015,
  noFitViews: ['sideline'],
  views: {
    default: [[300, 300, 360], [-170, 0, -300]],
    hill: [[52, 34, 88], [0, 15, 4]],
    spire: [[20, 30, 54], [6, 28, 31]],
    green: [[-70, 75, -30], [-250, 0, -260]],
    stadium: [[430, 95, 150], [180, 6, 5]],
    techsq: [[300, 150, -120], [570, 25, -430]],
    west: [[-560, 230, -300], [-920, 0, -700]],
    aerial: [[-120, 1650, 520], [-160, 0, -360]],
    // from the top of Tech Tower, looking at the skylines (then move the year)
    midtown: [[25, 62, 25], [720, 75, -1000]],
    downtown: [[25, 62, 35], [520, 60, 1700]],
    portrait: [[560, 820, 900], [-170, 0, -330]],
  },
  // the views ?bench measures (shared/app/fps.js; docs/rendering-plan.md): from the air and at eye
  // level, by day and at dusk. Keep them as they are, so that one day's figures compare with another's.
  bench: [
    { name: 'Overview', pos: [300, 300, 360], target: [-170, 0, -300] },
    { name: 'From the air', pos: [-120, 1650, 520], target: [-160, 0, -360] },
    { name: 'The Connector at dusk', pos: [455, 30, 170], target: [470, 0, -300], t: 19.6 },
    { name: 'North Avenue, on foot', walk: [60, 155, 270] },
    { name: 'Tech Green, on foot', walk: [-200, -230, 0] },
    { name: 'Grant Field, on foot', walk: [180, 40, 0] },
  ],
  places: [], groups: GROUPS,
  eras: { today: { short: 'Today', long: 'Today' }, built: { short: 'Today', long: 'Today' } },
  walkFallback: [-40, 60],
  walkHint: { mouse: 'Drag to look round · click the ground to walk there · click a building for its story · W A S D to move · Esc for the map',
    touch: 'Drag to look · tap the ground to walk there · joystick to move · × to go back' },
  reserved: ['yearBar', 'viewChips', 'zoomCtl'],
  // touch: drag the ground with one finger, pinch, twist and tilt with two (shared/engine/touchmap.js)
  touchMap: true,
  welcome: false,
  toggles: { city: true, gameday: false, gt: false, source: false },
};

// the panels under the chips: Views, Scene, Milestones
const POPS = ['viewsPanel', 'scenePanel', 'storiesPanel'];

class GaTech extends SpotApp {
  constructor() {
    super(CONFIG);
    // sharp on high-density screens: the scene is light enough for the full pixel ratio
    this.renderer.setPixelRatio(Math.min(devicePixelRatio, this.quality === 'low' ? 1.25 : this.quality === 'medium' ? 2 : 2.5));
  }

  async build(progress) {
    const { scene, renderer, quality } = this;
    progress(0.05, 'Laying the red brick');
    const mgr = new THREE.LoadingManager();
    // the leaf cards' atlas: its colour, and its alpha as a second texture (tools/gen_textures.py)
    const leafLoader = new THREE.TextureLoader(mgr);
    const leafTex = Promise.all([leafLoader.loadAsync(stamped('textures/leaves.jpg')), leafLoader.loadAsync(stamped('textures/leaves_alpha.png'))])
      .then(([t, a]) => { t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = a.anisotropy = 8; return { map: t, alpha: a }; });
    // (each data file with its content hash, from tools/stamp.py: a changed one is fetched afresh)
    const ver = stamped;
    const opt = (u) => fetch(ver(u)).then((r) => (r.ok ? r.json() : null)).catch(() => null);
    const [osm, topo, survey, aerial, lidar, roofs, wiki, photos, canopy, hist, inventory, factbook, sanborn, commons, openverse, pitched, streetMaps, cut, signals, structures, airread, today, atlas28, map1965, air1949, flights] = await Promise.all([
      fetch(ver('data/osm.json')).then((r) => r.json()),
      opt('data/topo.json'), opt('data/atlsurvey.json'), opt('data/aerial.json'), opt('data/lidar.json'), opt('data/roofs.json'), opt('data/wiki.json'), opt('data/photos.json'), opt('data/canopy.json'), opt('data/histphotos.json'), opt('data/inventory.json'), opt('data/factbook.json'), opt('data/sanborn.json'),
      opt('data/commons.json'), opt('data/openverse.json'), opt('data/pitched.json'), opt('data/streets.json'), opt('data/cut.json'), opt('data/signals.json'), opt('data/structures.json'), opt('data/airread.json'), opt('data/today.json'), opt('data/atlas1928.json'), opt('data/map1965.json'), opt('data/air1949.json'), opt('data/flights.json'),
      loadTextures({ grass: ['grass_albedo.jpg', 'grass_normal.jpg'], soil: ['soil_albedo.jpg', 'soil_normal.jpg'], cobble: ['cobble_albedo.jpg', 'cobble_normal.jpg'], asphalt: ['asphalt_albedo.jpg', null], brick: ['oldbrick_albedo.jpg', 'oldbrick_normal.jpg'] }, mgr, renderer, 'textures/'),
    ]);
    // Georgia Tech's own: American brick, Southern lawn, road asphalt, sidewalk concrete
    await loadTextures({ gtbrick: ['brick_albedo.jpg', 'brick_normal.jpg'], lawn: ['lawn_albedo.jpg', 'lawn_normal.jpg'], road: ['road_albedo.jpg', null], concrete: ['concrete_albedo.jpg', null], coverMap: [null, quality === 'high' ? 'cover.webp' : 'cover_s.webp'] }, mgr, renderer, 'textures/');
    // (what the county's photographs show the ground to be: tools/gen_cover.py; laid like the land's own maps, not turned over)
    { const t = TEX.cover = TEX.coverMapN; t.flipY = false; t.wrapS = t.wrapT = THREE.ClampToEdgeWrapping; t.needsUpdate = true; }
    progress(0.2, 'Surveying the Hill'); await this.nextFrame();
    const terrain = new Terrain(quality);
    await terrain.load(HEIGHTMAP.url);
    this.terrain = terrain;

    progress(0.3, 'Dating 6,000 buildings'); await this.nextFrame();
    // Grant Field lies level in a bowl cut into the slope (the ground here falls ~8 m west to east):
    // level the pitch and the stands' footprint before anything is placed on the ground
    // the Downtown Connector's banks and bridges as the lidar measured them (tools/gen_cut.py)
    terrain.setCut(cut);
    terrain.bedRoads(osm.roads, osm.scale);
    for (const a of NEW_GROUND) osm.areas.push({ c: a.c, p: [a.ring.map(([x, z]) => [x * osm.scale, z * osm.scale])] });
    const pitch = osm.areas.find((ar) => ar.name && /Grant Field/.test(ar.name));
    // (from 1913, the students' first stand: before it the hillside, and the houses there stood on it)
    // (the cut stops at the foot of the first concrete stand on the west, which was set into the
    // hill: Fowler Street behind it stays on the hill; and it reaches the south curve's front row)
    if (pitch) {
      terrain.addFlat({ ...obb(pitch.p[0].map(([x, z]) => [x / osm.scale, z / osm.scale])), h: FIELD }, 34, 42, 26, 1913, { w: 19, s: -10 });
      // (the stands bend round the south end: beyond their rim the ground is the streets', as surveyed)
      terrain.flats.at(-1).cuts = [[0.754, 0.657, 240], [-0.851, 0.525, -64]];
      // (and the smaller level of 1905 before it, at the same height: data/stadium.js)
      const { box: [x0, z0, x1, z1], blend, y, g, bare } = GRANT_FIELD.first;
      terrain.addFlat({ cx: (x0 + x1) / 2, cz: (z0 + z1) / 2, ex: 0, ez: 1, L: (z1 - z0) / 2, W: (x1 - x0) / 2, h: terrain.flats[0].h }, 0, 0, blend, y, {}, g);
      terrain.bare = [x0, z0, x1, z1, bare];
    }
    // the ballparks' fields lie level where the lidar measured them (the elevation model under the
    // softball field is older: the car park's slope, 3 m across it)
    for (const P of BALLPARKS) if (P.level) {
      const [x0, z0, x1, z1] = P.level.box;
      terrain.addFlat({ cx: (x0 + x1) / 2, cz: (z0 + z1) / 2, ex: 0, ez: 1, L: (z1 - z0) / 2, W: (x1 - x0) / 2, h: P.level.y }, 0, 0, P.level.blend ?? 10);
    }
    terrain.keepStreets(osm.roads, osm.scale);
    // (the ground round today's stadium, from the survey of 2018)
    terrain.setToday(today);
    const records = buildCatalog(osm, terrain, topo, { survey: survey || {}, aerial, lidar, roofs, wiki: wiki || {}, inventory, factbook, sanborn, pitched, structures, airread, atlas28, map1965, air1949, flights });
    this.records = records;
    // Anchor close views to the reconstructed features rather than the map origin.
    const tower = records.find(r => r.tower);
    if (tower) {
      const { cx, cz, h, base } = tower;
      this.cfg.views.spire = [[cx + 14, base + h + 4, cz + 23], [cx, base + h + 2, cz]];
    }
    const fieldY = terrain.heightAt(162, 36);
    this.cfg.views.sideline = [[162, fieldY + 1.8, 36], [172, fieldY + 0.4, 5]];
    this.reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
    // photographs from the Wikipedia articles about the buildings (tools/gen_photos.py)
    // (as with the historical ones below: a photograph from before the building's recorded year is
    // of the site before, e.g. the Georgia Dome on the Mercedes-Benz Stadium's card, and is left
    // off, unless it shows this building as designed or going up)
    for (const r of records) {
      const ph = (photos?.[r.id] || []).filter((p) => p[4] == null || r.undated || p[4] >= r.built - 1 || /construction|rendering|model of|proposed/i.test(p[5] || ''));
      if (ph.length) r.photos = ph;
    }
    // and every other openly licensed photograph of it: Wikimedia Commons (tools/gen_commons.py) and
    // Flickr and Commons through Openverse (tools/gen_openverse.py), each with its author and licence;
    // the same Commons file reached two ways is shown once (keyed by its file name)
    const fileKey = (p) => { const m = /\/commons\/(?:thumb\/)?[0-9a-f]\/[0-9a-f]{2}\/([^/?]+)/.exec(p[0] || ''); return m ? decodeURIComponent(m[1]) : p[1]; };
    for (const r of records) {
      const more = [...(commons?.[r.id] || []), ...(openverse?.[r.id] || [])]
        .filter((p) => p[4] == null || r.undated || p[4] >= r.built - 1);
      if (!more.length) continue;
      const seen = new Set((r.photos || []).map(fileKey));
      const add = more.filter((p) => { const k = fileKey(p); return !seen.has(k) && seen.add(k); });
      r.photos = [...(r.photos || []), ...add].sort((a, b) => (a[4] ?? 9999) - (b[4] ?? 9999));
    }
    // historical photographs (tools/gen_histphotos.py) first, oldest first, then today's
    for (const r of records) {
      // (a photograph dated well before the building's recorded year shows something else, an
      // earlier building most likely: left off, unless its caption says it is the construction or
      // the building before a rebuilding)
      const h = (hist?.[r.id] || []).filter((p) => p[4] == null || r.undated || p[4] >= r.built - 1 || /construction|before it was rebuilt|rendering/i.test(p[5] || ''));
      if (!h.length) continue;
      const seen = new Set(h.map((p) => p[1]));
      r.photos = [...h, ...(r.photos || []).filter((p) => !seen.has(p[1]))];
    }
    // and from the Historic American Buildings Survey, for Techwood and Clark Howell Homes
    for (const r of records) { const h = habsFor(r); if (h) r.photos = h; }
    this.index = this.makeIndex(records);
    // (where a picture shows that today's paving was not there yet (GROUND_FROM), today's walks,
    // their lamps, benches, parked cars and passers-by wait for its year too)
    // (and the walks along a street that a map proves was not there yet come with the street)
    // (and where paving of another year lay (OLD_GROUND: a car park since built over), today's
    // walks and what stands along them wait until it went)
    for (const a of osm.areas) if (a.name === 'Fountain of Rings') a.c = 'plaza';   // (jets in a brick square, not a pond: the county's photographs)
    const oldGround = OLD_GROUND.map((G) => ({ ...G, bb: G.ring.reduce((b, [x, z]) => [Math.min(b[0], x), Math.min(b[1], z), Math.max(b[2], x), Math.max(b[3], z)], [1e9, 1e9, -1e9, -1e9]) }));
    // (and along a street that came later by name (STREET_FROM with `name`): what lies within
    // 22 m of its line, its own pavements and cycle tracks, waits with it)
    const S0 = osm.scale;
    // (and today's walks that a picture dates (WALK_FROM): each whole from its picture's year,
    // `from` on the way itself, which the walks, their lamps and passers-by read; what stands in
    // the entry's box waits as well)
    const midOf = (p) => {
      let T = 0; for (let i = 1; i < p.length; i++) T += Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1]);
      let acc = 0;
      for (let i = 1; i < p.length; i++) {
        const l = Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1]);
        if (acc + l >= T / 2) { const t = l ? (T / 2 - acc) / l : 0; return [p[i - 1][0] + (p[i][0] - p[i - 1][0]) * t, p[i - 1][1] + (p[i][1] - p[i - 1][1]) * t]; }
        acc += l;
      }
      return p[p.length - 1];
    };
    for (const r of osm.roads) {
      if (!['footway', 'path', 'steps', 'pedestrian'].includes(r.c) || r.p.length < 2) continue;
      const m = midOf(r.p.map(([x, z]) => [x / S0, z / S0]));
      for (const f of WALK_FROM) if (f.walks.some(([x, z]) => Math.hypot(x - m[0], z - m[1]) < 1) || (f.within && m[0] > f.within[0] && m[0] < f.within[2] && m[1] > f.within[1] && m[1] < f.within[3])) r.from = f.y;
    }
    const walkBox = (x, z) => { let g = 0; for (const f of WALK_FROM) if (f.box && x > f.box[0] && x < f.box[2] && z > f.box[1] && z < f.box[3]) g = Math.max(g, f.y); return g; };
    const lateStreets = STREET_FROM.filter((f) => f.name).map((f) => ({ ...f, lines: osm.roads.filter((r) => (r.name || '').startsWith(f.name)).map((r) => r.p.map(([x, z]) => [x / S0, z / S0])) }));
    const nearLine = (L, x, z, d) => {
      for (let i = 1; i < L.length; i++) {
        const [ax, az] = L[i - 1], bx = L[i][0] - ax, bz = L[i][1] - az, t = Math.max(0, Math.min(1, ((x - ax) * bx + (z - az) * bz) / (bx * bx + bz * bz || 1)));
        if (Math.hypot(x - ax - bx * t, z - az - bz * t) < d) return true;
      }
      return false;
    };
    // (and today's streets as the USGS maps date them (data/streets.json, tools/gen_streets.py):
    // a stretch first drawn on a later edition waits for that edition's year; one drawn on none
    // of them, for the first county photograph that shows it (late, with that year: guidebook
    // 4.20.1), or where the photographs were read two ways, for the first dated building beside
    // it after the last edition. What lies within 14 m of such a stretch waits with it. And those
    // the atlas of 1928 has not: tools/data/atlas1928_late.txt)
    const mapLate = [];
    if (streetMaps) {
      const after = streetMaps.editions[streetMaps.editions.length - 1] + 1;
      for (const [y, name, c] of [...(atlas28?.late || []), ...streetMaps.late, ...streetMaps.none.map((n) => [0, ...n])]) {
        const p = [], bb = [1e9, 1e9, -1e9, -1e9];
        for (let i = 0; i < c.length; i += 2) {
          const x = c[i] / 10, z = c[i + 1] / 10; p.push([x, z]);
          bb[0] = Math.min(bb[0], x); bb[1] = Math.min(bb[1], z); bb[2] = Math.max(bb[2], x); bb[3] = Math.max(bb[3], z);
        }
        mapLate.push({ y, name, p, bb, after });
      }
    }
    const mapYear = (f, x, z) => f.y || Math.max(f.after, this.nearYear(x, z, 40));
    // (the stretches by squares of 60 m, each in every square within 25 m of its box: `d` is at most 22)
    const lateBy = new Map(), none = [];
    for (const f of mapLate) for (let i = Math.floor((f.bb[0] - 25) / 60); i <= Math.floor((f.bb[2] + 25) / 60); i++) for (let j = Math.floor((f.bb[1] - 25) / 60); j <= Math.floor((f.bb[3] + 25) / 60); j++) { const k = i * 65536 + j, l = lateBy.get(k); if (l) l.push(f); else lateBy.set(k, [f]); }
    const mapLateAt = (x, z, d, name) => {
      let g = 0;
      for (const f of lateBy.get(Math.floor(x / 60) * 65536 + Math.floor(z / 60)) || none) {
        if (x < f.bb[0] - d || x > f.bb[2] + d || z < f.bb[1] - d || z > f.bb[3] + d || (name != null && f.name !== name)) continue;
        if (nearLine(f.p, x, z, d)) g = Math.max(g, mapYear(f, x, z));
      }
      return g;
    };
    // (the house lots of the clearance map of March 1965: today's walks and drives across them came after; a pavement beside a street that was there may stay)
    const lots65 = map1965?.lots, lines65 = lots65 ? osm.roads.filter((r) => /tertiary|secondary|primary|residential/.test(r.c || r.k || '') && r.name).map((r) => ({ name: r.name, p: r.p.map(([x, z]) => [x / S0, z / S0]) })).filter((r) => r.p.some(([x, z]) => x > -940 && x < -120 && z > -920 && z < 200)) : [];
    const street65 = (x, z) => lines65.some((r) => nearLine(r.p, x, z, 10) && !mapLateAt(x, z, 10, r.name));
    const lotFloor = (x, z) => (lots65 && x < -140 && x > -912 && z > -890 && z < 170 && inRing(lots65, x, z) && !street65(x, z) ? 1966.4 : 0);
    const lateNear = (x, z) => {
      let g = 0;
      for (const f of lateStreets) if (x > f.box[0] && x < f.box[2] && z > f.box[1] && z < f.box[3] && f.lines.some((L) => nearLine(L, x, z, 22))) { g = f.y; break; }
      return Math.max(g, mapLateAt(x, z, 14)) || lotFloor(x, z);
    };
    const fromBoxes = [...GROUND_FROM, ...STREET_FROM].filter((f) => !f.name);
    const groundFrom = (x, z) => {
      for (const f of fromBoxes) if (x > f.box[0] && x < f.box[2] && z > f.box[1] && z < f.box[3]) return f.y;
      const l = lateNear(x, z); if (l) return l;
      for (const G of oldGround) if (x > G.bb[0] && x < G.bb[2] && z > G.bb[1] && z < G.bb[3] && inRing(G.ring, x, z)) return G.g || 0;
      // (on a park deck, from its year: before it the freeway was open below)
      return terrain.coverFrom(x, z);
    };
    const nearYear = (x, z, r = 30) => Math.max(this.nearYear(x, z, r), groundFrom(x, z));
    this.groundFrom = groundFrom;   // (for the tests)

    progress(0.38, 'Seeding Tech Green'); await this.nextFrame();
    terrain.paint(osm, quality, nearYear, { streets: STREET_FROM, ground: GROUND_FROM, areas: AREA_FROM, late: mapLate.map((f) => ({ p: f.p, yAt: (x, z) => mapYear(f, x, z) })) });
    // the tracks, pools and ball fields as records: a click shows how each one's year is known
    this.grounds = buildGrounds(osm);
    const t = terrain.build(quality);
    const gmat = terrain.material();
    const ground = new THREE.Mesh(t.geometry, gmat); ground.receiveShadow = true; ground.name = 'terrain'; quickRays(ground);
    const skirt = new THREE.Mesh(t.skirt, gmat); skirt.name = 'terrain-skirt';
    // (drawn by cell, 8.10: `ground` itself is not in the scene, it answers the rays with its
    // positions alone; the cells' arrays are given up once on the graphics card)
    const freeCell = (cg) => { for (const k in cg.attributes) freeAfterUpload(cg.attributes[k]); freeAfterUpload(cg.index); };
    const groundShown = splitMesh(ground, 600, 4, freeCell);
    for (const k of Object.keys(t.geometry.attributes)) if (k !== 'position') t.geometry.deleteAttribute(k);
    scene.add(groundShown, skirt);
    const pit = terrain.pitPatch();
    if (pit) { const m = new THREE.Mesh(pit, terrain.material(true)); m.receiveShadow = true; m.name = 'terrain-hillside'; scene.add(m); }
    for (const which of ['today', 'south']) { const g = terrain.todayPatch(which === 'south'); if (g) { const m = new THREE.Mesh(g, terrain.material(which)); m.receiveShadow = true; m.name = 'terrain-' + which; scene.add(m); (this.laterMeshes ||= {})[which] = m; } }
    for (const which of ['now', 'before']) {
      const g = terrain.cutPatch(which === 'before');
      if (g) { const one = new THREE.Mesh(g, terrain.material(which)); one.receiveShadow = true; one.name = 'terrain-cut-' + which; const m = splitMesh(one, 400, 4, freeCell); scene.add(m); (this.cutMeshes ||= {})[which] = m; }
    }
    // Fifth Street's park deck: its lawn on the bridge (guidebook 4.27.1)
    const deckTop = terrain.deckPatch();
    if (deckTop) { const m = new THREE.Mesh(deckTop, terrain.material('deck')); m.receiveShadow = true; m.name = 'terrain-deck'; scene.add(m); }

    // (each stage goes to the graphics card as it is finished, and its arrays are given up: 8.21)
    sendNow(this.renderer, scene);

    progress(0.45, 'Raising the buildings'); await this.nextFrame();
    const { mesh, triRec, shown, fine } = buildBuildings(records, terrain);
    scene.add(shown);   // (a mesh a cell; `mesh` answers the rays)
    this.bshown = shown;
    this.bmesh = mesh; this.triRec = triRec;
    sendNow(this.renderer, shown);
    // (what is only seen from near: made when the camera comes near, thrown away behind it; stream.js, 8.21)
    const near = new THREE.Group(), feet = new THREE.Group(); near.name = 'near'; near.add(feet); scene.add(near);
    this.streams = { fine: new Stream(near, fine, { low: 250, medium: 400 }[quality] ?? 800), feet: new Stream(feet, skirtCells(records, terrain), 600) };

    progress(0.58, 'Paving North Avenue'); await this.nextFrame();
    // the streets of the Sanborn maps since gone, and today's streets kept back where they cross a
    // house of those maps until it was gone
    // (and today's streets where a map proves they were not there yet: STREET_FROM)
    // (a STREET_FROM with a name is for the street of that name only: name, the street asking)
    const sbUntil = (x, z, name) => {
      let g = 0;
      for (const q of this.recordsAt(x, z)) if (q.sanborn && q.gone > g) g = q.gone;
      // (its pavements and crossings, which have no name, lie on either side of the street's box)
      const e = name ? 0 : 4.5;
      for (const f of STREET_FROM) if ((!f.name || (name || '').startsWith(f.name)) && x > f.box[0] - e && x < f.box[2] + e && z > f.box[1] - e && z < f.box[3] + e && f.y > g) g = f.y;
      // (its pavements have no name: they wait with it by lying along it)
      if (!name) g = Math.max(g, lateNear(x, z), g < 1966.4 ? lotFloor(x, z) : 0);
      // (a stretch the USGS maps date: the street of that name on its line)
      else g = Math.max(g, mapLateAt(x, z, 2.5, name));
      return g;
    };
    // the old streets: the Sanborn maps' (with corrections), and those from other registered sources
    // (a correction with a box is for the stretch inside it: the line is cut at the box's edge)
    const cutStreet = (o, fix) => {
      const inB = ([x, z]) => x > fix.box[0] && x < fix.box[2] && z > fix.box[1] && z < fix.box[3];
      const runs = []; let cur = null;
      for (let i = 0; i < o.p.length; i++) {
        const a = o.p[i], ia = inB(a);
        if (!cur || cur.in !== ia) {
          const p = [];
          if (cur) {
            let lo = o.p[i - 1], hi = a;
            for (let k = 0; k < 16; k++) { const m = [(lo[0] + hi[0]) / 2, (lo[1] + hi[1]) / 2]; if (inB(m) === cur.in) lo = m; else hi = m; }
            cur.p.push(lo); p.push(lo);
          }
          runs.push(cur = { in: ia, p });
        }
        cur.p.push(a);
      }
      return runs.filter((r) => r.p.length > 1).map((r) => (r.in ? { ...o, p: r.p, gone: fix.gone, why: fix.why, fixed: true } : { ...o, p: r.p }));
    };
    // (every correction of a street's name near its line applies, in order: one with a box to the
    // stretch inside it, one without to what no earlier one took)
    const oldStreets = (sanborn?.streets || []).flatMap((o) => {
      let parts = [o];
      for (const fix of STREET_FIX) {
        if (fix.name !== o.name || !o.p.some(([x, z]) => Math.hypot(x - fix.near[0], z - fix.near[1]) < 30)) continue;
        parts = parts.flatMap((q) => (q.fixed ? [q] : fix.box ? cutStreet(q, fix) : [{ ...q, gone: fix.gone, why: fix.why, fixed: true }]));
      }
      return parts;
    }).concat(OLD_STREETS, atlas28?.streets || [], map1965?.streets || []);   // (the atlas of 1928's: tools/gen_atlas28_streets.py; the clearance map's: tools/gen_map1965.py)
    // (a street the clearance map of March 1965 still draws was there until then, whatever the smaller maps left out)
    for (const [x, z] of map1965?.streetsOn || []) for (const o of oldStreets) if (o.gone < 1966.4 && nearLine(o.p, x, z, 4)) { o.gone = 1966.4; o.why = 'last on Georgia Tech’s clearance map of March 1965'; }
    this.roads = buildRoads(osm, terrain, nearYear, { streets: oldStreets, until: sbUntil, ground: oldGround, yards: YARDS, send: (o) => sendNow(this.renderer, o) });
    this.oldStreets = oldStreets; this.streetUntil = sbUntil; this.oldGround = oldGround;
    scene.add(this.roads); sendNow(this.renderer, this.roads);
    // the street names along the streets (map views)
    this.streetNames = new StreetNames(this, this.roads.userData.names, terrain);
    delete this.roads.userData.names;

    progress(0.65, 'Building Grant Field'); await this.nextFrame();
    const lm = buildLandmarks({ terrain, osm, records, ground: terrain, lidar });
    scene.add(lm.group);
    this.landmarks = lm;
    // Grant Field under its floodlights: one light over the pitch, on only on a game day after
    // dark, in the years the stadium has lights (the first documented trial was in 1929)
    this.floods = new THREE.PointLight(0xf1f5ff, 0, 205, 1.5)   /* (its reach ends about at the stands' backs: no shadow stops it there) */;
    this.scene.add(this.floods);

    progress(0.78, 'Planting the oaks'); await this.nextFrame();
    // the streets as drawn, old ones too: no trunk or lamp post stands in one
    const streets = streetIndex(osm, { streets: oldStreets, ground: oldGround });
    this.trees = buildTrees({ breeze: CROWD.uSway, osm, terrain, quality, renderer: this.renderer, canopy, streets, blocked: (x, z) => this.anyFootprint(x, z), wasRoof: (x, z) => this.recordsAt(x, z).reduce((y, r) => (r.gone <= YEAR1 ? Math.max(y, r.gone) : y), 0), leaves: await leafTex });
    terrain.far = null;   // (the far land's samples: the ring is built and the trees past the rim stand)
    scene.add(this.trees);
    // (a stall of an old car park is free until a building goes up on it)
    const freeUntil = (x, z, y) => { let u = 99999; for (const q of this.recordsAt(x, z)) { if (q.built <= y && q.gone > y) return 0; if (q.built > y && q.built < u) u = q.built; } return u; };
    this.cars = buildCars({ osm, terrain, quality, blocked: (x, z) => this.anyFootprint(x, z), nearYear, oldLots: oldGround, oldStreets, freeUntil });
    scene.add(this.cars);
    this.lampPosts = buildLamps({ osm, terrain, streets, quality, blocked: (x, z) => this.anyFootprint(x, z), nearYear });
    scene.add(this.lampPosts);
    // people on the walks, dressed for their years, and traffic on the main streets (moved on the GPU)
    // benches, bins, bicycle racks, fountains where they are mapped
    const furniture = buildFurniture({ osm, terrain, nearYear: (x, z, r) => Math.max(nearYear(x, z, r), walkBox(x, z)), signals, streetYear: (x, z) => sbUntil(x, z) });
    scene.add(furniture);
    this.people = buildPeople({ osm, terrain, quality, nearYear, records, benches: furniture.userData.benches.filter((b) => inCore(b.x, b.z)), stands: (lm.stadiumOutlines || []).filter((o) => o.kind === 'stand' || o.kind === 'deck') });
    this.traffic = buildTraffic({ osm, terrain, quality, until: sbUntil, signals });
    scene.add(this.people, this.traffic);
    for (const g of [this.people, this.traffic]) if (g.userData.routes) this.renderer.initTexture(g.userData.routes);
    // the people near the camera, with real bodies (humans.js): how far, how many, the full form's reach
    if (this.params.get('humans') !== '0' && this.people.userData.folk) {
      const h = this.fine ? [45, 110, 12] : this.coarse ? [16, 24, 8] : quality === 'low' ? [16, 24, 8] : [28, 48, 8];
      this.humans = new Humans(this.people.userData.folk, { radius: h[0], cap: h[1], close: h[2], shadow: !this.coarse, small: this.coarse });
      scene.add(this.humans.group);
      if (!this.coarse) setTimeout(() => loadHumans(), 5000);   // (a phone asks for them when someone is near)
    }
    // the stands' crowd on game day (crowd.js)
    this.crowd = new Crowd(this.landmarks.group, this.landmarks.painted, { ...(this.fine ? { reach: [18, 42, 300], cap: 240 } : this.coarse || quality === 'low' ? { reach: [9, 20, 70], cap: 40 } : { reach: [13, 30, 160], cap: 100 }), shadow: this.fine, small: this.coarse });
    scene.add(this.crowd.group);
    packStill(lm.group);              // (last: the crowd has read its seats)
    // grass blades round the viewer at street level
    // (the ground is drawn after everything that stands on it: most of it lies behind something, and its shader is the dearest)
    scene.traverse((o) => { if (/^terrain/.test(o.name)) o.traverse((m) => { if (m.isMesh) m.renderOrder = 5; }); });
    this.grass = new Grass({ breeze: CROWD.uBreeze, terrain, land: terrain.land1, walks: terrain.land3, landFrame: new THREE.Vector3(LAND.x0, LAND.z0, LAND.size), quality });
    scene.add(this.grass.mesh);
    // fair-weather clouds
    this.clouds = buildClouds(this.renderer, this.sky, this.quality === 'high' && !this.STILL ? 1024 : 512);
    scene.add(this.clouds.mesh);
    // how much of the sky each place sees (shared/engine/skyvis.js)
    if (HDR && this.params.get('skyvis') !== '0') this.skyvis = new SkyVis(this.renderer, scene, { small: !this.fine || !!this.STILL, casters: () => this.skyCasters(), ground: (x, z) => terrain.standAt(x, z) });
    scene.add(buildStars());
    this.floodGlow = new FloodGlow(this);

    // places
    const S = osm.scale;
    const green = osm.areas.find((a) => a.name === 'Tech Green');
    const gc = green ? green.p[0].reduce((s, [x, z]) => [s[0] + x / S / green.p[0].length, s[1] + z / S / green.p[0].length], [0, 0]) : [-236, -226];
    const places = makePlaces(records, terrain, { field: terrain.field, campanile: [-315.8, -185.6], techgreen: gc });
    this.places = this.cfg.places = places;
    // walking directions between buildings
    this.osm = osm;
    this.directions = new Directions(this);
    // the stadium's card: its own tour, stand by stand
    const st = places.find((p) => p.id === 'stadium');
    // and its photographs in two sets, the stadium and the game being played (tools/gen_yearbook.py
    // merge: every football photograph is taken to be at Grant Field unless it names another
    // ground); fetched after the page is up, it costs the loading nothing
    if (st) opt('data/stadium.json').then((d) => {
      if (!d) return;
      const row = ([src, page, credit, licence, year, cap, thumb]) => ({ src, page, credit, licence, year, cap, thumb });
      const view = [...(st.photos || []), ...(d.stadium || []).map(row)].sort((a, b) => (a.year ?? 9999) - (b.year ?? 9999));
      const game = (d.football || []).map(row);
      st.photos = view;
      st.photoSets = [{ label: 'The stadium', photos: view }, { label: 'Game action', photos: game }];
      // (the card already open: drawn again with them)
      if (this.state?.selected === 'stadium' && !document.getElementById('info')?.classList.contains('hidden')) this.ui.showInfo(st);
    });
    // (a tour that ends, by its ×, Esc or the Tour button, leaves the clock where it is: it used to
    // go on running through the stop's years with the card gone)
    this.tourCleanup = () => { unstagger(this); this.clock?.pause(); };
    // a tour starts from the map: out of street view, a ride or a walk, the route put away
    this.tourPrepare = () => {
      this.scooter?.stop();
      if (document.body.classList.contains('street-view')) this.streetView?.exit();
      if (this.state.mode !== 'orbit') this.setMode('orbit');
      this.directions?.clear();
      document.getElementById('dirPanel')?.classList.add('hidden');
      if (this.blueprint?.active) this.toggleBlueprint?.(false);
      this.markView(null);
      document.getElementById('toast')?.classList.remove('on');
    };
    trackDock();
    this.startStadiumTour = () => { this.ui.hideInfo(); this.tour.start(0, stadiumTour(this)); };
    this.startFullTour = () => { this.ui.hideInfo(); this.tour.start(0, gtTour(this, this.tourHelpers())); };
    // game day: the stands full (also in the More menu)
    const gameDay = { label: 'Game day: fill the stands', run: () => { const c = document.querySelector('[data-toggle="gameday"]'); if (c) { c.checked = !c.checked; c.dispatchEvent(new Event('change')); } else this.applyToggle('gameday', !CROWD.uCrowd.value); } };
    if (st) st.actions = [{ label: 'Its history, stand by stand', run: () => this.startStadiumTour() }, gameDay];
    const rc = places.find((p) => p.id === 'russchandler');
    if (rc) rc.actions = [...(rc.actions || []), gameDay];
    this.cfg.shortNames = { 'r3178630': 'Price Gilbert', stadium: 'Grant Field' };
    Object.assign(this, { ground, groundShown, skirt, osm });
    this.section = null;

    // the clock
    this.time = 0;
    this.clock = new YearClock({ records, onYear: (y) => this.onYear(y) });
    // (not during a tour, whose card tells the story)
    this.clock.onNote = (t) => { if (!this.tour?.active) this.ui.toast?.(t, 6500, 'wide'); };
    // a click on a milestone's dot: its story, in a note
    this.clock.onStory = (m) => { if (!this.tour?.active) this.ui.toast?.(`${m.y} · ${m.text}`, 9000, 'wide'); };
    // the stories, fetched once the page is up (guidebook 6.41)
    this.stories = new Stories(this, stamped('data/lore.json'));
    this.onInfo = (p) => this.stories.card(p);
    this.BUILD = BUILD;   // (the buildings' uniforms, for tests)
    const p = this.params;
    // a link to the Yearbook (?yearbook=1950): it opens at that year once the page is ready, over
    // the map of that year (a bare ?yearbook: at the year the map opens on)
    const ybY = parseInt(p.get('yearbook') ?? '', 10);
    this.wantYearbook = p.has('yearbook') ? (Number.isFinite(ybY) ? ybY : true) : null;
    // A normal visit opens on the present. Only a playback link starts the clock.
    const start = Number.isFinite(this.again?.year) ? this.again.year : p.has('year') ? parseFloat(p.get('year')) : Number.isFinite(ybY) ? ybY : p.has('play') ? YEAR0 : YEAR1;
    this.clock.set(start);
    this.wantPlay = p.has('play') && !this.again;
    this.firstShow = !this.again && !['year','play','class','place','view','tour','walk','still','yearbook'].some(k => p.has(k)) && tutorialWanted(p);
    // the camera turns slowly round the campus while the clock plays, until the visitor takes over
    this.follow = !p.has('view') && !this.again;
    if (p.has('view')) this.markView(document.querySelector(`#viewChips button[data-view="${CSS.escape(p.get('view'))}"]`) ? p.get('view') : null);   // (a link's own view: its chip lit, not the opening view's)
    // (pressing play no longer takes the camera away from a view the visitor chose: it follows
    // the building only from the Overview, or where it was following already)
    this.clock.onPlay = () => { this._frameT = 0; this._frame = null; if (this._view?.v === 'default' || this._view?.v === 'main') this.follow = true; };
    const takeOver = () => { this.follow = false; this.markView(null); this._face = null; };
    for (const ev of ['pointerdown', 'wheel']) renderer.domElement.addEventListener(ev, takeOver, { passive: true });
    addEventListener('keydown', (e) => { if (/^(Key[WASDQE]|Arrow)/.test(e.code) && !typing(e)) takeOver(); });
    this.bindViews();
    this.bindScene();
    bindComparison(this);
    this.bindMapControls();
    document.getElementById('toolbar')?.addEventListener('click', () => this.closePlacesSheet(), true);
    this.bindPicking();
    this.bindAim();

    this.osm = osm;
    this.blueprint = new Blueprint(this);
    // leaving the plan for walking or flying
    const setMode0 = this.setMode.bind(this);
    // Street View is the walk mode: the Street View button (or V) stands you where the map is
    // looking, as a press on Buzz does, and Explore (or Esc) takes you back to that map view
    this.setMode = (m, o) => {
      this.closePlacesSheet();
      if (m !== 'orbit' && this.blueprint.active) this.toggleBlueprint(false);
      if (this.streetView && !this._svBusy && m !== this.state.mode && (m === 'walk' || this.state.mode === 'walk') && m !== 'fly') {
        this._svBusy = true;
        try { if (m === 'walk') this.streetView.dropAtCentre(); else this.streetView.exit(); } finally { this._svBusy = false; }
        this.ui?.syncMode?.(this.state.mode);
        return;
      }
      return setMode0(m, o);
    };
    // a second press on Street View goes back to the map
    document.querySelector('#modeSeg [data-v="walk"]')?.addEventListener('click', (e) => {
      if (this.state.mode !== 'walk') return;
      e.stopImmediatePropagation();
      this.setMode('orbit');
    }, true);
    // reverse the wheel (a setting, remembered)
    const rw = document.getElementById('reverseWheel');
    if (rw) {
      rw.checked = !!this.reverseWheel;
      rw.addEventListener('change', () => {
        this.reverseWheel = this.flyer.reverseWheel = rw.checked;
        try { localStorage.setItem('reverse-wheel', rw.checked ? '1' : '0'); } catch (e) { /* private mode */ }
      });
    }
    if (p.get('view') === 'blueprint') this.toggleBlueprint(true);
    // the GT switch: off when the page opens (the owner's choice; ?gt=1 turns it on)
    if (p.get('gt') === '1') this.setGT(true);
    if (p.get('source') === '1') this.setSourceOnly(true);
    document.getElementById('gtBtn')?.addEventListener('click', () => this.setGT(!this.gtOn));
    addEventListener('keydown', (e) => { if (e.code === 'KeyK' && !e.metaKey && !e.ctrlKey && !typing(e)) this.setGT(!this.gtOn); });
    // "Your Tech years": the class year, the dorm, a link to share (?class=1996&dorm=<id>)
    this.years = new TechYears(this);
    // the Yearbook: pictures of the year shown (the year bar's book button, or Y)
    this.yearbook = new Yearbook(this);
    if (p.has('class')) {
      this.wantPlay = false;
      if (p.get('dorm')) this.years.dorm = p.get('dorm');
      this.years.$('yrsIn').value = p.get('class');
      this.years.el.classList.remove('hidden'); document.body.classList.add('years-open');
      this.years.go(parseInt(p.get('class'), 10), { fly: false });
    }
    // the first hint, once per visitor: the campus of your own years; then (another visit) flying
    const ytip = document.getElementById('yearsTip');
    let yseen = false, seen = false;
    try { yseen = localStorage.getItem('gatech-yearstip') === '1'; seen = localStorage.getItem('gatech-flytip') === '1'; } catch (e) { /* private mode */ }
    // (none on the visit that is shown round: tutorial.js; one thing at a time)
    const quiet = p.has('still') || p.has('tour') || p.has('class') || p.has('place') || this.firstShow;
    if (ytip && !yseen && !quiet) {
      const ydone = () => { ytip.classList.add('hidden'); try { localStorage.setItem('gatech-yearstip', '1'); } catch (e) { /* ignore */ } };
      setTimeout(() => ytip.classList.remove('hidden'), 2500);
      ytip.addEventListener('click', () => { ydone(); this.years.open(); });
      document.getElementById('yearsBtn')?.addEventListener('click', ydone);
      setTimeout(ydone, 25000);
      seen = true;              // (one hint a visit)
    }
    // a hint, once per visitor: flying is the easiest way to explore
    const tip = document.getElementById('flyTip');
    if (tip && !seen && !this.firstShow && !p.has('still') && !p.has('tour') && !p.has('class')) {
      setTimeout(() => tip.classList.remove('hidden'), 2500);
      const done = () => { tip.classList.add('hidden'); try { localStorage.setItem('gatech-flytip', '1'); } catch (e) { /* ignore */ } };
      tip.addEventListener('click', () => { done(); this.setMode('fly'); });
      addEventListener('keydown', (e) => { if (e.code === 'KeyG') done(); });
      setTimeout(done, 25000);
    }
    if (this._wantSource) this.setSourceOnly(true, true);
    progress(0.95, 'Sounding the whistle'); await this.nextFrame();
  }

  // ------------------------------------------------- footprints by place --
  makeIndex(records) {
    const cell = 30, map = new Map();
    records.forEach((r, i) => {
      if (r.hidden && !r.partOf) { /* the outline of a building drawn by its parts still blocks */ }
      let x0 = Infinity, x1 = -Infinity, z0 = Infinity, z1 = -Infinity;
      for (const p of r.polys) for (const [x, z] of p[0]) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); z0 = Math.min(z0, z); z1 = Math.max(z1, z); }
      r.bb = [x0, x1, z0, z1];
      for (let cx = Math.floor(x0 / cell); cx <= Math.floor(x1 / cell); cx++) for (let cz = Math.floor(z0 / cell); cz <= Math.floor(z1 / cell); cz++) {
        const k = cx * 65536 + cz;
        if (!map.has(k)) map.set(k, []);
        map.get(k).push(i);
      }
    });
    return { cell, map };
  }
  recordsAt(x, z) {
    const { cell, map } = this.index;
    const list = map.get(Math.floor(x / cell) * 65536 + Math.floor(z / cell));
    if (!list) return [];
    const out = [];
    for (const i of list) { const r = this.records[i]; if (x > r.bb[0] && x < r.bb[1] && z > r.bb[2] && z < r.bb[3] && inPolys(r.polys, x, z)) out.push(r); }
    return out;
  }
  // (the Sanborn maps' houses of 1899-1955 do not keep today's cars and lamps off the streets)
  anyFootprint(x, z) { return this.recordsAt(x, z).some((r) => !r.sanborn); }
  // the first year a dated building stands within r metres (today if none):
  // walks and car parks, whose own dates are unknown, come with the buildings they serve
  nearYear(x, z, r = 30) {
    const { cell, map } = this.index;
    let best = YEAR1;
    for (let cx = Math.floor((x - r) / cell); cx <= Math.floor((x + r) / cell); cx++) for (let cz = Math.floor((z - r) / cell); cz <= Math.floor((z + r) / cell); cz++) {
      const list = map.get(cx * 65536 + cz);
      if (!list) continue;
      for (const i of list) {
        const q = this.records[i];
        // (a lost building known only from a photograph says nothing about today's walks)
        // (nor does a neighbour's house of the Sanborn maps, since gone: today's walks, drives
        // and car parks on its ground came with what was built there afterwards)
        if ((q.undated && (!q.seenBy || q.from === 'traced')) || q.built >= best || q.techwood || q.clarkhowell || (q.sanborn && !q.campus)) continue;
        const dx = Math.max(q.bb[0] - x, 0, x - q.bb[1]), dz = Math.max(q.bb[2] - z, 0, z - q.bb[3]);
        if (dx * dx + dz * dz <= r * r) best = q.built;
      }
    }
    return best;
  }
  // the building standing at (x, z) now (the tallest, if parts overlap)
  standingAt(x, z, y = this.clock?.year ?? YEAR1) {
    let best = null;
    for (const r of this.recordsAt(x, z)) if (this.shown(r, y) && (!best || r.h + (r.rise || 0) > best.h + (best.rise || 0))) best = r;
    return best;
  }

  // the building that stands on the ground at (x, z) now, the tallest of the parts stacked there
  // (standingAt alone gave the upper part of a stack, which starts above head height: one walked
  // in under it, through the lower part; found 9 December 2026); null under an overhang
  groundedAt(x, z, y = this.clock?.year ?? YEAR1) {
    let low = false, best = null;
    for (const r of this.recordsAt(x, z)) if (this.shown(r, y)) { if (r.minH < 2.2) low = true; if (!best || r.h + (r.rise || 0) > best.h + (best.rise || 0)) best = r; }
    return low ? best : null;
  }

  // (the forms the first view needs, so that their shaders are built behind the loading screen)
  beforeView() { updateCells(this.camera, this.clock?.year ?? 2026); this.bringNear(); }
  // what is made only near the camera: all of it now (a picture to keep, the first view), or a little of it each frame
  bringNear(ms = Infinity) { const y = this.clock?.year ?? 2026; if (this.bshown) ofYear(this.bshown, y); for (const s of Object.values(this.streams || {})) s.update(this.camera.position, y, ms); }
  onYear(year) {
    this.terrain.now = year;   // (the ground one stands on is that of the year shown)
    if (this.laterMeshes) { this.laterMeshes.today.visible = year > TODAY - 1; this.laterMeshes.south.visible = year > SOUTH - 1 && year < TODAY; }
    // the city's glow in the night sky, by the year (by rule: its brightness is not recorded)
    { const c = Math.round(THREE.MathUtils.smoothstep(year, 1895, 1995) * 20) / 20; if (this.sky && c !== this.sky.city) { this.sky.city = c; this.sky.apply(); } }
    // (the Connector's ground before and after: the shader shows one of the two; the other is
    // not sent to be drawn at all, 270 thousand triangles; a year's margin for the change itself)
    if (this.cutMeshes) { const cy = this.terrain.cut?.year ?? -1e9; if (this.cutMeshes.now) this.cutMeshes.now.visible = year >= cy - 1; if (this.cutMeshes.before) this.cutMeshes.before.visible = year < cy + 1; }
    this.landmarks?.update(year);
    // the cars and lamp posts of other eras are not drawn at all (cars.js: userData.era)
    for (const g of [this.cars, this.lampPosts, this.traffic, this.people]) for (const m of g?.children || []) if (m.userData.era) m.visible = year >= m.userData.era[0] && year < m.userData.era[1];
    this.yearbook?.follow(year);
    if (this.blueprint?.active) this.blueprint.draw();
    // labels follow the clock
  }

  // ------------------------------------------------------------ walking --
  configureWorld(world) {
    // (a body is 0.6 m from a wall at the nearest: with the eye on the wall itself the view was one
    // blurred brick, or the fog through a wall's back; 9 December 2026)
    const wall = (x, z) => this.groundedAt(x, z) !== null;
    world.blockedAt = (x, z) => {
      if (wall(x, z)) return true;
      for (const [dx, dz] of NEAR8) if (wall(x + dx * 0.6, z + dz * 0.6)) return true;
      return false;
    };
    world.maxDrop = Infinity;
  }
  walkDefault() {
    const pos = new THREE.Vector3(-40, 0, 75);
    return { pos, yaw: Math.atan2(-(8 - pos.x), -(18 - pos.z)), hint: 'Walk the campus; Places has every building' };
  }
  keepOutOfStone(p, margin = 1.5) {
    const r = this.standingAt(p.x, p.z);
    if (r && p.y < r.base + r.h + (r.rise || 0) + margin) { p.y = r.base + r.h + (r.rise || 0) + margin; return; }   // (over the ridge, not in the roof)
    // beside a wall: step back from it, so the near plane does not cut the wall open
    const m = THREE.MathUtils.clamp(this.camera.near * 1.6, 1.2, 2.5);
    for (let pass = 0; pass < 2; pass++) {
      let px = 0, pz = 0;
      for (const [dx, dz] of NEAR8) {
        const q = this.standingAt(p.x + dx * m, p.z + dz * m);
        if (q && p.y < q.base + q.h && (p.y > q.base + q.minH || this.groundedAt(p.x + dx * m, p.z + dz * m))) { px -= dx; pz -= dz; }
      }
      const l = Math.hypot(px, pz);
      if (l < 1e-6) return;
      p.x += (px / l) * m * 0.5; p.z += (pz / l) * m * 0.5;
      // (pushed into the next building, in a gap narrower than the margin: over the roofs)
      const in2 = this.standingAt(p.x, p.z);
      if (in2 && p.y < in2.base + in2.h + (in2.rise || 0) + margin) { p.y = in2.base + in2.h + (in2.rise || 0) + margin; return; }
    }
  }
  solidAt(pt) {
    const g = this.groundedAt(pt.x, pt.z), r = g || this.standingAt(pt.x, pt.z);
    return !!r && pt.y < r.base + r.h && (!!g || pt.y > r.base + r.minH);
  }

  // a place shows its building: if it is not standing in the year on the clock, go to a year it was
  selectPlace(id, opts = {}) {
    if (id === 'my-dorm') { const r = this.years?.dormRec(); if (r) this.years.showRec(r.id); return Promise.resolve(); }
    const p = this.placeById(id);
    let moved = null;
    if (p && p.year !== undefined && this.clock && !opts.keepYear) {
      const y = this.clock.year;
      const gone = p.gone ?? 99999;
      if (!(y >= p.year && y < gone)) { moved = Math.floor(y); this.clock.pause(); this.clock.set(Math.min(p.year, YEAR1), { quiet: true }); }
    }
    this.follow = false; this.markView(null);
    if (p) this.withDirections(p);
    // (chosen from the list, the search or a name on the map: the map comes to hover over it as
    // after a click on the building, `focusPlace`; a link's place and a tour's keep their own view)
    const hover = !!p && !opts.noMove && !opts.instant && !opts.silent && this.state.mode !== 'walk' && !this.blueprint?.active;
    if (hover) { if (this.tour?.active) this.tour.stop(); if (this.state.mode === 'fly') this.setMode('orbit'); }
    const out = super.selectPlace(id, hover ? { ...opts, noMove: true } : opts);
    if (hover) this.focusPlace(p);
    // (the year moved to one in which it stood: say so, and offer the year the visitor was on)
    if (moved !== null && !opts.silent && !opts.instant && this.ui) {
      const now = Math.floor(this.clock.year);
      this.ui.toast(`Showing ${now}, when ${p.gone < 9999 ? 'it stood' : 'it had been built'}`, 8000, '', { label: `Back to ${moved}`, run: () => { this.ui.hideInfo(); this.clock.set(moved, { quiet: true }); } });
    }
    return out;
  }
  // a card's photograph with a year, in the viewer: the way to the Yearbook of that year, where
  // the Yearbook has pictures of it (the photograph itself is marked there if it is among them)
  photoAction(ph) {
    const y = ph?.year;
    if (!this.yearbook || !Number.isInteger(y) || y < YEAR0 || y > YEAR1) return null;
    return { label: `The Yearbook of ${y}`, title: `More pictures of ${y}`, when: this.yearbook.load().then((d) => !!d.byCat?.all[y]),
      run: () => this.yearbook.open(y, { src: ph.src }) };
  }
  // every card offers directions on foot to its place (a card opened from the list or a link too)
  withDirections(p) {
    const dir = { label: 'Directions', icon: 'dir', run: () => this.directions?.to(p.name) };
    p.actions = [...(p.actions || []).filter((a) => a.label !== dir.label), dir];
    return p;
  }
  // what a shared link carries besides the place: the year on show
  shareParams(u) { if (this.clock) u.searchParams.set('year', Math.floor(this.clock.year + 1e-6)); }
  // Esc: the spot's own panels, before the card and the tour (shared/app/ui.js)
  onEscape() {
    const dp = document.getElementById('dirPanel');
    if (dp && !dp.classList.contains('hidden')) { document.getElementById('dirClose')?.click(); return true; }
    if (this.years && !this.years.el.classList.contains('hidden')) { this.years.close(); return true; }
    return false;
  }
  labelVisible(p) {
    // At field level distant campus labels would float over the spectators.
    if (this._view?.v === 'sideline' && p.id !== 'stadium' && this.state.selected !== p.id) return false;
    if (p.prio > 2 && this.state.selected !== p.id) return false;
    if (p.year === undefined) return true;
    const y = this.clock.year;
    return y >= p.year - 0.3 && y < (p.gone ?? 99999);
  }

  // ------------------------------------------------------ clicking a building --
  bindPicking() {
    const dom = this.renderer.domElement;
    const ray = new THREE.Raycaster();
    let down = null;
    dom.addEventListener('pointerdown', (e) => { down = { x: e.clientX, y: e.clientY, t: performance.now() }; });
    const r0 = new THREE.Vector2();
    const pickAt = (x, y) => {
      const r = dom.getBoundingClientRect();
      ray.setFromCamera(r0.set(((x - r.left) / r.width) * 2 - 1, -((y - r.top) / r.height) * 2 + 1), this.camera);
      const hits = ray.intersectObject(this.bmesh, false);
      const gHit = ray.intersectObject(this.ground, false)[0];
      const yr = this.clock.year;
      for (const h of hits) {
        if (gHit && h.distance > gHit.distance + 2) break;
        const c = this.records[this.triRec[h.faceIndex]];
        if (c && this.shown(c, yr)) return c;
      }
      return null;
    };
    // the track, pool or ball field drawn under a point of the screen in this year (grounds.js)
    const groundThing = (x, y) => {
      const r = dom.getBoundingClientRect();
      ray.setFromCamera(r0.set(((x - r.left) / r.width) * 2 - 1, -((y - r.top) / r.height) * 2 + 1), this.camera);
      const g = ray.intersectObject(this.ground, false)[0];
      return g && !this.cityHidden ? groundAt(this.grounds || [], g.point.x, g.point.z, this.clock.year, this.sourceOnly) : null;
    };
    this.groundThingAt = groundThing;   // (for the tests)
    // a tap or a click on the map: the building there opens its card; on open ground, what is open
    // is put away (back to the map). A finger wobbles more than a mouse, and is wider: a building
    // just beside the point counts (the nearest of a ring of points round it), and the map does not
    // comes to hover over the building, which is put in the middle of what the card leaves free
    // (`focusRecord`; until 14 December 2026 a finger's tap left the map where it was)
    // (the building at a point of the screen, or the nearest within `ring` pixels of it: also used
    // by the tests, tests/touch_nav.js)
    this.pickRecordAt = (x, y, ring = 0) => {
      let rec = pickAt(x, y);
      for (const R of [10, 20]) {
        if (rec || R > ring) break;
        for (let k = 0; k < 8 && !rec; k++) rec = pickAt(x + Math.cos(k * Math.PI / 4) * R, y + Math.sin(k * Math.PI / 4) * R);
      }
      return rec;
    };
    const tapAt = (x, y, touch) => {
      if (this.wreck?.pickAt(x, y)) { const p = this.wreck.place(); BUILD.uSel.value = -1; this.state.selected = p.id; this.labels.select(p.id); this.ui.showInfo(p); return; }
      const rec = this.pickRecordAt(x, y, touch ? 20 : 0);
      if (!rec) {
        // no building: a track, a pool or a ball field under the point, else back to the map
        const g = groundThing(x, y);
        if (g) this.showGround(g, touch); else this.dismiss();
        return;
      }
      const host = rec.partOf ? this.records.find((q) => q.id === rec.partOf) : rec;
      this.showRecord(host);
      this.focusRecord(host);
    };
    // the mouse: a click (a finger's taps come from the shell, which tells one tap from two)
    dom.addEventListener('pointerup', (e) => {
      if (e.pointerType === 'touch') return;
      if (!down || this.state.mode === 'walk' || document.pointerLockElement) return;
      const d = down; down = null;
      if (Math.hypot(e.clientX - d.x, e.clientY - d.y) > 6 || performance.now() - d.t > 450) return;
      tapAt(e.clientX, e.clientY, false);
    });
    this.onMapTap = (x, y) => {
      if (this.state.mode === 'walk' || document.pointerLockElement) return;
      tapAt(x, y, true);
    };
  }
  // the way back to the map (shared/app/back.js, guidebook 6.26): the phone's back gesture closes
  // these too, the last opened first, as it does the card, the sheets, the menu and the modes
  spotLayers() {
    const isShown = (el) => !!el && !el.classList.contains('hidden');
    return [
      { id: 'tutorial', open: () => !!this.tutorial?.isOpen(), close: () => this.tutorial.close() },
      { id: 'years', el: () => this.years.el, open: () => isShown(this.years.el), close: () => this.years.close() },
      { id: 'directions', el: () => document.getElementById('dirPanel'), open: () => isShown(document.getElementById('dirPanel')), close: () => document.getElementById('dirClose')?.click() },
      ...POPS.map((id) => ({ id, el: () => document.getElementById(id), open: () => document.getElementById(id).matches(':popover-open'), close: () => document.getElementById(id).hidePopover() })),
      { id: 'compare', el: () => document.getElementById('comparison'), open: () => document.getElementById('comparison').open, close: () => document.getElementById('comparison').close() },
      { id: 'plan', open: () => !!this.blueprint?.active, close: () => this.toggleBlueprint(false) },
      { id: 'ride', open: () => document.body.classList.contains('riding'), close: () => { this.scooter?.stop(); this.streetView?.exit(); } },
      { id: 'yearbook', el: () => this.yearbook.el, open: () => this.yearbook.isOpen(), close: () => this.yearbook.close() },
      ...(this.yearbook.backLayers?.() || []),
    ];
  }
  // a tap on open ground: the card, or the places sheet, put away
  dismiss() {
    if (!document.getElementById('info')?.classList.contains('hidden')) { this.ui.hideInfo(); return true; }
    if (document.getElementById('places')?.classList.contains('open')) { this.closePlacesSheet(); return true; }
    return false;
  }
  // A click or a tap on a building, or its choice from the list, the search or a name on the map:
  // the map comes to hover over it (the shell's `focusOn`: quickly, the compass direction kept,
  // the building in the middle of what the card leaves free). The owner, 14 December 2026: "when
  // I'm standing or I click on any building. Hover over it and center on my screen." Its parts
  // (a wing with a record of its own) are in the frame. In street view the visitor stays where
  // they stand and turns to it (`faceRecord`).
  focusRecord(rec) {
    if (!rec || this.blueprint?.active || this.tour?.active) return;
    if (this.state.mode === 'walk') { this.faceRecord(rec); return; }
    if (this.state.mode !== 'orbit') return;
    let x0 = Infinity, x1 = -Infinity, z0 = Infinity, z1 = -Infinity, top = 0;
    for (const r of [rec, ...this.records.filter((q) => q.partOf === rec.id)]) {
      for (const [x, z] of r.polys?.[0]?.[0] || [[r.cx, r.cz]]) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); z0 = Math.min(z0, z); z1 = Math.max(z1, z); }
      top = Math.max(top, (r.h || 0) + (r.rise || 0));
    }
    const cx = (x0 + x1) / 2, cz = (z0 + z1) / 2;
    top = Math.min(top || 10, 160);
    this.follow = false;
    this.markView?.(null);
    // (its middle: half way up its walls; a spire or a ridge above them counts for the fit only)
    this.focusOn(new THREE.Vector3(cx, this.terrain.standAt(cx, cz) + Math.min(rec.h || 10, 80) * 0.5, cz), Math.max(12, Math.hypot(x1 - x0, z1 - z0) / 2), { top });
  }
  // (a place: its building; a place that is not one footprint, Grant Field say, by its own view's distance)
  focusPlace(p) {
    const rec = p.rec && this.records.find((q) => q.id === p.rec);
    if (rec) { this.focusRecord(rec); return; }
    if (this.state.mode !== 'orbit' || this.blueprint?.active || this.tour?.active) return;
    const c = this.placeWorldPos(p);
    c.y = this.terrain.standAt(c.x, c.z) + 4;
    this.follow = false;
    this.markView?.(null);
    this.focusOn(c, THREE.MathUtils.clamp((p.view?.dist || 120) * 0.3, 14, 260));
  }
  // In street view a tap on a building opens its card and the visitor turns to it on the spot
  // (not lifted out of the street to hover: they chose to stand there, and would lose the place):
  // the middle of the building comes to the middle of what the card leaves free, in under half a
  // second. A drag to look round, a key or a walk takes over.
  faceRecord(rec) {
    const w = this.walk, cam = this.camera;
    if (!w || this.state.mode !== 'walk' || w.inside) return;
    const dx = rec.cx - cam.position.x, dz = rec.cz - cam.position.z, dist = Math.hypot(dx, dz);
    if (dist < 1) return;
    const F = this.freeRect(), f = (innerHeight / 2) / Math.tan(THREE.MathUtils.degToRad(cam.fov) / 2);
    const mid = this.terrain.standAt(rec.cx, rec.cz) + Math.min((rec.h || 8) + (rec.rise || 0), 60) * 0.5;
    const yaw = Math.atan2(-dx, -dz) + Math.atan((F.x + F.w / 2 - innerWidth / 2) / f);
    const pitch = THREE.MathUtils.clamp(Math.atan2(mid - cam.position.y, dist) - Math.atan((innerHeight / 2 - (F.y + F.h / 2)) / f), -0.5, 0.8);
    let dy = yaw - w.yaw; dy = Math.atan2(Math.sin(dy), Math.cos(dy));
    if (this.STILL) { w.yaw += dy; w.pitch = pitch; w.apply(); return; }
    this._face = { y0: w.yaw, dy, p0: w.pitch, p1: pitch, t: 0 };
  }
  stepFace(dt) {
    const F = this._face, w = this.walk;
    if (!F) return;
    if (this.state.mode !== 'walk' || w.auto || w.keys?.size) { this._face = null; return; }
    F.t = Math.min(1, F.t + dt / 0.42);
    const e = F.t * F.t * (3 - 2 * F.t);
    w.yaw = F.y0 + F.dy * e; w.pitch = F.p0 + (F.p1 - F.p0) * e; w.apply();
    if (F.t >= 1) this._face = null;
  }
  // walking or flying: name the building under the crosshair; click, Enter or a tap opens it
  bindAim() {
    this.aimRay = new THREE.Raycaster();
    this.aimRec = null; this.aimT = 0;
    const tag = document.getElementById('aimTag');
    if (!tag) return;
    this.aimTag = tag;
    const open = () => {
      if (!this.aimRec) return;
      if (document.pointerLockElement) document.exitPointerLock?.();
      this.showRecord(this.aimRec);
    };
    tag.addEventListener('click', (e) => { e.stopPropagation(); open(); });
    addEventListener('keydown', (e) => {
      if (this.state.mode === 'orbit' || typing(e)) return;
      if (e.code === 'Enter' || e.code === 'NumpadEnter') { e.preventDefault(); open(); }
    });
    // with the mouse captured, a click opens the building in the crosshair
    this.renderer.domElement.addEventListener('mousedown', (e) => {
      if (this.state.mode !== 'orbit' && document.pointerLockElement === this.renderer.domElement && e.button === 0 && this.aimRec) open();
    });
  }
  updateAim(dt) {
    const tag = this.aimTag;
    if (!tag) return;
    if (this.state.mode === 'orbit') { if (this.aimRec) { this.aimRec = null; tag.classList.add('hidden'); } return; }
    this.aimT -= dt;
    if (this.aimT > 0) return;
    this.aimT = 0.12;
    const ray = this.aimRay;
    ray.setFromCamera(new THREE.Vector2(0, 0), this.camera);
    ray.far = this.state.mode === 'walk' ? 260 : 900;
    const hits = ray.intersectObject(this.bmesh, false);
    const gHit = ray.intersectObject(this.ground, false)[0];
    const y = this.clock.year;
    let rec = null;
    for (const h of hits) {
      if (gHit && h.distance > gHit.distance + 2) break;
      const c = this.records[this.triRec[h.faceIndex]];
      if (c && this.shown(c, y)) { rec = c.partOf ? this.records.find((q) => q.id === c.partOf) || c : c; break; }
    }
    if (rec === this.aimRec) return;
    this.aimRec = rec;
    if (!rec) { tag.classList.add('hidden'); return; }
    const p = placeFor(rec, this.terrain);
    tag.querySelector('b').textContent = p.name;
    const built = p.facts.find((f) => f[0] === 'Built');
    tag.querySelector('.yr').textContent = built ? (rec.undated ? '' : built[1]) : '';
    const touch = matchMedia('(pointer: coarse)').matches;
    tag.querySelector('.how').textContent = touch ? 'tap for more' : document.pointerLockElement ? 'click or Enter for more' : 'Enter for more';
    tag.classList.remove('hidden');
  }

  // a building's name in the year shown: `was: [[until, name], ...]` (oldest first) gives the names
  // it had before recorded renamings; with none recorded it keeps today's name in every year
  nameIn(rec, name = rec.name) {
    const y = this.clock.year;
    for (const [until, nm] of rec.was || []) if (y < until) return nm;
    return name;
  }
  showRecord(rec) {
    const idx = this.records.indexOf(rec);
    BUILD.uSel.value = idx;
    // highlight the parts too
    const known = this.places.find((p) => p.rec === rec.id || p.id === rec.id);
    const p = known || placeFor(rec, this.terrain);
    if (!known) { p.id = rec.id; }
    // (the name of the year shown, where a renaming and its year are recorded: `was` in history.js)
    p.name0 = p.name0 || p.name; p.name = this.nameIn(rec, p.name0);
    this.withDirections(p);
    this.state.selected = p.id;
    this.labels.select(p.id);
    this.ui.showInfo(p);
    if (this.blueprint?.active) this.blueprint.draw();
  }

  // the card of a track, a pool or a ball field (a ball field's is its stadium's, where the
  // places list has one): what it is and how its year is known
  showGround(g, touch) {
    const p = (g.place && this.places.find((q) => q.id === g.place)) || groundPlace(g, (x, z) => this.terrain.standAt(x, z));
    BUILD.uSel.value = -1;
    this.state.selected = p.id;
    this.labels.select(p.id);
    this.ui.showInfo(p);
    if (this.state.mode === 'orbit' && !this.tour?.active && !this.blueprint?.active) { this.follow = false; this.markView?.(null); this.focusOn(new THREE.Vector3(g.cx, this.terrain.standAt(g.cx, g.cz), g.cz), Math.max(14, Math.sqrt(g.area || 400) * 0.75)); }
  }

  // on a phone the places list is a sheet over most of the screen: it goes away when the visitor
  // turns to anything else (a toolbar button, a mode, the tour)
  closePlacesSheet() {
    if (innerWidth > 860) return;
    const el = document.getElementById('places');
    if (!el?.classList.contains('open')) return;
    el.classList.remove('open');
    document.getElementById('placesBtn')?.setAttribute('aria-expanded', 'false');
  }

  // ------------------------------------------------------- one-tap views --
  bindScene() {
    const panel = document.getElementById('scenePanel');
    const orbit = document.getElementById('autoOrbit');
    const slider = document.getElementById('timeSlider');
    const game = document.getElementById('gameScene');
    const gameSwitch = document.querySelector('input[data-toggle="gameday"]');
    panel.addEventListener('beforetoggle', () => game.setAttribute('aria-pressed', String(gameSwitch.checked)));
    game.onclick = () => {
      gameSwitch.click();
      game.setAttribute('aria-pressed', String(gameSwitch.checked));
    };
    const leaves = panel.querySelectorAll('[data-leaf]');
    for (const b of leaves) b.onclick = () => {
      foliage.value = Number(b.dataset.leaf);
      for (const item of leaves) item.setAttribute('aria-pressed', String(item === b));
    };
    for (const b of panel.querySelectorAll('[data-light]')) b.onclick = () => {
      const { rise, set } = this.sky.dayInfo();
      slider.value = { rise: rise + 0.2, day: 15.2, gold: set - 1, dusk: set + 0.38 }[b.dataset.light];
      slider.dispatchEvent(new Event('input', { bubbles: true }));
      panel.hidePopover();
    };
    this.setOrbiting = on => {
      this.orbiting = on;
      orbit.setAttribute('aria-pressed', String(on));
      orbit.textContent = on ? 'Stop orbit' : 'Orbit this view';
      document.querySelector('#sceneBtn span').textContent = on ? 'Orbiting' : 'Scene';
    };
    orbit.onclick = () => {
      if (!this.orbiting) {
        this.wantPlay = false;
        this.clock.pause();
        if (this.blueprint.active) this.toggleBlueprint(false);
        if (this.state.mode !== 'orbit') this.setMode('orbit');
      }
      this.setOrbiting(!this.orbiting);
      panel.hidePopover();
    };
    const stop = () => { if (this.orbiting) this.setOrbiting(false); };
    this.renderer.domElement.addEventListener('pointerdown', stop);
    this.renderer.domElement.addEventListener('wheel', stop, { passive: true });
    window.addEventListener('keydown', e => { if (e.key === 'Escape') stop(); });
  }

  bindViews() {
    const bar = document.getElementById('viewChips');
    if (!bar) return;
    // (a popover opens without a class changing: Back's layers are told, guidebook 6.40)
    for (const id of POPS) document.getElementById(id).addEventListener('toggle', () => this.backWatch?.sync());
    const stories = document.getElementById('storiesPanel');
    for (const event of MILESTONES) {
      const button = document.createElement('button');
      const date = document.createElement('b');
      date.textContent = event.y;
      button.append(date, event.label);
      button.onclick = () => {
        stories.hidePopover();
        this.wantPlay = false;
        this.clock.pause();
        this.clock.set(event.y, { quiet: true });
        this.goToStory(event);
        this.clock.onStory(event);
      };
      stories.append(button);
    }
    bar.addEventListener('click', (e) => {
      const b = e.target.closest('button[data-view]');
      if (!b) return;
      document.getElementById('viewsPanel').hidePopover();
      const v = b.dataset.view;
      if (v === 'blueprint') { this.toggleBlueprint(!this.blueprint.active); return; }
      if (v === 'gt') { this.setGT(!this.gtOn); return; }
      if (this.blueprint.active) this.toggleBlueprint(false);
      if (this.tour.active) this.tour.stop?.();
      if (this.state.mode !== 'orbit') this.setMode('orbit');
      this.ui.hideInfo();
      this.follow = v === 'default' || v === 'main';
      this.markView(v);
      this.flyToView(v);
      if (v === 'midtown' || v === 'downtown') this.ui.toast?.(`From the top of Tech Tower toward ${v === 'midtown' ? 'Midtown' : 'Downtown'}: move the year to watch the skyline change`);
    });
  }
  // a milestone chosen from the list: the map goes to what it is about (`at` in site.js), or to
  // the main campus for one that is about the school as a whole (guidebook 6.40)
  goToStory(event) {
    if (this.blueprint.active) this.toggleBlueprint(false);
    if (this.state.mode !== 'orbit') this.setMode('orbit');
    this.ui.hideInfo();
    const p = event.at && this.places.find((q) => q.id === event.at);
    if (p) this.focusPlace(p); else this.flyHome();
  }
  // (the plan and the GT switch are switches of their own, not views)
  markView(v) {
    for (const b of document.querySelectorAll('#viewChips button')) if (b.dataset.view !== 'blueprint' && b.dataset.view !== 'gt') b.classList.toggle('on', b.dataset.view === v);
    const label = document.querySelector('#viewsBtn span');
    label.textContent = document.querySelector('#viewsPanel .on:not(.gt-chip):not(.bp-chip)')?.textContent || 'Views';
    this._view = v ? { v, pos: null, tgt: null } : null;
    // (the view's own place keeps its name: it lost it to nearer names, e.g. Tech Tower's in 2004)
    if (this.labels) this.labels.focus = { hill: 'w42706709', green: 'techgreen', stadium: 'stadium', techsq: 'w42706834' }[v] || null;
  }
  // a view's chip is lit only while the map is on that view: any move away from it (a drag, the
  // keys, a place, a tour, the compass) puts it out. The Overview turning with the years stays lit.
  watchView() {
    const V = this._view;
    if (!V || this.fly) return;
    const cam = this.camera.position, tgt = this.controls.target;
    if (!V.pos || (this.follow && this.clock.playing)) { V.pos = (V.pos || cam.clone()).copy(cam); V.tgt = (V.tgt || tgt.clone()).copy(tgt); return; }
    const lim = Math.max(3, cam.distanceTo(tgt) * 0.03);
    if (cam.distanceTo(V.pos) > lim || tgt.distanceTo(V.tgt) > lim) this.markView(null);
  }
  // the map's own controls: zoom in and out (buttons, + and −), the row of views showing that it
  // scrolls, the pointer over a building, the site's name as the way back to the overview
  bindMapControls() {
    const zoom = (f) => {
      if (this.state.mode !== 'orbit') return;
      if (this.blueprint?.active) { this.blueprint.zoomAt(innerWidth / 2, innerHeight / 2, 1 / f); this.blueprint.draw(); return; }
      const t = this.controls.target, off = this.camera.position.clone().sub(t);
      off.setLength(THREE.MathUtils.clamp(off.length() * f, 25, this.controls.maxDistance));
      this.follow = false;
      this.flyTo(t.clone().add(off), t.clone(), 320, { free: true });
    };
    document.getElementById('zoomIn')?.addEventListener('click', () => zoom(0.62));
    document.getElementById('zoomOut')?.addEventListener('click', () => zoom(1 / 0.62));
    addEventListener('keydown', (e) => {
      if (typing(e) || e.metaKey || e.ctrlKey || e.altKey || this.yearbook?.isOpen?.()) return;
      if (e.key === '+' || e.key === '=') zoom(0.62); else if (e.key === '-' || e.key === '_') zoom(1 / 0.62);
    });
    // the row of views: its edges fade where there is more to scroll to
    const bar = document.getElementById('viewChips');
    if (bar) {
      const edges = () => {
        bar.classList.toggle('more-l', bar.scrollLeft > 4);
        bar.classList.toggle('more-r', bar.scrollLeft + bar.clientWidth < bar.scrollWidth - 4);
      };
      bar.addEventListener('scroll', edges, { passive: true });
      addEventListener('resize', edges);
      if ('ResizeObserver' in window) new ResizeObserver(edges).observe(bar);
      setTimeout(edges, 0);
      // (a mouse wheel over the row scrolls it sideways)
      bar.addEventListener('wheel', (e) => { if (Math.abs(e.deltaY) > Math.abs(e.deltaX) && bar.scrollWidth > bar.clientWidth) { bar.scrollLeft += e.deltaY; e.preventDefault(); } }, { passive: false });
    }
    // the site's name: back to the overview (it used to load the whole page again)
    document.querySelector('.topbar .brand')?.addEventListener('click', (e) => {
      if (e.metaKey || e.ctrlKey || e.shiftKey || e.button) return;
      e.preventDefault();
      if (this.tour?.active) this.tour.stop();
      this.flyHome();
    });
    // the mouse over a building: a hand, and its name and year beside the pointer
    const dom = this.renderer.domElement, tag = document.getElementById('hoverTag');
    if (!tag || matchMedia('(pointer: coarse)').matches) return;
    let last = 0, cur = null;
    const clear = () => { if (cur) { cur = null; dom.style.cursor = ''; tag.classList.add('hidden'); } };
    dom.addEventListener('pointermove', (e) => {
      if (e.pointerType !== 'mouse') return;
      if (e.buttons || this.state.mode !== 'orbit' || this.fly) { clear(); return; }
      if (cur) { tag.style.left = e.clientX + 'px'; tag.style.top = e.clientY + 'px'; }
      const now = performance.now();
      if (now - last < 70) return;
      last = now;
      const rec = this.recordUnder(e.clientX, e.clientY);
      if (!rec) { clear(); return; }
      if (rec !== cur) {
        cur = rec;
        tag.querySelector('b').textContent = this.nameIn(rec) || 'Building';
        tag.querySelector('.yr').textContent = rec.undated ? '' : yearText(rec);
        dom.style.cursor = 'pointer';
        tag.classList.remove('hidden');
      }
      tag.style.left = e.clientX + 'px'; tag.style.top = e.clientY + 'px';
    });
    for (const ev of ['pointerleave', 'pointerdown', 'wheel']) dom.addEventListener(ev, clear, { passive: true });
  }
  // the building under a point of the screen, found by walking along the line of sight over the
  // footprints (cheap: no ray is cast at the mesh of six thousand buildings)
  recordUnder(x, y) {
    const r = this.renderer.domElement.getBoundingClientRect();
    const ray = this._hoverRay || (this._hoverRay = new THREE.Raycaster());
    ray.setFromCamera(new THREE.Vector2(((x - r.left) / r.width) * 2 - 1, -((y - r.top) / r.height) * 2 + 1), this.camera);
    const o = ray.ray.origin, d = ray.ray.direction;
    if (d.y > 0.2) return null;
    for (let t = 2; t < 6000; t += Math.max(1.2, t * 0.008)) {
      const px = o.x + d.x * t, py = o.y + d.y * t, pz = o.z + d.z * t;
      if (py < this.terrain.standAt(px, pz) - 0.5) return null;
      const q = this.standingAt(px, pz);
      if (q && py < q.base + q.h + (q.rise || 0) && py > q.base + (q.minH || 0) - 0.5) return q.partOf ? this.records.find((z) => z.id === q.partOf) || q : q;
    }
    return null;
  }
  toggleBlueprint(on) {
    if (on && this.state.mode !== 'orbit') this.setMode('orbit');
    this.blueprint.setActive(on);
    if (on) this.markView(null);          // (the plan is not one of the views: no view's chip stays lit beside it)
    document.querySelector('#viewChips .bp-chip')?.classList.toggle('on', on);
    if (on) this.ui.toast?.('Blueprint: drag to move, scroll or pinch to zoom, click a building');
  }
  // the Overview is the campus of the year shown, framed (the Hill in the 1880s, the whole
  // campus today), seen from the direction of the configured overview
  campusFrame() {
    const y = this.clock.year;
    let recs = this.records.filter((r) => r.campus && !r.partOf && !r.hidden && !r.techwood && !r.clarkhowell && standing(r, y));
    if (!recs.length) recs = this.records.filter((r) => r.num === '35');
    // the campus's core: a few far-flung buildings (a house across town) are left out of the frame
    if (recs.length > 8) {
      const xs = recs.map((r) => r.cx).sort((a, b) => a - b), zs = recs.map((r) => r.cz).sort((a, b) => a - b);
      const mx = xs[xs.length >> 1], mz = zs[zs.length >> 1];
      const ds = recs.map((r) => Math.hypot(r.cx - mx, r.cz - mz)).sort((a, b) => a - b);
      const lim = Math.max(300, ds[Math.floor(ds.length * 0.8)] * 1.1);   // (the core: the overview should show buildings, not fog)
      recs = recs.filter((r) => Math.hypot(r.cx - mx, r.cz - mz) <= lim);
    }
    const [p, t] = this.cfg.views.default;
    // (closer and steeper than a frame round every building: from 30 degrees and the whole
    // circle, half the screen was sky and haze and the campus a patch in the middle)
    const f = frameRecords(this, recs, { az: Math.atan2(p[0] - t[0], p[2] - t[2]), elev: 0.62, minR: 130, pad: 10 });
    if (f) f.pos.lerp(f.target, 0.35);
    return f;
  }
  // What the page opens on (the owner, 14 December 2026: "Zoom way in on the start of the
  // website. Focusing on main campus."): the historic main campus close by, Tech Tower and the
  // Hill to Grant Field, from a slant. It is a fixed piece of ground, not a frame round the
  // buildings of the year: the page opens on the same hill in 1885, when nothing stands on it,
  // and today. From the south-east, as the configured views look: a wide screen has the tower and
  // the field side by side; an upright phone has Tech Tower and the Hill, the field's west stand
  // at its right edge (from over the field the stand hid the Hill). The Overview chip is still
  // the whole campus (campusFrame).
  mainFrame() {
    const cam = this.camera, rad = THREE.MathUtils.degToRad;
    const [cx, cz, R, az, elev] = cam.aspect < 0.8 ? MAIN_VIEW.portrait : MAIN_VIEW.wide;
    const vfov = rad(cam.fov) * 0.72, hfov = 2 * Math.atan(Math.tan(rad(cam.fov) / 2) * cam.aspect) * 0.9;
    const d = R / Math.sin(Math.min(vfov, hfov) / 2), a = rad(az), e = rad(elev);
    const target = new THREE.Vector3(cx, this.terrain.standAt(cx, cz) + 6, cz);
    return { pos: new THREE.Vector3(cx + Math.sin(a) * Math.cos(e) * d, target.y + Math.sin(e) * d, cz + Math.cos(a) * Math.cos(e) * d), target, R };
  }
  // While the years play: the part of the campus that is being built, close. (Until 13 December
  // 2026 the camera kept the whole campus of the year in view: by the 1960s that is a kilometre
  // and more across, on a phone's upright screen seen from 2.7 km, and a new building was a
  // speck; the owner: "zooms out way too much, very hard to tell".) The buildings of the last
  // ten years, without the few far from the rest; never wider than `cap` metres round their
  // middle, so the camera stays within about 700 m.
  playFrame() {
    const y = this.clock.year;
    if (y < 1893) {
      const target = new THREE.Vector3(5, 10, 21);
      const scale = this.camera.aspect < 0.8 ? 1.5 : 1;
      return { target, pos: new THREE.Vector3(64, 48, 132).multiplyScalar(scale).add(target) };
    }
    let recs = this.records.filter((r) => r.campus && !r.partOf && !r.hidden && !r.techwood && !r.clarkhowell && r.built > y - 10 && r.built <= y + 1.5 && r.gone > y);
    if (!recs.length) return null;
    if (recs.length > 3) {
      const xs = recs.map((r) => r.cx).sort((a, b) => a - b), zs = recs.map((r) => r.cz).sort((a, b) => a - b);
      const mx = xs[xs.length >> 1], mz = zs[zs.length >> 1];
      const ds = recs.map((r) => Math.hypot(r.cx - mx, r.cz - mz)).sort((a, b) => a - b);
      const lim = Math.max(180, ds[Math.floor(ds.length * 0.7)] * 1.1);
      recs = recs.filter((r) => Math.hypot(r.cx - mx, r.cz - mz) <= lim);
    }
    const f = frameRecords(this, recs, { elev: 0.62, minR: 110, pad: 30 });
    if (!f) return null;
    const cap = this.camera.aspect < 0.8 ? 170 : 300;
    f.pos.lerp(f.target, 1 - Math.min(1, cap / f.R) * 0.75);
    return f;
  }
  // once the page is ready: a link to the Yearbook opens it
  async init() {
    await super.init();
    if (this.wantYearbook != null) this.yearbook.open(this.wantYearbook === true ? undefined : this.wantYearbook);
  }
  keepAgain() { return { ...super.keepAgain(), year: this.clock.year }; }
  // the page opens on the campus of its year (unless a view, place, tour or walk was asked for)
  startView(params) {
    if (this.again) return;   // (loaded again after the graphics card was lost: where the visitor was)
    if (['place', 'tour', 'walk'].some((k) => params.has(k))) return;
    // a shared link with a dorm: start over it
    const d = params.has('dorm') && this.years?.dormRec();
    if (d) {
      const g = this.terrain.standAt(d.cx, d.cz), k = Math.max(90, Math.sqrt(d.area) * 3.2);
      this.camera.position.set(d.cx + k * 0.55, g + k * 0.6, d.cz + k * 0.8); this.controls.target.set(d.cx, g + d.h * 0.4, d.cz); this.controls.update();
      return;
    }
    const f = this.mainFrame();
    this.camera.position.copy(f.pos); this.controls.target.copy(f.target); this.controls.update();
    this.markView('main');
  }
  flyTo(pos, target, ms, options) {
    const move = super.flyTo(pos, target, ms, options);
    if (this.reducedMotion?.matches) this.finishFly();
    return move;
  }
  flyToView(name) {
    if (name === 'default') { const f = this.campusFrame(); if (f) return this.flyTo(f.pos, f.target); }
    if (name === 'main') { const f = this.mainFrame(); return this.flyTo(f.pos, f.target); }
    return super.flyToView(name);
  }
  flyHome() {
    this.follow = true; this.markView('main');
    if (this.state.mode !== 'orbit') this.setMode('orbit');
    this.ui.hideInfo();
    return this.flyToView('main');
  }
  pickables() { return [this.ground]; }

  applyToggle(name, on) {
    if (name === 'gameday') CROWD.uCrowd.value = on ? 1 : 0;
    if (name === 'gt') this.setGT(on);
    if (name === 'source') this.setSourceOnly(on);
    if (name === 'city') {
      this.cityHidden = !on;
      BUILD.uDim.value = 0;
      this.setCityVisible(on);
    }
  }
  // Georgia Tech's buildings marked: gold roofs, the city greyed, a key; remembered
  setGT(on) {
    this.gtOn = on;
    BUILD.uGT.value = on ? 1 : 0;
    document.body.classList.toggle('gt-on', on);
    document.querySelector('#viewChips .gt-chip')?.classList.toggle('on', on);
    document.querySelector('#viewChips .gt-chip')?.setAttribute('aria-pressed', on);
    const tb = document.getElementById('gtBtn'); if (tb) { tb.classList.toggle('on', on); tb.setAttribute('aria-pressed', on); }
    const c = document.querySelector('[data-toggle="gt"]'); if (c) c.checked = on;
    this.state.toggles.gt = on;
    if (this.blueprint?.active) this.blueprint.draw();
  }
  // is this building drawn in this year, as the switches leave it (for picking and the hover name)
  shown(r, y) { return standing(r, y) && (!this.cityHidden || r.campus) && !(this.sourceOnly && r.srcY && y < r.srcY); }
  setCityVisible(on) { this.applyLife(); }
  // "Only what a source of each year shows" (the accuracy plan, section 8): the buildings the
  // model places by a rule are held back to the year their own source shows them. That is the
  // houses of Home Park, shown from 1925 (each from its own first map, photograph or survey);
  // and on the ground, the tracks and pools without a record (from today's map). guidebook 4.25
  setSourceOnly(on, quiet = false) {
    // (asked before the buildings exist, by the address or a remembered setting: once they do)
    if (!this.bmesh) { this._wantSource = on; return; }
    this.sourceOnly = on;
    BUILD.uSource.value = on ? 1 : 0;
    // (srcY: the year a rule-placed building's own source shows it; nothing else about it changes)
    let n = 0;
    for (const r of this.records) {
      if (r.srcY === undefined) { const host = r.partOf ? this.records.find((q) => q.id === r.partOf) || r : r; r.srcY = sourceYear(host); }
      if (r.srcY && !r.partOf && !r.hidden) n++;
    }
    this.applyLife();
    const c = document.querySelector('[data-toggle="source"]'); if (c) c.checked = on;
    this.state.toggles.source = on;
    if (!this.STILL && !quiet) this.ui.toast?.(on ? `Only what a source shows: ${n.toLocaleString('en-US')} houses placed by a rule wait for their own first map or photograph` : 'Buildings placed by a rule are shown again');
  }
  // each building's first year in the per-building texture, as the two switches leave it:
  // off-campus buildings pushed out of their years while the city is hidden, rule-placed ones
  // held to their own source's year
  applyLife() {
    if (!this.bmesh) return;
    const { recData, recTex } = this.bmesh.userData;
    if (!this._builtOrig) this._builtOrig = this.records.map((r, i) => recData[i * 16]);
    this.records.forEach((r, i) => {
      const host = r.partOf ? this.records.find((q) => q.id === r.partOf) || r : r;
      const y = this.sourceOnly ? r.srcY || 0 : 0;
      recData[i * 16] = this.cityHidden && !host.campus ? 99990 : y ? (y >= 99990 ? y : -y) : this._builtOrig[i];
    });
    recTex.needsUpdate = true;
  }

  // what casts shadows changes with the year, and with the Wreck or the scooter where it is near
  // enough for its shadow to be seen (the shell's shadowDue; guidebook 8.7)
  shadowKey() {
    const near = (o) => { if (!o?.visible) return 0; const f = this.sky.sun.target.position, d = Math.hypot(o.position.x - f.x, o.position.z - f.z); return d < 250 ? o.position.x * 1.37 + o.position.z * 2.11 : 0; };
    // (every shadow is drawn anew for one that moved, 0.13 s of a 0.3 s frame on this project's Mac: on a slow machine once a second,
    // unless the car is near enough for its shadow to be seen lagging; guidebook 8.20)
    const car = this.wreck?.car, close = car?.visible && this.camera.position.distanceToSquared(car.position) < 100 * 100, now = performance.now();
    let k = this._moved?.k ?? 0;
    if (!this.slow || close || !(now - this._moved?.t < 1000)) {
      k = near(car) + near(this.scooter?.mesh);
      // (the people near by walk, and their shadows with them: a computer's only)
      if (this.fine && this.humans?.count) k += MOVE.uTime.value * 1e-3;
      this._moved = { k, t: now };
    }
    k += this.clock?.year ?? 0;
    return k;
  }
  // what stands, for the light of the sky and the wide shadows: the year alone
  skyKey() { return Math.round((this.clock?.year ?? 0) * 4) + (this.cityHidden ? 1e5 : 0); }
  // what keeps the sky from a point: the buildings, the stands, the bridges. Not trees, cars,
  // people or the small instanced things
  skyCasters() {
    const out = [], no = new Set([this.trees, this.people, this.traffic, this.cars, this.lampPosts]);
    const go = (o) => {
      if (no.has(o) || /tree|car|crowd|fan|wreck|scooter|buzz|grass/i.test(o.name)) return;
      if (o.isMesh && o.castShadow && !o.isInstancedMesh && !o.userData.near) {
        const m = Array.isArray(o.material) ? null : o.material;
        if (m && !m.transparent && !(m.alphaTest > 0)) out.push(o);
      }
      for (const c of o.children) go(c);
    };
    go(this.scene);
    return out;
  }
  syncLighting() {
    if (this.crowd) this.crowd.view = this.camera;
    this.crowd?.update(LOD.uEye.value, this.clock.year);
    // lights come on in the windows at dusk
    const sunY = this.sky.sunDir?.y ?? 0.5;
    BUILD.uNight.value = THREE.MathUtils.clamp((0.1 - sunY) / 0.16, 0, 1);
    if (sunY > 0.06) CROWD.uSunAt.value.copy(this.sky.sunDir); else CROWD.uSunAt.value.set(0, -1, 0);   // (the benches' shade)
    // (late at night: from half past nine to half past midnight the lit rooms thin out; back from five)
    { const h = this.sky.hours ?? 15.5; BUILD.uLate.value = h >= 12 ? THREE.MathUtils.clamp((h - 21.5) / 3, 0, 1) : h < 5 ? 1 : THREE.MathUtils.clamp((6.5 - h) / 1.5, 0, 1); }
    // the pencil building's crown is lit yellow-orange at night
    if (this.landmarks.crownMat) this.landmarks.crownMat.emissiveIntensity = 0.08 + 1.5 * BUILD.uNight.value;
    // the crowns lit at night
    for (const m of this.landmarks.litMats || []) m.emissiveIntensity = 0.9 * BUILD.uNight.value;
    // (the grass sends green light up on whoever stands on it, and less of it than concrete does: light.js)
    { const F = this.terrain.field; if (F) { Object.assign(SKYVIS.uFloor.value, { x: F.cx, y: F.cz, z: 27, w: 60 }); Object.assign(SKYVIS.uFloorC.value, { x: 0.36, y: 0.62, z: 0.30, w: this.terrain.heightAt(F.cx, F.cz) }); } }
    if (this.floods) {
      // (as strong as each time's lamps: The Flats has the same)
      const y = this.clock.year, F = this.terrain.field, strength = y >= 2020 ? 1 : y >= 1947 ? 0.82 : y >= 1929 && y < 1932 ? 0.38 : 0;
      const on = BUILD.uNight.value * CROWD.uCrowd.value * strength;
      if (F) this.floods.position.set(F.cx, this.terrain.heightAt(F.cx, F.cz) + 90, F.cz);
      this.floods.intensity = 9200 * on; this.floods.color.setHex(y >= 2020 ? 0xfdf9ee : 0xffeed0);   // (metal halide lamps to 2019, a grass more yellow than mint: photograph of 2008)
      setFlood(12 * on);
      this.floodGlow?.update(on);
    }
    if (this.landmarks.signs) {
      const alt = this.sky.sunDir?.y ?? 0.5;
      const lit = this.clock.year >= 1932 ? THREE.MathUtils.clamp(1 - alt * 4, 0.15, 1.6) : 0.1;
      this.landmarks.signs.emissiveIntensity = lit;
    }
  }
  // Refresh only the year-dependent parts of the scene. No animation ticks,
  // camera collisions or URL changes when comparing two historical views.
  syncYear(year) {
    this.clock.set(year, { quiet: true });
    updateCells(this.camera, year); this.trees?.userData.close?.(LOD.uEye.value);
    advanceTraffic(0, year, this.sky.hours);
    this.syncLighting();
  }
  renderYear(year, camera) {
    this.syncYear(year); { const at = this.camera; this.camera = camera; this.bringNear(); this.camera = at; }
    this.renderer.shadowMap.needsUpdate = true;
    this.skyvis?.update(this.controls.target, camera.position.y - this.terrain.standAt(this.controls.target.x, this.controls.target.z), this.skyKey(), { now: true });
    this.sky.fitWide(this.controls.target, this.skyKey());
    this.draw(camera);
  }
  onFrame(dt) {
    this.lod = LOD;
    updateCells(this.camera, this.clock?.year ?? 2026); this.trees?.userData.close?.(LOD.uEye.value);
    this.bringNear(this.STILL ? Infinity : Math.min(12, Math.max(4, dt * 150)));   // (some 15% of a slow machine's frame)
    MOVE.uTime.value += dt;
    // (uSway: the breeze of what is kept while the picture stands still, keepStill: it waits with it)
    if (!this.reducedMotion.matches) { CROWD.uBreeze.value += dt; if (!this.keeping) CROWD.uSway.value += dt; }
    if (this.people?.visible) this.humans?.update(MOVE.uTime.value, this.clock?.year ?? 2026, LOD.uEye.value);
    advanceTraffic(dt, this.clock?.year ?? 2026, this.sky?.hours ?? 15.5);
    this.streetNames?.update(dt);
    if (this.years && !this.years.label) this.years.ensureLabel();
    this.time += dt;
    this.watchView();
    this.keepAddress(dt);
    this.govern();
    this.updateAim(dt);
    this.stepFace(dt);
    this.grass?.update(this.camera, !this.blueprint?.active);
    this.clouds?.update(!!this.STILL);
    // Buzz and street view (once the walker exists)
    if (!this.streetView && this.walk) this.streetView = new StreetView(this);
    // (Show me around: tutorial.js; made once the corner button it points at exists)
    if (!this.tutorial && this.streetView && this.directions) {
      this.tutorial = new Tutorial(this);
      if (this.firstShow || this.params.get('tutorial') === '1') this.tutorial.start(() => { this.firstShow = false; });
    }
    this.streetView?.update(dt);
    if (!this.scooter && this.streetView && this.directions) this.scooter = new Scooter(this);
    this.scooter?.update(dt);
    // (the Ramblin' Wreck on its round: wreck.js)
    if (!this.wreck && this.osm && this.terrain && this.clock) this.wreck = new Wreck(this);
    this.wreck?.update(dt);
    this.directions?.update(dt);
    if (this.wantPlay && this.time > 1 && !this.tour.active && this.tutorial && !this.tutorial.isOpen()) {
      this.wantPlay = false;
      if (this.state.mode === 'orbit') this.clock.play();
    }
    this.clock.update(dt);
    if (this.state.selected === null && BUILD.uSel.value !== -1) BUILD.uSel.value = -1;
    this.syncLighting();
    if (this.orbiting) {
      if (this.clock.playing || this.tour.active || this.blueprint.active || this.state.mode !== 'orbit') {
        this.setOrbiting(false);
      } else if (!this.fly) {
        const target = this.controls.target;
        this.camera.position.sub(target).applyAxisAngle(this.orbitAxis ??= new THREE.Vector3(0, 1, 0), Math.min(dt, 0.1) * 0.075).add(target);
        this.camera.lookAt(target);
      }
    }
    // in the tour, the camera turns slowly round what is being built
    if (!this.reducedMotion.matches && this.tourOrbit && this.tour.active && this.tour.playing && this.state.mode === 'orbit' && !this.fly && this.tour.index >= 0) {
      const t = this.controls.target, cam = this.camera.position;
      const off = cam.clone().sub(t).applyAxisAngle(new THREE.Vector3(0, 1, 0), dt * this.tourOrbit.rate);
      cam.copy(t).add(off);
    }
    // while the clock plays, the camera turns slowly and goes to where the campus is being built
    // in those years (playFrame), near enough to see each building come up
    if (!this.reducedMotion.matches && this.follow && this.clock.playing && this.state.mode === 'orbit' && !this.fly && !this.tour.active) {
      const t = this.controls.target, cam = this.camera.position;
      this._frameT = (this._frameT || 0) - dt;
      if (this._frameT <= 0) { this._frameT = 1; this._frame = this.playFrame() || this._frame || this.mainFrame(); }
      const off = cam.clone().sub(t).applyAxisAngle(new THREE.Vector3(0, 1, 0), dt * 0.035);
      const f = this._frame;
      if (f) {
        const k = 1 - Math.exp(-dt * (this.clock.year < 1893 ? 1.1 : 0.5));
        const pitch = Math.asin(THREE.MathUtils.clamp(off.y / off.length(), -1, 1));
        const desired = Math.asin((f.pos.y - f.target.y) / f.pos.distanceTo(f.target));
        const elevation = THREE.MathUtils.lerp(pitch, desired, k);
        const yaw = Math.atan2(off.x, off.z);
        off.setFromSphericalCoords(off.length(), Math.PI / 2 - elevation, yaw);
        t.lerp(f.target, k);
        off.setLength(THREE.MathUtils.lerp(off.length(), f.pos.distanceTo(f.target), k));
      }
      cam.copy(t).add(off);
      this.camera.lookAt(t);
    }
  }

  // the address follows the year: once the year has come to rest (not while it plays or a tour
  // runs it), the address bar names it, so the page can be shared or loaded again as it is
  keepAddress(dt) {
    this._addrT = (this._addrT || 0) + dt;
    if (this._addrT < 0.6) return;
    this._addrT = 0;
    if (this.STILL || this.wantPlay || this.firstShow || this.clock.playing || this.clock.anim || this.tour?.active) return;
    const Y = Math.floor(this.clock.year + 1e-6);
    const first = this._addrY === undefined;
    this._addrY = Y;
    try {
      const u = new URL(location.href);
      // (a link to a place, a class or the yearbook keeps its own address until the year is moved)
      if (first && !u.searchParams.has('year') && ['place', 'class', 'yearbook'].some((k) => u.searchParams.has(k))) { this._addrHold = Y; return; }
      if (this._addrHold === Y && !u.searchParams.has('year')) return;
      this._addrHold = null;
      if (u.searchParams.get('year') === String(Y)) return;
      u.searchParams.set('year', Y);
      history.replaceState(history.state, '', u);
    } catch (e) { /* file:// */ }
  }

  // a view of ?bench (shared/app/fps.js): the clock stopped in the view's year, today's unless it names one
  benchView(v) { this.wantPlay = false; this.follow = false; this.clock.pause(); this.clock.set(v.year ?? YEAR1, { quiet: true }); }

  // the parts ?bench=parts leaves out one at a time (shared/app/fps.js), to see what each costs
  benchParts() {
    const R = this.renderer, sun = this.sky.sun, base = R.getPixelRatio();
    const hide = (name, ...objs) => ({ name, set: (off) => { for (const o of objs) if (o) o.visible = !off; } });
    return [
      { name: 'shadows', set: (off) => { sun.castShadow = !off; } },
      { name: 'two thirds of the pixels', set: (off) => R.setPixelRatio(off ? base * 0.58 : base) },
      hide('trees', this.trees), hide('parked cars', this.cars), hide('lamp posts', this.lampPosts),
      hide('traffic', this.traffic), hide('people', this.people, this.humans?.group), hide('grass', this.grass?.mesh),
      hide('buildings', this.scene.getObjectByName('buildings')), hide('streets', this.roads),
      hide('ground', this.groundShown, this.skirt),
      { name: 'names', set: (off) => this.setLabels(!off) },
    ];
  }

  // A picture that stands still is kept, and only what moves is drawn over it (post.js, layers; docs/learnings.md 3.1): always on a
  // phone, which slows itself to a third some 15 s into any drawing; and on a computer whose graphics cannot keep up (15 of 20
  // pictures at over 50 ms), there with the contact shading and the moving shadows, at 1.5 pixels to a point at most. While the
  // view moves the scene is drawn smaller, and sharp again as soon as it stands. `slow`: for the visit. ?stills=0: none of it; ?stills=1: at once
  feelSlow(gap) {
    if (this.coarse || this.slow || this.STILL || !this.post?.stills) return;
    const set = () => { const R = this.renderer; if (this.slow && R.getPixelRatio() > 1.5) R.setPixelRatio(1.5); };
    if (this.slow === undefined) { this.slow = this.params.get('stills') === '1'; try { this.slow ||= sessionStorage.getItem('gatech-slow') === '1'; } catch (e) { /* ignore */ } this._gaps = []; return set(); }
    if (gap > 1500 || document.hidden || this.rest || this.busy()) return;
    const G = this._gaps; G.push(gap > 50); if (G.length > 20) G.shift();
    if (G.length === 20 && G.filter(Boolean).length >= 15) { this.slow = true; set(); try { sessionStorage.setItem('gatech-slow', '1'); } catch (e) { /* ignore */ } }
  }
  busy() { return !!(this.clock.anim || this.clock.playing); }
  // what moves by itself: a new thing that does goes here, or it stands still while the view does
  movers() {
    const sun = this.sky.sun; this.post.caster = !this.coarse && sun.castShadow && sun.intensity > 0.01 ? sun : null;
    return [this.people, this.traffic, this.humans?.group, this.crowd?.group, this.floodGlow?.mesh, this.grass?.mesh, this.wreck?.car, this.scooter?.mesh, this.streetView?.cursor, this.directions?.line].filter(Boolean);
  }
  // everything else that changes the picture: a new such thing goes here, or the picture shows it seconds late
  stillKey() {
    let shown = '';
    for (const o of this.scene.children) if (!this._live?.has(o)) shown += o.visible ? 1 : 0;
    const S = this.sky, M = this.renderer.info.memory, nums = Object.entries(BUILD).map(([, u]) => u.value).filter((v) => typeof v === 'number');
    return [this.clock.year, S.hours, S.grey, S.fog.density, this.skyKey(), SKYVIS.uSkyK.value.w, CROWD.uCrowd.value, ...nums, this.bmesh?.userData.recTex?.version, this.quality, JSON.stringify(this.state.toggles), this.state.xray, this.state.section,
      shown, M.geometries, M.textures, innerWidth, innerHeight, this.renderer.getPixelRatio(), S.sun.castShadow, this.post.ao].join();
  }
  keepStill() {
    if (!this.post?.stills || (this.STILL && !this.params.has('stills')) || ['parts', 'foot'].includes(this.params.get('bench'))) return null;
    const K = this._keep ??= { cam: new Float64Array(32), key: '', same: 0, last: 0, taken: 0, n: 0, sum: 0, slow: 0 }, now = performance.now(), gap = now - K.last, c = this.camera;
    K.last = now; this.feelSlow(gap);
    if (!this.coarse && !this.slow) return null;
    c.updateMatrixWorld();
    const far = this.state.mode === 'orbit' ? c.position.distanceTo(this.controls.target) : 1, was = K.cam;
    let calm = !this.fly;
    for (let i = 0; i < 16 && calm; i++) calm = Math.abs(c.matrixWorld.elements[i] - was[i]) < (i > 11 ? 1e-4 * far : 1e-4) && Math.abs(c.projectionMatrix.elements[i] - was[16 + i]) < 1e-4;
    this._live = new Set(this.movers());
    const key = calm ? this.stillKey() : '', same = calm && key === K.key && !this.busy();
    K.calm = calm ? (K.calm || 0) + 1 : 0;
    if (same) K.same++; else { K.same = 0; K.key = key; was.set(c.matrixWorld.elements); was.set(c.projectionMatrix.elements, 16); }
    if (K.same < 6) {
      if (this.post.scale > 0.7 && gap < 400) { K.sum += gap; if (++K.n >= 8) { if (K.sum / K.n > 50) K.slow = now + 45000; K.n = K.sum = 0; } }
      this.post.scale = K.calm >= 3 ? 1 : !this.coarse ? Math.max(0.5, Math.min(0.75, 1 / this.renderer.getPixelRatio())) : now < K.slow ? 0.62 : 0.75;
      return null;
    }
    this.post.scale = 1; K.n = K.sum = 0;
    // (the sky's light, worked out anew over some forty frames, and the horizon's colour come all at once: one picture each)
    const light = `${this.skyvis?.made},${this.sky.horizon?.r}`;
    if (K.same === 6 || light !== K.light || now - K.taken > (this.coarse ? 8000 : 60000)) { K.taken = now; K.light = light; return 'take'; }
    return 'use';
  }

  // A slow machine (a few frames a second at the chosen quality) gets a lighter picture by
  // itself, a step at a time until it moves: fewer pixels first, then no shadows, then no
  // distant pedestrians, traffic or grass. Measured on the wall clock over three seconds of frames; never
  // stepped back up (it would swing to and fro); ?auto=0 turns it off. The steps taken are kept
  // for the visit, so a reload starts where this one ended.
  govern() {
    if (this.STILL || this.params.get('auto') === '0' || this.params.has('bench')) return;   // (a measurement must not change what it measures)
    const G = this._gov || (this._gov = { t: 0, n: 0, last: 0, level: 0, wait: 6, base: this.renderer.getPixelRatio() });
    if (G.level === 0 && !G.read) {
      G.read = true;
      let kept = 0;
      try { kept = parseInt(sessionStorage.getItem('gatech-gov') || '0', 10) || 0; } catch (e) { /* ignore */ }
      for (let k = 0; k < kept; k++) this.lighten(G, true);
    }
    const now = performance.now();
    const gap = G.last ? (now - G.last) / 1000 : 0;
    G.last = now;
    const b = document.body.classList;
    if (!gap || gap > 1.5 || document.hidden || b.contains('yearbook-open') || b.contains('lb-open') || (this.slow && !this.keeping)) { G.t = 0; G.n = 0; return; }
    if (G.wait > 0) { G.wait -= gap; return; }
    G.t += gap; G.n++;
    if (G.t < 3) return;
    const fps = G.n / G.t;
    G.t = 0; G.n = 0;
    if (fps < (this.coarse ? 12 : this.slow ? 5 : 18) && G.level < 4) {
      this.lighten(G);
      try { sessionStorage.setItem('gatech-gov', String(G.level)); } catch (e) { /* ignore */ }
      if (G.level === 1) this.ui.toast?.('This device draws the map slowly: showing it in less detail so that it moves', 5000, 'wide');
    }
  }
  lighten(G, quiet = false) {
    G.level++; G.wait = quiet ? 0 : 2.5;
    const R = this.renderer;
    if (G.level === 1) { this.sky.soft = false; if (this.post) this.post.ao = false; }   // (the contact shading and the soft edges of the shadows go with the first pixels)
    if (G.level === 1) R.setPixelRatio(Math.max(1, G.base * 0.7));
    else if (G.level === 2) { R.setPixelRatio(Math.min(1, G.base)); this.sky.sun.castShadow = false; if (this.sky.sunWide) this.sky.sunWide.castShadow = false; this.skyvis = null; SKYVIS.uSkyK.value.z = 0; }
    else if (G.level === 3) {
      // Preserve pedestrians within walking distance, including cells created later.
      for (const c of LOD.meshes) if (c.parent === this.people) c.far = Math.min(c.far, 75);
      for (const m of [this.traffic, this.grass?.mesh]) if (m) m.visible = false;
      this.grass = null;
      if (this.humans) { this.humans.radius = 14; this.humans.cap = 16; this.humans.close = 0; }
    }
    else if (G.level === 4) R.setPixelRatio(0.7);
    this.govLevel = G.level;
  }

  // the Tour button's first choice (and T, and the welcome screen): the highlights; the full tour
  // goes era by era (startFullTour)
  tourStops(h) { return gtTour(this, h, { quick: true }); }
}

new GaTech().start();
