# West of Plum Street (Hemphill Avenue to Marietta Street): the vertical sources, in the frame

The ground of Sanborn sheet 57 of 1911: from Hemphill Avenue south-west to Marietta Street, between
Plum Street and Wallace Street: houses, and the Randall Brothers lumber yard. One grid:
**x −640…−130, z −200…290** (metres from Tech Tower, x east, z south), 0.25 m per pixel
(2040 × 1960 px). Made with `tools/gen_rectify.py`; the spec is in `specs/`, the record beside the
sheet. The conventions are the pilot's (`evidence/grant-field/rectified/README.md`).

It was not campus in 1911 and is only partly campus today; it is here because the model draws its
houses and streets (`tools/gen_sanborn.py`, guidebook 4.19).

## The sheets

| Sheet | Source | Year | Control | Residuals | Rights | Picture |
|---|---|---|---|---|---|---|
| `1911-sanborn` | Sanborn fire-insurance map of Atlanta, 1911, volume 1, sheet 57 (Library of Congress) | 1911 | a similarity fitted on the centre lines of three streets that still run where the sheet draws them: State Street, North Avenue, Marietta Street | mean 0.5–2.4 m per line, 4.4 m at worst (the south end of State Street) | public domain | here |

Not here as pictures, but used and described below: the aerial photograph of 1 March 1949 (Georgia
State University, sheet 42, `PlanATL:10846`: rights do not allow a copy; a crop of x 8600–11200,
y 0–4000 is in `tools/.evidence-cache/west-hemphill/gsu/a1949_42ww.png`), and the USGS maps of
1954, 1968, 1973 and 1983 (`tools/.topo-cache/`, read through `gen_topo`).

## How sheet 57 was fitted

The sheet is drawn turned to Hemphill Avenue: sheet-right is about azimuth 150°. None of its
crossings is where it was (State Street is cut short, North Avenue is a divided road at Marietta
Street), so points could not be used. Three of its streets still run on their lines. Their centre
lines on the sheet (midway between the lot lines, found with a Hough transform on the fetched
sheet) were fitted to today's centre lines of the same streets (OpenStreetMap) by a similarity:
0.0997 m per half-resolution pixel (0.1004 by the sheet's own scale bar), turned 57.3°.

Checks that were not used in the fit:

- **Plum Street's last block** (x −229…−214, z −12…130): the nine houses of its west side and its
  kerbs on the photograph of 1949 sit on the sheet's within 1–2 m.
- **Hemphill Avenue**: the sheet draws only its south-west lot line and letters it 60 (feet).
  Carried on 300 m south-east, that line and the line 60 ft from it run along the avenue's two
  sides on the photograph of 1949, and agree with the lot lines of sheet 58 within 0.6–3.5 m.
- **USGS 1954**: State Street and North Avenue within about 5 m (the map's own accuracy).

## What to know before using the other sources here

- **The photograph of 1949 is not registered for this ground.** Its matrix was fitted on the Hill
  (x −150…100). Carried west, it is right at Plum Street (x −220, 1–2 m), **7–10 m too far west at
  the Greybar site (x −300…−360) and 13–16 m at State Street (x −400)**. Good for "is it there";
  not for tracing, until it is fitted again on this ground (sheet 57's surviving houses and
  today's State Street would do).
- **USGS shifts**: `gen_topo` prints them as (dx, dz) to add to the frame point before sampling:
  1954 (+1, −7), 1968 (−1, −15), 1973 (−4, −10), 1983 (−3, −8). The hill's README states the same
  shifts with the opposite sign.
- **Sheet 58's south-west corner is not where the model has it.** Against the photograph of 1949,
  the houses and the City Water Works shops of sheet 58 west of about x −125 sit about 7 m too far
  east and 4 m too far south in the model (measured between Kimball Street and Third Street, and
  at the shops beside Plum Street); near North Avenue and east of x −110 the sheet is right. The
  sheet was fitted on four crossings between Cherry and Fowler Streets and has no control to the
  west. See `differences.md`.

## Looked for and not done

- **Sheets 65, 66, 73, 74** (north-west of Hemphill Avenue, the rest of West Hemphill): fetched
  3 December 2026 into `tools/.sanborn-cache/` (`01378_01_1911-00NN_0_0_W_H.jpg`, half
  resolution, as `fetch()` names them; volume address `g01378191101`), **not fitted**. The
  `lines` fit needs streets in two directions that still run on their lines, and these sheets
  have almost none. Laid over today's streets on the USGS map of 1954 (registered, 5 m):
  - 65 (West Third to Fifth Streets, Ezra, Hood Place, Oxford Avenue, McMillan, Marietta): the
    ground of the Campus Recreation Center. Marietta Street on its south edge survives; McMillan
    Street survives only north of z −515, off the sheet. One direction.
  - 66 (Ponders Avenue to State Street, West Third to Fifth, Tumlin, Tifton, Guyton, Goldens
    Alley, the State Street public school): State Street on its east edge is gone between
    z −620 and the stretch near North Avenue; Wallace Street's corner is the piece sheet 57
    already used. Nothing usable.
  - 73 (McMillan, Exposition, McDonald, Union and Vernon Places, Sycamore, Gallatin, Royal):
    McMillan Street runs down it, probably on today's line north of z −515; Hemphill Avenue
    crosses its north-east corner only. One direction and a corner.
  - 74 (Ponders Avenue to State Street, Exposition to West Fifth, Hemphill Avenue across it,
    Clayton, Dalny, Leland, Tumlin): Hemphill Avenue survives only north-west of its junction
    with Ferst Drive (−610, −640), at or just past the sheet's north-west corner; State Street
    north of z −620 at most along the sheet's top. Two corners.
  The way on: fit the four sheets together on the crossings of the old grid as the USGS map of
  1954 draws them (5 m: say so on the cards), or first register the 1949 mosaic's region
  `a1949_42ww` (in `tools/.evidence-cache/west-hemphill/gsu/`) on this ground and fit the sheets
  to its streets and roofs; then replace the schematic West Hemphill houses. A registration
  task (Fable).
- **The photograph of 1949 fitted on this ground**, and a trace of what it shows.
- **The county photographs of 2000 and 2022** west of x −320.

## Refetching

- Sheet 57: `tools/gen_sanborn.py`'s `fetch()` (the address is in `1911-sanborn.json`).
- 1949: `https://digitalcollections.library.gsu.edu/iiif/2/PlanATL:10846/<x>,<y>,<w>,<h>/full/0/default.jpg`,
  tiles of at most 1024 px, stitched.
