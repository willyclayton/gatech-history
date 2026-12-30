# Skyline and stadium surfaces: what is wrong, 25 December 2026

SEEN = in a picture; READ = in a text; INFERRED = worked out. Paths: `yb/` = gatech/img/yb/ ; `ph/` = the photographs, by decade (kept outside this repository) .
Hex = pixels as photographed (sun, haze and white balance included): shaded / median / sunlit, 15th, 50th, 85th centile. It is not a paint reference. The "wall" column is my pick for the data, INFERRED from the sunlit value.
Share of view = my id-raster of the model's own boxes through the solved cameras (`proj.py`, run on `recs.txt`), as % of the sky-and-skyline strip. The stands are not in it, so low buildings are overstated.
Rendered and compared: 2016 (cmd47f), 2007 (cm3254, cm0584), 2020 (cmc5a0); free views of 1970, 2012, 2019.

## 1. Missing from the model

| | Roosevelt House | Palmer House |
|---|---|---|
| Record | none in the model (searched osm.json, wiki.json, history.js) | none. OSM's "Palmer House" w234733181 is another building, of 1907 |
| What | 17 storeys, elderly people's flats, straight over the south stand and its board | brick high-rise behind it, right of it from the north deck |
| Built | 1973 (READ, en.wikipedia "Demolished public housing projects in Atlanta"; a search summary also credits the AJC, page not opened) | 1966 (READ, same article). Standing in August 1968 (READ, DLG geh_caprogress_278 and _279) |
| Gone | imploded 27 Feb 2011 (READ, same; hg.gatech.edu/node/64624 in search results) | taken down floor by floor, spring 2011 (READ, same) |
| Seen | yb/1985/cm_35aebadba191, ph/1990s/1990_gsu-ajc-5253, ph/1990s/1995_gt-069777, yb/2005/cm_d07557937ad9, yb/2007/cm_3254e08d8b70; not in yb/2020/cm_c5a04808d222 | 1990, 1995 and 2007 pictures; aerial of 2008; bare lot on that of 2012 |
| Plan [x, z] | about x 181-223, z 202-224, +-4 m (county aerials 2000, 2005, 2010; lot empty 2012). The 2007 camera's rays at z 202 give x 183 and 222: independent agreement | roof, aerial 2008, lean not removed: west wing x 188-218, z 712-730; east wing x 219-247, z 707-726; north wing x 209-225, z 675-705; links between. +-5 m |
| Height | 46.3 m by the camera of October 1985 (`fits/oct85-south-stand.json`): ground at -13.4 on the map's scale by the survey, 17 floors of 2.64 m, plant to 50.5 m. (First read as 52 m, +-5, by the 2007 camera.) 17 storeys counted on the 1990 picture (ground floor included) and READ (nique.net, search summary only) | not measured well; storeys not counted |
| Wall | white-cream concrete grid. In sun b39573-c2a180 (2005, warm evening), d3d3d1 (2007, cloud). Use `ddd6c6` | red-brown brick 71594f / 846c6a (2007). Use `8a5a4c`; a pale stair shaft and pale end strips (1990) |
| Glass | dark: 171612 (2005), 3a3c31 (2007). Use `23262a` | not resolved |
| Pattern | north face 7 wide bays x 17 rows, openings 0.88 of the bay, 0.69 of the storey: seven bays of 5.7 m, windows 0.91 of the bay and 0.78 of the storey, 1.6 m blank over the top row (1985). End walls blank with one dark slot | rows of small windows |
| Top | flat; plant box over the middle third, one storey, tan a08f6c | flat, shaft rising above the roof |

Roosevelt House is the largest thing over the south stand from 1973 to 2010. It is the biggest single error found.
**October 1985 from the field:** the Georgia-Pacific Tower, the Coastal States building and the Marriott Marquis stand on the photograph's lines of sight to about a degree.
Three blocks could not be named and are not drawn: at dx/dz 0.441 to 0.485 (top 0.106 of the distance up, a low dome before it), 0.110 to 0.142 (0.093, rounded, striped upright) and
0.070 to 0.082 (0.094, cut by trees), counted from the camera at (144.6, -48.4).
**Unidentified:** a round cast-concrete core, going up in 1970 between Windsor Over Peachtree and the Life of Georgia tower (SEEN, ph/1970s/1970_gt-015602). It lies roughly on the line to today's Bank of America Plaza. No name, finished form or end date found: do not draw it.

## 2. Drawn wrong, by how much of the view they fill

| # | id, name in data | Year, source | Share | Model now | Photograph | Data |
|---|---|---|---|---|---|---|
| 1 | w26800371 Tower Square | 1980 (Wikipedia infobox; its lead says 1982) | 6.4% (2016) | wall right since 11bb365; windows wash out to a blank slab | SEEN 2016, 2005: white f3f2ee, black windows 17170d in 7 wide bays x about 43 rows; blank crown of about 15 m; blank corner strips | `wall:'f0eee6', glass:'17181a', fac:{bay:6.9,ww:.79,sill:.25,head:.75,rows:43,storey:4.1}`. Sign on the west crown: BELLSOUTH letters in 2005, AT&T globe in 2016 (SEEN); AT&T gone 2020 (READ, Wikipedia references) |
| 2 | w39449840 Bank of America Plaza | 1992 | 6.1% (2016) | near-black, neutral | SEEN: red-brown. Sunlit 906a5d and a5877d (2016), 987d74 (2005); shade 23232d. Two tall pale strips of small windows up the corners in 2016. Crown orange at night (yb/2024/cm_7937a5624e17) | `wall:'7d5548', glass:'1c1d24'` |
| 3 | w30978402, no name: One Georgia Center, first the Life of Georgia Building | 1968 (Wikipedia; OSM) | 4.7% (2016) | blue-grey glass box | SEEN 1970 (sharp), 2005, 2016, 2018: white marble (READ: Georgia marble). 22 rows between white slab edges, about 28 narrow bays with white fins on the west face; blank white panelled crown of about 12 m, 14 or so panels; open colonnade below | `nm:'One Georgia Center', look:'concrete', wall:'f1efea', glass:'2a2d30', fac:{bay:1.45,ww:.6,sill:.12,head:.8,rows:22,storey:4.1,base:1.6}`. 1970: LIFE of GEORGIA in dark letters on the north crown, a logo going up on the west. Not seen 2005 on |
| 4 | w39449002 Peachtree Summit Building | 1975 (OSM; Wikipedia list) | 2.8% (2007) | blue glass, vertical stripes | SEEN 1993, 2007, 2018, 2020: level bands, pale concrete and dark glass; 747e88 / 8894a0 / a6abaf (2007) | `look:'concrete', wall:'aaa9a2', glass:'2b3138', fac:{ww:.98,sill:.35,head:.9}` |
| 5 | w43891014, w43890968, w43890894 North Avenue Apartments | 1996 in data; SEEN largely built in the slide of September 1995 | 1.9 + 0.8 + 0.9% | flat roofs, strong red, white window frames | SEEN 1995, 2005, 2007, 2018: brown-red brick 85746a (2020), af8462 (2005); cream bands; steep gables, hipped grey-green roofs 6f7170 / 778183 | `wall:'8f5e50'`, roof `6f7672`, gabled and hipped; cream string courses |
| 6 | w234939892 (tower part ~2), no name | 1972 (Wikipedia list, by the repo) | 0.9% from the north deck | grey glass | SEEN 2005: blank buff west wall cbbbab with one dark slot at the top, dark glazed north face in a buff frame. SEEN 2018: west wall white, north face navy glass in bands. Changed between; date not found | to 2005 `wall:'cbbfab', glass:'2c2f33'`; by 2018 `wall:'eceef0', glass:'1d2f55'`. Needs a blank west wall |
| 7 | w234938418 Midtown Center | 2001 | 0.8% (2016) | dark blue glass | SEEN 2016, 2005: cream grid dbe0dc, square dark panes, about 10 bays x 14 rows | `look:'concrete', wall:'dedccf', glass:'3e433d', fac:{bay:3.6,ww:.72,sill:.2,head:.85}` (bay INFERRED) |
| 8 | w26800176 725 Spring Street NW Parking | 1986 (county) | 1.6% (2016) | bright red brick block | SEEN 2016: no brick building there; pale decks and trees | `look:'deck', wall:'cfcabd'` |
| 9 | w886041054 AT&T Midtown Center II | 2002 | 0.8% | red-brown panels (style `modern`) | SEEN 2016, 2005: cream frame e4e5d7, dark strip windows, 5 rows | `look:'concrete', wall:'e2e0d2', glass:'3e3f39', fac:{ww:.9,sill:.25,head:.8,rows:5}` |
| 10 | w164876770 The Exchange at Tower Square | 1975 (county) | 1.0% | concrete, many windows | SEEN 2016: nearly blank pale box eae6db, one dark slit near the top | `wall:'e2dfd2'`, one strip |
| 11 | w234939890 Windsor Over Peachtree | 1964 | 0.6% | green glass | SEEN 1970, 2016: brown, thin pale slab lines at each floor; bca094 lit, 373a41 shade | `look:'buff', wall:'a5897a', glass:'3a3634'` |
| 12 | w270470096 Twelve Centennial Park Tower I | 2007 | 1.4% (2007), 0.8% (2020) | tan blank block in 2007; dark green glass in 2020 | SEEN 2007, 2018: light blue glass 7c9ab4 | `glass:'5f86ab'` |
| 13 | w41390676 Truist Plaza Building | 1992 | 1.3% (2007) | about right, a little plain | SEEN: blue-grey 8595a5 (2007), 485867 (2020), stepped crown | `glass:'4a5a6b'` |
| 14 | w536670474 ViewPoint, w536841833 Spire, w445841094 SkyHouse South | 2008, 2005, 2016 | 1.1, 0.5, 0.4% | dark glass | SEEN 2016: ViewPoint pale grey c6cacd, balconies, curved crown; Spire white and blue-grey; SkyHouse white frame, green glass 98a4a0 | walls `cfd2d3`, `dfe1e0`, `dcdfdc` |
| 15 | w208355680 Ponce Condominium | 1913 | 0.3% | modern glass | SEEN 1970: masonry, two roof pavilions; colour not seen (2016 is against the light) | `look:'oldbrick'` |
| 16 | w42904130 The Westin Peachtree Plaza | 1976 | 0.9% (2007) | striped grey | SEEN 1990: near-black drum. 2007: c0bfc4 lit side, dark other side | `glass:'2e3338'` |

Already close: w479134200 Georgia-Pacific (pink), w261043963 191 Peachtree.

**Rules behind these errors**
1. `guessLook` (catalog.js): 10 storeys or over 38 m gives `glass` whatever the year. So glass is given to towers of 1897-1958 still drawn: Flatiron w270497379, W. D. Grant w270497370, Candler w270880829, Ellis Hotel w317949456, Ponce w208355680, 56 Marietta w270497414, Glenn Hotel w680241799, Courtyard w42740643, 200 Peachtree w317949454, Rhodes-Haverty w270880894, W. W. Orr w270470196, 55 Marietta w262879648 and others; also Medical Arts w680265155 (1927). Test the year first.
2. A building's first year draws it as a bare tan block (`vNew`). In 2007 and 2020 that puts tan slabs on the skyline: Twelve in 2007, Generation Atlanta w886340461 in 2020. The November 2007 picture shows Twelve glazed.
3. Narrow bays average to the wall colour at a distance, so white towers lose their windows. Give the big ones a real `fac`.
4. w1456370792 and w1021839184 Emory University Hospital Midtown Staff Parking: drawn from 2022 ("first mapped"). Construction pit on the county aerial of 2020; SEEN standing, pale banded deck, on 31 October 2020 (left edge of yb/2020/cm_c5a04808d222; position by the solved camera agrees to about 10 px). Show from 2020.

**From 2020 there is no daylight picture of the east side here:** The Standard w779716217, The Connector Apartments w1344630054/55, 712 West Peachtree, Coda w714119667, Elevance w996610148, Rambler w1300601309, Winship. They fill much of the 2021-26 view and their colours stay unproven.

## 3. Stadium surfaces and fittings

| Era | Element | Photograph | Model | Change |
|---|---|---|---|---|
| 1962-85 | East upper deck benches | SEEN 1970_gt-015602 (6173 px): dark planks and risers, thin pale edges, near-white aisles. Not aluminium in look | `east62` SEAT.aluminium from 1962: bright silver | `SEAT.dark` to 1985. End year INFERRED: aluminium by 1986 is READ in the audit for the LOWER east stand only; the deck's own date is not found |
| 1962-85 | West upper deck benches | SEEN 1967-68 prints (gt-015632, -33, -34): dark | `west67` SEAT.aluminium | `SEAT.dark` from 1967. When it turned bright: not found |
| 1962- | East deck front edge and rim | SEEN 1970: vertical-ribbed pale metal on the front fascia and the rim parapet; two-bar pipe rail above | concrete-look band | ribbed metal, about 0.15-0.2 m pitch by eye, `cfcfc8` |
| 1970 | Aisle numbers on the east rim | SEEN 1970: small black plates, white figures 41, 43, 44 and a marker plate, on the rail over the aisles; 19 on the south stand's rim | none | plates about 0.5 x 0.35 m by eye. Only these numbers are proven |
| 1970 | East deck mouths | SEEN 1970: white cheeks, ribbed lintel, white pipe guards round the opening and at its foot | grey concrete boxes, no guards | white, with rails |
| 2007 | West press box front | SEEN yb/2007/cm_058476e73c9f: white front and roof edge, WELCOME TO BOBBY DODD STADIUM AT HISTORIC GRANT FIELD in dark capitals under the windows; dark board with orange figures at each side on the deck's edge; navy band along the floor below; tan partitions between suites | dark glass strips, no lettering, no boards, no navy band | add all four. White f6fff8 lit; navy about 14243a |
| 2005-07 | Wardlaw Center parapet | SEEN 2005, 2007: a row of white arch-topped plaques with a badge each, 9 left and 10 right of the board in 2007, two more on the board. Gone by 2012 | none | add 2003?-2008 as plain white plaques: years proven 2005 and 2007 only; badges unreadable |
| 2005-08 | South board | SEEN 2007: top strip red left and white right; score in orange on black; picture below; three panels left (white, red, red), two right (navy, white); NATIONAL CHAMPIONS line at the foot | dark blank with four grey panels | colours as listed, lit screen |
| 2012- | South board top | SEEN 2012, 2018, 2020, 2023, 2024: red script sign with a round red badge standing above the frame, lit at night | none | a red sign shape about 9 m wide by eye (advertiser's name can be left out) |
| 2012 | Wings | SEEN: left three panels red, white, blue; right three YELLOW, navy, white | right wing repeats red, white, blue | right `d8cf5a`, `1f2f5c`, `e6e3dc` |
| 2012 | Ribbons | SEEN: black ground, orange and gold shapes | pale blue, white words | dark in 2009-12; blue by 2019 (SEEN 2019, 2023, 2024, 2025) |
| 2018-20 | Wings | SEEN: solid blue 2018, blue with a red mark 2020 | blue | right |
| 2019 | East upper deck's front | SEEN yb/2019/cm_096e856cbb26: tan band 7f735b / a38c7a with names in dark outlined capitals (JOE GUYON, "...FAME") and brown portraits. READ (stadiumjourney.com, search summary only): College Football Hall of Fame names on the east front, NFL Hall of Famers on the north, Clint Castleberry on the west upper deck | bare | tan band with dark lettering, east, 2019 |
| 2020 | East upper deck's front | SEEN yb/2020/cm_c5a04808d222: navy, one pale name panel after another | bare, short ribbon | navy `12203a`, pale panels. Full list of names not found |
| 2007- | Mouths | SEEN 2007, 2014, 2020, 2025: painted white on both sides | grey stained concrete | white `e6e6e2` from 2007 at the latest |
| 2005- | Club seats | SEEN: gold 988155 / a18b5c (2005) | gold | right |
| 2014 | Benches, floor | SEEN: benches bbc8d1 lit, 919d9d mid; floors the same metal, not concrete; aisles bare metal | blue-grey, concrete aisles | less blue; metal aisles in the end stands |
| 2019 | Rails | SEEN: dark upright-bar guard on the lower stand's cross-walk; pale tube rails on the deck | few rails | dark `3a3530` pickets |
| 2012- | Wardlaw base wall | SEEN: smooth, light, no streaks, small dark square holes, three brown louvred panels under the name, small red signs | stained, board-marked, holes only | less stain; three louvres `7d6f60` |
| all | Concrete close up | SEEN 2014, 2019: smooth and even | grey-green upright blocks with hard edges, black lines every 0.18 m (`aged()` in grantFinish.js, `floor(q*vec2(8.,.35))`) | soften the blocks; no board lines on seating risers or painted walls |

**Flags:** none seen on the stands' rims in any picture read here for 1967-2025; none to add. (The four flagpoles of the 1925 North Avenue front are already in the repo's notes.)
**Not checked again:** brick walls, gates and concourse fittings, in evidence/grant-field/concourse.md; rail types before 1960.

## 4. Not found, and hosts

- Real wall colours for the 2020-26 towers; the round core of 1970; when w234939892 was re-clad; the brick of Ponce Condominium; heights of Palmer House; when each deck got aluminium.
- Refused by the network: www.ajc.com, ramblinwreck.com, www.stadiumjourney.com. ramblinwreck.com has the 2020 signage article ("Georgia Tech unveils Bobby Dodd Stadium refresh"), which would settle the names on the deck fronts.
- Wikimedia Commons limited our searches after a few requests; stopped. nique.net returned an empty page.
- Fulton County aerials worked; crops in `aer/tools/.aerial-cache/crops/` beside this file.

Pictures made: `z1.jpg` Roosevelt and Palmer Houses, North Avenue Apartments; `z2.jpg` the three big towers, 2016; `z5.jpg` Life of Georgia and the east deck, 1970; `z6.jpg`, `z7.jpg` stadium fronts; `m1.jpg` the model in the same views as `c1.jpg` and `c2.jpg`; `aer2.jpg`, `aer4.jpg` the two lots from the air.

Second look, 28 December 2026, against a photograph of 2009-12 (`fits/cm-o2-2010.json`): the Renaissance tower's walls paler, Spire and ViewPoint with white and grey walls and dark glass by floors. Still plain: Spire's lantern, ViewPoint's curved crown.
