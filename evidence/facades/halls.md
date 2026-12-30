# The nine halls east of the field

What `gatech/js/data/halls.js` (blocks, windows by side) and `gatech/js/hallParts.js` (the windows, doors and arches) are taken from. 28 December 2026.

## Where the numbers come from

| What | Source | How well |
|---|---|---|
| Blocks, eaves, ridges, gables, the flat decks on top | USGS 3DEP laser survey, Georgia, 2018 (public domain): roof points of each hall, blocks fitted to them | 0.10 to 0.22 m at the middle |
| Years | `data/history.js` (the campus table) | Brown 1925, Harris 1926, Brittain 1928, Cloudman 1931, Howell and Harrison 1939, Smith, Towers and Glenn 1947 |
| Outlines | OpenStreetMap; Howell's lies 2.5 m east and 1.8 m south of the survey's roof and is moved (`OUTLINE_MOVE`) | |
| Windows, bays, doors, stone, pipes | the photographs below, scaled by the survey's eaves and ridges | bays within about 0.2 m, sills about 0.15 m |

The roofs of Brown, Harris, Brittain and Cloudman are steep slates with coped gables; those of 1939-47 are lower and plainer, with a white eaves board. All but Brittain's hall are cut off at a flat deck, which one sees only from above.

## Photographs

From Wikimedia Commons (not in the repository; look them up by title):

- *Brittainhallgeorgiatech2.jpg*, 2007, Excaliburhorn, public domain. Its camera was solved; it gave Brittain's windows, arcade, tower and the brick's colours in full sun.
- *Brittain Dining Hall, Georgia Institute of Technology, Atlanta, Georgia.jpg*, 2018, JJonahJackalope, CC BY-SA 4.0.
- *Harris Hall, Georgia School of Technology.jpg*, The Technique, 17 September 1926, CC BY-SA 4.0.
- Howell Hall, 27 September 2019, CC BY-SA 4.0.
- The Blue Print of 1927 (Brown's south end), 1934 (Brittain) and 1939 (Cloudman), and yearbook pictures of 1954-55 (Smith, Glenn, Towers): public domain.

In the repository: the high view from Tech Tower of 1932 (`../grant-field/fits/bp1933-high-view.json`) shows the west fronts of Brown, Harris, Brittain and Cloudman; `group-b.md` describes several others.

## What is not certain

- The architects' drawing of Harris (Bush-Brown & Stowell, printed 9 April 1926) differs from what was built: its latticed brickwork is not there. It was not followed.
- Harris has a small tower on its east side (x 308 to 311, z 49 to 54) without a known year. It is left out.
- Sides no picture shows have that hall's usual window at its usual spacing on the survey's walls, and no gable windows, slits or doors: Harris east, Cloudman north and east, Harrison all but its roof, most of Glenn's and Towers' courts.
- Glenn's and Towers' small wall dormers are in the survey and not yet drawn.
- In the picture of 1932 Cloudman has a gabled bay at the north end of its west front that is not yet drawn, and Harris's west gable stands about a metre further south than drawn.
- When the pale casements gave way to dark sashes is known only as "by the first picture that shows them" (`dark` in the data).
