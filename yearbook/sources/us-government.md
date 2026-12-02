# US federal government photographs (National Archives catalogue; mirrors on Commons)

**What it is.** Photographs taken by federal employees in the course of their work are **public
domain in the United States** (17 U.S.C. § 105): White House photographers (the Carter and Obama
presidential photograph series), NASA, the armed forces (DoD / DVIDS), FEMA. The National Archives
catalogue (`catalog.archives.gov`) holds the presidential series with full-size JPEGs; many are
also on Wikimedia Commons, tagged `PD-USGov-*`.

## What it has of Georgia Tech (checked 2 December 2026)

The catalogue's own search API (`/proxy/records/search`, the one its web page uses; the documented
`/api/v2` needs a registered key and answers HTML without one) with
`typeOfMaterials=Photographs and other Graphic Materials`: 23 hits for "georgia institute of
technology", 77 for "georgia tech". The ones **at** Georgia Tech, with a digital image:

| Date | naId | What | Image |
|---|---|---|---|
| 1979-02-20 | 6340627, 6340626 | President Jimmy Carter delivers remarks at a special convocation at Georgia Tech (in academic robes, before the Institute's seal and a full arena) | `.../carter/jc-whsp/173341/183599/nlc09499_3_a.jpg`, `.../183596/nlc09497_28_a.jpg` (3150 px) |
| 1979-02-20 | 183597, 183600, 183601, 183602 | the same day ("commencement ceremonies"), Carter speaking; greeting Billy Carter; greeting Miss Lillian Carter | small GIFs only |
| 2015-03-10 | 674696466, 183897994, 200283675 | President Barack Obama speaks on college affordability at Georgia Tech; shakes hands with students on the way to the stage (the arena's "Georgia Tech" ribbon board behind); greets letter-writer Tara Lax | full-size JPEGs (White House Photo Office, Pete Souza's P031015PS series) |
| 2015-03-10 | 231741040, 236747723, 234096066, 234096068 | the same event, from White House staff members' Twitter accounts | JPEGs; left out (personal accounts: authorship less clear-cut) |

Contact sheets and folders without dates on the image: Carter at the Navy-Georgia Tech game
(11-12 November 1977, at Annapolis, fileUnits 176822-176836: contact sheets), the Georgia Tech
basketball team with Hugh Carter (29 December 1977), the Georgia Tech women's basketball team
(27 November 1979, no image online), Carter at a Georgia Tech energy seminar (2 September 1979,
no image online), Carter with Bobby Dodd (10 May 1979, no image online).

Not Georgia Tech, though named: NASA Glenn photographs of a "Georgia Tech Research Institute &
Advance Components Test Facility" (1986) and a "Georgia Tech pulsing valve" (2003) are rigs at
NASA's Cleveland centre; FEMA's 2012 "Think Tank" at the Georgia Tech Centergy building is a
conference call, not campus life.

## Rights

Public domain: a work of the United States government (White House photographers, NASA, FEMA are
federal employees). Credit as the catalogue gives it: "White House Photograph Office (Carter
Administration), National Archives, naId 6340627"; "Official White House Photo by Pete Souza,
National Archives, naId 183897994".

## Good for

Rare, high-quality news pictures for **1979** and **2015** (presidential visits). Nothing for
the other years. The 1996 Olympics (Georgia Tech was the Olympic Village) left no federal
photographs in the catalogue under "georgia tech" or "olympic village".

## How to query (worked)

```
GET https://catalog.archives.gov/proxy/records/search?q="georgia institute of technology"&limit=100&page=1&typeOfMaterials=Photographs and other Graphic Materials
#   body.hits.hits[]._source.record: title, productionDates, scopeAndContentNote, digitalObjects[].objectUrl, ancestors
GET https://catalog.archives.gov/medialz/presidential-libraries/carter/jc-whsp/173341/183599/nlc09499_3_a.jpg   # the image (200, 4 MB)
```

Cached answers: `tools/.yb-cache/sources/nara_hits.json`; the images looked at by eye in
`tools/.yb-cache/sources/nara/`.

## On Commons

Federal photographs mirrored on Commons are found by the Commons searches (see
`wikimedia-commons.md`; "Georgia Tech" Obama, NASA, ROTC). NASA's own image API
(`images-api.nasa.gov`) and DVIDS are not on the allowed hosts.
