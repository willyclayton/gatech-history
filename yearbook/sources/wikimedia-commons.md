# Wikimedia Commons

**What it is.** The free media repository: every file carries its own licence (Creative Commons,
CC0, public domain) and a "Date" field (date taken, often from EXIF). The main source of openly
licensed photographs of Georgia Tech after 1977.

## What it has of Georgia Tech (crawled 2 December 2026)

The category tree from `Category:Georgia Institute of Technology` (subcategories to depth 5,
leaving out people, logos, road signs, the Paper Museum's exhibits, pre-1978 games and
off-campus places such as Ponce de Leon Park, The Varsity and the Biltmore), plus
`Bobby Dodd Stadium`, `Hank McCamish Pavilion`, `Alexander Memorial Coliseum`, `Ramblin' Wreck`,
`Georgia Tech Yellow Jackets football` and `... men's basketball`: **170 categories, 2,613 files**
(tree in `tools/.yb-cache/sources/commons_tree.json`, metadata in `commons_meta.json`). Then 40
full-text searches of the File namespace ("Georgia Tech" football, commencement, Olympic Village,
...) for files outside the tree: 3,063 files with metadata in all.

Of the first 2,224 files read, by the file's own date: about 1,570 dated 2004 or later, **only 19 dated 1978-2003**, 530
before 1978 (scans of Blue Print pages, 1920s programmes, the 1909 LoC panorama), about 100 with
no date. Licences: public domain 692, CC BY 2.0 478 (mostly Flickr imports), CC BY-SA 4.0 428,
CC0 292, CC BY-SA 3.0 183, CC BY 3.0 111. No NonCommercial or NoDerivatives files turned up
(Commons does not accept them).

Categories that do not exist (checked: empty answers): `Category:Georgia Tech Yellow Jackets`,
`Category:McCamish Pavilion` (it is `Hank McCamish Pavilion`), `Category:Technique` (it is
`Technique (newspaper)`, with no files of its own), `Category:Georgia Tech Aquatic Center`,
`Category:McAuley Aquatic Center`, `Category:Olympic Village (Atlanta)`,
`Category:1996 Summer Olympics venues`.

### Good for

| Years | What |
|---|---|
| 1978-1980 | Carter's convocation of 20 February 1979 (NARA copies: `Category:Events at the Georgia Institute of Technology`); Ezra Solomon speaking (1979, a scanned negative, CC BY-SA 4.0, Acroterion); GTRI's solar furnace (1979, CC BY 3.0, GTRI); Alexander Memorial Coliseum's interior (1980, scanned Ektachrome); a DOE wind-generator photograph "circa 1978" |
| **1981-1986** | **The Duke *Chronicle* scans** (`Category:Images from the Duke Chronicle`): Georgia Tech basketball at Duke in 1981 and 1983, Mark Price and Bruce Dalrymple (21 November 1985), the 1985-86 team (8 January 1986). Public domain as **"PD US no notice 1989"** (a US publication of 1978-1 March 1989 printed without a copyright notice and not registered). Commons' date field gives the 2014 scan; the issue date is in the title. Bobby Dodd Stadium's old south stands, 11 October 1985 (scanned print, CC BY-SA 3.0) |
| 1996 | DoD photographs mirrored from Defense.gov: the **Georgia Tech Aquatic Center from the air, 31 July 1996**, and an Air National Guard airman on watch there, 30 July 1996 (public domain, US federal) |
| 2004-2012 | Joseph Zollo (2004-05) and Disavian (2007) building series; Brooke Novak, Hector Alejandro (hectorir), John Trainor, Max Shirley, Mistercontributer: football at Bobby Dodd (Samford 2006-07, Clemson 2007/2009, UNC 2009/2012, Duke 2012), basketball cheerleaders, the Ramblin' Wreck, the marching band; Clough Commons groundbreaking (5 April 2010); Navy Week 2010 and Admiral Mullen 2011 (US Navy, public domain) |
| 2013-2020 | Thomson20192 / Thomson200 (CC BY 2.0 / CC0): **whole game sets** (Alabama A&M, Elon, Syracuse 2013; the 2014 ACC Championship Game, 173 files; baseball 2014; NC A&T basketball December 2016; Georgia baseball 2017; Boston College basketball 3 March 2019; the 2019 spring game, 64 files); Obama 10 March 2015 (White House, public domain); a 2016 Delta hackathon; JJonahJackalope's 2018-2020 survey of nearly every building; Daderot's 2014 building series (CC0) |
| 2021-2026 | Blinken's commencement address (2023, State Department, public domain); WhoIsDanielHord's games at McCamish and Bobby Dodd (2023-2025); ElToAn123's construction series (the Fanning Center 2024-25, Peterson Hall 2025-26, the BCM demolition 2025) and Stinger buses |

### Bad for

- **1987-2003**: nothing dated (except the 1996 DoD pair). Pre-digital years are almost empty.
- Student life: far fewer than buildings. Of about 1,350 files dated 1978-2026 that passed the
  rights filter, roughly two in three are buildings. The selection caps buildings.
- **The 1996 Olympic Village, boxing at Alexander Memorial Coliseum and swimming at the Aquatic
  Center**: no event photographs found in the categories; only the two DoD photographs above.
- Off-campus traps inside the tree: the Academy of Medicine (Georgia Tech owns it, but it is a
  Midtown building), Junior's Grill, the Paper Museum's exhibits, the 2010 and 2014
  Independence Bowls (Shreveport), Tulane's Yulman Stadium (2014), SunTrust Park, Atlanta
  United's MLS games at Bobby Dodd (2017), Georgia Tech Savannah. Commons' date field is
  sometimes the **scan or upload date** (the Duke Chronicle scans say 2014; "BDS2013" says 2017):
  a year in the file's title wins, and the candidate says so in `date_basis`.

## Rights

Use the licence the file page states (`LicenseShortName` in `extmetadata`), with the author as
`Artist` gives it, and link the file page. Public domain files say why on the page (PD-USGov,
PD US no notice 1989, PD-self). No fair use.

## How to query (worked, 2 December 2026)

```
# category members (subcategories and files), 500 a page
GET https://commons.wikimedia.org/w/api.php?action=query&list=categorymembers&cmtitle=Category:Georgia_Institute_of_Technology&cmtype=subcat|file&cmlimit=500&format=json
# metadata for up to 50 files at once: Commons answers it, and so does en.wikipedia.org (shared repository)
GET https://en.wikipedia.org/w/api.php?action=query&titles=File:A.jpg|File:B.jpg&prop=imageinfo&iiprop=url|size|mime|extmetadata|timestamp&iiurlwidth=960&iiextmetadatafilter=DateTimeOriginal|ImageDescription|Artist|LicenseShortName|Categories&format=json
# full-text search with metadata in the same answer
GET https://commons.wikimedia.org/w/api.php?action=query&generator=search&gsrsearch="Georgia Tech" football&gsrnamespace=6&gsrlimit=50&prop=imageinfo&iiprop=url|size|extmetadata&iiurlwidth=960&format=json
```

- Thumbnails: `https://upload.wikimedia.org/wikipedia/commons/thumb/a/ab/Name.jpg/960px-Name.jpg`
  (standard widths only; for a TIFF add `.jpg`: `.../960px-Name.tif.jpg`; for an original under
  960 px use the original URL). en.wikipedia returns `thumb.wikimedia.org` thumbnail URLs with
  `utm_` parameters: rebuild them from `url` as above.
- **Rate limits**: Commons answered `429` with `Retry-After` of 9-52 s after every few requests
  (2 December 2026); en.wikipedia.org likewise, separately. The scripts made one request at a
  time, at least 1.5 s apart, honoured `Retry-After`, alternated between the two hosts (never
  two at once), and cached every answer by URL in `tools/.yb-cache/sources/http/`. About 300
  requests took two hours.

## Examples

- `File:President Jimmy Carter Delivers Remarks at a Special Convocation at the Georgia Institute of Technology ...` (public domain, NARA).
- `File:Mark Price, Duke Chronicle 1985-11-21.jpg` (PD US no notice 1989).
- `File:Georgia Tech Aquatic Center (1996).JPEG` (MSGT Joseph Pittelli, USAF; public domain).
- `File:2013 Georgia Tech vs. Syracuse, Into the endzone.jpg` (Thomson20192, CC BY 2.0).
- `File:Secretary Blinken Delivers a Commencement Address at Georgia Institute of Technology ...` (State Department, public domain).
