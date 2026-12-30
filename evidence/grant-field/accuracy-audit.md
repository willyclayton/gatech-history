# Grant Field / Bobby Dodd Stadium: accuracy audit, 1905 to 2026

24 December 2026. The stadium only (stands, field, track, lights, press boxes, the North Avenue
front). The model as it is in `gatech/js/data/stadium.js`, `STADIUM` in `gatech/js/data/history.js`,
`gatech/js/stadium.js`, `grantArchitecture.js` and `gatech/models/models.json` was checked against the
evidence bank and against three measured sources. This is the list of what was right, what was wrong and what cannot be told; what has
been put right since is in the note below.

Frame: x east, z south, metres from Tech Tower. Heights are above the playing surface.

> **Since this was written**: findings 1, 6, 7 and 13 were fixed in the merge of 24 December 2026 (`audit/README.md`), and
> **2, 3, 4, 5, 9 and 10 the same day, by rebuilding the stands from the measurements below** (section "The stands as rebuilt").
> **Still open: 8 and 11**, the rows of the stands gone before 1962, and the width of the cut of 2024.
> **28 December 2026**: the stands of 1924-85, the ground and the field's level were measured again; section 10 replaces what is said
> of them above it.
> On 8 the two audits differ: attendance in 2001 suggests the north stand was not in use, the groundbreaking that it stood.

## The stands as rebuilt

Heights above the playing surface, from the 2018 survey (`gatech/data/lidar.json`, 1.5 m cells); lines from the survey
and the county's photographs; the stadium of 1947-57 from the traced aerial of 1949. `node tools/grant_lidar_check.mjs 2018`
now gives a median within 0.5 m for all seven regions (before: 2.4 to 3 m, and 20 m where the north deck's wing was missing).

| Stand | Years | Front line | Section |
|---|---|---|---|
| West, lower | 1947 on (benches bright by the photograph of 2000) | x 140.6, z -50 to 79.5 (1949 aerial; 77.5 on the survey, used from 2000) | 25 rows at 0.32 m, a walk, 12 rows at 0.40 m; top 13.9 m at x 111 |
| West, upper | 1967 on | x 107.3, z -51 to 84.5 | 26 rows, first 23.9 m, 0.60 a metre, top 34 m |
| East, lower (1925) | 1925-2001 | x 220.3, z -48 to 78 | 15 rows, a walk, 22 rows, 0.595 m deep and 0.2745 m high; first row 1.90 m, top row 11.3 m, rim 12.4 m (section 10) |
| East, upper | 1962 on | x 230.9, z -48.5 to 78.5 | 30 rows, first 12.1 m, 0.655 a metre, top 24.9 m |
| East, lower | 2002 on | x 210.4 | 19 rows, 0.32 a metre |
| North, lower | 2002 on | z -45.4 | 17 rows at 0.31, 13 at 0.47 a metre |
| North, upper | 2003 on | z -75.9 from x 218 (186 from 2024) to 136, then a wing turned 27 degrees to (116.9, -66.4), its end cut at 45 degrees, the back corner cut off | 38 rows, first 18.5 m, 0.537 a metre, top 34.5 m |
| South | 2002 on | z 73.8 | 16 rows, 0.34 a metre |
| North (1958) | 1958-2001 | z -38.8, x 157.2 to 205.5; splayed after ten rows to x 150.2 and 214.4; back z -64.3 (photograph of 2000) | 33 rows by the depth; four mouths beside the aisles |
| Horseshoe | 1925-85 | flatter than a half circle: the points of section 10 | as the east stand; 39 rows between the raking walls |
| Track | 1925-85 | inner line x 149.4 to 213.4, ends at z -58 and 102.9 (1952 aerial) | |

Not from a measurement, and said so in the data: the suites' depth behind the west stand's top, the mouths' spacing on
the two old decks, the east end of the north deck after 2024.

## How it was checked

| Check | Against | Tool |
|---|---|---|
| Every piece's first and last year | `chronology.md`, `observations-repo.md`, `observations-archives.md` | read |
| What a visitor sees in each year | 22 years rendered from the air (`tests/grant_views.js`), 5 straight down | looked at |
| The stands since 2002, and the three older ones that still stand | the 2018 lidar survey (`gatech/data/lidar.json`) | `node tools/grant_lidar_check.mjs [year]` |
| Stand fronts, the field, the north end | Fulton County photographs of 2000, 2003, 2018, 2022 (`tools/aerial_crop.py`, 0.1 and 0.3 m a pixel; not redistributed) | overlay by eye, good to about 1 m on the ground |
| The stadium of 1947-57 | the traced aerial of 1 March 1949 (`rectified/1949-gsu-aerial.trace.json`) | distances from traced points to the model's lines |
| The stands of 1911 | `rectified/1911-sanborn.trace.json` | boxes compared |
| Row counts | seats recorded for each stand, at 18 in a seat and 1.2 m an aisle | arithmetic on the model's own lines |

Verdicts: **right** (agrees with a source of the time or a measurement), **off** (a measured or
photographed fact says otherwise), **unsourced** (drawn, but no source gives it), **gap** (stood, by
the evidence, and is not drawn), **open** (sources disagree or nothing was read).

## 1. The findings that matter most

Ranked by how wrong the picture is for a visitor.

1. **No floodlights from 1932 to 1946.** The model takes the lights of 1929 away in 1932. Steel
   lattice towers with banks of eight lamps stand on both sides in The Blue Print 1933
   (`img/bp1933-high-view.jpg`), and the digests have them in the 1936, 1938 and 1945 seasons, three
   in use at night in 1939, a row of masts behind the west stand on 1 December 1945. The Alumnus of
   1929 prints their number and height: "8 eighty-foot towers, four on each side of the stadium".
   The model's are 19 m posts with six lamps each, called illustrative; the source gives 24 m
   lattice towers. East side 1947-49: no lights in the model either.
2. **The west lower stand of 1947 is two different stands in the model, and neither is the one
   that stands.** It was not rebuilt in 2003 (HSR 2020), yet in 2003 the model moves its front 5.6 m
   toward the field (x 139.5 to 145.1), shortens it and changes its rake. The survey and the
   photographs of 2000 and 2018 put the front at x 140.5-141.5 in both years, the stand at
   z -50 to 79.5 (model: -50 to 68 before 2003, -41.5 to 70.5 after), rising 0.39 m a metre for 21 m
   and then 0.51 (model: 0.47 and 0.61 before 2003, 0.45 after). From 2003 the model is a median
   3.0 m too high over the whole stand.
3. **Both old upper decks stand too far toward the field.** West (1967): the survey has its front
   edge at about x 107.5 and its back at about x 85.5; the model has x 115.1 to 90.8, so it overhangs
   the lower stand by 7 m too much and stops 5 m short behind. It is also 7 m too far north
   (survey z -51 to 84.5; model -60.5 to 79.5). East (1962): front edge at about x 229.5, back past
   x 250; the model has 224.1 to 245.7 and sits a median 2.4 m too high. In 2003 the model lifts the
   west deck's front row from 14 m to 18 m: the deck did not move; 18 m fits the survey better at
   the back, and neither fits at the front (survey: about 24 m at x 107).
4. **The north upper deck of 2003 is 19 m short at its east end and has no north-west wing.** The
   photographs of 2018 and 2022 show it straight from about x 130 to x 218, with a wing turning
   south-west down to about x 95. The model is a rectangle x 103 to 199. The cause: the survey grid
   is cut to OpenStreetMap's stadium outline, which stops at x 200 there, and the deck's length was
   read off the cut grid. The cut for the Fanning Center (2024) is therefore taken off the wrong
   end point (model: x 199 to 167).
5. **The rebuilt lower stands are too close to the field and about 2.4 m too high.** Fronts on the
   2018 photograph: north z -45.4, south z 73.8, east x 210.4. Model: -41.55, 70.45, 209.1, so 3.9,
   3.4 and 1.3 m too close. The model's north and south fronts stand on the end lines of the field
   (z -40.4 and 69.3).
6. **2002 is drawn with the new stands round the old field.** The lower east, north and south
   stands of 2002 are set round the field's present middle (177.1, 14.45), but the paint stays at
   the old middle (180.5, 24.7) until 2003: 9 m of the south end zone lie under the new south seats.
7. **The running track is gone a season early.** `track47` ends in 1985; the photograph of
   11 October 1985 shows six lanes round the field. Its removal is not recorded, so it should show
   through 1985.
8. **The north stand of 1958 is gone a season early.** `north58` ends at 2001.0, so the 2001 season
   has an open north end. It stands on the county photograph of 2000 (x 150 to 215, z -64.5 to -39),
   and ground was broken on 23 November 2001, after the season. `rectified/README.md` said the 2000
   photograph shows it gone: that was wrong and is corrected.
9. **The horseshoe's closed end is drawn as a semicircle; it was flatter.** On the 1949 trace the
   side stands and the track run straight to about z 80-84 and the end is a half-ellipse (33.2 by
   22 m at the track's inner edge). The model starts the curve at z 71. Traced points lie a median
   3.0 m and up to 5.2 m from the model's front row, the track's inner edge up to 4.4 m: outside the
   2 m that `how: 'measured'` promises. The west and east stands are 11.5 m and 8.5 m short at
   their south ends for the same reason.
10. **Too few rows in the stands of 1924, 1925, 1947 and 1958.** See 3.5. The east stand has 31
    rows; a count on the 1933 photograph gives about 37, and its 9,684 seats need about 40. The west
    stand of 1947 has 31 rows for 13,051 seats, which need about 45: the 1949 trace shows the upper
    tier running back under the press gallery (seats to x 120, portals 116-120, the gallery
    106-115.6), where the model has six rows.
11. **No stand at all in 1913.** The wooden stands of the 1911 map go in 1913 and the concrete
    stand comes in 1914. The first game on Grant Field was played on 27 September 1913. What stood
    that season is not known; the picture of an empty field is not evidence either.
12. **The north end before 1958 is shown in two sample years only** (1925, 1950). Photographs have
    bleachers there in November 1925, in 1944, on 1 December 1945 and 2 October 1948; texts in 1950
    and 1952-57. Off season the ground was open (aerials of 1949, 1952, 1955). The model's bleachers
    start at z -62 and rise north; the photographs put them on the track's north curve (z -31 to -63).
13. **The south stand has no cross-aisle and no vomitories.** (Drawn since; section 10.) Photographs of 1929, 1939 and 1985
    and the vertical of about 1940 show a cross-aisle with hooded vomitories (three in view in 1929,
    about six in 1985).
14. **No scoreboard before 2009.** Photographs: on a frame over the north bleachers (1925), at field
    level in the curve (about 1935), on the gymnasium's wall (1944, 1948), on top of the south curve
    (1958 to 1985), at the top of the north stand (1962, about 1973), on the Wardlaw Center's roof
    (1995). None is drawn, by choice (`architecture.md`). Likewise no goalposts in 1913-24. (From
    1925 on, since 24 December 2026, each form is carried forward to the next picture: the H to 1973,
    the fork to 1984. The card says the years between are assumed.)

## 2. Year by year

| Years | The model shows | The evidence | Verdict |
|---|---|---|---|
| 1905-1910 | open ground | bleachers and a fence by January 1905, sizes not recorded; the 1908 campus map draws outlines on the west, north and east edges (not registered) | right to draw nothing; the 1908 map is unused |
| 1911-1912 | four timber stands from the Sanborn map, the grandstand roofed | boxes agree within 2 m, except the east seats: 9 m deep on the map, 4.8 m in the model, front 3 m too far east. Also on the map and not drawn: "PLATFORM 12' HIGH", the 12 ft board fence | right; rows and heights unsourced |
| 1913 | the field, no stand | first game 27 September 1913 | gap (finding 11) |
| 1914-1924 west | concrete stand, 23 rows, 108 m, whole from 1914; cover of 21 bays with a glazed press box under it from 1915; three brick stairs | half ready for 1914, whole by 1915 (which half not recorded). Rows, tread, riser, brick ends: HSR. 5,640 seats: the model's lines give 5,190. Roof on posts in photographs dated 1914-15: 14 posts counted (1914-15, 1920), HSR says 21 bays. Press box in 1920: a small hut ON the roof near the middle (also on the roof in 1933) | stand right; length placed; press box unsourced and against the photographs; roof bays open; south end was open concrete steps (1920), drawn as a wall |
| 1914-1924 east | timber stand, 14 rows, 80 m | HSR: timber, "1913-1914". Photographs of the 1915 and 1916 seasons show no stand on the other side, only a rail; a long low unroofed bank by 1919-20 | start year open; size unsourced (marked placed) |
| 1914-1924 other | no track, no south seats | the 1915 bird's-eye drawing has an oval track and a diamond; old wooden stands at the south were cleared in March 1925 | gap (no shape known) |
| 1925-1946 | east (1924) and south (1925) concrete stands, North Avenue front and towers, track, wooden south-west link, north bleachers in 1925 only | dates right. See findings 9, 10, 13. Arcade: 28 arches in the model, 24 counted on the straight in 1952. A booth on the east stand's top rear near midfield (1933, 1945, 1951, 1952) is not drawn. The link is recorded in 1944 in words only; no picture shows it, so it is no longer drawn | dates right; shapes measured again in section 10 |
| 1929-1946 lights | eight posts 1929-31, none after | finding 1 | off |
| 1929 | loudspeaker bank on the south wall, this year only | one photograph, 1929 | right |
| 1945-46 | plain end zones | diamond-hatched end zones on 1 December 1945; the model hatches 1947-57 | off (start), end year unsourced |
| 1947-1957 | new west stand, press gallery, two round ramps, three concrete light masts, chute, new track | opened 27 September 1947. Stand depth, gallery, portals (every 23.6 m), ramps, masts (0.14, 0.44, 0.73 of the length) agree with the 1949 trace and the 1952 aerial within 2.5 m. Gallery: two glazed levels and a roof deck in photographs of 1947 and 1958; one level of 3.1 m in the model | plan right; rows and south end off (2, 9, 10) |
| 1950-1961 east lights | four lattice towers behind the east stand from 1950 | "1950" is a bid list for a deck that was not built; a lattice tower in 1951; single-shaft towers in the 1952 aerial | start year unsourced; type open |
| 1958-2000 | north stand, 61 m, 28 rows | finished for 1958. On the 1962 photograph: four sections, four vomitories, a steel trestle at its east end. On the 2000 photograph x 150-215, z -64.5 to -39 (model x 150-211, z -61.6 to -40). 5,700 seats recorded; the model's lines give 3,440 | date right; placed within 4 m; rows off; end off (finding 8) |
| 1962-2002 | east upper deck, 30 rows, eight sections; lamp racks on its rim | 1962 right. Position: finding 3. A concrete tower with a ring of lamps stands beside the deck in 1964; racks are first seen about 1973 | deck date right, place off; lights 1962-72 unsourced |
| 1967-2002 | west upper deck, 12 bays, 7 vomitories, three gantries; press level the whole length | 1967 right (Wikipedia: 1968). Position: finding 3. Press box under the deck for about 40% of its length (aerial of about 1973) | date right; place off; press level off |
| 1971-1994 | green synthetic field | April 1971; grass from 1995 rests on Wikipedia | right |
| 1985 | south stand, no track | finding 7 | off |
| 1986-2001 | no south stand; aluminium east benches from 1986; Wardlaw front from 1988 | demolition from December 1985; benches 25 July 1986; Wardlaw 1986-88 in the sources. The 2000 photograph shows no seats at the south. The field in 2000: goalposts at z -33.4 and 75.1, so its middle was at about z 20.9, not 24.7 | right; field 3.8 m too far south by 2000 (when it moved is not known) |
| 2001 | open north end | finding 8 | off |
| 2002 | new lower east, north, south; old west; old field | finding 6. Whether the field had moved by the 2002 season was not read in a source of the time | off as drawn |
| 2003-2023 | today's bowl | findings 2 to 5. Seats by the model's lines: about 44,800 against 55,000 | off in place, by 2 to 19 m |
| 2009 on | south video board, ribbon boards | Wikipedia only (low) | open |
| 2020 on | synthetic turf; dark end zones from 2025 | announcement of 2020; photograph of 2025 | right |
| 2024 on | north upper deck cut by 32 m at the east | sections 217-219 removed (Wikipedia); no plan or survey read | unsourced width; wrong end point (finding 4) |

## 3. The measurements

### 3.1 The 2018 lidar survey

`node tools/grant_lidar_check.mjs 2018` and `... 2002`. Model minus survey, metres, over the cells
where both have a stand.

| Stand | Model of 2003 on: median (10th to 90th) | Model of 2002: median |
|---|---|---|
| west lower | +3.0 (+2.5 to +8.4) | +1.1 |
| west upper deck | +0.5 (-20.7 to +2.7) | -0.6 |
| east lower | +2.4 (+1.7 to +4.3) | +2.3 |
| east upper deck | +2.4 (+0.2 to +2.9) | +2.3 |
| north lower | +2.5 (+1.9 to +3.1) | +2.2 |
| north upper deck | -1.3 (-7.9 to 0.0) | not built |
| south seats | +2.4 (+0.7 to +3.0) | +2.4 |

The large negative tails are the backs of the decks, which the model stops short of. Read off the
survey's cross-sections (grid 1.5 m, smoothed over about 4 m, so edges are good to about 2 m):

| What | Survey | Model |
|---|---|---|
| west lower: front, rake | x 141; 0.39 to x 120, then 0.51 | 145.1; 0.45 (2003 on) |
| west upper: front edge, top row, back; length | x 107.5 at about 24 m; x 90 at 34 m; x 85.5; z -51 to 84.5 | 115.1 at 19 m; 90.8 at 34 m; 91; z -60.5 to 79.5 |
| east upper: front edge, back; length | x 229.5; beyond 250; z -48.5 to 78.5 | 224.1; 245.7; z -53.5 to 76.5 |
| north lower: rake | 0.35 | 0.38 |
| north upper: front edge, top | z -75; z -107 at 34.5 m | -69.6; -103 at 33 m |

The west deck's 27 rows fit the surveyed 17.5 m at a tread of about 0.65 m; the model uses 0.9.
The east deck's 30 rows fit 20.5 m at about 0.68 m; the model uses 0.72.

The survey grid is masked by OpenStreetMap's stadium outline and by the pitch: it says nothing
north of z -63 east of x 200, and nothing lower than 0.6 m.

### 3.2 The county photographs

- 2018, 0.1 m a pixel: the painted field matches the model's (177.1, 14.45) within 0.5 m. Stand
  fronts: west x 140.5-141, east 210.4, north z -45.4, south z 73.8.
- 2000: west front x 140, east front 218.6 (model 220.6), the north stand as in finding 8, no
  south seats, no track; cars parked on the old track's west straight. Goalposts at (181.2, -33.4)
  and (180.5, 75.1).
- 2018 and 2022: the north upper deck as in finding 4. Tall roofs lean up to 3 m on these
  photographs; the figures above are for the ground or allow for it.

### 3.3 The aerial of 1 March 1949

| Traced | Model | Difference |
|---|---|---|
| west stand 105 to 140.5 by -50 to 79.5 | 105.2 to 139.5 by -50 to 68 | south end 11.5 m short |
| its gallery 106-115.6, portals at z -37, -13.5, 11.5, 35 | gallery 105.2-114.9, portals -38.2, -14.6, 9, 32.6 | within 2.5 m |
| east stand 220.3 to 246.5 by -48 to 79.5; walk at x 232.4; portals every 19.5 m from z 8 | 220.6 to 246.1 by -49.5 to 71; walk 231.2-232.8; every 19.6 m from z 8 | south end 8.5 m short; rest within 1.5 m |
| south stand's front, 13 points | arc about (180.5, 71), r 41 | median 3.0 m, worst 5.2 m |
| south stand's back, 15 points | arc about (178, 63), r 67 | median 1.0 m, worst 3.0 m |
| track's inner edge, south end and north curve | two half circles of 33.2 m on straights z -22.3 to 71.7 | up to 4.4 m and 3.2 m; traced straights run z -31 to 84 |
| ramps, chute, towers on North Avenue | the same boxes | right |

### 3.4 The Sanborn map of 1911

Grandstand, the U of open seats and the north seats agree within 2 m. East seats: 245-254 by 41-82
on the map; the model's are 248-252.8 by 40-82.

### 3.5 Seats

Seats the model's own lines hold (18 in a seat, 1.2 m an aisle, vomitories taken out) against the
seats recorded for the same stand. At 16 in a seat the model's figures rise by an eighth.

| Stand | Model | Recorded | Share |
|---|---|---|---|
| west 1914-46 | 5,190 | 5,640 (1916), 5,460 painted numbers | 92% |
| east 1924 | 6,980 | 9,684 (1950) | 72% |
| south 1925 | 8,090 | 10,898 (1950), 12,000 (1985) | 74% |
| west 1947 | 7,060 | 13,051 (1950) | 54% |
| north 1958 | 3,440 | "5,700 plus" (1958); 4,105 (Wikipedia) | 60% |
| east deck 1962 | 7,640 | 44,000 to 52,300: 8,300 added | 92% |
| west deck 1967 | 7,590 | 7,339 | 103% |
| all, 2003 | 44,790 | 55,000 | 81% |
| north deck's cut, 2024 | 2,430 | 3,087 | 79% |

The decks and the first west stand come out right, so the method holds; the concrete stands of
1924-58 are short of rows, the west stand of 1947 by about a third.

## 4. Dates, piece by piece

| Piece | Years in the model | Verdict |
|---|---|---|
| `grand11`, `court11`, `north11`, `east11` | 1911-1912 | start is "on the map of 1911": right. End: not recorded; a roofed timber stand is in a photograph of "about 1912-13" |
| `west13`, `westStairs` | 1914-1946 | right (whole footprint from 1914 is a stated choice) |
| `cover15` | 1915-1946 | a roof is on photographs the archive dates "1914-15", so 1915 may be a season late; there in 1933; end not shown by a picture |
| `east14` | 1914-1923 | start open (see 2) |
| `east24` / `east86` | 1924-1985 / 1986-2001 | right |
| `south25`, `front25`, towers | 1925-1985.95 | right; the front's own end is not recorded |
| `track25` (one oval with `track47` now) | 1925-1946 | "by March 1925" is right; a track is drawn on the 1915 bird's-eye |
| `woodLink25` | not drawn since 28 December 2026 | recorded in 1944 only, in words. The aerials of 1945 and later do not show it |
| `temporaryNorth1925`, `temporaryNorth1950` | 1925, 1950 | each right for its year; see finding 12 |
| `earlyLights29` | 1929-1931 | start right, end off (finding 1) |
| `southPA29` | 1929 | right |
| `west47`, ramps | 1947-2002 | right; the stand is the same one after 2003 (finding 2) |
| `press47`, `masts47` | 1947-1966.9 | right (demolition from 28 November 1966; towers wrecked early 1967) |
| `chute47` | 1947-1957 | on the 1949 aerial; its end is assumed (the north stand of 1958) |
| `track47` | 1947-1984 | end off by a season (finding 7) |
| field hatch | 1947-1957 | there in 1945 and 1952; both ends unsourced |
| `towers50` | 1950-1961 | start unsourced (see 2); "down for the construction" in 1962: right |
| `north58` | 1958-2000 | end off by a season (finding 8) |
| `east62`, `racks62` | 1962-2002 | deck right; racks placed from a picture of about 1973 |
| `west67`, `press67`, `gantries67` | 1967 on | right |
| synthetic turf | 1971-1994, 2020 on | right |
| `South end glazing` (Wardlaw) | 1988 on | sources give 1986, 1987, 1988 |
| `E`, `N`, `S` 2002; `W`, `W2`, `E2`, `N2` 2003 | | right, but the field does not move with them (finding 6); `W`, `W2`, `E2` are not new stands |
| `poles05`, `racks03` | 2005 on, 2003 on | first photograph that shows them: right |
| video board, ribbon boards | 2009 on | Wikipedia only |
| `N2 2024` | 2024 on | year right, shape unsourced |
| goalposts (to 1946 `early.js`, then kits) | H 1925-44 and 1952-60, fork 1974, single 1985-2002, modern 2003 on | each starts at a picture that proves it; since 24 December 2026 it is carried to the next picture (H to 1973, fork to 1984), which is an assumption the card states; 1913-24 blank |

`STADIUM.stands` still lists six stands from before 2002 (W 1913, N 1958-1995 and so on). Nothing
draws them; their years are stale.

## 5. Drawn without a source

Stated as conjecture in `architecture.md` or in the data, and confirmed as such here: the glazed
press box of 1915; rows and heights of every timber stand; the timber east stand's size; the
bleachers' position and rows; the east
tower of the North Avenue front (copied from the west one); glazing, rails, steel sections and
bracing of the decks; the modern street fronts beyond the photographed bays; the 1971 turf's green.

Not stated anywhere as conjecture: the field's place before 1947 (179, 24.7: moved "a number of
feet", by how much is not recorded); 0.76 m treads in the stands of 1924-58; the east stand's seat
boards "painted dark".

## 6. Words in the app

- The stadium's card and `HOLDS` give "about 30,000" for 1925. The Technique of 18 September 1925
  prints 26,183; 30,000 is the HSR and Wikipedia.
- The tour's last stop says "the stadium as the 2018 lidar survey measured it". Section 3.1 says
  how far that holds.
- The card says the stands before 2003 "are drawn from the pictures of their years". True of the
  plan; not of the rows (3.5) or the horseshoe's end (3.3).
- The milestone of 1905 and the tour's first stop are right about what is not known.

## 7. Corrected in the documents with this audit

- `rectified/README.md`: the 2000 photograph shows the north stand of 1958 standing, not gone.
- `chronology.md`, "Not found": the floodlight towers' number and height in 1929 ARE recorded
  (`catalog-repo.json`, `alum1929-floodlights-text`). Not edited there; noted here.

## 8. Not checked

- The Blender scene `models/Bobby-Dodd.blend` (made from the same data: the same findings apply).
- Colours, materials, crowds, sound, clothing (`game-day.md`).
- Heights of any stand before 1962: no source measures one.
- The 1949 photograph itself and the 57 archive pictures seen only at contact size: the caches are
  not in this container, so the digests' words were taken as written. One picture was looked at
  again (`img/bp1933-high-view.jpg`: towers and the hut on the west roof confirmed).
- The county photographs of 2005-2017 and 2019-2021, and any picture of the bowl after the 2024 cut.
- The buildings round the field (gymnasium, armory, Wardlaw, Edge, Moore): outside this audit.

## Joints, supports and ground (24 December 2026)

After the rebuild, every year was looked at from low outside angles and each part's lowest point was
compared with the ground under it. What was changed:

- North stand of 1958: ten rows on the ground, then the steel stand on its own columns (front and back)
  with the track passing beneath (Alumnus 1958; still over it in 1980). Its frame is centred on the stand.
- Track of 1915-46: outer edge at the feet of the stands. The sprint chute runs on from the west straight.
- Timber link of 1925: straight, on the west stand's line (placed).
- Paved ground at the north-west and south-west corners from 2003 (survey of 2018) and round the field
  in 2000 (county photograph). 1986-99 is not recorded and is left grass.
- Under the east deck from 2002: a plain block between the lower stand's back and the Techwood front
  (placed; what is inside is not recorded).
- Suites of 1992 and the press level of 1967: on the walk behind the west stand's top row, the upper
  level set back, as the survey steps there (14, 16, 18 m). The east press hut of 1947 on its stand.
- The decks of 1962, 1967 and 2003: each frame a braced bent (ties and a diagonal a storey between its
  columns), columns and rakers heavier with height, the slab's underside concrete. That they stand on
  open frames is from the photographs (architecture.md); the sections and the bracing are not recorded.

## Aisles, stair mouths and ways onto the field (24 December 2026)

Until now every stand's aisles were painted at an even spacing counted from one mark, and its stair mouths
half a spacing off them, so mouths sat in the middle of sections. They are now measured, stand by stand, off
the county's photographs at 0.15 m a pixel (`tools/aerial_crop.py 80 -120 260 150 --res 0.15`), and cut through
the steps as wells with walls (`aisles`, `voms.at` in `data/stadium.js` and `data/history.js`; `mouthParts` in
`stadium.js`). Stands near the ground are good to 0.3 m; an upper deck leans on a photograph, so the whole
set of its mouths is good to about 1.5 m though their spacing is good to 0.5 m.

| stand | years | aisles | mouths | from |
|---|---|---|---|---|
| west, 1947 | 1947- | ten, 11.7 m apart, z -37.8 to 67.5 (eleven sections) | five, 3 m by 5 m, on the cross-aisle at aisles 1, 3, 5, 7, 9 | 2018 |
| east, 1924 | 1924-2001 | thirteen, 9.75 m apart from z 8 | six on the cross-aisle, on every second aisle | 1949 plan; aisles seen again in 2000 |
| north, 1958 | 1958-2000 | x 174.7 and 190.1 | four slots 1.7 m wide, z -58.5 to -53.6, at x 156.6, 172.8, 191.9, 207.8 | 2000 |
| east deck, 1962 | 1962- | through each mouth | eight, 14.6, 14.6, 19.6, 13.8, 19.6, 14.6, 14.6 m apart | 2000, 2010, 2022 |
| west deck, 1967 | 1967- | through each mouth | seven, 19 m apart | 2010, 2022 |
| east lower, 2002 | 2002- | 10.6 m apart outside the gold chairs (z -9 to 37.9) | two of 2.2 m at z -1.1 and 29.5; at midfield a way 3.4 m wide down to the second row | 2018 |
| north lower, 2002 | 2002- | x 150.9, 164.6, 178.6, 191.6, 202.5; a cross-aisle at z -65 to -63.3 | two of 4.2 m above the cross-aisle, x 150.6 and 178.4; a way onto the field 3.7 m wide at x 203 to 206.6 | 2018 |
| south, 2002 | 2002- | x 153.1, 165.4, 181.9, 198.4 | two of 2 m at x 181.9 and 198.4; a stair from the second row at x 165.4 | 2018 |
| north deck, 2003 | 2003- | x 136 to 204.2; a cross-aisle at z -83.4 to -81.7 | four of 4.2 m above it, x 136.2, 161.3, 189.2, 204.7, and one on the wing | 2018 |

The photograph of 2018 is joined from two flights across the decks near z 38: mouths south of the join sit
3 m off on it, so the decks are measured on 2000, 2010 and 2022 instead. The south stand's west end is the
photograph's too (front from x 145.2, slanted), with the paved way onto the field beside it.

Open: the north-west corner (a paved way from the field's corner runs under a corner block of seats set at
45 degrees; the model still has the north stand's end mitred across it); the south-east corner's three facets;
(the south curve's mouths of 1925 have since been measured: section 10); the 1913 stand's stairs; the white cover over the north-east way; every gate on the street
side after 1985 except those the kits already carry.

## Photograph survey: lights, ramps and the buildings beside the stands (24 December 2026)

Three readers went through the archives by era (1905-46, 1947-85, 1986-2026) and catalogued 163 photographs not
read before: `photo-survey/catalog-*.json` (where each is, its date and how the date is known) and
`photo-survey/findings-*.md` (what each shows, every claim marked seen or only read). The pictures themselves are
not copied here. Wikimedia, Openverse, the Library of Congress and the Atlanta History Center refused the
requests, so 2003-2026 still rests on the report of 2020, the county's photographs and pictures already held.

Changed from it:

- **Floodlights** are built things now, not boards: the west deck's braced racks of 1967 with their catwalks (three
  tiers of lamps to 1997, a denser bank from 1998, LED fixtures from 2020); the east deck's trestles with two rows
  of lamps; the east stand's lattice towers with a box head, from 1947 (the library's date for the Lane Brothers
  photograph) and not 1950; three masts on the east rim from 1935, where four were spread evenly; the corner poles'
  heads.
- **The west stand's ramps** are decks with a parapet on round columns, open beneath, not closed drums.
- **The Naval Armory** is a gabled drill hall with light walls, a front block, a three-storey south block and a low
  west strip, not a red-brick box.
- **A one-storey building north of the west stand** (1968 vertical, county photograph of 2000) is drawn.
- **The view** stays on the stadium: the orbit's centre, the flight and the walker are held to the block.

Shown by the photographs and still not drawn (each needs its shape measured first): the gallery on the west stand's
rim of 1939-43 and the east press box's three forms; the frame gymnasium of 1925; scoreboards on the gymnasium
(1939-58) and behind the north stand (1962-68); the trestle ramp and the fenced walk at the ends of the east deck;
the press box and concourse floors between the west decks before 1995 and the suites from 1995; the Wardlaw
Center's terraced north front and its scoreboard; the white gallery over the Techwood Drive pavement; the stair
tower in the north-west corner after 2003; the Edge Center's stepped blocks; the car park on the gymnasium's ground
(1995-2002); a second small building north of the west stand in 1968; the armory's wider lean-to; North Avenue's
gates as doorways under blind arches; fences of 1910-20 and 1927; the south rim wall at 4.5-5 m; the flagpole at
x 199, z 97. No photograph shows lights on the north deck, and the model draws none.

## Camera matching (24 December 2026)

`tools/photofit.py` solves a photograph's camera from points whose place in the frame is known; `locate --x` or
`--z` (new) then measures any pixel on a wall's plane. First use on the stadium: the AJC's print of 26 August 1989
of the west stand from the south end zone (`fits/gsu-ajc-9736.json`, twelve points on the stand and the deck, median
miss 7 px; the camera comes out in the south end zone 3 m above the field).

- **West deck's mouths are 2 m further north** than the aerials put them (which lean at that height): the fit misses
  by 22 px with the south mouth at z 73.5 and by 7 px at 71.5. The front view of 25 July 1967 agrees: the south
  mouth is 0.69 of a spacing (13.1 m) from the deck's south end. Now z 71.5 to -42.5, 19 m apart.
- **The press box of 1967-91** hangs at the deck's front edge from z 1 to 45 (its middle at the 1989 midfield, z 23),
  21.7 to 25 m above the field; a floor's white edge runs the whole length at 17.5 to 18.7 m; the wall behind the
  lower stand's top row is only z 8 to 34.5. Drawn so; before, one low box ran the whole length and the rest was
  open sky.
- Found on the way: since the aisles were measured (the commit before), every press box and suite level on a stand
  was drawn only as long as the stand's first aisle bay. Fixed.

Next to match: the north stand's scoreboard (AJC 14085, 1962-66), the gymnasium's scoreboard and the armory (the
commencement prints of 1950-55), the west rim gallery (1939-43), the Wardlaw front (1990, 1995).

## Camera matching, every era (25 December 2026)

Four passes, one to an era, solved cameras for 24 photographs (`fits/`, with each fit's miss) and read the model
against them: `camera-match/measurements-<years>.md` has every number with its picture and error, and
`camera-match/years-<years>.md` a row for every year saying what it was checked against. The agents' tables are
kept as written: where they say "the model draws", that was the model before this note.

Built from them:
- 1929-46: three floodlight masts a side at measured places (no photograph shows the fourth of the 1929 caption);
  the gallery on the west rim of 1939-46 and its two radio boxes; the north bleachers of 1925 and 1945; North
  Avenue's east tower 10 m further east and the front as long (the tower came back 3.2 m west on 28 December: section 10).
- 1947-66: the scoreboard behind the north stand and the panel on the gymnasium wall; the gymnasium 5.5 m west,
  its south block 12 m; the armory's plan; the west towers, the east lattice towers, the flagpole, the east hut
  and the north stand's aisles and corners at measured places; the east deck's rack to size.
- 1967-2002: the west gantries' true form (girders rising forward off the rim, the frame on posts at their tips)
  and size; six rows of lamps from 1995; the deck's stair mouths at its front edge; the suites up to the deck; two
  floor edges between the decks; the Wardlaw Center's front (base wall, three glazed bands, 23.3 m); a box on its
  roof in 1990 and the board as a stack from 1995; the paved apron from 1990; the north-west ramp's plan; the
  sign behind the north stand, 1990-2000.
- 2003 on: seats in the north-west corner over the way onto the field; the low block of upper seats at the
  north-east (to 2024); the closed band under the north deck's front; the west press box kept after 1992; the
  south board at its measured height and place, its lit wings.

Measured and not built, or in dispute:
- The north stand of 1958: 14.7 m to its top row through the camera of 1962-66 (4 px), 10.2 to 10.9 m through a
  slide of 1995 whose camera height was assumed. The first is kept.
- The field before 1947: midfield x 176.8 in 1945 and 14 m further south in November 1925 (a weak fit); not moved.
- The fit `gsu-ajc-9736` took the deck's mouths at row 7; they are at the front edge. Its places along the stand
  hold, its absolute heights do not.
- The west gantries' places along the stand: 1.5 to 2.5 m apart between the survey and the photograph of 2007.
- The box on the north deck's rim (x 174.6 to 181, by 2010); the scoreboard on the gymnasium's parapet of 1939
  (proportions only); the south-east corner's three facets and the block behind it; the walls round the field
  other than the kits'; the east stand's rows under the deck; the planted bed before the Wardlaw in 1990; the
  ribbons and lettering of the south end in 2020; the steel walk to the east deck of 1962-66; the wall behind the
  south curve (4.9 m); the west stand's ramps' heights; the hut's gabled roof; the armory's lean-to.
- Years with no photograph read are listed in each `years-` table.

## 10. The ground, the field's level and the stands of 1924-85 (28 December 2026)

Seven cameras were solved for this, five of them new or better (`fits/`: `bp1933-high-view`, `bp1952-p6-aerial`, `bp1957-aerial`,
`bp1961-stands-from-above`, `oct85-south-stand`). Heights are over the drawn field unless said.

**A scanned aerial may be stretched.** The yearbook's prints of 1952 and 1957 fit only with a free ratio of the two scales (1.117 and
1.217). With square pixels the 1957 camera put the west rim 3 to 4 m too high, and that error had gone into the stands.

**The ground.** `data/terrain.png` was a coarse map of the whole city, 3 to 4 m too low on North Avenue. Round the block it is now the
ground of the 2018 survey (USGS 3DEP, class 2, median of each cell: `tools/gen_ground.py`), in every year: no older survey of heights is
known. It agrees with the survey within decimetres along Techwood Drive, North Avenue, Bobby Dodd Way and the west side. North Avenue
lies 7.4 to 7.5 m over the field; the camera of October 1985, which did not know this, says 7.25 to 7.5. The levelled pad under the
bowl was a rectangle and pulled the two southern street corners down; its corners are cut off now.
The yards, decks and ramps round today's stands are not in it yet.

**The field's level.** The survey of 2018 has it at -18.74 on the map's scale; the cameras of 1961 and 1985 say -18.1 to -18.4 and that of
1952 -18.6 (weak). One level is drawn for all years, -18.14 (`FIELD`, `data/site.js`), 0.3 m lower than before. Whether it was lowered when
the bowl was rebuilt in 2002 was not found in a text.

**The south curve.** Front row measured on the aerial of 1952 and checked on 1932, 1949, 1957, 1961 and 1985: a flattened curve
(superellipse, centre 181.5, 78, half-width 38.8, depth 32.3, exponent 2.31) that meets 19 points within 0.34 m. East and south
stands are one section: front wall 1.90 m, a walk at 5.3 m behind row 15 in the east and at 7.5 m behind row 23 in the curve (level with the
street), rows 0.595 by 0.2745 m, rim at 12.4 m. The front wall reads 1.87 m in 1932, 1.80 m at the west in 1985 and about 2.2 m in 1961.
Two raking walls (feet at x 157.15 and 205.06) hold the middle, where the rows run on to the high wall.
**Open:** between the walk's back (z 129.7) and the North Avenue front (z 136.9) there are 6.5 m, and the heights of 1985 ask for 15 rows,
8.9 m. Drawn as 39 rows drawn together to 0.886 in the middle.

**Mouths** are seven rows deep, not ten: opening about 2.1 m high, lintel 2.9 m over the walk, side walls 1 m over the rows beside them. The east
stand's aisles stood 0.9 m too far south. Aisles are 1.05 to 1.1 m wide in every era's photographs (they were drawn 1.2 m).

**Seats.** Unpainted weathered planks on concrete in the east and south stands to 1985-86, and in the west stand of 1947 to 1967. They were drawn
dark; the dark ones are the north stand of 1958, the upper decks, and the west stand from 1967.

**Track.** The oval of 1925 to 1985 is one: about 398 m round, 6.9 m wide (8.9 in the west), five lines 1.07 m apart in the curve and a sixth on the
west straight in 1985. The three sprint lanes ran on past the curve.

**Field, 1947-2001.** Middle at z 21.0 by the county's photograph of 2000 (goalposts at z -33.6 and 75.6), 20.8 in 1952, 19.8 in 1957. It
had been drawn at 24.7. The goals are moved on to it; those of 1913-46 were drawn twice, once by a kit, and the kits are out.

**North Avenue's towers.** The east one stands at x 209.6 to 216.2: 213.7 (1952), 212.7 (1957), 213 (1968) and 211.5 (1985) against 216.1 by the
loose camera of 1945. The front between them is 0.946 of its former length. The high wall behind the top row reaches 15.5 m with towers of 18 m.

**Lights, boxes, boards.** The floodlights of 1929-46, their platforms, the east press box, the scoreboards of 1958 and 1982, the board fence
of 1956 and the wire ones of 1960 and 1985, the west field wall of 1985: places and heights off the same cameras (`data/stadium.js`
names the picture beside each).

**Behind the stadium.** Roosevelt House (1973-2011): 17 floors of 2.64 m, roof 46.3 m over its street, by the camera of October 1985. Of that picture's
skyline the Georgia-Pacific Tower, the Coastal States building and the Marriott Marquis stand where the model has them; three more blocks could
not be named and are not drawn. The footbridge over North Avenue: height by the survey, first seen on the aerial of 2000. The "unknown roof" of
the 1932 picture is Knowles Dormitory.

**Streets and walks.** Edges agree with the county's photographs of 2018 within about a metre at six junctions; corners are rounded to the radii
of those photographs. Crossings are two lines on the aerial of 2000 and ladders with paired rungs from 2003. The walk beside Techwood Drive's kerb
is on a photograph of 1927 and the aerial of 1952; by 2000 it had moved west. The walk along North Avenue is not on the campus map of 1908 and is in the
drawing of 1915.

**Gate 10.** The present gate, stair and red brick stand on the aerial of 2010, three years before the photograph that names them. On
those of 2000, 2005 and 2008 an earlier gate in steps, with brick squares, stands there. Measured, not yet built.

**Laid over the aerial of 2018 from straight above** (photograph and model side by side), the long sides of today's stands, their aisles and
mouths, the south building and the field's lines are right within about a metre. Wrong, and next to be done: the south-east corner (the rows bend round
in two kinks, with a small stand, a ramp and a sunken yard behind; the model has a mitre and a lawn), the north deck's west bend, the end of the lower
north stand, the Edge Center of 1982-2023, the paved yards at the south-west, the two conference marks on the field (on the wrong ends).

A year without a photograph is still drawn from the years on either side; `camera-match/years-*.md` says which those are.
