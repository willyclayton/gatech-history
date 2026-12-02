# Flickr (Creative Commons), through Openverse

**What it is.** Openverse (`api.openverse.org`, anonymous) indexes openly licensed images from
Flickr, Wikimedia Commons and others. Flickr's own API and pages are not on the allowed hosts;
Openverse gives each photo's title, creator, licence, tags and a `live.staticflickr.com` image URL
(1024 px, `_b`), which the page may hot-link or the build may download.

## What it has of Georgia Tech (checked 2 December 2026)

Queries with `license=by,by-sa,cc0,pdm` (NonCommercial and NoDerivatives excluded at the source):
"Georgia Tech" 160 results, "Georgia Tech" football 240, basketball 69, "Ramblin Wreck" 64,
homecoming 15 (first 437 distinct hits cached in `tools/.yb-cache/sources/openverse_hits.json`;
387 Flickr, 50 Commons). Photographers who covered the campus and the teams:

| Flickr creator | What | Years named in title/tags |
|---|---|---|
| hectorir | football practice, players running onto the field, the Ramblin' Wreck, the Library, the snow of 2011, SGA elections, General Petraeus at the Ferst Center (NROTC) | "GT v UNC 2009", "georgiatechvsjacksonvillestate2009", "Georgia Tech v Clemson Game 2 2010" (baseball), "Pictures from the GT-UGA Women's Volleyball Game 2009", "Orange Bowl 2010" |
| Thomson20192 | football and baseball action at Bobby Dodd and Russ Chandler, the 2014 ACC Championship Game (Charlotte, v Florida State), men's basketball, tennis at the Byers complex | rarely in the text; events date some (ACC title game v FSU at Charlotte = 6 December 2014) |
| brookenovak (Brooke Novak) | "Georgia Tech vs Centenary [12.18.06]" basketball, football at Grant Field | 2006 |
| Dougtone | "Siena College Saints vs. Georgia Tech Yellow Jackets" (Times Union Center, Albany; tag "122210") | 22 December 2010 (away game) |
| johntrainor | "Ramblin' Wreck leads the way" (tag 20060921), the Wreck at the Tech-Clemson game | 2006 |
| jiuguangw | robots in the HumAnS, GRITS and Humanoid Robotics labs | "aaai2010" tag |
| kippster | a homecoming (Buzz, face painting, the DARPA Grand Challenge vehicle, "State of the Institute") | none |
| disavian | campus in snow | none |

## The catch: no dates

Openverse returns **no date taken**, and the `_b` JPEGs on live.staticflickr.com carry an empty
EXIF block (checked: `4398101623_c868790da4_b.jpg` has only an empty Exif IFD and an IPTC link).
Flickr's upload date can be read from the photo id, but that is the upload, not the picture. So a
Flickr photo is usable only when **its title or tags state the date or a datable one-time event**
(a game "v UNC 2009", "[12.18.06]", "20060921"). Many of these photographers' sets were also
copied to Commons (Brooke Novak's "Georgia Tech football team Sept 9 2006", Will Folsom's
homecoming Wreck, Thomson20192's 2013 Syracuse game): take those from Commons, where EXIF gives
the date.

## Rights

As Openverse states each one: CC BY 2.0 (most), CC BY-SA 2.0, CC0, Public Domain Mark. Credit: the
Flickr creator's name as Openverse gives it, the licence, the Flickr page (`foreign_landing_url`).
Leave out `by-nc*` and `*-nd` (the query already does).

## Good for

2006-2014 sports action and game-day life; the Wreck. Weak for campus views with years, and for
anything before 2004 (Flickr began in 2004).

## How to query (worked)

```
GET https://api.openverse.org/v1/images/?q="Georgia Tech" football&license=by,by-sa,cc0,pdm&page_size=20&page=1
#   results[]: title, creator, license, license_version, url (live.staticflickr.com), foreign_landing_url, source, tags[]
```

**Rate limit:** anonymous use was throttled hard on 2 December 2026: a 429 every few requests
(Retry-After 13-60 s), then, after about 30 requests, `Retry-After: 30792` (8.5 hours, a daily
quota). Ask a few precise queries; cache everything.

## Examples

- "Georgia Tech vs Centenary [12.18.06]", brookenovak, CC BY 2.0: basketball, 18 December 2006.
- "Pictures from the GT-UGA Women's Volleyball Game 2009", hectorir, CC BY 2.0.
- "Ramblin' Wreck leads the way", johntrainor, CC BY 2.0, tag 20060921.
