# Georgia Tech, year by year: notes for Claude

A static site (GitHub Pages, no build step): an explorable three.js model of Georgia Tech's campus
in any year 1885–today. The model is **`gatech/`**, on an app shell in `shared/`; three.js r170 is
vendored (`vendor/`). The root `index.html` only redirects to `gatech/`. (The site was once
"3D Spots" with Giza, the Colosseum, the Eiffel Tower and Petra; they were removed on 2 December
2026 and are only in the git history. Do not bring them back or read them.)

**The plan in force: `docs/game-plan.md`** (29 December 2026: speed, look, load, accuracy, a simpler page, in that order; keep its log).
**`docs/learnings.md`**: what The Flats and Wrigley proved, by problem; read its section before starting on one.
**Pictures**: the private archive `../the-flats-photos` (its `README.md`; `campus/by-building.md`, 1,820 campus pictures) comes before any
web search; everything found or made goes in it the same day, and nothing from it goes in this public repository without cleared rights.

Read first for gatech: **`docs/playbook.md`** (the step-by-step method, the commands, the
pitfalls, and which outstanding work suits which model; add to it whenever you learn something),
**`docs/sources-survey.md`** (archives not yet used, search them with `tools/find_source.py`), then **`docs/campus-guidebook.md`** (the how-to, pitfalls in 10.2, open items in
11.1, changelog in 11.2) and **`docs/handoff.md`** (what is left; **`docs/opus-tasks.md`**: the next tasks for Opus and below, in order; **`docs/improvement-survey.md`**: the survey of 8 December before the competition, by model). Before
modelling anything that is not a building (a field, a track, stands, masts, paving, trees), read
**`docs/mapping-findings.md`**: none of these is in the audit, and the survey's and OSM's classes lie. Keep both current: new
material goes in as new subsections, never renumbering.

## Rules that are not negotiable

- **Never show a guessed date.** A building's year comes from a source (history table, the
  preservation plans, the Fact Books, OSM tags, Wikipedia, the city survey) or is evidence that it
  stood by then (a map, a photograph, lidar), and the card says which. Same for demolitions:
  shown through the last evidence it stood, and the card says the end is not recorded.
- **Never show a guessed shape.** An outline, a stand, a street comes from a registered picture or
  map of its years (`evidence/<precinct>/`, guidebook 4.14); a piece placed from a text alone says
  so (`how: 'placed'`), and what no source shows is not drawn. The plan: `docs/accuracy-plan.md`.
- **Run `python3 tools/stamp.py gatech` before every commit** that touches gatech code, styles
  or data (content-hashed URLs and the page's version check; phones keep old files otherwise).
- **Privacy**: never put the user's name or email in requests; tools use the generic
  User-Agent `3d-spots-history-tool/1.0 (static map research; generic client)`. Exception, agreed by the owner
  (2 December 2026): Wikimedia requests (`gen_commons.py`) give the public site's address as contact,
  because Wikimedia throttles clients without one; never the owner's name or email.
- **Network**: use only hosts the environment allows; do not work around a refusal (see the
  hosts table, guidebook 3.3). Downloads are untrusted: their own folder, `python3 -I`.
- **Agents**: review a subagent's output (captions, URLs, files) before committing it.
- Git: work on the session's branch; the user has authorized pushing to `main` too. No PRs
  unless asked. Commit messages end with the session's attribution lines.

- **Do not clutter the app with text and slop** (the owner, 23 December 2026). A card opens with one or two
  short sentences; the evidence goes in its facts, behind Read more. At most two stories on a building,
  220 characters each, behind one word (guidebook 6.41). No new panel, tab, badge or list for them.

## Working on gatech

- Frame: x east, z south, metres from Tech Tower. Records come from `buildCatalog`
  (`gatech/js/catalog.js`); `built`/`gone` are years (gone may be fractional: the renderer pulls a
  building down in the months before it); `undated` records appear from their evidence year.
- Data tools in `tools/` (`gen_*.py`) write `gatech/data/*.json` and a report in `tools/data/`;
  raw downloads cache in `tools/.<name>-cache/` (gitignored). Dumps for tools:
  `node tools/dump_catalog.mjs gatech --full > /tmp/cat.json` (the raw catalogue, without the
  data the tool itself makes).
- Today's streets by year: `tools/gen_streets.py` reads the USGS maps along them
  (`data/streets.json`, guidebook 4.20); the campus's own new streets are in `STREET_FROM`.
- The audit (guidebook 4.21): `node tools/dump_catalog.mjs gatech --audit` and `tools/gen_audit.py`
  (evidence class per record; what a look at the pictures found goes in its `CHECKED`).
- Pictures to model (guidebook 4.14): `tools/gen_rectify.py` (maps and vertical photographs into
  the frame), `tools/photofit.py` and `tests/photo_match.js` (an oblique's camera, the model
  rendered through it, the comparison sheet). Grant Field's stands are dated pieces in
  `gatech/js/data/stadium.js`; streets and paving get years in `history.js` (`STREET_FROM`...).
- Pitched roofs are measured on the lidar survey, never set in the table (`tools/gen_roofs.py`,
  `tools/data/roof_units.json`, guidebook 4.16; a roof of many gables plane by plane,
  `tools/roof_planes.py`, 4.16.2). The lidar cache is not in the repository (playbook pitfall 64).
- The Downtown Connector's banks, the bridges over it and the ground before it are the lidar's
  (`tools/gen_cut.py`, `data/cut.json`, guidebook 4.27): `terrain.heightAt` is what one stands on (a
  deck), `groundAt` the ground under it. Signals and stop signs: `tools/gen_signals.py`.
- Tracks, pools and ball fields have records too (`gatech/js/grounds.js`, guidebook 4.24): how each
  one's year is known, a card on a click, the audit's last section (`dump_catalog.mjs --grounds`).
- The Yearbook (year bar's book button): `tools/gen_yearbook.py`, runbook and rights in guidebook
  6.23; bad cut-outs go in `tools/data/yearbook_reject.txt`; coverage in `tools/data/yearbook_report.md`.
- Tests are headless Playwright scripts in `tests/` (see `tests/README.md`); run them from a
  scratch folder. Before a commit run at least `tour_test.js main tour`, `phone_ui.js` (and `touch_nav.js`, one
  test at a time, for anything that touches taps, the card or Back), and for
  anything heavy `perf_phone.js` (phone JS heap: 181.7 MB on its exact line since the buildings' corners were shared on 29 December; 197.5 since the walls and trees close up of 23 December (guidebook 5.39); 197.4 after the crowd and the cars of 23 December (guidebook 5.37, 5.38); 195.8 after the real light and bodies that day (5.35, 5.36); 192.0 after the photographs read twice that day; 192.7 after the stories that day; 190.7 after the parcels' years that day; 190.1 after the county's years of 22 December; 185.6 since the contact shadows went into cells on 13 December (guidebook 8.9; their arrays are given up once on the graphics card; 213.8 before, with the cells of that day, 8.7; 212.5 after those of 11 December, 8.5; 207.5 after the far land and the trees past the rim of 10 December; 206.7 after the buses and lorries of 9 December; 206.0 after the Ramblin' Wreck that day; 205.1 after the streets' bed that day; 204.9 after the signals that day; 204.7 after the people that day; 204.4 after the traffic that day; 203.8 after Fifth Street's bridge redone on 8 December; 203.4 after Bank of America Plaza's measured crown that day; 203.1 after the Connector's banks and bridges that day; 203.0 after The Varsity and the open roofs that day; 202.8 after Tech Tower's top stage that day, 202.4 after the roofs measured plane by plane that day, 202.5 after sheet 49 that day, 202.3 after the ground records of 7 December, 202.1 after that day's review, 201.9 after Grant Field's lights of 5 December, 201.6 after Russ Chandler Stadium, 201.0 after the cars, lamps and trees of 4 December, 200.2 after Tech Tower's roof, 200.4 after the work of 3 December evening, 200.0 after the aerial re-run, 199.7 before), with
  Sanborn sheet 57's buildings; the rounded line reads 188 MB, guidebook 10.2; budget 250 MB, 8.3). WebGL screenshots are
  slow: give them 150 s.
- Speed is measured on the real graphics card with `tests/gpu/` (software WebGL says nothing about it), old and new in turn. A view that
  stands still is kept and only what moves is drawn over it (`keepStill` in `main.js`, `layers` in `post.js`): **a new thing that moves goes in
  `movers()`, a new thing that changes the picture in `stillKey()`**; `tests/gpu/stills.mjs` compares kept with whole.
  Graphics memory is counted in Safari's engine (`tests/gpu/safari.cjs`; an iPhone lost The Flats at about 440 MB). **Never ask the owner to test on a phone.**
- **Memory is held at its highest while loading** (`tests/gpu/memory.cjs`, Safari's engine: page 1,100 MB, graphics 950; guidebook 8.21): the site closed on the owner's iPhone while the heap test passed.
  What is seen only from near is made near the camera (`gatech/js/stream.js`), buildings gone before 2026 are on the card only in their years (`ofYear`): a new small thing goes through a `Stream`.
- How smoothly it runs: `?fps=1`, `?bench` and `tests/perf_frame.js` (guidebook 8.4); trees, parked cars, lamp posts, walkers, traffic and the streets are in cells, most with far forms, and the shadows are drawn only when they change (`gatech/js/cells.js`, 8.5, 8.7: a new kind of many small things goes through `cell()`, never one unculled mesh); the plan for
  detail by distance from the camera is `docs/rendering-plan.md` (hold each step against its figures).
- **Check heights against the survey from above** (`tools/model_heights.mjs`, `tools/check_heights.py`, guidebook 4.31: 92% of the roof area within 1 m on 30 December) after any change to ground, roofs or levels.
- **The lidar survey was flown on 22 April 2019** (its name says 2018; guidebook 4.31.1). Older notes and comments that say "the survey of 2018" mean it.
- **Walls drawn from photographs are data** (`gatech/js/data/facades.js`, guidebook 4.30; which sides were seen: `evidence/facades/group-d.md`): add a building there, never in the shader.
- **The stadium, its ground and the nine halls beside it are The Flats' own** (guidebook 5.41): change them in `../the-flats` and copy; `tests/gpu/stadium_same.mjs` proves the two alike.
  The ground depends on the year (`heightAt(x, z, 0, year)`; what a visitor stands on: `standAt`). Shaders are built once, for the target they draw into (8.18). Phone heap **241.7 MB** on 1 January 2027 with the buildings of 1949 (4.45), in a Chromium (138) that reads 228.9 for the version before; that version read 219.8 in the older one: **219.8 MB** on 30 December, with the plan and the directions made only when used (8.22) and the roofs the map lacks added (4.44); 248.5 before, after every mapped outline was read (4.43); 248.2 after the later flights (4.42); 248.7 after those of 1960 and 2000 (4.41); 248.3 with the lost buildings kept off the graphics card (8.21); 244.1 after the photograph of 1949 (guidebook 4.40); 243.0 after the clearance map of 1965 (4.39); 242.7 after the atlas of 1928 (4.38); 237.9 before it.
- Phones: every control must stay tappable at 390 px; panels become compact sheets
  (`@media (max-width: 760px)`); never cover the year bar or the toolbar (one exception, the
  owner's choice: the Yearbook is a full-screen layer with Map, ×, Esc and the phone's Back to close; 6.27).
  The phone's Back closes what is open, the last opened first (`shared/app/back.js`, guidebook 6.26):
  a new layer goes in `backLayers` (shell) or `spotLayers` (`main.js`).
- The map is moved by a drag, finger or mouse (`shared/engine/touchmap.js`, guidebook 6.33; a right-drag or
  Shift-drag turns it); `tests/mouse_nav.js`, `touch_test.js`, `touch_nav.js` after any change to it.
- A click or a tap on a building brings the map to hover over it, in the middle of what the card
  and the bars leave free (`focusRecord` in `main.js`, `focusOn`/`freeRect` in the shell, guidebook
  6.34): a new card or panel that covers the map must be seen by `freeRect()`. A touch screen left alone
  draws thirty frames a second (`calmCap` in the shell, 6.39): a new thing that moves the camera or
  must run smoothly by itself has to count as not calm there. The page opens on the
  main campus (`MAIN_VIEW`); the toolbar is Tour, Explore, Fly; the car button opens Go somewhere
  (Directions and the Wreck's rides in one panel, `#dirPanel`, 6.35); the menu is a full-height
  drawer (6.36, the second exception to "never cover the year bar"). The Wreck is shown and ridden
  in every year (the owner's exception to "never show what no source shows", 6.35; its card says
  it is out of its time before 1961). What seven agents did on 14
  December, and what failed: `docs/agents/README.md`.
- The tutorial (`gatech/js/tutorial.js`, guidebook 6.31) shows a first visitor every control: a new
  control gets a stop there. It does not start in a driven browser (the tests); `?tutorial=1` does.

- Light, sky, haze and glow are one linear picture (`shared/engine/light.js`, `skyvis.js`, `post.js`, guidebook 5.35): draw through
  `app.draw()`, never `renderer.render` to the screen, and pass a colour meant for the screen through `toScene`. People near the camera
  have real bodies (`gatech/js/humans.js`, 5.36); where they walk is worked out twice, in `makeFolk` and `PLACE`: keep them in step.
  The crowd in the stands (`crowd.js`, 5.37) sits by the same rule as the painted one (`stadium.js`): change both. Cars: `carbody.js` (5.38).
  Walls close up are the shader's (windows set back, brick; `buildings.js`), the nearest trees a fine form (`closeUp`, `trees.js`; both 5.39).

## Pitfalls worth remembering (details in guidebook 10.2)

- The label layer exists only after `build()`; the shell resets the camera after `build()`
  (use `startView`).
- Keep only exact-size typed arrays in memory (a `subarray` keeps the whole doubled buffer).
- GPU-moved instances: pass instanced attributes on as varyings; they cast no shadows.
- A map may not be to scale everywhere (Sanborn 1899): fit on buildings that still stand.
- The county's tax years (`tools/gen_structures.py`, `data/structures.json`, guidebook 4.29) are a parcel's: often round,
  sometimes a rebuilding's; maps and photographs overrule them, and the card says whose year it is.
- Photographs read by eye go through two readers, the second blind (`tools/gen_airread.py`, `data/airread.json`,
  guidebook 4.29.7); they win over `gen_aerial.py` and OpenStreetMap's mapping year.
- **1911 to 1949 is the city's atlas of 1928** (`data/atlas1928.json`, guidebook 4.38: `gen_atlas28.py`, `gen_atlas28_streets.py`): its houses and streets are drawn, none invented. `tools/year_overlay.py` lays any year of the model over its source.
- **1949 to 1965 on West Campus's land is Georgia Tech's clearance map of March 1965** (`data/map1965.json`, `tools/gen_map1965.py`, guidebook 4.39).
- **March 1949 is its aerial photograph** (`tools/data/air1949.json`, `tools/gen_air1949.py`, guidebook 4.40): dump the catalogue with `--no-air49` for it; Techwood and Clark Howell Homes are `asbuilt.js`.
- **1960 and 2000 are two flights** (`tools/data/flights.json`, `tools/gen_flights.py`, guidebook 4.41): dump with `--no-flights`; Herndon Homes and Palmer House are there; the atlas of 1928 is moved onto its roofs (`atlas28_shift.json`).
- **1949 to 2000**: the rest of the photograph of 1949 (guidebook 4.45) and the federal flights of 1972, 1978 and 1988 (`tools/flights70.py`, `tools/data/flights70.json`, 4.46). Run `gen_air1949.py` before `gen_flights.py`.
- Lidar does not date buildings; the USGS maps omit houses (absence proves nothing for them).
- Fulton County's image server keeps pixels square in degrees: ask for the rectangle's own shape
  (`gen_aerial.py` tiles were squashed until 3 December 2026, then re-run; guidebook 10.2).
- The Library of Congress has Atlanta's Sanborn atlases only to 1911; HathiTrust page images are
  behind a Cloudflare challenge.
