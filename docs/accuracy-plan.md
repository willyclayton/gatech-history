# Accuracy plan: every year should look like its photographs

Written 2 December 2026 after the owner's review of 1952 ("This is not acceptable. I can't turn this
in"). The aim: put any dated aerial photograph, map or screenshot beside the model of the same year
and see the same place: the same buildings in the same outlines, the same streets and paths, the
same shapes. This plan says what was wrong, the method that fixes it, the pilot that proves the
method (Grant Field, section 4), and the order in which the rest of the campus follows.

The method's how-to is in the guidebook, 4.14; the evidence is in `evidence/` (its `README.md`).

## 1. What the owner saw, and why the model was wrong

| What the owner saw (1952) | Why |
|---|---|
| The stadium is four straight stands; the photograph shows a horseshoe with a track | The stands were drawn from a list of dates ("west 1913, south 1925"), with no source for their **shape**. A date table cannot say that the south stand is a curve |
| Buildings that touch the stadium, a small building by the gymnasium, the road behind the west stand are missing or misplaced | Lost buildings are rectangles placed from a sentence ("it stood at the north end of the stadium"). Nothing measured them |
| The blueprint draws the Heisman Gymnasium dashed in orange in 1952 | A style for "gone today" that reads as "not there". Fixed: a building that stood in the year is drawn as standing |
| Streets exist in 1885 that were not there | Streets are today's map (OpenStreetMap), shown in every year unless a rule holds them back. Techwood Drive is drawn in 1900; the 1911 fire-insurance map shows no street there and Kimball Street running through what is now the field |
| "Random buildings" all over the campus | Four kinds: today's outlines used for buildings that were smaller then; undated buildings shown from the first map that happens to draw them; map shapes kept that were not buildings; schematic houses. None was ever checked against a picture of its year |
| Facades do not look like the buildings | Every wall is one of about fifteen procedural "looks" chosen by material. No building's own bays, storeys, arches or colours are recorded |
| Peters Park never changes into the parking deck | The ground is today's land cover; open spaces, courts, fields and car parks have no history of their own |

One root cause: **the model was built from dates, and never compared with pictures.** The rule
"never show a guessed date" is kept; what was missing is its twin: **never show a guessed shape.**

## 2. The method: one loop, per precinct, per era

A precinct is a block or two that one photograph covers (Grant Field and its edges; the Hill; the
east dormitories). An era is a span in which the precinct did not change much, anchored on a
picture or map of a known year.

1. **Collect** everything that shows the precinct: maps, vertical and oblique aerial photographs,
   ground photographs, drawings, and the texts that date changes. It goes in the **evidence bank**
   (`evidence/<precinct>/`): a catalogue entry per item with its year and how it is known, the
   camera's position, what it shows and what it proves, its rights, and a copy when the rights
   allow. Nothing found is thrown away; the next precinct reuses it.
2. **Register** each picture to the model's frame, so that it can be measured:
   - maps and vertical photographs: resampled into the frame on control points
     (`tools/gen_rectify.py`), with the residuals recorded;
   - oblique photographs: the camera is solved from control points on buildings that still stand
     (`tools/photofit.py fit`), which turns every pixel into a ray in the frame.
3. **Trace** what the registered picture shows, in metres: outlines of buildings and stands,
   streets, walks, tracks, walls; heights from the lean of walls and the length of shadows.
4. **Model** from the traces: outlines replace rectangles; each change gets its dated piece; what
   no source shows is not drawn (or is drawn and labelled schematic, as before).
5. **Compare**: render the model through the photograph's own camera
   (`tests/photo_match.js render`) and lay the two side by side (`photofit.py compare`). A reviewer
   who did not build the model lists every difference. Each difference is fixed, or written down
   with the reason it stays (no source for it; beyond what the renderer draws).
6. **Record**: the precinct's sheet goes in the bank (`fits/`), the card of each building names the
   picture its outline came from, the guidebook gets what was learned.

### The roles (agents), and what each hands over

| Role | Does | Hands over |
|---|---|---|
| Historian | reads the texts (yearbooks, alumni magazine, student paper, preservation plans, structure reports) | `chronology.md`: what stood when, with the source's words; a list of what no source says |
| Picture classifier | looks at every picture already in the repository | catalogue entries: year, viewpoint, what is visible, counted facts (rows, arches, towers) |
| Archive finder | searches the archives the network reaches for aerial and high views, plans, maps | catalogue entries and cached originals, with rights |
| Map expert | registers maps and vertical photographs, traces them, lists differences from the model | `rectified/*.png`, traces, a list of missing buildings and phantoms per year |
| Photo fitter | solves oblique photographs' cameras, traces, measures heights | `fits/*.json`, traces, comparison sheets |
| Modeller | turns traces into dated pieces; extends the renderer when a shape cannot be drawn | data and code |
| Facade and texture | per building: bays, storeys, openings, roof form, colours from photographs | a facade record per building (section 7) |
| Reviewer | compares render and photograph, without having seen the model being made | the list of differences; the sign-off |

Two rules for the agents, learned in the pilot: each writes its own file (no two write one file);
and the main session reviews what comes back before any of it is committed (CLAUDE.md).

## 3. What "accurate" means (the acceptance test)

For a precinct and a year with a registered picture:

- **Nothing missing, nothing extra.** Every building, stand, street and main walk on the picture
  is in the model, and everything in the model is on the picture, or the difference is explained
  on the card ("not on the photograph of 1949: hidden by trees").
- **Position**: outlines within 2 m of the trace (within the registration's own residual).
- **Height**: within 10%, or one storey.
- **Shape**: roof form (flat, gable, hip, sawtooth), wings and courts right; curves are curves.
- **The sheet**: photograph, render and blend side by side, reviewed, kept in `fits/`.

Years between two pictures show the earlier state until a source dates the change.

## 4. The pilot: Grant Field

Run on 2-3 December 2026, on the block between Fowler Street, Third Street, Techwood Drive and
North Avenue. What each step of the loop produced:

| Step | Produced | Where |
|---|---|---|
| Collect | a chronology of 58 dated statements with their sources' words; 55 pictures from the yearbooks and the alumni magazine already in the repository, classified; 102 items found in the archives (28 oblique and 3 vertical aerials among them) | `evidence/grant-field/chronology.md`, `catalog-repo.json`, `catalog-archives.json`, the two `observations-*.md` |
| Register | nine sheets in the frame: Sanborn 1899 and 1911, the aerial photograph of 1 March 1949 (median residual 0.6 m), USGS 1954-1983, the county photographs of 2000 and 2022; the camera of the 1952 oblique (18 points, median 2.7 m) | `evidence/grant-field/rectified/`, `fits/bp1952-p6-aerial.json` |
| Trace | the stadium of 1949 and the athletic field of 1911 in metres; a list of what the model lacked and what it had too much of, year by year | `rectified/*.trace.json`, `rectified/differences.md` |
| Model | the stadium as dated pieces (below); four lost buildings re-outlined or added; three street rules | `gatech/js/data/stadium.js`, `stadium.js`, `data/history.js` |
| Compare | the model rendered through the 1952 photograph's camera, beside the photograph | `fits/bp1952-p6-aerial.sheet.jpg` |

What the pictures changed in the model:

- **The stadium is pieces with dates and sources**, drawn by one routine that sweeps a stepped
  profile along the front row's line: straight (the side stands), curved (the south stand of 1925,
  whose rows are cut off by its flatter outer wall: 28 m deep at the ends, 18 m at the middle), or
  bent (the grandstand of 1911). Each piece says how far to trust its shape: *measured*, *counted*
  or *placed*.
- **1905-1912**: an open field with the wooden stands the map of 1911 letters: a bent, roofed
  "Grand Stand", "Open Seats" at the north and east, benches round a court. The tracing had drawn
  them as houses.
- **1914-1946**: the first concrete west stand (23 rows of 30 in by 14 in) 30 ft behind today's
  front, under its timber cover from 1915; a wooden east stand until 1924; then the concrete east
  stand with its arcade of round arches on Techwood Drive and the curve of 1925; the cinder track.
- **1947-1957** (the owner's 1952): the new west stand with its cross-aisle, five vomitories, the
  press level on its cantilever, round ramps at both ends and three light masts; the quarter-mile
  track 3 m east and 10 m south of today's pitch, its north curve a few metres from the swimming
  pool; the sprint straight to Third Street.
- **1958-2002**: the north stand, the steel east deck of 1962 and the west deck of 1967 (both still
  stand: sized by the 2018 lidar), the south stand gone after the 1985 season, the track last
  heard of in 1984.
- **The neighbours**: the Heisman Gymnasium was one rectangle 7 m too far west; it is now the hall
  and, as its own record, the swimming pool of 1939. The Naval Armory is T-shaped and 11 m longer.
  The building the owner missed is the Athletic Association Building of 1941, which no source in
  the model knew of; it stood until the rebuilding of 2001-03.
- **Streets**: Fowler Street runs behind the west stand until the deck of 1967 was built over it;
  Techwood Drive past the stadium appears in 1922 (the map of 1911 has no street there); the stub
  of Kimball Street into the field ends in 1913. Today's plazas round the stadium wait for 2003.
- **The blueprint** draws the stands and the track of the year, the old streets, and every
  building that stood as standing.

## 5. Roll-out: precincts, in order

Ranked by how many visitors look there and how wrong it is now.

| # | Precinct | Why | Anchor pictures known so far |
|---|---|---|---|
| 1 | Grant Field and its edges | the pilot | Sanborn 1911; Blue Print aerials 1952, 1961, 1974; sketches 1925; HABS aerial 1940 |
| 2 | The Hill (Tech Tower, the shops, Knowles, the old YMCA, Fowler Street) | the oldest buildings; the Shop and Knowles are rectangles now | Sanborn 1899 and 1911; the 1909 panorama; the 1952 aerial's top third |
| 3 | East dormitories and Techwood Drive (Brittain, Brown, Harris, the 1947 halls, Techwood Homes) | on the 1952 aerial already fitted; Techwood Homes is traced from its 1934 plan | Blue Print 1933, 1952; HABS 1940; the 1934 site plan |
| 4 | Peters Park (now the Peters Parking Deck) and the south-west corner | the owner named it; open ground has no history in the model | to find: campus maps 1912-1972, aerials |
| 5 | North of Third Street (Rose Bowl Field, the fraternity rows, the Coliseum) | many undated houses | the 1972 campus map; USGS 1954 |
| 6 | The 1950s-60s campus west of Cherry Street (Skiles, the library, Tech Green) | Hightower and the textile buildings are approximate | Fact Books; Blue Prints 1956-1970 |
| 7 | West Campus and the cleared West Hemphill neighbourhood | schematic houses now; Sanborn 1911 sheets 57-74 are waiting (handoff, 3) | Sanborn 1911; USGS 1954 |
| 8 | Home Park, Tech Square, Midtown, Downtown | the city round the campus; lowest priority, largest area | county photographs 2000-2022; Sanborn |

Each precinct is one run of the loop: about one session, with the agents above in parallel.

Progress (3 December 2026): precinct 1 done (section 9). Precincts 2 and 3: the vertical sheets
are registered and compared, and the findings that held up on a second look are in the model
(`evidence/hill/rectified/differences.md`, `evidence/east-dorms/rectified/differences.md`, each
with "Acted on" and "Still open"). Not yet done there: obliques and photo fits, streets and
paving by year, heights, facades.

## 6. Streets, walks and open ground

Streets get the same rule as buildings: **a street is shown from the first source that shows it**.

1. Read off each map, in order, which streets it draws: the 1886, 1892, 1899 and 1911 Sanborn key
   maps and sheets; the 1892 bird's-eye view; the USGS map of 1954 and its photorevisions; the 1972
   campus map; the county photographs from 2000. A table `STREET_FROM` (street, stretch, first year
   seen, last year seen, the source) replaces today's "every street in every year".
2. A street no early map covers is shown from the first map that does, and the card or the note
   says "on the map of 1911", never an opening year no source gives.
3. Streets since closed (Kimball Street through the stadium, Fowler Street behind the west stand,
   the West Hemphill grid) are already kept from the Sanborn sheets; they get first years the same way.
4. Walks and drives inside the campus come from the registered photographs of each era (the 1952
   aerial shows the walks of the east dormitories exactly); between pictures they follow the
   buildings they serve, as now.
5. Open ground (Peters Park, the drill field, Rose Bowl Field, courts, car parks) becomes dated
   pieces like the stadium's: what it was, from when, from which source.

Progress (3 December 2026): the USGS step of 6.1 is done by `tools/gen_streets.py` (guidebook
4.20): the editions of 1954-1983 read along every street of today's map; what no edition draws
and what a revision first draws is dated, the campus's own new streets by eye. Still to do: the
Sanborn key maps and the bird's-eye view (the years before 1954), the 1972 campus map, the
county photograph of 2000, and the table of last years for streets since closed.

## 7. Facades: how detailed, and in what order

Four levels, each a step up in work for each building:

| Level | What | Cost | For |
|---|---|---|---|
| 0 | a "look" by material (today) | none | the city round the campus |
| 1 | a **facade record** per building: storeys, bay width, window height and head (flat, arched, Gothic), door positions, wall and trim colours sampled from a photograph, roof form and pitch | a few minutes per building from one photograph; drawn by the existing shader from the record | every campus building (about 250) |
| 2 | modelled features the shader cannot draw: arcades, towers, porticos, bay windows, dormers, press boxes, buttresses | an hour or more each; as dated pieces like the stadium's | landmarks: about 30 |
| 3 | the photograph itself as texture, where a square-on, free picture exists | per face; memory on phones | a handful, at eye level |

The renderer keeps one mesh and one shader for buildings (phones: 199 MB heap): Level 1 adds a few
numbers per building to the per-building texture, not geometry. Level 2 pieces are separate small
meshes on the clock. The order follows the precincts.

## 8. The audit that removes "random buildings"

Every record gets an **evidence class** for each year it is shown: *on a registered picture of that
era*; *sourced date, outline from today*; *seen on a map only*; *schematic*. Then:

- a report per precinct and era lists the records in the last three classes, to be checked against
  that era's picture: confirmed, re-outlined, re-dated or removed;
- map shapes that were kept without a name ("Building", from the USGS sheets) are checked first:
  they are the likeliest phantoms;
- a switch in the app, "only what a source of this year shows", lets the owner see the difference.

Progress (3 December 2026): the evidence classes and the report exist (`gen_audit.py`,
guidebook 4.21); the unnamed USGS shapes were checked first, as planned: no phantoms, but one
lost building on the wrong shape (Neely), five ending decades early and two duplicates, all
written down and not yet acted on (handoff). The switch is not built yet. (4 December: the
duplicates, `t18`'s outline and the ends acted on, each read twice: `MAP_AUDIT`, guidebook
4.21.1. Neely is Opus task 9, done the same day: the dome is Neely and the shape it sat on the
Electronics Research Building, guidebook 4.21.2.)

(7 December: the switch is built, guidebook 4.25: a box in the menu, `?source=1`. Its first
finding: West Campus's walks and car parks in 1950, which the schematic houses had hidden.)

## 9. Pilot results

**Does the method work?** Yes: the 1952 sheet (`evidence/grant-field/fits/bp1952-p6-aerial.sheet.jpg`)
shows the same horseshoe, track, stands, gymnasium, pool, armory, office building and streets in
the photograph and in the model, in the same places.

Against the acceptance test of section 3, for Grant Field in 1952:

| Test | Result |
|---|---|
| Nothing missing | Not yet. The North Avenue front is in (a straight stucco wall of eleven gateways between two towers; the towers are plain blocks: their curved Mission gables, windows and the six flagpoles are not drawn; the two "booths" traced on the 1949 photograph are these towers). Missing: the wooden seats at the north end on game days; the walled yard and terraces north of the west stand; the scoreboard; goalposts. (The "small building by the pool", 150..159 x -79..-71, is paving: two readings of the 1949 photograph agree, 4 December 2026, guidebook 4.14.5) |
| Nothing extra | Passed in the block (the map expert found no phantom in 1949, 1954, 2000 or 2022) |
| Position within 2 m | Passed for everything traced on the 1949 photograph, with one caveat: that photograph's own fit is up to 3 m off toward the west stand |
| Height within 10% | Not measured: the stands' rakes are from the texts (west) or assumed (east and south: riser 0.33 m); the buildings' heights are as before |
| Shape | Passed for the stands and the three buildings; the gymnasium's roof form is not checked |
| A reviewer who did not build it | Not done: the comparison was made by the session that built the model |

Pieces that are **placed**, not measured (each says so in `data/stadium.js`): the first west stand's
length and the track before 1947 (a vertical photograph of 1937-46 is in the cache, not yet
registered: `gta-vac369-04`); the wooden east stand of 1914-24; the north stand of 1958; the
positions of the floodlight towers of 1950 and the lamp racks of 1962 and 1967. The eight lattice
towers of 1929 are not drawn.

What the pilot found that the method must carry to the next precincts:

1. **A vertical photograph beats everything.** One registered aerial gave every outline in the
   block to a metre. Look for one per era first (Georgia State University's aerial surveys of 1949;
   the county's from 2000).
2. **Shadows are not buildings.** The first reading of the 1949 photograph took the black strips
   north of the gymnasium and the armory for roofs (they are shadows 12 m long): two readers
   disagreed, and the picture settled it.
3. **A camera fit of 2-3 m is enough to compare**, not to measure: obliques confirm and count
   (arches, vomitories, masts); positions come from vertical sources.
4. **Today's ground shows through**: the land-cover map painted today's streets and plazas in every
   year. Streets and paving now wait for a first year where a source proves they were absent
   (`STREET_FROM`, `GROUND_FROM`); the rest of the campus needs the same reading, map by map.
5. **A rendering fault hid in plain sight**: campus buildings without a measured roof colour were
   speckled black on some graphics chips (a flag read with `mod` on an interpolated number).
   Comparing against a photograph made it obvious.
6. **Other findings of the agents, not yet acted on** (in `rectified/differences.md` and the
   `observations-*.md` files): Knowles Dormitory has the wrong shape and lies 20-28 m too far
   north; the Emerson Building (1906 in the model) is drawn as two frame dormitories on the map
   of 1911; buildings at 54..85 x -103..-70 stood by 1949 (the model shows them from 1954);
   the county photographs in `gen_aerial.py` may be stretched 17% north-south (the server fits
   the requested box to the image's shape): to check before its positions are relied on; four
   yearbook captions or rights notes to correct.
