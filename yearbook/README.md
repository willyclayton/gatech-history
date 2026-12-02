# The Yearbook rebuild (December 2026)

The working folder for the second pass at the Yearbook (guidebook 6.23 has the first). The owner's
brief, 2 December 2026:

- **Too much that is not Georgia Tech.** Recent years are full of downtown Atlanta, the
  aquarium, the World of Coca-Cola: none of it belongs.
- **Variety.** Early years are mostly headshots and class portraits; the yearbook should show the
  campus and what happened. A newspaper is welcome when its headline is big enough to read and
  says something about that year.
- **Two or three bullets at the top**: the things that happened at Georgia Tech that year.
- **Consistency**: the pictures are good for early years and tail off; every year should feel
  about the same.
- **A new icon**: the old one looks like a pause button.

## Where things are

| Folder | What is in it |
|---|---|
| `sources/` | **Where to look**: every source worth using, what it is good for, for which years, its rights rule, how to reach it (`sources/README.md` is the year-by-year map) |
| `findings/` | **What was found**: the picture-by-picture review (relevant to Georgia Tech or not, what kind of picture, a newspaper's headline legible or not), one file per era, and `verdicts.tsv`, which the build reads |
| `highlights/` | **The bullets**: `highlights.json`, two or three sourced facts a year, and how they were chosen |

## The plan

1. **Relevance, from the data.** The off-campus pictures came in through `merge`, which added every
   dated photograph on any building card in the model (the model covers downtown and Midtown):
   259 of 396 were of buildings not on campus. Only buildings with `campus: true` may give a
   picture now.
2. **Relevance, by eye.** Every picture is looked at with its caption (numbered contact sheets
   made by `tools/yb_review.py sheets`) by reviewers who answer three questions: is it Georgia
   Tech; what kind of picture is it (campus view, event, sport in action, team, group, portrait,
   page of print, cover); for a newspaper, can the headline be read and does it matter.
   Verdicts go to `findings/verdicts.tsv`; `merge` drops what is off-topic, illegible or a bad
   cut-out.
3. **Variety, by rule.** Per year: at most three single portraits and four posed groups; at most
   two pictures of one building; the All tab is dealt out kind by kind (a view, an event, a team,
   a page...) instead of sorted by tab, so the first screen is a mix.
4. **Consistency.** Finish the paused run (Blue Print 1954-1974, Alumnus 1946-1977, the System
   Summary), and fill 1978-today from openly licensed photographs of Georgia Tech itself (Wikimedia
   Commons categories for the Institute, its teams and events; government photographs, such as the
   1996 Olympic Village; Flickr CC through Openverse), each reviewed as above. The aim is 15-30
   pictures a year wherever free sources allow, and the empty years said plainly.
5. **The bullets.** Two or three facts a year, each from a cited source (Wikipedia's history
   articles, the Institute's own timelines, the Technique's headlines). No year gets a guessed fact;
   a year with nothing sourced gets fewer bullets, or none.
6. **The panel.** The bullets sit under the year, above the tabs; each names its source. New icon: a
   closed book with a ribbon bookmark (it cannot be read as a pause button).
7. **Checks.** Contact sheets by eye after every run; `tour_test.js main tour`, `phone_ui.js`,
   `perf_phone.js`; screenshots at 1400 px and 390 px; `stamp.py`; the guidebook and handoff
   brought up to date.

## Rights (unchanged)

Only public domain or openly licensed pictures, each with its credit and licence (guidebook 6.23.4).
The Blue Print, the Technique and the Alumnus are copyrighted from 1978, so later years come from
openly licensed photographs only.
