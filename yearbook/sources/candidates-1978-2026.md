# Candidates for 1978-2026

`tools/.yb-cache/commons_candidates.json`: **347 pictures** of Georgia Tech with a known
year 1978-2026, chosen 2 December 2026 for `gen_yearbook.py commons` (6.23.3 in the guidebook).
Each item: `y`, `cat` (news, campus, life, sports), `src` (a 960 px thumbnail on
upload.wikimedia.org, or the original when it is narrower; a live.staticflickr.com `_b` image; or
a National Archives JPEG on catalog.archives.gov), `cap`, `credit`, `lic`, `page`, `date_basis`.

By kind: news 37, sports 93, student life 74, campus 143.
By source: Wikimedia Commons 341, Flickr through Openverse 5, National Archives 1.

**Empty years: 1982, 1987-1995, 1997-2003.** Thin (under 10): 1978-1981, 1983-1986, 1996, 2004, 2015, 2017, 2021-2023, 2026.

## Per year

| Year | All | News | Campus | Life | Sports | Sources |
|---|---|---|---|---|---|---|
| 1978 | 1 | 1 | 0 | 0 | 0 | Commons 1 |
| 1979 | 5 | 4 | 0 | 1 | 0 | Commons 5 |
| 1980 | 1 | 0 | 1 | 0 | 0 | Commons 1 |
| 1981 | 3 | 1 | 0 | 0 | 2 | Commons 3 |
| 1982 | 0 | 0 | 0 | 0 | 0 | - |
| 1983 | 2 | 1 | 0 | 0 | 1 | Commons 2 |
| 1984 | 1 | 1 | 0 | 0 | 0 | Commons 1 |
| 1985 | 4 | 1 | 1 | 0 | 2 | Commons 4 |
| 1986 | 3 | 1 | 0 | 0 | 2 | Commons 3 |
| 1987 | 0 | 0 | 0 | 0 | 0 | - |
| 1988 | 0 | 0 | 0 | 0 | 0 | - |
| 1989 | 0 | 0 | 0 | 0 | 0 | - |
| 1990 | 0 | 0 | 0 | 0 | 0 | - |
| 1991 | 0 | 0 | 0 | 0 | 0 | - |
| 1992 | 0 | 0 | 0 | 0 | 0 | - |
| 1993 | 0 | 0 | 0 | 0 | 0 | - |
| 1994 | 0 | 0 | 0 | 0 | 0 | - |
| 1995 | 0 | 0 | 0 | 0 | 0 | - |
| 1996 | 2 | 2 | 0 | 0 | 0 | Commons 2 |
| 1997 | 0 | 0 | 0 | 0 | 0 | - |
| 1998 | 0 | 0 | 0 | 0 | 0 | - |
| 1999 | 0 | 0 | 0 | 0 | 0 | - |
| 2000 | 0 | 0 | 0 | 0 | 0 | - |
| 2001 | 0 | 0 | 0 | 0 | 0 | - |
| 2002 | 0 | 0 | 0 | 0 | 0 | - |
| 2003 | 0 | 0 | 0 | 0 | 0 | - |
| 2004 | 6 | 0 | 5 | 1 | 0 | Commons 6 |
| 2005 | 18 | 2 | 11 | 5 | 0 | Commons 18 |
| 2006 | 16 | 0 | 2 | 9 | 5 | Commons 14, Flickr 2 |
| 2007 | 25 | 2 | 10 | 8 | 5 | Commons 25 |
| 2008 | 16 | 1 | 9 | 4 | 2 | Commons 16 |
| 2009 | 11 | 0 | 0 | 4 | 7 | Commons 9, Flickr 2 |
| 2010 | 25 | 1 | 18 | 1 | 5 | Commons 24, Flickr 1 |
| 2011 | 10 | 2 | 7 | 1 | 0 | Commons 10 |
| 2012 | 25 | 0 | 13 | 7 | 5 | Commons 25 |
| 2013 | 21 | 0 | 8 | 1 | 12 | Commons 21 |
| 2014 | 25 | 0 | 13 | 3 | 9 | Commons 25 |
| 2015 | 5 | 3 | 1 | 1 | 0 | Commons 4, NARA 1 |
| 2016 | 17 | 2 | 4 | 6 | 5 | Commons 17 |
| 2017 | 5 | 0 | 1 | 1 | 3 | Commons 5 |
| 2018 | 11 | 0 | 8 | 2 | 1 | Commons 11 |
| 2019 | 25 | 3 | 8 | 6 | 8 | Commons 25 |
| 2020 | 11 | 0 | 4 | 2 | 5 | Commons 11 |
| 2021 | 7 | 1 | 4 | 2 | 0 | Commons 7 |
| 2022 | 2 | 0 | 2 | 0 | 0 | Commons 2 |
| 2023 | 8 | 1 | 2 | 2 | 3 | Commons 8 |
| 2024 | 12 | 2 | 3 | 1 | 6 | Commons 12 |
| 2025 | 17 | 4 | 8 | 2 | 3 | Commons 17 |
| 2026 | 7 | 1 | 0 | 4 | 2 | Commons 7 |

## How they were found

1. **Commons category tree** (`wikimedia-commons.md`): 170 categories (2,613 files) under Georgia Tech,
   its buildings, athletics, events, Bobby Dodd Stadium, McCamish Pavilion, Alexander Memorial
   Coliseum and the Ramblin' Wreck; then 40 full-text searches of the File namespace. 3,063 files
   with metadata (`tools/.yb-cache/sources/commons_meta.json`). Files found only by search had to
   name Georgia Tech or one of its venues in the title or description.
2. **Year**: the file's Commons "Date" field (date taken, mostly EXIF) when it is 1978-2026; a date
   in the file's own title wins when they differ (the Duke Chronicle scans carry their 2014 scan
   date in the Date field and the issue date in the title; "BDS2013" was dated 2017). Files
   without a year, or whose title or category names a year before 1978 (scans of old pictures),
   are out. Flickr photos only when the title or the photographer's tags state the date
   (`[12.18.06]`, `20060921`, `122210`, `gtvsjsu2009`). `date_basis` says which.
3. **Rights**: the file's `LicenseShortName`: CC BY / BY-SA (2.0-4.0), CC0, public domain (US
   federal work; PD US no notice 1989 for the Duke Chronicle). No NC or ND file was met.
4. **Of Georgia Tech, not incidental**: left out by rule and by reading every title: downtown
   and Midtown buildings, the Academy of Medicine, Junior's Grill, the Paper Museum's exhibits,
   Atlanta United at Bobby Dodd, bowl games and away games where the other team is the subject
   (Virginia Tech's "Orange Effect", Tulane's new stadium, the Independence Bowls), portraits of
   alumni and GTRI directors, plaques, markers, logos, uniforms, licence plates, signs, maps,
   NASA images that only credit Georgia Tech, Georgia Tech Savannah. Kept: Georgia Tech games
   at home; away games where Tech players are the subject (Siena 2010, the 2014 ACC
   Championship Game, Georgia at SunTrust Park 2017, the 2026 ACC indoor meet); Duke Chronicle
   pictures of Duke-Georgia Tech games.
5. **Variety**: per year, up to 25: first news (target 6), then sports (8), student life (6),
   campus (8), dealt out round-robin over the Commons categories (at most 3 from one category,
   one picture per near-identical title: "(cropped)", "(adjusted)", numbered series), then topped
   up in the same order. Buildings fill what is left, which is why campus is the largest kind.
6. **Captions**: from the file's description (first sentence, wiki markup removed), rewritten by
   hand for about 100 files (`ov.json`; the scripts that made the list are kept in `tools/.yb-cache/sources/build/`: `sched.py` crawls and searches Commons, `select.py ov.json` picks, `report.py` counts); credits as the source
   gives the author.
7. **Checked by eye**: the NARA photographs (Carter 1979, Obama 2015) and the Flickr additions
   (Wreck 2006 and 2009, Centenary 2006, Siena 2010) were downloaded and looked at; the Commons
   picks were judged from title, description and categories only. **The reviewers' contact
   sheets (README plan, step 2) are still needed** before merging.

## Gaps

- **1982, 1987-1995**: nothing openly licensed and dated. The Blue Print, Technique and
  Alumnus are in copyright (the Technique of 15 July 1983 prints "©Technique"); the Archives'
  photographs carry no licence; DLG's AHC and AJC photographs are InC. More Duke Chronicle
  (and other student newspapers' "no notice 1978-89") scans on Commons could fill some years.
- **1996**: only two DoD photographs of the Aquatic Center; no openly licensed pictures of the
  Olympic Village, the boxing at Alexander Memorial Coliseum, or students that summer. (4 December
  2026: the Australian Paralympic Committee's photographs of the athletes' village and the
  Aquatic Center, a second DoD photograph and the CDC's of the boxing were found and added:
  `findings/search-1987-2003.md`. Still none of students that summer.)
- **1997-2003**: empty: Commons and Flickr begin in earnest in 2004.
- **2015, 2017, 2021-2023**: under 10 each; Openverse (Flickr) was cut off for 8.5 hours after
  about 30 queries, so the Flickr sets of the regular photographers (hectorir, Thomson20192,
  johntrainor, brookenovak) were not paged through; most need a dated title anyway.
- No readable newspaper headlines after 1977 except the Duke Chronicle pages (1981-1986).
