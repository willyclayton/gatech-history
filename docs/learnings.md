# What The Flats and Wrigley learned, for the campus

Written 29 December 2026 from the notes of two sister projects, for use here. What to do with it, and in what order: **`docs/game-plan.md`**.

| Project | What it is | Its own notes (read them for the detail) |
|---|---|---|
| **The Flats** (`../the-flats`) | Grant Field in any year; cut from this repository on 23 December 2026, so its code drops in most easily (three.js r170, no build step, metres, same frame) | `docs/next-place.md` (written for this campus), `docs/look.md`, `shared/render/README.md`, `tools/measure/README.md`, `evidence/grant-field/present-day.md` (one place measured from start to end) |
| **Wrigley** (`../wrigley`) | Wrigley Field, 1914 to 2025 (three.js r187, TypeScript, Vite, feet): take the ideas, not the files | `research/LEARNINGS.md`, `research/realism/rendering.md`, `techniques.md`, `light.md` |
| **The photo archive** (`../the-flats-photos`, private) | Every photograph, drawing, map, newspaper and marked-up sheet | its `README.md` |

How to read this: each section is one of the owner's problems. **[F]** is from The Flats, **[W]** from Wrigley, **[here]** was measured on this site on 29 December 2026.
Figures are those projects' own unless marked [here]; an idea neither has proved says so.
Add new lessons under the right heading. Never renumber.

---

## 1. The ten that matter most

1. **Keep the still picture; draw only what moves.** The largest speed gain either project found [F]. Section 3.1.
2. **Do not build the world in the visitor's browser.** Ours takes about 20 s to a first picture, most of it making geometry [here]. Section 3.3.
3. **Measure everything before drawing anything.** Nearly all lost time went into drawing from a guess and correcting by eye; what was measured first was right the first time to about half a metre [F].
4. **Compare from straight above, beside the aerial, on the first day.** One such picture showed more faults than weeks of views from the ground [F].
5. **Sort the buildings first**: those that stand today are nearly automatic from lidar and aerials; keep hand work for those that are gone and those people walk up to [F].
6. **Light, contact shade and variety make it look real; more geometry does not** [F, W].
7. **Test from where a visitor is**: the site's own buttons, at phone size. Every check from research cameras missed views that stood inside a wall for 81 years [W].
8. **Compare numbers of patches, at the photograph's own hour**, never impressions [F, W].
9. **Nothing guessed.** No date, no shape, no sign wording without a source. Made-up detail looked wrong as well as being wrong, and was taken out [F].
10. **A shader that fails is silent.** The page loads, an object is missing, and the page looks *faster*. Read the console before the picture, and the picture before the number [F, W].

---

## 2. Where we stand against The Flats [here]

The owner's MacBook Pro (i5-7360U, Iris Plus 640, 8 GB), real graphics card, Chrome headless, both sites served locally on 29 December 2026. A phone's *size* on this computer is not a phone.

| | Campus | The Flats |
|---|---|---|
| First picture, phone size | 21.6 s | 7.6 s |
| First picture, desktop | 20.0 s | 8.8 s |
| `?bench`, phone size (six views) | 50 to 100 ms: 10 to 20 a second | 16.7 ms: 60 a second |
| `?bench`, desktop (six views) | 100 to 217 ms: 5 to 10 a second | 50 to 100 ms: 10 to 20 a second |
| View turning, phone size | 117 ms (about 9 a second) | 16.7 ms (60 a second) |
| View turning, desktop | 250 ms (4 a second), stalls to 2 s | 67 ms (15 a second), stalls to 0.3 s |
| Draw calls, phone / desktop | 323 to 390 / 571 to 723 | 17 to 79 / 81 to 325 |
| Files, transferred | 15 to 17 MB | 11 MB |

Read it with care: The Flats draws far less world, and at rest its figures are of the kept picture. The turning rows were taken with photographs downloading in the
background and each once, so trust the size of the gap and not the last digit. The other rows were taken with only light work beside them.

**What a frame costs here** (`?bench=parts`, phone size; steps of 16.7 ms because of the screen's beat):

- Overview, 100 to 117 ms: two thirds of the pixels 33, shadows 33, buildings 33, ground 33, streets 17. Trees, cars, lamps, traffic, people and grass: nothing one can measure.
- On foot, 67 ms: two thirds of the pixels 33, trees 17, streets 17. The rest nothing.
- So **pixels and shaders are the cost, not triangles.** Thinning more objects will not help. (The parts overlap and do not add up.)

**Where the first 20 seconds go** (profiled, which slows it to 47): `build()` in `main.js` is about two thirds. In it `buildBuildings` 10.7 s, `heightAt` 6.1 s, `buildRoads` 5.8 s,
`buildCatalog` 3.0 s, `buildSkirts` 2.2 s, `splitMesh` 2.1 s. The data had arrived by 4 s.

---

## 3. Speed

### 3.1 The kept picture [F]: `keepStill`, `movers` (`gatech/js/main.js`), `layers`, `layersFine` (`shared/engine/post.js`)

- When neither camera, year, hour nor weather has changed for six frames, the whole picture is drawn once and kept with its depth. After that only what moves is drawn over it.
- `keepStill` makes a key of everything that changes the picture; `movers()` lists what is drawn live. **Anything new that moves goes in `movers()`; anything that changes the rest goes in the key.**
- On a phone always; on a computer when 15 of 20 pictures take over 50 ms (`feelSlow`), remembered for the visit.
- While turning, the picture is drawn at 0.75 of its size, 0.62 on a phone already slowed, and sharp again when it stands.
- By day the kept picture is held with and without the sun, so moving things still throw shadows on it. Against the whole picture 0.01 to 0.6 % of pixels differ.
- **Never let the page itself move a phone's camera.** A slow idle turn meant the kept picture was never used, while the benchmark, which holds still, said 30 a second.
- Things that finish late (sky light, horizon colour) must ask for one new picture each, not one a frame.
- Wrigley's cousin: the sun's shadow map in two parts, still things drawn once and copied, moving things on top: 130 to 160 drawings for 680 (`sunmap.ts`).

### 3.2 The frame

- **Phones heat up.** The owner's iPhone falls to a third of its speed after 10 to 25 s of full drawing, even at 15 frames a second [F]. Measure early, late and after a rest [W].
- **Graphics memory kills the page**, and the browser says nothing: an iPhone lost the picture at about 440 MB [F]. The big spenders were large ground maps and trim on far buildings; 310 to 180 MB by cutting them.
- **Sharpness is the last thing to give up on a phone.** The owner's drew a blur of 325 x 558 while running at 60. Let shadows and crowd figures go first [W].
- One small drawing cost that iPhone about 0.01 ms, a million triangles 3.4 ms (a rough fit) [W].
- Join small still parts with one material once a year is built: 1,302 drawings to 850 with the same picture (`batch.ts`); sorting by shader cut shader changes from 342 to 97 [W].
- Three.js randomly pays for lights that are off: nine floodlights were worked out by day at no strength [W].
- Shaders made on first approach freeze the picture (0.9 to 1.4 s). Make them ready behind the scenes (`warm.ts` [W], `compileAsync` [F]). Check: no `linkProgram` calls after the first ten seconds.
- Taking shadows away remakes every shader: 27 s of standstill [F].
- Nothing kept for a year gone: make room *before* building the next (`makeRoom`); find leaks by what living years draw, not by lists [W].
- A time budget for a frame works only if each step in it is short. Yield by work done, not by pieces [F].
- three.js's loop ends for good at the first thrown error: catch it round each frame [F].
- A line that kept drawing "until the eye has adjusted" restarted itself and made a real phone draw everything twice. Automated browsers skipped it, so no test saw it [W]. **Hide `navigator.webdriver` in one test.**

### 3.3 Loading

- Neither project has done the largest step, which follows from section 2: **make the geometry once, on our machine, and ship it as binary by area.** (An inference from the profile, to be proved on one precinct.)
- Wrigley notes a Manhattan project cut its load from 48 to under 20 s by working on workers and far pictures (second-hand).
- The Flats loads faster chiefly because its data was cut to what can be seen: 3,482 building records to 685, outside view 1,094 to 536 thousand triangles.
- Show something real at once: The Flats opens on a period front page while the model loads (`arrival.js`, `paper.js`). For us, a finished still of the opening view.
- Real bodies and other extras come after the first picture, with plain stand-ins until then [W].

(30 December 2026 [here]: the loading peak closed the page on an iPhone. Measure the page's and the graphics process's own footprint in Safari's engine, `tests/gpu/memory.cjs`; counting WebGL calls missed a gigabyte. Hold only what is near and of the year shown: guidebook 8.21.)

### 3.4 Timing honestly

- Old and new in turn, twice. One reading said 81 ms; the computer was busy. In turn both were 59 to 60 [F].
- A warm processor ran at 61 % of its speed. Take the fastest of several [F].
- Check that the camera really moved: scripted events once timed a still picture [F].
- Know what the copy you compare with is: one folder was an old snapshot [F].
- Do not judge by draw counts from `perf_phone.js` alone: heap is not graphics memory, and software timings hid all of section 2.

---

## 4. Architectural accuracy

### 4.1 The order of work for a place [F]

| Step | Do | Tool (in The Flats) | Done when |
|---|---|---|---|
| 1 Frame | one origin, one zero for heights, written down | `tools/measure/place.json` | a known corner agrees in aerial, survey and map to 0.5 m |
| 2 Fetch | raw lidar, every aerial year at 0.1 to 0.15 m, maps, every photograph | `lidar_get.py`, `aerial_crop.py` | nothing more is fetched one at a time |
| 3 Date | one sheet of all years for each yard or roof | `aerial.py years` | a table: thing by year |
| 4 Measure | height map printed as numbers, sections, corners | `height_map.py`, `section.py`, `aerial.py grid` | corners and heights **in the evidence file before any code** |
| 5 Prove | fitted lines laid over the aerial | `aerial.py rows` | they fall on it |
| 6 Draw | a table of data, one general routine | | |
| 7 From above | render beside the aerial | `aerial.py beside` | nothing differs by over 0.5 m |
| 8 From a photograph | solve its camera, same view, same hour | `photofit.py`, `shoot.cjs`, `photo.py beside` | only small differences left |
| 9 Look | light, surfaces, trees | `shared/render` | tones agree in numbers |
| 10 Other years | the same shots before and after | | years not meant to change have not |

Steps 2 to 5 need no rendering. Do them for the **whole campus at once**.

### 4.2 Three kinds of building [F]

- **(a) Stands, unaltered**: outline and roof planes from lidar, by one program, checked on one contact sheet.
- **(b) Stands, altered**: the same plus a sheet of years.
- **(c) Gone**: photograph by photograph, an old oblique with a solved camera tied to neighbours that still stand.

**Detail by how near one comes**: a full facade within some 60 m of where one can stand; brick and window bands to 300 m; beyond, a plain block with the right roof tone.

### 4.3 Facades [F, W]

- **A facade is data, not a model**: bays, floors, window size, sill, stone bands, a door; one shader draws it (`shared/render/elevations.js`, `halls.js`, `hallParts.js`). A few minutes each once the photograph is squared up.
- Wrigley's walls are a panel per storey, each with an opening kind and a material, worked out in the shader in real units (`houses.ts`, `modern.ts`): no pictures, and draw calls and triangles stayed level.
- Glass buildings are their own kind: curtain wall, strip window, shop, balcony. Coated glass mirrors about a fifth of the light, plain glass a twentieth. Glass is the hardest thing left in both projects.
- **An outline is not a massing.** A map gives a tower and its podium one outline. Build volumes clipped from it.
- Look at the enlarged aerial before fitting an arc: "curves" were straight pieces turning 22.5 degrees [F].
- Draw only what a picture shows; leave a wall no picture shows plain.

### 4.4 Sources, and how far to trust them

| Source | Good to | Beware |
|---|---|---|
| USGS lidar 2018, raw points | 0.1 m in height, 0.3 m in place | hidden places have no points; seats read as "ground", decks as "building" |
| County orthophotos | 0.2 to 0.5 m on the ground | high things lean by metres; fix heights by the survey; winter flights show last year's paint |
| A photograph with its camera solved | 0.3 to 1 m | needs points at several depths |
| USGS and Sanborn maps | 2 to 5 m | shape and order, not metres |
| A text | a year, a number | no shape: `how: 'placed'` |

- A plan's date is not the date built. The first aerial compared is not the first year a thing stood.
- File names, upload dates and unset camera clocks (1 January, about noon) lie. Date a picture by what stands in it.
- A piece known "by 1919" starts in 1919. A photograph can also lengthen a thing's life.
- One outline can be two buildings of different years: check a numbered list (our Fact Books).
- Rooftop plant measured in 2018 needs a rule for old years: The Flats leaves it off buildings of before 1960 until 1965.
- **Ground first.** A grid of 1 to 2 m, a surface for each period, one function that takes the *year*, with no default: a call that forgot the year silently got the old ground.

### 4.5 Solving a photograph's camera

- Read the lens from the EXIF and hold the fit near it. Lens and distance trade: one fit stood 19 m wrong with small errors everywhere [F].
- **Add one far tower of known height.** It settles both [F].
- A camera solved with an assumed height cannot prove that height [W].
- A scan can be stretched by 10 to 20 %: free the ratio of its scales, or check a circle [F, W].
- A solved camera belongs to one size of its picture [F].
- A sight line is a direction, not a place: cut it with a known plane, or ask the survey [F].
- Let uncertain roof heights float; a survey's roof height is a middle value, not the eave one clicks on [F].
- Two photographs beat one [W]. A sharp picture of the *empty* place is worth a day's search [F].
- A black or brown frame means the camera is inside something [W].

### 4.6 Finding what is wrong

- Ask first **which mesh a pixel belongs to** (`shared/render/tools/which_mesh.js`; `pick.mjs` in Wrigley). Half the faults were in another mesh than the one suspected.
- After measuring a part, look for whatever else still draws it.
- A fault in every year is in the code; in one year, in the data. A sheet of nine eras from one camera shows which.
- Check geometry without a browser, in seconds: `soft.mjs`, `clash.mjs` [F]; `holes.mjs` (surfaces that vanish from behind, pieces joined to nothing), `views.mjs`, `taps.mjs` [W].
- After changing a generator, run it.

---

## 5. Realism

### 5.1 Light, first

By eye, the order of gain is light and contact shade, then true colours, then edges with thickness, then fine detail [F].

- **A lower sun gained the most and cost nothing** [F].
- **Contact shade darkens the sky's light only.** Each opaque pixel writes the sun's share into alpha; the shade leaves it alone. Two sizes: 0.8 and 4.5 m [F].
- **A shadow's edge widens with distance** from what casts it (`sunSoft`), near map, computers only [F].
- **White needs a long shoulder**: white paint in sun is about 205 of 255, not 231 [F]. *Our white roofs are this fault, or their colour, or both.*
- **Darken first.** Roofs were invisible under any pattern until their colour fell by a third; most outdoor things are darker than one paints them [F].
- Roofs before 1976 are darker than today's: pale membranes came later [F, W].
- **Haze from above looked like fog on the ground**: a layer some 120 m deep with a soft top, bluer than the horizon, little sun in it [F]. The last of the ground is blue haze a third darker than the sky [W].
- Shaded walls: bounce must respect shadow, and sky fill must not be tuned to one photograph; photographs disagree [W].
- **Sun against open shade is 9 to 11 to 1** in two published meter readings; Wrigley's was 5.6 to 1 and looked flat. It went to a stronger sun (4.4 to 5.8) and a weaker sky fill (0.78 to 0.42), and its sunlit turf then matched the photograph to 1 part in 255 [W]. Do it one step at a time: views under roofs can go black.
- Undersides of roofs take their light from the ground below them [W].
- Compare by percentiles of brightness (1, 5, 25, 50, 75, 95, 99), photograph against render: a table shows at once whether shade, middle or white is wrong [W].
- Match hour and weather before comparing. An overcast picture against a sunny render means nothing [W].
- Lamps have their period's colour (bulb, mercury, sodium, LED) [W]. Night floodlight must stop at walls [W]. Dusk goes gold, rose, blue, night, by the sun's height [F]: *ours is brown.*

### 5.2 Surfaces: `shared/render/` [F]

Written to be copied: `surface.js` (concrete, stone, steel), `brick.js`, `windows.js`, `turf.js`, `standins.js` (far trees), `woods.js`, `elevations.js`, `rings.js` (parapets), `contact.js`, `loose.js`, `netting.js`, `edge.js`.

- Every pattern **fades to its own mean before it is as small as a pixel**. This is what ends shimmer.
- Work in metres. Match the parts (clay, dark bricks, mortar), not the average: right on average was bright orange close up.
- A brick wall's mean must be equal near and far.
- Give every edge thickness: parapet, coping, window reveal. It matters more than texture.
- **Fill the ground round the subject.** Neighbours, trees in clumps, parked cars and dark roofs did more for the far view than any work on the subject.
- Asphalt pictures carry a violet cast, doubled by blue sky light: take the colour out and tint it yourself. *Ours still has it.*
- One tile of noise shows as a grid from the air. Read it twice, turned, at sizes that share no measure.
- Streaks under sills, soot under cornices, a tone shift per building: no extra drawings, one or two noise reads. General wear is an assumption and is said to be one; a *particular* patch or sign needs a photograph [W].
- Wear that suits a pier (0.3) is blotches on a long wall (0.12).
- Cost of all these surfaces and the new light in The Flats: 40/37/54 ms to 50/38/66 ms, so **bring the speed work first**.

### 5.3 Trees, ground, streets

- Far trees: each kind photographed once from four heights, drawn as one card lit by its own facing; divide the small copies by alpha, or every tree gets a dark outline [F].
- Leaves thin out with distance because small copies lose coverage: rescale alpha at each size (from the literature; Wrigley's note proposes it and does not show it built).
- Leaves follow the date: open from late April, yellow from mid September, gone by mid November (general climate, an assumption) [W].
- Many leaves on one flat card read as one huge leaf: small twisted cards of three or four [W].
- Trees need a last year as well as a first [F].
- **Cut surfaces out of each other; do not lay one over another.** Three centimetres apart tears into patches from afar [F].
- Lay flat things on the drawn triangles, not on the smooth height they stand for [F].
- At junctions cut kerbs, lines and walks at each other's edges and round the corner [F].
- Depth offsets multiply with slope: from the air roads were drawn over walks in every year [W].
- What a shader hides, hide from the sun too, or phantom shadows lie on the lawns [F].
- Open sheets must cast shadows from both sides [F] and be drawn from both sides, or things on them float [W].

### 5.4 People and movement

- Set down everything with a soft shade under it. Give people their height from the ground as drawn [F, W].
- Rows and columns give a crowd away: shift each row and each person [W].
- Drive nothing through the eye, and check a street view in an early and a late year against the lanes [F, W].
- Walkers: smooth the path first, then set a party side by side along it [F]. Traffic rules are checked by a counter, not by looking (`simcheck.cjs` [W]).

---

## 6. Navigation and use

- **Choosing a year must not move the camera.** The view is the visitor's; only their press on a place moves it [F].
- **One guide, not three.** Wrigley had three overlapping tours; the owner asked for one button and thirteen stops in under two minutes [W].
- **A tour is one movement**: cuts to close-ups read as jumps [F]. The visitor's hands never stop it [W].
- One press does one thing: the press that closes a panel must not also choose what lies under it [W].
- Back closes what is open, the last first; Escape goes from the top down (ours does; keep it).
- **The link says what is on screen**: year, place, hour, open panel. A bad link opens as near as it can and says so [W].
- Read the state the Back entry brings, not its address [F].
- A place to stand is computed from the thing it stands on, never typed in: a stand rose 3.6 ft and the view was left under it [W].
- What a view is named for must fit a phone's narrow picture, about 43 degrees across [W].
- A tap on a wall means a few metres in front of it; no spot without headroom; if none fits, stay put [W].
- Where a new control is tempting, look at The Flats' page: a year, a row of years, three places to stand, five words. *Ours shows about sixteen controls on first sight, with a card over them.*
- Test every fallback from a visitor's place: the picture for slow machines had its own faults [F].

---

## 7. How to work

- **Borrowed code**: only with a licence that allows it, its notice kept beside it. No licence shown means no copying. Looked at and refused for size: `@takram/three-atmosphere` (tables of 8.4 MB each), `ez-tree` (4 MB) [W].

- Let a helper take a **whole subject** from fetching to a table of numbers with pictures; one person or agent alone changes the drawing code [F].
- Brief photo surveys by subject, not by era, in one format: what the model shows, what the dated photograph shows, what to change, UNKNOWN where nothing settles it [W].
- Write a number down with its source the minute it is read; what was only remembered had to be measured again [F].
- Look at each overlay and picture oneself before joining work.
- Render from a frozen copy: editing while a page loads gives half of each [F, W].
- Ask one page load for many views (`shoot.cjs` [F]); wait until the slowest part says it is ready.
- Never two batches into one folder [W].
- **Keep photographs in the archive.** Wrigley's own notes record that its picture folder is not in git and could not be fetched again in full.

---

## 8. Shader and code traps

- `cast` is a reserved word in GLSL 3.00; no backticks in a GLSL comment inside a JS template [F, W].
- Two materials with different text need different `customProgramCacheKey`s; raise the key when the shader changes [F, W].
- At most 16 vertex attributes: beyond it the object vanishes [W].
- Functions that use the scene's lights go directly before `main` [F].
- three.js r170 drops the filter given to a 3D target: set it on the texture, or sky light comes in blocks [F]. Ours had this fault until 29 December 2026.
- Half-float buffers top out at 65,504: clamp to 3e4 or a glint becomes a black square [W].
- `PMREMGenerator.fromScene` returns a target: dispose the target [W].
- On shapes thinner than a pixel, blended values land outside their ends: use `flat` and clamp [W].
- A material with vertex colours on a shape without them draws black [W].
- Triangulate outlines; a fan folds as soon as the shape is hollow [F].
- Code patched into three.js's chunks must stop with an error if the chunk has changed. An upgrade from r170 is a job of its own.
- `heightAt` takes the year fourth and `floorAt` third (in The Flats): mixed up, they give heights that look right [F].
- **Measure the whole model against the survey from above, not building by building** (guidebook 4.31): one picture of heights found a ground 2 to 3 m too low that weeks of looking at buildings had not. Fix the ground first; most "wrong roofs" were that.
