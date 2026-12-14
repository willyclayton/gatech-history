# The menu (the drawer at the top left): report

## What was asked

"Make the menu on the left pop out cleaner and easier to navigate": look at the panel behind
`#settingsBtn` as a visitor on a phone (390x844, 360x640) and a desktop, say what is wrong, and redo
it as a drawer that slides in, with a backdrop, a title and a ×, named groups in the order visitors
need them, rare switches under "More", one-line labels with their state visible, 44 px targets,
keyboard and the phone's Back; every setting kept, nothing removed.

## What was there, and what was wrong with it

The menu was already a drawer (`#settings.drawer`, guidebook 6.24) holding: five ways in (Yearbook,
Guided tours, Your Tech years, Places, Walking directions); "On the map" (time of day below 940 px,
names, gold roofs, sources only, the city, game day); "Settings" (quality, the sun's date, the sun
now, reverse scroll); "Help" (how to move around, show me around, about the dates and sources, all
the sources, the OpenStreetMap credit); and two things nobody sees (a permanently hidden X-ray box
`#xrayChk`, a screen-reader-only `#helpBtn`).

Seen on the screenshots taken before the change:

- **How it appeared**: a 24 px nudge with a fade, not a slide; the backdrop popped in; closing had no
  motion at all (it vanished).
- **Title and ×**: the title was "Georgia Tech" (the site's name, not what the panel is); the × was
  26 px tall; both scrolled away with the list, so from the bottom of the menu the only ways out
  were the backdrop and Back.
- **Length**: 1204 px of content in an 844 px screen and 1224 px in a 640 px one (two screens).
- **Density**: rows of 37-38 px, 17 px checkboxes, "Sun at the current time" a 33 px chip, the
  sources link 15 px tall.
- **Labels**: three of them ran to two lines ("Only what a source of each year shows (hide what is
  placed by a rule)", "Mark Georgia Tech's buildings (gold roofs)", "Reverse scroll to zoom (natural
  scrolling)"), and so did two of the descriptions under the five ways in.
- **Order**: the rarely used settings (quality, the sun's date, reverse scroll, sources only) sat
  open between the everyday switches and Help.
- **Keyboard**: focus stayed on the button behind the backdrop; Tab walked out of the drawer into
  the covered page; the map's keys (L, T, V...) still acted under it; nothing came back to the button.
- The drawer was glass over a blurred map: after the blur was taken away for the slide, the year bar
  read through it, so it is now solid.

## What I changed

- `gatech/index.html` (the `#drawerScrim` / `#settings` block only): a head that stays (**Menu**
  and a 44 px ×) over a scrolling body (`.dr-body`); three named groups and one fold:
  1. **Explore**: Yearbook, Guided tours, Places, Walking directions, Your Tech years (one line of
     description each; the key hints Y/T/H hide where there is no hover, i.e. on phones).
  2. **Show on the map**: Time of day (below 940 px, as before), Building and street names, Tech's
     buildings in gold, Game day: fans in the stands, The city around the campus: each a switch
     at the right of its row (gold and to the right = on).
  3. **More settings** (folded, `details#menuMore`): Picture quality, Sun's date, "Set the sun to
     this moment in Atlanta", Only what a source shows, Reverse the scroll wheel's zoom.
  4. **Help and sources**: How to move around, Show me around, About the dates and sources (fold),
     All the sources, then the site's line and the OpenStreetMap credit.
  Every id, `data-toggle` and `data-keep` is as it was, so every setting works and is stored as
  before (`labelsChk`, `xrayChk`, `qualitySel`, `dateInput`, `nowBtn`, `reverseWheel`, `helpBtn`,
  `helpBtn2`, `tutorialBtn`, `yearsBtn2`, `menu*`, `timeSlider2`). The checkboxes are still
  checkboxes (now `role="switch"`, drawn as switches).
- `gatech/style.css` (the block "the menu: a drawer…" only): the drawer slides in from the left in
  0.24 s and out in 0.18 s, the backdrop fades with it; a solid surface; rows 44-50 px; the switch;
  safe-area insets. The site's variables are used (`--accent`, `--accent-hi`, `--line`, `--muted`,
  `--ease`, `--serif`/`--sans`, 10/16 px radii as before). Reduced motion: the stylesheet's global
  rule already stops every animation; the script then does not keep the drawer drawn for a slide out.
- `shared/app/ui.js` (`openMore` / `closeMore` and one line of the key handler): `hidden` on
  `#settings` still says "closed" at once (Back, Esc, the shell's `backLayers` and the tests read
  it); a `closing` class only keeps it drawn for 200 ms while it slides away. On opening, focus goes
  to the × and the body is scrolled to its top; Tab and Shift+Tab stay inside; closed by a key (Esc,
  or Enter/Space on the ×) focus returns to the menu button; closed by a tap (backdrop, ×, an item)
  focus is let go, so the map's keys work at once (Space on a focused menu button would reopen it).
  While the menu is open the shell's map keys rest (only Esc acts). `closeMore()` when the menu is
  already closed does nothing (it is called by the tour button and the yearbook).
- `tests/menu_test.js` (new): the script below, kept as a test.
- `gatech/js/tutorial.js`: not changed. Its stop "The menu" names the time of day, game day,
  labels, picture quality and "Your Tech years": all still in the menu (quality one tap further,
  under More settings).

**The phone decision**: the menu stays a true full-height drawer and does cover the year bar and the
toolbar while it is open. Why: it is modal (the map behind is dimmed and takes no touch), so nothing
behind it could be used anyway; a drawer cut short above the two bars (about 190 px) would leave
450 px on a 640 px phone and force scrolling for everything; and the ways out are obvious and
always on screen: the × in the fixed head, a 44-50 px strip of dimmed map at the right, Esc, and the
phone's Back (the existing `menu` layer in `backLayers`, unchanged).

## Successes

- Screenshots looked at, before and after, at 390x844, 360x640 and 1280x800 (top and scrolled to
  the end): the content is 925 px at 390x844 (was 1204) and 942 px at 360x640 (was 1224) with More
  folded; no label wraps; every row 44 px or more; the × stays in view.
- `tests/menu_test.js` at 390x844, 360x640 and 1280x800: all 25 checks pass at each size (real taps
  on the phone sizes, mouse on the desktop): opens by a tap and is caught mid-slide (x = -103 px at
  60 ms, 0 at rest); focus on the ×; a 44 px (360) / 50 px (390) strip of backdrop; rows >= 44 px and
  on one line; the city, game day and names switches turn, the app hears them, sessionStorage keeps
  the two `data-keep` ones and game day is still on after a reload; reverse scroll goes to
  localStorage; More unfolds; the head stays while the body scrolls; the backdrop closes it (still
  drawn while sliding, gone after); it reopens at its top with the switches as left; Tab goes round
  inside; L does nothing under the menu; Esc closes and focus is on the button; Back closes it and
  the page stays; "How to move around" opens help and closes the menu; reduced motion: no slide.
- `tests/phone_ui.js`: chips all tappable, no overflow, no errors (exit 0).
- `tests/toolbar_test.js`: all 18 widths ok (time of day in the toolbar from 940 px, in the menu below).
- `tests/touch_nav.js`: no failing check, no errors (exit 0).
- `tests/source_test.js` (it reads the "sources only" box in the menu): all passed.

## Failures and things not done

- Not run: `tour_test.js`, `perf_phone.js`, `ride_test.js`, `mouse_nav.js` (the change is markup,
  one CSS block and the open/close functions; nothing heavy, no change to the map's gestures).
- Not tried on a real phone: the slide was only seen in headless Chromium (software rendering).
- No swipe-to-close on the drawer (a drag to the left); the backdrop, ×, Esc and Back close it.
- The keys handled in `gatech/js/main.js` (Y for the yearbook, and any others of the spot's own) are
  not rested under the menu: only the shell's handler was touched. Y opens the yearbook, which
  closes the menu, as before.
- "Set the sun to this moment in Atlanta" now puts the menu away (it is an item like the others, and
  its note "Sun set to…" would otherwise be under the drawer); before, the menu stayed open.
- The Yearbook row lost its gold frame (`dr-feature`): the five ways in now look alike. The old
  class's rules are still in `style.css` (lines of a later cleanup), unused.
- Wording changed (the meaning kept): "Mark Georgia Tech's buildings (gold roofs)" -> "Tech's
  buildings in gold"; "Names of buildings and streets" -> "Building and street names"; "Only what a
  source of each year shows (hide what is placed by a rule)" -> "Only what a source shows / Hides
  what is placed by a rule"; "The city round the campus" -> "The city around the campus"; "Quality"
  -> "Picture quality / Reloads the map".
- Looks useless, left in place and listed here as asked: `#xrayChk` (a "X-ray" box that has the class
  `hidden` and sits in a block whose other children are hidden by CSS: never visible); `#helpBtn`
  (screen-reader-only, `tabindex=-1`: reachable by nobody, the visible one is `#helpBtn2`); "Reverse
  the scroll wheel's zoom" on a phone (no wheel; kept because a tablet may have a mouse).
- During the browser runs the page's own requests to `thumb.wikimedia.org` were refused by the
  proxy (the Yearbook's thumbnails; nothing of this task's, nothing worked around).

## Sources

None: no shape, date or picture was added.

## Text for the guidebook

### 6.x The menu redone (14 December 2026)

The menu (`#settings.drawer`, opened by `#settingsBtn`) is a modal drawer: it slides in from the
left (0.24 s; out in 0.18 s) over a dimmed map, and is solid, not glass (no blur to move on a
phone, and nothing reads through its rows). Its head ("Menu" and a 44 px ×) stays; `.dr-body`
scrolls. Order: **Explore** (Yearbook, Guided tours, Places, Walking directions, Your Tech years),
**Show on the map** (time of day below 940 px, names, gold roofs, game day, the city: switches),
**More settings** (a `details`, folded: picture quality, the sun's date, the sun now, sources only,
reverse scroll) and **Help and sources**. Rules: a row is 44 px or more and its label is one line
(a second, smaller line may explain it); a switch is a checkbox with `role="switch"` at the right of
its row, so its state is read at a glance; a new everyday switch goes in "Show on the map", a rare
one under "More settings"; a `.dr-item` puts the menu away when it is pressed.

State and motion: the class `hidden` on `#settings` says "closed" at once (Back's `menu` layer, Esc
and the tests read it); `closing` only keeps the drawer and the backdrop drawn for the 200 ms of the
slide out (`#settings.drawer.hidden.closing { display: flex !important }`: the id outranks
`.hidden`). With reduced motion nothing is animated and `closing` is not set. Keyboard: opening
puts focus on the ×, Tab stays inside, the shell's map keys rest while it is open; closing by a key
returns focus to the menu button, closing by a tap lets focus go (a focused button would take the
Space that plays the years). On a phone it is full height and covers the year bar and the toolbar:
it is modal, and the ×, the strip of backdrop at its right (44 px at 360 px wide), and Back are
always there. Test: `tests/menu_test.js [sizes]` (25 checks a size; about 2 minutes a size here).

Pitfall: `closeMore()` is called by things that are not the menu (the tour button, the yearbook
opening); it must do nothing when the menu is closed, or it would steal focus and start a slide.

For `tests/README.md`: `menu_test.js` | The menu drawer at 390x844, 360x640 and 1280x800 (or the
sizes given): slides in on a tap, focus in and back, rows 44 px and on one line, switches turn and
are kept, More settings, closes by the backdrop, Esc and Back, Tab stays inside, reduced motion; 25
checks a size.

## Open questions for the owner

- Is "More settings" the right fold for "Only what a source shows"? It is the site's rule made
  visible, and could as well sit with the everyday switches.
- Should the Yearbook keep a gold frame in the menu, as before?
- May `#xrayChk` and the hidden `#helpBtn` be deleted?
- Should the menu remember that "More settings" was left open across visits? (Now: for the page's
  life only.)
