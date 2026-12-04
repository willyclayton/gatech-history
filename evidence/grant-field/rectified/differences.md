# Grant Field: the sheets against the model

The block **x 60…300, z −200…160** (frame metres: x east, z south, from Tech Tower). For each
rectified sheet: what it shows that the model of that year lacks, what the model shows that the
sheet does not (phantoms), and footprints that differ by more than 3 m. Boxes are
`x0…x1 × z0…z1`, read by eye off the rectified sheets (10 m grid), good to about 1.5 m unless said.

The model is the catalogue as the page builds it (`buildCatalog` with the Sanborn houses and the
inventory, as `main.js` calls it; `node tools/dump_catalog.mjs gatech --full` gives the same records
without those two), 3 December 2026: a record stands in a year when `built ≤ year < gone`. The
stands are not catalogue records (`STADIUM` in `data/history.js`: west 1913, east 1924, south
1925–1985, north 1958–1995, upper east 1962, upper west 1967); only whether a stand exists is
compared here, not its geometry. The 1949 sheet may sit up to 3 m too far east just west of the
stadium (see `README.md`); differences smaller than that there are not listed.

## The ten that matter most

1. **A building at the field's north-west corner is missing from the model in every year**:
   111.5…139.5 × −123.5…−106 on the 1949 photograph (flat roof, raised middle, two or three
   storeys by its shadow); a solid black block on the USGS maps of 1954–1983 (115.5…145 ×
   −114…−100 as drawn); still there, white-roofed, on the county photograph of 2000 (109…137 ×
   −125…−106); under the north stand's upper deck by 2022. Not identified from the sheets.
2. **Heisman Gymnasium is one 50 × 48 m rectangle in the model (153…203 × −121…−73); it was two
   blocks**: the hall 160…207 × −118…−87 and a lower pool wing 160…202.5 × −86…−65 (1949). The
   model is 7 m too far west, 4 m short on the east, and stops 8 m short of the track. The 1954 map
   draws the same stepped shape (154…204 × −120.5…−90, then 161…200 × −90…−74).
3. **The Naval Armory was 11 m longer than the model's (224…244 × −119…−67)**: stepped front
   221…248 × −120…−110, gabled hall 220.5…244 × −110…−55.5 (1949), then a sloped roof
   217…249 × −56…−49 joining the east stand's north end. The model's shape is the 1954 map's
   generalised block.
4. **Emerson Building is a phantom in 1911** (model: built 1906, 63…88 × −70…−38). The Sanborn
   sheet of 1911 draws two *frame dormitories* on that ground (74…85 × −54…−41 and
   75…91 × −71…−61) and open ground on its west half; the model has dropped those two
   (`sb59`, `sb67`) because Emerson is "already there". Its year needs a source for the building
   as outlined today, or the two dormitories shown until it.
5. **Knowles Dormitory: wrong shape and place in every year** (model 64…85 × −22…34, from the
   1954 map). Sanborn 1899: 71…85 × 0…54. Sanborn 1911: 71…85 × −14…62 (dining hall, kitchen,
   gymnasium, bath rooms). Photograph 1949: roofs 75…90 × −23…60 or beyond. The model's west
   bulge (64…71) is on no sheet, and the row ran 20–28 m farther south than the model's.
6. **The buildings on 54…85 × −103…−70 stood by 1949**, not "by 1954": the photograph shows
   roofs over that whole ground (55…90 × −102…−70). The model (`map-t10`) shows nothing there
   until 1954.
7. **In 1911–1912 the model draws the bleachers as houses**: the Sanborn outlines `sb136`
   ("House", 245…254 × 41…82), `sb141` and `sb137` ("Building") and `sb140` ("House") are, by
   the sheet's own lettering, OPEN SEATS (east), OPEN SEATS (north, 184…219 × 9…19), the GRAND
   STAND with OPEN SEATS and the DRESSING RM (102…144 × 33…92), and a small shed on the field.
   They should be stands and bleachers, not roofed houses, and named as lettered.
8. **The 1949 stadium had things the model has no record of**: the sprint chute carrying the
   west straight north to Third Street (142…150 × −131…−31); the walled yard between the
   north-west building and the west stand (111.5…140 × −105…−50); ramps at both ends of the west
   stand (98…108 × 80…98 and 103…110 × −75…−63); two booths at the foot of the south curve on
   North Avenue (147…153 × 134…138 and 202.5…209 × 133…137); a low annex east of the pool
   (203…214.5 × −85.5…−77) and a small building west of it (150.5…159 × −78.5…−71).
9. **The Edge Athletic Center has no catalogue record**: the county photographs of 2000 and 2022
   show a large building on 200…250 × −130…−50 (the armory's ground); OpenStreetMap has it only
   inside the stadium's `grandstand` polygon. Whether the stadium module draws it was not checked.
10. **No phantom building was found in the block in 1949, 1954, 2000 or 2022**: every catalogue
    outline standing in those years sits on a roof or on black ink. The phantoms are in 1911
    (Emerson; the bleachers as houses) and in the shapes above.

## Acted on (3 December 2026)

In the model since the pilot and the pass after it (`gatech/js/data/history.js`, `data/stadium.js`):
1 (the Athletic Association Building), 2 and 3 (gymnasium, pool, armory), 4 (Emerson is 1925: the
Fact Books' year; the two frame dormitories stand on its ground until then), 5 (Knowles: the
outline of the 1899 and 1911 sheets, the dining hall and bath rooms from 1911), 6 (shown from
1949, as the hull of its roofs: `TRACED` `fowler49`), 7 (the bleachers are stands), 8 in part
(the chute, the ramps, the North Avenue towers, the pool's annex; **not** the walled yard, and
**not** the small building west of the pool: on a second look at the photograph it could not be
told from paving), 9 (the Edge Athletic Center, 1982 in the Fact Books, traced on the county
photographs of 2000 and 2022).

Still open: the walled yard; the sloped roof between the armory and the east stand; the two
white rings at (210, -107) and (210, -96.5); the flat-roofed building north of Bobby Dodd Way on
the 2000 photograph; Fowler Street "not opened" north of z -100 in 1911.

## Read twice (4 December 2026, Opus task 5)

Three leftovers were read again on sheets 41 and 42 at 0.1 m a pixel, once by me and once by a
second reader given the crops and the questions; both readings are in
`1949-gsu-aerial.trace.json` (`reread`), and the guidebook's 4.14.5 has the reasoning.

- **The small building west of the pool wing** (150.5…159 × −78.5…−71): paving, not a building
  (no shadow north of it, no shaded west face). Not drawn.
- **The group on Fowler Street** (item 6, `fowler49`): its north wall is at z −99.7. The black
  band from there to the walk (−106) is its shadow on the ground, and the hull moved. The north
  range is gabled east–west with three ventilators on its ridge, eaves about 7 m. What stands
  south of it is read differently by the two readings and is left as traced.
- **Knowles** (item 5): left on the 1911 outline. The ground-level walls of the photograph, after
  its own offset (+1.9 m x, −1.7 m z near Lyman Hall and Daniel Laboratory), are 0.1–2.7 m from
  it.
- **The sun** at azimuth 182° ± 2°. Roofs on these sheets lean 0.7–3.7 m east of their walls;
  the north–south lean is under 0.5 m.

## 1899 (Sanborn sheet 109)

Covers the campus to Fowler Street (x ≈ 96); the athletic field is not on it.

- Sheet, not model: none in the block (the frame dormitories `sb5`, `sb7`, `sb50` come from this
  sheet).
- Model, not sheet: Knowles' north 22 m (64…85 × −22…0): the sheet has the frame dormitory
  "Div. E" (72…85 × −33…−21, in the model as `sb50`) and open ground there.
- Shape: Knowles 71…85 × 0…54 on the sheet (brick, with a frame strip along its west side),
  64…85 × −22…34 in the model: 20 m too far north.

## 1911 (Sanborn volume 1, sheets 58 and 59)

Lettering: "GEORGIA SCHOOL OF TECHNOLOGY ATHLETIC FIELD. ENCLOSED WITHIN BOARD FENCE 12′ HIGH";
"GRAND STAND"; "OPEN SEATS" (three); "DRESSING RM"; "PLATFORM 12′ HIGH"; "W. KIMBALL";
"W. 3RD ST."; Fowler Street "NOT OPENED" north of about z −100. No running track is drawn.

- Sheet, not model:
  - the two frame dormitories on Emerson's ground (74…85 × −54…−41; 75…91 × −71…−61);
  - the south end of the Knowles row, 71…82 × 34…62 (gymnasium, bath rooms);
  - the platform 12 ft high, 165…183 × 11…14;
  - the board fence round the field (its line is not drawn; the block is 104…253 × 29…145).
- Model, not sheet:
  - Emerson Building, 63…88 × −70…−38 (see 4 above);
  - Knowles' north end, 64…85 × −22…−14, and its west bulge 64…71;
  - roofs on the open seats and the grandstand (see 7 above).
- Streets: West Kimball Street's two stubs (104…140 and 253…378 × 12…28) are in the model
  (`sanborn.json`). Fowler Street between Third Street and about z −100 is "not opened" on the
  sheet; whether the model draws today's Fowler Street there in 1911 was not checked.
- The block north of West Kimball to Third Street (104…378 × −137…12) is blank on the sheet;
  the model has nothing there: agreed.
- Sheet 59 hangs on two control points on Fowler Street: positions east of x 200 are unchecked.

## 1949 (aerial survey, flown 1 March 1949)

Stands: west, east and the closed south curve are there; no north stand (the gymnasium and its
pool stand at the north end). The model agrees (north stand from 1958).

- Sheet, not model:
  - building at the north-west corner, 111.5…139.5 × −123.5…−106;
  - buildings on 55…90 × −102…−70 (the model's `map-t10`, from 1954 only);
  - pool annex 203…214.5 × −85.5…−77; small building 150.5…159 × −78.5…−71;
  - sloped roof 217…249 × −56…−49 between the armory and the east stand;
  - two booths on North Avenue, 147…153 × 134…138 and 202.5…209 × 133…137;
  - the south end of the Knowles row, about 75…90 × 34…60;
  - two round white rings 7 m across at (210, −107) and (210, −96.5), not identified;
  - not buildings: the chute 142…150 × −131…−31; the walled yard 111.5…140 × −105…−50;
    the ramps 98…108 × 80…98 and 103…110 × −75…−63; a walk 215…220 × −131…−65.
- Model, not sheet: no building. Knowles' west bulge (64…71 × −22…34) is trees and ground.
- Shape or place off by more than 3 m: Heisman Gymnasium (2 above); the Naval Armory (3 above);
  Knowles (5 above).
- Streets: the lane behind the west stand (93…103, from North Avenue to Third Street, Fowler
  Street's old line) is a white roadway with parked cars; Techwood Drive is kerb to kerb about
  250…261 at z −10 with cars parked on both sides; Third Street and North Avenue as today. No
  street on the sheet is missing from today's, and none of today's is absent, inside the block.
- Standing and matching the model within 3 m: Lyman Hall, Daniel Laboratory, Hall Building, ΧΦ,
  the Alumni and Faculty House, Brown, Harris, Cloudman, Smith and Glenn Halls. Emerson's roof
  could not be told from its neighbours' at this scale.

## 1954 (USGS, Bolton)

A symbol map: the stadium is a hatched horseshoe open to the north with a dashed oval; east of
Techwood Drive is tint (no buildings drawn: says nothing about the dormitories).

- Sheet, not model: the north-west building, drawn 115.5…145 × −114…−100.
- Model, not sheet: nothing outside the tint.
- Shape: the gymnasium is drawn stepped (154…204 × −120.5…−90 and 161…200 × −90…−74); the
  model's rectangle is its hull. The armory (226…244 × −117.5…−67.5) and Knowles
  (69…85 × −20…32.5) are the model's shapes (they were taken from this map) and are generalised:
  see 1949.

## 1968, 1973, 1983 (USGS, Northwest Atlanta, photorevised)

- A purple hatched block 155…211 × −70…−45 on all three: the north stand (model: 1958–1995).
  Agreed.
- Sheet, not model: the north-west building again (116…144 × −111…−95), on all three.
- Model, not sheet: nothing. The armory is still drawn in 1983 though the model ends it in 1980:
  the revisions do not remove buildings (guidebook 4.7.4), so this is not a difference.
- The upper decks of 1962 and 1967 cannot be told from the symbol.

## 2000 (Fulton County orthophotograph)

- Sheet, not model:
  - the north-west building, still standing, 109…137 × −125…−106;
  - the Edge Athletic Center, about 200…250 × −130…−50 (no catalogue record; see 9 above);
  - a flat-roofed building north of Bobby Dodd Way, about 206…229 × −160…−148 (a car park by 2022);
  - a small roof at about 123…137 × −90…−67, north-west of the field (uncertain: could be a tent
    or a deck).
- Model, not sheet: none seen. Wardlaw Center, the Bill Moore Student Success Center, Peters
  Parking Deck, ΑΕΠ, Field Hall and the older buildings all sit on roofs.
- The gymnasium's ground (160…207 × −118…−65) is a car park: the model ends it in 1995. Agreed.

## 2022 (Fulton County orthophotograph)

- Sheet, not model: the Edge Athletic Center as in 2000; the north stand's upper deck over
  107…205 × −110…−55 (the stadium module's, not a catalogue record).
- Model, not sheet: none seen (ΑΦ of 2021 is there).

## Not compared

- The geometry of the stands in each year (depths, lengths, the south curve) against the stadium
  module: the 1949 measurements are in `1949-gsu-aerial.trace.json`.
- Streets as the model draws them in each year (the comparison above is against today's streets
  and `sanborn.json`'s old ones).
- The strip z 145…160 south of North Avenue on the 1911 sheets 48 and 49 (the Alumni and Faculty
  House of 1911 on them was not looked at).
