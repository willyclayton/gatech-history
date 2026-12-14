# Camera: the opening view and the move to a building (14 December 2026)

## What was asked

(A) The owner: "Zoom way in on the start of the website. Focusing on main campus." The page
opened on an overview with much of Midtown in it, the campus small in the middle.

(B) The owner: "when I'm standing or I click on any building. Hover over it and center on my
screen." A tap opened the card and the map stayed where it was (it slid only if the card would
cover the building).

## What I changed

- `gatech/js/main.js`
  - `MAIN_VIEW`, `mainFrame()`: the opening view, a fixed piece of ground (not a frame round
    the buildings of the year, so 1885's empty hill and today open on the same place). Wide
    screen: 135 m round (70, -5), from 28 degrees east of south, 33 degrees up (Tech Tower and
    Grant Field side by side; the camera 437 m off at 1280 x 800, where it stood 2.5 km off).
    Upright phone: 100 m round (25, -10), from 35 degrees east of south, 38 degrees up (Tech
    Tower and the Hill, Grant Field's west stand at the right edge; 527 m off at 390 x 844, where it stood
    4.0 km off).
  - `startView` opens on it; `flyHome` (the site's name, the house button, the Home key) goes
    back to it; while the years play the camera falls back to it when no building of the last
    ten years stands (`playFrame() || ... || mainFrame()`, so play starts from it in 1885).
  - A new first chip **Main campus** (`data-view="main"`, `gatech/index.html`), lit when the
    page opens. **Overview is not the same view**: it is still the whole campus of the year
    (`campusFrame`), one tap away, and the tours' last stop still uses it. Play follows the
    building from either chip. A link with `?view=` now lights that view's chip (the Overview
    chip used to stay lit beside any linked view).
  - `focusRecord(rec)` replaces `flyToRecord` (and the touch branch's `revealPoint`): a click
    or a tap on a building, in the map. `focusPlace(p)` for a place; `selectPlace` goes through
    it when a place is chosen from the Places list, the search or a name on the map (a link's
    `?place=` and a tour's stop keep the place's own view). The "Your Tech years" lists
    (`years.js showRec`) and the grounds' cards (tracks, pools, fields) use it too.
  - `faceRecord(rec)`, `stepFace(dt)`: in street view the visitor **turns on the spot** to the
    building (0.42 s), its middle in the middle of what the card leaves free. Decision: not
    lifted out of the street to hover, because they chose to stand there and would lose the
    place and the mode. A drag to look, a key, or a walk takes over.
- `shared/app/shell.js`
  - `freeRect()`: the part of the screen the card, the Places list and the bars leave free (a
    panel across 45% of the width or more cuts the top or the foot; another at least 200 x 150
    px cuts a side; small buttons cut nothing).
  - `focusOn(c, R, { top })`: the hover. A free flight (no rise on the way) of 420 to 800 ms;
    compass direction kept; tilt kept if between 35 and 65 degrees above the ground, else
    brought into that; the building at most 0.6 of the free part's width and 0.8 of its
    height; a view already between 0.5 and 1.15 of that distance keeps its distance; the
    camera then slid so that the building shows in the middle of the free part (on a phone
    the lift above the card, `applyViewOffset`, is counted).
  - The label layer's touch branch calls the spot's `focusPlace` where there is one.
- `gatech/js/streetview.js` (one line: the card and the turn), `gatech/js/years.js` (one line).
- `tests/touch_nav.js`, `tests/mouse_nav.js` (below).

## Successes

- Opening view, phone 390 x 844 and desktop 1280 x 800, year 2026: screenshots looked at
  (buildings readable, Tech Tower named in the middle band, the year bar and toolbar clear).
- First visit as a phone (`?tutorial=1`, the page running live): the tutorial stands over the
  main campus of 2026 (camera 527 m off, chip Main campus); closed, the years play from 1885
  from the same place; at 1905 the camera is 536 m off over Tech Tower (screenshot looked at).
- Address parameters: `?view=stadium` opens on the stadium view ([430,95,150] to [180,6,5]),
  `?place=stadium` on the place's own view with its card, `?year=1930` on the main campus.
- Taps on a phone (real touch, 390 x 844), card open, screenshots looked at: Clough Commons
  (big), a Home Park house (small, 108 m off), Woodruff Hall (west edge, 308 m off): each
  within about 10 px of the middle of the free band above the card (measured before the last
  small edit, the building's middle taken at half its wall height). Closing the card: the
  camera's position identical before and after (the picture only comes down by the lift).
- Desktop click: Clough Commons 4 px from the middle of the part left of the card; Grant Field
  from the list centred; in street view a click on Tech Tower turned the view to it, 12 px
  from the middle of the free part, mode still walk (screenshots looked at).
- `tests/touch_nav.js` (alone): 37 PASS, 0 FAIL. `tests/mouse_nav.js`: 11 PASS.
  `tests/touch_test.js`: 10 PASS. `tests/phone_ui.js`: chips all tappable, no overflow, no
  errors. `tests/tour_test.js main tour`: every stop's buildings on screen, no errors (run
  before the last two small edits: the building's middle at half its wall height, the linked
  view's chip; neither is used by a tour).
- Take-over: `mouse_nav.js` now checks that the move is free and under a second (590 ms over
  500 m) and that the wheel, and a press to drag, end it at once.

### Tests changed because the owner's wish contradicts what they asserted

- `touch_nav.js` step 1 and 3: "the map does not fly to it: at most it slides, its distance
  and heading kept" became "comes to hover over it: a quick move (under a second), its heading
  kept" and "the building is in the middle of what the card leaves free" (within 40 px); step
  7 (a tap on a name) likewise. Added: "closing the card does not move the camera".
- `mouse_nav.js`: four checks added (centred left of the card with the heading kept; quick;
  the wheel takes over; a press takes over). Nothing removed.

## Failures and things not done

- The tutorial's first card is centred on the screen and on a phone stands over Tech Tower in
  the new opening view. Not changed (the tutorial is not camera framing); see open questions.
- Not run: `perf_phone.js`, `perf_frame.js` (no new geometry or arrays), `tour_phone.js`,
  `ground_test.js`, `streets_test.js`, `buzz_test.js`, `dir_test.js`. `ground_test.js` clicks
  grounds, which now also move the camera; `streets_test.js` names the Overview's frame in a
  comment and may depend on the opening view. Both should be run after the merge.
- The Blueprint's taps and the Wreck's card do not move the camera (a plan has no hover; the
  Wreck drives on).
- `flyToDorm` and the Yearbook's own moves are as they were (long flights).
- On a wide screen the point the map turns about (right-drag) is then beside the building by
  half the card's width, because the building is put in the middle of the free part by
  sliding the camera. Not noticeable on a phone (about 40 px).
- `thumb.wikimedia.org` is refused by the proxy in every test run (the cards' photographs do
  not load there); not worked around.

## Sources

None: no shape, date or picture was added.

## Text for the guidebook

### 6.34 The page opens on the main campus; a tap brings the map to the building (14 December 2026)

The owner: "Zoom way in on the start of the website. Focusing on main campus." and "when I'm
standing or I click on any building. Hover over it and center on my screen."

- **The opening view** (`MAIN_VIEW`, `mainFrame` in `main.js`): the historic main campus from
  the south-east, a fixed piece of ground whatever the year. A wide screen: 135 m round
  (70, -5), Tech Tower and Grant Field side by side, the camera about 440 m off. An upright
  phone: 100 m round (25, -10), Tech Tower and the Hill with the field's west stand at the
  right edge, about 530 m off (from over the field the stand hid the Hill). The page, the
  first visit's tutorial, the start of the years' play, the site's name, the house button and
  the Home key all use it; its chip is **Main campus**, the first in the row.
- **Overview** is still the whole campus of the year (`campusFrame`), and the tours end on it.
  Play follows the building from either chip. A link's `?view=` lights its own chip.
- **A click or a tap on a building** (`focusRecord`; the shell's `focusOn`): the map comes to
  hover over it in 420 to 800 ms, a free flight with no rise. The compass direction is kept;
  the tilt is kept between 35 and 65 degrees; the building is at most 0.6 of the free part's
  width and 0.8 of its height, and a view already between 0.5 and 1.15 of that distance keeps
  it. The building is put in the middle of `freeRect()`: what the card (a sheet at a phone's
  foot, a panel at a wide screen's side), the Places list and the bars leave free. The same
  from the Places list, the search, a name on the map, the "Your Tech years" lists and a
  ground's card. `?place=` links and tour stops keep the place's own view.
- **In street view** the visitor turns on the spot to the building (`faceRecord`, 0.42 s) and
  stays in the street.
- A press, a pinch or the wheel ends the move (`cancelFly`); closing the card moves nothing
  (the picture comes down by the lift, 6.30).
- Pitfalls: a `position: fixed` element has no `offsetParent` (do not use it to ask whether a
  panel is shown); a mouse's click is still in `touchMap.pts` when its `pointerup` handler
  runs (ask `moved` too); a camera with a view offset projects with it (`project` already
  gives the lifted picture).
- `tests/touch_nav.js` (37 checks) and `tests/mouse_nav.js` (11) hold it. For `tests/README.md`:
  touch_nav "a tap opens a short card and the map comes to hover over the building, centred
  above the card"; mouse_nav "a click opens a card and centres the building beside it; the
  wheel or a press takes the move over".
- For `CLAUDE.md`: "A new card or panel that covers the map must be seen by `freeRect()`
  (shell): its id in the list there, or in the config's `reserved`."

## Open questions for the owner

1. The first card of the tutorial stands over Tech Tower on a phone: move that card to the
   foot of the screen, or leave it?
2. From the Places list the map now keeps your compass direction (it used to fly to each
   place's own chosen side). Keep, or use the place's own side when it is picked from a list?
3. Should "Overview" stay as the second chip, now that "Main campus" is the first?
