# Grant Field and Bobby Dodd Stadium

Open [the Blender scene](../../models/Bobby-Dodd.blend) in Blender 4.3. Each frame number is a calendar year. The file opens at **2026**. Use 2023 for the last season before the northeast removal. Jump to 1911, 1915, 1925, 1947, 1967, 1986, 2002, 2003, 2009 or 2024 to compare. Select a camera in the Outliner and use Ctrl + Numpad 0. The North Avenue camera is intended for 1925–1985.

[Season register and attendance methodology](game-day.md) · [Year-by-year changes](seasons.csv) · [Reported game crowds](attendance.csv)

## Architecture and evidence

The [chronology](chronology.md) transcribes the dated sources. The [stand records](../../gatech/js/data/stadium.js) hold the registered traces, row profiles and confidence labels. [The later bowl](../../gatech/js/data/history.js) uses the 2018 lidar grid in gatech/data/lidar.json. Its values are decimetres in the campus datum, with a field elevation of −18.74 m and a 1.5 m sample interval. Smoothing in tools/gen_lidar.py means the grid supports overall envelope comparisons, not individual steel sections.

> The audits of 23 December 2026 ([audit/](audit/README.md)) supersede this table where they differ.

| Years | Evidence and interpretation |
|---|---|
| 1911–15 | The first mapped wooden stands follow the 1911 Sanborn sheet. Earlier student bleachers are mentioned but have no registered geometry here. 1913 represents grading and the pitch. The [Historic Structures Report](https://repository.gatech.edu/handle/1853/024648) records half of the permanent west stand in 1914 and completion in 1915. The existing full 1914 footprint is retained because the first half is unidentified. The 1915 timber cover has 21 bays. The glazed press enclosure under it is placed centrally, with a conjectural three-bay span. |
| 1924–85 | The horseshoe geometry follows the registered 1949 aerial and contemporary row counts. [The 1925 entrance photograph](img/alum1925-north-ave-entrance.jpg) shows the eleven arches, stepped tower edges, paired upper windows with awnings and three narrow lower lights. The nearer tower supplies the pattern for both. The curved parapet silhouette is interpolated within the existing 11.5 m height. The arches have physical depth. The passage behind them is schematic. |
| 1947–66 | [1952 aerial](img/bp1952-p6-aerial.jpg) and the report document a cantilevered press level and photographers on the roof. The gallery follows the existing 9.7 m depth and 3.1 m height estimates. Glazing divisions are illustrative. |
| 1962–2002 | The 1962 east and 1967 west decks get sloped soffits and exposed rakers. The report specifies twelve west bays and seven vomitoria. The [1966 Alumnus](https://repository.gatech.edu/handle/1853/51139) explicitly places the replacement press section between decks. The steel sections, bracing, rail spacing and the seven equally spaced stair mouths are reconstructions. Mouths are recessed-looking surface details, without internal stairs. South seating disappears after 1985. Only the field-facing strip below the video board is included from 1988. |
| 2002–23 | The lower north, east and south precede the new north upper deck by a season. [West view](../../gatech/img/yb/2025/cm_d6dc6bed54bd.jpg) shows two glazed bands beneath the upper seating. The old roof box has been removed. The west stand of 1947 and the decks of 1962 and 1967 are the same concrete through 2003 and are drawn so, from the 2018 survey (`accuracy-audit.md`, "The stands as rebuilt"). The [Techwood view](https://commons.wikimedia.org/wiki/File:Picture_of_East_stands_of_Bobby_Dodd_stadium.jpg) guides the brick piers, high windows and catwalk. The [2012 south view](../../gatech/img/yb/2012/cm_7e3f9363b298.jpg) guides the 2009 enlarged board and gallery. The display is static. No advertising or earlier scoreboard layouts are reproduced. |
| 2024–26 | The chronology reports removal of sections 218, 219 and part of 217. [2024 steelwork](https://commons.wikimedia.org/wiki/File:Fanning_Center_construction,_Dec_2024_1.jpg) and [2025 construction](https://commons.wikimedia.org/wiki/File:Fanning_Center_construction,_Aug_2025_1.jpg) show the construction context. **Low confidence** in the exact cut. The model shortens the east end of the north upper stand by 32 m (two 14 m aisle intervals plus 4 m) and keeps its west edge fixed. This is a working approximation pending a registered post-renovation plan. Later frames carry it forward. No unverified future renovation is shown. |

## Rebuild and check

Use Node 24 and Blender 5.3 from the repo root (the kits were last built with the `bpy` 5.3.1 Python module). `models/Bobby-Dodd.blend` has not been rebuilt since the audit of 23 December 2026: it still shows the stadium as it was before. The intermediate JSON can live outside the checkout.

```sh
blender -b -t 4 --python-exit-code 1 -P tools/stadium_detail.py
node tests/grant_model.mjs
node tools/grant_model.mjs > ../grant.json
blender -b -t 6 --python-exit-code 1 -P tools/grant_blender.py -- ../grant.json "$PWD/models/Bobby-Dodd.blend" "$PWD/../grant.png"
python3 tools/stamp.py gatech
CHROMIUM=/usr/bin/chromium MODES=1 node tests/grant_views.js ../stadium-views
```

The web app combines procedural Three.js geometry with 32 additive Blender kits. The standalone scene embeds those collections with visibility keys. The editable [kit source](../../models/Grant-details.blend) has overlapping local origins. Isolate one collection at a time. The Blender export reads those meshes, rotates coordinates to east/north/up in metres around midfield, and adds physical bench boards based on the aisles and entrance masks. Edit the JS sources first for changes that must survive regeneration. Blender edits do not flow back to the web viewer. Its ground plane, field paint and materials are standalone approximations. The browser supplies terrain, game-day crowds, sky, night lighting and surrounding buildings. The reconstruction shows exterior architecture and seating, with no claim of survey accuracy, traversable interiors or photorealism.

## Ground-level reconstruction

### Field

Goalposts (`gatech/js/early.js` to 1946, then the kits of `goals()` in tools/stadium_detail.py) combine two things. Position and width follow the college rules: goal line to 1926 and end line since 1927; 18 ft 6 in wide to 1958, 23 ft 4 in from 1959 to 1990, 18 ft 6 in since 1991. Forms come from photographs: braced timber (1915-16), H (1925, 1929, 1958), one padded stem (1971, venue not captioned, and 11 October 1985). Between sightings the last form is carried on, by the owner's decision of 23 December 2026; the stadium's card says so. An older note read a fork on the 1974 aerial: a bent stem looks the same from above, so no fork is drawn.

The paint of every year is one canvas, `gatech/js/fieldPaint.js`; its table `FIELD` lists the looks, and [the field audit](audit/g-field-all-years.md) the evidence. GT and ACC are plain letters, not the official marks.

The 2005 and 2014 stadium views show lettering on green. The 2018 image shows outlined lettering, the 2020 view is too distant to fix the change, and cm_d6dc6bed54bd (2025) confirms the dark fill, gold lettering with light edges and broad white perimeter. Apply that treatment from the confirmed view. Letterforms, paint widths and the distribution of movable benches and pylons are visual approximations. Modern team-area props follow the rebuilt field and the front wall of the lower bowl. Their individual installation dates are unknown.

### Seats and interior

The north-east corner from 2002: the rows bend round it in a tight arc (`turn` in `data/history.js`), and end at the walkway in front of the Fanning
Center's place. The bend, the 19 east rows (0.9 m deep, 0.28 m up) and the walkway's line were set by the lidar of 2018 and a photograph of August 2025 through its solved
camera (`fits/cmfan2-2025.json`). The survey check gives a median of 0.1 m on the east rows and 0.0 m on the north ones. The width of the fronts was set by the survey. The benches'
pale metal, the dark brackets, the galvanised rails and the brick follow the same photograph; the gold chair-backs in small groups on the east side are not drawn as they lie there.
`tools/grant_model.mjs` builds the stands where they stand on the map: until 27 December 2026 it built them at the origin, and the cuts and measured aisles were never checked.

Upper stairwell cuts span the recorded opening counts with estimated 3.02 m clear mouths, rails and a dark return. They are shallow recesses, not walkable interiors. Benches use the crowd generator's aisle spacing. The [Athletics premium seating guide](https://ramblinwreck.com/fbpremium) describes chairbacks between the 25s. The extent across lower east rows and introduction with the modern bowl are approximations. The 2025 west photograph and 2012 south display supply the division into bays, fascia and display frame. Desks, dark chair backs behind glazing, trim dimensions and rear scoreboard bracing are illustrative. Lamp head layouts follow the 1974 counts in observations-repo.md, projected onto the surviving banks. The modern east and west banks are not photometric surveys.

### Street

The 2012 Techwood photograph shows pale open steel over masonry. The Beech Family Gate has three semicircular divided lights and an overhanging soffit. The 2013 Anclien photograph shows red piers, pale caps and dark metal leaves; the county's aerial of 2010 already has them. These are earliest views used here, not construction dates. Gate stations, counts beyond the crop, head heights, glazing and grille pitch are conjectural. The back of the lower north stand is painted with the same piers, bands and louvres as its kit (`stadium.js`, `back < -0.5`), so it reads beyond the kit's 110 m. North follows the two recorded deck lengths and the application's terrain. Paving extent, secondary joists, lights, louvers and recessed shadow behind the lower piers are inferred, pending an elevation or underside survey.

### Horseshoe entrance

The 1925 alumni photograph supplies the divided pivoting sash, blind arch heads, dark reveals, parapet steps and paired flag staffs. The 1955–56 views in observations-archives.md confirm six poles, tiled pent roofs and finials. Continuing this arrangement across the façade's lifespan is conjecture. The eleven spring points use the existing mapped 49.5 m frontage and estimated 3.7 m clear spans. Floor depth, grille bars, pole heights and tile sizes are estimated. The archival view does not establish an interior floor plan.

### Postwar west and the decks

The 1949 map sets the ramp cores and gallery plan. The 1950 west stand, 1952 aerial and 1954 night view in observations-repo.md constrain the gallery overhang, dark glass, roughly fifteen piers and three shafts with paired banks. The two turns of the ramp bands are illustrative. They wrap solid cores and do not model circulation. Ladder and reflector spacing, secondary members below the 1962 and 1967 decks and their connections are estimates on the existing lidar profiles. The model keeps the existing east lighting chronology where photographs disagree about shaft type.


### Finishes and visual checks

The tile colors, mortar dimensions, aluminum streaks, concrete seams, ties and weather stains are artistic estimates. The Blender script bakes deterministic color textures into the GLBs. The browser projects them at a common physical scale after instance transforms and shades the older procedural surfaces separately. The Blender preview uses simpler UVs and flat grade. The turf in the regenerated scene follows the synthetic field colors in the app.

Comparisons used the 2025 south seating view looking northwest (cm_d6dc6bed54bd), the 2012 Techwood elevation, and the [1925 front](img/alum1925-north-ave-entrance.jpg). Moving the modern eye toward the southeast seats exposed more of the west deck. The first pass showed a thin perimeter and streaked brick. The second extends the white paint outside the playing rectangle, adds running bond and darkens the backs of the stair openings. These are approximate sight lines. Camera lens and station are unknown. No advertising graphics or photographic crowds are baked into the textures.

The geometry test sums the native architecture, a pitch and apron allowance, and every simultaneous GLB instance, including kits normally outside the distance limit. The download test counts the GLBs and manifest. Both exclude the existing environment and separate game-day spectator renderer. The browser checks use medium quality, a 960 × 600 desktop viewport and a 390 × 760 touch viewport. They do not measure frame rate on physical devices.
