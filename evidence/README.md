# The evidence bank

Every picture, map and text that shows what a place looked like in a known year, kept so that it
can be used again: to model the place, to check the model against it, and to cite on the cards.
One folder per precinct (`grant-field/` is the first, the pilot of December 2026). The method
that uses it is in the guidebook, 4.14.

## Layout

| Path | What |
|---|---|
| `<precinct>/catalog-*.json` | one entry per item (below), one file per finder (`-repo`: pictures already in the repository; `-archives`: found in the archives), each with an `observations-*.md` digest: what the pictures prove, era by era |
| `<precinct>/chronology.md` | what stood when, each statement with its source and the words that give it |
| `<precinct>/img/` | the items that may be redistributed (public domain or openly licensed), at most 2000 px on the long side, JPEG |
| `<precinct>/rectified/` | maps and vertical photographs resampled into the model's frame, with a `.json` beside each (bounds in metres, metres per pixel, control points, residuals); `specs/` (what made them), `*.trace.json` (what was read off them), `differences.md` (the model against each sheet) |
| `<precinct>/fits/` | camera fits of oblique photographs (control points, the solved camera, residuals) and the photo-against-model comparison sheets |
| `tools/.evidence-cache/<precinct>/` | everything else that was downloaded (not committed): full-size originals, and items whose rights do not allow a copy here; the catalogue keeps their address |

## A catalogue entry

```
{ "id": "bp1952-p6-aerial",            // short, stable
  "file": "img/bp1952-p6-aerial.jpg",  // or null when only the cache has it
  "cache": "bp1952-p6-aerial.png",     // name in tools/.evidence-cache/<precinct>/, or null
  "url": "https://repository.gatech.edu/handle/1853/...",   // the item's page
  "image_url": "...",                  // how the image itself was fetched
  "source": "The Blue Print 1952, p. 6",
  "credit": "Georgia Tech Library, SMARTech",
  "rights": "Public domain (published 1952 without notice)",  // and why
  "year": 1952, "year_how": "published spring 1952: the campus of 1951",
  "kind": "aerial-oblique",   // aerial-vertical | aerial-oblique | ground | map | plan | drawing | text
  "from": "above Techwood Drive, east of the stadium", "looking": "W",
  "shows": ["west stand", "south horseshoe", "east stand arcade", "track", "Heisman Gymnasium", "Naval Armory"],
  "notes": "what it proves, in plain statements: 'the south end is a closed curve', 'no north stand'",
  "quality": "good" }         // good | fair | poor (size, sharpness)
```

## Rules

- **A year is the source's**, with how it is known (`year_how`): a publication year dates the scene
  to that year or before, never after.
- **Rights before copying**: only public-domain and openly licensed items go in `img/`; the rules by
  source are in `yearbook/sources/`. The rest stay in the cache, with their address here.
- **Say what is seen, not what is expected.** Notes describe the picture; identifications that are
  not certain say so.
- Downloads are untrusted: their own folder, `python3 -I`, the generic User-Agent (CLAUDE.md).
