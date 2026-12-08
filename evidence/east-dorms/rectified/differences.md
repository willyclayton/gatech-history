# East of Techwood Drive and north of Third Street: the sheets against the model

Two areas beside the Grant Field block, on the sheets already registered for it
(`evidence/grant-field/rectified/`: read its `README.md` for what each sheet is and how far to
trust it; no sheet was registered anew):

- **A, east of Techwood Drive**: x 250…400, z −280…170 (the east dormitories, the block north of
  Third Street as far as Williams Street, the north edge of Techwood Homes' ground).
- **B, north of Third Street**: x −40…250, z −280…−140 (Hinman, the Old Civil Engineering
  Building, the fraternity houses, the tennis-court ground, the block between Brittain Drive and
  Techwood Drive).

For each sheet: what it shows that the model of that year lacks, what the model shows that the
sheet does not (phantoms, with the record's own source), footprints more than 3 m off, and streets.
Boxes are `x0…x1 × z0…z1` in frame metres (x east, z south, from Tech Tower), read by eye on
enlarged crops with a 10 m grid, good to about 1.5 m on the 1949 and county photographs unless
said. Every outline that would have to be added or corrected has a ring in
`1949-gsu-aerial.trace.json` or `1911-sanborn.trace.json` (ids `e49-…`, `s11-…`, or the catalogue
record's id).

The model is the catalogue as the page builds it (`buildCatalog` with the Sanborn houses and the
inventory, as `main.js` calls it), dumped on 3 December 2026 **after** `history.js` gained the
`TRACED` table (none of its new or changed records lies in these two areas). A record stands in a
year when `built ≤ year < gone`. The 1949 houses were read on the source prints at their full
0.1 m per pixel, resampled with the pilot's own matrices (the rectified PNG is 0.25 m).

## The ones that matter most

1. **The block east of Techwood Drive, north of Third Street, is empty in the model until 1961; in
   1949 it had seven houses and a street.** Six houses in a row facing Techwood Drive
   (279.5…300 × −268…−179: `e49-techwood-e1` … `-e6`), a seventh facing Fourth Street
   (330…347 × −268…−251, `e49-fourth-house`), a long shed (349.5…357 × −247…−230), an alley
   (x 320…323), and **Fourth Street running on east to Williams Street** (z −271.5…−266.5). The
   south half of the block (280…360 × −175…−147) was a bare lot with parked cars. The model has no
   record here before Field, Hanson, Hopkins, Matheson and Perry Halls (1961). None is identified.
2. **The block between Brittain Drive and Techwood Drive (165…250 × −275…−150) is empty in the
   model from 1911 to 1994; in 1949 it was full of houses**: five facing Techwood Drive
   (226…241 × −259…−163, `e49-techwood-w1` … `-w5`), eight turned with Brittain Drive
   (170…206 × −273…−157, `e49-brittain-s1` … `-n4`), garages on a rear drive. The USGS map of 1954
   tints the block as built up. The model's first records there are ΑΔΠ (1995) and the outlines
   "seen 2000". None of the houses is identified.
3. **Six Sanborn houses stand in the model until 1955 on ground the 1949 photograph shows as lawn
   and walks**: `sb131` (363…376 × 109…127) and `sb129` (318…329 × 112…128), on Smith Hall's front
   lawn; `sb132`, `sb133`, `sb134` (specks at z 80…84 between Howell and Smith Halls); `sb142`
   (363…366 × −86…−81, the lawn east of Towers Hall). All carry "not recorded (last seen on the
   USGS map of 1954)": the 1954 map only tints this ground, it shows no house. They were gone by
   1 March 1949.
4. **A long gabled building west of the Old Civil Engineering Building is missing**:
   −30…−12.5 × −199…−167.5 on the 1949 photograph (ridge north–south, a tall single storey by its
   shadow), part of a black block on the 1954 map; gone by 2000 (Crosland Tower's annexes).
   The model has only the Sanborn speck `sb109` (−21…−18 × −180…−177) inside its roof. Not identified.
5. **Hinman Research Building is drawn in 1949 with parts it did not have**: the photograph shows
   two separate masses (north block −16…9 × −274…−261; high bay −40…−13 × −235…−209). The model's
   outline (today's) joins them by a neck (−13…−5 × −262…−248: a drive in 1949) and adds an east
   wing (−5…9 × −248…−235: a yard with vehicles and a shed). East of the high bay stood two
   buildings the model lacks (−2…5 × −222…−208 and 7…18 × −224…−207), where the photograph of 2000
   has a substation yard.
6. **ΑΕΠ is today's house drawn back to 1956** (`w42706799`, 221…241 × −183…−154, "Atlanta Jewish
   Times"). The county photograph of 2000 has a different, flat-roofed building at
   206…229 × −180…−151 and yard where today's east half stands; today's house is on the 2022
   photograph. The 1956 building needs its own outline (not on any sheet in a form that can be
   traced: the 1949 photograph has houses there, the USGS maps tint), and today's house a date
   between 2000 and 2022.
7. *(8 December 2026: right, and done. Sheet 49 is fitted with its own east-west scale and
   Williams Street of 1949 as a line, guidebook 4.14.7: its Williams Street lies at x 375–377,
   `sb558` at 362…370 in the long building at the corner, and the row south of it on five roofs
   of the photograph. What follows is the note as written on 3 December.)*
   **Williams Street south of North Avenue is 12–16 m too far east in the model and ended too
   early.** Sanborn sheet 49 as registered puts it at x 393.6 (`sanborn.json`, "gone 1936, Techwood
   Homes"); the 1949 photograph has the street at 370…385 (roadway 374.5…381.5), still open in
   1949, in line with Williams Street north of North Avenue (373…390). `sb558`
   (377…385 × 168…204) lies in that roadway, and `sb746` (388…398 × 164…170) is traced from the
   hydrant and fire-alarm symbols at the corner, not from a house. Sheet 49 needs a third control
   point (Williams Street at North Avenue) before anything on its east half is used.
8. *(8 December 2026, guidebook 4.14.7: `sb555`, `sb559` and `sb556` lie on roofs of the
   photograph and are marked seen in 1949; `sb554` is open ground, `sb557` Techwood Drive's
   roadway; `sb553` is under trees. Nothing after 1949 shows the three until 1995: still open.)*
   **Along the south side of North Avenue the model keeps four Sanborn houses until 1995**
   (`sb554`, `sb555`, `sb559`, `sb556`: "by 1996, when North Avenue Apartments went up") and two
   until 1955 (`sb557`, `sb553`). The 1949 photograph has buildings on that strip, but none with
   those shapes in those places: a dark stepped roof at 287…304 × 150…160, a long building at
   356…370 × 148…200. Whether any 1911 house survived to 1949 cannot be said until sheet 49 is
   re-registered; none can have stood until 1995 unseen (the strip is outside the grid south of
   z 170: not checked on 2000).
9. **Streets**: Third Street ran straight to Williams Street in 1949 (roadway z −144.5…−133;
   today it bends into Williams Street and lies 3 m farther north); Fourth Street continued east of
   Techwood Drive (item 1); the Sanborn sheet of 1911 draws **no Techwood Drive, Brittain Drive or
   Fourth Street north of Third Street** ("VACANT BEYOND") and Fowler Street straight north, not on
   today's diagonal, while the model's `STREET_FROM` holds today's Techwood Drive back only south
   of z −140.
10. **The dormitories themselves are right.** Brown, Harris, Cloudman, Brittain Dining Hall,
    Harrison, Howell, Smith, Glenn and Towers sit on their roofs within 2 m on the 1949, 2000 and
    2022 photographs; Field, Hanson, Hopkins, Matheson and Perry on 2000 and 2022. Dates wrong by
    the sheets: **Hayes and Gray Houses** (`w42706775`, "first mapped in OpenStreetMap", 2009) is
    on the photograph of 2000; **ΑΧΩ**'s east wing (177…198 × −250…−238) is a car park in 2000
    though the record is "seen 2000"; `ml-6ff444fd-080e-0` (179…182 × −184…−174, "seen 2000")
    shows no roof in 2000.

## The 1911 sheets against the 1949 photograph (how far to trust positions east of x 200)

No building is on both: the sheet's houses east of the field were gone by 1949 and the block north
of Kimball Street is blank. The check is on streets.

| Feature | Sanborn 1911 (sheet 59) | Photograph 1949 | Sheet minus photograph |
|---|---|---|---|
| Williams Street, west line, z −95 | x 375.5 | west walk x 378.5 | −3 m (west) |
| the same, z −35 | 375.5 | 377 | −1.5 m |
| the same, z 25 | 375.5 | 376 | −0.5 m |
| the same, z 95 | 375.5 | 374.5 | +1 m |
| Third Street, x 300…375 | lines z −151.5 and −136.5 (centre −144) | walks z −145 and −132 (centre −138.5) | 5.5 m north |
| Third Street, x 105…135 | −150 and −135.5 (centre −142.7) | −146.5 and −133.5 (centre −140) | 2.7 m north |
| North Avenue, north line, x 300…375 | z 137.5 | north walk z 138…141 | within 1 m |

**Sheet 59: x within 3 m at Williams Street; z up to 5.5 m too far north at Third Street's east
end, right at North Avenue** (the two control points are today's centre-line crossings on Fowler
Street; the photograph's street lies 2 m south of today's at Third Street, the rest is the sheet's
tilt). Its houses in area A (z 28…128) cannot be checked against anything; by the streets round
them they should be within about 3 m.

**Sheet 49** *(as it was until 8 December 2026; now an affine fit on five street lines,
guidebook 4.14.7)* (south of North Avenue; two control points, Fowler/North Avenue and Lovejoy/Pine):
fitted with a rotation of 2.4° where sheet 59 has 0.4°; its North Avenue line slopes from z 158.5
(x 300) to 161 (x 370); its Williams Street is 12–16 m east of the 1949 street. Do not trust it
east of x 250. Lovejoy Street was rebuilt twice (Techwood Homes, Centennial Place): the second
control point is the likely fault.

## 1899 (Sanborn sheet 109)

Does not cover either area: it stops at Fowler Street, and its ground north of the buildings is
not to scale. Not compared.

## 1911 (Sanborn volume 1, sheets 58, 59, 49)

Lettering in the areas: "WILLIAMS" (x 383…387, z −62…−35); "W. KIMBALL" (x 300…326, z 17);
"W. 3RD ST."; "VACANT BEYOND" (z −235, x 165…280); pipe sizes on North Avenue ("16 W. PIPE",
"12 W. PIPE"). The paper of sheet 59 ends at x 389, in Williams Street.

- Sheet, not model: nothing. Every yellow (frame) shape in area A is a model outline
  (`sb129`…`sb139`, `sb142`; south of North Avenue `sb553`…`sb559`), and those of sheet 59 sit on
  the sheet's shapes. At the west end of B the houses on Cherry Street's side (`sb98`, `sb108`,
  `sb109` and those at x < −36) are the sheet's.
- Model, not sheet:
  - `sb746` ("House", 388…398 × 164…170): the hydrant, fire-alarm and pipe symbols at Williams
    Street and North Avenue, not a building.
  - `sb132`, `sb133`, `sb134`: specks 2–4 m across on the alley line z 79…84. The sheet has small
    outbuildings there; as "houses" they are too small to mean anything.
- Shape or place: `sb558` and the other outlines of sheet 49 are where the sheet was put, which is
  wrong by up to 16 m at its east end (above).
- Blank on the sheet, and empty in the model (agreed): the block between the athletic field and
  Williams Street from Third to Kimball (but for `sb142`); everything north of Third Street from
  x −18 to Williams Street.
- Streets:
  - West Kimball Street runs from the field's east fence (x 253) to Williams Street (x 375) between
    lines at z 11 and 27.5. The model's stub is x 264…338 (`sanborn.json`): 37 m short of Williams
    Street.
  - Williams Street north of North Avenue: the model's old line (x 383.4…384, z −242…−142, until
    1955) fits the sheet and the photograph of 1949 (roadway 380…390 there).
  - Third Street: 15 m between lines (50 ft), as drawn 5.5 m north of the 1949 street at its east
    end (the sheet, not the street).
  - No Techwood Drive on the sheet, north or south of Third Street. The model keeps today's
    Techwood Drive back until 1922 only inside `[249, −140, 263, 146]`: north of z −140 it would be
    drawn in 1911.
  - No Brittain Drive and no Fourth Street; Fowler Street is drawn straight north of Third Street
    (92.5…102.5 × −235…−151.5), not on today's diagonal. Whether the model draws today's three
    streets there in 1911 was read from `STREET_FROM` only (it has no entry for them).

## 1949 (aerial survey, flown 1 March 1949)

Seams of the mosaic cross the areas at x 178 and 214 (north of z −58) and at z −58/−65; no step
larger than 1 m was seen at them on Glenn and Towers Halls.

### Area A, east of Techwood Drive

- Sheet, not model:
  - six houses on Techwood Drive: 279.5…299.5 × −268…−251; 281.5…293 × −250…−236;
    281…300 × −234…−221; 283…294 × −219…−207; 282…300 × −203…−192; 281…300 × −190…−179 (with a
    terrace to z −173);
  - a house on Fourth Street, 330…347 × −268…−251; a long shed, 349.5…357 × −247…−230, with a
    concrete pad south of it; a small roof at 313…319.5 × −251.5…−245 (low confidence);
  - south of North Avenue: a dark stepped roof 287…304 × 150…160 with a lighter roof behind it; a
    long building 356…370 × 148…200 (beyond the grid from z 170); houses at about
    316…350 × 158…180 too blurred to outline;
  - east of Williams Street: a dark roof 389…400 × 106…129 cut by the grid's edge, and a car park
    390…400 × 30…75;
  - not buildings: the bare lot 280…360 × −175…−147 with a dozen parked cars; a parking apron in
    front of Smith Hall, 285…330 × 122…138; the oval lawn between Glenn and Towers
    (305…335 × −65…−25) and the crossed walks north of it; a pale rectangle 300…320 × −198…−185
    behind the fifth house (a court or yard: not resolved).
- Model, not sheet (phantoms):
  - `sb131` "House", 363…376 × 109…127 (Sanborn 1911; "not recorded (last seen on the USGS map of
    1954)"): lawn crossed by two diagonal walks;
  - `sb129` "House", 318…329 × 112…128 (the same note): lawn and the walk to Smith Hall's door;
  - `sb132`, `sb133`, `sb134`, specks at 331…368 × 80…84 (the same note): open ground between
    Howell and Smith Halls;
  - `sb142` "House", 363…366 × −86…−81 (the same note): the lawn east of Towers Hall;
  - `sb558` "House", 377…385 × 168…204 (the same note): in Williams Street's roadway;
  - `sb746`: see 1911.
- Shape or place off by more than 3 m: none among the dormitories. Standing and matching within
  2 m: Brown, Harris, Cloudman, Brittain Dining Hall (tower and kitchen wing), Harrison, Howell,
  Smith, Glenn, Towers (roofs lean 1–1.5 m east on Towers).
- Streets:
  - Techwood Drive: roadway 256…267.5 north of Third Street, about 250…262 south of it, cars
    parked along both kerbs; as today.
  - Williams Street: west walk at x 378.5 (z −95) … 374.5 (z 95), roadway to about 390; today's
    west kerb is the same, the Connector has taken the east side. South of North Avenue it goes on
    at 370…385 (see item 7).
  - Third Street east of Techwood Drive: straight to Williams Street, roadway z −144.5…−133. Today
    it bends south into Williams Street from x 360 and lies 3 m farther north.
  - Fourth Street east of Techwood Drive, to Williams Street (z −271.5…−266.5): not on today's map.
  - West Kimball Street: gone (lawn and walks between Cloudman and Harris). Agreed (model: 1928).
  - North Avenue: roadway z 139…150 as today.

### Area B, north of Third Street

- Sheet, not model:
  - five houses on Techwood Drive's west side: 227…240 × −207…−194; 228…240 × −192…−180;
    226…240 × −178…−163; 228…241 × −237…−223; 229.5…241 × −259…−240;
  - eight houses along Brittain Drive, turned about 15° with it (rings in the trace): from the
    large one at Third Street (corners 180,−171; 203,−177; 206,−162; 183,−157) north to
    170…183 × −273…−263; the four northern ones are under trees (low confidence);
  - rear buildings: 198…205 × −242…−232; 201…207 × −223…−214; 199…206 × −204…−196;
  - the long gabled building −30…−12.5 × −199…−167.5 (item 4);
  - two buildings east of Hinman's high bay: −2…5 × −222…−208 and 7…18 × −224…−207 (with a lower
    piece 15…21 × −216…−208);
  - not buildings: two banks of tennis courts turned with Fowler Street (corners 112,−239;
    138,−243; 147,−207; 120,−202 and 120,−201; 147,−206; 154,−170; 125,−165) with a wall and three
    screens between them; a booth on Third Street, 139…146 × −152…−148; angle parking
    22…28 × −240…−225; a track from (100, −258) to (150, −262).
- Model, not sheet:
  - Hinman's neck and east wing (item 5): `r4578450`, "Living New Deal; GT Campus Historic
    Preservation Plan, 2009", built 1939, drawn on today's outline;
  - ΦΔΘ's west wings (`w42706665`, built 1945, "National Register nomination of the Chi Phi
    house"): 40…47 × −238…−228 and 40…50 × −217…−207 show ground and trees; the roof is one turned
    block (corners 48,−236; 61,−239; 65,−213; 52,−210). Low to medium confidence (trees);
  - `sb109` (−21…−18 × −180…−177, Sanborn 1911, "by 1968, when Crosland Tower went up"): inside
    the long building's roof, not a house of its own. `sb108` (−35…−31 × −177…−174): in that
    building's shadow, cannot be confirmed.
- Shape or place: Hinman (above). Standing and matching within 2 m: the Old Civil Engineering
  Building (with its north wing and south terrace), Hall Building, ΧΦ.
- Agreed empty: ΣΝ's ground (23…54 × −289…−253; the model has it from 1954); the tennis-court
  ground (Peters Parking Deck, 1986).
- Streets: Third Street, Fowler Street (on today's diagonal, cars along its east kerb), Brittain
  Drive (white roadway 158…165, cars along its east kerb) and Techwood Drive are all there. An
  alley runs north–south through the house block at x 205…210, and a rear drive from (192, −257)
  to (208, −225): not on today's map.

## 1954 (USGS, Bolton)

Everything east of Techwood Drive is tint, and so is the house block 165…250 north of Third
Street: the map draws no building there and says nothing about one.

- Sheet, not model: the long building west of the Old Civil Engineering Building, drawn joined to
  it as one black block (−20…18 × −197…−170).
- Model, not sheet: nothing that the map could show. ΦΔΘ (1945) and ΧΦ (1929) are not drawn
  though their ground is not tinted: the map omits houses (guidebook 10.2), not a difference.
- Agreed: Hinman (pieces at −40…0 × −275…−255), ΣΝ (22…50 × −280…−255: the record's own source),
  Hall Building (58…78 × −176…−160).
- Streets: Techwood Drive and Williams Street (x about 375) are drawn; the expressway is drawn in
  red across the north-east corner (345, −280 to 400, −150) and east of Williams Street further
  south. The other streets were not read off this map (a symbol at 2 m per pixel).

## 1968, 1973, 1983 (USGS, Northwest Atlanta, photorevised)

All of area A and the house block of B are tint on all three: the halls of 1961, ΑΕΠ (1956) and
the dormitories are not drawn, which says nothing.

- Sheet, not model: a purple block at about 107…130 × −270…−252 on 1973 and 1983 (not on 1968),
  on the tennis-court ground; the model has nothing there until Peters Parking Deck (1986). The
  symbol is 2 m per pixel: no outline taken.
- Model, not sheet: nothing that the maps could show.
- Crosland Tower is purple on 1973 and 1983 and not on the edition photorevised in 1968 (model:
  built 1968): within the revision's lag, not a difference.

## 2000 (Fulton County orthophotograph)

- Sheet, not model:
  - Hayes and Gray Houses: the hipped-roof building 277…313 × −262…−237 is there (model:
    `w42706775`, from 2009);
  - the building on ΑΕΠ's ground: flat roof 206…229 × −180…−151 (the model's outline is today's,
    15 m east);
  - a substation yard, −7…20 × −232…−205 (equipment, not a building);
  - a small white roof 337…341 × −128…−123 at Towers Hall's north-west corner (not identified).
- Model, not sheet:
  - ΑΕΠ's east half, 229…241 × −183…−154 (`w42706799`, built 1956): trees and yard;
  - ΑΧΩ's east wing, 177…198 × −250…−238 (`w42706816`, "Fulton County aerial photograph of 2000
    (compared by eye)"): a car park with cars; only the north–south bar 165…177 × −268…−240 is
    roofed;
  - `ml-6ff444fd-080e-0`, 179…182 × −184…−174 ("Fulton County aerial photographs", seen 2000):
    trees and parking, no roof seen.
- Uncertain: `ml-ed171bd7-3054-0` (214…244 × −256…−219, seen 2000): a white roof on
  215…244 × −256…−244 and a grey paved surface south of it (222…243 × −244…−220) that may be a
  court, not a roof.
- Matching within 2 m: all nine older dormitories and Brittain Dining Hall; Field, Hanson, Hopkins,
  Matheson, Perry and their two links (`w269885921`, `w269885914`); Hinman, the Old Civil
  Engineering Building, Crosland Tower, Hall Building, ΧΦ, ΦΔΘ, ΣΝ, ΑΔΠ, Westminster Christian
  Fellowship, Peters Parking Deck. North Avenue Dining Hall (from z 163) is at the grid's edge:
  not judged.
- Streets: as today (Third Street already bends into Williams Street). The lawn between Glenn and
  Towers Halls is open (the GT Connector is of 2015: agreed).

## 2022 (Fulton County orthophotograph)

- Sheet, not model: nothing.
- Model, not sheet: nothing. ΑΕΠ's house, ΑΧΩ with its east wing, ΑΦ (2021), the GT Connector
  (2015) and every building listed under 2000 sit on roofs. `w42706748` (322…325 × 46…52, from
  2009) is too small to judge on either county photograph.
- Streets: as today's map.

## Not compared

- **Sanborn 1899**: does not cover the areas.
- **The strip south of North Avenue beyond z 170** (the rest of the Sanborn houses there, the
  north end of Techwood Homes from z 219): outside the grid. What is said above about
  z 170…260 was read on the 1949 source print with the sheet's matrix extended 90 m past the
  fitted area.
- **East of x 389 in 1911**: the paper of sheet 59 ends in Williams Street; the next sheet (50) is
  not registered.
- **West of x −32 in area B** (the houses `sb101`, `sb105`, `sb117`, `sb121` on the grid's west
  edge): left to the Hill's comparison (`evidence/hill/`).
- **The four northern houses on Brittain Drive and the north end of that block**
  (165…250 × −280…−262) in 1949: under trees; outlines are low confidence or not drawn.
- **The 1949 houses on the south side of North Avenue between x 305 and 355**: seen, too blurred
  to outline.
- **What the buildings of items 1, 2, 4 and 5 were**: nothing is lettered on a photograph. Names
  and years need the city directories, the Sanborn volumes after 1911 (not at the Library of
  Congress online) or the Institute's records.
- **When they went**: the USGS maps tint these blocks (1954–1983) and no sheet between 1949 and
  2000 shows them. The house block east of Techwood Drive was gone by 1961 only if the five halls'
  date is right; the block west of it has no end date on any sheet here.
- **Streets as the model draws them in each year**: compared against today's map, `sanborn.json`
  and the `STREET_FROM`/`OLD_STREETS` tables, not against the rendered scene.
- **Heights and roof forms in the model** (only footprints and presence were compared), and the
  stadium's east stand along Techwood Drive (the pilot's block).

## Acted on (3 December 2026)

Each was looked at again on a crop before the model changed.

- Sixteen roofs of 1949 north of Third Street are in the model (`HOUSES49` in `history.js`,
  records `seen-h49-…`): the six houses on the east side of Techwood Drive, the house and shed
  on Fourth Street, five on the west side of Techwood Drive, three on Brittain Drive. Those read
  with low confidence (the four northern ones on Brittain Drive, the garages) were left out.
  They are shown from 1949 while the USGS map of 1954 still tints their blocks.
- `sb131`, `sb129`, `sb132`, `sb133`, `sb134`, `sb142`: ended at the photograph (`SB_GONE`).
- `sb746` (hydrant symbols) is no longer a building.
- Techwood Drive and Brittain Drive north of Third Street wait until 1936 (`STREET_FROM`): vacant
  ground on the sheet of 1911, both streets lined with houses on the oblique aerial photograph
  `gsu-lane-14009` (evidence/grant-field), which what stands on it dates to 1934–36. Their
  pavements and the walks beside them wait with them.

## Re-read on 4 December 2026 (the low-confidence items of 1949)

Opus task 2 (`docs/opus-tasks.md`). Each item was resampled from the source prints at 0.1 m/px
(`tools/crop49.py`, new; the mosaic in the cache is at 0.25 m and blurs eaves), enlarged 24–30
times a metre with a 1 m grid, and read twice: by me, and separately by a second reader given
the crops and the question, not my answer. Tone profiles across a roof (the mean of a strip,
every 0.5 m) settled the ridge lines. Guidebook 4.14.3.

**The shadows.** The sun stood about 46–48° high, a little east of south (1 March 1949): each
roof's shadow lies on the ground just north of it, 3–4.5 m deep for these houses, and darker
than any roof (about 10–20 of 255 on the print, where a north slope reads 40–46 and a south
slope 60–110). A gable end throws a pointed shadow. **The rings traced on 3 December include
that band**, so their north edges lie 1.5–6 m too far north. (The spec's "shadows fall
north-west" is too far west here: they fall north, about 10° west of north on Brittain Drive.)

Verdicts, by the trace's ids (corners are the second reading's; mine agreed within 1.5 m unless
said; the kept ones are in `HOUSES49`):

- `e49-brittain-s4`: **kept** (`h49-br-s4`). A crisp straight shadow; a two-tone gable roof, its
  ridge break at z −207.5 (tilted 13° with the street); a straight east eave. (179, −211)
  (190, −213.3) (191.5, −202.5) (179, −202.5). Its south edge is where s3's shadow begins: the
  roof may run on under it.
- `e49-brittain-n1`: **kept** (`h49-br-n1`). A straight-edged shadow (176…186 × −230.6…−226.8);
  a ridge break at −221.2 (profile: shadow 18–22, north slope 42, south slope 63); the east eave
  at x 188; the west edge from the shadow's end (trees over the front yard), ±1.5 m.
  (177, −226.8) (188, −226.8) (189, −216.3) (177, −216.3).
- `e49-brittain-n2`: **kept** (`h49-br-n2`, a low building). A crisp shadow 3.1 m deep with a
  square east end (−246.6…−243.5); a pale roof with straight east and south edges whose form
  cannot be read (no two tones either way: flat or low-pitched). The main roof (172.8, −243.3)
  (182.2, −243.3) (182, −234.3) (173.3, −234.3); a white strip along its south side
  (−233.5…−230.7, behind a dark line) is a porch roof or a terrace (both readings): not drawn.
  Drawn flat, one storey (its shadow).
- `e49-brittain-n3`: **kept** (`h49-br-n3`). A shadow with a gable peak at (173.4, −261.6) and a
  straight part; a two-tone rear roof (ridge break about −252.5): cross-gabled, the front gable
  facing north over x 171–177 (drawn as one gable, ridge east–west). (170.8, −257.2)
  (185.5, −256.6) (184.2, −246.6) (170.8, −246.6); the east edge ±1.5 m.
- `e49-brittain-n4`: **kept** (`h49-br-n4`), outline ±2 m. A straight-sided gable shadow, apex at
  (176.6, −272.3), on a base 171…183 at z −266.7; an evenly grey roof from there to n3's shadow
  (−260.6); trees over the west side. Its roof comes to a gable or a point on the north; the
  renderer lays a gable's ridge along the longer side, which here would run it east–west against
  the shadow, so it is drawn rising to a point (`pyramid`). (169.5, −266.7) (183, −266.7)
  (183, −260.6) (169.5, −260.6).
- A second gable shadow east of n4 (apex (189.3, −272.3), base at −266.7 over x 184…197): a gabled
  building (a rear wing of n4 or an outbuilding) whose south edge neither reading could find:
  **not drawn**.
- `e49-brittain-garage1`: **kept** (`h49-br-garage1`). A uniform grey rectangle 5.5 × 6 m, tilted
  12°, straight east and south edges against the lane, a straight black shadow north
  (−240.8…−238.2). (198.6, −238.2) (204.2, −238.6) (205.1, −232.4) (199.8, −232.2). Flat.
- `e49-brittain-garage2`: **kept** (`h49-br-garage2`). A 3 × 6 m grey rectangle with two straight
  long edges and a 3 m shadow at its north end (too tall for a car). (202.3, −219.5)
  (205, −220.8) (206.4, −214.6) (203.2, −214.2). Flat.
- `e49-brittain-rear3`: **dropped**. An irregular bright patch (brighter than the street) with no
  ridge, eave or chimney; the dark band north of it is 1.6 m deep, a fence or hedge, not a
  building's shadow: bare or paved yard (both readings).
- `e49-techwood-e-garage1` (313…319.5 × −251.5…−245): **not drawn**. A black 3.5 × 2.5 m patch
  on a fence line with lit ground north of it (so not a roof: a shadow or a dark surface), and a
  grey zone south of it with rounded ends (the north slope of a small shed, or a clipped shrub);
  no south eave, gable or chimney. Second reading: cannot tell; mine: a shrub or tree.
- **The north end of the block** (165…250 × −280…−262): n4 and its neighbour's shadow (above).
  North of z −273 and west of the seam at x 214: the ends of long buildings turned about 45°,
  square to Fourth Street, which ran diagonally there as it does today (a kerb or walk on the
  print from (216, −318) to (254, −268)); lit strips and shadow bands 2–3 m deep run north-east
  beyond the area (past z −306), but their ends and widths cannot be told from yards and trees,
  and the seam cuts them. East of the seam: tree canopy over 214…254 × −288…−262, and a pale
  patch 238…254 × −288…−272 with no edge or shadow of a building. **Not drawn** (open below).
- **South of North Avenue, x 305…355**: the second reading outlines five roofs (E1
  311…321.5 × 166…180.4; E2 an L, (325.1, 164.8) (333.5, 164.8) (333.5, 170.4) (338.3, 170.4)
  (338.3, 180.7) (325.1, 180.7), hipped; E3 339…350.2 × 165.2…179.3; E4 317.2…323.7 and E5
  333.1…339.8, from z 190.9 and 188, past the crop's edge); I see the same roofs. **Not drawn**:
  the model's Sanborn houses `sb554`, `sb555`, `sb559`, `sb556` stand on this ground from sheet
  49, which is fitted on two points and lies 12–16 m off here (items 7–8); drawn now, each house
  would stand twice. The photograph here is read with the matrix 90 m past its fitted area:
  north edges ±1 m, anything south of z 170 may be several metres off.

**The sixteen roofs already in the model** (3 December) take in their shadows the same way. My
reading of each is written into the trace (`reread`: one reading, not applied). Eleven have a
north edge 2–5 m farther south (e1–e4, e6, the Fourth Street house and its shed, w2, w4, w5,
and s2, poorly). e5's trace already leaves its shadow out. w1, w3 and s1 cannot be split from a
dark north slope or trees, and s3 gives only its north edge. The second reader agrees that s3's
and s2's traced outlines lie on their shadows, but reads s3's north edge flat at −198.5 where I
read it tilted, from (178.5, −196.8) to (197, −202.2). **Not changed here**: all sixteen wait
for a second reading (open, below). Meanwhile `h49-br-s4` overlaps the traced s3 by 4 m², which
is s3's shadow band.

**Heights.** The Brittain houses' shadows are 3–4.5 m deep: their north eaves stand about
3.5–5 m up at the sun's 46–48° (one storey, or a storey and a half), where the model gives every
house two storeys ("its height is not measured"). Not changed here; a height for each from its
shadow is open.

## Second reading of the sixteen (4 December 2026)

The sixteen roofs traced on 3 December were read again by a second reader, given the crops of
the source prints at 0.1 m/px and the question (where each roof ends and its shadow begins), not
my reading. **The rule for a change:** an edge moves only where both readings put it more than
1 m from the trace, on the same side, and only as far as the nearer of the two (what both
readings see as roof, or both as ground); where they disagree, the trace stays. Both rings and
the verdict are in the trace (`reread`: `ring_mine`, `ring_second`, `verdict`, `ring`).

**The sun.** Near due south and about 48.5° high: the photograph was taken close to local noon
(about 12:50 EST). The second reader computed the sun for 1 March 1949 (NOAA's formulae) and
matched it to the shadows: azimuth 180° ± 3°, 48.7° high. A shadow on level ground is about
0.88 times the height that casts it, and falls north. ("A little east of south" and "about 10°
west of north on Brittain Drive", above, came from the gable shadows of houses turned with the
street; the Hill's notes said south-east, corrected there.)

Corrected in `HOUSES49` (north edges out of the shadow unless said; the other edges as traced):

- e1: north −268 → −263. The second reading also sees ground at the north-west corner
  (279.85…283.3 × −262.45…−258.8) and the north-east (298.6…300.5): kept as roof (mine: perhaps
  yard; the readings disagree).
- e2: north −250 → −247; south −236 → −234.7 (both: to where e3's shadow begins).
- e3: north −234 → −231.9. The second reading's north-east corner (297.5…300 × −231.9…−228.6,
  ground) is kept as roof.
- e4: north −219 → −217.3.
- e6: north −190 → −187.6; south −179 → −177.5 (the second reading −176.2).
- The Fourth Street house: north −268 → −265; south −251 → −249.8. Neither reading sees its
  north eave (shadow and north slope are one black from −270.3): −265 is where an even roof puts
  it, the ridge at −257.3 and the south eave at −249.6, and an eave about 6 m up would throw
  the shadow to −270.3.
- Its shed: north −247 → −245.8; south −230 → −229. Flat, about 4.5 m high (its shadow).
- w5: north −259 → −256.2.
- w4: north −237 → −233.4.
- w2: north −192 → −189.5; south −180 → −178.6. The second reading's south-east corner
  (237.6…240 × −185…−177.8, ground) is kept as roof.
- s3: the north edge 3.2–3.7 m south, along mine: (180.7, −197.4) to (199.6, −203). It no
  longer overlaps `h49-br-s4`. The second reading carries the south edge 3.3–4 m farther south,
  to where s2's shadow begins; I cannot read it there: kept.
- s2: the north and south edges 3–4.5 m south, along mine (the nearer): (176.5, −183.6)
  (198.7, −187.6) (200.8, −176.9) (179, −172.5). The second reading sees roof only east of
  x 184.6 (the dark ground west of it not roof): the west end kept.

Not changed:

- e5: mine as traced; the second reading an L, with a west wing to x 279 over −203.2…−197.5.
- w1, w3, s1: I cannot split roof from shadow (w1, w3) or from shadow and trees (s1); the
  second reading guesses their north eaves (w1 −204.3/−206.7, w3 −173.7, s1 a narrower roof,
  x 191.9…205.8). Both readings in the trace.

Heights are still not measured (open, below).

## Still open

- Streets: Third Street straight to Williams Street in 1949; Fourth Street east of Techwood Drive
  (on the photographs of 1934–36 and 1949, not on today's map: when it went is not known);
  Williams Street south of North Avenue; the Kimball stub.
- The houses of 1949 are also on the oblique photograph of 1934–36 (`gsu-lane-14009`): fitting
  its camera (`tools/photofit.py`) would carry each of them back to then.
- The south side of North Avenue (`sb554`, `sb555`, `sb559`, `sb556`, `sb558`): at the sheet's edge.
- ΑΕΠ's earlier house, Hayes and Gray Houses' year, ΑΧΩ's east wing, `ml-6ff444fd-080e-0` on the
  photograph of 2000; Phi Delta Theta's wings in 1949.
- (Done 8 December, guidebook 4.14.7: an affine fit with Williams Street as a line.) Sheet 49 of 1911 east of x 250 needs a third control point.
- (4 December) The sixteen houses of 1949 already in the model: twelve corrected on two readings
  (above). Left, where the readings disagree or neither sees the edge: e5's west wing; the north
  eaves of w1, w3, s1 and the Fourth Street house; s3's south edge and s2's west end; the corners
  at e1 (north-west), e3 (north-east), w2 (south-east). Another print of the same flight, or the
  oblique of 1934–36 once its camera is fitted, could settle them.
- (4 December) South of North Avenue: once sheet 49 has its third point, the five roofs of 1949
  (E1–E5 above) can end or replace `sb554`, `sb555`, `sb559`, `sb556`. (8 December, on the photograph's
  sheet 62 itself, guidebook 4.14.7: `sb555` 285…301, `sb559` 308…317.5, `sb556` 323…332.5, all
  z 158…175, lie on roofs. E1 is `sb559`, E2 `sb556` with a wing; E3 (339…350) and the house
  between `sb555` and `sb559` are on no map and are not drawn yet. The readings of 4 December
  put all of them 5–6 m too far south: they were made 90 m past the fitted grid.)
- (4 December) The north end of the Brittain Drive block, north of z −270: buildings square to
  Fourth Street, at the edge of the fitted area and cut by the seam at x 214; a look of its own,
  with the fit checked there. The gabled building east of `h49-br-n4` (x 184…197, from z −266.7
  south): its south edge.
- (4 December) Heights of the houses of 1949 from their shadows (depth × tan 47°).
