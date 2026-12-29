# Handoff: Georgia Tech through time (1 December 2026, first-visit review and follow-ups)

**Next tasks for Opus and below: `docs/opus-tasks.md`** (written 4 December 2026, in order).

Read this first in a new session; it is written so the chat that produced it can be cleared.

## Latest: real light and real people, 23 December 2026 (night)

Then cyclists, the crowd in every stand, smooth cars, lamplight and shafts of sun (guidebook 5.37, 5.38; the owner:
"more like GTA 6 quality"). **Left there**: cars parked in a lane of the widest streets; the van, bus, lorry and
pre-1950 car still of plain boxes; doors still flush with the wall. Walls and trees close up were done after (5.39).

Guidebook 5.35 and 5.36, from the owner's Wrigley recipe. **Left**: how it runs on the owner's phone and computer
(`?bench`; ask); trees near the eye still show their
leaf cards; facades have no finer surface detail than before; `source_test.js` takes five minutes (it took three).

## Before that: short stories, more sources, 23 December 2026 (evening)

- **Stories** (guidebook 6.41): 84 on 67 buildings, two at most on one, behind one word on the card; written by six
  agents, checked by others (`docs/agents/README.md`). The owner: **no clutter**.
- **Sources** (`docs/sources-survey.md`): twenty more, opened and described, with what refused; `tools/find_source.py`.
- **Corrected by sources**: Techwood's dormitory (1935 to 1993), Clark Howell Homes (Hentz, Adler and Shutze, from
  1940), the Flatiron, Rhodes-Haverty, Southern Bell, Woodruff, Imperial, Colony Square, State Farm Arena, CNN Center,
  Heffernan House; seven undated ones dated from archives; architects for 69 (`gatech/js/data/architects.js`).
- **From archives and the survey of 1949** (4.29.8, 4.29.9): 51 years, 23 architects, 234 buildings shown from 1949.
- **Left**: a sweep for buildings that no longer stand but are shown (57 found by chance, 4.29.7); the
  130 or so houses and plain roofs of 1949 that one reader doubted; the Greek houses' years (`greek.gatech.edu` is not allowed here; ask);
  when The Varsity moved to North Avenue; the Rich Computer Center drawn whole from 1955, though most of it is of 1973
  (which part is old needs a photograph); the 1965 renewal map traced in place of the schematic West Hemphill
  houses; the county's photographs of 2023 and 2024.

## Before that: 536 fewer undated buildings, 23 December 2026

Guidebook 4.29.5 and 4.29.6: 457 buildings dated by their parcel (all looked at on the photographs, 78
struck out) and 77 from Wikipedia's list of tall buildings and campus articles. Left then: 3,330 undated (3,214 after the evening's work).
Of those 1,346 are shown only from 2014, when OpenStreetMap first drew them: looking for them on the
county's photograph of 2000 would show many earlier (evidence, not a date). 499 have a name; the Atlanta
University Center's halls were mostly dated that evening (4.29.8).

## Before that: years for the city round the campus, 22 December 2026

Guidebook 4.29: Fulton County's structures map gives the tax records' year for 2,828 buildings that had
none (`tools/gen_structures.py`). Left: 3,866 still undated, of which 836 because the outlines do not
agree (a look at some with a lower overlap may win more), 1,003 with no year in the layer; the 885
small old houses not looked at singly (about 2 in 100 may be wrong). Guidebook 6.40: the experience gone
over; not yet tried on a real phone.

## Before that: the rendering plan's step 1 nearly done, 13 December 2026

(14 December: seven agents, one area each: the opening view and the move to a building (6.34),
Go somewhere (6.35), the menu (6.36), the Yearbook joined to the map (6.37), the tours (6.38),
the Wreck from photographs (5.25.1), the Yearbook's pictures (6.23.14). What worked, what failed
and what the owner has to decide: `docs/agents/README.md`. Still open from before: fewer frames
while the map is at rest, so a phone stays cool (8.10).)

(Later still, guidebook 8.8: the owner's phone after 8.7 draws 22 frames a second from the air
(12 before) but 8 on foot; the cause found was the ray for the name under the crosshair, 66 ms
each against every triangle; it tries the records' boxes first now, 0.3 ms. The owner is asked to
run `?bench` again: the on-foot figures decide what comes next.)

(15 December, 8.12: the owner's phone draws the overview in 22 ms cool and still slows from the second view on.
Asked of the owner: run `?bench=soak` with the phone cool and paste the table; it decides between drawing fewer
frames (heat) and hunting a fault in the page. Kerbs and path edges are drawn only within 400 m; 8.13: the
vehicles' full models by street, contact shadows within 600 m.)

(And 8.9: `?bench=foot` on the owner's phone showed 32 ms on foot while cool and 105 after half
a minute: the phone slows under load, and "slow on foot" was the bench's order. Buildings,
contact shadows and the cut's ground are drawn by cell since: 4.4 to 2.7 million triangles on
foot. Next for speed: far forms for buildings (the air), the ground in cells, and a lighter
frame when nothing moves.)

(14 December, 8.10: the owner's phone after that: 37 ms from the air, 64 to 84 on foot once it
has slowed. The ground and the cut are in cells too. Open, the owner's to say: fewer frames
while the map is at rest, so the phone stays cool.)

(Later that day, guidebook 6.33: a mouse drags the map as a finger does, right-drag or Shift-drag
turns; the years play from 270 to 730 m off, where the building is; play keeps a view the
visitor chose. Open, the owner's to say: whether Fly stays in the toolbar.)

Guidebook 8.7: the shadows are drawn again only when they have changed; the streets, kerbs,
walkers and traffic are in cells; the traffic has far forms. As a phone 8.1 to 4.2-5.4 million
triangles a frame, heap 213.8 MB; draw calls up by a half (306 to 411). **Next: the owner's phone
with `gatech/?bench` and `?bench=parts`** (nothing here has been timed on a real graphics card;
if draw calls hurt, the cells grow); then the buildings in cells (picking reads `triRec`), the
shadow cascades, and the near view (8.6's list). Before that, 12 December: a phone made simpler
(6.32) and a first visit over today's campus (6.31), both on `main`.

## Earlier: a rendering plan, 11 December 2026

Asked for by the owner: detail only where the camera is, and very real close up. The plan is
**`docs/rendering-plan.md`** (measure first; cells, stand-ins and shadow cascades; the near ring's
walls, ground, light, trees, cars and people; the first seconds). Built so far: step 0, the
measuring (guidebook 8.4: `?fps=1`, `?bench`, `tests/perf_frame.js`). The owner's phone (8.4): 12 frames a
second from the air, 6 on foot, on `low`; shadows and trees a quarter of the frame each. Step 1,
items 1 and 2, built 11 December for trees, parked cars and lamp posts (guidebook 8.5,
`gatech/js/cells.js`): 18.1 to 8.1 million triangles a frame as a phone, heap 212.5 MB. Next:
the owner's phone again (`?bench`, `?bench=parts`); traffic and people by distance (item 3), the
streets and kerbs in cells, shadow cascades (item 5). The near view (step 2) begun the same
day: light balance and asphalt (guidebook 8.6, with what is next).

## Earlier: the traffic finished, the horizon, session of 10 December 2026

Two of the survey's Fable items closed. Guidebook 5.33: the signal heads' lamps change with the
lights the traffic obeys, vehicles brake and pull away, brake lights, stop signs. Guidebook 5.34:
the land round the map as a ring of real terrain to the horizon (`tools/gen_far.py`), trees by
rule for 500 m past the rim, the haze's colour fitted to the sky (it was far brighter: a white
band along the horizon once land stood there). Next in the survey's order for Fable: trees close
up and the seasons (5.4), the moon, dusk, overcast and rain (5.6), reflections (5.7), the facade
mechanisms (4.4, 4.5), the landmarks (4.6).

## Earlier: Fable's part of the survey begun, session of 9 December 2026

Also that day, asked for by the owner: the Ramblin' Wreck as an Easter egg (guidebook 5.25),
driving North Avenue, Techwood Drive, Bobby Dodd Way and Cherry Street from 1974. It ignores the
traffic and the signals. Then more kinds of vehicle (guidebook 5.26): buses, lorries, vans, taller cars; the streetcar
waits for its lines and years (Opus).

Then the owner's report on Grant Field (guidebook 5.29): floating stands, walkers under them,
the crowd, the tour's years, and Ride the Ramblin' Wreck in place of the scooter loop.

Then Request pickup (guidebook 5.32): the corner button is the Wreck (it was Buzz), a press calls
it to the kerb and it asks where to; the year bar and Get out on the ride.

Working down `docs/improvement-survey.md` (the Fable items). Done (guidebook 5.16): traffic in
lanes, five times as many vehicles, the freeway one way, fuller with the years and at rush hour
(the Connector crawls at a quarter past five today), head and tail lamps after dusk; the wavy
roads by the Connector (the lidar ground's 10 cm steps, smoothed at load). Then the people
(5.17): rounder figures with knees and elbows, pairs standing, people on the mapped benches,
riders on bicycles from 1970 (a rule). Then flat roofs and night windows (5.18): the cloud-like
ponding gone, lit rooms by the kind of building and the hour (left for Opus: the year of electric
light). Then the eye kept out of walls (5.19; the cause was stacked building parts). Next, in the
survey's order (the horizon's tone done, 5.20; trees to the rim and a far ring of terrain open):
(done, 5.21: vehicles wait and queue at the signals; 5.22: the owner's saw-edged street of
1938 and every street's cross-slope and grade; 5.23: stars; 5.24: Techwood Drive out of Grant
Field's pad, a bed for the streets) more
kinds of vehicle; before this list read: vehicles that stop at
signals, more kinds of vehicle (3.6, 3.8); RAT caps and uniforms once Opus has read the
Yearbook's dress by decade (3.4).

## Latest: a survey before the competition, session of 8 December 2026 (evening)

Asked for: where the site can be better across the board (the Yearbook's photographs, buildings
and ground, people and cars), as a list divided between Fable, Opus and Sonnet. It is
**`docs/improvement-survey.md`**: 21 renders looked at, the open lists read, about 70 items in six
sections with a first ten. Nothing in the model was changed.

## Latest: roads on and round the campus, session of 8 December 2026

Asked for: road and highway accuracy (bridges, stoplights, dirt roads), on the campus and about
100 yards round it. Done (guidebook 4.27): the Downtown Connector's banks and the North Avenue,
Fifth Street and 10th Street bridges from the lidar survey (`tools/gen_cut.py`), the ground
before the freeway, signals and stop signs from OpenStreetMap (`tools/gen_signals.py`), streets'
own surfaces. Left, in order of use:

1. **When each campus street was paved**: still one clock for all (no source read yet).
2. Piers, fences and abutment walls of the bridges (a photograph from the freeway).
3. North Avenue's underpass at the railway on the west side (not drawn: a `tunnel` way), and the
   campus's footbridges.
4. The freeway as first built (1951: narrower; today's cut is shown from 1951).

Also that day: Bank of America Plaza from the lidar (guidebook 4.28). Left: the crown's girder
pattern and the facade from a photograph (Wikimedia was throttling).

## Latest: Fable's list, session of 7 December 2026 (evening)

Working down the "For Fable" items below and in `docs/playbook.md` section 9, one commit each.
Done so far (guidebook sections in brackets):

1. Domes and a gable (4.21.3): no rooftop plant on domes; a dome rise of its own (`domeRise`),
   wall and dome colours for `LOST` and `TRACED` records; Neely's hall low-domed and white, the
   air dome of 2000 all dome; the unused `reactor` code gone; `ridge: 'across'` for a gable over
   an outline's shorter side (`h49-br-n4`). Left: Neely's height and its dome's rise are still
   not measured (the 2006 shadow needs a known height in the same frame: 4.21.3).

2. A record and a card for ground things (4.24, the findings' C5 task 5): `gatech/js/grounds.js`,
   a click on a track, a pool or a ball field, the audit's new section, `tests/ground_test.js`.
   Left: the four big tracks shown by rule (listed in `tools/data/audit_report.md`); car parks,
   plazas and walks as records.
3. The lift above a phone's short card (6.30): `ui.bottomLift()`. Left: the third, middle height
   for the card, if the owner wants one.

4. The tracks a rule dated (4.24.1): all nine areas dated from the county's photographs
   (`AREA_FROM`); none is left on the rule. The 98 pools by rule remain.
5. The switch "Only what a source of each year shows" (4.25; the accuracy plan's section 8):
   the menu, `?source=1`, `tests/source_test.js`. **It found something**: with the schematic
   houses hidden, West Campus in 1950 shows today's walks and car parks on bare ground (they are
   dated by the nearest building, a schematic house there). Next: years for the walks and lots
   inside Ferst Drive's loop from the photographs of 2000 on and the campus map of 1972
   (Opus, by the method of guidebook 4.18.2; `WALK_FROM`, `GROUND_FROM`).
   Also seen on the way: the parking deck at (−1672, −606) is shown from 2014 and the Midtown
   building at (1072, 1187) from 2017 ("first mapped in OpenStreetMap"), though the county's
   photographs have the deck by 2010 and the other by 2000 (two more for the list of buildings
   the photographs date wrongly).
6. Sanborn sheet 49 re-registered, twice (4.14.6, then 4.14.7 the same day: the first fit was
   wrong from east to west and its conclusions about Williams Street are withdrawn). Now an
   affine fit on five street lines, one of them read on the 1949 photograph; its houses lie on
   the photograph's roofs. 158 houses moved up to 17 m, numbers kept. Also: today's apartment
   blocks on the housing projects' ground no longer "stood by 1911".
7. Techwood Homes and Clark Howell Homes re-placed from the 1949 photograph (4.12.1): both plans
   had been fixed on street crossings; Techwood lay 10–11 m too far east, Clark Howell was 6%
   too wide (up to 16 m). `FIT` in `gen_techwood.py` and `gen_clarkhowell.py`.
   **Next (Fable):** Sanborn sheets 48 and 50 on the photograph as 4.14.7 did for 49 (what
   was read for 48 is in the guidebook's open items, 11.1: do not refit it without a check on
   roofs) (the tiles
   of the survey's sheets 62 and 42 are in `tools/.evidence-cache/techwood/` after a fetch;
   addresses in `evidence/grant-field/rectified/1949-gsu-aerial.json`); the rows of Clark
   Howell Homes that the trace lacks; the 1949 houses that are on no map; the building at
   196…236 × 505…522 that Techwood's plan does not have.

Looked at and not done, with the reason:
- Kappa Sigma's floor of 1993–94 as a height stage: the Blue Print says only "renovated and a new
  floor was added"; which part of the house got it, and how tall the house was before, are on no
  picture here. A photograph of the house from before 1993 is needed first.

## Latest: the navigation and look review, session of 7 December 2026

A visitor's review (518 px window, mouse and keyboard) worked through: guidebook 6.28 lists what
changed. Its second list (6.29) is done too. Left: former names of buildings with the years they
changed (`was` in `history.js`; one entry so far, the rest need the Fact Books and the preservation
plans, building by building); people in front of the camera where a walk starts; the scooter
leaving its path in places. Not to do: massing for undated city buildings before their evidence year.

## Latest: things that are not buildings, session of 5 December 2026

At the owner's request ("this might be a larger issue with how things are mapped; write all your
findings"): **`docs/mapping-findings.md`** (the faults the ballpark showed, the method for any
place, a checklist, and a first sweep of the map; guidebook 4.23). Done: 88 of the survey's
tallest, thinnest "trees" are masts, roof plant and the like on the photograph of 2018, and are
dropped (`gatech/js/data/canopy.js`, `tools/data/canopy_review.md`), as are crowns at the
ballpark's light towers; Roe Stamps Field is no longer a red track (`AREA_FIX` in
`tools/gen_osm.py`). Left, in order (the findings' C5): Griffin Track's year and Bobby Dodd's
lights after 2003; Mewborn Field; the lone crowns of 16–24 m; the pools; a record and card for
ground things (done 7 December, 4.24).

## Latest: Opus task 11, things that are not buildings, session of 5 December 2026

Done (guidebook 4.23.1–4.23.4; `docs/mapping-findings.md` C5):
- Griffin Track from 1985.5 (`AREA_FROM`, new); Bobby Dodd's lights after 2003.
- Mewborn Field (softball) from the photographs and the survey: one layout from 2009, the walls,
  the grass, an all-dirt infield, six light poles from 2010 measured by their shadows, the field
  levelled at the lidar's height (`evidence/mewborn/`). The dugouts 2.1 m, not 9.
- 107 lone survey crowns of 16–24 m looked at: 19 not trees, added to `NOT_TREES`.
- The 38 pools of 150 m² or more: 30 dated by their first photograph (2003–2020), 3 from today,
  5 keep the 1950 rule (`tools/data/pools_review.md`); 1280 West from 2000.

Left: a record and card for ground things (done 7 December, 4.24); the 94 smaller pools (a rule "with the building
round it"); the crowns with neighbours; Griffin's surface, stands and poles; Mewborn's seats.

## Latest: Russ Chandler Stadium, session of 5 December 2026

At the owner's request: the baseball stadium remade from the county's photographs of 2000–2022 and
the 2018 survey (guidebook 4.22, `evidence/russ-chandler/`). The field in three layouts (2000; the
diamond re-laid in 2002; the outfield wall moved out by 2006), the walls, the seating, the halls
(the third-base hall to 2020, the blocks of 2021), the eight light towers from 2003. Left (its
`differences.md`): when the wall moved (2004–05), the south block's height, the seats' colours after
2020, the 1985 grandstand's height, the third-base dugout, the bullpens, the netting. Mewborn Field
(softball) still has a parametric outfield: the same method would read it (from 2009).

## Latest: the Opus tasks (`docs/opus-tasks.md`), session of 4 December 2026

**Where it stopped (5 December 2026).** Tasks 1–6, 8 and 9 are done and on `main`; task 9's
tests were run afterwards on its commit and passed (tour, phone, heap 201.1 MB). Task 7 is part
done (`docs/opus-tasks.md`, guidebook 4.9g.1). What is left, in order:

1. **Task 7, the rest.** Look at the 876 Commons files not yet seen (the "not yet looked at"
   lines of `tools/data/commons_report.md`), when Wikimedia's image host answers again; add
   each to `tools/data/commons_reviewed.txt` (and `commons_reject.txt` when wrong), re-run
   `gen_commons.py` from its cache. Then Openverse's 23 changed rows (`OV_OFFLINE=1`). Towers
   Hall's wall still needs a second picture (`evidence/facades/group-c.md`).
2. **Task 10** (`docs/opus-tasks.md`): the map shapes first drawn in 1983 that the campus
   map of 1972 already has (the Neely block at least), read twice, with a `first` year in
   `MAP_AUDIT`.
3. (Done 7 December, guidebook 4.21.3.) **For Fable** (item 9 below and `docs/opus-tasks.md`, "Left for Fable"): no rooftop plant on
   domes (one word in `buildings.js`), a dome rise of its own for a record, the unused `reactor`
   code.

Working down `docs/opus-tasks.md` in order, one commit each, on Opus 5.5 at max effort (every
picture looked at enlarged; a second reading by an agent for a changed shape; guidebook sections
in brackets):

1. Sigma Chi's start year (4.7.10b): today's house (324) from 2000 on the county's photograph,
   the USGS maps set aside (`noMap`, new in `catalog.js`), as they draw the chapter's house of
   1952; that house traced from the 1972 map (`LOST72` `sigmachi`, 1952–2000, flat roofs and
   brick from the Blue Print's photograph of 1953). New tool: `tools/aerial_crop.py` (4.7.2b),
   the county's photographs of one lot at 0.15 m in the frame, with the USGS editions. The second
   reading (an agent given the crops and the question) agreed, corners within about 1 m
   (`cfc3d76`, then on `main`). It noticed that Delta Sigma Phi's lot (307, shown from 1955 on
   the Blue Prints and the 1972 map) has no roof on the photograph of 2000 and today's outline
   from 2003: **open**, look at it as Sigma Chi was looked at (guidebook 11.1).

Between tasks, at the owner's request: **the Yearbook made simple** (6.25b): over the whole
screen, the year at the top, one picture as big as the screen allows with ‹ ›, a grid behind one
button, the caption and the credit; ×, Esc or a tap on the dark closes it. The shelf, tabs, notes,
end card and slideshow of 6.25 are gone. The map draws five times a second while the yearbook or
the photograph viewer covers it (`shell.js`).

Then, also at the owner's request: **Tech Tower's roof** ("looks off"; guidebook 4.16.1).
- The roofs are fitted to the survey: the north wing gabled with a deck, the main block hipped
  with eaves at 16.2 m (`gen_roofs.py` `skip` and `fit: 'profile'`, new), in grey slate.
- The tower is measured on the survey: a 6.6 m shaft to 26 m, an 11.4 m grey-green spire to
  37.4 m, 7 storeys as on the Sanborn sheet of 1899. It was OpenStreetMap's part, 2 m north,
  with its tip at 43 m.
- A `gen_roofs.py` bug is fixed: every unit's ring was the last one's, which left walls missing
  under the units of ten buildings.
- The second reading (an agent given the plots and photographs, not the numbers) agrees on the
  tower: the shaft 6.3 × 6.4 m with the outline's 0.8 m offset, the cornice at 26.1 m, the
  spire's slope 3.5. Written down and left as they are: the apex (about 38.3 m against the
  highest return's 37.4) and the main block's eaves (edge returns 17.2–17.5 m against the
  fitted 16.2). On `main` from then.

**For Fable:**
- (done 8 December, guidebook 4.16.2) cross gables in the roof model: roofs are measured
  plane by plane now where that fits better (`tools/roof_planes.py`; Tech Tower, Lyman's
  pediment, Harris's main range and parts of five more). Left: 11.1, "Roofs measured plane by
  plane, what could be better";
- (done 8 December, guidebook 4.16.3) the tower's top stage (a gabled dormer between two
  round turrets on each face);
- (done 8 December, guidebook 4.16.4: measured on the photograph of 1888 against Tech
  Tower's) the Shop's tower of 1888. Left: its place along the line of sight, its top stage.

2. The unsure 1949 houses east of the campus (4.14.3; the verdicts in
   `evidence/east-dorms/rectified/differences.md`, "Re-read on 4 December 2026"). Read on the
   prints at 0.1 m (`tools/crop49.py`, new), twice each. The finding: the outlines of 3 December
   take in each roof's shadow, 1.5–6 m on the north side. Kept and drawn: four houses and a low
   building at the north end of Brittain Drive, two garages on the rear drive. Dropped: a bright
   yard. Not drawn, written down: a small roof behind Techwood Drive, a second gabled building
   north of the row, the buildings square to Fourth Street at the block's north end.
   The sixteen houses already in the model had the same error: after a second reading, twelve
   are corrected where both readings agree (4.14.4: an edge moves only where both put it more
   than 1 m off on the same side, as far as the nearer reading); e5, w1, w3 and s1 stay as
   traced. Both readings of each are in the trace (`reread`); what they disagree on is under
   "Still open" in the verdicts. The sun of the 1949 survey was near due south, not south-east.

   **For Fable:**
   - (Done 8 December, 4.14.7: the third point was right, with an affine fit.) Sanborn sheet 49 (south of North Avenue) needs a third control point: its houses lie 12–16 m
     off. Then the five roofs of 1949 read there (E1–E5 in the verdicts) can end or replace
     `sb554`, `sb555`, `sb559`, `sb556`.
   - (Done 7 December, 4.21.3: `ridge: 'across'`.) A gable's ridge across an outline's shorter side (the renderer lays it along the longer):
     `h49-br-n4`'s shadow says its gable faces north; it is drawn rising to a point meanwhile.

3. The Hill's smaller paving of 1949 (4.18.1; both readings in
   `evidence/hill/rectified/differences.md`, "Streets and paving of 1949, read twice"). Traced on
   the registered photograph and read a second time; only what the two put within about 1.5 m is
   drawn: one walk from the old road to the car park's west row (`OLD_STREETS`, 1949 until 1959).
   Left as they were, read differently: a second walk (2–2.6 m apart), a drive or an apron with
   cars north of the street at z ≈ −88, the paving west of the old road (3–4.4 m apart), Cherry
   Street north of Third Street (it agrees for most of its length, not at Fourth Street, and no
   picture after 1949 gives its end), Fourth Street's 1949 kerbs.

   **For Fable:**
   - check the 1949 sheet's registration north of z ≈ −275 (the second reader puts Fourth
     Street's 1949 north kerb 1.6–4.3 m south of today's, more in the east, beyond the sheet's
     error but where it is unchecked); then Fourth Street for 1949 (a `STREET_FIX` with a box and
     years), if a third reading agrees;
   - a third reading of the pieces the two readings disagree on, most usefully Cherry Street's
     north end (straight to a wide mouth, or bending west).

4. Streets on no USGS edition (4.20.1): the 64 stretches looked at on the county's aerial
   photographs of 2000-2022; 58 shown from the first photograph that has them (in `HAND`, the
   photographs named), 7 left as they were because the second reading saw a car park, a yard or
   a later lane where I saw a drive (both readings in 4.20.1). The photographs of 2003 are off by
   5-8 m and blurred: read a stretch on the 2000 and 2005 photographs before trusting 2003.

Between tasks, at the owner's request: **the lawn south of Tech Tower** ("an enormous cross in
front of Tech Tower and the Swann Building way back in the early 1900s"; guidebook 4.18.2). Today's
walks there are dated by the pictures (`WALK_FROM` in `history.js`, read by `main.js`, the lamps
and the passers-by): an open lawn until 1949, the X with its plain crossing from the aerial
photograph of 1949 (the crossing until 2000), the ring and the short walks of the south-east
quarter from 2000, a second east walk and the steps to Fowler Street on today's map only. Read
twice; both readings are in 4.18.2.

**For Fable:**
- (the map of 1908: registered 8 December, guidebook 4.14.8; it is 5 m out on the Academic
  Building, so it cannot place a walk) register the students' campus map of 1908 and the bird's-eye drawing of 1915
  (`evidence/grant-field/img/gta-gtanno190809-000a.jpg`, `bp1915-birdseye.jpg`): the drawing has
  the north-west–south-east diagonal, from steps at the street corner, by 1915;
- when the ring at the crossing was made: no county photograph before 2000; the Blue Print's and
  the Alumnus's photographs across the lawn, 1950–1977, may show it;
- the ring's size (8–9 m in radius on the photograph of 2000, 3.5 m on today's map) and the walks
  on no picture (the second east walk, the steps to Fowler Street);
- the other lawns and greens with walks dated only by the buildings near them.

Between tasks, at the owner's request: **the way back to the map on a phone** (guidebook 6.26;
"my navigation is sticky on mobile ... I keep having to hit the x"). A tap on a building or a name
opens its card without flying the map round to it; a tap waits 280 ms for a second (two zoom in);
a tap on open ground puts the card away; the card opens short on a phone (about 190 px, against
the old card's 345: the map stays in view above it) and opens whole when pulled up or tapped,
back to short and away when pulled down; the phone's Back closes the last thing opened, with one
entry of the page's in the history (`shared/app/back.js`; a new layer goes in the shell's
`backLayers` or `main.js`'s `spotLayers`); drags and pinches that start on a name move the map.
And **the Yearbook as a photo library** (6.27; "like Google Photos ... I don't want to click 100
times"): one grid of every year, a pinch for 1 to 8 a row, the bar at the right edge across all
the years in one drag, every year at once behind the year at the top, Map at the foot. The empty
years from 1978 say why and link the Library's scans (6.23.10). Tests: `tests/touch_nav.js`
(new), `tests/yearbook_test.js` (rewritten), `tests/yearbook_lb_test.js`.

**For Fable** (the first done 7 December, 6.30):
- the picture is lifted above a card by half of what the card covers counted from the foot of
  the screen (`applyViewOffset`, `bottomCover`), the dock included: with a short card the lift
  is more than the free band's middle needs (the building sits about 60 px above it). A lift by
  half the card's own height, and `revealPoint`'s band from the view chips' foot, would centre it;
- a third, middle height for the card (the photographs in view, the map still above them), if the
  owner wants one after using the two.

Between tasks, at the owner's request: **cars, lamps and trees close up** ("better and more
realistic", "more textured"; guidebook 5.15). Each part of a car is its own surface (paint with
the era's sheen, chrome, alloy wheels, glass, head and tail lamps, black rubber); the cars of the
1920s–40s and 1950s–70s are remodelled (mudguards, running boards and a radiator; a long body
with wheel arches, a glasshouse and a chrome strip); the street lamps throw a glow and a pool of
light on the ground at dusk; the leaf cards come from an atlas of broadleaf and pine sprays
(`gen_textures.py leaves`, 4.11.1), the bark is darker and the limbs bend; the green band that
ran along streets beside car parks is gone (the ground shader). Compared in eight views of 1950
and 2026 before and after. Each year draws only its own era's cars and lamp posts (`userData.era`,
hidden in `onYear`; all four eras' meshes were drawn every frame before), so the new models cost
fewer triangles a frame than the old.

**For Fable:**
- (realism, the owner's request of 8 December; guidebook 4.26 has The Varsity and the open
  roofs) The Varsity's North Avenue front from a square-on photograph; the same kind of pass on
  other landmarks round the campus;
- the traffic's head lamps at night (a beam on the road ahead), and the lamps' light on walls and
  on cars: the pools light only the ground;
- finer crowns near the camera (more, smaller cards within a few tens of metres) and crowns by
  species (an oak's, a maple's, a magnolia's outline), the leaves by season;
- more kinds of vehicle (vans, buses, lorries; today's taller cars);
- in close views at a car's height, a dotted band along the foot of the kerbs at a grazing angle
  (seen on the software GPU in the 1935 close-ups; probably the gutter against the road surface):
  check on a phone before changing anything.

**Open (the owner's, or anyone with the rights):** the photographs of 1978-2003. They exist by the
thousand in the Blue Print and the *Technique*, which are in copyright (6.23.10); permission from
the Georgia Tech Library's Archives to show them, credited, is the one way to fill those years. A search of Wikimedia
Commons for 1982 and 1987-2003 (6.23.11) found openly licensed pictures only of 1996: thirteen of
the Olympics and Paralympics on campus were added (1996 has 16).

6. The Yearbook's corrections (6.23.12).
   - **1974 prints a copyright notice**, in light type over the photograph on its contents page.
     Its 27 cut-outs are deleted, and `notice_volume()` keeps `merge` from bringing a notice
     volume back from an old cache.
   - Re-captioned: Lyman Hall (1920, was the Carnegie Library), the cross-country start (1928, was
     a shirt-tail parade), the Rose Bowl Memorial Stadium drawing (1929, was Grant Field).
   - Dropped: the 1925 entrance photograph reprinted in 1927, and a credited Atlanta Constitution
     photograph of 1944.
   - Grant Field's card: 77 pictures of the stadium, 104 of the game.

   **Left (Opus or Sonnet):**
   - look at the title and contents pages of 1933–1955 by eye for a notice printed over a picture
     (they were checked by their text only; 1956–1972 by eye);
   - ~~a table of quarter turns in `gen_yearbook.py` for the sixteen cut-outs of 1922–1927 that are
     printed sideways~~ done 4 December 2026 (guidebook 6.23.13): `TURN` and the `turn` stage;
     fourteen turned, the two of 1922 upright already, five captions read from the pages.

5. Grant Field's leftovers (4.14.5), read twice on the 1949 photograph (both readings in the
   Grant Field trace, `reread`).
   - **The "small building by the pool"** is paving. Nothing is drawn.
   - **Fowler Street's group** (`fowler49`): its north wall is at z −99.7, not −106. The hull
     moved; the rest stays as traced, because south of the gabled north range the readings
     disagree.
   - **Knowles stays on the 1911 Sanborn outline.** The photograph's walls fall within 0.1–2.7 m
     of it once its own offset is taken off, so it gives no better outline.
   - **For anyone tracing on sheets 41 and 42:** roofs lean east of their walls by 0.7–3.7 m.
     Read east and west edges from the ends of the shadows.

   **Left:**
   - what stands south of the Fowler Street range: a steep gable and an L-shaped roof, or
     shadows (a third look, or a photograph of the 1950s);
   - the low structure at its north-east corner (90…93 × −103…−99, seen by one reading);
   - the dark area south of the Knowles row (67…86 × 50…74).

8. The audit's map shapes acted on (4.21.1; stretch task 8), each read twice on the USGS editions
   and the county's photographs (the dates agreed).
   - `MAP_AUDIT` in `history.js`, read in `catalog.js`'s loop over `mapLost`: `drop`, `ring`,
     `seen`/`gone`/`why` (the card names the photographs) and `split` (parts that went at
     different times).
   - `t16`/`t17` (North Avenue Presbyterian Church, drawn twice) are dropped. `t18` loses the
     staff of the map's cross.
   - `t20` is split at its north block's south wall (z −851): the rest stands to 2003 (gone by
     2005), the block, `map-t20-n`, to 2006 (gone by 2007).
   - `t23` and `t25` stand to 2008 (gone by 2010); `t24` is gone by 2000.

   **Left:**
   - the outlines of `t23` and `t25`: map blobs that fit their roofs badly (`t25`'s is cut by the
     map's lettering). A re-outline from the photograph of 2000 needs two readings of the
     corners: the second reader's are in 4.21.1;
   - `t20`'s west edge, 3.5–5.5 m west of the roof (one reading).
9. The Neely reactor and the Electronics Research Building (4.21.2; stretch task 9), read twice
   on the USGS editions and the county's photographs (the readings agree on every year, and
   within 1.5 m on the outlines).
   - `lost-neely` is the reactor's dome: a circle 25.4 m across fitted on the photograph of
     2000, 1963 (Fact Books, 87), standing on the photograph of 2006, gone by 2007. One floor
     with plain walls (`look: 'mech'`): the Blue Print's photograph of 1974 shows no windows.
   - `map-t22` (the dome) is not drawn. `map-t21`, the block north of it, stands until 2012,
     gone by 2015; its card says it was part of the centre (`MAP_AUDIT` `what`).
   - The shape at (−345, −661) is `lost-elecres`, the Electronics Research Building (Fact Books
     79, 1965): the Alumnus of November/December 1964 puts it "just south of the Frank H. Neely
     Nuclear Research Center". It stands until 2006, gone by 2007, outlined from its roof on the
     photograph of 2000. `gen_topo.py` names the shape; the Marcus building's card names it.

   **Left:**
   - (Done 7 December, 4.21.3, with the next item.) For Fable (renderer): a dome rise of its own for a record. The reactor hall's walls stand
     taller than its low dome on the photograph of 1974, while `roof: 'dome'` rises half the
     height. The hall is white with vertical ribs; `mech` walls are grey and plain.
     `buildings.js`'s `reactor` branch is now unused and can go.
   - For Fable (renderer, one word): the random rooftop plant lands on domes. `flatRoof` in
     `buildings.js` ("rooftop plant on the bigger flat roofs") leaves out hip, gable and pyramid
     roofs but not `dome`, so a domed record over 300 m² gets boxes at its apex: Neely's dome
     (a render of 1990 shows one) and `seen-crcdome00` (2000–2004), which has had them since it
     was added. Add `'dome'` to the list and render both.
   - For Opus (task 10): the campus map of 1972 draws the Neely block, the dome and the
     Electronics Research Building; the block is shown only from 1983 (the first USGS edition
     that has it). The other 1983 shapes may be on the 1972 map too.
   - `map-t21`'s outline is the map's: only the north half of the building, 4–5 m west of it. The
     readings differ on its east wing's west edge, so it is not re-outlined.
   - Leads not used: Georgia Tech's history of the reactor (the remainder demolished in 2013),
     known only from a search engine's quotation, since the proxy refused me.gatech.edu; the
     American Nuclear Society's "early 2010", which the photographs contradict.

## Latest: the "Fable high" tasks, session of 2–3 December 2026 (where it stopped)

The work list is `docs/playbook.md` section 9, "Fable high". Done in this session, each in its
own commit on `main` (guidebook sections in brackets):

1. Dated parts for map buildings; 3. pitched roofs (earlier commits).
2. Paving and streets that are gone: the Hill's car park and old road of 1949 (`1a14134`).
4. Sanborn sheet 57 registered: the houses and streets west of Plum Street, 1911 (`5c0b0ad`).
   Left: sheet 58's west third (a second fit), sheets 65, 66, 73, 74 (fetched 3 December; the
   `lines` method cannot fit them: see `evidence/west-hemphill/rectified/README.md`).
5. (part) Streets dated by the USGS maps, `gen_streets.py` (4.20, `c0f5ca6`): 56 stretches on no
   edition, four first drawn in 1983, Ferst Drive's corners by eye, the West Campus "from 1966"
   rule removed. Left: 53.9 km read unclear (the runs that matter looked at 3 December); streets before 1954.
5. (part) **The audit of "random buildings" begun** (4.21, this commit): every record has an
   evidence class (`evidenceOf` in `catalog.js`); `node tools/dump_catalog.mjs gatech --audit`
   and `tools/gen_audit.py` write `tools/data/audit_report.md` (counts by precinct and era, the
   map shapes, GT's undated buildings). The 20 unnamed USGS shapes were looked at on the four
   editions and the county photographs 2000–2015. **Findings** (each written in `CHECKED` in
   `gen_audit.py` with a "Next:"; acted on 4 December 2026, Opus task 8, 4.21.1, all but Neely,
   which is Opus task 9, done the same day, 4.21.2):
   - `lost-neely` is on the wrong building: its shape at (−345, −661) is the big flat block that
     stood until 2005–07 (most likely the Electronics Research Building, 1966, the Marcus
     building's site). The reactor dome is `map-t22` (to 2005), its block `map-t21` (to 2012).
     Move Neely there; make the (−345, −661) shape the Electronics Research Building. Confirm
     the building's name from a second source (Archives, Fact Books) before writing it.
   - `map-t20`, `t21`, `t22`, `t23`, `t25` (first drawn 1983) are shown only to 1984 but stand
     on the photographs to 2003–2012: give each its last photograph (a table of ends in
     `history.js`, read in `catalog.js` where `mapLost` records are made).
   - `map-t16`/`t17` duplicate North Avenue Presbyterian Church (already drawn): drop them.
   - `map-t18`'s outline takes in the map's cross: re-outline it.
   - `map-t24`: gone by 2000 (cleared ground on the photograph), not 2002.
   Not started: the app switch "only what a source of this year shows" (accuracy plan 8).
6. Photofit of the 1934–36 oblique (carry the 1949 houses back to 1936): not started.
7. Level 2 facade features: not started.

**A data problem found on the way (important):** Fulton County's image server keeps pixels
square in degrees, so `gen_aerial.py` (which asked for squares in metres) got every tile squashed
north–south about its middle row; a footprint 600 m from that row sat ~100 m off its building.
`aerial.json` (3,235 "first seen on the photograph of …" years) and `roofs.json` were made from
those tiles. A spot check of 18 "standing by 2000" claims far from a tile's middle found three
on a car park or bare ground in 2000; claims near the middle looked right. `fetch` is fixed in
this commit (asks the rectangle's own shape, then stretches). **Re-run the same day** (a later
commit): all 144 tiles fetched again, `analyse`, `decide`, `roofs`. 3,393 buildings dated (2,421 standing by 2000) and 111 extra outlines; against the same catalogue's sourced years the old run was 70% right near the tiles' middle rows and 75% far from them, the new 72% and 86% (on 120 buildings far from the middle against 85). The three bad
claims of the spot check no longer claim 2000. Left (Fable): the 50 sourced buildings still
dated wrongly by the photographs, one by one.

**Done afterwards on Opus (3 December, while Fable was off; one commit each):**
- The two broken tests mended (`yearbook_lb_test.js`, `streets_test.js`).
- The Fact Book disagreements read (report's Reading column). The Campus Recreation Center now
  goes up in stages from the county's photographs (1996 part, whole 2005), with three traced
  structures of 2000 on the wings' ground (guidebook 4.17).
- Sanborn ends from the 1949 photograph: 92 shapes looked at; 19 end by 1949 (`SB_GONE`), 7 stand
  to 1949 (`SB_SEEN`, new); 360 shown to 1954 lie outside the registered mosaics (guidebook 4.14.2).
- The unclear streets: 80 runs where the map of 1954 reads empty looked at on the four editions;
  22 dated in `HAND` (1968: the streets over Terminal Station's yards and others; 1983), 6 on no
  edition (Atlantic Station). Unclear 57.0 to 53.9 km (guidebook 4.20).
- Facades (findings only, `evidence/facades/group-c.md`): the modern buildings' local pictures
  hold no `fac` record (ribbons, screens, renderings); the library's front is the west one but
  stays out (two storeys in 1955); Towers Hall and Tech Tower's attic row need a second picture.
- Sanborn sheets 65, 66, 73, 74 fetched, not fitted: the 1911 grid inside Ferst Drive's loop is
  gone, so each sheet keeps at most a corner of one surviving street (Marietta, McMillan north of
  z −515, Hemphill north-west of Ferst Drive). Fit them on the USGS 1954 grid or on the 1949 mosaic
  registered first (`evidence/west-hemphill/rectified/README.md`): Fable.
- Greek houses from the Blue Prints' text (guidebook 4.9h, `evidence/greek-row/chronology.md`):
  five map-dated houses moved earlier on the chapters' own records (Sigma Nu 1951, Delta Sigma Phi
  1955, Kappa Sigma 1960, Sigma Phi Epsilon 1967, Phi Kappa Tau 1967–68); Theta Chi's old pool
  house traced (1957–2002); Chi Psi, Delta Upsilon, Pi Kappa Phi, Phi Kappa Theta from 2000 and Phi
  Mu from 2005 on the county's photographs; Alpha Sigma Phi's label fixed. **Left for Fable**:
  Sigma Chi is shown from 1954 (USGS) though the 1972 map draws another shape (today's is later;
  done 4 December, Opus task 1: today's house from 2000, the house of 1952 as `LOST72` `sigmachi`);
  Kappa Sigma's floor of 1993–94 is drawn in every year (a height stage); Delta Upsilon's 1972 house
  (`du72`) had an addition in 1976, so its outline after then is not known; Kappa Alpha's
  "crumbling little manse at the corner of Fifth and Techwood" (1967) may be `ka72` (from 1954).
- Openverse re-run: started, but the anonymous allowance (1,000 requests a day) was spent (6 left,
  throttled about 4.6 hours); the cache had 23 queries. Re-run `gen_openverse.py` after the reset,
  then review the new photographs before committing `openverse.json`.

Scratch helpers from this session were in the container only (not committed): a sheet maker that
puts the four USGS editions and the county photographs side by side round a record. Rebuild it
from `tools/gen_topo.py` (`fetch`, `resample`, `shifted`) and the corrected request in
`gen_aerial.py` `fetch` if needed. The download User-Agent is the generic one (CLAUDE.md).

## Where things stand

Live at `gatech/` (on `main`). Georgia Tech's campus in any year 1885–today: about 6,000
buildings dated from sources, tours, Your Tech years, Street View, walking directions, people and
traffic by era, yearbook and archive photographs on the cards. Every choice and its reasons are in
`campus-guidebook.md`; pitfalls in 10.2, open items in 11.1, changelog in 11.2.

Earlier on 1 December (guidebook sections in brackets): Fact Book dates (4.7.3b); the Sanborn
neighbourhoods of 1899 and 1911 (4.8b); Your Tech years (6.15); the GT switch (6.16); notes on the
2000 and 2014 jumps, which are sources, not booms (6.17); weathering (5.14); street names (6.18);
the 1972 campus map dating Greek houses (4.7.10); the loading screen (6.19); the owner's feedback
pass: fixed-size year bar, quick and full tours, toolbar order, Fly without mouse capture (6.20).

## This session (latest last)

1. **People and traffic follow routes through junctions** (5.10c): route graphs of the walks and
   arterials, routes resampled into a float texture, headings turning through corners; cars no
   longer pop at every segment end. Phone heap still 199 MB.
2. **Yearbook photographs 1956–1970** (4.9d): 5 added (the Coliseum 1958 and 1964, Van Leer 1966
   and 1969, Howey's first, 1968). Captions after 1955 rarely name buildings; the fraternity
   pages draw their houses rather than photograph them.
3. **First-visit review** (6.21), desktop and iPhone 13, and fixes:
   - phone: the Places sheet closes when the visitor taps the toolbar or changes mode; the Tour
     menu opens above the year bar instead of over it;
   - the long dark "shadow" across the empty 1885 field was the stadium bowl's wall: the bowl is
     now cut only from 1913 (a patch of the natural hillside before);
   - the opening playback from 1885 says what it is doing;
   - search ignores bracketed citations ("library" no longer finds every Sanborn building), and
     the unnamed Sanborn buildings are out of the Places list;
   - the overview of today is closer and steeper (less sky and haze);
   - the source notes in plainer words, and not when the site jumps the clock itself (Your
     years, a place, a tour);
   - street names keep off the header and open sheets; "tap" wording in Street View on touch;
   - shaders compile behind the loading screen before "Ready"; "Sun's date" in More.
4. **Review follow-ups** (6.22): today's street names are not written before 1950 unless the
   1911 Sanborn sheets write them (no Tech Parkway in 1885); the labels switch says "Labels"; the
   toolbar fits every width (time of day under More below 1240 px, 2 December). The county assessor still resets the connection (tried again).

5. **Blue Prints 1971–1977** (4.9e, 2 December): the Boggs Building's first photograph (1971);
   1973 and 1975–77 are copyrighted; ΦΚΣ's card quotes the 1972 "Old House — R.I.P. 1948-1971".
   The county assessor still resets the connection (2 December).
6. **The Alumnus magazine 1940–1977** (4.9f): five photographs for the Daniel Laboratory, the
   Rich Computer Center, the Cherry Emerson Building and Skiles.
7. **Photographs from everywhere** (4.9g, owner: "as many photos as possible ... search literally
   everywhere"; "cite photos if it means you can use them"): Openverse (Flickr, Commons; 149 for
   47 buildings), the archives' photographs before 1906, the Atlanta History Center, the LoC 1909
   panorama, the Technique (Crosland, Knowles), the University System's *System Summary* (Weber's
   and Mason's renderings, 1966–67). The cards merge every source (`commons.json`,
   `openverse.json`). Wikimedia Commons refused every request from the build machine (429 for
   hours, also with the site's address as contact); `gen_commons.py` resumes from its cache.

8. **The Yearbook** (6.23): a book button on the year bar (and Y) opens the year's pictures by
   tab (News, Campus, Student life, Sports): Blue Print photographs cut out automatically
   (1908-1974), Technique front pages (1911-1977), Alumnus covers and photographs, the archives'
   photographs before 1906, the System Summary, and every dated building photograph.
   Rebuilt the same day (6.25): a shelf with a spine for every year on top, index tabs, and the
   year as a story (one picture at a time, rolling on to the next year with pictures) or a grid.

9. **Georgia Tech only**: Giza, the Colosseum, the Eiffel Tower and Petra deleted (git history
   keeps them); the root page redirects to `gatech/`; the textures borrowed from the Colosseum
   moved into `gatech/textures/`; README, CLAUDE.md and the tools trimmed to match.

## Next steps, most useful first

**Since 29 December 2026 the order of work is `docs/game-plan.md`**; the lists below are the evidence still owed, which its phases 4 and 5 draw on.

**For the visitor (from the review, not done yet)**

A. **Check the changes on a real phone**: the opening (1885 playback and its note), the closer
   overview, the Places sheet closing, loading time with the shader compile. The build machine's
   software WebGL is too slow to judge feel or timing.
B. **Your years and Help on phones** sit under More (the toolbar has six slots at 390 px). If
   Your years should be one tap away, it could replace Fly on phones (Fly is awkward on touch).
C. **Street names in early years**: done as a stop-gap (6.22); Tech Parkway still shows in 1950.
   The real fix is dating the streets (11.1).
D. **The toolbar between 861 and 1239 px**: done (6.22); `tests/toolbar_test.js`.

E. **The Yearbook** (guidebook 6.23, the rebuild in 6.23.7-6.23.9, the working folder `yearbook/`).
   Done 2 December 2026: every picture reviewed by eye (`yearbook/findings/`), card photographs
   only of campus buildings, caps per kind, two or three sourced highlights a year, 1946-1977 filled
   (Blue Print, Alumnus), 1978-2026 from Wikimedia Commons (347 candidates, about 290 kept),
   Grant Field's card with the stadium and the game. 2,097 pictures for 118 years.
   **Still open**: the years with nothing free to show (1885-1887, 1894, 1896, 1906-1907, 1982,
   1987-1995, 1997-2003; see `tools/data/yearbook_report.md`): leads in `yearbook/sources/`
   (more student-newspaper scans on Commons under "PD US no notice 1989"; the 1978-1988 Technique
   checked page by page for a notice, which needs the owner's decision on rights; Flickr sets once
   Openverse answers again). The cutter's faults (11.1). A new picture: `gen_yearbook.py <stage>`,
   `yb_review.py sheets OUT <years> --new --items-only`, review it into a `review-*.tsv`, `clean`,
   `merge /tmp/cat.json`, `stamp.py`; commit only the reviewed pictures' files.

**History and data**

0. **The Greek houses the owner remembers from the 1980s** (17 of 37 stand in 1985). Ask the owner
   which chapters and where (a recollection is a source here, as for ΦΚΘ). The Blue Print
   fraternity sections of the 1930s–1970s give some chapter addresses (Chi Phi "its present house
   at 720 Fowler Street", 1956–57, matches the 1929 house in OpenStreetMap): match addresses to
   footprints (OSM addresses are in the raw download, `tools/.osm-cache/*.osm`).
1. **Date the 1984–1999 buildings and the undated ~1,000; shrink the 2000 and 2014 jumps.** The
   Fulton County assessor's *year built* would date most; `iaspublicaccess.fultoncountyga.gov`
   still resets the connection from the build machine (tried again 1 December). Try it first on
   any new network. USGS 1993/1999 orthophotos would move the 2000 wave earlier; many of the 2014
   wave may stand on the 2000 photograph (re-run the aerial comparison; 1.3 GB cache).
2. **The chapters' houses of 1999 that are gone**: two traced (the Delta Upsilon and Kappa Alpha
   lots, `LOST72`, 4.7.10). The rest were looked at and left (report): ZTA and ΑΓΔ need
   the 2003–2008 photographs first (the 2000 photo shows buildings that are neither the 1972
   houses nor today's); TKE's 1972 house may be part of today's. `tools/data/map1972_report.md`, "Open"; then read
   the rest of the 1972 map (Home Park, Techwood).
3. **More Sanborn sheets of 1911** (would replace the schematic West Hemphill houses). Volume 1
   sheets **57, 65, 66, 73, 74** cover West Hemphill (Hemphill Avenue, State Street, West Third
   to Fifth Streets, McMillan, Marietta), 56 lies south of them and 79–80 north (Tenth Street,
   Home Park); 67–72 and 75–77 are west of Marietta Street (Exposition Cotton Mills); 60 is east
   of the Connector. The IIIF images are at `...g3924am_g0137819110` + `1:01378_01_1911-00NN`
   (image number = sheet number). **Sheet 57 is done** (3 December, guidebook 4.19): fitted on
   the centre lines of three streets that still run where the sheet draws them (`lines` in the
   sheet's entry; no crossing survives), 96 buildings and five streets. The others by the same
   method: find two or three streets on each sheet that still run on their lines (State Street
   north of Tech Parkway, Marietta Street, Hemphill Avenue north-west of Ferst Drive, Tenth
   Street), or tie a sheet to its fitted neighbour by the street they share. The USGS map of
   1954 is only a check (5 m).
   **Left on sheet 57's ground** (`evidence/west-hemphill/rectified/differences.md`): sheet 58's
   west third is 7 m out against the photograph of 1949 and needs a second fit (and Sanborn
   numbers that survive a moved outline: today they are kept by identical outline); the
   photograph of 1949 must be fitted on this ground (it is 7–16 m out west of x −300) before the
   houses it shows gone are recorded; the Greybar Electric Building's west 28 m are later than
   March 1949; today's car parks and drives there have no years.
4. **Ends for 402 Sanborn buildings** shown only through 1911 or 1954 (1928/1949 aerials at Georgia
   State, or the 1932/1950 Sanborn volumes if a scan turns up). 3 December: all 92 inside the
   registered 1949 mosaics looked at (19 gone, 7 standing to 1949, guidebook 4.14.2); 360 shown to
   1954 remain, outside them.
5. **More photographs** (4.9g). First: run `python3 tools/gen_commons.py /tmp/cat.json` from a
   network Wikimedia does not throttle (categories matched for 48 buildings, 1,431 geotagged files
   over the campus are waiting), then `gen_openverse.py` again after its daily reset (the
   photographers' full sets in `CREATORS`, the chapter houses by chapter name). Not yet identified:
   the 1936 WPA "Chemistry Building" photographs (DLG, public domain; probably Emerson's
   addition). The Electronics Research building (1965, Fact Book 79) needs a footprint.
   Earlier note: photographs were missing for about 44 campus buildings of before 1975 (Emerson, Couch,
   Howell, Harrison, the 1961 and 1969 dormitories, Crosland Tower, Weber, the Greek houses).
   The Blue Prints are read through 1977 (4.9d, 4.9e: Boggs added; 1973 and 1975–77 print a
   copyright notice, and from 1978 all are protected). The Alumnus magazine 1940–1977 is read too
   (4.9f: Daniel, Rich, Cherry Emerson, Skiles). Next place to look: the Technique, the student
   weekly (search its text by building name; issues before 1978 without a notice). The Fact Book's "Electronic Research" building (1965, last listed 2007) has a 1974
   photograph but no catalogue record: give it a footprint first (2000–2007 aerials, 1972 map).
6. **Storeys from the Sanborn sheets** need OCR; heights are by material and size now.
7. **People**: traffic does not stop at signals or behind cars; walkers pass through each other.
   The owner said people are fine for now.
8. (done 3 December) **The Fact Book disagreements**: each read (`tools/data/factbook_report.md`,
   Reading column). The Recreation Center now goes up in stages (guidebook 4.17); Bill Moore,
   Nelson-Shell and Heffernan keep their sourced years for want of a third source.
9. Smaller: the stadium's upper-deck corners end square; the Clark Howell rows by Gresham Street;
   weathering by age only (a `cleaned` year could reset it).

F. **The accuracy plan** (3 December 2026; `docs/accuracy-plan.md`, guidebook 4.14). The owner
   compared 1952 with a photograph and found the stadium wrong ("I can't turn this in"). The
   answer is a method, piloted on Grant Field: collect every picture into `evidence/<precinct>/`,
   register it to the frame, trace it, model from the trace, and render the model through the
   photograph's own camera to compare. Done for Grant Field: the stadium of every era from its
   pictures, four neighbours, three street rules, the blueprint. The sheet to show the owner:
   `evidence/grant-field/fits/bp1952-p6-aerial.sheet.jpg`. What is left there is in the plan's
   section 9; the order of the other precincts in section 5 (the Hill next); streets, open ground
   (Peters Park), facades and the audit of "random buildings" in sections 6-8. The agents' reports
   that nobody has acted on yet: `evidence/grant-field/rectified/differences.md`,
   `observations-repo.md` (four caption or rights corrections for the yearbook pictures, among
   them the Rose Bowl Field drawing shown on Grant Field's card and the 1974 Blue Print's
   copyright notice; acted on 4 December 2026, guidebook 6.23.12), `observations-archives.md`.
   Also open: `tests/streets_test.js` fails on the phone layout ("few names in 2026": one name
   shown, two wanted); it failed the same way before this work (checked on the commit before it).
   **Second and third precincts, first pass** (3 December, later; guidebook 4.14.2): the Hill
   (`evidence/hill/rectified`: Sanborn 1899 and 1911, the 1949 photograph, USGS 1954–83, the
   county's 2000 and 2022) and the blocks east and north of the stadium
   (`evidence/east-dorms/rectified`, on the pilot's sheets). Each `differences.md` ends with
   "Acted on" and "Still open": the model lost 22 phantom houses, got the Shop and Hightower on
   their own outlines and 22 roofs of the 1949 photograph. Techwood and Brittain Drives north of
   Third Street now wait until 1936 (an oblique photograph of 1934–36; a map of the 1920s would
   say more). Most useful next there: the smaller car parks and drives of 1949 (the big one, Coon's parts and Hinman are done: below), the houses of 1949 read
   with low confidence, sheet 58's west third (7 m out: item 3), and `yearbook_lb_test.js` (looks for
   `.yk-item`, a class the rebuilt Yearbook no longer has).
   **Facades** (plan section 7, guidebook 4.15): the mechanism is in (`fac` on a history entry:
   bay width, window share, sill and head, arched heads, a different top storey). No records
   yet: the next step is to count bays and read window shapes on the photographs
   (`gatech/img/hist/`, `photos.json`) for the historic core first (Tech Tower, Carnegie, Lyman
   Hall, French, Swann, Savant, Knowles, the Shop, Brittain, the dormitories of the 1920s), one
   agent per group of buildings, each value with the photograph it was counted on.

   **Pitched roofs** (3 December, last; guidebook 4.16): the fourteen roofs the facade readings
   found flat against their photographs, and Harrison Hall, are fitted to the lidar survey of
   2018 (`tools/gen_roofs.py`: a hipped roof over any outline, gable ends, a deck; eaves and pitch
   by least squares; `gatech/data/pitched.json`; sheets in `evidence/roofs/`). 23 of 35 units came
   out pitched; what stayed flat or unfitted is in `evidence/roofs/README.md` (the Alumni House
   first: its OpenStreetMap outline sits 3 m west of the roof the survey shows). (The Alumni House done 8 December, guidebook 4.16.5: `OUTLINE_MOVE`.) (Eleven more by a scan of the survey, 4.16.6; left: Howell Hall, Brittain Dining Hall and the North Avenue Apartments' big block, which want cuts.)

   **Buildings in parts** (3 December, last; guidebook 4.17): `stages` on a history entry draws
   a building unit by unit until the year it stood whole, without a demolition between. Coon:
   front and west wing from 1911 (the New Shop Building); Hinman: laboratory 1939, Calculator
   building 1947, joined 1951. More candidates will come from the sheets (data only).
   **Paving that is gone** (3 December, last; guidebook 4.18): `OLD_GROUND` draws a traced
   car park or yard for its years in the road mesh, with cars on the rows the picture shows;
   old streets can begin as well as end. The Hill in 1949: the car park of 250 cars west of
   the library's ground (to 1958), the road across today's Tech Green (to 2000/2011), Cherry
   Street north of Fourth (to 1952); Plum Street north of Third ends in 1949. The smaller car
   parks and drives of 1949 are not traced.

   **Sheet 57 and the streets west of Plum Street** (3 December, last; guidebook 4.19): the
   Sanborn sheet of 1911 west of Plum Street is in, fitted on the lines of State Street, North
   Avenue and Marietta Street: 96 buildings (the Randall Brothers planing mill and lumber sheds
   named from the sheet) and Hemphill Avenue, Plum Street's last block, West Third Street,
   Wallace Street and Technical Place, each shown through the last USGS map that draws it. Tech
   Parkway and Ferst Drive's stretch there wait for 1973 (`STREET_FROM` with `name`). Today's
   walks, drives and car parks are no longer dated by demolished neighbours' houses. What it
   found and left: item 3 above, and `evidence/west-hemphill/rectified/differences.md`.

   **Streets by the USGS maps** (3 December, last; guidebook 4.20): `tools/gen_streets.py`
   reads the four editions along every street of today's map and writes `data/streets.json`.
   Shown later than before: 56 stretches no edition draws (from the first dated building
   beside them, not before 1984; on 4 December 58 of the 64 such stretches were dated on the
   county's photographs instead, 4.20.1) and four first drawn on the revision of 1983; Ferst Drive's
   south-west corner and north-east curve (1973, by eye). Shown earlier than before: West
   Campus's old streets (the "from 1966" rule is gone; the map of 1954 draws them). A reading
   "first drawn on a revision" is written only after a look at the sheet (`REVIEW` in the
   tool). Left: the unclear quarter of the streets, the years before 1954, street names by year.

## How to pick up

Read `CLAUDE.md`, then `docs/playbook.md` (the method as a checklist, and the outstanding work
sorted by which model suits it), then the guidebook's checklist (10.1) and pitfalls (10.2). Run
`python3 tools/stamp.py gatech` before every commit; run the tests in `tests/README.md` from a
scratch folder (at least `tour_test.js main tour`, `phone_ui.js`, `perf_phone.js`). Work on the
session branch; the owner has authorized pushing to `main`.
