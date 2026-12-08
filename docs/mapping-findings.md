# Mapping findings: what the ballpark taught, applied to the whole map (5 December 2026)

At the owner's request, after Russ Chandler Stadium was remade (guidebook 4.22): "This might be a
larger issue with how things are mapped. Write all your findings, so this could be applied to other
buildings as well." This file is the general lesson. Guidebook 4.23 is its short version, and the
playbook's pitfalls point here. It has three parts:

- **Part A**: the faults, each with how to find it elsewhere.
- **Part B**: the method, step by step, for any place.
- **Part C**: what a first sweep of the rest of the map found and fixed, and what is still open.

## Why the ballpark was wrong, in one paragraph

Before 5 December the ballpark had:

- a diamond painted from 1930 at today's place;
- an outfield drawn as a 122 m arc from a formula, which ran across Fowler Street's sidewalk;
- three long stands, one of them 10 m inside the field;
- nothing else.

None of it broke a rule anyone was checking. **The audit (guidebook 4.21) counts buildings only.**
A field, a track, a pool, a car park, a plaza, a stand, a wall, a mast or a tree has no record, no
evidence class and no card that says how it is known. So nobody had ever compared these with a
picture. The same is true across the map: wherever something is drawn that is not a building,
expect the faults below until it has been looked at.

---

## Part A. The faults

### A1. Today's shape shown before its evidence ("carried back")

- **At the ballpark.** The diamond of today stood from 1930. The photographs show it was laid
  again in 2002, 3 m away and turned 8°. The walls moved out by 2006.
- **The general form.** A shape from OpenStreetMap or the 2018 survey is a shape of the 2020s. A
  thing that was rebuilt, re-laid or extended at the same place shows today's shape for its whole
  life, unless something says otherwise.
- **Most at risk.** Fields, car parks, plazas and walks (paved again and again); buildings with
  additions (the guidebook's `stages`, 4.17); stands.
- **How to find it.** The year grid (Part B, step 2): one rectangle, every photograph, side by
  side. A change jumps out.
- **What to draw.** Each shape from the first picture that shows it to the last. Before the first
  picture, either an earlier picture's shape, or `placed` with the card saying so.

### A2. Shapes from a formula instead of a picture

- **At the ballpark.** The outfield came from `fences: [left, centre, right]` as an arc, and the
  stands were placed along a line by count.
- **The general form.** Any shape made from parameters: ovals, arcs, offsets, rows by count.
- **How to find it.** Search the data for shape-making parameters (`fences`, `half`/`rIn`/`rOut`,
  `rows`) and for `how: 'placed'`. Then overlay the result on a picture of its years.
- **Left.** Mewborn Field's outfield (`BALLPARKS`, `fences: [61, 67, 61]`).

### A3. A source's class taken at face value

**(a) The survey's "trees".** The 2018 lidar survey classes as high vegetation (class 5) anything
tall that is not a roof. That includes light masts, a stadium's lamp banks, plant on roofs, a
building's side, a footbridge's rails, a billboard, and returns off cars and the street.

- `gen_lidar.py`'s `trees()` drops a crown over 20 m only when it is under 2.5 m round. That is not
  enough to catch these.
- 7 of the ballpark's 8 light towers had a 16–23.5 m "pine" on them.
- On the photograph of 2018, 88 of the 160 tallest and thinnest crowns are not trees (Part C1).

**(b) OpenStreetMap's tags.** `leisure=track` is drawn as a red running track.

- At Roe Stamps Field the tag is on a closed way round the whole artificial-turf field, with no
  infield. The model drew 16,000 m² of red slab there from the 1960s.
- Two more "tracks" are rooftop running tracks. They lie under their buildings, so they are hidden,
  but they are not ground.

**How to find these.** For each class a source gives, look at its largest, tallest and oddest
members on a photograph of the source's own year. A class is a guess by someone else's software or
someone else's mapping.

### A4. Year rules where no source dates the thing

Ground paint gets its years from blanket rules (`ground.js` `paint()` and its shader):

| what | the rule |
|---|---|
| tracks (OSM `leisure=track`) | fade in 1958–1966, everywhere |
| pools (OSM `leisure=swimming_pool`) | from 1950, everywhere |
| car parks | from the first dated building within 60 m, never before 1945 |
| plazas and courts | paved gradually 1900–1965, unless `GROUND_FROM` gives a year |
| pitches | drawn as lawn; no year needed |

- These are the audit's "rule" class, but no card says so, since ground has no card.
- Griffin Track is on the county's photograph of 2000 (the first). When it was laid is not known
  to the model, and it shows from about 1962 by the rule.
- **How to find these.** In `ground.js`, any `smoothstep(<year>, <year>, uYear)` or `step(<year>,
  uYear)` is a rule.
- **What to do.** Give the thing a dated box (as `GROUND_FROM` does for plazas) from a picture or a
  record. Until then, write the rule in `differences.md` so that a reader knows it is a rule.

### A5. Heights above an interpolated ground

- The terrain under a stand, a deck or a ramp is made from the street and the field round it.
- So "height above ground" over seats is wrong by metres.
- Profile the survey's **absolute** heights across the thing (two-metre slices along it) and read
  the steps.

### A5a. What the softball field added (4.23.2)

- **A small building the lidar classed as vegetation has no lidar height.** The catalogue then
  gives it two storeys: Mewborn's dugouts stood 9 m tall (2.1 m). For low roofs (dugouts, sheds,
  shelters) look at the returns' classes inside the outline (class 3–4 at a level height is a
  roof).
- **The elevation model can be older than the thing on it.** Under the softball field it still
  has the car park's 3 m slope; a flat painted plane was buried. Compare the model's ground with
  the lidar's class 2 before painting a field (`level` in `BALLPARKS`).
- **Slender masts escape the lidar.** At 2.3 returns a square metre a softball field's lamp banks
  got none. Their banks show from above on the photographs, and their shadows give the heights,
  with the sun's height taken from a mast of known height in the same photograph.

### A6. A line fitted to the survey takes the wrong edge

- A line fitted to the low returns along the third-base side took the seats' front for the wall,
  6 m out at its north end.
- Check every fitted line against the photograph (the track's edge, the paint) before using it.

### A7. The photographs are not all registered alike

- The county's photographs are good to about 2 m, but not the same 2 m every year. The photograph
  of 2017 lies about 2 m west of the survey.
- Read positions on the survey or on 2022. Measure a year's offset on something that has not moved
  (a building's corner) before reading a small change from it.

### A8. Placed pieces that contradict a picture

- A stand placed "from the text" stood 10 m inside the field.
- Even a `placed` piece must not contradict any picture of its years: put it where the pictures
  leave room for it, and say on the card that it is placed.

### A9. Generated geometry with unknown winding (renderer)

- The seating rakes were invisible: their faces were wound downward and culled.
- When the corners come from data whose order is not fixed, test the face's normal
  ((f1−f0)×(b0−f0)) and flip, or draw both sides.

---

## Part B. The method, for any place

Each step names the command. Coordinates are the frame's: x east, z south, metres from Tech Tower.

1. **Box it.** Choose a rectangle with 20–40 m of margin round the place.

2. **Every photograph of it.** Fetch every year, at 0.15 m for a building and 0.2–0.5 m for a
   field:

   ```
   python3 -I tools/aerial_crop.py x0 z0 x1 z1 --res 0.15 --years 2000,2003,2005,2006,2007,2008,2010,2012,2015,2016,2017,2018,2020,2021,2022
   ```

   2019 does not answer. About 35 s a year; run boxes in parallel with `xargs -P 8`. Then lay the
   years side by side on one sheet (`tools/sheet_crop.py`, or a few lines of Pillow). Every change
   gets a first year and a last year from the sheet.

3. **Before 2000.**
   - The USGS editions: `--usgs` on the same command. It needs `opencv-python-headless` and the
     topo cache.
   - Sanborn sheets, the 1949 mosaic, the campus map of 1972, and the Blue Prints and other
     obliques (`tools/photofit.py`), all registered (guidebook 4.14).
   - What none of these shows is `placed`, or not drawn.

4. **Measure on the survey.**

   ```
   python3 tools/gen_roofs.py points gatech x0 z0 x1 z1
   ```

   This writes `tools/.osm-cache/lidar/gatech_roof_points.npz` (x, z, y, class).
   - Profiles of absolute height across a stand or a wall.
   - Wall tops from the highest returns along its line.
   - Mind A3 (classes) and A5 (ground).

5. **After 2018: shadows.** Read a height from its shadow against a known height (a light tower, a
   surveyed building) on the same photograph. Same sun, same ground.

6. **Write the evidence down** in `evidence/<place>/`:
   - `chronology.md`: what stood when, with the photograph or map that shows it;
   - `rectified/measurements.md`: every number and how it was read;
   - `rectified/differences.md`: what is left, and every rule or placement still in use.

7. **Data.** Every piece gets `y` and `g` (first and last year) and `how` (`measured`, `counted`,
   `placed`). The place's card names its sources.

8. **Compare.** Render the model over the same rectangle (top-down, `tests/probe.js`, the camera
   straight above) and look at it beside the photograph. For an oblique photograph, use
   `tests/photo_match.js`. Look at one year in each era the grid found.

9. **Test, stamp, write up.** Run `tour_test.js main tour` and `phone_ui.js`, plus `perf_phone.js`
   if anything heavy was added. Run `python3 tools/stamp.py gatech`. Add a guidebook subsection
   and a changelog line.

### Checklist for a thing that is not a building

- [ ] Its shape comes from a picture of its years, not from today's map alone (A1), and not from a
      formula (A2).
- [ ] Its first and last years come from pictures or records. A rule is written down as a rule (A4).
- [ ] The source's class was checked on a photograph (A3).
- [ ] Heights come from absolute profiles (A5). Fitted lines were checked on a photograph (A6).
- [ ] Positions were read on the survey or a photograph whose offset is known (A7).
- [ ] Placed pieces leave room for what the pictures show (A8).
- [ ] It is seen from above and from the side in the model, with both faces where needed (A9).
- [ ] No tree, lamp or car of the model's own stands on it (`blocked`, `NOT_TREES`).

---

## Part C. The sweep of the rest of the map (5 December 2026)

### C1. The survey's "trees" (done)

- **What was looked at.** Every crown in `data/canopy.json` of 24 m or more and at most 3.5 m
  round (95), and of 16–24 m and at most 2.5 m round (65). 160 in all.
- **How.** Each on the county photograph of 2018, the survey's year, 40 m round it at 0.2 m.
- **Found.**
  - 58 trees;
  - 14 cannot be told (in a building's shadow), kept;
  - 88 not trees: 22 roof plant, 20 masts or light poles, 13 streets beside tall buildings,
    8 building sides, 6 car parks, 4 bare yards, 3 the railway, 3 a footbridge, 3 a covered walk,
    2 plazas, a road, Bobby Dodd Stadium's lamp bank, a billboard and construction plant.
- **Done.**
  - The 88 are `NOT_TREES` in `gatech/js/data/canopy.js`; `trees.js` drops them.
  - It also drops any crown within 4 m of a light tower the model draws (`BALLPARKS` lights).
  - The drop comes after the crown's random draw, so every other tree keeps its year.
  - The full list, with the trees and the unclear ones: `tools/data/canopy_review.md`.
- **Effect.** Only the high quality (desktops) draws crowns this small. 61 of the 88 and 4 at the
  light towers were drawn there. The budgets of medium and low keep only the biggest crowns.
- **Lesson.** Three in four of the crowns of 16 m or more and at most 2.5 m round are not trees
  (about 15 of 75 were). A blanket rule would drop real trees, so the list is by review, one by
  one.
- **Second review (4.23.3).** The 107 lone crowns of 16–24 m and 3 m round or more (three or
  fewer round them): 82 trees, 4 unclear, 2 at light towers, 19 not trees (added to
  `NOT_TREES`). One in six.
- **Left.**
  - The 8,394 crowns of 16–24 m and 3 m round or more with four or more round them: mostly trees;
    the next sheet would be the 113 with four.
  - The 14 unclear: look on 2017 or 2020.
  - A better `trees()` filter in `gen_lidar.py`, once the survey's tiles are cached again: a
    crown's returns spread through its height are a tree; a mast's are a column with a blob at
    the top.

### C2. OpenStreetMap's tracks (done)

Seven areas of 150 m² or more, and nine small pieces:

| track | finding |
|---|---|
| Griffin Track (1, −791) | right (a ring with the infield as a hole) |
| Clark Atlanta's stadium (−1548, 2165) | right |
| (−822, −452), Roe Stamps Field | wrong: the turf field tagged as a track. Dropped by a new `AREA_FIX` in `tools/gen_osm.py`; `osm.json` patched the same way. The turf area (OSM's own `Roe Stamps Field`) now draws it. |
| (−1672, −606) | a running track on a parking deck's roof |
| (1072, 1187) | a court on a roof |

The last two are hidden under their buildings; left as they are.

**Done (guidebook 4.23.1).** Griffin Track from 1985.5 (the media guide of 2008-09; a street
across the site on the USGS map of 1983), by `AREA_FROM`. Left: its surface turned pale between
2012 and 2015, its stands and poles (`evidence/griffin-track/chronology.md`).

### C3. Pools, car parks, plazas (pools done)

- **Pools.** Done for the 38 of 150 m² or more (guidebook 4.23.4, `tools/data/pools_review.md`):
  the USGS maps draw none; only 5 are on the photograph of 2000; 30 were built since and are
  dated by their first photograph (`AREA_FROM`); 3 are a pool on today's map only. The 94 smaller
  ones and the five of 2000 keep the 1950 rule. A rule "with the building round it" would suit
  them better once those buildings' years are right.
- **Car parks.** 501 areas, dated by the nearest building. The Hill's of 1949 are done (4.18.1).
  Elsewhere the year is a rule.
- **Plazas and courts.** Gradual paving 1900–1965 unless `GROUND_FROM` has them.

### C4. Fields and stands (open)

- **Grant Field** (`stadium.js`): every piece already has `how` and sources.
- **Mewborn Field:** done (guidebook 4.23.2, `evidence/mewborn/`): one layout from 2009, six
  light poles from 2010 measured by their shadows, the field levelled at the lidar's height.
- **Bobby Dodd Stadium's lights of today:** done (guidebook 4.23.1,
  `evidence/grant-field/rectified/lights-2003.md`): the west gantries to today, the east racks on
  the decks' rear top, four corner poles from 2005 (the lamp bank at (109.5, 102.5) is one).
- **The pitches** (68, drawn as lawn): harmless, but their markings and fences are not drawn.

### C6. Bridges and the ground under them (8 December 2026)

Not in the audit either. OpenStreetMap's `bridge` flag says a way is on a bridge, not how high
or how wide; the elevation model has no bridges and, near a cut, no banks. The lidar has both:
ground returns for the banks and the floor, class 17 for the decks (guidebook 4.27,
`tools/gen_cut.py`). A deck mapped as a tunnel's roof (Fifth Street's) is ground. Signals and
stop signs are nodes in OpenStreetMap that `gen_osm.py` drops (`tools/gen_signals.py`).

### C5. Where to look next, in order

| task | what | who |
|---|---|---|
| 1 | ~~Griffin Track's and Bobby Dodd's lights' years and shapes (C2, C4)~~ done 5 December (4.23.1) | Opus |
| 2 | ~~Mewborn Field by Part B~~ done 5 December (4.23.2) | Opus |
| 3 | ~~The lone crowns of 16–24 m (C1, left)~~ done 5 December (4.23.3) | Sonnet, with the contact-sheet recipe in guidebook 4.23 |
| 4 | ~~Pools (C3), first photograph and USGS editions~~ done 5 December (4.23.4) | Sonnet |
| 5 | ~~A record and a card for ground things (fields, tracks, pools), so the audit can count them~~ done 7 December (guidebook 4.24): `grounds.js`. The tracks shown by rule were dated the same day (4.24.1) | Fable: a new mechanism |
