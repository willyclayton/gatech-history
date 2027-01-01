# The playbook: how a building is fixed, step by step

For any model picking up this work, including smaller ones. It is the one method behind
everything done on the campus since 3 December 2026 (the stadium, the Hill, the east blocks, the
streets, the facades). Follow it literally; where it says "write it down", write it down. Longer
reasons are in `docs/accuracy-plan.md` and the guidebook (`docs/campus-guidebook.md` 4.14, 4.15).

**Keep this file current.** Every session that learns something new about how to do this work
adds it here, as a new numbered line in the right section (never renumber, never delete; mark a
superseded line "superseded by N"). Section 9 says which outstanding work suits which model.

## 1. The three rules (not negotiable)

1. **No guessed dates.** A year comes from a source, or the card says "stood by YEAR (map /
   photograph)". Same for an end: shown through the last evidence it stood.
2. **No guessed shapes.** Every outline, part, roof, stand, street, window count comes from a
   registered map or photograph of its years, and the record names it. What no source shows is
   not drawn. A thing placed from a text alone says `how: 'placed'`.
3. **Say what you did not do.** A value you could not measure stays out (the style's default
   remains); a finding you could not confirm goes under "Still open", not into the model.

Plus the house rules in `CLAUDE.md`: `python3 tools/stamp.py gatech` before every commit, the
generic User-Agent, allowed hosts only, downloads into their own folder and read with `python3 -I`,
review an agent's output before committing it, commits end with the session's attribution lines.

## 2. The loop (every building, street or stand goes through it)

**Collect → Register → Trace → Model → Compare → Record.** One precinct at a time (a few blocks),
one era at a time.

1. **Collect.** Every picture of the precinct: Sanborn sheets 1899/1911, USGS 1954–83, the 1949
   aerial, the county's 2000/2022 aerials, lidar 2018, obliques, ground photographs
   (`gatech/img/hist/`, `gatech/data/photos.json`, the yearbook folders `gatech/img/yb/`).
   Redistributable pictures go in `evidence/<precinct>/`; the rest in the gitignored
   `tools/.evidence-cache/<precinct>/` with a note of where they came from.
2. **Register.** Maps and vertical photographs into the frame (x east, z south, metres from Tech
   Tower): `tools/gen_rectify.py` with control points on things that still stand (today's
   building corners, street crossings). Write the fit's residuals in the sheet's `.json`. A sheet
   with residuals over about 3 m on buildings is not used for shapes, only for presence.
   Obliques: `tools/photofit.py` finds the camera; `tests/photo_match.js` renders the model
   through it and makes the comparison sheet.
3. **Trace.** On the registered sheet, trace the outline (metres, to 0.1) of each building of that
   era; write the trace file in `evidence/<precinct>/rectified/` with the sheet it came from.
4. **Model.** Put the trace into the data (section 4). Never alter a trace to look nicer.
5. **Compare.** Render the model's year beside the sheet (section 5) and look at it. Every
   difference is a finding: list them in `evidence/<precinct>/rectified/differences.md`.
6. **Record.** Act on the findings you can confirm on a crop; move each to "Acted on" with the
   commit; the rest to "Still open" with what evidence would settle it. Update the guidebook
   (new subsection and a changelog line in 11.2), `docs/handoff.md`, and this file.

## 3. The commands (copy them)

    # the catalogue as the page builds it (needed by every tool below)
    node tools/dump_catalog.mjs gatech --page > /tmp/cat.json

    # the model beside one or more registered sheets, same rectangle, outlines of the year drawn
    python3 tools/sheet_crop.py out.jpg x0 z0 x1 z1 px_per_m --cat /tmp/cat.json [--ids] SHEET.png[:YEAR] ...

    # a photograph beside the model from the same side (facades, roofs, storeys)
    python3 tools/facade_sheet.py /tmp/cat.json ID SIDE YEAR PHOTO out.jpg      # SIDE: N S E W NE NW SE SW

    # measuring on a photograph: an enlargement with pixel rulers, an edge profile, a perspective fit
    python3 tools/photo_measure.py crop SRC x0 y0 x1 y1 SCALE out.jpg [ac] [lines]
    python3 tools/photo_measure.py prof SRC h|v a0 a1 b0 b1
    python3 tools/photo_measure.py fit "x0,x1,x2,..." "cornerL,cornerR"

    # a pitched roof for a building a photograph shows pitched (guidebook 4.16)
    python3 tools/gen_roofs.py points gatech x0 z0 x1 z1         # the lidar returns over a box (once)
    python3 tools/gen_roofs.py fit gatech /tmp/cat.json [ID ...]  # all of roof_units.json, or the ids
    TRY_PLANES=1 python3 tools/gen_roofs.py fit gatech /tmp/cat.json   # each unit both ways (then git checkout the outputs)

    # today's streets by the USGS maps (guidebook 4.20): streets.json, and with --debug the four
    # editions with every reading drawn on them (look at each candidate, enter it in REVIEW)
    python3 tools/gen_streets.py gatech [--debug DIR]
    node tools/dump_catalog.mjs gatech --audit > /tmp/audit.json && python3 tools/gen_audit.py gatech /tmp/audit.json

    # the county's photographs of one lot at full resolution, in the frame, and with --usgs the
    # four USGS editions of the same box (each moved by its shift): a building's years since 2000
    # (guidebook 4.7.2b); then lay them side by side with sheet_crop.py at 6 px/m
    python3 -I tools/aerial_crop.py x0 z0 x1 z1 [--res 0.15] [--years 2000,2003,2005] [--usgs]

    # before every commit
    python3 tools/stamp.py gatech
    # tests, from a scratch folder, NODE_PATH=$(npm root -g); WebGL renders need 150 s each
    node tests/tour_test.js main tour; node tests/phone_ui.js; node tests/perf_phone.js   # heap about 198 MB

Renders run one at a time (a render started in a background subshell gets killed). A still
render of any view: `tests/probe.js 'gatech/?still=2&year=YYYY&ui=0' out.png "<js>" W H`, the
js setting `app.camera.position`, `app.controls.target`, `app.state.labels=false`.

- Search the archives: `python3 tools/find_source.py paper|items|dlg|gsu|get ...` (what each holds: `docs/sources-survey.md`).
- Stories on the cards: write in `tools/data/lore.json`, then `python3 tools/gen_lore.py gatech page.json` (guidebook 6.41).

## 4. Where a fact goes in the data

All in `gatech/js/data/history.js` unless said otherwise. Records are made by `buildCatalog`
(`gatech/js/catalog.js`); look there when a field does not seem to take effect.

- **A building that OpenStreetMap has** (today's outline): `BY_NUM['<GT number>']` or `BY_NAME`:
  `y` (year, with `src`), `lv` (storeys), `look`, `roof` (`hip`/`gable`/`flat`), `h`, `note`,
  `fac` (section 6). Its lidar roof is kept unless the entry gives `h` or `roof`.
- **A pitched roof on a standing building** (not a plain house): never `roof` in the table.
  Add it to `tools/data/roof_units.json` (`name`, `on` = the photographs that show the roof
  pitched, `cuts` = polylines that divide it into units, read off the sheet's first panel and
  ending outside the outline), run `gen_roofs.py fit`, read `evidence/roofs/<id>.jpg` and the
  line in `tools/data/roofs_report.md`. The roof goes to `gatech/data/pitched.json`; a unit the
  survey does not show as pitched stays flat. A table `h` or `roof` still wins over it.
  A roof of cross gables, hips at several heights or decks: `roofs: [{"at": [x, z], "fit":
  "planes"}]` on that unit measures it plane by plane (guidebook 4.16.2); compare first with
  `TRY_PLANES=1`.
- **A building that went up in parts** (an early map or photograph shows part of today's
  outline, or two buildings where today's outline has one): `stages` on its entry (guidebook
  4.17): `units` with `boxes` (rectangles in the frame, edges a few centimetres off the
  outline's corners), each with its year `y` and source; `whole`, the year it is drawn as it
  stands; `replaces` for the Sanborn shapes a unit stands for; `nm` when the source names the
  unit. Check with `sheet_crop.py --ids` at the unit's year and a render either side of `whole`.
- **A building that is gone**: `LOST` (`id`, `nm`, `y`, `g`, `ring` in metres, `parts` with their
  own `y`, `lv`, `roof`, `what`; `note` naming the sheet the ring came from). `g` may be
  fractional: the renderer pulls it down in the months before.
- **A building seen only on a picture, unidentified**: `TRACED` (`id`, `y` = the picture's year,
  `g`, `ring`, `src` the picture, `house: true` for a house). Shown only for the years the
  pictures prove (`g: 1950.4` = the one year 1949). Its card says it is unidentified.
- **A house on the 1972 campus map that stands no longer** (or the house before today's on a
  lot): `LOST72` (`id`, `by` the first year a source puts it there, `nm`, `full`, `ring` traced
  on the map and moved back by the block's offset, `hole`, `roof`, `look` where a photograph
  shows its walls, `g` the year it is gone by, `gt` and `src` in words). Guidebook 4.7.10.
- **A USGS block that is not today's building** (the maps draw a building on the lot, but the
  1972 map or a photograph shows it was the one before): `noMap: true` on the history entry sets
  the maps' year aside (`mapSeen` in `catalog.js` `push`); give the entry its own `by` and `src`
  from the picture that shows today's outline (Sigma Chi, 324: guidebook 4.7.10b).
- **A Sanborn house that a later picture shows gone**: `SB_GONE = { sb123: [1949, 'a car park'] }`.
  A Sanborn name from the sheet's lettering: `SB_NAMED`. A Sanborn symbol that is not a building
  (hydrants, slivers inside a shop): `SB_NOT_BUILDINGS` in `catalog.js`.
- **A street's first year**: `STREET_FROM` (a box and the year, with `src`); its sidewalks wait
  with it. Paving and walks likewise (`GROUND_FROM`). Sanborn-house crossings are handled
  already, and so are the stretches the USGS maps date (`data/streets.json`, made by
  `gen_streets.py`: never edited by hand; a correction goes in the tool's `REVIEW` or `HAND`).
  Read `history.js` around `STREET_FROM` before adding; there is no rule for West Campus any more.
  With `name`, the entry holds back only the street of that name in the box (Tech Parkway,
  1973), and today's walks within 22 m of its line; use it wherever older streets cross the box.
- **Paving that is gone** (a car park, a yard, a drive's apron on a picture, lawn or a building
  today): `OLD_GROUND` (guidebook 4.18): `ring` traced on the registered picture, `y` the
  picture's year, `g` the first year a source shows it gone (or a recorded building on it),
  `gt` and `src` in words, `rows` the lines of parked cars as the picture has them.
- **A street or walk that is gone**: `OLD_STREETS` (`p` the centre line, `w`, `gone`, `why`;
  `y` when a source shows it was not always there; `c: 'path'` with `s` for a walk;
  `name: ''` unless a source letters it). A Sanborn street that a picture or map shows gone
  before a building crossed it: `STREET_FIX` (`near` a point of its line; with a `box` for a
  stretch, without for the rest; several may apply to one street, in order).
- **A Sanborn sheet with no surviving crossing**: `lines` in its `SHEETS` entry
  (`gen_sanborn.py`, guidebook 4.19): the centre lines of streets that still run where the
  sheet draws them. `not_today` for its streets that are gone under something of today.
  After any run: `git diff --stat gatech/data/sanborn.json` and the report's "Numbers" line
  (every old building must keep its number).
- **Grant Field's stands**: dated pieces in `gatech/js/data/stadium.js`.
- **A photograph for a card**: `gatech/data/photos.json` via the `gen_*` tools (never by hand).

Every entry's `note`/`src` says the source in words a visitor can read ("traced from the aerial
photograph of 1 March 1949"; "the Sanborn map of 1911 shows vacant ground").

## 5. Comparing: what counts as a finding

- Outline: a corner off by more than 2 m, a wing missing or extra, a building present on the
  sheet and absent in the model (or the reverse) for that year.
- Years: a building standing in the model in a year whose photograph shows lawn or cars.
- Roof: flat in the model, pitched in every photograph (or the reverse); storeys in the
  photograph against `levels`.
- Streets and paving: a street drawn before its first evidence; a car park shown as lawn.
Check each finding on an enlargement (`sheet_crop.py` at 4–6 px/m, or `photo_measure.py crop`)
before changing the data. A finding you cannot confirm on the crop is "Still open".

## 6. Facades: reading a photograph into `fac`

`fac: { bay, ww, sill, head, top, topUp, rows, storey, span, base, on }` on the history entry.
`bay`: a wall's length on the outline divided by the window axes counted on the photograph;
check `round(len / bay)` on every wall you can count (say which walls it misses). `ww`: an
opening's width over its own neighbouring axis spacings (three windows at least), scaled to the
grid bay. `sill`, `head`: shares of the storey (sill to sill) above a floor line you can see
(door threshold, belt course); if you cannot see a floor line leave them out and write the
opening's share of the storey in the evidence file. `top`: `flat`, `round`, `segmental`,
`pointed`; `topUp` the top storey's if different. `rows`: storeys of windows counted (nothing is
drawn above them); `storey`: the storey height in metres if a picture gives it, or `span: true`
to let the rows fill the wall's height (a hall); `base`: a basement under the rows, in storeys.
`on`: the photographs, in words ("photographs of 1939 and 1950"); the card prints it.

Method, per building (what the two facade agents did on 3 December): find a photograph whose
side you can identify (name the landmarks that fix the compass side); enlarge it with rulers;
count axes; fit the axes with `photo_measure.py fit` when the view is oblique (the fit says how
many spacings long the wall is, whatever the angle); measure three openings; find a floor line;
write every number with its pixel coordinates in `evidence/facades/group-X.json` and the
reasons in `group-X.md`; mark confidence good/fair/poor; a poor value is null. Then the
reviewer renders `facade_sheet.py` and only then puts values into `history.js`.

Contradictions a facade reading turns up (roof shape, storeys, a wing missing) are findings for
section 5: list them in the `.md`; do not fix a roof from a facade count alone.

## 7. Agents: how to use them, how to check them

- One agent per group of 10–20 buildings, local files only (no network), nothing under
  `gatech/` touched, outputs to `evidence/...` and enlargements to the scratch folder.
- The brief lists ids, outlines (`tools/dump_catalog.mjs --page`), photographs per building
  (`photos.json`, `gatech/img/hist/`), the fields wanted, the confidence scale, and "null when
  poor".
- Review before anything reaches the model: open the agent's enlargements for a sample of
  values (at least the ones marked fair), re-count one wall yourself, check the compass side
  against the outline, check its file paths exist and its JSON parses. Agents reliably
  over-trust a side identification: ask for the landmarks.
- Review captions and URLs of anything an agent fetched (rights, attribution).

## 8. Pitfalls found so far (add yours)

1. A sheet is not to scale everywhere (Sanborn 1899): fit on buildings that still stand.
2. The USGS maps omit houses; lidar does not date anything; absence on them proves nothing.
3. The overlap rule that ends a Sanborn house at a successor ignores parts: use `SB_GONE`.
   `SB_GONE` moves an unrecorded end *later* (from the sheet's year to the photograph's): check
   nothing dated in between stands on the shape (Grant Field's two sheds keep 1912).
4. When a map blob is replaced by a true outline, Sanborn slivers it covered reappear:
   `SB_NOT_BUILDINGS`.
5. Today's walks follow undated buildings: `nearYear` must ignore `from: 'traced'` records,
   or photo-only houses bring 2020s pavements with them.
6. Pale strips along unopened streets were `footway=sidewalk` ways, not walks: sidewalks use
   the street's `until`.
7. `sheet_crop.py` needs the `--page` dump (the `--full` dump lacks `cx`).
8. Phone heap must stay about 200 MB exact (199.7 since sheet 57's 96 buildings; the rounded
   line reads 199 or 212); `perf_phone.js` after anything heavy. Every building costs: a
   sheet of a hundred houses is about 1 MB.
9. The label layer exists only after `build()`; the shell resets the camera after `build()`.
10. Renders in a backgrounded subshell are killed: sequential only.
11. HathiTrust page images sit behind Cloudflare; the Library of Congress has Sanborn Atlanta
    only to 1911; the county assessor resets connections from the build machine.
12. A facade `bay` cannot fit a wall with one wide window (a bay window, a gable end): record
    the main wall's bay and list the walls it misses.
13. A `fac` with `rows` draws no windows above them; for a hall use `rows: 1, span: true`.
14. `facade_sheet.py`'s camera must stand on the terrain (`app.terrain.heightAt`): a fixed height
    put it inside the Hill for Lyman Hall on the first run.
15. `tests/streets_test.js` fails on the phone layout and `yearbook_lb_test.js` is stale
    (`.yk-item`); both predate 3 December.
16. A table `roof: 'hip'` on an L, T or H plan draws one ridge across the courtyard at a guessed
    height: pitched roofs on such buildings are fitted to the lidar (`gen_roofs.py`, section 4).
17. `gen_roofs.py`: a cut that ends inside the outline does not split it (start and end outside
    the walls); a unit that comes out flat against the photograph usually has two eaves heights
    (cut it finer) or a parapet; believe the sheet, not the misfit number alone.
18. Shapely/GEOS: a buffer simplifies its input by a hundredth of the distance (compare offset
    edges to walls with a tolerance that grows with the offset); `buffer(+e).buffer(-e)` with
    mitre joins can return nothing; near-collinear walls must be put on one line first.
19. The lidar roof is of 2018: a roof rebuilt since the photograph (a deck where a ridge was)
    is drawn as surveyed, and the card says the form is the photograph's, the heights the survey's.
20. A building number's suffixes in the Fact Books and the preservation plan (51A, 51B) date
    additions and annexes: look there before calling a wing undated.
21. `stages`: a roof zone's edge is good to a metre or two, so slivers of a neighbour's roof
    are dropped (under 3 m); a unit with `nm` stands on its own ground (heights from there).
22. Streets on a photograph need reading too: a Sanborn street runs on in the model until a
    recorded building crosses it (Plum Street under a lawn until 1959). Compare the top view
    with the sheet for streets, not only outlines.
23. Regular black dashes on the 1949 photograph are ink on the print, not features.
24. A top view for comparing: `fov` 12 from 1,300 m gives about 0.34 m a pixel at 1000 px;
    calibrate on a known length before measuring on the render.
25. Render the exact year something ends as well as the years either side: a street ending in
    the year on screen was speckled until the shader's comparison got a margin.
26. Run a generator again only with the old output saved beside it, and compare record by
    record: the catalogue it reads has changed since (stage units, traced houses, parts).
27. A registration is good where its control is. Check the far corners of a sheet against
    another source (sheet 58 is 7 m out at Plum Street, the 1949 photograph 7–16 m out west
    of x −300) before tracing or measuring there.
28. The same street name on two sheets may be two lines (Plum Street); a street line read off
    a preview may be 14 m out (Hemphill on sheet 58). Take centre lines between lot lines.
29. `gen_topo`'s shifts are (dx, dz) to add to the frame point before sampling the map.
30. Hiding a road by year: give the same year to the ground under it (`land3` red) and reach
    its unnamed pavements (`lateNear`), or a paved trace and two pale strips stay behind.
31. A demolished neighbour's house does not date today's walks (`nearYear`); an old alley is
    there from its map. Check both in a top view of the map's year after adding a sheet.
32. Purple on a photorevision is also a freeway ramp, the hachures of a cutting, a ground
    pattern, lettering. A machine reading "first drawn on the revision" is a candidate: look
    at the sheet before it is shown (five of nine were not roads).
33. A revision's purple plate lies 10–20 m off the black (Tech Parkway, 1973 and 1983).
34. Calibrate a reader on what is certain (streets drawn on three editions; the same lines
    moved mid-block) and print both error rates in its report.
35. A rule of thumb for a precinct ("West Campus streets: from 1966") is a guessed date:
    the map of 1954 draws most of those streets.
36. Keep a tool's printout short: a dump of every reading costs more than the overlay sheet.
37. The county's image server keeps pixels square in degrees: ask for a picture in the
    rectangle's own shape (or read its `extent`), never a square in metres. `gen_aerial.py`'s
    tiles were squashed until 3 December, and re-run that day (guidebook 10.2, 4.7.2).
38. A map shape that "ends with the last map" (1983) can stand for decades after: look at the
    county's photographs of 2000 onwards before trusting the end (five did, guidebook 4.21).
39. Check a lost building's shape is the right building: Neely's record sat on its neighbour.
40. A USGS block inside today's outline can be the house before it: the maps of 1954–83 draw
    Sigma Chi's house of 1952 there, and today's stands only from the photograph of 2000. Compare
    the 1972 map and the photograph of 2000 before taking a map's year for a Greek house; set the
    maps aside with `noMap` (section 4).
41. The county's photographs of different years are not equally well placed: on Sigma Chi's block
    that of 2003 lies 6.5–7 m west of the others. Line each year's crop up on a building that
    stands in all of them (or on that of 2022) before measuring an edge on it.
42. A roof's colour from the county's latest photograph (`roofs.json`, 2022) can be shadow.
    Tech Tower's came out 0b091b, near black. Compare the years (2010–2020), and where the latest
    is shadowed give the colour in the table (`roofC`).
43. `pitchedRoof()` draws any face steeper than about 73° (|n.y| < 0.3) as wall. That is right
    for a gable end and turned Tech Tower's spire into brick. Pyramids are exempt now. Render
    any new steep roof shape and look at it.
44. A building with several roof units: look at the walls under every unit on a render, not only
    the roofs. Until 4 December `gen_roofs.py` wrote every unit's ring as the last one's: roofs in
    place, walls missing (guidebook 4.16.1).
45. A host under zone parts must not get its own cornice or parapet (`pitchHost`). Otherwise it
    runs a ledge round the whole building at the lowest eaves.
46. Least squares follows whatever stands highest: a tower's returns, cross gables, the faces
    of walls. Leave a tower out (`skip`). For a roof of many parts, fit on the medians
    (`fit: 'profile'`) and count the rows of windows the eaves leave against a photograph.
47. An OpenStreetMap outline can lie a metre off the survey (Tech Tower's is 0.8 m east). Place a
    part measured on the survey on the outline it stands on, and write down the offset.
48. When you replace hard-coded numbers, keep the ones a source gave, or name a new source.
    The tower's 7 storeys are the Sanborn sheet's; they were nearly changed to 6 on no evidence.
49. On an aerial photograph the dark band along a roof's sunless side is its shadow on the
    ground, not part of the roof. The 1949 houses traced on 3 December took it in: their north
    edges ran 1.5–6 m too far north. Read three tones (shadow, north slope, south slope; a
    profile across the roof shows them), and put the north edge where the shadow begins
    (guidebook 4.14.3). Look at the prints at 0.1 m (`tools/crop49.py`), not the cached
    mosaic at 0.25.
50. Two readings of an outline rarely agree everywhere. Move an edge only where both put it more
    than 1 m from the model, on the same side, and only as far as the nearer of the two; where
    they disagree, leave the model and write both down (guidebook 4.14.4). The sun of the 1949
    survey was near due south, about 48.5° high: shadows fall north, 0.88 times the height.
51. On the 1949 sheets a raised roof leans east of its walls: the camera sees the shaded west
    faces, so a dark strip along a west wall is a face, not a shadow. The lean is 0.7–3.7 m for
    buildings 7–12 m high, under 0.5 m north–south. Read a north or south edge off the roof, but
    an east or west wall from the end of the shadow cast north, which stands on the ground
    (guidebook 4.14.5).
52. A record's look draws windows, a row for every storey. A hall without windows (Neely's
    reactor on the Blue Print's photograph of 1974) takes the plain style (`look: 'mech'`), or the
    model shows rows of windows that no picture has (guidebook 4.21.2).
53. The USGS maps of 1954–1973 leave many campus buildings off: the Neely centre (1963) and the
    Electronics Research Building (1965) are first drawn in 1983. A map shape's first edition is
    a late start, not a date. Look at the campus map of 1972 and the dated sources before taking it.
54. A search engine's quotation of a page is a lead, not a source: read the page before a fact
    goes on a card (Wikipedia's API answers one article a request; go slowly). And read the
    lettering on a picture yourself: the architects of 1966 were on the drawing, which no text
    search finds.
55. A geotag is where the camera stood, not what it saw: Commons files taken inside a footprint
    are mostly people and events. Keep a geotagged file only when its text names the building,
    and look at it all the same (guidebook 4.9g.1).
56. Wikimedia's image host throttles a machine, not a request: after a long run, 429s came for
    every thumbnail, with any User-Agent. Download what is to be looked at early, in small
    batches, and keep a list of what has been seen (`commons_reviewed.txt`) so the work can stop
    anywhere and go on.
57. A street crossing of today is a control point for an old map only if the street has not
    moved: Lovejoy Street (rebuilt for Techwood Homes and Centennial Place) turned Sanborn
    sheet 49 by 2° for a year. Fit on the centre lines of several streets that still run
    (`lines`). To re-fit a sheet without renumbering its houses: `refit` (and `was`).
58. Two neighbouring sheets both draw the street between them: one of them will put it a few
    metres off and it comes out as a second, "lost" street beside the real one. Look at the plan
    of `sanborn.json`'s streets after any change (Fowler Street, sheets 48 and 49).
59. A Sanborn sheet can have two scales: sheet 49 is 6% narrower from east to west than from
    north to south, sheet 48 3%. A similarity fitted on streets that mostly run one way looks
    perfect (residuals under 1.5 m) and is 17 m out at the far edge. Fit `affine` with lines in
    both directions, and before concluding anything from a new registration ("the street
    moved", "the houses were gone") lay its houses on a photograph: if a whole row sits one
    house-depth beside a row of roofs of the same shapes, the fit is wrong, not the city
    (guidebook 4.14.7; this cost a wrong commit on 8 December).
60. An undated building of today under a house of an old map is not that house when the ground
    was cleared in between (a housing project, a campus expansion): the tool checks the
    projects' hulls; elsewhere look before believing "stood by 1911".
61. A plan of a housing project fixed on street crossings can be 10 m off (Techwood Homes): the
    project laid its own streets out anew. Fit it on its buildings in a vertical photograph:
    first by roof darkness, then on the west and south edges only (the shadows lie north and
    east), guidebook 4.12.1.
62. A roof of many gables is not a simple roof with gables added. Print the survey's heights on
    a 1 m grid first (median per cell, above the base): Tech Tower's main block turned out to
    be 23 planes with three decks. Such a roof is measured plane by plane (`fit: 'planes'`,
    guidebook 4.16.2), and every unit can be compared both ways before choosing
    (`TRY_PLANES=1 python3 tools/gen_roofs.py fit gatech cat.json`): take the planes only where
    clearly more returns come within 0.5 m; a simple roof that fits as well has cleaner lines.
63. A plane found on the survey must not be carried far beyond its own returns: a south slope
    beside the tower, continued north as "the higher of two planes" at a valley, climbed over
    the middle roof's ridge. `roof_planes.py` keeps each plane within its returns' heights
    (0.4 m above the highest). And the eaves are read from the returns along the building's
    own walls, not along a cut (those are the neighbouring unit's roof, or a shed's).
64. The lidar cache (`tools/.osm-cache/lidar/`) is not in the repository: in a new container
    fetch the returns again (`gen_roofs.py points gatech -115 -205 105 135` and
    `... 260 -135 370 135` cover all sixteen fitted buildings; `pip install "laspy[lazrs]"
    shapely matplotlib` first). The refit is then identical for the untouched buildings.
65. A small feature high on a building (a turret, a dormer) can be measured on one close
    oblique photograph when the survey ties its top: fit the face as a line in perspective
    through known points (the corners), use a round thing's width as the local scale, and take
    the upward angle from the survey's height. Say what stays uncertain (guidebook 4.16.3).
66. A lost building beside a standing one in the same photograph can be measured without a
    camera fit: the standing one's surveyed height gives pixels per metre at its distance;
    correct for the difference in distance (a few per cent when the camera is far), find the
    lost one's foot (people stand nearer, so lower in the picture), and its sideways offset
    is a line in the plan, not a point (guidebook 4.16.4, the Shop's tower).
67. A part drawn above its record's own wall height must carry its own top in the vertex's
    life (`[life[0], life[1], life[2], top]`): otherwise the shader draws everything above
    the record's eaves as trim (the Shop's tower was a pale shaft without windows).
68. An OpenStreetMap outline can sit metres beside its building (the Alumni House: 2.6 m). Before
    fitting a roof, compare the survey's roof (its centre and size, less the eaves' overhang)
    with the outline; move the outline with `OUTLINE_MOVE` and write the numbers down (guidebook
    4.16.5). `gen_lidar.py` does not know of the move.
69. A map can fit four buildings to a metre and still draw the next one 5 m off (the students'
    map of 1908): give it check points on buildings left out of the fit before taking a place
    from it, and say in the record what it is good for (guidebook 4.14.8).
70. Look at the map's own tags before modelling by hand: The Varsity's canopy was already a
    record (`building=roof`), drawn as a shed and dated by the county's photographs. A thin
    sign reads as a tree in the survey's crowns: drop it in `trees.js` (guidebook 4.26).
71. The elevation model is not the ground near a cut: it had the freeway's floor and smeared the
    banks down to it, so every bridge was a crossing at grade. Compare it with the lidar's ground
    returns before trusting it (`gen_cut.py`, guidebook 4.27). The lidar classes bridge decks
    (17): a deck's rectangle and height come from there.
72. `terrain.heightAt` is what one stands on (a bridge's deck); `groundAt` is the ground under it.
    Anything that runs under a bridge must ask `groundAt`, and anything of an earlier year must
    pass that year (a house gone before the freeway stood on the ground before it).
73. A landmark off the campus can be measured too: fetch its box into the lidar cache and read
    plan and heights in the building's own frame (fold the four corners over one another to see
    a stepped plan; Bank of America Plaza, guidebook 4.28). `obb()` of an outline whose corners
    are notched comes out square to the axes: do not take a crown's direction from it.
74. `x >= (y ?? Infinity)` is true when x is Infinity: a test for "after its end year" must check
    that the end exists (`terrain.deckAt` dropped every bridge for callers passing no year).
75. A way mapped along the top of a retaining wall drapes down the wall when its two edges straddle
    the step: lay it level at the top where its cross-section spans more height than a cross-slope
    has (`roads.js` `lev`), and fill small holes in a lidar ground with the nearest level, not a
    smooth slope (`gen_cut.py` `fill_diffuse`).

76. A grid of heights kept in whole decimetres makes terraces: a street laid on it waves in the
    light (each 10 cm step a 5% ramp). Keep centimetres, or smooth the steps at load without
    crossing walls (`ground.js` `setCut`, guidebook 5.16).
77. `osm.json` has no `oneway`. A motorway's carriageway is drawn in its direction of travel:
    treat it as one-way (`people.js`), or half its traffic drives against the rest.
78. A survey of what is missing must look for the switch first: game day and the dated road
    markings were both in the model when the survey of 8 December called them missing.

79. A mesh hidden by year never sends its textures: a data texture that frees its array "once
    uploaded" keeps it for good if the page opens in a year that draws none of its meshes.
    Upload it at build (`renderer.initTexture`; `main.js`, the route textures).
80. `standingAt` is the tallest part at a point, not what blocks a body there: where parts are
    stacked the tallest may begin above head height. Ask `groundedAt` for walls (guidebook 5.19).
    And `onFrame` in a probe is the site's hook, not the shell's loop: call `keepOutOfStone` itself.
81. A height that is switched by year (`aDy`) must be reckoned from the height actually drawn, not
    from the ground again: any rule between the two (`lev`, a clamp) otherwise shows as teeth in the
    other years. To find such faults, reckon every vertex against the ground of its year rather than
    look (guidebook 5.22): keep the arrays for one run with a temporary global, then take it out.
82. When a street looks wrong, read the ground along it before looking at pictures
    (`terrain.heightAt` every 4 m in a probe): a levelled pad's blend reaching a street showed at
    once as 6 m in 20 m, where four rounds of pictures had not (guidebook 5.24).
83. Anything shown by eras (people's styles, cars, lamps): count it on the instances' years on
    both sides of every era's first year (a probe summing `aYr`), not only inside an era. The
    styles each started from nobody, so 1946 and 1970 were empty (guidebook 5.28).
84. A wall drawn down to the ground must read the ground all along it, not at its ends, and a
    fixed depth below a level (2 m under the field) is not the ground: look at every stand from
    outside and from below, in each era (guidebook 5.29).
85. A tour's text is a claim like a card's: check each stop's years against the evidence table
    and against what the model shows at that stop (the north stand, 1995 against 2001; 5.29).
86. The ground changes with the years (the field's grading of 1913, the Connector's cut): a piece
    older than a change stands on the ground of its own year (`heightAt(x, z, 0, year)`), or it is
    buried or floats (guidebook 5.31).
87. A route between two points that snap to one street node has no length, and a position on it
    is NaN (the Wreck called from beside itself): test the distance before routing. And a check
    that steps many frames in one `evaluate` sees no layout in between: wait, then step again,
    before measuring a button placed from another (guidebook 5.32).
88. A mesh nobody has ever seen may be wound face down. The ground's skirt to the horizon was
    culled from above since it was written, and its normals were set to "up" by hand, which hid
    it: check a new ground piece from the air (guidebook 5.34). And when something first stands
    against the sky, measure the haze's colour on the screen against the sky's beside it: the
    two are tone-mapped from different numbers and need not meet.
89. Never write a backtick in a comment inside a shader's template string (`PLACE` in
    `people.js`): it ends the string, `node --check` on the `.js` file may still pass, and the
    page dies with "Unexpected identifier". Check a copy named `.mjs`.
90. Easing a motion worked out as straight pieces: take the mean of the place over a window in
    time. For straight pieces that is the place plus, at each corner, the change of speed times
    (h - |t - corner|)^2 / 4h: two squares a corner, no second evaluation, and the order and
    spacing of followers are kept (guidebook 5.33).
91. A page opened without `?still` or `?year` is a first visit: the years play from 1885 and the
    camera turns. Anything that measures or pictures the running page must stop the clock first
    (`benchView`), or it measures an empty field (guidebook 8.4). And an `async` helper started
    without `await` swallows its error: give it a `.catch` that sets `window.__error`, or the
    test waits its whole timeout for nothing.
92. **A closure keeps its whole function's variables, and a material's `onBeforeCompile` lives as
    long as the material.** `buildTrees` patched its materials in closures, and a list of every
    tree (objects, 4 MB) that another closure in the same function touched stayed on the heap for
    good. Empty such lists at the end (`far.length = 0`), or pass them as arguments. Found by
    dropping parts in the page and reading the heap after each (`Runtime.getHeapUsage`).
93. **Thousands of small meshes cost the heap, not the frame.** A mesh, its geometry and its
    attributes are some kilobytes of script objects: 9,000 cells' meshes made at the start were
    24 MB. Make them when first in range (`cells.js`), keep one typed array a kind with offsets,
    and group what always appears together (a cell's tree shapes) under one entry.
94. **Geometries that share attribute objects cannot be disposed one by one**: `dispose()`
    deletes the shared buffers, and the other geometries' vertex-array objects still point at
    them (three.js compares the attribute's identity, which has not changed).
95. **A phone warms up during a two-minute measurement** (the same frame: 83 ms, then 102; 138,
    then 275). Time the baseline again beside every variant, never once at the start.
96. **A function made inside a builder and kept (a cell's `make`, a mesh's `onAfterRender`) keeps
    all the builder's variables** (92 again, 13 December): the traffic's cells kept the routes'
    samples, the streets' cells the first geometry, 279 MB for 213. Make such functions at the
    module's level and hand them only what they need (`moverCell`, `cullFromNow`).
97. **A mesh whose arrays are freed on upload must be drawn once** (`freeAfterUpload`): cut into
    culled cells, the cells never in view keep their arrays. Draw each once, then cull.
98. **Run `ride_test.js` after any change to the phone's dock**: the ride menu sits on it and ran
    off a short phone's top after the year bar grew (6.32).
99. **Never cast a ray at a big mesh with three's own test** (it walks every triangle: 66 ms a
    ray at the buildings): give the mesh `quickRays` (guidebook 8.8). And a job "every 0.12 s"
    runs every frame on a slow phone: time its cost, not its rate.
100. **When a view is slow with the same triangles as a fast one, profile the script**: wrap
    the parts of `onFrame` with timers and step the page (8.8); the picture was not the cost.
101. **A phone halves its speed after about half a minute of full load** (the owner's iPhone:
    32 ms, then 105, the picture unchanged; 8.9). In a bench the later views are the slowed
    ones, whatever they show: compare a view only with itself at the same place in the run, or
    run it alone and cool (`?bench=4`, `?bench=foot`). Correction to 8.8 and 100: the on-foot
    views were not slower than the air's.
102. **Cells without copies**: put the pieces into the arrays cell by cell and give each cell a
    geometry of the same attributes with its own `drawRange` and sphere (the buildings, 8.9).
103. **List the scene's parts by triangles before choosing what to cull** (hide each child of
    the scene in turn, step, read `renderer.info`): the contact shadows were 740 thousand and a
    hidden twin of the cut's ground 270 thousand, neither on anyone's list.
104. **Several agents at once, each in its own worktree** (14 December, `docs/agents/README.md`):
    give each one area and one report file under `docs/agents/`, forbid the shared docs
    (guidebook, playbook, handoff, CLAUDE.md, tests/README: one hand folds the reports in), and
    expect the stamp to conflict in every merge: keep one side of `gatech/index.html`'s stamp
    lines and `version.txt`, then run `tools/stamp.py` again. Seven Playwright users on four
    cores take three times as long; an agent can run out of quota before its report: its
    worktree keeps the work, read the diff and finish it by hand.
106. **A far form without a second mesh**: put a cell's plain shapes first and its fine parts
    after them in the arrays, and draw the cell to `mid` when it is far (the buildings, 8.11).
    Count what the fine parts are before choosing: 58% of the buildings' triangles were parts
    nobody sees from 300 m.
107. **After its first row a phone's bench measures the phone, not the picture** (15 December,
    guidebook 8.12): views with a third fewer triangles took 2.5 times as long because they came
    later. Compare first rows between days; for anything else run `?bench=N` (one view, cool) or
    `?bench=soak`. And a thing drawn only by distance must still be drawn once, or its arrays are
    never given up (`splitMesh`'s `far` waits for `userData.seen`).
108. **A sphere round things along a line is near everywhere** (15 December, 8.13): the
    traffic's cells held kilometre-long routes, so "within 110 m of the cell" was true over the
    whole campus and the full models were always sent. For anything long and thin give `cell`
    a box. Check a range with `prof/who.js`-style counts (hide a scene child, count triangles),
    remembering that `app.step()` runs `updateCells` and puts `visible` back.
109. **Look at the screens, not only the tests** (22 December, guidebook 6.39): every test passed
    while a hint lay over the year bar's Play button on a phone. Walk a first visit in the
    browser as a phone, a picture a step, and read them. And when a camera rule keeps "the view
    one has", try it after a small building and then a large one.
105. **Wikimedia's API answers 429 to several agents at once, and `thumb.wikimedia.org` is not an
    allowed host**: card photographs do not load in the tests (not an error of the page), and
    work that needs many Commons files should be one agent's, slowly.

- **Today's walks stand in years no picture has.** A walk from OpenStreetMap is dated by the
  buildings near its ends (`nearYear`), so a walk across open ground appears with the oldest
  building beside it: the two diagonals on the lawn south of Tech Tower stood from the 1880s,
  and the map of 1908 has no walk there (guidebook 4.18.2). Date such walks from the pictures
  (`WALK_FROM`). Where one shape gave way to another at an unrecorded date (a plain crossing, a
  ring by 2000), show the old shape until the first picture that has the new one: a gap
  between them is a shape no picture has either.

- **Touch tests: one at a time, and step the page yourself.** With `?still=2` the loop stops after
  two frames: a flight's promise resolves only when the flight is stepped (`stepFly`), so a test
  that awaits `flyTo` hangs, silently, until it is killed (print each result as it comes). The
  picture's lift above a card eases in over frames (measure after `applyViewOffset(1)`), the
  names look again for what hides them six a frame (have them all look at once: `freshNames` in
  `touch_nav.js`), and a two-finger tap must end within 300 ms, which two browsers drawing at once
  break. Wait for the frame to be on the screen before a finger comes down (two
  `requestAnimationFrame`s): a software GPU draws a phone-sized frame in seconds, and a finger
  lifted meanwhile reaches the page as a long press (guidebook 6.26).

- **Look at a look change in the same views before and after.** For the cars, trees and lamps
  (guidebook 5.15) eight fixed views of 1950 and 2026 (a parked car, a street, a tree, a lamp by
  day, at dusk and at night, from above) rendered from a worktree at the last commit and from the
  working tree, side by side, found three faults the code did not show: chrome hubs as white
  discs, lamp pools culled from above, and a green band along the streets from the ground shader
  (all three in the guidebook's 10.2). A car's close-ups from its side, front and back found the
  fourth: a rounded body's bevel hid the lamps and grille.

- **A Yearbook review note is its caption, so write it as one.** `caption()` in `gen_yearbook.py`
  shows the note in place of the printed caption, without its brackets of working notes. But a
  note that says "caption" outside brackets is not shown at all, nor is the reviewer's
  description: the 1926 basketball team was shown as "From the Georgia Tech Alumnus, 1926"
  because its note said "with captions". A word like "rotated" after a comma is shown as it
  stands. Keep the working notes (sideways, the page, "reviewed again") in brackets. When a
  picture is printed sideways, turn it (`TURN`, guidebook 6.23.13) and read its printed caption
  then (6.23.13 found five captions that way).

- **A ballpark or a field (Russ Chandler, guidebook 4.22).** Lay every year's photograph of one
  rectangle side by side first: the changes (a diamond re-laid, a wall moved, a hall replaced) jump
  out, and each gets its first and last year from that grid. Measure on the survey by profiles of
  absolute heights across a stand, not on height above an interpolated ground (it is wrong under
  seats). Check every wall line fitted to the survey against the photograph's track (one took the
  seats' front for the wall). Heights after the survey's year: a shadow against a light tower's on
  the same photograph.

- **Anything that is not a building has had no check (guidebook 4.23, `docs/mapping-findings.md`).**
  The audit counts buildings only: fields, tracks, pools, car parks, plazas, stands, masts and
  trees were never held against a picture. Expect today's shape shown before its time, shapes from
  a formula, a source's class taken on trust (the survey's "trees" include masts and roof plant: 88
  of 160 looked at; OSM tagged a turf field as a track), and year rules in `ground.js` that no card
  mentions. Follow the findings' Part B and its checklist for each such thing.

- **A field on the model's ground, and masts the lidar missed (Mewborn Field, guidebook 4.23.2).**
  The elevation model can be older than the field (Mewborn's still slopes 3 m across it): compare
  it with the lidar's ground and level the field (`level` in `BALLPARKS`) or the paint is buried.
  Slender light poles get no lidar returns: take them from the lamp banks seen from above on the
  photographs, their heights from their shadows, with the sun's height from a mast of known height
  in the same photograph (Russ Chandler's). A low roof the lidar classed as vegetation has no
  height and is drawn two storeys tall: check the returns' classes inside small outlines.

- **`node --check file.js` passes a broken module.** A bad replace left `if typing(e) return;` in
  four files and the page died on load. Check modules with
  `node --input-type=module --check < file.js`, and load the page once after any scripted edit.
- **Live mode in the headless browser runs at about 0.3 fps** (SwiftShader): Playwright's real
  clicks time out waiting for a stable element. Use `?still=2` with `app.step()`, or
  `page.evaluate(() => el.click())`.
- **back.js steps the history back when a layer closes**, and that restores the address of the
  entry below: a `replaceState` made at the moment of closing is lost. Do it after (350 ms), or
  from the frame loop (`keepAddress`).
- **In street view the year bar is at the top of a phone's screen**: anything placed "above the
  year bar" must check where the bar is (the tour menu went off the screen).

- **A new module needs no list**: `stamp.py` finds what `main.js` imports and preloads it. A
  module loaded with `import()` is left out on purpose; a `modulepreload` whose address differs
  from the import map's by one character is fetched twice (check with a request count).
- **A stale test is not a regression**: before blaming a change, run the test on the commit before
  it (`git worktree add <dir> <commit>`, the tests serve their own tree). `gallery_test.js` had
  failed since the short card of 4 December.

110. **A blocked source may be served elsewhere by the same office** (22 December, guidebook 4.29): the
    assessor's site refuses, but the county's street base map carries its year built. List the fields of
    every layer a server has, not the layers' names; and take only the fields needed (some have owners).
111. **"Year built" is a parcel's year**: it can be a rebuilding's, a predecessor's or a round guess. Check
    it against buildings dated otherwise, let maps and photographs overrule it, and look at pairs of
    photographs (the year before, the year after) on one sheet: a hundred pairs take one look.
112. **A dated point falls on whatever stands there today**: the city's survey of 2005 gave a 1948 date
    to flats of 2015. Compare a survey's date with the outline's first photograph.
113. **A parcel's year is only as good as its photograph.** One in eight of the parcel rule's years was
    wrong when looked at: the parcel keeps an old building's year after it is pulled down, or a complex
    finished in 2001 has blocks that stood in 2000. Sheets of before/after crops, 60 to 90 a picture,
    make looking at all of them a matter of minutes. An outline may also be true only from its last phase
    (the World Congress Center): look before giving a building of phases its first year.
114. **A story has to be checked by someone who did not write it** (guidebook 6.41). Of 233 stories written
    by five agents, each with its quotation, the checkers, who read the page before and after it, dropped 31
    and corrected 109. The quotations were real; what was wrong was what the text made of them: a year of the source given
    as the event's, two events run together, "stood here" for "near here", a memoir's claim told as fact, a
    building chosen because the source named none.
115. **Few words.** The owner stopped a panel of 148 stories: "Do not clutter the app with text and slop".
    Write the short version first (220 characters), and ask whether a visitor would retell it.
116. **A source that seems sure can still be wrong about one thing**: Brittain's own chronology contradicts his own
    chapters (Knowles, the east stand); a leasing guide's years fail on a neighbour; Wikipedia's stadium article has
    Morehouse born in the wrong church. Take a year from the source closest to the building, and test a list
    against buildings already dated before using any of it.
117. **OpenStreetMap's `start_date` can be the start of the works** (State Farm Arena 1997 for 1999) or a wrong
    year (Woodruff 1965 for 1968), and it goes before `wiki.json`: where the two differ, look.
118. **A search hit is a lead.** archive.org's snippets join two stories; a "Tech dormitory" contract was for a hospital ward.
119. **Read photographs twice, the second time blind and with decoys** (guidebook 4.29.7). It costs one agent five minutes
    and shows at once whether a question can be answered by eye at all (first photograph: 274 of 285 the same).
120. **A map fitted on a street grid can sit one block off and report a fine error** (guidebook 4.29.9). Compare it with
    its neighbours and with three buildings known to stand on it, before anyone reads anything on it.
121. **Test one source with another before using either**: the archives' years found the misplaced sheets of 1949, and the
    sheets of 1949 found three of the archives' years to be of an earlier building (4.29.8).
122. **In a half-float picture nothing clips a bad pixel** (guidebook 5.35): an alpha or colour sampled outside a thin
     triangle becomes a flare. Read the buffer back and look for values below nothing or far above their neighbours.
123. **`DoubleSide` hides wrong winding** until something reads the normal: the streets had been unlit since the start.
124. **Look at a borrowed model's reduced shapes close up** before using them nearer than their maker did (5.36).
125. **A painted thing and the solid one it stands for need one rule** (5.37): the crowd's seats, dress and hats come from the
     same hash and table in the shader and in the script, or people change clothes as one walks up.
126. **Something laid on the ground may lie under the walks** (5.38): draw it nearer the eye, not higher.
127. **Take a pixel's size (`fwidth`) from what runs on, not from what starts again** (5.39): at each bay's edge it leapt and
     drew a hair line down every wall.
128. **A relief needs a mask as much as a colour does** (5.39): brick courses showed on the glass, the blinds and the doors.
129. **Commons: walk the building categories, then search by place** (`list=geosearch`): full-text search with `filetype:` finds nothing, and
     pictures in no category (the recreation center, the 1996 pool) turned up by place or by a plain name.
130. **`laspy` wants a newer Python than macOS's**: a venv of python3.12 with `laspy[lazrs] shapely scipy matplotlib` runs `gen_roofs.py`.
131. **A long job prints nothing if its output is buffered** (`python -u`), and one slow building hides the rest: one process a building, each with a time limit.
132. **A fitted roof can lack a wall under its edge**: the facade raises the wall itself (`'#'` in `facades.js`), but a wall standing free means a bad fit: drop it.
133. **A good misfit does not prove a whole roof**: `gen_roofs.py` cut a gable's overhang along the wall's whole line, which took the roof off every wing beyond it (Center Street from 3 December, Maulding and
    Eighth Street from 30 December), and only measured the returns it still covered, 1 dm of misfit. Check that the faces cover the outline (`[faces: (1.0, ...)]`), and look at every fitted roof from the air.
134. **A height off a sliver triangle is metres out** once corners are rounded to a decimetre: take a face's plane from its largest triangle (`skelAt`).
135. **An outline can take in the ground under another building** (the dining hall under North Avenue Apartments): the survey's zones then draw the upper roof twice. Set `lid` in the history table.
136. **A roof colour under about 0x3d is a shadow**, not a roof (`sunlit` in `catalog.js`; some 250 of 6,759 readings).
137. **Compare new with published, same cameras, side by side, before every commit.** A strip I meant for one building took windows off the whole campus: 0 stood for "no value", and 0 is a real height.
138. **The survey sees tree tops as roofs and misses roofs under trees**: re-read a roof only where the returns cover 85% of it, and look at any small level that stands far above the rest.
139. **Never name a level by its number**: reading the levels again renumbers them (Love lost its brick). Name it by where it stands (`parts: [{ box }]`).
140. **Finer ground shows what was laid on the coarse one**: walks, paving and terraces must be asked for the height drawn (`drawnAt`), or grass comes through.
141. **A better score can look worse**: thin ledges matched the returns and were wrong. Look at the roofs after measuring them.
142. **A data set's name is not its date.** Read the time stamps: the "2018" survey was flown on 22 April 2019 (guidebook 4.31.1).
143. **One outline can hold two buildings of different years** (the Student Center): compare today's outline with a photograph from before each rebuilding.
144. **Look at a contact sheet before believing an automatic year**: one building a row, one photograph a column, its outline over each. 83 buildings took ten minutes.
145. **Lay the model over the map both ways**: what the map has and the model lacks, and what the model has and the map lacks. The second list found 30 stretches of street 25 to 90 years too early.
146. **Read a street's end over its whole length, by eye.** Thirty metres at a time, lettering and crossings turn one street into five years.

## 9. Outstanding work, and which model it suits

"Fable high" = the frontier model at high effort: judgement on evidence, new mechanisms in the
renderer, anything where a wrong reading silently breaks the rules. "Opus/Sonnet" = a strong
general model following this playbook with a named input and a named output. "Sonnet/Haiku" =
mechanical, checkable work. Every task is picked up through sections 2–6 above; the handoff
(`docs/handoff.md`) and the precinct `differences.md` files hold the detail.

**Fable high (evidence judgement, renderer mechanisms)**
- (done 3 December, guidebook 4.17) Dated parts for map buildings: `stages` in `catalog.js`;
  the Coon Building's units by year, Hinman as two buildings until 1951. Other candidates as
  they turn up on the sheets (a wing absent from an early map): data only now, Opus or Sonnet.
- (done 3 December, guidebook 4.18) Old paving that no longer exists: `OLD_GROUND` and old
  streets with a first year; the Hill's big car park of 1949, the road across today's Tech
  Green, Cherry Street north of Fourth, Plum Street's end. Left, data only (Opus or Sonnet,
  one sheet at a time): the smaller car parks and drives of 1949, the lawn's walks, the
  other precincts. (The lawn south of Tech Tower done 4 December at the owner's request,
  guidebook 4.18.2: `WALK_FROM`, today's walks dated by the pictures. Left, Fable: register the
  1908 map and the 1915 drawing; when the ring at the crossing was made; the other lawns.)
  (The Hill's smaller paving of 1949 read twice 4 December, Opus task 3, guidebook 4.18.1: one
  walk agreed and is drawn; the rest read differently and left, both readings in the Hill's
  `differences.md`. Left: Fourth Street's 1949 kerbs, after a check of the registration north of
  z ≈ −275, and a third reading where the two disagree; the other precincts.)
- (done 4 December, at the owner's request, guidebook 5.15) Cars, lamps and trees close up: a
  car's parts as surfaces (paint, chrome, alloy, glass, lamps, rubber), the 1920s–40s and
  1950s–70s cars remodelled, the lamps' glow and pools of light at dusk, the leaf atlas (4.11.1),
  darker bark, limbs that bend, the green band along the streets; each year draws only its own
  era's cars and lamp posts (`onYear`). Left, Fable: traffic's head
  lamps at night, lamp light on walls, finer crowns near the camera (`docs/handoff.md`).
  (9 December, guidebook 5.16: traffic in lanes, by year and hour, head lamps; the lidar ground's
  10 cm steps smoothed. The rest of Fable's list is in `docs/improvement-survey.md`.)
- (done 3 December, guidebook 4.16) Pitched roofs the photographs show where lidar/OSM give
  flat: fifteen buildings fitted to the lidar survey (`gen_roofs.py`, `pitched.json`); a table
  `roof` does not override the lidar, a measured roof replaces it, and the fraternity houses
  are untouched. Left (`evidence/roofs/README.md`): the Alumni House (done 8 December, 4.16.5; outline 3 m off the
  survey; its loggia), Harris's main range, Old CE's main block, Guggenheim's west strip,
  Cloudman's pavilion, Lyman's south pediment (a cross gable: needs the roof model extended).
  (8 December, guidebook 4.16.2: done for Harris's main range, parts of Old CE and Lyman's
  pediment by measuring the roof plane by plane, `fit: 'planes'`.)
  (Tech Tower, 4 December, guidebook 4.16.1, at the owner's request) Roofs fitted (`skip`,
  `fit: 'profile'`), the tower measured on the survey, the ring bug fixed. Left, Fable: cross
  gables in the roof model (Tech Tower's pavilions and middle roof, Lyman's pediment; done
  8 December, 4.16.2); the tower's dormers and turrets (done 8 December, 4.16.3).
- (sheet 57 done 3 December, guidebook 4.19) Registering Sanborn sheet 57 and the West
  Hemphill sheets: sheet 57 fitted on the lines of three surviving streets, 96 buildings and
  five streets in the model, the streets' ends and Tech Parkway's start from the USGS maps.
  Left, Fable high (`evidence/west-hemphill/rectified/differences.md`): a second fit for sheet
  58's west third (7 m out; needs numbers that survive a moved outline); the 1949 photograph
  fitted on this ground, then the houses it shows gone and Greybar's west addition as a dated
  part. Sheets 65, 66, 73, 74 (fetched 3 December, not fitted: each keeps at most a corner of
  one surviving street; `evidence/west-hemphill/rectified/README.md`): fit them together on the
  USGS 1954 grid or on the 1949 mosaic registered first: Fable.
- (street dating by the USGS maps done 3 December, guidebook 4.20) `gen_streets.py`: 56
  stretches on no edition and four first drawn in 1983 are dated, Ferst Drive's corners by
  eye, the West Campus rule removed. Left, Fable high: the streets of the map of 1954 in the
  years before it (register the Sanborn key maps of 1886–1911: plan 6.1); the lost grid
  inside Ferst Drive's loop (sheets 65, 66, 73, 74). Left, Opus or Sonnet: (done 3 December: the 80
  runs where 1954 reads empty, 22 dated and 6 on none, guidebook 4.20) the single pieces and the
  faintly drawn ones if wanted; (done 4 December, guidebook 4.20.1: 58 dated on the county's
  photographs of 2000-2022, second reading for the 33 that moved over a decade) the county
  photograph as first source for the 64 stretches on no edition. Left, Opus: the seven the two
  readings saw differently (a third look, or a photograph of the 1990s).
- (the audit begun 3 December, guidebook 4.21) `evidenceOf`, `gen_audit.py`, the report; the
  unnamed USGS shapes looked at. Left, Fable high: act on `CHECKED` in `gen_audit.py` (Neely on
  the wrong building, five 1983 shapes ending decades early, the church duplicates); the switch
  "only what a source of this year shows". (`gen_aerial.py` re-run on unsquashed tiles the
  same day, pitfall 37.) (Done 4 December, Opus task 8, guidebook 4.21.1: `MAP_AUDIT`, the
  church duplicates dropped, `t18` without the cross's staff, `t20` split, `t23`–`t25` ended on
  the photographs. Left: Neely, Opus task 9; the outlines of `t20`, `t23`, `t25`, which fit
  their roofs badly.) (Neely done 4 December, Opus task 9, guidebook 4.21.2: the dome is Neely,
  the block ends in 2012–15, the shape at −345, −661 is the Electronics Research Building. Left,
  Opus task 10: the shapes first drawn in 1983 that the campus map of 1972 already has.)
- (done 7 December, guidebook 4.21.3, 4.24, 6.30) Fable's smaller renderer items: no rooftop
  plant on domes and a dome rise of its own (`domeRise`; Neely, the air dome of 2000); a gable
  across an outline's shorter side (`ridge: 'across'`); a record and a card for things on the
  ground (`grounds.js`, the audit's new section); the lift above a phone's short card
  (`ui.bottomLift()`). Left: Neely's height (a known height in the 2006 photograph's own frame);
  Kappa Sigma's floor of 1993–94 (no picture of the house
  before it).
- (done 7 December, guidebook 4.25) The switch "only what a source of this year shows": the
  menu's box, `?source=1`. Left, Opus (found by it): years for West Campus's walks and car parks,
  which take a schematic house's year (`nearYear`) and show in 1950 once the houses are hidden.
- New precincts from scratch: Peters Park and the open ground, north of Third Street, West
  Campus.
- Photofit of the 1934–36 oblique to carry the 1949 houses back to 1936.
- Level 2 facade features (porticos, towers, loggias, bay windows) if wanted.

**Opus or Sonnet (this playbook, one group at a time)**
- (looked at 3 December, `evidence/facades/group-c.md`: no record possible from the local
  pictures) Facade records for the modern group need a band-of-glass `fac` and per-edge records
  first (renderer: Fable); the three unmeasured old ones (Knowles, D. M. Smith, Hall) if a
  better photograph turns up.
- Second readings: the library's front is the west one (done; left out of the model for its two
  storeys of 1955); Towers Hall's wall and Tech Tower's attic row still need a second picture
  (fetch Wikimedia's at a quiet hour: it answered 429).
- The Grant Field open items in `docs/accuracy-plan.md` section 9 that are tracing work. (Done 4
  December, Opus task 5, guidebook 4.14.5: the pool-side shape is paving, Fowler Street's group
  lost its shadow, Knowles kept. Left: what stands south of the Fowler Street range; the walled
  yard; the rings east of the gymnasium.)
- (done 3 December, inside the registered mosaics) Ends for the Sanborn buildings shown through
  1911/1954 where the 1949 aerial covers them (`SB_GONE`, and `SB_SEEN` for those still
  standing; guidebook 4.14.2). Left: 360 shown to 1954 outside the registered mosaics, which
  first need more of sheets 41 and 42 registered (a registration task: Fable).
- The low-confidence 1949 houses: re-read on the enlargement, keep or drop, say why. (Done 4
  December, Opus task 2, guidebook 4.14.3: seven kept on two readings, one dropped, the rest
  written down in `evidence/east-dorms/rectified/differences.md`. Left: the houses south of
  North Avenue (sheet 49 re-registered 8 December, guidebook 4.14.7; eight of its houses seen on
  the photograph; the 1949 houses that are on no map still to draw: Fable); the buildings square to Fourth
  Street at the north end of the Brittain Drive block; heights from the shadows. The sixteen
  already in the model: twelve corrected on a second reading the same day, guidebook 4.14.4;
  the edges the readings disagree on are written down.)
- (done 4 December, at the owner's request) The phone's way back to the map and the Yearbook as
  a photo library (guidebook 6.26, 6.27; the lift above a short card for Fable, in the handoff).
- (done 4 December, at the owner's request) The Yearbook's empty years from 1988: the search of
  Wikimedia Commons (guidebook 6.23.11, `yearbook/findings/search-1987-2003.md`) found only 1996;
  thirteen added. Left, for the owner: permission from the Archives for 1978-2003 (6.23.10).
- The list to work down, in order: `docs/opus-tasks.md` (4 December; tasks 8–9, the audit's
  `CHECKED` and Neely, moved there from Fable's list for Opus 5.5 at max effort; both done 4
  December; task 10, the 1983 shapes on the campus map of 1972, added that day).
- (done 3 December) The Greek houses from the Blue Prints' text (guidebook 4.9h); left: Sigma Chi's
  USGS start against the 1972 map, Kappa Sigma's added floor, `du72` after 1976, `ka72` before 1972.
  (Sigma Chi done 4 December, Opus task 1, guidebook 4.7.10b: today's house from 2000, the house of
  1952 as `LOST72` `sigmachi`.)
- (done 3 December) The Fact Book disagreements (`tools/data/factbook_report.md`, Reading
  column; the Recreation Center staged from the county's photographs, guidebook 4.17).

**Sonnet or Haiku (mechanical, with a checklist)**
- (done 4 December, Opus task 6, guidebook 6.23.12) Yearbook caption and rights corrections in `evidence/grant-field/observations-repo.md` and
  `tools/data/yearbook_report.md` (the Lyman Hall picture captioned Carnegie, the Rose Bowl
  drawing, the 1974 copyright notice), through `gen_yearbook.py`'s review files. Left: look at
  1933–1955 by eye for a notice printed over a picture (checked by text only). (The table of
  quarter turns for the sideways cut-outs of 1922–1927 is done: `TURN`, guidebook 6.23.13.)
- (done 3 December) Fixing `tests/yearbook_lb_test.js` (now opens the viewer from the Story
  view's full-screen button) and `tests/streets_test.js` (it asked for a view that never existed;
  desktop now names the shell's default view, the phone West Campus).
- (done 3 December) The facade enlargements live in `tools/.evidence-cache/facades/`.
- Looking at the Commons files not yet seen (guidebook 4.9g.1: the "not yet looked at" lines of
  `tools/data/commons_report.md`), a batch at a time, into `commons_reviewed.txt` /
  `commons_reject.txt`; then the Openverse run (`OV_OFFLINE=1`, its 23 changed rows).
- Keeping the changelog (guidebook 11.2), `handoff.md` and this file in step after each commit.

Never give a smaller model: anything that writes a year or a shape without a named sheet or
photograph behind it; shader changes; anything touching `nearYear`, `STREET_FROM` or the Sanborn
ending rules without the tests.

**A building's strip of nine flights** (guidebook 4.36): crop the same square from every county year and lay them side by side. A rebuilt house on the same lot shows at once; a yearbook, a tax year or one photograph hides it.
147. **A map with every building beats three without.** The maps of 1954 and 1968 leave houses out; one sheet of an urban-renewal survey dated 385 houses, 24 streets and the wrong half of a warehouse in one go. Look for such a sheet before reasoning about absence.
148. **Lay the photograph under the model of its own day, a tile at a time, and read the differences by eye.** Three lists come out: there and not in the model, in the model and not there, there but moved. Keep them as data with the generator
beside them, so that a later correction is one line.
149. **Hold the highest memory, not the heap after the load.** `tests/gpu/memory.cjs` before any commit that adds data or geometry; a phone closed the page while the heap test passed (guidebook 8.21).
150. **A `flat` varying with parts drawn from one shared index array costs a copy of the array for each part in Safari's engine**, unless the first corner is the provoking one (8.21).
151. **A new lost building that overlaps a record usually shows the record's year is wrong.** Lay five flights side by side before choosing (guidebook 4.41).
152. **An older hand-entered year in `catalog.js` or `history.js` wins over a new reading.** After adding readings, list those the catalogue does not show (guidebook 4.42).
153. **An entry that adds one field can hide a whole entry.** `histOf0` takes the first table that knows an id; a line for the glass alone took away the Westin's year (guidebook 4.43). After adding an entry, compare the record before and after.
154. **`year_overlay.county(year, x0, z0, ...)` takes the corner**, not the middle.
155. **An outline read as "another building" may be the same one before its wing.** Look at it before moving its year.
156. **After a building's end, look at what stands there now**: a rebuilt lot needs its new building, or it shows empty.
157. **Read the picture, not only the outlines.** Checking what the map has never finds what it lacks: go over the ground tile by tile with every outline drawn on it (guidebook 4.44).
158. **Take candidates out against every record, hidden ones and parts too**, and those pulled down later: a sheet without them calls a known building missing (the Baptist Collegiate Ministry).
159. **A colour taken from one photograph has that hour's shadow in it.** Compare several flights before believing navy or black (guidebook 4.44).
160. **A record that ends and one that begins on the same outline may be one building.** After adding old buildings, compare every pair that shares half its ground on photographs of both times (guidebook 4.46).
161. **"Last seen" is only as good as the next photograph.** Look on it before writing the last year: a quarter of the houses seen in 1988 stood in 2000 too.
162. **A catalogue tool that copies the whole map for every trial dies with the number of outlines.** Look up the outline's own pixels, and prove the answer is the same on random input.
163. **Heap figures belong to a browser version.** Measure the published version in the same browser before blaming the change (1 January 2027: 228.9 MB there for what another Chromium called 219.8).
164. **A test that dies with `reading 'byteLength'` of null has lost its graphics context**: arrays are given up once on the card, and the software driver of Chromium 138 on this Mac drops the context. Run the script on the real card: `node -r ./tests/gpu/real.js tests/tour_test.js main tour`. (A visitor's device that loses its context gets the same dead page: nothing handles it yet.)
166. **A browser can take the graphics card away.** The page then loads itself again (`shared/app/lost.js`, guidebook 8.23), so a test that suddenly finds a fresh page has probably lost its context.
165. **A record with a rule's label keeps the rule's words.** When a reading gives it a year, clear `nbhd` and `seenOwn` too, and read a few cards after every data change.
160. **A wing added to a building drawn in stages must not count as its part** (`lacked`): the Campus Recreation Center lost its stage of 1996.
