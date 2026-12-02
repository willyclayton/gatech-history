# The Blue Print (yearbook), on SMARTech

**What it is.** Georgia Tech's student yearbook, published by the Board of Student Publications
(later Student Media), scanned by the Georgia Tech Library and held in SMARTech, the Institute's
DSpace repository (`repository.gatech.edu`, Student Organization Archives, finding aid UP021).

**Years on SMARTech.** 1908 to 1994, one item a volume (87 volumes; the list with item UUIDs and
handles is cached in `tools/.yb-cache/bp_volumes.txt`). Checked 2 December 2026: the newest volume
the search returns is "Blue Print, 1994" (`a95aaa94-f3cd-4003-a556-5eee39800eea`, handle 1853/44459).
The Internet Archive also has a few scans (`blueprint1978geor`, `blueprint1982geor`,
`blueprint1932geor`, `blueprint1967geor`), with no licence.

## Good for

- 1908-1930 and the 1933-1974 volumes without a notice: **the best source of the era** for campus
  views (the "Campus" and "Views" sections), student life (dances, clubs, Rat caps, homecoming
  floats, the Ramblin' Wreck parade) and sports action (football at Grant Field, basketball,
  track, baseball). Captions printed under the photographs.
- Bad for: the big portrait sections (Seniors, Classes, Graduates, fraternity composites); the
  advertising pages; headlines (it is a yearbook, not a newspaper).

## Rights (be precise)

| Volumes | Status | Why |
|---|---|---|
| 1908-1930 | **Public domain** | published before 1931 (US term for works published 1930 ended 31 Dec 2025) |
| 1933-1974 except 1935, 1940-1943, 1947, 1948, 1963, 1973 | **Public domain, by the owner's rule** | published before 1978 without a copyright notice (guidebook 4.9c, 6.23.4) |
| 1931, 1932, 1935, 1940-43, 1947, 1948, 1963, 1973, 1975-1977 | not used | they print a notice; public domain only if not renewed (renewal records not reachable from the build machine) |
| 1978-1994 | **In copyright** | automatic copyright from 1 January 1978. SMARTech gives them **no rights statement and no licence** (checked: `Blue Print, 1980` `2d3b5c9c-...` and `Blue Print, 1985` `020f26a3-...` carry no `dc.rights*` field at all) |

Not usable after 1977. (A side note for the owner, not acted on: US works published 1 January 1978
to 28 February 1989 *without* a notice may have entered the public domain if never registered
within five years; the 1978-1988 Blue Prints would have to be checked page by page for a notice and
the Copyright Office's registrations searched. Yearbooks of that time almost always printed one.)

The Georgia Tech Archives' photograph collection (VAC375) also holds individual prints and
negatives of Blue Print photographs ("Photo in 1984 Blue Print, pg. 111", `7cfd3b5f-...`), with no
rights statement: in copyright, see `gt-archives-photos.md`.

## How to query (worked, 2 December 2026)

```
# the volumes
GET https://repository.gatech.edu/server/api/discover/search/objects?query="Blue print" yearbook&dsoType=ITEM&size=100
# a volume's files (section PDFs + TEXT bitstreams in the 1950s-70s; one or two PDFs earlier)
GET https://repository.gatech.edu/server/api/core/items/<uuid>/bundles?embed=bitstreams
GET https://repository.gatech.edu/server/api/core/bitstreams/<bitstream uuid>/content
# a volume's metadata (rights fields)
GET https://repository.gatech.edu/server/api/core/items/<uuid>
```

The runbook (`tools/gen_yearbook.py bp <years>`) is in guidebook 6.23.3 and 6.23.5.

## Examples

- 1925 Blue Print: whole-volume PDF, used page by page (football at Grant Field, campus views).
- 1954 Blue Print: section PDFs; the campus section photographs Bradley, Glenn, the Heisman
  Gymnasium (guidebook 4.9c).
- 1985 Blue Print (`020f26a3-868f-41e3-9c1a-2ce89fbb730a`): no rights statement: not usable.
