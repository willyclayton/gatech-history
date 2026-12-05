# Griffin Track: what stood when (5 December 2026)

Read for `docs/opus-tasks.md` task 11 (`docs/mapping-findings.md` C2; guidebook 4.23.1). Frame: x
east, z south, metres from Tech Tower. The track is OpenStreetMap's (`leisure=track`, a ring with
the infield as a hole, centre (1, -791)); the model paints it on the ground (`ground.js`).

## Sources

- **Georgia Tech Men's Track & Field media guide 2008-09** (SMARTech, item
  e286b9a6-5934-4339-899b-2804b263490f, its extracted text; the women's guide of the same year has
  the same page): "Griffin Track was originally built in the summer of 1985 and remains one of the
  few tracks in the United States that meet international [standards]"; renovated with a Mondo
  surface as the Olympic Village's workout track, the first event on it the 1996 Georgia
  Tech-Reebok Invitational.
- **Georgia Tech Fact Book** (2001 on, `tools/data/factbook_report.md`): "80A Griffin Track Stands
  (1987)".
- **USGS 1:24,000 maps** of 1954, 1968, 1973 and 1983 (`aerial_crop.py --usgs`): no track; a street
  runs east-west across the site (z about -757) on all four, the 1983 edition included.
- **Fulton County's photographs** 2000-2022 (`aerial_crop.py -70 -860 70 -720 --res 0.3`, every
  year but 2019).
- The athletics department's facility page (ramblinwreck.com) was not reachable from the build
  machine; a web search's summary of it says the same 1985.

## What the pictures show

| years | track | stands, north side | lights |
|---|---|---|---|
| 1983 | not there: a street across the site | — | — |
| 2000-2012 | red, today's outline; a red rectangle at the west end | a grandstand with a white roof, x about -40 to 0 | none seen |
| 2015-2022 | pale (grey-beige), the same outline; blue run-ups at the west end | the grandstand gone or cut down; a long stand building north-east (x 0 to 60) | poles at the corners (their shadows) |
| 2021 | the same | a white block where the grandstand was (building work: "Griffin Track press box and grandstands to be leveled", 2020 news, by a search's summary) | the same |

## In the model

- The track and the infield's pads from 1985.5 (`AREA_FROM` and `GROUND_FROM` in `history.js`).
  Before, by the old rule, from the 1960s.
- **Not drawn (open):**
  - the surface's change from red to pale between 2012 and 2015 (the paint has one colour);
  - the grandstand of 1987 (the Fact Book) to about 2013, and what replaced it; trace them on
    the photographs of 2000-2012 and 2015-2022;
  - the corner light poles from 2015 (the survey of 2018 should have them);
  - the street of the USGS maps across the site, before 1985 (`OLD_STREETS`, if it is not there).
