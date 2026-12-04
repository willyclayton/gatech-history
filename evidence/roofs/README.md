# Roofs: the lidar survey against the fitted roof

One sheet per building (`<OpenStreetMap id>.jpg`), three panels in the model's frame (north up):
the heights the USGS 3DEP survey of 2018 measured on the building (returns classed as building,
above the building's base), the roof `tools/gen_roofs.py` fitted to them, and the difference
(red: the survey is higher, a dormer, chimney or plant; blue: lower). The numbers are in
`tools/data/roofs_report.md`, the method in the guidebook, 4.16. A building is here because a
photograph shows its roof pitched (`tools/data/roof_units.json`, `on`; the readings are in
`evidence/facades/group-a.md` and `group-b.md`); the survey supplies every height.

| Sheet | Building | Drawn |
|---|---|---|
| w42706703 | Lyman Hall | north wing gabled, south block hipped |
| w42830543 | Savant Building | hipped, with a deck |
| w42830610 | Swann Building | hipped |
| w42830641 | Chapin Building | hipped |
| w42706690 | Holland Building | west shed and east block gabled, the east strip flat |
| w42830677 | D. M. Smith Building | a hipped U with a deck round a flat infill |
| w42831083 | Guggenheim Building | east strip and south range gabled; west strip and centre flat |
| w42706678 | Old Civil Engineering Building | north wing gabled; the rest flat |
| w42706752 | Cloudman Hall | north wing gabled, the range hipped, the pavilion flat |
| w42706740 | Brown Hall | three gabled units stepping down the slope |
| w42706743 | Harris Hall | west wing gabled; the main range flat |
| w42706741 | Smith Hall | hipped with a deck, a gabled south wing, a low terrace |
| w42706759 | Harrison Hall | hipped with a deck, a gabled south wing (on the survey alone) |
| w42706760 | Glenn Hall | hipped with a deck |
| w42706762 | Towers Hall | hipped with a deck |
| w42706709 | Tech Tower | north wing gabled with a deck; main block hipped (`fit: 'profile'`); the tower left out of the fit (dashed) and drawn as its own part (guidebook 4.16.1) |

## Checked against photographs

`tools/facade_sheet.py` (the photograph beside the model from the same side): Lyman Hall from
the south (1915: the hipped roof and its eaves agree; the pediment over the centre is not
drawn), Glenn Hall from the east (1955: pitched ranges, as in the photograph). The Savant
Building's sheet from the north-east was hidden by the model's trees: check it from the air.

## Still open

- **Alumni and Faculty House** (w42706716): not fitted. Its OpenStreetMap outline sits about 3 m
  west of the roof the survey shows (a north block with a ridge running east and west, a lower
  flat south wing at about 10.4 m, a low loggia of about 4 m on the north). The outline needs
  correcting on the county's 2022 photograph before a roof is fitted.
- **Harris Hall**, the main range, and **Old Civil Engineering**, the main block: flat in the
  fit although the far views show roofs. One eaves height does not fit them (parapets, a
  raised centre): cut finer, or read the survey's picture again.
- **Guggenheim**: the east pavilion came out gabled with a deck and its twin on the west flat
  (12.4 m), without a known reason. The centre is flat at 14.4 m, where the photographs show a
  pitched roof with five dormers behind a balustrade (the balustrade may be what the survey saw).
- **Cloudman Hall**: misfit about 1 m (the pavilion on the corner, dormers).
- **Lyman Hall**: the pediment on the south front is a cross gable; the roof model has no cross
  gables yet (a gable is an end wall carried to the ridge).
- **Tech Tower**: the main block's fit is poor (misfit 1.31 m, 27% of returns within 0.5 m).
  Least squares followed its cross gables over the pavilions and the middle cross roof (25 m
  behind the tower), so the eaves come from the binned medians (`fit: 'profile'`). These are the
  same missing cross gables as Lyman's. The tower's top stage (a dormer between two round turrets
  on each face, to 30 m; no corner pinnacles: 4.16.1) and the porch roof (6.2 m) are not drawn.
  The north wing's deck is wider than the flat strip on the photographs. The second reading
  (4.16.1) puts the main block's edge returns at 17.2–17.5 m against the fitted eaves of 16.2:
  not settled.
- **Dormers, chimneys, coped and shaped gables, stair towers** (Harris, Brown, Cloudman,
  Guggenheim in the photographs): Level 2 features, not drawn.
- The roofs are those of 2018. Where a roof was rebuilt between the photograph and the survey
  the model shows the later one in every year.
