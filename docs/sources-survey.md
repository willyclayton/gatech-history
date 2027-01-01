# Sources beyond those already used (survey of 23 December 2026)

The owner asked for "more sources and documentation". Two agents looked, one through archives and one
through maps and data; every entry marked *opened* was opened from this environment, with one real example
taken from it. What is already in use is in the guidebook (3.3, 4.7 to 4.29). Search with
`tools/find_source.py`; a search hit is a lead, never a source.

**Used so far from this survey**: seven years of buildings (Sparks Hall 1955, Graves Hall 1889, Bethel
Towers 1972, the Fulton County Government Center 1989, Grady Hospital 1958, Dahlberg Hall 1909, the
Phoenix Hall flats 1921) and the corrections to Techwood and Clark Howell Homes from HABS. **Not used**:
the Standard Building (1925) and One Park Place (1956), because the leasing guide that gives them is wrong
on a neighbour.

**What to do next, in this order**: (1) the 1949 survey, building by building (part B, 1); (2) the 1965
renewal map, traced, in place of the schematic West Hemphill houses (A3, B2); (3) the financial reports'
building lists against our Tech years (A2); (4) the photographs of 2023 and 2024 (B5).

## A. Archives and documents

| # | Source | Gives | Buildings | Rights | Effort | State |
|---|---|---|---|---|---|---|
| 1 | The Atlanta Constitution, whole issues on archive.org, with full-text search | opening days, contracts, fires, demolitions, stories | hundreds | before 1931 public domain; later: facts only | medium (slow host, rough text) | opened |
| 2 | University System annual financial reports, FY1952–88 and some 1995–99 | every Tech and Georgia State building by name, year and cost, each year; houses bought by address | ~150 | facts only | low | opened |
| 3 | Georgia Tech Urban Redevelopment Area R-85 maps, March 1965 | outline of every house, shop and church west of the campus | ~300 houses and others | trace only, do not publish the image | high (register, trace) | opened |
| 4 | Atlanta city directories, about yearly 1867–1923 | occupant of every house number, street by street | thousands of addresses | public domain | medium | 1923 opened |
| 5 | WPA cadastral survey 1936–38 and property survey 1939 | house numbers, paving, kerbs, car lines, 1 in = 100 ft | the whole model area | no copyright (US) | high | opened |
| 6 | Digital Library of Georgia photo descriptions | years for downtown and the Atlanta University Center | dozens | varies by item | low | opened |
| 7 | Development trends in central Atlanta 1987 | ~145 office buildings: address, year, floors | ~145 | facts only | low, but its years are weak | opened |
| 8 | HABS at loc.gov | history, architect, dates, photographs | about 25 in the area | mostly none known | low | 2 opened |
| 9 | Census 1940 "Year built by blocks" | median age of each block's dwellings | blocks | GSU: non-commercial | low | opened |
| 10 | Georgia State's own books: Rampway yearbooks, catalogues | pictures and names of its undated buildings | ~25 | check each | medium | listed |
| 11 | Atlanta University Center catalogues, 1932–40s photographs | the ~60 undated halls | ~60 | check each | medium | descriptions opened |
| 12 | City plans, housing authority reports, MARTA papers, City Builder | context, clearances | many | varies | high | listed |

### 1. The Atlanta Constitution
- One item per day. Counted: 1885: 361, 1888: 365, 1900: 365, 1911: 365, 1912: 366, 1920: 365, 1922: 365. Issues up to 1961 were met; later years were not counted.
- Find the day's id: `python3 tools/find_source.py items 'identifier:per_atlanta-constitution_1888-10-0*' 12`. Text: `https://archive.org/stream/<ID>/<ID>_djvu.txt`.
- Search every page: `python3 tools/find_source.py paper '"Georgia School of Technology" dormitory contract'`.
- **Example, lost-hightower:** 14 October 1949 (`per_atlanta-constitution_1949-10-14_82_121`): the Hightower textile building "will be opened today in formal ceremonies". Agrees with 1949 and gives the day.
- **Example, w42706709 (Tech Tower) and lost-shop2:** 27 February 1949 (`..._1949-02-27_81_257`), "Tech Needs $10,000,000 in Buildings": vice president Cherry Emerson expected the Administration Building "to go up in smoke some day", and the old shop too; an architecture class had fallen through a rotten floor.
- **Trap:** search snippets join separate stories. A hit for a $351,799 "Tech dormitory" (26 October 1945) is a ward for the criminally insane. Open the page every time.

### 2. University System of Georgia, Annual Financial Report
- `https://dlg.usg.edu/records.json?q="Annual financial report, University System of Georgia"&per_page=60`: one answer holds every report's full text. Page: `https://dlg.galileo.usg.edu/do:dlg_ggpd_y-ga-bu500-pr4-bs1-bf5-b1971-h72`. Missing: FY1965 and FY1989–94.
- Read "Investment in Plant". Best years: 1968 (houses by address), 1972 (Georgia State), 1980 and 1988 (Tech).
- **Example, r6296312 Sparks Hall (undated on the site):** FY1972, "Year Constructed" 1955.
- **Example, lost-shop2:** FY1968 has the cost of "Demolish Old Shop Building (Biology)"; the shop then leaves the list. Agrees with 1968.
- **Traps:** Tech's heading is "Year Acquired" (FY1980, FY1999), so a bought house carries its purchase year. Names and years are often separate columns: count both. The books lag: the Naval Armory (lost-armory) is still listed on 30 June 1981, though the site has it torn down in summer 1980. That is no reason to change it.
- To check: "Calculator Building (Rich Complex)" 1947 stays listed to FY1999, while r4578450~s1 ends in 1951. Student Center deck: "acquired" 1991, site 1989 (w43332751).

### 3. Georgia Tech Urban Redevelopment Area, GA. R-85 (16 sheets)
- Georgia State, collection PlanATL. Sheet 2, the one with outlines: id 1696, 10127 × 13721 px, 1 in = 100 ft. `https://digitalcollections.library.gsu.edu/iiif/2/PlanATL:1696/full/1600,/0/default.jpg`; crop with `/x,y,w,h/`.
- Others: 1682 land use, 1690 acquisition, 1673 and 1798 ownership, 1754 topography and paving, 1687 sheet 16.
- **Example, map-t1:** the unnamed church west of Hemphill should be identifiable here; not yet matched.
- Answers the guidebook's open item "West Hemphill neighbourhood is schematic" (11.1). - Rights: "In copyright, educational use"; GSU allows personal, educational, non-commercial use.

### 4. Atlanta city directories
- `python3 tools/find_source.py items 'title:(atlanta "city directory")' 80` lists 42. 1923: `https://archive.org/stream/atlantacitydirec1923atla/atlantacitydirec1923atla_djvu.txt` (11.6 MB). Only 1923 was opened.
- The street section starts with the street in capitals: line 427077 HEMPHILL AV, line 388130 CHERRY.
- **Example:** Cherry Street 1923: 1–35 the school, 55 "Ga Tech Hospital", 57 "Ga Tech Dormitory", private houses from 58. Hemphill: 62–66 Moncrief Furnace Co, a grocer at 17, a lunch room at 4.
- **Trap:** Atlanta renumbered its streets in the 1920s; do not carry a 1923 number to the WPA sheets without a cross street.

### 5. WPA maps (Georgia State, collection wpamaps, ~757 items; search them with `gsu wpamaps`)
- `https://digitalcollections.library.gsu.edu/iiif/2/wpamaps:<id>/full/1600,/0/default.jpg`
- Tax District 14: index 309, 401, 340. Sheet 35 = 599 (State, Marietta), 40 = 730, 45 = 675 (Cherry, Plum, Fifth, Sixth), 50 = 722 (Techwood, Fowler), 55 = 639 (Tenth, Hemphill), 60 = 733 (Tenth–Twelfth, Spring), 70 = 636.
- 1939 survey, age of structures: 967, 1048, 1067, 996.
- **Example:** sheet 50 letters Techwood Drive as unpaved between Sixth and Tenth: a dated surface for the street model.
- **Trap:** the "land coverage" sheets shade a percentage, not where the building stands.

### 6. Digital Library of Georgia
- `https://dlg.usg.edu/records.json?q="Big Bethel"&per_page=10`; add `&f[collection_titles_sms][]=<title>` to filter. The sentence with the year is in `dcterms_description`.
- **Examples:** w102162996 Bethel Towers opened 1972 (geh_byd_743); w270499029 Graves Hall 1889 (auu_auc-091_auc-091-0002); w270497339 Fulton County Government Center 1989; w252608877 Dahlberg Hall 1909. 
- Leads without a firm year: Big Bethel (w97337613) "in the 1920s", architect J. A. Lankford (nge_ngen_m-11279); Harkness Hall (w270499053) under construction "circa 1932" (auu_auc-001_auc-001-0106); Bumstead "newly completed" "circa 1933" (auu_auc-001_auc-001-0061; record w270499211 is Bumstead-Ware); Haven-Warren (w270498300) cornerstone "circa 1940" (auu_auc-108_auc-108-0080).

### 7. Development trends in central Atlanta 1987 (Central Atlanta Progress)
- `https://digitalcollections.library.gsu.edu/digital/api/collection/PlanATL/id/53753/download` (49 MB with text; text in `pdf/53753.txt`, tables from line 3500).
- **Example, w235006977:** the Residence Inn at West Peachtree and 11th is the old Phoenix Hall flats, "built in 1921" (p. 94).
- **Trap:** the years come from a leasing guide. It gives 1958 for 34 Broad Street (w252608870, Commerce Building); a press photograph of April 1959 shows the site with "Construction already started" (gsu_ajc_3937). Use it only with a second source.

### 8. HABS
- List: `https://www.loc.gov/photos/?q=habs+atlanta&fo=json&c=100` (180). Item: `https://www.loc.gov/item/ga0937/?fo=json`; read `item.notes`.
- **Example (not in the model by this name):** Atlanta Constitution / Georgia Power building, 143 Alabama Street: 1947, work in 1953, Robert & Company.
- Listed, near the model: Peters House ga0414, 39 Eleventh Street ga0400, Fox ga0412, Stone Hall ga0205, Equitable ga0118, Atlanta Life ga0208, English Avenue School ga1183. Carnegie Library ga0119 opened: no building date in its notes. Data-page scans not opened.

### 9. Census 1940, year built by blocks
- PlanATL 2053 (part 1, north side), 2073, 2099, 2089; same picture address as 3. Shows the median decade of each block's dwellings: a check on house years, never a building's year.

### 10–12. Listed only
- Rampway, Georgia State's yearbook: `rampway1983geor`, `rampway1985geor`, `rampway1986geor` on archive.org. Georgia State catalogues: `python3 tools/find_source.py gsu catalogs 'sparks hall' 6` (214 hits).
- Atlanta University Center: Morehouse catalogues (69), Spelman (13), photographs.
- PlanATL: AHA reports 15848 (1950–51), 16438 (1966–68), 15880 (1968); "Urban renewal in Atlanta" 36336; expressway land use 1941–56, 44009; I-485 maps (~2578–2640). MARTA: Transit Times and Midtown guidelines (`python3 tools/find_source.py gsu marta 'midtown station' 6`).
- The City Builder, 1916–61, 346 issues: listed in DLG, no text there, and its host refused us.
- archive.org: Manufacturers' Record (contract notices; seen as a search hit, `manufacturersrec7619unse`), Tech bulletins 1911–21, MARTA North Line statement `finalenvironment00unse_10`.

## B. Maps, photographs and data

### 1. The 1949 aerial survey, whole city (GSU Library, Planning Atlanta) — "standing by 1 March 1949"
- `https://digitalcollections.library.gsu.edu/iiif/2/PlanATL:<id>/<x,y,w,h>/<w>,/0/default.jpg` (1.3 megapixels a request; about 0.1 m a pixel at full size). 124 sheets; index map PlanATL:10768. The site uses only sheets 41, 42, 61, 62 near Grant Field.
- The mapped area is covered by 21 sheets: 18-24, 39-45, 59-65; 20 are fetched and fitted, 24 (the south-west corner) is fetched but not fitted. Fetched at 0.5 m in six requests each.
- Registered WITHOUT hand control: `mos49.py` lines each sheet's edges up on the county's photograph of 2000 (RANSAC affine). Median residual of the agreeing blocks 0.5-1.8 m. Weakest: 44, 64 (downtown, 30-40% of blocks agree), 22 (1.8 m), 23.
- Coverage: 6,365 of today's buildings compared, 2,534 of them undated (sheet edges cost the rest; overlaps are trimmed by 12 m).
- Blind reading of 25 dated off-campus buildings: 22 agree with the county's "before/after 1949"; 3 differ (0 at a sheet's edge; w270369732 county 1920; w269845346 county 1985 but a like roof stands in 1949).
- 50 undated drawn at random: about 9 or 10 stand in 1949 as today, so roughly 500 (sampling range 250-800) of the 2,534 get "standing by 1949" instead of 2000-2014. Most of the rest show open ground or another building: "after 1949", which also tests the county's 1,727 years up to 1949 (many round guesses).
- An automatic test (edge similarity) does NOT separate them (24% of old against 9% of new above z 2): it must be read by eye, about 25 to a sheet. Effort: about 100 contact sheets for the undated.
- Rights: in copyright, holder not located: keep the pictures in the cache, publish only the reading (as the site already does).

### 1a. The city's atlas of 1928 (Emory University Libraries) — every building and street, no copyright — USED (guidebook 4.38)
- https://digital.library.emory.edu/purl/511xd257tc-cor . Sheets 3, 4, 17, 18 cover the campus; the others go on over the whole city. The image server gives about 16 megapixels a request: fetch in tiles.
- Sanborn volumes of the 1920s at the Digital Library of Georgia (https://dlg.usg.edu/record/dlg_sanb_atlanta-1923): not opened yet; they would give storeys and materials, which the atlas has not.

### 2. Urban-renewal maps with every building's outline (same library, same server) — shapes and end dates of lost houses
- **USED (guidebook 4.39)**: **Georgia Tech R-85, "Project Area Map", March 1965, PlanATL:1696** (10,127 x 13,721 px; one of a set of 16, also 1632, 1669, 1673, 1678, 1682, 1687, 1690, 1725, 1731, 1740, 1746, 1754, 1788, 1796, 1798 [property maps, land use, disposal]). Draws each house and shop from Eighth Street to North Avenue, Ponders/Hemphill to State, with lots, use and condition. **The site draws this very ground with 1,347 "schematic" houses** (x -1205..-585, z -970..112): real outlines standing in 1965 could replace those in its frame. 
- **Vine City GA A-2-5, Building Conditions, 1970 revised 1972, PlanATL:1818** (8,718 x 12,913): 896 buildings on a topographic base, clearance areas of 1970-1972. Others: 1810, 1825, 1832, 1836, 1839, 1670, 1724.
- **Buttermilk Bottoms / North Avenue R-119, Project Area Map, PlanATL:49**: every building with its house number, North Avenue to the expressway; Bedford-Pine 24, 32, 56, 2456. Mostly at or past the east edge.
- Butler Street (86 "Existing Condition of Structures", 87 topography), University Center project control map 1751 (no buildings), Cooper-Glenn 1814: not opened at full size.
- **Land Use and Building Conditions, August 1959** (977 area 7 = Home Park and the campus's west; 985 area 8 = Midtown; 928 areas 3-4; 1001 areas 1-2): colour per LOT, no outlines. Says use in 1959 and which lots were vacant (a building there is later).
- Effort: one gen_rectify spec a map, then tracing (solid black shapes on 1696: a threshold gets most of them). Not registered here.

### 3. Buildings pulled down since 2000: OpenStreetMap `demolished:building` (+ the county's and city's outlines)
- `api.openstreetmap.org/api/0.6/map` (current tags; `osm.json`). 190 outlines tagged `demolished:building`; gen_osm.py drops them. 182 stand on no building of today; the site has only 45 records that went in or after 2000.
- 155 of 40 m² or more were looked at on 11 photographs of 2000-2022: 49 have a plain last and first-without year; 7 more still stand in 2022 and are tagged later; the other 99 are unclear at this size (trees, shadow) or bare in every year; I did not count which: they need a larger crop.
- 14 are one housing estate about (-870..-1064, 2229..2384) gone between 2017 and 2018.
- 18 of them have a year in the county's map, but most of those are the next building's (2021-2024): do not use without a look.

### 4. Outlines the site lacks altogether: county structures and city footprints
- County `.../arcgispub/rest/services/Basemap/FultonStreetBaseMap/MapServer/252`: 570 of 6,156 outlines over 40 m² lie on none of today's buildings, 238 with a year (126 of them 2010 or later).
- City `https://gis.atlantaga.gov/dpcd/rest/services/OpenDataService1/MapServer/10`: 5,207 outlines, 336 on none of today's; 190 of these are in no county outline either. No attributes at all, but another vintage.
- With 3: 815 candidates. In two random samples of 24 roughly a quarter stand today and are MISSING from the site (houses of 2007, townhouses of 2019-2022) and roughly a third are lost buildings; the rest are solar canopies, parked trailers or nothing. A rough estimate by eye from 48: some 150 to add standing, 150-200 lost.

### 5. Photographs of 2023 and 2024
- `https://gismaps.fultoncountyga.gov/arcgispub2/rest/services/Imagery/Pictometry2023_NAIP/MapServer` and `...2024_NAIP` (`export`, same parameters as gen_aerial.py; note **arcgispub2**). The site stops at 2022. Tested: `crop2023.jpg`, `crop2024.jpg` (Midtown), sharp. Year 2006 and 2016, 2021 on `arcgispub` are not used either.
- 189 undated buildings are known only from an OSM mapping of 2020 or later, 106 of 2023 or later: these two years bracket most of them, and end the lost ones tagged after 2022. Effort: `fetch gatech 2023 2024` with a url per year; 24 tiles.

### 6. OpenStreetMap tags not read: architects and former names
- `architect` / `building:architect`: 31 standing buildings, 29 with no architect in records.tsv (check the names: "J. EDWIN R. CARPENTER"). `old_name`: 37 (IBM Tower, Fire Station No. 11, Girls High School, Phyllis Wheatley Branch YMCA, The Scoville Hotel...). One new `start_date` (w269637478: 1924).
- `building:year_built` (240) is already read.

### 7. The city's survey of 2005-2006: the columns not used
- `https://gis.atlantaga.gov/dpcd/rest/services/OpenDataService1/MapServer/17`: fields NAME, DATE_, OF_STORI, PREV_USE, CONSTR_MAT, NR_POTENTI, DESCRIPTIO (address and PREP_BY not asked). 123 points, 113 with material, use and a sentence of description (cut at about 220 characters). 96 lie within 12 m of a building: card text and facade material. 11 of those buildings are undated, 5 with a survey date (matched further than gen_atlsurvey allowed or named generically).
- 17 lie on no building within 12 m: likely gone since 2006 (English Ave School 1910, Camco 1962, Howden's Millwork 1965, some named "vacant" 1900-1930). Look on the photographs.

### 8. Landmark building sites
- `.../OpenDataService1/MapServer/16`: BUILDING_N, DESIGNATIO (date), BUILDING_T, OVERLAY (LBS landmark / HBS historic). 48: a line "City of Atlanta landmark since 1989" on 48 cards. No building years.

### 9. Small
- County structures `StructForm`, `LiveUnits` (duplex, townhouse, ranch, units): describes 3,573 of 6,831; `CreateDate` on 1,068 (2016 on: when drawn, only an upper bound).
- Parcels layer (ShortTermRental_Granicus) `ExtWall`, `Attic`, `Basement`: filled for 17,600, but the wall codes are not trustworthy: of 97 buildings OSM calls brick with a code, 42 are "Stone", 46 "Frame", 0 "Brick". Do not use without the code table.
- USGS margins: the 1983 revision was compiled "from aerial photographs taken 1981", so a building first on it stood by 1981, if the note (which adds "and other sources") is accepted.

### 10. The Housing office's pages (used 30 December 2026)

`housing.gatech.edu/locations/<hall>`: outside photographs and floor plans of every residence hall (270 kept, in the private archive under `campus/architecture/residence-hall-plans/`). Guidebook 4.32.
Also of use: the facilities office's base map (PDF, 2025), hidden-Georgia-Tech and architects' pages.

### 11. Georgia Aerial Photography Collection (University of Georgia Libraries, in the Digital Library of Georgia) — USED for 1972, 1978 and 1988 (guidebook 4.46)

United States government flights over every county, no copyright; the index sheets give the frame numbers. Over the campus: 13121-272-013 (20 February 1972, 1:20,000, the sharpest),
13121-178-164 (12 December 1978) and 58-GA314 (28 January 1988), both 1:40,000. `tools/flights70.py fetch` gets them. The neighbouring frames of 1972 are not fetched: a second angle would show what
leaning towers hide.

## An error found in the site
45 townhouses of 16th Street, Atlantic Station (w15645627xx-28xx) are shown from 2000 (36) or 2003 (9). bare ground in 2000, earthworks in 2003, the rows stand in 2005. Cause: all are alike and narrow, so the similarity rank of gen_aerial.py fails. w1564562751 (a small brick block) is the same case; not read closely. Look at other rows of narrow units dated 2000.

## C. What refused or was empty

The owner allowed seventeen more hosts on 23 December 2026. **Answering**: `npgallery.nps.gov` (National
Register forms), `www.nps.gov`, `gahistoricnewspapers.galileo.usg.edu`, `www.wikidata.org` and `query.wikidata.org`,
`www.georgiaencyclopedia.org`, `finding-aids.library.gatech.edu`, `news.gatech.edu`, `nique.net`,
`sah-archipedia.org`. **Allowed, but the site itself refuses** (leave them): `chroniclingamerica.loc.gov` (a
challenge page), `rosap.ntl.bts.gov` and `www.atlantaga.gov` (access denied), `history.library.gatech.edu` (its
certificate is another host's). `www.usmodernist.org` answers too (allowed later that day; for Georgia one page, Portman's houses). Still not allowed:
`books.google.com`, `govinfo.gov`, `services.arcgis.com`.

| Address | Answer |
|---|---|
| catalog.hathitrust.org/Search/Home; babel.hathitrust.org full-text search | 403. The catalogue API answers: `/api/volumes/brief/oclc/8951025.json` |
| commons.wikimedia.org API | 429, three times |
| album.atlantahistorycenter.com `/digital/api/collections`, `/digital/api/search/...` | 403; two item pages timed out. The repository notes that `/digital/api/singleitem/collection/athpc/id/N` works (not retried) |
| catalog.archives.gov, also `/api/v2/...` | only a 5,454-byte JavaScript page |
| dlg.usg.edu web pages | "Security Check Required"; use `records.json` |
| dlg.usg.edu `/records/<id>.json` | 404 |
| GSU search in collection `researchatl` | no answer; that collection name was my guess |
| iaspublicaccess.fultoncountyga.gov (assessor) | curl 35, connection reset by peer |
| overpass-api.de | curl 35, connection reset by peer (3 tries); so no search of deleted OSM objects |
| services.arcgis.com | proxy 403, host not allowed: other *.arcgis.com not tried |
| www.wikidata.org, query.wikidata.org | proxy 403, host not allowed (seen in the proxy's log, another agent's calls); no structured data from there |
| gis.atlantaga.gov/arcgis/rest/services | 404; only /dpcd/rest/services exists |
| arcgispub `DREAM`; arcgispub2 `CountyServices, Elections, GeocodeService, Health, PrintService, PublicSafety, Temp, Utilities` | error 499 "Token Required" |
| City and county catalogues (city.json, county.json, county2.json) | no layer of building or demolition permits, code enforcement cases or year built beyond those already used; no photograph before 2000 |
| City LandUsePlanning layers 10, 11, 23 (rezoning, special use and administrative permits) | count query: error 400 "Unable to complete operation"; not pursued (11 and 23 also carry applicants' fields) |
| City building footprints (layer 10) | STORIES, YEARBUILT, BASEELEV, ROOFELEV, CREATEDATE, COMMENTS all null; outlines only |
| County structures BaseElev, RoofElev, Comments | null for all 6,831 |
| Parcels layer RESYRBLT, FLOORCOUNT, BLDGAREA, STRCLASS | null for all 22,879 |
| WaterResources LSLI inventory (StructureDate, BuildingAge) and hydrants (YearBuilt) | 0 features in the area |
| CE_Subdivisions YearRecorded | 116 plats, 63 of them "1995"; the rest mostly after 2000 |
| Tax/Tyler_YearlySales, Tax_Parcels, PropertyMapViewer | owners, values, sales: not queried |
| USGS NW Atlanta 246554, 246561, Bolton 467602 | the same 1983, 1973, 1954 states already used. 1993: draws landmarks only (guidebook). Southwest Atlanta 1968/1973/1983 (246971, 246972, 246974) covers only z over 2,509 |
| USGS lidar of other years | GA_9County_D24, GA_HurricaneHelene_D25: the tiles listed lie outside Atlanta; the 2010 sets are other counties |
Not tried: NAIP on AWS, Microsoft/Google building sets (the site has Overture), Commons and Wikipedia structured data.
