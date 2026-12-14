# The Yearbook's functionality: report (14 December 2026)

## What was asked

"Improve the yearbook functionality too." Use the Yearbook as a visitor would (phone 390x844 and
desktop), list what is clumsy, fix the most valuable things; first of all join the Yearbook to
the map (from a picture to the place and year it shows; from a building's card to the Yearbook),
only where the data really ties a picture to a building. Keep it a full-screen layer closed by
Map, ×, Esc and the phone's Back. No new photographs, no change to `tools/gen_yearbook.py`'s output.

## What I found clumsy (as a visitor)

1. The photograph viewer was a dead end: a picture of 1925 could not take me to the map of 1925,
   or to the building it shows. The only way was Esc, then Map, then find the building by hand.
2. Nothing led from a building's card to the Yearbook.
3. The grid mixes newspaper pages, covers, team photographs and views of the campus; the kinds
   that the data has (`cat`: campus, life, sports, news) could not be chosen (the tabs of 6.23.1
   went away with the photo-library redesign of 6.27).
4. The list of pictures (800 KB) was asked for only after the click on the book button.
5. Getting to a year (the bar at the edge, the years at once, ← →), the pinch, the captions with
   source and rights, the keys: these already work well; I left them alone.

## What I changed

- `gatech/js/yearbook.js`
  - **To the map** (`placeOf`, `mapAction`, `toMap`, `close(toYear)`): every picture in the viewer
    has a button under its credit. A picture whose row carries a record id (field `building`:
    123 of 2,081 pictures, 54 buildings; these are the dated photographs of the buildings' own
    cards, put there by `gen_yearbook.py merge`) says "On the map: <building>": the viewer and the
    Yearbook close, the map goes to the picture's year, the building's card opens and the camera
    goes to it (`selectPlace`; if the building did not stand that year the usual note says which
    year is shown). Every other picture says "The map in <year>": the Yearbook closes on the map of
    that year, no building is named, a note says "The map in 1938, the year of the picture".
    Nothing is read out of captions: no record id, no building.
  - **Kinds** (`KINDS`, `buildKinds`, `setCat`, `cnt`, `rowsOf`, `gapHTML`): a row under the head,
    All / Campus / Student life / Sports / News, each with its count. Choosing one makes the grid
    again with that kind only, at the same year; the year headings, the count in the head and the
    years at once count that kind. A year that has pictures but none of the kind says "Nothing
    under Sports for this year" with a button "All pictures of 1940 (9)" (back to All, at the first
    of those years that has any).
  - **From a card** (`open(at, { src })`): opens at the year and, where the picture is in the
    grid, brings it into view and marks it (gold outline, 3 s).
  - The list of pictures is fetched as soon as the pointer or a finger is on the book button
    (`pointerenter`, `pointerdown`, `focus`), not after the click.
- `gatech/js/main.js`: `photoAction(ph)`: a card's photograph that has a year (an integer in
  1885..today) gets "The Yearbook of <year>" in the viewer, shown only once the Yearbook's data
  says that year has pictures (`when`). `YEAR0` added to the import from `data/site.js`.
- `shared/app/ui.js` (`openGallery`): a photograph may carry one button (`ph.action`,
  `opts.action(ph)`, else `app.photoAction(ph)`): `{ label, title, run, when }`; the viewer closes
  first, then `run`. `lb._close` keeps the viewer's own close for it. 12 lines.
- `gatech/index.html`: `<div class="yk-kinds">` between the Yearbook's head and body.
- `gatech/style.css`: one block at the end ("The Yearbook joined to the map, and its kinds"):
  `.lb-act`, `.yk-kinds`, `.yk-allbtn`, `.yk-tile.mark`.
- `gatech/js/tutorial.js`: the year bar's stop says that each photograph leads back to the map.
- `tests/yearbook_map_test.js`: new, 18 checks (below).
- `gatech/data/yearbook.json` and `tools/gen_yearbook.py` are **not** changed.

## Successes (each with how it was verified)

- Picture to building on the map: `tests/yearbook_map_test.js`, phone 390x844 with real taps:
  the 1925 Blue Print photograph of the Textile Building shows "On the map: A. French Building"
  (246x42 px, inside the screen); the tap closes viewer and Yearbook, year 1925, card "A. French
  Building" open. Screenshots looked at: `ybmap_view_phone.png`, `ybmap_map_phone.png` (the
  building in view above its card, year bar at 1925, toolbar free).
- No guessed tie: the same test goes through all 2,081 pictures: 123 have a record id and each
  resolves to that record and its place; none of the other 1,958 offers a building.
- Picture without a building: "The map in 1938", Yearbook closed, year 1938, no card (same test).
- Back: after "on the map" the phone's Back closes the card and stays on the page, and the
  history holds one entry more than at the start, as before (same test); `tests/touch_nav.js`
  36 checks pass, no errors.
- Kinds: five chips each 40 px high on the phone, Sports shows 329 pictures and only sports, the
  year kept (1938, 3 pictures in head and heading), no sideways scroll; a year with none says so
  and the button brings back all 2,081 at 1888 (same test). Screenshot looked at:
  `ybmap_kinds_phone.png`, `ybmap_mark_desk.png` (the chips on a desktop).
- Card to Yearbook, desktop 1280x800: The Shop's card photograph of 1888 shows "The Yearbook of
  1888"; the click opens the Yearbook at 1888 with that picture marked and in view; that picture's
  own button leads back to The Shop on the map of 1888 (same test). Screenshots looked at:
  `ybmap_mark_desk.png`, `ybmap_view_desk.png`; on a phone `ph_4_photo.png` of `phone_ui.js`
  (the button under a card photograph of 1940).
- Nothing broken: `tests/yearbook_test.js` 56 PASS, 0 FAIL; `tests/yearbook_lb_test.js` 6 PASS;
  `tests/phone_ui.js` "chips: all tappable, no overflow, no errors"; `tests/tour_test.js main tour`
  "no errors". All run one at a time from a scratch folder against this worktree.

## Failures and things not done

- **`perf_phone.js` was not run.** The change adds no geometry and the Yearbook's data is still
  fetched only on demand, but the figure on CLAUDE.md's "exact line" was not re-measured.
- The tests above ran before the last two small edits (the tutorial's sentence; the stamp). I did
  not re-run them after those.
- **Only 123 of 2,081 pictures are tied to a building**, because that is all the data says. Many
  captions name a building ("New modern classroom building with students on its steps", "Peterson
  Residence Hall") but the row has no record id, so they get "The map in <year>" only. Tying
  them needs a reviewed list (caption → record id), not code: see the open questions.
- Football pictures are not tied to Grant Field: `stadium.json` takes every football photograph
  to be there "unless it names another ground", which is an assumption, so the Yearbook does not
  repeat it as a tie.
- "The Yearbook of <year>" under a card photograph opens that year even when that photograph
  itself is not in the Yearbook (a building off campus, or one dropped by the caps): then no
  picture is marked. The button's title says "More pictures of <year>".
- The kind chosen is not in the link (`?yearbook=1950` always opens on All) and is not remembered
  between visits.
- No new keyboard keys: ← → (a year), + − (size), Esc, Y, and ← → in the viewer were already
  there; the new buttons are ordinary buttons (Tab, Enter).
- The Yearbook does not start in the tutorial as its own stop; only the year bar's sentence changed.
- During the tests the page's own requests to `thumb.wikimedia.org` were refused by the proxy
  (20 times, existing card photographs, not part of this work); not worked around.

## Sources

No new picture, date or shape. The ties used are the `building` field of
`gatech/data/yearbook.json`, written by `tools/gen_yearbook.py merge` from the buildings' own card
photographs (`histphotos.json`, `photos.json`, `commons.json`, `openverse.json`).

## Text for the guidebook

### 6.34 The Yearbook joined to the map, and its kinds (14 December 2026)

The owner: "Improve the yearbook functionality too." Used as a visitor, the viewer was a dead end
(a picture of 1925 led nowhere), no card led to the Yearbook, and the kinds of 6.23.1 had gone
with the redesign of 6.27.

- **From a picture to the map.** In the viewer each picture has one button under its credit
  (`Yearbook.mapAction`). Where the row has a record id (`building`: the picture comes from that
  building's card, 6.23.7) it reads "On the map: <name>": the viewer and the Yearbook close, the
  clock goes to the picture's year (`close(toYear)`), `selectPlace` opens the card and brings the
  camera. Otherwise "The map in <year>": the map of that year, no building. **Never from a
  caption**: `placeOf` knows only the record id. 123 of 2,081 pictures had one on 14 December.
- **From a card to the Yearbook.** A card's photograph with a year has "The Yearbook of <year>"
  (`GaTech.photoAction`, shown once the Yearbook's list says the year has pictures: `when`):
  `yearbook.open(year, { src })` opens at the year and marks the picture if it is in the grid.
- **The viewer's button** is the shell's (`openGallery`): `ph.action`, else `opts.action(ph)`,
  else `app.photoAction(ph)`; `{ label, title, run, when }`; the viewer closes, then `run`.
  The Yearbook passes `opts.action`, so its pictures never get the card's button.
- **Kinds.** A row under the head (`.yk-kinds`): All, Campus, Student life, Sports, News with
  counts. `setCat` makes the grid again (`build`) for that kind and jumps to the year it was at;
  `cnt` and the years at once count the kind. A run of years with pictures but none of the kind
  is a gap that says so, with "All pictures of <years> (n)" (`.yk-allbtn`, to the first of them
  that has any). The kind is not in the link and not remembered.
- **Speed.** `yearbook.json` is asked for when the pointer or a finger reaches the book button.
- Back: nothing new in `backLayers`. "On the map" closes two layers and opens the card within
  back.js's 60 ms, so the page's one history entry stays (checked in the test).

Pitfalls: every slide of the viewer has its own button, and Playwright calls them all visible:
a test must press the button of the slide in view (`press()` in the test), or it presses the
first slide's, another year's. A gap's first year can itself be without pictures under All (the
run 1885–1892 under Sports begins three years before 1888): the button carries the first year
that has any.

Tests: `tests/yearbook_map_test.js` (18 checks, phone and desktop; screenshots `ybmap_*.png`).

For `tests/README.md`: | `yearbook_map_test.js` | The Yearbook joined to the map (guidebook 6.34):
a picture with a record id leads to that building on the map of its year, any other to the map of
its year only, none to a guessed building; Back afterwards; the kinds; a card's dated photograph
leads to the Yearbook of its year with the picture marked; 18 checks |

For CLAUDE.md's Yearbook line: "a picture leads to the map of its year, and to a building only
where its row has a record id (guidebook 6.34)".

## Open questions for the owner

1. Should more pictures be tied to buildings? It needs a reviewed list (picture → record id) kept
   in `tools/data/` and read by `gen_yearbook.py merge` into the existing `building` field (no
   change of format); the captions that name a building are the candidates, each to be looked at.
2. Should the kind be part of the shared link (`?yearbook=1950&kind=sports`)?
3. Should a building's card itself (not only its photographs) carry a "Yearbook" chip? I left it
   out: the book button on the year bar is always in reach, and a chip would say nothing the data
   knows about that building.
