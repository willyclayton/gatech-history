# Directions and the Ramblin' Wreck: one way to go somewhere (14 December 2026)

## What was asked

The owner: "Directions and Ramblin' Wreck seem to be doing the same thing. Consolidate." One entry
point and one panel for going somewhere (from/to or a ride, and how: walk, the Wreck, a scooter,
just the route), nothing lost that either offered, fewer buttons, the tutorial, the phone's Back and
the compact-sheet rule kept. Not to touch: the Wreck's model code, the left menu's panel.

## What each offered before (used as a visitor, phone 390 px and desktop 1280 px, and read in the code)

**Directions** (`#dirBtn` in the bottom toolbar; also a card's "Directions" and the menu's "Walking
directions"): a panel "Walking directions" with From, To (any named building, field or lawn of the
year), swap; **Show route** (the dotted line, minutes, metres, steps behind a line), **Ride**
(the scooter along that route), **Walk it** (street view along it, with its own bar).

**The car button** (`#buzzBtn`, right edge): a **drag** stands one where it is dropped (street
view). A **press** stood one where the map was looking and called the Wreck, which then asked
"Where to?" in a second menu (`#rideMenu`): three rounds, six places. In street view the button is
the way back (×) and a second car button above it (`#hailBtn`) called the Wreck to where one stood.
The same ride menu also opened from the Tour menu ("Ride the Ramblin' Wreck": the rounds, or from
Tech Tower to one of the six places).

**The overlap**: both take one from a place to a place along a line, in street view, with a bar to
pause and leave; Directions had the scooter as its "Ride", the car had the Wreck; each had its own
list of places and its own button, and the Wreck's menu was reachable from two more places.

## What I changed

One panel, **Go somewhere** (`#dirPanel`, built in `gatech/js/directions.js` `buildUI`), opened by
a press on the car button. The toolbar's Directions button is gone (the phone's toolbar is now
Tour, Explore, Fly), and so is the separate ride menu (`#rideMenu`, `scooter.rideMenu`).

- Two tabs. **From A to B**: From, To, swap, the six places as one row of chips (they fill To), the
  result line and steps, and four ways: **Show route**, **Walk**, **Scooter**, **The Wreck**.
  **A round in the Wreck**: the three rounds.
- New: the Wreck drives between any two places of the year (`wreckRide({ to }, from)`, the line it
  already used for the six places), not only from Tech Tower to six. A chip's place keeps its exact
  kerb point (`GOES`); "Tech Square", no one building, is a valid end for a walk too.
- Under both tabs, on the map only: **Stand here on foot** and **Call the Wreck here** (the two
  halves of what a press on the car did). Dragging the car onto the map is unchanged.
- In street view the button above the × (`#hailBtn`) opens the same panel with From "Where I stand"
  (a walk, a scooter or the Wreck from there). The Wreck chosen from where one stands comes first, as
  a cab (`scooter.pickup(which)`: `hail()` with the ride remembered, started when the car is there).
  Called without a choice (Call the Wreck here), it waits and the panel opens as its question
  ("Where to? The Wreck is waiting", The Wreck the main button); the half-minute wait is as before.
- The other ways in all open this panel: a card's Directions (To filled), the menu's item
  (`shared/app/ui.js`, one line), the Tour menu's "Ride the Ramblin' Wreck" (on the rounds tab).
- Phone: the panel is the sheet Directions was (top 96 px, stops above the year bar; in street view
  under the year strip, top 172 px); the chips are one row that scrolls sideways (they wrap on a
  desktop); on a phone the car button steps aside while its panel is open on the map (on a 664 px
  screen the panel reaches down over it), × or Back closes.
- Back layers (`main.js` `spotLayers`): `directions` stays, `rideMenu` is removed. Esc as before.
- Tutorial (`tutorial.js`): the toolbar's stop is "Tour and fly"; the car's stop is "Go somewhere, or
  stand on the map". Still eight cards. Help sheet line and the tour's closing sentence reworded.
- Files: `gatech/js/directions.js` (UI), `scooter.js` (`RIDES`/`GOES` exported, `pickup`,
  `hailTick`, `rideMenu` removed, `wreckRide` returns true), `streetview.js` (the two buttons'
  presses and labels), `main.js` (one Back layer), `tutorial.js`, `tour.js` (one sentence),
  `index.html` (help line), `style.css` (`.go-*`; the dead `.ride-menu` rules removed),
  `shared/app/ui.js` (one line). `wreck.js` not touched.

## Successes (each with how it was checked)

- `tests/ride_test.js`: 16 of 16 PASS, no errors (run twice, the second time after the last CSS).
- `tests/dir_test.js`: route and steps printed, walking, no errors.
- `tests/buzz_test.js`: drag, drop, street view, click-walk, Esc: as before, no errors (unchanged).
- `tests/toolbar_test.js`: all 18 widths fit.
- `tests/phone_ui.js`: chips all tappable, no overflow, no errors; `ph_2_dir.png` looked at.
- `tests/touch_nav.js`: every line PASS, no errors (unchanged).
- `tests/tour_test.js main tour` and `tests/tour_phone.js`: no errors.
- My own scripts (scratch, not committed), phone 390x844, 390x664 and desktop 1280x800, screenshots
  looked at: the panel clear of the year bar and toolbar (844: 96..525 with a route, year bar from
  650; 664: 96..460, year bar from 470, 5 px of scroll with a route shown); the Wreck from Tech Tower
  to Tech Square starts from the map; in street view From is "Where I stand", a route from there
  works, a round chosen there brings the Wreck and starts; Call the Wreck here ends with the panel
  as the question; Back closes the panel and clears the route, the page stays; Esc closes; the
  menu's item, the card's action and the Tour menu's ride open it; the scooter rides A to B; the
  tutorial's eight titles read as above.

## Tests changed, and why

- `ride_test.js`: the rides are now in `#dirPanel` (`#goRound`, `.go-quick`, `.dir-acts`), so the
  first check counts three rounds on the screen, six places and four ways, and that the panel is
  clear of the year bar (it asked for six or more buttons of `#rideMenu` on the screen; the six
  places are now a row that scrolls). A press on the car no longer calls the Wreck by itself: the
  test presses the car, then Call the Wreck here; the question is the panel; Tech Square is chosen by
  its chip and The Wreck.
- `dir_test.js`, `phone_ui.js`, `tour_phone.js`: `#dirBtn` is gone; they press `#buzzBtn`.
- `toolbar_test.js`: a comment only.

## Failures and things not done

- A press on the car no longer stands one in street view at once: it is two presses now (car, then
  Stand here on foot, or Call the Wreck here). That is the price of one entry point; the drag is
  as it was.
- On a phone the car button is hidden while the panel is open on the map (CSS `:has`; a browser
  without it keeps the car, under the panel on a short screen). So a second press to close exists
  only on a desktop.
- The menu's item still reads "Walking directions / From one building to another" (the left menu is
  another agent's; I changed only what its press does). It should read "Go somewhere".
- The card's action is still labelled "Directions" (it opens the panel with To filled).
- The scooter's campus loop (`scooter.loop()`) had no button before and has none now.
- Dead CSS left in place to keep the diff small: `.dir-btn` rules in `gatech/style.css`.
- With Directions gone the toolbar has room for the time of day below 940 px again; not changed.
- The Wreck from A to B drives from the street nearest A to where its line passes B (the building's
  middle taken to the nearest street), the shortest way along the streets: not a record of any
  drive, as 5.30 already says of the rounds. The walking route's line is not shown for it.
- Not run: `perf_phone.js`, `mouse_nav.js`, `touch_test.js` (no change to the map's dragging; the
  new DOM is one panel in place of a panel, a menu and a button).
- The page's own requests to thumb.wikimedia.org were refused by the proxy during the tests (not
  mine, nothing worked round).

## Sources

None: no shape, date or picture added.

## Text for the guidebook

### 6.34 Go somewhere: Directions and the Wreck's rides in one panel (14 December 2026)

The owner: Directions and the Ramblin' Wreck do the same thing; one of them, and fewer buttons.

- **One entry**: a press on the car in the corner (`#buzzBtn`, `streetview.js`) opens **Go
  somewhere** (`#dirPanel`, `directions.js` `buildUI`; `open({ tab, to, ask })`, `toggle()`,
  `isOpen()`). A drag still stands one where the car is dropped. The toolbar has no Directions
  button (`#dirBtn` is gone: Tour, Explore, Fly on a phone) and there is no ride menu (`#rideMenu`).
- **The panel**: tab *From A to B* (From, To, swap, the six places of `GOES` as chips, the result
  and its steps, then Show route, Walk, Scooter, The Wreck); tab *A round in the Wreck* (`RIDES`).
  On the map, under both: Stand here on foot (`dropAtCentre`) and Call the Wreck here
  (`dropAtCentre` + `scooter.hail(true)`), which is what a press on the car did until now.
- **The Wreck from anywhere to anywhere**: `scooter.wreckRide({ name, to: [x, z] }, [x, z])`; a
  chip's place keeps its kerb point. `find()` knows "Where I stand" (street view) and the `GOES`
  that are no building.
- **In street view** `#hailBtn` (above the ×) opens the panel with From "Where I stand". The Wreck
  chosen there is a pickup: `scooter.pickup(which)` hails it with the ride remembered (`pending`),
  and `hailTick` starts the ride when it waits. Called with no ride chosen, it waits and the panel
  opens as its question (`open({ ask: true })`); closed without a choice it waits half a minute.
- **Other ways in**, all to the same panel: a card's Directions (`to(name)`), the menu's item
  (`shared/app/ui.js`), the Tour menu's Ride the Ramblin' Wreck (`open({ tab: 'round' })`).
- **Phone**: top 96 px and never past the year bar (`--dock-top`); in street view top 172 px, under
  the year strip; the chips scroll sideways in one row; the car is hidden while the panel is open on
  the map (`:has`), since on a short screen the panel reaches over it. Back: the `directions` layer
  (`spotLayers`); the `rideMenu` layer is gone.
- **Tutorial**: stop 5 "Tour and fly", stop 6 "Go somewhere, or stand on the map".
- Tests: `ride_test.js` (the panel's rounds, places and ways; Call the Wreck here; the question),
  `dir_test.js`, `phone_ui.js`, `tour_phone.js` press `#buzzBtn` where they pressed `#dirBtn`.

Also to correct elsewhere: CLAUDE.md and 6.22/6.28 name the toolbar as "Tour, Explore, Fly,
Directions"; 5.30 and 5.32 describe `#rideMenu` and the press on the car (now 6.34). Pitfall for
10.2: a control that opens a panel can end up under that panel on a 664 px phone; check with the
iPhone 13 viewport, not only 390x844.

## Open questions for the owner

1. A press on the car now opens the panel and no longer drops one into street view at once (drag,
   or Stand here on foot). Is that right, or should a press keep standing one on the map?
2. Should the menu's "Walking directions" be renamed "Go somewhere", and the card's "Directions"?
3. In street view two buttons remain at the right (Go somewhere above, × below). Fold them into one?
4. The six places as chips: keep them, now that the Wreck goes to any building?
