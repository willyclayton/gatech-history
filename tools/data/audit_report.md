# The audit: how each building on the map is known

Made by `tools/gen_audit.py` from the catalogue as the page builds it (`node tools/dump_catalog.mjs gatech --audit`).
The classes are in the tool's head and in the accuracy plan, section 8. Parts of buildings and hidden records are left out.

## Totals

| class | records |
|---|---|
| picture | 981 |
| dated | 548 |
| seen | 6,191 |
| today | 109 |
| rule | 1,750 |
| all | 9,579 |

## By precinct and era

Records standing at some time in the era (a record counts in every era it stands in).

### 1 Grant Field and its edges

| era | picture | dated | seen | today | rule |
|---|---|---|---|---|---|
| 1885–1899 | 0 | 0 | 0 | 0 | 0 |
| 1900–1919 | 4 | 0 | 0 | 0 | 0 |
| 1920–1945 | 6 | 3 | 0 | 0 | 0 |
| 1946–1969 | 7 | 3 | 0 | 0 | 0 |
| 1970–1999 | 6 | 4 | 0 | 0 | 0 |
| 2000–2026 | 1 | 4 | 0 | 0 | 0 |

### 2 The Hill

| era | picture | dated | seen | today | rule |
|---|---|---|---|---|---|
| 1885–1899 | 11 | 2 | 0 | 0 | 0 |
| 1900–1919 | 64 | 8 | 1 | 0 | 0 |
| 1920–1945 | 45 | 15 | 0 | 0 | 0 |
| 1946–1969 | 34 | 17 | 0 | 0 | 0 |
| 1970–1999 | 5 | 18 | 0 | 0 | 0 |
| 2000–2026 | 2 | 18 | 3 | 0 | 0 |

### 3 East dormitories, Techwood Drive, Techwood and Clark Howell Homes

| era | picture | dated | seen | today | rule |
|---|---|---|---|---|---|
| 1885–1899 | 0 | 0 | 0 | 0 | 0 |
| 1900–1919 | 129 | 0 | 0 | 0 | 0 |
| 1920–1945 | 142 | 3 | 0 | 0 | 0 |
| 1946–1969 | 76 | 10 | 0 | 0 | 0 |
| 1970–1999 | 17 | 15 | 0 | 0 | 0 |
| 2000–2026 | 0 | 15 | 14 | 0 | 0 |

### 4 Peters Park and the south-west corner

| era | picture | dated | seen | today | rule |
|---|---|---|---|---|---|
| 1885–1899 | 0 | 0 | 0 | 0 | 0 |
| 1900–1919 | 21 | 0 | 0 | 0 | 0 |
| 1920–1945 | 19 | 5 | 0 | 0 | 0 |
| 1946–1969 | 38 | 11 | 1 | 0 | 0 |
| 1970–1999 | 0 | 12 | 1 | 0 | 0 |
| 2000–2026 | 0 | 12 | 8 | 0 | 0 |

### 5 North of Third Street

| era | picture | dated | seen | today | rule |
|---|---|---|---|---|---|
| 1885–1899 | 0 | 0 | 0 | 0 | 0 |
| 1900–1919 | 0 | 0 | 0 | 0 | 0 |
| 1920–1945 | 0 | 3 | 0 | 0 | 0 |
| 1946–1969 | 4 | 8 | 4 | 0 | 0 |
| 1970–1999 | 7 | 15 | 9 | 0 | 0 |
| 2000–2026 | 5 | 27 | 49 | 1 | 0 |

### 6 West of Cherry Street

| era | picture | dated | seen | today | rule |
|---|---|---|---|---|---|
| 1885–1899 | 0 | 0 | 0 | 0 | 0 |
| 1900–1919 | 148 | 0 | 0 | 0 | 0 |
| 1920–1945 | 141 | 0 | 0 | 0 | 0 |
| 1946–1969 | 147 | 13 | 0 | 0 | 0 |
| 1970–1999 | 8 | 29 | 0 | 0 | 0 |
| 2000–2026 | 6 | 36 | 19 | 0 | 0 |

### 7 West Campus and West Hemphill

| era | picture | dated | seen | today | rule |
|---|---|---|---|---|---|
| 1885–1899 | 0 | 0 | 0 | 0 | 0 |
| 1900–1919 | 2 | 0 | 0 | 0 | 1393 |
| 1920–1945 | 2 | 2 | 0 | 0 | 1393 |
| 1946–1969 | 5 | 14 | 2 | 0 | 1393 |
| 1970–1999 | 5 | 48 | 2 | 0 | 0 |
| 2000–2026 | 5 | 52 | 67 | 0 | 0 |

### 8 The city round the campus

| era | picture | dated | seen | today | rule |
|---|---|---|---|---|---|
| 1885–1899 | 0 | 17 | 0 | 0 | 0 |
| 1900–1919 | 451 | 81 | 10 | 0 | 0 |
| 1920–1945 | 534 | 155 | 10 | 0 | 357 |
| 1946–1969 | 351 | 219 | 53 | 0 | 357 |
| 1970–1999 | 97 | 280 | 75 | 0 | 357 |
| 2000–2026 | 1 | 383 | 6030 | 108 | 357 |

## Map shapes without a name (checked first)

Shapes the USGS maps (or the campus map of 1972) draw where nothing stands today. Each was looked at on the
four editions and on the county's photographs of 2000–2022.

| id | where | shown | found |
|---|---|---|---|
| map-t1 | -554, -683 | 1954–1984 | a church (cross) on all four editions; a car park on its ground on the photograph of 2000. Holds |
| map-t12 | -178, -20 | 1911–1967 | on the Sanborn map of 1911 and the edition of 1954; Weber SST I (1968) on its ground. Holds |
| map-t14 | -138, 48 | 1954–1968 | a small shed on the edition of 1954 only. Holds |
| map-t15 | -119, 49 | 1954–1967 | a small shed on the editions of 1954 and 1968. Holds |
| map-t18 | -1045, 515 | 1954–1984 | a church (cross) on all four editions, but the shape took in the staff of the map's cross (a narrow stem on its north side, x -1050..-1043, z 485..503, over the street); a car park in 2000 and 2003. ACTED ON 4 December 2026 (read twice: the building's own north wall at z 503-505): outlined without the stem (MAP_AUDIT ring) |
| map-t19 | -701, 582 | 1954–1984 | on all four editions; rows of flats on its ground in 2000. Holds |
| map-t2 | -1196, -518 | 1954–1984 | a church (cross) on the editions of 1954, 1973 and 1983. Holds |
| map-t20 | -231, -833 | 1983–2005 | ENDED TOO EARLY: first on the edition of 1983; a building stands on it on the photographs of 2000 and 2003; by 2005 only its north block is left (x -228..-208, z -873..-851), a building site round it; that block stands in 2006, gone (a lawn) in 2007. ACTED ON 4 December 2026 (read twice): split at the block's south wall (z -851): the south and west part shown until 2003, gone by 2005; the north block is map-t20-n (MAP_AUDIT split). Left: the map's west edge is 3.5-5.5 m west of the roof (second reading only) |
| map-t20-n | -222, -864 | 1983–2007 | the north block of map-t20, which stood on alone on the photographs of 2005 and 2006. ACTED ON 4 December 2026 (read twice): shown until 2006, gone by 2007 (a lawn on the photograph of 2007) |
| map-t21 | -320, -787 | 1983–2015 | ENDED TOO EARLY, and is part of Neely: the block north of the reactor dome; stands on every photograph 2000-2012, gone by 2015 (Wikipedia: the reactor building torn down after 1999, "the remainder removed as of 2015"). ACTED ON 4 December 2026 (read twice): shown until 2012, gone by 2015; the card says it was part of the Neely centre (MAP_AUDIT). Left: the map's outline covers only the north half of the building (to z -777; the roof reaches -765, its east wing -760) and lies 5 m west of it (both readings; the wing's west edge differs, -312 or -306); the campus map of 1972 draws it, so it could appear from 1972 (Opus task 10) |
| map-t23 | -651, -742 | 1983–2010 | ENDED TOO EARLY: a building (its roof broken up) stands on the photographs of 2000-2008; gone by 2010 (open ground crossed by paths). ACTED ON 4 December 2026 (read twice): shown until 2008, gone by 2010. Left: the outline is the 1983 purple blob, about 5 m past the roof on the west and short of its north and east corners (the roof about 33 x 30 m, turned 35 degrees); not re-outlined |
| map-t24 | -135, -726 | 1983–2000 | already gone: cleared ground on the photograph of 2000 (the model kept it to 2002). ACTED ON 4 December 2026 (read twice): gone by 2000 |
| map-t25 | -708, -692 | 1983–2010 | ENDED TOO EARLY: a dark-roofed building stands on the photographs of 2000-2008; gone by 2010 (cleared ground). ACTED ON 4 December 2026 (read twice): shown until 2008, gone by 2010. Left: the outline covers about half the roof (the map's lettering is printed over the purple and the tracing left its dark pixels out; the roof about 37 x 30 m, turned 35 degrees); not re-outlined |
| map-t27 | -91, -646 | 1983–2002 | a building on the photograph of 2000; the Ford ES&T Building by 2005. Holds |
| map-t28 | -128, -525 | 1983–2005 | a building on the photographs of 2000 and 2003; the Klaus building going up in 2005. Holds |
| map-t3 | -1241, -370 | 1954–1984 | on all four editions; a scrapyard on its ground in 2000. Holds |
| map-t4 | -1236, -327 | 1954–1984 | on all four editions; open ground in 2000. Holds |
| map-t5 | 866, -299 | 1954–2000 | a church (cross) on all four editions; a building site in 2000 (Midtown Center, 2001). Holds |
| map72-du72 | 233, -453 | 1972–2000 | a house of the campus map of 1972; the present house on its ground in 2000. Holds |
| map72-ka72 | 275, -449 | 1972–2000 | not looked at yet |
| map72-sigmachi | 231, -341 | 1952–2000 | not looked at yet |
| map72-thetachi | 219, -552 | 1957–2002 | not looked at yet |
| lost-elecres | -343, -664 | 1965–2007 | NEW 4 December 2026 (read twice): the Electronics Research Building on the USGS shape at -345, -661 (gen_topo.py `keep`): the Alumnus of November/December 1964 puts it "just south of the Frank H. Neely Nuclear Research Center", and the Marcus Nanotechnology Building was built on its site (Wikipedia); the only building on that site on the photographs of 2000-2006; Fact Books building 79, 1965 (Wikipedia: 1966), to the edition of 2007; a building site on the photograph of 2007. Outline from the roof on the photograph of 2000 (both readings within 1.5 m), not the map's, which is turned 3.6 degrees and falls 3-7 m short |
| lost-neely | -313, -746 | 1963–2007 | WRONG BUILDING: drawn on the USGS shape at -345, -661 (gen_topo.py `keep` names it Neely), but that is the large flat-roofed block that stood until 2005-07, the Electronics Research Building (1966) on whose site the Marcus Nanotechnology Building went up (Wikipedia, Marcus Nanotechnology Building); the reactor is map-t22 and its block map-t21. ACTED ON 4 December 2026 (read twice): Neely is the dome, a circle fitted on the photograph of 2000 (centre -312.75, -745.7, 25.4 m across; the second reading 26 m), 1963 (Fact Books, 87) until 2006, gone by 2007; one floor with plain walls (the Blue Print's photograph of 1974 shows no windows; Wikipedia: one floor); the block is map-t21; the shape at -345, -661 is lost-elecres. Left: the dome's proportions (renderer, Fable) |
| map-t16 | | no longer shown | DUPLICATE: the map's church at North Avenue and Peachtree Street is North Avenue Presbyterian Church, which the model already shows (r4271534, from 1900) in today's outline: two buildings drawn on one 1954-1984. ACTED ON 4 December 2026 (read twice: the photographs of 2000 and 2003 show the one building where the maps draw two blocks): not drawn (MAP_AUDIT drop) |
| map-t17 | | no longer shown | DUPLICATE: the east half of the same church (see map-t16). ACTED ON 4 December 2026: not drawn (MAP_AUDIT drop) |
| map-t22 | | no longer shown | ENDED TOO EARLY, and is the Neely reactor: the round dome (about 25 m across, centre near -313, -750) stands on the photographs of 2000, 2003 and 2005, gone by 2007. ACTED ON 4 December 2026 (read twice: the dome stands on that of 2006 too): not drawn (MAP_AUDIT drop); the dome is lost-neely |

## Shown by a rule

- 1,393 schematic houses of the West Hemphill neighbourhood (pattern and years 1905–1965 from the neighbourhood's history, not from a picture of each house): to be replaced precinct by precinct, as on Sanborn sheet 57.
- 357 houses of Home Park shown from 1925 (the neighbourhood was built up from 1901); each one's own first evidence is the year the switch "only what a source shows" uses.

Home Park's houses by their own first evidence: 1954: 1, 2000: 69, 2003: 21, 2005: 11, 2007: 2, 2010: 1, 2014: 251, 2017: 1.

## Georgia Tech's buildings without a recorded year (35)

Shown from the first map or photograph that has them; a year from the Fact Books, the plans or the Archives would replace it.

| precinct | id | name | no. | shown from | by |
|---|---|---|---|---|---|
| 2 | w42831047~s0 | New Shop Building | 45 | 1911 | sanborn |
| 4 | w42706662 | ΣΝ | 325 | 1951 | record |
| 4 | w42706800 | Westminster Christian Fellowship (WCF) | 346 | 2000 | aerial |
| 4 | w42706815 | ΧΨ | 305 | 2000 | record |
| 4 | w42706816 | ΑΧΩ | 331 | 2000 | record |
| 5 | r302113 | ΔΣΦ | 307 | 1955 | record |
| 5 | w42726152 | ΚΣ | 311 | 1960 | record |
| 5 | w42725913 | ΣΦΕ | 326 | 1967 | record |
| 5 | w42706611 | ΑΤΩ | 302 | 1972 | record |
| 5 | w42706787 | ΛΧΑ | 312 | 1972 | record |
| 5 | w42726125 | ΨΥ | 321 | 1972 | record |
| 5 | w42830020 | ΔΤΔ | 308 | 1972 | record |
| 5 | w42830080 | ΣΑΕ | 323 | 1972 | record |
| 5 | w42706609 | ΠΚΦ | 336 | 2000 | record |
| 5 | w42706610 | ΦΚΘ | 318 | 2000 | record |
| 5 | w42706780 | ΘΞ | 329A | 2000 | record |
| 5 | w42706784 | ΣΧ | 324 | 2000 | record |
| 5 | w42706813 | Catholic Center | 341 | 2000 | aerial |
| 5 | w42725899 | ΔΥ | 309 | 2000 | record |
| 5 | w42725942 | Grace House | 343 | 2000 | aerial |
| 5 | w42725972 | ΑΣΦ | 333 | 2000 | aerial |
| 5 | w42726048 | ZBT | 330 | 2000 | aerial |
| 5 | w42726110 | ΑΞΔ | 322 | 2000 | aerial |
| 5 | w42726189 | Custodial Services | 33B | 2000 | aerial |
| 5 | w42830320 | ΠΚΑ | 320 | 2000 | aerial |
| 5 | w42725860 | ΚΑ | 310 | 2003 | aerial |
| 5 | w42830212 | ΦΜ | 362 | 2005 | record |
| 5 | w42706778 | CCF | 332 | 2009 | gt |
| 5 | w42706791 | Tech Wesley | 344 | 2009 | gt |
| 5 | w42706814 | ΑΔΧ | 337 | 2009 | gt |
| 5 | w42725968 | ZTA | 338 | 2009 | gt |
| 5 | w42725969 | ΑΓΔ | 333 | 2009 | gt |
| 5 | w42726021 | TKE | 327 | 2009 | gt |
| 7 | w42872500 | Whitehead - Pharmacy | 177J | 2003 | aerial |
| 8 | w42726698 | GTRI Parking | 141B | 2009 | gt |

## Georgia Tech's buildings shown only today (1)

Nothing before today's map shows them.

| precinct | id | name | no. | shown from | by |
|---|---|---|---|---|---|
| 5 | w60980695 | ΦΣK | 319 | 2026 | - |

## Things on the ground that are not buildings

From `node tools/dump_catalog.mjs gatech --grounds`. record: a written source gives the year; photo: shown from
the first aerial photograph that has it; map: on today's map only, shown from today; placed: put where a text
says, its shape not from a picture; rule: no source, the renderer's rule (a track from the early 1960s, a pool
from 1950); none: on today's map and drawn as plain lawn or paving in every year (nothing shown to date).

| kind | record | photo | map | placed | rule | none | all |
|---|---|---|---|---|---|---|---|
| track | 6 | 0 | 0 | 0 | 9 | 0 | 15 |
| pool | 0 | 31 | 3 | 0 | 98 | 0 | 132 |
| field | 0 | 4 | 0 | 1 | 0 | 0 | 5 |
| pitch | 0 | 0 | 0 | 0 | 0 | 79 | 79 |
| turf | 0 | 0 | 0 | 0 | 0 | 1 | 1 |
| court | 0 | 0 | 0 | 0 | 0 | 21 | 21 |

### Shown by a rule, the largest first

| id | kind | where | m² | shown from |
|---|---|---|---|---|
| g-track-1795 | track | -1548, 2165 | 13161 | 1962 (rule) |
| g-track-39 | track | -1672, -606 | 4223 | 1962 (rule) |
| g-track-1581 | track | 1072, 1187 | 1722 | 1962 (rule) |
| g-track-71 | track | -1543, 2095 | 970 | 1962 (rule) |
| g-pool-1741 | pool | 1736, 1071 | 316 | 1950 (rule) |
| g-pool-1022 | pool | 560, -1859 | 192 | 1950 (rule) |
| g-pool-1201 | pool | 990, -29 | 185 | 1950 (rule) |
| g-pool-1305 | pool | 863, -473 | 178 | 1950 (rule) |
| g-pool-1585 | pool | 1115, 677 | 156 | 1950 (rule) |
| g-pool-1036 | pool | 556, -2016 | 145 | 1950 (rule) |
| g-pool-464 | pool | -494, -2114 | 144 | 1950 (rule) |
| g-pool-1582 | pool | 1140, 1274 | 138 | 1950 (rule) |
| g-pool-987 | pool | 432, -1037 | 137 | 1950 (rule) |
| g-pool-1742 | pool | 1663, 874 | 137 | 1950 (rule) |
| g-pool-1643 | pool | 1172, -889 | 135 | 1950 (rule) |
| g-pool-1370 | pool | 882, -1266 | 133 | 1950 (rule) |
| g-pool-315 | pool | -662, -2017 | 130 | 1950 (rule) |
| g-pool-810 | pool | 303, 1062 | 129 | 1950 (rule) |
| g-pool-1340 | pool | 904, -710 | 129 | 1950 (rule) |
| g-pool-1129 | pool | 788, 1221 | 128 | 1950 (rule) |
| g-pool-1573 | pool | 1227, 1407 | 127 | 1950 (rule) |
| g-pool-1625 | pool | 1041, -332 | 127 | 1950 (rule) |
| g-pool-988 | pool | 455, -1020 | 121 | 1950 (rule) |
| g-pool-1662 | pool | 1261, -1339 | 119 | 1950 (rule) |
| g-pool-1050 | pool | 562, -2230 | 118 | 1950 (rule) |
| g-pool-1365 | pool | 736, -816 | 117 | 1950 (rule) |
| g-pool-1380 | pool | 718, -1402 | 117 | 1950 (rule) |
| g-pool-706 | pool | 37, -2288 | 116 | 1950 (rule) |
| g-pool-1621 | pool | 1029, -410 | 116 | 1950 (rule) |
| g-pool-296 | pool | -910, -1656 | 115 | 1950 (rule) |
| g-pool-1657 | pool | 1401, -1328 | 115 | 1950 (rule) |
| g-pool-866 | pool | 570, -99 | 112 | 1950 (rule) |
| g-pool-1005 | pool | 614, -1101 | 108 | 1950 (rule) |
| g-pool-609 | pool | 121, 337 | 106 | 1950 (rule) |
| g-pool-1322 | pool | 844, -344 | 106 | 1950 (rule) |
| g-pool-790 | pool | 275, 1112 | 104 | 1950 (rule) |
| g-pool-1369 | pool | 744, -1223 | 103 | 1950 (rule) |
| g-pool-1712 | pool | 1322, -1632 | 103 | 1950 (rule) |
| g-pool-298 | pool | -801, -1734 | 101 | 1950 (rule) |
| g-pool-991 | pool | 426, -804 | 101 | 1950 (rule) |

