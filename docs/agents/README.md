# Seven agents, 14 December 2026: what worked and what failed

The owner asked for seven areas at once ("send tons of agents out to do the work and record
success and failures"). Each agent worked in its own worktree on one area and wrote the report
named below; one session read each diff, looked at the result, merged it and ran the tests on
the whole. How it was organised, and what to do differently: playbook 104 and 105.

| Area | Report | Result |
|---|---|---|
| The Yearbook's functionality | `yearbook-functionality.md` | Done. Joined to the map both ways; kinds of picture. Only 123 of 2,081 pictures carry a record id and so lead to a building |
| More Yearbook photographs | `yearbook-photos.md` | Mostly failed. 2,081 -> 2,098. 1987 and 1988 filled; 1982, 1989-95 and 1997-2003 still empty (nothing with usable rights on the hosts allowed); 16 Technique pages of 1972-77 removed for a copyright notice |
| The Ramblin' Wreck's model | `wreck-model.md` | Done from photographs: bumpers, the back (the state of 2005-06), the side profile. Which back to show is the owner's to say |
| The tours | none: the agent ran out of quota | Taken over by hand: its changes read, merged, tested (guidebook 6.38). No timings before and after were recorded |
| The opening view; a tap centres the building | `camera.md` | Done. Three assertions of `touch_nav.js` changed, as the owner's wish contradicts them |
| Directions and the Wreck in one | `directions-wreck.md` | Done: Go somewhere. A press on the car opens the panel, no longer street view at once; five tests follow the new way in |
| The menu | `menu.md` | Done: a drawer. On a phone it covers the year bar while open |

## The tests on the merged site (one at a time, this machine)

All ended without an error or a failure: `stamp_test`, `tour_test main tour`, `tour_phone`,
`phone_ui`, `touch_nav` (37), `toolbar_test`, `ride_test` (16), `dir_test`, `buzz_test`,
`menu_test` (75), `yearbook_test` (56), `yearbook_lb_test` (6), `yearbook_map_test` (18),
`ground_test`, `streets_test`, `source_test`, `touch_test` (10), `mouse_nav` (11), `wave_test`,
`tour_skip`, `perf_phone` (181.8 MB on the exact line). Not run: `perf_frame`, `tour_time`,
`gallery_test`, `photo_match`. Nothing was tried on a real phone.

## Failures, gathered

- **Photographs of 1982 and 1989-2003**: none found with usable rights. The draft letter to the
  Georgia Tech Archives is in `yearbook-photos.md`; not sent.
- **Wikimedia**: the API answered 429 to most calls while several agents used it;
  `thumb.wikimedia.org` is not an allowed host. Thirteen card photographs are held unseen; four
  files of the Wreck's category were never fetched.
- **The Library of Congress** answered 503, then 429: not searched.
- **The tours' agent** stopped at its quota before its phone and touch checks and its report.
- **Not verified by any agent**: a pinch taking over a move to a building; the Yearbook's link
  from a card when the photograph is not among the year's pictures (nothing is marked then).

## The owner's to decide (each report ends with its own list)

1. Which back of the Wreck: 2005 (a GT on the open lid, a white cover on the spare: drawn) or
   2008-12 (a bare spare with the Yellow Jacket shield, no GT on the lid).
2. The Technique's pages of autumn 1972-77: out, as the rights rule says, or back.
3. Six photographs of 1984-88 with a photographer's credit, and the Crecine portrait of 1987,
   kept on the library's "No Copyright" statement for the volume: keep or take out.
4. The letter to the Archives: send it?
5. A press on the car opens Go somewhere and no longer stands the visitor in the street at once.
6. The menu covers the year bar on a phone while open; "Only what a source shows" is folded
   under More settings; two unreachable controls (`#xrayChk`, `#helpBtn`) could be deleted.
7. On a phone the tutorial's first card sits over Tech Tower in the new opening view.
8. `evidence/ramblin-wreck/rear-2005.jpg` is CC BY-NC-ND, kept unaltered with its credit; it
   shows students on the car.

# Five agents testing one change, 23 December 2026

The owner asked for "multiple agents to test everything" on the dating of 546 buildings (guidebook 4.29.5,
4.29.6). All read the same uncommitted tree and none wrote to it; the fixes waited until the last had
reported, so that all tested one version. Three browser slots were shared through `flock` (a script that
runs a command in the first free slot, `--alone` holding all three for the timing tests): no crash, where
two batches at once had lost a tab the day before.

| Agent | Found |
|---|---|
| Years against the articles and photographs, blind | The Glenn Building's year on a namesake 1.1 km away; 12 parcel years the photographs contradict or cannot support; a filter that never fired (a field that says "Fulton" on every parcel) |
| Code review, dumps compared field by field | 19 cards naming the wrong source; Ascent Peachtree 9 m tall; a report's misleading count |
| Cards and views in the browser | Half of the Nunn Center missing before 2020; Saint Luke's drawn twice; the same Ascent Peachtree |
| The test suite, two halves | 25 scripts, no failure; frame times and heap as before |

**What it taught.** The scripts passed throughout: every real fault was found by a reader, not by a test. The
one who checks must not be told the answer. The person who made a list misses about 2 in 100 of its errors
at contact-sheet size. Say in the brief what is already known, and ask for what was *not* checked.

# Fifteen agents on history and sources, 23 December 2026

The owner asked for "more history, architecture, lore", then "more sources and documentation", and, seeing
it come together, for no clutter. Six agents wrote, one part of the city or century each; six others
checked, one folder each; two looked for sources; one went on to the archives newly allowed.

- **What worked.** One brief in a file, changed in one place when the owner changed the rule. One fetcher for all, with a
  lock per host and a cache: no site was asked twice for a page, and none refused us for haste except
  Wikimedia. Quotations cut out of the page by a script, not typed. Checkers told what the writer
  doubted. Asking each writer for "where the site disagrees with your source": the best corrections of the day came from that.
- **What did not.** The first brief asked for 25 to 45 stories a head and got 230; a dozen each was right.
  Two folders told the same tale four times (Fox, Capitol, the Curb Market): give each building to one writer.
- **The writers' own checks passed everything**: they proved the quotation exists, not that the story follows from it.

Later the same evening five more read aerial photographs, each blind to the others' answers (guidebook 4.29.7 and
4.29.9). They cost about five minutes each and changed more on the map than all the archives. The most useful sentence of the day came from
a reader who was asked only for verdicts and wrote "check this first: the fit is wrong for several sheets".
