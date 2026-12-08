# The Hill and the old campus west of it: the vertical sources, in the frame

Every map and vertical photograph of the precinct that was registered, resampled onto one grid:
**x −320…70, z −490…170** (metres from Tech Tower, x east, z south), 0.25 m per pixel
(1560 × 2640 px), the USGS maps at 0.5 m (780 × 1320). Pixel (i, j) is the square centred on
x = −320 + (i + 0.5)·m, z = −490 + (j + 0.5)·m. Made with `tools/gen_rectify.py`; the spec that made
each sheet is in `specs/`; each sheet has a `.json` beside it (source, address, rights, method,
every control point with its residual). The conventions are the pilot's
(`evidence/grant-field/rectified/README.md`); the strip x −40…70 is on both.

**Why these bounds.** East edge: x 70 (10 m into the pilot's block, so that Lyman Hall is whole).
West edge: x −320, which takes in the Hightower Textile Building (the westmost campus record of
1949–1955, x −280…−228) and Hemphill Avenue from North Avenue to z −130; on the USGS map of 1954
the campus (the untinted ground) ends at Hemphill Avenue and at the street at x −295 north of it.
North edge: z −490, for the model's Caddell Building (1955) and Architecture East (1952).
South edge: z 170, North Avenue and the first row south of it. West of Hemphill Avenue the
ground inside the bounds was not campus by 1955 and is only described in outline.

Pictures that may be redistributed are here; the others are in
`tools/.evidence-cache/hill/rectified/` (not committed) and only their `.json` is here.
What each sheet shows against the model is in **`differences.md`**.

## The sheets

| Sheet | Source | Year | Source scale (m per source px) | Control | Residuals | Rights | Picture | Good for |
|---|---|---|---|---|---|---|---|---|
| `1899-sanborn` | Sanborn fire-insurance map of Atlanta, sheet 109 (Library of Congress) | 1899 | 0.10 (fetched at half size) | the pilot's matrix, unchanged (`gen_sanborn.py`: 3 rough points, then ICP on the 1911 outlines of the same brick buildings) | ICP median 0.5 m; the 3 rough points 3.1 m. Looked at here: Tech Tower and A. French sit on today's outlines within 1.5 m | public domain | here | The campus of 1899: the Shops, the blacksmith shop, A. French "being built", the Academic Department. Covers x −88…70, z −115…80 only. **Not to scale north of the buildings.** |
| `1911-sanborn` | the same, 1911, volume 1, sheets 58 and 48 | 1911 | 0.10 | the pilot's matrices, unchanged: sheet 58 on four street crossings (affine), sheet 48 on five | sheet 58: 1.4 m on its crossings; sheet 48: 2.1–4.4 m. Looked at here against seven brick buildings that still stand and the Coon front: walls within about 1.5 m of today's outlines (by eye) | public domain | here | **The campus of 1911 and every house from Plum Street to Fowler Street**, lettered: Shops, the building on Coon's ground, Hospital, Electrical Building, Swann Dormitory. Covers x −218…70, z −238…170. |
| `1949-gsu-aerial` | Aerial Survey of Atlanta, 1949 (Abrams Aerial Survey Corp.), sheets 41 and 42; Georgia State University Library, Planning Atlanta | 1 March 1949 | 0.10 (prints at 1:2,400) | the pilot's joint adjustment, unchanged, on further regions of the same two scans; 12 of the pilot's control points fall inside; 18 new check points (nine roofs, by eye), not used in any fit | pilot control here 0.3–2.8 m; checks: 0.5–1 m on six roofs, **2.5–4.5 m on three (D. M. Smith, A. French, Lyman: the roofs lean east)**; median of all 0.7 m | in copyright, rights-holder not located: **not redistributed** | cache only | **The best sheet**: every roof of the campus of 1949, the car parks, Hightower just roofed. Ground and low roofs good to about 1.5 m east of x −120; **about 3 m in the west third**, where nothing of 1949 still stands to check it. Seam at z −58. |
| `1954-usgs-topo` | USGS 1:24,000, Bolton, Ga. (1954) | 1954 | 2.03 | the map's own georeference, then `gen_topo.py`'s shift (−1, +7 m) | about 3 m (guidebook 4.7.4); the nine grid points listed are the projection, not a test | public domain | here | Which big buildings stood (solid black); the campus is untinted, so its buildings are drawn one by one, generalised. Houses are left out. Lettering covers z < −410. |
| `1968-usgs-topo`, `1973-usgs-topo`, `1983-usgs-topo` | USGS Northwest Atlanta, Ga. (1954), photorevised 1968; 1968 and 1973; 1983 | 1968, 1973, 1983 | 2.03 | the same; shifts (+1, +15), (+4, +10), (+3, +8) m | about 3 m | public domain | here | New buildings in purple. Revisions do not remove what was demolished, and the 1968 and 1973 revisions leave out the Van Leer Building (1961), which the 1983 one draws: absence of purple proves nothing. |
| `2000-fulton-ortho`, `2022-fulton-ortho` | Fulton County orthophotographs (ArcGIS `Imagery/Pictometry<year>_NAIP`) | 2000, 2022 | 0.22 east-west, 0.27 north-south as exported | none: exported in lon/lat; the 4 corners are the extent the server reports | zero by construction (say nothing); the photograph's own error, 1–2 m on the ground | not stated by the county: **not redistributed** | cache only | The modern control layer; 2000 is the last look at Hightower. |
| `osm-today` | OpenStreetMap outlines from `gatech/data/osm.json` | 2026 | already in the frame | none needed | about 1 m | ODbL, © OpenStreetMap contributors | here | A mask: buildings white, street centre lines grey. |

Traces (rings in frame metres, read off the sheets): `1899-sanborn.trace.json`,
`1911-sanborn.trace.json`, `1949-gsu-aerial.trace.json`, `2000-fulton-ortho.trace.json`.

## How far to trust them

- **1949, lean.** On A. French, Lyman Hall, Carnegie and D. M. Smith the roof sits 2.5–4.5 m east
  of today's outline, and the west wall, in shadow, shows as a dark band *inside* the outline. So
  the ground is in place and the roofs lean. The other tall roofs checked (Coon, Savant, Swann,
  ESM, Guggenheim, Old Civil Engineering, Hinman, Daniel) do not lean by more than a metre: the
  mosaic is made of several photographs and they could not be told apart. **A traced roof of a
  building 10 m high or more, in the strip x −50…70, z −130…30, may sit up to 4.5 m east of its
  walls.** The traces are roof outlines and say so.
- **1949, the west third.** Nothing that stood in 1949 still stands west of x −120 inside the
  bounds, so the two sheets are extrapolated there from control 200 m away. Checks: the two sheets
  against each other in their overlap (z −60…70) differ by under 0.8 m east of x −120, growing to
  1.2 m (z −60) and 2.2 m (z 20) at x −320; (the Greybar Electric Building's foundations were
  first read here as within 2 m of today's outline: wrong, see the correction below: they are
  63 m wide against today's 93 m, and 7–10 m too far west on the sheet); Hightower's roofs on this sheet and on the county photograph of 2000 agree within 2 m.
- **1949, the seam** is the pilot's (z −58): it crosses the north ends of the Coon Building and
  the Shop with a step of about half a metre.
- **1949, control by eye.** All 30 points are roof bounding boxes read against today's outlines on
  enlarged crops; an automatic edge match was tried and locked onto shadows (dropped).
- **Sanborn.** Fitted on streets and brick buildings between Cherry and Fowler Streets; the houses
  west of Cherry Street (x −218…−80) have no control of their own. On the 1949 photograph the
  houses of 1911 that survive sit on their Sanborn outlines within 2–3 m as far west as about
  x −110. **West of about x −125 they do not**: measured when sheet 57 was fitted (3 December),
  sheet 58's outlines there sit about 7 m east and 4 m south of the roofs (less near North
  Avenue); sheet 57, fitted independently on today's streets, agrees with the photograph at Plum
  Street. `evidence/west-hemphill/rectified/README.md` and `differences.md`.
- **The 1949 photograph west of x −300** is 7–16 m too far west (its control is on the Hill):
  the "2 m at Greybar" of the first check does not hold. Not for tracing there.
- **USGS.** Symbols about 3 m off and 5–10 m generalised: never a shape, only "something big stood
  here". Black squares for houses (the fraternities at z −390…−350) sit up to 10 m off the roofs.

## Looked for and not done

- **Sanborn 1911, sheet 57** (west of Plum Street): done since, on its own grid:
  `evidence/west-hemphill/rectified/` (guidebook 4.19). The atlas north of z −238 was not looked for.
- **The 1949 survey beyond these bounds**: regions of sheets 41 and 42 to x −400 are in the cache
  (`tools/.evidence-cache/hill/gsu/`); the index and the other sheets as the pilot left them.
- **Other aerials, the campus maps, the 1928 atlas**: as in the pilot's list, not searched.
- **1973** was looked at only at small size, **2022** only in the middle (x −200…70, z −150…60).

## Refetching the sources (the caches are not committed)

- **Sanborn**: `tools/gen_sanborn.py`'s `fetch()` fills `tools/.sanborn-cache/`.
- **1949**: the pilot's four crops (its README) and three more regions, fetched the same way
  (`https://digitalcollections.library.gsu.edu/iiif/2/<id>/<x>,<y>,<w>,<h>/full/0/default.jpg`, tiles of
  at most 1024 px, stitched) into `tools/.evidence-cache/hill/gsu/`:
  `a1949_42w.png` sheet 42 (`PlanATL:10846`) x 11200–13400, y 0–2500;
  `a1949_41w.png` sheet 41 (`PlanATL:10874`) x 11200–13400, y 3700–9515;
  `a1949_41nn.png` sheet 41 x 13400–16000, y 3700–5600.
- **USGS**: `tools/gen_topo.py`'s `fetch()` (`tools/.topo-cache/`); the specs use a crop of each
  (`tools/.evidence-cache/hill/usgs/`), cut with the projection in the GeoTIFF (needs pyproj).
- **County photographs**: one `export` request a year with `f=json` (the address is in each
  sheet's `.json`), then the picture at the `href` it returns
  (`tools/.evidence-cache/hill/fulton/`).

## 1908: the students' campus map

`1908-campus-map.png` / `.json` (8 December 2026; guidebook 4.14.8). Fitted on Savant, Swann,
A. French and Lyman Hall (1.1 m median). The Academic Building and the Library are drawn 4-5 m
west of their places and the frame dormitories 3-13 m north of the Sanborn sheet's: use it for
what stood in 1908 and what it was called, not for places or shapes.
