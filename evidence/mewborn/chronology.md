# Mewborn Field: what stood when, and how it was measured

The softball field between Hemphill Avenue and the O'Keefe Building, south of Ferst Drive. Frame:
x east, z south, metres from Tech Tower; heights in metres above Tech Tower's ground unless said
"above the field" (the field is level at −15.37, the 2018 lidar's ground returns on it). Method:
guidebook 4.22 and `docs/mapping-findings.md` Part B; written up in guidebook 4.23.2.

## Chronology

| Years | What | Source |
|---|---|---|
| 2000–2008 | a car park on the field's ground; the grandstand building (Women's Softball, Fact Books 2008) north-west of it | county photographs of 2000, 2003, 2005–2008 |
| 2009 | dedicated on 10 March 2009; 190 ft down the lines, 220 ft to centre; capacity 1,500 (586 chair-backs); Musco lights | the 2014 softball media guide on SMARTech (repository.gatech.edu, item 7088ae3a-e192-4bff-aa6c-09de15a89213) |
| by 2010 | the field as today: the diamond, the grass's edge, the warning track, the outfield fence, the two dugouts, six light poles (their lamp banks seen from above, the poles leaning in the picture) | county photograph of 2010 |
| 2010–2021 | the grass's edge the same on every photograph (within 0.5–1 m) | county photographs of 2010, 2012, 2015, 2016, 2021 (ray-cast from the field's middle) |
| 2015, 2016, 2018, 2020, 2022 | the poles' shadows (heights below) | county photographs |
| 2018 | the lidar: the field level at −15.37, the fence tops 2.1–2.4 m above it, the dugouts' roofs 2.1 m; the poles not caught (slender, 2.3 returns a square metre) | USGS 3DEP lidar, 2018 |

## Measurements

- **Home plate** (150.0, −723.1): where the chalked foul lines meet on the photograph of 2021.
  The lines run (0.977, 0.214) and (−0.214, 0.977): the line to centre field is (0.552, 0.834).
- **The walls' line** (`layouts[0].walls`): the outer edge of the warning track on the photograph
  of 2021, checked against the lidar's fence tops on the third-base side (x 136.4–139.3,
  z −704 to −719: the third-base dugout's roof), behind home and first base (z −729.5 at x 160 to
  −725.3 at x 180) and in right field (x 205). The orthophoto agrees with the lidar to about 1 m.
  The foul lines reach the fence at about 56.5 m (first base) and 61 m (third base) against the
  guide's 190 ft (57.9 m); the deepest point, in right-centre, is 66.6 m against "220 to centre"
  (67.1 m): the photograph is good to about 2 m.
- **The grass** (`turf`): the grass's edge ray-cast from (168, −685) every 10° on the
  photographs of 2010–2021; the foul ground and the infield are dirt (softball: `skinned`).
- **The outfield fence** (`walls`): 2.4 m, dark on the photographs; the lidar's returns on it are
  classed as vegetation (class 4).
- **The light poles** (`lights`): six, at the lamp banks seen from above (the pole leans away
  from the camera in each photograph: the positions vary by 2–3 m between years; averaged). The
  left-centre pole's base, where the shadows of 2015, 2018 and 2022 cross, is (165.0, −659.6),
  1.5 m from its banks' mean: the pole stands 4 m behind the outfield fence.

  | pole | x, z | lamps' middle above the field | how |
  |---|---|---|---|
  | third base, near home | 130.0, −716.9 | 19.8 | not measured: the mean of the three measured |
  | third base, left field | 131.5, −689.2 | 19.8 | not measured |
  | left-centre | 165.0, −659.6 | 19.3, 19.3, 19.8 (2015, 2018, 2022) | shadow on the field |
  | right-centre | 199.7, −682.2 | 18.8, 20.2 (2022, two readings) | shadow on the field |
  | first base | 184.2, −726.9 | 15.1 + 5.3, 15.2 + 5.3 (2018, 2020) | shadow on the Ticketing Office's roof (lidar −9.98) |
  | behind home plate | 163.7, −744.0 | 19.8 | not measured |

  The sun's height on each photograph comes from Russ Chandler Stadium's first-base pole
  (−4.8, −493.9), its lamps' middle 29.2 m above that field: its shadow on the field is 43.7 m long
  in 2015 (tan 0.668), 46.9 in 2018 (0.623), 38.4 in 2020 (0.760), 37.7 in 2022 (0.775). A pole's
  height = its shadow's length on level ground × that tangent (+ the roof's height above the
  field where the shadow ends on a roof). The `lights` tops are the lamps' middle + 1.6.

## Corrections made with it

- The two dugouts (`w43332687`, `w42726485`) stood 9 m tall: the lidar's returns on their roofs
  are classed vegetation, so `lidar.json` has no height for them and the catalogue gave two
  storeys. Now 2.1 m (`BY_ID` in `catalog.js`).
- The third-base dugout was read on the photograph of 2000 by `gen_aerial.py`; the photographs of
  2000–2008 show a car park there. It is seen from 2010 (`air: [2010, 2008]`).
- A traced "building" beyond the left-field fence (`ml-afcf9cd9-b559-0`) is the bullpen's flat
  pad (lidar: ground); the inventory already drops it.
- The model's elevation model is older than the field (the car park's slope, −17.1 to −13.9
  across it); the field is levelled at the lidar's −15.37 in every year (`level` in `BALLPARKS`,
  `addFlat` with a measured height). The car park's own ground before 2009 is not measured.

## Left open

- The grandstand and the stands are catalogue buildings (`w42726481`, `~0`); their rows are not
  drawn as seats.
- The bullpen beyond left field and the practice infield north of the first-base side are not
  drawn.
- Whether the lights stood in 2009 (the first photograph with the field is that of 2010).
