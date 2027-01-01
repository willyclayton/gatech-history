# Tasks for Opus and below (written 4 December 2026)

A fresh session can start here: "start the Opus tasks" means work down this list in order (1–7,
then the stretch tasks 8–9 on Opus 5.5 at max effort), one
task per commit. Read `CLAUDE.md`, then `docs/playbook.md` (sections 1–8: the rules, the loop,
the commands, the pitfalls) before the first task. Each task names its input, what to change,
and when it is done. Mark a task done here (date, commit) and in the playbook's section 9 when
finished, and add a changelog line (guidebook 11.2).

The rules that matter most for every task: **no year and no outline without a named map or
photograph behind it** (a card says which); a building that cannot be settled is left as it is,
and the reason is written down. Before each commit: `python3 tools/stamp.py gatech` (if anything
under `gatech/` changed), then from a scratch folder `tour_test.js main tour` and `phone_ui.js`
(`NODE_PATH=$(npm root -g)`), push to the session branch and to `main`.

## Left on 1 January 2027 (guidebook 4.45, 4.46)

- What was built after 1949 and gone by 2000: roofs on the sheets of 1972 with no outline (`flights70.py sheets`).
- A lost graphics context leaves the page dead (arrays given up after upload): reload once on `webglcontextrestored`.
- `tests/streets_test.js` on a phone: one street name in the opening view of 2026 where it wants more; `tests/gpu/stills.mjs phone`: 3.5% at North Avenue (limit 0.6). Both the same on 30 December.
- The viaduct at x -400, z 950 on its line before about 2001.

## Running on Opus 5.5 at max effort

The owner will run this list on **Opus 5.5 at max effort**. That covers all seven tasks below
(they were written for Opus or Sonnet), and it is enough to take the two stretch tasks at the end
(8 and 9), which were on Fable's list only because they change how the model ends map buildings.
What stays Fable's in any case is listed at the very end.

At max effort, spend the effort on the evidence, not on speed:

- **Look at every picture yourself**, at full resolution and enlarged, before writing a year or an
  outline; never write one from a description in a file.
- **A second reading for anything that changes a shape or moves a year by more than a decade**:
  give a subagent the crops and the question (not your answer) and compare (playbook section 7).
  Where the two readings disagree, leave the model as it is and write both down.
- **One task per commit**, tests before each; a task that turns out to need a renderer change or a
  registration stops there and is written into `docs/handoff.md` for Fable.
- **Write down what was looked at and left**, as well as what was changed: the next session
  should not have to look again.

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
- **Done 4 December 2026** (commit `cfc3d76`; the second reading agreed: guidebook 4.7.10b). Today's outline is on the photographs of 2000, 2003,
  2005 and 2022; 324 is `by: 2000` with `noMap: true`. The 1972 map's rectangle is the chapter's
  house of 1952 (the Blue Prints of 1952–53, with a photograph of it): traced as `LOST72`
  `sigmachi`, 1952–2000. Guidebook 4.7.10b; tool `tools/aerial_crop.py` (4.7.2b).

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
- **Done 4 December 2026** (commit `7997755`; guidebook 4.14.3; the verdicts in
  `differences.md`, "Re-read on 4 December 2026"). Seven kept on two readings each (`h49-br-s4`, `-n1`…`-n4`, two garages), one
  dropped, the rest written down. The finding: the outlines of 3 December take in each roof's
  shadow (1.5–6 m on the north side); the sixteen already in the model waited for a second
  reading (done the same day, its own commit: twelve corrected where both readings agree,
  guidebook 4.14.4). New tool: `tools/crop49.py` (the prints at 0.1 m, enlarged, with a 1 m grid).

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
- **Done 4 December 2026** (commit `10fac94`; guidebook 4.18.1): read twice. Only one piece
  agreed within 1.5 m and is drawn: the walk from the old road to the car park's west row
  (`OLD_STREETS`, 1949 until 1959, the Skiles Building on its east end). The other walks, the
  drive or apron north of the street at z ≈ −88, the paving west of the old road, Cherry Street
  north of Third Street and Fourth Street's 1949 kerbs were read differently and are left as they
  were, both readings in `evidence/hill/rectified/differences.md` ("Streets and paving of 1949,
  read twice"). Fourth Street's 1949 line needs a check of the registration north of z ≈ −275
  first (`docs/handoff.md`).

## 4. Streets on no USGS edition: the county photograph of 2000 (Opus or Sonnet)

- **Input.** `tools/gen_streets.py` (`HAND`, `REVIEW`), `gatech/data/streets.json` (64 stretches
  on no edition), guidebook 4.20.
- **Do.** For each stretch on no edition, look at it on the county photographs (2000 first). A
  street on the 2000 photograph is dated "by 2000"; one absent in 2000 gets the first photograph
  that shows it. Enter it in `HAND` with the photograph named in `why`. Then re-run
  `gen_streets.py` and `tests/streets_test.js`.
- **Done when** the report's count of stretches on no edition drops, each with its photograph.
- **Done 4 December 2026** (`bcb612d`; guidebook 4.20.1): 58 of the 64 stretches dated on the county's
  photographs of 2000-2022 (23 by 2000, two on today's map only); the report's "on none of them"
  is down to 7 (0.52 km). The second reading of the 33 that moved more than a decade agreed on
  26; the seven it read differently are left as they were, both readings in 4.20.1.

## 5. Grant Field's leftovers (Opus)

- **Input.** `docs/accuracy-plan.md` section 9; `evidence/grant-field/rectified/differences.md`.
- **The items.** A small building by the pool (150…159 × −79…−71); the buildings at 54…85 ×
  −103…−70 that the 1949 photograph shows standing (the model shows them from 1954); Knowles
  Dormitory, the wrong shape and 20–28 m too far north (the 1911 map's frame dormitories stood on
  its ground until it was built: see items 5 and the Knowles lines of `differences.md`).
- **Do.** The two small ones first (trace from the 1949 photograph; `TRACED` or `SB_SEEN`, as the
  building's record allows). Knowles only if the sheet and the photographs agree on its outline;
  otherwise write what they show and leave it.
- **Done 4 December 2026** (commit eb436b2; guidebook 4.14.5; both readings in the Grant Field trace):
  - The pool-side shape is paving, not a building. Nothing is drawn.
  - The Fowler Street group (`fowler49`, from 1949 since 3 December) has its north wall moved from
    z −106 to −99.7, out of its shadow. The rest is kept, as the readings disagree there.
  - Knowles is left on the Sanborn outline: the photograph's walls are within 0.1–2.7 m of it
    after the photograph's own offset.

## 6. Yearbook caption and rights corrections (Sonnet or Haiku)

- **Input.** `evidence/grant-field/observations-repo.md`, `tools/data/yearbook_report.md`,
  guidebook 6.23 (the review files of `tools/gen_yearbook.py`).
- **The items.** The Lyman Hall picture captioned as Carnegie; the Rose Bowl drawing (a drawing,
  not a photograph); the 1974 copyright notice (the 1974 pictures must go unless the notice is
  shown not to apply).
- **Done when** the review files carry the corrections and `gen_yearbook.py` has re-made the
  data, with `tests/yearbook_lb_test.js` passing.
- **Done 4 December 2026** (commit 9170fec, guidebook 6.23.12):
  - 1974 prints a copyright notice, over a photograph on its contents page. It is in `BP_NOTICE`
    and its 27 cut-outs are deleted; `notice_volume()` keeps `merge` from bringing them back.
  - Re-captioned: Lyman Hall (1920), the cross-country start (1928), the Rose Bowl Memorial
    Stadium drawing (1929).
  - Dropped: the 1927 reprint of the 1925 entrance photograph; the 1944 Atlanta Constitution
    photograph (rights not established).
  - Looked at by eye for a notice: 1956–1972. 1933–1955 were checked by their text only.
  - Left: sixteen sideways cut-outs of 1922–1927 (the generator cannot turn a picture yet).
    Done the same day (guidebook 6.23.13): fourteen turned upright through a `TURN` table and a
    `turn` stage in `gen_yearbook.py`, the two of 1922 upright already. Five captions now give
    the printed words.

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
- **Part done (5 December 2026, guidebook 4.9g.1).** Both tools ran. Commons: 633 photographs;
  the tool now needs a building's name for a file taken inside it, and keeps only files looked
  at (`tools/data/commons_reviewed.txt`, 119) less those left out (`commons_reject.txt`, 68
  lines): `commons.json` holds 68 photographs for 18 buildings. Wikimedia's image host then
  refused the thumbnails (429, any User-Agent), so 876 candidate files are still to look at.
  Openverse: 23 changed rows, not adopted (not looked at). Tech Tower's attic row: settled on a
  photograph of 2010, the model stays (`evidence/facades/group-c.md`). Towers Hall's wall: no
  second picture on Commons or Openverse; still open.

---

## Stretch tasks for Opus 5.5 at max effort

### 8. Act on the audit's findings (`CHECKED` in `tools/gen_audit.py`)

- **Input.** `CHECKED` in `tools/gen_audit.py`: each entry says what the USGS maps and the county
  photographs showed and, after "Next:", what the model should do. None is acted on yet. The
  readings were made on 3 December; look at each picture again before changing anything.
- **The items.** Shapes that end too early (`map-t20`: until 2003, gone by 2005; `map-t23`,
  `map-t25`: until 2008, gone by 2010); one that ends too late (`map-t24`: gone by 2000); the two
  halves of North Avenue Presbyterian Church drawn twice (`map-t16`, `map-t17`: drop the map
  shapes); `map-t18` (re-outline without the stem of the map's cross).
- **Do.** There is no table for this yet (`gen_audit.py`'s head names `MAP_AUDIT` in `history.js`,
  which does not exist): add one, keyed by map shape id, with `{ end, endText }` or `{ drop: true }`
  and a reason, and read it where `catalog.js` builds the USGS shapes that stand no longer (the loop
  over `mapLost`). Follow the Sanborn ending rules' pattern (`SB_GONE`) and check that no record
  standing in those years overlaps (a script over the `--full` dump). Run `tour_test.js`,
  `phone_ui.js` and `perf_phone.js` (heap about 200 MB; budget 250 MB).
- **Done when** the report (`python3 tools/gen_audit.py gatech /tmp/audit.json`) and the cards say
  the new ends, and `CHECKED` says "acted on" for each.
- **Done 4 December 2026** (commit bfc0880; guidebook 4.21.1; each item read twice, the dates agreed):
  - `MAP_AUDIT` in `history.js` (`drop`, `ring`, `seen`/`gone`/`why`, `split`), read in
    `catalog.js`'s loop over `mapLost`. The cards name the photographs.
  - `t16` and `t17` are dropped; `t18` is outlined without the cross's staff.
  - `t20` is split at its north block's south wall (z −851, both readings): the rest stands to 2003
    (gone by 2005), the block (`map-t20-n`) to 2006 (gone by 2007).
  - `t23` and `t25` stand to 2008 (gone by 2010); `t24` is gone by 2000.
  - No overlaps in the new years. Left: the outlines of `t20`, `t23` and `t25`, which fit their
    roofs badly (written down in 4.21.1).

### 9. The Neely reactor (`lost-neely`, `map-t21`, `map-t22`)

- **What is wrong.** `lost-neely` is drawn on the USGS shape at −345, −661, which is the Electronics
  Research Building (1966), not the reactor. The reactor is the round dome (about 25 m across,
  centre near −313, −750; `map-t22`), on the photographs of 2000–2005 and gone by 2007; the block
  north of it (`map-t21`) stood until 2012–15. See the full `CHECKED` text and Wikipedia's Neely
  Nuclear Research Center.
- **Do.** Only with both readings agreeing: move Neely's name, years and note onto the dome (a
  round outline from the photograph of 2000), give the block its own end, and give the shape at
  −345, −661 the Electronics Research Building's name if the Fact Books' building 79 (1965,
  listed until 2007) and the photographs agree. If anything is unclear, write it down and stop.
- **Done 4 December 2026** (guidebook 4.21.2; read twice, the readings agree on every year and
  within 1.5 m on the outlines):
  - `lost-neely` is the dome: a circle 25.4 m across fitted on the photograph of 2000 (centre
    −312.75, −745.7; the second reading 26 m, its centre within 0.3 m). 1963 (Fact Books, 87),
    standing on the photograph of 2006, gone by 2007. One floor with plain walls, as the Blue
    Print's photograph of 1974 and Wikipedia show it.
  - `map-t22` is not drawn. `map-t21` stands until 2012, gone by 2015, and its card says it was
    part of the centre (a new `MAP_AUDIT` field, `what`).
  - The shape at −345, −661 is `lost-elecres`, the Electronics Research Building: the Alumnus of
    November/December 1964 puts it "just south of the Frank H. Neely Nuclear Research Center";
    Fact Books 79, 1965 (Wikipedia: 1966); standing on the photograph of 2006, gone by 2007;
    outlined from its roof on the photograph of 2000. `gen_topo.py` names the shape.
  - Left: `map-t21`'s outline; for Fable, the dome's proportions, the unused `reactor` code and
    the rooftop plant that the renderer puts on domes; the campus map of 1972, which draws the
    block, the dome and the building (task 10).

### 10. The shapes first drawn in 1983, on the campus map of 1972

- **What.** The campus map of 1972 (registered; the `map72-*` houses come from it) draws the
  Neely block (`map-t21`) that the model shows only from the USGS edition of 1983, and maybe
  others first drawn in 1983 (`t20`, `t23`, `t25`). The USGS maps of 1954–1973 leave many campus
  buildings off, so the 1983 start is late, not wrong.
- **Do.** Look at each 1983 shape on the 1972 map (mind its offset: near Neely its shapes lie
  roughly 8–9 m west and 8–11 m north of the photographs', by eye). A second reading for each,
  since it moves a year by more than a decade. Then add a first year to `MAP_AUDIT` (a field such as `first: 1972`, read where
  `catalog.js` sets `first` from the editions and `SBSEEN`, the card saying the campus map of
  1972 shows it). Check overlaps with what stands in 1972–1983.
- **Done when** each shape on the 1972 map appears from 1972, its card says so, and those not on
  it are written down.

### 11. Things that are not buildings (`docs/mapping-findings.md`, Part C5)

- **What.** The sweep of 5 December 2026 left: Griffin Track's year (a rule shows it from about
  1962) and Bobby Dodd Stadium's lights after 2003 (not drawn); Mewborn Field's parametric
  outfield; the lone survey crowns of 16–24 m; the pools' years.
- **Do.** One place at a time by the findings' Part B (the year grid of photographs, the survey's
  profiles, the evidence files); the crowns by the contact sheet in guidebook 4.23, adding to
  `NOT_TREES` and `tools/data/canopy_review.md`.
- **Done when** each has a source for its shape and years or is written down as a rule.
- **Status (5 December 2026): done.** Griffin Track's year and Bobby Dodd's lights (guidebook
  4.23.1); Mewborn Field (4.23.2); the lone crowns (4.23.3); the pools of 150 m² or more
  (4.23.4). Left from it, in the findings' C5: a record and card for ground things (Fable), the
  smaller pools by a better rule, the crowns with four or more round them.

---

## Left for Fable (not for this list)

Registration work (the 1949 mosaic for West Hemphill; Sanborn sheets 65, 66, 73, 74 and 58's
west third); the switch "only what a source of this year shows"; renderer changes (a band-of-glass
`fac`; a height stage for Kappa Sigma's floor of 1993–94; a dome rise of its own and no rooftop
plant on domes, for Neely's reactor: both done 7 December, guidebook 4.21.3); Delta Upsilon's `du72` after its
addition of 1976 and Kappa Alpha's `ka72` before 1972. See `docs/handoff.md`.
