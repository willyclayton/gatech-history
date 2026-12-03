# Facades, group C: the modern buildings (1955 on) and the second readings

Read on 3 December 2026 on the local pictures (`gatech/data/histphotos.json`) and one Wikimedia
picture; the reviewer's method of `docs/playbook.md` section 6. **Nothing here went into the
model**: no picture gave a facade that one `fac` record can hold for every year. The findings are
for the next pass.

## What the modern group's pictures show

| Building | Picture | Why no record |
| --- | --- | --- |
| Van Leer (w42706132) | Blue Print 1966 (night, courtyard), 1969 (south-west corner) | a pierced concrete-block screen over glass on one wing, slit windows in brick on the other: not a grid of windows |
| Skiles (r302115) | Alumnus 1959 | open galleries along each floor (balcony slabs, glass behind): not punched windows |
| Howey (r3178624) | Blue Print 1968 | deep brick piers and recessed bays of uneven width, a stepped mass; no wall to count on |
| Boggs (w88636657) | Blue Print 1971 | one wing between two stair towers has a clear grid (7 axes, 3 rows of paired lights), but OpenStreetMap draws the building as one outline (a 74 m edge carries towers, wing and ribbon-windowed block): the count cannot be put on an edge |
| Cherry Emerson (w42706121) | Alumnus 1959 (dedication) | only the glass entrance, behind a crowd |
| Crosland Tower (r3178620) | Technique 1966, 1968 | a rendering (not a photograph) and a construction view of the canopy |
| Weber SST I, III (r3178627, r3178625) | Summary 1966 | an architect's model, from above |
| Mason (w179223077) | Summary 1967 | a rendering |
| Student Center, Campus Recreation Center | Wikimedia (remote) | not fetched (see below) |

Modern facades are mostly ribbons, screens and curtain walls. A record for them needs another
kind of `fac` (a band of glass per storey, `ww` near 1) and a wall per edge, not per building: a
renderer change, left for that pass.

## Second readings

**Price Gilbert Library (r3178630), the front side: settled as the west front.** On
`smartech-bp1955-school_p26_1.jpg`, at the near (right) end, a window-and-panel module is 193 px
(window 752–858, panel 665–752) and the two storeys from the ground (y 428) to the canopy (about
y 115) are 313 px: a module is 1.24 storeys. At 3.6–4.5 m a storey the six modules and the two
end panels make 30–37 m: the ring's west side (x −120.5, z −208.4 to −177.5: 31 m in two
edges, 25.7 and 5.2 m), not the north (55 m) or south side (68 m with its steps), which would
need storeys of 7–8 m. Opening width 0.55 of the module (106/193, 87/160, 72/130 on three
modules; the first reading had 0.47). Glass from the floor (sill 0.0) to 0.86 of the storey on
the ground floor and about 0.9 above (the first reading: 0.8). Bay 4.28 m (six windows on the
25.7 m edge) stands; the shader would also put one window on the 5.2 m edge, where the picture
has a dark recess. **Still not in the model**: the front of 1955 has two storeys under a
cantilevered roof, the model's record four levels (14 m, the survey of today's renewed
building); `rows: 2` would be right for 1955 and may be wrong for today, and one record holds
one facade for all years.

**Towers Hall (w42706762), which wall is 30.8 m: not settled.** No second picture locally (the
one is `smartech-bp1955-school_p26_2.jpg`). The doubt of group B stands (the long face reads
about twice the stair gable, the ring has it 4.3 times).

**Tech Tower (w42706709), the attic row: not settled.** The only square-on candidate in
`photos.json` (Wikimedia `TechTower.jpg`, 2004) shows the tower alone above the trees; the
attic band of the main block is not in it. Wikimedia answered 429 (too many requests) to the
full-size file; the 1280 px thumbnail came. The others listed there are the tower, the whistle
or the plaque.
