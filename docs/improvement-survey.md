# Where the site can get better: a survey before the competition (8 December 2026)

Asked for by the owner: a look across the board (the Yearbook's photographs, the buildings and
the ground, the people and the cars) ahead of sharing the site and entering it in a competition,
as a list divided between Fable, Opus and Sonnet.

**How it was made.** The open lists were read (`docs/handoff.md`, `docs/opus-tasks.md`, the
playbook's section 9, guidebook 11.1, `tools/data/yearbook_report.md`, `yearbook/sources/`), and
the model was rendered at high quality in 21 views (1895, 1905, 1925, 1935, 1955, 1965, 2026;
from the air, at street height, at dusk and at night) and looked at one by one. Items marked
**seen** are what those renders showed; the rest come from the lists, with their place named.
Nothing in the model was changed.

**How the split was made** (the playbook's own rule, section 9):
- **Fable**: new mechanisms in the renderer or shaders, registration of maps and photographs,
  judgement on evidence where a wrong reading breaks the two rules silently.
- **Opus**: a named input and a named output by the playbook; reading pictures twice; data.
- **Sonnet**: mechanical work with a checklist that a test or a second look can check.

Every task below still obeys the rules: no year and no shape without a source. A realism task
that needs a fact (which cars, what a crowd wore, when a street was paved) names where the fact
is to come from; where none is known, the task is to find it first. The historical facts
mentioned in passing here (the streetcars' last years, the RAT cap's first, the Wreck's, the
whistle) are leads from memory, not sources: each must be found in a source before it is shown.

**Order for a competition.** A judge spends a few minutes. What they meet first counts most:
the first screen, one flight through the years, one walk at eye level, the Yearbook. So the
order of work suggested is section 1 (what a first visit sees), then 2 and 3 (the Yearbook, the
people and cars), then 4 and 5 (buildings, ground), then 6 (the long evidence lists).

---

## 1. What a first visit sees

| # | What | Why | Model |
|---|---|---|---|
| 1.1 | **Game day is hidden.** (Corrected 9 December: the stands can be filled already, "Game day: fans in the stands" in the menu and on Grant Field's card, with the floodlights at night; the survey's renders had it off.) A first visit never finds it: offer it where the stadium is looked at (the Grant Field view, the stadium's tour). Still missing: goalposts and a scoreboard (11.1). | The stadium is the first place people fly to. | Sonnet (the switch where it is seen); Opus (goalposts and scoreboard by year, from the photographs in `evidence/grant-field/`) |
| 1.2 | **Notices hidden behind the view chips** (seen, 1895 and 1955: "Before 1905: the schematic West Hemphill…" is drawn under the chips, half faded and unreadable while it fades). | Looks like a bug on the first screen. | Sonnet (CSS: `z-index` or a lower place; `phone_ui.js` after) |
| 1.3 | **Done 9 December (guidebook 5.19).** **The camera can stand inside a wall** (seen twice: a walk started beside Tech Tower shows only fog; an orbit view put inside a brick wall). | A first click on the ground near a building can land a visitor in grey. | Fable (push the eye out of outlines in `streetview.js`/orbit clamp) |
| 1.4 | **Done 9 and 10 December (guidebook 5.20: the tone beyond the rim; the lake is the real reservoirs; 5.34: the far ring of real terrain, trees past the rim, the haze's colour).** **The edge of the world** (seen, West Campus looking out): the ground ends in a pale blue patch that reads as a lake, and a bare green hill; beyond the 3.9 × 5.1 km there is nothing. | The horizon is in every low view. | Fable (fog and ground colour at the rim; a far ring of terrain from the USGS elevation, no buildings) |
| 1.5 | **A guided first minute**: the tour exists; check that a first visit is offered it, and that it shows the three best things (the years running, a walk, the Yearbook). Record a 30–60 s capture for the entry. | Competitions are judged on a video or a first minute. | Opus (tour script and copy); the owner (the capture and the entry text) |
| 1.6 | **Load time and size on a phone**: `gatech/data` is 8.7 MB, the code 0.9 MB; the time to first picture on a mid phone is not recorded (11.1). Measure, then show a first frame sooner if needed. | Judges leave a blank screen. | Sonnet (measure with `perf_phone.js`, write the numbers down); Fable (if a staged load is needed) |
| 1.7 | **The share card** (`og:` tags exist, three of them; `gatech/thumb.jpg`): check the picture is today's model and the text says what it is in one line. A README screenshot. | The link is how it is shared. | Sonnet |
| 1.8 | **A page "How this was made"**: the sources page exists (`sources.html`); a short, illustrated page on the method (the rule against guessed dates, lidar roofs, the registered maps, the audit) is the thing a jury cannot see by looking. | The rigour is the entry's strongest claim and it is invisible. | Opus (text from the guidebook, pictures from `evidence/`) |

## 2. The Yearbook: more photographs

Today: 2,081 pictures in 118 years (`gatech/data/yearbook.json`). 24 years have none
(1885–87, 1894, 1896, 1906–07, 1982, 1987–95, 1997–2003) and 30 more have under ten.

| # | What | Source and rights | Model |
|---|---|---|---|
| 2.1 | **Raise the caps where the material is already cut.** A year holds at most 40, a kind 3–5, a building 2 (`CAP`, `PER_YEAR` in `gen_yearbook.py`); 26 years sit at 33–40, so pictures already reviewed are being dropped. Count what "over the cap" drops, raise to 60–80 for those years, check the phone grid and the heap. | In the cache already; no new rights question. | Sonnet (numbers, re-run `merge`, `yearbook_test.js`, `perf_phone.js`) |
| 2.2 | **The Technique, more than three a year.** Each year carries exactly three front pages; the paper was weekly from 1911. Take the photographs inside the issues without a notice (1911–1977), as the Blue Print cutter does, not only the front page's head. This fills the thin years the Blue Print cannot: 1931–32, 1935, 1940–43, 1947–48, 1963, 1973–77. | Pre-1931 public domain; to 1977 the issue must print no notice (the check is in `stage_technique`). | Opus (the cutter and the review by eye); Sonnet (captions from the printed words, the reject list) |
| 2.3 | **The Alumnus in its thin years**: 1932 has 2, 1963 has 3, 1975 has 4. Read those volumes again for pictures passed over. | As 4.9f. | Sonnet |
| 2.4 | **The USG System Summary, 1965–1987** (Digital Library of Georgia, "No Copyright – US"): a `usg` stage exists; 1978–1987 show almost nothing from it. Check what it found and read the issues of 1978–1987 by eye. It is the one open printed source for those years. | NoC-US as catalogued. | Opus |
| 2.5 | **1978–2003, the big gap**: the Blue Print and the Technique of those years are in copyright. The one way is the Archives' permission (guidebook 6.23.10). Draft the letter (what is asked, how each picture would be credited, that the site is free and non-commercial) for the owner to send. | Permission. | Opus drafts; **the owner sends** |
| 2.6 | **Readers' own photographs.** A short form on the yearbook's empty years ("Were you here in 1991? Send a picture and its year") that opens an email or a GitHub issue; each accepted picture credited, with the sender's licence stated. It turns the gap into the entry's most human feature. | The sender's own licence (CC BY), stated in the form. | Opus (the page, the wording, the intake checklist); the owner (yes or no) |
| 2.7 | **Federal sources for the 1980s–1990s**: NARA (visits after Carter's of 1979), the DoD's imagery of the 1996 Olympics beyond the thirteen in, NASA (Georgia Tech astronauts' visits, the Aerospace school), the Department of Energy (the Neely reactor, the solar furnace), HABS/HAER beyond Techwood. | US federal works. | Opus (search, look at each, year from the record) |
| 2.8 | **The 876 Commons files not yet looked at** and Openverse's 23 changed rows (Opus task 7, part done): the last years are thin (2015: 5, 2017: 3, 2020–24: 2–9, 2026: 5). | The file's own licence. | Sonnet (a batch at a time into `commons_reviewed.txt` / `commons_reject.txt`) |
| 2.9 | **1885–1907**: Archives photographs made by 1905 (rule: unpublished, author unknown), the Atlanta city directories' and newspapers' engravings before 1931 (public domain), the 1895 Cotton States Exposition's pictures of the school's exhibit. 1906–07 have nothing. | As named. | Opus |
| 2.10 | **Tie pictures to places.** Only 123 of the 2,081 pictures name a building, so the Yearbook and the map hardly meet. Tag each "view" picture (432 of them) with the building it shows; then a card can show "this building in the Yearbook", and a picture can fly the map to where it was taken. | Data only. | Sonnet (tagging from captions, a second pass by eye); Fable (the fly-to and the card's strip) |
| 2.11 | **Then and now**: for a picture whose camera is known (`photofit.py` has fitted several obliques), a button that puts the model's camera where the photographer stood, with a slider between the photograph and the model. | The fitted cameras in `evidence/`. | Fable (the viewer); Opus (fitting more photographs) |
| 2.12 | **The cutter's known faults** (guidebook 11.1): decorative borders, mastheads, scanner edges, a team photograph split by the gutter, covers in black margins. | — | Opus (the cutter); Sonnet (the reject list) |
| 2.13 | **Notices on the title pages of 1933–1955**, checked by text only so far: look at each by eye (a notice printed over a picture was how 1974 was caught). A rights check before the site is shown widely. | — | Sonnet, **before sharing** |

## 3. People and cars

| # | What | Model |
|---|---|---|
| 3.1 | (**Done 9 December, guidebook 5.17**; no finer figure near the camera yet.) **Figures are boxes** (seen close: a box torso, box limbs, a ball for a head; they read well from 30 m and poorly from 5). Rounder limbs and shoulders at the same triangle count near the camera (a second, finer figure within about 25 m), a walk with bent knees and elbows, a turn of the head. | Fable (shader animation, level of detail) |
| 3.2 | (**Done 9 December, 5.17**: pairs standing, people on the benches. Walkers still pass through each other; no queue at The Varsity.) **Nobody stops** (11.1): walkers pass through each other, nobody stands, sits or talks. Standing pairs and groups at doors and on the lawns, people sitting on steps and benches (benches are in `furniture.js`), queues at The Varsity. | Fable |
| 3.3 | (**Part done 9 December, 5.17**: riders on bicycles from 1970, by rule. The years from the Yearbook, skateboards and scooters still open.) **No bicycles, no skateboards, no scooters but the visitor's own**; today's campus is full of them. Riders on the walks from the years the photographs show them. | Fable (the model and motion); Opus (the years, from the Yearbook's own pictures) |
| 3.4 | **Dress by the Yearbook.** The eras' clothes are set by rule in `people.js`; the site holds 2,081 dated photographs of the same students. Read hats, RAT caps (worn by freshmen from 1915), uniforms in 1917–18 and 1942–45 (the Navy V-12), skirts from 1952, by decade from the pictures, and cite them. | Opus (the reading, a table of shares by decade); Fable (RAT caps and uniforms as figures) |
| 3.5 | (**Done 9 December, guidebook 5.16**, with the rule by year and hour; counts from a source still open, Opus.) **Streets are nearly empty** (seen: North Avenue, a four-lane road, with one car in view in 2026 and none in 1955; the Connector with four or five). Density by street class and by year; the Connector thick by the 1960s. | Fable (the route texture's counts within the heap budget) |
| 3.6 | (Done 9 and 10 December, 5.16, 5.21 and 5.33: lanes, the freeway one way, waiting and queueing at signals, lamps that change, braking and pulling away, brake lights, stop signs. Open: a fifth light on a route, turning vehicles yielding.) **Traffic ignores signals, crossings and the car ahead** (11.1), and comes round again at a route's end. The signals and stop signs are now in the model (`signals.json`): make cars wait at red, keep a gap, and fade in and out at the map's edge. | Fable |
| 3.7 | (**Done 9 December, 5.16**: beams and glows; light on walls and cars still open.) **No head lamps at night** (seen at dusk: the lamps glow, the one car is dark), no lamp light on walls or cars (handoff). | Fable |
| 3.8 | **Part done 9 December (guidebook 5.26): buses from 1972, lorries on the Connector, vans, taller cars. Open: the streetcar (Opus first).** **More kinds of vehicle** (handoff): buses (the Stinger, MARTA from 1972), delivery vans, lorries on the Connector, today's taller cars; **the streetcar**: Atlanta's trolleys ran on North Avenue and Luckie Street until 1949 and trolleybuses to 1963, and the Sanborn sheets draw the tracks. A streetcar passing Tech Tower in 1920 would be the most telling moving thing on the map. | Opus (which lines and years, from the Sanborn sheets and the USGS maps); Fable (the vehicles, rails and wires) |
| 3.9 | **Done 9 December (guidebook 5.25): it drives a round of the old campus from 1974, with a card. Open: leading the team onto the field.** **The Ramblin' Wreck** (a 1930 Ford Model A, the school's since 1961) leading the team onto the field or parked at the stadium: one hand-made car with a card. | Fable (the model); Sonnet (the card's text and sources) |
| 3.10 | **Parked cars**: the lots hold cars (seen) in a few colours; fill by the lot's size and year, none before the lot's own year (`GROUND_FROM`), and a 1949 car park full of the cars the photograph counts. | Opus |
| 3.11 | **The dotted band at the kerbs and the stippled road markings** (seen in every street view at grazing angles; the handoff has it as seen on the software GPU only). Check on a real phone first; if it is there too, fix the markings' alpha and the gutter. | Fable |
| 3.12 | **Road markings by year.** (Corrected 9 December: the paint is dated by rule already, none before about 1950, `roads.js`.) The rule has no source: the 1949 photograph shows which streets had a centre line then. | Opus (read 1949 and the Yearbook's street pictures) |

## 4. Buildings

| # | What | Model |
|---|---|---|
| 4.1 | (**Withdrawn 9 December.** The brick is at its true size: a course is 67 mm, `buildings.js`. The render that read as 40 cm bricks was taken with the camera against the wall, and the pale blocks at the corner were quoins.) | — |
| 4.2 | **Done 9 December (guidebook 5.18).** **Flat roofs read as blotches** (seen from the air on every large roof: a cloud-like grey mottling). Gravel and membrane with parapets, drains and the plant the lidar measured; the roof colours are already the orthophoto's. | Fable |
| 4.3 | **Shader part done 9 December (guidebook 5.18); the year of electric light and the light's colour by decade remain.** **Night windows** (seen): every building lit in the same gold chequer, towers and dormitories alike. Offices mostly dark late, dormitories lit, lecture halls dark; warmer and dimmer light before the 1950s, none before the campus had electric light (a sourced year). | Fable (shader); Opus (the year of electric light, from the histories) |
| 4.4 | **Level 2 facade features** (playbook): porticos, loggias, bay windows, dormers, chimneys, entrance steps. Start with the twelve buildings a visitor walks past on the Hill; each from a photograph in `evidence/facades/`. | Fable (the mechanism, once); Opus (one building at a time after) |
| 4.5 | **Modern facades**: the band-of-glass `fac` and per-edge records (handoff) for the glass buildings (Klaus, Clough Commons, the CODA tower, Tech Square), which now carry a generic grid. | Fable (mechanism); Opus (records from photographs) |
| 4.6 | **Landmarks round the campus** (handoff, the owner's request of 8 December): after The Varsity and Bank of America Plaza, the same pass for the Fox Theatre, the Biltmore, AT&T Midtown Center, One Atlantic Center, Coca-Cola's headquarters; the plaza's crown girders and facade. | Fable (shapes from the lidar and a square-on photograph each) |
| 4.7 | **Tech Tower's last pieces** (11.1): the porch roof, the attic windows on the raised walls, the spire's patterned slate of 1888, and the TECH letters by the year they were put up (a sourced year: first lit in the 1920s by the histories). | Opus (years and pictures); Fable (the letters, lit at night) |
| 4.8 | **Roofs still flat or unfitted** (11.1): Old Civil Engineering's main block, Guggenheim's centre and west strip, Cloudman's pavilion and north wing; eaves overhang; more buildings by `roof_planes.py`. | Opus (by guidebook 4.16.2); needs the lidar cache (pitfall 64) |
| 4.9 | **Grant Field's details** (accuracy plan, section 9; 11.1): the curved gables of the North Avenue towers, the lower bowl's corners (they close at 45°, the upper decks end square), the yard north of the west stand. | Fable |
| 4.10 | **Russ Chandler and Mewborn leftovers** (11.1): bullpens, netting, dugout, seats' colours after 2020, Mewborn's seats. | Opus |
| 4.11 | **Construction and demolition as events**: a building appears in its year and is pulled down over months already; scaffolding and a crane in the year before a sourced completion would make the years running far more alive. Only for buildings with a recorded start of works. | Fable |
| 4.12 | **Interiors: none**, and rightly. But three rooms the Yearbook photographs well (the Shop's forge floor, the Coliseum's floor, the Library's reading room) could be a photograph shown through the door on a click. | Opus (pictures and rights); Fable (the viewer) |

## 5. The ground, trees and sky

| # | What | Model |
|---|---|---|
| 5.1 | **Old ground is one flat green** (seen, 1895 and 1905: an even lawn from edge to edge under the dirt streets). The photographs of the 1890s show red clay, rough grass, ruts and fences. Bare clay where the Sanborn sheets and photographs show yards, rougher grass off the campus, the Tech Flats as a worn field. | Opus (what each precinct's ground was, from the pictures); Fable (the ground shader's classes by year) |
| 5.2 | **When each campus street was paved**: one clock for all (handoff, 8 December). No source read yet; the Sanborn sheets carry no paving notes (4.27). The city's annual reports or the Blue Prints' street views would date it. | Opus |
| 5.3 | **Done 9 December (guidebook 5.27).** **Grass tufts repeat** (seen close: the same star of blades on a grid) and the embankments of the Connector are a striped, over-bright green (seen). | Fable |
| 5.4 | **Trees close up** (seen): near-black trunks, heavy and alike; crowns alike in outline. Species by outline (oak, maple, magnolia, pine) and finer crowns near the camera (handoff); **seasons**: Atlanta's autumn colour and bare winter limbs from the clock's month, since football falls in autumn. | Fable |
| 5.5 | **Trees by year**: the lidar's crowns are 2018's and are shown, scaled, in every year. The 1949 photograph and the county's of 2000–2022 show which stood; a tree in 1895 where a 2018 crown stands is a small guess. Count how many, then decide (read the crowns of 1949 inside the registered mosaics). | Opus (the count and reading); Fable (the rule) |
| 5.6 | **Stars done 9 December (guidebook 5.23); the rest open.** **The sky**: one kind of day (seen: fair-weather cloud; at night a brown band at the horizon and no stars or moon). Stars and a moon, a redder dusk, an overcast day, rain on a wet street. | Fable |
| 5.7 | **Water**: the pools are flat blue; no reflections. A cheap sky reflection on pools and glass towers would lift the modern years. | Fable |
| 5.8 | **Bridges' piers, fences and walls; North Avenue's railway underpass; the footbridges; the freeway as first built in 1951** (handoff, 8 December). | Fable (underpass, the 1951 cut); Opus (piers and fences from a photograph) |
| 5.9 | **The railway**: the Western & Atlantic line west of the campus is why the school stands where it does. Tracks drawn from the USGS maps, a train passing. | Opus (tracks by edition); Fable (the train) |
| 5.10 | **Street furniture by era**: lamps are by era already; add hydrants, signs, bus shelters, the campus's own signposts today; telegraph and trolley poles in the old years where photographs show them. | Opus |
| 5.11 | **Sound**: none. A low bed by era and place (a streetcar bell, a crowd at Grant Field, the steam whistle that still blows at five to the hour from the 1890s on), off until asked for. | Fable (small); the owner's choice |

## 6. Evidence still owed (the long lists, already written down)

These do not change the first impression but are what the entry's claim rests on. Each is in
`docs/handoff.md` or guidebook 11.1 with its inputs.

**Fable**
- Sanborn sheets 48 and 50 on the 1949 photograph, as 4.14.7 did for 49; sheet 58's west third;
  sheets 65, 66, 73, 74 (West Hemphill); the 1949 mosaic fitted west of Plum Street.
- The lost street grid inside Ferst Drive's loop; the Sanborn key maps of 1886–1911 for the
  streets before the map of 1954; the old streets between the Techwood and Clark Howell blocks.
- The 1934–36 oblique fitted to carry the 1949 houses back to 1936; the vertical photograph of
  1937–46 for Grant Field before 1947; the bird's-eye drawing of 1915 for the lawn's diagonal.
- The 1949 houses on no map, south of North Avenue; the rows of Clark Howell Homes the trace lacks.
- Street names by year (today's are shown in every year) and names on a phone in 2026 (6.18).
- Neely's height; Kappa Sigma's floor (both wait for a picture).

**Opus**
- Task 10: the shapes first drawn in 1983 that the campus map of 1972 has.
- West Campus's walks and car parks by year (`WALK_FROM`, `GROUND_FROM`), found by the source switch.
- Delta Sigma Phi's lot; the parking deck at (−1672, −606) and the building at (1072, 1187).
- The 50 sourced buildings the photographs still date wrongly, one by one.
- The Greek houses of the 1980s from the Blue Prints' fraternity pages (addresses to 1980).
- Former names of buildings with their years (`was`; one entry so far).
- The seven streets two readings saw differently; Cherry Street's north end; Fourth Street's 1949 kerbs.
- The county assessor's "year built" (blocked from here before: try again; it would date about
  5,000 buildings and shrink the false jumps of 2000 and 2014, the model's weakest point in time).
- The 94 smaller pools; the crowns with neighbours; Griffin Track's surface, stands and poles.

**Sonnet**
- The changelog, the handoff and the playbook kept in step after each commit.
- The Neely photograph's date on its card ("1960s").
- Timings and sizes of the pipeline and the page written into the guidebook (11.1).
- A link check of `sources.html` and every card's source link.
- A spelling and wording pass over the cards' notes, the tour and the notices (one voice, no
  sentence that claims more than its source).
- Accessibility: keyboard reach of every control, labels for screen readers, contrast of the
  faint street names; reduced motion honoured by the tour and the years running.

---

## The first ten, if there is time for only ten

1. Game day at Grant Field where a visitor finds it; goalposts, scoreboard (1.1). Sonnet, Opus.
2. The Yearbook's caps raised and the Technique's inside pages (2.1, 2.2). Sonnet, then Opus.
3. The title pages of 1933–1955 looked at for a notice (2.13). Sonnet, before sharing.
4. The letter to the Archives and the readers' photographs form (2.5, 2.6). Opus; the owner.
5. Streets with traffic in them, with head lamps (done 9 December, guidebook 5.16); stopping at signals (3.6, done 10 December, 5.33). Fable.
6. People who stand, sit and ride (done 9 December, guidebook 5.17). Fable.
7. The streetcar (3.8). Opus for the lines and years, Fable for the car.
8. Roofs that are not blotches, night windows by use (4.2, 4.3). Fable.
9. The old ground: clay and rough grass before the lawns (5.1). Opus, then Fable.
10. The notices behind the chips, the camera inside walls, the horizon (1.2–1.4; the horizon done 10 December, 5.34). Sonnet; Fable.

The heap on a phone is about 204 MB of a 250 MB budget: items 1, 5, 6 and 8 must each be
measured with `perf_phone.js` and may need to be desktop-only or behind the quality setting.
