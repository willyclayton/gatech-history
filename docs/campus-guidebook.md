# Campus guidebook: rebuilding a campus through time

How to build an explorable 3D model of a university campus in any year, the way
**Georgia Tech, year by year** (`gatech/`) was built, for another campus and another range of
years, end to end and much faster.

- This guide is the how-to. [campus-history-playbook.md](campus-history-playbook.md) is the
  raw log of lessons it was written from; every lesson there is here too, in the step where it
  applies.
- Commands, file names, thresholds and numbers are taken from the code as of commit `4cce2b2`
  (29 November 2026), updated through 1 December 2026 (see the changelog). Georgia Tech numbers are given as worked examples, so you know what a good
  result looks like.
- Section numbers and headings are meant to stay stable: add new material as new subsections
  (4.12, 4.13, ...) rather than renumbering.

Contents

1. [What you are building, and the one rule](#1-what-you-are-building-and-the-one-rule)
2. [Architecture on one page](#2-architecture-on-one-page)
3. [Setup](#3-setup)
4. [The pipeline for a new campus, step by step](#4-the-pipeline-for-a-new-campus-step-by-step)
5. [Rendering realism](#5-rendering-realism)
6. [Navigation and UX](#6-navigation-and-ux)
7. [Testing](#7-testing)
8. [Performance and memory on phones](#8-performance-and-memory-on-phones)
9. [Verification](#9-verification)
10. [Checklist and pitfalls](#10-checklist-and-pitfalls)
11. [Open items and changelog](#11-open-items-and-changelog)

---

## 1. What you are building, and the one rule

### 1.1 The product

A static web page (plain ES modules, three.js r170 vendored in `vendor/three`, no build step)
that shows the campus and the city round it in any year between the founding and today:

- every building footprint in the map data, drawn on one mesh, standing only in the years it
  stood, going up floor by floor in the year before it was finished and coming down floor by
  floor before it was pulled down;
- the lost buildings, in the outlines the old maps give where they show them;
- streets, walks, lawns, car parks, trees, street furniture and parked cars that change with
  the years;
- a year clock (slider, play, milestones), a guided tour, one-tap views, a 2D blueprint plan,
  street view at eye level, and a card for every building saying when it was built **and how
  we know**.

### 1.2 The one rule: never show a guessed date

The first version filled every gap with an estimate ("built about 1960") and showed it on the
card. Readers who knew the campus spotted the wrong ones at once (a sorority house "about 1960"
for a chapter founded in 2008; a student tower "about 2008" that opened in 2018), and after that
they trusted nothing on the map. So:

1. **A building gets a year only from a source, and the source is recorded.** In `history.js`
   it is the `src:` field; on the card it is "Date from". `history.js` says it at the top:
   "Never put a guessed year here: a wrong date on the map reads as a fact."
2. **A date less exact than a year is said in words** (`yt: 'the 1970s'`, `yt: 'begun 1935'`,
   `yt: 'after 1985'`) and placed in the middle of the range.
3. **An undated building appears only from the first source that shows it standing**, and the
   card says which. That is a fact ("it stood by then"), not a guess at when it was built. The
   evidence, earliest wins (`catalog.js`, `push()`):
   - the USGS historical topographic maps ("standing by 1954", or "between 1954 and 1968" when
     the earlier edition clearly leaves it out);
   - the county's aerial photographs ("standing by 2000 (aerial photograph)");
   - a record that it stood by a year (`by:` in `history.js`, e.g. renovation drawings dated
     1992 in the archives);
   - OpenStreetMap's first mapping of it (version 1 of the way: "standing by 2014");
   - otherwise it shows only today ("not confirmed").
4. **Things whose dates are not recorded at all** (walks, car parks, street furniture, lamps,
   parked cars) get no dates of their own: they appear with the dated buildings near them
   (`nearYear()` in `main.js`).
5. **Descriptions carry no flourishes that are not in a source** ("one of the first in the
   South", "its bells ring the hours"). If a fact is from memory and you cannot find it, leave
   it out.
6. **Visual facts need sources too.** Tech Tower's TECH signs run *across* each face, not
   stacked; the Kessler Campanile is a spiralling obelisk of 244 plates, not a blade. Search for
   a description of how a landmark looks before modelling it, and say in the code where it came
   from.

The clock follows the rule as well: the "what went up this year" list in `clock.js` counts only
campus buildings with sourced years ("estimates are not news").

### 1.3 How the card says it

`yearText()` and `placeFor()` in `gatech/js/data/places.js` turn a record into words. Keep these
forms for a new campus:

| Evidence | "Built" fact on the card |
|---|---|
| sourced year | `1931`, or the `yt` words (`the mid-1930s`) |
| USGS map, earlier edition clear | `not recorded; between 1954 and 1968 (USGS maps)` |
| USGS map only | `not recorded; standing by 1954 (USGS map)` |
| aerial photograph | `not recorded; standing by 2000 (aerial photograph)` |
| a campus map (Archives) | `not recorded; standing by 1972 (campus map)` |
| OSM first mapping, or a record | `not recorded; standing by 2014` |
| nothing | `not confirmed` (shown only today) |
| a whole neighbourhood with a known history but no house dates (Home Park) | `not recorded (Home Park was built up from 1901; shown from 1925)` |

The aerial wording is deliberately "on the county's photograph of 2000", never "built between":
see 4.7.2 for why.

### 1.4 Check each era against what people remember

Someone who knew the campus in 1920, 1959 or 1984 will judge those years first. What they
noticed at Georgia Tech, and what fixed it:

- **Surroundings matter as much as the campus.** In 1959 a working-class neighbourhood stood
  west of Hemphill Avenue; Georgia Tech's urban renewal projects (R-85, R-111, 1960s) cleared it
  for West Campus. Home Park, north of Tenth Street, was built up from 1901 for the Atlantic
  Steel workers. Showing those (schematically, labelled) made 1959 recognisable; an empty green
  field round the campus did not. Search for "<campus> urban renewal" and the history of each
  neighbourhood round the campus.
- **The edge of the map counts as a missing building.** "I still see missing buildings" turned
  out to be the edge: the first map was the campus plus a street or two (2.3 × 1.8 km), and from
  any height Midtown's towers, Downtown and Atlantic Station were empty hills. Map the whole
  terrain square and thin the street life outside the campus to keep it fast (5.10).
- **Mixed-up identities.** The 1911 YMCA is today's Alumni/Faculty House, not the Bradley
  Building (1951). Match old names to today's buildings through the preservation plan, not by
  guess.
- **Conflicting dates.** The Coon Building is 1912 in one source and 1920 in the preservation
  plan: prefer the plan and note the conflict.
- **Modern streets and walks in old years** give it away at once: walks, service roads and
  West Campus's streets come with the buildings they serve.
- **Fraternity and sorority houses** ("frat houses on Fowler before 2003"). The chapters own
  them, so the university's lists leave them out, and the USGS maps leave out houses even beside
  the campus (the 1929 Chi Phi house is missing from the 1954 map). What worked: the National
  Register nomination of any listed house (it describes its neighbours too: "the Phi Delta Theta
  house to its north, built in the 1940s"), chapter and housing-corporation histories,
  architects' and builders' portfolios, the local Jewish paper for AEPi, the archives' finding
  aids ("house renovation drawings, 1992" = it stood by 1992). Search by street address. Many
  chapters rebuilt before 1996, so record "a chapter house here since 1956" when the source
  does not say the present building is that one.
- **Imported campus data is evidence too.** Georgia Tech's own building outlines were imported
  into OSM in 2009 with only `gatech:*` tags (no `building=*`), so the first-mapped check skipped
  them and 137 buildings showed only today. Count such imports (4.2).
- What the map still cannot show: buildings that stood and are gone with no record of where
  (WWI barracks, shacks), the houses east and south of campus in the early years, and the older,
  smaller shapes of buildings later enlarged (footprints are today's).

---

## 2. Architecture on one page

### 2.1 Files

```
<site>/index.html             the page (markup the shared UI expects; import map to ../vendor/three)
<site>/style.css, thumb.jpg
<site>/textures/              procedural textures (tools/gen_textures.py <site>)
<site>/data/                  generated data, loaded by main.js
  osm.json                    footprints, parts, roads, areas, trees, furniture   (gen_osm.py)
  terrain.png                 elevation, 16 bits in R and G                      (gen_terrain.py)
  topo.json                   USGS maps: first edition showing each building, lost outlines (gen_topo.py)
  streets.json                USGS maps: stretches of today's streets first drawn late, or on no edition (gen_streets.py)
  aerial.json                 first aerial photograph showing each building; extra outlines (gen_aerial.py decide)
  atlsurvey.json              city historic survey dates                         (gen_atlsurvey.py)
  structures.json             years from the county's tax records                (gen_structures.py)
  wiki.json                   Wikipedia infobox years                            (gen_wiki.py)
  lidar.json                  measured roofs, plant, the stadium bowl            (gen_lidar.py zones, stadium)
  canopy.json                 measured trees                                     (gen_lidar.py trees)
  roofs.json                  roof colours from the latest orthophoto            (gen_aerial.py roofs)
  photos.json                 card photographs with credits                      (gen_photos.py)
<site>/js/data/
  site.js                     frame, heightmap, year range, school name, milestones
  history.js                  sourced years by building number / name; LOST; neighbourhoods; STADIUM
  gtplan.js                   preservation-plan catalogue (generated by gen_gtplan.py; do not edit)
  towers.js                   towers described by sources (material, crown, year)
  places.js                   stories, groups, card text (yearText, placeFor)
<site>/js/
  main.js                     SpotApp subclass: loads data, builds the scene, picking, walking, views
  catalog.js                  osm.json + history + evidence -> dated building records
  buildings.js                all buildings on one mesh, drawn by the clock; facades in the shader
  ground.js                   terrain, painted land cover, platforms (addFlat)
  roads.js                    streets, walks, steps, crosswalks as geometry
  trees.js, grass.js          lidar trees with leaf cards and bark; grass blades near the camera
  cars.js, furniture.js       period cars and lamps; benches, bins, racks, fountains, flagpoles
  landmarks.js                the stadium stand by stand, signs, domes, crowns
  clouds.js                   a cumulus layer
  clock.js, tour.js           the year clock and dock; the guided tour
  blueprint.js, streetview.js the 2D plan; street view with the mascot and the mini map
shared/app/shell.js           SpotApp: renderer, camera, Explore / Fly / Walk, flights, places, labels, loop
shared/app/ui.js, tour.js     toolbar, cards, settings, walk hints; the tour engine
shared/engine/                sky, atmosphere, labels, walk (WalkController), walkworld, fly, heightfield
tools/                        the generators (Python) and dump_catalog.mjs
```

### 2.2 The frame

- World axes: **x = east, y = up, z = south**, in metres. Origin at the campus's oldest building
  (Georgia Tech: Tech Tower, 33.77263 N, 84.39477 W). `y = 0` is `SITE.baseASL` metres above sea
  level (298 m, the ground at Tech Tower).
- Every tool converts lon/lat the same way: `x = (lon - lon0) * 111319.5 * cos(lat0)`,
  `z = -(lat - lat0) * 110857.0`. All data files share this frame, so pixels, outlines and lidar
  cells line up without reprojection in the browser.
- Units in the files: `osm.json` coordinates are decimetres stored as integers (`scale: 10`);
  `lidar.json` heights and rings are decimetres; `canopy.json` is half metres (`unit: 0.5`).

### 2.3 The catalog

`buildCatalog(osm, terrain, topo, more)` in `catalog.js` makes one record per footprint or part:

```
{ id, name, num, campus, built, gone, undated, seenBy, seenHow, mapBy, mapAfter, yt, src,
  polys, h, minH, levels, storey, look, roof, base, low, cx, cz, area, note, arch, ... }
```

- Where a year comes from, in the code's order: `BY_ID` (by OSM id) / `TOWERS` (only when it
  gives `y`) / `BY_NAME` / `BY_NUM` in `history.js`, with the preservation plan (`PLAN`, by
  building number) overriding the table's year, and the Fact Books (`factbook.json`, by number)
  where neither gives one; then OSM's own date tags; then Wikipedia; then the city survey. No year: `undated`, and `built` becomes the earliest evidence (1.2, rule 3) or
  `TODAY`.
- `gone` defaults to `FOREVER` (99999). Lost buildings, map-only lost shapes, schematic
  neighbourhoods and aerial-only demolitions are added as records of their own (4.8).
- A building whose OSM `building:part`s cover at least 60% of its outline is drawn by its parts
  and its outline is hidden. Where lidar measured the building, the measured roofs replace the
  hand-mapped parts unless `history.js` gives a height or keeps the parts (`parts: true`).
- `groundOf()` samples the terrain every 3 m along the walls: `base = max(lowest, highest - 0.6)`
  and `low = lowest` (5.3).
- `applyLidar()` then applies the measured roofs (4.5.6).
- `tools/dump_catalog.mjs <site>` prints the records as JSON with **source dates only** (no map
  evidence), for the tools that check evidence against sources (`gen_topo.py`, `gen_aerial.py`).

### 2.4 The building renderer

`buildBuildings(records, terrain)` in `buildings.js` extrudes every record into **one mesh**
(about 4 million vertices at Georgia Tech, not indexed). A vertex carries only what differs
within a building, 11 floats, built in typed arrays (`Float32Array`s that double when full):

| Attribute | Floats | What |
|---|---|---|
| `position` | 3 | |
| `aWall` | 4 | position along the wall's run, height above the base, the run's length, kind (wall, door, flat, pitched, under, green, solar) |
| `aGround` | 1 | ground height under the vertex (plinth, doors, lower floors) |
| `aMisc` | 2 | the top of its part; a style override (rooftop plant), else −1 |
| `aRec` | 1 | the record's index |

Everything that is the same for a whole building is in a small float texture (`DataTexture`,
1,024 texels wide, four texels per record), read in the vertex shader with `texelFetch`:

| Texel | What |
|---|---|
| 0 | `built` (negative when undated), `gone`, base, the whole building's height (its parts included) |
| 1 | style index, seed, storey height, highlight index (the host building's, so parts light up together) |
| 2 | roof colour from the photograph (w = 1 when known) |
| 3 | facade colour from a source (w = 1) or glass tint (w = 2) |

There is no normal attribute: the material uses flat shading (normals from screen derivatives)
and draws both sides. Once uploaded, the browser's copies of `aWall`, `aGround`, `aMisc` and
`aRec` are dropped (`freeAfterUpload`); positions stay, for picking. (Before commit `4cce2b2`
every vertex carried 27 floats, built in plain arrays; see 8.2.)

The year is one uniform, `BUILD.uYear`. Changing the year changes the uniform; nothing is
rebuilt. The vertex shader (`GROW`) computes:

- `gk = clamp((uYear - (built - 0.85)) / 0.85)`: the building goes up through the 0.85 years
  before completion;
- undated buildings (negative `built`) use 0.0005 instead of 0.85: they appear at once, with no
  construction phase;
- `vis = min(gk, (gone - uYear) / 0.35)`: it comes down in the 0.35 years before demolition;
- **floor by floor**: the number of floors is the whole height over the storey (at least
  2.8 m), and fragments above the floor reached (`vLevel`) are discarded, so a building under
  construction is cut off at a floor. Its back faces show as the cut concrete floor slab. It is a
  bare concrete frame first and gets its facade when finished;
- out of its years it is moved 60 m below its base, out of sight;
- a glow for the first year after completion.

Picking uses `triRec` (triangle index to record index) and checks `standing(r, year)`.
`BUILD` also holds `uSel` (selected record), `uDim` and `uNight` (lit windows at dusk).

### 2.5 Everything else on the clock

All of these read `BUILD.uYear` in their own shaders:

- **Ground** (`ground.js`): the heightmap under three painted land-cover canvases (road / lawn /
  paving; water / track / freeway; lot paving year and walks). Streets are dirt before about
  1925, car parks are yards until they are paved (with the first dated building within 60 m, not
  before 1945), the freeway's footprint is red clay before 1951.
- **Roads** (`roads.js`): ribbons with the year in `aYr` from `nearYear()`; paint after 1950.
- **Trees** (`trees.js`): each tree has a year spread between 1885 and 1960 (not a record, and
  never shown on a card) and grows for 15 years.
- **Cars, lamps, furniture**: appear with `nearYear()`; furniture never before 1925.
- **Landmarks** (`landmarks.js`): a list of timed objects (`add(obj, from, to)`), updated from
  `onYear()`.
- **Grass blades**: only from 1925.

### 2.6 The shared app shell

`shared/app/shell.js` (`SpotApp`) owns the renderer, camera, OrbitControls, the three ways to
move (Explore = orbit, Fly, Walk), camera flights, places and labels, the frame loop and the
test hooks (`window.__app`, `__ready`, `__stillDone`, `__error`). A spot subclasses it, passes a
config (`id`, `site`, `bounds`, `fly`, `views`, `hour`, `fogDensity`, `walkFallback`, `walkHint`,
`reserved`, `welcome`, `toggles`, ...: the full list is the comment at the top of `shell.js`),
builds its scene in `build(progress)` and fills in the hooks it needs (`configureWorld`,
`keepOutOfStone`, `solidAt`, `labelVisible`, `onFrame`, `tourStops`, ...).

### 2.7 How the year slider works

`YearClock` in `clock.js`:

- `set(year)` writes `BUILD.uYear.value` and calls `onYear(year)` (landmarks, blueprint);
  years are fractional, so a building can be half built.
- Play runs at 2.2 years per second (3×: 7, ⅓×: 0.7); `animateTo(year, secs)` is what the tour
  uses; `step(±1)` for [ and ]; P or Space toggles play (Space not while walking or flying).
- The dock shows the school's name for the year (`schoolName()` in `site.js`), the milestones
  (`MILESTONES`), the number of campus buildings standing, and what went up or came down.
- The range is `YEAR0`..`YEAR1` in `site.js` (1885..2026). `TODAY` in `catalog.js` (2026) is the
  year undated buildings appear: keep both current.
- Off-campus buildings can be hidden ("Show the city round the campus"): `setCityVisible()`
  sets their `built` to 99990 in the per-building texture, again without a rebuild.

### 2.8 The load sequence (`main.js`, `build()`)

Textures; `osm.json` (required) and the optional data files (`topo`, `atlsurvey`, `aerial`,
`lidar`, `roofs`, `wiki`, `photos`, `canopy`: a missing one is `null`, not an error); terrain;
`terrain.addFlat()` for the stadium **before anything is placed**; `buildCatalog`; the spatial
index (30 m cells) behind `recordsAt()`, `standingAt()` and `nearYear()`; ground painting and
mesh; buildings and contact skirts; roads; landmarks; trees, cars, lamps, furniture, grass,
clouds; places; the clock; views, picking and aim; the blueprint.

---

## 3. Setup

### 3.1 Python

The build machine used Python 3.13 with a virtual environment that sees the system packages
(numpy and pillow were system-wide):

```
python3 -m venv --system-site-packages <venv>
<venv>/bin/pip install numpy scipy opencv-python-headless shapely pyproj pillow pyarrow "laspy[lazrs]"
```

Versions that worked: numpy 2.5.3, pillow 13.0.0, scipy 1.18.1, opencv-python-headless
5.1.0.95, shapely 2.2.0, pyproj 3.8.0, pyarrow 26.0.1, laspy 2.7.0, lazrs 0.8.2. (DuckDB was
tried for Overture and dropped: its extension server was blocked.)

| Tool | Needs |
|---|---|
| `gen_osm.py`, `gen_wiki.py`, `gen_photos.py`, `gen_atlsurvey.py` | standard library + `curl` |
| `gen_terrain.py`, `gen_textures.py` | numpy, pillow |
| `gen_overture.py` | pyarrow, shapely |
| `gen_topo.py`, `gen_streets.py` | numpy, pillow, pyproj, opencv |
| `gen_aerial.py` | numpy, pillow, opencv; `node` (runs `dump_catalog.mjs`) |
| `gen_lidar.py` | numpy, scipy, opencv, shapely, laspy with lazrs |
| `gen_gtplan.py` | `pdftotext` (poppler-utils) + `curl` |

Run the tools with the venv's interpreter from the repository root, e.g.
`<venv>/bin/python3 tools/gen_lidar.py grid <site>`.

### 3.2 Node and Playwright

- Node 22 (v22.23.5 here) for `tools/dump_catalog.mjs` and the test scripts.
- Playwright (1.63.0 here) with Chromium for headless renders. On the build machine it was
  installed globally and found through `NODE_PATH`, with browsers under
  `PLAYWRIGHT_BROWSERS_PATH`; elsewhere `npm i playwright && npx playwright install chromium`.
- Headless Chromium renders with software GL: slow, so tests use still mode (7.1).
- Any static server works for viewing (`python3 -m http.server`, then
  `http://localhost:8000/<site>/`). If a local server is not allowed, serve files from the test
  script (7.2).

### 3.3 Network hosts each tool needs

| Tool | Hosts |
|---|---|
| `gen_osm.py` | `api.openstreetmap.org` (`/api/0.6/map`, and `/api/0.6/ways?ways=IDv1,...` / `relations` for first mapping). Overpass was blocked from the build machine; the API was not |
| `gen_terrain.py`, `gen_far.py` | `s3.amazonaws.com` (`elevation-tiles-prod/terrarium/15/...`; zoom 11 for the far land) |
| `gen_overture.py` | the public S3 bucket `overturemaps-us-west-2` (region us-west-2, anonymous, through pyarrow's S3 client) |
| `gen_lidar.py` | `s3-us-west-2.amazonaws.com` (`usgs-lidar-public`) |
| `gen_aerial.py` | the county's ArcGIS server (Georgia Tech: `gismaps.fultoncountyga.gov`) |
| `gen_topo.py`, `gen_streets.py` | `prd-tnm.s3.amazonaws.com` (the TNM API itself was blocked; the bucket was not) |
| `gen_atlsurvey.py` | the city's ArcGIS server (`gis.atlantaga.gov`) |
| `gen_structures.py` | the county's and the city's ArcGIS servers (`gismaps.fultoncountyga.gov`, `gis.atlantaga.gov`) |
| `gen_gtplan.py` | the university facilities site (`facilities.gatech.edu`) |
| `gen_factbook.py`, `gen_map1972.py` | the university repository (`repository.gatech.edu`, DSpace REST API) |
| `gen_sanborn.py` | `tile.loc.gov` (IIIF images), `www.loc.gov` (item JSON, to find sheets) |
| `gen_wiki.py`, `gen_photos.py` | `en.wikipedia.org` (it answers for Commons files too) |
| `gen_commons.py` | `commons.wikimedia.org` (API), `upload.wikimedia.org` (thumbnails; standard widths only) |
| `gen_openverse.py` | `api.openverse.org` (anonymous), `live.staticflickr.com` (the page hotlinks Flickr thumbnails) |
| photographs by hand (4.9g) | `dlg.usg.edu`, `album.atlantahistorycenter.com`, `digitalcollections.library.gsu.edu`, `www.loc.gov`, `tile.loc.gov`, `repository.gatech.edu` |
| the page itself, for viewers | `thumb.wikimedia.org` (card photo thumbnails are hot-linked from `photos.json`) |

The city's open-data Building Footprints layer (`gis.atlantaga.gov`, `OpenDataService1`, layer
10) has a `YEARBUILT` field, but it is empty for all 104,598 footprints (December 2026).

Blocked from the build machine and worth trying first elsewhere: the county assessor's site
(year built for every parcel; the county's structures map has most of them, 4.29), the 2009 and 2023 preservation-plan
pages other than the one PDF that downloaded, DuckDB's extension server.

### 3.4 Caches

Everything downloaded is cached under `tools/` (all git-ignored). Sizes for Georgia Tech:

| Directory | What | Size | Keyed by site? |
|---|---|---|---|
| `tools/.osm-cache/gt_<nx>x<ny>_<i>_<j>.osm` | OSM API tiles | 186 MB | yes (`gt_` for gatech, else the site's name) |
| `tools/.osm-cache/first_seen.json` | year of version 1 per OSM id | | ids are global: fine |
| `tools/.osm-cache/<site>_overture.json` | Overture heights and extra outlines | | yes |
| `tools/.osm-cache/wiki_cache.json`, `<site>_wiki_picks.json` | Wikipedia answers; article per building | | cache by query: fine |
| `tools/.osm-cache/lidar/<collection>/` | EPT tiles (`.laz`), `ept.json`, `nodes.json` | 395 MB (479 MB with the grids) | by collection |
| `tools/.osm-cache/lidar/<site>_grid.npz`, `_canopy.npz`, `_missed.json` | 1 m grids | 70 MB, 17 MB | yes |
| `tools/.aerial-cache/<year>_<i>_<j>.jpg`, `<year>.npy`, `<year>_green.npy`, `aerial_sims.json` | photographs and mosaics | 1.3 GB | yes (other sites in `<site>/`) |
| `tools/.topo-cache/` | USGS GeoTIFFs | 143 MB | by file name: fine |
| `tools/.dem-cache/` | terrain tiles | 4 MB | by tile: fine |
| `tools/.gt-cache/` | the preservation-plan PDF | 40 MB | Georgia Tech only |

The OSM tiles carry the site's name (`gt_` for Georgia Tech) and the aerial files of any other
site go in `.aerial-cache/<site>/`, so a second campus does not reuse Atlanta's.

---

## 4. The pipeline for a new campus, step by step

### 4.0 Order at a glance

```
4.1 site constants (every tool's SITES + site.js)
4.2 gen_osm (first pass)  ->  4.4 gen_overture  ->  gen_osm again (picks up measured heights)
4.3 gen_terrain
4.7.9 history.js research starts now (it feeds dump_catalog, which the next steps check against)
4.7.4 gen_topo                      (osm.json, dump_catalog)
4.20 gen_streets                    (osm.json; the same maps, read along the streets)
4.21 gen_audit                      (dump_catalog --audit; the audit report, by hand checks in CHECKED)
4.7.2 gen_aerial fetch / analyse / decide   (osm.json, Overture extras, dump_catalog)
4.5 gen_lidar fetch / grid / zones / stadium / canopy / trees   (osm.json, aerial.json extras)
4.6 gen_aerial roofs                (needs aerial.json; uses lidar.json for heights)
4.7.3 / 4.7.5 / 4.7.6 plan, city survey, Wikipedia   (osm.json)
4.9 gen_photos                      (Wikipedia picks from gen_wiki)
4.11 gen_textures
```

Every data file is keyed by OSM id. When you download OSM again, run everything downstream
again: new buildings have no lidar, colour or evidence until you do.

### 4.1 Site constants and the frame

Choose:

- **Origin**: the campus's oldest building (its centre's lat/lon). Everything is relative to it.
- **Datum**: the ground's elevation at the origin, in metres above sea level. It is
  `SITE.baseASL` in `site.js` and `LIDAR[site]['datum']` in `gen_lidar.py`: they must be equal,
  or every measured roof is off by the difference.
- **Mapped area**: the campus, every neighbourhood round it, and any skyline visible from it, out
  to the edge of the terrain square. Georgia Tech: x −2100..1800, z −2300..2800 (3.9 × 5.1 km),
  7,144 OSM buildings. Do not stop 300 m past the campus (1.4).
- **Year range**: the founding (charter) to today.

Then enter them in every place that has its own copy (all are dicts keyed by site name unless
noted):

| File | Constant | Georgia Tech |
|---|---|---|
| `tools/gen_osm.py` | `SITES[site]`: `lat0`, `lon0`, `bbox` (W, S, E, N), `tiles` | bbox (−84.41746, 33.74737, −84.37532, 33.79338), tiles (10, 12). Also used by `gen_overture`, `gen_lidar`, `gen_wiki`, `gen_atlsurvey` |
| `tools/gen_terrain.py` | `SITES[site]`: `cx`, `cz`, `size`, `res`, `open`, `smooth`, `enc` | cx −150, cz 250, size 5632, res 704, open 55, enc (−200, 300) |
| `tools/gen_lidar.py` | `LIDAR[site]`: `res` (collections), `year`, `area`, `datum`; `STADIA[site]` | GA_Statewide_B3_2018 and GA_Statewide_B2_2018, 2018, (−2100, −2300, 1800, 2800), 298.0; ('Bobby Dodd Stadium', 'Hyundai Field') |
| `tools/gen_aerial.py` | `SITES[site]`: `area`, `years`, `url` | see 4.7.2 |
| `tools/gen_topo.py` | `SITES[site]`: `crop`, `editions`, `keep`, `skip` | see 4.7.4 |
| `tools/gen_photos.py` | `MANUAL`, `ALSO`, `GENERIC` words | see 4.9 |
| `<site>/js/data/site.js` | `SITE` (lat, lon, utcOffset, timeZone, baseASL), `HEIGHTMAP` (url, cx, cz, size, enc), `YEAR0`, `YEAR1`, `schoolName`, `MILESTONES` | must match gen_terrain's `cx`, `cz`, `size`, `enc` |
| `<site>/js/ground.js` | `MAPPED`, `LAND`, `CORE` (full street life), terrain grid extents in `build()` | MAPPED = the area; CORE x −1450..1050, z −1450..650 |
| `<site>/js/main.js` | `CONFIG.bounds`, `views`, `walkFallback`, `fly`, `hour`, `fogDensity` | bounds = the area |

The area rectangle appears in at least five files (gen_lidar, gen_aerial, ground.js MAPPED,
main.js bounds, and the bbox in gen_osm); keep them in step.

Then copy `gatech/` to `<site>/` and replace what is Georgia Tech's own (10.1 lists it). Add
the new site to the root `index.html` (today it only redirects to `gatech/`). `main.js` loads
all its textures from the site's own `textures/` (`python3 tools/gen_textures.py` makes them).

### 4.2 OpenStreetMap: footprints, streets, lawns, trees, furniture (`gen_osm.py`)

```
python3 tools/gen_osm.py <site>          # writes <site>/data/osm.json
```

- **Inputs**: `SITES[site]` in `gen_osm.py`; optional `tools/.osm-cache/<site>_overture.json`
  (4.4).
- **What it does**: downloads the bbox in `tiles` small boxes from the OSM API's `map` call
  (`curl --max-time 180`, 1.5 s between tiles, cached), and keeps: buildings (outer rings and
  holes; name, short name, `gatech:BLDG_NUM` as `num`, type, levels, height, min height, roof
  shape and levels, colour, material, `wikipedia` / `wikidata` tags, and any year from
  `building:year_built`, `start_date`, `construction_date`, `year_built`, `year_of_construction`,
  `opening_date`); building parts; roads by class (motorway ... footway, steps, rail) with bridge,
  tunnel, layer, lanes, sidewalk / crossing, surface and width; areas (grass, parks, pitches,
  courts, track, pools, water, woods, shrubs, parking, plazas, construction, stadium); single
  trees; street furniture (benches, bins, bicycle parking, street lamps, fountains, drinking
  water, flagpoles, artworks).
- **First mapping** (`seen`): for every building and part, version 1 of the way or relation, in
  batches of 120 (`/api/0.6/ways?ways=123v1,...`, 1 s between batches, cached in
  `first_seen.json`). It counts as a building if version 1 had `building`, `building:part` or a
  `gatech:BLDG*` tag. **For a new campus, change that test to the campus's own import tags**
  (look at the version 1 of a few campus buildings): Georgia Tech's 2009 import had only
  `gatech:*` tags, and 137 buildings showed only today until the test counted them.
- **Measured heights**: where OSM has neither `height` nor `building:levels` and Overture's
  height source is `USGS Lidar` and at least 2.5 m, the building gets `hl` (the top of the
  roof).
- **Time**: 120 tiles took about five minutes here, plus the first-mapping batches.
- **Check**: the printout (Georgia Tech: `7144 buildings 1365 parts 19069 roads 1839 areas 1320
  trees`, about 4 MB). Look for building numbers and names on the campus buildings: if the
  university's GIS was imported into OSM (check for tags like `gatech:BLDG_NUM`), matching names
  to records becomes trivial. Only about 2% of buildings had OSM date tags here.

### 4.3 Terrain (`gen_terrain.py`)

```
python3 tools/gen_terrain.py <site>      # writes <site>/data/terrain.png
```

- **Source**: AWS Terrain Tiles (Terrarium encoding, zoom 15, from SRTM, ~30 m).
- **Output**: an 8-bit RGB PNG, `res × res`, covering `[cx ± size/2] × [cz ± size/2]`;
  `v = round((elevation + off) * scale)`, `R = v >> 8`, `G = v & 255`. Georgia Tech:
  704 px over 5632 m (8 m per pixel), `enc = (−200, 300)`: 200..418 m ASL in 3.3 mm steps.
- **In a city, use `open=`**: a morphological opening with a disc wider than a block (55 m here)
  removes the roofs and tree canopies the radar saw as ground. Then `smooth` (26 m here).
- `footprints` in-paints monuments the app models itself (empty here).
- **Check**: it prints the range (Georgia Tech: 250.4..326.8 m). It must sit inside what `enc`
  can hold, and `HEIGHTMAP` in `site.js` must repeat `cx`, `cz`, `size` and `enc`.

### 4.4 Building heights from Overture Maps (`gen_overture.py`)

```
python3 tools/gen_overture.py <site> [release]     # writes tools/.osm-cache/<site>_overture.json
python3 tools/gen_osm.py <site>                    # again, to use the heights
```

- Reads Overture's buildings theme (public GeoParquet on S3, anonymous, bbox-filtered with
  pyarrow). The default release is `2026-11-18.0`; pass a current one, as old releases are
  removed.
- Writes `heights` (OSM id -> [height, source]) and `extra`: outlines only Microsoft's model
  traced (no OSM building there). `gen_aerial.py` checks the extras on the photographs before
  any is drawn (4.7.2).
- Georgia Tech: `6042 heights of 7404 buildings; 259 machine-traced outlines`. Of the heights,
  2,236 filled buildings OSM had no height for.
- Use it to **check what is missing**: inside the first (campus) area, OSM had all but 50 of
  1,212 Overture buildings, 47 of them small machine-traced shapes that may be out of date.
- Lidar measures the top of the roof: take a pitched roof's rise off it (the catalog subtracts
  2.5 m for a house, 3.2 m for another pitched roof, 0.8 m for a flat one).

### 4.5 Lidar: every roof and every tree measured (`gen_lidar.py`)

A map outline with one height is a box. Real buildings have wings, setbacks, penthouses,
pitched roofs and rooftop plant, and the USGS 3D Elevation Program's airborne lidar measured
them all. It is public as Entwine Point Tiles on AWS (`usgs-lidar-public`).

#### 4.5.1 Find the collection

List the bucket's collections and read each candidate's `ept.json`: its `bounds` (web
mercator) must hold the site. Georgia Tech: `GA_Statewide_B2_2018` (1,894 nodes, 84.7 M points);
`GA_Statewide_B3_2018` touched the area with 11 nodes and 65,052 points and covered 0.0% after
gridding. List every collection that overlaps in `LIDAR[site]['res']`: in `grid` the first
collection with points in a cell wins. Set `year` to the survey's year.

#### 4.5.2 Fetch and grid

```
python3 tools/gen_lidar.py fetch <site>    # EPT tiles over the area (6 parallel downloads, cached)
python3 tools/gen_lidar.py grid <site>     # 1 m grids -> tools/.osm-cache/lidar/<site>_grid.npz
```

- `fetch` walks the octree hierarchy and downloads every node that touches the area: 1,905
  tiles, 395 MB, about three minutes here.
- `grid` keeps, per 1 m cell: the highest return classed as building (6), the highest **single**
  return of class 1 or 6 (a hard surface: leaves give several returns per pulse), the lowest
  **last** return of a multi-return pulse (a roof under trees), and the lowest ground return
  (2). It subtracts `datum`. Check its printout: the classes it saw and the coverage
  (`GA_Statewide_B2_2018 covers 97.2 % of the site`).
- **Check the classes on a deep tile, not the root.** The root of the point tiles is a sparse
  sample: here it held only classes 1, 2 and 7 (unclassified, ground, noise), and I wrongly
  concluded the survey had no building class. The full data has buildings (6) and low, medium
  and high vegetation (3–5). The code uses the building class where it has points and falls back
  to the single and last returns elsewhere, so it works either way.

#### 4.5.3 Roof levels (`zones`)

```
python3 tools/gen_lidar.py zones <site>    # writes <site>/data/lidar.json
```

For each OSM outline (and each confirmed Overture extra), sampled every 0.5 m **in the
building's own axes** (the long side of its smallest enclosing rectangle, so boundaries come out
straight):

1. **Is it in the survey?** At least 20% of cells with returns and at least 60% of those more
   than 2 m above the ground; else "not in the survey" (built after the survey, or under trees
   with no roof seen). A building finished after the survey shows as bare ground or a
   construction site, so this matters.
2. **Heights above the base as the renderer stands it**, not elevations: the ground along the
   walls every 3 m, `base = max(lowest, highest − 0.6)`, the same rule as `catalog.js`. The
   scene's terrain (8 m) is far coarser than the lidar's own ground, so elevations would not
   match.
3. **Fill the gaps.** Returns are sparse (a hard-surface hit in about every other square metre)
   and steep or shiny roofs return little (One Atlantic Center's copper pyramid only on its
   north faces). Fill with a weighted mean of nearby returns (Gaussian, σ = 1.6 cells), then the
   smoothest surface over wide gaps (160 relaxation passes), then a 3×3 median. **Never "nearest
   value"**: it turns slopes into terraces.
4. **Split the roof** where neighbouring cells differ by more than 1.4 m (`STEP`), looking a
   metre in from the walls (so a neighbour's roof seen past a slightly misplaced outline, a
   parapet, or the wall's own returns is not taken for a roof level).
5. **Small pieces** (under 20 m²): 2–60 m² standing 0.8–7 m above the roof round them are
   rooftop plant (up to 14 per building); the rest is speckle, merged into its neighbour.
6. **Thin pieces** with no point 1.25 m inside them are edges, merged: before this rule a
   neighbour's roof became a 100 m sliver on a 16-storey building.
7. **Pitched roofs**: fit flat, gabled and hipped planes; a pitch counts when it halves the
   error (and the roof varies by at least 0.35 m), slope 0.2–2.6, rise at least 1 m, area at
   most 3,000 m².
8. Output per building (decimetres): `t` one roof height; `r` [shape, eaves, ridge]; `z` several
   levels [[ring, top, (shape, ridge)], ...]; `m` rooftop plant; `p: 1` when OSM also has parts.

Georgia Tech, current run: `5162 of 7125 buildings measured; 1233 with several roof levels; 236
pitched roofs; 2464 rooftop units; left alone: not in the survey 1744, edge 130, speckle 89`.
Missed buildings are listed in `tools/.osm-cache/lidar/<site>_missed.json`.

To debug a few buildings: `LIDAR_ONLY=w123,w456 python3 tools/gen_lidar.py zones <site>` prints
each one's cells, coverage, ground and roof median. **It also rewrites `lidar.json` with only
those buildings**: run `zones` again without it afterwards.

#### 4.5.4 The stadium bowl (`stadium`)

```
python3 tools/gen_lidar.py stadium <site>  # adds `stadium` to lidar.json
```

Names the stadium's OSM area and the field's (`STADIA[site]`). It grids the stands at 1.5 m
(the highest hard return in each 2 × 2 m window), fills gaps, then smooths (a 5×5 median, then
a light blur, σ = 1.3), or the seat rows wobble; it keeps cells inside the stadium outline, off
the field, and more than 0.6 m above it. Georgia Tech: `stadium grid 113 x 165, 10495 cells of
stands`. The renderer draws it from the year of the last rebuilding (5.11).

#### 4.5.5 Trees (`canopy`, `trees`)

```
python3 tools/gen_lidar.py canopy <site>   # 1 m grid of the highest vegetation return (classes 4, 5)
python3 tools/gen_lidar.py trees <site>    # writes <site>/data/canopy.json
```

`trees` takes the canopy height above the ground, blanks every building outline grown by 3 m
(returns off a tower's walls are sometimes classed as vegetation), smooths it (σ = 1 m) and
finds local tops (5 × 5 maximum) at least 5 m high. Each tree is as tall as measured and as wide
as the canopy stays above 55% of its top (eight directions, median, 1.5–11 m). A "tree" taller
than 40 m, or taller than 20 m and thinner than 2.5 m in radius, is a wall or a mast and is
dropped. Smaller tops inside a crown are part of it. Georgia Tech: 37,811 trees.

#### 4.5.6 How the catalog uses the measurements

`applyLidar()` in `catalog.js`:

- skips buildings built after the survey year (an undated building first seen after the survey
  counts as newer too) and hidden outlines;
- **treetops over small houses**: under a full canopy the highest returns over a small house can
  be the trees. A house, or any building under 260 m², measured taller than
  `max(12.5, levels × 3.6 + 5)` m keeps the map's height (Home Park's bungalows had come out as
  15 m towers);
- `r`: the eaves become the wall height and the ridge the roof's rise; `t` on a building the map
  says is pitched keeps its pitch, with eaves 1.6 m (house) or 2.4 m below the measured mean;
- `z`: the whole outline rises to the lowest level, and each higher level is a part (`zone`)
  rising from it;
- OpenStreetMap's 3D parts are good where they carry heights (Georgia-Pacific's steps) and rough
  where they carry only storeys: the measured roofs replace them unless `history.js` keeps the
  parts (a dome lidar cannot trace).

### 4.6 Roof colours from the orthophoto (`gen_aerial.py roofs`)

```
python3 tools/gen_aerial.py <site> roofs   # writes <site>/data/roofs.json (needs the latest photograph fetched, aerial.json)
```

The median colour inside each outline on the latest photograph (2022 here): outline shrunk about
1.2 m off the walls, leafy pixels (2G − R − B > 22) and the darkest 12% left out, at least 30%
of the pixels kept. A tall building leans on the photograph, so for buildings over 9 m the
outline is moved (up to 0.22 × its height, at most 18 m) to where the roof is most even. Heights
come from `lidar.json` where measured. Georgia Tech: 6,704 roof colours. Grey boxes became the
real patchwork of white membrane, gravel, black and green roofs.

### 4.7 Dating: the sources, in the order to go to them

The order below is by how many buildings each dated at Georgia Tech, which is the order to spend
time on them. (The order in which the catalog *prefers* them is in 2.3.)

#### 4.7.1 Budget and method for web research

Web search allowed roughly 40 queries per few hours here. Spend them on the buildings people
will click (landmarks, halls, the library, the stadium), 4–6 names per query. Many university
and city sites refused direct downloads from the build machine, so search summaries were often
the only route: ask for one group of buildings at a time and keep the exact phrase that gives
the year.

Best single sources to look for at the start (they list most buildings with years):

1. the campus historic preservation plan (most public universities in Georgia must keep one;
   other states have equivalents): "<campus> campus historic preservation plan <names> year";
2. the NRHP nomination of any historic district on campus (npgallery.nps.gov);
3. the housing office: every residence hall page has "built in";
4. Wikipedia's "Main campus of ..." article, if there is one;
5. county tax assessor data: "year built" for every parcel, off-campus houses included (it was
   not reachable from this build machine; if it is for you, use it first for the city round the
   campus).

#### 4.7.2 The county's aerial photographs, 2000–today (`gen_aerial.py`)

The source that dated the most buildings. Fulton County publishes an orthophoto of the county
for 2000, 2003, 2005–08, 2010, 2012 and every year 2015–2022 (ArcGIS MapServers named
`Imagery/Pictometry<year>_NAIP`, ~0.3 m). Most US counties publish something similar: look in
the county GIS's REST services directory (`/arcgis/rest/services?f=pjson`, folder "Imagery").

```
python3 tools/gen_aerial.py <site> fetch [years...]   # 0.6 m tiles, exported in lon/lat (about 1 GB, cached)
python3 tools/gen_aerial.py <site> analyse [--debug dir]  # compares every footprint across the photographs
python3 tools/gen_aerial.py <site> decide             # writes <site>/data/aerial.json and prints the calibration
```

- `SITES[site]`: `area` (the mapped rectangle), `years`
  ([2000, 2003, 2005, 2007, 2008, 2010, 2012, 2015, 2017, 2020, 2022] here; `analyse` also uses
  2018, which is hard-coded, if fetched) and `url` (the `export` endpoint with `{y}`).
- `fetch` exports 2,400 × 2,400 px tiles (1,440 m) with `bboxSR=4326&imageSR=4326`, so pixels
  line up with the spot's frame. Georgia Tech: 12 tiles per year, 1.3 GB of cache with the
  mosaics; under an hour.
- `analyse` lines each photograph up with the latest one in 480 m blocks (phase correlation of
  edges), then, for each footprint of at least about 20 m², compares its patch (roof and 3 m
  round it) on every photograph with the latest one.
- `decide` turns the comparison into a first year, and checks itself against the sourced years.

What worked, and what did not:

- **Not** "is there a roof edge on the outline": tall roofs lean off their footprints on these
  photographs, so built and empty sites scored the same.
- **Edge similarity** to the latest photograph, with edges as doubled-angle vectors (a gable's
  sunny side flips with the sun between photographs), searched ±4 px (±2.4 m) per footprint.
- **Rank, not raw similarity.** Similarity falls with the years between photographs (other
  cameras, seasons), so each footprint's similarity becomes its rank among all footprints on the
  same photograph (only photographs with more than 1,000 usable footprints). An old building
  keeps a steady rank; a new one rises from low to ordinary the year it is built. The split that
  best divides the series dates it when the rise is clear (after − before ≥ 0.4, after ≥ 0.5,
  no later photograph below 0.25); a series ordinary throughout (mean ≥ 0.5, three in four above
  0.25) means it stood by the first photograph. At least four usable photographs, else no date.
- **Leaves hide roofs**: green canopy (2G − R − B > 20) over 40% of the roof means that
  photograph says nothing, rather than "not built" (2008 and 2010 here were leaf-on).
- **Tall buildings** (over 22 m) are not dated this way: they lean too far and match the street
  grid too well.
- **Outlines OSM lacks** (Overture's Microsoft-only shapes) are compared too, if they overlap OSM
  buildings by at most 20%, and drawn only if they plainly stand on the photographs.
- **Calibrate on the sourced buildings**: 98 right, 19 too late, 10 too early (all but one an
  earlier building on the same spot, or one under construction). So the card says "on the
  county's photograph of 2000", never "built between".
- Result: 2,809 buildings dated (1,947 standing by 2000) and 100 outlines OSM lacked confirmed.
  Buildings standing in 2000 went from 694 to 2,464, in 2005 from 713 to 3,002. (The current
  `aerial.json`, re-run on the full map, holds 3,235 dated and 127 extra outlines.)
- **Ask the server for the rectangle's own shape** (10.2): until 3 December 2026 every tile came
  back squashed north–south. Re-run on unsquashed tiles: 3,393 buildings dated (2,421 standing by 2000) and 111 extra outlines; against the same catalogue's sourced years the old run was 70% right near the tiles' middle rows and 75% far from them, the new 72% and 86% (on 120 buildings far from the middle against 85); calibration on the sourced
  buildings 187 right, 20 too early, 30 too late. Of the first years in both runs, 74% agree near
  the middle rows and 58% far from them, as the squash predicts.
- Demolitions are not detected yet (`gone` is always empty), though the catalog can draw them
  (4.8).

#### 4.7.2b One lot at full resolution (`aerial_crop.py`, December 2026)

A question about one building (when did today's house replace the one before?) wants its lot at
0.15–0.3 m a pixel, not `gen_aerial.py`'s 0.6 m tiles. `tools/aerial_crop.py` asks the county's
server for one rectangle only, in its own shape in degrees (10.2), reads back the extent the
server used (`f=json`), and resamples the picture onto the frame's grid; with `--usgs` it writes
the four USGS editions of the same box, each moved by its shift (`gen_streets.py` `SHIFT`):

```
python3 -I tools/aerial_crop.py 190 -380 270 -300 --res 0.15 --years 2000,2003,2005 --usgs
python3 tools/sheet_crop.py out.jpg 190 -380 270 -300 6 --cat /tmp/cat.json --ids \
    tools/.aerial-cache/crops/2000_190_-380_270_-300_0.15.png:2000 ...
```

- Crops go to `tools/.aerial-cache/crops/` (and `tools/.topo-cache/crops/`), each with a `.json`
  of bounds, `m_per_px`, the request and the extent returned; a second run fetches nothing.
- The photographs are the county's orthophotos, not registered by control points here: good to
  about 2 m on the ground, worse on tall roofs (they lean). Compare outlines, not corners.
- Three years side by side (2000, 2003, 2005) settle most questions; 2008 and 2010 are leaf-on.
- The years are not equally well placed: on Sigma Chi's block the photograph of 2003 lies 6.5–7 m
  west of the others, that of 2005 about 2 m (found by lining each up on that of 2022). Line each
  year's crop up on a building that stands in all of them before reading an edge.

#### 4.7.3 The university's historic preservation plan (`gen_gtplan.py`)

Appendix A, "Catalog of Resources", of Georgia Tech's 2023 update has a page per building: its
number, *completion date*, architect and style.

```
python3 tools/gen_gtplan.py               # downloads the PDF, writes gatech/js/data/gtplan.js
```

It runs `pdftotext -layout`, cuts the text between `CATALOG OF RESOURCES` and `GEORGIA
ARCHAEOLOGICAL SITE FORMS`, finds each `Completion Date <year>` line (one year, not a range),
walks back to the building number and name, and reads `Architect` and `Architectural Style`.
pdftotext turns the "ti" ligature into U+FFFD ("Comple�on Date"): the tool replaces it.
`catalog.js` takes these years over the history table's, by building number, citing the plan.
67 buildings: it confirmed about 45 dates, corrected 7 (Hall 1924, Emerson 1906, Boggs 1970,
Guggenheim 1930, Swann 1900, Carnegie 1906, Old Civil Engineering 1939) and gave 15 more a year.

For a new campus the URL, the section markers, the field labels and the output path are all
Georgia Tech's; expect to adapt the parser to the plan's layout.

#### 4.7.3b The university's Fact Books (`gen_factbook.py`)

Georgia Tech's Fact Book (Institutional Research; the facilities table from Capital Planning and
Space Management) lists every Institute building with its number, gross and assignable area and
*year*. Editions 1999–2011 are PDFs on SMARTech, the institutional repository
(`repository.gatech.edu`, DSpace 7). Look for the same at any university: "<campus> fact book"
in its repository or institutional-research site.

```
node tools/dump_catalog.mjs gatech --full > /tmp/cat.json
python3 tools/gen_factbook.py /tmp/cat.json     # writes gatech/data/factbook.json and tools/data/factbook_report.md
```

- DSpace's REST API finds and downloads them without a browser:
  `/server/api/discover/search/objects?query="Fact Book"` → the item's `uuid` →
  `/server/api/core/items/{uuid}/bundles` (the `ORIGINAL` bundle) →
  `/server/api/core/bundles/{uuid}/bitstreams` → the PDF's `content` link.
- A table row in `pdftotext -layout`: name, number, two areas, year. 1999, 2000 and 2002 have no
  year column; 2001 and 2003–2011 do.
- **Editions disagree.** The 2004 edition gives Tech Tower 1900 (every other edition: 1888), and
  a few buildings change year between editions (a renovation or an acquisition). Take the year
  most editions give, not the latest edition's.
- **Numbers**: editions write 031 and 31; strip leading zeros.
- **An annex given its main building's year** carries the complex's year: the O'Keefe gym (33A)
  and a locker room (33B) both get the school's 1924, while the preservation plan dates the gym
  1939. Those are left out.
- The catalogue uses a Fact Book year only where neither the history table nor the plan gives
  one (they cite a construction date; the Fact Book may give an acquisition or rebuilding
  year). It dated 70 buildings that had only map evidence (Brock Practice Facility 2011, Zelnak
  2009, the Army Office 1927, the Luck Building 1987, the Instructional Center 1983...).
- Disagreements of more than two years with our other sources are reported and not changed:
  Bill Moore Student Success Center and Nelson-Shell 1992 (ours 1996), McCamish 1957 (the
  Coliseum's year: ours is the 2012 rebuild), Heffernan House 1927 (ours 1946), Emerson 1925
  (ours 1906, from the plan).
- Where the Fact Book is later than the map evidence (Brock: "seen" on the 2000 photograph), the
  Fact Book wins: footprint matching can match a building that stood on the site before.

#### 4.7.4 The USGS historical topographic maps (`gen_topo.py`)

The single best source for which buildings stood **when, before the photographs begin**: the
USGS Historical Topographic Map Collection has GeoTIFFs of every edition of every quadrangle on
`prd-tnm.s3.amazonaws.com/StagedProducts/Maps/HistoricalTopo/GeoTIFF/<state>/` (list the bucket
with `?list-type=2&prefix=...`). Do this early.

```
python3 tools/gen_topo.py <site> [--debug outdir]   # writes <site>/data/topo.json and a report
```

`SITES[site]`: `crop` (the mapped area, cut at the quadrangle's edge: z to 2500 here),
`editions` ([year, path, title]; Georgia Tech: Bolton (1954); Northwest Atlanta (1954,
photorevised 1968), (1954, photorevised 1968 and 1973) and (1954, photorevised 1983)), `keep` (points inside the real lost buildings,
4.8), `skip` (areas drawn another way: the stadium).

The maps' quirks:

- **Which editions help**: the 1:24,000 maps of the 1950s–80s draw every building outside
  built-up areas as a solid black shape; **photorevised** editions add new buildings in purple
  (each revision keeps the earlier purple). Read the edition note in the bottom margin: a "1954,
  photorevised 1968" print is the 1968 state. The 1990s editions draw almost no buildings in
  cities (only landmarks): useless here. The 1:62,500 and 1:125,000 maps of the 1890s are too
  coarse for buildings.
- **The pink or purple tint** marks built-up neighbourhoods: no houses are drawn there, only
  landmarks (schools, churches with a cross, hospitals, big halls). A missing building means
  something only where the ground round it is untinted. The tool counts a building as absent
  only when it is at most 12% inked, its surroundings at most 15% tinted, and it is at least
  500 m² (bigger than a house).
- **Revisions add but do not reliably remove**: the Shop (demolished 1968) and the Naval Armory
  (1980) are still on the 1983 map. The maps date *first appearance* well; a demolition date
  needs a source, a later edition that leaves it off, or a later building on its ground.
- **Alignment**: each GeoTIFF is resampled into the spot's frame at 1 m (pyproj; the 1950s–80s
  maps are polyconic on NAD27), then each edition is shifted (up to ±40 m) to fit the footprints
  of campus buildings whose years are sourced, first all of them, then only those **outside the
  tint**. Georgia Tech: shifts of 1–11 m, fit 0.60–0.70; residual error about 3 m.
- **A footprint counts as drawn** when at least 60% of it (shrunk 2 m) is inked and the inked
  shape does not spill far outside today's outlines (at most 35%; or 85% inked and 50% spill),
  since the ink may be a predecessor on the same ground (a 1954 church filled most of a 2001
  office block's footprint). Ink on the ground of a building that sources date later is a
  predecessor, never the building.
- **Check the sources against the maps**: the report lists sourced buildings a map shows before
  their year. That caught a "1969" that was only the date of a photograph (the ESM Building is on
  the 1954 map), and confirmed two predecessors (Knowles under the 1996 Success Center, the
  Coliseum under McCamish Pavilion).
- Georgia Tech: 90 buildings dated, 28 lost buildings kept (439 other shapes left out).

#### 4.7.5 The city's survey of historic buildings (`gen_atlsurvey.py`)

```
python3 tools/gen_atlsurvey.py <site>     # writes <site>/data/atlsurvey.json
```

Atlanta's open data has the 2005–2006 survey of historic resources as points with a date
(OpenDataService1 layer 17, "Historic Building"). Each dated point (1800 or later) is matched
to the footprint it stands in, or the nearest within 12 m; generic names ("vacant", "house",
"residence", "apartments" ...) are dropped. Georgia Tech: 60 buildings dated of 123 points.
For another city, find the equivalent layer and change the URL and field names (`NAME`,
`ADDRESS`, `DATE_`). **Check a field's values, not just its name**: the city's building
footprint layer has a `YEARBUILT` field that is empty, and the county parcel layer has no
building years (its structures layer has: 4.29).

#### 4.7.6 Wikipedia's articles about the buildings (`gen_wiki.py`)

```
python3 tools/gen_wiki.py <site>          # writes <site>/data/wiki.json
```

- **Geographic search, not one search per building**: `list=geosearch` with a 1 km radius and
  500 results, on a grid of centres 0.012° of latitude by 0.014° of longitude over the bbox,
  finds every article with coordinates over the site. Wikipedia rate-limits a shared address
  hard (429s after a handful of quick calls): the tool waits 1.5 s between calls, backs off
  15 s × attempt on errors, and caches every answer (`wiki_cache.json`). Georgia Tech: 16
  searches found 456 articles with coordinates; 150 are matched to buildings.
- **Match an article to a building only** by OSM's `wikipedia` tag; by the building's name in
  the title, within 120 m (parking decks excluded); or, for a building with no name, by the
  article's point inside its outline. An article about a company, a namesake or another building
  of the same name is never used.
- **Take the year only from a building's infobox** (building, skyscraper, NRHP, church, hotel,
  station, stadium, tower, library, house, ...), from completion or opening fields; never
  `established` (an institution's founding: the first pass dated Architecture West to 1885,
  Georgia Tech's founding). A range of up to six years gives its last year.
- **Skip articles about demolished buildings** (the lead says "was demolished / razed / torn
  down", or the infobox has a demolition date).
- Georgia Tech: 79 buildings, mostly Downtown and Midtown.

#### 4.7.7 OpenStreetMap's own date tags

Read by `gen_osm.py` (4.2). Only about 2% of buildings had them here; on the card the source
reads "OpenStreetMap (start date)". They rank above Wikipedia and the city survey in the
catalog.

#### 4.7.8 OpenStreetMap's first mapping

The last resort, and a weak one in cities mapped late: most of Atlanta was first mapped in OSM
in 2009–2014, so without the old maps and photographs every year before that looked empty
("an insane amount of buildings not appearing"). It is a fact (standing by then), so it is
shown, but treat it as the floor, not the answer.

#### 4.7.9 Sources found one by one (`history.js`)

Everything else goes into `history.js`, by building number (`BY_NUM`), by name (`BY_NAME`) or by
OSM id (`BY_ID` in `catalog.js`). Fields: `y` year completed, `yt` words, `g` year demolished,
`by` stood by (a record, not a completion), `lv` storeys, `h` height, `look` facade style,
`roof`, `nm`, `note` (one line of history), `arch`, `src`. Sources that worked at Georgia Tech:
the National Register nomination of the historic district (1978), the preservation plans, the
housing office pages, the archives' finding aids, the news office ("Hidden [campus]" features),
the athletics department (stadium history), the alumni magazine ("ghost buildings"), the student
newspaper, chapter histories, SAH Archipedia, Living New Deal.

#### 4.7.10 Georgia Tech's campus map of 1972 (`gen_map1972.py`)

The university repository (SMARTech, `repository.gatech.edu`) holds the Archives' campus maps
(Campus Map Collection, VAC355). The map of 1972 is building footprints only, no labels: Georgia
Tech's buildings filled, everyone else's (the fraternity houses, Home Park) in outline. A 210 MB
TIFF.

- `fit` turns it round (south is at its top) and matches its filled buildings against Georgia
  Tech's buildings standing in 1972: 1.11 px/m at quarter size, 1° (correlation 0.49). Locally out
  by about 6 m (`local` measures it round a group of footprints).
- Read it **by eye** (`sheet <ids>`: each footprint on the map with the contrast raised, plain and
  outlined). A building counts as standing in 1972 only where the map draws the same shape in the
  same place. An automatic score (share of the outline on a drawn line) did not separate old from
  new: the map is busy with contours, lot lines and hatching.
- Results go into `history.js` as `by: 1972` with the source; the card says "not recorded;
  standing by 1972 (campus map)". Nine Greek houses so far (`tools/data/map1972_report.md`).
- **Houses on the map that stand no longer** (`LOST72` in `history.js`): traced by eye in frame
  metres from a close-up of the map beside Fulton County's photograph of 2000 (both resampled to
  the frame, today's footprints and a 10 m grid over them), corrected by the local offset
  (checked on a neighbour that matches: it varies by block, up to 10 m). Each is a `House`
  record, not Georgia Tech's, undated, shown from 1972 ("standing by 1972 (campus map)") until
  the year it was gone by, with the evidence in `gt`; a courtyard is a `hole`. The map has no
  labels: the card names the lot ("the lot of today's Delta Upsilon house"), not the owner.
- Other maps in the collection: 1947 (campus), 1968 (parking), 1991 (a master-plan slide:
  plans draw proposed buildings, do not date from them), 2002 ("Period of Construction",
  colour by era, the Greek houses in gold as not the Institute's).

#### 4.7.10b A USGS block that is the house before today's (`noMap`, December 2026)

Sigma Chi's house (324, 770 Techwood Drive) was shown from 1954 because every USGS edition
(1954–1983) draws a block on its lot. The block is the chapter's earlier house:

- The Blue Prints say the chapter opened "their new house on Techwood and Fifth Streets" in 1952
  and spent 1953 "in the new house located at the corner of Techwood and Fourth Streets", with a
  photograph: a modern house of dark brick with flat roofs (`evidence/greek-row/chronology.md`).
- The USGS block (about 12 × 28 m, a symbol at 2 m a pixel) lies inside today's wider outline; the
  1972 map draws a plain rectangle of about 19 × 23.5 m on the lot, not today's shape (moved back
  by the block's offset, measured on four neighbours the map draws in today's outlines).
- The county's photograph of 2000 (`aerial_crop.py`, 4.7.2b) shows today's building, rounded
  south-east end included; so do those of 2003, 2005 and 2022.

So the house of 1952 stood on the lot until it was replaced, between 1985 and 2000. In the data:
`noMap: true` on 324's history entry sets the maps aside (`catalog.js` `push`: `mapSeen` is
skipped), and 324 is dated by the photograph (`by: 2000`, "standing by 2000 (aerial
photograph)"); the house of 1952 is `LOST72` `sigmachi` (1952–2000; `by` from the Blue Prints, the
ring from the 1972 map, flat roofs and `look: 'brick'` from the photograph of 1953; height not
known, so the default two storeys). Today's building's own year is not recorded (a web search
found none). A second reading of the same pictures (an agent given the crops and the question,
not this answer) agreed: today's building on the photographs of 2000, 2003, 2005 and 2022 (on
that of 2000 the rounded end and the north-east step), and the map's rectangle a smaller building
with the same north-west wall line, its corners within about 1 m of these. (Its offset, taken on
one neighbour only, came out 1–2 m further south; that neighbour, Delta Sigma Phi's lot, shows no
roof on the photograph of 2000, which is an open question of its own: 11.1.)

The same may hold for any Greek house a USGS edition dates: compare the 1972 map and the
photograph of 2000 before believing a map's year (10.2).

### 4.8 Lost and demolished buildings

Four kinds of record in `catalog.js`, all with `lost: true`:

1. **Lost buildings in the history** (`LOST` in `history.js`): `at` (centre), `w × d`, `rot`,
   storeys or height, look, roof, `y`, `g`, `note`. Positions come from the sources ("its site is
   now Harrison Square"): place it on the successor's footprint or the named open space, at an
   approximate size, and say so. `map: '<kind>'` takes the outline from `topo.json` (the shape
   kept with that name in `gen_topo.py`'s `keep`); `fp: '<osm id>'` uses a present building's
   outline (and says so); `round: r` draws a round building.
2. **Shapes on the USGS maps that stand no longer** (`topo.json` `lost` with no history record):
   named "Building" or "Church", shown from the first edition that draws them until the first
   that clearly leaves them off, or until a later building rose on their ground; still on the
   last map means "not recorded (on the maps until 1983)". To find them: leftover solid shapes
   are candidates, but lettering, railway ties, dashed road edges and the tint's dot screen pass
   every automatic filter (at least 8 m across, boxy, not a long strip). **Check every kept shape
   by eye**: `--debug` writes `sheet_kept_*.png` and `sheet_candidates_*.png` contact sheets;
   list a point inside each real one in `keep`, naming churches (a cross on the map) and the
   lost buildings of the history. Here: 29 of about 120 candidates were buildings.
3. **Buildings gone since the photographs began** (`aerial.json` `gone`): the catalog can draw
   them ("between <last> and <goneBy> (aerial photographs)"), but `decide` does not detect them
   yet.
4. **Lost neighbourhoods** that shaped the campus (Techwood Homes, 1936–1995; the West Hemphill
   houses, 1905–1965): if their layout is not surveyed, draw them schematically, say so on the
   card (`yt: 'schematic: shown 1905–1965'`), and keep them out of `dump_catalog.mjs`'s output
   (it drops `techwood` and `schematic` records) so they never count as evidence.

Stadiums grow stand by stand: model each stand and its removal as its own timed piece
(`STADIUM` in `history.js`); the athletics department's history usually lists every expansion.

### 4.8b The Sanborn fire-insurance maps: the neighbourhoods of 1899 and 1911 (`gen_sanborn.py`)

The Sanborn Map Company drew every building of a city's built-up blocks for the fire insurers:
its outline, its material by colour (pink brick, yellow frame, brown fireproof, blue stone),
storeys and use, and every street. The Library of Congress has them online, public domain, as
IIIF images (`tile.loc.gov`; the item JSON at `www.loc.gov/item/sanborn<id>/?fo=json` lists the
sheets). For Atlanta: 1886, 1892, 1899 and 1911 (four volumes). **1924–1962 are catalogued but not
scanned** (`"digitized": false`): do not plan on them.

```
node tools/dump_catalog.mjs gatech --full > /tmp/cat.json
python3 tools/gen_sanborn.py /tmp/cat.json [--debug dir]   # gatech/data/sanborn.json, tools/data/sanborn_report.md
```

1. **Find the sheets.** Each volume's key map (the first image after the title and index) shows
   the sheet numbers over the streets; the index lists "specials" by name (1899: "School of
   Technology ... 109"). Georgia Tech: 1899 sheet 109 (the campus alone; nothing round it was
   mapped yet), 1911 volume 1 sheets 48–50 and 58–59 (the campus, the athletic field, and the
   blocks south of North Avenue where Techwood and Clark Howell Homes went).
2. **Buildings are the colour fills** (HSV at half resolution, about 0.1 m a pixel): close 7 px
   over the lettering and wall lines, open 5 px, outer contours, drop under 5 m² and anything
   touching the sheet's edge (the binding is brown). Porches and sheds are drawn uncoloured and
   drop out by themselves.
3. **Put each sheet on the frame by street crossings that still exist**, read off a 13–15%
   preview (affine with four or more, a similarity with two). Check each street first: Williams
   Street moved for the Downtown Connector, Spring Street now ends at Pine, Fowler no longer runs
   south of North Avenue. Residuals 1–4 m.
4. **A sheet may not be to scale everywhere**: 1899's sheet 109 shortens the open ground between
   the buildings and Third Street by about 55 m (Third Street would land on Chapin and Holland).
   It is placed roughly, then fitted by ICP on the 1911 outlines of the same brick buildings
   (median 0.5 m).
5. **Matching**: an outline over most of a present building of about its size is that building
   ("standing by 1911" for an undated one; a sourced year after the map means the map's building
   was a predecessor: drawn as demolished, and reported). The rest are demolished buildings (749
   here, 707 of them frame houses).
6. **When they came down**, in this order: a building with a sourced year on their ground; a
   housing project's cleared site (the hull of Techwood or Clark Howell Homes' buildings); a later
   map without them; otherwise the last evidence they stood: a USGS map that draws a building
   there, or the **1954** USGS tint over their blocks (the 1954 survey tints built-up blocks
   instead of drawing houses; the photorevisions of 1968–1983 kept the old tint, so they do not
   count). Houses are too small for the USGS maps' absence to mean anything (4.7.4). With no end
   recorded the card says so and the house is shown through its last year of evidence (`gone` =
   last + 1.4: the renderer takes a building down in the months before its end).
7. **Streets**: the sheet's streets, traced as centre lines on the preview (in the tool), are
   kept where they run more than 7 m from any street of today; each is shown until the first
   sourced building across it or a housing project over it, else while the buildings along it
   stand. Today's streets that cross a house of the maps are held back until it is gone
   (`buildRoads(..., { streets, until })`; the kerbs too).
8. **Looks**: frame houses under 260 m² are `house` with a hipped or gabled roof, one storey
   under 125 m², two above, painted clapboard (`wallC`), not the house style's random brick;
   brick ones `oldbrick`. The storeys written on the sheet are not read (no OCR here).
9. **Campus**: only those on the campus block (Cherry to Fowler, North Avenue to Third Street)
   count as Georgia Tech's, and not under 40 m² (privies, sheds).

`gen_topo.py`'s `load(site)` gives the USGS editions in the frame (shifted as it fits them) to
other tools; it needs `pyproj`.

### 4.9 Photographs for the cards (`gen_photos.py`)

```
python3 tools/gen_photos.py <site>        # writes <site>/data/photos.json (run gen_wiki first)
```

- Takes `gen_wiki.py`'s article for every building (dated or not, from
  `<site>_wiki_picks.json`) plus `MANUAL` (buildings whose map name differs from their
  article's title, and lost buildings), lists each article's images and asks for each file's
  thumbnail (800 px wide), page, author, licence and date.
- Keeps a file only if: its name does not look like a logo, map, seal, icon, flag, diagram,
  signature, chart or SVG; it is JPEG or PNG at least 500 px wide; it has a licence; it is shown
  on fewer than three of the articles (a navigation box's picture is shared by many); and its
  file name or description names the building (a word of the title, or of `ALSO`, other than the
  `GENERIC` words: for a new city and university, replace 'atlanta', 'georgia', 'tech',
  'institute' there). Up to 10 per building, oldest first.
- The card shows each photograph with its year, author and licence, linking to the file page.
  Georgia Tech: 127 buildings, 315 photographs.

### 4.9b Historical photographs for every building (`gen_histphotos.py`, `fetch_histphotos.py`)

The cards put historical photographs first, oldest first, ahead of today's. How they were found
at Georgia Tech (52 photographs of 23 buildings, 1899-1996; `tools/data/histphotos_report.md`):

- **Where they were**: almost all on Wikimedia Commons, as scans of the school's own publications
  that are in the public domain: the Bulletin (1911-1921), the Blue Print yearbook (1908-1972), the
  Technique, the Alumnus. Search Commons categories for the school and its buildings, and the
  publications' own categories. The Library of Congress had only campus-wide views (no building
  named). The university's repository had many archive photographs but no rights statement:
  none used.
- **Rules**: public domain or a free licence, stated by the source; a photograph is kept for a
  building only if its own title, description or caption names the building or a documented
  former name (look up former names first: the Electrical Building is the Savant Building, the
  Rockefeller YMCA the Alumni and Faculty House); the year is the source's date (an estimate is
  captioned "about"; a decade alone, e.g. "1960s", is no year). A photograph dated more than a
  year before the building's recorded year most likely shows an earlier building: the site leaves
  it off (`main.js`), unless its caption says it is the construction or the building before a
  rebuilding.
- **Review what an agent brings back** before it goes on the site: hosts (only the sources asked
  for), no markup or instructions in captions, ids that exist, dates against the buildings'.
- **Wikimedia limits**: ask slowly (one request every 3 s, API calls batched 50 titles at a time),
  and only for its standard thumbnail widths (500, 1280); other widths and fast clients get 429.
  `thumb.wikimedia.org` may be refused by a proxy: the same paths work on `upload.wikimedia.org`.
- **Keep copies**: `tools/fetch_histphotos.py` fetches each image once at 1280 px, makes the 500 px
  thumbnail locally and points the data at `img/hist/` (the credit and licence stay on the card):
  hotlinked images fail when the host throttles.
- **To fill the gaps**: the Blue Print and Bulletin scans up to 1928 on the Internet Archive and
  HathiTrust, National Archives photographs of New Deal construction, National Register
  nomination photographs (NPS), postcard collections (Boston Public Library's Tichnor
  collection), and the university archives if they give a rights statement.

### 4.9c The Blue Print yearbooks after 1930 (third batch of historical photographs)

The owner decided (1 December 2026) to use the Blue Prints after 1930. All volumes 1931–1980 are on
SMARTech (`/server/api/discover/search/objects?query="Blue print" yearbook`), each split into
section PDFs with a TEXT bitstream. Method:

1. List each volume's bitstreams (`/core/items/<uuid>/bundles?embed=bitstreams`), download the
   TEXT of every section (not the whole-volume copy), and search the campus sections for captions
   naming the buildings without a photograph.
2. A copyright notice: the volumes' own text has one in 1931–32, 1935, 1940–43, 1947–48 and 1963
   (OCR, so absence is not proof). Volumes printed before 1978 **without** a notice are public
   domain; those were used first (1939, 1950, 1953–1955), and each card says "published N without
   a copyright notice". Volumes with one are public domain only if not renewed (1931–1963), and
   the renewal databases (Stanford, the Copyright Office, Penn's CCE index) were not reachable.
3. Find the page with `pdftotext -f p -l p` per page, render it at 200 dpi (`pdftoppm -r 200`),
   read the crop boxes by eye from a gridded preview, cut (at most 1280 px, JPEG 82, and a 500 px
   `_s` thumbnail) into `gatech/img/hist/smartech-bp<year>-<section>_p<page>_<k>.jpg`.
   Automatic photo detection merged photographs with the page edge's shadow: read the boxes.
4. A neighbouring photograph's corner inside a box is covered with page colour, and the note says
   so; a photograph reprinted the next year (1954's "Textile Engineering Building" = 1955's
   Hightower) is added once.
5. Record each in `LOCAL` in `tools/gen_histphotos.py` (with the page, the printed caption and the
   licence reasoning in `note`) and add the rows to `histphotos.json` as `main()` does (after any
   Commons rows, oldest first, at most 5); a full `main()` run re-queries Commons for everything.

Added: 16 photographs for 12 buildings: Guggenheim (1939, 1950), Cloudman (1939), the President's
House (1953, 1954), Hightower (1953, 1955), Old Civil Engineering (1953), Smith (1954), Bradley
(1954, 1955), Glenn (1954), the Heisman Gymnasium (1954, identified by its front and a "North Stand
Gate 24" sign), the Naval Armory (1954), Price Gilbert (1955), Towers (1955).

Still to read: 1956–1962 and 1964–1970 (no notice found in their text), whose campus and
department sections show the 1950s–60s buildings (Rich, Skiles, Van Leer, the 1961 dormitories,
Weber, Howey, Crosland); the fraternity sections print chapter-house photographs **and street
addresses** (720 Fowler Street, 179 Fourth Street, 764 Williams Street, ...), which could date the
Greek houses (11.1).

### 4.9d The Blue Prints of 1956–1970 (fourth batch, December 2026)

The same method as 4.9c on the volumes 1956–1962 and 1964–1970 (1963 prints a notice; 1971–1973
and 1975 are not on SMARTech's search). No volume shows a copyright notice in its text or on its
title pages (looked at by eye: 1958, 1964, 1966, 1968, 1969).

- **Captions rarely name buildings after 1955.** The section texts were searched for every
  building of before 1975 still without a photograph (51 then): the names occur in rosters,
  dormitory sports and history pages, rarely under a photograph. Pages worth a look are found by
  `pdftotext -f p -l p` on each page of the campus, administration and department sections.
- Added 5 photographs: Alexander Memorial Coliseum (1958, "THE DOME SHAPE OF THE ALEXANDER
  MEMORIAL COLISEUM ..."; 1964 at twilight), the Electrical Engineering Building, now Van Leer
  (1966 at night; 1969, its name on the wall), and the new Physics Building, now Howey (1968,
  under "New Physics Building: A Step Toward the Future"), its first photograph.
- Left out: the 1959 "new dormitories", Electrical Engineering Building and Nuclear Reactor
  (architects' drawings, not photographs); the Rich Computer Center (1956: the computer inside,
  not the building); the 1964 "Hill" at dusk (Tech Tower, which has five already).
- **The fraternity sections' houses are drawings** in 1956–1957 (ΒΘΠ, ΧΦ, ΦΔΘ); their photographs
  show homecoming displays in front of the houses, captioned for the display. Chi Phi's text
  ("its present house at 720 Fowler Street", 1956 and 1957) matches the 1929 house's address in
  OpenStreetMap: the way to tie a chapter's photograph to today's footprint when one turns up.
- A volume's first section can be filed under the year before (the 1966 volume's "1 1965 Intro &
  Departments.pdf"): take the year from the title page.

### 4.9e The Blue Prints of 1971–1977 (fifth batch, December 2026)

The same method as 4.9c. SMARTech's word search misses 1971–1973 and 1975; a title search finds
them (`query=dc.title:"Blue Print, 1971"`, handles 1853/36253, 36652, 36858, 37370; 1974, 1976 and
1977 are 1853/36993, 38901, 40953).

- **Copyright**: 1973, 1975, 1976 and 1977 print "Copyright 19NN by <editor> and the Board of
  Student Publications ... All rights reserved" on the contents page: not usable. 1971, 1972 and
  1974 show none in their text or on their title and contents pages (looked at by eye). From 1978
  every volume is copyrighted whether or not it prints a notice.
  **Correction (4 December 2026): 1974 does print one**, in light type over the photograph of its
  contents page, which the text search and this look both missed. Its cut-outs were taken out
  (6.23.12).
- Read the Student Life, Academics and Greek sections of 1971, 1972 and 1974 as contact sheets
  (`pdftoppm -r 18`, `montage -tile 6x5`): mostly people. Building photographs are rare and rarely
  captioned. 1972's first sections have no OCR text at all.
- **Added: the Boggs Building** (1971 Academics p.60, "Bogg's Laboratory of Chemistry opened in
  the fall of 1970"), its first photograph.
- **Not used**: 1974 Academics p.49, a building whose sign reads "Electronics Research,
  Engineering Experiment Station". It is the Fact Book's "79 Electronic Research (1965)", last
  listed in 2007, which is not in the catalogue: it needs a footprint before it can carry a photograph
  (the 2000–2007 aerials and the 1972 map are where to look; done 4 December 2026, `lost-elecres`,
  4.21.2, but the photograph still can't be used: the volume prints a copyright notice, 6.23.12).
  Also not used: the next page's
  unnamed EES building and the Neely reactor dome (which has photographs already); 1971's "Tech
  Grows on" construction views; the fraternities' group photographs in front of their houses
  (ΑΤΩ 1971 and 1974, ΔΣΦ 1971), because the captions name the people, not the house or its address.
- **A date from a caption**: 1972 Greeks p.49 (printed 406), Phi Kappa Sigma's page, is a mock
  funeral, with the key's "29. Old House — R.I.P. 1948-1971". It agrees with the chapter's own date
  for today's house (1972) and is quoted on the card. Where the 1948 house stood is not recorded.

### 4.9f The Georgia Tech Alumnus magazine, 1940–1977 (sixth batch, December 2026)

The alumni magazine is on SMARTech too, one PDF per issue with a TEXT bitstream: search
`query="Georgia Tech Alumni Magazine"` (about 315 issues, 1923–2000s; 111 of 1940–1977 have a
scan). Method, faster than 4.9c's for a whole run of issues:

1. Download each issue's TEXT and search it for "copyright" and "©". Most hits are OCR noise or
   advertisements (Coca-Cola's "Copyright 1966") and reprinted supplements ("Copyright 1961 by
   Editorial Projects for Education"); read each in context. October 1958 prints "Copyright 1958
   by Thomas H. Hall, III and the Georgia Tech Alumnus": that issue is out. The masthead
   otherwise gives only "Entered as second class matter", which is not a notice.
2. Download the PDFs (2.3 GB for 1940–1977), write per-page text (`pdftotext -f p -l p`) and
   14 dpi thumbnails, then delete the PDF. Make a contact sheet per issue (`montage -tile 10x`)
   and read them by eye: keyword hits on the text land almost always on prose, not under a
   photograph. Then re-download only the pages worth cutting.
3. The 1940–1946 covers each carry two captioned campus photographs ("Ceramics Building",
   "Engineering Drawing Building", "New Chemical Laboratory Building Corner Fowler and Third").
   Most show buildings that already have photographs. A cover name is not always today's name:
   tie it to a footprint by a street corner or a date in the text before using it.

Added (5 photographs, 4 buildings): the **Daniel Laboratory** (1944 cover, "New Chemical
Laboratory Building Corner Fowler and Third": Third Street is Bobby Dodd Way), the **Rich
Computer Center** (July 1955, nearly finished; September 1956, its entrance), the **Cherry Emerson
Building** (February 1959, at the dedication of the "Radioisotopes and Bioengineering
Laboratory" at Sixth and Plum Streets), **Skiles** (February 1959, "Tech's new Classroom
Building").

Not used: the 1957 Radioisotopes Laboratory and 1964 Physics and Electronics Research buildings
(architects' drawings); the 1977 Student Athletic Complex (today's Campus Recreation Center is the
1996 rebuilding: a 1977 photograph would show a different building); the 1975 "Alumni-Faculty
House" (the old YMCA, which has five); the Burge and Callaway apartments of 1946–1947 (not in
the catalogue); 1960's "RICH'S" facade (the department store, an advertisement); most 1960s
photographs (people, groundbreakings).

### 4.9g Photographs from everywhere (seventh batch, December 2026)

The owner asked for "as many photos as possible tagged to each building ... search literally
everywhere from 1885 to present day", and "cite photos if it means you can use them". Citing
satisfies an open licence (Creative Commons, any variant: the site is non-commercial) but does not
make an all-rights-reserved photograph usable: those stay out. Every photograph carries its author,
licence and source page on the card.

**Sources and what they gave** (hosts in 3.3):

| Source | Tool | Rights | Notes |
|---|---|---|---|
| Wikimedia Commons, category tree and geotagged files | `gen_commons.py` → `commons.json` | CC / PD as Commons states | Categories under "Georgia Institute of Technology" (depth 4), matched to records by name, by the preservation plan's full name through the building number, and by `ALIASES`; geotagged files inside a footprint, or naming a building within 250 m. Commons rate-limits the build machine hard (429 for hours): the tool waits and caches every answer. Its User-Agent gives the public site's address as contact (the owner agreed: Wikimedia throttles clients without one). |
| Openverse (Flickr and Commons) | `gen_openverse.py` → `openverse.json` | CC / CC0 / PDM | One query per building (`"<name>" georgia tech`) plus the whole sets of the photographers who covered the campus (`CREATORS`). Kept only when the photo's own title names the building; a one-word name (Brown, Harris, Freeman) also needs a building word after it or ", Georgia Tech", because Flickr titles name people. Chapter houses by their chapter names ("Beta Theta Pi") and the word "house". Anonymous limit: 20 a page, about 1,000 queries a day; `OV_OFFLINE=1` rebuilds from the cache. |
| Georgia Tech Archives on SMARTech, photographs dated 1905 or earlier | by hand → `LOCAL` | PD: unpublished, author unknown, made more than 120 years ago | The Shop of 1888's first photographs (c.1888, 1888), the French Building (c.1900). Not used: items dated "circa 1905" or a range reaching past 1905, and items with a named photographer (the term runs from his death). |
| Atlanta History Center via the Digital Library of Georgia | by hand → `LOCAL` | NoC-US | 1890 (the Shop of 1888), 1895 (the Shop of 1892, identified as the only building beside the Academic Building then), Tech Tower 1895, 1903, 1908. Images from `album.atlantahistorycenter.com` (`.../digital/api/singleitem/collection/athpc/id/N` gives the `downloadUri`; the IIIF sizes are refused). 600 px, some watermarked. "Vanishing Georgia" items are NoC-CR (contractual restrictions): left out. |
| Library of Congress | by hand → `LOCAL` | PD (published 1909) | The 1909 Haines panorama (Tech Tower). The bird's-eye postcard is a drawing. |
| The Technique (SMARTech) | by hand → `LOCAL` | PD (published before 1978 without a notice) | 1966 "Campus skyscraper" (a rendering of Crosland Tower) and 1968 "Tech Today, Tech Tomorrow" (Crosland under construction, Knowles). Its OCR interleaves the columns: captions are found by building names near "photo", "shown", "above". |

Not reachable or not usable: the National Archives' catalogue API needs a registered key; the
Internet Archive's image results are sale listings; the 1936 WPA "Chemistry Building" photographs
(DLG, NoC-US) are not identified with a building yet (Emerson's 1936 addition is likely, not
shown); the Isolation House (c.1900) is not in the catalogue.

- Wikimedia serves thumbnails only at standard widths (120, 250, 330, 500, 960, 1280 px): a
  400 px link is refused. The small thumbnail is 330 px.
- The card's strip loads lazily, so 40 photographs on one card are fine; `main.js` merges
  `histphotos`, `photos`, `commons` and `openverse`, one copy of each Commons file (by its file
  name), sorted by year (undated last). A photograph dated before the building's year is dropped
  unless its caption says construction or rendering.
- `gen_histphotos.py`'s cap per building is 20 (was 5). A full `main()` run re-reads Commons for
  `MANUAL`, which the cap had cut before.

#### 4.9g.1 The Commons run of 5 December 2026, and what a look at the pictures left

`gen_commons.py` ran in full for the first time (about 4 hours at Wikimedia's pace; `commons.json`
had been empty): 633 photographs for 127 buildings. A look at the first 96 showed the geotagged
part was mostly not of buildings. A camera position inside a footprint gave events, portraits,
a car, a fish, drinks and views out of windows; a name within 250 m gave other Varsity restaurants
(the airport, Kennesaw, Rome), plaques, signs and food. Three changes to the tool:

- **Inside a footprint needs the name too**: the title, description or categories must name that
  building (114 files had come in by position alone). 535 photographs for 98 buildings.
- **`tools/data/commons_reject.txt`**: what a look left out, one file per line, tab-separated
  (title, record id or `*`, why); 68 lines. Among them: a building other than the record's
  (Old Civil Engineering filed under Price Gilbert and Crosland; McCamish Pavilion of 2016–2024
  under the Coliseum record, which ends in 2011), a year that is the upload's (the Margaret
  Mitchell House "after the fire", dated 2012), and a caption quoting racist graffiti.
- **`tools/data/commons_reviewed.txt`**: the files looked at; only these are kept, so no picture
  reaches the site unseen. 119 files so far: `commons.json` holds 68 photographs for 18 buildings.

The review stopped there: Wikimedia's image host (`upload.wikimedia.org`) answered 429 to most
thumbnail requests from this machine, with the generic User-Agent and, once the owner allowed
it for the review, with the site's address as contact too, even for 960 px thumbnails Commons had
already rendered. To go on: rebuild `queue` from the "not yet looked at" lines of
`tools/data/commons_report.md` (876 files before the cap of 12 a building), look at each picture, add its title to
`commons_reviewed.txt` (and a line to `commons_reject.txt` when it is wrong), and re-run
`gen_commons.py` (from its cache, it makes no request).

Openverse ran the same day (about 600 queries; its anonymous allowance runs about five requests a
minute) and changed 23 rows: 20 baseball pictures at Russ Chandler Stadium in place of 20 others,
two Tech Tower photographs in place of two, and one new building (the Delta Chi house). Their
thumbnails are Wikimedia's too and could not be looked at, so `openverse.json` stays as committed;
its cache (`tools/.openverse-cache/`) keeps the run, so `OV_OFFLINE=1` rebuilds it without a
request.

### 4.9h The Greek houses from the Blue Prints' text (December 2026)

The Blue Print volumes on SMARTech carry a text layer (the `TEXT` bundle: one OCR file per section
PDF, `<name>.pdf.txt`), which can be searched without opening the scans:

```
GET .../core/items/<uuid>/bundles?embed=bitstreams&size=60      # the TEXT bundle's files
GET .../core/bitstreams/<uuid>/content                         # one section's text
```

All volumes 1950–1994 were fetched (521 files, 30 MB; a scratch folder, not committed) and the
fraternity and Greek sections searched for street addresses and for "new house", "moved into",
"construction", "dedicated", "acquisition of present house". What they say, chapter by chapter,
is in `evidence/greek-row/chronology.md`.

- **The 1985 volume prints each chapter's "Acquisition of present house"** (31 chapters). It
  does not say built or bought, nor whether today's building is that house: it dates today's
  house only where the chapter was on that lot all along (an address or a street corner in the
  volumes of the time) **and** a map or photograph shows today's outline in between (the 1972
  map). Done that way: Sigma Nu (1951), Delta Sigma Phi (1955), Kappa Sigma (1960), Sigma Phi
  Epsilon (1967), Phi Kappa Tau (built 1967–68). Not where a chapter moved since, or the house was
  rebuilt (the years before the 1996 Olympics saw many rebuilt).
- **A courtyard with a pool** (Theta Chi, 1993: "When the Theta Chi house was completed with a
  swimming area in its center") is the old house on the county's photograph of 2000; that of 2003
  shows the building site of today's house (2003). The old house is traced from the 2000
  photograph as a `LOST72` entry with `by` (the record's earlier year), `nm`, `full` and `src`.
- **Houses dated 2009** only because Georgia Tech's data reached OpenStreetMap then, and which the
  automatic photograph comparison had left undated, were compared by eye on the county's
  photographs 2000–2007 (`au/ortho.py strip()` of the scratchpad: crops in the frame, the outline
  drawn on): Chi Psi, Delta Upsilon, Pi Kappa Phi and Phi Kappa Theta stand in 2000, Phi Mu from
  2005 (empty in 2003). Alpha Delta Chi is under trees (left at 2009).
- A building number shared by two records (333: Alpha Gamma Delta's, copied onto Alpha Sigma
  Phi's house in OpenStreetMap with its letters) labels the wrong house: a `BY_ID` entry with `nm`
  puts the right letters on it.
- Pitfall: `BY_NAME` wins over `BY_NUM` (`histOf0`): a bare `'Phi Mu': GREEK` hid the numbered
  entry. Give a house a `BY_NAME` entry only when it has no number.
- The volumes of 1978 and later are in copyright: take facts from them, quote a few words as the
  source, copy nothing else.

### 4.10 Towers and landmarks the sources describe (`towers.js`)

The skyline's towers are what people recognise. For each, take the material and the crown from
its article and record them by OSM id:

```js
w39450314: { y: 1987, look: 'granite', wall: 'c09a8f', crown: 'finial', pyr: [213, 245],
  nm: 'One Atlantic Center', note: '...', src: 'One Atlantic Center, Wikipedia' },
```

- `y`: the year the article gives (the source dates it only when `y` is there; otherwise the
  card says "Described in"); `wall`: the facade colour for its material; `glass`: a curtain
  wall's tint; `crown`: a top drawn by `landmarks.js` (`finial`, `twin`, `fins`; `pencil` is in
  `BY_ID`); `domeC`: a dome's colour; `parts: true`: keep OSM's parts (a dome lidar cannot
  trace); `pyr`: a pyramid's eaves and peak read off the lidar returns by hand when the survey
  caught too little of it.
- Heights and setbacks come from lidar or OSM parts, never from here.
- Leave every other tower to the period's usual facade, with a few glass tints so they are not
  all alike.

### 4.11 Textures (`gen_textures.py`)

```
python3 tools/gen_textures.py <site>      # writes <site>/textures/*
```

Synthesised from noise (numpy only), so they carry no third-party licence. Georgia Tech's:
American modular red brick in running bond (203 × 57 mm bricks, 10 mm joints; one tile = 8
bricks × 12 courses = 1.704 × 0.804 m), Southern lawn (3 m tile), broom-finished concrete (2 m),
road asphalt (4 m), and a leaf cluster with alpha for the tree crowns. Add the new site's name
to the `if` at the bottom.

#### 4.11.1 The leaf cards' atlas (4 December 2026)

`python3 tools/gen_textures.py leaves` makes only the leaves (any function's name works the same
way). One atlas, 1024 × 512: on the left a broadleaf spray (oak, maple, the small flowering
trees), on the right a loblolly pine's tufts of needles; `trees.js` puts a pine's cards on the
right half (`atlasU`). Each spray is drawn at twice the size and halved (smooth edges for the
alpha test), back to front, on twigs out from the middle, each leaf with a lit half, a paler
midrib and a darker edge, the inside of the spray darker and bluer, the top warmer. The colour is
`leaves.jpg` (88% JPEG, its colour bled out under the transparent parts so that mipmaps keep no
dark fringe) and the alpha `leaves_alpha.png` (grey), loaded as the material's `map` and
`alphaMap`: about a quarter of one RGBA PNG. Until 4 December 2026 one cluster of flat ellipses
(`leaves.png`) served every tree, pines too.

Textures are now stamped like the data (`tools/stamp.py`, `stamped()` in
`shared/engine/materials.js`): a texture of a new layout with the old code, or the reverse,
draws wrong, so a phone must not keep an old one.

---

### 4.12 Tracing a lost place from an old plan (`gen_techwood.py`, `gen_clarkhowell.py`)

A place that was demolished before any map in the pipeline (Techwood Homes, 1936–1996, and Clark
Howell Homes, 1940–1996, between Georgia Tech and downtown) can still be drawn exactly if its
architects' plan survives. The Library of Congress's **Historic American Buildings Survey (HABS)**
recorded many such places before demolition: measured drawings, photographs, captions and data
pages, with no known restrictions on use.

1. **Find the record.** `https://www.loc.gov/photos/?q=<place>&fo=json` lists the HABS items
   (`www.loc.gov` and `tile.loc.gov` must be allowed hosts). Each item's JSON
   (`https://www.loc.gov/item/<id>/?fo=json`) lists its photos, sheets and the captions PDF
   (`.../data/<id>cap.pdf`). Read the captions first (`pdftotext -layout`): they say which
   photograph is a copy of the original site plan ("PHOTOCOPY OF DRAWING ... SITE PLAN") and
   which are aerials. Per-photo JSON is `https://www.loc.gov/resource/hhh.<id>.photos/?fo=json&sp=N`
   (the `sp` order is not the photo number; read the title). Fetch slowly: the site rate-limits.
2. **Get the full-resolution TIFF** (`.../master/.../<n>pu.tif`, about 20 MB, 5000 px wide). The
   1024 px JPEGs are too small to trace.
3. **Read it in gridded crops.** A small script (`crop.py` pattern: crop, scale, draw a labelled
   pixel grid every 50 px) makes every coordinate readable by eye. Note line weights: buildings are
   outlined heavier than walks and dimension lines.
4. **Georeference with streets that still exist.** Read five to seven street crossings off the plan
   and take the same crossings from today's OpenStreetMap (renamed streets count: Techwood Drive is
   now Centennial Olympic Park Drive). Fit a least-squares **affine** transform (six unknowns; it
   absorbs the photo's skew and the paper's shrinkage). Residuals of 0.2–3 m are normal; larger
   means a street moved, so drop that point.
5. **Trace the buildings.** Stepped buildings: write each as the plan-pixel rectangles of its wings
   and take their union (`union_outline`: a rectilinear union, exact, no libraries). Regular rows
   (Clark Howell): detect them (OpenCV: dark mask, open 3×3 to drop hairlines, dilate, then the
   white regions that are long rectangles of the right depth), then add the misses and drop the
   false hits by eye from zoomed crops. Keep the final coordinates in the tool, so it runs without
   the TIFF or OpenCV.
6. **Check by overlay.** Draw the traced outlines back onto the plan (`overlay.py`); fix any that
   sit off their hatching (one Techwood bar was 60 px low).
7. **Heights and look from the record.** The plan's room schedule gave each group's unit types
   (Techwood: Types A, C, D apartments; Type B row houses; a 159-room dormitory); the measured
   elevations gave three 9 ft storeys, flat roofs with stone coping and a stone band at the
   third-floor sills (a facade style, `brick30s`); a 1945 photograph showed Clark Howell's light
   brick and tile roofs. Chimney stacks go on each wing (`plant` boxes with `look: 'chimney'`).
8. **Dates and wording.** Built and demolished years come from the sources (HABS data pages,
   Wikipedia), never from the plan; the card says the buildings are drawn from the plan and that
   the blocks as built may differ in detail. Where the demolition year is not recorded, say so in
   `goneText` and choose a model year that does not overlap the building that replaced it.
9. **Photographs.** Copy the best HABS photographs (640 px, about 70 KB each) into the site
   (`img/habs/`) and list them with their HABS numbers and captions (`data/habs.js`); the cards
   show them, full size in a viewer.

Georgia Tech: 34 Techwood buildings (residuals 0.4–3.1 m) and 61 Clark Howell rows (0.2–1.6 m).
Before, Techwood was a schematic block of slabs, and in the wrong place: on Clark Howell's ground,
west of Lovejoy Street.

#### 4.12.1 The plan on the ground: fit on the buildings, not on the streets (8 December 2026)

- **What was wrong.** Techwood Homes' plan was fixed to the map by seven street crossings, all
  on Techwood Drive and Lovejoy Street. Laid on the aerial photograph of 1 March 1949 (sheet 62,
  which holds as far as Pine Street: 4.14.7), every one of its 34 outlines lay 10–11 m east of
  its building and up to 4 m off from north to south. The crossings were not where the plan's
  street lines put them: Techwood Drive was laid out wider with the project, and today's centre
  lines are not the plan's.
- **The fit now** (`FIT` in `gen_techwood.py`). For each of fifteen three-storey buildings: a
  first place by the darkness of its roof against the ground round it (a search of ±30 m;
  the big blocks all gave 9–12 m west), then the offset at which its west walls and its south
  walls lie on the strongest edges of the photograph (the north and east sides are in shadow:
  a three-storey block throws 7–9 m of shadow north on that day, and a fit on darkness alone
  came out 2–3 m too far north). An affine on all their corners, twice. After it the south
  edges of twelve of the fifteen and the west edges of eleven lie within 1 m of the outline,
  the rest within 3 m but for Building 8's west side (5.5 m: not looked into).
- **Checked by eye** on three enlargements: the outlines lie on the roofs from the dormitory at
  North Avenue to the row houses at Mills Street, the garages along Williams Street on their
  long low roofs.
- **Not in the plan, on the photograph**: a building of three parts at about 196…236 × 505…522
  (west of Techwood Drive, north of Pine Street). Not drawn: open item.
- **What followed.** The hull of the project's buildings moved with them: `gen_sanborn.py` re-run
  (30 houses' ends reworded, 7 now end with Techwood Homes in 1936 that ended with Clark Howell
  Homes in 1941).
- **Clark Howell Homes** (`gen_clarkhowell.py`, the same evening): fixed by six crossings in the
  same way, and worse: the plan lay 6% too wide, its rows up to 16 m too far east at Luckie
  Street and 10 m too far south at the north end, right only at the south-east corner. Sheet
  42 of the survey was fetched for it (`tools/.evidence-cache/techwood/gsu42/`); today's Pine,
  Hunnicutt, Mills and Lovejoy Streets fall on its streets, Luckie Street's centre line of
  1949 lies about 10 m west of today's. The fit: the 29 rows that run north-south give
  east-west (both long sides of a dark roof against the ground: 0.7 m rms), the 23 that run
  east-west give north-south (the roof against the ground south of it: 1.4 m rms; the search
  windows must stay under half the rows' spacing of 30 m, or a row locks onto its neighbour).
  On the enlargement every traced row lies on a roof. **The trace itself is short of the
  photograph**: several roofs have no row (one at about −113 × 410…450, one at 95 × 455…495),
  and some traced rows are shorter than their roofs. Open item.
- **Lesson.** A plan of a housing project draws its own new streets; today's centre lines of
  those streets are not control. Where a vertical photograph of the place exists, fit the plan
  on the buildings it shows.

### 4.13 Building inventory: every campus building accounted for (`gen_inventory.py`)

A visitor will notice a building that is missing, misnamed or not there, so check the model
against the university's own list and against the lidar, and keep the check as a tool:

    node tools/dump_catalog.mjs gatech --full > /tmp/cat.json     # the catalogue as the site builds it,
    python3 tools/gen_inventory.py /tmp/cat.json                  # without the inventory applied

- **The university's list and map.** Georgia Tech Facilities publishes a campus map (a PDF from
  ArcGIS) whose second page lists every building number and name, and whose first page draws every
  Georgia Tech building filled in a zone colour (grey ones are not Georgia Tech's). The list
  parses with `pdftotext -bbox` by its columns (by position: addresses such as "505 Tenth St" are
  names, not numbers). The map's numbers are drawn as shapes, not text, but the coloured fills
  segment cleanly (HSV ranges, 300 dpi), and a similarity transform fitted on three unmistakable
  buildings and refined by matching every shape to the nearest footprint put the map on the model
  with a median miss of 2.2 m over 138 buildings.
- **The lidar as ground truth.** Building returns minus the ground (the 2018 grid) mark every roof.
  It settles disputes the aerial photograph cannot: around the baseball field the 2022
  orthophoto is shifted by up to 80 m, while the footprints sit 94-99% on lidar roofs.
- **What it found at Georgia Tech** (`tools/data/inventory_report.md`): 211 numbers on the list,
  all in the model by number or name but for a few houses and ministries; of 180 Georgia Tech
  buildings on the map, 169 plainly in the model, Bobby Dodd's stands drawn as stands, three
  buildings under unnamed outlines (the Tenth Street Chiller Plant, 600 Means Street, an annex of
  the baseball stadium: named now), and building 189, which the photographs show is an electrical
  substation. 51 outlines traced by Microsoft's model (via Overture) had no building under them
  in the lidar (real buildings: 60-100% roof under them; these 0-10%, or scattered low plant and
  canopies): removed. One of them, beside the D. M. Smith Building, was what a visitor tapped and
  got a card for "Building". 264 buildings dated after 2018 (most only "first mapped" late)
  stand in the lidar, but the lidar does not date them: it also shows buildings finished later
  (Elevance Health's tower of 2022), so its flights were later than the collection's name, or an
  older structure stood on the site. They are listed in the report for a source to be found, and
  their dates are not changed. (A first version re-dated them all to 2018: a guess.)
- **Ballparks and fields**: a stadium tagged as one building is drawn as an office block with
  windows. Russ Chandler Stadium is now stands along the field's walls (as the lidar measured them
  from 2002; schematic before) and a diamond painted on the field (`BALLPARKS` in `history.js`):
  home plate at the field's cut corner, centre field at its farthest point (122 m, its 400 ft),
  foul lines at 45 degrees, the skin arc round the mound, bases, the warning track. The softball
  field the same at softball sizes.

### 4.14 From pictures to the model: the evidence bank and the photo loop (December 2026)

Dates alone do not make a year look right (the owner's review of 1952: four straight stands where
the photograph shows a horseshoe). The second rule beside "never show a guessed date" is **never
show a guessed shape**: an outline comes from a registered picture or map of its years, and where
none has been measured yet the piece says so. The plan, the roles and the acceptance test are in
`docs/accuracy-plan.md`; the pilot was Grant Field. The loop, per precinct and era:

1. **Collect** into `evidence/<precinct>/` (layout and the catalogue's format in
   `evidence/README.md`): `chronology.md` (what stood when, with the sources' words),
   `catalog-*.json` (one file per finder: no two agents write one file), `img/` (only what may be
   redistributed, at most 2000 px), and the originals in `tools/.evidence-cache/<precinct>/`
   (gitignored). Georgia State University's aerial survey of 1949 and the Georgia Tech Archives'
   aerial prints are the richest finds; the yearbooks' rights rules (6.23) apply to every copy.
2. **Register** maps and vertical photographs with `tools/gen_rectify.py <spec.json>` (the specs
   are kept in `rectified/specs/`): control points on corners that still stand, a similarity or
   affine fit, the residuals written beside the PNG. Oblique photographs: a fit file of control
   points (`px`, `xz`, and what the point is on: the ground, an eave, a ridge), heights filled in
   from the model by `node tests/photo_match.js heights <fit.json>`, the camera solved by
   `python3 tools/photofit.py fit <fit.json>` (pinhole, Levenberg-Marquardt from many starts).
3. **Trace** on the rectified sheet with a metre grid over it; write rings and lines in frame
   metres (`rectified/*.trace.json`), and the differences from the model per year
   (`node tools/dump_catalog.mjs gatech --full` for the model's outlines).
4. **Model**: lost buildings take a traced `ring` in `LOST` (`history.js`; it wins over the USGS
   map's shape and over the rectangle); shapes the Sanborn tracing took for buildings are struck
   or re-outlined in `SB_NOT_BUILDINGS` (`catalog.js`); a stadium is dated pieces in
   `data/stadium.js` (below); streets and paving get first and last years in `STREET_FROM`,
   `OLD_STREETS`, `STREET_FIX`, `GROUND_FROM` (`history.js`).
5. **Compare**: `node tests/photo_match.js render <fit.json> model.png` draws the model through
   the photograph's camera (its own projection matrix: roll and an off-centre principal point
   included), and `python3 tools/photofit.py compare <fit> <photo> model.png sheet.png` lays
   photograph, model and blend side by side. Keep the sheet in `fits/`.
6. **Record** what is still different, in the plan's results and on the cards.

**The stadium's pieces** (`gatech/js/stadium.js`, data in `gatech/js/data/stadium.js`). A stand is
a stepped profile swept along the line of its front row; the line is points and arcs
(`{ arc: [cx, cz, r, bearing0, bearing1] }`, bearings clockwise from north), so a straight stand,
a mitred corner and a horseshoe are one routine. Its fields: `rows`, `tread`, `riser` (and
`steeper: { from, riser }`), `y0` and `front` (the first row above the field), `walks`
(cross-aisles), `aisle` and `mark` (the aisles' spacing and a point they are counted from),
`voms` (vomitories: after which row, how deep, how far apart; wing walls and a lintel are built,
the mouth is painted), `rim` (a line the back may not pass: rows stop there, so a curve squeezed
against a street thins), `back` (arcade, wall, steel frame, boards, earth bank), `seat` (aluminium,
concrete with plank benches, timber bleachers, dark-painted boards), `deck: true` (an upper deck:
a fascia and a sloping soffit, columns below, only the back to the ground). Other kinds: `box` (a
press level on a stand, with a floor where it overhangs), `roof` (a cover on posts), `track`
(an oval of cinders), `strip` (cinders laid on the ground as it lies), `lights` (lattice tower,
concrete pylon, a rack on a deck), `ramp`, `wall`. Every piece has `y`, `g`, `src` and `how`
(measured, counted, placed). `GRANT_FIELD.fields` moves the gridiron's paint to where each era's
photographs show the field. The builder returns outlines for the blueprint and the lamps'
materials for the night.

**The ground follows the years too**: `Terrain.addFlat` takes a `trim` per side (the cut stops at
the foot of the first west stand, so Fowler Street stays on the hill); the land-cover map's
third texture carries a first year in its red channel for parking lots, and now also for stretches
of street (`STREET_FROM`) and for plazas (`GROUND_FROM`): before that year the shader draws yard.

#### 4.14.1 Putting a traced building into the model (December 2026)

Three ways a reading of a registered sheet becomes a record, all in `data/history.js`:

- **A building no source records** (a roof on the 1949 photograph, nothing else): an entry in
  `TRACED` with the ring, `y` (the picture's year: "stood by then"), `src` and a note that says
  what is not known. It becomes `seen-<id>`, undated, shown from `y`. `map: '<topo id>'` when the
  USGS maps draw the same building: their shape is then not drawn a second time and their
  editions give the end. `built` instead of `y` when a source dates it and only the outline is
  from the picture (the Edge Athletic Center: 1982 in the Fact Books, on today's map only as part
  of the stadium).
- **A lost building whose outline was a box or the USGS block**: a `ring` on its `LOST` entry,
  and `parts` for wings a later sheet adds (each with the year of the sheet that first draws it:
  Knowles' dining hall and bath rooms, "by 1911"). Parts are records of their own years with
  `partOf` (one card) and `wing` (the plan draws them).
- **A dated building whose year a map of the time contradicts**: fix the year in the history
  table with `src` naming both sources and `overPlan: true` if the preservation plan's table
  has the wrong one (Emerson: 1906 in the plan, Lyman Hall's year; two wooden dormitories on its
  ground on the map of 1911; 1925 in the Fact Books). The Sanborn houses the wrong year had
  hidden come back by themselves.

Before adding a reading from someone else's list, look at the crop yourself: one of the pilot's
"small buildings" by the swimming pool could not be told from paving on a second look and was
left out. `tools/sheet_crop.py` cuts the same rectangle from several sheets with the catalogue's
outlines of each year and a 10 m grid: the quickest check.

#### 4.14.2 What a sheet takes away: phantoms, and the page's own catalogue (December 2026)

A Sanborn house stays in the model until a recorded building takes its ground or a later map
drops it. A car park never does, and the USGS maps leave single houses out, so houses of 1911
stood in the model until 2010 where cars were parked in 1949. Three small tables in
`data/history.js` and `catalog.js` carry what a registered sheet says against a traced shape:

- `SB_GONE`: `id: [year, what the photograph shows on its ground]`. The house ends at that
  year ("by 1949, not on the aerial photograph") and its card says that when it went is not
  recorded. Only for shapes looked at on the crop one by one.
- `SB_NAMED`: what the sheet itself letters (`nm`, a sentence for the card, `campus`): the
  New Shop Building of 1911 that became the Coon Building, the blacksmith shop; and houses
  marked "D" inside the block the code takes for the campus.
- `SB_NOT_BUILDINGS` (in `catalog.js`): shapes the tracing took for buildings that are a
  partition inside one, or the sheet's hydrant symbols.

- `SB_SEEN` (3 December 2026): `id: [year]`, a Sanborn shape that a registered photograph still
  shows as a roof in the sheet's outline. It stands until then (the last evidence) instead of
  the sheet's own year, and the card says "last seen on the aerial photograph of 1949". Only
  where the roof fits the outline: a different or larger roof on the ground is not the same
  building, and is left alone.

**The sweep of 3 December 2026.** Every Sanborn shape with no recorded end inside the two
registered 1949 mosaics (`evidence/hill/rectified`, `evidence/grant-field/rectified`: 92
shapes) was looked at on a crop (45 m, then 36 m at 5 px a metre, the shape in yellow and the
catalogue's 1949 records in cyan). 19 shapes of 1911 are car park, road, lawn or open ground
(`SB_GONE`: the houses along Plum Street's line under the parked cars of 1949, the car park's
ground, the lawn north of it), 7 still stand (`SB_SEEN`), and the rest are left: small sheds a
crop cannot settle, shapes on a later or larger roof, and the 41 already shown to 1954 (none is
clearly gone in 1949). The two shapes on Grant Field's ground (`sb137`, `sb140`) keep their end
of 1912: `SB_GONE` moves an unrecorded end later (from the sheet's year to the photograph's),
and the field was graded from 1913. Check that nothing dated between the sheet and the
photograph stands on a shape before giving it a later end (a shapely intersection of the
`--page` dump is enough). The other 360 of the 401 shown to 1954 lie outside the registered
mosaics (west and north of them): the next step is registering more of sheets 41 and 42
(the West Hemphill region `a1949_42ww` is in the cache, not fitted).

Houses a photograph shows on blocks no map draws (north of Third Street in 1949) go in as a
compact list (`HOUSES49`: id, roof, the roof's outline) that fills `TRACED` with one shared note.
A building on one photograph only is shown for that year only (`g: 1950.4`): the last evidence
it stood. It looks abrupt on the year bar and it is what is known.

To compare, dump the catalogue **as the page builds it**:
`node tools/dump_catalog.mjs gatech --page > /tmp/cat.json` (with the Sanborn houses and the
inventory; `--full` has neither), then `tools/sheet_crop.py ... --cat /tmp/cat.json --ids`
(`--ids` labels records by id: anonymous houses all read "House").

The USGS map of 1954 fuses neighbours into one block: `map-t7` was the building of 1927 and a
long shed north of it; the Shop and Hightower were its blobs, 36 m too long in Hightower's
case. Where a lost building's outline is "from the USGS maps", look for a Sanborn sheet or a
photograph before believing it.

#### 4.14.3 A roof on the 1949 photograph: the shadow is not the roof (4 December 2026)

Opus task 2 re-read the 1949 houses east of the campus that had been left out as unsure, and
found that the outlines traced on 3 December run 1.5–6 m too far north: each takes in its
roof's shadow. The verdicts, item by item, are in `evidence/east-dorms/rectified/differences.md`
("Re-read on 4 December 2026").

- **Look at the prints, not the mosaic.** The 1949 sheets are about 0.1 m a pixel; the mosaic
  in the cache is at 0.25 m. `python3 -I tools/crop49.py SPEC x0 z0 x1 z1 out.png [px_per_m]`
  (new) resamples one rectangle from the spec's own layers at 0.1 m, enlarges it (30 px a metre
  by default) with a 1 m grid, and draws outlines only when asked (`--rings`, from a catalogue
  dump or a JSON of rings; `--save` keeps the 0.1 m resampling for profiles). The spec of the
  pilot (`evidence/grant-field/rectified/specs/1949-gsu-aerial.spec.json`) covers the ground
  east of the stadium and north of Third Street too.
- **Three tones.** The sun stood about 48.5° high, near due south (1 March, latitude 33.8°,
  close to local noon; the shadows fall north, not north-west as the spec's note said; first
  read here as "a little east of south", corrected in 4.14.4). On the print a shadow on the ground reads about 10–20 of 255, a north roof slope 40–46,
  a south slope 60–110. A roof's north edge is where its shadow begins; a ridge is the step from
  the north slope's tone to the south slope's. A strip's mean tone every 0.5 m across the roof
  (a profile) shows both better than the eye.
- **A shadow's shape is evidence.** A straight band: an eave along the north side. A pointed
  shadow: a gable end or a hip facing north. A shadow 3–4.5 m deep puts an eave about 3.5–5 m
  up (depth × tan 47°). A dark band under 2 m deep north of a bright patch is a fence or a hedge.
- **What it changed.** Seven roofs kept and drawn (four houses and a low building on Brittain
  Drive, two garages), each from two readings that agreed within 1.5 m; one dropped (a bright
  yard); the rest written down. `HOUSES49` entries take a fourth element now: `{what, lv, more}`
  (what it is when not a house, storeys when its shadow gives them, a sentence for the card).
- **What it did not change.** The sixteen houses already in the model, traced the same way,
  waited for their own second reading (done the same day: 4.14.4). The houses
  south of North Avenue (five roofs, both readings) waited for Sanborn sheet 49 (re-registered
  8 December, 4.14.6; the roofs still do not match its houses, and the photograph is to be
  registered there first). The renderer lays a gable's ridge along an outline's longer side; one
  house whose shadow says otherwise (`h49-br-n4`) is drawn rising to a point instead.

#### 4.14.4 Two readings of one outline: what moves (4 December 2026)

The sixteen 1949 houses already in the model (`HOUSES49`) were read a second time by an agent
given the 0.1 m crops and the question, not my reading (`evidence/east-dorms/rectified/differences.md`,
"Second reading of the sixteen"). Two readings of a roof rarely agree everywhere, so a rule:

- **An edge moves only where both readings put it more than 1 m from the model, on the same
  side, and only as far as the nearer of the two.** That keeps what both see as roof and drops
  what both see as ground; where they disagree (a corner one reads as ground, a wing only one
  sees, an eave neither can split from its shadow), the model stays as it is and both rings go
  into the trace (`reread`: `ring_mine`, `ring_second`, `verdict`).
- Twelve changed: ten north edges 1.2–5 m south (out of the shadow), five south edges 1–1.5 m
  further south; on Brittain Drive `h49-br-s2` moved 3–4.5 m south and `h49-br-s3`'s north edge
  3.2–3.7 m, which also ends the overlap of `h49-br-s3` and `h49-br-s4`. Four stay as traced
  (e5, w1, w3, s1).
- **The sun** was near due south, about 48.5° high (close to local noon, about 12:50 EST: the
  second reader's sun table for 1 March 1949 against the shadows, azimuth 180° ± 3°). A shadow on
  level ground is 0.88 times the height that casts it. The earlier "a little east of south" came
  from the gable shadows of houses turned with Brittain Drive; the Hill's note "south-east" is
  corrected.
- A north eave hidden in the black (shadow and north slope as one, the Fourth Street house) is
  put where an even roof puts it, from the ridge and the south eave, when the shadow's far edge
  agrees; the card does not claim more than the photograph.

#### 4.14.5 Grant Field's leftovers, read twice (4 December 2026)

Opus task 5 asked about three things on the 1949 photograph (sheets 41 and 42) around Grant
Field. I read each first (`mine`). A second reader was given the 0.1 m crops and the questions,
not my answers. Both readings are in `evidence/grant-field/rectified/1949-gsu-aerial.trace.json`
(`reread` on each feature), and the rule of 4.14.4 decides what moves.

- **The "small building by the pool"** (150…159 × −79…−71) is paving, not a building.
  - Both readings agree. No shadow lies along its north edge: under this sun, any roof 0.5 m or
    higher would leave a black band there. It has no shaded west face, and its surface is an
    even, saturated white.
  - Nothing is drawn. The model had already left it out on the second look of 3 December; the
    accuracy plan's "missing" list no longer names it.
- **Fowler Street's group of 1949** (`TRACED` `fowler49`, the hull of its roofs): its north wall
  moved from z −106 to −99.7.
  - Both readings see the 6–7 m black band north of the roofs, with the walk bright beyond it,
    as the group's shadow on the ground.
  - Both see the north range as a gabled roof running east–west, with three ventilators on its
    ridge (x ≈ 63.8, 70, 76.5) and eaves about 7 m high (from the shadow).
  - Both see a block east of it with a row of ventilators down its middle (x ≈ 86.8): a low
    north–south ridge (mine) or flat behind a parapet (second).
  - The edge moved as far as the nearer reading.
  - South of the north range the readings disagree, so the rest of the hull stays as traced. The
    second reader puts a steep gable at z −83.8…−75.2 and an L-shaped flat roof against Lyman
    Hall; I could not tell those from their shadows.
  - The card now says what can be told apart.
- **Knowles Dormitory stays on the 1899 and 1911 Sanborn outline.**
  - **My reading:** the photograph's row is 3–6 m east and 1.5–4 m north of the outline, and
    13–14 m wide against 11.7.
  - **The second reading** measured the walls at ground level, from the ends of the shadows in
    the gaps between the blocks (±0.3 m). The east walls are at x 87.7–90.1 and the west walls
    at 72.3–76.2. The row runs from z −16.1 to 50.25.
  - **The photograph's own offset** at ground level, measured near Lyman Hall and Daniel
    Laboratory, is +1.9 m in x and −1.7 m in z. With it taken off, those walls fall 0.1–2.7 m
    from the 1911 outline:
    - the dining hall within 0.1–0.5 m;
    - the block at z 0…9 within 0.8–1.9 m (against the outline with its gallery);
    - the main block's east wall 2.7 m east, and its south end 1.6 m north.
  - So the photograph bears the sheet out to about its own error, and gives no better outline.
    Knowles stays as it is: the task's rule changes it only where the two agree on a new outline.
- **The sun** stood at azimuth 182° ± 2° (shadows 2° east of north), measured by the second reader
  on light-tower shadows and wall edges on three sheets. That agrees with 4.14.4 (180° ± 3°). A
  south-south-east sun would slant a 7.4 m shadow edge by 4.3 m; under 0.2 m is measured.
- **A caution for tracing on these sheets.** Raised roofs lean east of their walls, by 0.7–3.7 m
  for buildings 7–12 m high: the camera sees their shaded west faces. The light towers' lamp
  heads lean 4–5.4 m at about 15 m.
  - The north–south lean is under 0.5 m. So a north or south edge can be read off the roof, but
    an east or west edge needs the lean taken off, or the shadow's end used (the end of a shadow
    cast north is the wall's x).
  - The registration's 1–2 m holds at ground level.

#### 4.14.6 Sanborn sheet 49 again: the control point that had moved (8 December 2026)

> **Half of this was wrong and was put right the same day: read 4.14.7 with it.** The fit on
> four streets is right from north to south only; Williams Street did not move; the houses said
> here to lie in the street of 1949 stood beside it. The numbering (`refit`), the rule for a
> house between the two projects and sheet 48's Fowler Street stand as written.

- **What was wrong.** Sheet 49 of 1911 (south of North Avenue, Fowler Street to Williams Street,
  166 houses) was fitted on two street crossings of today: Fowler Street at North Avenue and
  Lovejoy Street at Pine Street. Today's Lovejoy Street is not the street of 1911: it was laid
  out again for Techwood Homes and once more for Centennial Place, 13.6 m from the old line. The
  fit came out turned by 2.4° (sheet 59, north of it, has 0.4°) and its houses lay 2–16 m off.
- **The first diagnosis was wrong too.** The verdicts of 3 December asked for a third control
  point, Williams Street at North Avenue from the 1949 photograph. Tried: the sheet came out 5.7%
  short from north to south (Pine Street at z 510, 24 m off). Williams Street itself had moved
  between 1911 and 1949: a crossing read on a later picture is no control point for an
  earlier map unless the street is known not to have moved.
- **The fit now.** `lines`, as sheet 57 has (4.19): a similarity fitted on the centre lines of
  four streets that still run where they ran, North Avenue, Pine Street, Merritts Avenue and
  Fowler Street's block south of North Avenue. Residual means 0.3–0.7 m, at most 1.4 m; rotation
  0.44°; 0.1025 m per pixel. Checks that were not part of the fit: left out, Merritts Avenue
  still lands within 0.3 m; Orme Street (today's Techwood Drive) lies wholly within 7 m of
  today's street.
- **Numbers kept.** `history.js` names Sanborn buildings by number, and the tool keeps a number
  only for an identical ring. A sheet with `refit: True` keeps its old matrix beside the new
  (`M_was`): each outline is carried back through it to find the number it had. 158 houses moved
  2.4–16.1 m (median 10.4) and kept their numbers; six outlines are new (`sb846`–`sb851`, near
  Fowler and Lovejoy Streets) and one is no longer made (`sb415`): where the sheets overlap, the
  move changed which outlines the tool takes for one building. `refit` can stay: it acts only
  on outlines whose rings are not in the last run.
- **What the move changed besides places.**
  - Three of today's buildings north of Pine Street (`w269885856`, `w269885857`, `w269885891`)
    lost "stood by 1911": the old fit had laid houses of 1911 on them.
  - Six houses now lie in the strip between the hulls of Techwood Homes' and Clark Howell Homes'
    buildings, outside both. The two projects adjoined, so the tool ends a house that is nearer
    than 20 m to both hulls by the later project's year (1941): "its site lay between Techwood
    Homes (1936) and Clark Howell Homes (1941), which cleared their ground".
  - Williams Street of 1911 lay 15 m east of the street on the 1949 photograph (centre x 393–395
    against a roadway at 374.5…381.5), with a row of houses on its west side exactly where the
    street of 1949 runs. It is no longer ended by Techwood Homes (it was the project's east
    edge, not under it): `STREET_FIX` ends its stretch from North Avenue to z 260, as far as the
    photograph was read, at 1949, and `SB_GONE` ends the six houses in the later roadway
    (`sb558`, `sb547`, `sb541`, `sb536`, `sb529`, `sb526`) the same way. Why the street moved is
    not recorded here (the expressway was being built beside it in those years).
  - Fowler Street south of North Avenue was drawn twice, 5–7 m apart: sheet 48 has it at its
    east edge too, too far west, and that line had been drawn as a lost street beside today's
    from z 157. Sheet 48 no longer draws it; sheet 49, fitted on the street, does (south of
    z 320, where today has no street).
- **Still open.** The four houses on the south side of North Avenue (`sb554`, `sb555`, `sb559`,
  `sb556`) now stand at x 286…348, z 158…175. The roofs read on the 1949 photograph there (E1–E3,
  4.14.3) are at 311…350 × 165…181: the easternmost pair could be the same houses (`sb556` and
  E3 differ by 2 m in x), the others do not match in width or place, and all lie 5–6 m further
  south, on a part of the print read 90 m past its fitted grid. Not settled: registering the
  1949 sheet south of North Avenue comes first. Sheet 48's east edge (its houses along Fowler
  Street) is probably 5–7 m too far west as its Fowler Street was; sheet 50 is on two points.

#### 4.14.7 Sheet 49, third time: a sheet has two scales (8 December 2026)

- **How the error showed.** Sheet 62 of the 1949 survey was fetched for the ground south of
  North Avenue (`tools/.evidence-cache/techwood/gsu/`, tiles of 1024 px; not redistributed). With
  the matrix it already had (fitted north of North Avenue), today's North Avenue, Merritts
  Avenue, Pine Street and Spring Street fall on the photograph's streets as far as Pine Street:
  the photograph can be trusted there to a few metres. Sanborn sheet 49's houses, as fitted in
  4.14.6, did not fall on its roofs: the row on the west side of Williams Street lay in the
  roadway, 15 m east of five roofs of the same shapes. Sheet 50, east of it, had its houses on
  the other side of the same roadway: the two sheets disagreed with each other by 13 m.
- **The cause.** The sheet is not drawn to one scale: 0.1025 m per pixel from north to south,
  0.0962 from east to west (6% narrower). Sheet 48, west of it, has 0.1026 against 0.0995 on
  its five crossings; sheet 58, north of them, 0.1007 against 0.0998. A similarity fitted on
  three east-west streets and one short north-south one takes its scale from north to south
  and puts everything east of the one street too far east, by 5% of the distance.
- **The fit.** `fit='affine'` in `gen_sanborn.py`'s `lines`: North Avenue, Merritts Avenue and
  Pine Street give north-south, Fowler Street and Williams Street east-west. Williams Street
  south of North Avenue is not on today's map; its line is read on the 1949 photograph (`at`:
  x 376.7, the middle of a roadway at 372.5…381 between its walks; today's Williams Street
  north of North Avenue runs into the same line). Residuals 0.3–0.7 m, at most 1.6 m.
  `was` keeps the lines of 4.14.6 so that the houses keep their numbers a second time.
- **The check, not part of the fit.** On the photograph the sheet's houses now lie on roofs:
  five in a row on Williams Street (`sb541`, `sb536`, `sb529`, `sb526`, `sb518`: gables and
  widths agree within 2 m), three on North Avenue (`sb555` with its stepped front, `sb559`,
  `sb556`); the long building at the corner (`sb558`) lies in the east half of a building twice
  as wide. These eight are in `SB_SEEN`; `sb557` and `sb552` (Techwood Drive's roadway) and
  `sb554` (open ground) in `SB_GONE`; `sb553`, `sb547`, `sb543` are under trees and left.
- **So the verdicts of 3 December were right** to ask for Williams Street as a control point.
  It failed when tried in 4.14.6 because it was given to a similarity: one more point cannot
  mend a wrong model. What 4.14.6 concluded from the failure (the street moved, six houses
  stood in its later roadway) was built on the wrong fit and is withdrawn: the `STREET_FIX`
  and `SB_GONE` entries are gone.
- **What else the photograph showed.**
  - Three of the eight houses seen in 1949 had been ended in 1936: the hull of Techwood Homes'
    buildings (with its 10 m) takes in the row on Williams Street, which the project left
    standing. `catalog.js`: a sighting in `SB_SEEN` after an end that came from a project's
    hull ("its site…") undoes that end.
  - Williams Street from Merritts Avenue to Pine Street was ended in 1936 the same way. It is
    open on the photograph: `STREET_FIX`, shown until then.
  - Orme Street (Techwood Drive) of 1911 now lies 5–8 m west of today's centre line: the same
    street, laid out wider for Techwood Homes. `today=('Orme Street',)` keeps it from being
    drawn as a second, lost street.
  - **Today's buildings on the projects' ground were shown from 1911**: ten apartment blocks of
    Centennial Place had "stood by 1911" because a house of 1911 of about their size lay under
    them (and that house was then not drawn). The tool no longer takes an undated building
    of today for the map's when it stands on a housing project's site: the ten are back to
    their own evidence, and twelve more outlines of 1911 are drawn than before.
  - **Techwood Homes' own outlines lay 10–11 m east of the buildings on the photograph**
    (traced from a plan, 4.12): re-placed the same day, 4.12.1.
- **Lesson** (playbook pitfalls 57–59): leave a street out of a fit and look where it lands
  is not enough when all the streets left in run the same way; check a registration on
  buildings of another source, in both directions, before drawing conclusions from it.

### 4.14.8 The students' campus map of 1908, registered (8 December 2026)

`evidence/hill/rectified/1908-campus-map` (spec in `specs/`): the map of the Junior C.E. class
of 1908 (L. W. Robert Jr. del., scale 1 inch = 30 feet, printed in the Annual Announcement
1908-09). One affine on sixteen corners of four brick buildings that still stand (Savant,
Swann, A. French, Lyman Hall); the walls were found as peaks of dark pixels along the scan's
rows and columns. Median 1.1 m, worst 1.75 m on those. **But it is a students' drawing**: the
Academic Building and the Library are drawn 4–5 m west of where they stand (Carnegie's long
walls, the check points, are 4.5 and 5.3 m out), and the three frame buildings east of Lyman
sit 3–13 m north of where the Sanborn sheet of 1911 has them. So the map gives what stood and
what it was called, not a place or a shape; nothing was moved or redrawn from it.

What it gave the model (`SB_NAMED` in `history.js`; a new `by: [year, source]` there shows a
Sanborn building from an earlier drawing than its first sheet, and the card's Built line says
"standing by 1908 (students' campus map)"):

| Map | Sanborn | Now in the model |
|---|---|---|
| "E, Dormitory" | `sb50` (1899: "Dormitories, Div. E"; 1911: "Dormitory") | Dormitory, Division E |
| "F, Dormitory" | `sb59` (1911: "Dormitory", two storeys) | Dormitory F, standing by 1908 (was 1911) |
| "G, Janitor's Residence" | `sb67` (1911: "D", a storey and a half) | Janitor's Residence, standing by 1908 (was 1911) |
| (not on it: Lyman Hall stands there) | `sb5` (1899: "Dormitories, Div. F") | Dormitory, Division F, to 1906 |
| "President's Lot & Res." | `sb388`, the one house on the lot between McAfee and Fowler Streets | President's House, standing by 1908, a Georgia Tech building |

E, F and G are matched by their order from south to north and their sizes (the map's 11 × 15,
11 × 15 and 15 × 12 m against 13 × 11, 11 × 13 and 16 × 10 m), not by place. Until now `sb59`
and `sb67` were both taken for dormitories (`evidence/grant-field/rectified/differences.md`).

Read on the map and not acted on:
- **The Shops**: one building from z −55 to 22 along Cherry Street (x −55…−31), stepped on its
  west side; the model has the Shop of 1892 as the south 18 m only, and the Coon Building's
  first units from the sheet of 1911.
- **Knowles Dormitory**: drawn 73…84 × −17…62, one long range.
- **The Chapin Building** (1910) is not on it, the Savant Building's east porch and the Textile
  Mill's south porch are; "I" is a small building at about −45, −75, "H" the smith shop (`sb12`).
- **The athletic field**: a bent stand on its west side, a long narrow building on the north
  edge, a narrow one with a centre bay on the east (`evidence/grant-field/observations-archives.md`).
- **The President's house**: the map draws it 10 m east of `sb388`; the sheet's place is kept.
  Its end (1988, by the Burge Parking Deck) is the catalogue's rule, not a record.
- `sb50` (Division E) is shown to 1949 by `SB_SEEN`: a frame dormitory of 1899 against the north
  end of Knowles on the photograph of 1949 wants a second look.
- The lawn: no walk across it, as read before (4.18.2); the registration does not change that.

### 4.15 Facade records: a building's windows as counted on a photograph (December 2026)

Level 1 of `docs/accuracy-plan.md`, section 7: the mechanism is in, no building has a record
yet. A history entry (`BY_NUM`, `LOST`, `TRACED`) may carry

    fac: { bay: 3.2, ww: 0.42, sill: 0.2, head: 0.8, top: 'segmental', topUp: 'round' }

`bay`: the width of one window bay in metres (a front's length on the outline divided by the
bays counted on a photograph: the shader then puts `round(length / bay)` windows on each wall);
`ww`: the window's width as a share of the bay; `sill`, `head`: where the opening starts and
ends, as shares of the storey; `top`: the head's shape (`flat`, `round`, `segmental`,
`pointed`); `topUp`: the top storey's, where it differs (Tech Tower's round-arched top floor).
`catalog.js` passes it on as `rec.fac`; `buildings.js` packs it into one texel of a second
per-building texture (`tFac`, read in the fragment shader through the host's index, so a
building's parts share it and the rooftop plant does not), and draws arched heads with an arch
ring in place of the lintel. It costs 16 bytes a record and no geometry.

Every number is counted or measured on a named photograph and the entry says which
(`gatech/img/hist/` has pictures of some fifty buildings, `photos.json` today's). A value that
was not measured is left out: the style's default stays.

#### 4.15.1 The first 22 records (3 December 2026, later)

Two agents read 35 buildings on the local photographs (`evidence/facades/group-a.json`, `.md`:
the old campus; `group-b`: 1920s–50s), each value with the picture, the pixel positions and a
confidence; a poor value is null. Reviewed on the enlargements and on `tools/facade_sheet.py`
(photograph beside the model from the same side), 22 went into the data: Tech Tower, Carnegie,
Lyman, French, Savant, Chapin, Alumni House, Coon, Holland, both Shops, Brittain, Cloudman,
Heisman, Guggenheim, the Armory, Old CE, Smith, Glenn, Daniel, Hightower, Rich. Nothing for
Knowles, D. M. Smith, Hall, Harris, Hinman, Architecture East, O'Keefe, Brown, Towers (doubtful
wall), Bradley and the President's House (a window wall or a wing one record cannot hold).

The record grew for them: every field optional (what was not measured keeps the style's);
`rows` (storeys of windows: none drawn above), `storey` (its height, where measured) or
`span: true` (the rows fill the wall: a hall), `base` (a basement under the rows, in storeys),
`on` (the photographs, printed on the card as "Windows: as counted on ..."). Packed in the same
texel (`facTexel`): bay + 1000·rows; storey cm + ww; sill·1000 + head; heads + 16·style +
1024·basement cm. Heisman's roof is flat (every photograph, one from above), not the gable the
table had. The helpers the agents measured with are `tools/photo_measure.py`.

Contradictions the readings found (pitched roofs where the model is flat on 14 buildings, too
many storeys on 9, a loggia, a wing) are listed per building in the `.md` files and are
findings for the roof pass (`docs/playbook.md` section 9). The method for the next group, step
by step, is the playbook's section 6.

#### 4.15.2 The modern group and the second readings (3 December 2026, findings only)

`evidence/facades/group-c.md`. The local pictures of the buildings of 1955 on (Van Leer, Skiles,
Howey, Boggs, Cherry Emerson, Crosland, the Space Science buildings, Mason) gave no record: their
walls are ribbons, screens, galleries and curtain walls, or the picture is a rendering; Boggs has
one countable wing, on an outline that is one polygon. A modern facade needs a band-of-glass
kind of `fac` and per-edge records (a renderer change). The library's photographed front is
settled as the west one (module against storey height: about 31 m, the west side's length; ww
0.55, head 0.86); it stays out of the model because the front of 1955 has two storeys and the
record holds one facade for all years. Towers Hall's wall and Tech Tower's attic row need a
second picture (none local; Wikimedia throttled the full-size file).

### 4.16 Pitched roofs measured on the lidar survey (`gen_roofs.py`, December 2026)

The finding (4.15.1): the photographs show pitched roofs on fourteen old buildings that the
model drew flat. The cause was not a flag. The lidar record of a building is one height (`t`)
with, at best, one ridge on the outline's box (`r`), and `pitchedRoof()` in `buildings.js` has one
ridge along the long axis: right for a house, wrong for an L, a T or an H, which is what Lyman
Hall and the dormitories of the 1920s to 1940s are. Writing `roof: 'hip'` in the table would
have drawn one ridge across a courtyard, at a guessed height. So the answer to "how should a
table roof override the lidar" is: it does not; a pitched roof is **measured**.

**The roof.** `tools/gen_roofs.py` builds the roof a hipped building of any plan has: every
eave rises at one pitch, so the contour lines are the outline's inward mitred offsets (the roof
of the straight skeleton). An end wall may be a **gable** (the outline is carried on past that
wall by its length plus 2 m and cut off at the wall, so the ridge runs out to it), and the top
may be cut off level (a **deck**, common on the dormitories). The eaves overhang 0.5 m.

**The fit.** Three numbers are left: the eaves' height, the pitch and the deck's depth. They
are fitted by trimmed least squares to the returns the USGS survey of 2018 classed as building
(`gen_roofs.py points` fetches them over a box, into `tools/.osm-cache/lidar/`); each short end
wall is tried as a gable and kept when the misfit falls by 6%, a deck when it falls by 7%. A
unit is drawn pitched only when the pitched roof beats a flat one clearly (cost at most 0.72
of the flat roof's), its pitch is at least 0.12 and half the returns lie within 0.5 m of it;
otherwise it stays flat at the survey's median height. A building of several roofs is cut into
units first (`tools/data/roof_units.json`, `cuts`: polylines read off the survey's height
picture, ending outside the outline).

**The source.** A building is fitted only when a photograph shows its roof pitched: the list
is `tools/data/roof_units.json` (`on` names the photographs of `evidence/facades/group-a.md` and
`group-b.md`; Harrison Hall, of the same build as its neighbours, is there on the survey alone
and its card says so). The card's Roof line reads "pitched, as on photographs of 1910 and 1911;
drawn where the lidar survey of 2018 measures the pitch, at its eaves and ridge". The form is
the photograph's, every height is the survey's; nothing is guessed, and a unit the survey does
not show as pitched stays flat even where a far view suggests a roof.

**The data and the renderer.** `gatech/data/pitched.json` (24 KB; decimetres, heights above the
building's base as `gen_lidar.py` reckons it): per building `on`, and units `u` with `kind`
(`hip`, `gable`, `flat`), `e` (eaves), `top`, `ring` (the piece of the outline), `eave` (the
roof's edge), `f` (the faces as x, z, height) and `g` (the gable walls above the eaves).
`catalog.js`: a building in it loses its lidar record (`applyPitched` in place of `applyLidar`'s
zones); one unit becomes the record's own roof (`rec.skel`), several become zone records
(`id~k`, `partOf`) over a host at the lowest eaves. A table `h` or `roof` still wins over both
(the fraternity houses' `GREEK` rule is untouched), and a building built after the survey is
left alone. `buildings.js`: `skelRoof()` draws a record with `skel`: a ceiling at the eaves, a
soffit under the overhang, each face triangulated in plan (`KIND.pitched`, or `KIND.flat` for a
deck), the gable walls as wall. No new shader, no new texture; 199 MB on the phone as before.

**The check.** `tools/data/roofs_report.md` has one line per roof (eaves, top, pitch, deck,
gables, misfit against the survey and the misfit of a flat roof); `evidence/roofs/<id>.jpg` is
the sheet per building: survey, fitted roof, difference. The tool checks itself: the faces'
area against the outline's (1.000 on all fifteen) and each face's height against an independent
depth by bisection (0.0 m). Then `facade_sheet.py` against the photographs (Lyman, Glenn).

**Result** (15 buildings, 35 units, 23 pitched): Savant, Swann, Chapin, Glenn and Towers whole
(misfit 0.47–0.57 m); Lyman (gabled north wing, hipped south block), Holland, Brown, Smith,
Harrison, D. M. Smith (hipped U with a deck round a flat infill) by units; Harris, Cloudman,
Guggenheim and Old Civil Engineering in part. Still open, in `evidence/roofs/README.md`:
the Alumni House (done 8 December, 4.16.5), Harris's main range and Old
CE's main block (flat in the fit: more than one eaves height each), Guggenheim's west strip,
Cloudman's pavilion and dormers, Lyman's south pediment.

**Geometry pitfalls** (the tool's, for whoever extends it): GEOS simplifies a buffer's input
by a hundredth of the distance, so a wavefront's edges must be matched to their walls with a
tolerance that grows with the offset; near-collinear walls make that matching flicker
(thousands of false events, a hang on Brown Hall), so the outline is squared first
(`square_up`: walls within 8° of the main directions, same-facing walls under 0.6 m apart on
one line) and exactly collinear walls share a plane; `buffer(+e).buffer(-e)` with mitre joins
can return nothing; a cut that ends inside the outline does not split it.

### 4.16.1 Tech Tower's roof and tower (4 December 2026)

**The finding** (the owner: "Tech Tower's roof looks off"). The model had three faults here.
- The history table's `roof: 'hip'` drew one hipped roof over the whole outline, north wing
  and all: walls to 18 m, then a fixed 4.5 m rise (`rec.num === '35'` in `buildings.js`). The
  building was not among those fitted to the survey (4.16).
- The tower was OpenStreetMap's part (w28951319), hard-coded in `catalog.js` and
  `buildings.js` (`rec.num === '35'`): a 7.9 m box whose middle is 2.2 m north and 1 m east of
  the survey's tower. It was drawn 34 m to its walls with a 9 m pyramid (tip at 43 m).
- The roofs' colour came from the county's photograph of 2022 (`roofs.json`, 4.7.2). There
  the roof is in shadow, so it came out near-black (0b091b).

**The sources.**
- Photographs. The photograph of 1888 that shows both towers (`img/hist/smartech-archive-014837`)
  and those of about 1895, 1910 and 2019 (Wikimedia Commons) all show the same form:
  - a grey slate hipped roof, with cross gables over the end pavilions;
  - the tower: a brick shaft, a cornice (with the TECH letters from 1918), a top stage with a
    gabled dormer on each face between two turrets, then a steep spire of pale
    grey-green fish-scale slate with a finial.
- The Sanborn sheet of 1899 (`evidence/hill/rectified/`) draws today's whole outline. It letters
  the north wing CHAPEL, the main block 3½ storeys and the tower 7.
- The lidar survey of 2018 gives every height.

**The roofs** (`tools/data/roof_units.json`, `gen_roofs.py`, 4.16). One cut separates the north
wing from the main block. The tower's returns are left out of the fit: `skip`, new, is a list of
polygons whose returns the fit ignores; the sheet draws them dashed. Results:
- **North wing:** gabled at its north end, with a deck. Eaves 8.0 m, top 12.8 m, 54°; misfit
  0.76 m against 1.39 m for a flat roof.
- **Main block:** hipped. Eaves 16.2 m, top 21.9 m, 32°; misfit 1.31 m against 1.49 m flat;
  27% of returns within 0.5 m.

The main block is fitted with **`fit: 'profile'`**, new:
- Least squares followed the cross gables and the middle cross roof (the survey has it rising
  to 25 m behind the tower). That pulled the eaves down to 14.7 m, leaving room for only three
  rows of windows where the photographs show four.
- `fit_profile` instead takes the median height in each band of distance in from the walls
  (the first metre left out) and fits a line through them.

The survey alone would have left this roof flat: it fails 4.16's test of half the returns within
0.5 m. It is drawn pitched because the photographs show it pitched (`roofs`: `roof: 'hip'`, never
flat). Its eaves and pitch are the survey's.

The slate is **727369**, the median over the roof on the county's photographs of 2010, 2012,
2017 and 2020; those of 2015 and 2022 have it in shadow (`history.js` `roofC`, new: it wins over
`roofs.json`).

**The tower** (`history.js` `tower`, new: `ring`, `h`, `rise`, `lv`, `roofC`, in place of the
mapped part's). The survey's returns (`tools/.osm-cache/lidar/gatech_roof_points.npz`, class 6
and the spire's class 5):

| What | Height | Where |
|---|---|---|
| Spire tip | 37.3–37.4 m | x 5.6, z 31.0 |
| Cornice and TECH signs | 26–27.8 m | x 1.3–9.8 |
| Dormers and turrets | to 29–29.6 m | |

The shaft is a **6.6 m square**:
- Its size is the front projection that the outline gives the tower (x 3.1–9.7, z 33.3–34.4),
  which agrees with the cornice's span less the signs on each side and with the photographs'
  proportions.
- Its place is on that projection, z 27.8–34.4. That puts its middle 0.85 m east of the survey's
  spire tip.
- The reason: along this building the OpenStreetMap outline lies about 0.8 m east of the survey.
  The extreme returns in 1 m bands across it, less the 0.5 m eaves, put both long walls
  0.5–1.1 m further west; north and south agree. So the tower stands where the model's own front
  puts it.

The walls rise to **26 m** (the cornice). The spire rises **11.4 m** to 37.4 m, coloured
**7f8b85** from the county's photographs of 2008–2020. The tower has **7 storeys**, as the
Sanborn sheet marks it. The card gains a Tower line: walls, tip, survey.

**Renderer changes** (`buildings.js`, `catalog.js`, `landmarks.js`):
- A pyramid's faces are roof however steep. The steep-face rule that draws a gable end as wall
  (|n.y| < 0.3) had turned the 74° spire into brick.
- A tower's rise may be up to 4 times its half-width (other roofs: 2.2).
- A tower's roof has no eaves, so the TECH signs (now standing on the cornice, 26.05–27.4 m)
  are in front of the spire's foot.
- A host of zone parts (`pitchHost`, set in `applyPitched`) gets no cornice or parapet. They
  had run round the whole building as a ledge at the lowest eaves (8 m).
- A building with parts that leave its outline mostly bare keeps its fitted roof round them
  (`rec.pit`).

**A bug found on the way** (`gen_roofs.py`, since 4.16). The output wrote every unit's `ring`
as the last unit's piece of the outline. The roof faces were in the right places, but the walls
under all units but the last stood on the last piece. So a unit whose eaves are above the host's
had no walls between the host's top and its roof (seen on the renders of Old Civil
Engineering's main block and D. M. Smith's flat infill). Fixed and refitted: the rings of the
ten buildings of several units change; every other number is identical (compared field by
field).

**Left** (11.1 and `evidence/roofs/README.md`):
- the top stage's dormers and the turrets beside them (to 30 m);
- the cross gables over the pavilions, and the middle cross roof rising to 25 m (the roof model
  has no cross gables: Lyman's pediment is the same item);
- the north wing's deck, wider than the flat strip on the photographs;
- the porch roof (6.2 m on the survey, z 35–39);
- the Shop's tower of 1888–1892, a fixed 25 m shaft with an 8 m spire in `buildings.js`. On
  the photograph of 1888 it has its own design (a round opening in the top stage), not a twin
  of this one; its heights are not measured.

**The second reading** (4 December 2026: an agent given the survey's plots, the photographs of
about 1895 and 2019, the county's of 2010 and 2020, and the questions, not these numbers). It
agrees on the tower:
- the shaft 6.3 × 6.4 m (each face ±0.35; the north face 27.7–28.35, which no picture shows),
  centred at x 5.55, z 31.2 on the survey, with OpenStreetMap's front projection 0.8–0.9 m east
  of it: the offset above. (OpenStreetMap's own tower part is 2.35 m north, 1.1 m east and
  1.5 m too big each way; about half of it is the main roof.)
- the cornice at 26.1 m (±0.2): a camera fitted to the photograph of 2019 on the façade's ends
  and eaves puts it there exactly, and the letters' tops at 27.8 m, as the survey has them;
- the spire's faces at a slope of 3.5 (74°; the model's 3.45).

Where it differs, the model is left as it is and both are written down:
- **The apex.** About 38.3 m (37.6–38.9, from lines fitted to the faces and from the photographs
  of 1895 and 2019) against 37.4 here, the highest return, which it takes for a lower bound: a
  return rarely falls on the very tip. The slates begin about 28.5 m up, 5.5 m wide, above the
  letters and the turrets' caps (the model's pyramid is 5.15 m wide there). A gold finial stands
  1.2–1.4 m above the slates (not drawn).
- **The main block's edges.** Returns at 17.2–17.5 m along the eaves, against the fitted 16.2
  (`fit: 'profile'`). Beside the tower the roof falls at 39–45° from about 22 m; on the tower's
  axis a ridge rises to 25.0 m about 4 m north of it (the middle cross roof above) and ends in a
  hip falling north at 40°; beyond x −1 and x 11 the returns level off at 18–20 m (decks or
  rooftop plant: not settled). An edge return reads the highest point under the laser's
  footprint and a fitted plane can sit low at the eaves, so neither settles the eaves to a metre.

It also read, for what is not drawn:
- The TECH letters stand on all four faces (tops 27.7–27.8 m) in front of a low brick parapet,
  with lamps at the corners.
- Each face has a gabled brick wall dormer in its middle (apex 29.6–30.3 m) between two round
  brick turrets with white conical caps (tips 29.6–30.0 m), 0.9–1 m in from the corners. The
  white cones at the corners of a view from the south are the side faces' turrets seen edge-on:
  the survey has nothing above 27.9 m at the corners themselves, so there are no corner
  pinnacles (as this section said before).
- In 1895: the same dormers; posts with flat flared caps in the turrets' places; a low
  balustrade across each corner (top about 27.5 m); no letters; a slender rod for a finial; the
  slate plain, with roundels and a band of darker slates a third of the way up. The pyramid's
  slope and height are the same within its error; its foot may have reached lower then (to the
  balustrade on the south-west hip), which is not settled.
- The colour. On the photographs of 2019 the fish-scale slates are a pale blue-green (median
  a3c4ca on the south view); the county's photographs give 778579–839687 (2010) and
  6e7e90–6f7985 (2020), the model's 7f8b85 between them. All agree only that the spire is greener
  or bluer than the grey main roof; the model keeps the aerial colour, like the main roof's.

### 4.16.2 A roof measured plane by plane (`roof_planes.py`, `fit: 'planes'`, 8 December 2026)

**The finding.** The open item was "cross gables in the roof model" (Tech Tower's pavilions and
middle cross roof, Lyman Hall's pediment). The survey's heights over Tech Tower's main block,
printed on a 1 m grid, show that a cross gable or two would not do. There are 23 planes: a hipped
roof over the middle to 25.2 m with a hip towards the chapel wing, three decks at 18.8, 19.6
and 19.9 m, a ridge east and west at 21.1 m over the east end, hips over the north-west and
north-east arms, gables to the south over both pavilions, and valleys between them all. The
slopes are 42 to 48 degrees and lie within 2 degrees of the building's own directions. A roof
with one eaves height and one pitch (4.16) cannot be that, whatever is added to it.

**The method** (`tools/roof_planes.py`; nothing about the roof's form is assumed).
1. *Planes.* The unit's building returns are sorted into planes: a seed where the returns
   within 1.5 m lie flat to 0.12 m, grown over neighbouring returns within 0.18 m of the plane,
   the plane refitted as it grows. A plane has at least 14 returns. Two neighbouring planes
   that one plane fits (0.09 m) are joined. A plane whose returns all lie within a metre of
   the unit's edge is the roof next door seen across a cut, and is dropped.
2. *The plan divided.* On a 0.25 m grid each cell takes the plane of the nearest return,
   but never a plane carried more than 0.4 m above its own highest return (beyond its ridge)
   or 1 m below its lowest. Islands under 2.5 m2 go to the plane round them.
3. *Ridges, hips and valleys.* Two neighbouring planes cross along their border when the
   border lies within 1.5 m of their line of crossing. Over each one's returns the other
   plane lies above (a ridge or hip: the roof is the lower of the two) or below (a valley: the
   higher). Such a border is moved, a cell at a time and at most 3 m, onto the line itself.
4. *Steps.* The other borders (the side of a raised roof) fall midway between the survey's
   lines of returns, a zigzag. They are smoothed (each cell beside one takes the plane most
   cells within 1.25 m have) and, where one runs straight within 0.5 m, made straight, along
   the building's direction when within 12 degrees of it.
5. *A ridge the survey does not reach.* Where two slopes would cross more than 0.35 m above
   the highest returns beside a level ridge, the roof is cut off level at those returns
   (Tech Tower's middle roof: 25.2 m, the slopes would cross at 25.5).
6. *Faces and walls.* The pieces are simplified together (`shapely.coverage_simplify`, 0.6 m,
   the outline untouched) so that neighbours keep their common borders; corners of one face on
   another's edge become corners of both; where faces meet within 0.3 m they share the height.
   A plane flatter than 0.06 is drawn level, as a deck. Where neighbours differ by more than
   0.3 m along a border a wall joins them, and round the outline the wall is carried from the
   eaves up to the roof's edge (a gable, the high bays beside Tech Tower's tower).
7. *The eaves* (the walls' top): the returns within 0.7 m of the building's own walls stand at
   the gutter; the lowest height an eighth of them share. Tech Tower's main block: **14.8 m**.

The faces stand on the walls: no overhang (a roof of 4.16 overhangs 0.5 m).

**In the data and the renderer.** Nothing new in the renderer: a unit measured this way is
written as any other (`f` faces, `g` walls, `e`), with `p: 1`. `skelRoof` draws it; the card's
Roof line says that each slope, gable and deck the survey measures is drawn where it measures
it and that what is smaller than a few square metres is not drawn (`roofPlanes`).

**Which units** (`tools/data/roof_units.json`, `roofs: [{at, fit: 'planes'}]`). Every unit was
fitted both ways (`TRY_PLANES=1 python3 tools/gen_roofs.py fit ...` prints the comparison and
changes nothing). A unit is measured plane by plane where that puts clearly more of the returns
within 0.5 m:

| Unit | Before | Plane by plane |
|---|---|---|
| Tech Tower, main block | hip by `profile`, 27%, 1.31 m | 23 planes, 79%, 0.80 m |
| Tech Tower, north wing | gable with a deck, 55% | 11 planes, 91% |
| Lyman Hall, south block | hip, 76% | 9 planes, 96%: the pediment is there, as a cross gable with its wall |
| Harris Hall, main range | flat (17%) | 7 planes, 67% |
| Old Civil Engineering, east and north parts | flat (19%, 25%) | 5 and 9 planes, 82% and 75% |
| Brown Hall, its three units | gables with decks, 59%, 64%, 55% | 78%, 88%, 70% |
| Smith Hall, south wing | 63% | 91% |
| Harrison Hall, south wing | 71% | 92% |
| Cloudman Hall, the range | 58% | 75% |

Tried and left as they were: Cloudman's north wing (54% against 50%, a worse misfit) and
pavilion (52%), Guggenheim's centre (60%, hardly better than flat), D. M. Smith's U (79% against
70%, the same roof), Old CE's main block (72% against 71% flat), and the whole-outline
dormitories and Savant, Swann, Chapin (the simple roof fits them as well, with cleaner lines).

**Tech Tower's eaves, settled.** 4.16.1 left open whether the main block's eaves are 16.2 m
(the `profile` fit) or 14.7 m (least squares). They are 14.8 m: the returns along the outer
walls stand at 14.6 to 14.8 m all round. The bays beside the tower are higher (17 to 18 m: the
flanks of the middle roof come down to the wall there), which is where the photograph of 2010
shows the attic row under the eaves; the wall is carried up there. `fit: 'profile'` is no
longer used by any unit.

**Checks.** The faces' area against the unit's: 0.999 to 1.005 on all twelve units. The sheets
in `evidence/roofs/` (third panel: grey where the roof is the survey's). Renders from the air.
Tour, phone and memory tests as before (202.4 MB).

**Not drawn, and why.** A dormer or chimney of a square metre or two has too few returns for a
plane and is taken into the roof round it. The survey's lines of returns are a metre apart, so
a step border is known to about half a metre. Under Tech Tower's tower (the returns left out)
the planes beside it are carried through. The attic windows are not drawn on the raised walls.

### 4.16.3 Tech Tower's top stage: dormers and turrets (8 December 2026)

**The source.** A close photograph of the sign from below (Wikimedia Commons,
`TechTowerSign.jpg`, 1280 px; fetched to `tools/.evidence-cache/tower/`, not redistributed)
shows one whole face of the stage above the cornice:
- in the middle a brick dormer: a gable with a white raking cornice, a panel of pierced
  terracotta under its apex, and a large round-arched window (behind the letters);
- on each side of it a round brick turret with a white moulded cap and a white cone;
- from each turret to the tower's corner a low brick parapet with pierced panels and a white
  coping; the spire's fish-scale slate rises behind;
- the cornice bows out under the dormer (the tower's middle bay is a shallow bow, and the
  turrets continue round engaged shafts at its edges). The letters stand out on the cornice,
  in front of the turrets.
The photographs of 1888 and about 1895 show the same stage (4.16.1), so it stands from 1888.

**The measures.** Along the face, fitted as a line in perspective through the two corners
and the two turrets' axes (`u = (a t + b) / (c t + 1)`; the turrets' caps, 168 and 102 px,
give the perspective): the axes are **3.1 to 3.2 m apart** on the 6.6 m face (every trial),
the shafts **0.55 to 0.7 m** thick, the caps about 0.9 m. Their place along the face comes
out between 1.2 and 1.7 m from the corner depending on the reading; they are drawn centred
(1.7 m from each corner), which the square-on views show. Heights: on the left turret the
cone is 70 px, the moulding 45, the shaft 410 down to the cornice, in all 2.8 m divided by
the cosine of the view's upward angle; the survey has returns here to 29–29.6 m over a
cornice at 26 m (4.16.1), so the tips are at **29.3 m** (an angle of 32 degrees), the gable's
apex, a little higher on the photograph, at **29.6 m**, the gable's feet at 28 m, the
parapet's coping at 26.9 m.

**Drawn** (`landmarks.js`, with the signs; four faces alike): the dormer's wall and gable, its
window (dark, round-arched, 1.6 m wide), its roof running back into the spire, the raking
cornice, two turrets (shaft 0.65 m, cap, cone), the parapets with their coping. The signs
moved 0.37 m outward, in front of the turrets. About 1,000 triangles.

**Not drawn:** the bow of the middle bay and its cornice, the pierced terracotta, the round
shafts below the cornice, the floodlights. **Uncertain:** the turrets' place along the face
(0.3 m), the parapet's height (0.2 m), the heights between the cornice and 29.6 m (0.3 m: one
oblique photograph, tied to the survey at the top only).

### 4.16.4 The Shop's tower of 1888, measured against Tech Tower's (8 December 2026)

**Before.** A 7.2 m square shaft of 25 m with an 8 m spire, 4 m in from the Shop's east end:
numbers nobody measured (11.1), and drawn pale without windows.

**The source.** The photograph of 1888 (`img/hist/smartech-archive-014837`, 1280 px) shows both
towers from the south-south-west. A camera fit (4.14) is not possible: the only things in it
that stand today are on Tech Tower, a handful of points at one distance. So the Shop's tower is
measured by carrying Tech Tower's scale across.

**Tech Tower in the photograph.** Spire tip at y 176, the foot of the front steps at y 640:
464 px for the surveyed 37.4 m, **12.4 px per metre**. Check: the top stage's dormer apex and
turret tips come out at 30.5 and 29.8 m (4.16.3 has 29.6 and 29.3 from the survey). The
shaft's south face is 75 px and its west face 25 to 43 px: the view is from about 28 degrees
west of south.

**The Shop's tower.** Its south face is 70 px and its west face 35 px (the same direction, so
the two buildings stand square to each other, as on every later map).
- *Scale.* Along the line of sight it stands about 9 m nearer than Tech Tower's tower; with
  the camera 100 to 200 m away (the print is 103 m wide at Tech Tower) that is 5 to 10 per
  cent more: **13.3 px per metre** (13.0 to 13.6).
- *Foot.* The men standing before it have their feet at y 665, some 15 m nearer; the ground
  at its wall is at about y 653 (5 px either way).
- *Heights.* The top of its walls (the eaves of the spire) at y 267: **29.0 m** (28 to 30).
  The spire's apex at y 168: **7.4 m** more, 36.4 m (Tech Tower: 37.4). A finial 2 m above.
  The top stage, with a round opening of 2.0 m on each face (centre at 27.2 m), begins at a
  cornice at 24.9 m; small gables stand on each face at the spire's foot (2 m high).
- *Size.* 70 px and 35 px for the two faces: **5.8 m** square (5.7 and 5.9).
- *Place.* Its axis is 451 px left of Tech Tower's: 34 to 36.5 m, measured square to the line
  of sight. That is a line in the plan (0.886 x + 0.463 z = −15.2, to 1.5 m), not a point.
  The tower cannot stand inside the outline of the rebuilt Shop (the Sanborn map of 1899,
  which the first Shop is drawn on): the line passes 3 to 5 m east of where a tower in that
  outline's south-east corner would be. It is drawn against the outline's east end, centre
  (−27.4, 19.6), where the line crosses: the rebuilt Shop of 1892 had no tower, and its outline
  ends where the tower stood. That last step is an inference; the line is the measurement.

**In the model.** `history.js`, the first Shop's `spire: { at, w, h, rise }` (it was a flag);
`buildings.js` draws it from that record and gives its walls their own top (they had the
Shop's: above the Shop's eaves the shader drew trim, the pale shaft). The note on the card
says how it is known and what is not drawn.

**Uncertain.** Every height by about a tenth (the scale's 4 per cent, the foot's 0.4 m); the
place along the line of sight.

### 4.16.5 The Alumni and Faculty House: its outline moved onto the survey (8 December 2026)

OpenStreetMap draws the YMCA of 1911 (`w42706716`) 2.6 m west of where it stands. Measured on
the lidar survey of 2018 (returns classed as building): the main block's roof is a hip of
23.6 m by 16.6 m (x 104.3…127.9, z 160.9…177.5), ridge along z 169.2 at 10.4 m in the frame,
eaves at 7.0 m; the map's block is 22.5 m by 14.9 m centred 2.55 m west and 0.25 m north of
the roof's centre. The difference in size is the eaves' overhang (0.55 m east and west, 0.85 m
north and south; the photograph of 1918 shows the deep eaves). The south wing's east side
agrees: the survey's roof ends at x 124.4, the map's wall moved by 2.6 m is at 124.3. Other
outlines round it fit the survey, so the error is the map's, not the survey's.

`OUTLINE_MOVE` in `history.js` (`{ id: { by: [east, south], on } }`) moves an OpenStreetMap
outline as a whole in `buildCatalog`; the shape stays the map's, and the card has an **Outline**
line with `on`. Only for an outline a survey shows displaced, with the numbers written down as
here. `gen_lidar.py` reads `osm.json` itself, so its zones for such a building are cut on the
unmoved outline: give the building a roof from `gen_roofs.py` (it reads the catalogue's dump,
which is moved), as here.

The roof (`roof_units.json`, on the photograph of 1918, which shows the hipped roof and its
eaves from the north-west): cut into the porch (flat, 5.4 m above the base), the main block (a
hip, eaves 13.8 m, top 17.1 m, 24°, 87% of 2,846 returns within 0.5 m) and the south wing (a
hip cut off as a deck 4.5 m in, eaves 8.3 m, top 10.5 m, 82%: on the survey the deck is level
at 3.75 m in the frame and the east, west and south sides fall to 1.4 m). Plane by plane
neither is better (84% and 82%).

Not done: the porch on the survey reads wider (x 104…126.6) than the map's (moved: 111.2…120.9);
those returns are 2–4.5 m above the ground and may be the terrace's walls or trees, so the
map's porch stays. The county's photograph of 2022 was not looked at for this (the survey is
the better witness of a roof's place: a photograph leans a 15 m wall by a metre or two).

**The other campus outlines, checked the same day** (`tools/outline_check.py`: each outline slid
over the survey's returns; the survey over x −750…520, z −900…320 fetched into a scratch copy).
Of about 140 campus buildings standing in 2018, 80 had a best place a metre or more away; the 18
furthest were plotted and none is a displaced outline like this one. What pulled them: a
neighbour's roof (Bradley, Guggenheim, Skiles, the Student Center's low wing), the north stand
over the Edge Center's west block, the solar canopy round Caddell, a relation whose other
outlines the check does not see (Matheson, Perry), roofs the survey classed only in part as
building (Daniel Laboratory). Two shapes differ from the survey and are left: the Instructional
Center's south end (the survey's roof is narrower there) and Howell Hall's north arm. The
outlines 1–2 m off were not plotted.

### 4.16.6 Sloping roofs the model drew flat: a scan of the survey (8 December 2026)

A scan, not a search by eye (kept in the session's scratch, the method here): for every campus
building standing in 2018, the survey's returns classed as building, 0.8 m inside the outline,
in cells of 3 m; a plane through each cell's returns; the share of cells that are flat to
0.12 m and slope between 0.18 and 1.5. Buildings with more than half their cells sloping that
were drawn flat and were not in `roof_units.json`: fourteen. Fitted (`on: ""`: the survey
itself shows the pitch, and the card says so):

| Building | Fit | Within 0.5 m |
|---|---|---|
| Center Street Apartments (both) | gabled, 40°: the plain fit | 100%, 92% |
| OIT Engineering Building | hip, 26° | 88% |
| North Avenue Apartments, the low block and `w43890894` | plane by plane (6, 21 planes) | 86%, 82% |
| Stein and Goldin Houses; Hayes and Gray Houses | plane by plane (10, 11) | 91%, 89% |
| Emerson Building | plane by plane (5) | 85% |
| Coon Building | plane by plane (19) | 89% |
| O'Keefe Gymnasium | plane by plane (3) | 96% |
| Custodial Services | plane by plane (6) | 92% |

`fit: 'planes'` may now stand on a building without cuts (its whole outline is one unit).
Left flat, because neither fit is good enough as one unit (they want cuts first, as Harris
and Brown had): Howell Hall (39%), Brittain Dining Hall (48%), the North Avenue Apartments'
big block `r4041025` (58%, 53 planes). The Greek houses were left alone as before (4.16). The
Coon Building's dated parts (`stages`) still draw as before in 1915.

**Brittain Dining Hall, later the same day**: cut into the hall (x 309–320.7), the lower east
range and the tower (west of x 309): the hall measured plane by plane (4 planes, eaves 6.2 m,
ridge 10.8 m, 77%), the east range flat at 5.1 m, the tower flat at 15.3 m (its returns
along the hall's wall left out by `skip`). **Howell Hall** was cut the same way (x 352.8,
z 48.1) and stays flat: its two wings read as low roofs behind parapets (15% and 44% of
returns within 0.5 m of a flat roof, 54% and 50% plane by plane): not good enough either way.

The whole campus's returns are now in the roof cache (x −750…520, z −900…320: 6 million
points, 43 MB, gitignored); the earlier fits did not change by it.

### 4.17 A building that went up in parts (`stages`, December 2026)

Today's outline of a building is the sum of everything ever added to it. Two findings of the
Hill's sheets (4.14.2) could not be fixed without cutting one up: the Coon Building's front and
west wing stand on the Sanborn sheet of 1911 (the model drew three anonymous Sanborn shapes,
pulled them down in 1919 and raised Coon whole in 1920), and Hinman is two buildings with a
yard between on the photograph of 1949 (the model drew today's joined outline from 1939).

**The entry.** A history entry of a map building (`BY_NUM`, `BY_NAME`, `BY_ID`) may carry

    stages: { whole: 1951, note: '…', units: [
      { y: 1939, boxes: [[x0, z0, x1, z1], …] },
      { y: 1947, nm: 'Calculator Building', boxes: […], src: '…', what: '…', later: '…' } ] }

`whole`: the year from which the building is drawn as it stands (default: its own year `y`).
Until then it is drawn unit by unit: each unit is the part of today's outline, and of the
lidar's roofs, inside its `boxes` (rectangles in the frame), from its own year `y` (`by: true`:
an evidence year, the unit stood by then; `how: 'sanborn'` for the card's wording). A unit
with `nm` is a record in its own right (its own card, in the lists of its years; `what` is its
description, `src` its source, `later` what became of it); `of: k` makes a unit part of unit
`k`; any other unit is part of the building. `replaces` lists Sanborn shapes the unit stands
for (they are left out). `note` is printed on the building's card as "Built in parts".

**What happens.** `applyStages` (`catalog.js`, after the lidar roofs): `clipBox` cuts the
outline and each roof zone by a unit's boxes (a half-plane clip that returns every piece, so a
U cut across both arms gives two rings, not one with a bridge); a rim of a neighbour's roof
thinner than 3 m is dropped (the survey's roof edges are good to a metre or two). Unit records
have `gone` = `whole` and `swap`; the building and its roofs get `show` = `whole`. In the
shader a negative end year means gone at once (no pull-down) and `show` means there at once
(no rise), so the units hand over to the whole building between two frames, on the same walls.
A unit standing in its own right gets its own ground level (the Calculator building stands
3.7 m lower than Hinman's base; its tops stay where the survey measured them). Hand-overs are
not "Gone" news and not on the Your-years lists. Tools: the dump has `show` and `stage`;
`sheet_crop.py` draws a building from `show`.

**The first two.** Coon (`'45'`): the front and the west wing, with the foundry's bay, from
1911 as the New Shop Building (Sanborn 1911; the name from the school's Bulletin of 1911–13,
`tools/data/histphotos_report.md`); the rest in 1920 (the preservation plan). Hinman
(`r4578450`): the laboratory 1939; the building north of it 1947, identified as the Fact
Books' "Calculator" (51B, 1947: the group's only other building that still stood when the Fact
Books listed it; Georgia Power's network calculator came in 1947); whole from 1951, the
"Hinman Connector Addition" of the preservation plan (51A). The card of each says how it is
known.

**Limits.** Not for a building drawn from OpenStreetMap parts, with a fitted roof (4.16) or
with a court in its outline (a warning in the console, and the building is drawn as before).
Units are boxes: a slanted cut needs the clip extended to any convex ring (`clipHalf` takes
any line). Choose a box edge a few centimetres off the outline's corners, never through them.

**The third: from the county's photographs (3 December 2026).** The Campus Recreation Center
(`'160'`, drawn from lidar levels, so `stages` applies): the natatorium of 1996 and the
flat-roofed block east of it stand on Fulton County's photograph of 2000; the east wing (with
its north-east corner) and the south wing are a building site on that of 2003 and stand on
that of 2005, so one unit (1996, three boxes) and `whole: 2005`. Choose the boxes on a strip of
the three photographs with today's outline and the lidar levels drawn on (the scratch helper
`strip()` of 10.2's county pitfall: crops of the rectangle's own shape). What stood on the
wings' ground in 2000 is three `TRACED` records (`crcnorth00`, `crcsouth00`, `crcdome00`: two
pyramid-roofed halls and an air dome), shown from 2000 (their earliest record; their `src` says
"aerial photograph of", so the card reads "standing by 2000 (aerial photograph)") to the
photograph that no longer has them. This settled the Fact Books' 2001 for building 160
(`tools/data/factbook_report.md`, the Reading column).

### 4.18 Paving and streets that are gone (`OLD_GROUND`, old streets with a first year, December 2026)

The ground is three land-cover textures and one mesh of streets and walks (5.1). Everything on
them could say "from this year" (`STREET_FROM`, `GROUND_FROM`, 5.13) but nothing could say
"until": a car park of 1949 under today's lawn had nowhere to go, and the Hill's sheets
(4.14.2) listed "the model shows lawn where 250 cars stood" as open. A fourth texture with end
years would cost phone memory (8.3); the old paving is geometry instead, in the mesh that already
has a from-year and a gone-year on every vertex.

**Old paving.** `OLD_GROUND` in `history.js`:

    { id: 'lot49-hill', kind: 'parking', y: 1949, g: 1959, gt: 'by 1959, when …', src: '…',
      ring: [[x, z], …],                 // the paved ground, traced on the registered picture
      rows: [[x0, z0, x1, z1], …] }      // the lines of parked cars on it, likewise

`buildRoads` triangulates the ring, splits edges longer than 6 m (so the slab follows the
terrain), and adds it to the road mesh as a service surface (no kerbs, no paint) with `y` and
`g` in the vertices' years; it lies 5 cm over the ground like every street. `streetIndex`
answers `oldGone` for a point on it, so today's trees and lamps stay off it until it went,
and `groundFrom` in `main.js` holds today's walks back for the same years. `buildCars` parks
cars along `rows` (one per 2.75 m, half the places taken, a model of the year like every car)
with an end year of their own (`aGone`): the paving's `g`, or the year a recorded building
went up on the spot if that is earlier (the Price Gilbert Library, 1953, took the car park's
north-east corner). The cars are scenery; the rows are the photograph's.

**Old streets with a first year.** An entry of `OLD_STREETS` could only end (`gone`); it may
now begin (`y`: the first year a source has it), and be a walk instead of a street
(`c: 'path'`, with `s` its surface and `w` its width). Unnamed streets have `name: ''`: no
source letters them, so nothing is written along them. A correction to a Sanborn street
(`STREET_FIX`) may have a `box`: it then applies to the stretch inside the box and the line is
cut at the box's edge (`cutStreet` in `main.js`).

**The first tracing: the Hill in 1949** (aerial photograph of 1 March 1949, registered in
`evidence/hill/rectified/`; the later years from the USGS maps of 1954–83 and the county's
photographs of 2000 and 2022):

- The car park west of the library's ground (−171…−116 × −217…−100, about 250 cars on the
  photograph in eleven rows). Shown 1949–1958: the Skiles Building (1959) stands on its
  southern half. No source between says when it was laid out or how long the northern half
  lasted; the Sanborn-house convention (first evidence to first evidence gone).
- The road that ran from Fourth Street's west end south-west across today's Clough Commons
  and Tech Green and then south to Third Street (9 m wide, cars parked on both sides on the
  photograph). The USGS maps draw it through 1983. The northern curve is still on the
  photograph of 2000 and gone on that of 2022: shown until 2011 (Clough Commons stands
  across it). The stretch south of z −165 is a car park on the photograph of 2000: shown
  until 2000. Today's west end of Fourth Street and its turning loop wait until 2011
  (`STREET_FROM`).
- Cherry Street north of Fourth Street (z −300…−470): on the photograph; the Architecture
  Building (1952) stands on it.
- The oval walk on the lawn north of the road (a dirt path, the one year 1949: a
  photograph-only trace, like the houses of 1949).
- Plum Street north of Third Street (Sanborn 1911): a lawn crossed by walks on the
  photograph, so it now ends in 1949, not with Skiles in 1959 (`STREET_FIX` with a box).
- Three more sheds of 1911 that the photograph shows gone (`SB_GONE`): `sb78` (in the car
  park), `sb110` (its edge), `sb73` (open ground south of it).

**Checks.** `sheet_crop.py` on the photograph beside a top view of the same year
(`tests/probe.js`, `fov` 12 from 1,300 m: playbook section 3); a view from 45 m for the cars;
1954 and 1960 for the library's corner and the end.

**Limits and what is not done.** The slab is flat-shaded asphalt like a service road: the
photograph cannot say whether the car park was paved or cinders. The smaller car parks and
yards with parked cars of 1949 (the `SB_GONE` table notes two, at `sb22` and `sb9`), the
drives between them and the walks across the lawn west of the car park are not traced. Today's Fourth
Street east of x −89.5 lies 5 to 13 m off the line the photograph shows and is drawn as
today. A building stands on the photograph south of Third Street's west end (about
−213…−196 × −86…−77) that the model does not have.

#### 4.18.1 The Hill's smaller paving of 1949, read twice (4 December 2026)

The rest of the Hill's 1949 ground (the walks across the lawn west of the car park, the drives
and aprons south of it, the paving west of the old road, Cherry Street between Third and Fourth
Streets, Fourth Street's line) was traced on the registered photograph and read a second time by
a reader given the same crops and the questions, not the lines (playbook section 7). The rule:
**draw only what the two readings put within about 1.5 m; leave the rest as it was and write
both readings down** (`evidence/hill/rectified/differences.md`, "Streets and paving of 1949,
read twice", with every coordinate).

- **Drawn:** one walk, from the old road's east sidewalk to the car park's west row of cars
  (within 0.6 m but for its west end, 2.1 m): `OLD_STREETS`, `c: 'path'`, 2 m, on the mean line,
  1949 until 1959 (the Skiles Building stands on its east end).
- **Not drawn, read differently:** the walk south-east to the apron (2–2.6 m apart, ends 5 m);
  a drive (mine) against an apron with parked cars (the reader's) north of the street at
  z ≈ −88; the paving west of the old road (3–4.4 m apart in the middle); Cherry Street north
  of Third Street (within 0.5 m for most of its length, but mine bends west into Fourth Street
  where the reader's runs straight to a wide mouth, and no picture after 1949 gives its end);
  Fourth Street's 1949 kerbs (the head-in bay on the south side agrees in place, its kerb by
  2.5 m in the west half; the reader puts the 1949 north kerb 1.6–4.3 m south of today's, which
  would move the street, and the registration north of z ≈ −275 is unchecked: `docs/handoff.md`).
- **Seen by the reader only:** three fainter walks, a low wall's shadow, a small lot at Cherry
  Street's north end, a side street south from Fourth Street at x 43–44. One reading: not drawn.
- **Not on the ground:** a black line near x −187 is the seam of two scan regions of the sheet.

**Check.** A still of 1949 from above (`tests/probe.js`) shows the walk on the lawn between the
old road and the car park, and none in 1959.

#### 4.18.2 The lawn south of Tech Tower: its walks dated by the pictures (4 December 2026)

The owner's report of 4 December 2026: "an enormous cross in front of Tech Tower and the Swann
Building, way back in the early 1900s". The model drew today's walks (OpenStreetMap) a piece at a
time from the years of the buildings near their ends (`nearYear`, 5.13), so the two diagonals
across the lawn between Tech Tower, the Swann Building, North Avenue and Fowler Street stood
there from the 1880s. No picture of before 1949 has them.

**The pictures, each read twice** (by me, enlarged; then by an agent given the crops with a 2 m
grid in the frame and the questions, not my answers; its answers kept in the session's notes):

| Picture | What it shows of the lawn |
|---|---|
| The students' campus map of 1908 (Junior C.E. '08, `evidence/grant-field/img/gta-gtanno190809-000a.jpg`) | No walk across the lawn ("CAMPUS."). Bands of three to five wavy lines inside its west, north, east and south edges, with gaps; the map has no legend (walks, a drive or planted borders). |
| The bird's-eye drawing in *The Blue Print* of 1915 (`bp1915-birdseye.jpg`; a drawing, not registered) | One straight diagonal from steps at the corner of North Avenue and Fowler Street to the back of the lawn, a little west of the tower, where it meets a curving drive with steps up to a terrace. No walk along the east side inside the lawn. |
| The aerial photograph of 1 March 1949 (registered, `evidence/grant-field/rectified`) | Both diagonals, about 4 m wide, crossing plainly at about (34, 90): no ring, no bed. One walk, about 3 m, down the east side from the junction at the north-east corner (66, 64), along x 73–80, joining the diagonal in a Y near the corner, where paving opens onto the street corner (80–92 × 128–136). The north-west end of the diagonal is under trees from about (18, 76). Five light discs 4–5 m across (beds or bushes; not walks). |
| The county's photograph of 2000 | A ring round a big tree where the diagonals crossed; the two southern arms leave its south side apart, so the walks make a V there. In the south-east quarter a short white walk beside the diagonal and a white bar across its north-west end (the start of today's walk to the east side; the rest under trees). The north half and the east side under trees. |
| The county's photograph of 2022 | The short walk of the south-east quarter; the east side in shadow. |

**Where the readings agree** (all drawn): no walk across the lawn in 1908; one diagonal in 1915;
in 1949 the X with its plain crossing, the walk down the east side, the junction at the
north-east corner and the paving at the south-east corner; in 2000 the ring and the walks of the
south-east quarter.

**Where they differ, and what was done:**

- The east side north of z 84. Today's map has two walks there, one from the junction at (66, 64)
  and one from beside Knowles Dormitory at (67, 56), meeting at (75, 79). My first reading took
  both for the walk of 1949; the second reading saw one, from the junction. Looked at again: one
  walk, from the junction, and grey ground where the second one starts (68–71 × 56–64). The
  second walk now waits for today's map: no photograph between shows the east side (trees in
  2000, shadow in 2022).
- The ring. The second reading measures it on the photograph of 2000 at 8–9 m in radius round
  (35.5, 86), its arms leaving it 10 m apart. Today's map draws it about 3.5 m in radius round
  (36.5, 89), the arms 5 m apart. Drawn as today's map. Still open: either the ring was made
  smaller after 2000, or the map is off.

**What the model shows.** `WALK_FROM` in `history.js` lists the middle of each of today's walks it
dates. `main.js` sets `from` on the matching way, and the walks, their lamps and the passers-by
read it. What stands inside the lawn's box (benches, a flagpole) waits until 1949 as well.

- Before 1949: an open lawn. The diagonal of 1915 waits until the drawing is registered.
- 1949: the two diagonals; the east walk from the junction; the walks and steps at the north-east
  junction; the paving and steps at the south-east corner; the plain crossing. The crossing is
  two short pieces through the middle (`OLD_STREETS`), shown until 2000. That follows the rule of
  the car park on the Hill (4.18): from the first picture that has it to the first that has
  something else in its place. A gap in the X from 1950 would have shown a shape no picture has.
- 2000: the ring, and the walks of the south-east quarter.
- Today's map only (2026): the second walk down the east side, and the steps from the east walk
  down to Fowler Street (under trees in 1949, 2000 and 2022).

The north-west end of the diagonal (the last 7 m, under trees in 1949) is drawn with the rest of
the diagonal from 1949: the walk cannot have stopped in the grass, and the 1915 drawing has it
reaching the back of the lawn. The drives along the north and west sides of the lawn (service
ways on today's map; the bands of 1908, the curving drive of 1915) are dated by the buildings near
them, as before.

**Checks.** Views from 170 m straight down on 1900, 1949, 1960, 1999, 2000 and 2026
(`tests/probe.js`).

**Open (for Fable, handoff):**

- Register the map of 1908 and the drawing of 1915. With the drawing registered, the
  north-west–south-east diagonal can start by 1915.
- Find when the ring was made. The county's server has no photograph between 1949 and 2000 (11.1)
  and the USGS maps do not draw walks; the photographs in *The Blue Print* and the *Alumnus* of
  1950–1977 that look across the lawn at Tech Tower may show the crossing.
- Date the second east walk and the steps to Fowler Street from a photograph taken in winter, or
  from the ground.
- Read the size of the ring on a recent photograph.

### 4.19 A sheet fitted on street lines: Sanborn sheet 57 and the streets west of Plum Street (December 2026)

Sheet 57 of the 1911 atlas (volume 1) is the ground from Hemphill Avenue south-west to Marietta
Street, between Plum and Wallace Streets: houses, and the Randall Brothers lumber yard. It was
the one sheet round the old campus the model lacked (4.14.2 listed it as "not done"). The record
of the work, with the checks, is `evidence/west-hemphill/rectified/README.md`; what it found
against the model, `differences.md` beside it.

**Why it needed a new fit.** `gen_sanborn.py` fits a sheet on street crossings that still exist
(4.9). This sheet is drawn turned to Hemphill Avenue (sheet-right is about azimuth 150°), and
none of its crossings is where it was: State Street is cut short, North Avenue is a divided
road at Marietta Street, Hemphill Avenue, Plum, Wallace and West Third Streets are gone. The
USGS map of 1954 has the old streets but is 5 m out by itself. Three of the sheet's streets
still run on their own lines, though, between the places where they were altered.

**The `lines` fit.** A sheet's entry may carry `lines`: for each street, its name as
OpenStreetMap has it and two points of its centre line on the fetched sheet (midway between the
block edges: find the edges with a Hough transform on the dark pixels, they are the longest
lines on the sheet). `fit_lines` starts from `ctrl` (two rough points are enough) and fits a
similarity (scale, rotation, shift: a sheet is one drawing) by moving twelve points of each line
onto the nearest point of today's centre line of the same name, repeatedly. Streets in two or
more directions are needed: one direction leaves the sheet free to slide along it. Sheet 57:
State Street (two stretches), North Avenue (two) and Marietta Street; 0.0997 m per pixel
against 0.1004 by the sheet's own scale bar; mean residuals 0.5 to 2.4 m per line.

**Checks that were not in the fit**: Plum Street's nine houses and kerbs on the photograph of
1949 (1–2 m); Hemphill Avenue's lot line carried on 300 m along the avenue of the photograph and
onto sheet 58's lot lines (0.6–3.5 m); the USGS map of 1954 (5 m, its own accuracy). A street
called "Plum" on the sheet first pulled the fit to a scale of 0.114: it is not the Plum Street
of sheet 58 but the block south of Hemphill Avenue, 43 m further west. Names on two sheets are
not proof of one line.

**What the tool learned** (all in `gen_sanborn.py`):

- **Numbers that keep.** `history.js` names Sanborn buildings by number (`SB_GONE`, `SB_NAMED`,
  `stages`). A building now keeps the number it had in the last `sanborn.json` (matched by its
  outline); new ones are numbered on from the highest; the report says how many kept theirs and
  lists any that are no longer made. Add a sheet at the end of `SHEETS`' 1911 entries.
- **Re-running against today's catalogue.** The tool had last run before the Hill's work; run
  again, it lost four buildings and the ends of two more, for three reasons, each now handled:
  stage units and traced photographs are not buildings to match a Sanborn outline to; a lost
  building drawn as parts is the union of its parts; where two records overlap the larger one
  counts too (`Grid.under`). The grid's origin keeps its old fraction of a metre, or outlines a
  few pixels wide pair up differently across the editions.
- **`not_today`**: streets of the sheet that are gone although today's map has something on
  their line (a car park's drives made West Third Street "75% still there"; Tech Parkway lies
  on Hemphill Avenue's last 150 m).
- A street tuple may end with a width in metres (Technical Place, 5 m).

**Streets' years.** The tool ends an old street when a recorded building crosses it, or keeps it
while the buildings along it stand; here the USGS maps say more, and `STREET_FIX` carries it
(a street may now have several corrections: boxed ones for stretches, one without a box for
the rest):

| Street | Shown through | Because |
|---|---|---|
| Hemphill Avenue, sheet edge to North Avenue | 1968 | on the maps of 1954 and 1968; Tech Parkway on the revision of 1973 |
| West Third Street west of Hemphill; Wallace Street's north-east part | 1954 | on the map of 1954, not on the revision of 1968 |
| Plum Street, Hemphill to z 26 | 1968 | Tech Parkway crosses it on the revision of 1973 |
| Plum Street, z 26 to North Avenue | 1983 | still on the revision of 1983; a lawn on the county photograph of 2000 |
| Technical Place | 1948 | the Greybar Electric Building (1949) |

**Today's streets that came later, by name.** A `STREET_FROM` entry may carry `name`: it then
holds back only the street of that name inside the box (Tech Parkway and this stretch of Ferst
Drive, both dashed as proposed on the revision of 1968 and built on that of 1973), not State
Street or North Avenue which cross the same box. Its pavements and cycle track have no name:
whatever of today's walks lies within 22 m of the named street's line waits with it
(`lateNear` in `main.js`).

**Demolished neighbours' houses no longer date today's walks.** `nearYear` gave today's walks,
drives and car parks the year of the first dated building within 30 m, and a Sanborn house
counted: with sheet 57 in, the drives and car parks round the Greybar building appeared in 1911
among the houses. A Sanborn record outside the campus block no longer counts. The ground under
a drive (the land-cover map's "street" channel) now waits for the same year as the drive (a
red stroke in `land3`, `ground.js`), or the hidden drive left a paved trace. An old alley is
there from its map, not from `nearYear` (it would have vanished with this change).

**Found and not put right** (`differences.md`): sheet 58's west third sits about 7 m east and
4 m south of the photograph of 1949 in the model (it has no control west of Cherry Street);
the Greybar building's west 28 m are later than March 1949 (four houses still stand there on
the photograph); five houses on West North Avenue are bare lots on the photograph; the
photograph itself is 7–16 m out west of x −300 and must be fitted on this ground before
anything is traced from it.

### 4.20 Streets by the USGS maps (`gen_streets.py`, December 2026)

Today's streets were drawn in every year unless a Sanborn house lay on them, a `STREET_FROM`
box said otherwise, or they lay in West Campus (a rule of thumb: "from 1966"). The four USGS
editions that `gen_topo.py` registers (1954, revised 1968, 1973, 1983) draw every street, also
inside the built-up tint, so they can say which of today's streets were not there yet.
`tools/gen_streets.py` reads them along every street of today's map (1,543 ways, 207 km) and
writes `gatech/data/streets.json` and `tools/data/streets_report.md`.

**The reading.** Each way is cut into stretches of about 30 m. Along a stretch the map is
sampled every 2 m at offsets of up to 14 m to the side (24 m for purple: a revision's plate
lies up to 20 m off the black). Ink is read in three kinds: black in the red channel, against
the local paper (contours and the tint stay light there; the map of 1954 prints its casings
thin and brown, so black is read generously), the purple of a photorevision, the red fill of a
main road. A stretch reads

- **drawn** where two casings 6–14 m apart with clear paper or red fill between them run along
  it, or a band of red fill, or a purple line or band (but not purple across more than 22 m of
  the width: that is a building block or lettering);
- **not drawn** where no line of any kind runs along it at any one offset;
- unclear otherwise, which says nothing.

Calibration (in the report): of 1,050 stretches of streets that are certainly old, none reads
"not drawn" on any edition and 94% read "drawn" on the map of 1954 (100% on the later ones);
of the same lines moved 38 m to the side (mid-block), 2.5–3.4% read "drawn".

**What is written.**

- A stretch on **none** of the editions (all four "not drawn"; two stretches in a row, or a
  whole short street): 56 stretches, 4.2 km (Atlantic Station's streets, Centennial Place,
  the realigned Williams Street, Northyards Boulevard, the new streets of the housing estates
  rebuilt since). The model shows it from the first dated building within 40 m, and not before
  1984: the year after the last edition that does not draw it. Ten of them were looked at on
  the sheets; all were right.
- A stretch **first drawn on a revision** is only a candidate. Of nine, five were something
  else in purple (a freeway ramp beside the street, the hachures of a cutting, a ground
  pattern), so each is looked at on the sheets (`--debug` writes them) and entered in the
  tool's `REVIEW` table: kept, or left out with what the sheet shows. Four are kept, all of
  1983 (McAfee Street, a block of Ted Turner Drive, West Marietta Street's new line, one
  unnamed street); one not entered is not written.
- Everything else (146 km drawn on the map of 1954; 57 km unclear) is left as it was: shown in
  every year. "On the map of 1954" says nothing about the years before it.

**Read by eye, in `history.js`.** The campus's own new streets are dated by hand, as sheet 57's
were (4.19), and the tool leaves their boxes alone (`HAND`): Tech Parkway (1973); Ferst Drive's
south side, now round the south-west corner as far as the street on the west side (dashed on
the revision of 1968, a road on that of 1973); and Ferst Drive's north-east curve down to Fifth
Street (house blocks on the maps of 1954 and 1968, the curve on the revision of 1973). The
drive's west and north sides lie on streets the map of 1954 already draws.

**The West Campus rule is gone.** `roads.js` and `blueprint.js` gave every street of West
Campus the year 1966. The maps say otherwise: Eighth, Ninth, Curran, McMillan and Means
Streets, Turner Place and the others are on the map of 1954 (the neighbourhood's grid), and
the two streets that did come with the campus are dated above. They are now shown like the
rest of the city's streets.

**In the model.** `main.js` loads `streets.json` into `mapLate` (a line, a year or "after
1983", the street's name). `sbUntil` holds back the street of that name within 2.5 m of the
line (so a street crossing it is not cut); `lateNear` holds back what lies within 14 m of it
(its pavements, lamps, parked cars, the walks beside it), and `ground.js` gives the ground
under it the same year (`from.late`, `land3` red). The plan view follows through
`app.streetUntil`.

**Not done.** The 57 km that read unclear (a quarter of the streets: thin print, lettering
over the line, streets that were realigned a few metres); the streets of the map of 1954 in the
years before it (the Sanborn key maps of 1886–1911 are the sources: plan, 6.1); street names by
year (Ferst Drive's west side is labelled so in 1930); the county photograph of 2000 as the
first source for the 56 stretches, which would replace "the first dated building beside it".

**The unclear stretches looked at (3 December 2026).** The pieces read unclear were sorted by
their scores: where the map of 1954 reads no road (road score under 0.35) and a later edition
draws one, runs of two pieces or more (80 runs) were cut from all four editions (260 m, the
line marked 7 m beside itself) and looked at. Most are on the map of 1954 after all (a faint
casing, lettering over the line, a street widened in purple on its old line, Central Park
Place on Fort Street's). 22 runs are not: entered in `HAND` with the year the sheets show
(the streets laid over Terminal Station's yards, Centennial Olympic Park Drive (then Techwood
Drive's extension) and Martin Luther King Jr. Drive, on the revision of 1968; 10th Street
Northeast's middle block, Glendale Terrace and Dr. Thomas W. Cole Jr. Way, 1968; Northside
Drive's realigned curve, McAfee Street, Juniper Street, Renaissance Parkway and West Marietta
Street's realignment, 1983), and 6 on no edition (Atlantic Station's 18th, Tower and 17½
Streets and 17th Street's extension: rail and steel-works buildings on the sheets).
`gen_streets.py` now takes a `HAND` stretch as looked at (it needed a `REVIEW` entry
before). Result: 1.88 km first drawn in 1968, 0.80 km in 1983, 4.86 km on none; unclear 53.9
km. Left unclear on purpose: the freeway interchanges' purple (Freedom Parkway, Ellis Street),
single pieces (about 30 m each), and pieces that read faintly drawn on 1954 (road score
0.35–0.5) or empty on every edition (mostly lettering or the tint on old streets).

#### 4.20.1 Stretches on no edition, dated on the county's photographs (4 December 2026)

The 64 stretches on none of the four editions (4.86 km: Atlantic Station, the streets round
Centennial Place and the Westside, a few drives) were shown from "the first dated building beside
it after 1983". Each was looked at on the county's aerial photographs (`tools/aerial_crop.py`,
4.7.2b; the years 2000-2022 its server has), cut along the stretch with the line marked, at full
size:

- on the photograph of 2000: shown **by 2000** (the first photograph; the street may be older);
- absent in 2000: shown from the **first photograph that has it**, the ones before named with what
  they show instead (a yard, graded ground, a building site);
- on none of them through 2022: **today's map only** (2026).

Each goes in `HAND` with that year and the photographs named in `why`. A `HAND` year after the
last edition is a photograph's year: `gen_streets.py` applies it only to a stretch read as on no
edition (`photo` in the run), and the report counts these apart ("dated on the county's aerial
photographs").

**The second reading.** The 33 stretches whose year moved by more than a decade were read again
by two agents, given the sheets and the question, not my answers. 26 agree, among them 18th Street
at Atlantic Station in two pieces (its east end a street on the photograph of 2003, the rest a
building site until 2005) and two stretches of 15th Street Northeast that no photograph through
2022 shows (a warehouse, a car park and a building site: today's map only). Kept with the
reader's caveat: Paschal Boulevard's east-west drive (a drive between head-in stalls, or a parking
aisle), a stretch of Postell Street (a concrete strip 4.5-5 m wide: an alley or a broad walk) and
Northyards Boulevard (along its middle 60 m the drive of 2003 lies 3-16 m south of today's line;
the photographs of 2003 are blurred and off by 5-8 m, in different directions on different
sheets). **Seven read differently, left as they were** (from the first dated building beside
them), both readings here:

| Stretch | My reading | The second reading |
|---|---|---|
| Paschal Boulevard NW, the short east-west piece (x -1776…-1712, z 1646) | a drive, by 2000 | a paved parking court in front of the townhouses, stalls on its north side, both years |
| Lindsay Place NW (x -2013…-1921, z 634) | not there 2000-2010 (trees, then a faint track); a lane in 2012 | hidden 2000-2007 (canopy, branch shadows); a faint lane 4 m wide in 2008, plain from 2010 |
| Beeline Boulevard (x -1581…-1490, z -1348) | by 2000 | a worn asphalt lot and a building in 2000, a concrete yard in 2003: no street |
| Vidalia Lane NW (x -1317, z -1324…-1258) | by 2000 | trees, then a gravel lot with parked cars |
| Electric Avenue, its north piece (x -954…-923, z 1829…1860) | by 2000 | it crosses a wide street, then a small car park over planted islands |
| McGill Place NE (x 1730, z 842…899) | by 2000 | the loop aisle of an apartment car park |
| 14th Place NE (x 1447, z -1668…-1532) | by 2000 | an entrance drive at the south end, the side of a small car park, trees over most of it |

Result (`tools/data/streets_report.md`): 58 stretches (4.34 km) shown from a photograph's year: 23
by 2000, 8 from 2003, 15 from 2005, 2 from 2006, 2 from 2008, 3 from 2010, 2 from 2020, 1 from
2021, 2 today only. 7 (0.52 km) still wait for the first dated building beside them.

### 4.21 The audit: how each building is known (`gen_audit.py`, December 2026)

The accuracy plan's section 8. Every record now has an evidence class, `evidenceOf(r)` in
`catalog.js`: **picture** (its outline from a registered map, plan or photograph of its years),
**dated** (a source gives the year; today's outline), **seen** (no year: shown from the first map
or photograph that has it), **today** (nothing earlier shows it) and **rule** (the 1,393
schematic West Hemphill houses; Home Park's 357 houses shown from 1925). Home Park's houses also
carry `seenOwn`, their own first evidence, for the switch below.

```
node tools/dump_catalog.mjs gatech --audit > /tmp/audit.json   # the page's catalogue with `ev`, `seenHow`, `own`
python3 tools/gen_audit.py gatech /tmp/audit.json              # writes tools/data/audit_report.md
```

The report counts the classes by precinct (the plan's eight, as rough boxes in `PRECINCTS`) and
era, lists the unnamed map shapes with what a look at the pictures found (`CHECKED`), and lists
Georgia Tech's buildings without a recorded year. Totals (3 December): 970 picture, 547 dated,
6,152 seen, 137 today, 1,750 rule (main records, parts and hidden ones left out).

**The map shapes, checked first** (each on the four USGS editions and the county's photographs of
2000–2015): no phantom among them, but three kinds of error (`CHECKED` says what to do; the
duplicates and the ends were acted on 4 December, 4.21.1; Neely and the wrong building, 4.21.2):

- *Duplicates*: `map-t16`/`t17` are North Avenue Presbyterian Church, already drawn in today's
  outline; both are shown 1954–1984.
- *Ends too early*: five shapes first drawn in 1983 (`t20`–`t23`, `t25`) are shown 1983–1984
  ("not recorded, on the maps until 1983"), but they stand on the photographs until 2003–2012.
  The rule "shown through the last evidence it stood" wants them to the last photograph.
- *Wrong building*: `lost-neely` is drawn on the 1983 shape at (−345, −661), which is the large
  flat block that stood to 2005–07, most likely the Electronics Research Building (1966; the
  Marcus building went up on its site, Wikipedia). The reactor's dome (about 25 m across, near
  (−313, −750)) is `map-t22`, standing to 2005, and the block north of it `map-t21`, to 2012
  (Wikipedia: "the remainder removed as of 2015"). Acted on 4 December: 4.21.2.

**Not done yet**: the app switch "only what a source of this year shows" (the plan's third
point); checking the "seen" records beyond the map shapes. (Acting on `CHECKED` for Neely, once
listed here, is done: 4.21.2.)

#### 4.21.1 The map shapes acted on (4 December 2026)

Opus task 8: the `CHECKED` entries above for the shapes of the USGS maps. I looked at each again
on the four editions and the county's photographs (crops at 0.25–0.5 m a pixel, enlarged); a
second reader was given the crops and the questions, not my answers. The two readings agree on
every date. Where they differed on a line, the line both support was taken, or the shape was left.

**The table.** `MAP_AUDIT` in `history.js`, keyed by the shape's id (`t1`…`t28`, the order of
`data/topo.json` `lost`), is read where `catalog.js` builds the shapes that stand no longer (the
loop over `mapLost`). As with the Sanborn ends (`SB_GONE`), `gone` is the first picture without
the building, and the card says the last that shows it:

- `drop`: the shape is not drawn (the value is the reason).
- `ring` with `ringWhy`: an outline in place of the map's; the card says what it leaves out.
- `seen`, `gone`, `why`: the last of the county's photographs that shows it standing, the first
  without it, and what is on its ground then. The card reads "Fulton County's aerial photographs
  show it standing until `seen` and gone by `gone` (`why`)", and the source adds the photographs.
  A photograph's end comes before the maps' and before a later building's.
- `split`: parts that went at different times, each with its own `id` (added to the shape's:
  `map-t20-n`), `part` (the card's first words), `ring`, `seen` and `gone`. The shape's own
  `ring` is then the rest.

**What changed**

| Shape | Was | Now | On the photographs |
|---|---|---|---|
| `t16`, `t17` | a church 1954–1984 | not drawn | 2000, 2003: one building where the maps draw two blocks, North Avenue Presbyterian Church (`r4271534`, drawn from 1900 in today's outline) |
| `t18` | a church, with the staff of the map's cross on its north side | the same, without the staff (north wall at z 503–505) | 2000, 2003: a car park |
| `t20` | 1983–1984 | split at z −851: the south and west part to 2003, gone by 2005; the north block (`map-t20-n`) to 2006, gone by 2007 | 2005, 2006: the north block alone, a building site round it; 2007: a lawn |
| `t23` | 1983–1984 | to 2008, gone by 2010 | 2010: open ground crossed by paths |
| `t24` | to 2002 (the year before the Ford ES&T Building) | gone by 2000 | 2000: cleared ground |
| `t25` | 1983–1984 | to 2008, gone by 2010 | 2010: cleared ground |

**The second reading** (questions and answers in the session's scratch, not kept):

- It agreed on every date above; on what `t16` and `t17` are; on the staff of `t18`'s cross
  (x −1050…−1043, z 485…503, the stem and the street it crosses); and on the church's own north
  wall (z 504–505).
- It put the line between `t20`'s parts at z −851, the north block's south wall on the
  photographs of 2005 and 2006. My first reading had used the notch in the map's outline
  (z −853). Measured again, I read −851 too, and the split is there. It also found that the
  notch is not an edge: the tracing left out darker pixels of the map there.
- It found misfits in outlines that this task did not change (below).

**Checks.** No record that stands in the new years overlaps the lengthened shapes, the parts of
`t20` or `t18`'s new outline (a shapely script over the `--full` dump). The cards were read in the
dump. `CHECKED` says "ACTED ON" for each, and the report (`tools/data/audit_report.md`) gives the
new years.

**Looked at and left** (the task was the ends; these are outlines):

- `t23`: the outline is the 1983 purple blob, about 5 m past the roof on the west and short of its
  north and east corners (the roof about 33 × 30 m, turned 35°; second reading).
- `t25`: the outline covers about half the roof. Lettering is printed over the 1983 purple, and the
  tracing left its dark pixels out (both readings); the purple itself lies 5–8 m north-west of the
  roof (the roof about 37 × 30 m, turned 35°; second reading).
- `t20`: the map's west edge is 3.5–5.5 m west of the roof (second reading only). On the
  photograph of 2000 the building reached further west and south than the map's shape (a west
  wing to x −264).
- `t16`, `t17`: North Avenue Presbyterian Church is drawn from 1900 in today's outline, larger than
  the maps' blocks, which cover only its northern 15–18 m. Whether today's outline held in
  1900–1983 is a question for the church's own record.
- `t21`, `t22` and `lost-neely`: Opus task 9, done the same day (4.21.2).

#### 4.21.2 The Neely reactor and the Electronics Research Building (4 December 2026)

Opus task 9. `lost-neely` was drawn on the USGS shape at (−345, −661) (`gen_topo.py`'s `keep`
named it Neely), 1963–2000, with the renderer's round reactor hall (`reactor`) rising through it.
The audit (4.21) found that shape to be another building and the reactor's dome to be `map-t22`.
I looked again at the four USGS editions and the county's photographs of 2000–2015 (crops at
0.25 m a pixel, enlarged, with a 2 m grid) and read the sources. A second reader was given the
crops and the questions, not my answers (its notes in the session's scratch, not kept). The two
readings agree on every year and on the dome; on the outlines they agree within 1.5 m.

**What changed**

| Record | Was | Now |
|---|---|---|
| `lost-neely` | the shape at (−345, −661), 1963–2000 | the reactor's dome: a circle 25.4 m across centred at (−312.75, −745.7); 1963, standing on the photograph of 2006, gone by 2007 |
| `map-t22` | a 1983 shape, 1983–1984 | not drawn (`MAP_AUDIT` `drop`): it is the dome, `lost-neely` |
| `map-t21` | 1983–1984 | to 2012, gone by 2015; the card says it was part of the Neely centre |
| the shape at (−345, −661) (`t26`) | Neely | `lost-elecres`, the Electronics Research Building: 1965, standing on the photograph of 2006, gone by 2007; outlined from its roof on the photograph of 2000 |
| `181`, the Marcus Nanotechnology Building | "on the site of the Neely Nuclear Research Center (1963–2000)" | "on the site of the Electronics Research Building (1965–2007)" |

`MAP_AUDIT` has a new field, `what`: a sentence the card adds after its first (what the building
was part of). `LOST` records already take `round` (a circle about `at`), so the dome needed no new
code. `gen_topo.py`'s `keep` now names the shape at (−345, −661) "Electronics Research", and
`topo.json`'s `t26` says the same (one field, as a re-run writes it).

**The dome** (`lost-neely`)

- Circles fitted to the dome's edge on each photograph (the bright roof against its shadow and
  the ground): 2000, centre (−312.75, −745.72), 25.44 m across (78 points, rms 0.15 m); 2005,
  (−310.7, −746.5), 25.1 m; 2006, (−315.5, −745.9), 28.2 m (rms 0.42 m); 2003, (−317.4, −751.7),
  26.9 m (blurred, and the whole photograph lies 4–5 m north-west). The outline is the fit of
  2000, the sharpest. The second reading: centre (−313.0, −745.6), 26 m across; standing on the
  photographs of 2000, 2003, 2005 and 2006; gone on that of 2007 (bare earth, an excavator).
- The year: 1963, the Fact Books' building 87 ("Neely, Frank H. Research Center", 1963, listed in
  every edition to 2011; 87A, "Neely Storage Facility", 1979, to 2005), and Wikipedia ("The
  research reactor would be completed in 1963"; infobox: completed 1963). Wikipedia's infobox
  gives 2000 for the demolition; the photographs show the dome standing until 2006.
- The Blue Print's photograph of 1974 (Academics p. 49) shows a white round hall with vertical
  ribs and no windows, its walls taller than its low dome, and a tall stack beside it. The page's
  gutter cuts the hall, so its height can't be measured there. Wikipedia's infobox gives one
  floor. The record is now one floor with plain walls (`look: 'mech'`, the style without
  windows; until now `concrete`, three storeys, which drew three rows of windows) and keeps its
  height, 13.2 m to the top of the dome, as before. The renderer's dome (`roof: 'dome'`) rises
  min(0.55 × 25.4, 0.5 × 13.2) = 6.6 m over walls of 6.6 m: lower walls and a higher dome than
  the photograph's. A dome rise of its own for a record is a renderer change (handoff, Fable).

**The block north of it** (`map-t21`): standing on every photograph from 2000 to 2012, gone by
2015 (landscaped ground with a curving path), in both readings. Wikipedia: "The reactor building
was torn down after the decommissioning, with the remainder removed as of 2015"; its coordinate
(33.779609, −84.39815) falls on this block, at about (−313, −777) (from `osm.json`'s origin, to a
few metres); the Fact Books list building 87
after the dome had gone (the editions of 2007–2011). It is shown until 2012, gone by 2015, and its
card says that it was part of the centre and outlived the dome.

**The Electronics Research Building** (`lost-elecres`)

- Which building: the Georgia Tech Alumnus of November/December 1964 (SMARTech 1853/51109,
  p. 33): "Construction is already underway on this building which will be between State Street
  and Atlantic Drive, facing Sixth, just south of the Frank H. Neely Nuclear Research Center".
  The outline lies between today's State Street (x about −405) and Atlantic Drive (x about −279),
  south of the dome; whether the street along its south side (Ferst Drive today) was Sixth Street
  then is not checked. Wikipedia's Marcus Nanotechnology Building: "constructed on the site of the
  Electronics Research Building, the former home of GTRI's Information and Communications
  Laboratory"; "The Electronics Research Building, established in 1966, was demolished, and
  construction began in Fall 2006/Spring 2007". On the photographs of 2000–2006 it is the only
  building on that site.
- The article also gives: "Two of the three floors will be ground level" (the lot has "a sharp
  drop-off"); "should be completed by September, 1965"; "designed by Bothwell and Associates,
  Architects"; about 55,000 square feet for about 125 researchers; foundations for two more floors
  and radar on the roof; Georgia Tech red brick with oyster-white precast panels and tinted grey
  glass.
- The year: 1965, the Fact Books' building 79 ("Electronic Research", 1965, listed to the edition
  of 2007). Wikipedia gives 1966. The Station's advertisement in the Alumnus of September 1966
  (1853/51137, p. 17: "Available on the campus now are excellent facilities") shows it in a
  drawing lettered "Electronics Research Building, Georgia Institute of Technology, Bothwell and
  Nash Architects" (in the Yearbook for 1966, `alum51137_p17_50_67`). The card gives 1965 and says
  that Wikipedia gives 1966. Standing on the photograph of 2006, a building site on that of 2007.
- The outline is the roof on the photograph of 2000. My reading: x −375.7 to −310.4; z −678.8
  on the north; on the south −650.1 west of x −344 and −648.4 east of it. The second reading:
  x −376 (−377) to −310, z −680 to −650. The map's shape is turned 3.6° and falls 3–7 m short on
  the north and 4–5 m on the east. Each edge moves from the map's line only as far as the nearer
  reading (4.14.4); that is mine everywhere, within 0.5 m.
- The height: two storeys (`lv: 2`, 9.2 m), as the drawing of 1966 and the Blue Print's
  photograph of 1974 show the street front. The article's three floors, two of them at ground
  level, mean the other side may show three. Not measured.

**Leads, not on the cards**

- Georgia Tech's own history of the reactor, as a search engine quotes it: the contractor began
  dismantling in November 1999, and "in 2013, the remainder of the Neely building was
  demolished". That agrees with the photographs (the block stands in 2012), but the network proxy
  refused the page (me.gatech.edu), so it is not read and not used.
- The American Nuclear Society (October 2025, as a search engine quotes it): the Neely building
  was "demolished in early 2010". The photographs contradict it (the dome was gone by 2007; the
  block stands in 2010 and 2012). Not used.
- Wikipedia (both articles read through its API on 4 December, two requests): the reactor ran
  "from 1961 until 1995" and "was shut down in 1988"; it "was defueled due to safety concerns
  related to the nearby 1996 Summer Olympics events" and "decommissioned in November 1999". The
  card uses only the last two, which do not conflict. "The building that housed the reactor was
  demolished to make way for the Marcus Nanotechnology Research Center": its site was part of
  that building's site in 2007, but the Marcus building stands on the Electronics Research
  Building's ground; the dome's became a lawn (2010–2012).

**Looked at and left**

- The campus map of 1972 (the crop of task 8, registered as for `map72-*`) draws all three: the
  block, the dome (a dark circle) and the Electronics Research Building, the map's shapes
  roughly 8–9 m west and 8–11 m north of the photographs' here (by eye on the crop). `map-t21` could appear from 1972, not 1983: an
  11-year move, which wants a second reading, and the map shapes have no field for a first year
  from the campus map yet (`first` = the first USGS edition or a Sanborn sheet). The same may hold
  for the other shapes first drawn in 1983 (`t20`, `t23`, `t25`). Written down as Opus task 10
  (and in the handoff). The USGS maps of 1954–1973 draw none of the centre's buildings nor the Electronics
  Research Building, so their absence there proves nothing (10.2).
- The block's own year: the Radioisotopes Laboratory was dedicated on 7 January 1959 and the
  reactor completed in 1963 (Wikipedia); which of the centre's buildings the block was is not
  recorded.
- `map-t21`'s outline is the map's. It covers only the north half of the building (to z −777;
  the roof reaches −765, its east wing −760) and lies 4–5 m west of the roof (both readings). The
  readings differ on the wing's west edge (−312 or −306), so it is not re-outlined.
- The dome's proportions and its ribs (above), and its colour: `mech` walls are grey, the
  photograph's white. buildings.js's `reactor` branch is now unused (handoff, Fable).
- A render of 1990 (eye level and from the air) shows the dome as a plain round hall under its
  dome, the block north of it and the Electronics Research Building south-west. It also shows a
  box of rooftop plant on the dome's apex: the random plant of the bigger flat roofs does not
  leave out `roof: 'dome'` (so `seen-crcdome00` has it too). A renderer change, left for Fable
  (handoff).
- The drawing of 1966 is in the Yearbook but not on `lost-elecres`'s card. The Blue Print's
  photograph of 1974 can't be used as a picture: that volume prints a copyright notice (6.23.12).
  Its facts can.
- The record's look is `concrete` (the white wing). The brick block of the drawing is not shown
  apart.

#### 4.21.3 Domes: their own rise, no rooftop plant; a gable across the shorter side (7 December 2026)

Fable's renderer items from 4.21.2 and 4.14.3 (`buildings.js`, `catalog.js`).

- **No rooftop plant on domes.** `flatRoof` leaves out `dome` with the other pitched roofs: the
  random air handlers stood on the apex of Neely's dome and of `seen-crcdome00`.
- **`domeRise`** (a `LOST` or `TRACED` record, metres): the dome's own rise, where a source gives
  its proportions; without it the rule stays (half the height, at most 0.55 of the half-span).
  With it the walls keep at least a tenth of the height.
- **`wall`, `domeC`** on `LOST` and `TRACED` records: the wall's and the dome's colour, as
  buildings of today's map have them.
- **Neely** (`lost-neely`): `domeRise: 3.3` (walls of 9.9 m under it), white walls and dome. The
  13.2 m is still not measured, and neither is the rise: the photograph of 1974 only shows the
  walls taller than the dome, and the card says so. Tried and left: the hall's shadow on the
  county's photograph of 2006 (leaf-off, sharp). The one building near it that the survey of 2018
  measured is the North Campus Parking Deck (10.3 m), and its shadow runs about 12° west of north
  while the lines beside the dome run about 30° west: either they are not shadows or the mosaic
  changes frame between the two, so the deck's sun cannot be carried to the dome. A height from
  that photograph needs a known height inside the dome's own frame.
- **The air dome of 2000** (`seen-crcdome00`): all dome (`domeRise: 9` of its unmeasured 10 m),
  white, no windows (`mech`): it was drawn with a storey of windows under a half-height dome.
- **`reactor`** (the round hall the renderer drew through the old Neely shape) is removed.
- **`ridge: 'across'`** (a `TRACED` record; in `HOUSES49` the option of the same name): a gable's
  ridge over the outline's shorter side. `h49-br-n4` is now a gable facing north, as its shadow
  on the photograph of 1949 has it (a roof rising to a point would throw the same shadow; the
  card says so). The rise comes from the span the ridge crosses.

### 4.22 Russ Chandler Stadium from the photographs and the survey (5 December 2026)

At the owner's request ("the baseball stadium needs updating, for realism and accuracy"). Before,
the ballpark was a diamond painted from 1930 at today's place, a parametric outfield arc of 122 m
that ran across Fowler Street's sidewalk, three long stands (one of them 10 m inside the field) and
nothing else. Now everything is read off the county's photographs of 2000–2022 and the 2018 survey;
the numbers, with how each was read, are in `evidence/russ-chandler/rectified/measurements.md`,
what stood when in `evidence/russ-chandler/chronology.md`, what is left in its `differences.md`.

- **The pictures.** `python3 -I tools/aerial_crop.py -80 -680 120 -470 --res 0.15 --years ...`
  (every year but 2019, which did not answer) and `python3 tools/gen_roofs.py points gatech -80 -680
  120 -470` (the survey's returns over the box). Laid side by side by year (one rectangle, every
  year in a grid) they date the changes; heights and wall lines come from profiles of the survey's
  returns across a stand (height against the distance across, two-metre slices along it).
- **What they show.** The photograph of 2000 has the 1985 grandstand and another diamond: home
  3 m from today's and the field turned 8° (its grass square's edges run north–south and east–west),
  inside rounded walls with a pale track. The rebuilding of 2002 laid the field again. The
  photograph of 2003 has today's diamond inside rounded walls (right field at x 77); that of 2006
  today's walls (right field 83.3, a straight 45° wall in centre field; 2005's picture is too dark to
  tell). The light towers' shadows are on every photograph from 2003 and none on that of 2000. The
  third-base hall is on the photograph of 2020 and gone on that of 2021, where two flat-roofed blocks
  (Champions Hall) are roofed.
- **The data** (`BALLPARKS` in `history.js`, comment at its head): `layouts` (home plate, the line to
  centre field, the walls' line, the track's width and colour, the mower's stripes), `walls` (tops
  as surveyed: 2.47 m in the outfield, 1.15 m in front of the stands), `rakes` (four corners, the
  height at the front and back), `halls` (a gable along the ring's first edge, or a flat top),
  `lights` (the lamp banks' places and heights), and the schematic `stands` of the years before
  the photographs (placed so that they face that year's field and stand off it). Mewborn Field keeps
  its parametric outfield (`fences`, not read from a picture).
- **The renderer** (`landmarks.js`, "the ballparks"): one canvas per layout in the frame's own axes,
  drawn the first time its years are shown and let go once it is on the graphics card (a 2048
  canvas is 16 MB of a phone's memory while it lives); the diamond to the NCAA's sizes (13 ft
  circles at home and the bases, the mound 9 ft, base paths 6 ft, the grass 3 ft inside the lines,
  the skin 95 ft round the rubber); walls as boxes on the field's level; rakes as stepped treads
  between the front and back edges (their faces turned up whichever way the front runs) in the
  stands' shader, a new seat tone 4 (navy chair-backs, the photographs' dark seats behind home); the
  halls in brick with grey standing-seam roofs (the history: "rebuilt in brick"); the light towers'
  lamps on the night switch with Grant Field's (`litMats`).
- **Measured, not guessed.** The blocks of 2021 have no survey: the north block's height is read
  from its shadow against a light tower's on the photograph of 2022 (8.7 m above the ground north
  of it); the south block's shadow cannot be read, and it is drawn at the north block's height,
  as the data's comment says. Before 2000 nothing shows the field: the diamond is drawn as in
  2000, without walls (`placed`), and the stands of 1930–1985 stay schematic.
- **Pitfalls.** Height above an interpolated ground lies over stands (the ground is made under the
  seats from the street and the field): profile absolute heights instead. A line fitted to the
  survey's low returns along the third-base side took the seats' front for the wall at its north
  end (6 m out): check a fitted wall against the photograph's track. The photograph of 2017 lies
  about 2 m west of the survey; read positions on the survey or on 2022.

### 4.23 Things that are not buildings: the survey's "trees", OSM's classes, ground rules (5 December 2026)

At the owner's request, after 4.22: is the ballpark's trouble a larger one? Yes, in one way: the
audit (4.21) counts buildings only, so nothing else drawn (fields, tracks, pools, car parks,
plazas, stands, walls, masts, trees) had ever been held against a picture. The general lesson, the
method for any place, a checklist and the sweep's results are in **`docs/mapping-findings.md`**:
read it before modelling anything that is not a building. In short:

- **The survey's "trees".** Lidar class 5 is "tall and not a roof": masts, lamp banks, roof
  plant, building sides, footbridges, a billboard. Of the 160 tallest, thinnest crowns, 88 are not
  trees on the photograph of 2018; they are `NOT_TREES` (`gatech/js/data/canopy.js`) and
  `trees.js` drops them, and any crown within 4 m of a `BALLPARKS` light tower (after the crown's
  random draw: the other trees keep their years). Review: `tools/data/canopy_review.md`.
- **OSM's classes.** `leisure=track` round the whole of Roe Stamps Field (turf) drew a 16,000 m²
  red slab; `AREA_FIX` in `tools/gen_osm.py` drops it (and `osm.json` was patched alike). Two
  other "tracks" are on roofs, hidden.
- **Ground rules.** Tracks fade in 1958–1966, pools come in 1950, car parks with the nearest
  building: rules, not records (`ground.js`); written down in the findings, left as they are.

The contact sheet that did the review (any list of points; one 40 m crop each, at the survey's year):

```
# boxes.txt: one "x0 z0 x1 z1" per line, 40 m round each point
cat boxes.txt | xargs -P 8 -L 1 sh -c 'python3 -I tools/aerial_crop.py $0 $1 $2 $3 --res 0.2 --years 2018'
# then paste tools/.aerial-cache/crops/2018_<box>_0.2.png 8 to a row at 200 px, a red circle of
# the crown's radius at its centre and "index h r" in a corner, 48 to a sheet; judge each by eye
# (a mast throws a thin shadow; roof plant sits on a white roof; a crown has texture).
```

#### 4.23.1 Griffin Track's year and Grant Field's lights after 2003 (5 December 2026)

Opus task 11, first part (`docs/mapping-findings.md` Part B, applied).

- **Griffin Track from 1985.5.**
  - The source: the track & field media guide of 2008-09 on SMARTech, "originally built in the
    summer of 1985". The athletics site itself was not reachable.
  - Agreeing evidence: a street crosses the site on the USGS map of 1983, and the photograph of
    2000 has the track.
  - New: `AREA_FROM` in `history.js`, an OSM track or pool with a recorded first year.
    - `ground.js` paints the year into land3 red with the same edge as the area's mark.
    - The shader divides one by the other, so the year reads whole at the soft edge. No rim is
      painted on the grass round it, unlike the plazas' `GROUND_FROM`.
    - Without an entry, the old rules stay: tracks from the 1960s, pools from 1950.
  - The infield's pads wait with the track (a `GROUND_FROM` box).
  - Left, in `evidence/griffin-track/chronology.md`: the surface turned from red to pale between
    2012 and 2015; the grandstand of 1987 and its replacement; the corner poles from 2015.
- **Grant Field's lights after 2003.** Before, every light piece ended in 2003. Read on the 2018
  survey (class 5, clustered and profiled) and on every photograph at 0.1 m
  (`evidence/grant-field/rectified/lights-2003.md`):
  - the west gantries of 1967 kept to today, at their measured places;
  - the east racks moved to the deck's rear top, where the Blue Print of 1974 and the survey put
    them;
  - four corner poles from 2005, in a new `pole` style;
  - the racks' banks are their measured size (`bank: [w, h]` on a `rack`).
- **Pitfall.** A light piece drawn on a stand must stand on the stand as drawn, not only where
  the survey puts it. The 1962 deck as drawn ends 3 m short of the survey's rim, so a rack at the
  survey's x floated; it is set on the drawn rim, and the data says so.

#### 4.23.2 Mewborn Field, the softball field (5 December 2026)

Opus task 11, second part: the parametric outfield (`fences: [61, 67, 61]`) replaced by the field
as the photographs and the survey show it (`evidence/mewborn/chronology.md`).

- **Years.** Dedicated on 10 March 2009 (the 2014 softball guide on SMARTech). The photographs of
  2000–2008 show a car park; every one from 2010 shows today's field (the grass's edge the same
  within 0.5–1 m, 2010–2021). One layout, from 2009; the lights from 2010.
- **Shape.** Home plate and the foul lines off the chalk of 2021; the walls' line off the warning
  track's outer edge, checked against the lidar's fence tops (they agree to about 1 m); the
  grass's own outline (`turf`, new) because the foul ground is dirt; the whole infield dirt
  (`skinned`, new). The outfield fence 2.4 m.
- **Six light poles.** The lidar missed them (slender poles, 2.3 returns a square metre). They
  stand on every photograph as lamp banks seen from above, and their shadows give the heights:
  - the sun's height on each photograph from Russ Chandler's first-base pole (known from the
    survey): tangent = its lamps' height / its shadow's length on the field;
  - a Mewborn pole's lamps = its shadow's length × that tangent (+ a roof's height where the
    shadow ends on a roof). Three poles measured on two or three photographs each agree within
    0.5–1 m (19.3–20.4 m); the other three are drawn at their mean and the data says so.
  - The shadows of two photographs with different suns cross at the pole's foot: a check on the
    position read from the banks (1.5 m apart for the one done).
  - `aim` (new): the lamps face a point this far from home plate (30 m here; 55 by default).
- **The ground.** The model's elevation model under the field is older (the car park's slope,
  3 m across it), so the paint was buried on its east half. `level` (new, in `BALLPARKS`) levels
  the field at the lidar's height in every year (`addFlat` now takes a measured height).
- **Two catalogue fixes.** The dugouts stood 9 m tall: the lidar classed their roofs as
  vegetation, so no lidar height and two storeys by default; now 2.1 m (`BY_ID`). The third-base
  dugout, read by `gen_aerial.py` on the photograph of 2000, is now seen from 2010 (`air`, new in
  `BY_ID`: a corrected first and last photograph year).
- **Lessons** (added to `docs/mapping-findings.md`):
  - a small building with no lidar height may be drawn far too tall: check the returns'
    classes;
  - the elevation model may predate a field: compare it with the lidar's ground before
    painting;
  - slender masts need the photographs' shadows, not the lidar.

#### 4.23.3 The lone survey crowns of 16–24 m (5 December 2026)

Opus task 11, third part (`docs/mapping-findings.md` C1, left).

- **Chosen.** Of the crowns the high quality draws, those of 16–24 m and at least 3 m round with
  three or fewer crowns in the 25 m cells round them (`around()` in `trees.js`): 107 of 8,501.
- **Looked at** on the photograph of 2018 by the contact sheet of 4.23 (40 m round each at
  0.2 m), the doubtful ones again at twice the size.
- **Found.** 82 trees; 4 unclear (in a building's shadow, kept); 2 at Russ Chandler's light
  towers (already dropped); 19 not trees: 4 plant on a roof, 3 building sides, 4 streets, 3 lamp banks on fields, 2 masts, a billboard, a pole sign
  and a covered walk. Added to `NOT_TREES` (the second block); the list with the trees:
  `tools/data/canopy_review.md`.
- **Rate.** One in six of the lone ones was not a tree (against three in four of the thin ones
  of 4.23). The 8,394 crowns with four or more round them were not looked at: a crown among
  others is far more likely a tree. The next sheet would be the 113 with four round them.

#### 4.23.4 The pools' years (5 December 2026)

Opus task 11, last part (`docs/mapping-findings.md` C3).

- **Looked at.** The 38 pools of 150 m² or more, on every county photograph (2000–2022, at
  0.3 m) and the four USGS editions. To keep the downloads down, one picture a year for each
  cluster of pools within 440 m (16 clusters, 240 pictures), cut into a strip a pool.
- **Found.** The USGS maps draw no pools. Only 5 are on the photograph of 2000. 30 were built
  since: each now has an `AREA_FROM` entry from the first photograph that shows it finished
  (2003–2020). 3 are a pool on today's map only (a play area on a roof, a shaded courtyard, yards
  under trees): from today. The five of 2000 and the 94 smaller pools keep the 1950 rule.
  Table: `tools/data/pools_review.md`.
- **Shader fixes.**
  - A pool waiting for its year left a faint blue rim at its soft edge (water × (1 − pool mark)
    is a quarter at a half-covered pixel). The pool's mark is now subtracted from the water
    instead.
  - `AREA_FROM` years are rounded up in the 8-bit map (0.6 of a year coarse), so an area never
    shows before its record. Griffin Track's 1985.5 now reads as about 1985.9.
- **A building's year.** 1280 West (a 96 m tower) was shown from 2017, OSM's first mapping. Its
  podium's roof pool is on the photograph of 2000, so it now has `air: [2000, 0]` (`BY_ID`).
- **Lesson.** A rule that looks harmless ("pools from 1950") was wrong for 33 of 38. Most of the
  map's pools belong to apartment blocks of the 2000s and 2010s.

### 4.24 A record and a card for things on the ground (7 December 2026)

The findings' C5, task 5 (`docs/mapping-findings.md`): tracks, pools and ball fields were painted
by year but had no record, so nothing could be clicked and the audit could not count them.

- **`gatech/js/grounds.js`** (draws nothing): `buildGrounds(osm)` makes one record for each
  track, pool, pitch, turf and court of today's map and for each layout of a ball field
  (`BALLPARKS`) that has walls. A record has its outline, the first year it is drawn and `ev`,
  how that year is known: `record` (a written source: Griffin Track), `photo` (the first aerial
  photograph that shows it: the pools of `AREA_FROM`, the fields), `map` (today's map only),
  `placed` (a field put where a text says), `rule` (no source: the renderer's rule, a track from
  the early 1960s and a pool from 1950), `none` (pitches and courts, drawn as plain lawn or
  paving in every year, so nothing is shown to date). It reads `AREA_FROM` by the same test as
  `ground.js`'s paint (the box the area's middle lies in), so the card and the paint agree.
- **A click** on the ground where no building is hit (`main.js`, `tapAt`) asks `groundAt` for the
  smallest drawn record under the point in the year shown; `showGround` opens its card. A ball
  field opens its stadium's own card where the places list has one (Russ Chandler Stadium);
  Mewborn Field's says which layout and what it was drawn from (`src`, new in `BALLPARKS`).
  Before its year a thing is not drawn and not clickable. The cards never give a rule as a date:
  "shown from: a rule, not a record", and the text says the model's rule is not a date.
- **The audit.** `node tools/dump_catalog.mjs gatech --grounds > grounds.json`, then
  `python3 tools/gen_audit.py gatech audit.json grounds.json` adds "Things on the ground that are
  not buildings" to `tools/data/audit_report.md`: 15 tracks (6 pieces of Griffin Track by record,
  9 by rule), 132 pools (31 by photograph, 3 today's map only, 98 by rule), 5 field layouts
  (4 from photographs, 1 placed), 79 pitches, 1 turf and 21 courts not drawn as such.
- **Test.** `tests/ground_test.js`: the track today and in 1980, a pool in its year and the year
  before, a pool by rule, both ball fields.
- **Left.** The four big tracks shown by rule (the report lists them: (−1548, 2165), 13,161 m²;
  (−1672, −606); (1072, 1187), a court on a roof; (−1543, 2095)) want their first photograph or
  map, as the pools had. Pitches and courts have records but no card (nothing is drawn of them).
  Car parks, plazas and the walks are not records yet. A pool on a roof is under its building
  for the click (the building's card opens).

#### 4.24.1 The tracks that a rule dated (7 December 2026)

The audit's new section listed nine track areas shown "from the early 1960s" by the renderer's
rule. Each was looked at on the county's photographs (`tools/aerial_crop.py`); all are in
`AREA_FROM` now, and no track is left on the rule.

| where | what the photographs show | shown from |
|---|---|---|
| (−1672, −606), 4,223 m² | a painted loop on the roof of a parking deck west of Northside Drive: woods and a railway spur in 2000, the deck's plain roof in 2010, the loop on 2012 and after | 2012 |
| (−1548, 2165), 13,161 m², and four strips at its south end | a stadium's track at Atlanta University Center, on the photograph of 2000. The USGS maps of 1954–1983 letter "Atlanta University" across the site and draw nothing under it, so nothing earlier dates it | 2000 (there by then) |
| (−1543, 2095), 970 m², and a strip in it | the same stadium's north end: pale ground inside the curve on every photograph to 2018, the track's surface on 2020–2022 (2019 was not fetched) | 2020 |
| (1072, 1187), 1,722 m² | a track round two courts on a roof in Midtown, on the photograph of 2000 | 2000 (there by then) |

Until now the red surface was painted on the ground from the 1960s in all four places: over
woods at the first, and under buildings the model dates later at the first and the last (the
deck from 2014 and the Midtown building from 2017, both "first mapped in OpenStreetMap" though
the photographs have the deck by 2010 and the other by 2000: two of the buildings the
photographs date wrongly, 11.1). A card for a thing on the photograph of 2000 says it was there
by then and may be much older.

### 4.25 The switch "Only what a source of each year shows" (7 December 2026)

The accuracy plan's section 8 asked for it, so that the owner can see what the model places by a
rule. It is a box in the menu ("On the map"), remembered for the visit; `?source=1` opens the
page with it on.

- **What it holds back.** The 1,772 records of the audit's class `rule` (`evidenceOf`): the
  schematic houses of the West Hemphill neighbourhood, which no picture shows one by one (never
  drawn while the switch is on), and the houses of Home Park, shown from 1925 by the
  neighbourhood's history (each from `seenOwn`, its own first map, photograph or survey). On the
  ground, the tracks and pools without a record wait for today's map.
- **How.** `sourceYear(r)` (`buildings.js`). `main.js` `setSourceOnly` sets `BUILD.uSource` and
  calls `applyLife`, which writes each building's first year into the per-building texture for
  both switches (the city hidden, the source only): one place, so they cannot undo each other.
  The contact shadows carry the source year in `aLife.z` (unused until now) and read the
  uniform; the ground shader takes `uSource` for the rule's tracks and pools. Picking goes
  through `shown(r, y)`; `groundAt` takes the switch. No record is changed, so switching off
  puts every year back (the test adds them up).
- **Test.** `tests/source_test.js`.
- **What it showed at once (open, 11.1).** With the schematic houses gone, West Campus in 1950
  has today's walks and car parks on bare ground: paving and walks are dated by the nearest
  building (`nearYear`), which there is a schematic house of 1905–1965. They were always drawn
  so; the houses hid them. The walks and lots inside Ferst Drive's loop want their own years
  (the photographs of 2000 on, the campus map of 1972), as the Hill's got in 4.18.
- **Not done.** Trees, lamps, people and parked cars keep their places (they are sown once, by
  `nearYear`); streets are not touched (they have their own sources, 4.20). The switch does not
  yet hold back a building of the class `seen` before its own evidence year, because those are
  already drawn from it.

### 4.26 The Varsity, and open roofs as open roofs (8 December 2026)

At the owner's request (realism; "the Varsity needs to be super realistic"), a short pass.

**What was wrong.** The Varsity was an orange brick box with punched windows; its drive-in
canopy, which OpenStreetMap maps as a roof without walls (`building=roof`, `w234941899`), was a
solid grey shed; the V sign was a tree (the lidar survey's crown at its place).

**Sources.** The lidar survey of 2018 over x 440…560, z 10…160 (fetched into a scratch copy):
the sign's board is a thin east-west plane at x 459–465.2, z 134.7, its top 11.5 m above the
lot, with returns at 12.9–13.3 m over the east half and 13.6–14.1 m at the west end (the two
wings; the west one is the taller); the canopy's roof is 473.3–481.8 × 89.2–134.5 at 4.5 m; the
main building's roof 5.1 m above its ground, its north block 7 m. Two photographs from
Wikimedia Commons (in the gitignored `tools/.evidence-cache/varsity/`; both already on the
building's card): `The_Varsity_-_panoramio.jpg` (the sign and the canopy from the south: a
silver pole, a red V solid below a white board lettered VARSITY in red, two red wings above,
a dark board under the white one, a small dark box and a red disc between the wings; the
canopy a flat roof on red posts with its edge in red and white bands; the building's west wall
cream) and `The_Varsity_restaurant_at_night.JPG` (2010: the North Avenue front, see "Not
done"). On the first photograph the scale is 51 px to the metre at the sign (ground to the
board's top, 11.5 m by lidar); the board then measures 6.1 m long (lidar 6.4 m), its foot
9.8 m, the V's tip 7.3 m, the east wing's top 12.8 m (lidar 12.9–13.3): the two agree.

**In the model** (`landmarks.js`, `history.js`, `catalog.js`):
- the sign, from 2016 (the photograph's year: when it was put up is not recorded);
- the canopy over its own map record's rectangle and years (standing by 2000 on the county's
  photographs): a white slab with red bands on fourteen red posts. The posts are placed (two
  rows, about 7.5 m apart), not counted: the card says so. The solid shed is hidden (`BY_ID`,
  `hide`);
- the building's walls cream with a glazed ground floor (`look: 'modern'`, `wall`); its note
  says the outline is today's and the building of 1928 is not recorded;
- the survey's false tree at the sign is dropped (`trees.js`, with the light masts).

**For every building: open roofs.** The same mistake was in 86 records: what OpenStreetMap
maps as a roof without walls (filling-station canopies, covered walks, shelters) was drawn as
a shed with walls and windows. `buildCatalog`'s last pass now gives the 74 plain ones
(flat, not hidden, not in parts) `minH = h − 0.4` (a slab, open underneath) and, where the
roof is no more than 7 m up, `openRoof`: `addRecord` stands slim posts at the outline's
corners (the corners of the box round it for an outline of more than six). The map has no
posts, so they are placed, and the record's note says so. Higher ones (roofs on roofs) are a
slab only. Not converted: the four gabled ones, the North Avenue bus platform and five others
that are in parts or already raised.

**Not done.**
- The North Avenue front: the night photograph shows a dark red polished-stone wall lettered
  THE VARSITY, a curved wall of glossy red tile, a vertical VARSITY sign in red and white neon
  and a corrugated metal penthouse; which wall and where along it is not measured, so none is
  drawn. A square-on daylight photograph of the front would do it.
- The lower roof along the main building's west side (4.0–4.7 m in the frame, x 490–495) and
  the flags on the canopy.
- The building before today's: the record shows today's outline from 1928.
- (Later the same day: the two other Commons photographs came on one quiet retry.
  `Varsity_Diner.jpg` (2008, the sign square-on from the north-east, far enough to be nearly
  without perspective; scaled on the board, 6.1 m): the V is solid from its tip to 3.0–3.2 m
  wide behind the board, the wings above are more upright (4.7–4.8 m across their tops), the
  west one 13.7–14 m, the east 13.2 m: the sign was redrawn so, and the V and the board's
  letters now light at night (`litMats`). `Varisty_main_entrance_at_night.JPG` (2015): an
  entrance under a red and white canopy, THE VARSITY in red neon on dark panels over a glazed
  transom, glass-block walls beside the doors, the wall in cream panels with a zigzag top
  under a corrugated red-brown metal band. Which wall it is on is not known: not drawn.)

### 4.27 The Downtown Connector along the campus: banks, bridges, signals (8 December 2026)

**What was wrong.** The elevation model (`gen_terrain.py`: radar at 30 m, opened and smoothed)
has the freeway's floor but smears its banks down to it. North Avenue, Fifth Street and 10th
Street dipped 5 to 8 m and crossed the freeway at grade; `roads.js` laid a `bridge` way on the
ground like any street (it only left off the kerbs).

**The source: the 2018 lidar survey**, already cached for the roofs (4.16; the box x 200..580,
z -1120..300 was added with `gen_roofs.py points`). `tools/gen_cut.py gatech` reads it and writes
`gatech/data/cut.json` (92 KB), `tools/data/cut_report.md` and `cut_check.png`:

- **The ground**: the median of the returns classed as ground on a 4 m grid. It replaces the
  elevation model within 40 m of the freeway's carriageways and ramps (OpenStreetMap's lines,
  half a width from their lanes) and fades out by 80 m. Stored as the difference to the
  elevation model in decimetres (median +0.5 m, 5th to 95th percentile -1.1 to +5.1 m: the
  floor was right, the banks were low). Under a bridge the floor runs on north-south from the
  floor on either side; under buildings the ground is filled in from round them.
- **The decks**: the returns classed as bridge deck (class 17) fall in three clusters. Each gets
  the smallest rectangle round it (1st to 99th percentile) and a plane through its returns,
  curved along its length (a bridge's crest):

  | Deck | size | height | floor below | fit |
  |---|---|---|---|---|
  | 10th Street | 68 x 36 m | -13.4 m | 7.5 m | 0.25 m rms |
  | Fifth Street (with Williams Street) | 92 x 73 m | -5.1 m | (ground) | 0.4 m |
  | North Avenue | 81 x 30 m | 0.3 m | 8.3 m | 0.9 m |

  All three are **slabs** over the freeway. (Fifth Street's was first made ground at the deck's
  height, because OpenStreetMap maps the freeway under it as a tunnel: the freeway then ran into
  a grassy bank and climbed onto the deck. Replaced the same day: 4.27.1.)
- **The ground before the freeway** (a second grid): the cut drawn straight from bank to bank,
  east to west, and the decks' planes where the bridges are. The reasoning: the three streets are
  older than the freeway and ran on the ground, so the ground was where they are. Its true
  shape is not recorded; no card shows it.

**In the model.**

- `Terrain.setCut` (`ground.js`): `groundAt(x, z, year)` is the elevation model plus the grid
  of that year (the freeway's year is 1951, as in `roads.js`); `heightAt` is what one stands on:
  a slab's top where there is one, else the ground. Everything that asked `heightAt` (walks,
  walkers, lamps, the streets' cars, picking) crosses on the bridges without knowing; the
  freeway's own ribbons and cars ask `groundAt` and pass under.
- The ground inside the box is two meshes of its own on the grid's nodes (`cutPatch`: today's,
  and the one before 1951), so a street laid by `heightAt` lies on the ground exactly; the main
  ground is left out there (`uCut`; the patches overlap it by a cell, drawn behind it). The
  main mesh keeps its triangles for picking.
- `buildBridges` (`roads.js`): each slab on its rectangle, hidden before its year (also in the
  shadow map). **Nominal**: the slab's depth (1.4 m) and the parapets (0.3 x 0.9 m); the lidar
  sees a deck from above only. **Not drawn**: piers, fences, the abutments' walls (no source
  here shows them; a photograph from the freeway would).
- A building since gone stands on the ground of its own years (`groundOf(polys, year)` in
  `catalog.js` now gets the year before it went, or its first year): the houses where the
  freeway runs were buried to the eaves in the bank-to-bank ground until this.
- A street older than the freeway that lies in the cut's box is laid on today's ground and
  lifted, before 1951, by the difference between the two grounds at each point (`aDy` on the
  ribbons, kerbs and walk edges).
- The streets' cars (`people.js`) use the bridges now; they were kept off them.

**Traffic signals and stop signs** (`tools/gen_signals.py`, `gatech/data/signals.json`).
`gen_osm.py` keeps no signal nodes and its raw tiles are not cached, so the tool fetches the
campus's box again (x -950..700, z -1150..350; nine requests to `api.openstreetmap.org`, cached
in `tools/.osm-cache/signals/`): 39 nodes `highway=traffic_signals` and 11 `highway=stop`, each
with the streets that meet there (bearing, half the width as drawn, one-way leading away).
`furniture.js` sets a post with a three-lens head for each arm traffic comes along, on the far
side of the junction to the driver's right, and a stop sign to the right of its approach.
**What the map does not have**: where the posts stand (they are placed by rule; mast arms and
span wires are not drawn) and since when. They are furniture, not records: shown with their
streets and not before 1955, the year the model's streets get their paint.

**Surfaces.** A street or drive whose OpenStreetMap `surface` is not asphalt is drawn so
(`roads.js`: concrete in slabs, pavers, brick, gravel, bare ground): 56 concrete stretches and
a few paver and gravel drives in the campus box. A gravel or dirt drive of today is taken never
to have been paved.

**Open.**

- **Unpaved streets by year.** Every street still follows one clock (dirt until the 1910s,
  paved by about 1930: 5.6). No source read so far says when a campus street was paved; the
  city's paving records, or dated photographs street by street, would.
- The freeway of 1951 was narrower than today's (widened in the 1980s); the model shows
  today's cut and bridges from 1951. The first bridges' own years and shapes are not looked up.
- North Avenue's underpass at the railway (x -548..-472: `tunnel` in OpenStreetMap, so the
  street is not drawn there). Looked at on the lidar: the street runs in a trench at -1.5 to
  -0.5 m under five railway decks at +5.5 m (one about 60 m wide, four narrow ones west of it,
  x -600..-463), open to the sky between them; the yard is at +5. The model shows the street
  ending at the tracks and the yard's ground running across, which is what one sees from
  above except for the gaps. To do it: a second box in `gen_cut.py` (the trench as ground, the
  decks as slabs, the `tunnel` ways drawn on `groundAt`); the bridges' year is not known.
- The campus's footbridges (the Binary Bridge and nine others, on the ground as before; the
  lidar has no deck returns for most).
- The 1911 Sanborn sheets of the Hill were looked at for paving notes on the streets: none
  (pipes and hydrants only).
- The faces of Fifth Street's deck are steep ground, not walls.
- The ground away from the freeway is still the elevation model (it differs from the lidar by
  a metre or two in places).

#### 4.27.1 Fifth Street's bridge: the park deck and the bridge before it (8 December 2026)

**What was wrong** (the owner: "5th street bridge is all messed up"). The deck was drawn as
ground: from the freeway one saw a grass bank where the tunnel mouth is, the carriageways
climbed onto the deck as grey ramps, the freeway's paint showed through the lawn as dark
blots, and the bank north-east of it (a retaining wall under Williams Street) was a saw-tooth
ramp with the sidewalk draped down it in tall grey slabs.

**Sources.** The wide deck with lawns is the rebuilding of the mid-2000s: the bridge "more than
tripled in size" (Project for Public Spaces, 2006; GDOT's $10 million retrofit, Planetizen); a
2007 PCI Bridge Design Award, "recently completed" (Aspire, Winter 2008). Aspire also says its
two spans keep the old bridge's **centre wall pier**, widened. Shown **from 2007**. The old
bridge's width is not recorded.

**Now** (`gen_cut.py` `PARK`, `cut.json`):

- The park deck is a slab like the others (`park: true`, from 2007), the freeway's floor
  under it (the `now` grid), the freeway's two tunnel ways drawn on that floor (`roads.js`
  draws `tunnel` motorways inside the cut's box; `people.js` lets the freeway's cars through).
- Its top is a ground-material mesh on the deck's plane (`Terrain.deckPatch`, material mode
  `deck`): lawn, without the freeway's paint (`fwy`), hidden before 2007.
- **1951–2007**: a slab on the street's own line (a straight line through Fifth Street's points
  over the deck; the deck's rectangle is 5 degrees off it), on the same plane, **18 m wide,
  placed**: the street as drawn (11.4 m) and a 3 m sidewalk each side. The sources' "more than
  tripled" puts the old bridge under 24 m.
- The centre wall pier, in the median half-way between the two bores, under each bridge for its
  years; 1.2 m thick (nominal).
- What stands on the deck outside the old bridge (lawn trees, walks, lamps, benches) waits for
  2007 (`Terrain.coverFrom`, used by `trees.js` and `main.js`'s `groundFrom`).
- The cut's grid is **2 m** (was 4; `cut.json` 364 KB), small holes in the survey's ground
  (as at a wall's foot) take the nearest level instead of a smoothed slope, and a 5-cell median
  north-south straightens a wall's edge. A way whose cross-section spans more height than a
  cross-slope has (inside the cut's box only) is laid level at the top (`roads.js` `lev`): the
  sidewalk mapped a metre or two off the wall's edge no longer drapes down it.

**Fixed with it**: `deckAt` with no year skipped every deck without an end year (`Infinity >=
Infinity`), so 10th Street's road lay on the freeway's floor under its bridge for a few hours.

**Open.** A lump where the wall meets the deck's north-east corner (no ground returns there:
the survey classes them as building). The parapets and the deck's depth are nominal; the old
bridge's width is placed.

### 4.28 Bank of America Plaza (the "pencil building") from the lidar survey (8 December 2026)

**What was wrong.** The shaft stood on OpenStreetMap's outline (a little lopsided: one side's
steps 3 m off the other's) to an estimated roof ("the total less the crown": 239 m). The crown
was a four-sided pyramid set square to the model's axes, 45 degrees off the tower's faces, on a
base of 33 m; the corners did not step back.

**The survey** (`gen_roofs.py points gatech 750 150 850 245` adds the tower to the lidar cache;
22,000 returns on it). In the tower's own frame (faces at 45.5 degrees, centre 799.45, 196.42;
the street at about 14 m in the model's heights):

- **Plan**: a square of 50.2 m with stepped corners. The corner steps end at three heights:
  the outer pieces at 183 m (169 m above the street), the next at 226.6 m (212 m), the rest
  at the roof, 244.6 m (230 m). All four corners read alike to a metre.
- **Crown**: eight-sided. At each height the returns fill a square (half-width `a`) with its
  corners cut (`|u| + |v| <= d`); `a` falls from 25.1 m at 250 m to 4.6 m at 300 m, `d` from
  35.4 to 5.7 m, so the faces over the tower's stepped corners widen upward until the section
  is nearly a square turned 45 degrees. Dense levels inside its foot at 250, 257 and 269 to
  271 m (closed floors, or gratings the laser did not pass).
- **Obelisk**: 4 m square at 300 m, 2 m at 322 m, the highest return at 324.3 m (310 m above
  the street; the published 312 m is to the tip, which a survey at this density can miss).

**In the model.** `gatech/js/data/pencil.js` holds the numbers. `catalog.js` gives the record
the measured plan and roof and adds the corner pieces as parts (twelve small records);
`landmarks.js` draws the crown: hips through the eight corners of each measured section, a ring
at each, braces between, the closed levels dark inside, the obelisk. The card's note says the
shape is measured and the Outline line names the survey.

**Not measured, and said so in the code.** The girders' own pattern (the survey gives the
crown's envelope, not its members), and the facade (still the "granite" look of 5.3: piers and
dark glass). A photograph would settle both; Wikimedia answered "too many requests" on this
day, and `thumb.wikimedia.org` is not a host the environment allows (the same picture under
`upload.wikimedia.org/.../thumb/...` is).

### 4.29 The county's structures map: years for the city round the campus (`gen_structures.py`, 22 December 2026)

```
node tools/dump_catalog.mjs gatech --page --no-structures > /tmp/page.json
python3 tools/gen_structures.py /tmp/page.json    # gatech/data/structures.json, tools/data/structures_report.md
```

The assessor's own site still refuses this machine, but Fulton County's street base map
(`gismaps.fultoncountyga.gov`, `Basemap/FultonStreetBaseMap/MapServer/252`, "Structures") draws every
structure with `YearBuilt` (a string), `Stories`, the land use and the parcel. No service index
describes it: it was found by listing the fields of every layer the county and the city serve. Only the
fields in `FIELDS` are asked for: no owners, no addresses (nor from the city's parcel layer, 4.29.5).

#### 4.29.1 How far to trust it

Against 170 buildings off campus dated by another source: within 2 years 119, within 5 127, within 10
137. Where it is later by more (28) the building was mostly rebuilt or converted, and the year is the
work's; where earlier (15), a parcel kept an old building's year. **A parcel has one year**: 1,095 of
1,106 parcels with several structures repeat it. **Old years are round**: two thirds of those before
1965 end in 0. The card says both, and the year bar says so when 1920's 659 buildings appear.

#### 4.29.2 What is used

Only buildings nothing else dates, off campus, whose outline and the county's overlap by half or more
(intersection over union), the parcel's main building (not one under half its size), not on public,
college or vacant land. Evidence wins: a year later than the first map or photograph showing the
building is dropped, and so is a year before 2000 where the photographs show the place changed after.
Then the photographs were looked at, before and after the year (`tools/.aerial-cache`): all 265 buildings
the county puts after 2000 that the photographs had not dated, all 313 older ones over 250 m² likewise,
and 96 of the 981 smaller ones drawn at random (2 wrong). The 55 struck out are in
`tools/data/structures_reject.txt`. So about 2 in 100 of the small old houses may still be wrong. An
outline cut by the edge of the photographs could not be checked.

Result: 2,828 buildings dated; undated ones 6,688 to 3,866; Home Park's houses shown by the rule of
1925 357 to 110. `r.tax` marks them; their evidence class is `dated`.

#### 4.29.3 Dates that were a predecessor's

The same comparison showed today's building carrying an older one's year. Each was looked at on the
photographs of 2000, 2005, 2015 and 2022. The city's survey of 2005 had dated the building before in six
places (`REPLACED`: Mark at West Midtown, Skyline West, the Atlanta Supply, Prager, Figo Pasta and 1050
Brickworks sites); World of Coca-Cola had the first museum's 1990 (Wikipedia's infobox; today's opened on
24 May 2007), Technology Enterprise Park the Fact Books' 1963 (open ground in 2005), Parc Vue a 2005 from
OpenStreetMap (it stands in 2000). Guardian Chemical, Iron-Works and The Patterson, which the county puts
in 2015 to 2022, are the old buildings renewed: their dates stay.

#### 4.29.4 Houses as tall as their trees

144 houses had their height, or some of their roof levels, from the survey's returns over the leaves (up to 26 m for
one storey; one of 1920 stood as a tower of five floors). Where
that height is more than 4 m a storey and 7 m over the county's storeys, the county's storeys are drawn
(`storeys` in the data; an outbuilding under 40 m² has one) and the survey's roofs left out. Left: 58 houses
over 12.5 m for which the county gives no storeys (some are real tall townhouses). On 182 houses under 260 m² the survey's
"rooftop plant" was a crown too, a pale box on the roof: not drawn on a house (`applyLidar`).

#### 4.29.5 Years by the parcel (23 December 2026)

Where the structure's outline did not settle it, `parcels()` in `gen_structures.py` asks the parcel: a
building at least 70% inside one parcel, its main building, takes the parcel's one year, from the city's
parcel layer (`gis.atlantaga.gov`, `dpcd/.../ShortTermRental_Granicus`, layer 0: `YrBlt`, tax year 2023,
residential) or else the county's structures on it; so does one lying across parcels that all have the
same year (a row of townhouses). **The layer also holds owners' names and addresses: only `PFIELDS` are
asked for, never more.** Left out: a parcel with several years; a building with one as large beside it
(only used after 2000, where the photographs can tell; before, 19 of 39 agreed with another source);
floor area over storeys not between 0.3 and 2.6 of the outline; a year after the first evidence. The rule
of 4.29.2 on places the photographs show changed is not applied here: every one was looked at instead.
Against 133 buildings another source dates: within 2 years 95, within 10 105.

Every one of the 536 left was looked at on the photographs before and after its year (2000 and 2018 for
the older). 66 were struck out: a car park in 2000 where the parcel says 1967, a block of flats standing
in 2000 with the year 2001, tennis courts on a deck roofed over. **A second look by someone who had not
made the list found 12 more** (houses pulled down since, car parks with the neighbour's year), about 2 in
100 of what the first look let through. 457 are dated so. `p` in the data lists those with the city's year; their source line names it.

#### 4.29.6 Wikipedia's lists and campus articles (`tools/data/wiki_more.json`)

`gen_wiki.py` reads the infobox of an article about one building. `wiki_more.json` adds 77 read by hand,
each with the words that give the year: 35 towers of "List of tallest buildings in Atlanta" (it
has coordinates and heights: matched by the point in the outline, then height and name), Georgia State
University's halls, churches, museums. Not used: an article on a firm that only shares the name (Burger
King, Truist), "facilities completed in 1961" for four seminaries at once, Signia and The Legacy at
Centennial (no outline of the tower), Ascent Peachtree (the outline is the garage's that stood there: dated
2020 it lost the survey's height and stood 9 m tall). **The same name is not the same building**: the Glenn
Building of the article is the Glenn Hotel, 1.1 km from the outline so named by Grady; the article's own point
settles it. The Omni, the Aquarium and the Nunn Center have a note on what of the outline is older or newer. The Georgia World Congress Center is shown whole from 2002, when its
last hall stood (the photograph of 2000 shows its ground bare), and its second copy in OpenStreetMap is
left out. Blocked from here, and the likeliest to date the Atlanta University Center's halls: `morehouse.edu`,
`npgallery.nps.gov` (National Register nomination 76000621). `catalog.archives.gov` answers with a page only.

Result of both: undated buildings standing today 3,866 to 3,330, those with a name 622 to 499.

#### 4.29.7 The photographs read by two people (`tools/gen_airread.py`, `data/airread.json`)

`gen_aerial.py` finds the first photograph with a building by comparing edges. It fails on narrow
units and small houses: it keeps the best of 81 shifts, which on empty ground scores nearly as well as
on a roof. Rows of townhouses at Atlantic Station came up two to seven years before they were built. So
the doubtful ones were read by eye on all twelve county photographs, then read again by someone who saw neither
the answers nor the list's purpose, with sound buildings mixed in. **Only what both say is used**; where their
years overlap, the wider interval. Both readings are kept in `tools/data/airread_readings.json`.

- **First photograph** (`first`): 285 read twice, 274 the same to the photograph, 10 contradict (left as they were).
- **Gone** (`gone`): outlines OpenStreetMap still had that no longer stand; 12 with no building on any photograph since 2000 are not
  drawn (`none`). An automatic check for these does not exist: they were met by chance, and there are more.
- **Lost** (`lost`): buildings OpenStreetMap tags `demolished:building`, which `gen_osm.py` drops: 109 read, 101 agreed.
- A photograph of the bare ground beats OpenStreetMap's own mapping year (an outline is redrawn for the next building).

How to read them: the photograph of 2000 is in leaf, that of 2003 is blurred and up to 8 m off, those of 2015 to 2022 have long shadows, 2010
is the best. Bare earth looks like a roof: look for its shadow. A roofless shell stands; a slab does not.

#### 4.29.8 Archives that name the building (`gatech/js/data/dated.js`, `tools/data/dated.json`)

51 years and 23 architects from the National Register nominations (`npgallery.nps.gov`, the text of the PDFs),
the Atlanta Daily World, Panther, Maroon Tiger and Georgia Bulletin (`gahistoricnewspapers.galileo.usg.edu`,
its search API) and Wikipedia; the words that give each year are in `dated.json`. The college papers date the Atlanta University Center's halls.
Every year before 1949 was looked for on the aerial survey of that year, and that threw out three: a church of
1940 whose place has houses in 1949 (its predecessor stood elsewhere), a hall of 1946 where another shape stood, and
"500 Means Street, about 1888", today's outline being four buildings of 1949. **A year for a name is not a year for the outline until
a picture of the time shows it.** Not used: a cornerstone's year, a year of purchase, a photograph's title.

#### 4.29.9 The aerial survey of 1 March 1949, building by building (`tools/mos49.py`)

"Aerial Survey, Atlanta, Georgia, 1949" (Georgia State University Library, Planning Atlanta): 21 prints of
1:2,400 over the model, each fitted on the county's photograph of 2000. They are in copyright: only what is read
on them is published, with the credit; the pictures stay in the cache. `air49` on a record: two readers, the
second blind, both said that the building there today is the one of 1949 (outline **and** roof form).

- **Of 260 the first reader called the same, the second confirmed 184**, contradicted 5 and doubted 71 (houses under
  trees, plain flat roofs). Only the confirmed are used: a lot keeps its house plan, so "it fits" is not enough.
- **Four sheets (23, 24, 45, 64) were laid 100 to 260 m off, with good medians** (a grid of streets fits itself one block along). The first
  reader found 1 building in 400 there and wrote "other" for the rest. Two things found it: the blind reader, and the archives' years
  (Sale Hall, 1910, "not there in 1949"). `mos49.py check` now compares neighbouring sheets; the checked fit is
  `tools/data/aerial1949_fit.json`. Two new readers read 314 buildings on them: 53 the same for both, 180 not,
  and never the same for one and not there for the other; of 20 buildings from after 1955 mixed in, none was called the same.
- Left out: three of which half the outline is newer (`same, half of it`). In all 234 buildings show from 1949.
- "Not there in 1949" is not used to date anything.

### 4.30 Measured walls as data, and the houses' own roofs (30 December 2026)

82 buildings have walls drawn from photographs, piece by piece, where the general style only repeated a window. All of it is data: `gatech/js/data/facades.js`
(the language is at its top), built into the buildings' own mesh by `gatech/js/facades.js`, so year, picking, shadows and distance need nothing new.

- **A side** is a line, left to right as one stands before it, and its pieces: panes (a kind of `PANES`) and solids (a material of `MATS`). `all(L, w)` gives the
  pieces of every wall no side covers; `w.top` is the roof over that wall and `w.foot` the roof it stands on, so a set-back storey is told apart.
- **What was seen and what was carried** from it stands in `evidence/facades/group-d.md`, building by building. Keep that table true (its generator only counts sides).
- **Which way a photograph looks**: Commons gives many cameras' positions (`prop=coordinates`). It settled seven houses' fronts; the outline's own steps then
  matched the porticoes to the metre. Without a position or a street in the picture, no porch is placed.
- **Roofs**: `gen_roofs.py` now looks only at the returns within 60 m of a building: 5 s a house instead of two minutes, so the fraternity houses are measured, not
  7.4 m "by rule". `"at": null` in `roof_units.json` measures every unit of a cut building plane by plane. `ROOFS_OUT` lets several runs go side by side.
  Not taken: roofs under trees (ΧΦ, ΣΑΕ), and fits that leave a wall without a roof (ΤΚΕ, ΚΑ).
- **Levels**: `tools/square_zones.py` squares the survey's levels to the building's own walls.

#### 4.30.1 A record's own outline and roof levels (30 December 2026)

A `BY_ID` entry may give `ring` (a traced record's true wall line, where the outline is the roof's edge), `lid` (roof levels as `lidar.json` writes them, in decimetres: `{ z: [[ring, height, 'hip', ridge], ...] }` or `{ t }`)
and `gt` (how the end is known). They win over the made files, so a rerun of the tools does not lose them. `flush` on a facade entry: no parapet over its eave. First used for the Baptist Collegiate Ministry.

### 4.31 The ground, the roofs and the arenas measured from above (30 December 2026)

The model is looked at from straight above and set against the 2018 survey, cell by cell. That gives a figure for the whole campus and says which building is wrong and by how much.

```
node tools/dump_records.mjs /tmp/recs.json
node tools/model_heights.mjs /tmp/top18 2019.3 -1500 -1560 700 640      (the site served on 8461; 2 minutes)
python3 tools/check_heights.py /tmp/top18 2019.3 /tmp/recs.json /tmp/heights
```

| 386 buildings, share of the roof area within 1 m of the survey | |
|---|---|
| Before | 40% |
| The survey's ground under the campus | 67% |
| 105 more roofs fitted plane by plane, 132 flat roofs with their levels read again | 91% |

- **The ground** (`tools/gen_ground.py campus`): the old map lay up to 2 to 3 m too low in the west, so everything on it did too. Now the survey's returns, within 0.2 m for nine points in ten
  (it was -2.4 to +1.0 m). The stadium's box is left as it was; `stadium_same.mjs` still finds the two stadiums alike. Run it on the old map once only: it blends with what is there.
- **Levels** (`tools/gen_levels.py`): a flat roof's levels are the peaks of its heights, squared to the walls. Entries carry `v: 2`. A roof that slopes is left to `gen_roofs.py`. `--settle` moves a roof of
  the right shape that stands too high or low as a whole; `--slim` gives ledges under 3 m wide to the roof beside them (200 of them were returns off a wall's edge; it costs 0.4% of the score and looks right).
- **Storeys**: a building of several levels has one common foot, and every level's windows are counted from it (`applyLidar` in `catalog.js`), so two parts never have rows that clash.
- **The arenas** (`gatech/js/data/pavilion.js`): the Coliseum's dome (1956) and McCamish Pavilion round it (2012), measured on the same survey: dome, ribs, canopy rim, arch, walls.
- **Walks** are laid on the ground as it is drawn on the whole campus (`draped` in `roads.js`), not only by the stadium: on the finer ground they sank into it.
- **What the figure does not say**: nothing about walls, and nothing about what changed after 2018. Parking decks (ramps, cars), curved roofs and roofs under trees make up most of what is left.

#### 4.31.1 The survey was flown on 22 April 2019, not in 2018 (30 December 2026)

The collection is named `GA_Statewide_2018`, but every return over the campus carries its GPS time: 22 April 2019, 03 to 05 h UTC (the evening of the 21st in Atlanta). Read it with `laspy`: `gps_time + 1e9` seconds
from 6 January 1980. This explains the old riddle of buildings "of 2019 to 2021" in a survey "of 2018". Where these pages, the code's comments or older reports say "the survey of 2018", this is the one they mean; the cards say 2019.

- It is dated evidence now. Twelve buildings that had only a mapping year of 2020 to 2026 stand in it in their own outline (`lidar2019` in `inventory.json`): the Dalney Street deck and offices among them.
  The test: roof over 90% of the outline and open ground round it, or a height equal to the map's.
- **What the survey has and the model has not** (last list of `check_heights.py`) found four lost buildings: the Flag Building (1990 to 2020-21), the Student Center Commons (1970 to 2020-21), the Beringause Building
  (1981 to October 2019) and the tennis hall's entrance wing. The rest of that list is trees.
- **OpenStreetMap's Student Center** is the west building of 1970 and the wing of 2022 in one outline. They are two records now; the wing's height is from its shadow on the photograph of 2022 (scaled on the old roof's), its walls plain.
- **The automatic reading of the photographs (`gen_aerial.py`) is wrong now and then**: the tennis hall "of 2000" was open courts until 2012. The 83 campus buildings it or a mapping year had dated were looked at one by one on the photographs
  of 2000, 2005, 2012, 2018 and 2022; sixteen years changed and two outlines with nothing under them went (`BY_ID` in `catalog.js`). Off the campus that has not been done.
- An outline over what the survey calls open ground is not a mistake by itself: of 17 such houses in Home Park, all stand on the photographs, under trees.

#### 4.31.2 Roofs set by hand from the survey (30 December 2026)

Two shapes `gen_roofs.py` cannot fit: a steep one-sided roof round a sunken flat (Kappa Sigma: it overshot the ridge by 3 m) and an arch (the Ken Byers hall: it drew a fold). Read the returns cell by cell or fit one curve, write the faces into
`pitched.json`, and say so in the building's `set` in `roof_units.json`. **A new run of the tool over these ids undoes it.** The arch: 99% of 7,743 returns within 25 cm. In `facades.js` a gable takes a depth (`['^stone', u0, u1, y0, y1, out, deep]`): a coping, not a roof.

The same day: Swann's portico, Guggenheim's front range and the Hall Building (`set` in `roof_units.json`). Hinman's vault is thirteen level strips in `lidar.json`.
**Cut a roof with lines that cross the whole outline** (`cuts`): a line that ends 2 cm inside cuts nothing, and nothing is said. A box in the middle (the Academy) takes two lines right across, then two between them. A hip with a flat deck is fitted better by the pitch than plane by plane (no `fit`): 100% of returns against slivers at the corner.
Points are cached for the campus only; for a building outside it, `gen_roofs.py points gatech x0 z0 x1 z1` first.

#### 4.31.3 Fitted roofs and drawn fronts in a building's early years (30 December 2026)

A building with `stages` used to lose them as soon as its roof was fitted: the console said so, nobody read it, and Coon's front of 1911 was missing until 1920 and the recreation center had its wings of 2005 in 1996. Now a fitted roof is cut by the unit's boxes (`clipSkel`, `catalog.js`),
with a wall along each cut, and the photographed fronts inside the boxes stand from the unit's year (`wasParts`). A floor added later: `raised: { y, was }` in the history (Daniel: flat at 11 m until 1994).
**After drawing a building, look at it in each of its years, not only today's; and read the console: `stages: not applied` must not appear.**

### 4.32 A building from its floor plans, and halls from the Housing office's pictures (30 December 2026)

**Peterson Hall** (opened 2026) is on no map yet. Its outline comes from two plans: the Housing office's floor plans give the shape, and the
architects' site plan gives the place, registered on Eighth Street Apartments' outline (12.35 px to the metre, to about half a metre).
Its heights are solved from one photograph of November 2026: the camera is fitted to corners whose places the plan gives (residuals mostly under 5 px, the worst 12), then
the roof (26.2 m), the soffit of the raised wing (6.4 m) and the floors (3.07 m) are read off it. It is `peterson` in `TRACED`. What it needed:

- `minH` on a traced building or a part: a wing that stands in the air. The Student Center's wing of 2022 uses it too, its corner cut into three slabs for the balconies.
- `['/mat', u0, u1, y0, y1, out, thick]` in a front: a leaning column, its foot at `u0`, its head at `u1`.
- `NEW_GROUND` (`history.js`): lawns and paving of a site too new for OpenStreetMap, which has it as "construction", a class that is not painted. Dated by a box in `GROUND_FROM`; what lay there before is in `OLD_GROUND`.

**Sources.** `housing.gatech.edu/locations/<hall>` has photographs of the outside and official floor plans of every residence hall; the plans mark the windows' walls and the living rooms' bays on every side, so
a side that no photograph shows can be read there. It allows automatic readers. `news.gatech.edu` answered "too many requests": leave it.

**For the rule functions** (`all(L, w)`): `w.juts` is true where the wall stands before both its neighbours, `w.nook` where it lies behind both. Bays, oriels and gables go by that, not by length alone.
A curve of facets more than 26 degrees apart is cut into its facets: give it a side of its own (`p` with all its corners). A side's line must pass through every corner of the outline: one left out, 0.3 m off, hid a wall of glass behind the brick.
`set` in a front overrides what the record guesses (`h`, `roof`, `rise`, `ridge`), `roofC` the roof's colour.

**Measuring along a wall in perspective** (the Student Center's north side): on one straight wall the picture's x runs in step with the wall's height h in the picture, and the distance along it with 1/h. The two ends of the wall fix the scale; every window follows.

**The house of Alpha Delta Chi** (`w42706814`) has no survey returns: it stands under trees (the county's photographs of 2012 to 2022 show its roof). Its year is the Fact Books' for "162 Fourth Street"
(1930), the number on the house in the photograph; its height is judged by the door, to about half a metre.

### 4.33 Technology Square's towers of 2026, and a camera checked on the survey (30 December 2026)

**George Tower and Scheller Tower** (`techsq3` in `TRACED`) are on no map as buildings (OpenStreetMap has the whole site, plaza included) and newer than the survey. They are placed by one photograph
from Fifth and Spring Streets: its camera is solved on the architects' south elevation (proportions) and on **75 Fifth Street**, which stands in the same picture and in the survey.

- **Check a solved camera on something the survey measured.** The first solution fitted every point within a few pixels and was still 25% too far from 75 Fifth Street: it gave that roof 26.9 m, the survey 21.5 m. Small residuals prove
  the shape, not the scale. With that roof held, the same picture gives 21.6 m, and the towers moved some 6 m. Expect them to be right to about 2 m. Not seen, and so carried or worked out: the north and east sides, George Tower's east end (from the floor area).
- `w792229255` and `w792229254` are 75 Fifth Street and Centergy One's tower (2003; both stand on the photograph of 2005), not "2019", which was only the survey's year.
- **`over`** on a traced building: a thin roof that hangs over its walls (`ring`, a height for each of its corners in `top`, `thick`). The Reck Garage (2023) and the Veterans Resource Center use it; the latter's roof falls from 5.4 to 4.3 m on the survey, and covers
  only the north-west part of OpenStreetMap's outline. The raised walk it stands on is not modelled.
- The blinds of a front's windows went by floor alone where a window is one pane, so a whole row was drawn alike. Each opening now carries a number of its own (0 to 7) in the same value as its kind and width (`facades.js`: at most 64 kinds of pane). Working it out in the
  shader from positions gave speckled windows wherever one began exactly on a step.
- The Student Center's wing was redrawn from a view from above (facilities.gatech.edu, camera solved): its columns are **upright**; they had been drawn leaning after a wide-angle picture.
- `facilities.gatech.edu/projects/completed` has a photograph of each finished project. **Read a site's robots file before the first download**: gpb.org refuses AI readers; two of its pictures were fetched before that was read, and were deleted unused.

**The Caddell Building** (`w42706130`) was still its brick-and-window default of 1955. It was rebuilt in glass under a canopy of steel slats (dedicated in April 2015; the photograph of 2012 shows the plain hall, the survey of 2019 the canopy). The survey gives
the canopy's outline and its height (8.8 m, level) and the hall's roof (8.1 m), which lies 2 to 3 m west of OpenStreetMap's outline (`OUTLINE_MOVE`). The slats' direction is the photograph's: two vanishing points give the camera, and lines that stay
level in the picture run square to its view, here at 45 degrees to the hall; their spacing (0.38 m) is counted against the height. `over.slats` draws them (`at`, `pitch`, `wide`, `braces`); `of` makes a traced piece part of a building. A front with `from` keeps the
first entry's walls: cover them with a panel (`cadDark`). Not seen, and drawn plain: the north and west walls; the braces' exact pattern.

### 4.34 The buildings at a wrong height, one by one (30 December 2026)

The check from above (4.31) listed every building whose middle stood over 0.7 m off the survey. Ten were put right, and the share of roof area within 1 m rose from 90.9% to 92.1%.

- **Fitted anew** (`tools/data/roof_units.json`): Chi Phi, Delta Tau Delta, Phi Kappa Sigma and Heffernan House (all drawn 2.6 to 5.2 m too high from a default of two storeys), Grants & Contracts (6.7 m too low: 13.4 m to its eaves), `w269845715`.
  A cut must run past both walls, or the outline comes out whole. `set: {e, s}` gives a piece hidden under trees its eaves and pitch by hand, with the source in `from` (Chi Phi's main roof, from its photograph); it needs another piece of the building with returns.
- **Levels read off the returns** (`lid` in `BY_ID`): the Rich Computer Center's upper storey (narrower and up to 1.3 m higher), the tower `w40811925` (its outline moved 6 m, `OUTLINE_MOVE`), One Coca-Cola Plaza with the raised band across its roof.
- Grants & Contracts, a block of offices on Tenth Street, was drawn as a white timber house. No picture of its walls was found: it is now plain concrete with four rows of windows, **its material and windows not known**. Delta Tau Delta's walls are not known either.
- Still off: `w270006563` (its ground was open in 2019), `w269845628` and `w269845348` (Home Park, under trees), Solid Waste & Recycling (part of its roof, 1.3 m). The parking decks show some 20% "wrong", but their middles are right to 0.2 m: ramps and parked cars.

### 4.35 Three halls against new photographs (30 December 2026)

The archive's new pictures were laid beside the halls already drawn. Hinman agreed. Three did not:

- **Couch** (`w42825797`): two photographs from the street, with the survey's ground (-1.0 m), landing (0.8 m) and roofs (9.9, 9.3, 7.9, 5.0 and 3.9 m) in them. New: the two copper-hooded doors, the stone gables and cornice, the arched doors at the head of
  the long steps; its windows stood 0.5 m too low. `lid: { clean: 1 }`: levels that cover the whole plan each stand on the ground. `WIDE_STEPS` in `roads.js` widens a mapped stair. The north, west and south sides are carried.
- **Architecture West** (`w179220688`): the "tower" on its south-east corner is an open stair, two lanes either side of a wall with round landings, up to a terrace over the door. `awStair` builds it from slabs; `over.more` lists more slabs of one piece; `blank: 1` leaves a traced wall without windows.
  The inner lanes, behind the wall in the picture, follow from the landings' heights.
- **760 Spring Street** (`w42706863`): its street front, set by the jog in the outline (29 m from the south end), which the photograph shows as a step in the eave: bays of 9 m. The two northern bays, and the other sides, are carried.

**A second, winter photograph is worth looking for**: with the leaves off, one picture gave Couch's whole front.

### 4.36 Every campus building against nine flights, and the houses that were rebuilt (30 December 2026)

217 campus buildings were looked at on the county's photographs of 2000, 2003, 2005, 2007, 2008, 2010, 2012, 2015 and 2017, one strip each. Nearly all agreed with their records. What did not:

- **Rebuilt on the same lot**, so today's house was shown too early: Phi Gamma Delta, Kappa Sigma, Alpha Gamma Delta, Tau Kappa Epsilon's north half (2015), Sigma Phi Epsilon and Sigma Nu (2008), Phi Kappa Tau (2009).
  Today's house has `noMap` and `air: [first seen, last without]`; the earlier one is in `TRACED`, its outline off the photographs (1 to 2 m), its floors assumed (two) and its card says what is not known.
  A yearbook's date belongs to the house of its time: it does not date the one that stands there now.
- **Enlarged**: Alpha Chi Omega's east wing (2007) and the Hall Building's east end (2015), as `stages`.
- **A new roof on an old house**: Lambda Chi Alpha, flat until 2003 and pitched by 2005. `raised: { y }` now also works on a house with one fitted roof.
- **Dated 2009 from the map data alone but on the photograph of 2000**: Zeta Tau Alpha, Tech Wesley, CCF, GTRI Parking, North Avenue's recreation center.
- **Lost**: a building with cut corners where Tenth and Home stands, gone by 2004; its name and height are not known.
- **Tenth and Home's blocks E, F and G** carried the Graduate Living Center's number, name and year (`NUM` in `catalog.js` corrects it).

Phi Gamma Delta's house is drawn from the builder's photograph (porch, tower, dormers, terrace; `HAND_ROOF`, `front:` and `level: 1` in `facades.js`); its back is carried.
Seen and left: AWPL's west half (2007 to 2010, a skewed cut), Grinnell's south-east corner, Delta Sigma Phi's court roofed by 2022, Theta Xi's new roof of 2022.

### 4.37 Small outlines are one floor high, and Paper Tricentennial's entrance (30 December 2026)

- **569 outlines under 45 m² (60 m² where the survey has no height)** were drawn 7 to 9 m tall by default: sheds, tanks and kiosks under trees, where the survey sees leaves. Those it does see clearly stand 3 m high in the middle (45 to 60 m²: 4.3 m).
  They are now one floor, and the unnamed ones under 30 m² are sheds without shop windows (`small`, `tiny` in `catalog.js`). It is a rule, not a measurement: a source for one of them goes in `BY_ID`.
- The four **Towers** by the playing fields are 12.3 m (the third 14 m) on the survey: open shafts, their material not known, drawn plain.
- **The Tenth Street Chiller Plant's five cooling towers** were windowed brick boxes, two of them dated 1920 by the parcel's tax year. From above they are pale casings with one or two round fans, first seen in 2000 (two), 2003, 2007 and 2010. Their sides are in no picture and are drawn plain.
- **"Drawn over open ground"** in `check_heights.py` is not proof of a missing house: twelve of these outlines were looked at on 2012, 2018 and 2022, and all are there. The survey has no returns from some dark roofs.
- **Paper Tricentennial** (`w43330481`): one photograph of the entrance (2014, CC0). Ten bays of glass 1.45 m wide in dark red frames (the outline's 14.5 m to the centimetre), floors 4.15 m apart, the brick porch and its low wall, the dark brick bands.
  The survey's bare ground before the door, 5.5 m wide, is where the porch was put. Above the picture's top the pattern repeats; the windows of the other sides are carried from nothing but the floors, so they are the building's least certain part.

### 4.38 The city's atlas of 1928: every house and street between the maps of 1911 and the photograph of 1949 (30 December 2026)

The Atlas of Atlanta and vicinity (S. P. Floore, City of Atlanta Construction Department; surveyed in 1928, dated 1930; Emory University Libraries, "No Copyright, United States")
draws every building, street, contour and tree line. Four sheets cover the campus: 3, 4, 17 and 18 (x -1104 to 747, z -1193 to 1024). Before it the model filled the years from 1911 to 1949 with
1,100 invented houses west of State Street and left out most others.

- **Registered** by the latitude and longitude printed at the sheets' corners, one shift for the old datum (-10.7, +9.2 m) and one small affine: 1.4 m off (median) on 24 buildings that still stand
  (`tools/data/atlas1928_fit.json`).
- **Buildings** (`tools/atlas28_trace.py`, `tools/gen_atlas28.py`): 3,608 outlines traced from the hatching. Those that are a record of today, of the Sanborn maps or drawn by hand date that record; the
  others are new houses. The invented ones are gone. Couch was standing by 1928 ("J. Allen Couch School"), not first in 1935.
- **Until when**: looked for on the aerial photograph of 1 March 1949 (`tools/data/atlas1928_1949.json`: 570 stand, 264 are gone, 446 not certain; six of twenty tiles are not read yet), then the
  built-up tint of the USGS maps; west of State Street 1965, when the neighbourhood was cleared.
- **Streets** (`tools/data/atlas1928_streets.txt`, `tools/gen_atlas28_streets.py`): 114 streets and alleys that today's map and the Sanborn maps have not, 20 km, each shown through the last source that has it.
  Reading the USGS maps by program gave patchwork ends, 30 m to a year; reading the four editions and the photographs of 1949 and 2000 by eye with the lines laid over them did not.
- **And today's streets that were not there** (`tools/data/atlas1928_late.txt`): 30 boxes, 5 km: Ferst Drive's curves, Northside Drive's diagonal, Williams Street along the expressway, Centennial Place's streets.
  They stood in 1928 with houses cut out of them; each now waits for the first source that shows it.

To see a year against its source: `tools/year_overlay.py CAT.json SOURCE YEAR X Z SIZE OUT.png` lays the model's outlines of that year over the atlas (`1928`), the photograph of 1949, a USGS map or a county flight.

| Buildings shown | Before | After |
|---|---|---|
| End of 1928 | 2,193 | 4,955 |
| 1935 | 2,636 | 5,204 |
| 1949 | 3,037 | 5,240 |
| 1954 | 3,213 | 5,395 |
| 1970, 2024 | the same | the same |

Not done: houses built between 1928 and 1949 (only the photograph has them); the widths of State Street's two carriageways; North Avenue's two carriageways west of the railway, drawn in every year.

### 4.39 The clearance map of March 1965: West Campus's land just before it was cleared (30 December 2026)

The "Project Area Map" of the Georgia Tech Urban Redevelopment Area R-85 (Keck Engineering, March 1965; Georgia State University Library, PlanATL 1696, in copyright: only readings are
published) draws every building, lot and street between Hemphill Avenue, Tenth Street, Marietta Street and North Avenue, black where the structure was deficient. Its own table counts 301 homes and
56 other buildings in the area to be cleared.

- **Traced** (570 buildings, `tools/data/map1965.json`), squared up, and matched to the model's older houses: 385 stood until then, 410 did not. 174 buildings nothing else recorded are added.
- **First years**: each added building was looked for on the photograph of 1 March 1949; 81 are on it, 4 are half of a pair the atlas of 1928 draws as one, the rest are first seen in 1965.
- **Better outlines**: its outlines lie on the photograph of 1949, so six records take theirs from it, with the church at Hemphill Avenue, the block by the reactor and the west wing at Coon.
- **Older than thought**: the block by the Neely reactor and the one on Hemphill Avenue (first on the USGS map of 1983) and a works on Marietta Street (first on the photograph of 2000) stood by March 1965.
- **Graybar's west part is a later one**: the map has houses and Tech Place on its ground. `oldHousesClear` now knows a building that went up in parts.
- **Streets** (`STREETS_ON`, `STREETS` in `tools/gen_map1965.py`): 18 the USGS map of 1968 leaves out stood until 1965; six more are drawn. **Lots**: today's walks and drives across its house lots wait
  until after it (`lots`, `lotFloor` in `main.js`). The path beside Tech Parkway starts in 2018 (parked cars on its line in 2015).

| Buildings shown | 1949 | 1960 | 1965 | 1967 |
|---|---|---|---|---|
| Before | 5,238 | 3,510 | 3,151 | 3,170 |
| After | 5,328 | 3,733 | 3,696 | 3,168 |

On the map's own ground in 1965: 68 before, 613 after. The year of each house's end is not recorded; none is shown after its last evidence, so the ground is empty from mid-1966.

Pitfalls: a scan's pencil strokes and lot lines join outlines, so the large and the touching ones were drawn by hand; the legend's sample houses were traced as four buildings and dropped; a match by overlap alone
paired a house of 1928 with its neighbour of 1949 eleven times (look at every pair whose years disagree).

Not done: the corner by Means Street, where the map is unclear (17 houses left as they were); house by house ends from the later maps of the set; the lanes between blocks.

### 4.40 The photograph of 1 March 1949, building by building (30 December 2026)

The city's aerial photographs of 1 March 1949 (Georgia State University Library; in copyright: only readings are published) were laid under the model of that date, 300 m at a time, from x -200 to 700 and z -1200 to 880, and
every building compared. The readings are `tools/data/air1949.json`; `tools/gen_air1949.py` makes `gatech/data/air1949.json` and `gatech/js/data/asbuilt.js` from them.

- **205 buildings added** that stood that day and no source had given (ids `p49_`): shops along Spring and Williams Streets, sheds, houses, the ballpark's stand. Heights are their shadows' (height = shadow length / 0.87).
  Each stands until the last map that draws it: 1949 (12), 1954 (188), 1973 (1), 1983 (4).
- **142 old houses had gone** by that day: they end with their last map.
- **Techwood Homes** stood up to some metres off the plan of 1934: each building moved to where the photograph has it. **Clark Howell Homes** was built with other rows than the plan of 1939 (now `tools/data/clarkhowell_plan.js`): traced as built.
- **Three lost dormitories**: Burge Apartments (1947 to 2010, an H of eight storeys), Callaway Apartments (1947 to 2003, seventeen blocks round courts, with their own walks, drive and car parks), Healey Apartments (1970 to 2004, eleven storeys; a storey's
  height is `storey` in `TRACED`).
- **Today's walks round them** wait for the Graduate Living Center (1992) and Tenth and Home (2004): `GROUND_FROM`.
- **O'Keefe Gymnasium** was not there in March 1949; the USGS map of 1954 has it. The two buildings the Fact Books and the plan of 1939 gave its place are others.

| Buildings shown | 1940 | 1949 (March) | 1954 | 1970 |
|---|---|---|---|---|
| Before | 5,251 | 5,328 | 5,492 | 3,224 |
| After | 5,229 | 5,394 | 5,546 | 3,234 |

Phone heap 244.1 MB (243.0 before); all tests pass.

Pitfalls: matching outlines to the photograph by its edges locks on to the shadows; tell it where to look first. A plan is what was meant: check a housing project's rows on a photograph.

Not done: the ground west of x -200 (north of z -900 and south of 300), east of 700, north of -1200 and south of 880; the tennis courts and the trailer park of 1949; the Fowler Street School; some 1,670 houses end in 1955 for
want of later evidence.

### 4.41 Two flights' lost buildings: 1960 and 2000 (30 December 2026)

The aerial photograph gt-015194 (Georgia Tech Archives; 1959 or 1960 by what stands on it; only readings are published) and Fulton County's flights of 2000 to 2022, laid under the model of their years. The readings are
`tools/data/flights.json`; `tools/gen_flights.py` (catalogue dumped with `--no-flights`) makes `gatech/data/flights.json`. Ids `fl-` and `herndon-`.

- **563 old houses stand longer**, until 1960: the USGS map of 1954 had been the last word on them. Only a house surely seen is listed; one that is not was not seen, which proves nothing.
- **37 records of the clearance map of 1965** were already there in 1960.
- **50 lost buildings added**: named by the Fact Books (Naval Reserve Center, Roy S. King Facilities, Bill Moore Tennis Center), by Atlanta Housing (**Palmer House**, 1966 to 2011, three towers of seventeen storeys; its height is its shadow against
  Roosevelt House's on the same flight), a church at Tenth and Hemphill, the rest without a name. Heights without a source are one ordinary floor. Six shapes of the USGS maps gave way to them (`MAP_AUDIT`).
- **Herndon Homes** (opened 1941, pulled down 2010): 53 rows traced; the 119 houses on its ground end by 1941. The south rows are on the photograph of 1960 and gone in 2000.
- **The atlas of 1928 stands up to 7 m off its roofs** west of State Street: `tools/data/atlas28_shift.json`, a grid of shifts fitted to the photograph of 1949, moves its outlines when the page loads. An `a28_` id stays the place on the atlas, since other files name it.
- **Years corrected**: the Georgia Tech Police building is of 2018 to 2020, not 1954 (the maps draw the church before it); twelve buildings dated 2001 to 2019 stood in 2000, Centennial Place's among them; Delta Chi's house of 2005 has its own outline;
  Alpha Epsilon Pi's earlier house is not there in 1960, so it stands from the rebuilding of 1973.

| Buildings shown | 1945 | 1949 (June) | 1960 | 1970 | 2000 | 2010 |
|---|---|---|---|---|---|---|
| Before | 5,184 | 5,394 | 3,741 | 3,234 | 4,642 | 5,419 |
| After | 5,119 | 5,329 | 4,346 | 3,261 | 4,720 | 5,481 |

Phone heap 248.7 MB (248.3 before); loading peak 800 + 870 MB; all tests pass.

Pitfalls: a tall building's roof leans away from its foot on a flight (Palmer House's by 5 m): trace the foot. The generator prints what a new building overlaps; read every line of it, half of them were records with a wrong year.

### 4.42 The county's later flights, 2003 to 2022 (30 December 2026)

The model's outlines laid over the flights of 2010, 2015 and 2022, and every outline of 60 m² or more in that area dated only by OpenStreetMap (240) on six flights side by side. Readings: `first`, `gone`, `none` and `buildings` in
`tools/data/flights.json`; `catalog.js` adds them to those of `airread.json`. Nearly every campus outline sits on its roof.

- **69 first years corrected.** "2014" in OpenStreetMap is the year a neighbourhood was mapped: 52 of the 69 stood in 2000.
- **Four ends found, ten outlines dropped**: nothing stands in those ten on any flight.
- **The North Avenue Dining Hall is of autumn 2011**, not 1996: absent in 2008, going up in 2010.
- **Five missing buildings added**: a deck at Luckie Street, a shelter and a pavilion at the North Avenue Apartments, Centennial Academy's new wing (part in 2018, whole in 2020), and one on Spring Street, last seen in 2022. A building that still stands has `stands`.
  Their heights are estimates, and the cards of the four that stand say so.
- West Village, Kendeda, the Police building and the Byers courts are marked as campus.

| Buildings shown | 2000 | 2005 | 2010 | 2015 | 2020 | 2026 |
|---|---|---|---|---|---|---|
| Before | 4,720 | 5,178 | 5,481 | 6,808 | 6,931 | 7,126 |
| After | 4,774 | 5,232 | 5,542 | 6,804 | 6,922 | 7,116 |

Phone heap 248.2 MB; loading peak 766 + 868 MB; all tests pass.

Not read: about 140 outlines under 60 m² in the area, and some 1,300 outside it dated by OpenStreetMap alone.

### 4.43 Every outline dated by the map alone, on the county's flights (30 December 2026)

Readings: `tools/data/flights_read.json`. `read`: 773 outlines OpenStreetMap alone had dated, six flights side by side, two readers, the second blind, the disagreements looked at again. `large`: 562 of 250 m² and more
that `gen_aerial.py` had dated by itself, one reader, 68 doubts looked at again; only those in `use` change a year. `tight`: 211 years narrowed on the flights between, and 152 more outlines round Atlantic Station. `gen_flights.py` turns them into years.

- **gen_aerial.py is wrong for about one large building in twelve**: it took bare ground, or an older building on the same lot, for the roof. Most had been shown in 2000 and are of 2003 to 2015.
- **A reading of "another building" is not always a new building.** Where only a wing was added, the outline keeps its older year (Southface, TBS, the Fuqua Conservatory).
- **The streetcar depot stands under the Connector's bridge**: no flight can show it; its year (2013) is from a text.
- **Two outlines at Centennial Yards** lie on car parks on every flight to 2022: `noAir` sets the automatic reading aside, and they are shown from 2026.
- **The Westin was missing before 2000**: a one-line `BY_ID` entry for its glass hid its whole `TOWERS` entry, year included. The two are now joined.
- **Low roofs at the foot of a tower took the tower's height** in the survey (a hall of 206 m, a roof of 79 m): given their own by hand in `BY_ID`.
- **Twenty downtown and Midtown buildings have their year from a text** that names them (`dated.js`); the Gift Mart of 1992 stands until its west wing doubled it in 2008.
- **Ponds, fountains and Centennial Olympic Park have years** (`AREA_FROM` with `c: 'water'`, `GROUND_FROM`, `WALK_FROM` with `within`). What stood on the park's ground before 1996 is not known to us: it is drawn as open ground.

| Buildings shown | 2000 | 2005 | 2010 | 2015 | 2020 | 2026 |
|---|---|---|---|---|---|---|
| Before | 4,774 | 5,232 | 5,542 | 6,804 | 6,922 | 7,116 |
| After | 5,129 | 5,624 | 6,038 | 6,629 | 6,676 | 6,860 |

Phone heap 248.5 MB (budget 250); loading peak 890 + 870 MB; all tests pass.

Open: some twenty lots cleared after 2000 have a new house the model lacks; about 700 small outlines dated by `gen_aerial.py` alone are not read.

### 4.44 The roofs the map lacks, and the empty outlines (30 December 2026)

Every earlier reading began from an outline. This one began from the picture: the whole model area on the county's flight of 2022, in 165 tiles of 360 m with every
outline drawn on it, was read for (a) roofs with no outline, (b) wings outside their building's outline, (c) outlines with nothing in them.

- 358 candidates were left after taking out what other records cover; each was looked at on the flights of 2000, 2005, 2010, 2015, 2018 and 2022, then on those between
  (2003, 2007, 2008, 2012, 2017, 2020). **281 are in** (`tools/data/flights.json`, keys `s<number>`, `seen`: the first flight with it): new terraces and houses west of the campus, Magnolia
  Park's rows, warehouses on Howell Mill Road, wings. About 75 were slabs, car parks, pools, station platforms, sand courts or doubtful, and are not drawn.
- Outlines and first years are read. **Heights are estimates**, and each card says so; no survey of this machine's reaches them.
- 74 outlines the model still showed stand on empty ground in 2022: 40 got their last flight (`gone`), 20 were on none of the flights (`none`), the others stand after all
  (an outline a few metres off its roof) or are left as they were.
- Two outlines are newer than the last flight (`noAir`): one had borrowed its lot's tax year, 1923. An entry with `noAir` no longer takes a county year.
- In `flights.json` a building may have `of` (the record it is a wing of: name, campus and end are that one's; `lacked`, so that a building in stages still goes by its stages)
  and `open` (a roof without walls, drawn as in 4.26).
- **Roof colours came from the photograph of 2022 alone**, and what stood in a tower's shadow that morning was navy or black. 737
  roofs now have the median of the flights of 2010 to 2020 that show them in the sun (`tools/data/roof_shade.json`, laid over `data/roofs.json` when `gen_aerial.py` makes it again). Left as they
  were: roofs dark on every flight, One Atlantic Center's blue-grey pyramid, the Silver Deck's solar panels, the tennis courts on Peters' deck.

### 4.45 The rest of the photograph of 1949, and the small outlines (1 January 2027)

**The photograph of 1 March 1949** is now read over the model's whole area as far as the sheets were laid: x -2100 to 1800, z -1700 to 1600, and downtown to z 2200, besides what 4.40 had.
`tools/data/air1949.json` has 5,217 buildings the model lacked (houses, sheds, shops, works) and 326 points where it had one the photograph has not.

- **Roofs lean away from the middle of a photograph, by their height.** Downtown's sheet is the worst: moved back by 0.0004 of the distance from the picture's centre for each metre of height, the
  outlines fit their roofs again (433 moved, 3 to 5 m in the middle).
- **A tax year of 1949 or before is not proof.** 64 buildings of today (`not49`) said 1910 to 1949 and the photograph has bare ground or other houses there. They are dated by the first flight that has them.
- 694 small outlines had been dated by `gen_aerial.py` alone. They were looked at on six flights (`flights_read.json`, `small`).
- **A tree is no older than the building that stood on its place** (`wasRoof`, `trees.js`): today's trees grew through the new roofs.
- `gen_topo.fit()` looks up only the outlines' own pixels. The answer is the same and it takes seconds; with 5,000 more outlines the old way took over eleven minutes.
- Not read: the outer squares of the survey, beyond those limits. Downtown's car parks of 1949 are still drawn as grass.

### 4.46 The federal flights of 1972, 1978 and 1988 (1 January 2027)

Between 1960 and 2000 the model had maps, tax years and a few campus photographs. The **Georgia Aerial Photography Collection** (University of Georgia Libraries) has the government's own flights, free of
copyright: 20 February 1972 (1:20,000), 12 December 1978 and 28 January 1988 (1:40,000). `tools/flights70.py` fetches a frame, lays it on the model (`fit`, then `bend`, a grid of shifts, because the ground
is not flat: half the blocks within 2 m) and cuts numbered sheets.

- Read: 8,243 outlines on 1972, about 1,100 on each of the others, in `tools/data/flights70.json`. Each has one letter a flight: 1 stands, 0 bare ground, x another building, ? cannot tell. Wherever a year
  would change, a second reader looked who had not seen the first answer; they agreed on 99% and more of what both were sure of. What they did not agree on is `?` and changes nothing.
- `gen_flights.py` makes years of it (`fed`): **874 buildings of today** have a first year of 1972, 1978, 1988 or a narrower one (most had only "by 2000"); **1,522 lost ones** stand until the last flight
  that has them; **290** are gone by the first that has not. In 1973 the model shows 6,361 buildings where the published one of 30 December showed 4,451.
- **A lost building seen in 1988 may stand in 2000.** 215 of them were looked at on the county's flights: 54 get a later end (`later`).
- **A lost building and one of today can be one and the same.** An outline of 1949 and one of today that share more than half their ground were 208 pairs. Two readers looked at each on the photographs of
  1949, 1972, 2000, 2010 and 2022. Where both said "the same", and it still held at a larger scale, today's building has 1949 as its first year and the other record is gone: 46 (`own` in
  `air1949.json`). In the others one ends and the next begins, which is right for most; 38 neither reader could tell.
- Dump with `--no-flights` for `gen_flights.py`, `--no-air49` for `gen_air1949.py`. Run the second first: the first takes it into account.
- Still missing: **what was built after 1949 and gone by 2000** (roofs on the 1972 sheets with no outline at all); streets that were moved, such as the viaduct at x -400, z 950, which is drawn on today's line,
  15 m south of the old one and across two buildings.

## 5. Rendering realism

### 5.1 What made the biggest difference, in order

1. **Pixel ratio.** Use the device's full ratio. At 1.5 on a 3× phone everything looks soft.
   `main.js` caps it at 1.25 / 2 / 2.5 for low / medium / high; phones get medium by default
   (coarse pointer or a window under 900 px), so up to 2.
2. **Streets and walks as geometry** (`roads.js`), not painted into a ground texture. A 2 km
   ground texture is about 1 m per pixel at best: always blurry close up.
3. **Leaf-card trees** (`trees.js`): blobs read as toys.
4. **Facades with real parts** in the shader (`buildings.js`).
5. **Parapets and rooftop plant** on flat roofs; **contact shading** (a soft dark band on the
   ground round each building, on the building's own dates: `buildSkirts`).
6. **Cars** in the lots, in stall rows fitted to each lot's oriented box.
7. **Light haze only** (`fogDensity` 0.00023 here): heavy haze reads as blur. Beyond the mapped
   area, paint the ground as tree canopy with roofs showing through, not flat green.
8. **Rooms behind the windows** (interior mapping): at street level this is what stops a facade
   looking painted.
9. **Things of the period at street level**: parked cars of their era (1920s–40s sedans,
   1950s–70s long two-tones, modern; horse buggies before 1917), cast-iron globe lamps before the
   1960s and lanterns after, kerbs from the 1920s, dirt streets before.
10. **Entrances**: a door in the middle bay of each building's longest wall.

Then, from the lidar work: **measured roofs** (5.4), **roof colours** (5.5), **measured trees**
(5.8) and the **stadium bowl** (5.11).

### 5.2 Facades in the shader

- Plain extruded footprints; the facade is drawn in the fragment shader by style (`LOOKS`:
  oldbrick, brick, buff, concrete, modern, glass, house, deck, shed, mech, brickglass, granite).
  `STYLE` sets, per style, two wall colours (picked by the building's seed), trim, glass, bay
  width, window width, sill and head, frame width, and flags (brick texture, ribbon windows,
  curtain wall, double-hung sashes, stone sills and lintels, quoins, shopfronts).
- Windows are fitted to each wall in whole bays (walls are split into runs of edges that turn
  gently, so curved walls get windows along their whole length), with frames, sashes and
  mullions, sills and lintels, a reveal shadow, glass reflecting the sky, blinds, and rooms lit at
  dusk (`uNight`). Brick at true scale close up.
- **Antialias every edge with `fwidth` and fade thin lines to their average in the distance**, or
  they shimmer. Distant lit windows become an average glow; distant ceiling lights blend instead
  of sparkling.
- Style comes from `history.js` (`look`), else `guessLook()` in `catalog.js` from the OSM type,
  levels, height and the building's year (for an undated building: ten years before its map
  year, or 1990 on campus, 2000 off it). Georgia Tech's buildings of 1985 on are red brick with
  large windows (`brickglass`), not glass boxes. These facades are not verified: they are the
  period's usual practice (9.5).
- **Not blocky**: projecting cornices with a dark underside, roof overhangs with soffits,
  parapets (0.9 m; 1.1 m on decks) and rooftop plant. These shadow lines read as architecture
  where a plain extrusion reads as a box.

### 5.3 Nothing floats, nothing sinks

- **Level the ground under stadiums and other platforms first**: `terrain.addFlat(obb, padL,
  padW, blend)` (34, 42, 26 m for Grant Field). A stand on sloping ground (8 m here) hovers over
  the low side.
- **A building on a slope stands at the top of the ground along its walls** (buried at most
  0.6 m), and its walls go down to the lowest ground, so the downhill side shows a lower floor
  coming out of the hill, with windows. Standing it on the lowest ground (the first try) buried
  the uphill side a whole storey: the Van Leer Building by almost 5 m; 169 buildings here have
  more than 3 m of fall under them.
- The facade shader is given the real ground height along each wall (`aGround`; walls are split
  every 8 m for it), so the dark plinth follows the ground and doors appear only where the ground floor meets it.

### 5.4 Measured roof levels

The lidar zones (4.5.3) become parts rising from the lowest roof; pitched roofs get their
measured eaves and ridge (with a 0.6 m overhang and soffit; 0.45 m on houses); rooftop plant is
drawn where it stands (boxes up to 8 m above the roof). Buildings with no lidar get a few
plausible plant boxes on flat roofs over 300 m². The card says "<n> m to the top of the roof,
measured by USGS lidar (2018)".

### 5.5 Roof colours

`roofs.json` colours go into `aTint` per vertex; a source's dome colour (`domeC`) wins on a dome.
Flat roofs without a colour use the style's gravel or membrane; `roof: 'green'` and `'solar'`
have their own surfaces.

### 5.6 Streets and walks with edges and surfaces (`roads.js`)

- Ribbons laid on the terrain, lifted a few centimetres by class (streets 0.055–0.07 m; walks
  0.085–0.13 m), with markings in the shader: double yellow centre lines on major streets, white
  edge lines, dashed lanes where there are several, zebra crosswalks (after 1950), gutters,
  sidewalk joints, steps. Paint stops short of junctions (nodes shared by two or more ways).
- **A walk is a slab**: on and round the campus (`CORE`), each walk gets side faces from its top
  down to 8 cm below the ground: a sharp edge and a line of shadow above the grass. They follow
  the walk's year and are hidden before 1925.
- **Walks by what they are made of** (OSM `surface`, kept by `gen_osm.py`): concrete (slabs
  about 1.5 m, 1.8 m on wide walks, a joint down the middle of walks at least 3.2 m wide, a
  tooled border, each slab a little different, broom finish, stains); brick pavers in running
  bond (red clay; concrete pavers buff-grey); asphalt; gravel; bare ground; wood. Untagged walks
  are concrete. A walk's mapped `width` (0.8–15 m) is used where given (the wide walks of Tech
  Green). Walks are gravel before about 1925 (blended 1915–1935).
- Streets are dirt until the 1910s and paved by about 1930; the Downtown Connector arrives in
  1951. West Campus's streets come with West Campus.
- Along the campus the freeway's banks and the bridges over it are the lidar's (4.27); a
  street's own surface where OpenStreetMap gives one; traffic signals and stop signs (4.27).

### 5.7 Lawn and grass blades near the camera

- The ground shader paints lawns with greener and drier patches (Atlanta's lawns are rarely
  even) and a little darker beside the walks (`land3` holds the walks).
- `grass.js`: clumps of three crossed cards (0.45 m wide, 0.11 m tall) on a grid that follows the
  camera (radius 14 / 20 / 26 m, spacing 0.55 / 0.42 / 0.42 m for low / medium / high), kept only
  where the land-cover map says lawn (not on streets, lots, plazas, water or walks), faded out
  from 0.6 of the radius, from 1925, and hidden when the camera is more than 40 m above the
  ground. Each grid point has a fixed jitter, so clumps stay put as the grid moves; the grid is
  re-laid only when the camera moves a cell. Far away the lawn is the ground's own texture;
  within about 35 m the blades give it depth.

### 5.8 Trees from lidar, with bark

- `trees.js` draws the measured trees (`canopy.json`), the biggest crowns first (by r² × h) up to
  a budget: 9,000 / 16,000 / 26,000 for low / medium / high. The rest of a dense wood reads the
  same from above.
- Species by shape: a pine if at least 16 m tall and narrow (r/h < 0.2), a small flowering tree
  if under 8 m, else an oak; each scaled to its measured height and crown.
- Each tree: a tapering trunk flared at the root, a few branches, and 30–64 alpha-tested
  leaf-cluster cards (oak 64, pine 48, small 30; ×0.72 on medium, ×0.45 on low, with bigger
  cards), with normals pointing out of the crown and darker inside: that is what makes a crown
  read as round. `alphaToCoverage` on the leaves.
- Bark in the shader: grey-brown, furrowed up the trunk.
- Without `canopy.json` it falls back to OSM's trees plus lawns, woods and streets planted at
  today's density.

**Trunks off the streets.** A crown the survey measured over a street is a street tree whose
canopy overhangs the road; its centre is in the roadway. Every trunk within half a street's width
(by class) of a street's centre line is moved to the verge, a metre beyond the edge.

**When each tree came in** is an illustration, not a record, but it should look like the era:
trees with many crowns round them (a wood) stand from the start, as the woods along the creeks
did; lone yard trees come in 1898–1965 and street trees 1905–1960, each growing for fifteen years.
(At first each tree had a random year from 1885 to 1960, which in the 1890s scattered single trees
over open fields and roads.)

### 5.9 Clouds and haze

`clouds.js`: one wide layer of fair-weather cumulus (noise, lit from the sun's side, drifting
east), fading out between 5 and 11 km from the camera so it never shows an edge, greying at dusk.
Keep the haze light (5.1, item 7).

### 5.10 Street furniture, cars and lamps

- `furniture.js` draws benches (wood slats on black iron), bins, bicycle racks, fountains,
  drinking fountains and flagpoles where OSM maps them (773 furniture nodes here). Benches face
  the nearest walk within 12 m; racks and bins run along it. Each appears with the dated buildings
  within 40 m, never before 1925.
- `cars.js`: parked cars of their era in the lots and along the kerbs, and lamp posts along the
  walks, each with `nearYear()`. Outside `CORE` cars, lamps and street trees are thinner, which is
  how the whole terrain square stays fast.

### 5.10b People, traffic and game day (`people.js`, the seats' shader)

A campus with no one on it looks abandoned, and the clothes date a view as well as the
buildings do. All of it is moved on the GPU: each instance carries its segment (a, b), its
ground heights, speed, phase and years; the vertex shader places and turns it (`MOVE.uTime`,
advanced in `onFrame`). No per-frame CPU work and almost no memory (the phone heap stayed at
199 MB). They cast no shadows (the depth material does not know the motion).

- **Walkers** go to and fro on the campus walks, legs and arms swinging with the stride. Each
  is tied to a campus building with a recorded year standing in its year, and walks a piece of
  walk within 70 m of it that exists then (else along the building's front), so the crowds
  follow the campus as it grows. Styles: suits and hats 1888–1945; slacks and shirts 1946–69,
  skirts from 1952 (women admitted); casual clothes, school colours and backpacks from 1970.
  More of them over each era (enrolment). Built facing +z and turned to +x in the shader:
  turn the normals the same way.
- **Traffic** drives the arterials (trunk, primary, secondary, tertiary) and the Downtown
  Connector from 1952, with the parked cars' era models and palettes (buggies at 3 m/s, fewer;
  none on the motorway). A street through houses of the Sanborn maps gets no traffic while they
  stand (the roads' `until`). Instanced attributes must be passed on as varyings (`vPaint`), or
  every car comes out black.
- **Game day** (More menu, and the stadium's and Russ Chandler's cards) fills the stands in the
  seats' shader: a spectator on most 0.5 m seats, mostly gold and white, a head at the back of
  each tread, the aisles left clear. No geometry, so 55,000 fans cost nothing.

### 5.10c Routes through the junctions (`people.js`: `graph`, `route`, `routeTexture`)

Walkers used to pace one piece of walk (at most 40 m) to and fro, and cars drove one street
segment and started again at its beginning, popping every few seconds. Both now follow routes:

- **Graphs**: the walks (footway, path, pedestrian, steps, crossings) and the arterials are cut
  at their OpenStreetMap nodes; pieces meet where their coordinates agree to 0.1 m. One-way
  streets get one direction only.
- **A route** starts on a directed piece and goes on at each junction by a weighted draw that
  favours straight on (cars strongly, walkers mildly), never back the way it came and no hairpins,
  up to 157 m for walkers and 1 km for vehicles. It only takes pieces that stand in its year: a
  walker's walks exist by the walker's first year (`nearYear`), a vehicle's streets are as old as
  the one it starts on (the Sanborn `until`) and a car on the Connector stays on it. A walk that
  ends soon is extended the other way from the start too, so few walkers pace a few metres.
- **On the GPU**: each route is resampled every 2.5 m (walkers) or 4 m (vehicles), with ground
  heights, into a float `DataTexture` (64 or 256 samples a route, four routes a row, so the
  texture stays far below 2048 rows). An instance carries only its route number and length,
  speed and phase. The vertex shader reads four samples (texelFetch) and blends the heading
  between them, so figures and cars turn through a corner instead of snapping. Walkers go to and
  fro along the route; vehicles drive on and come round again, growing in and shrinking out over
  their first and last 4 m.
- **Memory**: the texture's samples are dropped from the JS heap once uploaded (`onUpdate`);
  after a context loss they are not rebuilt.

### 5.11 The stadium: raked stands, measured by lidar

Do not draw a stadium as the lidar surface. A heightfield draped over the stands (the first
version) reads as a blob: soft, bent stands, walls hanging from its edges. Draw every stand as a
raked stand (`stand()` in `landmarks.js`: a stepped profile extruded along the side; treads,
risers and back wall told apart by an attribute) and use the lidar only to **measure** each one:

- Bin the stadium grid (`lidar.json` `stadium`) by side: points within the length of the field
  and beyond the touchline are the west or east side; beyond the end lines, the north or south end.
- Within each side, take the height by distance from the middle of the field (4 m bins). The
  profile shows the front row's distance, the lower bowl's rake (about 0.35–0.45), where an upper
  deck starts (the slope jumps to 0.6–0.95) and its top.
- Write each stand as rows, tread, riser, front distance, deck foot and length (`STADIUM` in
  `history.js`, from the year of the rebuilding the survey shows). Side and end stands of the lower
  bowl are **mitred** at 45° so the corners close.

Shading: treads are aluminium benches; risers a bright bench edge over its shadow (they are what
you see from across the field); stepped aisles every 14 m along the stand (an along-the-stand
attribute, not world x+z, or they slant). The field's paint (lines, hashes, numbers, the mower's
stripes from 1913; GT and GEORGIA TECH from 2003) is its own 2048 px canvas on a plane over the
pitch: painted into the map-wide ground texture, where a pixel is metres wide, the yard lines were
broad grey bands.

### 5.12 Crowns and landmarks

`landmarks.js` draws what footprints cannot: the stadium stand by stand, Tech Tower's TECH signs
(one word across each face, lit at dusk from the 1930s), the Coliseum's ribbed dome (1956), the
Kessler Campanile (an 80-ft spiralling obelisk of 244 plates in a fountain and tiered lawn), the
Holland plant's chimney, Bank of America Plaza's gilded lattice pyramid and 27 m gold-leaf
obelisk (lit orange at night), and the crowns of the other towers (`finial`, `twin`, `fins`).
191 Peachtree's two crowns stand within its height, so the towers under them stop 13 m short.

### 5.13 Things that looked fake, and the fix

| Looked fake | Fix |
|---|---|
| Soft, blurry everything on phones | full device pixel ratio |
| Blurry streets close up | streets and walks as geometry with markings in the shader |
| Shimmering windows and lines in the distance | `fwidth` antialiasing; fade to the average |
| Boxes | cornices, soffits, parapets, rooftop plant; then measured roof levels |
| Grey roofs everywhere | roof colours from the latest orthophoto |
| Blob trees | leaf-card crowns; then measured trees with bark |
| Stands hovering over a slope | `addFlat` before anything is placed |
| Buildings sunk into slopes | stand at the top of the slope, walls down to the lowest ground |
| Painted-looking facades at street level | rooms behind the windows; doors at the ground |
| Walks painted flat on the lawn | walk slabs with side faces and surfaces; grass blades that stop at the walks |
| Empty green hills at the map's edge | map the whole terrain square; canopy beyond it |
| Heavy haze | `fogDensity` about 0.0002 |
| Home Park bungalows as 15 m towers | treetops over small houses keep the map's height |
| A 100 m sliver on a 16-storey building | roof levels found a metre in; thin pieces dropped |
| Slopes turned to terraces | weighted-mean gap filling, never nearest value |
| Wobbling stadium rows | median then light blur on the bowl grid |
| Buildings inflating like a balloon as they went up or came down | floor by floor, a bare concrete frame with its cut floor slab showing, then the facade |
| Every building as clean as the day it opened | weather by age (5.14) |

---
- Today's land cover in every year: the red running track is drawn from the 1960s, swimming pools
  from 1950 (they have their own channel in the land map, apart from ponds and reservoirs), and
  the early pasture is a summer green with dry and trodden patches, not khaki.

### 5.14 Weather by age, and surfaces close up (`buildings.js`)

Every facade was as clean in 2026 as in its first year. Now the years show, in the same shader,
from a varying `vAge` (years since `built`; an undated building starts at 12, being older than
its first record). The weathering is a look and says nothing on the card.

- **How much**: `wx = smoothstep(0, 40, age)`, times 0.55–1 by the building's seed (some weather
  faster), times `BUILD.uWeather` (1; 0 turns it all off, for comparisons and if a slow phone
  ever needs it). A building is clean when new and has most of its weather by forty.
- **Rain run-off**: dark streaks under each window's sill down the spandrel, and from the coping
  down the top of the wall, from long thin noise (`x / 2.6`, `y / 38`). Not on curtain walls.
- **Damp at the foot**: a ragged band up to about a metre, darker and greener.
- **Broad stains and darkening**: big patches (`x / 37`, `y / 23`), and old walls about 15% darker
  overall.
- **Roofs**: flat membranes get ponding rings and brown with age; shingle roofs get the black
  algae streaks of the South running down the slope (along the eaves from the face's own normal,
  since a pitched roof's `aWall` is plan x, z and height above the eave) and moss at the eaves.
- **Glass**: dust in the bottom of old panes.
- **Surfaces close up** (always, not by age): each brick a little different (some burnt, some
  pale), brick relief from `brick_normal.jpg` (now loaded as `gtbrickN`) on a tangent frame from
  screen derivatives (three's `perturbNormal2Arb`), concrete styles (concrete, deck) with the
  concrete texture and form-tie holes every 0.61 m, houses with lap siding (a shadow line under
  each 0.2 m board) whose paint chalks with age.
- Pitfalls: the noise texture sits mostly between 0.3 and 0.7, so stretch it
  (`(n - 0.5) * 3 + 0.5`) before thresholds, or nothing passes them. The albedo is linear: a
  multiplier of 0.85 shows as only about 7% darker on screen, so the factors look strong in the
  code. Take derivatives (`dFdx`) outside the branches that use them. Compare with
  `app.BUILD.uWeather` at 0 and 1 from one page load (`probe.js`).

### 5.15 Cars, lamps and trees close up (4 December 2026)

The owner asked for the trees, cars and street lights to look "better and more realistic" and
"more textured". Before and after renders of 1950 and 2026 from the same eight views (a parked
car, a street, a tree, a lamp by day, at dusk and at night, from above) were compared at each
step; the views are in `look.js`-style scripts (`probe.js` with a camera per view).

- **A car's parts are surfaces** (`carSurfaces` in `cars.js`, shared by parked cars and the
  traffic in `people.js`). Each part's vertex colour says what it is: 1 paint (the instance's
  colour, with the era's sheen, `paint` in `ERAS`: roughness and metalness; a horse's coat is
  matte), 0.95 head lamps (pale, glowing at dusk), 0.7 alloy wheels (dull silver), 0.55 chrome,
  0.3 tail lamps (red), 0.08 glass (dark and glossy), 0.04 black (tyres, rubber, trim). Before,
  every part took the paint's colour and one sheen: a red car's chrome was dark red, its tyres
  shone like metal.
- **The car models** (`MODELS`): the 1920s–40s sedan (to 1950) has a long bonnet between black
  mudguards (extruded half rings), running boards, a radiator with a chrome shell and a dark
  core, lamps on the mudguards, big wheels with chrome hub caps; the 1950s–70s car is a side
  profile extruded and rounded (long bonnet and boot, wheel arches, a glasshouse under a thin
  roof with a broad rear pillar, a chrome strip along the sides, chrome bumpers, a dark grille
  and lamps standing proud of the rounded face, silver wheel covers). Today's car (from 1985) was
  already a profile; its wheels are alloy now. Before, the two older models were boxes on black
  blocks as wide as the car.
- **Lamps light the ground at dusk** (`lampLight`): a glow 3.2 m across at each globe or lantern,
  always facing the camera, and a pool 11 m across on the ground under it, lying on the slope
  (the terrain's height at its four corners). Both are added to what is behind them
  (`AdditiveBlending`, no depth write), from the lamp's year, and off the screen by day
  (`BUILD.uNight`). Before, only the globe lit up and its light fell nowhere.
- **Leaves** from an atlas of real-looking sprays, broadleaf and pine (4.11.1); **bark** darker
  (linear albedo about 0.03 in the furrows and 0.1 on the ridges, an oak's or a pine's; before,
  twice that, and trunks in the sun read as pale grey sticks); **limbs** of the broadleaf trees
  rise and then spread (`bough`: two pieces with the bend lifted), where one straight piece each
  read as a fan of sticks.
- **The ground under a street's edge**: where a street's soft edge met a car park, the street's
  and the car park's weights were combined with `max()` and fell to one half, and the yard's
  green showed through the asphalt as a band along the street. They are added now (clamped):
  `ground.js` `ALBEDO`.

What it costs: the leaf atlas is two small files (87 and 45 KB). The car models are 380 (the
buggy), 956, 964 and 692 triangles, 2,992 together against 1,452 before; the broadleaf trees
about a third more (the limbs). Each era's cars are one instanced mesh with a place for every
parking spot (4,909), and until this change all four were drawn every frame, three of them
collapsed in the vertex shader: now `main.js` (`onYear`) hides the meshes of the other eras
(`userData.era`, the lamp posts too), so a year draws at most 956 × 4,909 ≈ 4.7 M car triangles,
against 7.1 M before the new models (10.2). The lamp light is two instanced quads per lamp that
put pixels on the screen only at dusk (by day the vertex shader sends them off it). The phone's
heap with all of it: 201.0 MB on `perf_phone.js`'s exact line (200.4 before; budget 250).

### 5.16 Traffic that fills the streets, and the ground under them (9 December 2026)

At the owner's request ("streets nearly empty"; "traffic should increase over the years ... the
Connector gets horrible, especially around 5 p.m."; "fix the wavy roads"). `people.js`
`buildTraffic`, `trafficAt`, `advanceTraffic`, `carLights`; `ground.js` `setCut`.

- **Lanes.** A vehicle keeps to a lane as `roads.js` draws it (the same width and lane lines:
  `WIDTH`, the lanes of OpenStreetMap), not to one line 4 m from the middle.
- **The freeway is driven one way.** `osm.json` carries no `oneway`; a motorway's carriageway is
  drawn in OpenStreetMap in the direction of travel, so its ways are one-way here, the lanes on
  both sides of the line. Until this day half the Connector's cars drove against the traffic.
  The dashed line down the middle of a carriageway is drawn now (it was switched off).
- **Several vehicles to a route.** A route (up to 1 km, a row of the route texture) carries all
  its lanes' vehicles: those of one lane share a speed and are spread along it, so they keep
  their distance; the freeway's left lanes are the faster. Fewer routes than before (one per
  260 m of street, was one per 120 m), so the texture is smaller though the vehicles are five
  times as many (about 5,400 at high quality). A route starts on the piece fewest routes pass
  yet (of twelve picked), and carries fewer vehicles where others overlap it: every street is
  as full as its kind (`GAP`: a lane's vehicles 30 m apart on the freeway, 90 m on a trunk or
  primary street, 170 and 260 m on the lesser ones, at today's evening peak).
- **By year and by hour, by rule** (`BY_YEAR`, `BY_HOUR`; no traffic counts have been read: a
  look, like the number of walkers, and nothing on a card comes from it). The share of the
  vehicles on the road rises with the years (the freeway 0.14 in 1952 to 1 today, the streets
  0.1 in 1900 to 1) and over the day (a morning peak, the highest at a quarter past five, little
  at night). Above six tenths full the traffic slows: at today's evening peak the freeway moves
  at a sixth of its speed, a street at half. The distance driven is summed frame by frame
  (`MOVE.uDrive`), so a change of speed does not move a vehicle. A vehicle's rank is in `aKind`
  (0 to 0.45; below zero on the freeway; a walker's is 1).
  **Open (Opus):** counts from the Georgia DOT or the city's traffic reports would replace the
  rule (survey 3.5).
- **Lights after dusk** (`carLights`): the head lamps' beam on the road, a glow at the head lamps
  and a red one at the tail lamps, facing the camera with a least size on the screen (a street
  reads from the air as white and red points); the lamps themselves glow. The same instances as
  the vehicles (shared attributes); nothing is drawn by day. Not on the buggies.
- **One era a frame.** The traffic's meshes carry `userData.era` like the parked cars': `onYear`
  hides the other three (all four were drawn every frame before, collapsed in the shader), so
  a frame has no more triangles than before. The route and lane attributes are shared by the
  four eras.
- **The wavy roads: the lidar ground's 10 cm steps.** `cut.json` holds whole decimetres on a 2 m
  grid. A street laid on it was a flight of terraces 2 to 20 m long, each step a 5% ramp, and
  waved in the light all along the Connector. `setCut` smooths the steps at load (each node the
  mean of those within 4 m that lie within 4 dm of it, three passes, kept in centimetres): a
  slope is even, a wall's edge stays. No new download; `gen_cut.py` could write centimetres
  when the lidar cache is next at hand.
  **Left:** the scalloped bank beside the car park east of the freeway at North Avenue (humps
  every 20 m: in the survey's ground itself, to be looked at with the lidar cache); a ragged
  patch of paving between Williams Street and the freeway (the ground mask).
- **Left of the survey's traffic items:** vehicles do not stop at the signals (3.6: the routes are
  closed forms on the GPU; a stop needs a phase per junction); no buses, lorries or streetcars
  (3.8); the cars of 1985 on are one saloon (today's taller cars).
- Tests: tour, phone controls; phone heap 204.4 MB (was 203.8).

### 5.17 People: rounder figures, standing, sitting, riding (9 December 2026)

Survey items 3.1 to 3.3 (`people.js`: `figure`, `WALK_BODY`, `buildPeople`).

- **The figure** is round where it was boxes: six-sided limbs, an eight-sided trunk and hips,
  sloped shoulders. Thigh and shin, upper arm and forearm are separate parts (`aPart` 1-8), so
  the shader bends the knee as a leg comes forward and keeps the forearm a little bent.
- **Kinds** (`aKind`): 1 walking; 2 and 3 standing, turned to one side of the walk or the other;
  4 sitting; 5 riding. A standing pair shares a route and a phase, 0.8 m apart, facing each
  other; one of two moves a forearm as if talking. One walker in ten (as pairs) stands.
- **Sitting**: on the benches OpenStreetMap maps (`furniture.js` hands their places and fronts
  on: `userData.benches`), from the bench's year, about one bench in three in a style's years,
  one or two on it. A bench has a route of its own in the route texture (one step, from the
  seat towards its front). Not the skirted figure (its skirt does not bend).
- **Riders**: a ninth mesh, the figure of today on a bicycle (wheels, a diamond frame, bars, a
  saddle: part 9, which the pose leaves alone), 110 at high quality, 4 to 6 m/s on the walks,
  not on steps. From 1970, **by rule**: bicycles were on the campus long before, and no source
  has been read for how many or when. **Open (Opus):** the Yearbook's own pictures by decade
  (survey 3.3, 3.4).
- **One style a frame**: the meshes carry `userData.era` (as the cars'); `onYear` hides the
  styles of other years. The triangles a frame are about what they were, though a figure has
  half as many again.
- **A texture nobody draws is never sent.** With the styles hidden by year, a page that opens
  in 1885 drew no walker, the route texture was never uploaded, and its samples (2.4 MB) stayed
  in memory. `main.js` uploads both route textures at once (`renderer.initTexture`).
- How many stand, sit and ride is a rule, like the walkers' number. Walkers still pass through
  each other.
- Tests: tour, phone controls; phone heap 204.7 MB (204.4 before).

### 5.18 Flat roofs without the cloud, lit rooms by use and hour (9 December 2026)

Survey items 4.2 and 4.3 (the building shader in `buildings.js`, `BUILD.uLate` set in `main.js`).

- **Flat roofs** read as cloud from the air: the ponding rings were 30% dark and 20 m across,
  on top of a wide tone range. Now the tone range is narrow (the orthophoto's colour, where a
  roof has one, varies 3% either way), the rings are faint (12%) and about 11 m across, the
  browning 6%. Nothing new is drawn on a roof: parapets and plant remain what the lidar measured.
- **Lit rooms** were one rule for every building (38 to 58% of the windows, by the room). Now a
  share by the kind of wall: houses and halls of residence (style 6) 55%, glass buildings (styles 4,
  5, 10) 42%, the rest 30%, each building between 0.55 and 1.3 times that. Outside the houses half
  of the choice is by the floor, so whole floors are lit or dark. `uLate` thins them from half past
  nine to half past midnight (houses to a tenth, glass to 30%, the rest to 22%) and brings them
  back from five to half past six. The far glow of a tower uses the same rule (it kept the old one
  at first: towers half lit at two in the morning).
- This is a rule, not a record of any building's lights, like the cars and the people. Not done:
  the light's colour by decade and no electric light before the campus had it (the year needs a
  source: Opus, survey 4.3).
- Phone heap unchanged: 204.7 MB.

### 5.19 The eye kept out of walls (9 December 2026)

Survey item 1.3 (`main.js`: `groundedAt`, `configureWorld`, `keepOutOfStone`, `solidAt`;
`streetview.js`: `standAt`, `enter`).

- **The cause of walking into buildings**: `standingAt` gives the tallest part at a point, and where
  parts are stacked (Tech Tower: a lower part from the ground, an upper part from 8.5 m) the
  tallest starts above head height, so the walk took it for an overhang. `groundedAt` asks whether
  any part at the point stands on the ground; the walk, the labels' `solidAt` and the orbit use it.
- **On foot** a body stays 0.6 m from a wall (eight points round it). A walk begins on the nearest
  spot a body fits with open ground 3 m off on five sides of eight (not a light well), and with a
  wall within 6 m straight ahead the view turns the least it takes to have 12 m open.
- **In orbit** the camera is lifted over the ridge (eaves plus the roof's rise, where it was put
  inside a pitched roof), and beside a wall it steps back by 1.6 near planes (1.2 to 2.5 m).
- `standingAt` and `groundedAt` now rank parts by eaves plus rise.

### 5.20 The land beyond the map, darker and uneven (9 December 2026)

Survey item 1.4, in part (`ground.js`, the canopy beyond `MAPPED`). From a low view near the rim
the canopy read as a lawn over bare hills: flat ground in full sun beside trees that shade
themselves, its tree-scale grain averaged away at a distance. It is now 0.7 as bright and uneven
at 430 m and 140 m, with greyer patches where more roof and yard would show. A tone, no shapes.
Looked for and not found: the survey's "pale blue patch that reads as a lake"; the blue in the
north-west is the waterworks reservoirs, which are real. Still open: no trees or houses stand past
the rim (the edge is a line from high up), and a far ring of terrain from the USGS elevation.

### 5.21 Vehicles wait at the signals (9 December 2026)

Survey item 3.6 (`people.js`: `PLACE`, `buildTraffic`, `CYCLE`; `tests/signal_queue.js`).

- **Where**: `buildTraffic` finds the signals of `data/signals.json` each street route passes
  (within 6 m of its line), puts the stop line before the junction's widest arm, takes two nodes
  of one junction as one light, and writes up to four in the fourth number of the route's first
  samples (decimetres along, plus 16384 times the phase in 64ths). Not on the freeway.
- **When**: a cycle of 40 s, half green each way; north-south and east-west are opposite, each
  junction with its own offset. A rule: no timings are recorded. From 1955, the year the model's
  signals stand (furniture, 5.9); before it nothing stops.
- **How, in the shader**: a lap of a route lasts a whole number of cycles, so every lap meets the
  lights alike. The vehicle and the three ahead of it in its lane (evenly spaced, `aLane` to a
  lap, ranked by a golden-ratio sequence so the shader knows which of them the hour's density
  draws) are taken through the lights in turn: one waits for green, 7.5 m behind the one ahead
  that has not crossed, and moves off 1.6 s after it. A lap done before its longest time, the
  vehicle is gone until the next, so such routes carry more vehicles (and before 1955 a share
  of them is hidden).
- **Checked** in a port of the arithmetic (`tests/signal_queue.js`, at 1.6 times the real
  density): no pass on red; 0.3% of neighbours within 6 m (queues longer than four); 25 jumps
  forward in 12 million half-second steps (a vehicle ahead leaving the reckoning).
- Not done: stopping and starting are instant; the signal heads show no changing lamps; stop
  signs are not obeyed; turning vehicles do not yield. Phone heap 204.9 MB.

### 5.22 Streets without teeth: the lift before the cut, level kerb to kerb, a limit on the grade (9 December 2026)

The owner's picture: Williams Street in 1938, its edge a saw's. Three faults in `roads.js`, all
found by reckoning every ribbon point against the ground of its year (777,000 points):

- **Before the freeway** a street older than the cut is lifted by `aDy` to the ground as it
  lay. The lift was reckoned from the draped height, but where today's street runs along the
  Connector's wall the point is laid level at the wall's top (`lev`): such points stood metres
  off the old ground, alternating with their neighbours. `Dl` now takes the lift from the height
  drawn. Before: 2,613 points more than 0.7 m off the old ground; after: none.
- **Kerb to kerb** a street or drive (codes 0, 5) is held within a cross-slope of 4% (plus
  0.1 m) of its middle. Draped freely, an edge that met a levelled pad or a bank's foot dropped by
  metres at one point (North Avenue's notch at Grant Field).
- **Along its length** the middle climbs no more than 18% (a drive 25%), the step spread
  forwards and back; a lone point laid level between two draped ones is draped.
- Left: 15 steps of about 1.2 m in 3 m, nearly all drives at parking decks. A street may now lie
  up to a metre off the ground at such places (184 points of 349,000).

### 5.23 Stars (9 December 2026)

Survey item 5.6, in part (`stars.js`). 2,200 points on the far plane after dark, scattered by
rule: no catalogue is read, so no constellation is to be found, and the code says so. All of
them show in 1885, the brightest tenth today (the city's glow, a rule), dimmed toward the horizon.
Not done: the moon, a redder dusk, overcast, rain.

### 5.24 Streets beside a levelled pad keep their ground; a bed for the streets in the lidar's ground (9 December 2026)

The owner's remark: North Avenue at Techwood Drive, 2026, "wavy, sloppy". Read along the streets
(`terrain.heightAt` every 4 m), the fault was Techwood Drive: Grant Field's levelled pad
(`addFlat`, east edge x 244) eases back to the hillside over 26 m, and the street, 8 m from the
stand's foot, lay in that: at the field's level (-16.5) along the whole stand and climbing 6 m in
20 m to North Avenue, where the lidar has it falling evenly from -10.6.

- **`Terrain.keepStreets`** (`ground.js`, called in `main.js` after the pads): each pad gets the
  streets near it (trunk to unclassified, as wide as drawn); within 1.5 m of a kerb the pad has no
  say, its full say from 6.5 m. The bank that makes at Grant Field is under the east stand.
  Techwood Drive now falls 5.6 m in 240 m.
- **`Terrain.bedRoads`** (after `setCut`): along each street's middle the lidar's ground is read
  every 2 m and smoothed (the mean over 12 m each way, twice, read 12 m on beyond the way's ends);
  the grid's nodes in the roadway take it, easing back over 4 m beyond the kerb. Not under a deck.
- **The cut grid's rim** eases to nothing over its last 10 m (a step of decimetres where the
  survey and the elevation model meet).
- Left: steps of 0.3 m in 4 m along North Avenue at x 200, 242 and 262. The kerbs' dotted band in
  these headless pictures is the software GPU's (survey 3.11), not on the owner's phone picture.
- Phone heap 205.1 MB.

### 5.25 The Ramblin' Wreck, an Easter egg (9 December 2026)

One hand-made car, `gatech/js/wreck.js`, drives a round of the old campus: North Avenue, Techwood
Drive, Bobby Dodd Way, Cherry Street (a shortest path over the driveable OSM roads through four
corners, rounded, 1.8 m right of the line, 6.5 m/s). Nothing announces it: one finds it, and a tap
on it opens its card.

- **The model**: a 1930 Ford Model A Sport Coupe, shaped from the photograph in
  `evidence/ramblin-wreck/` (Commons, public domain, 2006) and the Model A's published size:
  lofted body and bonnet, white soft top, white fenders and running boards, wire wheels of thirty
  laced spokes in whitewalls, radiator shell and stone guard, lamps on a bar, horn, twin-bar
  bumpers, the GT on the doors, rumble seat, spare, a driver, and the two pennants (felt with a
  picture on each face, so the words read from both sides; they ripple).
- **Its years**: shown from 1974 (`WRECK_FROM`), the year of today's gold and white (Wikipedia);
  the school's since 1961, but its paint of 1961-73 is in no source here, so it is not drawn then.
  The card says so, and that the round is the model's own.
- **Wiring**: made in the frame hook beside the scooter (`app.wreck`); `tapAt` asks
  `wreck.pickAt(x, y)` first (a screen-space circle, since it moves). Lamps light with `uNight`.
- It does not know the traffic or the signals: it drives through both.
- Phone heap 206.0 MB (the pictures on its canvases and its 6,490 triangles).

### 5.25.1 The Wreck redone from six photographs (14 December 2026)

The owner found the bumpers odd and missed the GT on the back. The model was held against
photographs from each side (`evidence/ramblin-wreck/README.md` lists them and what each gives).

- **Along the car**: body parts are still written at the places of the first model; `put()` moves
  each to where `side-2008.jpg` has it through `KNOT` (pairs of written x and measured x: the
  tail's end, the top's back, the door's cuts, the bonnet's back, the radiator shell's front;
  the photograph registered on the two hubs, 2.629 m). `wx(x)` gives the place of anything not
  merged (grille, plate, the door's GT). A part put with a third argument (`fixed`) is written
  where it is: wings, boards, bumpers, spare, chassis.
- **Wings**: `FW`, `RW` are the top lines from the side view (splines); `skirt()` turns the
  outer edge down (never below the running board).
- **Bumpers**: `flat()` is a bar along a line in plan. Front: two bars 44 mm tall, 20 mm apart,
  at 0.438 and 0.502 m, 1.50 m wide, 10 cm before the tyres (`FB`), clamps and arms. Behind
  (`RB`): a short pair each side of the spare, ends bent round the wings.
- **The back** is the car of 2005 (`rear-2005.jpg`): lid open with the white GT, wire spare under
  a white cover with Ford's oval, two tail lamps on stalks, plate 563. From 2008 the photographs
  show a bare spare with the Yellow Jacket shield and no GT on the lid: not drawn (one state).
- **The GT** is drawn as shapes on a canvas (an arc and five rectangles), not with a font: the
  same on every phone. One material for the doors and the lid.
- 18,598 triangles (16,074 before). To look at the model alone: a page that imports
  `wreckModel` with `buildings.js` mapped to a stub in the import map renders in seconds, where
  the whole site takes minutes (the harness is not in the repository; worth adding to `tests/`).
- Pitfall: a Commons category holds copies of the Wreck (the hotel's shell, the Alumni
  Association's roadster, the Savoy museum's car, which carries a GT board on a rack). Read the
  file page before using one. Flickr through Openverse had the only clear views from behind.

### 5.26 More kinds of vehicle: buses, lorries, vans, taller cars (9 December 2026)

Survey 3.8, without the streetcar (its lines and years are Opus's to find first).

- **Models** in `cars.js` `MODELS`: `suv`, `van`, `bus` (35 ft: 10.7 × 2.55 × 3.0 m), `lorry` (a
  bonneted tractor and a 40 ft box trailer, 16 m). Generic shapes at real sizes, like the cars. A
  new surface in `carSurfaces`: vertex colour 0.86 is a bus's or trailer's matte white.
- **Which vehicle is which** (`people.js` `KINDS`): every traffic slot has a fixed number (from its
  index); a slot in a kind's share is a car until the kind's year, then that kind. Buses 3% of the
  streets' slots from 1972 (MARTA took over the city's buses that year); lorries 10% of the
  freeway's, in the slower lanes only, from its opening; vans 5% from 1985 and taller cars 30% from
  2000, both everywhere. The shares are a rule: no count has been read. The van's and the taller
  car's years are when such shapes were common, not a record.
- **How**: each kind is a small fleet of its own (44 buses, 89 lorries, 178 vans, 1,064 taller cars
  at full quality) carrying copies of its slots' route, lane and rank, so a slot's vehicle keeps its
  place, its lane's speed and its turn at the lights whatever it is. The car eras end a slot at its
  kind's year (`aYr`). Lights after dusk: `FRONT` has each kind's lamps.
- A bus is 10.7 m in a queue of 7.5 m slots: it touches the car behind by a few centimetres.
  A lorry is one rigid piece: on a curve its trailer swings wide (the Connector is nearly straight).
- Phone heap 206.7 MB.

### 5.27 Finer grass at eye height (9 December 2026)

Survey 5.3. `grass.js`: the clumps were cards 0.48 m wide every 0.42 m, one height and nearly one
shade, so the lawn at eye height was rows of the same flat star. Now 0.32 m wide every 0.3 m (0.36
at medium quality, 0.5 at low), each clump its own width (0.6 to 1.5), height (most short, a few
twice as tall), lean and shade, all from its fixed seed. Twice the clumps at full quality (30,000
within 26 m); phone heap unchanged, 206.7 MB. The Connector's banks, striped and over-bright in the
survey, were looked at again and are not so since 5.20 and 5.24.

### 5.28 The campus emptied at 1946 and 1970 (9 December 2026)

The owner saw people in 1925 and nobody in 1970. Each clothing style (`people.js` `STYLES`) let its
people appear over the decades after its first year, starting from none; the styles before it end
that same year. So 1946 and 1970 had almost nobody, and the campus refilled slowly. Now a style
that follows others takes over their number in its first year (`carry`), and only the rest appear
with the years. Counted on the instances' years (a probe summing `aYr`): 569 people in 1969, 572 in
1970, 671 in 1971 (medium quality). The same count for the parked cars and the traffic found no
such gap at any era's change. Pitfall: a thing shown by eras needs its number checked across each
boundary, not only inside an era.

### 5.29 Grant Field: stands on the ground, nobody under them, a crowd of figures, the rebuilding's years; the Wreck ridden (9 December 2026)

The owner's report: today's stadium floats in places, people walk under the stands, the crowd is
not like people, the stadium tour leaves stands that should be gone; and the scooter ride should
be a ride on the Ramblin' Wreck.

- **Floating.** Today's stands (`STADIUM` from 2003, `stand()` in `stadium.js`) had a back wall 2 m
  deep whatever stood under them: an upper deck's back stopped 2 m under its front row, in the air,
  and the north stand's wherever the ground behind is more than 2 m under the field (it falls 5 m).
  `stand()` takes `foot`; `landmarks.js` gives every Grant Field stand a back down into the ground.
  The stands before 2003 (`sweepStand`) read the ground only at a span's two ends: a straight stand
  is one span, so its wall hung over any dip between. Now the lowest ground along the span, every 4 m.
- **People under the stands.** Today's walks run through where the stands are and were. A walk
  edge under a stand's or deck's outline (`stadiumOutlines`) is closed to walkers whose years meet
  the stand's (`people.js`, `stands`, `under`).
- **The crowd** (game day) was a square of shirt and a square of head on each tread, and stripes on
  the risers. Now a seated figure drawn over three faces: legs, lap, shoulders and head from above
  on the tread; the back and shoulders on the riser behind; the head over that riser on the front
  of the tread above; skins, hair and caps of several tones. For this a riser's first number is
  now the rows below it plus how far up it (both `stand()` and `sweepStand`). Still paint on the
  stand's faces, not figures: from a seat among them they are flat.
- **The tour and 2002.** The tour said the north stands were cleared in 1995; the chronology
  (`evidence/grant-field/chronology.md`, section 8) has the gymnasium cleared in 1995 and the steel
  north stand of 1958 standing to 2001. The text now says so. And the rebuilt lower east stand, the
  new north stand and the south seats were made for the 2002 season (the same table, 2001-2003):
  they were all 2003 in `STADIUM`, so in 2002 the east deck of 1962 hung over nothing and the north
  end was empty. Now 2002 for E, N and S; the north upper deck and the west stay 2003.
- **Ride the Ramblin' Wreck** takes the scooter loop's place in the Tour menu (`scooter.js`
  `wreckRide`): one round of the Wreck's own from where it is, the rider in the rumble seat (eye
  1.9 m, 1.33 m behind the car's middle), the car held under the rider (`wreck.hold`) at the
  ride's speed. Before 1974 the clock is set to 1974 with a note. The scooter still rides a route
  from Directions. `tests/ride_test.js` passes unchanged.

### 5.30 The Wreck's rides: a choice of rounds and places, a higher seat (9 December 2026)

The owner: the ride is good, the roof hides the road uphill, and the menu should offer more than
one way round, simply.

- **The view**: the rider stands in the rumble seat (`EYE_WRECK` 2.45 m; 1.9 m sitting before), and
  the view tips with the road's grade ahead (`ridePitch`, eased), so up a hill one looks up it.
- **The choice** (`scooter.js` `rideMenu`, `RIDES`, `GOES`; `#rideMenu`, a Back layer): Ride the
  Ramblin' Wreck opens three rounds (the classic one first: the Wreck's own; the whole campus by
  Fifth Street and Ferst Drive, 3.5 km; Tech Square and The Varsity, 2.5 km) and six places to be
  driven to from Tech Tower (Cherry Street). A round is its stops joined by the shortest way along
  the streets (`roundPath(osm, terrain, stops)`, the graph now out to 1,300 m); a place is a line
  there and back, ridden to where it passes the place (`marks`). `wreck.take(stops)` gives the car
  the line for the ride; at the end it goes back to its own round.
- The stops are street corners read off the map; the ways between them are the shortest, not a
  record of any drive. `tests/ride_test.js` checks the menu's buttons are all on a phone's screen.

### 5.31 The stands of 1911 on the hillside of 1911; the tour's 1913 stop (9 December 2026)

The owner's picture of the stadium tour's second stop: a roof on posts with nothing under it, a
block of spectators on the pitch, no west stand.

- The pieces of the map of 1911 (`grand11`, `court11`, `north11`, `east11`, `grandroof11`) were set
  on the level of the field as graded in 1913. Before the grading the hillside is up to several
  metres higher there (`terrain.heightAt(x, z, 0, year)`), so three stands were under the ground and
  the grandstand's roof showed above it. `buildGrantField` now lifts a piece older than the first
  of `data.fields` to the highest ground along its line in its own year (`liftOf`), and sweeps it
  against that year's ground; a roof follows its stand.
- The stop was "The west stands, 1913" and ran the clock to 1913.2, when the stands of 1911 have
  just gone and the concrete stand (`west13`, from 1914: half ready for 1914, whole by 1915, hsr)
  has not come: an empty field. It is now "1913-1915" and runs to 1915.5; the first stop's text
  names the wooden stands one sees there.

### 5.32 Request pickup: the Wreck as a cab, the year and Get out on the ride (9 December 2026)

The owner's wish: the year in sight on the ride and changeable, a way out of the car to walk on,
and the Wreck hailed like a cab from the corner button, which had been Buzz.

- **The corner button** (`#buzzBtn`, `streetview.js`) carries a side view of the Wreck (`WRECK_SVG`,
  a drawing of the model in `wreck.js`) and the label "Request pickup". A drag still stands one
  where it is dropped (street view, as before; `buzz_test.js` unchanged). A press stands one where
  one is looking and calls the car (`scooter.hail(true)`): one is stood at the kerb where it will
  stop. In street view the corner button is the way back (a plain ×) and a second button above it
  (`#hailBtn`, placed from the first each frame) calls the car to where one stands.
- **The car** (`wreck.js`): `call(x, z)` routes from where it is to the place along the streets and
  shows the last 150 m of the way; `waiting` when it is there; `release()` lets it drive on, and it
  is back on its round once out of sight (260 m from the camera, or the line's end). Within 25 m
  it stops where it is (a route between two points on one node has no length: NaN, pitfall 87).
- **The question**: when it waits, the ride menu opens in the middle as "Where to?": the rounds
  (from here, round, and back here: the stops of `RIDES`, or `CORNERS`, after the place) and the
  places. Closed without a choice, the car waits half a minute (the button asks again), then goes.
  Away from a street the car waits on the nearest one and the toast says so.
- **On the ride**: the year bar stays (it was hidden); a year before 1974 is put back to 1974 on
  the Wreck, which is not drawn earlier (5.25). The ride bar has **Get out** (scooter: Get off):
  the ride ends, one stays in street view a step to the kerb side, the car drives off. "End" is
  now "Map". The bar fits 390 px (`ride_test.js` checks).
- Not done: the Wreck does not mind the traffic or the signals, on a pickup either; the route's
  heights are today's in every year.

### 5.33 Signals that change, vehicles that brake and pull away, stop signs (10 December 2026)

The rest of survey item 3.6 (`people.js`: `PLACE`, `CYCLE`, `GREEN`, `EASE`, `signalBases`,
`signalPhase`; `furniture.js`: the signal material; `tests/signal_queue.js`).

- **The lamps change** with the lights the traffic obeys: the same cycle and phases, on the
  traffic's own clock (`MOVE.uDrive`, which runs slower when the streets are full, so a cycle
  lasts longer at the evening peak). The lamp that is on glows, by day too; the other two are dark
  glass. A lens is told by its vertex colour, a post's phase is an instanced number (`aPh`).
- **One time to a junction**: signal nodes within 45 m of each other share a phase
  (`signalBases`), as a route already took them for one light. North-south has the first half of
  the cycle, east-west the second, told from the arm a post faces and from the way a route runs.
- **The cycle** (a rule still: no timings are recorded): 40 s; a way may be entered for 0.435 of
  it (17.4 s, `GREEN`); the lamp shows green from 1.6 s before that (`EASE`: a waiting vehicle is
  already rolling), amber for the last 3.5 s; both ways are red for a second between.
- **Braking and pulling away.** The place a vehicle is drawn at is the mean of the places the
  old reckoning gave from 1.6 s before to 1.6 s after: its speed changes evenly over 3.2 s
  (3.4 m/s2 from 11 m/s), it comes to rest 1.6 s after the old sudden stop and begins to roll
  1.6 s before the old sudden start. In the shader this costs two squares at each light (the two
  corners of the stop), no second pass through the queue. A mean of places keeps the order and
  the distances of a queue.
- **Brake lights**: the tail lamps glow, by day as well, from the moment a vehicle begins to
  slow until it is about to move off (`brake`, a varying `vBrake`; the night glow is brighter then).
- **Stop signs** of `signals.json` on a street that carries traffic (the sign's node on the
  route, facing those who come along its arm) are a light with phase 64: every vehicle stops
  there for two seconds, those behind wait their turn.
- **Checked** in the port (300 random routes, a quarter-second step, 1.6 times the real density):
  103,507 stop lines crossed, none while the lamp was red; no vehicle moves backwards; braking and
  pulling away at most 3.44 m/s2; 0.3% of neighbours within 6 m and 50 jumps forward in 14
  million steps, both as before (queues longer than four; a vehicle ahead leaving the reckoning).
- Not done: a route obeys four lights at most, and none within 20 m of its start: a vehicle may
  pass a fifth light on red. Turning vehicles do not yield; walkers do not wait at crossings.

### 5.34 The land round the map: real ridges, trees past the rim, haze the colour of the sky (10 December 2026)

The rest of survey item 1.4 (`tools/gen_far.py`, `data/far.png`, `site.js` `FARMAP`; `ground.js`
`GRID`, `Terrain.landAt`, `ringGeometry`; `trees.js`; `shared/engine/sky.js`).

- **The far ring.** `gen_far.py` reads the land's height for 28 km round the campus from the
  source of the map's own terrain (the Terrain Tiles on `s3.amazonaws.com`, zoom 11, six tiles;
  cache `tools/.dem-cache/far/`): 256 by 256 samples, 110 m apart, each the mean of nine points,
  165 to 342 m above sea level (123 KB). `ringGeometry` runs a line straight out from each point
  of the ground mesh's edge (about 480 lines) with a vertex at 17 distances to 13 km, at the
  land's height (`landAt`: the mesh's own height at its edge, the far samples taken up over the
  first 500 m). The samples are dropped once the trees stand (`terrain.far = null`).
- **The old skirt was never drawn from above.** Its triangles were wound face down: from the air
  the ground ended at the mesh's edge and the sky's lower half showed beyond it, and from the
  ground it fell 80 m in 2.5 km. The ring's triangles face up. Past 13 km, long hidden by the
  haze, the ring drops 2.5 km by 26 km, so that from the air it has no rim against the sky.
- **Trees past the rim, by rule**: 9,000 at high quality (5,000, 2,500) in the 500 m beyond the
  mapped area, thinning outwards, of usual sizes, one in five a pine; about as many to the
  hectare as the survey's crowns just inside. They stand for the canopy the ground is painted
  as out there; `canopy.json` ends at the rim and no survey of them is read. No house or street
  is drawn among them: none is known to the model. Past the ground's own mesh (200 m beyond the
  rim north and south) a tree's foot is 1.2 m in the ground, since the ring's triangles are coarse.
- **The haze took the wrong colour.** With land now standing against the sky, the fully hazed
  ground showed as a white band along every horizon: the fog's colour was 0.9 of the sky's
  horizon row as read back, which tone-maps far brighter than the sky as drawn just above the
  horizon ((255, 255, 255) against (205, 210, 211) on the screen), and a little too blue. It
  is now 0.44 of it, the red 8% up: (206, 218, 220) at 0.47 and 1.05, a shade lower as set.
  Everything far off fades into the sky's own grey; before, it bleached. A fit by eye on the
  afternoon sky; at dusk the far ground is still a little lighter than the sky above it.
- Tests: tour, phone controls; phone heap 207.5 MB (206.7 before the two changes of the day).
- Not done: nothing stands on the far land (no towers of Buckhead, no Stone Mountain: it is
  25 km off and the haze ends the view at about 8); the trees past the rim stand in every year
  from their rule's years, like the canopy's tone.

### 5.35 Real light: one linear picture, the sky each place sees, haze, clouds, glow (23 December 2026)

The owner's recipe from his model of Wrigley Field ("Making a three.js scene look real"), ported to
plain JavaScript and three.js r170. `shared/engine/light.js`, `skyvis.js`, `post.js`, `sky.js`,
`atmosphere.js`, `gatech/js/clouds.js`.

- **One linear picture** (`post.js`): the scene is drawn as light into a half-float buffer with four
  samples a pixel and tone-mapped once, at the end. A shader that paints a colour meant for the
  screen (lamp halos, headlights, route dots, the sky's low glow) passes it through `toScene`.
  Without half-float buffers, or with `?hdr=0`, the old way is still there.
- **The sky's light** (`skyvis.js`): how much of the sky each place sees, in a volume of 420 m (1,300 m
  from high up) round the place looked at, worked out from 32 directions, one a frame. So it is dark
  under trees and between walls with nothing placed by hand. `?skyvis=0` turns it off.
- **Contact shading** and a second, wide shadow map (900 m) on a computer at `high` only.
- **Clouds** are marched once into a round map when the sun has moved 1.5 degrees, and light the ground too.
- **Haze** is a plain exponential, mixed as light. **Glow** is 4.5%; an eye adjusts slowly.
- **Streets had never been in the sun**: their triangles were wound downwards and `DoubleSide` turned
  the normals (`roads.js`, `faceUp`). Found because the sky's light made them black.
- **Leaves** let light through; the atlas has smaller, ragged leaves; lone cards above a crown are gone.
- **Grass** (`grass.js`) is single blades in the lawn's own colour, no longer crossed cards.
- **Bad pixels**: a triangle seen almost edge on is sampled outside itself, and a soft shadow's alpha there was
  in the hundreds. The screen's range used to hide it; in half floats one pixel lit up everything
  round it. Alpha, colour and light are clamped in the shared chunks (`light.js`).
- **Cost**, on a machine without a graphics card, old and new side by side: a phone's frame (`medium`) 1 to 8%
  more, a computer's (`high`, 640 x 360) 1 to 17% more; a full-size `high` frame costs more than that and
  could not be timed here. Phone heap 195.8 MB (192.0 before). No real phone or graphics card was measured.
- **A slow machine** (`lighten`): contact shading goes first, then all shadows and the sky's volume, then most detailed people.

### 5.36 People seen close have real bodies (23 December 2026)

`gatech/js/humans.js`, `gatech/data/people/` (1.9 MB: `people.bin`, `color.webp`, `normal.webp`), asked
for five seconds after the start on a computer, and on a phone only when someone is near.

- **Whose they are**: MakeHuman's body, clothes and hair, CC0 (Data Collection AB, Joel Palmius,
  Jonas Hauquier; Margaret Toigo, Elvaerwyn, culturalibre, RehmanPolanski, aethelraed, mindfront,
  wdg), built by `scripts/people/build.py` in the owner's Wrigley repository. No face is a real person's.
- **The same walkers**: `makeFolk` (`people.js`) says where each one is by the same sums as the shader
  (`PLACE`); keep the two in step. Those within `uHum` of the eye are left out of the plain figures.
  Reach and number: 45 m and 110 (`high`), 28 m and 48 (`medium`), 16 m and 24 (`low`, phones). Cyclists too since 5.37.
- **Dress is a rule, not a record** (`dress`): suits, hats and shirtsleeves before 1946, shirts to 1970,
  skirts from the 1952 style on, then T-shirts, jeans and shorts; the share of women since 1970 rises in outline only.
- **The reduced shapes have no calves** where the leg is bare: shorts and skirts always use the full one (`BARE`).

### 5.37 Cyclists and the crowd at Grant Field (23 December 2026)

`tools/gen_people.py` (needs `numpy`, `fast-simplification`) reads `people.bin` and writes `data/people/more.bin` (33 KB).

- **Cyclists**: sixteen poses a sex of one turn of the pedals, solved for the bicycle in the tool's `BIKE`; `Bikes` in
  `humans.js` draws the same bicycle (crank, saddle and grips at the same points: change both). The wheels and the
  crank turn by the distance ridden. A plain figure still stands for a cyclist far off.
- **The crowd** (`gatech/js/crowd.js`, on game day): one spectator to a seat in every stand of every year, 37,000 seats
  today, about 15,000 in 1926. The seats are read off the stand's own steps by the rule its shader paints them with (`seatsOf` and
  `seatsMaterial`: same cell, same hash, same aisles and tunnels; **keep them in step**). By distance: real bodies,
  bodies cut to about 500 triangles, a figure of 56, then the paint. Reach (m) and most real bodies: 18/42/300 and
  240 (`high`), 13/30/160 and 100 (`medium`), 9/20/70 and 40 (`low`, phones). `CROWD.uFan` tells every form where it ends.
- **Dress is a rule by year, not a record**, and one table (`TOPS`, `LEGS`, `CAPS`...) serves the bodies, the lighter
  figures and the paint (`LOOK`). Nine seats in ten are filled: no attendance is claimed.

### 5.38 Cars, lamplight, shafts of sun, asphalt (23 December 2026)

- **Cars** (`gatech/js/carbody.js`): today's saloon and taller car and the 1950s to 70s car are one lofted surface each,
  with windows, lamps, grille and wheel arches cut along clean outlines (`BODIES`: the sizes; about 4,500 to 5,000 triangles,
  fewer on phones). Full models are drawn within `CAR_NEAR` (120, 75, 45 m), the plain ones past it (250, 170, 110 before). The traffic's
  reach is 0.6 of that, and coarser: the Connector at dusk drew 7.9 million triangles otherwise, against 4.6 before.
  The car before 1950, the van, the bus and the lorry are as they were. A cut must leave a polygon wholly outside its region
  whole, or every cut splits the whole car (9,000 triangles at first).
- **Lamp posts**: a pool of light 16 m across, drawn 0.45 m nearer the eye, since the walks lie above the ground and hid it.
- **Shafts of sunlight** (`post.js`, `sunAt`; `high` only) and a light grade: cooler shade, warmer lights, 8% more colour.
- **Asphalt**: two sizes of the picture, turned, in place of one whose dark spots came round every 4 m; faint sealed cracks.

### 5.39 Walls and trees close up (23 December 2026)

Walls (`buildingMaterial`, `buildings.js`; all in the shader, no more triangles):

- **Windows stand back in the wall** (`deep`: 6 cm on a house, 12 to 22 cm on masonry; none on curtain walls): the eye's
  line is followed to the pane (`qx`, `qy`), the opening's sides are drawn on the way, and the sun followed back out leaves
  the wall's shadow on the glass (`gSun`, which also carries the shadow under sills, the band and the coping). The depths
  are usual ones, an illustration, not measured.
- **Brick**: pale joints of their own colour, each brick its own tint, one mean colour far off. The relief is only on brick (`gBump` is
  taken off glass, stone and doors: until then the courses showed across the panes and blinds).
- **No window behind a door**; no hair lines between the bays (a pixel's size is taken from `x` and `y`, which run
  on, never from `lx` and `ly`, which start again at each bay).

Trees (`trees.js`):

- **The nearest trees have a fine form** (`treeGeometry({ fine: true })`, `closeUp`): same lobes, rounder limbs that divide into
  twigs, a spray at each tip, more and smaller sprays. At most 40 within 48 m (`high`), 18 within 32 m (`medium`), 8 within 22 m (`low`), chosen again
  every two metres; `uClose` tells both forms where they change over. The shadow stays the full form's.
- **Bark**: plates and furrows with relief, by the metre (`barkUv`). A limb's end always carries a spray, near or far.
- **Cost** (`c8cf21b` against `a82dae1`, two quiet runs each, software rendering, so only the difference counts): phone within the
  runs' own scatter; desktop about +6% at street level, about +8% in the overview, none from the air or on the Connector. Heap 197.5 MB
  (197.4 before). Not measured on a real phone or graphics card.

### 5.40 The light of The Flats, and the ground as photographed (29 December 2026)

- **Light, sky, finish**: `light.js`, `atmosphere.js`, `sky.js`, `post.js` and `clouds.js` are The Flats' (cut from here on 23 December, improved
  there): shade with depth, shadow edges as wide as the sun makes them (`sunSoft`, computers), contact shading that takes the sky's light and not
  the sun's, a bluer sky, dusk in rose and blue, a print curve. Haze 0.00023 to 0.00015. The city's glow at night follows the year.
- **Colours set against photographs**: lawns (red against green 0.88, blue 0.47 on the screen, as in four dated photographs), leaves a fifth
  lighter, asphalt grey (its texture had a violet cast: its colour is taken out in `roads.js` and `ground.js`).
- **Roofs**: a white roof is burnt out on the county's photograph, so the measured colour is pressed at the light end (`r / (1 + 0.45 r)`), with dust in washes.
- **The ground between the mapped things** (`tools/gen_cover.py`, `textures/cover.webp`): paved or not, and how light, read from seven county
  photographs by a classifier taught on what OpenStreetMap names; right on 92 % of paved and 88 % of unpaved places it had not seen (2000-05: 84 and
  76 %, leaves on; `tools/data/cover_report.md`). It shows from 1990-2000 on; before that no photograph has been read for it. A mapped lawn wins.
  Dark and unpaved is leaves and straw under trees. Its edges are 2.5 m soft: from eye height they still look smeared (open).
- **Straight-down check**: `tests/gpu/above.mjs` pictures the model over a rectangle of the frame, to lay beside the county's photograph of it.
- **Cost**: the ground's shader was the dearest thing in a picture (about 80 ms of 300 on the Mac). It is drawn last now (`renderOrder` 5), so what hides
  it saves it, and reads its fine pictures only where they show. `tests/gpu/cost.mjs` gives the cost of any part.
- Pitfall: a backtick in a comment inside a shader's text ends the text. `node --check` on a copy named `.mjs` finds it.


### 5.41 The stadium is The Flats' own, and the ground and halls round it (29 December 2026)

The owner: "The stadium should line up exactly with the flats". The Flats (`../the-flats`) was cut from this repository on 23 December (common
commit c8cf21b) and rebuilt the stadium since. Now the campus draws the same one, in the same frame.

- **Taken whole**: `stadium.js`, `data/stadium.js`, `early`, `midcentury`, `concourse`, `fronts`, `northAvenue`, `edge`, `yards`, `boards`, `fieldPaint`,
  `grantArchitecture`, `grantFinish`, `floodlight`, `floodglow`, `crowd`, `carbody`, `shared/render/`. **Change them there and copy; do not edit them here.**
- **Merged** (both sides had moved): `ground`, `roads`, `landmarks`, `history`, `cells`, `people`, `trees`, `buildings`, `catalog`, `main`.
- **The ground** is the survey of 2018 round the stadium (`data/terrain.png` from `tools/gen_ground.py`; the same as before everywhere else, and `cut.json` still fits), and
  that of 2002 on, 2 m a node (`data/today.json`). So `heightAt(x, z, 0, year)` depends on the year; what a visitor stands on is `standAt(x, z)`.
- `AROUND` / `inAround()` (`ground.js`): the blocks where The Flats' fine street work, every tree and the late lamps apply.
- **The nine halls** east of the field (Brown, Harris, Brittain, Cloudman, Howell, Harrison, Smith, Glenn, Towers) from measured blocks: `data/halls.js`, `halls.js`, and
  windows and doors drawn once with their depth (`hallParts.js`, `shared/render/elevations.js`). Sources: `evidence/facades/halls.md`.
- **How it is checked**: every mesh of the stadium, its box and its corners, and the ground at 546 places, in twenty years from 1906 to 2026: no mesh differs, the ground
  by 4 cm at most (under the stands). `tests/gpu/stadium_same.mjs`.
- Not taken: The Flats' game (players, strollers, its page). The crowd comes with a game day here, as before.

## 6. Navigation and UX

### 6.1 Modes

- **Explore** (orbit): click any building for its card; double-click to fly closer. While the
  clock plays, the camera turns slowly round the campus until the visitor takes over (a pointer
  press, the wheel or a movement key).
- **Fly like a block game** (`cfg.fly = { style: 'block' }` in the shared `FlyController`):
  click to capture the mouse, W A S D move level whatever the pitch, Space up, Shift down,
  double-tap W (or hold R) to sprint, the wheel sets the speed, quick starts and stops, and walls
  stop you (you slide along them). **Not Ctrl to sprint: Ctrl+W closes the browser tab.** On
  phones: joystick, drag to look, ▲▼. A one-time hint (`flyTip`) points first-time visitors at
  Fly.
- **Walk / street view**: eye height 1.62 m, walk 1.6 m/s, run 5.5 m/s (`walk.js`); collision
  with the buildings standing in the year on the clock (`configureWorld`). The year stays on
  screen as a compact control while walking or flying, so the year can change from the street.

### 6.2 One-tap views

Chips under the toolbar (`viewChips`, `CONFIG.views`): Overview, Tech Tower, Tech Green, Grant
Field, Tech Square, West Campus, Aerial, Toward Midtown and Toward Downtown (from the top of Tech
Tower, looking at the skylines: "move the year to watch the skyline change"), Blueprint. Tall
phone screens get the `portrait` view as their overview.

### 6.2b The Overview follows the years

A fixed overview made for today shows the 1890s as kilometres of empty fields with the campus a
speck in one corner. The Overview (the chip, Home, the page's first view) is instead the campus of
the year shown, framed (`campusFrame` in `main.js`: the standing campus buildings, a few far-flung
ones left out, fitted to the screen from the configured overview's direction). While the clock
plays, the camera eases out (or in) to keep the campus of the year in view as it grows.

### 6.3 The tours

The Tour button opens a menu of three (`scooter.js` `buildMenu`): the history tour, a scooter
ride, and Bobby Dodd Stadium stand by stand.

**History tour** (`tour.js` `gtTour`): each stop is a span of years, shown **part by part**. A
campus builds in several places at once (Georgia Tech's 1960s went up on West Campus and round the
Coliseum, 1.5 km apart), and one view of all of it is a map from the sky in which nothing can be
seen going up. So:

1. **Places** (`places`): the span's buildings grouped by year, and each year's buildings split
   where they are more than about 500 m apart (at most four places a year; the smallest join the
   nearest).
2. **Parts** (`chunks`): consecutive places that fit in one view of about 500 m, in the order they
   went up (up to seven parts; the limit widens only if there would be more).
3. For each part: fly to frame its buildings (`frameRecords`: the bounding box of footprints and
   heights fitted to the field of view, the vertical narrowed to 72% because the year bar and
   toolbar cover the bottom; one building is framed close), then run the clock to the part's last
   year while the camera turns slowly (`app.tourOrbit`); the card names what goes up there.
   Because the parts are consecutive in time, nothing that goes up in a part's years is out of
   sight, and the clock never runs backwards.
4. **Same-year places** (the Olympic Village: 18 buildings of 1996 over 1.9 km) are staggered
   within their year: `stagger` adds the fraction k × 0.8 / n of a year to their year in the
   per-building texture the shader reads, and shortens the time a building takes to go up
   (`REC.uGrowT`, normally 0.85 years) so the places do not overlap. The year shown and the cards
   are untouched, and a shifted building still finishes within its own year. `unstagger` restores
   the texture at the next stop and when the tour ends (`app.tourCleanup`).
5. A stop checks after each await whether the visitor has moved on (`gone()`), so pressing Next
   mid-stop does not leave two stops fighting over the camera.
6. **The clock never runs back.** Each stop's span starts where the one before ended, and a stop
   only sets the clock back if the visitor did (Back, or a later year). The first version had a
   Grant Field stop to 1925 followed by "Growing east" from 1912: every building of 1913-1925
   vanished and went up again, which reads as the tour erasing the campus. Things that are not
   buildings (the stadium's stands) join a span as stand-ins, so the stop frames them too.
   `tests/tour_test.js` flags any stop that goes back.

`tests/tour_test.js` drives the tour's own flow and checks that every building each part adds is
on screen (Georgia Tech: 160 of 160). Before this, stops flew to fixed viewpoints and buildings
went up off screen.

**Stadium tour** (`stadiumTour`): ten stops round the field, one per recorded change of the
stands, ending at a seat in the west stands.

### 6.4 Blueprint

`blueprint.js`: a 2D canvas over the 3D view, on the same clock: every footprint standing in the
year (lost buildings in their recorded outlines, new ones highlighted), the streets of that year,
parks and water, names, a grid, a scale bar and the year in a title block. Drag to pan, wheel or
pinch to zoom, click a building for its card. North is up. `?view=blueprint` opens it.

### 6.5 Street view: drag the mascot (Buzz)

`streetview.js`, the Google Maps way: Buzz (an original drawing, not the university's mark) waits
in the corner. While you carry him, **the walks glow blue and the streets a little** (`ROADU.uHi`
in the road shader), as the streets with imagery do on a map, and a ring on the ground shows where
you would stand (blue, or yellow when moved to the nearest place a person can stand: dropped on a
roof, you land on the pavement outside, searched out to 40 m). Drop him and you stand there at eye
level, facing the way the map was looking. A plain press on Buzz stands you where the map is
looking. Esc or Buzz's button takes you back to the map, over the spot you were standing on.

### 6.6 Click-to-walk and the mini map

- In street view, drag to look round (the shell's pointer lock is turned off:
  `walk.lockOnClick = false`); **click the ground to walk there** (a quick auto-walk, 4–14 m/s by
  distance); click a building to read about it. W A S D still move.
- **The mini map** (corner, while in street view): the buildings standing this year within 110 m,
  walks and streets, you and the way you face, map up = the way you face, N marked. Click it to go
  to that spot.

### 6.7 Name tags while walking or flying

The building under the crosshair shows its name and year in a tag (`aimTag`; a ray of 260 m when
walking, 900 m when flying, every 0.12 s). Click (with the mouse captured), Enter or a tap opens its
card.

### 6.8 The card

Name, the "Built" fact (1.3), Demolished, Architects, Building no., Full name, **Date from**,
Described in, the measured height, the description (for undated buildings, the paragraph that
says exactly what evidence shows it and from when), and a strip of photographs with credits
(4.9). Places lists every named campus building by era (`GROUPS`), with the lost buildings and the
neighbours; choosing a place whose building is not standing sets the clock to a year it was.

### 6.9 URL parameters

`?year=1950`, `?play=1`, `?view=<name>` (or `blueprint`), `?tour=N`, `?place=<id>`,
`?walk=<id>`, `?t=<hour>`, `?q=low|medium|high`, `?still=N` (tests, 7.1), `?class=1996`
(Your Tech years, 6.15) with `&dorm=<record id>`. Keys: P / Space play,
[ and ] step a year.

---

### 6.10 Walking directions (`directions.js`)

A graph of every walkable way in OpenStreetMap (footways, paths, steps, sidewalked streets; streets
cost a little more than campus walks), nodes keyed by their integer coordinates, A* with a binary
heap. Destinations: named buildings standing in the chosen year and named fields, lawns and
plazas. The route is drawn as Google-style walking dots whose size follows the distance to the
camera. **Steps**: the path cut into 12 m pieces (so a kink is not a turn), joined while the way
and heading hold, short pieces folded in, the last short turns merged into "follow the walks to
the door"; campus walks have no names, so each step names the biggest buildings it passes
("past Klaus Advanced Computing Building and Caddell Building"), skipping names without Latin
letters. "Walk it" walks the route in street view at a brisk pace; "Ride" takes it on the scooter.

### 6.11 The scooter (`scooter.js`)

The route is smoothed (two passes of Chaikin, then 1.5 m steps) and followed by the walk engine's
`autoWalk` at 7 m/s with no stride bob (`walk.ride`), the eye at 1.85 m (`walk.eye`, which
`eyeFor` honours) and looking slightly down (`walk.ridePitch`). The field of view widens to 68°
during the ride: at 50° a handlebar in real proportion is below the frame. The scooter is a
small mesh under the rider that turns with the direction of travel, not with the view, so you can
drag to look round while it carries on. Captions name the campus buildings going by, with the
side and year. The year bar and toolbar hide; a ride bar takes their place: pause, the speed (1x,
2x or 4x, about 25, 50 and 100 km/h, remembered in the browser), the time left at that speed, and
End. There is no steering: the joystick is hidden and keys are ignored while riding (the first
version let a key or the joystick take over, which only confused the ride).

Speed needed a fix in the walk engine: the route is a chain of points 1.5 m apart, and the engine
spent a whole frame standing at each point it reached, so at 4x it went only 2.6 times as far. It
now carries the rest of the frame's distance on past each point (`walk.js`, auto walk).

### 6.12 Photographs on the cards

The card's strip shows small copies (`thumb`, about 400 px); a tap opens all of the building's
photographs full screen (`openGallery` in `shared/app/ui.js`) at that one: a track of slides that
scrolls sideways with scroll snapping, so a finger swipes from one to the next, arrows and arrow
keys on a computer, a count, each with its caption, year, credit and licence. Nothing in it leaves
the page: no links out (a tap on a photograph does nothing; on the dark around it, closes).
`tests/gallery_test.js` swipes with a real touch.

### 6.13 Phones: nothing on top of anything

A phone screen has room for a header, one row of views, the map, and a dock (year bar and
toolbar). Everything else must float in the gaps without covering any of them. Rules that made
that hold at Georgia Tech:

- **Measure the dock, do not assume it.** Its height changes with the text in the year bar (one
  line or two), the mode and the screen. `layout.js` measures it (ResizeObserver plus a 0.5 s
  check, since modes move it with a class) and sets `--dock-top`; Buzz, the card, the tour card and
  the little map sit at `calc(var(--dock-top) + 10px)`. Fixed offsets ("132 px up") put Buzz on
  the year bar as soon as the bar gained a line.
- **The header on a phone**: the brand as an icon only (it reloads the start), the site's name, the
  compass. No home button (the Overview chip does the same). The views below, as one row that
  scrolls sideways, faded at its right edge so it shows there is more.
- **Say less on a phone**: the year bar shows the year, the slider, how many buildings and what
  is new; not the university's full name nor the long note on undated buildings. Map names:
  smaller, and the least important left out.
- **The card is a sheet above the dock**, the full width, scrolling inside itself.
- **Test it**: `tests/phone_ui.js` (iPhone 13) taps every view chip and checks that the chip, not
  something over it, receives the tap; checks the page does not scroll sideways; and screenshots
  the menu, directions, a card, a photograph and a ride. Also look at an iPhone SE and a Galaxy S8
  (`devices['iPhone SE (3rd gen)']`, `devices['Galaxy S8']`).
- **Phones keep old files.** GitHub Pages lets a browser keep a file for ten minutes and phones
  often keep it longer, so a fixed layout can still show broken on the phone that reported it.
  `tools/stamp.py <spot>` writes a hash of every module and stylesheet into the page's import map
  (`?v=<hash>`): a changed file gets a new address and loads at once, an unchanged one stays
  cached. **Run it before every commit.**
- **The page itself can be an old copy**, and with it the old list of files: a phone restoring a
  tab ran the tour of two versions before. `stamp.py` also writes `version.txt` and a few lines in
  the page that fetch it uncached when the page opens or is restored, and reload once if the
  page is older (`tests/stamp_test.js`).

### 6.14 Touch: move the map as in a maps app

OrbitControls on a phone turns the view with one finger and pans with two: nobody expects that,
and it made the site feel hard to move about. `shared/engine/touchmap.js` (on with
`cfg.touchMap: true`) takes touches in map mode and does what map apps do:

- **one finger drags the ground**: the point of the ground under the finger (a level plane at the
  height of what is looked at) is found when the finger goes down and kept under it as it moves;
  a flick glides on and slows (at most about 0.4 of the view's distance);
- **two fingers** pinch to zoom toward the spot between them, twist to turn round it, and carry
  the map with them; moved up or down together (side by side, the spread and angle steady, at
  least 8 px) they tilt it;
- a **double tap** zooms in there (the shell), a **two-finger tap** zooms out;
- taps are left alone, so picking a building or a label still works; a tap on a building counts
  within a finger's width (a ring of points round it is tried when the point itself misses).

How it takes the touches: a capturing `pointerdown` listener on the canvas's parent runs before
OrbitControls' own and switches the controls off for touch in map mode (a mouse switches them
back on). The mouse keeps OrbitControls.

Three things that broke it on the way, worth knowing for any gesture code:
- **The camera's matrix is stale between frames.** Phones send several moves per frame; ray casts
  from a moved camera use the matrix of the last drawn frame unless `updateMatrixWorld()` is
  called, and the drag overshot by hundreds of metres. Re-aim (`lookAt`) before casting, too.
- **Deciding the gesture from a tiny movement.** "Mostly vertical" is true of a 1.5 px movement;
  the twist was taken for a tilt. Decide after a real movement, and keep (do not discard) what
  moved before the decision.
- **The click after a tap.** A card opened when the finger lifts slides in under it, and the
  browser's click that follows lands on the card: tapping a building opened a photograph. Drop a
  click that comes within 0.6 s of a tap that opened something (`bindPicking`).

`tests/touch_test.js` drives real multi-touch (DevTools `Input.dispatchTouchEvent`) and checks each
gesture by what stays under the fingers; also that the mouse still turns the view.

### 6.15 Your Tech years (`years.js`)

Alumni are the audience most likely to come back and to share. A visitor gives their class year
(the toolbar's **Your years**, the More menu, or a one-time hint on the first visit, before the
fly hint) and gets:

- the campus of their senior year (the clock set to the class year minus half a year);
- what went up and came down in their four years, and what is new or gone since, from the
  catalogue's campus records **with recorded years only** (an undated building is not news),
  one per name; each name flies to the building and opens its card;
- a dorm picker (halls, houses, apartments standing at some time in those years; not dining
  halls), which puts a gold "Your dorm" label on it while it stands;
- **Share link** (`?class=1996&dorm=<id>`: the Web Share sheet on a phone, else the clipboard)
  and **Share picture**: the view rendered once more and copied into a 1080 × 1350 canvas, with
  the class year, the four years' counts, the dorm pinned where it is on screen (projected with
  the camera, since labels are HTML and not in the canvas) and its name. Shared as a file where
  the browser can, else downloaded. (The renderer has no `preserveDrawingBuffer`: render, then
  `drawImage` the canvas in the same task.)

On a phone the panel is a sheet under the views, 45% high, with the dorm and the share buttons
first and the lists folded, so the campus stays in view. The label layer is made after the
scene: the dorm's label is added on the first frame. A shared link with a dorm starts over the
dorm (`startView`).

### 6.16 Telling Georgia Tech's buildings from the city's (the GT switch)

From the air a campus in a city is a field of roofs: visitors could not tell which were the
school's. The **GT** switch (toolbar on a desktop, the second view chip on a phone, the More
menu, key K, `?gt=1`, remembered per visitor) marks them:

- Georgia Tech's roofs in old gold (#d9bd5c-ish, mixed 90% over the roof colour), its walls
  warmed; every other building greyed and its glass dulled; the stadium's stand frames gold too
  (the seats' shader). A key under the views reads "Georgia Tech / Not Georgia Tech".
- In the plan view (Blueprint) Georgia Tech's footprints fill gold.
- Every card says whose it is: "Georgia Tech's: Yes, building no. 35", "No", or "No (Atlanta
  Housing Authority)" for Techwood and Clark Howell Homes.
- "Georgia Tech's" is the catalogue's `campus` flag: a building number on the university's list,
  or the history table's `campus`. The Sanborn maps' houses are never Georgia Tech's (their
  campus flag counts only for the year count).
- The flag rides in the per-building texture without a new texel: the roof-colour texel's alpha
  was 1 for a measured roof colour, and now adds 2 for Georgia Tech's (tests read
  `mod(alpha, 2) > 0.5` for the colour, `alpha > 1.5` for the school).
- On a desktop the views row has no room for another chip (it ran under the Home button at
  1400 px); a switch belongs with the tools anyway. On a phone the views row scrolls: put the
  chip next to Overview, where it is seen.

### 6.17 Notes for the years one source fills (`clock.js`, `waves`)

Undated buildings appear from their evidence year (1.2), so a source that records many at once
makes a jump on the clock that looks like history and is not. At Georgia Tech in 2000, 1,985
buildings appear at once: 2000 is the county's first aerial photograph (4.7.2), and they stood by
then. In 2014, 2,728 more: the year they were first traced in OpenStreetMap. Played forward, the
city seemed to double in a year; played back, to be cleared.

- At load, `waves(records)` groups the undated buildings (not parts, not hidden) by the whole
  year they appear and the source that first records them (`src`), and adds the neighbourhoods
  drawn as a whole (Home Park's `nbhd`, the schematic West Hemphill). A group of at least
  `WAVE_MIN` (100) is a wave.
- Crossing a wave's year, either way, puts up a passing note for 6.5 s (`clock.onNote`, the
  shell's `toast` with the class `wide`, two lines at most on a phone, under the view chips).
  Forward: "2000: Fulton County's first aerial photograph. 1,985 buildings appear at once: they
  stood by 2000, but when each was built is not recorded". Back: "Before 2000, the county's first
  aerial photograph, there is no record of 1,985 buildings, so they leave the map (many are
  older)". A jump that crosses several says the biggest. The first load (`?year=`) says nothing.
- Waves at Georgia Tech now: 1905 West Hemphill (schematic, 1,399), 1911 Sanborn (746), 1925
  Home Park (357), 2000 and 2003 aerial (1,985, 452), 2013, 2014 and 2020 OSM (108, 2,728, 120),
  2026 today's map only (137). `tests/wave_test.js` prints them.
- `waveText` has the words per source; a new source falls to a generic note naming it. Add a
  case when a new source brings a wave, and keep to the card's wording (1.3): "first seen on",
  never "built in".
- Opening a card dismisses the note (as any passing note, 6.13).

### 6.18 Street names along the streets (`streetnames.js`, `data/streets.js`)

Street names as on a road map: white on a dark halo, turned to run along the street (never
upside down), in the map views (hidden while walking, in Blueprint, which writes its own, and
with the labels off).

- `roads.js` hands over each named street (`mesh.userData.names`: points and the year each point
  is there, by the same rules it draws by: West Campus's streets from 1966, the Connector from
  1951, today's streets held back where Sanborn houses stood, the Sanborn streets until gone).
- `place()` joins OpenStreetMap's block-long ways of one name end to end (`chain`), then puts a
  tag every 260 m where the street runs straight (within 12°) for at least 24 m.
- Each frame the camera moves (at most every 0.08 s): a tag shows only if the name fits along the
  straight run at the current scale (pixels per metre along the street), main streets up to
  4 km away, side streets up to 2.2 km; nearest and main streets first; at most 24 (16, 9 on a
  phone); turned rectangles kept apart (separating axes); the same name 320 px apart; never over
  the panels. **Fixed panels have no `offsetParent`**: test their rectangle, not that.
- Names are abbreviated as road maps do (`10th St NW`).
- **Renamed streets** (`data/streets.js`, from Wikipedia's "List of former Atlanta street
  names"): before a recorded renaming the old name (Joseph E. Boone Blvd was Simpson St until
  2008); where the year is not recorded, no name before today (Ted Turner Dr, Donald Lee
  Hollowell Pkwy, ...). Streets named for people of recent decades that the list does not cover
  (Bobby Dodd Way, Ferst Drive, Centennial Olympic Park Drive, ...) are unnamed before today too.
  The other streets carry today's name in every year: their old names are not recorded here.
- Today's streets are still drawn in every year where nothing says otherwise (11.1); their
  names are written only from 1950 unless the Sanborn sheets of 1911 write them (6.22), so Tech
  Parkway still shows in 1950.
- `tests/streets_test.js`.

### 6.19 The loading screen

Georgia Tech's own: navy (#003057 into the dark) and old gold (#b3a369), Tech Tower with its
TECH sign drawn in SVG, "Georgia Institute of Technology" over the name, "The campus in any year,
1885 to today", a gold bar, and a "Best viewed on desktop" pill (the map works on phones, but the
street view, the cards and the tours are roomier on a desktop). The progress lines nod to the
campus without jokes: Laying the red brick, Surveying the Hill, Dating 6,000 buildings, Seeding
Tech Green, Raising the buildings, Paving North Avenue, Building Grant Field, Planting the oaks,
Sounding the whistle (the steam whistle that blows before the hour). The shared shell's
`#loading` styles are the generic ones; Georgia Tech's are `#loading.gt-load` in
`gatech/style.css`. To look at it, serve an empty `main.js` so the screen stays up and call
`__setProgress(p, msg)`.

### 6.20 Feedback pass of 1 December 2026: the year bar, the tours, the toolbar, Fly

From the owner's walk through the site.

- **The year bar never changes size.** It grew and shrank as the tour ran: the "what is new" line
  came and went (`.yb-news:empty { display: none }`), and the long "buildings with no recorded
  date" note carried the class `note`, which the shared stylesheet gives a 14 px top margin. The
  line is now always there (fixed height, `min-width: 0`), the note's class is `yb-note`, and the
  year block has a fixed width. Checked over every third year 1885–2026: 820 × 76 px throughout.
- **Two history tours.** The Tour button (and T, and the welcome screen) starts the **quick
  tour** of the highlights (`gtTour(app, h, { quick: true })`): Tech Tower, the Hill, Grant Field,
  Techwood Homes, the library and the Coliseum, the modern campus, the Olympic Village, Technology
  Square, Clough Commons, today; one steady view per stop (`span(..., { pick })` frames the named
  landmarks while the clock runs on through all the stop's years). The **full tour** (the Tour
  menu, `app.startFullTour`) is the era-by-era one of 6.3.
- **The full tour stays on the main campus.** Stops had up to seven views and flew across the
  campus for one building and back. Now: a building more than 650 m from the middle of the
  campus standing that year is flown to only if it went up with others (three or more within
  300 m in the stop; `mainCampus` in `tour.js`); a lone far one still goes up, out of shot, and
  the card still names it. Parts start at 800 m across and a stop has at most three
  (`chunks(recs, { start: 800, most: 3 })`); flights are a little slower (2.2–2.4 s).
  `tests/tour_test.js main|full|stadium`.
- **Street names during the tour.** Hidden while the tour plays (the camera is always moving, and
  the names are not what it shows); they come back the moment the visitor takes over (the tour
  pauses: `tour.playing`). Generally, the names shown now follow the streets every frame
  (`follow()`), and which names to show is decided four times a second, a name kept on screen
  keeping its element; they jumped ten times a second before. New names fade in.
- **Toolbar order**: Tour, Your years, Explore, Fly, Street View, Directions, then the time of day,
  GT, labels, More, Help. **Street View** is the walk mode under its usual name: the button (or V)
  stands you where the map is looking (as a press on Buzz does), a second press, Explore or Esc
  takes you back to the map view you left. The site's `setMode` routes walk in and out through
  `streetView.enter` / `exit` (`_svBusy` stops the loop).
- **Fly never captures the mouse.** Clicking the view in Fly took the pointer (pointer lock) and
  only Esc gave it back, which read as a stuck mouse. `cfg.fly.lock = false`: drag to look,
  W A S D, Space and Shift, the wheel for speed, a click on a building opens its card, Esc lands.
  The shared engine still has capture as an option (`FlyController.lockOnClick`).
- **Scrolling**: the wheel zooms the usual way (forward / up = closer, as in map apps; measured).
  A trackpad with natural scrolling turns that round, so More has **Reverse scroll to zoom**
  (remembered, `reverse-wheel`; pinches are left alone): the shell flips `deltaY` in
  OrbitControls' `_customWheelEvent`, and Fly's speed wheel with it.
- **People** (5.10b): suits in greys, browns, tans and navy instead of near-black, a shirt front
  and tie, fedoras and straw boaters in four colours with low crowns (the tall black hats read as
  undertakers), round heads, hair in five colours, and bareheaded students in shirt-sleeves and
  sweaters before 1946; shirts and ties for some after the war. Colour slots 5–8 (shirt, tie, hat,
  hair) vary by a hash of the walker's phase in the shader, so they cost no attributes. A mid grey
  in linear light and shade reads as black: the suit colours are lighter than the cloth looks.
- **Trees** (5.8): each crown is now three to six lobes (an oak's irregular dome; a pine in four
  tiers) fed by limbs from the trunk, with leaf cards turned mostly outward (random cards seen
  edge-on were slivers), and four shapes of each species (two on low quality), so neighbours do
  not share a silhouette. Twelve instanced meshes instead of three.

### 6.21 A first-visit review (1 December 2026) and what it changed

The site was walked through as a newcomer on desktop (1400 px) and an iPhone 13, a screenshot a
step (load, first view, tour menu, Your years, Places and search, a card, Street View,
Directions, Help, More). Under the build machine's software WebGL a continuously animating page
takes about 2.5 minutes a screenshot: walk the flow with `?still=2&year=…` and call
`app.onFrame(dt); app.step()` before each shot instead. Found and changed:

- **Sheets on a phone piled up**: the Places sheet stayed open over Street View, Directions and
  More. It now closes on any toolbar tap and on any mode change (`closePlacesSheet` in
  `main.js`). The **Tour menu** sat over the year bar; it now opens above it (`scooter.js`).
- **The first view, 1885, had a long dark "shadow" across the empty field.** It was the ground:
  the stadium's pitch is levelled into a bowl 12 m below the street (`addFlat`), and its west
  wall shaded dark in every year. The bowl is now cut from 1913, the students' first stand:
  before it a patch of the natural hillside (`Terrain.pitPatch`, 4 m grid) is drawn and the main
  ground leaves that rectangle out (`uPit`/`uPitS` in the ground shader, one material per mesh),
  and buildings gone by 1913 stand on the hillside (`heightAt(x, z, _, year)`, `groundOf`).
  Pitfall: a flat's long axis runs along `(ex, ez)`; get the patch's x and z extents the right
  way round or the sky shows through at the ends.
- **A first visit says what it is doing**: when the opening playback from 1885 starts, a note
  says "Georgia Tech from its charter in 1885 to today. Drag the year or press pause ..."
- **Search** matched descriptions, so "library" found every Sanborn building whose source is the
  Library of Congress. Descriptions are now searched without their bracketed citations
  (`shared/app/ui.js`), and the Sanborn maps' unnamed buildings ("Georgia Tech building",
  "House") are left out of the Places list (still on the map and clickable).
- **The overview of today** was framed from 30 degrees round the whole circle of the campus:
  half the screen sky and haze. It is now framed on the campus core (80th percentile × 1.1),
  from 0.62 rad and 35% closer (`campusFrame`).
- **The source notes** (6.17) are in plainer words ("Not a building boom: ...", "Not a
  clearance: ...") and no longer pop up when the site moves the clock itself (a class year,
  a place: `clock.set(y, { quiet: true })`) or during a tour; dragging and playing still show
  them. The year bar's line reads "N more buildings appear later, when they were first recorded".
- **Street names** keep clear of the header, the open sheet and the card (a name sat on the
  title on a phone). Street View's note says "tap" on touch screens.
- **Loading**: the shaders compile behind the loading screen ("Preparing the first view",
  `renderer.compileAsync`, at most 20 s) so "Ready" is not followed by a frozen first frame.
- More: the date field is labelled "Sun’s date".

Left as they were: today's street names in early years (the streets themselves are today's,
11.1); Your years and Help sit under More on phones (no room in the toolbar); the labels
toggle is an icon with a tooltip.

### 6.22 Street names in the early years; the Labels word (1 December 2026)

Two items left from the first-visit review (6.21).

- **Today's names off the early streets.** Today's streets are drawn in every year where nothing
  says otherwise (11.1), so the map wrote Tech Parkway across the empty field of 1885. Now a
  street of today keeps its name in the early years only if the Sanborn sheets of 1911 write it
  (`ON_SANBORN` in `data/streets.js`: the streets each sheet draws, and the crossings each sheet
  was fitted on, `ctrl` in `tools/gen_sanborn.py`: North Avenue, Cherry, Fowler, Hemphill,
  Williams, Spring, ...). The rest are unnamed before `UNNAMED_UNTIL` (1950). This is a stop-gap,
  not a date: 1950 is not a source, and a street named from 1950 may still be younger (Tech
  Parkway still shows in 1950). The real fix is dating the streets themselves (11.1). The Sanborn
  streets since gone keep their own names as before. `tests/streets_test.js` checks 1900.
- **The labels switch says "Labels"** (it was an icon with a tooltip only), with a plainer
  tooltip ("Names of buildings and streets on the map"). On phones it is under More, as before.
- **The toolbar fits every width.** It needs about 1,216 px in full (Directions joins it once the
  scene has loaded: measure after loading). Between that and the compact phone toolbar (860 px
  and under) it was longer than the window and scrolled sideways. Now, in `gatech/style.css`:
  below 1240 px the time-of-day slider moves into More (the phones' time row there, shown alone:
  `.sun-row`); below 1020 px Labels and Directions are icons (their titles name them) and the
  dividers go. `tests/toolbar_test.js` checks widths 390 to 1920.

### 6.23 The Yearbook (2 December 2026)

The owner asked for "a yearbook feature for each year": the pictures found that cannot be tagged
to one building (yearbook pages, the Technique, magazine covers, team and class photographs),
filterable by kind, one button away at any time, "the more pictures the better"; pages of text
are not what visitors read, so the photographs are cut out of the pages.

#### 6.23.1 What the visitor sees

- A book button ("Yearbook") on the year bar, beside the year's arrows (icon only below 860 px),
  and the key Y. The sheet opens above the year bar and below the header, never over the bar or the
  toolbar (on a phone a sheet between them), so the bar still works: the yearbook follows the year
  (`Yearbook.follow`, called from `onYear`); its own ‹ › move the map as well.
- Tabs All, News, Campus, Student life, Sports, with counts (empty ones disabled); a masonry of
  thumbnails; each opens in the card gallery (`ui.openGallery`, exported for this) with caption,
  credit and licence, and swipes through the tab. A year with nothing says so and offers the
  nearest years that have pictures.
- Code: `gatech/js/yearbook.js` (the panel), `#yearbook` in `index.html`, `.yk-*` in `style.css`.
  The data is fetched only when the yearbook is first opened (no cost to the page's loading).

#### 6.23.2 The data

`gatech/data/yearbook.json`: `{fields, years: {"1925": [[cat, src, thumb, cap, credit, licence,
page, building], ...]}}`, sorted News, Campus, Life, Sports. `cat` is `news`, `campus`, `life` or
`sports`. Images in `gatech/img/yb/<year>/<id>.jpg` (at most 680 px) and `<id>_s.jpg` (260 px):
about 55 KB a picture with its thumbnail, so 3,000 pictures are about 165 MB in the repository.

#### 6.23.3 Making it: the runbook

```
node tools/dump_catalog.mjs gatech --full > /tmp/cat.json        # building names for merge
python3 tools/gen_yearbook.py all                                 # every stage, then merge (hours)
# or stage by stage, any years; each resumes from tools/.yb-cache/items/<volume or issue>.json:
python3 tools/gen_yearbook.py bp 1950-1974
python3 tools/gen_yearbook.py technique 1911-1977
python3 tools/gen_yearbook.py archive
python3 tools/gen_yearbook.py alumnus 1923-1977
python3 tools/gen_yearbook.py usg
python3 tools/gen_yearbook.py clean     # portrait grids, and tools/data/yearbook_reject.txt
python3 tools/gen_yearbook.py shrink    # size rules for every image (idempotent)
python3 tools/gen_yearbook.py merge /tmp/cat.json   # yearbook.json + tools/data/yearbook_report.md
python3 tools/stamp.py gatech
```

Needs `scipy` (`pip install scipy`), `pdftoppm`/`pdftotext`/`pdfinfo` (poppler), Pillow, numpy.
Hosts: `repository.gatech.edu` (SMARTech), `dlg.usg.edu` and `dlg.galileo.usg.edu` (the System
Summary). Disk: PDFs are downloaded, cut and deleted one at a time; at most about 1.5 GB at once.
Run long stages in the background; run `clean`, `shrink` and `merge` after any stage. `merge`
keeps every picture already in the committed `yearbook.json` whose image is in the repository
(the item caches are gitignored: in a new container only the years still to do need running). To redo one
volume or issue: delete its `tools/.yb-cache/items/<name>.json` and its `gatech/img/yb/<year>/<prefix>_*`
files, then run the stage for that year.

**After a run, check by eye** (the filters are good, not perfect): a contact sheet per year,
`montage gatech/img/yb/1950/*_s.jpg -tile 10x -geometry 120x120+2+2 /tmp/1950.jpg`, and add each
bad cut-out's `src` to `tools/data/yearbook_reject.txt` with the reason; `clean`, `merge`. Then read
`tools/data/yearbook_report.md` (pictures per year by tab and source; empty and thin years).

#### 6.23.4 The sources, year by year, and their rights

| Years | Source (stage) | Rights rule | Notes |
|---|---|---|---|
| 1888-1905 | Georgia Tech Archives photographs (`archive`) | unpublished, no photographer named, made 1905 or earlier (a "circa" date 1904 or earlier): more than 120 years | 47 items; teams, classes, campus. Railroad and exposition photographs of the same collections are left out (not Tech). |
| 1908-1930 | Blue Print (`bp`) | published before 1931: public domain | most volumes have a compressed whole-volume PDF (30-70 MB); used page by page |
| 1933-1974 | Blue Print (`bp`) | published without a copyright notice, by the owner's decision (4.9c) | **left out**: 1931, 1932, 1935, 1940-1943, 1947, 1948, 1963, 1973, 1975-1977 (they print a notice). 1950s-70s volumes come as section PDFs (100-500 MB a volume); Advertisements, Index, Seniors, Classes, Graduates sections are skipped by name |
| 1911-1977 | The Technique (`technique`) | issues without a notice in their own text | three issues a year, the top of the front page |
| 1923-1977 | Georgia Tech Alumnus (`alumnus`) | issues without a notice (October 1958 prints one; `ALUM_NOTICE`, and a text test) | cover plus up to four photographs an issue |
| 1965-1987 | The System Summary, University System of Georgia (`usg`) | a state publication, marked No Copyright - United States | only photographs whose caption names Georgia Tech (most are other campuses) |
| any | building photographs (`merge`) | as on the cards | every dated photograph on a card, under Campus |
| 1978 on | **thin** | the Blue Print, the Technique and the Alumnus are copyrighted from 1978 (automatic) | fill from Wikimedia Commons and Flickr through Openverse (dated CC photographs of events and games): a `commons` stage reading `gen_commons.py`'s cache is the next step, once Wikimedia answers the build machine |

#### 6.23.5 How the photographs are found (and the pitfalls met)

1. **Find at 45 dpi, cut at 110 dpi.** Each page is rendered small and gray to find photographs;
   only the chosen pages are rendered again to cut. (Rendering every page at 110 dpi took 5.5 min
   a volume; this takes 40 s.) `pdftoppm -gray -png` still writes RGB: convert to L.
2. **A photograph is mid-tone over a large area.** Mid-tone is measured against the page's own
   paper (its 90th percentile, at most 235): old paper is beige and a fixed 215 threshold took
   whole yellowed text pages for photographs. Mask: 35 < v < paper - 28, the fraction of such
   pixels in a window of w/60 over 0.42, closed and opened, labelled (`scipy.ndimage`).
3. **Kept when**: at least 4% of the page, 15% of its width, 10% of its height; filled 60%; a tone
   spread (10th-90th percentile) of 60 or more (a tinted panel of type has none); not a thin band
   along an edge (the binding's shadow); not the whole page (a scan's surround).
4. **Class portraits**, the commonest false find, three ways: a page with five or more photographs
   is a portrait page (skipped); a box taller than 1.9 times its width is a strip of portraits;
   and a **grid of portraits printed as one block** is found by periodicity: the detrended column
   and row means of the cut-out, autocorrelated, peak over 0.38 at a lag of 6-40% of the size on
   both axes (`periodic`). Collages score under 0.32, grids over 0.45. Paper-white gutters do not
   work: the grids are printed too tight.
5. **Back matter**: a whole-volume PDF ends in advertisements and the index: its last 15% is not
   searched. A section-by-section volume skips those sections by name.
6. **Spread**: the pages in six runs, the largest photographs of each run first, 30 a volume (four
   and the cover an Alumnus issue); at most three a page.
7. **Captions** are the words printed just under (or over) the photograph, from `pdftotext -bbox`,
   kept when they read as words (72% letters, three real words); else "From the 1925 Blue Print".
   **Categories** from the section's name, or for a whole volume the page's own text: athletics
   words make Sports; campus, building, hall, library, views make Campus; else Student life
   ("college" and "school" are on every page: they must not make Campus).
8. **The Technique's headline** is the biggest type under the masthead, first line, cut at a wide
   column gap, at most eight words (OCR runs the columns together otherwise).
9. **Sizes**: 680 px, a 0.6 px blur (a halftone's dots are what cost the bytes), black-and-white
   scans as grayscale, quality 64; thumbnails 260 px at 62. Without these a picture was 100 KB;
   with them 55. `shrink` applies the rules to files made with older settings.
10. **Whole-volume duplicates**: a volume listed as sections plus one big PDF of the whole: the big
   one is about the sum of the others; a compressed copy is preferred when its name says
   `compress`, `full` or `finished`.

#### 6.23.6 Coverage on 2 December 2026

1,892 pictures for 113 years with the 1950s-70s volumes still running (see the report for the
current state). Empty: 1885-1887 (nothing photographed survives in these sources), a few years
before 1906, and most of 1978-2003. The yearbook says so for an empty year and offers the nearest.

#### 6.23.7 The rebuild: relevance, variety, highlights (2 December 2026)

The owner's second brief: recent years full of downtown Atlanta (the aquarium, the World of
Coca-Cola, the Fox), early years full of headshots, the pictures tailing off after the 1950s, and
no sense of *what happened* that year. The working folder is **`yearbook/`** (its README is the
plan): `sources/` (where to look, by source and era), `findings/` (the picture-by-picture review),
`highlights/` (the bullets).

1. **Card photographs only of campus buildings.** `merge` used to take every dated photograph on any
   building card, and the model covers downtown and Midtown: 259 of 396 were off campus. Now only
   records with `campus: true`, and never a photograph dated before its building was built (a
   Commons "1960s" read as 1960 put the Neely reactor in 1960; it opened in 1963).
2. **Every picture reviewed by eye.** `tools/yb_review.py sheets OUT 1920-1934` makes numbered
   contact sheets (20 a sheet) and `index.tsv`; `--new` makes them for what is not yet in
   `yearbook.json`. Reviewers (subagents, one per era, checked by the coordinator on sample sheets of
   their rejects and their best) write `yearbook/findings/review-<era>.tsv`: `src, year, keep,
   reason, kind, score, note`. Reasons: off-topic, bad-cutout, illegible, portrait-grid, duplicate,
   dull, not-this-year (an old photograph printed later), held (left out pending the owner, the
   file kept). Kinds: view, event, action, team, group, portrait, page, cover, art, other. Score 1-3.
   `clean` deletes the files of everything rejected except `held`; `merge` prints how many pictures
   are not yet reviewed.
3. **Variety by rule** (`curate` in `gen_yearbook.py`): per year at most 3 portraits, 5 posed
   groups, 4 teams, 4 front pages, 3 covers, 3 art, 2 photographs of one building, 40 in all, best
   first; then dealt out kind by kind (view, event, action, page, team, cover, group, art,
   portrait), and the panel deals them into its columns row by row, so the first row is a mix.
4. **Captions**: a Blue Print or Alumnus cut-out takes the reviewer's description (the printed
   caption found by OCR is often the neighbouring picture's); the reviewer's working notes in
   parentheses are stripped; a note that says "not Tech", an ad, or an old photograph reprinted
   drops the picture. Technique headlines, covers and the cards' own captions are kept (card
   captions tidied of Commons markup, `tidy`).
5. **Highlights**: `yearbook/highlights/highlights-*.json`, `{year: [{text, source, url}]}`, two or
   three facts a year, each from a page read when it was written (Wikipedia's history and season
   articles; conflicts and the years left thin are in the `notes-*.md` beside them). `merge` puts
   them in `yearbook.json` as `highlights: {year: [[text, source, url]]}`; the panel shows them under
   the year with the source's first words as a link. A bowl game played on 1 January is that
   January's year.
6. **The whole list is kept** before the curation in `tools/data/yearbook_all.json` (committed):
   `merge` reads it instead of `yearbook.json`, so a later rule can bring back a picture the caps
   left out (its file is kept; only rejects are deleted).
7. **Filled 1946-1977**: the paused runs finished (Blue Print 1954-1974, Alumnus 1946-1977); 963
   cut-outs, 790 kept after review. 1956 went from 4 pictures to 40.
8. **The icon**: a closed book with a ribbon bookmark (the open book read as a pause button).
9. **Left out by the owner**: the 1921 Blue Print's "Tech Klan" page (`review-1920-1934.tsv`, reason
   `owner-excluded`; the owner's decision, 2 December 2026). The reason `held` remains for any
   picture awaiting the owner's call (left out, file kept).

Cut-out faults the reviewers found, for a better cutter (11.1): decorative borders (1910-1911
flower strips), the faded numbered keys beside 1915 class photographs, Alumnus text columns,
repeating advertisements (Coca-Cola, the Electrical Equipment Company's Raleigh plant: a perceptual
hash blocklist would catch them), the Alumnus mastheads ("Profiles out of Tech's Past", "Georgia
Tech Journal"), the scanner's grey edge in the 1963, 1966 and 1969 Alumnus scans, pictures printed
sideways not rotated, a team photograph split in two (1928), fraternity pages kept whole.

#### 6.23.8 Grant Field's card: the stadium and the game (2 December 2026)

The owner: every photograph of football being played belongs on Grant Field's card ("you don't have
to see that the picture says Grant Field: assume they're playing football there"), with a switch
between the stadium itself and the game. `merge` writes `gatech/data/stadium.json`
(`{stadium: [...], football: [...]}`, rows as `photos.json`) from every reviewed picture, the ones the
yearbook's caps left out too: **football** is kind `action` whose note or caption speaks of football
(touchdown, tackle, punt, ball carrier...); **stadium** is a view, event or other naming Grant Field,
Bobby Dodd, the stadium, the stands or bleachers (crowds, the band on the field, Lindbergh 1927). Left
out of both: other sports, the Coliseum, McCamish, Russ Chandler, and anything whose caption or note
names another ground (a bowl game, Dublin, Knoxville, "at Duke"...). The year shown is the source's
(a Blue Print shows the season before its spring publication; the credit names the volume).
`main.js` fetches the file after the page is up and gives the `stadium` place `photoSets`; the shared
card (`ui.js` `showInfo`) draws a switch over the strip for any place with two or more sets.

#### 6.23.9 1978 to today: openly licensed photographs (2 December 2026)

The Blue Print, the Technique and the Alumnus are copyrighted from 1978, so the later years come
from Wikimedia Commons (and a few Flickr and National Archives pictures): `yearbook/sources/`
says where and why (`wikimedia-commons.md`, `candidates-1978-2026.md`). A sources agent built
`tools/.yb-cache/commons_candidates.json` (347 pictures with a year from the file's date or title,
`date_basis`), the `commons` stage downloads each once (**Wikimedia answers originals with 429:
ask its standard thumbnail widths, 960, else 500 or 330**, `wm_sizes`), and every one was then
reviewed by eye like the rest (`review-1978-2026-commons*.tsv`): about 290 kept. Left out: other
schools' players and coaches (the Commons categories hold whole games and tournaments), duplicates
of the card photographs, repeats, a picture whose caption's year disagreed with its date.

Pitfalls: a downloaded picture waits for its review (merge leaves out an unreviewed `cm_` picture,
and its file is not committed); `clean`'s portrait-grid test is for printed pages only (a modern
facade's rows of windows read as periodic: it deleted a kept photograph once); a cut-out's caption
is replaced by the reviewer's note, a Commons picture's is not (its own was written for it);
`yb_review.py` skips everything already in a review. Still empty: 1982, 1987-1995, 1997-2003
(the Duke *Chronicle* scans, "PD US no notice 1989", fill 1981-1986 with basketball).

#### 6.23.10 1978 to 2003: why the years are empty, and where to read them (4 December 2026)

The owner: "There's also like no photos from like 1988 onwards in the yearbook ... There should be
a shit ton. Go figure that out for all the missing years." The photographs exist, by the thousand,
in the Blue Print, the *Technique* and the *Alumnus*; what is missing is the right to show them:

- **Every Blue Print from 1978 prints a copyright notice.** The text of each volume of 1978-1988
  in the Georgia Tech Library's repository (SMARTech) has one: "Copyright © 1978 by Blair C.
  Caplan and the Board of Student Publications, Georgia Institute of Technology. All rights
  reserved." (searched on 4 December, each year by its own editor; the OCR of 1988 reads "1987").
  From 1 March 1989 a book is in copyright with no notice at all (none was found in the text of
  1989 and 1990). Before 1978 the yearbook uses only the volumes printed without a notice (4.9c;
  those with one are left out, `BP_NOTICE`); from 1978 there are none such.
- **The Technique's scans** say "Unless otherwise noted, all materials are protected under U.S.
  Copyright Law and all rights are reserved."
- **Openly licensed photographs of the campus are rare before 2004** (digital cameras, Flickr and
  Wikimedia Commons came later): the search of 2 December found 19 dated 1978-2003 (6.23.9); the
  1996 Olympics give 1996 its three.

So the empty years say so, and send the visitor to the Library (`gapHTML` in `yearbook.js`): a run
of empty years from 1978 on says the yearbooks and the paper of those years are in copyright and
that few openly licensed photographs were taken before 2004, and links the Blue Print of each of
its years that SMARTech has (handles in `BLUE_PRINT`, checked one by one: 1978 `1853/41696` to
1994 `1853/44459`) and the *Technique*'s collection (`1853/7740`). An empty year before 1978 says
only that no pictures have been found yet.

What would fill them, for whoever takes it up: (1) permission from Georgia Tech (the Library's
Archives) to show the Blue Print's and the *Technique*'s photographs of 1978-2003 here, credited,
which is the one way to "a ton" of them; (2) photographs taken by federal employees in their work
(public domain): the 1996 Olympics' coverage by federal agencies, NASA's, the National Archives'
(a search of Wikimedia Commons for 1987-2003 was under way on 4 December; what it finds goes in
6.23.11); (3) photographs by alumni under an open licence (an ask on the Alumni Association's
pages).

#### 6.23.11 1982 and 1987 to 2003: the search of Wikimedia Commons, and 1996 (4 December 2026)

A sources agent searched Wikimedia Commons and Wikipedia's own files for the empty years (130
requests: student-newspaper scans and the "no notice 1978-89" template, Georgia Tech's 144
categories, the 1996 Olympics and Paralympics, federal photographs (Defense.gov, the CDC, NASA,
the National Archives), "Georgia Tech" with each year, the stadium, the Coliseum, Tech Tower).
It found 24 candidates, every one of 1996, and **nothing openly licensed for 1982, 1987-1995 or
1997-2003**. The files: `yearbook/findings/search-1987-2003.md` (with the query log and the
candidates).

Thirteen were kept (`review-1978-2026-commons-5.tsv`), each looked at enlarged and its licence,
author and date read again on its file page: eleven of the Australian Paralympic Committee's
(John Sherwell, August 1996, CC BY-SA 3.0, the permission confirmed by Wikimedia's VRTS) of the
Aquatic Center during the Paralympics and of the athletes' village on campus; a guard at the
Olympic diving pool (Defense.gov 960730-G-4021I-004, public domain); Olympic boxing (the CDC's
PHIL 1491, public domain). Where they are comes from a source, not from the picture: Paralympic
swimming was in the Aquatic Center (Wikipedia's article on it, venue the Campus Recreation
Center), the Paralympic athletes lived in the Olympic Village (Wikipedia, "1996 Summer
Paralympics"), which was the campus (the year's highlight), and the Olympic boxing was in the
Coliseum (Wikipedia, "Boxing at the 1996 Summer Olympics"). The captions name no hall or street,
since the files do not. 1996 has 16 pictures (it had 3).

Left: a near-duplicate, a medallist's portrait, a podium without the pool, two close-ups in the
water, four pictures whose place is not seen or stated, and an "own work" upload by a person shown
in it (a photograph of a print, the photographer not named). How it was added, for the next one:
the reviewed list as `tools/.yb-cache/commons_candidates.json`, `gen_yearbook.py commons 1996`,
a row each in a new `review-*.tsv`, `merge` with the catalogue; `merge` rewrites
`stadium.json` in another order when `tools/.yb-cache` is new (the same pictures): put it back
with `git checkout` if nothing in it changed. Leads outside the years asked: four National
Archives photographs of President Carter at the convocation of 20 February 1979, a 1981 *Duke
Chronicle* photograph, and the Archives' Olympic/Paralympic Photograph Collection (the
Institute's rights: the place to ask for more of 1996).

#### 6.23.12 Corrections: three captions, two pictures and the 1974 volume (4 December 2026)

The Grant Field scan found five errors in the Yearbook's data
(`evidence/grant-field/observations-repo.md` section 6) and the Lyman Hall one was found before
(`docs/opus-tasks.md` task 6). Each correction is in a review file, and the data was re-made with
`clean` and `merge`.

- **The 1974 Blue Print prints a copyright notice.** It is on the contents page (PDF p. 4 of
  "Opening & Student Life"): "Copyright (c) 1974 by Robert G. Kinsey and the Board of Student
  Publications, Georgia Institute of Technology. All rights reserved." It is in light type over a
  photograph, so `pdftotext` does not find it, and the look of 4.9e missed it.
  - 1974 is now in `BP_NOTICE`, and its 27 cut-outs and their thumbnails were deleted. 1974 keeps
    the Technique's three pictures.
  - A new check, `notice_volume()`, stops `merge` from bringing back a notice volume's cut-outs
    from an old cache, whatever a review file says. The review rows stay as they were read.
  - **Checked again by eye for a notice printed over a picture** (the title and contents pages):
    1956–1972. 1958, 1964, 1966, 1968 and 1969 had been looked at before, and 1963 prints a notice
    and was out already. No other notice was found.
  - **1933–1955 were checked by their text only**, not by eye. A notice printed over a photograph
    would be missed there too: that is the next look.
- **1920: Lyman Hall, not the Carnegie Library** (`bp1920_vol_p13_50_93`). The ivy-covered front,
  a pediment with a medallion over paired round-arched windows, is Lyman Hall's: the same front as
  in the Blue Print of 1910. The picture carries no building, so no card changes.
- **1928: the start of the annual cross-country race, not a shirt-tail parade**
  (`alum51010_p11_111_174`).
  - The page prints "START OF ANNUAL CROSS COUNTRY" above the photograph. Its article says over
    four hundred students started, "from Grant Field to the Waterworks and back".
  - It stays in the Yearbook (Life) and has left Grant Field's card: `stadium()` skips other sports.
- **1929: the Rose Bowl Memorial Stadium, not Grant Field** (`alum51023_p9_84_199`).
  - It is a drawing of the athletic field the Athletic Association planned at Fifth and Cherry
    Streets, designed by J. M. Shelton. The drawing is lettered with that name and with Cherry,
    Fifth, Fowler and Seventh Streets.
  - It stays in the Yearbook (Campus, kind `view`) with that caption, and has left Grant Field's
    card. As kind `art` it would have moved to Life and pushed the year's riveting drawing over the
    cap on drawings.
- **1927: the North Avenue entrance is the photograph of 1925 reprinted**
  (`alum51004_p10_60_213`): the same awnings and flagpoles. It is dropped from 1927 by the
  "not of 19xx" rule. The 1925 printing stays in 1925.
- **1944: an Atlanta Constitution photograph** (`alum51072_p17_43_49`, credited to H. J. Slayton)
  reprinted in the Alumnus. Its rights are not established, so it was set to `keep=no` and its
  files deleted.

Grant Field's card lost five pictures of the stadium (82 to 77): 1927, 1928, 1929 and two of 1974.
It lost four of the game (108 to 104): 1944 and three of 1974. When the data was re-made,
`merge` wrote `stadium.json` in another order within some years (the pitfall of 6.23.11). The
committed order was kept, less the nine pictures.

The source key `bp74` in `gatech/js/data/stadium.js` stays: it cites the 1974 aerial for the
shapes of three stadium pieces. The aerial itself is cached only
(`evidence/grant-field/catalog-repo.json`, `bp1974-aerial`) and is not shown.

**Left for later.** Sixteen cut-outs of 1922–1927 whose review notes say they are printed sideways
or rotated are still shown sideways. They are all in `review-1920-1934.tsv`, notes matching
`sideways|rotated`. The generator has no way to turn a picture: it needs a table of the quarter
turns, applied when cutting, with each picture looked at to choose the turn (done: 6.23.13).

#### 6.23.13 The sideways pictures of 1924–1927, turned upright (4 December 2026)

The sixteen rows of 6.23.12 were looked at one by one, enlarged:

- **Two of 1922 need no turn.** The Sophomore and Junior classes massed on the stands
  (`bp1922_vol_p107_4_28`, `p99_4_30`) were printed sideways on their pages, but the cut-outs are
  upright already.
- **Fourteen of 1924–1927 were sideways.**
  - Twelve turn a quarter clockwise: the picture's top was at the left.
  - Two turn counter-clockwise, their top at the right: the 1924 Chemistry drawing and the 1926
    relay meet.
  - All fourteen were looked at again after turning: every picture's people, buildings and
    printed words stand upright.

How it is done (`tools/gen_yearbook.py`):

- **`TURN`** holds each file with its turn and the shape it was cut in (all fourteen were tall).
  `save_crop` turns a picture when it is cut, so a new cache does not bring a sideways picture back.
- **The `turn` stage** turns the files already cut, the picture and its thumbnail. It is an exact
  quarter turn, saved again at the same quality without `save_jpeg`'s second blur.
  - It turns a file only while the file still has the shape it was cut in, so running it twice
    changes nothing.
  - `all` runs it after `shrink`.
- **For a new sideways picture:** add a row to `TURN` after looking at the picture, then run
  `turn` and `merge`.

**Five captions changed**, because the printed captions can now be read:

| Year | File | Was | Now |
|---|---|---|---|
| 1924 | `alum50983_p11_88_85` | a large campus building, rotated | the new Chemistry Building, under the headline "Contract To Be Let Soon" (the issue's page, PDF p. 11) |
| 1926 | `alum50994_p10_77_90` | From the Georgia Tech Alumnus, 1926 | the basketball team, with Coach Hansen, managers S. W. Pruitt and D. B. Bates, and George Wilde, captain |
| 1926 | `alum50995_p6_83_78` | team in white posed in rows | baseball players: Florid, Snead, Conn, Jordan, Chaisson, Fleming, Edwards, Gaston |
| 1926 | `alum50995_p16_73_74` | a new campaign building under construction | another Greater Tech expansion unit, then under construction on Techwood Drive (Bush-Brown and Stowell with Herbert Gailey) |
| 1926 | `alum50996_p11_47_90` | lacrosse snapshots on Grant Field | "Southern Record Breakers": the Relay Carnival on Grant Field, April 10 (the issue's page, p. 247) |

- **The basketball team's full list of names** is kept in the review note (its brackets are not
  shown). The Alumnus lists them standing left to right, then kneeling. The photograph shows
  nine standing and seven kneeling.
- **The relay meet stays off Grant Field's card.** `stadium()` skips other sports, as it did
  for the old "lacrosse" note.
- **Why the basketball team showed no description.** Its old note said "with captions", and
  `caption()` rejects a note that says "caption" outside its brackets. It then fell back to the
  cut-out's own caption, "From the Georgia Tech Alumnus, 1926". Working notes go in brackets
  (playbook section 8).
- **Seven other captions ended in a working note.** Five ended in ", scan streaks" (1965 twice,
  1973, 1975, 1977), one in ", small scan edge at left" (1965) and one in ", close crop" (1967).
  `caption()` now drops these at the end of a note, as it already dropped ", faded" or ", sepia".
  A search of every shown caption for such words finds no others.

`merge` changed only these five captions in `yearbook.json`. It wrote `stadium.json` in another
order again (6.23.11), and the committed file was kept: nothing in it changed.

The 1943 football team cut sideways (`alum51063_p13_32_57`, `review-1935-1977.tsv`) is not shown
(`keep=no`, a bad cut-out) and was left.

#### 6.23.14 The System Summary, the Technique's own photographs, and the Technique's notice (14 December 2026)

**The System Summary.** The University System's news bulletin is on the Digital Library of
Georgia, 1965-1988 (the last volume is titled "System"), each volume marked No Copyright - United
States; the later "System Supplement" is marked In Copyright and is not used. `gen_yearbook.py usg`
lists the volumes (`tools/.dlg-cache/usg/volumes.json`), downloads each PDF once (2.8 GB in all,
not in the repository) and cuts every photograph on a page that names Georgia Tech. Most of the
paper is the other campuses' news and the caption the OCR finds is often a neighbour's, so a usg
cut-out is shown only when a review row keeps it. The reviewer reads the page: each cut-out's
surroundings are saved in `tools/.yb-cache/context/<id>.jpg`. Of 121 cut-outs 12 were kept, all
of 1984-1988; before 1984 the bulletin is nearly all text. Photographs the cutter misses (dark
ones, or ones run into a neighbour) are cut by hand: `USG_BY_HAND`, year -> (PDF page, box in
hundredths of the page); run the stage again and it adds them to a cached volume.

**The Technique's own photographs.** `gen_yearbook.py techphoto 1963` cuts photographs from inside
ten issues of a year, in a newsprint mode of the cutter (`find_photos(gray, news=True)`: newsprint
is grey, so the threshold is taken from the paper). Expect one in six to be worth keeping: the
rest are advertisements, portraits of dates and visiting musicians. Do not keep a photograph
credited to an Atlanta newspaper ("Courtesy The Constitution"): it is theirs. Shown only after a
review row, like usg.

**The Technique's notice.** From autumn 1972 the Technique prints a copyright notice in its staff
box (first seen 31 October 1972, p. 4: "©1972 The TECHNIQUE"; not on 21 July 1972) and through
1977. The OCR usually drops the sign, and SMARTech's text file stops at 100,000 characters, so
the notice must be looked for on the page image, in the staff box of the editorial page.
`TECH_NOTICE_FROM` keeps both Technique stages out of those issues; the sixteen front pages taken
earlier were removed (1974 has no pictures).

**Pitfalls.** (1) `merge` brings in every dated card photograph of a campus building; after a new
Commons run for the cards it reports "NOT YET REVIEWED": write review rows (a second file,
`review-1978-2026-cards-2.tsv`), and watch for the same file under two addresses. (2) The review
download from `upload.wikimedia.org` answers 429 after about ten thumbnails. (3) A full year
(forty pictures) gains nothing from a new picture: it only pushes another out.

### 6.24 The navigation cleanup (2 December 2026)

The owner found the site clunky: too many buttons at once, a More pane with no way to close it,
the street names over buildings, Street View and Buzz doing the same thing, a long help, GT
switched on at every load. What changed:

- **An app bar and a menu.** Top left: a menu button (☰, `#settingsBtn`) and the site's name. The
  menu is the old More popover made a drawer from the left (`#settings.drawer`, a scrim behind
  it): the Yearbook first, then Guided tours, Your Tech years, Places, Walking directions; "On the
  map" (names, Georgia Tech's buildings, the city, game day); Settings; Help and "About the dates
  and sources" (the long note that was in Help). It closes with ×, the scrim, Esc, and any item.
  `ui.closeMore()` is exported: the yearbook closes it when it opens (the More pane stayed open
  over the yearbook).
- **The toolbar**: Tour · Explore | Fly · Directions · time of day · GT · Labels. Your years, More
  and Help went to the menu; **Street View left the toolbar: Buzz is the one way in** (press him
  to stand where the map looks, drag him to a spot, × to leave; V still works). The phone has Tour,
  Explore, Fly, Directions. The time slider stays in the toolbar down to 940 px (it needs about
  820 px now), the menu's row below.
- **GT off at load** (not remembered any more; `?gt=1` turns it on).
- **A building click flies there** (`flyToRecord`): framed from 120-420 m depending on its size,
  the heading kept, so two or three clicks cross the campus; on a phone the building sits above
  the card. Only in Explore, not in a tour or the plan view.
- **The card**: "Read more" under the description; a place's own extras (the stadium's tour, game
  day) as small chips; one row of Directions, Walk here and a share icon (`#infoActions .act-main`).
- **The view chips**: the one tapped scrolls to the middle of the row (phones).
- **The year bar**: the count alone under the year (the school's name is in the yearbook and the
  year's tooltip); the "N more buildings appear later" line removed; the slider's knob a 14 px ring,
  the milestone dots above it, so it never hides one; the Yearbook button gold.
- **The yearbook's header**: YEARBOOK ‹ 1960 › together, the school and the count beside (under, on
  a phone), brighter.
- **Help**: six lines and the keys (`.help-list`).
- **Street names never over a building** (`StreetNames.hidden`): each name's middle and ends are
  tested by walking from the street toward the camera through the footprints standing that year
  (every 5 m, until the line is above any roof); a name with any point hidden is not drawn. And they
  come in with the zoom, as on a road map: none beyond 1,300 m from the camera to what it looks at,
  the main streets only beyond 650 m, at most 18 at once (6 on a phone).

### 6.25 The Yearbook rebuilt: shelf, tabs, story and grid (2 December 2026)

The owner found the yearbook bland and asked for mockups. Five were built (a printed annual, a
magazine issue, a corkboard; a shelf of years, stories); the owner chose a mix: the shelf ("it
shows me what era it's coming from"), the printed annual's index tabs, stories with a grid beside,
a sheet that takes most of the screen, less text, very easy to use. What the visitor sees:

- **The sheet** fills the window between the header and the year bar (16 px margins; on a phone
  the same compact sheet as before, never over the bar or the toolbar).
- **The shelf** on top: a spine for every year 1885-2026 by decade, as tall and bright as the
  year's picture count (square root of count over the largest), years without pictures a thin
  grey line. The year in view is pulled out under a gold flag; hovering shows "1927 · 37" or
  "none". Click or drag along it (desktop); on a phone it is a snap strip and the spine under the
  notch becomes the year when it settles. Tapping an empty year goes to the nearest year with
  pictures. Above it, the only eras marked are the school's two names (renamed 1948, the same
  date the old panel used).
- **Index tabs** (All, News, Campus, Student life, Sports, with counts; a colour each, the open one
  joined to the stage by a rule in its colour; "Life" on a phone), a **Story | Grid** switch, ×.
- **Story** (the default): one picture whole on a blurred copy of itself, progress segments, big
  ‹ › (60 px; 44 on a phone), a tap on either half or a swipe; one caption line and an *i* for the
  caption, credit, licence and source; ⤢ opens the shared full-screen viewer (to zoom); ▶ a
  slideshow (4.5 s, off unless pressed). The year's highlights are behind a small "3 notes" chip.
  Past the last picture, an end card: "Next: 1926 · 30 pictures ›" with thumbnails, "Skipping
  1987-1995: no pictures", "See 1925 again", "All 34 as a grid". ‹ on the first picture goes to
  the last picture of the year before with pictures. A tab filters the story and the skipping.
- **Grid**: the tab's pictures as square thumbnails (a colour stripe for the tab); a tile opens
  the story there; the scroll is kept per year and tab.
- **A year without pictures** (the map can be on one: the bar steps every year): "No pictures from
  1990 yet" and two big buttons to the nearest years with pictures, and the notes if any.
- **The map follows**: every year change in the yearbook sets the clock (`clock.set(y, {quiet})`);
  the clock moving (bar, `[ ]`, play) moves the yearbook (`follow`).
- **Keys** while open (taken before the map's, capture phase): ←/→ picture, ↑/↓ year with
  pictures, G grid, S story, I credit, F full screen, Space slideshow, Esc closes the innermost
  (credit, notes, then the yearbook); W A S D do not pan the map behind. Y opens and closes.

Code: `gatech/js/yearbook.js` (counts per year and tab are computed from `yearbook.json` on first
open; the data file is unchanged), `#yearbook` in `index.html`, `.yk-*` at the end of `style.css`
(the old panel's rules removed). Class names are all `yk-` prefixed: the map labels' `.lbl` rule
(`shared/ui.css`) hid an unprefixed `.lbl` in the end card. Test: `tests/yearbook_test.js` (23
checks, desktop and phone). The mockups are not in the repository (a private comparison page).

### 6.25b The Yearbook made simple, over the whole screen (4 December 2026)

The owner found the yearbook of 6.25 too busy, above all on a phone ("a bunch of tabs and
whatever... Doing too much"), and asked for one picture, a grid, a left and a right button, and
only the year at the top; then for the whole screen ("there's no use in making it only like half
the screen if you can't do anything anyway"), with a quick way out and the photograph as big as
it can be. The shelf, the tabs, the progress segments, the *i* panel, the notes chip, the end
card and the slideshow are gone. What the visitor sees:

- **The whole screen**, the map faint behind it (94 % dark; the map's own controls, the street
  names and the labels hidden while it is open, so no ghost of them shows through).
- **At the top**: the grid button (left), the year (the only text up there), × (right).
- **One picture**, drawn as big as the screen allows: the scans are mostly 680 px or less, so a
  loaded picture is enlarged to fit (container units on `.yk-pic`, `--r` its shape), up to 2.5
  times its own size. ‹ › at its sides (56 px; 44 on a phone, over the picture's edges); a swipe
  does the same. Past the last picture › goes on to the first picture of the next year with
  pictures; ‹ on the first goes back to the last picture of the year before with pictures.
- **Under it**: the caption (up to two lines) and the credit line (licence and source, linked to
  the source page: the CC BY pictures must show it). The box keeps one height, so the picture and
  the arrows stay put from picture to picture.
- **The grid**: all the year's pictures as square tiles; a tile goes back to that picture; ‹ ›
  there go from year to year.
- **A year without pictures** (the map can be on one): "No pictures from 1987"; ‹ › go on.
- **A tap on the picture** opens it in the shared photograph viewer (`ui.openGallery`), which is
  what lets a phone pinch to zoom into a newspaper page.
- **Out**: ×, Esc, or a click or tap on the dark around the picture (not after a swipe). Opened
  again on the same year it is at the same picture, so a stray tap costs nothing.
- **The map follows** as before (`clock.set(y, {quiet})`; `follow` when the clock moves).
- **Keys**: ←/→ picture, ↑/↓ year with pictures, G grid, F photograph viewer, Esc, Y; Tab keeps to
  the yearbook (a modal dialog: `aria-modal`, the focus goes to it on opening and back to the
  book button on closing); W A S D do not pan the map behind.
- **The map draws five times a second while covered** (the yearbook or the photograph viewer,
  `body.yearbook-open` / `body.lb-open`; `shared/app/shell.js` `startLoop`): it only shows
  faintly, and a phone's battery and the yearbook's swipes are better for it. Tests that step
  frames (`app.step`) are not affected, nor `?still=N`.

This is the one panel that covers the year bar and the toolbar: the owner's choice (the rule for
panels in `CLAUDE.md` names it). Pitfall met on the way: a picture's `max-height: 100%` does not
hold in a grid cell whose row is `auto` (it overflowed the caption at 1280 x 800); `.yk-pic` is a
flex box of definite size instead. Code: `gatech/js/yearbook.js`, `#yearbook` in `index.html`,
`.yk-*` at the end of `style.css`. Tests: `tests/yearbook_test.js` (31 checks: every picture of a
year inside its box and clear of the caption and the arrows, the click on the dark, the reopening,
a swipe that neither closes nor opens the viewer), `tests/yearbook_lb_test.js`.

### 6.26 The way back to the map on a phone (4 December 2026)

The owner: "my navigation is sticky on mobile. Redesign it. Also make it easy to get back to main
screen. I keep having to hit the x in top right." What made it sticky, found on an iPhone 13's
screen (390 x 664) with real touches:

- **Every tap moved the map.** A tap on a building flew the camera round to frame it
  (`flyToRecord`), so a mistaken tap took the visitor somewhere else, and a tap on a name did the
  same.
- **The card left almost no map.** On a phone it ran from about 156 px to the dock (52 % of the
  height, max): about 55 px of map between the view chips and the card, and the picture, lifted by
  half the card to keep the building clear of it, put the building under the chips.
- **The only way out was the card's ×.** The phone's back gesture left the page; a tap on the map
  did nothing; a sheet could not be pulled down.
- **The page itself moved.** A drag or a pinch that started on a name was the page's (it scrolled
  or zoomed the page, not the map); a quick second tap on a button zoomed the page; the page
  bounced.

What it does now:

- **A tap opens the card and the map stays put.** The picture is lifted above the card as before
  (`applyViewOffset`); only if that is not enough, the map slides the building into view (550 ms,
  distance and heading kept: `revealPoint`, which never flies round). The mouse is unchanged (a
  click frames the building, `flyToRecord`). A finger counts within its width: when the point
  itself is on no building, a ring of points 10 px, then 20 px round it is tried
  (`pickRecordAt`). A tap on a name opens its card the same way.
- **A tap is told from a double tap.** The shell waits 280 ms after a tap (at most 10 px and 500 ms
  of finger, where a phone's long press begins) for a second one: two within 330 ms and 36 px zoom in there and open nothing; one
  alone opens the building's card, or, on open ground, puts away the card or the places sheet
  (`dismiss`). A two-finger tap zooms out (6.14). The fingers are counted on the whole window,
  so a pinch whose first finger lands on a name or the card is still a pinch, not a tap.
- **The card has two heights on a phone.** It opens short: the name, two lines, the main actions,
  and how many photographs there are with the first one small (about 190 px; the map in view from
  the chips to about 310 px). Pulled up, or a tap on its words or on the photographs' count, it
  opens whole: every word, the facts, the photographs, up to the top bar. Pulled down, the whole
  card goes back to short, and the short one goes away (`swipeToClose` with `grow` and `shrink`,
  `ui.growInfo` / `shrinkInfo`, the `full` class). The places sheet and the photograph viewer
  go away when pulled down too. A grabber bar at the top of each sheet shows it can be pulled.
- **Back closes what is open, the last opened first** (`shared/app/back.js`): the photograph, the
  card, the places sheet, the menu, the help, the welcome, walking, flying, the tour, and the
  spot's own (`spotLayers` in `main.js`): the Yearbook and its years, your Tech years, the
  directions, the plan, the ride. The page keeps **one** entry of its own in the history while
  anything is open; Back takes the visitor to the entry before it and the page closes the top
  layer, then puts its entry back if more are open. When the last layer is closed another way (×,
  Esc, a tap on the map, a pull) the page steps back over its entry itself, so nothing of the
  page's is left in the history once the map is all there is. Which layers are open is read off
  the page (a `MutationObserver` on the class and `hidden` of the page and of each layer, and a
  look every 1.5 s for elements made later: `watchLayers`), so no button has to tell Back.
- **The page does not move under a finger.** `overscroll-behavior: none` on the page; a name is
  `touch-action: none` and hands its pointer to the map (`touchmap.js`: a drag or a pinch that
  starts on a name moves the map; the name's click is dropped after a drag, `justDragged`);
  buttons are `touch-action: manipulation` (no double-tap zoom).

Pitfalls met on the way:

- **One history entry, not one per layer.** With an entry a layer, a layer that opens as another
  closes (the Yearbook over a card) pushed and popped in the same moment; the browser applies
  history moves later than they are asked for, the moves crossed, and the page ended off its own
  entry (Back then left the site). One entry, looked at 60 ms after a change (`settle`), and a
  flag for the page's own step back (`pending`, its `popstate` is not the visitor's).
- **`history.replaceState(null, ...)` wipes the entry's state.** The card writes the place into the
  address; it keeps `history.state` now.
- **A test that drives the page with `?still=2` must step flights.** With the loop stopped, a
  flight's promise resolves only when the flight is stepped (`stepFly`): awaiting `flyTo` hung the
  test until it was killed, silently. Step it; print each result as it comes.
- **The lift above the card eases in over frames** (`applyViewOffset(dt)`): measure where a building
  is drawn after `applyViewOffset(1)`, not after a frame or two.
- **The names look again whether a building hides them six a frame, and all but the main ones
  stay down while the view moves** (`labels.js`): after the camera jumps, a name can stay hidden
  for a second. Drawing `items / 6` frames at an iPhone's pixel ratio took minutes; the test has
  every name look at once, takes the view as stopped and places them (`freshNames`).
- **A two-finger tap must end within 300 ms, a tap within 500 ms**: two browsers drawing at once on
  the test machine made the test's taps slower than that (run the touch tests one at a time).
  And a software GPU takes seconds to draw one frame at a phone's pixel ratio: a finger lifted
  while a frame is drawn reaches the page seconds later, a long press, not a tap. The tests wait
  for the frame to be on the screen (two `requestAnimationFrame`s) before a finger comes down.

Code: `shared/app/back.js` (`Back`, `watchLayers`, `swipeToClose`), `shared/app/shell.js` (the
taps, `revealPoint`, the shell's layers), `shared/app/ui.js` (`growInfo`, `shrinkInfo`, the
photographs' count), `shared/engine/touchmap.js` and `labels.js` (names), `gatech/js/main.js`
(`pickRecordAt`, `tapAt`, `dismiss`, `spotLayers`), the end of `shared/ui.css` ("the way back")
and the phone block of `gatech/style.css`. Test: `tests/touch_nav.js` (real touches on an
iPhone 13's screen: 36 checks).

### 6.27 The Yearbook as a photo library (4 December 2026)

The owner: "make the yearbook almost like Google Photos or like how Apple Photos work, where I can
like pinch in and out and it will adjust the size of the photos ... Also allow me to change the
year too ... if I'm in 1910 and I have to get to 2026, I don't want to click 100 times." The one
picture with ‹ › of 6.25b is replaced by one grid of every year's pictures, the way a phone's
photo library is:

- **The whole screen** (as in 6.25b). At the top: the year at the top of the grid (a button, ⌄),
  how many pictures it has, and ×.
- **One grid of every year** (2,097 pictures in 118 years), each year under its heading, the
  oldest first. A run of years without pictures is one heading ("1987–1995") with a line saying
  why and where the Library has them (6.23.10).
- **A pinch** makes the pictures bigger or smaller: the grid follows the fingers, then settles at
  the nearest of six sizes (1, 2, 3, 4, 6 or 8 a row on a phone; about 620, 400, 270, 190, 130 or
  90 px wide on a wider screen); the picture between the fingers stays in its row, and the
  pictures in view glide to their new places. At one or two a row each picture is whole (4:3,
  not cropped) with its caption. Ctrl with the wheel (a laptop's pinch) and + / − do the same.
  The size is remembered (`gt-yb-level`). A word on the pinch shows the first two times.
- **Years in one move**: the bar at the right edge (drag it, or touch it anywhere: the year in a
  gold bubble beside the finger, the decades marked while it moves): 1910 to 2026 in one drag.
  The year at the top opens every year at once, by decade (five a row on a phone, ten wider; the
  years with pictures bright, with how many): any year in one tap. ← → go a year at a time.
- **A picture** opens in the photograph viewer (pinch to zoom in it; its credit a link to its source
  page; pulled down on a phone, it closes), back in the grid at the picture last looked at.
- **Out**: Map (a pill at the foot, under the thumb), ×, Esc (the years first), the phone's Back
  (the years first, 6.26). The map comes to the year last looked at; opened again on the same
  year, the grid is where it was.
- **The map's clock** moving (the tour, a class year) takes the grid to that year (`follow`).

Why the bar and the decades rather than a scroll wheel of years: each goes anywhere in one move,
and both work as well with a mouse. Weight: the grid shows only the small pictures (`_s.jpg`,
`loading="lazy"`: the test checks that no full-size picture is asked for); its 2,097 buttons are
made the first time it opens; the viewer is given at most 120 pictures either side of the one
tapped (whole years).

Pitfalls: the last year (2026, five pictures) could not come to the top, so the head named 2025
after a jump to 2026: the grid ends at least a screen below the last year's start (`layout`). With
another number a row, the picture under the pointer can move a column or two (the grid reflows):
it is kept in its row, the test checks that and no more. In a run of steps at the same point
(three presses of +, within a second and a half of each other) the picture the run began with is
the one kept, not whichever came under the point after the last step: the first test pressed −
then + three times and found its picture three rows away. A click that follows a pinch is
dropped (400 ms), or the pinch's second finger opens a picture.

Code: `gatech/js/yearbook.js`, `#yearbook` in `index.html`, the 6.27 block of `style.css`.
Tests: `tests/yearbook_test.js` (47 checks, desktop and a phone with real touches),
`tests/yearbook_lb_test.js` (the viewer on a bad line).

#### 6.27.1 A link to a year (4 December 2026)

The owner asked for a link that opens the Yearbook at a year, to send to someone.
`?yearbook=1950` opens it at 1950 once the page is ready (`GaTech.init`, after the shell's; not
in the frame loop, which `?still` pages do not run), over the map of 1950 (`?year=` still sets the
map's year when both are given); no welcome card, the clock does not play. A bare `?yearbook`
opens it at the year the map opens on. While it is open the address bar follows the year at the
top (`?yearbook=<year>`, `history.replaceState`, keeping the history entry's own state), and
once it is closed the parameter goes. The share button in the head (beside ×) shares the link on a
touch screen and copies it elsewhere; "Link copied" is said in the yearbook's own bubble
(`say()`, the one the pinch hint uses), because the map's toast is hidden under the yearbook.

Pitfall: back.js pushes the page's history entry 60 ms after a layer opens and steps back over it
when the last one closes, so an address set at once lands on the wrong entry (closed with ×, the
entry under it kept `?yearbook=` and a reload opened the yearbook again). `syncURL()` waits 250 ms
and runs again on every `popstate`: whichever entry is current then gets the right address.
Tests: the link block of `tests/yearbook_test.js` (9 checks).

### 6.28 The navigation and look review (7 December 2026)

A visitor's review of the page in a 518 × 645 px desktop window, mouse and keyboard (the phone
layout, which a narrow desktop window gets too). What was changed for it, by its own list:

- **Frame rate**: `govern()` in `main.js` measures 3 s windows and, below 18 fps, lightens in four
  steps (`lighten`): pixel ratio × 0.7; ratio at most 1 and no sun shadows; people, traffic and
  grass off; ratio 0.7. The level is kept for the tab (`sessionStorage` `gatech-gov`); `?auto=0`
  turns it off; never in `?still`. Animations that must take a fixed time (the tour's stop clock,
  the year's run) count wall-clock time (capped at 1 s a frame), not rendered frames.
- **The tour**: × and Esc end it and stop the year (`tourCleanup` pauses the clock; `stop()` cancels
  the flight); the progress bar is one button per stop (`.tour-seg`, `go(n)`). The Tour button is
  lit only while touring, and Explore is not lit then.
- **Keys**: `typing(e)` (`shared/engine/util.js`) replaces every `INPUT|SELECT|TEXTAREA` test: a
  slider keeps only its arrows, Home, End and Page keys; a checkbox or button keeps nothing; a
  slider let go with the mouse loses focus. Esc closes one thing at a time, the topmost first
  (help and menus, the places sheet, `app.onEscape()` = directions and "Your Tech years", the
  card, the tour, flying), also from inside a text box. + and − zoom.
- **A click on a building** frames it: `flyToRecord` aims at mid-height from a distance of its
  size (130–560 m) at 28°, and the view offset alone keeps it above the card.
- **View chips**: the lit chip goes out when the camera leaves its view (`watchView`); the
  blueprint lights none; the row fades at an edge with more beyond it (`more-l`, `more-r`) and
  scrolls with the wheel; hidden while walking.
- **Places**: the box takes the cursor on opening (not on touch screens); groups are collapsed
  with their counts, all open while searching; "No places match"; Greek-letter houses are found
  by their spelled names; a key for the dots; a lost building says "Showing 1950, when it stood"
  with "Back to 2026"; cards opened from the list have Directions too.
- **The card**: a sticky 36 px ×; captions of two lines; `President"s` repaired (`tidy`, catalog).
- **Map controls**: Home (the brand too: no reload), + and − in a column at the right edge
  (`#zoomCtl`, in `reserved`); a name tag and a pointer over a building (`recordUnder`, mouse only).
- **Panels** end above the year bar (`max-height` from `--dock-top`); the directions panel's × and
  Esc take the route off the map; its steps fold; the tour menu in street view sits on the toolbar
  (the year bar is at the top there).
- **Night**: a cool hemisphere light with no shadows (`sky.night`, 1.15 at night, a lift at dusk).
  Night was black but for the windows.
- **Links**: the address follows the year at rest (`keepAddress`, `replaceState`; held while a
  place, class or yearbook link is open); Share adds `year`; `?place=` is cleared 350 ms after the
  card closes (back.js steps back first, and that brings the old address back).
- **Year bar**: a typed year outside 1885–today is clamped and says so; milestone dots less than
  five years apart alternate rows, have a tooltip, take ← →, and a click shows the story.
- The time of day and the `data-keep` switches (city, game day) last for the tab.

Not done, and why: **grey massing for city buildings before their evidence year** would show
buildings in years no source puts them in (the first rule); the notes of 2000 and 2014 say what the
jump is. "OKT", "Weber SST III" and the like are Georgia Tech's own short names. "The first Next
skips a stop" was not reproduced: the tour moves on by itself, and a click as it does reads as a
skip. Left for later: the selected label behind a nearer building, the stadium's lights at night,
the Yearbook viewer's counter, era names of buildings, typography, a bundle of the modules.

### 6.29 The review's second list (7 December 2026)

What 6.28 left for later, done:

- **A view's own place keeps its name**: `labels.focus` (the place a chip was pressed for:
  `markView`) ranks after the selection and before everything else, and is not hidden by a nearer
  name or the distance limit.
- **Grant Field at night on a game day**: one `PointLight` 70 m over the pitch (`app.floods`,
  no shadows), on only with the game-day switch after dark from 1947, the year of the first
  pylons in `stadium.js`. The lamps themselves already glowed (`litMats`).
- **Yearbook**: the viewer counts within the picture's year ("1934 · 3 / 15", `openGallery`'s
  `byYear`); the head's count hides while the year's own heading is on screen (`.dup`); the
  yearbook's × hides while the year picker, which has its own, is open (`.picking`).
- **Counts**: the year bar says "224 campus buildings" with a tooltip of what is counted; "Your
  Tech years" says how its smaller count differs.
- **The route walked** has a bar as the ride has (`walkBar` in `directions.js`): pause, the step
  being walked (from the steps' own lengths), metres left, End. It sits above the dock; the mini
  map and Buzz move up clear of it on a narrow screen.
- **A press of Buzz** (not a drop) stands on the nearest walk within 45 m and faces, of 16
  directions, the one with the longest clear line (25 m at least) to a named campus building
  (`dropAtCentre`, `standingAt`).
- **Names of their years**: `was: [[until, name], ...]` in `history.js`, only for a renaming with
  a recorded year; `nameIn(rec)` gives the card and the pointer's tag the name of the year shown.
  One entry so far (Crosland Tower, the Graduate Addition until 1985). The other buildings keep
  today's name in every year: their earlier names, or the years they changed, are not in the
  sources read. A list to fill from the Fact Books and the preservation plans, never by guess.
- **`gatech/sources.html`**: "About the dates and sources" as a page with links, from the menu.
  Keep it true when a source is added or dropped.
- **Type and corners**: no text under 12 px; 12.5 → 13, 13.5 and 14.5 → 14, 15.5 and 16.5 → 16;
  radii merged to 6, 10, 14, 16. Canvas text (the blueprint) is untouched.
- **Loading**: `stamp.py` writes a `modulepreload` link for every module `main.js` reaches by
  static imports (51, three included), between `<!-- preload -->` marks, so they are fetched
  together and not one round trip per level of imports. Each is still fetched once, under its
  hashed address. Still no build step. The Yearbook's grid was already built on first opening.

Checked and already so: "tap for more" on touch; the walk and fly hints fade after 6 s; Fly has a
joystick on touch. Not done: people standing in front of the camera where a walk starts (they
are moved on the GPU; nothing knows where they are), the scooter leaving the path, a filled
1987–2003 in the Yearbook (those years' pictures are in copyright).

### 6.30 The lift above a phone's card (7 December 2026)

Left for Fable in 6.26. The picture was raised by half of everything a card covers counted from
the foot of the screen, the dock included; but the dock covers the foot with or without a card,
so over a short card the subject sat about 60 px above the middle of the free band.

- `ui.bottomLift()` (new): half the card's own height on a phone (the tour's card as before:
  half of what it covers). `applyViewOffset` and `revealPoint` use it; `bottomCover()` is still
  where the free band ends.
- `revealPoint`'s band starts at the foot of the view chips where they run along the top
  (12 px under them), not at a fixed 150 px or 30% of the height.

### 6.31 Show me around: the tutorial (11 December 2026)

`gatech/js/tutorial.js`. Eight stops (thirteen until 12 December: the owner found a phone's
first visit "so many pop ups", and stops that sat side by side were joined), a ring round a
control, the rest dimmed, a card with a title and two or three sentences, Back / Next / Skip. The
stops: what the page is, the year bar with the Yearbook, moving and a building's card, Places
and the views, the toolbar (tour, fly, directions), street view and the Wreck, the menu, the end.

- **When.** By itself on a first visit (`gatech-tutorial` in the browser's storage), before the
  years start playing (they play when it is closed); from the menu (Help: Show me around) and
  the help sheet at any time, and from **the ? button under the zoom buttons** (`#tutBtn`, made
  by `tutorial.js`), which stays on the screen in street view and in flight too (hidden only in
  the blueprint, the clean view and behind a photograph). `?tutorial=1` starts it, `?tutorial=0` never. **Not in a driven
  browser** (`navigator.webdriver`): every test opens the page as a first visit and none expects
  a layer over the controls.
- **What stands behind it on a first visit** (11 December, later): today's campus, not 1885.
  The page used to open on the empty hillside of 1885 under the dimmed layer, which told a
  newcomer nothing about what the site is. `main.js` now sets the year to today when the
  tutorial is wanted (`tutorialWanted`, `firstShow`; a `?year` in the address is left alone), and
  when the tutorial is closed (Done, Skip, Esc, Back) the years play from 1885 as before. While
  `firstShow` is set the address bar is not given `?year=2026` (a reload would then not play).
  A stop that rings nothing (the first, and "Ask any building") is about the map itself: the veil
  is lighter there (`.tut-open-map`, 30% for 62%). Checked as a person's first visit (a browser
  that does not say it is driven) on a desktop and as a phone: 2026 behind the first card, Skip
  and Done both start the years at 1885, a second visit plays at once with no tutorial.
- **A stop's `at`** is a list of selectors, the first on the screen is ringed (a phone has the
  time of day in the menu: that stop rings the menu button); with none the card is centred. The
  card goes above or below the ring and is kept inside the screen. A new control gets a stop
  here.
- Nothing is pressed for the visitor; the layer catches taps. Esc, and the phone's Back
  (`spotLayers`: `tutorial`), close it; arrow keys and Enter step.
- Checked as a phone (390 px) and a desktop: on all the stops (13 then, 8 since 12 December) the card is inside the screen and
  clear of the ring, Next is 40 px high, the menu's entry opens it and closes the menu, Esc
  closes it.

### 6.32 A phone, simpler (12 December 2026)

The owner, on a phone: "Very clunky. So many buttons and pop ups. Hard to drag slider." What was
found at 390 px and what was done (the last block of `gatech/style.css`, `max-width: 600px`):

- **The year's slider** was about 110 px wide for 141 years, with a 14 px thumb, and the
  milestones' dots (each with a 19 px touch zone) lay over the line and took the touch. It now
  has **a row of its own, the bar's whole width** (310 px at 360, 340 px at 390), a 46 px high
  touch zone, a 30 px thumb and `touch-action: none`; the dots are 5 px marks that take no touch
  (their stories are in the bar's news line and the Yearbook). The bar is 116 px high for 72;
  everything above it follows by `--dock-top` (`layout.js`).
- **The bar's top row**: play, ‹ year ›, and the Yearbook button with its word again (an icon
  alone was one more unexplained button). The count ("84 buildings", the word "campus" left out:
  `.yb-campus`) is at the right of the news line.
- **Fewer buttons**: the + and − (a pinch does it) and the house (the Overview chip does it) are
  not shown; the ? moves up under the compass. On foot and in flight the small bar at the top
  is as before (the book as an icon, the ? where it was).
- **Fewer notes**: the tutorial is eight stops for thirteen (6.31), and the two tips ("Your Tech
  years", flying) do not come up on the visit that is shown round (`firstShow`).
- Checked with real touches at 390 × 844 and 360 × 640: a drag from the right end to the middle
  gives 1956, a drag that starts 17 px above the line (on a dot) still moves the year, a tap on
  the line goes there; no sideways scroll; a card, the tour and street view clear of the bar.
- Pitfall: `.yb-when` must keep its fixed width on foot and in flight (the small bar is
  `grid: auto auto` and `width: auto`; with the block's width free the book fell outside it).

### 6.33 The map moved by a drag with a mouse too; the years played from close by (13 December 2026)

The owner: "hard to move around on the phone and the laptop. Clicking and dragging [should] just
make it easier to see different areas of the campus. Also, campus zooms out way too much when
you click play."

- **A mouse drags the ground**, as a finger has since 6.26 (`shared/engine/touchmap.js`, now for
  both): the spot under the pointer stays under it, and a flick glides on. Until this day a
  drag turned the map about its middle (OrbitControls) and moving to another part of the campus
  took a right-drag. **Turning and tilting**: a right-drag, or a drag with Shift, Ctrl or Alt
  held; across turns about what is looked at, up and down tilts. OrbitControls keeps only the
  wheel while the map is in this mode (`enableRotate`, `enablePan` off, set at each mouse
  press; a cutaway view gives them back). The pointer is a hand (`grab`, `grabbing` while
  dragging: `body.map-dragging`). Said once to a mouse's visitor who is not being shown round
  (a note; `mousemap-hint`), in the help sheet and in the tutorial's third stop.
- **While a finger moves the map on a phone the shadows wait** for the half-second redraw
  (`touchMap.busy` in `shadowDue`, 8.7): the frames go to the movement.
- **Playing the years** (`playFrame` in `main.js`): the camera goes to the buildings of the last
  ten years (without the few far from the rest), never framing more than 170 m (an upright
  screen) or 300 m round their middle. It stands 270 to 730 m off where it stood 2.5 km off by
  today's campus (2.7 km on a phone), and a new building is seen coming up. It pans from one
  part of the campus to the next as the building moves (time constant 2 s).
- **Play no longer takes the camera from a view the visitor chose**: it follows only from the
  Overview (the chip lit) or where it was following already (`clock.onPlay`).
- `tests/mouse_nav.js`: a drag keeps the ground under the pointer (0 m off after 780 m),
  without turning or zooming and without a card; a right-drag turns, a Shift-drag tilts, the
  wheel zooms, a click opens a building's card.
- Not changed: Fly (W A S D or the joystick, drag to look). With the map dragged about it is
  needed less; whether it stays in the toolbar is the owner's to say.

### 6.34 The page opens on the main campus; a tap brings the map to the building (14 December 2026)

The owner: "Zoom way in on the start of the website. Focusing on main campus." and "when I'm
standing or I click on any building. Hover over it and center on my screen."

- **The opening view** (`MAIN_VIEW`, `mainFrame` in `main.js`): the historic main campus from
  the south-east, a fixed piece of ground whatever the year. A wide screen: 135 m round
  (70, -5), Tech Tower and Grant Field side by side, the camera about 440 m off. An upright
  phone: 100 m round (25, -10), Tech Tower and the Hill with the field's west stand at the
  right edge, about 530 m off (from over the field the stand hid the Hill). The page, the
  first visit's tutorial, the start of the years' play, the site's name, the house button and
  the Home key all use it; its chip is **Main campus**, the first in the row.
- **Overview** is still the whole campus of the year (`campusFrame`), and the tours end on it.
  Play follows the building from either chip. A link's `?view=` lights its own chip.
- **A click or a tap on a building** (`focusRecord`; the shell's `focusOn`): the map comes to
  hover over it in 420 to 800 ms, a free flight with no rise. The compass direction is kept;
  the tilt is kept between 35 and 65 degrees; the building is at most 0.6 of the free part's
  width and 0.8 of its height, and a view already between 0.5 and 1.15 of that distance keeps
  it. The building is put in the middle of `freeRect()`: what the card (a sheet at a phone's
  foot, a panel at a wide screen's side), the Places list and the bars leave free. The same
  from the Places list, the search, a name on the map, the "Your Tech years" lists and a
  ground's card. `?place=` links and tour stops keep the place's own view.
- **In street view** the visitor turns on the spot to the building (`faceRecord`, 0.42 s) and
  stays in the street.
- A press, a pinch or the wheel ends the move (`cancelFly`); closing the card moves nothing
  (the picture comes down by the lift, 6.30).
- Pitfalls: a `position: fixed` element has no `offsetParent` (do not use it to ask whether a
  panel is shown); a mouse's click is still in `touchMap.pts` when its `pointerup` handler
  runs (ask `moved` too); a camera with a view offset projects with it (`project` already
  gives the lifted picture).
- `tests/touch_nav.js` (37 checks) and `tests/mouse_nav.js` (11) hold it. For `tests/README.md`:
  touch_nav "a tap opens a short card and the map comes to hover over the building, centred
  above the card"; mouse_nav "a click opens a card and centres the building beside it; the
  wheel or a press takes the move over".
- For `CLAUDE.md`: "A new card or panel that covers the map must be seen by `freeRect()`
  (shell): its id in the list there, or in the config's `reserved`."

### 6.35 Go somewhere: Directions and the Wreck's rides in one panel (14 December 2026)

The owner: Directions and the Ramblin' Wreck do the same thing; one of them, and fewer buttons.

- **One entry**: a press on the car in the corner (`#buzzBtn`, `streetview.js`) opens **Go
  somewhere** (`#dirPanel`, `directions.js` `buildUI`; `open({ tab, to, ask })`, `toggle()`,
  `isOpen()`). A drag still stands one where the car is dropped. The toolbar has no Directions
  button (`#dirBtn` is gone: Tour, Explore, Fly on a phone) and there is no ride menu (`#rideMenu`).
- **The tabs' order** (the owner, 14 December, after a day's use): *A round in the Wreck* first and
  shown when the panel opens; *From A to B* second, and shown at once when a place is already
  named (a card's Directions) or the hailed Wreck asks where to.
- **The Wreck first, and in any year** (the owner, 14 December: "I don't care if there was no
  Reck beforehand. I just want that to be the primary way that people get around"): The Wreck is
  the first and the marked way under *From A to B*. Called or ridden, the car is shown in every
  year (`wreck.inYear`: its own years, or `called`); on its own round it stays from 1974, as
  part of the picture of a year. This is a known exception to "never show what no source
  shows", the owner's (and later that day: "Have the Wreck drive around in every year too": so
  `inYear` is true in every year, on its own round as well): the ride says once that the car is out of its time (`scooter.since`:
  before 1961 not Tech's, before 1974 in other paint), and its card says the same.
- **The Yearbook opened during a tour** left no button at all: `body.touring .yearbook` hid the
  Yearbook while the open Yearbook hides everything else. The rule is gone; opening the Yearbook
  holds the tour and the years (`yearbook.open`); `tests/yearbook_tour_test.js`.
- **The panel**: tab *From A to B* (From, To, swap, the six places of `GOES` as chips, the result
  and its steps, then Show route, Walk, Scooter, The Wreck); tab *A round in the Wreck* (`RIDES`).
  On the map, under both: Stand here on foot (`dropAtCentre`) and Call the Wreck here
  (`dropAtCentre` + `scooter.hail(true)`), which is what a press on the car did until now.
- **The Wreck from anywhere to anywhere**: `scooter.wreckRide({ name, to: [x, z] }, [x, z])`; a
  chip's place keeps its kerb point. `find()` knows "Where I stand" (street view) and the `GOES`
  that are no building.
- **In street view** `#hailBtn` (above the ×) opens the panel with From "Where I stand". The Wreck
  chosen there is a pickup: `scooter.pickup(which)` hails it with the ride remembered (`pending`),
  and `hailTick` starts the ride when it waits. Called with no ride chosen, it waits and the panel
  opens as its question (`open({ ask: true })`); closed without a choice it waits half a minute.
- **Other ways in**, all to the same panel: a card's Directions (`to(name)`), the menu's item
  (`shared/app/ui.js`), the Tour menu's Ride the Ramblin' Wreck (`open({ tab: 'round' })`).
- **Phone**: top 96 px and never past the year bar (`--dock-top`); in street view top 172 px, under
  the year strip; the chips scroll sideways in one row; the car is hidden while the panel is open on
  the map (`:has`), since on a short screen the panel reaches over it. Back: the `directions` layer
  (`spotLayers`); the `rideMenu` layer is gone.
- **Tutorial**: stop 5 "Tour and fly", stop 6 "Go somewhere, or stand on the map".
- Tests: `ride_test.js` (the panel's rounds, places and ways; Call the Wreck here; the question),
  `dir_test.js`, `phone_ui.js`, `tour_phone.js` press `#buzzBtn` where they pressed `#dirBtn`.

Also to correct elsewhere: CLAUDE.md and 6.22/6.28 name the toolbar as "Tour, Explore, Fly,
Directions"; 5.30 and 5.32 describe `#rideMenu` and the press on the car (now 6.35). Pitfall for
10.2: a control that opens a panel can end up under that panel on a 664 px phone; check with the
iPhone 13 viewport, not only 390x844.

### 6.36 The menu redone (14 December 2026)

The menu (`#settings.drawer`, opened by `#settingsBtn`) is a modal drawer: it slides in from the
left (0.24 s; out in 0.18 s) over a dimmed map, and is solid, not glass (no blur to move on a
phone, and nothing reads through its rows). Its head ("Menu" and a 44 px ×) stays; `.dr-body`
scrolls. Order: **Explore** (Yearbook, Guided tours, Places, Walking directions, Your Tech years),
**Show on the map** (time of day below 940 px, names, gold roofs, game day, the city: switches),
**More settings** (a `details`, folded: picture quality, the sun's date, the sun now, sources only,
reverse scroll) and **Help and sources**. Rules: a row is 44 px or more and its label is one line
(a second, smaller line may explain it); a switch is a checkbox with `role="switch"` at the right of
its row, so its state is read at a glance; a new everyday switch goes in "Show on the map", a rare
one under "More settings"; a `.dr-item` puts the menu away when it is pressed.

State and motion: the class `hidden` on `#settings` says "closed" at once (Back's `menu` layer, Esc
and the tests read it); `closing` only keeps the drawer and the backdrop drawn for the 200 ms of the
slide out (`#settings.drawer.hidden.closing { display: flex !important }`: the id outranks
`.hidden`). With reduced motion nothing is animated and `closing` is not set. Keyboard: opening
puts focus on the ×, Tab stays inside, the shell's map keys rest while it is open; closing by a key
returns focus to the menu button, closing by a tap lets focus go (a focused button would take the
Space that plays the years). On a phone it is full height and covers the year bar and the toolbar:
it is modal, and the ×, the strip of backdrop at its right (44 px at 360 px wide), and Back are
always there. Test: `tests/menu_test.js [sizes]` (25 checks a size; about 2 minutes a size here).

Pitfall: `closeMore()` is called by things that are not the menu (the tour button, the yearbook
opening); it must do nothing when the menu is closed, or it would steal focus and start a slide.

For `tests/README.md`: `menu_test.js` | The menu drawer at 390x844, 360x640 and 1280x800 (or the
sizes given): slides in on a tap, focus in and back, rows 44 px and on one line, switches turn and
are kept, More settings, closes by the backdrop, Esc and Back, Tab stays inside, reduced motion; 25
checks a size.

### 6.37 The Yearbook joined to the map, and its kinds (14 December 2026)

The owner: "Improve the yearbook functionality too." Used as a visitor, the viewer was a dead end
(a picture of 1925 led nowhere), no card led to the Yearbook, and the kinds of 6.23.1 had gone
with the redesign of 6.27.

- **From a picture to the map.** In the viewer each picture has one button under its credit
  (`Yearbook.mapAction`). Where the row has a record id (`building`: the picture comes from that
  building's card, 6.23.7) it reads "On the map: <name>": the viewer and the Yearbook close, the
  clock goes to the picture's year (`close(toYear)`), `selectPlace` opens the card and brings the
  camera. Otherwise "The map in <year>": the map of that year, no building. **Never from a
  caption**: `placeOf` knows only the record id. 123 of 2,081 pictures had one on 14 December.
- **From a card to the Yearbook.** A card's photograph with a year has "The Yearbook of <year>"
  (`GaTech.photoAction`, shown once the Yearbook's list says the year has pictures: `when`):
  `yearbook.open(year, { src })` opens at the year and marks the picture if it is in the grid.
- **The viewer's button** is the shell's (`openGallery`): `ph.action`, else `opts.action(ph)`,
  else `app.photoAction(ph)`; `{ label, title, run, when }`; the viewer closes, then `run`.
  The Yearbook passes `opts.action`, so its pictures never get the card's button.
- **Kinds.** A row under the head (`.yk-kinds`): All, Campus, Student life, Sports, News with
  counts. `setCat` makes the grid again (`build`) for that kind and jumps to the year it was at;
  `cnt` and the years at once count the kind. A run of years with pictures but none of the kind
  is a gap that says so, with "All pictures of <years> (n)" (`.yk-allbtn`, to the first of them
  that has any). The kind is not in the link and not remembered.
- **Speed.** `yearbook.json` is asked for when the pointer or a finger reaches the book button.
- Back: nothing new in `backLayers`. "On the map" closes two layers and opens the card within
  back.js's 60 ms, so the page's one history entry stays (checked in the test).

Pitfalls: every slide of the viewer has its own button, and Playwright calls them all visible:
a test must press the button of the slide in view (`press()` in the test), or it presses the
first slide's, another year's. A gap's first year can itself be without pictures under All (the
run 1885–1892 under Sports begins three years before 1888): the button carries the first year
that has any.

Tests: `tests/yearbook_map_test.js` (18 checks, phone and desktop; screenshots `ybmap_*.png`).

For `tests/README.md`: | `yearbook_map_test.js` | The Yearbook joined to the map (guidebook 6.37):
a picture with a record id leads to that building on the map of its year, any other to the map of
its year only, none to a guessed building; Back afterwards; the kinds; a card's dated photograph
leads to the Yearbook of its year with the picture marked; 18 checks |

For CLAUDE.md's Yearbook line: "a picture leads to the map of its year, and to a building only
where its row has a record id (guidebook 6.37)".

### 6.38 The tours closer and quicker (14 December 2026)

The owner: "Better, faster stadium and campus tour". In `gatech/js/tour.js`:

- **`fitBox(app, box, { az, elev })`**: the camera that shows a box of the model as large as the
  screen allows: its eight corners fitted into the part of the screen the top bar and the tour's
  card leave free. (`frameRecords` fits a sphere into the narrower angle: on an upright phone it
  stood 300 m from Tech Tower and two kilometres from the Coliseum.) Of several directions it
  takes the one that comes closest with the least turning.
- **`glide`**: a stop's move goes straight there, 0.5 to 1.3 s (`flyTo` alone ran to 3.6 s and
  rose on the way, which shows the whole town to a phone that slows under load, 8.9).
- **A tap on the map during a move** puts the camera at the stop at once and holds the tour
  (shell `finishFly`); Next goes on from there. The slow turn round a stop runs only while the
  tour plays.
- **A stop waits as long as its card takes to read** (`read`: 26 letters a second and one more,
  4 to 8 s). The quick tour's stops are `show` (one or two close views of the landmarks the stop
  names); the full tour's spans run 7 s at most; the stadium tour's stops are boxes of the stand
  that changes, seen from a side its seats face. Texts were cut, no fact added.
- Tests: `tests/tour_time.js main|stadium phone|desk` (each stop's moves, waits, distance and
  the subject's box on the screen), `tests/tour_skip.js` (Next, a tap, Play, Back, the bar).

The agent that made this ran out of quota before its phone and touch checks and wrote no
report; the changes were read and the tests run on the merged site (`docs/agents/README.md`).

### 6.39 A first visit on a phone looked at screen by screen; lower camera; a phone at rest (22 December 2026)

A first visit was walked through on a phone's screen in the browser, a picture of each step
(scratch scripts; the method: `?tutorial=1&q=low`, press `#tutNext`, a picture each time). Found
and changed:

- **The first hints sat on the year bar.** "Went to Tech? See the campus of your years" and the
  fly hint were 150 px above the bottom: on a phone that is the year bar's own row, over Play and
  the year. On a phone they are under the chips now (`top: 160px`, clear of the ? button).
- **The drag hint** (touchmap.js) showed over the tutorial and after the visitor had stood on
  the map; it waits for neither now.
- **The tutorial's cards** were four and five lines each on a phone. (My shortened eight stops
  gave way in the merge to the owner's five of 21 December, which are shorter still.)
- **A tapped building** (6.34, `focusOn`): the owner, "zoom out less on click of building;
  better camera angles, to see campus more". The fit is 0.8 of the free width and 0.95 of its
  height (0.6 and 0.8 before), the camera 27 to 48 degrees above the ground (35 to 65 before),
  so the building is larger and the campus shows behind it. A view keeps its distance when it
  is within 0.85 to 1.15 of the fit. (Tried: keeping any nearer view down to 0.3 of the fit; a
  large building tapped after a small one was cut off by the screen's edges.)
- **The opening view** (`MAIN_VIEW`): left as the owner framed it on 21 December (26 and 31
  degrees up, closer in); a lower and wider one of mine was dropped in the merge.
- **A phone left alone draws thirty frames a second** (shell.js `calmCap`, touch screens only;
  `?calm=0` turns it off, `?bench` and `?still` never have it): no touch for 1.5 s, no flight
  of the camera, no tour, no years playing, on the map (not on foot or in the Wreck). The
  owner's phone drew 45 a second cool and a third of that once warm (8.12); a third fewer frames
  while only the traffic moves is heat not made. `app.calm` says when it holds. The cap is by
  time (a frame less than 29 ms after the last is skipped), so a phone already slower than
  thirty a second loses nothing. Not measured on a phone yet.

Seen and left: in the Wreck's rumble seat the white top fills the bottom third of a phone's
screen (the ride's controls lie over it); the card's first action is still "Directions" (two
taps to the Wreck).

### 6.40 The whole looked over: Back, Esc, Space, milestones, Walk's first look, a phone held sideways (22 December 2026)

Asked for by the owner: "find and fix the experience overall". Every screen was opened and
looked at on a phone, sideways too (667x375, 844x390, 932x430), and on a desktop. Fixed:

- **Back left the site** with Views, Scene, Milestones or Compare open: a popover and a `<dialog>`
  open without a class changing, so back.js never knew. They are layers now (`POPS` and `compare`
  in `spotLayers`; the popovers' `toggle` event calls `backWatch.sync()`; the watcher reads `open`
  too). A new popover goes in `POPS`.
- **Esc** on an open popover also closed the card under it (`ui.js`). **Space** played the years
  while the keyboard was on a button, so no button could be pressed with it (`clock.js`; after a
  click of the mouse Space still plays).
- **Milestones** changed the year and left the map where it was. Each names its place now (`at` in
  `site.js`, an id of the places list); one about the school as a whole goes to the main campus.
- **Walk opened on a wall**: `dropAtCentre` chose the open direction from the spot asked for, and
  `enter` had moved the visitor. It looks from where they stand, and avoids a wall on one side.
- **Notes** (`#toast`) lay over the places list, the menu and the walk's year and little map, in
  half the screen's width. They go when a control is pressed, take the width they need, and in
  street view sit under the little map, once (the walk hint said the same), for 6.5 s, not 2.6.
- **Flying on a phone** the car lay over Descend. **Compare** on a phone cut its years off, and
  asked the visitor to wait if the camera was moving; the camera arrives at once now.
- **A phone held sideways** had the car, home, zoom and ? in one pile and bars over half the
  screen: a layout of its own at the end of `style.css`, one row at the top, one at the foot.
- Places on a desktop stops above the year bar, its x inside it, gives way to Go somewhere; a
  heading counts the matches while searching. Stray dividers in the toolbar gone; Play centred.
- **A shared link's picture**: `og:image` was a relative address, which the sites that make
  previews do not follow; it is absolute, and `thumb.jpg` is today's model (it was months old).

`tests/experience_test.js phone|desktop` holds most of this. Not tried on a real phone.

### 6.41 Few words, and the stories (23 December 2026)

The owner, on seeing longer cards and a panel of 148 stories being built: *"Do not clutter the app with text
and slop."* What that became:

- **A card without a recorded year says so in one line**: "Year not recorded. First seen on the county's
  aerial photograph of 2000." (`placeFor`, `places.js`; it was three sentences with two brackets, on 3,330
  cards). Whose word it is stays, by the rule on dates; the reasoning is here and in the audit.
- **A tax year**: "Built in 1920, by county tax records (may be an estimate)."
- **Stories** (`js/stories.js`, `data/lore.json`): at most two on a building, 220 characters each, behind the
  one word "Stories" on its card, each with its year and a link to its source. `tools/gen_lore.py` refuses
  the whole set if a story is longer, has no source or quotation, or is the third on a building. The
  words each rests on (`quote`) stay in `tools/data/lore.json`.
- **Built and thrown away**: a Stories panel with tabs and filters, coloured labels for history, architecture
  and lore, and a count on the button. A visitor who wants a story is looking at a building.

## 7. Testing

The scripts are in `tests/` (see its README): run them from a scratch folder.

### 7.1 Headless Playwright with `?still=N`

`?still=N` makes the shell render N frames and stop, then set `window.__stillDone`; camera
flights are instant; the clock does not auto-play. Load with `?still=2`, wait for
`window.__stillDone || window.__error`, change what you need through `window.__app`, call
`app.step()` to render one more frame, and screenshot. Software GL is slow: allow 200–300 s.

**`?still=2` alone renders 1885** (with no `year`, `tour` or `place`, the clock starts at the
founding). Add `&year=2026` for today.

### 7.2 The probe script pattern

The probe and render scripts lived in the build machine's scratch folder, not in the repository.
The pattern, which serves the files from the script so no local server is needed:

```js
// node probe.js <url-path> <out.png> "<js run in the page with `app`>" [w h]
const { chromium } = require('playwright');
const fs = require('fs'), path = require('path');
const ROOT = '/path/to/gatech-history';
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.json': 'application/json',
  '.css': 'text/css', '.png': 'image/png', '.jpg': 'image/jpeg', '.svg': 'image/svg+xml' };
(async () => {
  const [,, url, out, code = '', w = '1400', h = '850'] = process.argv;
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: +w, height: +h } });
  await page.route('http://localhost:8123/**', (route) => {
    let f = path.join(ROOT, decodeURIComponent(new URL(route.request().url()).pathname));
    if (f.endsWith('/')) f += 'index.html';
    if (!fs.existsSync(f)) return route.fulfill({ status: 404, body: 'not found' });
    route.fulfill({ status: 200, body: fs.readFileSync(f), headers: { 'content-type': TYPES[path.extname(f)] || 'application/octet-stream' } });
  });
  const logs = [];
  page.on('pageerror', (e) => logs.push('pageerror: ' + e.message));
  page.on('console', (m) => { if (m.type() === 'error') logs.push(m.text()); });
  await page.goto('http://localhost:8123/' + url, { waitUntil: 'load' });
  await page.waitForFunction(() => window.__stillDone || window.__error, null, { timeout: 200000 });
  if (code) console.log(await page.evaluate(async (c) => {
    const app = window.__app; const v = await new Function('app', 'return (async () => {' + c + '})()')(app);
    app.step(); return JSON.stringify(v);
  }, code));
  await page.screenshot({ path: out, timeout: 120000 });
  console.log(logs.join('\n') || 'no errors');
  await browser.close();
})();
```

Variants used: a *view* script that sets `app.camera.position` and `app.controls.target` for a
list of named views; a *run* script that loads with the loop running (waits for `__ready`) and
runs steps of code with waits (for interactions and timing); a *perf* script (7.6); an
*interaction* test that drags `#buzzBtn` with `page.mouse`, checks `app.state.mode === 'walk'`,
clicks the ground, steps `app.walk.update(0.05)` and checks the feet moved, then presses Escape.

### 7.3 Eye-level renders: use walk mode

Orbit mode keeps the camera out of the buildings (`keepOutOfStone` pushes it above any roof it is
over) and at least 1.2 m above the ground, so an "eye-level" orbit camera ends up above roofs or
oddly placed. Use walk mode:

```
node probe.js "<site>/?still=2&year=2026" out.png \
  "const p = app.camera.position.clone().set(X, 0, Z); app.walkFrom(p, YAW_DEG); app.walk.pitch = 0;
   app.walk.apply(); await new Promise(r => setTimeout(r, 1500)); return [app.state.mode, app.walk.feet.x, app.walk.feet.z];"
```

`YAW_DEG` 0 faces north, 90 west. Check the returned mode is `walk` and the feet are where you
asked (if the spot is inside a building, the walker is moved).

### 7.4 What to render for every change

- At least: the founding year, a middle year, today; close-ups of the main landmark, the stadium
  and a street; at night (`&t=21`); eye level on a lawn and on a walk.
- **Every era people remember** (at Georgia Tech 1920, 1959, 1984, plus 1925, 1965, 1995), from
  the same views, side by side.
- The skyline views in an early year and today.
- **The tour**: step through every stop (`?tour=N`) and check what each stop's text claims is
  on screen.
- The blueprint in an early year and today.
- Street view: drop, click-walk, Esc.
- Then ask someone who knows the campus to click ten buildings. They will find the mistakes.

### 7.5 Performance numbers to watch

A perf script loads `?still=2`, waits for `__ready`, and reports the load time,
`performance.memory.usedJSHeapSize` (Chromium only), and the triangle count per mesh
(`scene.traverse`, multiplying instanced meshes by their count), plus the number of records and
of building triangles. Watch:

- total triangles: about **1.5 M is fine on a phone**;
- the building mesh's vertex count (about 4 million here; 11 floats each, 2.4) and the time to
  build it;
- memory after load: 662 MB before the phone fix, 188 MB after it (177 MB with an iPhone's
  settings), as recorded in commit `4cce2b2` (8.2);
- tree instances (the budget by quality) and leaf cards per tree;
- the land-cover canvases and the shadow map (8.1);
- the time to `__ready` and any `pageerror`.

Load times and triangle counts for the current build are not recorded in this guide yet (11.1).

---

## 8. Performance and memory on phones

### 8.1 Budgets by quality

Phones get `medium` by default (coarse pointer or a window under 900 px wide); `?q=` and the
settings override it.

| | low | medium | high |
|---|---|---|---|
| pixel ratio cap (`main.js`) | 1.25 | 2 | 2.5 |
| trees drawn | 9,000 | 16,000 | 26,000 |
| leaf cards per tree | ×0.45 | ×0.72 | ×1 |
| grass radius / spacing | 14 m / 0.55 m | 20 m / 0.42 m | 26 m / 0.42 m |
| terrain grid | 12 m | 10 m | 8 m (the elevation model's own) |
| land-cover canvases (`ground.js`) | 2048 px | 2048 px | 4096 px |
| shadow map (`shell.js`) | 2048 | 2048 | 4096 |

Other things that keep it fast: cars, lamps and street trees thinner outside `CORE`; cars need no
wheel detail; the terrain grid need not be finer than the elevation model; walk slabs only in
`CORE`.

### 8.2 What the phone-crash fix changed (commit `4cce2b2`)

From the commit and the code:

- **Building mesh**: 27 floats per vertex in plain JavaScript arrays (about 1 GB to build) became
  11 floats per vertex in typed arrays, with the per-building data in a small texture and flat
  normals from screen derivatives instead of a normal attribute (2.4).
- **Copies freed once uploaded**: the building attributes other than positions, and the road,
  kerb and walk-edge geometry (`freeAfterUpload` in `buildings.js`, used in `roads.js`).
- **Smaller ground maps and shadows below `high`**: the three land-cover canvases (each 64 MB of
  RGBA at 4096 px before upload) and the shadow map are 2048 px on `low` and `medium`.
- Result recorded in the commit: 662 MB → 188 MB after load (177 MB with an iPhone's settings).

### 8.3 Phone memory budget

Symptom: on an iPhone (Chrome, which is WebKit there) the page failed with "Can't open this page"
after the lidar roofs added many more parts and vertices. iOS kills a tab that uses too much
memory without an error the page can catch.

How it was measured: `tests/perf_gc.js` loads the page headless with `--js-flags=--expose-gc`,
waits for `window.__ready`, calls `gc()` twice and reads `performance.memory.usedJSHeapSize`;
`tests/perf_phone.js` does the same with Playwright's `devices['iPhone 13']` (its viewport, pixel
ratio and user agent, which select the `medium` quality). This is the JavaScript heap only, not
GPU memory, but it is what grew, and it tracks the crash: 662 MB before the fix, 188 MB after it
(177 MB as an iPhone 13).

Budget: keep the JS heap after load under about 250 MB for `medium`. Before shipping a new
campus, run `perf_phone.js`; above that, look first at per-vertex attributes in plain arrays,
copies kept after upload, and ground canvases larger than 2048 px (8.2).

### 8.4 Frame times: `?fps=1`, `?bench`, `tests/perf_frame.js` (11 December 2026)

Step 0 of `docs/rendering-plan.md`: until this day no frame rate had been recorded on any device.
`shared/app/fps.js`, started from the shell; the views are `bench` in the site's config (`main.js`).

- **`?fps=1`**: a line at the top of the map: the time a frame takes (the median of the last two
  seconds and the worst tenth), the triangles and draw calls of the last frame (shadow pass
  included), and how far the page has lightened itself (`govern`).
- **`?bench`**: six fixed views one after another, each settled for 3 s and measured for 5 s
  (at least ten frames, at most 40 s): the overview, from the air, the Connector at dusk, and on
  foot on North Avenue, by Tech Green and inside Grant Field. Then a table with a Copy button.
  `?bench=3` measures the third alone. While it runs the page does not lighten itself, the
  welcome screen stays away and the clock stands at 2026 (`benchView`): a first visit plays the
  years from 1885, and the first run measured an empty field.
- **`tests/perf_frame.js [phone|desktop|both]`** runs `?bench` headless and saves a picture of
  each view. This machine draws in software, so its times (seconds a frame) only compare one
  build with another; triangles and draw calls are the same on any device. About 10 minutes as a
  phone, 15 as a desktop.
- **The first figures** (before any of the plan is built):

  | | Triangles a frame | Draw calls |
  |---|---|---|
  | Phone (`medium`), all six views | 18.05 to 18.13 million | 119 to 206 |
  | Desktop (`high`), all six views | 26.10 to 26.28 million | 119 to 240 |

  The same work whatever the camera sees: from the air, or facing a stand from the pitch.
- **The owner's phone** (an iPhone, Chrome, `low` quality as stored, 502 by 862 px drawn; 11
  December): 12.4 million triangles a frame in every view; 84 and 87 ms a frame in the overview
  and from the air (12 a second), 78 at dusk on the Connector, **166 and 174 ms on foot** on
  North Avenue and by Tech Green (6 a second), 65 in Grant Field. The same triangles cost twice
  as much on foot: not the triangle count alone.
- **`?bench=parts`** (`benchParts` in `main.js`): two views (the overview, North Avenue on foot)
  timed whole, then with one part left out at a time (shadows, two thirds of the pixels, trees,
  parked cars, lamp posts, traffic, people, grass, buildings, streets, ground, names), then whole
  again. What a part saves is the whole frame less the frame without it; parts overlap (trees
  cast the shadows), so the savings do not add up. About two minutes on a phone; here,
  `perf_frame.js phone parts`, a quarter of an hour. In software the order is trees, ground,
  shadows, pixels; a graphics card will order them differently, which is why it is run there.
- **The owner's phone, part by part** (11 December, the same phone and settings). The phone
  warmed up during the two minutes (the overview whole: 83 ms at first, 102 at the end; on foot
  138, then 275), so only the first rows, taken before that, say anything: **without shadows 21
  ms less of 83, without trees 19, without parked cars 9, with a third of the pixels 6**. So the
  phone is held up by the count of triangles (each drawn twice where it casts a shadow), not by
  the pixels; every later row read "saves 0". Since then `?bench=parts` times the whole frame
  afresh before each part and reports each saving against that.

### 8.5 Detail by distance: cells, far forms (11 December 2026)

The rendering plan's step 1, items 1 and 2, for trees, parked cars and lamp posts
(`gatech/js/cells.js`).

- **Cells.** Each kind was one instanced mesh over the whole map with `frustumCulled = false`:
  every tree and car went through the vertex shader each frame, and again for the shadows,
  wherever the camera looked. Now `byCell` splits a list by a 200 m grid and each cell has its own
  `InstancedMesh` (`shareGeometry`: a geometry of its own for the instanced attributes, on the
  model's buffers), with a bounding sphere, so three.js culls it against the view and against
  the shadow's square. The trees and cars are the same ones as before: each one's size, colour
  and year is drawn from the random sequence in the list's order first, and only then split.
- **A cell's mesh is made when first wanted** (`cell(parent, sphere, near, far, make, era)`;
  `updateCells(camera, year)` once a frame from `onFrame`): it is drawn only while some of its
  sphere is between `near` and `far` metres from the camera and the year is in its era. Until
  then a cell is an entry with where its part starts in one typed array per kind (matrices,
  colours, years). **Memory decided this**: all the meshes made at the start took the phone's
  heap from 207.7 to 232.1 MB; made on demand but with arrays of its own for each cell, 220.4;
  with one array a kind, 216.3; and 4 MB of that was the list of every tree, held for good by
  the tree materials' shader patches (a closure keeps its whole function's variables: playbook
  pitfall 92), emptied at the end of `buildTrees`: **212.5 MB**. Nothing is disposed when the
  camera leaves (the shared model buffers make `geometry.dispose()` unsafe: the other cells'
  vertex arrays would point at deleted buffers), so a visit that walks the whole map in every
  era climbs toward the 232.
- **Which form a single thing shows is decided in its vertex shader**, on the distance from the
  camera (`LOD.uEye`, a uniform, because the shadow pass has the sun's camera) to its own foot
  (`instanceMatrix[3].xyz`), so the change does not follow the cells' edges.
- **Trees** (`trees.js`). Near: the full tree, one entry a cell that makes a mesh for each of
  the shapes in it. Far: three cards (`standIns`), two upright and crossed and one flat at the
  crown's height (from the air the upright ones are edge-on), with the tree's picture, 6
  triangles for 250 to 500. The pictures are taken once at the start from the very shapes drawn
  (each species' variants, from the side and from above, unlit, into one 128 px atlas;
  `renderer` is passed to `buildTrees`), and the tree's own tint and the light are put on when
  drawn, the cards' normals pointing out from the crown as the leaves' do. Between F0 and F0 +
  90 m (240, 320, 430 m by quality) the full tree's pixels give way to the cards' by a dither
  (`DITHER`, complementary tests in the two shaders, also in the depth materials). The far
  cards are one mesh a 400 m cell for all species, made at the start (about 200).
- **Parked cars** (`cars.js`). `FAR_MODELS`: each era's car in 48 to 96 triangles (its side
  profile and cabin as prisms at the full model's sizes, the buggy as its main boxes); the
  change is at one distance (110, 170, 250 m by quality), without a fade: same paint, same
  outline. The far form is in 600 m cells (from the air every one of them is drawn).
- **Lamp posts**: not drawn past 350, 500, 700 m (a post is 11 to 16 cm thick: under a pixel);
  the glow at dusk is still drawn at any distance.
- **Not yet**: traffic and people (placed in the vertex shader, so not in cells: the plan's item
  3), the streets and kerbs (1.7 million triangles, one mesh), shadow cascades.
- **Figures** (headless, as a phone on `medium`, the six views of `?bench`): 18.05 to 18.13
  million triangles a frame before, **8.09 to 8.26 after**; draw calls 119 to 206 before, 215 to
  269 after; this machine's frame time on foot 3.7 s before, 2.3 to 2.9 after, in the overview
  4.2 s. On `low` (the owner's phone's setting) the overview went from 12.43 to 6.71 million.
  What is left is the same in every view: buildings 1.4 million (twice with their shadows),
  streets and kerbs 1.7, the ground 0.7, traffic 1.1, people 0.5.

### 8.6 The near view made real, first step: the light's balance and the streets (11 December 2026)

The owner asked for realism close up (the rendering plan's step 2). Three street views on foot
(North Avenue, by Tech Green, Fifth Street) showed what was furthest from a photograph, and it
was not detail: the streets were near black, everything in shade was black (trunks, lawn under
trees), and the S-curve crushed what was left.

- **Asphalt** (`roads.js`). `road_albedo.jpg` is new tar (reflectance 0.04). A street in service
  is grey, about 0.12, as the binder wears off the stone: the texture times 2.7, mottled over
  some metres, the stone showing close up (`uNoise` at 3.1 a metre), darker where patched or
  sealed (large noise). Two darker tracks a lane where the wheels run (0.85 m either side of the
  lane's centre) and the oil drip between them, on asphalt streets only. These are wear by rule,
  not surveyed marks.
- **Shade** (`shared/engine/sky.js`, `atmosphere.js`). The sky's light (`envDay`) 0.46 to 0.8,
  the ground's bounce (`hemiIntensity` by day) 0.55 to 0.75, the film curve's S 0.18 to 0.08.
  The sun is unchanged (4.2), so sun to shade is now about three stops, as under a clear sky.
- **Bark** (`trees.js`): 0.032-0.115 to 0.045-0.16; beside a grey street the trunks were black
  posts.
- Checked in the three street views side by side with before, the overview, the Connector at
  dusk (unchanged: the changes are by day) and 1925 on foot (dirt streets unchanged).
- **Next for the near view**, in the order the pictures suggest: sunlit pale walls burn out to
  white (exposure by what is in view); the sky is one flat tone; windows are flat (the plan's
  item 1, which needs a photograph for each building); cars' glass and paint show no
  surroundings.

### 8.7 Shadows only when they change; streets, walkers and traffic in cells (13 December 2026)

The rendering plan's step 1, items 3 and 5 in part, and the streets. Four changes; the figures
are at the end.

- **The shadows are drawn again only when they have changed** (`shadowDue` in
  `shared/app/shell.js`; `renderer.shadowMap.autoUpdate` is off). The shadow pass draws every
  caster a second time (a quarter of the owner's phone's frame, 8.4), and nothing that casts
  moves by itself: buildings, trees, parked cars; walkers and traffic cast none. Drawn again
  when the sun, the place looked at (more than 2% of the square's size), the square's size or
  the site's key has changed (`shadowKey` in `main.js`: the year, and the Wreck's or the
  scooter's place while it is within 250 m of the place looked at); on a phone or below `high`
  at most every third frame then; and every half second whatever happens, for what this cannot
  see (a cell's mesh just made, a building's mesh arriving). `fitShadow` is called only with a
  redraw, so the picture and the matrix that reads it are always of one moment: nothing swims.
  Turning the map round one place redraws nothing. A test's frames (`?still`) always redraw;
  `?shadowEvery=1` redraws on every change.
- **Streets, kerbs and walks' edges in cells** (`splitMesh` in `cells.js`, used at the end of
  `buildRoads`): each was one mesh over the whole map, never culled (1.7 million triangles). A
  triangle goes to the 600 m cell of its middle; a cell's mesh has its own bounding sphere
  (12 m more than its points: the shader moves the streets' bed) and is culled by the renderer.
  `this.roads` is now a group. **Each cell is drawn once wherever it is, then only in view**
  (`cullFromNow`): its arrays are given up when they reach the graphics card, and the cells not
  yet seen kept theirs (285 MB on the phone's heap for 212).
- **Walkers in cells** (`people.js`): a walk is at most 157 m, so a style's people are put in
  200 m cells by their route's middle, a mesh a cell made when first wanted (`cell()`), culled,
  and **not drawn beyond 320, 420, 600 m** by quality (a figure is then three pixels high or
  less). From the air nobody is drawn.
- **Traffic in cells, with a far form** (`people.js`, `cars.js` `FAR_MODELS`): the vehicles are
  put in the order of 800 m cells by their route's middle (a route is up to a kilometre, so a
  cell's sphere holds its routes whole); each cell has the full models, drawn while some of its
  sphere is within D of the camera (110, 170, 250 m, the parked cars' distances), and the far
  ones (36 to 100 triangles; new for the taller car, the van, the bus and the lorry, each from
  its full model's own main boxes), drawn while some of it is beyond. Which of the two a
  vehicle shows is decided in its shader on where it is now. The lights after dusk are one mesh
  a fleet as before (they read the fleet's attributes whole).
- **Pitfall met twice here** (playbook 92 again): a function made inside a builder and kept by
  a cell (`make`) or a mesh (`onAfterRender`) keeps all the builder's variables. Made inside
  `buildTraffic` the cells' makers kept the routes' samples; made inside `splitMesh` the
  once-callback kept the first geometry: 279 and 225 MB. Both are now at the module's level
  (`moverCell`, `cullFromNow`), and the heap is **213.8 MB** (212.5 before).
- **Figures** (headless, as a phone on `medium`, `perf_frame.js`; the median frame):

  | View | Triangles before | after | Draw calls before | after | This machine's frame, before | after |
  |---|---|---|---|---|---|---|
  | Overview | 8.1 M | 5.35 M | 215 to 269 | 411 | 4.2 s | 3.6 s |
  | From the air | | 4.23 M | | 334 | | 3.5 s |
  | North Avenue, on foot | | 4.64 M | | 316 | 2.3 to 2.9 s | 1.7 s |
  | Tech Green, on foot | 8.24 M | 4.66 M | 216 | 306 | 2.43 s | 1.67 s |
  | Grant Field, on foot | | 4.96 M | | 359 | | 2.3 s |

  (The median frame now has no shadow pass; a frame with one has the buildings' 1.4 million
  more.) **Draw calls rose by a half**: if the owner's phone suffers from them, the cells grow
  (the plan's own warning). Not measured on a real phone yet: `gatech/?bench` there is next.
- Also this day: the Wreck's choice of rides ran off the top of a short phone since the taller
  year bar of 6.32 (`ride_test.js`, not run that day): on a phone the menu is the screen's width,
  the places two to a row.
- **Not yet**: the buildings in cells (one mesh, 1.4 million; picking reads its triangles by
  number, `triRec`), shadow cascades (a sharp near shadow), the furniture.

---

### 8.8 A ray tries the boxes first: the name under the crosshair, the taps (13 December 2026)

**The owner's phone after 8.7** (`?bench`, an iPhone, Chrome, quality low, drawn 502x862,
13 December 19:19 UTC): Overview 46 ms, From the air 47, The Connector at dusk 42 (11 December:
84, 87, 78), but on foot 125, 132 and 133 ms, eight frames a second, with the same four million
triangles as from the air. So on foot the cost was not what is drawn.

A profile of the script's share of a frame (the page as a phone, each part of `onFrame` timed):
from the air 7 ms; on foot 18 ms, 14 of them in `updateAim`, the name of the building under the
crosshair. It casts a ray at the buildings' mesh and at the ground, and three's own test walks
every triangle of a mesh that has no index of space: 1.4 million of buildings (66 ms a ray on a
laptop) and 325 thousand of ground (14 ms). The ray is cast when 0.12 s have passed; at eight
frames a second that is every frame, so the slower the phone the more it paid. A tap casts
several (the ring of points round a finger), so every tap waited too.

`quickRays(mesh, spans)` in `gatech/js/buildings.js` gives a mesh its own `raycast`: a box for
each piece (a record's run of triangles in the buildings' mesh; runs of 128 triangles in the
ground's, whose rows lie together), the ray tried against the boxes, and only the triangles of
the boxes it passes through tested, with three's own `intersectTriangle`. On 40 rays from the
air and from eye height the hits are the same to the millimetre, face for face. A ray at the
buildings 66 -> 0.3 ms, at the ground 14 -> 0.1 ms; the script's share of a frame on foot
18 -> 6.5 ms on the laptop. The boxes are 24 bytes a record. What the owner's phone makes of it
is to be measured (`?bench` again); what is left on foot beyond the air's cost is to be found
from that figure, not guessed.

**The owner's phone after it** (13 December 20:55 UTC, the same settings): on foot 104, 109 and
121 ms (125, 132, 133 before): a fifth less, still nine frames a second against 21 from the air
(47 and 47 ms; the Connector at dusk 86 after 42, a warm phone, playbook 95). So the ray was a
part, not the whole. `?bench=foot` was added for the rest: `?bench=parts` on the view on foot
alone, on a phone still cool, a minute.


### 8.9 A phone slows after half a minute; buildings, contact shadows and the cut drawn by cell (13 December 2026)

**What `?bench=foot` showed on the owner's phone** (13 December 21:05 UTC, cool): North Avenue on
foot **32 ms whole at first**, 39 to 41 ms through the first three parts, then within one part
(some 25 s in) 65 and from there 100 to 110 ms to the end. Nothing in the picture changed at
that moment: the phone itself halves its speed after about half a minute of full work (heat or
its power governor). Read again with that, the earlier tables say the same: in each `?bench` the
first two or three views run at 42 to 47 ms and all later ones at 86 to 133, whichever they are
(the Connector at dusk 42 in one run, 86 in the next). **"On foot is slow" was the order of the
views.** On foot is in truth the cheaper view (32 ms against 46). In the slowed state the rows
still rank: without buildings 48 ms less of 109, without traffic 12, people 10, streets 10,
shadows 8 (cool), pixels 1. So the count of triangles, and the buildings first.

The cure for a phone that slows under load is less load. Three things were drawn whole in every
frame, wherever the camera looked:

- **The buildings** (1.43 million triangles, one mesh, never culled). The records are now put
  into the arrays cell by cell (600 m, by a record's centre), so a cell is one run of vertices;
  what is drawn is a mesh a cell, each a `drawRange` of the **same** attributes (no copy, no
  memory) with its own sphere (`shown` from `buildBuildings`). The first mesh is no longer in the
  scene: it answers the rays (8.8) and carries the records' texture (`app.bmesh`, as before).
- **The contact shadows** under the buildings (740 thousand triangles, two calls): `splitMesh`,
  600 m.
- **The Connector's ground, twice** (270 thousand triangles each: as it is and as it was, the
  shader discarding one whole): the one not of the year is now not sent (`cutMeshes` in
  `onYear`, a year's margin).

Triangles a frame as a phone (`q=low`, the page stepped, shadow pass included): on foot on North
Avenue 4.40 -> about 2.7 million; the overview 4.27 -> about 3.3. Draw calls rise (a cell a
call). Pictures compared before and after in 2026, 1950 and 1951.5, from the air and on foot.
Still whole in every frame: the ground itself (325 thousand; it also answers the rays, so its
cells would be a second copy), and from the air nothing is behind the camera: there the next
step is the plan's far forms for buildings.

The phone's heap (`perf_phone.js`): 213.8 -> **185.6 MB** on the exact line: the contact
shadows' arrays (28 MB) are given up once on the graphics card, as each cell's are.


### 8.10 The owner's phone after 8.9; the ground and the cut by cell (14 December 2026)

**The owner's phone** (`?bench`, 14 December 02:55 UTC, the same settings as 8.8): Overview 37 ms
(27 a second; 47 before), From the air 39 (47); then, slowed as in 8.9, the Connector at dusk
91, on foot 69, 64 and 84 (104, 109, 121 before). 1.9 to 2.6 million triangles a frame (4.0 to
4.3), 251 to 380 calls (228 to 335). A fifth faster while cool, a third faster once slowed; the
phone still slows after the second view.

Then the ground: the main ground (325 thousand triangles) and the Connector's (270 thousand)
were the last things drawn whole wherever the camera looked. Both go through `splitMesh` (600
and 400 m). The first ground mesh stays out of the scene as `app.ground` and answers the rays
(8.8) with its positions alone, its other attributes deleted; what is drawn is
`app.groundShown`. On foot on North Avenue as a phone, the page stepped: 2.70 -> 2.20 million
triangles (the ground 78 thousand of them).

Not done, and the owner's to choose: drawing fewer frames while nothing is touched and the
years stand still, so the phone does not reach the state in which it slows.


### 8.11 The buildings' fine parts only near the camera (14 December 2026)

Of the buildings' 1.43 million triangles, **822 thousand (58%) are fine parts**: parapets (both
faces), cornices, the soffit under a pitched roof's eaves and the ceiling under the roof, the
plant on the flat roofs, the underside of a raised building. None of them changes a building's
outline from 300 m.

- `tri()` in `gatech/js/buildings.js` writes to a second buffer while `B.fine` is set (round
  those parts in `addRecord`); at the end of each cell the fine parts are put after the cell's
  plain shapes, so a cell is `[start, mid, end)` in the one geometry.
- `buildingDetail(shown, camera, far)` (called beside `updateCells`) gives each cell's geometry
  the run to `end` when its sphere's nearest point is within `far` metres of the camera, else to
  `mid`. Nothing is made or copied; the rays (8.8) and `triRec` see every run as before (40
  rays compared: the same hits).
- `far`: 250 m at `low`, 400 at `medium`, 800 at `high` (`app.fineFar`).
- The cells are 300 m now (600 in 8.9): a sphere of a 600 m cell is "near" from almost anywhere
  on the campus.

As a phone (`q=low`, the page stepped, shadow pass included): the opening view 2.17 -> 1.87
million triangles, on foot on North Avenue 2.24 -> 1.96, the whole campus from 2.5 km 2.96 ->
2.55. Pictures with and without, the opening view: 1% of the pixels differ.

Still whole wherever the camera looks, by what each costs on foot: the streets (475 thousand:
their cells are 600 m), the traffic's near forms (420 thousand: a cell of movers is 800 m, and
a car hidden by the shader is still a car sent), the contact shadows (258 thousand).


### 8.12 The owner's phone after 8.11; `?bench=soak`; kerbs and path edges only near (15 December 2026)

The owner's iPhone (Chrome, `low`, 502 x 862 drawn), `?bench`, 15 December 00:12 UTC, with
8.10 and 8.11 in:

| view | 11 Dec | 14 Dec | 15 Dec | triangles, calls (15 Dec) |
|---|---|---|---|---|
| Overview | 84 ms | 37.0 | **22.0 ms (45 a second)** | 1.82 M, 436 |
| From the air | | 39.0 | 32.0 | 1.74 M, 423 |
| The Connector at dusk | | 91.0 | 79.0 | 1.82 M, 342 |
| North Avenue, on foot | | 69.0 | 59.0 | 1.42 M, 302 |
| Tech Green, on foot | | 64.0 | 54.0 | 1.25 M, 280 |
| Grant Field, on foot | | 84.0 | 71.0 | 1.77 M, 340 |

The first view is the phone's true speed; every later one is the phone slowed (8.9): the second
view has fewer triangles than the first and takes half as long again, the views on foot have a
third fewer and take two and a half times as long. Triangles are no longer what the table
measures after its first row.

**`?bench=soak`** (`shared/app/fps.js`) asks the question the table cannot: one view (the first)
held for 90 s, every five seconds the frame's gap and beside it the page's own work in the frame
(`app.loopMs`: the loop's JavaScript up to the hand-over to the graphics card); then 20 s with
nothing drawn (`app.rest`) and the view again; then the dusk view rested, and the first once more.
How to read it: gap grows and the page's work does not -> the graphics side is being slowed
(heat or the power governor), and the cure is to ask less of it per second (fewer frames at
rest, a cap at 30); both grow together -> the whole phone is slowed; the rest does not bring the
speed back -> something in the page gets worse with time, and that is a fault to find. The dusk
view rested says whether dusk itself is dear (lamps, car lights) or was only third in the queue.
`node tests/perf_frame.js phone soak` runs it here (20 minutes without a graphics card).

**Kerbs and the walks' edges only within 400 m.** On foot they were 283 thousand of 1.96 million
triangles (kerbs 158, edges 125): a kerb is a 15 cm face and an 18 cm top, under a pixel from
400 m on any screen. `splitMesh` takes a `far` (cells.js): its cells go in `LOD.far` and
`updateCells` hides those farther than that, but only once a cell has been drawn (a cell's
arrays are given up at its first draw; never drawn, they stay in memory: 8.7). Their cells are
250 m now, not 600, so that the limit cuts close. On foot on North Avenue 1.96 -> 1.70 million
triangles, the opening view 1.73 -> 1.62, the bench's overview 1.74 -> 1.55; the pictures with
and without show no difference to the eye. Phone heap 184.5 MB (more, smaller cells).

Still whole on foot: traffic's near forms (420 thousand), contact shadows (258), the streets'
surfaces (191), people (144), furniture (110).

### 8.13 The full vehicles by street; contact shadows within 600 m (15 December 2026)

**Traffic.** A cell of moving vehicles was 800 m wide and its sphere held its routes whole
(8.7), so its full models were "near" from almost anywhere on the campus: every vehicle of the
streets around went to the graphics card whole and was folded away in the vertex shader, 420
thousand triangles on foot for the dozen cars close enough to show a full model (D: 110 m on
`low`). Now the far forms stay by 800 m cell, and the full models are cells **by route**, tried
against the route's box (`cell`'s new `box`, cells.js: a street runs along an axis, so its box
is thin where a sphere round a kilometre of street is not). A cell's vehicles are sorted by
route so that a route is a run of the arrays (`sub` in `runs`, people.js); the other kinds'
fleets cut their runs the same way. On foot on North Avenue the traffic 420 -> 87 thousand
triangles.

**Contact shadows** (the strip that darkens the ground at a building's foot, 2.6 m wide and
fading outward): cells of 250 m, not drawn beyond 600 m (`splitMesh`'s `far`, 8.12). From 1.6 km
up the picture with and without is the same to the eye.

Together with 8.12, as a phone here (`low`, the page stepped, shadow pass included): on foot on
North Avenue 1.96 -> 1.15 million triangles; the opening view 1.73 -> 1.09; the bench's
overview 1.74 -> 0.98; from the air 1.44 -> 1.15. Phone heap 185.7 MB. Still whole on foot: the
streets' surfaces (191 thousand), buildings (179), people (144), furniture (110).

### 8.14 Street furniture and signals in cells (15 December 2026)

Benches, bins, bicycle racks, fountains, drinking fountains, flagpoles, traffic signals and stop
signs were each one instanced mesh over the whole map, never culled, and drawn a second time for
the shadows: 110 thousand triangles in every frame wherever the camera was. Now each kind goes
through `cell()` (`inCells` in furniture.js): cells of 200 m, a mesh made when the camera first
comes within the kind's distance (`FAR`: a bench or a rack 300 m, a bin or a drinking fountain
250, a fountain or a flagpole 700, a signal 500, a stop sign 350). The benches' list for the
people who sit (`userData.benches`) is as before. On foot on North Avenue 1.15 -> 1.04 million
triangles, 393 -> 388 calls; phone heap 185.8 MB. Checked by standing in front of a bench: it is
where its record says, turned to its walk.

Tried and put back: the streets' surfaces in 300 m cells instead of 600 (46 thousand triangles
fewer on foot, 33 draw calls more: not a gain on a phone). People (144 thousand within their
320 m) would need a second, plainer figure; not done.

### 8.15 A plain figure for walkers beyond 45 m (22 December 2026)

A walker was 545 triangles at any distance up to the limit (320 m on `low`): 162 thousand a
frame on foot, for figures a few pixels high. `figure({ lite: true })` (people.js) is the same
figure, the same parts and joints for the shader to bend, in about a third of the triangles:
limbs of three sides without ends, a trunk of four, a head and hair of twenty faces each, no
hands, neck, shoulders or shirt front. Each cell of walkers has two meshes now, as the vehicles
have (8.7): the whole figure within `NEAR` (45 m on `low`, 60 on `medium`, 90 on `high`), the
plain one from there to `FAR`; which one a walker shows is decided in the vertex shader on its
own distance (`moverMaterial`'s `form`). On foot on North Avenue 1.08 -> 0.97 million triangles
(the merged site of 21 December; 1.96 on the morning of 15 December). Looked at: people on a
bench three metres away are whole; walkers at 60 to 150 m read as before.

Also that day: the card's actions on a phone are one row again (with a two-figure count of
photographs the share button had fallen to a row of its own, 40 px of map under every card).

### 8.16 The kept picture (29 December 2026)

From The Flats. When nothing but walkers and traffic changes, the picture is drawn once and kept with its depth, and only what moves is drawn over it
(`keepStill`, `movers`, `stillKey` in `gatech/js/main.js`; `layers`, `layersFine` in `shared/engine/post.js`). Always on a phone; on a computer when 15 of 20 pictures
take over 50 ms (`feelSlow`, for the visit). While the view moves it is drawn at 0.75 of its size, 0.62 on a phone already slowed. `?stills=0` turns it off, `?stills=1` on.
**What moves by itself goes in `movers()`; what else changes the picture goes in `stillKey()`.** Checks: `tests/gpu/stills.mjs`, `stale.mjs`. Figures: the log in `docs/game-plan.md`.

### 8.17 What the page waited for while loading (29 December 2026)

- **The land maps' canvases** (`paint`, `ground.js`). Chrome gives a 2D canvas to the graphics card; thousands of polygons at 4096 px then held its
  queue for eight seconds, and whatever asked the card anything next (a frame, a shader's link) took the blame in the profile. `willReadFrequently: true`
  has the processor paint them. A wait that moves when the code after it moves is a queue: empty it at each stage (`readPixels`) to find who filled it.
- **`nextFrame`** (shell) waits 40 ms at most for a frame, so a busy card does not stop the building.
- **The same arithmetic, done fewer times**: `deckAt` leaves early outside the decks; `buildRoads` keeps each point's height; `splitMesh` sorts by
  number, not by text; the walls' ground is asked once per corner; parts find their hosts by 100 m squares.
- `tests/gpu/geometry.mjs PORT OUT.json [desktop|phone] [COMPARE.json]`: a fingerprint of every array sent to the card. Run it before and after any
  change meant only to be faster: it says "the same" or which arrays differ. It does not see textures.


### 8.18 Shaders built once, and lists that outlived their use (29 December 2026)

- `compileAsync` ran with no render target, while the scene is drawn into the post target: another output, so another program, and every shader was built twice, the
  second time one by one on the first frame (4 to 6 s). Now `post.prepare()` sets the target first, `beforeView()` makes the cells the first view needs, and
  `compileShadows()` (`shell.js`) builds the shadow map's programs, which `compile()` leaves out.
- A function that lives on keeps **every** variable of the function it was made in. The yards' and the kerbs' kept 210 MB of `buildRoads`' lists on the phone: emptied at its end.
  `HeapProfiler.startSampling` over a whole load, read by the function that allocated, finds such a thing in a minute.
- `packStill(group)` (`cells.js`): normals in four bytes, arrays given up once on the card, for what no ray is sent at (the stadium: 27 MB).

### 8.19 The buildings' positions kept small (30 December 2026)

Clicks need the buildings' corners after they are on the card. They are kept in 16 bits (`quickRays(…, small)`, steps of some 10 cm) and the full ones given up:
phone heap 226 MB instead of 241 with the walls of 4.30. **Nothing else may read `bmesh`'s positions once it is drawn.**

### 8.20 Shadows on slow machines (30 December 2026)

The shadows were redrawn at every step of the Wreck and the walkers. On a machine too slow for it (`slow` in the shell) they now follow once a second, except within 100 m of the car, and at most every 1.5 s
while the sun moves. Turning the view: 217 ms a picture instead of 267 to 283 in the test that has no graphics card.

### 8.21 The page fits a phone again: what is near, of the year shown (30 December 2026)

The owner's iPhone closed the page while it loaded ("Can't open this page"). `perf_phone.js` passed that day: it reads the heap **after** the load, and iOS
closes a page on what its processes hold **at their highest**, arrays being built and the graphics process included. `tests/gpu/memory.cjs` measures that, in
Safari's engine (budget 1,100 MB the page, 950 the graphics; the figures are this Mac's and serve to compare).

| highest, MB (figures move by 100 or more with what else the Mac does) | page | graphics |
|---|---|---|
| 15 December, which opened on the phone | 1,116 to 1,370 | 833 to 840 |
| before this work | 1,703 | 1,661 |
| after | 976 | 866 |

What it was, largest first:

- **A `flat` varying makes Safari's engine copy the index array.** WebGL takes such a value from a triangle's last corner, Metal from its first; the engine
  (and Chrome on Apple's machines) writes the indices anew for each mesh that draws a part of a shared array. 247 cells drawing from the buildings' one array
  took a gigabyte. `WEBGL_provoking_vertex` with the first corner (`shell.js`) ends it; right here because the three corners carry one value. Test page: the
  same shapes 1,524 MB and 74. No counter of WebGL calls shows it: only the process's own footprint does.
- **Arrays built whole, then copied.** The buildings' corners are shared a cell at a time (336 MB of working arrays gone), the streets' lists are typed from
  the start (`Grow`, `grow.js`), and each stage goes to the card as it is finished (`sendNow`), not all with the first picture.
- **Small parts are made when the camera is near** (`stream.js`): parapets, cornices, rooftop plant within 250/400/800 m, the dark band at the walls' feet
  within 600 m; nearest first, 4 ms a frame, dropped at 1.3 times the distance. `bringNear()` makes all of it at once for a first view or a kept picture. Kerbs
  and the walks' edges are on the card only within 600 m (`LOD.far`).
- **Buildings gone before 2026 have cells of their own** (`ofYear`): on the card only while their years are shown.

`tests/gpu/same.mjs`: seven of eight views as before; in the eighth Van Leer has its parapet, which was modelled and never drawn: one wall with an impossible corner (Architecture West's stair)
gave its whole cell a sphere at nowhere, never near. `tri` drops such a triangle now. Heap after the load 248.3 MB. A new thing seen only from near goes through a `Stream`; a stand-in for the far view is the plain shape.
`info.render.frame` counts from the first `sendNow`: a test waits for `__app.step`. Not done: the streets by year (79 MB), smaller textures on phones (207 MB in all).

### 8.22 What is not on the screen is not made (30 December 2026)

Three things were built at loading and held for good: the plan view's shapes (`blueprint.js`, about 25 MB, 18 more in Path2D outside the heap's figure), the directions' street
graph (`directions.js`, 13 MB) and the benches' placing grid (`furniture.js`, 9 MB, held by a material's closure). The plan is now made when it is opened (1.4 s in software) and
dropped when it closes, the graph at the first route (0.12 s), and the grid is cleared after use. Phone heap **219.8 MB** (248.5 before), with 4.44's buildings in it.

### 8.23 The graphics card taken away (1 January 2027)

A browser may take the card from a page (memory short, a tab in the background, a driver restarted). The arrays are given up once they are on the card (8.9), so
three.js cannot make the picture again and the page stayed dead. `shared/app/lost.js` now loads the page again, once: as soon as the card is back or after three
seconds, and in a hidden tab only when it is looked at. The view, year and hour come back (`keepAgain`, `sessionStorage`, read once); a walk or a flight comes back as the map
from the same spot; an open card or panel does not. Lost again within two minutes, it does not go round: a note with a "Load again" button, on the loading screen too. A new thing
the visitor sets that should survive goes in `keepAgain()`. Test: `tests/lost_test.js`.

## 9. Verification

Measured, not assumed (Georgia Tech, November 2026).

### 9.1 Heights

- 5,235 of 7,125 outlines had their roofs measured by the 2018 lidar survey (the current
  `lidar.json`, after the roof-level clean-up, holds 5,162); the rest are newer than the survey,
  under trees where it saw no roof, or at the map's edge.
- Against it, OpenStreetMap's own heights were within 3 m for only 29% of the 188 buildings that
  had one (median error 6.9 m; "The Campanile" was tagged 200 m, it is 99 m). **Measure; do not
  trust a tagged height.**

### 9.2 Positions

- 2,109 outlines over 300 m² that stood in 2018 were slid over the lidar's roofs (±4 m): the
  median best offset is 1.0 m (the grid's own cell), 87% within 2 m, overlap 0.88. Georgia Tech's
  own buildings: the same (median 1.0 m, 198 buildings).
- The USGS maps fit the sourced footprints at 0.60–0.70 after shifts of 1–11 m; residual error
  about 3 m.
- The aerial photographs are aligned to the latest in 480 m blocks before comparing.

### 9.3 Years

Every dated building shows where its year comes from ("Date from" on its card): the preservation
plan (60), OpenStreetMap start dates (228), the city survey (60), Wikipedia (43 more, plus the
towers), the history table's sources, the USGS maps (73 first seen), the county's photographs
(2,780 first seen by), OpenStreetMap's first mapping (3,447). Those last three are "standing by",
never "built in".

### 9.4 Checks of the dating methods

- Aerial photographs against sourced years: 98 right, 19 too late, 10 too early (4.7.2).
- The preservation plan against the history table: about 45 confirmed, 7 corrected (4.7.3).
- The USGS maps against the sources: the report of buildings on a map before their recorded year
  (it caught the ESM Building's "1969") and of recorded lost buildings with their nearest map
  shapes (4.7.4).

### 9.5 Not verified

Drawn from the period's usual practice: the facades of buildings no source describes (style by
era and use), window patterns, interiors, the layout of Techwood Homes and the West Hemphill
houses (schematic), the lost buildings' exact sizes, and the trees' years (spread 1885–1960).

---

## 10. Checklist and pitfalls

### 10.1 One-page checklist for a new campus

**Frame and data**

- [ ] Origin (oldest building), datum (ground there, m ASL), mapped area (the whole terrain
      square, skylines included), year range.
- [ ] Site entries in `gen_osm.py`, `gen_terrain.py`, `gen_lidar.py` (`LIDAR`, `STADIA`),
      `gen_aerial.py`, `gen_topo.py`, `gen_photos.py`; `site.js`, `ground.js`, `main.js` (4.1).
- [ ] Give the OSM and aerial caches a site prefix, or empty them (3.4).
- [ ] `gen_osm.py <site>`; change the first-mapping test to the campus's import tags; check
      numbers and names.
- [ ] `gen_overture.py <site> <current release>`, then `gen_osm.py <site>` again; count what OSM
      lacks.
- [ ] `gen_terrain.py <site>` with `open=` in a city; range inside `enc`; `HEIGHTMAP` matches.
- [ ] Find the lidar collection(s) by `ept.json` bounds; `fetch`, `grid` (check classes and
      coverage), `zones`, `stadium`, `canopy`, `trees`.
- [ ] Find the county's orthophotos; `gen_aerial.py fetch`, `analyse`, `decide` (read the
      calibration), `roofs`.

**Dates**

- [ ] Preservation plan, NRHP nomination, housing pages, athletics history, "ghost buildings";
      `history.js` with `src` for every year; leave the rest undated.
- [ ] USGS editions of the 1950s–80s at 1:24,000; `gen_topo.py --debug`; review the contact
      sheets; fill `keep`; read the report against the sources.
- [ ] City historic survey (check the date field has values); Wikipedia (`gen_wiki.py`);
      photographs (`gen_photos.py`, edit `GENERIC`).
- [ ] Lost buildings (`LOST`), lost neighbourhoods (schematic, labelled), the stadium stand by
      stand (`STADIUM`), towers described by sources (`towers.js`).

**The page**

- [ ] Copy `gatech/`; replace what is Georgia Tech's own: `BY_ID` in `catalog.js`, the Home Park
      rectangle, Techwood, the West Hemphill polygon (also in `roads.js` and `blueprint.js` as
      `westCampus`), the grandstand box skipped for the stadium, the Tech Tower special case
      (`num === '35'`), the `gatech:BLDG_NUM` tag, `gtplan.js`; `landmarks.js`; `places.js`
      stories and groups; `site.js` milestones and `schoolName`; `tour.js`; the view chips in
      `index.html`; Buzz (draw your own mascot, not the university's mark).
- [ ] `TODAY` (`catalog.js`) and `YEAR1` (`site.js`) are this year.
- [ ] Textures (`gen_textures.py` writes the site's `textures/`).
- [ ] Renders (7.4), every era, the tour, a phone.
- [ ] Ask someone who knows the campus to click ten buildings.

### 10.2 Pitfalls

- **The label layer is made after `build()`**: a module that adds a label in `build()` throws
  and the page never opens. Add it on the first frame (`ensureLabel()` from `onFrame`).
- **The shell sets the camera after `build()`** (`startView`): a camera placed in `build()` is
  overwritten. Put start views for URL parameters in `startView(params)`.
- **Instanced attributes reach the fragment shader only as varyings** you assign in the vertex
  shader; a declared but unassigned varying is black (every moving car was).
- **A test written for one kind of control breaks on the next**: the phone test assumed every
  view chip is a view; the GT switch is not. Teach the test the new kind, do not drop the check.
- **Agents with web access**: HathiTrust page images and full text sit behind a Cloudflare
  challenge (403) from the build machine; the Internet Archive's per-page text redirects to a
  refused host (use its IIIF search, `iiif.archive.org`, and the page images).

- **A building "standing by" a year must be whole in that year.** The shader grew undated
  buildings over 0.0005 years; at year 1911.0 float precision left them at 0.99, so everything
  above the walls (the roofs) was cut off in exactly the year of their evidence. A step now.
- **A kept typed-array view keeps its whole buffer.** The building buffers double when full; the
  positions kept for picking were a `subarray` of the doubled buffer, so 62,000 more triangles
  (past 2^22 vertices) cost 50 MB. Copy to the exact size (`slice`) what stays in memory.

Dates

- Showing an estimate: it reads as a fact, and one wrong date costs the reader's trust in all.
- `established` in an infobox is the institution's founding, not the building's.
- A photograph's date is not the building's (ESM's "1969").
- OSM's first mapping makes every year before the city was mapped look empty.
- Imported campus data without `building=*` is invisible to a naive first-mapping test.
- The USGS maps do not draw houses in the tint, nor reliably remove demolished buildings.
- Ink or a roof on the ground of a later building is its predecessor, not it. The aerial method's
  "too early" cases are exactly this.
- A photograph on a card can show the building's predecessor: Mercedes-Benz Stadium's card
  includes the Georgia Dome on its site in 2011 and 2014 (11.1).
- Lettering, railway ties and the tint's dot screen look like lost buildings to every filter:
  check by eye.
- A field called `YEARBUILT` may be empty: check values, not names.

Geometry and data

- Lidar root tiles are sparse samples: check classes on a deep tile.
- Heights as elevations instead of above the renderer's base: off by the terrain's error.
- Nearest-value gap filling turns slopes into terraces.
- A rule that skips the measured roofs when the table gives a roof must also keep the mapped parts:
  Tech Tower lost its tower (and others their wings) when lidar dropped the parts but the table
  stopped the lidar roofs. Keep the two tests identical (`catalog.js`).
- "The first record with X" is a trap: the lost Coliseum took its centre from the first record
  with a dome part, and moved 2.7 km downtown when another dome came first. Match by distance.
- Fine paint (yard lines) does not belong in a map-wide texture: draw it on its own plane.
- A heightfield of a stadium is a blob (5.11).
- Machine-traced footprints (Overture's Microsoft outlines) include shadows, yards and plant:
  check each against the lidar before drawing it. And an aerial photograph can be shifted by tens
  of metres locally: never judge a footprint's position by the orthophoto alone.
- A lidar collection's name is not its date, and a roof in it is not the building there now:
  never date a building by the lidar alone.
- A dump made with the inventory applied, fed back to the inventory, undoes it (the dropped are
  gone, the re-dated no longer late): the inventory reads the raw catalogue.
- A tour started from street view, a ride or a walked route stayed at eye level on the old route:
  every stop must first return to the map (`app.tourPrepare`, called by the tour engine before
  each stop), whatever stop it is and whatever the visitor did since.
- Big text is a narrow screen. A phone with its text at 115-120% lays out like a 320-340 px screen;
  flex items do not shrink below their text unless `min-width: 0`, so a row of buttons pushed the
  tour card off both sides. Test at 320 px (`tests/tour_phone.js 320`).
- The design pass's button padding again overrode the phone rule (as with the chips), and the
  toolbar's last button fell off: phone rules go after the general ones.
- A later CSS block resets what an earlier media query set: the design pass's `.view-chips
  { top: 12px }` put the views on top of the title on every phone. Put narrow-screen rules after
  the general ones, or repeat them.
- Lidar crowns over a street are street trees: their trunks belong on the verge (5.8).
- Today's land cover in 1898: a red running track and swimming pools in a pasture. Give such
  surfaces an era (5.13).
- Treetops over small houses; slivers from neighbours' roofs past misplaced outlines.
- Buildings newer than the survey: skip them, or they become construction sites.
- `LIDAR_ONLY` rewrites `lidar.json` with only the buildings named.
- Re-downloading OSM without re-running the downstream tools leaves new buildings without lidar,
  colour or dates.
- The mapped rectangle is copied in several files; one out of step leaves an edge with no lidar,
  no photographs or no ground paint.
- `SITE.baseASL` and the lidar `datum` must be the same number.
- The OSM tile cache (`gt_` prefix) and the aerial cache are not keyed by site.
- Overture releases are removed after a while: pass a current release.
- Wikipedia rate-limits a shared address: go slowly, cache everything.

Rendering and testing

- Pixel ratio below the device's makes everything soft.
- A ground texture cannot carry streets sharply; geometry can.
- Thin lines without `fwidth` antialiasing shimmer.
- Platforms must be levelled before anything is placed on the ground.
- Heavy haze reads as blur.
- `?still=2` without `&year=` renders 1885.
- Orbit mode cannot take eye-level pictures: use walk mode.
- Ctrl as a sprint key closes the tab (Ctrl+W).
- Big canvases and big vertex buffers crash phone tabs (8.2, 8.3). Build big meshes in typed
  arrays, keep per-building data out of the vertices, and free the browser's copies once they are
  on the graphics card.

---

- **`process.exit()` right after `process.stdout.write()` cuts a pipe at 64 KB.** `dump_catalog.mjs`
  did it: redirected to a file the dump was whole, piped into Python it ended mid-JSON. Exit in
  the write's callback.
- **Fixed panels have no `offsetParent`** (it is null for `position: fixed`): to keep something
  off a panel, test the panel's rectangle, not `offsetParent`.
- **A class name the shared stylesheet already styles.** The year bar's long note carried `note`,
  which `shared/ui.css` gives a 14 px top margin, so the bar grew whenever the note showed. Give a
  spot's state classes a prefix (`yb-note`).
- **Playwright clicks on a page that renders every frame** time out in software GL: test UI with
  `?still=2` and `click({ force: true })`, and refresh `camera.updateMatrixWorld()` before
  picking after a camera move without a render.

- **Trunks and lamp posts in the street.** Keep them off the streets **as drawn**: `roads.js`
  widens a street by its lanes (up to 1.7 times the class width), so a fixed half-width per class
  left 124 trunks in the traffic lanes; and a lamp set to one side of a footway lands in the
  roadway when the footway is a sidewalk (2,332 did). `streetIndex(osm, old)` in `roads.js` is the
  one test (today's streets as drawn; the Sanborn streets with the year each went); trees and
  lamps use it, and anything new placed along the streets should too.
- **Old houses inside other buildings.** The Sanborn houses are kept until the last map that draws
  a building on their ground, so 25 sat inside campus buildings (two in Tech Tower until 1951) and
  127 overlapped their successors' construction. `oldHousesClear` in `catalog.js`: a house whose
  ground already has a building in its first year is left out (a misfit of the maps); otherwise it
  is gone before the next building's work begins; a schematic West Hemphill house in a real
  building's way is left out.
- **A full-screen viewer that starts every photograph at once.** Opening a Yearbook year put all
  its 30-40 full-size pictures in the viewer and started them together; on a slow line one could
  drop, and with no second try it stayed a broken image with only its caption (seen on 1945's
  Grant Field stands, 2 December 2026: the file itself was fine). `openGallery` in
  `shared/app/ui.js` now loads only the slide in view and its neighbours (`lbLoad`), tries a failed
  load twice more (after 1 s and 4 s, with `?retry=n` so no cached failure is reused), then shows
  "did not load, tap to try again" in the photograph's place. Test: `tests/yearbook_lb_test.js`.

- **Pictures against the model** (4.14): on a vertical photograph the black strip north of a
  building is its shadow, not a wing (measure where the sun was: shadows of one length on every
  building). A photograph registered on ground points puts roofs and stand tops metres off (relief
  displacement): trace feet, or correct by the height. An oblique's camera fitted to 2-3 m is for
  comparing and counting, not for measuring. Two readers of one picture: keep both tracings, and
  go back to the picture where they differ.
- **A flag in a float**: never read a flag out of an interpolated number with `mod(a, 2.0)`: 2.0
  arrives as 1.9999 on some chips and the test flips pixel by pixel (the black specks on roofs
  without a measured colour, found in the 1952 comparison). Round first: `mod(floor(a + 0.5), 2.0)`.
- **The land-cover map is today's**: streets (their verge), plazas and courts are painted in every
  year unless a first year is written into the lots' map (`STREET_FROM`, `GROUND_FROM`). Hiding the
  street's ribbon alone leaves a dirt road.
  `GROUND_FROM` also holds back today's walks, lamps, benches, parked cars and passers-by in its
  box (through `nearYear` in `main.js`), and the year is painted a little past a plaza's rim (its
  soft edge otherwise stays as a faint outline on the grass).
- **Stands on a slope**: the level cut for a field is one rectangle for all years; a stand set into
  the hill needs the cut to stop at its foot (`trim`), or the street behind it sinks.
- **Three.js modules do not load in Node** (`three` comes from the page's import map): check a
  change to `stadium.js` by rendering (`tests/probe.js`), not by importing it.
- **`performance.memory` is rounded into buckets** (about 6% apart: 199 MB, then 212 MB), so
  `perf_phone.js` jumps a whole step for 1 MB more when the page sits at an edge (it does: the
  edge is near 198 MB). The real figure is the browser's own (CDP `Runtime.getHeapUsage`:
  `usedSize` + `backingStorageSize`), which `perf_phone.js` now prints first: 196.8 MB before the
  stadium's pieces, 199.9 MB with all of them built at load, 197.7 MB with them asleep.
  (199.7 MB since Sanborn sheet 57's 96 buildings, 4.19: about 1 MB a hundred houses.)
- **A piece of another year must cost nothing at load**: the stadium's dated pieces are made the
  first time their years are shown (`asleep` in `stadium.js`, woken by `userData.wake` in the
  landmarks' `update`), and an old field's paint is drawn then and its canvas let go once it is on
  the graphics card. Do the same for any detailed piece that is not standing today.

- **A pitched roof is measured, never switched on** (4.16): a table `roof: 'hip'` on a building
  that is not a plain rectangle draws one ridge across its courtyard at a guessed height. Add the
  building to `tools/data/roof_units.json` and run `gen_roofs.py fit`; read the sheet in
  `evidence/roofs/` before believing the report's misfit.
- **`gen_roofs.py` wants the outline, not the fitted pieces**: it skips `partOf` records in the
  dump and fits the host's ring, so the `--page` dump works with or without `pitched.json`
  (`dump_catalog.mjs --no-pitched` gives the catalogue as it was before the roofs).

- **A building that grew is not pulled down and rebuilt** (4.17): when a map of an earlier year
  draws part of today's outline, give the entry `stages` (units by boxes); do not end a Sanborn
  shape at the building's year, which shows a demolition that never happened.
- **The USGS map of 1954 can be wrong about a single building**: it leaves Hinman's high bay
  white and draws its shadow side black. A photograph outranks it.

- **A Sanborn street ends where a recorded building crosses it, and a car park or a lawn never
  does** (4.18): Plum Street ran on to 1959 under a lawn. Read the streets on every registered
  photograph, not only the buildings; correct a stretch with a boxed `STREET_FIX`.
- **Black dashes on the photograph of 1949 are ink on the print** (a boundary drawn on the
  survey's sheet, about x −187 on the Hill), not a kerb or a fence.
- **Old paving needs the same years in four places**: the slab (`roads.js`), the trees and
  lamps (`streetIndex.oldGone`), today's walks (`groundFrom`) and the cars (`aGone`). A new
  kind of ground cover that forgets one shows 2020s walks or trees on a 1949 car park.
- **A year compared in a fragment shader needs a margin**: a street whose `gone` equals the
  year on screen came out speckled (the interpolated 1949 is 1948.9999 on some pixels). The
  road shader tests `uYear >= vGone - 0.01`.
- **`eraMaterial` is shared by cars and lamps**: an attribute only the cars have (`aGone`)
  goes in behind a parameter, or the lamps' shader fails to compile.
- **A generator run again after the catalogue changed changes old results** (4.19): compare the
  new file with the old one record by record before trusting it (`gen_sanborn.py` dropped four
  buildings that later work had turned into stage units or parts). Numbers that other tables
  use must be kept from the last run, not counted afresh.
- **Today's map on an old street's line does not mean the street is still there**: a car
  park's drives, a parkway laid on an avenue's bed. Say so in the sheet's `not_today`.
- **The same street name on two sheets is not the same line** (Plum Street north and south of
  Hemphill Avenue are 43 m apart). A fit pulled to a strange scale is telling you this.
- **A street line read off a small preview can be 14 m out** (Hemphill Avenue on sheet 58):
  take centre lines midway between the lot lines on the fetched sheet.
- **A registration holds only where its control is.** Sheet 58 (control between Cherry and
  Fowler Streets) is 7 m out at Plum Street; the photograph of 1949 (control on the Hill) is
  7–16 m out west of x −300. Check a sheet's far corners against another source before
  tracing there.
- **The USGS shifts' sign**: `gen_topo` prints (dx, dz) to ADD to the frame point before
  sampling the map (1954: +1, −7). Used with the other sign, the 1954 map sat 14 m off.
- **A hidden road still shows on the ground**: the land-cover map paints a street's bed under
  every road; anything that hides a road by year must give the same year to `land3` red
  (`ground.js`), as `STREET_FROM` and the drives do.
- **Sidewalks are not walks** to `roads.js` (`isWalk` is false): they take their year from
  `until`, which is asked without a name. A rule for a named street must reach its pavements
  another way (`lateNear`).

- **Purple on a photorevision is not always a road**: a freeway ramp beside the street, the
  hachures of a cutting, a ground pattern, lettering and building blocks all read as "a line
  along the stretch". Of nine streets `gen_streets.py` read as first drawn on a revision, five
  were one of these. Such a reading is a candidate until looked at on the sheet (`REVIEW`).
- **The revision plates do not sit on the black**: Tech Parkway's purple line lies 15–20 m
  south-west of the street on the revision of 1973 and 10–15 m off on that of 1983, while the
  black streets round it fit to a few metres. Search wider for purple than for black.
- **The map of 1954 prints its street casings thin and brown**: a threshold made for the later
  editions' black took a stretch of North Avenue for "not drawn". Read black against the
  local paper in the red channel, and check "not drawn" on streets that are certainly old.
- **A rule of thumb for a precinct's streets is a guessed date.** "West Campus: from 1966" hid
  Eighth, Ninth, Curran and McMillan Streets, which the map of 1954 draws. Read the maps.
- **A USGS block inside today's outline can be the building before it** (4.7.10b): the maps of
  1954–1983 draw Sigma Chi's house of 1952, and today's house stands only from the photograph of
  2000. A map's year dates "a building on the lot", not today's outline: check the 1972 map and the
  photograph of 2000, and set the maps aside with `noMap` where they disagree.
- **A quad laid on the ground faces down** if it is built in x, y and its y is mapped to z: the
  lamps' pools of light (5.15) were culled from above and nothing showed. Give such a quad
  `side: THREE.DoubleSide`, or wind it the other way.
- **`max()` of two soft weights dips where they meet**: a street's edge and a car park each fall
  to one half across a metre, and `max(0.5, 0.5)` is 0.5, so the lawn showed through the asphalt
  as a green band along the street (5.15). Weights of one surface add (clamped).
- **Small chrome reads as white**: a mirror-like metal (metalness 1, roughness 0.2) shows the sky,
  and a wheel's hub at a few pixels became a white disc. Small metal parts want a duller, darker
  metal (the cars' alloy, 0.7 in `carSurfaces`).
- **A part inside a rounded body is not seen**: `ExtrudeGeometry`'s bevel grows the outline by
  `bevelSize`, so lamps and a grille placed on the profile's own face were inside it (the 1950s
  car had no face). Put them out by the bevel.
- **An instanced mesh hidden only in its vertex shader still costs all its vertices**, every
  frame and again in the shadow pass: the four eras' cars (4,909 places each) were all drawn in
  every year, three collapsed to a point. Hide a whole mesh when none of its instances can show
  (`visible`, as `onYear` does with `userData.era`, 5.15); `perf_phone.js` counts every mesh,
  hidden or not, so its triangle total does not show the saving.

## 11. Open items and changelog

- **Yearbook cut-outs** (6.23.5): measure mid-tone against the page's own paper (beige pages);
  grids of class portraits are found by periodicity, not gutters; skip a whole volume's last 15%
  (advertisements); Wikimedia thumbnails exist only at standard widths (330, 960 px...).

- **The county's image server squashes a request of the wrong shape** (found 3 December 2026):
  its `export` keeps pixels square in degrees, so a picture asked square in metres
  (`size=2400,2400` for 1,440 m × 1,440 m) comes back covering 1,725 m north–south, squeezed into
  the 2,400 rows, about the tile's middle. Every tile `gen_aerial.py fetch` made before then was
  squashed: a footprint 600 m from a tile's middle row sat about 100 m off its building, so
  `aerial.json`'s first years (and `roofs.json`) far from the tiles' middles may belong to a
  neighbour (in a sample of 18 "standing by 2000" claims 400–720 m from the middle, three sat on
  a car park or bare ground in 2000). Ask for the rectangle's own shape
  (`size=W,round(W*mlon/MLAT)`) and stretch it, or read the `extent` (`f=json`) and use it, as
  `gen_rectify.py` does. `fetch` is fixed, and `analyse`, `decide` and `roofs` were re-run on
  the unsquashed tiles the same day (4.7.2, 11.2): 3,393 buildings dated (2,421 standing by 2000) and 111 extra outlines; against the same catalogue's sourced years the old run was 70% right near the tiles' middle rows and 75% far from them, the new 72% and 86% (on 120 buildings far from the middle against 85).

### 11.1 Open items

Known gaps at Georgia Tech:

- Clark Howell Homes (4.12.1): rows on the 1949 photograph that the trace of the plan lacks or
  has too short; trace them from the photograph. A building of three parts at
  196…236 × 505…522 on the photograph is not on Techwood's plan.
- South of North Avenue (4.14.7): the houses
  of 1949 that are not on the Sanborn map (one between `sb555` and `sb559`, two east of `sb556`,
  the long building at Williams Street) are not drawn. Three Sanborn houses there stand until
  1995 with nothing after 1949 to show it. Sheets 48 and 50 have not been checked on the
  photograph the same way (48 has two scales as well; its Fowler Street was 5–7 m off).
  Numbers for sheet 48, read 8 December and not acted on: its control is Luckie Street's centre
  line of today (x −123), but the 1949 photograph has Luckie Street's roadway centred at about
  −136, and Fowler Street's south of North Avenue at about 95 (roadway 90.5…99, ending at
  z 218; today's line is 97.7). With those two the sheet would be 5% *wider* from east to
  west than from north to south, where sheet 49 is 6% narrower. Nearly all its houses were
  cleared for Clark Howell Homes in 1941, so the photograph cannot check the fit on roofs:
  only a few houses at −115…−75 × 375…400 and those west of Luckie Street are left to try.
- Russ Chandler Stadium (4.22): the date the outfield wall moved (2004–05), the south block's
  height, the seats' colours after 2020, the 1985 grandstand's height and roofs, the dugout on the
  third-base side, the bullpens and the backstop's netting (`evidence/russ-chandler/rectified/differences.md`).
- Things that are not buildings (4.23, `docs/mapping-findings.md` Part C): the survey crowns of
  16–24 m with four or more round them (the lone ones done, 4.23.3), the 18 unclear ones; Griffin Track's surface colour (red to
  pale 2013–15), its stands and poles (4.23.1, `evidence/griffin-track/`); Mewborn Field's
  stands as seats, its bullpen, and three poles' heights (4.23.2, `evidence/mewborn/`); the 94
  smaller pools and the five of 2000 (from 1950 by rule, 4.23.4) and car parks (nearest building) not dated by a picture; no record or card for ground things, so the audit cannot
  count them.
- About 1,000 buildings are undated (most of the city round about, the Greek houses, many service
  and research buildings). The 2009 and 2023 preservation plans list many more; the PDFs other
  than the 2023 appendix were not downloadable from the build machine. The Fact Books (4.7.3b)
  dated 70 more; the county assessor's records were blocked: try them first.
- The USGS maps date only what stood outside the tint by 1983, and the photographs begin in 2000:
  buildings of 1984–1999 with no source still appear only from their first photograph or OSM
  mapping, so the 1990s are the thinnest decade. Of about 6,000 buildings, about 2,700 are dated
  only by the photographs and about 2,600 only by OSM. The county assessor's *year built* for each
  parcel would fill it.
- The West Hemphill neighbourhood is schematic; the 1954 map shows its real street grid (white
  channels in the tint), which could place its houses and streets properly.
- The Wardlaw Center (after 1985) and Boggs (the 1970s) in the playbook's list; the east stands
  now carry 1924 from the 2009 preservation plan (the playbook's "shown from 1919" is out of date).
- The jumps of 2000 (1,985 buildings) and 2014 (2,728) are the first aerial photograph and the
  year of OpenStreetMap tracing, not booms; the clock says so (6.17). Earlier evidence would
  shrink them: the assessor's year built, or aerial photographs before 2000 (the county's
  server has none; the USGS's 1993 and 1999 orthophotos are behind EarthExplorer, blocked here).
  The 2014 wave holds buildings the photograph comparison could not date (4.7.2): worth a look
  whether many of them plainly stand on the 2000 photograph.
- The lawn south of Tech Tower (4.18.2): the diagonal of 1915 waits for the drawing to be
  registered; when the ring at the crossing was made is not known (the plain crossing of 1949 is
  shown until the photograph of 2000 has the ring); the second walk down the east side and the
  steps to Fowler Street are on no picture before today's map; the ring reads 8–9 m in radius in
  2000 and 3.5 m on today's map.
- Positions and sizes of the lost buildings are approximate.
- Aerial demolitions: `decide` returns no `gone` list yet, though `catalog.js` can draw them.
- Streets: the Sanborn sheets' streets of 1911 are drawn where they differ (4.8b), and today's
  streets are held back where they cross houses of those maps. Elsewhere the streets are still
  today's in every year: in 1950 Centennial Place's loops run between the Techwood and Clark
  Howell blocks; the 1934 and 1939 plans show the old streets there. Their names are held back
  before 1950 (6.22, a stop-gap).
- The Sanborn maps (4.8b): only 1899 and 1911 are scanned; 402 of 749 demolished buildings have
  no recorded end and show only through their last evidence (1911, or 1954 where the USGS tint
  covers their blocks). The sheets' storey numbers are not read (no OCR): heights are by
  material and size. Only the campus and the blocks south of North Avenue are done: 1911 sheets
  47, 57, 60 and 73–88 (west of Cherry Street, Home Park, Tenth Street, Spring Street) remain.
- People are simple up close (5.10b, 6.20). Walkers and traffic follow routes through junctions
  (5.10c), but nobody stops: walkers pass through each other, traffic ignores signals, crossings
  and the cars ahead, and vehicles still come round again at a route's end.
- Clark Howell: a skewed group of rows by Gresham Street is left out of the trace.
- The stadium's corners: the lower bowl's corners close at 45°, the upper decks end square.

- **Greek houses of the 1980s** (the owner remembers houses then that the site does not show).
  Of the 37 houses, 17 stand in 1985; the rest are dated from 2000 or later (the 2000 photograph,
  OpenStreetMap, chapter pages). The 1972 map and the aerial photographs 2000–2010 were compared
  lot by lot (`gen_map1972.py` and `gen_aerial.py` mosaics; December 2026): ΠΚΦ and ΦΚΘ stand on
  1972 playing fields; ΔΥ's lot has a smaller house in 1972 and today's by 2000; the ΑΓΔ lot is
  unclear. A web search found no build years for the houses not already dated. What would date
  them: the chapters' own house histories, the county assessor's year built, the Blue Print
  fraternity pages, which give each chapter's house address (4.9c; volumes to 1980, so the 1970s
  are covered; OpenStreetMap's addresses are in the raw download, not in `osm.json`), or someone who knew the campus (a source this site
  already takes: "reported by someone who knew the campus", ΦΚΘ).
- **Historical photographs after 1930** (partly done, 4.9c: 16 photographs for 12 buildings from
  the 1939, 1950 and 1953–1955 Blue Prints). Before that, 61 of the 87 campus buildings standing
  before 1975 had none. Commons and the Library of Congress are exhausted (4.9b); the Blue Prints of 1931–1977 are
  all on SMARTech (`/server/api/discover/search/objects?query="Blue print"`), split into section
  PDFs with TEXT bitstreams, and show most of these buildings, but the 1940 volume prints
  COPYRIGHT on its title page: public domain only if not renewed (1931–1963) and not checked here.
  Needs the owner's decision (or the Copyright Office renewal records, or the Archives' permission).
  Update: the owner decided to use them (4.9c); 1956–1970 read (4.9d), 1971–1977 read (4.9e;
  1973 and 1975–1977 carry a notice). The Alumnus magazine 1940–1977 read (4.9f). What is left: the Technique (weekly, many more pages).

Found while writing this guide (not fixed; this guide changes no code):

- ~~Caches without the site's name~~ (fixed 2026-12-01: OSM tiles are `<site>_...` (`gt_` kept
  for gatech); aerial files go in `.aerial-cache/<site>/` (gatech's stay at the top)).
- ~~`gen_aerial.py` adds 2018 to every site's years~~ (fixed 2026-12-01: `SITES[site]['extra']`).
- ~~`gen_topo.py`'s docstring says `drop`~~ (fixed 2026-12-01: it says `keep`).
- ~~`gen_lidar.py zones`'s comment on class 6~~ (fixed 2026-12-01).
- ~~Card photographs dated before the building~~ (fixed 2026-12-01 in `main.js`, as for the
  historical ones: left off unless the caption says construction, rendering, model or proposed).
- Timings for most pipeline steps and the current performance numbers (triangles, load time,
  memory by quality) are not recorded here; add them when next measured.
- ~~`trees.js`'s header~~ (already describes the lidar trees first).
- **Yearbook cutter** (6.23.7): skip decorative borders, mastheads, scanner edges and repeating
  advertisements (perceptual hash list); rotate pictures printed sideways; crop covers out of black
  margins; keep a team photograph split by the gutter whole.
- **The Neely reactor photograph** (`Neely_Nuclear_Reactor.jpg`) is dated 1960 in `photos.json`
  (Commons says "1960s"); the reactor went critical in 1963. The yearbook leaves it out; the card's
  own date should become "1960s" or the evidence year.

- **The accuracy plan** (`docs/accuracy-plan.md`, 4.14): Grant Field is the pilot; its results
  table (section 9) lists what is still missing in 1952 (the curved gables of the North Avenue
  front's towers, game-day north seats, the yard north of the west stand, a small building by the pool,
  scoreboard, goalposts) and the pieces that are placed, not measured. Next: register the
  vertical photograph of 1937-46 (`gta-vac369-04` in the cache) for the eras before 1947; the
  precincts in the plan's order (the Hill is next: Knowles and Emerson are wrong on the maps of
  1899, 1911 and 1949: `evidence/grant-field/rectified/differences.md`); streets map by map
  (`STREET_FROM` has one entry); facade records (Level 1); the evidence-class audit.
- **`gen_aerial.py` positions**: the county's image server fits the requested box to the image's
  shape; a test tile came back covering 1,725 m north-south for 1,440 m asked. Check the mosaics
  before relying on `aerial.json` positions (`evidence/grant-field/rectified/README.md`).

- **Old paving and streets not traced** (4.18): the smaller car parks and drives of 1949 on the
  Hill, the walks across the lawn west of the big car park, Fourth Street's line of 1949 east
  of x −89.5, the building south of Third Street's west end; every other precinct. The
  mechanism is in; the tracing is data (`OLD_GROUND`, `OLD_STREETS`, playbook section 4).

- **Streets by year** (4.20): 57 km of today's streets read unclear on the USGS maps and are
  shown in every year, like the 146 km the map of 1954 draws; nothing yet says when a street of
  the map of 1954 was laid out (the Sanborn key maps of 1886–1911 would: plan, 6.1); of the
  stretches on no edition, 58 are dated on the county's photographs (4.20.1) and 7, which two
  readings saw differently (a car park or a yard rather than a drive; a lane first seen in 2008 or
  in 2012), still wait for "the first dated building beside it": a third look, or a photograph
  of the 1990s, would settle them; street names are today's in every
  year. West Campus still has no streets of its own lost grid (those inside Ferst Drive's loop,
  on the maps of 1954 and 1968): they are on no sheet in the model yet.
- **West of Plum Street** (4.19; `evidence/west-hemphill/rectified/differences.md`): sheet 58's
  west third is about 7 m out (a second fit, and numbers that survive a moved outline); the
  Greybar building's west addition is undated and four houses stand on its ground in March
  1949; the houses of sheet 57 that the photograph of 1949 shows gone are not recorded (the
  photograph must first be fitted on this ground); today's car parks and drives there have no
  years; sheets 65, 66, 73 and 74 (the rest of West Hemphill) are not fetched. Ferst Drive is
  dated only from Hemphill's old line to x −640.

- **Pitched roofs still flat or not fitted** (4.16; `evidence/roofs/README.md`): the Alumni
  House (outline 3 m west of the survey's roof; its loggia), Old Civil Engineering's main
  block, Guggenheim's centre and west strip, Cloudman's pavilion and north wing. Done
  8 December (4.16.2, measured plane by plane): Harris Hall's main range, Old CE's east and
  north parts, Lyman Hall's south pediment. Dormers are Level 2 features.
- **Roofs measured plane by plane, what could be better** (4.16.2): step borders are known to
  half a metre and some stay a little crooked (Brown Hall); no overhang at the eaves; the
  attic windows are not drawn on Tech Tower's raised walls beside the tower; the method could
  be tried on buildings outside `roof_units.json` once a photograph shows their roofs pitched.

- **Re-date by the county's photographs**: done 3 December 2026 (10.2, 11.2). Left: the 50
  sourced buildings the photographs still date wrongly (20 too early, mostly an earlier building
  on the same spot; 30 too late), to look at one by one.
- **The audit** (4.21): act on `CHECKED` in `gen_audit.py` (Neely, the five 1983 shapes, the
  church duplicates and the cross's stem); the switch "only what a source of this year shows".

- **Street names on a phone in 2026** (6.18): at the Tech Tower, Tech Green and Tech Square
  views no name shows, because each street has one label point and the buildings hide it (names
  never go over buildings, `streetnames.js` `hidden`). Trying a few points along each street
  would bring them back; a renderer choice, for the owner or Fable.

- **Delta Sigma Phi's lot (307, OSM r302113)**: shown from 1955 (the Blue Prints; the 1972 map)
  in today's outline. The second reading of Sigma Chi's pictures (4.7.10b) noticed that this lot
  has no roof on the county's photograph of 2000, and a flat-roofed building in today's outline
  from that of 2003: today's building may be of 2000–2003, and the house of the 1950s another
  one. Look at it as Sigma Chi was looked at (`tools/aerial_crop.py`, 4.7.2b) before changing it.

- **Tech Tower's roof, what is not drawn** (4.16.1).
  - (done 8 December, 4.16.3, from a close photograph and the survey's heights) The top
    stage's gabled dormers and the round turrets beside them.
  - (done 8 December, 4.16.2: the roof is measured plane by plane) The cross gables over the
    end pavilions, and the middle cross roof rising to 25 m behind the tower.
  - The porch's roof (6.2 m).
  - (done 8 December, 4.16.2) The north wing's deck was wider than the flat strip on the
    photographs: the wing is measured plane by plane now.
  - The spire's slate was patterned in 1888 (dark diamonds and bands on the photograph of that
    year). One colour, today's, is drawn in every year.
- **The Shop's tower (1888–1892)**: measured 8 December (4.16.4) on the photograph of 1888
  against Tech Tower's surveyed heights, to about a tenth; the pale shaft without windows was
  a bug (the walls carried the Shop's own height), fixed. Left: its round openings, the small
  gables at the spire's foot, the corbelled corners of the top stage; its place along the line
  of sight (set against the east end of the rebuilt Shop's outline, which no map confirms); a
  second photograph of 1888–1892 from another direction would fix the place.

- **West Campus's walks and car parks before the campus reached them** (found by the source
  switch, 4.25): today's walks and lots inside Ferst Drive's loop take the year of the nearest
  building, a schematic house, and so lie on the ground from 1905–1965. Give them years from the
  photographs and the campus map of 1972 (`WALK_FROM`, `GROUND_FROM`).
- **Two buildings dated by their first mapping though the photographs have them earlier**
  (4.24.1): the parking deck at (−1672, −606), shown from 2014 (on the photograph of 2010), and
  the building at (1072, 1187), shown from 2017 (on that of 2000).
- **Neely's height** (4.21.3): a known height in the 2006 photograph's own frame, or a drawing.

### 11.2 Changelog

Append newest last, one line per change, with the date.

- **2026-11-29**: guide created from `docs/campus-history-playbook.md`, the README, the tools'
  docstrings and code, and the `gatech/` and `shared/` sources as of commit `4cce2b2` (walk slabs
  and surfaces, grass blades, street furniture, clouds, street view with Buzz, the phone-crash
  fix). Section 8.3 left as a placeholder for the owner's write-up of the phone memory budget.
- **2026-11-30**: 4.12 tracing a lost place from an old plan (Techwood and Clark Howell Homes from
  their HABS site plans, with photographs); 5.11 rewritten (raked stands measured by lidar, the
  field's own paint layer); 6.3 the tours and the framing rule; 6.10 directions with steps; 6.11
  the scooter; 6.12 the photo viewer; 8.3 filled in; pitfalls (parts dropped with the table's
  roof, "first record with X", fine paint); test scripts moved into `tests/`.
- **2026-11-30 (later)**: 6.13 phones (the dock measured, the header, less text, the card as a
  sheet, `phone_ui.js`, `tools/stamp.py` against phones keeping old files); 5.8 trunks off the
  streets and trees dated by setting; 5.13 the track and pools by era; pitfalls.
- **2026-11-30 (touch)**: 6.14 map gestures on touch screens (`touchmap.js`, `touch_test.js`),
  with the stale-matrix, gesture-decision and ghost-click pitfalls.
- **2026-11-30 (tour fix)**: tours return to the map from street view, rides and routes; the tour
  card, toolbar and year bar fit at 320 px; `tests/tour_phone.js`; pitfalls.
- **2026-11-30 (tour time)**: tours never run the clock back (6.3, point 6); the page's own
  version check (6.13); `tests/stamp_test.js`.
- **2026-11-30 (ride, photos, cars)**: the ride bar and the walk engine's pace fix (6.11); the
  full-screen gallery (6.12); today's car modelled from a side profile; `ride_test.js`,
  `gallery_test.js`.
- **2026-11-30 (overview)**: the Overview follows the years (6.2b); the stadium tour's seat on the
  seats; phone notes below the views row.
- **2026-11-30 (photos)**: 4.9b historical photographs (sources, rules, review, Wikimedia limits,
  copies on the site).
- **2026-11-30 (inventory)**: 4.13 building inventory against Georgia Tech's 2025 list and map and
  the 2018 lidar; ballparks; pitfalls (machine-traced outlines, shifted orthophotos, raw dumps).
- **2026-11-30 (Fact Books)**: 4.7.3b the Fact Books 2001–2011 date 70 more buildings (editions
  outvoted, annexes left out, disagreements reported).
- **2026-12-01 (GT switch)**: 6.16 Georgia Tech's buildings in gold, the city grey, whose it is
  on every card; pitfalls (labels after build, start views, varyings, tests, agents' hosts).
- **2026-12-01 (people)**: 5.10b walkers by era, moving traffic, game-day crowds.
- **2026-12-01 (Your Tech years)**: 6.15 class year, dorm, share link and picture.
- **2026-12-01 (yearbooks)**: 15 more photographs for 10 buildings from the Blue Print yearbooks
  of 1908–1927 (SMARTech), the school's Bulletin and catalogue and a 1939 PWA book (Internet
  Archive); HathiTrust page images were refused (a Cloudflare challenge).
- **2026-12-01 (Sanborn maps)**: 4.8b the neighbourhoods of 1899 and 1911 from the Sanborn maps
  (749 demolished buildings, 30 old street stretches); undated buildings whole in their year;
  the picking positions copied to size (phone heap back to 199 MB).
- **2026-12-01 (waves)**: 6.17 notes for the years one source fills (2000's first aerial
  photograph, 2014's OpenStreetMap tracing, Home Park, West Hemphill, Sanborn 1911);
  `tests/wave_test.js`; the assessor's site still refuses this build machine (connection reset).
- **2026-12-01 (weather)**: 5.14 weather by age (run-off, damp, stains, roof ponding and algae,
  dusty glass), per-brick colour, brick relief, concrete and siding close up; `BUILD.uWeather`.
- **2026-12-01 (street names)**: 6.18 street names along the streets, with the renamings by year;
  `tests/streets_test.js`. The city's Building Footprints layer (`gis.atlantaga.gov`, layer 10) has a
  `YEARBUILT` field, empty round the campus.
- **2026-12-01 (1972 map)**: 4.7.10 the campus map of 1972 (`gen_map1972.py`): nine Greek houses
  stand from 1972, two more from 2000 (18 of 37 in 1999, was 9); `dump_catalog.mjs` no longer cuts
  a pipe at 64 KB.
- **2026-12-01 (streets, houses, loading)**: no trunk or lamp post in a street (`streetIndex`); old
  houses never inside another building (`oldHousesClear`); 6.19 the loading screen.
- **2026-12-01 (feedback pass)**: 6.20 the year bar a fixed size, the quick and full tours (the
  full one on the main campus, at most three views a stop), street names hidden while the tour
  plays and following the camera every frame, the toolbar order with Street View as a mode, Fly
  without capturing the mouse, Reverse scroll, people in period dress that does not read as
  undertakers, lobed trees in four shapes; open items for the Greek houses of the 1980s and the
  post-1930 yearbooks.
- **2026-12-01 (yearbooks after 1930)**: 4.9c the Blue Prints of 1939–1955 without a copyright
  notice: 16 photographs for 12 buildings (Guggenheim, Cloudman, the President's House, Hightower,
  Old Civil Engineering, Smith, Bradley, Glenn, the Heisman Gymnasium, the Naval Armory, Price
  Gilbert, Towers); the fraternity sections' house addresses noted as the way to date the Greek
  houses.
- **2026-12-01 (routes)**: 5.10c walkers follow the walks through junctions and traffic drives on
  through them (route graphs, routes resampled into a float texture, headings turning through
  corners); vehicles grow in and out at the ends of routes up to 1 km instead of popping at every
  segment end.
- **2026-12-01 (yearbooks 1956–1970)**: 4.9d five photographs from the 1958, 1964, 1966, 1968 and
  1969 Blue Prints (the Coliseum, Van Leer, Howey's first); fraternity houses there are drawings.
- **2026-12-01 (first-visit review)**: 6.21 phone sheets close when the visitor turns elsewhere,
  the tour menu above the year bar, the stadium bowl only from 1913 (the 1885 "shadow"), the
  opening note, search without citations, a closer overview, plainer source notes, street names
  off the header, shaders compiled before "Ready".
- **2026-12-01 (review follow-ups)**: 6.22 today's street names not written before 1950 unless
  the 1911 Sanborn sheets write them; "Labels" on the labels switch.
- **2026-12-02**: 6.22 the toolbar fits 861–1239 px (time of day under More, icons below
  1020 px); `tests/toolbar_test.js`.
- **2026-12-02 (1972 map)**: 4.7.10 two houses of the 1972 map gone by 2000 (`LOST72`: the
  Delta Upsilon and Kappa Alpha lots), checked on the 2000 photograph.
- **2026-12-02 (yearbooks 1971–1977)**: 4.9e the Boggs Building's first photograph (1971 Blue
  Print); 1973 and 1975–1977 print a copyright notice; the Electronics Research building (1965)
  is photographed in 1974 but missing from the catalogue; ΦΚΣ's "Old House 1948-1971".
- **2026-12-02 (Alumnus magazine)**: 4.9f five photographs from the Georgia Tech Alumnus of
  1944–1959 (Daniel Laboratory, Rich Computer Center twice, Cherry Emerson, Skiles).
- **2026-12-02 (photos from everywhere)**: 4.9g Commons and Openverse tools, the archives' photographs
  before 1906, the Atlanta History Center, the LoC 1909 panorama, the Technique; cards merge all
  sources; the Shop of 1888 and Crosland Tower get their first photographs.
- **2026-12-02 (Yearbook)**: 6.23 a yearbook for every year (year-bar button, Y): Blue Print
  photographs cut out automatically, Technique front pages, Alumnus covers, archive photographs,
  the building photographs, by tab.
- **2026-12-02 (Georgia Tech only)**: the other spots (Giza, the Colosseum, the Eiffel Tower,
  Petra) deleted; the root `index.html` redirects to `gatech/`. The five textures `main.js` took
  from `../colosseum/textures/` now live in `gatech/textures/` (that brick as `oldbrick_*`);
  `gen_textures.py` and `gen_terrain.py` make only Georgia Tech's; 4.1 and 10.1 updated.
- **2026-12-02**: 6.23.7 the Yearbook rebuild: campus-only card photographs, every picture reviewed
  by eye (`tools/yb_review.py`, `yearbook/findings/`), variety caps and row-by-row dealing, reviewed
  captions, two or three sourced highlights a year, 1946-1977 filled from the Blue Print and the
  Alumnus, `tools/data/yearbook_all.json`, the book-with-ribbon icon.
- **2026-12-02**: 6.23.8 Grant Field's card: the stadium and the game (`stadium.json`, a switch
  between photograph sets on any card).
- **2026-12-02**: 6.24 the navigation cleanup (menu drawer, slimmer toolbar, Buzz the one street
  view, building clicks fly there, quieter card, street names never over buildings, GT off at load).
- **2026-12-02**: 6.23.9 1978 to today from openly licensed photographs (Commons), every one
  reviewed; handoff E brought up to date.
- **2026-12-02**: 10.2 the photograph viewer loads only the slides near the one in view and
  retries a failed load (a broken Yearbook picture in 1945).
- **2026-12-02**: 6.25 the Yearbook rebuilt: the shelf of years, index tabs, story and grid, the
  map following both ways; `tests/yearbook_test.js`.
- **2026-12-03**: 4.14 the accuracy plan's pilot at Grant Field: the evidence bank
  (`evidence/grant-field/`), `gen_rectify.py`, `photofit.py`, `tests/photo_match.js`; the stadium as
  dated pieces from the pictures of each era (`stadium.js`, `data/stadium.js`): the bleachers of
  1911, the first stand, the horseshoe with its arcade and track, the west stand of 1947, the decks;
  the gymnasium, pool, armory and Athletic Association Building traced on the 1949 photograph;
  Fowler Street, Techwood Drive from 1922, plazas from 2003; the blueprint draws what stood as
  standing, with the stands and the track; black specks on roofs fixed. The North Avenue front
  of 1925 (stucco wall of eleven gateways between two towers); pieces of other years are built
  when first shown (the phone's memory as before).
- **2026-12-03**: 4.14.1 the first buildings corrected from the registered sheets: Knowles as the
  Sanborn maps draw it (1897, with the dining hall and bath rooms by 1911), Emerson 1925 (the two
  wooden dormitories of 1911 are back on its ground until then), the buildings on Fowler Street
  north of it from the 1949 photograph, the pool's annex, and the Edge Athletic Center (1982),
  which had no record at all; `TRACED`, `parts`, `overPlan`.
- **2026-12-03** (later): the Hill and the blocks east and north of Grant Field against their
  registered sheets (`evidence/hill/rectified`, `evidence/east-dorms/rectified`): 22 Sanborn houses
  that were car park or lawn by 1949 end there (`SB_GONE`); the Shop and Hightower on their own
  outlines; six campus buildings and sixteen houses of the 1949 photograph added; the New Shop
  Building and the blacksmith shop named (4.14.2). `dump_catalog.mjs --page`, `sheet_crop.py --ids`.
  The facade-record mechanism (4.15: arched window heads, bay width and window proportions per
  building), without records yet.
- **2026-12-03** (later still): Techwood Drive and Brittain Drive north of Third Street from
  1936 (`STREET_FROM`: vacant on the Sanborn map of 1911, built up on an oblique photograph of
  1934–36). A street held back by `STREET_FROM` now holds back its own pavements
  (`footway=sidewalk`, which were always shown), the walks inside its box and their paving in the
  ground map: before, pale strips marked the line of a street not yet opened.
- **2026-12-03** (facades): 4.15.1 the first 22 facade records from the photographs, the record's
  new fields, `tools/facade_sheet.py` and `tools/photo_measure.py`; `docs/playbook.md`, the method as
  a checklist with the outstanding work sorted by model.
- **2026-12-03** (roofs): 4.16 pitched roofs on fifteen old buildings, measured on the lidar
  survey of 2018 where a photograph shows the roof pitched: `tools/gen_roofs.py` (a hipped roof
  over any outline, gable ends, a deck; eaves and pitch fitted to the survey), `pitched.json`,
  `skelRoof()` in `buildings.js`, a Roof line on the card; sheets in `evidence/roofs/`.
- **2026-12-03** (parts): 4.17 buildings that went up in parts: `stages` on a history entry cuts
  today's outline and roofs into units with their own years (`applyStages`, `clipBox`); units
  hand over to the whole building without a demolition (`swap`, `show` in the shader). The Coon
  Building's front and west wing from 1911, Hinman's laboratory (1939) and the Calculator
  building (1947) apart until the connector of 1951.
- **2026-12-03** (paving): 4.18 paving and streets that are gone: `OLD_GROUND` (a traced ring
  with years, drawn in the road mesh; today's walks, trees and lamps wait; cars parked along
  traced rows), old streets with a first year and as walks, `STREET_FIX` for a boxed stretch.
  The Hill in 1949: the car park of 250 cars (to 1958), the road across today's Tech Green
  (to 2000 and 2011), Cherry Street north of Fourth (to 1952), the oval walk; Plum Street
  north of Third ends in 1949; three more Sanborn sheds end in 1949.

- **2026-12-03 (sheet 57)**: 4.19 Sanborn sheet 57 fitted on the centre lines of three streets
  (`lines`, `fit_lines`): 96 buildings west of Plum Street (the Randall Brothers yard named from
  the sheet), five old streets with ends from the USGS maps; Sanborn numbers kept from run to
  run; `not_today`; Plum Street and Hemphill Avenue corrected on sheet 58; `STREET_FROM` by
  name (Tech Parkway and Ferst Drive from 1973) with their pavements; several `STREET_FIX` per
  street; demolished neighbours' houses no longer date today's walks and drives; the ground
  under a drive waits with it. `evidence/west-hemphill/`. Pitfalls and open items added.
- **2026-12-03 (streets by the USGS maps)**: 4.20 `gen_streets.py` reads the four USGS editions
  along every street of today's map: 56 stretches on no edition (4.2 km) wait for the first
  dated building beside them after 1983, four stretches first drawn on the revision of 1983
  wait for it (each such reading confirmed on the sheet: `REVIEW`); Ferst Drive's south-west
  corner and north-east curve dated by eye (1973); the "West Campus streets from 1966" rule
  removed (the map of 1954 draws most of them). `streets.json`, `mapLate` in `main.js`,
  `from.late` in `ground.js`. Four pitfalls.
- **2026-12-03 (the audit begun; the county photographs' squash found)**: 4.21 `evidenceOf` in
  `catalog.js`, `dump_catalog.mjs --audit`, `gen_audit.py` and `tools/data/audit_report.md`; the
  unnamed USGS shapes checked on the maps and photographs (findings in `CHECKED`, not acted on
  yet). `gen_aerial.py fetch` asks the county's server for pictures of the rectangle's own shape
  (10.2); the data it made before are not re-run yet (11.1).
- **2026-12-03 (the county's photographs re-read)**: `gen_aerial.py` `fetch`, `analyse`, `decide`
  and `roofs` re-run on unsquashed tiles (10.2, 4.7.2): `aerial.json` 3,393 dated (was 3,235),
  2,421 standing by 2000 (was 2,287), 111 extra outlines (was 127); `roofs.json` 6,759 colours.
  The three bad "standing by 2000" claims of the spot check are gone. Audit report refreshed.
  Tests: tour, phone, waves (2000: 2,077 buildings) pass; phone heap 200.0 MB exact, 212 rounded.
- **2026-12-03 (two tests mended)**: `yearbook_lb_test.js` opens the viewer from the Story view's
  full-screen button (the grid of `.yk-item` is gone); `streets_test.js` asked for a view
  `techtower` that never existed: desktop now names the shell's default view, the phone West
  Campus (open item: no names on a phone round Tech Tower in 2026). Both pass.
- **2026-12-03 (the Fact Book disagreements read)**: each of the report's disagreements has a
  reading (`READING` in `gen_factbook.py`, the report's last column). The Campus Recreation
  Center goes up in stages from the county's photographs (4.17): 1996 for the natatorium and
  the block east of it, whole from 2005; three structures on the wings' ground traced on the
  photograph of 2000 and shown 2000 to 2002 or 2004. Rich/Hinman 51 is a numbering clash,
  McCamish's 1957 is the Coliseum (modelled), Emerson was settled before, Daniel's addition is
  not a separate outline; Bill Moore, Nelson-Shell and Heffernan keep their sourced years (no
  third source).
- **2026-12-03 (Sanborn ends from the photograph of 1949)**: the 92 Sanborn shapes with no
  recorded end inside the registered 1949 mosaics looked at one by one (4.14.2): 19 end by 1949
  (`SB_GONE`), 7 stand until 1949 (`SB_SEEN`, new, read in `catalog.js`); the rest left. The
  360 others shown to 1954 are outside the registered mosaics.
- **2026-12-03 (unclear streets read by eye)**: 80 runs of unclear street pieces looked at on
  the four USGS editions (4.20): 22 dated in `HAND` (1968 or 1983), 6 on no edition;
  `gen_streets.py` takes a `HAND` stretch as reviewed. `streets.json`: 23 dated stretches (was
  4), 64 on none (was 56).
- **2026-12-03 (facades: the modern group and second readings)**: findings only, in
  `evidence/facades/group-c.md` (4.15.2): no modern building's local picture holds a `fac`
  record; the library's front settled as the west one but left out (two storeys in 1955).
- **2026-12-03 (Sanborn sheets 65, 66, 73, 74)**: fetched into the cache, not fitted: the old
  grid inside Ferst Drive's loop is gone and each sheet keeps at most a corner of one street
  that still runs on its line, too little for the `lines` fit of 4.19. The way on is in
  `evidence/west-hemphill/rectified/README.md`.
- **2026-12-03 (Greek houses from the Blue Prints' text)**: the text layer of the Blue Prints
  1950–1994 searched (4.9h; `evidence/greek-row/chronology.md`). Sigma Nu shown from 1951 (was
  1954), Delta Sigma Phi 1955, Kappa Sigma 1960, Sigma Phi Epsilon 1967 (were 1972), Phi Kappa Tau
  built 1967–68 (was 1972); Theta Chi's old courtyard house with its pool traced from the
  photograph of 2000 (`LOST72` `thetachi`, 1957–2002; today's house keeps 2003). By eye on the
  county's photographs: Chi Psi, Delta Upsilon, Pi Kappa Phi, Phi Kappa Theta from 2000, Phi Mu
  from 2005 (were 2009, 2002). Alpha Sigma Phi's house labelled ΑΣΦ (OpenStreetMap gives it ΑΓΔ).
- **2026-12-04 (Sigma Chi's two houses)**: today's house (324) shown from 2000 on the county's
  photograph (was 1954 from the USGS maps, which draw the house before it: `noMap`, new, 4.7.10b);
  the chapter's house of 1952 traced from the 1972 map (`LOST72` `sigmachi`, 1952–2000, flat roofs
  and brick from the Blue Print's photograph of 1953). `tools/aerial_crop.py` (new, 4.7.2b): the
  county's photographs of one lot at full resolution in the frame, with the USGS editions.
- **2026-12-04 (Sigma Chi, the second reading)**: a second reading of the same pictures agreed
  (4.7.10b); the county's photograph of 2003 lies 6.5–7 m west on that block (4.7.2b, playbook
  pitfall 41); Delta Sigma Phi's lot (307) opened as a question (11.1).
- **2026-12-04 (the Yearbook made simple)**: over the whole screen, the year at the top, one
  picture as big as the screen allows with ‹ ›, a grid behind one button, the caption and the
  credit; ×, Esc or a tap on the dark closes it (6.25b; the shelf, tabs, notes, end card and
  slideshow of 6.25 removed). The map draws five times a second while covered.
- **2026-12-04 (Tech Tower's roof and tower)**: the owner's report "Tech Tower's roof looks off"
  (4.16.1). The roofs are fitted to the survey: the north wing gabled with a deck, the main block
  hipped with eaves at 16.2 m. `gen_roofs.py` gains `skip` and `fit: 'profile'`, and a bug is
  fixed: every unit's ring had been written as the last unit's piece, so ten buildings' rings
  change. The slate is grey (727369, from the photographs of 2010–2020; that of 2022 has the roof
  in shadow). The tower is measured on the survey: a 6.6 m shaft to 26 m on the outline's front
  projection, and an 11.4 m grey-green spire to 37.4 m (was OpenStreetMap's part, 2 m north, with
  its tip at 43 m). It has 7 storeys, as the Sanborn sheet of 1899 marks it. The TECH signs stand
  on its cornice. In the renderer, a pyramid is roof however steep, and a host of zone parts has
  no ledge. The Shop's card (1888) no longer calls its tower the Academic Building's twin (the
  photograph of 1888 shows another design). Phone heap 200.2 MB (was 200.4).
- **2026-12-04 (the unsure 1949 houses, Opus task 2)**: the low-confidence roofs east of the
  campus re-read on the prints at 0.1 m, twice each (4.14.3; `tools/crop49.py`, new). Kept: four
  houses and a low building at the north end of Brittain Drive and two garages on the rear drive
  (`HOUSES49`, which takes `{what, lv, more}` now); dropped: a bright yard; the rest written down
  in `evidence/east-dorms/rectified/differences.md`. The outlines of 3 December take in each
  roof's shadow (1.5–6 m on the north side): the sixteen already in the model wait for a second
  reading (playbook pitfall 49).
- **2026-12-04 (Tech Tower, the second reading)**: it agrees on the tower (the shaft 6.3 × 6.4 m
  on the survey, with the outline's 0.8 m offset; the cornice at 26.1 m; the spire's slope 3.5).
  Written down, the model left as it is: the apex about 38.3 m (37.6–38.9) against the highest
  return's 37.4, and the main block's edge returns at 17.2–17.5 m against the fitted eaves of
  16.2 (4.16.1). The top stage has a dormer between two round turrets on each face, and no
  corner pinnacles (the descriptions corrected).
- **2026-12-04 (the sixteen 1949 houses, second reading)**: twelve of the sixteen roofs north of
  Third Street corrected where both readings agree (4.14.4): north edges out of their shadows,
  1.2–5 m; on Brittain Drive s2 3–4.5 m south and s3's north edge 3.2–3.7 m (no more overlap
  of `h49-br-s3` and `-s4`).
  Four as traced, both readings written in the trace. The sun of 1 March 1949 was near due south
  (not south-east), 48.5° high.
- **2026-12-04 (streets on no USGS edition)**: the 64 stretches on none of the four editions
  looked at on the county's aerial photographs of 2000-2022 (4.20.1): 58 shown from the first
  photograph that has them ("by 2000" for 23; two on today's map only), each in `HAND` with the
  photographs named; a `HAND` year after the last edition dates only a stretch on no edition.
  The 33 whose year moved by more than a decade were read a second time: 26 agree; the seven
  read differently are left as they were, both readings in 4.20.1.
- **2026-12-04 (the lawn south of Tech Tower)**: the owner's report of "an enormous cross in front
  of Tech Tower and the Swann Building in the early 1900s" (4.18.2). Today's walks on the lawn are
  dated by the pictures (`WALK_FROM`, new): an open lawn until 1949 (the map of 1908 has no walk
  across it); the two diagonals, the east walk and the corner paving from the aerial photograph
  of 1949, crossing plainly until 2000; the ring and the short walks of the south-east quarter
  from the county's photograph of 2000; a second walk down the east side and the steps to Fowler
  Street on today's map only. Read twice; the readings differed on the east side, where one walk
  of 1949 had been taken for two of today's, and on the ring's size (left as today's map).
- **2026-12-04 (the way back to the map on a phone)**: the owner found the navigation "sticky"
  on a phone and the card's × the only way out (6.26). A tap on a building or a name opens its
  card and no longer flies the map round to it (the picture lifts above the card; the map slides
  only when that is not enough); a tap waits 280 ms for a second (two zoom in), a tap on open
  ground puts the card away; the card opens short on a phone (the name, two lines, the actions,
  how many photographs), whole when pulled up or tapped, back to short and away when pulled
  down; the phone's Back closes the last thing opened, with one entry of the page's in the
  history (`shared/app/back.js`); a drag or a pinch that starts on a name moves the map; the
  page itself no longer scrolls, zooms or bounces under a finger. Test: `tests/touch_nav.js`.
- **2026-12-04 (the Yearbook as a photo library)**: the owner asked for it to work like Google
  Photos or Apple Photos, with a quick way across the years (6.27). One grid of every year's
  pictures; a pinch (ctrl with the wheel, + / −) for 1 to 8 a row, the picture between the
  fingers kept in its row; the bar at the right edge across all the years in one drag; the year
  at the top opens every year at once; Map at the foot, ×, Esc and Back to go back. The empty
  years from 1978 say why (the Blue Print prints a copyright notice from 1978) and link the
  Library's scans of the Blue Print and the *Technique* (6.23.10).
- **2026-12-04 (1996 in the Yearbook)**: the search of Wikimedia Commons for 1982 and 1987-2003
  (6.23.11): nothing openly licensed for those years but 1996; thirteen photographs of the 1996
  Olympics and Paralympics on campus added (the Aquatic Center, the athletes' village, the
  Coliseum's boxing), each checked enlarged and on its file page. 1996 has 16 pictures.
- **2026-12-04 (the Hill's smaller paving of 1949, Opus task 3)**: the walks, drives and aprons
  west of the 1949 car park, the paving west of the old road, Cherry Street north of Third
  Street and Fourth Street's 1949 line read twice (4.18.1). One walk agreed and is drawn
  (`OLD_STREETS`, 1949 until 1959); the rest were read differently and are left as they were,
  both readings in the Hill's `differences.md`.
- **2026-12-04 (cars, lamps and trees close up)**: at the owner's request, "better and more
  realistic", "more textured" (5.15): a car's parts as surfaces (`carSurfaces`), the 1920s–40s
  and 1950s–70s cars remodelled, alloy wheels on today's, the lamps' glow and pools of light at
  dusk, the leaf cards from an atlas of broadleaf and pine sprays (4.11.1; textures stamped),
  darker bark, limbs that bend, and the green band along the streets where they meet a car park
  (the ground shader's `max()`). Each year now draws only its own era's cars and lamp posts
  (`userData.era`, `onYear`): the new models cost fewer triangles a frame than the old did with
  all four eras drawn. Five pitfalls in 10.2.
- **2026-12-04 (Yearbook corrections)**: 6.23.12. The 1974 Blue Print prints a copyright notice
  over a photograph on its contents page. Its 27 cut-outs are out, and `notice_volume()` stops an
  old cache from bringing a notice volume back. The 1920 picture is now captioned as Lyman Hall
  (it was the Carnegie Library). The 1928 one is the start of the cross-country race (it was a
  shirt-tail parade). The 1929 drawing is the Rose Bowl Memorial Stadium (it was Grant Field).
  Two pictures are dropped: the 1925 photograph reprinted in 1927, and an Atlanta Constitution
  photograph of 1944. Grant Field's card has 77 pictures of the stadium and 104 of the game.
  1956–1972 were looked at by eye for a notice; 1933–1955 by their text only. A correction line
  was added to 4.9e.
- **2026-12-04 (the sideways Yearbook pictures)**: 6.23.13. Fourteen cut-outs of 1924–1927 were
  printed sideways and are now turned upright. The two of 1922 were upright already. Each turn was
  chosen by looking at the picture. `gen_yearbook.py` has a `TURN` table, applied when a picture
  is cut, and a `turn` stage for the files already cut (run it twice and nothing changes). Five
  captions now give the printed words: the 1924 drawing is the new Chemistry Building, and the
  1926 "lacrosse snapshots" are the Relay Carnival on Grant Field. The 1926 teams are the
  basketball team and eight baseball players, and the Techwood Drive drawing gets its architects.
- **2026-12-04 (Grant Field's leftovers, Opus task 5)**: 4.14.5. Two readings of the 1949
  photograph agree on three things:
  - The "small building by the pool" is paving: nothing is drawn, and the accuracy plan's
    missing list no longer names it.
  - The Fowler Street group's north wall is at z −99.7, not −106: the band north of it was its
    shadow, and the hull moved.
  - Knowles stays on the Sanborn outline: after the photograph's own offset, the walls it shows
    fall within 0.1–2.7 m of it.

  The 1949 sun was at azimuth 182° ± 2°. On these sheets roofs lean east of their walls by
  0.7–3.7 m, so read east and west edges from the shadows' ends. Both readings are in the
  Grant Field trace (`reread`).
- **2026-12-04 (the map shapes acted on, Opus task 8)**: 4.21.1. `MAP_AUDIT` in `history.js`
  acts on the audit's findings for the USGS shapes, each read twice on the maps and the county's
  photographs, and `catalog.js` reads it in the loop over `mapLost`:
  - `t16` and `t17` are not drawn: they are North Avenue Presbyterian Church, already drawn.
  - `t18` loses the staff of the map's cross.
  - `t20` is split at the south wall of its north block: the rest to 2003 (gone by 2005), the
    block (`map-t20-n`) to 2006 (gone by 2007).
  - `t23` and `t25` stand to 2008 (gone by 2010); `t24` is gone by 2000.

  The cards name the photographs. `CHECKED` says "ACTED ON". Three outlines that fit their roofs
  badly (`t20`, `t23`, `t25`) are written down and left.
- **2026-12-04 (the Neely reactor, Opus task 9)**: 4.21.2. Read twice.
  - `lost-neely` is now the reactor's dome: a circle 25.4 m across fitted on the photograph of
    2000, 1963 (Fact Books, building 87), standing until 2006, gone by 2007.
  - `map-t22` (the dome) is not drawn. `map-t21`, the block north of it, stands until 2012, gone
    by 2015, and its card says it was part of the centre (`MAP_AUDIT` `what`).
  - The USGS shape at (−345, −661), drawn as Neely until now, is `lost-elecres`, the Electronics
    Research Building: 1965 (Fact Books, building 79), placed "just south of the Frank H. Neely
    Nuclear Research Center" by the Alumnus of November/December 1964. It stands until 2006, gone
    by 2007, outlined from its roof on the photograph of 2000.
  - The Marcus Nanotechnology Building's card names it.
- **2026-12-04 (yearbook link)**: 6.27.1 a link to a year in the Yearbook (`?yearbook=1950`), the
  address bar following the year, a share button in its head; 9 checks in `yearbook_test.js`.
- **2026-12-05 (photographs, Opus task 7, part)**: 4.9g.1 the first full Commons run (633
  photographs); inside a footprint needs the name too; `commons_reject.txt` and
  `commons_reviewed.txt` (only files looked at are kept): 68 photographs for 18 buildings, 876
  candidate files still to look at (Wikimedia's image host refused the thumbnails). Openverse re-run, not
  adopted (its 23 changes could not be looked at). Tech Tower's attic row settled on a photograph
  of 2010 (`evidence/facades/group-c.md`); Towers Hall still has one picture.
- **2026-12-05 (Russ Chandler Stadium)**: 4.22 the baseball stadium from the county's photographs of
  2000–2022 and the 2018 survey: three layouts of the field (2000, 2003, 2006 on: the diamond re-laid
  in 2002), the walls, the seating rakes, the halls (the third-base hall to 2020, the blocks of 2021),
  eight light towers from 2003; seat tone 4 (navy chairs); `evidence/russ-chandler/`.
- **2026-12-05 (things that are not buildings)**: 4.23 and `docs/mapping-findings.md` (the faults, the
  method for any place, a checklist, the sweep): 88 of the survey's 160 tallest, thinnest "trees" are
  masts, roof plant and the like on the photograph of 2018, dropped (`NOT_TREES`, `data/canopy.js`;
  `tools/data/canopy_review.md`), and crowns at the ballpark's light towers; Roe Stamps Field no
  longer a red track (`AREA_FIX`, `gen_osm.py`).
- **2026-12-05 (Opus task 11, first part)**: 4.23.1 Griffin Track from 1985.5 (`AREA_FROM`, new: a
  track or pool with a recorded year, read whole at its edge); Grant Field's lights after 2003
  from the survey and the photographs (west gantries to today, east racks on the decks' rear top,
  four corner poles from 2005; `pole` style, `bank` size); `evidence/griffin-track/`,
  `evidence/grant-field/rectified/lights-2003.md`.
- **2026-12-05 (Opus task 11, second part)**: 4.23.2 Mewborn Field from the photographs and the
  survey (home plate, walls, grass, all-dirt infield, the 2.4 m fence, six light poles measured by
  their shadows from 2010; `turf`, `skinned`, `aim`, `level` in `BALLPARKS`); the dugouts 2.1 m,
  not 9; `air` in `BY_ID`; `evidence/mewborn/`.
- **2026-12-05 (Opus task 11, last parts)**: 4.23.3 the 107 lone survey crowns of 16–24 m (19 not
  trees, `NOT_TREES`); 4.23.4 the 38 pools of 150 m² or more on every photograph (30 dated by
  `AREA_FROM` from their first photograph, 3 from today, 5 keep the rule; no rim before a pool's
  year; `AREA_FROM` years rounded up); 1280 West from 2000 (`air`); `tools/data/pools_review.md`.
- **2026-12-07 (the navigation and look review)**: 6.28: the frame-rate governor, the tour's × and
  Esc, `typing(e)`, Esc one layer at a time, a click framing its building, chips that go out,
  Places collapsed with search ready, Home and zoom buttons, the hover name, panels above the year
  bar, the night light, the year in the address and in Share, the milestone dots. Heap 202.0 MB.
- **2026-12-07 (the review's second list)**: 6.29: a view's place keeps its label, Grant Field's
  floodlight on game nights, the Yearbook's counter by year, counts labelled, the walk's bar, where
  a press of Buzz lands, `was` (names of their years), `sources.html`, 12 px floor, `modulepreload`
  from `stamp.py`. `gallery_test.js` brought up to the short card and the credit links. Heap 202.1 MB.
- **2026-12-07 (Fable: domes and a gable)**: 4.21.3: no rooftop plant on domes; `domeRise`,
  `wall`, `domeC` for `LOST` and `TRACED` records (Neely low-domed and white, the air dome of 2000
  all dome); the `reactor` branch removed; `ridge: 'across'` (`h49-br-n4`'s gable faces north).
- **2026-12-07 (Fable: ground things)**: 4.24: `grounds.js` (a record for each track, pool, pitch,
  court and ball-field layout, with how its year is known), a card on a click, the audit's new
  section (`dump_catalog.mjs --grounds`, `gen_audit.py`'s third argument), `tests/ground_test.js`.
- **2026-12-07 (Fable: the phone card's lift)**: 6.30: `ui.bottomLift()`, half the card's own
  height; `revealPoint`'s band from the view chips' foot.
- **2026-12-07 (Fable: the tracks by rule; the source switch)**: 4.24.1: the nine track areas a
  rule dated are in `AREA_FROM` from the photographs (2012, 2000, 2020, 2000). 4.25: the switch
  "Only what a source of each year shows" (`setSourceOnly`, `applyLife`, `uSource`, `shown`,
  `?source=1`), `tests/source_test.js`. Found by it: West Campus's walks and car parks in 1950.
- **2026-12-08**: 4.14.6 Sanborn sheet 49 re-registered on four street centre lines (its second
  control point, Lovejoy Street, had moved 13.6 m): 158 houses moved up to 16 m and kept their
  numbers (`refit`, `M_was` in `gen_sanborn.py`); a house between the two housing projects ends
  with the later one; Williams Street of 1911 and six houses in the street of 1949 end at the
  photograph (`STREET_FIX`, `SB_GONE`); sheet 48's second Fowler Street dropped.
- **2026-12-08** (later): 4.14.7 the fit of 4.14.6 was wrong from east to west (the sheet has
  two scales, 6% apart): an affine fit with Williams Street read on the 1949 photograph; the
  houses then lie on its roofs (eight in `SB_SEEN`, three in `SB_GONE`); the Williams Street
  entries of 4.14.6 withdrawn; today's buildings on the housing projects' ground no longer
  "stood by 1911" (ten), their 1911 houses drawn instead.
- **2026-12-08** (evening): 4.12.1 Techwood Homes re-placed from the 1949 photograph (the plan
  had been 10–11 m too far east on its street crossings): `FIT` in `gen_techwood.py`, fitted on
  the west and south roof edges of fifteen buildings; Sanborn ends recomputed.
- **2026-12-08** (night): 4.12.1 Clark Howell Homes re-placed from the 1949 photograph the same
  way (`FIT` in `gen_clarkhowell.py`; the plan had been 6% too wide on its street crossings);
  Sanborn ends recomputed.
- **2026-12-08**: 4.16.2 roofs measured plane by plane (`tools/roof_planes.py`, `fit: 'planes'`):
  Tech Tower's main block (23 planes: the middle roof, the pavilions' gables, three decks) and
  north wing, Lyman Hall's pediment, Harris Hall's main range, parts of Old Civil Engineering,
  Brown, Smith, Harrison and Cloudman. Tech Tower's eaves settled at 14.8 m.
- **2026-12-08**: 4.16.3 Tech Tower's top stage: on each face a gabled dormer between two
  round turrets and a parapet to the corners, read on a close photograph, heights from the
  survey; the signs stand in front of the turrets.
- **2026-12-08**: 4.16.4 the Shop's tower of 1888 measured on the photograph of 1888 against
  Tech Tower's (5.8 m square, walls 29 m, tip 36.4 m, at the Shop's east end); it is brick
  with windows now, not a pale shaft.
- **2026-12-08**: 4.16.5 the Alumni and Faculty House's outline moved 2.6 m east onto the roof
  the lidar survey measures (`OUTLINE_MOVE`, an Outline line on the card), and its roof fitted:
  a hip over the main block, a hipped deck over the south wing.
- **2026-12-08**: 4.14.8 the students' campus map of 1908 registered (1 m on four buildings,
  5 m out on two others: names and standing, not shapes); the frame dormitories E and F, the
  janitor's residence and the President's house named from it, three of them standing by 1908
  (`SB_NAMED` `by`).
- **2026-12-08**: 4.26 The Varsity's V sign and open drive-in canopy from the lidar survey and a
  Commons photograph, cream walls; every roof-without-walls on the map (74 records) drawn as an
  open slab on placed corner posts instead of a shed.
- **2026-12-08**: 4.16.6 a scan of the lidar survey for sloping roofs drawn flat: eleven more
  campus buildings roofed as measured (the Coon and Emerson Buildings, the North Avenue and
  Center Street Apartments, O'Keefe Gymnasium and others); Howell Hall and Brittain Dining Hall
  still want cuts.
- **2026-12-08**: 4.27 the Downtown Connector's banks and the North Avenue, Fifth Street and
  10th Street bridges from the lidar survey (`gen_cut.py`: the streets crossed the freeway at
  grade), the ground before the freeway, traffic signals and stop signs from OpenStreetMap
  (`gen_signals.py`), streets' own surfaces.
- **2026-12-08**: 4.28 Bank of America Plaza measured on the lidar survey: its plan with corner
  steps ending at three heights, the roof, an eight-sided crown on the tower's own axes (it was
  four-sided and 45 degrees off) and the obelisk.
- **2026-12-08**: 4.27.1 Fifth Street's bridge redone: the park deck of 2007 as a bridge with its
  lawn on top and the freeway through the tunnel under it, the narrower bridge before it (placed),
  the centre wall pier; the cut's grid at 2 m; ways along a retaining wall laid level; 10th
  Street's road back on its deck.
- **2026-12-09**: 5.16 traffic in lanes, several to a route, the freeway one way, by year and hour (rush hour at a quarter past five), lights after dusk; the lidar ground's 10 cm steps smoothed at load (the wavy roads). `docs/improvement-survey.md` (8 December) corrected: game day and dated road markings existed.
- **2026-12-09**: 5.17 people: rounder figures with knees and elbows, pairs standing, people on the benches, riders on bicycles; one style drawn a frame; route textures uploaded at once.
- **2026-12-09**: 5.18 flat roofs lose the cloud-like ponding; lit rooms by the kind of building and the hour (`uLate`), whole floors dark, towers thin out after midnight.
- **2026-12-09**: 5.19 the eye kept out of walls: stacked parts no longer walked into (`groundedAt`), 0.6 m from walls on foot, walks begin on open ground facing it, the orbit camera over the ridge and back from walls.
- **2026-12-09**: 5.20 the canopy beyond the mapped area darker and uneven at neighbourhood scale (it read as a lawn over bare hills).
- **2026-12-09**: 5.21 street vehicles wait at the mapped signals and queue behind one another (worked out in the shader; `tests/signal_queue.js`).
- **2026-12-09**: 5.22 the saw-edged streets beside the Connector in the years before it (the lift reckoned from the wrong height), streets level kerb to kerb and limited in grade; 5.23 stars after dark, by rule.
- **2026-12-09**: 5.24 Techwood Drive no longer dives to Grant Field's level (streets beside a levelled pad keep their ground, `keepStreets`); a smoothed bed for streets in the lidar ground (`bedRoads`); the cut grid eased at its rim.
- **2026-12-09**: the Ramblin' Wreck drives a round of the old campus from 1974, an Easter egg with a card (5.25; `wreck.js`, `evidence/ramblin-wreck/`). Phone heap 206.0 MB.
- **2026-12-09**: buses (1972), lorries on the Connector, vans (1985) and taller cars (2000) among the traffic (5.26; `KINDS`). Phone heap 206.7 MB.
- **2026-12-09**: grass clumps finer and varied (5.27).
- **2026-12-09**: people no longer vanish at 1946 and 1970: a style takes over the number of the styles it follows (5.28).
- **2026-12-09**: Grant Field's stands down to the ground, no walkers under them, the crowd as seated figures, the rebuilt stands from 2002 and the tour's text by the chronology; Ride the Ramblin' Wreck in the Tour menu (5.29).
- **2026-12-09**: the Wreck's ride: a choice of three rounds and six places, a higher seat and a view that tips with the road (5.30).
- **2026-12-09**: Grant Field's stands of 1911 on the ground of 1911 (they were under the hillside); the stadium tour's second stop runs to 1915 (5.31).
- **2026-12-09**: Request pickup: the corner button is the Wreck, a press calls it to the kerb and it asks where to; the year bar and Get out on the ride (5.32).
- **2026-12-10**: signal lamps change with the lights the traffic obeys; vehicles brake and pull away (the place a mean over 3.2 s), brake lights, stop signs obeyed (5.33).
- **2026-12-10**: the land round the map from the elevation tiles as a ring to the horizon (`gen_far.py`, `data/far.png`; the old skirt was wound face down), trees by rule for 500 m past the rim, the haze's colour fitted to the sky as drawn (5.34). Phone heap 207.5 MB.
- **2026-12-11**: frame times measured on the device: `?fps=1`, `?bench` (six fixed views, a table to copy), `tests/perf_frame.js`; the first figures, 18 million triangles a frame on a phone and 26 on a desktop in every view (8.4). The plan they serve: `docs/rendering-plan.md`.
- **2026-12-11**: the owner's phone part by part (8.4: shadows 21 ms of 83, trees 19, parked
  cars 9, pixels 6; the phone warmed up, so `?bench=parts` now times the whole frame before each
  part); 8.5 detail by distance: trees, parked cars and lamp posts in 200 m cells made when first
  wanted (`cells.js`), far trees as three cards with the tree's own picture, far cars in 48 to 96
  triangles, far lamp posts not drawn: 18.1 to 8.1 million triangles a frame as a phone, heap
  212.5 MB.
- **2026-12-11**: 8.6 the near view, first step: streets grey as asphalt in service (they were
  new tar, near black), wheel tracks; shade no longer black (sky light 0.46 to 0.8, bounce 0.55
  to 0.75, S-curve 0.18 to 0.08); bark a little lighter.
- **2026-12-11**: 6.31 Show me around: a tutorial of 13 stops on a first visit and from the menu (`tutorial.js`).
- **2026-12-11**: a ? button under the zoom buttons opens the tutorial at any moment (6.31).
- **2026-12-11**: a first visit is shown round over today's campus, not the empty hillside of 1885; the years play from 1885 when the tutorial closes (6.31).
- **2026-12-12**: a phone, simpler (6.32): the year's slider on a row of its own with a thumb for a finger, no + − or house, the tutorial eight stops for thirteen, no tips on the first visit.
- **2026-12-13**: 8.7 shadows drawn only when they change; streets, walkers and traffic in cells, traffic's far forms: 8.1 to 4.2-5.4 million triangles a frame as a phone, heap 213.8 MB.
- **2026-12-13**: 6.33 a mouse drags the map (right-drag or Shift-drag turns), the years play from close by where the building is, play keeps the visitor's own view.

- **2026-12-13**: 8.8 a ray tries each record's box first: the name under the crosshair cost 66 ms a ray, every frame on a slow phone (the owner's: 8 frames a second on foot, 22 from the air); 0.3 ms now.

- **2026-12-13**: 8.9 the owner's phone halves its speed after half a minute of load (on foot 32 ms cool, 105 after): 'slow on foot' was the bench's order. Buildings, contact shadows and the cut's ground drawn by cell: 4.4 to 2.7 million triangles on foot.

- **2026-12-14**: 8.10 the owner's phone after 8.9: 37 ms from the air (47), 64-84 on foot once slowed (104-121); the ground and the Connector's cut drawn by cell, 2.7 to 2.2 million triangles on foot.

- **2026-12-14**: seven agents, one area each (record: `docs/agents/README.md`): 6.34 the page opens on the main campus and a tap brings the map to the building; 6.35 Go somewhere (Directions and the Wreck's rides in one panel); 6.36 the menu a drawer; 6.37 the Yearbook joined to the map; 6.38 the tours closer and quicker; 5.25.1 the Wreck from photographs; 6.23.14 the Yearbook's pictures 2,081 to 2,098, the Technique's pages of 1972-77 out.
- **2026-12-14**: the Wreck is the first way round and rides in any year (the owner's exception, said once on the ride); the Yearbook opened during a tour no longer leaves the screen without a button (6.35).

- **2026-12-14**: 8.11 the buildings' fine parts (58% of their triangles: parapets, cornices, soffits, roof plant) drawn only near the camera, as a shorter run of the same arrays; cells of 300 m.
- **2026-12-15**: 8.12 the owner's phone at 22 ms in the overview (84 on 11 December), still slowing from the second view; `?bench=soak` to tell heat from a fault in the page; kerbs and path edges only within 400 m (`splitMesh`'s `far`).
- **2026-12-15**: 8.13 moving vehicles' full models in cells by route with a box (420 -> 87 thousand triangles on foot); contact shadows not drawn beyond 600 m. The opening view 1.73 -> 1.09 million triangles.
- **2026-12-15**: 8.14 street furniture, signals and stop signs in cells, each kind to its own distance (110 thousand triangles a frame were drawn everywhere).
- **2026-12-22**: 6.39 a first visit on a phone looked at screen by screen: hints off the year bar, a tapped building closer and from lower, a phone at rest at thirty frames a second.
- **2026-12-22**: 8.15 walkers beyond 45 m as a plain figure of a third of the triangles; the card's actions one row on a phone.
- **2026-12-22**: 6.40 the whole experience gone over: Back closes every panel, a walk starts facing open ground, phones held sideways, milestones go to their place (`tests/experience_test.js`).
- **2026-12-22**: 4.29 the county's structures map: 2,828 buildings off campus get a year from its tax records, 9 a predecessor's year put right, 144 houses no longer as tall as their trees. Phone heap 190.1 MB.
- **2026-12-23**: 4.29.5 and 4.29.6 years by the parcel (457 buildings, each looked at on the photographs) and from Wikipedia's lists and campus articles (77): 3,330 still undated; the change tested by five agents (`docs/agents/README.md`).
- **2026-12-23**: 6.41 few words on the cards, and 75 short stories behind one word on 60 of them, each checked by a second reader; a survey of new sources (`docs/sources-survey.md`, `tools/find_source.py`); eight wrong years, seven missing ones and seventy-odd architects from sources that name the building.
- **2026-12-23**: 4.29.7 the photographs read twice by eye: 285 first years, 57 buildings that no longer stand, 101 demolished ones added; 84 stories; The Varsity opened on Luckie Street.
- **2026-12-23**: 4.29.8 and 4.29.9: 51 years and 23 architects from archives that name the building; 234 buildings shown from the aerial survey of 1949, each read twice.
- **2026-12-23**: 5.35 real light (linear picture, sky seen by each place, haze, clouds, glow, streets in the sun at last, blades of grass) and 5.36 real bodies for the people near by, from the owner's Wrigley recipe.
- **2026-12-23**: cyclists that pedal, one spectator to a seat in every stand of every year (5.37); smooth car bodies,
  lamp pools seen on the walks, shafts of sunlight, a light grade, calmer asphalt (5.38).
- **2026-12-23**: walls and trees close up (5.39): windows set back in the wall with the sun's shadow in them, brick with pale joints,
  relief on brick only; the nearest trees with twigs, finer leaves and real bark.
- **2026-12-30**: 4.30 measured walls for 82 buildings and measured roofs for the houses (`facades.js`, `gen_roofs.py` quicker); 8.19 the buildings' positions kept small.
- **2026-12-30** (later): the Baptist Collegiate Ministry named, dated (1970 to 2025) and drawn; roofs that stopped halfway put right (Maulding, Eighth Street, both Center Street halls); North Avenue's north wing freed of the dining hall's second roof; roofs sampled in shadow no longer black.
- **2026-12-30**: the campus measured from above (4.31): the survey's ground, 105 more fitted roofs, 132 roofs' levels read again, McCamish and the Coliseum, walks on the drawn ground, Couch, Emerson, the Catholic Center.
- **2026-12-30** (evening): the survey's true date, 22 April 2019 (4.31.1); the Student Center as two buildings of 1970 and 2022; the Commons, the Flag Building, the Beringause Building, two earlier chapter houses; some thirty years corrected on the photographs.
- **2026-12-30** (night): Weber, Kappa Sigma, Sigma Phi Epsilon and Phi Kappa Tau drawn from photographs; the tennis hall's arch (4.31.2); three sheds in Home Park end between 2012 and 2018.
- **2026-12-30** (later that night): nineteen halls drawn from photographs, among them Carnegie, Lyman, Swann, Guggenheim, D. M. Smith, Coon, Hinman, the O'Keefe Building and gymnasium, Daniel, the Academy of Medicine, Chapin, the old Y.M.C.A. and Holland; roofs of Hinman, O'Keefe, Daniel and the Academy from the survey (4.31.2; what each picture shows: `evidence/facades/group-d.md`). Fitted roofs no longer switch off a building's stages: Coon from 1911, Hinman from 1939 and the recreation center from 1996 stand in their parts again; Daniel's gable from 1994 (4.31.3).
- **2026-12-30**: Peterson Hall from its floor plans, and sixteen buildings drawn from the Housing office's and other new pictures: Zbar, Nelson-Shell, Maulding, the Fourth Street houses, Tenth and Home, Molecular Science, Stamps Health, the Student Center's wing and its plaza side since 2021, North Avenue's recreation center and gatehouse, Alpha Delta Chi (4.32).
- **2026-12-30**: Technology Square's two towers of 2026, 75 Fifth Street and Centergy One's tower (2003), the Reck Garage and the Veterans Resource Center drawn; the Student Center's wing redrawn; blinds differ window by window (4.33).
- **2026-12-30**: the Caddell Building's glass and slatted canopy of 2015, its outline set on the survey (4.33).
- **2026-12-30**: ten buildings at a wrong height put right from the survey (4.34); 92.1% of the roof area within 1 m.
- **2026-12-30**: Couch, Architecture West and 760 Spring Street redrawn from new photographs (4.35).
- **2026-12-30**: 217 buildings compared with nine flights; seven rebuilt chapter houses given their true years and their earlier houses, two wings and a roof dated, five buildings moved from 2009 to 2000; Phi Gamma Delta drawn (4.36).
- **2026-12-30**: 569 small outlines brought down from 7 to 9 m to one floor; the four Towers at their surveyed height; Paper Tricentennial's entrance from its photograph (4.37).
- **2026-12-30**: the city's atlas of 1928 traced: 1,100 invented houses replaced by the real ones, 114 lost streets drawn with their ends, 30 stretches of later streets taken out of 1928 (4.38); shadows drawn less often on slow machines (8.20).
- **2026-12-30**: Georgia Tech's clearance map of March 1965 traced: 613 buildings on its ground in 1965, not 68; 174 added, 385 kept until then, 24 streets, today's walks off its lots; Graybar's west part, three older blocks (4.39).
- **2026-12-30**: the photograph of 1 March 1949 compared with the model building by building: 205 buildings added, 142 old houses ended, Techwood and Clark Howell Homes as built, the Burge, Callaway and Healey Apartments with their own walks (4.40).
- **2026-12-30**: the site closed on the owner's iPhone while loading; memory held to its highest, not to the heap after the load: `flat` values from the first corner, stages sent as they are made, small parts and lost buildings held only when near or of the year shown (8.21).
- **2026-12-30**: 4.41 the photograph of 1960 and the county’s flight of 2000: 563 houses until 1960, 50 lost buildings, Herndon Homes and Palmer House, the atlas of 1928 moved onto its roofs, a dozen wrong years.
- **2026-12-30**: 4.42 the county’s later flights: 69 first years, four ends, ten outlines with no building dropped, five missing buildings, the North Avenue Dining Hall of 2011.
- **2026-12-30**: 4.43 every outline the map alone had dated, and 562 large ones, on six flights: 665 first years, 123 ends, 133 outlines with no building dropped; twenty documented years downtown; the Westin back from 1976; ponds and Centennial Olympic Park by year.
- **2026-12-30 (roofs the map lacks)**: the whole area read on the flight of 2022: 281 buildings and wings added, 40 ends, 20 outlines with no building, roof colours taken in shadow put right (4.44); the plan, the directions and the benches' grid made late or dropped, phone heap 219.8 MB (8.22).
- **2027-01-01**: 4.45 the rest of the photograph of 1949 (5,217 buildings in all), 694 small outlines read, 64 wrong tax years, no tree on an old roof; 4.46 the federal flights of 1972, 1978 and 1988: 874 first years, 1,522 later ends, 290 earlier ones, 46 buildings of today found to be those of 1949.
- **2027-01-01 (the lost card)**: a page that loses the graphics card loads itself again once, where the visitor was; a second loss asks with a button (8.23).
