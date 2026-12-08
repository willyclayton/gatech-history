# The Downtown Connector along the campus: ground and bridges on the lidar survey (tools/gen_cut.py)

Box x 200..580, z -1120..300, 4 m grid (96 x 356). Ground returns: 503935; deck returns: 33064.

The lidar's ground against the elevation model where it is used in full (within 40 m of the carriageways): median +0.5 m, 5th-95th percentile -1.1..+5.1 m.

| Deck | centre | length x width (m) | bearing of its long axis | height (m, model) | fall along / across | returns | rms (m) | drawn as |
|---|---|---|---|---|---|---|---|---|
| 10th Street Northwest | 345.7, -984.3 | 68 x 36 | 90 deg | -13.4 | +4.9% / +1.0% | 6063 | 0.25 | a slab over the freeway |
| Fifth Street Northwest / Williams Street Northwest | 362.2, -469.2 | 92 x 73 | 85 deg | -5.07 | -0.7% / +0.8% | 10350 | 0.4 | ground (a tunnel in OpenStreetMap) |
| North Avenue Northwest | 420.8, 150.8 | 81 x 30 | 93 deg | 0.29 | +4.0% / +1.3% | 16649 | 0.9 | a slab over the freeway |

Under each slab: the floor 7.5 m below 10th Street Northwest; 0.0 m below Fifth Street Northwest / Williams Street Northwest; 8.3 m below North Avenue Northwest; 
