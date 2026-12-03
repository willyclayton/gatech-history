# Facades, group B: what the photographs give

Twenty buildings, read on local pictures only (no network). The numbers are in `group-b.json`;
this file says in words what was read where, what could not be read, and where a photograph
contradicts the model. Nothing here is in the model yet: it is to be checked against the pictures
first.

How to read it:

- `bay` is a wall length from the ring divided by a count made on the photograph. It is given only
  where a counted wall could be matched to a ring edge; where one value does not reproduce every
  count, the section says which it misses.
- `ww` is opening width over axis spacing, measured on at least three windows; on oblique walls each
  opening is compared with its own neighbouring spacings.
- `sill` and `head` are given only where a floor line is visible. Where it is not, the JSON carries
  the opening height as a share of the storey (sill to sill) under `measured_on.opening_height`,
  and `sill`/`head` stay null.
- A value judged poor is null in `fac` and is mentioned in words only.
- `topUp` is null everywhere: no building showed a top storey with a different window head.
- Enlargements with pixel rulers are in the session scratch folder `fac/b/`, named `<id>-<what>.jpg`
  (full paths in the JSON). The scratch folder is not durable.
- Pictures named `gatech/img/yb/20xx/...` are present-day photographs; where one was used it is said.

Four buildings gave nothing: Harris Hall, Hinman, Architecture East, O'Keefe.

## w42706747 Brittain Dining Hall

Read on `gatech/img/yb/1928/alum51014_p8_52_65.jpg` (Alumnus 1928, nearly frontal) and
`tools/.evidence-cache/grant-field/gta-vac379-101.jpg` (1939–43, from a light tower of the east
stand). The front is the west one: a tower between two equal hall wings, as the ring has it
(tower knob between walls of 20.1 and 19.6 m). Each wing has 4 tall hall windows between
buttress piers, above an arcaded loggia of 8 pointed arches (two per window): bay 4.95 m, good.
Opening width 0.40 of the spacing (1928: 30, 29, 29, 27 px on 74, 72, 68 px), fair. The hall
windows are rectangular stone frames with three cusped lights; the arcade, the tower door and the
belfry lancets are pointed.

Not read: sill and head as storey shares, because there are no storeys here. On the 1928 picture
the hall window runs from 0.43 to 0.89 of the wall height (ground to eaves) and the arcade from
the ground to 0.26. North and east fronts are in no local picture.

Against the model: levels 3. The front has two tiers, a loggia and one tall hall storey; a grid
of three rows of windows would be wrong. The gable roof agrees.

## w42706743 Harris Hall

Nothing measured. Its own picture is a remote file. It appears only far off in two stadium views
(`gsu-lane-15412.jpg`, 1935; `gsu-lane-11310.jpg`, 1951), identified by position between
Brittain's tower and Brown Hall, which is fair and not certain. Seen there: steep slate gable
roofs with coped gables, a flat-topped stair tower, rectangular stone-framed windows in dark
brick. The windows are 8–15 px wide and the faces could not be matched to ring edges.

Against the model (if the identification holds): roof flat; the views show pitched roofs with gables.

## w42706740 Brown Hall

Read on `gatech/img/hist/smartech-bp1927-campus_p7_2.jpg` (1927) and
`gatech/img/yb/1933/bp1933_campusfacult_p10_357_6.jpg` (1933, frontal, small). Both show the
south end: two two-storey canted bay windows either side of a four-centred entrance arch, which
is what the ring's 11.9 m south end is (two 2.9 m canted bays and a 3.3 m centre). Three storeys
and a gable. Windows are rectangular, stone-mullioned, with transoms: top flat, good. Opening
heights: 0.63 of the storey on the second floor, 0.51 on the third, 0.65 for the ground-floor
bay window.

Not read: `bay` and `ww`. The end wall is three axes of which two are bay windows, not a grid,
and the long east and west fronts (about 44 m) are in no close local picture; the 1951 stadium
view shows about 10 axes on the west front at 8 px a window, too small to use. No sill: the only
floor line is the entrance threshold, lower than the rooms.

Against the model: roof flat; the 1927 picture has a gable over the south end and the 1951 view
pitched roofs along the building.

## w42706752 Cloudman Hall

Read on `gatech/img/hist/smartech-bp1939-college_p17_1.jpg` (1939), with
`gta-vac379-101.jpg` and `gsu-lane-15412.jpg` for the placing. The long wing in the 1939 picture
is the south front (32.3 m), the gabled pavilion and tower on its left are the south end of the
west front. Ten window axes on the south front (one by the corner, two under a cross gable,
seven under the eaves): bay 3.23 m, fair; the spacing is not even, and 3.23 gives 2 on the 7.5 m
west pavilion, which has one axis (a two-storey bay window). Opening width 0.41, fair. Opening
height 0.52 of the storey. Windows rectangular, good.

Not read: sill and head (no string course; the tower door is at grade and the tower windows sit
at half levels). The west front north of the tower.

Against the model: roof flat, levels 4. The pictures show steep slate gable roofs, three storeys
under the eaves and an attic in the gables. A battlemented stair tower with the entrance stands
on the west front between the pavilion and a wall continuing north; the ring has no such tower.

## lost-heisman Heisman Gymnasium

Read on `gatech/img/hist/publicbuildingss00unitrich_p353_1.jpg` and `_p353_2.jpg` (1939),
`tools/.evidence-cache/grant-field/gta-va521.tif` (1953) and
`gatech/img/hist/smartech-bp1954-colleges_p15_2.jpg` (1954). The long face is the north front
(the power-plant chimney shows behind its far end from the north-east), the short one the east.
North: an entrance bay with a G S T grille at each end and 7 tall windows between, 9 bays on
47 m. East: 6 bays on 31 m (two grille bays, four window bays). Bay 5.2 m reproduces both, good.
Opening width 0.38 on both faces (five windows on the 1953 scan, two pictures for the east), good.
All openings rectangular.

Not read: sill and head as storey shares. The walls have one row of windows: on the north front
from 0.23 to 0.58 of the wall height (terrace to parapet), on the east front from 0.11 to 0.32
under a tall blank recessed panel.

Against the model: roof gable; every picture, including one from above (`gta-vac379-103.jpg`),
shows a flat roof behind a stepped parapet. Levels 4; the fronts have no storeys. The ring is a
plain rectangle; the light-tower picture shows a lower south block towards the field.

## w42831083 Guggenheim Building

Read on `gatech/img/hist/smartech-bp1950-college_p20_1.jpg` (1950, nearly frontal) and
`smartech-bp1939-college_p16_1.jpg` (1939, oblique). The south front: five window bays between
two shaped-gable pavilions of one axis each, matching the ring's 5.1 + 18.1 + 5.0 m. Bay 3.62 m
reproduces all three counts, good. Opening width 0.62 (0.60 on the 1950 picture, 0.63–0.68 on
the oblique one), fair. The floor line is the top of the entrance steps: sill 0.27, head 0.91 of
the main storey, fair (read to about 4 px on a 121 px storey). The upper windows are shorter
(0.43 of the storey). Three-light rectangular windows; only the portal is round-arched.

Against the model: roof flat, levels 3. The pictures show a pitched slate roof with five dormers
behind a balustrade and shaped gables on the pavilions; the storeys are a raised basement, two
storeys and the attic.

## lost-armory Naval Armory

Read on `gatech/img/yb/1946/bp1946_military1946_p6_154_353.jpg` (1946) and
`gatech/img/hist/smartech-bp1954-colleges_p17_1.jpg` (1954). The entrance front of the
two-storey head block; that it faces north comes from the ring (head block at the north end of
the hall), not from the pictures. Eleven upper windows on 27 m: bay 2.45 m, fair. They are not
evenly spaced (three, one, a group of three over the door, one, three; rectified positions in
the JSON), so a regular grid is an approximation; counted as 9 axes the bay would be 3.0 m.
Opening width 0.47 of that bay (a window is about 1.16 m), fair. Rectangular windows.

Not read: sill and head. The storeys are unequal and shrubs hide the ground line; roughly, upper
windows from 0.40 to 0.66 of the wall height and ground windows from 0.12 to 0.24.

Against the model: levels 3; there are two storeys of windows and a blank zone with two small
vents. The hall behind is lower than the head block in the 1954 picture.

## w42706678 Old Civil Engineering Building

Read on `gatech/img/hist/smartech-bp1953-colleges_p27_1.jpg` (1953) and, for the widths, the
present-day `gatech/img/yb/2010/cm_e73775921ee5.jpg`. The south front: an entrance court between
two gabled wing ends behind a raised terrace, as in the ring. The court wall (14.5 m) has four
axes (single, triple over the arched door, single, triple): bay 3.6 m, fair. No one value fits
the whole front: 3.6 gives 2 on each wing end, where there is one axis. The glazed share of the
court wall is 0.6 (two kinds of window, narrow and wide), from the 2010 photograph; the 1953
picture shows the same arrangement but too small to measure. Opening heights 0.60–0.62 (upper)
and 0.45–0.54 (lower). Rectangular windows; the door has a depressed arch.

Not read: sill (the terrace hides the foot of the wall). The west and north fronts.

Against the model: roof flat, levels 3. The pictures show pitched slate roofs with gables and
two storeys on the court, with a basement exposed only on the wing ends.

## r4578450 Hinman Research Building

Nothing measured. The only local picture is an interior
(`gatech/img/yb/1941/alum51057_p7_42_50.jpg`): a high laboratory hall with large multi-pane steel
windows. Its own exterior picture is a remote file.

## w42706741 Smith Hall

Read on `gatech/img/hist/smartech-bp1954-colleges_p13_1.jpg` (1954). Taken as the south front on
North Avenue (fair): a gabled pavilion, a pair of pointed entrance arches, a long wing and a
gabled stair bay, matching the ring's 7.2 m projection, 30.9 m wall and 4.9 m projection. Seven
axes on the long wall (two over the arches, five windows): bay 4.4 m, fair; two of the axes are
behind bare trees on the upper floors and were read on the lower rows. 4.4 gives 2 on the
pavilion, which has one axis. Rectangular windows; the entrance arches pointed, the stair window
arched.

Not read: `ww` (windows about 15 px wide; roughly a third of the spacing), sill, head (opening
roughly 0.56 of the storey, a poor number).

Against the model: roof flat, levels 4. The picture shows pitched slate roofs with gables and
three storeys on this side.

## w42706760 Glenn Hall

Read on `gatech/img/hist/smartech-bp1954-colleges_p15_1.jpg` (1954). Taken as the east face of
the north block from the north-east (fair): it is the only wall of the ring with an outside
corner at the near end, a deep projection at the far end and a stepped end wall. Five windows on
15.3 m: bay 3.06 m, fair. 3.06 gives 2 on the 4.7 m end wall, which has one wide window. Opening
width 0.41 (0.41, 0.44, 0.38), fair. Opening height 0.61–0.64 of the storey, 0.48 on the ground
storey. Rectangular windows; the stair window arched.

Not read: sill and head. If the stone string course is the second-floor line, the sill is about
0.24 and the head 0.86, a poor number. The long 30.8 m faces are not in the picture.

Against the model: roof flat; the picture shows a pitched slate roof. Four storeys agree.

## w42706762 Towers Hall

Read on `gatech/img/hist/smartech-bp1955-school_p26_2.jpg` (1955, "seen from the Quadrangle").
The west side from the south-west. Seven windows per floor on the long face, two axes on the
stair gable, one on the short face beside it: 4.4 m reproduces all three on the ring's 30.8,
7.1 and 4.8 m edges, and Smith Hall gives the same figure.

The match is doubtful, though. In the picture the long face is only about twice as wide as the
stair gable, and the storey heights at its two ends rule out strong foreshortening; in the ring
it is 4.3 times as long. If the gable is the ring's 7.1 m, the long face would be 16–17 m and the
windows 2.4–2.7 m apart. The bay is in `fac` as 4.4 with that warning; treat it as unsettled until
a second picture is found.

Not read: `ww` (windows 10 px wide), sill, head (opening 0.54 of the storey on the near block).

Against the model: roof flat, levels 4. The picture shows pitched roofs (hip and gables) and
three storeys above a low banded base; and the proportions above.

## w179212361 Daniel Laboratory

Read on `gatech/img/hist/smartech-alumnus1944-01_p1_1.jpg` (1944). North front on Third Street
and east front on Fowler Street (caption; chimney behind). Opening width of the large laboratory
windows 0.68 (0.66, 0.73, 0.66), fair, read through bare branches. Opening height 0.65–0.68 of
the storey. Rectangular steel sash; the entrance has a depressed arch.

Not read: `bay`. The west end of the north front is outside the picture, so the count (entrance
bay, one window, three laboratory windows) is not complete. Sill: the light band under the
windows is a sill course and the door is at grade. The east face is too oblique.

No contradiction: two storeys over a basement, flat roof.

## w42706705 Bradley Building

Read on `gatech/img/hist/smartech-bp1954-colleges_p14_1.jpg` (1954) and
`smartech-bp1955-school_p22_1.jpg` (1955), the same view. Taken as the south front (fair). The
west 12.6 m is a blank brick wall with the name; east of the entrance is a floor-to-ceiling
window wall behind a terrace. For the glazed stretch: ww 1.0, sill 0.0, head 0.6 (glass from
the terrace floor to the underside of the brick fascia), fair.

Not read: `bay` (no separate windows). One facade record cannot hold both a blank wall and a
window wall.

Against the model: levels 3; the picture shows one storey above a base (the 5 m height agrees
with one storey).

## lost-hightower Hightower Textile Building

Read on `gatech/img/hist/smartech-bp1955-school_p27_1.jpg` (1955) and
`smartech-bp1953-colleges_p26_1.jpg` (1953). Three storeys of ribbon windows divided by thin
fins: ww 0.93, sill 0.18, head 0.78 (the projecting slab edge taken as the floor line), all fair.

Not read: `bay` (the far end is outside both pictures) and which side of the T-shaped ring this
is; the blank lettered end wall and corner canopy fit more than one wall.

No contradiction: three storeys, flat roof.

## w42796721 President's House

Read on `gatech/img/hist/smartech-bp1954-colleges_p14_2.jpg` (1954). Taken as the south end with
the portico and the east side (fair). Four square piers, three bays on 10.6 m: bay 3.53 m, fair.
East-side windows 0.55 of their spacing (0.60, 0.54, 0.52), fair to poor (about 20 px wide).
Opening height 0.62 (upper) and 0.70 (lower). Rectangular windows.

Not read: sill (white wall without a string course; the ground-floor windows reach almost to the
lawn). The count along the east side (its north part is outside the picture). The front in
`smartech-bp1953-colleges_p19_1.jpg`, with a two-storey gallery over an open ground-level
loggia, could not be placed on the ring.

Against the model: the west wing is a low one-storey part in the 1954 picture; the model gives
the whole ring two levels. Two storeys and the hip roof of the main block agree.

## w42829998 Architecture East

Nothing measured. Its own picture is a remote file; locally there is a 330 px snapshot on a 1955
yearbook page (`gatech/img/yb/1955/bp1955_schoolanddep_p24_4_289.jpg`) and a present-day
photograph of the same entrance (`gatech/img/yb/2014/cm_9e34c5606f2d.jpg`). In words: a
two-storey glazed entrance bay beside a white horizontal panel under a deep flat roof, a long
low brick wing with one ribbon window under the roof slab, a taller block beyond. Openings are
rectangular (the one value given, fair). The compass side is not known.

## r3178630 Price Gilbert Library

Read on `gatech/img/hist/smartech-bp1955-school_p26_1.jpg` (1955). Taken as the west front
(fair): the front is about 26 m long by its storey heights, which is the ring's west wall and not
its south side, and the light fits. Six window bays alternating with brick panels: bay 4.28 m,
fair. Each window is about half of its window-and-panel module, 0.47 of the 4.28 m bay, fair.
Glass from the floor to 0.8 of the storey on both floors: sill 0.0 (good), head 0.8 (fair).
Rectangular.

If the front were the south side instead, the bay would be about 7 m: check against a plan first.

Against the model: levels 4; this front has two storeys, with a higher block set back behind.

## r4578449 Rich Computer Center

Read on `gatech/img/hist/smartech-alumnus1956-09_p20_1.jpg` (1956) and
`smartech-alumnus1955-07_p9_1.jpg` (1955). Two storeys, each with one ribbon of windows: ww 1.0
(mullions about 8 px in 68), sill 0.35, head 0.72 (foot of the wall on the entrance paving as
the floor line), fair. The end wall is blank brick with two louvres.

Not read: `bay`, and which side of the ring the pictures show.

No contradiction: two storeys, flat roof.

## w42726100 O'Keefe Building

Nothing measured. No local picture shows the 1924 school building; the two local photographs
(`gatech/img/yb/2019/cm_4e353c6ad033.jpg`, `yb/2025/cm_f11746f7916e.jpg`) are present-day views
of the gymnasium wing, whose large upper window panels are filled in. The main building shows
only as a red-tile hip roof with a chimney behind it.
