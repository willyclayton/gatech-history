# Roofs: the lidar survey against the fitted roof

One sheet per building (`<OpenStreetMap id>.jpg`), three panels in the model's frame (north up):
the heights the USGS 3DEP survey of 2018 measured on the building (returns classed as building,
above the building's base), the roof `tools/gen_roofs.py` fitted to them (or, for a roof of many planes, measured plane by plane: `tools/roof_planes.py`, guidebook 4.16.2), and the difference
(red: the survey is higher, a dormer, chimney or plant; blue: lower). The numbers are in
`tools/data/roofs_report.md`, the method in the guidebook, 4.16. A building is here because a
photograph shows its roof pitched (`tools/data/roof_units.json`, `on`; the readings are in
`evidence/facades/group-a.md` and `group-b.md`); the survey supplies every height.

| Sheet | Building | Drawn |
|---|---|---|
| w42706703 | Lyman Hall | north wing gabled; south block measured plane by plane (9 planes: hipped, with the pediment's cross gable on the south) |
| w42830543 | Savant Building | hipped, with a deck |
| w42830610 | Swann Building | hipped |
| w42830641 | Chapin Building | hipped |
| w42706690 | Holland Building | west shed and east block gabled, the east strip flat |
| w42830677 | D. M. Smith Building | a hipped U with a deck round a flat infill |
| w42831083 | Guggenheim Building | east strip and south range gabled; west strip and centre flat |
| w42706678 | Old Civil Engineering Building | south wing gabled; the east and north parts measured plane by plane; the main block flat |
| w42706752 | Cloudman Hall | north wing gabled, the range measured plane by plane, the pavilion flat |
| w42706740 | Brown Hall | three units stepping down the slope, each measured plane by plane |
| w42706743 | Harris Hall | west wing gabled; the main range measured plane by plane (7 planes) |
| w42706741 | Smith Hall | hipped with a deck, the south wing measured plane by plane, a low terrace |
| w42706759 | Harrison Hall | hipped with a deck, the south wing measured plane by plane (on the survey alone) |
| w42706760 | Glenn Hall | hipped with a deck |
| w42706762 | Towers Hall | hipped with a deck |
| w42706709 | Tech Tower | both units measured plane by plane (main block 23 planes, north wing 11; guidebook 4.16.2); the tower left out of the fit (dashed) and drawn as its own part (4.16.1) |

## Checked against photographs

`tools/facade_sheet.py` (the photograph beside the model from the same side): Lyman Hall from
the south (1915: the hipped roof and its eaves agree; the pediment over the centre is drawn
since 8 December 2026, 4.16.2), Glenn Hall from the east (1955: pitched ranges, as in the photograph). The Savant
Building's sheet from the north-east was hidden by the model's trees: check it from the air.

## Still open

- **Alumni and Faculty House** (w42706716): done 8 December 2026 (guidebook 4.16.5). Its
  OpenStreetMap outline sat 2.6 m west of the roof the survey shows and is moved
  (`OUTLINE_MOVE`); main block a hip, south wing a hipped deck, porch flat. Open: the porch's
  width (the survey has low returns over 22 m, the map's porch is 9.7 m).
- **Old Civil Engineering**, the main block: flat in the fit although the far views show a
  roof; measured plane by plane it is no better (72% of returns within 0.5 m against 71%).
  (Harris Hall's main range and Old CE's east and north parts: done 8 December, plane by
  plane, guidebook 4.16.2.)
- **Guggenheim**: the east pavilion came out gabled with a deck and its twin on the west flat
  (12.4 m), without a known reason. The centre is flat at 14.4 m, where the photographs show a
  pitched roof with five dormers behind a balustrade (the balustrade may be what the survey
  saw); plane by plane it is hardly better (60%).
- **Cloudman Hall**: the north wing (misfit about 1 m either way) and the pavilion on the
  corner (flat; two planes fit 52%).
- **Tech Tower**: the porch roof (6.2 m) is not drawn. (The tower's top stage, a dormer
  between two round turrets on each face: drawn since 8 December, guidebook 4.16.3.) Under the tower
  the planes beside it are carried through. (The cross gables, the middle roof and the eaves,
  14.8 m: done 8 December, 4.16.2.)
- **Roofs measured plane by plane**: a step border is known to half a metre (the survey's
  lines of returns are a metre apart) and some stay a little crooked; no overhang at the eaves.
- **Dormers, chimneys, coped and shaped gables, stair towers** (Harris, Brown, Cloudman,
  Guggenheim in the photographs): Level 2 features, not drawn.
- The roofs are those of 2018. Where a roof was rebuilt between the photograph and the survey
  the model shows the later one in every year.
- (Brittain Dining Hall done the same day, with cuts; Howell Hall cut and still not good: 4.16.6.)
- **Howell Hall**, **Brittain Dining Hall**, the **North Avenue Apartments' big block**
  (`r4041025`): the survey shows sloping roofs (the scan of 8 December 2026, guidebook 4.16.6),
  but as one unit neither fit is good (39%, 48%, 58% of returns within 0.5 m): cut them into
  units first, as Harris and Brown were.
