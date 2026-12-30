# Facades: what the photographs give

Facade readings for the `fac` records of `gatech/js/data/history.js` (guidebook 4.15, the
method step by step in `docs/playbook.md` section 6). One JSON and one MD per group of buildings:
the JSON holds every number with the photograph and the pixel positions it was read at, a
confidence (good / fair / poor; a poor value is null) and the contradictions between photograph
and model; the MD says the same in words. The enlargements with pixel rulers that the numbers
were read on are in `tools/.evidence-cache/facades/` (gitignored; remade with
`tools/photo_measure.py crop`).

- `group-a`: the old campus (Tech Tower to the Hall Building), 3 December 2026.
- `group-b`: the 1920s–50s (Brittain to O'Keefe), 3 December 2026.
- `group-c`: the modern buildings (1955 on) and the second readings, 3 December 2026 (findings
  only: nothing went into the model).
- `group-d`: the later campus wall by wall (`gatech/js/data/facades.js`), 30 December 2026: which sides a picture shows, which are carried.

What went into the model, and what did not, is in guidebook 4.15.1.
