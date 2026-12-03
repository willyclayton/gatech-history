# Facades read on photographs: group A, the old campus

Measurements for the facade records of guidebook 4.15 (`fac: { bay, ww, sill, head, top, topUp }`).
Read on local files only; nothing here is in the model yet. The numbers, the pixel readings and
the outline edges are in `group-a.json`; this note says in words what was read where, what was
not, and where a photograph contradicts the model.

How to read the numbers:

- Pixel positions are x or y in the named photograph at its stored size. The enlargements used
  (with rulers in source pixels) are in the session scratch folder `fac/a/`, named `<id>-<what>.jpg`.
- `bay` is a wall's length on the outline divided by the windows counted on it. `ww` is the
  opening's width as a share of that bay, so that a window drawn on the grid has the measured
  width. Where the real windows stand closer together between wide end piers (Carnegie, Coon,
  Holland), the share of the axis spacing is given too.
- `sill` is given only where a floor line was seen (a threshold, a porch floor, a belt course).
  Otherwise `sill` and `head` are null and `opening_share` is the opening's height over the
  storey's (sill to sill).
- A value that could only be rated poor is null; a rough number, where there is one, is kept
  under `indicative` and is not for the model.
- Photographs without a folder are in `gatech/img/hist/`.

## Summary

| id | building | front read | bay | ww | sill | head | top | topUp |
|---|---|---|---|---|---|---|---|---|
| w42706709 | Tech Tower | south | 2.7 fair | 0.33 fair | 0.17 fair | 0.79 fair | flat | null (see text) |
| w42706710 | Carnegie | south | 2.3 good | 0.49 fair | 0.11 fair | 0.68 fair | flat | – |
| w42706703 | Lyman Hall | south, west | 2.2 good | 0.50 good | 0.12 fair | 0.72 good | flat | round |
| w42706702 | A. French | south | 3.2 good | 0.61 good | null | null (opening 0.65) | segmental | – |
| w42830543 | Savant | east, north | 3.2 good | 0.48 good | null | null (opening 0.60) | flat | – |
| w42830610 | Swann | east | 4.3 fair | 0.36 fair | null | null (opening 0.54) | flat | – |
| w42830641 | Chapin | west, south | 3.2 good | 0.40 good | 0.28 fair | 0.85 fair | segmental | flat |
| w42706716 | Alumni and Faculty House | north, west | 3.7 fair | 0.52 fair | 0.17 fair | 0.76 fair | flat (ground floor round) | – |
| w42831047 | Coon | east | 2.8 fair | 0.43 fair | 0.21 fair | 0.78 fair | flat | – |
| lost-knowles | Knowles | south end only | null | null | null | null (opening 0.56) | flat | – |
| lost-shop2 | The Shop (1892) | south | 2.4 good | 0.49 fair | null | null (opening 0.61) | flat | – |
| lost-shop1 | The Shop (1888) | south | 2.2 fair | null | null | null (opening 0.65) | segmental | – |
| w42706690 | Holland | east, north | 6.0 fair | 0.56 fair | 0.12 fair | 0.74 fair | flat | segmental |
| w42830677 | D. M. Smith | not identified | null | null | null | null | flat | – |
| w42706679 | Hall | not identified | null | null | 0.27 fair | 0.76 fair | flat | – |

## Tech Tower (w42706709)

The south front, read on the two south-west views of 1888 (`smartech-archive-014837.jpg`) and
about 1895 (`ahc-athpc-298.jpg`); the Carnegie Library to its right in `10cbb42ec266.jpg` fixes
the side. Above a rusticated stone basement there are three full storeys and a low attic band of
small square windows under the eaves. Counts along the front: two axes in the west pavilion, two
between it and the tower, the tower (one triple window), two east of it, three on the east part.
The pair beside the tower measures 2.5 to 3.0 m apart when scaled by the tower's 7.9 m width,
and 5.3 m / 2 = 2.65 on the outline: bay 2.7 reproduces all five counts. Openings are a third of
the spacing (8 px of 25, 7 of 22.5, 6.3 of 17.9). The storey-1 sill course is 8 px above the
porch floor on a 46 px storey; openings fill 0.62 of storeys 1 and 2. Heads: flat stone lintels
on storeys 1 and 2, round arches on storey 3, flat on the attic band.

Not read: no sharp square-on view exists locally (the 1910 yearbook view is a coarse halftone
behind trees, the 1905 one shows a crowd, the 1934 one only the tower); the west, north and east
sides were not counted.

Against the model: the round-arched storey is the third of four rows, not the top one. With 4
levels `topUp` would put the arches on the attic band, so it is left null; if the attic is not
drawn as a level, `topUp` is `round`.

## Carnegie Building (w42706710)

South front (portico side: `150706464943.jpg` is taken from the south, with Tech Tower left and
Lyman Hall's pediment behind). One tall storey on a raised basement. Three windows on each wing
(6.9 m), and the portico of two columns between antae (three openings on 7.2 m): bay 2.3 gives 3,
3, 3. Window width and heights on `gatech/img/yb/1919/bp1919_vol_p12_48_65.jpg`: openings 24 px
on a 148 px wing (1.1 m; the axes are only 1.65 m apart, the corner piers are wide); belt course
233, sill 218, head 141, cornice top 97.

Not read: the west side (deep shade), the east and north sides. The basement has small windows
that one record cannot give. The yearbook cut-out `yb/1920/bp1920_vol_p13_50_93.jpg`, captioned
Carnegie Library, shows Lyman Hall.

## Lyman Hall (w42706703)

South front square-on in `7bd7d77c05dd.jpg` (1910) and from the south-west in
`2a479435cbb6.jpg` (1911). Five bays of paired windows across 21.8 m, three of them under the
pediment: ten lights, bay 2.2 (2 + 6 + 2 on the three south edges, and 6 counted on the west side
of the front block). Lights are half the mean spacing (29–31 px of 61; 46.5 of 91.5). The ground
floor sills sit on a belt course 22 px above the door threshold (storey 180 px); ground openings
are 0.60 of the storey (159 of 263, 100 of 167). Ground floor square-headed under stone hoods,
upper floor round-arched.

Not read: the long rear wing and the east side. The windows are paired; an even grid spaces them
evenly.

Against the model: roof `flat`; the photographs show a pediment over the centre and a low hipped
roof behind a deep bracketed cornice.

## A. French Building (w42706702)

South front, square-on in `smartech-archive-015349.jpg` (about 1900): 15 bays on 47.9 m, the
door in the ninth from the west, fitted with a projective grid to under 4 px. bay 3.2 (7 + 8 on
the two outline pieces). Openings 0.60–0.63 of the spacing in five bays. Two main storeys, with a
basement row at the east end where the ground falls. Openings fill 0.69 of the lower storey and
0.61 of the upper (sill to sill 145 and 115 px). All heads are shallow brick arches (confirmed
on `smartech-bp1925-campus_p10_1.jpg`).

Not read: `sill`. There is no string course, and the door's threshold lies half a storey below
the first-floor sills, so it is not the floor line. North side and ends not seen.

## Savant Building (w42830543)

East face (with the door) and north face on `17caa859b9a2.jpg` (1911, from the north-east; Swann
behind on the left). Nine axes on the 28.6 m east face (projective fit under 1 px) and eight
lintels on the 25.4 m north face: both 3.18 m. Openings 0.47–0.49 of the spacing. Ground-floor
openings 0.60 of the storey (105 of 175 px), middle 0.55. Square heads under stepped stone
keystone lintels.

Not read: `sill`. The threshold slab is only 10 px under the sill line, but the door surround's
plinths go 36 px lower; which is the floor is not clear.

Against the model: three rows of windows (two tall storeys and a low third under the eaves),
model levels 2; a hipped roof with wide eaves, model roof flat.

## Swann Building (w42830610)

East front on the 1909 panorama `loc-pan-6a03552.jpg` (the row Swann, Electrical Building, Shop,
Tech Tower from left to right fixes the side). Four axes on each 17.3 m wing, a four-column
portico with three windows above on 9.7 m; three axes on the south end in `fb94c85977d8.jpg`.
bay 4.3 reproduces the wings but draws 2 on the portico and 4 on the south end. Openings 10 px
(1.55 m) in three windows; opening 12.5 px of a 23 px storey. Square heads, three storeys.

Not read: `sill` (porch floor 2.5 px under the sills), the west face, the north end. The
building is only 300 px long in the panorama, so every value is fair at best.

Against the model: roof `flat`; the panoramas show a hipped roof.

## Chapin Building (w42830641)

West front and south side on `gatech/img/yb/1917/bp1917_vol_p18_51_73.jpg` (from the south-west,
the rear wing running east); details on `smartech-bp1927-campus_p10_1.jpg` and
`smartech-bp1925-campus_p10_2.jpg`. Five axes on 16.0 m and three on 10.2 m: bay 3.2. Openings
0.39–0.41 of the spacing. Ground openings 0.55–0.59 of the storey, upper 0.53–0.56; sills 0.27–0.30
of a storey above the porch floor. Ground floor shallow brick arches with stone keystone and
skewbacks, upper floor square heads with a keystone.

Not read: the rear wing.

Against the model: roof `flat`; the 1917 view shows a hipped roof with wide bracketed eaves.

## Alumni and Faculty House (w42706716)

North front and west side on `smartech-bp1918-campus_p15_1.jpg` (from the north-west: front in
shade, street side lit). West face: four round-arched ground-floor windows on 14.9 m, bay 3.7,
openings 0.51–0.56 of the spacing. North front: five bays on 22.6 m (4.5 m). No single bay gives
both; 3.7 is from the clearer face. Sills 35 px above the stone basement on a 193 px storey;
ground openings 0.59 of the storey to the arch crown, second storey 0.42, third 0.28. Heads by
storey: round, flat, flat.

Against the model: three storeys on a stone basement (model levels 2); a hipped roof with very
wide eaves (model flat); a one-storey loggia with a balcony across the eastern three of the five
north bays, about 13 m, where the outline has a 9.7 m projection in the middle. With three
levels neither `top` nor `topUp` can give the ground-floor arches; with the present two levels
`top: round, topUp: flat` would.

## Coon Building (w42831047)

`smartech-bp1920-campus_p11_1.jpg` shows a five-bay entrance front with two free corners and a
long side running off to the left, at a street corner. Read as the east (Cherry Street) front of
the south-east block, 14.1 m, with the south side on the left: the three-storey side is 18–32 m
long by its perspective and a lower two-storey building follows it, as on the south side of the
outline; `history.js` says the building had its front on Cherry Street. This rests on geometry,
not on a caption: fair. Five third-storey windows: bay 2.8. The windows stand about 2.0 m apart
between wide corner piers; openings 0.60 of that, 0.43 of the grid bay. Sills 41 px above the
top of the entrance steps on a 190 px storey; openings 0.54–0.61 of the storey. Square heads;
round-arched door.

Not read: the south side (too oblique).

Against the model: to the right of the front the photograph shows open sky where the model has
the three-storey north range along x = −83.4. If the front is read rightly, that range did not
stand in the 1920 picture.

## Knowles Dormitory (lost-knowles)

Only an end wall is seen: the south end on `loc-pan-6a03552.jpg` (1909), where the one-storey
annex of the outline stands in front of it, and an end wall on `smartech-bp1908_p12_1.jpg`. Two
windows per storey, 2.9 m apart in the middle of an 11.7 m wall; three storeys; openings 0.55–0.58
of the storey. The 1968 close-up shows square heads under flat splayed-brick arches.

Not read: `bay` and `ww`. The long fronts are in no local photograph, and two windows in the
middle of an end wall do not describe them. `sill`: no floor line.

## The Shop of 1892 (lost-shop2)

South front on the 1902 catalogue panorama `generalcatalo0104geor_p9_1.jpg`: ten upper lights
(3 + 4 under the pediment + 3) on 24.2 m, bay 2.4; lights 16 px on a 32.9 px mean bay. Upper
openings 0.59 of the storey, ground 0.63 (storey 68.5 px). Square heads under a lintel band;
wide brick arch in the middle (close view of 1925 in `smartech-bp1925-campus_p12_1.jpg`).

Not read: `sill` (the foot of the wall is hidden), the sides (deep shade), the shop wings.

## The Shop of 1888 (lost-shop1)

South front from the south-west on `smartech-archive-014837.jpg`. The front is in three planes:
a set-back west section (four windows, two storeys on a stone basement), a gabled three-storey
entrance pavilion (2 + 3) and the clock tower (a pair). Eleven axes on 24.2 m: bay 2.2 for the
total only, since the outline is a plain rectangle. Openings 0.61 and 0.68 of a 57 px storey;
shallow arched heads in the west section, square in the pavilion and tower.

Not read: `ww` (0.56 of the spacing in the west section, but that spacing cannot be put in
metres), `sill` (no floor line).

## Holland Building (w42706690)

East and north faces from the north-east on `bulletinofgeorgi1916geor_p20_1.jpg` and
`smartech-bp1920-campus_p13_1.jpg` (A. French and the spire of Tech Tower behind on the left;
gable end and wing share a vanishing point). East face, 31.6 m: four tall arched windows and the
door bay, 5.2 m apart between wide end piers. North gable end, 21.1 m: one giant arched window
over three openings. West wing, 35.6 m: six bays. bay 6.0 reproduces the east face and the wing
and draws 4 on the gable end. Openings 3.4 m wide. Hall storey measured belt course to eave
(360 px): sill 42 px up, arch crown 266 px up. Lower storey square-headed, hall storey shallow
arches with keystone and skewbacks.

Against the model: roof `flat`; the photographs show a gable roof on the east block and the tall
round chimney. A regular grid cannot give the gable end.

## D. M. Smith Building (w42830677)

Nothing measured. `smartech-bp1925-campus_p9_1.jpg` looks along the entrance front under trees;
the 1950 yearbook cut-out is 493 px wide and oblique, and neither fixes which front is seen.
Only the head shape is safe: square-headed stone-mullioned windows on three storeys over a
raised basement. Rough numbers from the 1950 picture (opening 0.5 of a bay, 0.51 of a storey)
are under `indicative`.

Against the model: roof `flat`; both pictures show pitched roofs with stone-coped gable ends.

## Hall Building (w42706679)

`smartech-bp1927-campus_p9_1.jpg` shows the Ceramics Building of 1924 as a one-storey building
with steep gabled roofs, a gabled entrance bay with a round-arched stone doorway, and
stone-framed windows in pairs and threes. Sill and head of that one storey, floor (door
threshold carried along the wall by the vanishing point) to eave: 0.27 and 0.76 at two windows.
Square heads.

Not read: `bay` and `ww`. The windows are grouped, not in even bays, and the building cannot be
matched to the outline. The front's compass side is not known.

Against the model: one storey with gable roofs in 1927; the model has 3 levels and a flat roof on
today's outline.
