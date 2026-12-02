# The Technique (student newspaper), on SMARTech

**What it is.** Georgia Tech's student newspaper ("the South's Liveliest College Newspaper"),
weekly in term, scanned issue by issue in SMARTech (Student Organization Archives, finding aid
resource 239). Titles read `Technique [Volume 64 [74], Issue 06]`; `dc.date.issued` is the issue date.

**Years on SMARTech.** 1911 to the present (checked: `Technique [Volume 110, Issue 01]`,
2024-08-16, is there; 1978, 1991, 1993, 2005 and 2015 issues are there too).

## Good for

- **Readable headlines**: the top of the front page, cut at 110 dpi, says what the campus was
  talking about that week (football results, elections, construction, protests, the Olympics).
- Photographs of events and sports on the front page.
- Bad for: campus views (few), photograph quality (newsprint halftones), and OCR (columns run
  together; the stage finds the headline by type size: guidebook 6.23.5 point 8).

## Rights (be precise)

- **1911-1930**: public domain, published before 1931.
- **1931-1977**: an issue is used only if its own text prints no copyright notice: **public domain,
  published before 1978 without a notice** (the owner's rule, guidebook 4.9c). The stage tests the
  issue's text for "copyright ... technique / board of student publications".
- **1978 onward: in copyright, no open licence.** Every Technique item on SMARTech, checked for
  1975, 1978, 1991, 1993, 2005, 2015 and 2024 issues, carries
  `dc.rights = "Unless otherwise noted, all materials are protected under U.S. Copyright Law and all rights are reserved"`
  and `dc.rights.uri = https://rightsstatements.org/page/InC/1.0/` (In Copyright). The
  `dc.rights.metadata = CC0` on the same items applies to the **catalogue record only**, not the
  newspaper. (The InC statement is a blanket one: it is on pre-1978 issues too, whose real status
  is decided by the notice test above.)
- So: **no Technique pages after 1977**, and no "fair use" of them.
- The 1978-1988 exception (published 1978 to 1 March 1989 without a notice and never registered;
  Commons' "PD US no notice 1989", the rule that frees the Duke *Chronicle* scans in
  `wikimedia-commons.md`) does not help here: the issue of 15 July 1983 prints "©Technique" in
  its masthead box (checked in its TEXT bitstream, `2e45ed75-...`). The OCR of 10 April 1987 does
  not show one, but OCR misses; it would need a page-by-page look and the owner's decision.

## How to query (worked)

```
GET https://repository.gatech.edu/server/api/discover/search/objects?query=dc.title:Technique AND dc.date.issued:[1965 TO 1965]&dsoType=ITEM&size=100
GET https://repository.gatech.edu/server/api/core/items/<uuid>/bundles?embed=bitstreams     # the issue PDF
```

Runbook: `python3 tools/gen_yearbook.py technique 1911-1977` (three issues a year, autumn,
winter, spring; guidebook 6.23.3).

## Examples

- `Technique [Volume 76 [86], Issue 21]`, 1991-03-01 (`63fa0e98-b0a7-4354-b72e-4ff6f48693c1`): InC.
- `Technique [Volume 91, 2005 Homecoming Issue]`, 2005-11-04 (`90c0075d-44ae-4c12-a738-00e51c5eb179`): InC.
