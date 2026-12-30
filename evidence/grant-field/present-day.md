# Bobby Dodd Stadium, 2002 to today: what was measured (28 December 2026)

Working notes for the rebuilding of the present-day stadium and the ground round it. Everything here was read from
two sources that agree to about 0.3 m:

- **Fulton County's orthophotos** of 2003, 2005, 2006, 2008, 2010, 2012, 2015-2022 (`tools/aerial_crop.py`, 0.1 m a pixel);
  2018 is the sharpest and is the one meant where no year is given.
- **The survey by laser of 2018** (USGS, Atlanta), about 14 points a square metre.

Frame: x east, z south, metres (`gatech/js/data/stadium.js`). Heights marked *w* are in the world's frame (the survey's own);
heights marked *f* are over the survey's field, which is at -18.73 w. **The model's field is at -18.14**, 0.59 m higher, because
the older stadium's photographs ask for it (accuracy audit, section 10): *drawn height = w + 0.59 = f - 18.14*. So whatever stands on the stadium is drawn 0.59 m
higher over the streets than it is; the difference is let go in the ground between the stadium and the kerbs.

## 1. The rows

| Stand | Depth of a row | Rise | Source |
|---|---|---|---|
| East, south-east corner, south (lower) | **0.69 m** | about 0.205 m | dark lines under the benches in the aerials of 2012, 2018 and 2020; the rake from the survey |
| North (lower) | **0.69 m** | from the rake | aerials of 2012 and 2018 at x 160 and x 180 |
| North deck (upper) | **0.835 m** | from the rake | the same |

The model had 0.9 m in the lower stands: 19 rows in the east where there are 23 or 24. *Lesson: count rows in a straight-down
picture; a seat's usual depth is not evidence.*

Fitted to the points below: lower stands tread 0.69 m, riser 0.205, 24 rows, front row 0.75 up; deck tread 0.835, riser 0.4475, 7 rows, a walk with a
wall of 1.03 m behind it, 32 rows.

The rake, as heights *f* at a distance *d* behind the front line:

| Stand | Front line | d: height |
|---|---|---|
| East | x 211.2 | 12.4: 4.5 · 14.2: 5.07 · 15.5: 5.4 · 16.9: 5.87 · walk 17.4-19.2: 6.44-6.50 · upper deck from 19.6 (12.05) |
| South-east corner | (209.6, 72.8), towards the south-east | 0.2: 0.95 · 2.9: 1.80 · 7.0: 3.01 · 10.1: 3.89 · 13.3: 4.85 · 16.4: 5.67 · walk 17.0-18.8: 6.45 |
| The wedge behind it | the same | 19.1: 6.85 · 19.6: 7.44 · 20.9: 7.93 · 22.3: 8.27 · 23.6: 8.61 … about 10.1 at (235, 84) |
| South | z 73.8 | 0.4: 0.85 · 2.0: 1.45 · 7.0: 2.8 · 10.1: 3.8 · 13.3: 4.7 · 16.0: 5.4 · back at 16.9 · concourse 10.29 at 17.8 |
| North, lower bank | z -45.1 | 0.2: 0.97 · 2.9: 1.85 · 7: 3.05 · 10.1: 3.95 · 13.3: 4.9 · 15.5: 5.6 · walk 6.35-6.47 from 16.4 to 19 (to 21.8 at x 189-198) |
| North, upper bank | the same | 19.1: 7.2 · 19.6: 7.62 · 22.3: 8.65 · 25: 9.65 · 28.1: 10.8 · 30.4: 11.69 |
| North deck | the same | 31.3: 18.25-18.5 · 35.3: 20.47 · walk 21.0 from 35.6 to 38.2 · 38.5: 22.46 · 44.3: 25.55 · 50.2: 28.7 · 58.3: 33.07 · 64.1: 36.2 |
| North-west wing | (142, -45.1), normal (-0.445, -0.896) | bare floor 0 at 8.3-11.5 · 11.9: 4.45 · 14.6: 5.36 · 16: 5.85 · walk 6.45, 16.4-18.4 · 18.7: 7.32 … 30.8: 11.91 · deck 18.25 at 31.3 |
| North-east corner | 45° | rows to 15.1 (5.35), walk 6.45-6.51 from 15.5; club block 22.3: 9.09 … 30.8: 12.35; raised bank 16.9: 11.3 … 30.8: 18.14 |

## 2. The corners of the bowl

**South-east.** The rows do not meet in a mitre: they bend in four steps of 22.5° (as every corner of the bowl does). The front line runs down x 211.2 to about z 71.5, cuts the corner to
(208.3, 73.6) and goes on west along z 73.8. The two bends lie under two slanting aisles, (210.8, 72.1) to (225.2, 78.8) and
(208.8, 73.7) to (216.7, 88.7). The back edge goes from (227.3, 73.7) round to (217, 88.7). Behind it a walk (-12.3 w), and behind
that a small separate stand, wedge-shaped: front (228.9, 77.9) to (221.6, 88.6), back (236.8, 80.7) to (232.7, 94.3), a mast at its south point.

**North-west.** Both the deck and the lower stand end on one slanting line, (94, -90) to (131.5, -52.5).
The deck: rear rim z -111 as far as x 131.5, then (104.5, -100.3), then (94, -90); front z -75.9 to x 135.5, then (124, -71.5), then
(119.5, -66.5). Its aisles in the bends: (127.5, -107) to (133, -84); (111.7, -101) to (122.5, -78.5); the last along the slanting side,
(98, -93) to (120, -73). A stair mouth at (116, -75.5). The lower stand's upper bank bends at x 139-140 and ends at (131.5, -52.5), a
mouth at (133.5, -66); its lower bank ends on a slant, (143.5, -58) to (146, -47.5), with a bare apron between it and the west stand.
A camera platform on the deck's rear rim, x 168-176, z -111 to -107.

**North-east.** A raised bank of rows x 200.5-220, z -84 to -62, one rake with the deck; a club floor x 184-200, z -74 to -63.

## 3. The south side

- **The concourse** goes all round the south building at -8.4 to -8.6 w, paved in dark red-brown pavers at least since 2000. It is a deck:
  the ground is 3 to 5 m lower before it. Its south edge: z 118 for x 140-152, slanting to z 121 at x 165-172, the bridge x 176-184,
  the same mirrored, z 117.5 for x 205-222.
- **The bridge** x 176-184, z 118.5-127.5, then a pale stair that fans out from there to x 174.5-186 at z 134.5
  (-9.1 at z 130, -10.7 at z 135), clipped hedges on both sides.
- **The courts** before the building, 3 m under the concourse, pale concrete with slanting white stall lines:
  east x 184.5-221.5, z 119-130, falling from -11.4 (x 218) to -12.8 (x 185); west x 148.5-176, from -12.8 (x 175) to -14.1 (x 150).
  A wall along their south side (z 130), a planted bed to z 135.
- **The drive** x 140.5-148, z 118-134, from -9.7 at the street to -11.3 at a barrier.
- **The pavement of North Avenue**: pale slabs z 134.5-138 with brick-coloured stripes about every 3 m and a brick band
  at the kerb, there on the aerial of 2012, plain concrete to 2010.
- **The building's roof**: tan gravel within white parapets; 3.2 w (z 93-99.5), -0.6 (z 101-119), the middle block
  x 176-185, z 100-105 at 9.5. A row of unit boxes at z 95-97.

## 4. The south-east corner

- **The yard** under the wedge at -12.8 w, x 230-242, z 76-111, concrete.
- **The ramp** from the yard's gate up to Gate 10's plaza, x 240.8-245.8 between white walls: a deck, -4.8 at z 78, -5.8 at 88,
  -7.1 at 100, -8.5 at 111. The pavement of Techwood Drive beside it lies 3 to 6 m lower: from -11.2 (z 80) to -9.9 (z 116).
- **Two stairs** from the concourse down to the yard: walls (221.5, 90) to (228, 106.5) and (227.5, 95) to (232.5, 104).
- **The concourse's north edge**: (226, 107), (230.5, 108), (231.5, 104.5), (235.5, 102.8), (238.3, 108.5), (240.6, 111.6), white pillars at its corners.
- **Gate 10** (the plaza named for Bill Anclien; the sign is known from 14 March 2013). The gate, the stair and the brick floor are already on the aerial of **2010**.
  On those of 2000, 2005 and 2008 stands an **earlier gate**: pillars with pale caps stepping down the street line in five stages, a pale
  floor with brick squares.
  - Of 2010 on (aerial of 2012): piers (225.45, 128.4), (229.4, 126.4), (233.45, 124.4), (237.4, 122.5), (241.3, 120.6); wing walls to
    (226.55, 130.9) and (242.4, 123.1). Floor -8.7 at z 116, -9.4 at 124, -9.8 at 132, about -10 at the kerb.
  - Of 2000-09 (aerial of 2008): pillars (244.05, 118.4), (244.05, 120.7), (242, 120.7), (242, 122.85), (237.6, 122.85), (237.6, 125.1),
    (233.2, 124.9), (233.2, 127.2), (228.75, 127.1), (228.75, 129.5), (224.3, 131.6).

## 5. The south-west corner

- **Fowler Street's stub** is a paved court, not a street: x 92.5-107, z 82-135, -8.2 to -7.9 w, pale panels in a dark grid (from 2016; greyer before).
- **A ramp in a U** at the end of each west deck, x 100.3-106, z 82-98 (and x 100.5-106.5, z -72 to -53 in the north), white parapets, a white
  middle wall and a round end; from -8.3 to about -5.4.
- **The walk behind the west stand** x 106.2-110.4 at -8.4, a white parapet at x 110.5. From its end the concourse crosses to the south
  building: north-east edge (110.5, 96.5), (125, 103.5), then along the yard to (138.3, 90.6); south-west edge (108, 100), (122, 108), (131, 113), (140, 117.5).
- **A yard at the field's level**, x 121-140, z 78-104, concrete, running on under the concourse; machines and lorries stand in it.
- **A slope of ivy** x 110.5-120, z 80-100, from -11.3 to -15.5.
- **Planted ground** south of it (x 108-140, z 104-134), straw and evergreens, -8.1 to -11.6.

## 6. The north side

- **The plaza** x 92-200, z -139 to -103, falling east from -14.5 (x 98) to -18.8 (x 165-190): dark square panels about 5 m a side
  with pale stripes 2.3 m wide (2008 on). A bank with trees at x 107-128 holds the difference between the street's end and the floor.
- **The north-east corner**: section 13. **The north-west yard**: section 14.

## 7. The street

Techwood Drive's west pavement is laid right at the kerb: pale slabs about 3 m long with brick-coloured joints, 3 to 5 m wide, with a brick band
south of z 90. There is no grass between. The east side has a parking lane with ticks and hatched islands.
North Avenue's slabs came by 2012. The halls' west fronts have beds of brown mulch.

## 8. Which year shows what (the aerials side by side)

| Piece | First seen | Before it |
|---|---|---|
| Concourse, bridge, link to the west stand, ramp, both yards, courts, the south-east stairs | **27 June 1990** (section 10), 2000 | the south building was finished in 1988: shown from then |
| The wedge stand; the north side's plaza, planted wedge and paved court | 2005 (in 2003 still building sites) | the north as in 2000 (section 10) |
| Gate 10's plaza and brick floor | 2010 | the earlier gate, 2000-08 |
| North Avenue's slabs with brick joints; the bridge's pale fan stair | 2012 | plain concrete; in 2010 a plain apron with bare earth in it |
| The south-west court's pale panels in a dark grid | 2016 | grey paving with parked cars, 2010-12 |
| Slats over the two south-east stairs | 2016 | open, 2010-12 |
| Techwood Drive's slabs with brick joints | 2018 | plain and brown paving to 2012 at the Edge Center, to 2016 in the south |
| Bobby Dodd Way's slabs with dark joints | 2018 | plain concrete, 2010-12 |

"First seen" is the year of a photograph, not of the building work: the piece is proved from then on. The pictures lean:
tall things (the decks' rims, roofs) shift by up to 8 m from year to year, so only what lies on the ground may be measured in them
without correction. The heights come from 2018 alone.

## 9. What the model had wrong

Seen with a render laid beside the aerial from straight above: the south-east corner a mitre; no wedge, yard, ramp or stairs there; lawn on
every side where there are courts, plazas and beds; the north deck's west end a bare wedge with overlapping blocks; one plain
rectangle (the building of 2024-25) in place of the Edge Center in 2018; the two ACC badges of the field on the wrong halves for that season (they change sides: section 17); the block of gold chairs 2 m short (x 211-229.3, z -9 to 38); the east deck 2 m too far east (x 230.3-249.5).

*Lesson: lay the whole block over the newest aerial from straight above before calling a year done. Views from the seats hide all of this.*

## 10. The south side is of 1988, not of 2002 (found 28 December 2026)

The pieces of sections 3 to 5 were first dated 2003, because only the aerials of 2003 on had been laid side by side. Two older pictures show them:

- **The county's aerial of 2000** (0.15 m a pixel): the brown concourse and link with white parapets, the bridge (straight down to a bed at z 134), the drive with its
  white beam, both courts with parked cars, the ivy slope, the planted ground, the south-east yard without the wedge stand, both stairs, the ramp, the pale pavement
  of Techwood Drive (x 246-251), and Gate 10's pale floor with squares of brick stepping along its line.
- **A press photograph of 27 June 1990** (gsu-ajc-5253, AJC Photographic Archive, Georgia State University Library; its camera is `fits/gsu-ajc-5253.json`): the same
  concourse, link on two square white pillars over the south-west yard, white wall with a row of small dark openings under the concourse, stair, and Gate 10's white-capped pillars.
  Before the building a planted bank inside a low curved white wall.

*Lesson: look through every older aerial and photograph before giving a piece its first year; the first picture one happens to compare is not the first one there is.*

**The north side in 2000** is another matter: a white-roofed building x 109.5-137, z -125 to -105.5; a brown hipped roof x 129-139, z -90.5 to -67.5; a way x 140-148 down to the
field with cars along it; a car park x 148-196, z -124 to -70; the plaza of 1996 x 163-180, z -137 to -126; the Homer Rice Center x 200-220, z -131 to -65.5 (first taken for a wing of the Edge Center); a court of
red brick x 232-252, z -137 to -113. So the north keeps its old ground to 2001. In 1990 the photograph has a gymnasium with a dark flat roof behind the north stand, the same way
full of people, and a raised open ramp on steel posts between the gymnasium and the Edge Center.

**The "Surviving west terraces"** (`westRemnant`, a piece placed from a text) stuck out of the west stand's south end as a stepped brick wall; no aerial shows it there.

## 11. More heights, read off the survey (world's frame)

- **Fowler Street's north stub**, x 90-105: -14.5 at z -135, -13.7 (-120), -13.2 (-110), -12.7 (-105), -11.9 (-95), -11.1 (-85), -10.4 (-75), -9.6 (-65), -8.8 (-55); walk beside it x 106-111:
  -10.2 to -9.8. Utility yard x 112-118 about -12.8, x 119-146, z -65 to -50 at -18.6. Bank x 107-128 from -13.3 to -17.9. Plaza -18.3 to -18.9.
- **The ramp from Techwood Drive's gate**: -4.8 at z 78, -5.8 (88), -6.2 (92), -6.6 (96), -7.2 (100), -7.5 (104), -7.9 (108), -8.4 (112); its west wall about 0.9 m over it.
- **The drive**: -11.3 at z 120, -10.9 (126), -10.3 (130), -9.9 (134), -9.7 (138); the beam over it at z 118 is -7.9 to -8.4.
- **The two south-east stairs**: west flight -8.4 at z 93, landing -9.6 at z 96.5, foot -12.8 at z 101.5; east flight -8.4 at z 104, landing -9.6 at z 100, foot -12.8 at z 96.
- **The wedge stand's rows** at z 88: -10.7 (x 223), -9.8 (227), -8.8 (231), -8.5 (232), open underneath.
- **Gate 10** with t = 0.442x + 0.897z across it: -8.5 to t 206.5, then a stair only 0.5 m high between c = 0.897x - 0.442z of 148 and 157, at the gate -9.7 to -9.0, corner of the street -9.9 to -9.3.
- **The south building's roof edge** (z by x): 111.4 (140), 114.6 (148), 116.0 (152), 119.8 (172), 120.0 (180), 119.4 (192): the model's outline lies 0.7-0.8 m too far south.
- **Our kerb of North Avenue** lies up to 1.5 m north of the photographed one (z 140-140.5): left so.

The survey's ground class (2) includes the rows of seats: a height grid made from it alone puts lawn on the stands. `tools/gen_today.py` leaves the bowl out, but for the floors under the decks.

## 12. How it is drawn

- **Ground**: `data/today.json` (nodes 2 m apart, made by `tools/gen_today.py` from the survey), shown south of about z 76 from 1988 and north of it from 2002 (`todayFrom`, `ground.js`).
  Whoever asks for a height without a year gets the older ground.
- **Paving**: zones with their years, surfaces and heights in `data/yards.js`, laid by `roads.js`. **Walls, rails, stairs, gates**: `js/yards.js`.
- **By eye, not measured**: the older Gate 10's height (2.6 m), the undersides (plain), the solid walls of the ramp. The slatted covers of the stairs (2016) are not drawn: their height is unknown.

## 13. The north-east corner: Edge Center, Rice Center, ramps

**Years.** Edge Center 1982 (Fact Books, building 18) to April 2024. **Homer Rice Center 1996 (building 18A)**: the long low building on its west that the aerial of 2000 shows.
The model had it as a wing of 1982; the photograph of 27 June 1990 has an open ramp in its place. The deck of 2003 left its north end, x 200-220, z -131 to -111, standing to 2024.
*Lesson: an outline read from one aerial may be two buildings. Look at an oblique photograph of the first one's early years, and go through the list of buildings by number.*

Heights *f*, survey of 2018 (`edge.js` draws them):

| Part | Outline | Roof |
|---|---|---|
| Tall block | x 220.3-230.6 for z -131 to -111, then along the diamond to (235, -106.2), (243.5, -106.2), (243.5, -94.5) | 19.8; a wall along x 222.5 to 21.0 |
| Diamond | (224, -106) (229.4, -110.8) (234.2, -106) (229, -100.7) | about 18.3: sixteen small glass pyramids in a dark frame |
| Low wing | (230.6, -123) (238.2, -115.8) (248, -115.6) (248.2, -107.5) (243.5, -101.8) | 16.4 |
| Middle | x 220.3-232, z -94.5 to -68.2 | 16.4 |
| Light wells | x 232-236 | floor 12.5, beams at 16.5 (z -89.6, -84.4, -79), wall at x 236.4 to 17.0 |
| Glazed lean-to | x 236.6-242.6, z -94.5 to -73.6 | glass gives the laser nothing back: its foot (12.9) is **placed** |
| South block | x 220.3-235.6, z -68.2 to -56.2, its south-west corner cut off under the top storey (15.4) | 19.8, tan gravel |
| South-east block | x 235.6-247.4, z -73.6 to -56.2, north-east corner cut off | 16.8, dark |
| Rice Center | x 200-220.2, z -131 to -65.5 | 12.7 (its shadow of 2000, 4 m against the tall block's 8.5, agrees) |
| Open ramps | x 228-247.5, z -56 to -50.5 | from 11.6 (x 229) up to 14.2 (x 236 / 242), on steel posts |

**Walls**: pale beige precast concrete with a grid of thin joints (photograph of 2007-10), blank on the north and south. **West front** (27 June 1990): long low windows, one row a storey, five rows of four in the
tall block's north part, three rows along the middle. The storey height, 3.7 m, comes from dividing the wall by its rows. **Techwood Drive's front has no photograph: drawn blank.**

**The ramp of 1990**: two railed runs with a wall between them, x 208.7-221.2, from a landing at z -108.4 south to z -74 (west) and -54 (east), on steel posts with crossed braces. Its place comes
from the photograph's loose camera at one height (10 m), good to 2-3 m; its slope is not known. Shown 1990 to 1995, the one photograph to the building that took its place.

**The court on the street corner** (2005-12): brick floor at 3.1 *f*, a bent ramp between two pale walls to the street.

## 14. The north-west yard (from 2003)

Between the end of the west stand and the north deck, level by level (*f*):

| Level | Where | Height |
|---|---|---|
| A | x 106.7-112.2, z -74 to -55 | 8.3 at z -72 to 8.9 at z -66 and south |
| B | x 112.2-119.5, z -71.5 to -55 | 6.0 |
| Pen | x 116.5-119.5, z -60.2 to -55 | 4.4 |
| Lower floor | x 119.9-146, z -66 to -45 | 0.1, level with the field |
| E | x 120-125.5, z -55 to -50 | 2.0 |
| D | x 106.8-120, z -55 to -52.8 | 6.1 to 5.5 |

Walls between them, transformers, bins, a generator and containers on the aerials of 2010-22 (`yardNW` in `yards.js`; the boxes from 2010).

## 15. The players' way and other readings by year

**The way from the dressing rooms, x 203-206.7**, by the aerials: open 2003, 2005, 2006; a white cover 2008-18 (lettered in 2012; the survey has it falling from 3.3 to 2.7 *f*);
navy with a sponsor's sign 2020; white with a grey sheet 2022; navy, ribbed, August 2025.

**Aisles** (2018). North-east: x 202.5; slanting (208.5, -45.5) to (214.8, -61) and (211.8, -43) to (224, -48.8); raised bank (199, -80) to (200.7, -62.5), (213, -80) to (214.2, -62.5).
South-east: (211.4, 71.2) to (225.5, 77.7), (208.5, 74) to (214.5, 88.5). North-west: x 140; (131, -73) to (133, -68.3); (134.2, -69) to (136.8, -64.2); (122, -67.5) to (129.3, -60); mouth x 148-152, z -70.5 to -64.
Deck: (118, -90) to (123, -78.3), (130.5, -90) to (133.3, -82.5), (107.5, -83) to (114.5, -75.5); mouths (133.7-138, -87 to -83), (113.5-118.5, -77.5 to -72.5), x 188.7 and 204.2 at z -87 to -83.
East deck's mouths z -39, -25, -10, 9.5, 23.2, 39.1, 53.8, 68.5; its front x 229.4.

**Not drawn yet, or only roughly.** North plaza (2010): pale stripes between dark squares, columns x 129-136.4, 147-154, 163.3-168.2, 169.8-174.6, then every 6.4 m, rows z -136.2 to -133.4, -131.8 to -126.5, -124.9 to -121.3;
bare trees in brown pits at (154, -134), (146, -125). Fowler Street's stub with pale cross bands at z -124.5, -114, -103, -82, -71, -61. Bed of straw west of x 92.8. North Avenue: brick band z 138.3-139.9 for
x 152-221, ladder crossing x 140-147. Techwood's east side: hatched parking edge x 259.5-262, brick strip x 262-264. White pillars (229.5, 106.3) (235.2, 102.8) (237.8, 108.7) (232.7, 111.4).
(The Wardlaw Center's roof is drawn since 28 December 2026: section 20.)

## 16. The stands against the survey

`node tools/grant_lidar_check.mjs 2018`, model less survey, median / spread (rms), metres: west lower 0.1 / 1.3 · west upper -0.1 / 2.4 · east lower 0.2 / 0.4 · east upper -0.1 / 0.5 · north lower -0.2 / 0.4 ·
north upper -0.1 / 4.9 (a few cells at the rim, where the model has a deck and the survey its edge) · south 0.2 / 0.5.

## 17. The field's paint, season by season

From the aerials of all years laid side by side. **The county flies early in the year, so its photograph named Y shows the paint of season Y - 1.** (`fieldPaint.js`)

- End-zone letters to the season of 2018: plain, narrow, heavy, 42.3 x 5.62 m; from 2019 slab letters, 45.6 x 5.6 m.
- ACC marks: north-east and south-west in 2014 and 2016; north-west and south-east in 2015, 2017 and from 2020; none in 2019.
- "A-T FUND" north-east and south-west in 2017; "ATL" from 2021; white border 1.15 m wide in 2019. No navy band in 2018.

## 18. Round the Edge Center

Seen first on the aerials of 2003 unless said otherwise: brick pavers along Techwood Drive from z -132 to -62, slabs with brick stripes over the whole pavement from 2018;
the court on the corner in three parts at 3.1 *f*, its bent ramp from 1.06 up at 2.04 in 5.9 m; a bed of ivy on the corner, shrubs z -95 to -73.5 before the east front; pale slabs west of the building.
Before 1996 a yard of asphalt there. The pavement of Bobby Dodd Way in five lengths, each with its own paving, grid panels all along from 2018. All rings are in `data/yards.js`.

## 19. The east side, corrected by a photograph of 2009-12 (`fits/cm-o1-2010.json`)

**Its date.** The camera's clock says 1 January 2007, 12:01, and was first believed. It is a clock that was never set: the camera (Kodak Z8612 IS) was sold from about August 2007, and a second picture of the same minute shows the video board of 2009 as it was until 2012. So: 2009 to November 2012. The gold band of names is drawn from 2010; on the photographs of November 2007 and November 2008 it is pale.

One sharp photograph of the empty east stand, its camera solved, put right more than all aerials before it. Heights *f*:

| What | Measured |
|---|---|
| Lower stand | **27 rows**, no walk between z -30 and 59; rows 0.69-0.71 deep, the last six steeper (0.265 by 0.82) |
| Ways in | not half way up but **at the top**, through the white wall: z -14.3, 43.3, 53.9; two mouths 2.4 m wide in the gold block, z -1.1 and 29.5; one of 3.4 m between them at midfield |
| Gold chairs | bright gold, rounded backs; only the block at midfield, **not** the south-east corner |
| White wall | x 231.3, 6.6 to 8.9; glass over it to 11.15; ends at z 77 with a dark door at z 74.5 |
| Band of names | 11.15 to 12.3; gold in 2009-12, pale in November 2007 and 2008. From the north: ... HEISMAN, STRUPPER, FINCHER, ALEXANDER, GARDNER, DODD, MORRIS, GASTON, BECK, RHINO, SWILLING |
| Deck | parapet x 229.5-230.4, top 12.55; seats 0.6455 x - 137.18; balcony under it z 62.6-71.5 |
| Deck's back | white ribbed sheet some 0.85 m high behind the last row (rim 24.5), white rail 0.95 m over it, posts 2.4 m apart |
| Light racks | z -20, 23, 57; white by 2007 (cm_058476e73c9f); 9.6 m wide, two rows of lamps in the upper quarter, crossed braces below |

Bank of America Plaza over the deck: shaft to 262.7, tip 342.4 (survey); the crown is an open brown lattice with a pale obelisk. The hotel beside it has a blank cream end and a dark grid on its long face.

*Still open:* white benches before the wall z 0-40; stairs of steel in two mouths; the first year of the white strip before the wall (green in 2009-12).

## 20. The south end: the Wardlaw Center's front and roof, the bank of 1990, the carpet of 1995

World x; heights *f* over the field. The front was read through one camera (`fits/cm-o3-2010.json`, 2009-12), the bank through that of 27 June 1990 (`fits/gsu-ajc-5253.json`), the roof from the survey and the aerials.

| What | Measured |
|---|---|
| Base wall | z 90.5, x 139.6-223.4, top 10.3; small square openings; section signs 132 to 136 at x 207.6, 192.8, 176.8, 160.3, 146.7, 7.2 up; three louvres and gold letters by November 2007 |
| Front | z 93.0. Glass 10.3-13.05, 15.15-16.75, 18.1-20.85; panes 1.48 m; parapet 22.4-22.8 |
| Video board of 2009 | middle x 180.8; ribbons 22.6 m long at x 205.1 and 21.7 m at x 155.4, 14.1 up; WELCOME TO BOBBY DODD STADIUM at x 204, AT HISTORIC GRANT FIELD at x 157.7 |
| Board of 1990 | pale, x 178.9, "Georgia Tech" at its upper left |
| Roof | tan gravel at 18.15 (north part) and 22.0 to z 101.8; brick step with a pale coping to 22.8; lift tower x 176-186, z 99-106, to 28.3 and 29.1; twelve cooling units in a row at z 97.2 |
| Bank, 1990 to 1994 | a white wall 1.45 m high curving from (151.1, 81.2) by (181.5, 89.1) to (212.2, 80.8); raking walls from its ends up to 7.1 and 7.9 m at the base wall; planting between, dark shrubs against the wall to about 5.3 m. Gone on the slide of September 1995 |
| Bushes in the two corners | 1990 to 2002 (aerial of 2000); heights by eye |
| Carpet round the grass, 1995 to 2001 | grey-green, x 147-213, z -38.3 to 90.4, its ends splayed at the south; grass inside x 152-208.5, z -35.9 to 79.8 (slide of 1995, aerial of 2000) |
| South-east corner to 2002 | a paved ramp from the field's corner up to the yard at 5.9; about 2.3 m high at the base wall's end (sight line of 1990). Under the wedge stand of 2003 the floor is level |
| South-west yard | level at 0.5-0.8, on under the link to the retaining wall (121.5, 77) - (140.6, 118); the survey sees no ground there |

**A fault worth remembering.** Everything hung on this front stood 7 m too far west: a comment said that east was -x in the stadium's own frame. The building is nearly symmetrical, so no view looked wrong until the letters were laid over the photograph.

*Not drawn:* a white platform on the terrace, x 180-183, top about 11.7 (its depth is not known); lamp boxes on the spandrel at x 216, 193, 169 and 150; advertisers' marks. (The slope at the south-west link's foot looked ragged: the bed was cut in 3 m squares over a ground of 2 m ones. Mended; section 21.)

## 21. The whole plot in 2000, and what it showed

Fulton County's photograph of 2000 was laid over a view of the model straight from above, the whole plot at once, then each spot looked at in every county photograph from 2000 to 2022 side by side,
and in the oblique one of 27 June 1990. Drawn in `gatech/js/data/northyard.js` (`NORTH`, `FELLED`, `PARKED`) and `data/yards.js`.

| Place | Years | What it is |
|---|---|---|
| North yard, x 148.6-196.4, z -125…-64 | 1996-2002 | an asphalt car park with painted bays where the gymnasium stood to 1995; pale walks round it; a pale plaza (x 163-185 and 188-201, z -132.6…-125) in beds of straw. Dated with the plaza, dedicated 26 April 1996 |
| Lane x 136.8-148.6 and the yard behind the west stand | 1990, 2000 | pale concrete; the ground under and round the north stand is paved too |
| Yard beside the small hall, x 121.5-138.6, z -105.8…-91 | 1990, 2000 | asphalt |
| Fowler Street's two stubs | north from 1967 (the deck closed the street), south seen 2000-2012 | asphalt, not lawn; pale panels in the south one from 2016 |
| Link at the south-west, west of x 123 | 2000-2022 | pale concrete; the brick begins east of it |
| Bed x 121-129.5, z 77.5-82.6 | 2000-2022 | planted |
| Slope x 110.6-121, z 78-101 | 2000, 2005, 2008 / 2010, 2012 / 2016 on | ivy / rows of shrubs and lawn / ivy |
| Stairs of the south-east yard, x 222-232, z 93-104 | first in 2005 | not there in 2000 and 2003: the wall runs on before |
| Techwood Drive, east pavement | 2000, 2005 / 2008 on | brick to x 266.6 / brick to x 264 and pale slabs to 267.4. No strip of lawn at the kerb |
| Wood over Fowler Street's south end | to 2012, gone 2016 | nine large trees |
| Row east of Techwood Drive | to 2005, thinned 2008 | fourteen trees |
| Beds before the south courts | 2000 | twelve small trees |

Trees are drawn at the places and crowns seen; their heights are by rule, but for the wood by the small hall (16-18 m, from the oblique of 1990). Before the first photograph that shows them they stand from
1965, as the other planted trees do. The parked cars are those of the one morning of 2000 (some 100), and are gone in 2002.

The brick squares of Gate 10 were two sheets a hand apart: each is now cut out of the plaza (`inlay`). The apron west of the field had a black crack: its outline is not star-shaped and was filled as a fan.
`E03` is drawn with treads of 0.69 m (measured: 0.705), so that it meets the south stand's rows without a step.

*Seen and not drawn, because a height or a depth is not known:* a wall from north to south at x 230.8, z 80.5-101.5 before 2003 (its shadow is as wide as the ramp wall's, so some 5 m high; which side is the higher, no picture says);
a narrow flight between walls x 231.5-233.6, z 94-101; the walled areaway x 149-156.5, z -105…-67 of 1990; the low wing x 117-131, z -106…-94 (1990, gone by 2000); the split legs of the bridge's foot round a bed
(x 175-185, z 128-135, 2000); a cooling unit x 123-125.5, z 88-97. *Not drawn on purpose:* the cars on the two aprons beside the field, for games are played there.
*Known to be off:* Techwood's east kerb lies at about x 262.4 since a parking bay was cut into it (first seen 2000); ours is 2.4 m nearer.

## 22. The north stand, after two photographs and the survey (28 December 2026)

Cameras: `fits/cm-o2-2010.json` (from the west stand, 2009-12). The deck's west end: `Bobby_Dodd_Stadium_upper_north_stands.jpg` on Wikimedia Commons, a November about 2018, seen from the north-west; not solved, compared by eye.

| Piece | Years | What was read |
|---|---|---|
| The club under the deck's front | from 2003 | white wall 10.6-14.6 m over the field, glass to 16.6, a dark fascia to 17.9; a recess at x 181.1-194.7, bare concrete to x 199.9 |
| Three grey trusses under the rows east of the club | 2003-2024 | x 200.3 solved to 0.3 m; 207.6 and 217.4 placed where their columns were seen |
| Platform at the deck's rim | from 2005 | x 173.8-182, z -111.9…-107.3; two dark things and no roof in 2005, a white roof from 2008 (aerials), 39.65-40.05 m high in the 2018 survey |
| The room at the north-east corner | 2008-2018 plain, awning from 2019 | |
| The west end | from 2003 | slate grey steel, not navy; a girder up the end under the stepped concrete; clear screens along the rim and down both ends; smooth pale grey panels closing the end below the concourse, one dark slot; two lamp posts. Extent of the panels placed by eye |

*Seen and not drawn:* two thin red and white masts behind the stand (place unknown); the forked foot of the end column; dark chair backs scattered over the west benches (which seats is not known).
*A mistake to learn from:* the platform was first placed 3-4 m off and 2.5 m too low by following a photograph's ray to an assumed plane. The survey gave it in one query.
The photograph of the west end was first taken for the east end: the rim is on the left when one looks from the north-west.
