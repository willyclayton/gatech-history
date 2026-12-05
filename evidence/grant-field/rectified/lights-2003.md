# Grant Field's lights after 1962, measured (5 December 2026)

Read for `docs/opus-tasks.md` task 11 (`docs/mapping-findings.md` C4; guidebook 4.23.1). Before
this, every light piece ended in 2003 and nothing lit the stadium after. Frame: x east, z south,
metres from Tech Tower; y above Tech Tower's ground (298 m). The field's level in the survey is
y -18.7; the model's (`gy`) is -18.14, and the pieces' `base` is above it.

## How

- The survey: `python3 tools/gen_roofs.py points gatech 70 -120 300 180` (2018, USGS 3DEP).
  - The lamps are class 5 ("high vegetation") high above the stands.
  - They were clustered (single linkage, 2 m).
  - Each side was profiled along z (the highest return in 2 m slices).
- The photographs: `aerial_crop.py` at 0.1 m over each rack line and each corner, every year
  2000-2022 (2019 missing), side by side.

## What was found

| what | where (x, z) | top (y) | foot | years seen |
|---|---|---|---|---|
| west gantries, three banks about 12 m long | 93, -18 / 20 / 57.5 | 28.8 | the 1967 deck's top rows | every photograph 2000-2022 (white lattice frames, their shadows) |
| east racks, three banks about 12 m long | 251, -20 / 23 / 57 | 13.9 | the 1962 deck's rear rim (y 5.4-8) | from 2006 (their shadows on Techwood Drive); 2000-2005 too coarse there |
| corner poles, a cluster of lamp heads each | NW 107.3, -73.6; SW 110.2, 101.8; SE 233.8, 93.0; NE 224.5, -54.8 | 26.8, 25.5, 17.1, 15.3 | the ground (lidar: -10.3, -8.4, -12.8, -13.7) | from 2005 (2003 too coarse; not on 2000) to 2021; on 2022 the NW pole, the others unclear |

The class-5 line along the north upper deck's top (y 21.7, 58 m) is the deck's rim, and the line
over the south end (y 15.7, 54 m) is the scoreboard's structure: not lights.

## In the model (`gatech/js/data/stadium.js`)

- `gantries67`: 1967 to today, at the measured places and top. It was "counted" at x 92, z -30, 10,
  50, to 2003.
- `racks62` (1962-2003) and `racks03` (2003 on):
  - Set on the rear rim of the deck as drawn: x 246 before 2003, 249.8 after; the survey has 251.
  - The tops are as measured.
  - The racks were at x 224.4, on the deck's front, 20 m too low. The Blue Print of 1974 has
    them "along the rear top".
- `poles05`: from 2005, from the model's ground to the measured top (style `pole`, new in
  `stadium.js`).

## Left

- **Whether the racks of today are those of 1962 and 1967.** For the west they are on every
  photograph from 2000. Earlier pictures (the Blue Prints, guidebook 4.9) would tell.
- **The LED lights of 2020** (a search's summary of the news: the old lights replaced over the
  winter of 2019-20). The photographs show the same racks after, so the places are kept.
- **The corner poles' end.** 2022 is unclear at three corners.
