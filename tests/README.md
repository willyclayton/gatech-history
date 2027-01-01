# Render and interaction checks

Headless Chromium through Playwright. Each script serves the repository itself
(`page.route`, no server needed), opens `gatech/?still=2` (render on demand) and
writes its screenshots to the current folder, so run them from a scratch folder:

    cd /tmp/scratch && node ~/gatech-history/tests/tour_test.js main tour

| Script | What it checks |
| --- | --- |
| `node compare_test.js` | Checks the paused opening, years, divider, keyboard, mobile layouts, game day and historical jumps. Set CHROMIUM for a system Chromium executable. |
| `bash scene.sh` | Scene panel, foliage, golden hour and orbit controls. Writes scene.png |
| `probe.js <path> <out.png> "<js>"` | Load a page, run a snippet with `app`, render, screenshot (the general tool) |
| `eye.sh <out.png> <x> <z> <yawDeg> [year] [pitch]` | A view at eye level in walk mode (0 = north, 90 = west) |
| `review.js <seed> <prefix>` | Random campus buildings in seven eras, from the air and at eye level |
| `tour_test.js main\|full\|stadium <prefix>` | Every tour stop: are the buildings it adds on screen, does the clock only go forward; a screenshot per stop |
| `dir_test.js [from] [to]` | Walking directions: the steps, the route, the walk in street view |
| `ride_test.js` | The scooter ride: the ride bar, 1x/2x/4x pace, pause, keys ignored, End |
| `yearbook_test.js` | The Yearbook as a photo library (guidebook 6.27): opening at the map's year, the years at once, a year without pictures (why, and the Library's links), the last year at the top, ← →, the bar at the edge, smaller and bigger (+ − and ctrl with the wheel) with the picture kept in its row, the viewer and back to the picture, the map following, Map, ×, Esc, Y, Tab; phone with real touches: the whole screen, 40 px controls, a pinch for 1 to 8 a row, the bar dragged with a finger, a pull down closing the viewer, Back; a link to a year (`?yearbook=1950`): the address follows it, the share button copies it, closing clears it |
| `stories_test.js phone\|desktop` | Guidebook 6.41: every story has its place on the map; one word on the card; a tap shows two at most, short, with sources |
| `experience_test.js phone\|desktop` | Guidebook 6.40: Back, Esc and Space with the panels under the chips and Compare, a milestone goes to its place, Walk opens on open ground, Descend is free of the car, notes keep off the panels |
| `gallery_test.js` | A card's photographs full screen: tap, swipe, no links out, close |
| `yearbook_lb_test.js` | The Yearbook's full-screen viewer on a bad line: the grid asks for no full-size picture, only the nearby photographs load, a dropped load is retried, one that never loads says so and loads on a tap |
| `ground_test.js` | Things on the ground that are not buildings (guidebook 4.24): a click on Griffin Track, a pool and the ball fields opens a card that says how the year is known; before its year, no card; a rule never reads as a date |
| `source_test.js` | The switch "Only what a source of each year shows" (guidebook 4.25): a schematic house and a Home Park house in 1950 off and on, the menu's box, rule-dated pools, and every first year back when it is switched off; two screenshots |
| `mouse_nav.js` | The map with a mouse (guidebook 6.33): a drag keeps the ground under the pointer, no turn, no card; a right-drag turns, a Shift-drag tilts, the wheel zooms, a click opens a card |
| `touch_test.js` | Map gestures with real multi-touch: drag, flick, pinch, twist, tilt, taps |
| `touch_nav.js` | The way back to the map on a phone (guidebook 6.26), real touches on an iPhone 13's screen: a tap opens a short card without flying, a double tap zooms, open ground puts the card away, drags and pinches on names move the map, the card pulled up, down and away, Back closing the last thing opened with one history entry. Run it alone (a two-finger tap must end in 300 ms); 36 checks |
| `tour_phone.js [width]` | Start the tour while walking a route: back to the map, route put away, everything on screen |
| `wave_test.js` | The notes for the years one source fills (2000, 2014, Home Park): forward and back, on screen, gone after 6.5 s; desktop and phone |
| `streets_test.js` | Street names: today's in 2026, no renamed street under today's name in 1950, only the Sanborn sheets' names in 1900, clear of the panels, none while walking; desktop and phone |
| `toolbar_test.js` | The toolbar fits the window at widths 390–1920 (no sideways scrolling, every button inside), the time of day in the toolbar or under More, never both |
| `stamp_test.js` | An old copy of the page reloads itself once; a current one does not |
| `lost_test.js` | The graphics card taken away: the page loads itself again once on the same view, year and hour; a second loss shows a button (`desktop` or `phone` runs one; real card) |
| `phone_ui.js` | The controls at phone size: every view chip takes a tap (the GT switch turns on), no sideways scroll, screenshots |
| `buzz_test.js` | Dragging the corner button (the Wreck, once Buzz) onto the map: street view, walking, the mini map |
| `photo_match.js heights\|render\|rings <fit.json> [out]` | The model against a photograph (guidebook 4.14): control-point heights from the model; the scene through a fitted camera at the photograph's size; outlines for an overlay |
| `perf_frame.js [phone\|desktop\|both] [parts\|foot\|soak]` | Frame times, triangles and draw calls in the six fixed views of `?bench` (guidebook 8.4), a picture of each; this machine's times only compare builds. `soak`: one view held 90 s, rested, measured again (8.12; 20 minutes here) |
| `perf_gc.js` / `perf_phone.js` | Load time, triangles by mesh, JS heap after GC (desktop / as an iPhone 13) |

On this Mac run them on the real graphics card: `node -r <repo>/tests/gpu/real.js <repo>/tests/tour_test.js main tour` (Google Chrome; playbook pitfall 164).

`perf_*` need `--js-flags=--expose-gc` (set in the scripts). See
`docs/campus-guidebook.md`, section 7.
- `signal_queue.js`: the arithmetic of vehicles queueing at signals (a port of `people.js` `PLACE`; no browser). Guidebook 5.21.
| `menu_test.js` | The menu drawer at 390x844, 360x640 and 1280x800 (guidebook 6.36): slides in, focus, Tab kept inside, rows 44 px, switches stored and kept over a reload, closed by the backdrop, Esc and Back |
| `yearbook_map_test.js` | The Yearbook joined to the map (guidebook 6.37): a picture's button to its year and building, a card's photograph to the Yearbook, the kinds; walks every picture: none without a record id offers a building |
| `tour_time.js main\|stadium phone\|desk` | A tour in real time (guidebook 6.38): each stop's moves, waits, the camera's distance and the subject's box on the screen above the card. Slow |
| `tour_skip.js` | The tour's controls on a phone in real time: Next during a move, a tap on the map during a move, Play, Back, the bar, the end. Read what it prints |
| `yearbook_tour_test.js` | The Yearbook opened in the middle of a tour: it shows, the tour and the years are held under it, and closed it leaves the tour's card and the bars |
