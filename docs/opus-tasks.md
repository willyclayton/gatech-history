# Tasks for Opus and below (written 4 December 2026)

A fresh session can start here: "start the Opus tasks" means work down this list in order, one
task per commit. Read `CLAUDE.md`, then `docs/playbook.md` (sections 1–8: the rules, the loop,
the commands, the pitfalls) before the first task. Each task names its input, what to change,
and when it is done. Mark a task done here (date, commit) and in the playbook's section 9 when
finished, and add a changelog line (guidebook 11.2).

The rules that matter most for every task: **no year and no outline without a named map or
photograph behind it** (a card says which); a building that cannot be settled is left as it is,
and the reason is written down. Before each commit: `python3 tools/stamp.py gatech` (if anything
under `gatech/` changed), then from a scratch folder `tour_test.js main tour` and `phone_ui.js`
(`NODE_PATH=$(npm root -g)`), push to the session branch and to `main`.

How to look at the county's aerial photographs (2000–2022) round a building: the crops are
asked of `gismaps.fultoncountyga.gov` as `gen_aerial.py` `fetch` does (the rectangle's own shape:
guidebook 10.2, pitfall 37), in the frame (x east, z south, metres from Tech Tower), with the
record's outline drawn on. Three years side by side settle most questions. The registered 1949
mosaics are in `tools/.evidence-cache/hill/rectified/` and `.../grant-field/rectified/` (bounds in
their `.json`; regenerate with `tools/gen_rectify.py` if the cache is gone).

---

## 1. Sigma Chi's start year (Opus) — first

- **What is wrong.** Sigma Chi's house (OSM way 42706784, building number 324, 770 Techwood Drive,
  about x 230, z −339) is shown from 1954 because a USGS map of 1954 draws *a* building there. But
  Georgia Tech's campus map of 1972 draws a different shape on that lot
  (`tools/data/map1972_report.md`, "Not the same building in 1972"), so today's outline is later
  than 1972 and the model shows it 1954–1972 in a shape no source shows.
- **What the Blue Prints say** (`evidence/greek-row/chronology.md`): a new house opened at Techwood
  and Fifth in 1951–52; "the guys at 770 Techwood" in 1969; the chapter's present house acquired
  in 1952 (1985 volume). None of it says when today's building went up.
- **Do.** Look at the lot on the county photographs of 2000, 2003, 2005. If today's outline is on
  the 2000 photograph, give 324 `by: 2000` with an aerial source (as `'305'` etc. in
  `history.js`, the block "on the county's aerial photographs in today's outline"). The catalogue
  still prefers the USGS year (`mapSeen` in `catalog.js` `push`, `mapBy` wins when earlier): add a
  flag for the history entry that sets the map aside (e.g. `noMap: true`: skip `ms` when
  `H?.noMap`), with a comment naming the reason. Optionally trace the 1972 map's house as a
  `LOST72` entry (1952–?: the end needs the photograph of 2000) if its shape is clear on the map
  (`tools/gen_map1972.py sheet`); otherwise leave it out and say so.
- **Done when** the card says "standing by 2000 (aerial photograph)" (or the year the photographs
  give), the tests pass, and the chronology file and `map1972_report.md` say what was done.

## 2. The unsure 1949 houses east of the campus (Opus)

- **Input.** `evidence/east-dorms/rectified/differences.md` (lines about "low confidence" and
  "under trees", around its sections on Brittain Drive and Fourth Street), the registered 1949
  mosaic of that ground, and the records `seen-h49-…` (`TRACED` in `gatech/js/data/history.js`).
- **The items.** The four northern houses on Brittain Drive (about 165…250 × −280…−262, under
  trees, left out); a small roof at 313…319.5 × −251.5…−245; the garages left out; the houses
  south of North Avenue between x 305 and 355 (seen, too blurred to outline).
- **Do.** Crop each at the mosaic's full resolution (0.25 m/px), enlarged, with the neighbouring
  traced houses drawn on for scale. For each: keep (trace it as a `TRACED` record like its
  neighbours, shown from 1949, with the same kind of end) or drop, and write the reason in
  `differences.md`. Roofs under trees: a ridge line, eaves or a chimney shadow is enough to keep;
  a dark patch is not. Check overlaps with records standing then (a short script over
  `node tools/dump_catalog.mjs gatech --full`).
- **Done when** every low-confidence item has a written verdict, and kept ones are in the model.

## 3. The smaller car parks and drives of 1949 on the Hill (Opus or Sonnet)

- **Input.** The Hill's 1949 mosaic; guidebook 4.18 and the playbook's section 4 (where
  `OLD_GROUND` and `OLD_STREETS` go in `history.js`); the big car park and old road already done
  are the pattern.
- **Do.** One area at a time: the smaller car parks and drives, the walks across the lawn west
  of the big car park, Fourth Street's line of 1949 east of x −89.5. Trace from the mosaic, give
  each a first and last year from the pictures that show it (1949 and the next picture without
  it), never from a guess.
- **Done when** each traced piece renders in 1949 (check with a still render of the year) and
  is gone by the year its evidence says.

## 4. Streets on no USGS edition: the county photograph of 2000 (Opus or Sonnet)

- **Input.** `tools/gen_streets.py` (`HAND`, `REVIEW`), `gatech/data/streets.json` (64 stretches
  on no edition), guidebook 4.20.
- **Do.** For each stretch on no edition, look at it on the county photographs (2000 first). A
  street on the 2000 photograph is dated "by 2000"; one absent in 2000 gets the first photograph
  that shows it. Enter it in `HAND` with the photograph named in `why`. Then re-run
  `gen_streets.py` and `tests/streets_test.js`.
- **Done when** the report's count of stretches on no edition drops, each with its photograph.

## 5. Grant Field's leftovers (Opus)

- **Input.** `docs/accuracy-plan.md` section 9; `evidence/grant-field/rectified/differences.md`.
- **The items.** A small building by the pool (150…159 × −79…−71); the buildings at 54…85 ×
  −103…−70 that the 1949 photograph shows standing (the model shows them from 1954); Knowles
  Dormitory, the wrong shape and 20–28 m too far north (the 1911 map's frame dormitories stood on
  its ground until it was built: see items 5 and the Knowles lines of `differences.md`).
- **Do.** The two small ones first (trace from the 1949 photograph; `TRACED` or `SB_SEEN`, as the
  building's record allows). Knowles only if the sheet and the photographs agree on its outline;
  otherwise write what they show and leave it.

## 6. Yearbook caption and rights corrections (Sonnet or Haiku)

- **Input.** `evidence/grant-field/observations-repo.md`, `tools/data/yearbook_report.md`,
  guidebook 6.23 (the review files of `tools/gen_yearbook.py`).
- **The items.** The Lyman Hall picture captioned as Carnegie; the Rose Bowl drawing (a drawing,
  not a photograph); the 1974 copyright notice (the 1974 pictures must go unless the notice is
  shown not to apply).
- **Done when** the review files carry the corrections and `gen_yearbook.py` has re-made the
  data, with `tests/yearbook_lb_test.js` passing.

## 7. Photographs: Openverse and Wikimedia (Sonnet or Haiku)

- **Openverse.** A scheduled check was set for 04:40 UTC on 4 December to re-run
  `python3 tools/gen_openverse.py /tmp/cat.json` once the anonymous allowance resets (1,000
  requests a day; the header `x-ratelimit-available-anon_sustained` says what is left; a full run
  needs about 600). If it has not happened: check the header, run it, then review every new
  photograph (title names the building, licence CC or public domain, the picture is of the
  building) before committing `gatech/data/openverse.json`.
- **Wikimedia.** `python3 tools/gen_commons.py /tmp/cat.json` (1,431 geotagged files waiting) and
  the second pictures of Towers Hall's wall and Tech Tower's attic row (`evidence/facades/`),
  at a quiet hour: Wikimedia answers 429 when busy. Its User-Agent rule is in `CLAUDE.md`.

---

## Left for Fable (not for this list)

Registration work (the 1949 mosaic for West Hemphill; Sanborn sheets 65, 66, 73, 74 and 58's
west third); acting on the audit's `CHECKED` (Neely and the rest); renderer changes (a band-of-glass
`fac`; a height stage for Kappa Sigma's floor of 1993–94); Delta Upsilon's `du72` after its
addition of 1976 and Kappa Alpha's `ka72` before 1972. See `docs/handoff.md`.
