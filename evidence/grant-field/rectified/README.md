# Grant Field: the vertical sources, in the frame

Every map and vertical photograph of the stadium precinct found so far, resampled onto one grid:
**x −40…400, z −280…170** (metres from Tech Tower, x east, z south), 0.25 m per pixel
(1760 × 1800 px), the USGS maps at 0.5 m (880 × 900). Pixel (i, j) is the square centred on
x = −40 + (i + 0.5)·m, z = −280 + (j + 0.5)·m. Made with `tools/gen_rectify.py` (its header says how
to run it); the spec that made each sheet is in `specs/`. Each sheet has a `.json` beside it: source,
address, rights, method, every control point with its residual.

Pictures that may be redistributed are here; the others are in
`tools/.evidence-cache/grant-field/rectified/` (not committed) and only their `.json` is here.
What each sheet shows against the model is in **`differences.md`**.

## The sheets

| Sheet | Source | Year | Source scale (m per source px) | Control | Residuals | Rights | Picture | Good for |
|---|---|---|---|---|---|---|---|---|
| `1899-sanborn` | Sanborn fire-insurance map of Atlanta, sheet 109 (Library of Congress) | 1899 | 50 ft to the inch (0.10 m, fetched at half size) | 3 rough points, then ICP on the 1911 outlines of the same brick buildings (`gen_sanborn.py`'s fit, reused) | ICP median 0.5 m (97% of the outline within 3 m); the 3 rough points 1.1–3.2 m | public domain | here | The campus buildings of 1899 west of Fowler Street (Knowles and the frame dormitories). **Not to scale north of the buildings** (Third Street is drawn 55 m too near). The athletic field is not on it. |
| `1911-sanborn` | the same, 1911, volume 1, sheets 58, 59, 48, 49 | 1911 | 0.10 m | 13 street crossings of today (sheet 58: 4, affine; 59: 2, similarity; 48: 5, affine; 49: 2, similarity) | sheet 58: 1.4 m; sheet 48: 2.1–4.4 m; sheets 59 and 49: zero by construction (two points) | public domain | here | **The athletic field two years before Grant Field**: the grandstand, three sets of open seats, the dressing room, the 12 ft board fence (lettered), West Kimball Street; Knowles and the dormitories. Sheet 59 (the field) hangs on two crossings of Fowler Street: trust its west side to about 2 m, its east side less (unchecked: Williams Street has moved). |
| `1949-gsu-aerial` | Aerial Survey of Atlanta, 1949, for the City Planning Commission (Abrams Aerial Survey Corp.), sheets 41, 42, 61, 62; Georgia State University Library, Planning Atlanta | 1 March 1949 | 1:2,400 prints (0.10 m; the fit is 0.103 east-west, 0.100 north-south) | 34 points (two corners each of 17 roof outlines of buildings still standing, read by eye) and 377 tie points between the four sheets, adjusted together | control: median 0.6 m, worst 2.8 m (Carnegie; the Alumni House 1.5 m); ties 0.4–0.7 m rms, worst 1.4 m | in copyright, rights-holder not located (the Library's statement): **not redistributed** | cache only | **The best sheet: true footprints three years before 1952.** Stands, track, the chute, the gymnasium and its pool, the armory, the building at the north-west corner, every roof round the field. Ground features are good to about 1.5 m; roofs lean 1–3 m; the strip just west of the stadium (x 30–125) may sit up to 3 m too far east. Seams at x 178 and z −58/−65. |
| `1954-usgs-topo` | USGS 1:24,000, Bolton, Ga. (1954) | 1954 | 2.03 m | the map's own georeference, then `gen_topo.py`'s shift (−1, +7 m) onto sourced campus buildings | about 3 m (guidebook 4.7.4); the nine grid points listed are the projection, not a test | public domain | here | Which big buildings stood (solid black) and that the stadium was a horseshoe open to the north. A symbol, not a survey: do not take stand shapes from it. Tinted blocks draw no houses. |
| `1968-usgs-topo`, `1973-usgs-topo`, `1983-usgs-topo` | USGS Northwest Atlanta, Ga. (1954), photorevised 1968; 1968 and 1973; 1983 | 1968, 1973, 1983 | 2.03 m | the same; shifts (+1, +15), (+4, +10), (+3, +8) m | about 3 m | public domain | here | New buildings in purple (the north stand of 1958). Revisions do not remove what was demolished (the armory is still on 1983). |
| `2000-fulton-ortho`, `2022-fulton-ortho` | Fulton County orthophotographs (ArcGIS `Imagery/Pictometry<year>_NAIP`) | 2000, 2022 | 0.20 m east-west, 0.24 north-south as exported | none: exported in lon/lat; the 4 corners are the extent the server reports | zero by construction (say nothing); the photograph's own error, 1–2 m on the ground, more on tall roofs | not stated by the county: **not redistributed** | cache only | The modern control layer; 2000 is the last look at the stadium before the 2003 rebuilding (old north stand gone, the building at the north-west corner still there). |
| `osm-today` | OpenStreetMap outlines from `gatech/data/osm.json` | 2026 | already in the frame | none needed | about 1 m (roof outlines mapped from imagery) | ODbL, © OpenStreetMap contributors | here | A mask to lay over any other sheet: buildings white, the stadium's two `grandstand` polygons grey, street centre lines dark. |

Traces (what was read off a sheet, as rings and lines in frame metres):
`1949-gsu-aerial.trace.json`, `1911-sanborn.trace.json`.

## How far to trust them

- **1949**: the four sheets are prints of one mosaic (their overlaps match to half a metre), so
  they were fitted together. Control is roof outlines (ground corners cannot be seen at this
  scale), and roofs lean; the two controls nearest the west stand (Carnegie, the Alumni House)
  sit 2–3 m east of today's outlines while every other control is within 1 m. Either they lean or
  the mosaic is stretched there: **the west stand's x may be up to 3 m too large; z is good to
  about 1.5 m everywhere.** Street crossings were tried as control and dropped: read at this
  scale they disagreed with the buildings by 2–7 m.
- **1911, sheet 59**: two control points, both on Fowler Street. Checking it against the 1949
  photograph (Williams Street, West Kimball's line) has not been done.
- **The county photographs**: the first export of this pilot was 17% short north-south, because
  the server stretches the asked rectangle to the image's shape in degrees. Fixed here by using
  the extent the server reports. **`tools/gen_aerial.py` asks for 1,440 m squares in 2,400 × 2,400 px
  the same way**: a test request of its tile (0, 0) for 2022 came back 1,725 m north-south
  (`f=json`). Its cache is empty in this container, so whether its mosaics are stretched could not
  be checked on the files: check before relying on `aerial.json` positions (not changed here).

## Looked for and not done

- **1928 topographic atlas of Atlanta** (GSU): two searches of Planning Atlanta found no sheets
  ("1928 atlas": 0; "topographic": USGS sheets and reports only). Not pursued further.
- **Other aerials** (1938, 1940 USDA, 1955, 1960, 1968, 1972; the Digital Library of Georgia's
  indexes): not searched.
- **The 1972 campus map** (`gen_map1972.py`, a 210 MB TIFF) and the other campus maps and plans on
  repository.gatech.edu: not fetched.
- Traces of the USGS sheets and the county photographs: not made (their differences are listed
  from the pictures).

## Refetching the sources (the caches are not committed)

- **Sanborn**: `tools/gen_sanborn.py`'s `fetch()` fills `tools/.sanborn-cache/` (the half-size
  IIIF crops the specs name).
- **1949**: IIIF regions of the four sheets at full size, in tiles of at most 1024 px (the server
  gives 1.3 megapixels a request), stitched to `tools/.evidence-cache/grant-field/gsu/a1949_<n>.png`:
  sheet 42 (`PlanATL:10846`) x 13400–17564, y 0–3600; sheet 62 (`:10771`) x 0–3600, y 0–3600;
  sheet 41 (`:10874`) x 13400–17564, y 6400–9515, and the strip `41n` y 5600–6430; sheet 61
  (`:10813`) x 0–3600, y 6400–9600, and the strip `61n` y 5600–6430
  (`https://digitalcollections.library.gsu.edu/iiif/2/<id>/<x>,<y>,<w>,<h>/full/0/default.jpg`).
  The index map is `PlanATL:10768`; the 126 sheets are titled "Aerial Survey, Atlanta, Georgia,
  1949 (n)".
- **USGS**: `tools/gen_topo.py`'s `fetch()` (GeoTIFFs in `tools/.topo-cache/`, needs pyproj for
  the placement); the specs use a crop of each round the precinct.
- **County photographs**: one `export` request a year with `f=json` (the address is in each
  sheet's `.json`), then the picture at the `href` it returns.
