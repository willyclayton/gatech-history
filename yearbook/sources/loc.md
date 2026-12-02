# Library of Congress (www.loc.gov, tile.loc.gov)

**What it is.** Prints and Photographs Division: the National Photo Company and Bain news
photographs, the Detroit Publishing postcards and panoramas, HABS/HAER surveys, and the Carol M.
Highsmith Archive (public domain by the photographer's gift).

## What it has of Georgia Tech (checked 2 December 2026)

`https://www.loc.gov/photos/?q=georgia tech&fo=json&c=100` returns 70 results; Georgia Tech itself:

| Year | Item | Kind | Rights |
|---|---|---|---|
| 1909 | "Atlanta School of Technology, Atlanta, Ga." (Haines panorama / Detroit Publishing), `2007662065` | campus | public domain (published 1909) |
| 1921 | "Barron of Georgia Tech ramming thru Penn State's line for first and only touchdown", `90708222` | sports | public domain (published before 1931; National Photo Co.) |
| 1922 | "Navy - Georgia Tech game, 10/21/22", `2016833577`, `2016846800` | sports | public domain (no known restrictions; 1922) |
| 1920 | "Coaches Alexander, Jones, Warner and Rockne attend dinner ...", `2001696906` | news | public domain |

Everything else is not Georgia Tech: Veterans History Project collections of alumni, Techwood
Homes HABS photographs (ga0791-ga0805, public housing beside the campus, recorded before its
demolition for the 1996 Olympic Village: **not** Georgia Tech, and HABS is public domain, so it
could illustrate the 1995-96 "what was cleared" story only as context, not as a Tech picture).

**Highsmith**: `q=highsmith georgia tech` and `q=highsmith georgia institute of technology` return
**0**; `q=olympic village atlanta 1996` returns 0; `q=bobby dodd stadium` returns 0. Nothing for
1978-2026.

## Good for

1909-1922: a few strong sports-action and campus pictures. Nothing after 1922.

## How to query (worked)

```
GET https://www.loc.gov/photos/?q=georgia tech&fo=json&c=100          # results[].id, date, title
GET https://www.loc.gov/item/<id>/?fo=json                             # image URLs (tile.loc.gov IIIF)
```

`www.loc.gov` answered 503 a few times (wait 30-60 s and retry).
