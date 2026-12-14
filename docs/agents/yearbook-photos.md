# Yearbook photographs: more pictures, and one rights correction (14 December 2026)

Branch `worktree-agent-a2ae6a41af0ca1343`, work commit `ad3114c`.

## What was asked

"Get more yearbook photos": find why years are thin, find more sources on the allowed hosts,
extend `tools/gen_yearbook.py` under the rights rules of guidebook 6.23, look at every new
cut-out, regenerate the data and the coverage report, say what was added in pictures and
megabytes, record failures with the URL tried, and draft a letter to the Georgia Tech Archives for
1982-2003.

## What I changed

- `tools/gen_yearbook.py`
  - `usg` stage rewritten: it lists the System Summary volumes the Digital Library of Georgia
    marks **No Copyright - United States** (24 volumes, 1965-1988; the last is titled "System"),
    cuts every photograph on a page that names Georgia Tech, keeps each cut-out's surroundings
    for the review (`tools/.yb-cache/context/`), and `merge` shows a usg picture only when a
    review row keeps it. `USG_BY_HAND`: five photographs the cutter missed, boxes read off the page.
  - New stage `techphoto <years>`: the Technique's own photographs from inside its issues
    (10 issues a year, 5 cut-outs an issue), with a newsprint mode of the cutter
    (`find_photos(gray, news=True)`); also shown only after a review row.
  - `TECH_NOTICE_FROM = '1972-09'`: the Technique prints a copyright notice from autumn 1972.
    `technique` and `techphoto` take nothing from then on; `notice_volume`, `rejected` and
    `clean` remove what was taken. `TECH_NOTICE` regex widened ("©THE TECHNIQUE", "©1974, The TECHNIQUE").
  - Top docstring brought up to date.
- `yearbook/findings/review-usg-techphoto.tsv` (new): a row for all 204 cut-outs of the two
  stages, 26 kept. `yearbook/findings/review-1978-2026-cards-2.tsv` (new): 23 card photographs
  that `merge` now brings in (see Successes 4).
- Regenerated: `gatech/data/yearbook.json`, `gatech/data/stadium.json` (one row more: the
  Clemson game of 1963), `tools/data/yearbook_all.json`, `tools/data/yearbook_report.md`; stamped.
- Images: 26 pictures added (52 files, 1.22 MB), 16 removed (32 files, 1.06 MB): net +0.16 MB;
  `gatech/img/yb` is 38.97 MB.

Pictures per year, before -> after (years not listed are unchanged; total 2,081 -> 2,098):

| Year | Before | After | Why |
|---|---|---|---|
| 1940 | 9 | 13 | Technique's own photographs |
| 1963 | 6 | 16 | Technique's own photographs |
| 1972 | 33 | 32 | front page of 31 October 1972 removed (notice) |
| 1973 | 14 | 11 | three front pages removed (notice) |
| 1974 | 3 | **0** | three front pages removed (notice): the year is empty |
| 1975 | 7 | 4 | three front pages removed (notice) |
| 1976 | 11 | 8 | three front pages removed (notice) |
| 1977 | 12 | 9 | three front pages removed (notice) |
| 1984 | 1 | 3 | System Summary |
| 1985 | 3 | 6 | System Summary |
| 1986 | 2 | 4 | System Summary |
| 1987 | 0 | 3 | System Summary (the year was empty) |
| 1988 | 0 | 2 | System (the year was empty) |
| 2008, 2010, 2016, 2019 | 14, 21, 14, 24 | 16, 22, 16, 26 | card photographs reviewed in |

## Successes

1. **System Summary, 1984-1988: 12 photographs, two empty years filled.** Verified: I looked at
   every flagged cut-out beside its printed page, then at every page of 1978-1988 that names
   Georgia Tech (page sheets) for what the cutter missed; captions are the printed ones (the
   Centennial banner, Justice O'Connor at the Coliseum, the Ramblin' Reck Parade, fireworks over
   Tech Tower, Cousteau at the convocation, President Pettit, President Crecine twice, and four
   more). Seen in the Yearbook at 1985 in screenshots at 390x844 and 1280x800 (grid and one
   picture open with its credit line).
2. **The Technique's own photographs, 1940 (+4) and 1963 (+10).** Verified: all 83 cut-outs looked
   at with their surroundings; kept only the paper's own or uncredited campus photographs with a
   printed caption; advertisements, dates' portraits and four photographs credited "Courtesy The
   Constitution / Atlanta Journal" turned down. The staff boxes of 1962, 1964, 1968 and 1970 were
   looked at as images: no notice.
3. **`tests/yearbook_test.js`: 56 PASS, 0 FAIL** (one run, from a scratch folder, serving this
   worktree). Five captions were reworded and the data merged and stamped again after that run;
   no code the test exercises changed.
4. **Ten card photographs reviewed into the Yearbook** (2008, 2010, 2016, 2019). A `merge` today
   brings in 23 photographs that the first Commons run put on building cards after the last
   merge. I looked at the ten I could download and kept them; one is a duplicate of a slide already
   shown (1980); thirteen I could not look at (Wikimedia answered 429) are **held** in the review
   file, not shown.

## Failures and things not done

1. **A rights correction that removes pictures: the Technique carries a copyright notice from
   autumn 1972.** Seen by eye in the staff box or under the masthead: "©1972 The TECHNIQUE"
   (31 October 1972, p. 4), "©1973" (16 February 1973), "©1974, The TECHNIQUE" (15 February 1974),
   "©THE TECHNIQUE" (14 February and 16 May 1975), "©Technique October 29, 1976", "©Technique"
   (22 April and 12 August 1977). No notice on 22 October 1971, 25 February 1972 or 21 July 1972.
   The tool's text test had missed them (the OCR drops the sign; the text bitstream is cut at
   100,000 characters). Under 6.23.4 these issues are not usable, so 16 front pages are out and
   **1974 is empty again**. The exact start between 21 July and 31 October 1972 was not found.
2. **1982, 1989-1995, 1997-2003 are still empty; 1978-1983 gained nothing.** The System Summary of
   1978-1983 is a text bulletin (one thumbnail-size portrait of President Pettit, 1979 PDF p. 116);
   DLG marks the later "System Supplement" (1995-98), the annual reports after 1977 and the
   information digests In Copyright. DLG's Atlanta History Center and Journal-Constitution
   collections are In Copyright.
3. Hosts that refused or had nothing:
   - `https://commons.wikimedia.org/w/api.php?action=query&list=search&srsearch="Georgia Tech" 1992`: 429, three times (the search of 4 December already covered Commons; 6.23.11).
   - `https://www.loc.gov/photos/?q=georgia+tech&fo=json`: 503, then 429. Not searched.
   - `https://api.openverse.org/v1/images/?q=...&license=by,by-sa,cc0,pdm`: 429 at first, then seven queries (Georgia Tech 1989, 1992, 1999, 2001, 2003, "campus 1990s", Bobby Dodd Stadium 2002) answered: nothing of Georgia Tech in those years.
   - `thumb.wikimedia.org`: refused by the proxy (403), so remote card photographs did not load in the test browser; `upload.wikimedia.org` thumbnails: 13 of 23 answered 429.
4. 1932, 1935, 1975: not improved. The Technique of 1935 has portraits and advertisements inside;
   SMARTech has five Alumnus issues of 1932, none of 1935, 1972 or 1974, one of 1975.
5. Two architects' drawings (Space Science Center 1966, civil engineering building 1967) were cut
   and then turned down: their years already have forty pictures.
6. Not run: `tour_test.js`, `phone_ui.js`, `perf_phone.js` (no code of the page changed; data and
   the Python tool only). The `techphoto` stage was run for 1940 and 1963 only.
7. Two cut-outs were trimmed by hand after cutting (a sliver of neighbouring text): a new cut from
   the PDF would bring the sliver back. `tools/.dlg-cache/usg/pdf` (2.8 GB) is not in the repository.

## Sources

| Source | Where | Rights statement |
|---|---|---|
| The System Summary 1965-1987, "System" 1988 (University System of Georgia) | `https://dlg.usg.edu/record/dlg_ggpd_y-ga-bu500-pr4-bp1-bs9-b<year>`; PDF `https://dlg.galileo.usg.edu/do:<id>` | DLG: `http://rightsstatements.org/vocab/NoC-US/1.0/` (No Copyright - United States); accepted by 6.23.4 as a state publication |
| The Technique, 1940 and 1963 | SMARTech, e.g. `https://repository.gatech.edu/handle/1853/25161` (1940), `.../1853/24211` (1963) | Published in the US before 1978 without a copyright notice (owner's rule, 6.23.4); only advertisers' own notices in those issues |
| Card photographs (10) | Wikimedia Commons, as on the building cards | CC BY 2.0, CC BY-SA 3.0/4.0, CC0, public domain, as recorded on each row |

Photographers named in print and kept in the captions: Gary Meek (four), Michael Reagan (one),
Margaret Barrett (one), "Taylor" (one, Technique 1963).

## Text for the guidebook

#### 6.23.14 The System Summary, the Technique's own photographs, and the Technique's notice (14 December 2026)

**The System Summary.** The University System's news bulletin is on the Digital Library of
Georgia, 1965-1988 (the last volume is titled "System"), each volume marked No Copyright - United
States; the later "System Supplement" is marked In Copyright and is not used. `gen_yearbook.py usg`
lists the volumes (`tools/.dlg-cache/usg/volumes.json`), downloads each PDF once (2.8 GB in all,
not in the repository) and cuts every photograph on a page that names Georgia Tech. Most of the
paper is the other campuses' news and the caption the OCR finds is often a neighbour's, so a usg
cut-out is shown only when a review row keeps it. The reviewer reads the page: each cut-out's
surroundings are saved in `tools/.yb-cache/context/<id>.jpg`. Of 121 cut-outs 12 were kept, all
of 1984-1988; before 1984 the bulletin is nearly all text. Photographs the cutter misses (dark
ones, or ones run into a neighbour) are cut by hand: `USG_BY_HAND`, year -> (PDF page, box in
hundredths of the page); run the stage again and it adds them to a cached volume.

**The Technique's own photographs.** `gen_yearbook.py techphoto 1963` cuts photographs from inside
ten issues of a year, in a newsprint mode of the cutter (`find_photos(gray, news=True)`: newsprint
is grey, so the threshold is taken from the paper). Expect one in six to be worth keeping: the
rest are advertisements, portraits of dates and visiting musicians. Do not keep a photograph
credited to an Atlanta newspaper ("Courtesy The Constitution"): it is theirs. Shown only after a
review row, like usg.

**The Technique's notice.** From autumn 1972 the Technique prints a copyright notice in its staff
box (first seen 31 October 1972, p. 4: "©1972 The TECHNIQUE"; not on 21 July 1972) and through
1977. The OCR usually drops the sign, and SMARTech's text file stops at 100,000 characters, so
the notice must be looked for on the page image, in the staff box of the editorial page.
`TECH_NOTICE_FROM` keeps both Technique stages out of those issues; the sixteen front pages taken
earlier were removed (1974 has no pictures).

**Pitfalls.** (1) `merge` brings in every dated card photograph of a campus building; after a new
Commons run for the cards it reports "NOT YET REVIEWED": write review rows (a second file,
`review-1978-2026-cards-2.tsv`), and watch for the same file under two addresses. (2) The review
download from `upload.wikimedia.org` answers 429 after about ten thumbnails. (3) A full year
(forty pictures) gains nothing from a new picture: it only pushes another out.

## Open questions for the owner

1. **The Technique front pages of autumn 1972-1977 are removed (16 pictures, 1974 empty).** This
   follows the runbook's rule as written. If you would rather keep them pending advice, revert
   `TECH_NOTICE_FROM` and restore the files from the commit before `ad3114c`.
2. System Summary photographs credited to a named photographer (Gary Meek was Georgia Tech's;
   Michael Reagan and Margaret Barrett are unknown to me; the Crecine portrait is probably
   Carnegie Mellon's) are kept under DLG's No Copyright statement for the volume. Is that
   statement enough for a credited photograph, or should those six come out?
3. Thirteen card photographs are held because I could not look at them. Someone with Wikimedia
   access should look and decide (`review-1978-2026-cards-2.tsv`).
4. The caps leave out 23 covers and 22 drawings that passed review. Raising `CAP` for `cover` and
   `art` from 3 to 5 would add pictures at no cost in bytes; I did not change your curation.
5. May I run `techphoto` for the other thin years before autumn 1972 (1932, 1935 gave nothing; 1936-1939, 1941-1949 untested)?
6. The letter below: send it?

### Draft letter to the Georgia Tech Archives (not sent)

> To: Georgia Tech Library, Archives and Special Collections
>
> Subject: Permission to show photographs from the Blueprint and the Technique, 1972-2003, on a non-commercial history site
>
> Dear Archivists,
>
> I maintain a free, non-commercial website that shows Georgia Tech's campus in three dimensions
> for any year since 1885 (https://willyclayton.github.io/3d-spots/). Each year has a "Yearbook":
> a few dozen photographs of campus life, each with its source and credit and a link to the
> volume on SMARTech.
>
> For 1908 to 1971 I use the Blueprint, the Technique and the Alumnus where they were published
> without a copyright notice. From autumn 1972 the Technique carries a notice, and from 1978
> everything is in copyright, so the site shows almost nothing for 1974 and for 1982 and
> 1989-2003, and very little for 1978-1988.
>
> I would be grateful for any of the following:
>
> 1. Permission to show up to forty small images a year (680 pixels at most) cut from the
>    Blueprint and the Technique of 1972-2003 as digitised on SMARTech, credited as you direct,
>    each linked to its volume.
> 2. Failing that, permission for a smaller set, for example one front page of the Technique and
>    ten Blueprint photographs a year.
> 3. If the Institute does not hold these rights, a pointer to who does (the Board of Student
>    Publications?).
> 4. Any photographs of the campus from 1982 and 1989-2003 in the Archives' own collections
>    that you can release for this use, and the credit line you prefer.
>
> I will take down anything at once on request, and I am glad to send the list of what is shown
> for each year.
>
> With thanks,
> [name]
