# Rendering plan: detail where the camera is (11 December 2026)

> Replaced on 29 December 2026 by `docs/game-plan.md`, phases 1 to 3. Kept for its figures.

Asked for by the owner: a better experience for the visitor; detail matters only where the camera
is close, and close up it must look very real. Nothing here is built yet. Each step names what it
changes, how it is checked, and which model it suits. When a step is done, write it into the
guidebook (section 8 for speed and memory, 5 for looks) and mark it here.

## 1. Where the page stands

From `tests/perf_phone.js` on 10 December (an iPhone 13's settings, `medium` quality):

| What | Triangles in the scene | Note |
|---|---|---|
| Parked cars | 14.7 million | 4,910 places, four eras' meshes; one era is drawn a year, so about 3.7 million a frame |
| Trees | 6.0 million | about 20,000 trees, every one at full detail |
| Lamp posts | 2.1 million | 6,170 places, two eras; about 1 million a frame |
| Buildings | 1.4 million | one mesh |
| Streets, kerbs, walk edges | 1.7 million | |
| Ground, the Connector's cut | 1.0 million | |
| Moving traffic, people | not counted by that test (`renderer.info` counts them: 8.4) | instanced on the GPU: about 5,400 vehicles and 2,800 figures at `high` |

Three facts follow from the code:

- **Nothing is culled.** Almost every mesh has `frustumCulled = false` (21 places): what is behind
  the camera is drawn like what is in front.
- **Nothing has a second, simpler form.** A car 2 km away has the same wheels, hub caps and lamps
  as one at the kerb beside the visitor.
- **No frame rate has ever been recorded**, on any device. The tests record memory (207.5 MB,
  budget 250) and load time on the build machine (6.3 s there), not how smoothly it runs.

So the page spends most of its work far from the camera, and close up it has no more to give
than it gives everywhere. The plan turns that round.

## 2. The rule: three rings round the camera

| Ring | Distance | What is drawn | Share of the frame's work, as a target |
|---|---|---|---|
| Near | 0 to 60 m | Everything, at a level of detail the page does not have yet (section 5) | half |
| Middle | 60 to 400 m | About what is drawn everywhere today | a third |
| Far | beyond 400 m | Simple stand-ins: a car is a box of 12 triangles, a tree two crossed cards, a lamp nothing by day | the rest |

Distances are a start and are tuned on a phone. From the air the camera is far from everything,
so the whole map is in the far ring and the page gets much lighter there; on foot the near ring
is small, so it can afford far more detail than today.

A change of ring must not be seen. Each stand-in fades in through a dither over 10 m as the
fuller form fades out, and the stand-in keeps the fuller form's outline and average colour.

## 3. Step 0: measure first (a day; Sonnet)

**Built 11 December (guidebook 8.4): `?fps=1`, `?bench`, `tests/perf_frame.js`. First figures:
18.1 million triangles a frame on a phone and 26.2 on a desktop, the same in all six views, in
119 to 240 draw calls. Open: the frame times from the owner's phone (`gatech/?bench`, Copy).**

Nothing below can be judged without numbers.

- `tests/perf_frame.js`: six fixed views (the overview, the air over Midtown, eye level on North
  Avenue, Tech Green, inside Grant Field, dusk on the Connector), each for five seconds; it
  records frame times (median and the worst tenth), draw calls and triangles drawn
  (`renderer.info`), at phone and desktop settings.
- The headless machine has no graphics card, so its frame times only compare one build with
  another. **The owner's phone is the real test**: a `?fps=1` switch that shows the frame time
  in a corner, and the six views as links.
- Targets to hold every later step against: 60 frames a second on a recent laptop, 30 on a
  four-year-old phone, in all six views; first picture within 3 s on a good line.

## 4. Step 1: stop drawing what cannot be seen (about a week; Fable for the mechanism, Opus after)

**Built 11 December (guidebook 8.5): items 1 and 2 for trees, parked cars and lamp posts
(`gatech/js/cells.js`). As a phone: 18.1 to 8.1 million triangles a frame, 206 to 297 draw calls,
heap 207.7 to 212.5 MB. The owner's phone before it (8.4): shadows a quarter of the frame, trees
a quarter, parked cars a tenth, pixels little. Cars have two forms, not three; a cell's mesh is
made when first wanted (memory). Open: items 3 (traffic, people), 5 (shadow cascades), the
streets and kerbs in cells, furniture.**

**Built 15 December (guidebook 8.12, 8.13): kerbs and path edges within 400 m, contact shadows within 600 m, the vehicles' full models by route; `?bench=soak`. furniture and signals in cells (8.14). a plain far figure for walkers (8.15); a phone at rest at thirty frames (6.39). Open: the owner's soak table; frames at rest (waits on the owner's soak table).**

**Built 14 December (guidebook 8.10, 8.11): the ground and the cut by cell; the buildings' fine parts only near the camera (item 4's far form, without a second mesh). Open: the streets' cells smaller, the traffic's near forms, the cascades, furniture, fewer frames at rest.**

**Built 13 December, later (guidebook 8.8, 8.9): rays by box; the buildings, the contact shadows and the cut's ground by cell (the buildings as ranges of one geometry). The owner's phone slows after half a minute of load: measure a view alone and cool.**

**Built 13 December (guidebook 8.7): item 3 (walkers and traffic in cells, traffic's far forms,
no walker past 320 to 600 m), the streets and kerbs in cells, and the shadows drawn only when
they have changed (the cheap half of item 5). As a phone: 4.2 to 5.4 million triangles a frame,
306 to 411 draw calls, heap 213.8 MB. Open: the owner's phone (`?bench`), the buildings in cells,
the cascades, furniture.**

In order of what each should save.

1. **Cells.** Parked cars, trees, lamps and furniture are split by a grid of 200 m cells, one
   instanced mesh a cell and kind, each with a true bounding sphere, so the renderer culls the
   cells off screen. About 600 cells; more draw calls (a few hundred in view), far fewer
   triangles. This alone should halve the work at eye level.
2. **Stand-ins by cell.** A cell beyond 400 m draws its stand-ins, a cell within 300 m its full
   forms, between them both with the dither. The choice is made once a frame for each cell on
   the CPU: no per-instance work.
   - Cars: full (about 3,000 triangles), middle (about 300: body, cabin, four wheels as
     prisms), far (12).
   - Trees: full, middle (a third of the leaf cards, no limbs), far (two crossed cards with
     the species' picture, rendered once from the full tree at load).
   - Lamps: full, far (the post as a line of two triangles; the glow at night stays, it is
     already a single quad).
3. **Moving traffic and people.** They are placed in the vertex shader, so they cannot be split
   into cells. Instead: a second mesh of each with the simple form, and the shader collapses
   the full form beyond 150 m and the simple one within it. A figure beyond 500 m is not drawn.
4. **Buildings.** One mesh of 1.4 million triangles is cheap enough; what costs is its shader
   on every pixel. Split it into campus and city only if step 0 shows it matters.
5. **Shadows.** One 2,048 or 4,096 px map covers the whole view today, so a shadow at the
   visitor's feet is coarse and far shadows are drawn that nobody can see. Three cascades
   (30 m, 150 m, 800 m); only the near ring's trees and cars cast into the first.
6. **Each mesh hidden by year stays hidden** (done for cars, people and lamps: `userData.era`);
   check the rest.

Checked by `perf_frame.js` before and after each item, the tour, `phone_ui.js`, and a film of a
slow flight from the air to the pavement watched for popping.

## 5. Step 2: the near ring made real (two to three weeks; Fable for each mechanism, Opus for the buildings one by one)

**Begun 11 December (guidebook 8.6): the light's balance (shade no longer black) and the
streets' asphalt, which were further from a photograph than any missing detail. Next: exposure
by what is in view, the sky, then the items below.**

The budget freed by step 1 is spent within 60 m. In order of how much of a street view each fills.

1. **Walls.** Today a wall is a flat face with a drawn pattern. Within 60 m: windows set back
   in the wall with a sill, a head and glazing bars, the glass reflecting the sky and the room
   behind it dark by day and lit at night (a room is faked inside the pane: no geometry);
   brick with mortar that catches the light (a normal map, and a relief effect within 15 m);
   doors, steps, a cornice. The mechanism is general; **which building has which windows and
   doors comes from a photograph** (`evidence/facades/`, survey items 4.4 and 4.5): the rule
   against guessed shapes holds close up most of all. A building with no photograph keeps
   today's generic wall, and its card can say so.
2. **Ground.** Asphalt with patches, cracks and a worn wheel track, concrete walks with joints,
   kerbs with a rounded edge, drains and manhole covers at the mapped places only, lawn that
   meets a walk with a soft edge, fallen leaves in autumn. Normal maps and a second, finer
   layer within 20 m. Old years: clay, ruts and cinders (survey 5.1, after Opus has read what
   each precinct's ground was).
3. **Light.** This is most of what "real" means.
   - Soft contact shade where things meet (walls and ground, under cars, under eaves): a
     screen-space pass on desktop, the existing contact strips on a phone.
   - The sharp first shadow cascade from step 1.
   - Reflections: one small picture of the surroundings taken at the camera's place every few
     seconds, for glass, car paint and wet ground.
   - A gentle bloom on lamps, signals and head lamps at night; finer edges (the smoothing the
     renderer already has, plus a temporal pass on desktop).
4. **Trees.** Within 40 m: bark with relief, three times the leaf cards and smaller, leaves
   that let light through against the sun, a little movement in the wind, species by outline
   (survey 5.4).
5. **Cars and people.** Within 25 m: rounded wheel arches and real wheels, an interior seen
   through the glass, number plates without text; figures with hands, faces in outline and
   cloth that folds at the joints (survey 3.1's "finer figure").
6. **Small things at the mapped places only**: signs, hydrants, bins, bicycle racks with
   bicycles, benches with slats that cast shadows.

Each item ships alone and is checked by the same six views at eye level, by a side-by-side with
a photograph of the same spot where one is in `evidence/`, and by the phone's frame time.

## 6. Step 3: the first seconds (three days; Sonnet to measure, Fable for the staging)

- **Staged start.** Ground, streets and buildings first, and the visitor can already move;
  trees, cars and people follow, nearest first.
- **Smaller files.** `osm.json` (4.2 MB) and `lidar.json` (1.4 MB) as binary; textures in a
  compressed form the graphics card reads directly (less memory too, which pays for the near
  ring's new maps).
- **Hosting.** A host that sends Brotli and lets the stamped files be cached for good
  (Cloudflare Pages or Netlify, both free). The owner's choice; measure before and after.

## 7. What can go wrong

- **Memory.** Stand-ins, cascades and near-ring maps all add to it, and the phone's budget is
  250 MB with 207.5 used. Compressed textures and smaller data in step 3 must come before the
  heaviest items of step 2, or the phone gets the near ring without them.
- **Popping.** A badly matched stand-in is worse than none. The dither and the film check in
  step 1 are not optional.
- **Invented detail.** Close-up realism tempts one to draw a door where a door would look
  right. Materials and light are free to be generic; anything with a place and a shape (a
  door, a bay window, a sign) needs its source, as now.
- **Draw calls on a phone.** Cells multiply them. If step 0's phone numbers suffer, the cells
  grow to 300 m.
- **Two paths.** Phone and desktop already differ by quality; the screen-space passes are
  desktop only. Every test runs on both.

## 8. Order

1. Step 0, and the owner's phone numbers.
2. Step 1, items 1 to 3 (cells, stand-ins, traffic and people), then 5 (shadows).
3. Step 3's smaller files and compressed textures.
4. Step 2: light first (it lifts every view at once), then walls, ground, trees, cars and people.
5. Step 3's staged start and the hosting choice.
