# Georgia Tech, year by year

An explorable 3D model of Georgia Tech's campus in any year from 1885 to today, served as a static
site on GitHub Pages. The site's root redirects to **[gatech/](gatech/)**.

No build step. Everything is plain ES modules; [three.js r170](vendor/three) and
[polygon-clipping](vendor/polygon-clipping.js) are vendored, so the site works without any CDN.

(The repository began as "3D Spots", a hub of several places; the others, Giza, the Colosseum, the
Eiffel Tower and Petra, were removed on 2 December 2026 and live on in the git history. The shared
app shell in `shared/` still carries a few of their general features, such as the cutaway tool.)

## The model

The Georgia Tech campus in Atlanta in any year from the charter of 1885 to today:

- **The whole neighbourhood round it**: about 7,100 footprints over 3.9 × 5.1 km (Midtown,
  Downtown, Atlantic Station, Home Park, English Avenue), each roof **measured by USGS lidar**
  where the 2018 survey caught it (`tools/gen_lidar.py`): the real heights of its wings,
  setbacks and penthouses, pitched roofs with their eaves and ridges, and the rooftop plant where
  it stands; roofs in the colours of the county's 2022 photograph; the stadium's stands, raked
  row by row to the depths and heights the survey measured; and the skyline's towers in the materials and crowns their articles describe
  (`gatech/js/data/towers.js`). Elsewhere heights come from OpenStreetMap or Overture Maps.
- **The trees where they stand**: some 38,000 found in the same survey, each as tall and as wide
  as measured (the biggest 9,000–26,000 drawn, by device).
- **Photographs** on the cards of buildings with Wikipedia articles, with their authors and
  licences (`tools/gen_photos.py`).
- **Only confirmed dates.** The footprints, heights and building parts come from
  OpenStreetMap (`tools/gen_osm.py gatech`, written to `gatech/data/osm.json`); a history table
  (`gatech/js/data/history.js`) gives Georgia Tech's buildings, by building number or name, the
  year they were completed **and the source of that year** (Georgia Tech's Campus Historic
  Preservation Plan, `tools/gen_gtplan.py`; the City of Atlanta's survey of historic buildings,
  `tools/gen_atlsurvey.py`; and other sources one by one), their facade style and a line of
  history; Wikipedia's articles date some 80 more, mostly Downtown and Midtown (`tools/gen_wiki.py`).
  A building with no recorded year appears from the first map or photograph that shows
  it: the USGS topographic maps of 1954, 1968, 1973 and 1983 (`tools/gen_topo.py gatech`), Fulton
  County's aerial photographs of 2000–2022 (`tools/gen_aerial.py gatech`) or OpenStreetMap; its
  card says which. Walks and car parks come with the dated buildings around them. See
  [docs/campus-history-playbook.md](docs/campus-history-playbook.md) for why and how.
- **Lost buildings**: the Shop of 1888 with the twin of Tech Tower's spire (burned 1892), its
  successor (demolished 1968), Knowles Dormitory (1897–1992), the Naval Armory (1934–1980), the
  Heisman Gymnasium, the Hightower Textile Building (1949–2002, now Tech Green), the Neely Nuclear
  Research Center (1963–2000), Alexander Memorial Coliseum before its rebuilding as McCamish
  Pavilion and the back of the Crum & Forster Building (demolished 2013 for Coda), placed where the
  sources say they stood, in the outlines the USGS maps give where they show them; some twenty more
  buildings and churches that the maps show and that are gone today; and **Techwood Homes**
  (1936–1996) and **Clark Howell Homes** (1940–1941), traced building by building from their
  architects' site plans in the Historic American Buildings Survey (`tools/gen_techwood.py`,
  `tools/gen_clarkhowell.py`), with the survey's photographs of 1940–1993 on their cards.
- **Getting around**: the history tour (each stop frames the buildings its years added, part by
  part, before they go up), a scooter ride round the campus, Bobby Dodd Stadium stand by stand;
  walking directions between any two buildings or fields with turn-by-turn steps, to walk or ride;
  drag Buzz onto the map for street view. On a phone the map moves as in a maps app: one finger
  drags it, two pinch, twist and tilt. Checks in `tests/`.
- **The clock**: a dock with play, pause, three speeds, one year back or on, a year you can type, the
  milestones (charter, opening, the Shop fire, Grant Field, the TECH signs, the renaming of 1948,
  women in 1952, integration in 1961, the 1996 Olympic Village, Tech Square, Clough, Kendeda and
  Coda), the school's name and the number of campus buildings standing, and what went up or came
  down that year. Buildings rise through the year before completion (frame and floor slabs, then
  the facade), glow briefly when new and sink away when demolished. URL: `?year=1950`, `?play=1`;
  keys P / Space, [ and ].
- **Drawn in the shader** (`buildings.js`): every footprint extruded on one mesh, with windows
  fitted to each wall in whole bays (frames, sashes, mullions, stone sills and lintels, reveals,
  sky reflections, blinds, rooms lit at dusk), quoins and string courses on the old brick, American
  running-bond brick at true scale, by style (the Victorian red brick of the Hill, 1920s–40s brick,
  mid-century buff brick with ribbon windows, concrete, late-century brick, glass curtain walls,
  houses, parking decks, sheds); parapets and rooftop plant; hipped, gabled and pyramid roofs,
  membrane, green (Clough) and solar (Kendeda) roofs; soft contact shading at each building's foot.
- **Streets as geometry** (`roads.js`): asphalt with gutters, double yellow and white lines, dashed
  lanes and zebra crosswalks (after 1950), sidewalks with their joints and steps, laid on the
  terrain so they stay sharp close up; parked cars in the lots (`cars.js`); leaf-canopy trees
  (oaks, loblolly pines, small flowering trees) in `trees.js`.
- **Landmarks** (`landmarks.js`): Grant Field's stands as they were added and removed (west 1913,
  south 1925–1985, steel north stands 1958–1995, east upper deck 1962, west upper deck 1967, the
  two-deck north stands and south seats of 2003), Tech Tower's TECH signs (1918, one word across
  each face, lit at dusk), the Coliseum's ribbed dome (1956), the Kessler Campanile (1996: an
  80-ft spiralling obelisk in a fountain and tiered lawn), the Holland plant's chimney.
- **The ground** (`ground.js`): the SRTM elevation model under a land-cover map painted from the
  streets, paths, lawns, car parks and pitches; the streets are dirt until the 1920s, car parks
  are yards until the 1940s, walks spread after the war and the Downtown Connector cuts through
  in the mid-1950s. Trees from the map and planted at today's density on lawns, woods and streets,
  thinner in the early years.
- **Fly like a block game**: click to look with the mouse, W A S D, Space up, Shift down, double-tap W
  to sprint, wheel for speed; walls stop you. Walk at eye level in any year: period cars at the
  kerbs and in the lots, cast-iron globe lamps or modern lanterns, dirt streets before the 1920s,
  rooms visible behind the windows, lit at dusk.
- **Click any building** for its name, years and history; Places lists every named campus
  building by era, with the lost buildings and the neighbours. Walk among the buildings that
  stand in the year on the clock. A guided tour of 15 stops runs the clock from 1885 to today.

Accuracy: footprints, heights and streets are today's (OpenStreetMap). Construction years come
from the National Register nomination of the historic district, the 2009 campus preservation plan,
Georgia Tech Housing, the Archives, the Institute's news office and athletics department, the
Alumni Association and the Technique; each card names its source. About a thousand buildings
(mostly off campus) have no confirmed year yet and appear only today. The lost buildings' sizes
and exact positions, the east stands' first year and Techwood Homes' layout are approximate.

## Code

### Layout

```
index.html                 redirects to gatech/
shared/app/                the app shell the model runs on
  shell.js                 SpotApp: renderer, camera, Explore / Fly / Walk, flights, places, labels,
                           era switches, lighting, frame loop; gatech/js/main.js subclasses it
  ui.js                    toolbar, places list, info card, settings, help, compass, walk HUD
  tour.js                  guided-tour engine
shared/engine/             sky & sun, atmosphere, labels, walking (controller + walkable world),
                           flying, touch gestures, heightfields, materials, geometry helpers
shared/ui.css              shared UI styles
gatech/js/main.js          Georgia Tech's SpotApp subclass: scene, picking, walking, views
gatech/js/data/history.js  years built and demolished, by building number or name; lost buildings
gatech/js/data/site.js     the frame, the clock's range, milestones; places.js: stories and places
gatech/js/catalog.js       map footprints + history -> dated building records (parts, lost, Techwood)
gatech/js/buildings.js     all buildings on one mesh, drawn by the clock; facades by style in the shader
gatech/js/ground.js        terrain and the painted land cover (streets, paths, lawns) by year
gatech/js/landmarks.js     Grant Field's stands, the TECH signs, the Coliseum dome, the Campanile
gatech/js/roads.js         streets, walks, steps and crosswalks as geometry with their markings
gatech/js/trees.js, cars.js   leaf-card trees; parked cars
gatech/js/clock.js, tour.js   the year clock and its dock; the guided tour
docs/campus-history-playbook.md   learnings for doing another campus
gatech/textures/           procedural PBR textures (tools/gen_textures.py)
docs/campus-guidebook.md   the how-to: pipeline, pitfalls, open items, changelog
docs/handoff.md            what is left to do
docs/campus-history-playbook.md   learnings for doing another campus
tools/                     data generators (Python) and stamp.py
tests/                     headless Playwright checks (see tests/README.md)
```

Run `python3 tools/stamp.py gatech` before every commit that touches the model's code, styles or
data: it gives each file a content-hashed URL so phones fetch changed files at once.

### Regenerating data

```
python3 tools/gen_terrain.py gatech        # writes gatech/data/terrain.png
python3 tools/gen_overture.py gatech       # lidar heights from Overture Maps (pyarrow), for gen_osm.py
python3 tools/gen_osm.py gatech            # downloads OpenStreetMap data, writes gatech/data/osm.json
python3 tools/gen_topo.py gatech           # USGS historical topo maps (numpy, pillow, pyproj, opencv), writes gatech/data/topo.json
python3 tools/gen_aerial.py gatech fetch    # Fulton County aerial photographs 2000-2022 (about 1 GB, cached)
python3 tools/gen_aerial.py gatech analyse  # compares each footprint across the photographs
python3 tools/gen_aerial.py gatech decide   # writes gatech/data/aerial.json
python3 tools/gen_gtplan.py                 # Georgia Tech's preservation plan -> gatech/js/data/gtplan.js
python3 tools/gen_lidar.py fetch gatech     # USGS 3DEP lidar point tiles over the site (about 400 MB, cached)
python3 tools/gen_lidar.py grid gatech      # 1 m grids of roof returns and bare ground
python3 tools/gen_lidar.py zones gatech     # each building's roof levels, pitched roofs, rooftop plant -> gatech/data/lidar.json
python3 tools/gen_lidar.py stadium gatech   # the stadium's bowl as measured (added to lidar.json)
python3 tools/gen_lidar.py canopy gatech    # 1 m grid of the tree tops (vegetation returns)
python3 tools/gen_lidar.py trees gatech     # each tree where it stands, its height and crown -> gatech/data/canopy.json
python3 tools/gen_aerial.py gatech roofs    # roof colours on the 2022 photograph -> gatech/data/roofs.json
python3 tools/gen_wiki.py gatech            # years from Wikipedia articles about the buildings -> gatech/data/wiki.json
python3 tools/gen_photos.py gatech          # photographs for the cards, with credits -> gatech/data/photos.json
python3 tools/gen_atlsurvey.py gatech       # City of Atlanta historic building survey -> gatech/data/atlsurvey.json
python3 tools/gen_textures.py              # writes gatech/textures/* (brick, lawn, road, concrete, leaves, cobble, grass, soil, asphalt)
```

Run locally with any static server, e.g. `python3 -m http.server`, then open `http://localhost:8000/`.

### Exploring a scene

Choose **Scene** beside Main campus to change the light or foliage without changing the year.
Dawn, golden hour and dusk follow sunrise and sunset for the selected solar date. The foliage
choices are illustrative color treatments, independent of the date. Pines stay green.

**Orbit this view** pauses the timeline and circles the current map target. Choose another
landmark to move the orbit there. Drag the map, use the wheel or press Escape to take control.

The map opens on the present with the timeline paused. Press Play to watch from 1885, open
**Milestones** for a particular event, or link directly with `?year=1918`. **Views** is the
dropdown displaying the current viewpoint on desktop. Try **TECH letters** (`?view=spire`)
and **On the field** (`?view=sideline`). In Scene, **Game day** fills the stands and **Save
view as PNG** captures the 3D scene without the map controls or labels.

**Compare** pauses playback and captures two views at the same camera position. Select any
two years from 1885 to 2026 and drag the divider or use the arrow keys. Done or Escape
returns to the original year. To change the camera, close Compare, move the map and reopen it.
These are model renders. A later building can obscure a camera set near the ground in an
earlier year. Move higher for a clearer comparison.
