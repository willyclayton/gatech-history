# The Georgia Tech Alumnus / Georgia Tech Alumni Magazine, on SMARTech

**What it is.** The Georgia Tech Alumni Association's magazine (titled *The Georgia Tech Alumnus*
for most of its early life; SMARTech titles every issue "Georgia Tech Alumni Magazine [Vol. N, No. N,
year]"). Covers with campus photographs, articles on new buildings, sports, campus events and the
Institute's news.

**Years on SMARTech.** 1923 (Vol. 1, No. 1, March 1923) to 2014 at least (315 issues listed in
`tools/.yb-cache/alum_issues.txt`, the newest Volume 90, Nos. 1-3, 2014; a 2005 issue,
"Volume 82, Number 1, Summer 2005", is also there).

## Good for

- 1923-1977: covers (often a full-page campus or event photograph), aerial views, new buildings,
  football, commencement, notable visitors. One of the best sources for the 1940s-1970s, when the
  Blue Print skips years.
- Bad for: headlines (a magazine), and most interior pages (portraits of alumni, class notes).

## Rights (be precise)

- **1923-1930**: public domain, published before 1931.
- **1931-1977**: public domain **when the issue prints no copyright notice** (published before 1978
  without a notice; the owner's rule, guidebook 4.9c). October 1958 (handle 1853/51096) prints
  "Copyright 1958 by Thomas H. Hall, III and the Georgia Tech Alumnus": left out (`ALUM_NOTICE`
  in `tools/gen_yearbook.py`; the stage also tests each issue's text).
- **1978 onward: in copyright.** The 1977 and 2005 issues checked carry no rights statement and no
  licence on SMARTech; automatic copyright applies from 1978. Not usable.

## How to query (worked)

```
GET https://repository.gatech.edu/server/api/discover/search/objects?query="Georgia Tech Alumni Magazine"&dsoType=ITEM&size=100&page=N
GET https://repository.gatech.edu/server/api/core/items/<uuid>/bundles?embed=bitstreams
```

Runbook: `python3 tools/gen_yearbook.py alumnus 1923-1977` (cover plus up to four photographs an issue).

## Related, also on SMARTech, also not usable after 1977

- *The Whistle* (the faculty and staff newspaper, Institute Communications, 1975-2000s; e.g.
  "The Whistle [Volume 19, Issue 90]", 1996-08-26, `c6d04cc2-b6e7-4776-b445-f2f8c2703e11`): no
  rights statement, published by the Institute after 1977: in copyright. Its 1975-1977 issues
  could be tested for a notice like the Technique's.
- "A Triumph of Technology: The Georgia Tech Olympic Experience" (1995): in copyright.
