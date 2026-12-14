# The Ramblin' Wreck's model, redone from photographs (14 December 2026)

## What was asked

The owner: "improve the accuracy of the wreck. Bumpers look weird and GT logo on the back." Make
the hand-built model in `gatech/js/wreck.js` match photographs of the real car, above all the
bumpers and the back; change only the model (another agent has the menu and the ride).

## What I changed

- `gatech/js/wreck.js`, inside `wreckModel()` and its helpers only (plus one line of the card's
  facts, "Modelled from", and the header comment). `roundPath`, the `Wreck` class's driving,
  picking and riding are untouched.
- `evidence/ramblin-wreck/`: five more photographs and a README that says, file by file, what the
  model takes from each.
- `gatech/index.html`, `gatech/version.txt`: `tools/stamp.py gatech` (these two will conflict with
  every other agent's stamp: stamp again after the merge).
- `docs/agents/wreck-model/before.jpg`, `after.jpg`: the model from six sides, before and after.

The idea, part by part, and the photograph that shows each:

| Part | Before | Now | Shown by |
|---|---|---|---|
| Front bumper | two thin bars 9 cm apart, 1.78 m wide, floating 26 cm ahead of the tyres at 0.50 and 0.59 m | two flat bars 44 mm tall with a 20 mm gap (0.438 and 0.502 m up), 1.50 m wide (the tyres' outer faces), 10 cm ahead of the tyres, ends bent a little back; an upright oval clamp with Ford blue near each end, a round one in the middle; flat arms to the frame's horns | `ramblinwreck-2006.jpg`, `front-2009.jpg` |
| Pennant staffs | 16 cm ahead of where the bumper really is, 0.86 m out | at the bumper's ends (0.73 m out) | `front-2009.jpg` |
| Rear bumpers | two flat boxes each side, 9 cm apart | a short pair of the same bars each side of the spare, outer ends bent round the wing, a clamp, an arm | `rear-2005.jpg`, `rear-2008.jpg`, Flickr 3975012518 |
| The back: lid | an upright gold box, nothing on it | the rumble seat's lid open and leaning back, narrower at its top, a handle, **the white GT on its outside** | `rear-2005.jpg` |
| The back: spare | a plain white disc | a fifth gold wire wheel, its tyre under a white cover, Ford's blue oval at the top, leaning, on a bracket | `rear-2005.jpg` |
| Tail lamps, plate | one red dot on the left | a lamp on a bright stalk from each wing; under the left one the black plate "GEORGIA 563 HISTORICAL VEHICLE" | `rear-2005.jpg`, `rear-2008.jpg`, `tag-2006.jpg` |
| Where things are along the car | radiator 19 cm ahead of the front axle, door 20-27 cm too far forward, tail 17 cm too long | body parts are written as before and moved to the measured places by one piecewise map (`KNOT`: tail's end, top's back, the door's two cuts, bonnet's back, shell's front) | `side-2008.jpg`, registered on the two hubs (2.629 m) |
| Wings | thin sheets on a 0.47 m circle, the front one wrapped down before the tyre to below the hub | the measured top lines (`FW`, `RW`: the back wing's crown 8 cm higher than the front's), each with its outer edge turned down (8.5 and 12 cm: the broad white of the side view); the front wing ends above the tyre | `side-2008.jpg` |
| Running board, apron | 1.5 m, centred | 1.1 m, from the front wing's foot (x 0.24) to the back wing's (x -0.86) | `side-2008.jpg` |
| Top's quarter | gold | white, as the rest of the soft top | `side-2008.jpg`, `ramblinwreck-2006.jpg` |
| GT on the doors | drawn with a serif font (differs by phone), 0.50 m, 23 cm too far forward | drawn as shapes (the T's bar run into the G), 0.52 m wide, in the door's middle | `side-2008.jpg` |
| Small | belt moulding floated off the scuttle; a black shelf stood above the tail | moulding from the screen back only; the rumble opening's dark floor follows the tail, the seat cushion shows | (tidying, no new shape) |

Triangles (all meshes of the car, wheels and pennants included, counted in the harness):
**16,074 before, 18,598 after** (+2,524: the wire spare about 900, the wings' turned edges about
500, bumpers, clamps, lamps the rest). One more material (Ford blue) and two more small canvases
(the plate; the GT is now one shared material instead of two). The guidebook's "6,490 triangles"
(5.25) does not match what I count for the old model.

## Successes

- Before/after against the photographs, in a harness that renders only `wreckModel()` (a page
  with the vendored three.js; front, rear, side, both three-quarters, two close views): looked at
  every sheet. Side: door, bonnet, top and wings now sit where `side-2008.jpg` has them. Rear
  three-quarter against `rear-2005.jpg`: lid with GT, covered wire spare, the two short bumpers,
  lamps and plate all read as in the photograph. Front three-quarter against `front-2009.jpg`:
  the bumper is at the tyres, its bars close together, clamps and staffs in place.
- In the real page (`?still=2&year=2026`, camera put behind and before the car): desktop 1280x800
  and phone 390x844 screenshots looked at; the car draws, lit and shadowed, nothing of the UI
  covered or changed.
- `tests/buzz_test.js`: runs through (drop into street view, click-walk, Esc back to orbit), "no
  errors".
- `tests/ride_test.js`: 16 of 16 PASS, "no errors" (the rides offered, the ride on the Wreck, the
  pickup, the year on the way, Get out).

## Failures and things not done

- **One state only.** The photographs show two backs: 2005 (white tyre cover, GT on the lid) and
  2008-12 (bare tyre with a wooden shield of the 1952 Yellow Jacket, no GT on the lid, a small GT
  on each back wing). I drew 2005, because the rest of the model is the car of the 2006
  photograph and because it is the state with a GT on the back. Nothing here shows the car's back
  after 2012, so "today" is not established.
- I could not tell what the owner meant by "GT logo on the back": the old model had none there. I
  read it as "it is missing", found it in the 2005 photograph and drew it.
- Not changed, though the photographs differ: the door's GT has a thin dark inline in 2008 (plain
  white drawn); the visor over the screen is gold on the car (white drawn, part of the top's
  loft); the front plate changes every year (the "1930" plate kept); heights of bonnet, belt and
  roof were not re-measured (the side view is taken from standing height, so only positions along
  the car were taken from it); which pennant is on which side varies between photographs (2006
  and 2009: "To Hell With Georgia" on the car's right; the model has it on the left, unchanged).
- The pennant staffs moved 13 cm inward and 16 cm back with the bumper; if the other agent's ride
  view was framed against them, look again.
- Wikimedia's API answered "too many requests" for most calls (several agents on one address):
  the category page and file pages were read as HTML instead; `thumb.wikimedia.org` is refused by
  the proxy (not worked around); five category files were never fetched (429): Clough and
  Peterson at the CULC groundbreaking, Dean Floyd Field, Ramblinwreckorna, Ramblinwreckflags, the
  2007 Clemson one came through.
- `tests/perf_phone.js` not run (one car, +2,500 triangles, two small canvases): the heap line in
  CLAUDE.md is not re-measured.
- `tour_test.js`, `phone_ui.js`, `touch_nav.js` not run: no UI, tap or layer code was touched.

## Sources

- Commons, File:Ramblinwreck.jpg, Excaliburhorn, public domain (already in the repository).
- Commons, https://commons.wikimedia.org/wiki/File:WramblinWreck.jpg, Disavian, CC BY-SA 2.0.
- Commons, https://commons.wikimedia.org/wiki/File:RamblinWrecktag.jpg, Excaliburhorn, public domain.
- Commons, File:Fixed Ramblin' Wreck.jpg, Max Shirley, CC BY-SA 2.0 (looked at, not stored).
- Commons, File:Buzz riding on the back of the Ramblin' Wreck.jpg, Mistercontributer, CC BY-SA 3.0 (looked at).
- Flickr, https://www.flickr.com/photos/46123869@N00/67657444, WarEagleD50, CC BY-NC-ND 2.0 (stored unaltered).
- Flickr, https://www.flickr.com/photos/66636832@N00/2562747171, disavian, CC BY-SA 2.0.
- Flickr, https://www.flickr.com/photos/30806435@N04/3885459184, hectorir, CC BY 2.0.
- Flickr, https://www.flickr.com/photos/43090877@N03/3975012518, Redheaddude, CC BY-ND 2.0 (looked at, not stored).
- Flickr, https://www.flickr.com/photos/85879122@N00/4022511612, fermicat, CC BY-NC-SA 2.0 (looked at, not stored).
- Found through api.openverse.org (search "ramblin wreck"); files from live.staticflickr.com and upload.wikimedia.org.
- Wikipedia, "Ramblin' Wreck" (https://en.wikipedia.org/wiki/Ramblin%27_Wreck): the spare is behind the
  rumble seat; Georgia Historical Vehicle 563; the hotel's shell, the Alumni roadster and the Savoy
  museum's car are copies (so their photographs were not used).

## Text for the guidebook

### 5.25.1 The Wreck redone from six photographs (14 December 2026)

The owner found the bumpers odd and missed the GT on the back. The model was held against
photographs from each side (`evidence/ramblin-wreck/README.md` lists them and what each gives).

- **Along the car**: body parts are still written at the places of the first model; `put()` moves
  each to where `side-2008.jpg` has it through `KNOT` (pairs of written x and measured x: the
  tail's end, the top's back, the door's cuts, the bonnet's back, the radiator shell's front;
  the photograph registered on the two hubs, 2.629 m). `wx(x)` gives the place of anything not
  merged (grille, plate, the door's GT). A part put with a third argument (`fixed`) is written
  where it is: wings, boards, bumpers, spare, chassis.
- **Wings**: `FW`, `RW` are the top lines from the side view (splines); `skirt()` turns the
  outer edge down (never below the running board).
- **Bumpers**: `flat()` is a bar along a line in plan. Front: two bars 44 mm tall, 20 mm apart,
  at 0.438 and 0.502 m, 1.50 m wide, 10 cm before the tyres (`FB`), clamps and arms. Behind
  (`RB`): a short pair each side of the spare, ends bent round the wings.
- **The back** is the car of 2005 (`rear-2005.jpg`): lid open with the white GT, wire spare under
  a white cover with Ford's oval, two tail lamps on stalks, plate 563. From 2008 the photographs
  show a bare spare with the Yellow Jacket shield and no GT on the lid: not drawn (one state).
- **The GT** is drawn as shapes on a canvas (an arc and five rectangles), not with a font: the
  same on every phone. One material for the doors and the lid.
- 18,598 triangles (16,074 before). To look at the model alone: a page that imports
  `wreckModel` with `buildings.js` mapped to a stub in the import map renders in seconds, where
  the whole site takes minutes (the harness is not in the repository; worth adding to `tests/`).
- Pitfall: a Commons category holds copies of the Wreck (the hotel's shell, the Alumni
  Association's roadster, the Savoy museum's car, which carries a GT board on a rack). Read the
  file page before using one. Flickr through Openverse had the only clear views from behind.

## Open questions for the owner

1. Which back do you want: 2005 (drawn: GT on the lid, white tyre cover) or 2008-12 (shield with
   the Yellow Jacket on a bare spare, no GT on the lid)? Or the lid shut?
2. If "GT logo on the back" meant something else than its absence, say what.
3. Commons has the car in 1969 (File:Ga Tech Homecoming 1969-1.jpg: yellow body, white wings and
   top, a black GTA shield on the door, blackwall tyres). That is a source for the paint of
   1961-73, which the card says is not recorded: the Wreck could be shown from 1961 in two liveries.
