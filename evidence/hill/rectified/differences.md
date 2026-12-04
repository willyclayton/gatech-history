# The Hill and the old campus west of it: the sheets against the model

The block **x −320…70, z −490…170** (frame metres: x east, z south, from Tech Tower). For each
rectified sheet: what it shows that the model of that year lacks, what the model shows that the
sheet does not (phantoms, with the record's id and its own note), and footprints that differ by
more than 3 m. Boxes are `x0…x1 × z0…z1`, read by eye off enlarged crops of the rectified sheets
with a 5 or 10 m grid, good to about 1.5 m unless said; on the 1949 sheet about 3 m west of
x −120, and tall roofs may lean up to 4.5 m east in the strip x −50…70, z −130…30 (`README.md`).
Rings for everything that needs a new outline are in the `*.trace.json` files.

The model is the catalogue as the page builds it (`buildCatalog` with the Sanborn houses and the
inventory, as `main.js` calls it), dumped on 3 December 2026 after `history.js` took Knowles' Sanborn
outline, Emerson's 1925 and the `TRACED` table (in this block that changed nothing west of x 54).
A record stands in a year when `built ≤ year < gone`. Nothing is named here that a sheet does not
letter or the model does not already name; "not identified" means exactly that.

## The ones that matter most

1. **Houses of 1911 that the model keeps standing for decades after they were gone.** The model
   ends a Sanborn house only when a later building goes up on its ground, so houses on ground that
   became a car park stay. On the 1949 photograph these are car parks or bare ground:
   - `sb126`, `sb123`, `sb118` (−163…−145 × −219…−178) and the shed `sb112`: **standing in the
     model until 2010** ("by 2011, when Clough Commons went up on its ground"). Cars are parked on
     them in 1949; blank on the maps of 1954–1983; a car park in 2000.
   - `sb88`, `sb83`, `sb77` (−163…−145 × −134…−96): until 1958–59 in the model ("Skiles"); rows of
     parked cars in 1949.
   - `sb22` (−100…−81 × 87…99, between ESM and Guggenheim): **until 1984** in the model ("last seen
     on the USGS map of 1983": the map's black there is the ESM Building); parked cars and
     Guggenheim's shadow in 1949.
   - `sb64` (−165…−151 × −64…−54, bare slope), `sb101` (−53…−36 × −161…−153, lawn), `sb47` and
     `sb46` (−144…−128 × −24…−4: under a different, large building, see 4), `sb14`
     (−156…−136 × 121…139: a paved forecourt), `sb9` (−207…−194 × 68…80: a yard with cars).
2. **Hightower Textile Building (`lost-hightower`) has the wrong outline.** Model:
   −269…−221 × −269…−169 (the 1954 map's blob). Photograph of 1 March 1949 (already roofed) and
   county photograph of 2000 agree: a north block −273…−235 × −278…−229 and a wider block across
   its south end −279…−231 × −229…−205. The model is 9 m short at the north and 36 m too long at
   the south. Ring in `1949-gsu-aerial.trace.json`.
3. **The Shop (`lost-shop1`, `lost-shop2`) is drawn as the 1954 map's blob** (−52…−28 × −59…20,
   skewed). Sanborn 1899 and 1911 and the 1949 photograph agree on its plan: a foundry head
   −54…−33 × −53…−46, a stem −45…−33 × −46…4.5, a machine shop of two storeys −54.5…−30 × 4.5…24, and
   a boiler annex on the west side (−58…−45 × −32…−13 in 1911, −57…−44 × −32…2 in 1949). Rings in
   all three trace files.
4. **A large building west of the Coon Building is missing in 1949**: −153…−131 × −57…−23 (dark
   roof 22 × 34 m) with a lower part across its south end, −153…−128 × −25…−9. The model has two
   Sanborn houses there (`sb47`, `sb46`). Blank on the 1954 map. Not identified.
5. **The Coon Building's front and west wing stood by 1911; the model pulls them down in 1919.**
   Sanborn 1911 letters them "GEORGIA SCHOOL OF TECHNOLOGY": west wing −121…−107.5 × −49…3
   (BL. SM. SHOP, FOUNDRY, one storey) and front −121…−80 × 3…17.5 (offices, library, class rooms,
   draughting; three storeys at the east, fire-proof), on today's Coon outline to 1.5 m. The model
   has them as `sb13`, `sb127`, `sb11` ("Building", gone 1919.15, "by 1920, when Coon Building went
   up on its ground") and Coon (`w42831047`) whole from 1920. Only Coon's long east wing
   (−99…−85 × −62…3) is absent from the 1911 sheet (two dwellings, `sb56` and `sb62`, stand there).
6. **`map-t7` is one building too many and one too few.** Model: "Building", 11…41 × −131…−90,
   1954–1983 (USGS). The 1949 photograph shows two buildings on that ground: the 1927 building the
   model already has (`w42706681`, 13…38 × −133…−122, with a lower annex 37…44 × −134…−122) and a
   long gabled one, **9…47 × −113…−98**, which stands in 1949 (model: nothing until 1954) and is
   still there on the photograph of 2000 (8…45 × −113…−99; model: gone 1983). Gone by 2022.
7. **A building east of the Shop is missing in 1949**: −26…−12 × −47…−11, one long hipped roof, on
   and beyond the ground of the 1911 blacksmith shop (−26…−15 × −37…−12; the model ends `sb12` and
   `sb49` in 1912, "last seen on the Sanborn map of 1911"). Not identified.
8. **Three buildings round Hinman and Old Civil Engineering are missing in 1949**, and two of them
   are black on the 1954 map: a gabled hall −30.5…−13.5 × −200…−167 west of Old Civil Engineering
   (1954: about −22…−8 × −197…−165); a building turned 15° on the Rich Computer Center's ground,
   corners (−5, −314), (15, −320), (22, −295), (0, −289) (1954–1983: a black square about
   −8…10 × −308…−285); a white-roofed building 6…17 × −224…−206. None identified.
9. **Buildings the model dates later stand on the 1949 photograph.** A long gabled roof on the
   Caddell Building's outline, −197…−186 × −470…−432 (`w42706130`: 1955, Fact Books). Dark roofs on
   today's outlines of three fraternity houses, `w42830020` (ΔΤΔ), `w42830080` (ΣΑΕ) and
   `w42706611` (ΑΤΩ), which the model shows from 1972 (undated, "campus map of 1972"); all three
   are black squares on the 1954 map too. Whether they are the same buildings as today's cannot be
   told from above: the roofs have the outlines' place and turn.
10. **Where the 1911 atlas stops, the model of 1949 is empty.** North of z −238 and in the
    triangle between Hemphill Avenue, Cherry Street and North Avenue the model has almost nothing
    in 1949; the photograph shows about ten houses and sheds in the north (boxes below) and the
    triangle full of roofs. Hinman is also drawn as today's joined outline: in 1949 its north
    building (−17…9 × −273…−262) stood apart from the laboratory, with a yard between.

## 1899 (Sanborn sheet 109)

Covers x −88…70, z −115…80: Cherry Street to the frame dormitories. Lettering: "GEORGIA SCHOOL OF
TECHNOLOGY"; "SHOPS", "FOUNDRY", "MACHINE SHOP 1st, WOODWORK AND PATTERN SHOP 2nd"; "BLKSM. SHOP";
"A. FRENCH TEXTILE SCHOOL, BEING BUILT"; "ACADEMIC DEPARTMENT", "CHAPEL"; "DORMITORY, DIV. F".

- Sheet, not model: a small frame shed west of Cherry Street, −84…−80 × 40…46 (the model has its
  neighbour, 47…55).
- Model, not sheet: none. Tech Tower (`w42706709`) and A. French (`w42706702`, 1898: "being built"
  on a sheet dated 1899) sit on the drawn walls within 1.5 m; `sb12` is the blacksmith shop,
  `sb61` the coke shed, `sb5` the dormitory.
- Shape: the Shop (see 3). The sheet stops at z 80, so it says nothing about Swann (1900).

## 1911 (Sanborn volume 1, sheets 58 and 48)

Covers x −218…70, z −238…170. Lettering on the campus: "SHOPS" with "FOUNDRY", "MACHINE SHOP 1st,
WOODWORKING SHOP 2nd", "BRASS FOUNDRY"; "BL. SM. SHOP" (frame, east of the Shops); "HOSPITAL";
"THE A. FRENCH TEXTILE SCHOOL"; "LYMAN HALL, LABORATORY OF CHEMISTRY"; "ACADEMIC BLD'G" with
"CHAPEL, Y.M.C.A."; "LIBRARY"; "ELECTRICAL BLD'G"; "SWANN DORMITORY"; west of Cherry Street a second
"GEORGIA SCHOOL OF TECHNOLOGY" (see 5). Streets: Cherry, Plum, W. 3rd (in two offset stretches,
z −140 east of Cherry and z −90 west of it), W. Kimball (z 30), Hemphill Av., W. North Av.;
"CITY WATER WORKS SHOPS" west of Hemphill.

- Sheet, not model: three dwellings cut by the sheet's west margin (−218…−203 × −125…−108,
  −218…−203 × −108…−92, −220…−207 × −65…−55). Nothing else: the model's houses here were taken
  from this sheet and sit on it.
- Model, not sheet: none found. Lyman Hall, Carnegie (both 1906), Chapin (1910, the "HOSPITAL"),
  Swann, Savant, A. French and Tech Tower sit on the drawn walls within about 1.5 m.
- Shape or identity:
  - the Shop (see 3);
  - the building on Coon's ground is three anonymous records that end in 1919 (see 5);
  - `map-t12` ("Building", −184…−172 × −26…−14, 1911–1967) is a frame dwelling on the sheet,
    −188…−172 × −24…−15, drawn by the model as a 12 m square;
  - `sb74`, `sb81`, `sb89` (−52…−31 × −134…−95) are named "Georgia Tech building": the sheet marks
    all three "D" (dwelling).

## 1949 (aerial survey, flown 1 March 1949)

Sun near due south, about 48.5° high (close to local noon); shadows fall north, about 0.88 times
the height that casts them. (Corrected 4 December 2026, from "south-east, shadows north-west":
two readings of the houses north of Third Street, `evidence/east-dorms/rectified/differences.md`.)

- Sheet, not model (campus ground, east of Hemphill Avenue):
  - large building west of Coon, −153…−131 × −57…−23 and −153…−128 × −25…−9 (see 4);
  - building east of the Shop, −26…−12 × −47…−11 (see 7);
  - long gabled building 9…47 × −113…−98, and the annex 37…44 × −134…−122 (see 6);
  - hall west of Old Civil Engineering, −30.5…−13.5 × −200…−167; the turned building at
    (−5, −314)…(22, −295); the white roof 6…17 × −224…−206 (see 8);
  - a building at Hemphill Avenue and the west stretch of Third Street, about −216…−199 × −87…−71
    with a wing −212…−197 × −71…−53 (poorly seen; not identified);
  - the roof on Caddell's outline and the three fraternity roofs (see 9); north of them a white
    flat roof at about (4, −407)…(24, −398), and lower roofs 36…50 × −385…−365 (not traced);
  - houses on the west side of Cherry Street: −103…−83 × −157…−143, −103…−83 × −170…−158,
    −100…−82 × −217…−203, −100…−80 × −246…−228;
  - north of the 1911 sheet, where the model has no record at all in 1949: houses at
    −90…−75 × −465…−440, −272…−246 × −470…−455 (two), a yard with stacked rows
    −240…−213 × −465…−432, sheds −222…−210 × −287…−262 east of Hightower;
  - the triangle Hemphill–Cherry–North Avenue (−180…−105 × 25…145): the model has five Sanborn
    houses and four sheds; the photograph shows it built over (the biggest roofs: −180…−165 × 27…38,
    −160…−140 × 40…65, about −155…−120 × 68…100). Read at small size only: no boxes to rely on.
  - not buildings: a car park of some 250 cars on −195…−100 × −200…−95; a new curved road from
    (−200, −80) round to Hightower; an oval drive −210…−100 × −410…−290 on open ground.
- Model, not sheet (phantoms):
  - `sb126`, `sb123`, `sb118`, `sb112`; `sb88`, `sb83`, `sb77`; `sb22`; `sb64`; `sb101`; `sb47`,
    `sb46`; `sb14`; `sb9` (see 1 for boxes and the model's notes);
  - small sheds of 1911 the model still shows, on ground that is car park or pavement in 1949:
    `sb85` (−121…−113 × −124…−121), `sb79` (−117…−111 × −109…−105), `sb90`;
  - not decided (trees or shadow over them): `sb57`, `sb51`, `sb48`, `sb45`, `map-t12`, `sb23`.
- Model and sheet agree (a roof on the outline): `sb76`, `sb84`, `sb113`, `sb120`, `sb117`,
  `sb105`, `sb44`, `sb43`, `sb41`, `sb33`, `sb16`; ΦΔΘ (1945), ΧΦ, ΒΘΠ; and every campus building
  that still stands (Tech Tower, A. French, Lyman, Carnegie, Savant, Swann, Chapin, Holland,
  Coon, D. M. Smith, the 1927 building, Guggenheim, ESM, Old Civil Engineering, Daniel, Hall).
  Bradley (1951) is not there yet: agreed.
- Shape or place off by more than 3 m:
  - Hightower (see 2); the Shop (see 3);
  - Hinman (`r4578450`): the model's outline joins the laboratory (−50…−13 × −250…−207) to the
    north building (−17…9 × −273…−262) across −13…9 × −262…−235, which in 1949 is a yard with sheds;
  - west of Hemphill Avenue the model keeps the 1911 shapes of the water works shops (`sb10`,
    `sb24`, `sb23`); the roofs of 1949 are different buildings: about −218…−203 × 35…68,
    −218…−200 × 82…115, −195…−183 × 83…102 and a flat roof −222…−185 × 103…125 (small size only).
- Just outside the bounds: the model's Greybar Electric Building (1949, city survey) is
  foundations and a steel frame on 1 March 1949.

## 1954 (USGS, Bolton)

The campus is untinted and its buildings are drawn one by one; lettering covers z < −410.

- Sheet, not model: the hall west of Old Civil Engineering (black, about −22…−8 × −197…−165); the
  building on Rich's ground (about −8…10 × −308…−285); three black squares for the fraternity
  houses (about 40…55 × −385…−370, 10…22 × −372…−360, −25…−12 × −362…−348); a black square about
  −170…−157 × 41…52 beside `map-t14`.
- Model, not sheet: `sb126`, `sb123`, `sb118`, `sb88`, `sb83`, `sb77`, `sb64`, `sb47`, `sb46` are on
  blank campus ground (the map leaves houses out, so this alone proves nothing: the 1949
  photograph is the evidence). The large building west of Coon is not drawn either.
- Shape: Hightower, the Shop and `map-t7` are the model's shapes because they were taken from
  this map: see 2, 3, 6. Architecture East, the Price Gilbert Library, Coon, ESM, Guggenheim, Smith,
  Chapin, Holland, A. French agree as symbols.

## 1968, 1973, 1983 (USGS, Northwest Atlanta, photorevised)

- Purple, and in the model: the Skiles Building, the buildings west of Coon
  (−183…−120 × −55…15), the one west of ESM, the addition west of Old Civil Engineering, the
  Rich Computer Center; in 1983 also Van Leer and Architecture West.
- Sheet, not model: the black square on Rich's ground, unchanged on all three (it may only be
  unrevised).
- Model, not sheet: `sb126`, `sb123`, `sb118`, `sb112` and `sb22` are still standing in the model
  on all three; the maps show blank ground at the first four.
- Van Leer (1961) is missing from the 1968 and 1973 revisions and drawn in 1983: not a difference.
- 1973 was looked at only at small size.

## 2000 (Fulton County orthophotograph)

- Sheet, not model: the long building 8…45 × −113…−99 (see 6); a white ribbed roof
  −148…−127 × −47…−22 between the Weber buildings and Coon (a car park by 2022; not identified); a
  large flat-roofed building with a court, about −170…−80 × −475…−430 (the model has nothing
  there until its Klaus Building outline of 2006); a dark roof on the outline of `w42706609`
  (ΠΚΦ, 27…57 × −461…−434), which the model shows from 2005.
- Model, not sheet: `sb126`, `sb123`, `sb118`, `sb112` (a car park).
- Shape: Hightower (see 2).

## 2022 (Fulton County orthophotograph)

Looked at for x −200…70, z −150…60 only: every model outline there sits on a roof; the long
building north of Holland and the white roof west of Coon are gone. No difference found.

## Not compared

- Streets and paving in any year (Cherry Street ran through to z −490 in 1949, under the model's
  Architecture East of 1952; Hemphill Avenue; the two stretches of Third Street; W. Kimball).
- House by house: the triangle Hemphill–Cherry–North Avenue, the ground west of Hemphill Avenue,
  and the row south of North Avenue (z 150…170).
- The 2022 photograph outside its middle; 1973 at full size.
- Heights. Shadows on the 1949 sheet would give storeys; only rough notes are in the traces.

## Acted on (3 December 2026)

Each was looked at again on a crop (`tools/sheet_crop.py --ids`) before the model changed.

- **1** `sb126`, `sb123`, `sb118`, `sb112`, `sb88`, `sb83`, `sb77`, `sb85`, `sb79`, `sb90`, `sb22`,
  `sb9`, `sb14`, `sb64`, `sb47`, `sb46`: ended at the photograph (`SB_GONE` in `history.js`: "by 1949,
  not on the aerial photograph"). `sb101` was left: its ground looks like lawn on the photograph,
  but the map of 1954 draws a building just there.
- **2** Hightower: the 1949 ring.
- **3** The Shop: the Sanborn outline, as a two-storey machine shop with the one-storey foundry,
  the boiler house and its additions of 1911 and 1949 as parts. The first Shop (1888–92) is on
  no sheet and is drawn on the same outline; its card says so. Two slivers the tracing had made
  inside the Shop's walls (`sb55`, `sb8`) are no longer buildings.
- **4, 6, 7, 8** added from the photograph (`TRACED`): the large building west of Coon
  (`seen-coonwest49`), the long building north of the Holland plant (`seen-long49`, 1949 to the
  photograph of 2000, in place of `map-t7`), the building east of the Shop (`seen-shopeast49`),
  the hall west of Old Civil Engineering (`seen-civilwest49`, until Crosland Tower), the white
  roof east of Hinman (`seen-hinmaneast49`), the building on Rich's ground (`seen-rich49`, until
  1955). Those on the photograph only are shown for 1949 only; their cards say that nothing else
  is recorded. Heights are from shadow lengths beside Hightower's.
- **5** `sb13`, `sb127`, `sb11` are named New Shop Building and are Georgia Tech's; the blacksmith
  shop (`sb12`, `sb49`) is named; `sb74`, `sb81`, `sb89` (marked D) are houses, not Georgia Tech
  buildings.

- **5, 10** (later) The Coon Building and Hinman go up in parts (`stages`, guidebook 4.17). Coon:
  the front and west wing from 1911 as the New Shop Building, on today's outline and roofs, in
  place of `sb13`, `sb127`, `sb11`; nothing is pulled down in 1919; whole from 1920. Hinman: the
  laboratory from 1939, the building north of it from 1947 as the Calculator building (the Fact
  Books' 51B; it stands apart on the photograph), the whole from 1951 (the connector addition,
  51A in the preservation plan and the Fact Books). The USGS map of 1954 already draws the bar
  and the neck of the connector; it leaves the laboratory's high bay white, which the
  photograph of 1949 shows standing: the map is wrong there, not the model.
- **Streets and paving** (later; guidebook 4.18). From the photograph of 1949: the car park
  −171…−116 × −217…−100 with its eleven rows of cars (shown to 1958; Skiles, 1959, stands on
  its southern half; the library of 1953 takes its north-east corner); the road from Fourth
  Street's west end across today's Tech Green to Third Street (the USGS maps draw it through
  1983; the northern curve to 2011, Clough Commons; the southern stretch to 2000, a car park
  on that photograph); Cherry Street north of Fourth Street to 1952 (the Architecture
  Building); the oval walk (1949 only). Plum Street north of Third Street is lawn and walks
  on the photograph: ended in 1949. `sb78`, `sb110`, `sb73`: gone on the photograph.

## Still open

- **5** Coon's middle (between the wings, north of the front) and its east wing both arrive in
  1920; the photograph of 1949 still shows a small court between the wings. When it was filled
  is not known. The west wing's roof is gabled and the front's east half hipped on that
  photograph (flat in the model: candidates for `gen_roofs.py`).
- **9** Caddell and the three fraternity houses on the photograph of 1949: the same buildings as
  today's? Needs a source.
- **10** The houses of 1949 on Cherry Street (boxes above) and
  north of z −238; the triangle Hemphill–Cherry–North Avenue; the water works west of Hemphill.
- The white roof of 2000 west of Coon, the annex of the 1927 building, the court building of
  2000 north of Ferst Drive, ΠΚΦ in 2000.
- Streets and paving, the rest: the smaller car parks and yards with parked cars of 1949
  (two are noted at `sb22` and `sb9`), the drives between them, the walks across the lawn west of the
  big car park; Fourth Street's line of 1949 east of x −89.5 (5 to 13 m off today's); a
  building south of Third Street's west end, about −213…−196 × −86…−77, not in the model;
  Hemphill Avenue; W. Kimball.
- Undecided under trees: `sb57`, `sb51`, `sb48`, `sb45`, `map-t12`, `sb23`.
