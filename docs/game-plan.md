# Game plan: fast, true, and real

Written 29 December 2026. This is the plan in force. It stands on measurements of that day (`docs/learnings.md`, section 2) and on what The Flats and Wrigley proved.
`docs/rendering-plan.md` is replaced by phases 1 and 2 here (its figures stay useful); `docs/opus-tasks.md`, `docs/improvement-survey.md` and guidebook 11.1 stay as lists of evidence still owed, and feed phases 4 and 5.

## 1. What is wrong, in one page

| The owner's words | What was found | Cause |
|---|---|---|
| **Speed of the site** | First picture after about 20 s; then 4 to 10 pictures a second on the owner's Mac, 9 to 20 at phone size. The Flats: 8 s, and 60 at phone size | Everything is **built in the visitor's browser** on each visit. Every picture is **drawn whole, at full size**, though little moves. The cost is pixels, not triangles |
| **Overall realism** | White roofs without detail; one orange brick everywhere; violet asphalt; flat green lawns; grey-green haze; brown dusk; black trees | Light and colour, which The Flats has already cured in the same code, and flat surfaces |
| **Detail in the buildings** | 223 campus buildings that stand today are plain blocks without parts; modern ones share one window grid | Facades were made one by one, by hand. No general routine |
| **Architectural accuracy** | Of 9,633 audited records 1,103 are checked against a picture, and few of today's buildings from above | No standing check of the whole campus beside the aerial |
| **Navigation and use** | About sixteen controls at first sight, a tour card over the picture, and a phone page that says "Best viewed on desktop" | Each feature added its own control; none was taken away |

**The main judgement: this campus does not need more things in it. It needs what is there to be made once, drawn less often, lit properly, and checked from above.**

## 2. What "done" means

Measured with `tests/gpu/` on the owner's Mac, old and new in turn, with the phone stood in for on the Mac.

| | Now | Goal |
|---|---|---|
| First real picture, phone size / desktop | 21.6 / 20.0 s | under 8 s after phase 1; under 4 s after phase 3 |
| Pictures a second at rest, phone size | 10 to 20 | 60 |
| ... while turning, phone size | about 9 | 30 or more |
| ... desktop, at rest / turning | 5 to 10 / 4 | 30 / 15 or more |
| Longest stall while turning, desktop | 2 s | under 0.3 s |
| Graphics memory, Safari's engine at phone size, settled / after four years | 587 / 734 MB (The Flats 228 / 285, counted the same way) | under 300 / 350 MB |
| Heap, phone | 206 MB | under 200 MB, and it does not grow over ten year changes |
| Standing campus buildings checked from above | not counted | all 223 without parts, then the rest |
| ... with the facade a photograph shows | few | the 60 that visitors walk past first |
| Controls at first sight | about 16 | 7 or fewer |

A phase is finished when its row is met, or when the reason it cannot be is written here.

## 3. The order, and why

Speed first: the better light costs about a quarter more per picture (The Flats: 40 to 50 ms), and nobody can judge a picture that moves four times a second.
Look second, because it changes every building at once. Accuracy after that, so each building is checked in its final light. The interface runs beside them.

### Phase 0. Foundations

- [x] Private photo archive, one place, by stadium and campus (`the-flats-photos`).
- [x] The learnings (`docs/learnings.md`) and this plan.
- [x] Speed tools that use the real graphics card (`tests/gpu/`).
- [x] A stand-in for the iPhone on the Mac (`tests/gpu/safari.cjs`): Safari's engine, and graphics memory counted. **The owner does not test on a phone** (29 December 2026): never ask.

### Phase 1. Speed while looking

1. **Done 29 December 2026.** **Bring over the kept picture** from The Flats (`keepStill`, `movers`, `feelSlow`; `layers`, `layersFine` and `scale` in `post.js`). Ours has more that moves: traffic, buses, walkers, cyclists, the Wreck, water, clouds. Each goes in `movers()` or stops the keeping.
   *Check:* kept against whole, under 0.6 % of pixels differ; nothing leaves a trail; year, hour and weather changes show at once.
2. **Done 29 December 2026.** **Draw smaller while moving**, sharp at rest (0.75; 0.62 if hot).
3. **Cheaper pixels**: shadows cost a third of the overview. Draw them with fewer samples on a phone; fade every pattern out before it is as small as a pixel.
4. **Shaders ready before they are needed.** *Check:* no new program after the first ten seconds of a walk.
5. **Try the first picture**: hide what a first view does not need until after it.

*Risk:* The Flats' numbers are of a smaller world. If the whole picture takes 200 ms, keeping it still leaves a stall at each retake. Then the far ring is kept apart from the near one.

### Phase 2. Look

One change at a time, the same ten views before and after (`tests/gpu/survey.mjs`), beside photographs from the archive.

1. **Bring the shared light up to The Flats'**: `light.js`, `sky.js`, `atmosphere.js`, `post.js`, the `skyvis.js` cure. *Keep ours where it is ahead*: guidebook 5.39, walls and trees close up.
2. **Roofs**: dark enough to show their pattern, the real tone of each roof read from the aerial, parapets with thickness. By year: pale membranes only from 1976.
3. **Ground**: asphalt without violet, lawns with mowing, wear and variety, walks flush with the grass.
4. **Brick and windows** from `shared/render`, a tone for each building read from its photographs, not one orange.
5. **Trees**: far cards made from our own trees; no black crowns, no loose shards.
6. **Dusk and night**: gold, rose, blue, night; windows lit unevenly.

*Check:* percentiles of brightness against a photograph of the same hour for the overview, Tech Tower, Tech Green, Grant Field and one street. Cost within a quarter of phase 1's.

### Phase 3. Load

1. **Make the geometry once.** Start with one precinct, the Hill: its walls, roofs and ground as one binary file, against today's way. Go on only if it is at least three times faster and looks the same.
2. Then heights and streets, then the campus by tiles: the opening view first, the rest behind it, old years when asked for.
3. A finished still of the opening view on the page from the first second.

*Risk:* geometry depends on the year. A tile holds each building's years and the shader hides the rest, as cells do now; the ground is one surface for each period.

### Phase 4. Accuracy and detail, the whole campus by one method

1. **From above, everything**: one contact sheet, each of the 223 standing buildings without parts, model beside aerial, with the difference in outline and height as numbers. Sort by error times nearness to where people walk. **This list decides the work, not memory.**
2. **Massing by program** from the raw lidar: planes, penthouses, plant, courtyards.
3. **Facades as data**: bays, floors, window size, bands, door, material. One general routine; the photograph squared up, a few numbers read off. The 60 most walked past first.
4. **Bring back what The Flats measured**: Grant Field, the Edge and Rice Centers, the halls beside the field.
5. **By hand**: the Hill's old buildings and those that are gone, from photographs with solved cameras.

*Check:* no difference over 0.5 m from above; each hand-made building beside one photograph through its own camera. A wall no picture shows stays plain.

### Phase 5. The old years

One sheet of nine eras from one camera first; then the periods with the worst faults (1925 shows modern car parks as marks in the grass). The evidence lists named at the top feed this phase.

### Beside them all: a simpler page

- First sight: the picture, the year, the row of years, and three words: **Tour, Walk, Search**. All else behind one menu.
- The tour card waits until asked. "Best viewed on desktop" goes once phase 1 is met at phone size and in Safari's engine.
- One guided tour, not several entrances to it. Changing the year never moves the view.
- The saved places are checked from the buttons themselves, at phone size, in nine years.
- *Kept:* the Yearbook, directions, the Wreck, the link that carries the view, Back closing the last thing opened.

This takes things off the front that the owner asked for at other times, so it is **shown as pictures first and built once the owner agrees**.

## 4. Rules for each step

1. Measure, change one thing, measure again in turn. Write both numbers here.
2. Look at every picture. Read the console first.
3. Every photograph, overlay and render goes in the archive's `work/` on the day it is made.
4. Nothing guessed; what is assumed says so.
5. `python3 tools/stamp.py gatech` and the usual tests before each commit.

## 5. Not proved yet

- **No figure here is from a real phone.** Safari's memory limit and heat are known only from the other two projects.
- How much the kept picture gives with this much traffic.
- That ready-made geometry loads as fast as the profile suggests. Phase 3 starts with a trial for that reason.
- The number of facades 60 is a judgement of what one sees on foot; the list in phase 4 may change it.

## 6. Log

- 29 December 2026: measured, surveyed, planned. Archive: `the-flats-photos/work/`.
- 29 December 2026, phase 1, steps 1 and 2 (the kept picture; smaller while moving). `tests/gpu/turn.mjs`, old and new in turn, twice each, middle values:

  | | Old | New |
  |---|---|---|
  | Phone size, at rest | 83 and 100 ms | 16.7 and 16.7 ms (60 a second) |
  | Phone size, turning | 133 and 117 ms | 67 and 67 ms (15 a second; goal 30) |
  | Desktop, at rest | 217 and 200 ms | 50 and 50 ms (20 a second; goal 30) |
  | Desktop, turning | 250 and 233 ms | 183 and 183 ms (5 a second; goal 15) |

  Kept against whole: at most 0.05 % of pixels differ. Phone heap 197.6 MB (197.5 before). Keeping needs one more full-size buffer.
  Known: on a phone the Ramblin' Wreck's shadow goes while the view stands still, and trees do not sway then.
  Tried and taken out, no gain: letting the walkers' shadows lag while turning on a slow computer.
  Next: turning is all shader cost, so step 3.
- 29 December 2026, phase 1, **graphics memory** (new: found by counting it in Safari's engine, `tests/gpu/safari.cjs`; Chrome had hidden it).
  The buildings' corners are kept once, with an index (`shareCorners`, `buildings.js`): only 37 in a hundred were distinct. Edges on touch screens are smoothed 2 times, not 4, as in The Flats.

  | | Before | After |
  |---|---|---|
  | Settled / after four years (before the edges' change) | 587 / 734 MB | 472 / 540 MB |
  | Phone heap | 197.6 MB | 181.7 MB |
  | Phone size, turning (Chrome, twice each) | 67 ms | 50 ms (20 a second) |

  The corners change no pixel in eight views (`tests/gpu/same.mjs`) and cost 0.3 s of loading at most. Still the largest: three land maps of 22 MB each, streets 94 MB, contact shadows 40 MB.
  **A warning on timings in Safari's engine here**: pictures sometimes took seconds, then the same page ran at 85 ms. The Mac has 8 GB and was short of it. Trust the memory count; time only in Chrome, or after several steady runs.
- 29 December 2026, phase 1, **contact shadows** (`buildSkirts`, `buildings.js`): their corners shared too, two a step instead of six, each ground height worked out once.
  No pixel changes in eight views (`same.mjs`). Graphics memory, settled, 440 MB (472 before this and the edges' change). Phone heap 181.6 MB.
- 29 December 2026, phase 2, **the light, the colours, the ground** (guidebook 5.40). The Flats' light and finish; lawns, leaves and asphalt set against dated
  photographs; roofs no longer burnt out; paving and bare ground read from the county's photographs instead of lawn everywhere.
  Desktop, turning, `cost.mjs`: old 223 and 252 ms, new 200 and 215 (the ground drawn last paid for the light). Phone size, turning: 67 ms old and new that evening.
  Graphics memory 446 MB settled, 474 after four years (540 before). Phone heap 181.6 MB.
  **Timing**: macOS's own services were busy that evening, so compare only runs made in turn. A page takes some 15 s after its first picture to settle and keep it.
  Open: bare ground close up is smeared; trees black at dusk; roofs from straight above need their machinery; tennis courts on the Peters deck are one slab.
- 29 December 2026, phase 3, **loading, first step** (guidebook 8.17). First picture, published and new in turn, twice each (`geometry.mjs`, Chrome on this Mac, served locally):

  | | Published | New |
  |---|---|---|
  | Desktop | 23.4 and 22.7 s | 15.2 and 14.2 s |
  | Phone size | 21.5 and 21.1 s | 14.5 and 14.9 s |

  Same geometry to the byte (4,783 arrays); the land maps are drawn by another painter, so only looked at (eight views, no difference seen).
  Goal is under 8 s, then 4: not there. Left: some 12 s of arithmetic in `build`, 2 to 3 s of shaders.
  Graphics memory, both versions with the same tool: 446 / 511 MB published, 465 / 507 new. The count moves by some 20 MB with the drawing size of the moment;
  **the 474 logged above for four years was a low reading**.
- 29 December 2026, phase 3, **step 3: the opening view as a finished picture** behind the loading words (`tests/gpu/opening.mjs` makes the two; `index.html` shows one).
  On the screen 1.4 s (desktop) and 2.0 s (phone size) after opening, served locally; the live view then fades in on the same lines. Only when the page opens on that view, in
  2026, at the opening hour; any other link has the plain screen. **Make the two pictures again after any change to the look or to `MAIN_VIEW`.** The model itself is no sooner.
- 29 December 2026, phase 4, **step 4: the stadium is The Flats'** (the owner: "The stadium should line up exactly with the flats"; then: "Stadium quality. Apply it across the entire campus"; guidebook 5.41, 8.18).
  Checked by numbers: 20 years from 1906 to 2026, every mesh the same, the ground within 4 cm. With it the nine halls east of the field, the survey's ground, every tree of those blocks,
  brick that is brick-coloured on the whole campus, and no more corner stones that no picture shows.
  First picture on a busy machine, in turn: published 24.4 s, new 37.3 s, and 25.6 s once every shader was built once. Phone heap 224 MB (181 before; budget 250).
  **Next: the same standard for the rest**: walls measured on photographs as data (`fac`, then `hallParts`), building by building, the most walked past first.
- 30 December 2026, phase 4, **step 5: the rest of the campus, first 82 buildings** (guidebook 4.30; `evidence/facades/group-d.md`). Library, Clough, Klaus, Tech Square, the dormitories,
  the laboratories, Kendeda, Marcus, the recreation center, and the fraternity houses with roofs from the survey. Phone heap 226 MB (224 before; 8.19).
  Building the model takes some 2 s longer. **Not finished**: buildings with no picture yet are listed at the end of `group-d.md`; most walls no picture shows are carried from those seen.
- 30 December 2026, later: every fitted roof checked for gaps, four found cut short and refitted; the Baptist centre added from ten dated photographs in the archive (guidebook 4.30.1, playbook 133 to 136).
- 30 December 2026, phase 4, **step 6: the campus measured from above** (guidebook 4.31). Roof area within 1 m of the 2018 survey, 386 buildings: 40% before, 91% now. The ground is the survey's under the
  whole campus. McCamish Pavilion and the Coliseum rebuilt from measurements; Couch, Emerson and the Catholic Center from photographs. The stadium is still The Flats' (`stadium_same.mjs`: every mesh, 20 years).
  **Not finished**: walls no picture shows; decks' ramps; roofs under trees.
- 30 December 2026, phase 4, **step 7: what the survey and the photographs say of the years** (guidebook 4.31.1). The survey is of 22 April 2019. Four lost buildings and two earlier chapter houses added, the Student Center split into 1970 and 2022,
  some thirty years corrected (Phi Sigma Kappa's house was shown only in 2026; it stood by 2010). Every campus building dated by the automatic reading was looked at.
  **Not finished**: the Student Center's new walls (no picture), the same look at buildings off the campus, Peterson Hall (no outline).
- 30 December 2026, phase 4, **step 8**: Weber (32 prints of 1966 to 1968), Kappa Sigma, Sigma Phi Epsilon and Phi Kappa Tau drawn; the tennis hall's arched roof.
- 30 December 2026, phase 4, **step 9**: nineteen older halls drawn from their photographs, doors, porches, arches and stone (list and sources: `evidence/facades/group-d.md`); four roofs fitted (Hinman's vault, O'Keefe, Daniel, the Academy of Medicine, whose outline moved 1 m).
  Buildings that went up in parts keep their parts in the old years (guidebook 4.31.3). Heights: 91% of the roof area within 1 m of the survey of April 2019.
  **The archive has no outside picture of any campus building still undrawn.** The rest (some 85, half of them decks, sheds and houses) need new pictures first.
- 30 December 2026, phase 4, **step 10: new pictures** (guidebook 4.32). Some 350 pictures and plans found and filed in the private archive. Peterson Hall modelled from its floor plans; Zbar, Nelson-Shell, Maulding, the Fourth Street houses, Tenth and Home,
  Molecular Science, Stamps Health, the Student Center's wing, North Avenue's recreation center and Alpha Delta Chi drawn.
  **Not finished**: buildings with no picture (end of `evidence/facades/group-d.md`); sides carried from those seen; wrong heights on some decks.
- 30 December 2026, phase 4, **step 11** (guidebook 4.33): George and Scheller Towers with their base, 75 Fifth Street, the Reck Garage, the Veterans Resource Center; the Student Center's wing redrawn with upright columns; Champions Hall in brick; blinds that differ from window to window.
  The Caddell Building of 2015 with its canopy, slat by slat.
  Open: the raised walk by the Veterans Resource Center, Champions Hall's glazed corner tower.
  `tests/gpu/stills.mjs` run after step 11: desktop under 0.05%; phone 1.0% (overview) and 3.5% (North Avenue) of pixels differ by over 12 of 255, 0.3% at most by over 40, the same before the step: open.
- 30 December 2026, phase 4, **step 12** (guidebook 4.34): ten buildings at a wrong height put right from the survey; heights now 92.1% within 1 m. No large campus building's middle is over 0.7 m off.
- 30 December 2026, phase 4, **step 13** (guidebook 4.35): Couch with its steps and arched doors, Architecture West's open stair and terrace, 760 Spring Street's front.
- 30 December 2026, phase 4, **step 14** (guidebook 4.36): every campus building compared with nine flights of the county; rebuilt houses and wings given their years; Phi Gamma Delta from its photograph.
- 30 December 2026, phase 4, **step 15** (guidebook 4.37): small outlines one floor high instead of 7 to 9 m; Paper Tricentennial's entrance.
- 30 December 2026, phase 4, **step 16** (guidebook 4.38): the years 1911 to 1965 from the city's atlas of 1928: real houses for the 1,100 invented ones (4,955 buildings in 1928, not 2,193), 114 lost streets, 30 stretches of
  later streets out of 1928. Next: the houses of 1928 to 1949, then the urban-renewal map of March 1965 for each house's end.
- 30 December 2026, phase 4, **step 17** (guidebook 4.39): 1949 to 1965 on West Campus's land from the clearance map of March 1965: 613 buildings in 1965, not 68, on its own streets.
  Next: the houses built between 1928 and 1949 outside that map, from the photograph of 1949; then 1973 and the county's flights tile by tile.
- 30 December 2026, phase 4, **step 18** (guidebook 4.40): March 1949 building by building from its photograph: 205 buildings added, 142 houses gone by then, the two housing projects as built, three lost dormitories.
  Next: the county's flight of 2000 (buildings missing along Spring and Williams Streets), then its later flights tile by tile, 1973, and the parts of 1949 not yet read.
- 30 December 2026, **the site closed on the owner's iPhone** (guidebook 8.21): the loading peak brought from 1,703 + 1,661 MB (page, graphics) to about 1,000 + 860, below or at the version of 15 December that opened there; small parts
  streamed round the camera, lost buildings only in their years. `tests/gpu/memory.cjs` holds it. Then step 19 again (the photograph of 1960: readings in the private archive, `work/2026-12-30_photograph-1960/readings60.md`); then the streets by year.
- 30 December 2026, phase 4, **step 19** (guidebook 4.41): the photograph of 1960 and the county's flight of 2000: 563 houses stand until 1960, 50 lost buildings and Herndon Homes added, the atlas of 1928 moved onto its roofs, a dozen wrong years put right.
  Next: 1973 and the parts of 1949 not yet read.
- 30 December 2026, phase 4, **step 20** (guidebook 4.42): the county's later flights: 69 first years, four ends, ten outlines with no building, five missing buildings, the North Avenue Dining Hall of 2011.
- 30 December 2026, phase 4, **step 21** (guidebook 4.43): every outline the map alone had dated read on six flights: 665 first years, 123 ends, 133 outlines with no building; the Westin, twenty downtown years, ponds and the Olympic park by year.
- 30 December 2026, phase 4, **step 22** (guidebook 4.44, 8.22): roofs of 2022 with no outline, over the whole area: 281 buildings and wings added, 40 ends, 20 outlines with no building, roof colours taken in shadow put right; phone heap 248.5 to 219.8 MB.
  Next: 1973 and the parts of 1949 not yet read; the small outlines dated by `gen_aerial.py` alone.
- 1 January 2027, phase 4, **step 23** (guidebook 4.45, 4.46): the rest of the photograph of 1949, the small outlines, and the federal flights of 1972, 1978 and 1988. The model shows 10,782 buildings in mid-1949 (6,013 before), 6,361 in 1973 (4,451 before).
  Next: what was built after 1949 and gone by 2000; streets moved between 1949 and 2000; the outer squares of 1949.
