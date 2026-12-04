# Streets by the USGS maps

Made by `tools/gen_streets.py`: which of the registered editions (1954, 1968, 1973, 1983) first draws each stretch of
today's streets. Only stretches the earlier editions plainly do not draw are dated; the rest is left as it was.

1543 streets read (206.9 km).

| Reading | km |
|---|---|
| drawn on the map of 1954 (no change) | 145.5 |
| first drawn on the revision of 1968 | 1.88 |
| first drawn on the revision of 1973 | 0.00 |
| first drawn on the revision of 1983 | 0.80 |
| on none of them, dated on the county's aerial photographs of 2000-2022 (`HAND`) | 4.34 |
| on none of them (shown from the first dated building beside it after 1983) | 0.52 |
| unclear, or a single short stretch (no claim) | 53.9 |

## Calibration

Streets that are certainly old (every stretch plainly drawn on the three later editions), read on their own line and
on a line 38 m to the side of it (mid-block: lot lines, lettering, building blocks, sometimes the next street).

| Edition | stretches | old street read "not drawn" | old street read "drawn" | mid-block read "drawn" | mid-block read "not drawn" |
|---|---|---|---|---|---|
| 1954 | 1050 | 0.0% | 94% | 2.5% | 59% |
| 1968 | 1050 | 0.0% | 100% | 3.4% | 62% |
| 1973 | 1050 | 0.0% | 100% | 2.8% | 63% |
| 1983 | 1050 | 0.0% | 100% | 2.5% | 51% |

## Dated stretches

Scores per edition: any line along it / a road drawn along it (0-1).

A stretch first drawn on a revision is a candidate until it has been looked at on the sheets (`REVIEW` in the tool):
kept, or left out with what the sheet shows instead. Stretches on none of the editions are written as read
(ten of them looked at on the sheets, all right); those looked at on the county's aerial photographs of 2000-2022
are shown from the first photograph that has them, which the evidence names.

| Street | from (x, z) | to (x, z) | m | shown from | evidence | scores 1954 1968 1973 1983 |
|---|---|---|---|---|---|---|
| 10th Street Northeast | 658, -976 | 749, -977 | 90 | 1968 | not on the USGS map of 1954; on the revision of 1968 (mid-block on the map of 1954; a purple double line on it on the revision of 1968) | 0.23/0.07 0.51/0.42 0.68/0.56 0.66/0.54 |
| 10th Street Northeast | 752, -984 | 655, -993 | 98 | 1968 | not on the USGS map of 1954; on the revision of 1968 (mid-block on the map of 1954; a purple double line on it on the revision of 1968) | 0.18/0.08 0.49/0.41 0.62/0.51 0.61/0.51 |
| 10th Street Northeast | 881, -981 | 816, -980 | 65 | 1968 | not on the USGS map of 1954; on the revision of 1968 (mid-block on the map of 1954; a purple double line on it on the revision of 1968) | 0.13/0.06 0.49/0.41 0.78/0.65 0.65/0.54 |
| 17th Street Northwest | 46, -2063 | -22, -2066 | 68 | not dated | candidate 1968, left out: purple hachures of a cutting on the revision of 1968, not a road | 0.00/0.00 1.00/0.83 1.00/0.83 1.00/0.83 |
| Centennial Olympic Park Drive Northwest | -301, 1901 | -345, 1977 | 88 | 1968 | not on the USGS map of 1954; on the revision of 1968 (the railway yards of Terminal Station on the map of 1954; a purple road on it on the revision of 1968) | 0.51/0.25 0.45/0.38 0.77/0.34 1.00/0.96 |
| Centennial Olympic Park Drive Northwest | -65, 1774 | -301, 1901 | 272 | 1968 | not on the USGS map of 1954; on the revision of 1968 (the railway yards of Terminal Station on the map of 1954; a purple road on it on the revision of 1968) | 0.28/0.19 0.48/0.35 0.81/0.26 1.00/0.97 |
| Centennial Olympic Park Drive Northwest | 57, 1685 | -65, 1774 | 151 | 1968 | not on the USGS map of 1954; on the revision of 1968 (the railway yards of Terminal Station on the map of 1954; a purple road on it on the revision of 1968) | 0.32/0.23 0.62/0.33 0.87/0.02 1.00/1.00 |
| Centennial Olympic Park Drive Southwest | -404, 2251 | -471, 2357 | 126 | 1968 | not on the USGS map of 1954; on the revision of 1968 (not on the map of 1954; a purple double line on it on the revision of 1968) | 0.33/0.18 0.47/0.36 0.73/0.39 1.00/0.95 |
| Centennial Olympic Park Drive Southwest | -370, 2133 | -404, 2251 | 123 | 1968 | not on the USGS map of 1954; on the revision of 1968 (not on the map of 1954; a purple double line on it on the revision of 1968) | 0.47/0.24 0.48/0.37 0.78/0.42 1.00/0.99 |
| Doctor Thomas Winston Cole Junior Way Southwest | -912, 2281 | -1031, 2282 | 119 | 1968 | not on the USGS map of 1954; on the revision of 1968 (not on the map of 1954 (diagonal streets crossed there); a purple double line on it on the revision of 1968) | 0.47/0.20 0.40/0.34 0.84/0.70 1.00/0.83 |
| Elliott Street | -340, 1964 | -338, 2022 | 58 | 1968 | not on the USGS map of 1954; on the revision of 1968 (the railway yards of Terminal Station on the map of 1954; a purple road on it on the revision of 1968) | 0.98/0.08 0.57/0.47 0.78/0.06 1.00/0.98 |
| Ellis Street Northeast | 1420, 1524 | 1473, 1496 | 60 | not dated | candidate 1968, left out: a ramp of the freeway interchange on the revision of 1968; the street itself is not told apart | 0.17/0.12 1.00/0.83 1.00/0.83 1.00/0.45 |
| Glendale Terrace Northeast | 1697, -425 | 1697, -548 | 123 | 1968 | not on the USGS map of 1954; on the revision of 1968 (not on the map of 1954; a purple double line on it on the revision of 1968) | 0.26/0.12 0.59/0.34 0.98/0.81 0.88/0.73 |
| Glendale Terrace Northeast | 1697, -609 | 1698, -731 | 123 | 1968 | not on the USGS map of 1954; on the revision of 1968 (not on the map of 1954; a purple double line on it on the revision of 1968) | 0.27/0.16 0.52/0.35 0.80/0.65 0.66/0.48 |
| Martin Luther King Jr Drive Southwest | -0, 2116 | -127, 2036 | 150 | 1968 | not on the USGS map of 1954; on the revision of 1968 (the railway yards of Terminal Station on the map of 1954; a purple road on it on the revision of 1968) | 0.36/0.25 0.58/0.49 0.80/0.12 1.00/0.96 |
| Martin Luther King Junior Drive Southwest | -431, 2009 | -484, 2040 | 62 | 1968 | not on the USGS map of 1954; on the revision of 1968 (the railway yards of Terminal Station on the map of 1954; a purple road on it on the revision of 1968) | 0.29/0.16 0.54/0.45 0.82/0.31 1.00/0.81 |
| Martin Luther King Junior Drive Southwest | -127, 2036 | -354, 2005 | 232 | 1968 | not on the USGS map of 1954; on the revision of 1968 (the railway yards of Terminal Station on the map of 1954; a purple road on it on the revision of 1968) | 0.39/0.22 0.53/0.42 0.83/0.18 1.00/0.94 |
| Baker Highland Conn Northeast | 1383, 1202 | 1417, 1225 | 41 | not dated | candidate 1973, left out: the freeway beside it on the revision of 1973, 20 m off | 0.15/0.13 0.06/0.02 0.70/0.59 0.88/0.73 |
| 17th Street Northwest | 279, -2103 | 189, -2074 | 94 | not dated | candidate 1983, left out: a purple ground pattern on the revision of 1983, not a road | 0.14/0.10 0.15/0.11 0.12/0.07 0.76/0.64 |
| Juniper Street Northeast | 1167, -1538 | 1166, -1449 | 89 | 1983 | not on the USGS maps of 1954, 1968, 1973; on the revision of 1983 (not on the maps of 1954-1973; a purple double line on it on the revision of 1983) | 0.40/0.11 0.30/0.10 0.21/0.14 0.74/0.62 |
| Marietta Street | -1661, -804 | -1729, -814 | 68 | 1983 | not on the USGS maps of 1954, 1968, 1973; on the revision of 1983 (railway tracks on the maps of 1954-1973; a purple road on it on the revision of 1983) | 0.34/0.26 0.39/0.27 0.37/0.24 1.00/0.83 |
| McAfee Street Northwest | 19, 658 | 20, 537 | 121 | 1983 | not on the USGS maps of 1954, 1968, 1973; on the revision of 1983 (not on the maps of 1954-1973; a purple double line on it on the revision of 1983) | 0.27/0.10 0.19/0.06 0.25/0.09 0.91/0.76 |
| Northside Drive Northwest | -1048, -532 | -1157, -718 | 219 | 1983 | not on the USGS maps of 1954, 1968, 1973; on the revision of 1983 (not on the maps of 1954-1973; the purple realigned road on it on the revision of 1983) | 0.29/0.16 0.33/0.18 0.38/0.19 1.00/0.83 |
| Renaissance Parkway Northeast | 1504, 445 | 1563, 447 | 59 | 1983 | not on the USGS maps of 1954, 1968, 1973; on the revision of 1983 (not on the maps of 1954-1973; a purple double line on it on the revision of 1983) | 0.96/0.12 0.97/0.95 0.89/0.53 0.51/0.43 |
| Ted Turner Drive Northwest | 566, 747 | 589, 695 | 57 | 1983 | not on the USGS maps of 1954, 1968, 1973; on the revision of 1983 (a purple double line on it on the revision of 1983) | 0.12/0.07 0.05/0.00 0.06/0.02 0.87/0.59 |
| West Marietta Street Northwest | -1729, -814 | -1876, -849 | 153 | 1983 | not on the USGS maps of 1954, 1968, 1973; on the revision of 1983 (contours only on the maps of 1954-1973 (the old road ran south of it); a purple road on it on the revision of 1983) | 0.33/0.18 0.42/0.14 0.20/0.10 1.00/0.83 |
| (residential) | -1997, 1814 | -1974, 1787 | 36 | 1983 | not on the USGS maps of 1954, 1968, 1973; on the revision of 1983 (a purple road on it on the revision of 1983) | 0.20/0.15 0.21/0.15 0.21/0.17 0.62/0.52 |
| (tertiary_link) | 603, 556 | 650, 549 | 52 | not dated | candidate 1983, left out: the purple double line of the revision of 1983 ends short of it | 0.09/0.04 0.08/0.01 0.09/0.02 0.93/0.77 |
| 16th Street Northwest | 691, -1923 | 646, -1916 | 45 | 2000 | not on the USGS maps of 1954-1983; on the county's aerial photograph of 2000 | 0.21/0.17 0.16/0.12 0.17/0.14 0.17/0.15 |
| Armstead Place Northwest | 690, -360 | 579, -361 | 111 | 2000 | not on the USGS maps of 1954-1983; on the county's aerial photograph of 2000 | 0.09/0.07 0.06/0.05 0.09/0.05 0.07/0.05 |
| Biltmore Place Northwest | 637, -548 | 581, -549 | 55 | 2000 | not on the USGS maps of 1954-1983; on the county's aerial photograph of 2000 | 0.22/0.12 0.07/0.06 0.19/0.05 0.21/0.10 |
| City Line Avenue Northeast | 1488, 232 | 1539, 278 | 74 | 2000 | not on the USGS maps of 1954-1983; on the county's aerial photograph of 2000 | 0.14/0.09 0.09/0.06 0.13/0.06 0.12/0.08 |
| City Line Avenue Northeast | 1539, 278 | 1565, 276 | 26 | 2000 | not on the USGS maps of 1954-1983; on the county's aerial photograph of 2000 | 0.14/0.08 0.07/0.05 0.24/0.10 0.29/0.15 |
| City View Court Northeast | 1528, 209 | 1527, 154 | 55 | 2000 | not on the USGS maps of 1954-1983; on the county's aerial photograph of 2000 | 0.14/0.09 0.16/0.10 0.10/0.07 0.09/0.07 |
| Electric Avenue | -874, 1967 | -820, 1967 | 59 | 2000 | not on the USGS maps of 1954-1983; on the county's aerial photograph of 2000 | 0.12/0.09 0.10/0.07 0.13/0.09 0.07/0.04 |
| Finch Trail Northeast | 1444, 418 | 1525, 342 | 155 | 2000 | not on the USGS maps of 1954-1983; on the county's aerial photograph of 2000 | 0.17/0.09 0.06/0.04 0.09/0.05 0.10/0.05 |
| Holly Downs Court Northwest | -163, -1437 | -162, -1350 | 88 | 2000 | not on the USGS maps of 1954-1983; on the county's aerial photograph of 2000 | 0.15/0.10 0.06/0.05 0.07/0.05 0.16/0.08 |
| Holly Downs Court Northwest | -118, -1438 | -163, -1437 | 45 | 2000 | not on the USGS maps of 1954-1983; on the county's aerial photograph of 2000 | 0.14/0.10 0.19/0.14 0.11/0.10 0.24/0.19 |
| John Street Northwest | -251, 713 | -280, 713 | 30 | 2000 | not on the USGS maps of 1954-1983; on the county's aerial photograph of 2000 | 0.19/0.15 0.21/0.16 0.21/0.16 0.21/0.16 |
| Linden Avenue Northwest | 678, 316 | 607, 326 | 72 | 2000 | not on the USGS maps of 1954-1983; on the county's aerial photograph of 2000 | 0.16/0.13 0.12/0.09 0.15/0.12 0.16/0.13 |
| Paschal Boulevard Northwest | -1771, 1613 | -1790, 1736 | 129 | 2000 | not on the USGS maps of 1954-1983; on the county's aerial photograph of 2000 | 0.12/0.10 0.15/0.10 0.11/0.08 0.12/0.07 |
| Paschal Boulevard Northwest | -1751, 1738 | -1809, 1736 | 58 | 2000 | not on the USGS maps of 1954-1983; on the county's aerial photograph of 2000 | 0.08/0.06 0.14/0.04 0.10/0.04 0.16/0.07 |
| Peachtree Place Northeast | 988, -904 | 1129, -891 | 142 | 2000 | not on the USGS maps of 1954-1983; on the county's aerial photograph of 2000 | 0.19/0.14 0.15/0.11 0.18/0.10 0.19/0.12 |
| Postell Street Northwest | -816, 1745 | -815, 1616 | 129 | 2000 | not on the USGS maps of 1954-1983; on the county's aerial photograph of 2000 | 0.19/0.15 0.14/0.09 0.14/0.12 0.17/0.13 |
| Renaissance Way Northeast | 1507, 648 | 1478, 753 | 119 | 2000 | not on the USGS maps of 1954-1983; on the county's aerial photograph of 2000 | 0.20/0.13 0.14/0.12 0.09/0.04 0.15/0.10 |
| Tuscany Court | 1128, -852 | 1171, -852 | 43 | 2000 | not on the USGS maps of 1954-1983; on the county's aerial photograph of 2000 | 0.21/0.15 0.18/0.14 0.15/0.13 0.21/0.14 |
| Tuscany Court | 1171, -852 | 1205, -850 | 34 | 2000 | not on the USGS maps of 1954-1983; on the county's aerial photograph of 2000 | 0.25/0.15 0.10/0.08 0.10/0.08 0.14/0.12 |
| Williams Street Northeast | 744, 1818 | 801, 1818 | 56 | 2000 | not on the USGS maps of 1954-1983; on the county's aerial photograph of 2000 | 0.18/0.15 0.16/0.12 0.20/0.13 0.21/0.14 |
| Williams Street Northwest | 416, -406 | 405, -470 | 65 | 2000 | not on the USGS maps of 1954-1983; on the county's aerial photograph of 2000 | 0.23/0.16 0.20/0.16 0.20/0.15 0.24/0.15 |
| (residential) | 1171, -474 | 1162, -374 | 100 | 2000 | not on the USGS maps of 1954-1983; on the county's aerial photograph of 2000 | 0.18/0.10 0.09/0.06 0.12/0.08 0.13/0.07 |
| (residential) | 1766, 220 | 1767, 254 | 35 | 2000 | not on the USGS maps of 1954-1983; on the county's aerial photograph of 2000 | 0.14/0.12 0.16/0.06 0.14/0.08 0.21/0.11 |
| 16th Street Northwest | -620, -1788 | -737, -1788 | 117 | 2003 | not on the USGS maps of 1954-1983; not on the county's aerial photograph of 2000 (trees and grass); on that of 2003 | 0.15/0.10 0.13/0.10 0.10/0.08 0.19/0.11 |
| 16th Street Northwest | -534, -1797 | -591, -1788 | 59 | 2003 | not on the USGS maps of 1954-1983; not on the county's aerial photograph of 2000 (grass); on that of 2003 | 0.11/0.07 0.14/0.08 0.15/0.09 0.13/0.09 |
| 16th Street Northwest | -487, -1823 | -534, -1797 | 54 | 2003 | not on the USGS maps of 1954-1983; not on the county's aerial photograph of 2000 (grass); on that of 2003 | 0.06/0.04 0.10/0.08 0.03/0.01 0.10/0.07 |
| 18th Street Northwest | -756, -2015 | -781, -2001 | 30 | 2003 | not on the USGS maps of 1954-1983; not on the county's aerial photograph of 2000 (graded ground); its east end on that of 2003 | 0.92/0.00 1.00/0.83 1.00/0.83 0.92/0.07 |
| 18th Street Northwest | -499, -2163 | -627, -2088 | 148 | 2003 | not on the USGS maps of 1954-1983; not on the county's aerial photograph of 2000 (the steel works' ground and rail tracks); on that of 2003 | 0.99/0.13 0.99/0.64 1.00/0.54 0.99/0.62 |
| Magnolia Street Northwest | -1853, 1613 | -1905, 1610 | 52 | 2003 | not on the USGS maps of 1954-1983; not on the county's aerial photograph of 2000 (graded ground); on that of 2003 | 0.12/0.02 0.04/0.04 0.12/0.07 0.07/0.02 |
| Magnolia Way Northwest | -1720, 1496 | -1725, 1613 | 118 | 2003 | not on the USGS maps of 1954-1983; not on the county's aerial photograph of 2000 (cleared ground, a dirt track); on that of 2003 | 0.10/0.07 0.05/0.03 0.07/0.05 0.06/0.04 |
| Northyards Boulevard Northwest | -651, 430 | -748, 430 | 97 | 2003 | not on the USGS maps of 1954-1983; not on the county's aerial photograph of 2000 (vacant lots); on that of 2003 | 0.21/0.14 0.18/0.11 0.17/0.13 0.21/0.16 |
| 17 1/2 Street Northwest | -32, -2127 | 46, -2126 | 78 | 2005 | not on the USGS maps of 1954-1983; not on the county's aerial photographs of 2000-2003 (rubble, graded ground); on that of 2005 | 0.08/0.02 1.00/0.00 1.00/0.86 0.96/0.11 |
| 17th Street Northwest | -793, -1897 | -847, -1917 | 58 | 2005 | not on the USGS maps of 1954-1983; not on the county's aerial photographs of 2000-2003 (the steel works' ground, earthworks); on that of 2005 | 0.24/0.17 0.27/0.23 0.28/0.23 0.25/0.21 |
| 17th Street Northwest | -178, -2069 | -236, -2070 | 58 | 2005 | not on the USGS maps of 1954-1983; not on the county's aerial photographs of 2000-2003 (the steel works' ground, then building works); on that of 2005 | 0.10/0.03 0.19/0.11 0.13/0.11 0.11/0.05 |
| 17th Street Northwest | -92, -2050 | -33, -2050 | 59 | 2005 | not on the USGS maps of 1954-1983; not on the county's aerial photographs of 2000-2003 (the steel works' ground, then building works); on that of 2005 | 0.05/0.00 0.06/0.00 0.06/0.04 0.04/0.00 |
| 17th Street Northwest | -33, -2066 | -91, -2068 | 58 | 2005 | not on the USGS maps of 1954-1983; not on the county's aerial photographs of 2000-2003 (the steel works' ground, then building works); on that of 2005 | 0.05/0.03 0.05/0.04 0.02/0.01 0.00/0.00 |
| 17th Street Northwest | 429, -2136 | 453, -2137 | 24 | 2005 | not on the USGS maps of 1954-1983; not on the county's aerial photographs of 2000-2003 (a car park, then earthworks); on that of 2005 | 0.16/0.11 0.99/0.08 1.00/0.87 0.82/0.27 |
| 17th Street Northwest | 453, -2137 | 484, -2131 | 31 | 2005 | not on the USGS maps of 1954-1983; not on the county's aerial photographs of 2000-2003 (a car park, then earthworks); on that of 2005 | 0.18/0.00 1.00/0.00 1.00/0.74 1.00/0.36 |
| 17th Street Northwest | 487, -2148 | 430, -2148 | 57 | 2005 | not on the USGS maps of 1954-1983; not on the county's aerial photographs of 2000-2003 (a car park, then earthworks); on that of 2005 | 0.00/0.00 1.00/0.00 1.00/0.98 1.00/0.50 |
| 17th Street Northwest | 542, -2113 | 628, -2111 | 88 | 2005 | not on the USGS maps of 1954-1983; not on the county's aerial photographs of 2000-2003 (a car park, then earthworks); on that of 2005 | 0.16/0.12 0.09/0.07 0.12/0.08 0.12/0.09 |
| 17th Street Northwest | 621, -2123 | 567, -2123 | 55 | 2005 | not on the USGS maps of 1954-1983; not on the county's aerial photographs of 2000-2003 (a car park, then earthworks); on that of 2005 | 0.22/0.16 0.11/0.08 0.17/0.09 0.22/0.10 |
| 18th Street Northwest | -858, -1845 | -824, -1793 | 63 | 2005 | not on the USGS maps of 1954-1983; not on the county's aerial photographs of 2000-2003 (graded ground); on that of 2005 | 0.10/0.03 0.12/0.10 0.10/0.08 0.18/0.13 |
| 18th Street Northwest | -781, -2001 | -909, -1925 | 148 | 2005 | not on the USGS maps of 1954-1983; not on the county's aerial photographs of 2000-2003 (graded ground; its east end only in 2003); on that of 2005 | 0.84/0.16 0.91/0.76 0.96/0.74 0.99/0.26 |
| Atlantic Drive Northwest | -266, -1893 | -308, -1831 | 124 | 2005 | not on the USGS maps of 1954-1983; not on the county's aerial photographs of 2000-2003 (a vacant lot, then a building site); on that of 2005 | 0.13/0.08 0.10/0.08 0.13/0.08 0.20/0.10 |
| District Avenue Northwest | -141, -2128 | -141, -2069 | 59 | 2005 | not on the USGS maps of 1954-1983; not on the county's aerial photographs of 2000-2003 (the steel works' ground, then building works); on that of 2005 | 0.21/0.13 0.13/0.10 0.10/0.06 0.10/0.07 |
| Sixth Street Northwest | 497, -576 | 554, -576 | 57 | 2005 | not on the USGS maps of 1954-1983; not on the county's aerial photograph of 2000 (a car park; in shadow in 2003); on that of 2005 | 0.15/0.12 0.16/0.08 0.18/0.10 0.16/0.09 |
| Tower Street Northwest | -26, -2243 | 47, -2242 | 74 | 2006 | not on the USGS maps of 1954-1983; not on the county's aerial photographs of 2000-2005 (rubble, graded ground, in 2005 a bare deck in its shape); on that of 2006 | 0.41/0.13 1.00/0.02 1.00/0.35 0.99/0.26 |
| Tower Street Northwest | 47, -2249 | -36, -2250 | 83 | 2006 | not on the USGS maps of 1954-1983; not on the county's aerial photographs of 2000-2005 (rubble, graded ground, in 2005 a bare deck in its shape); on that of 2006 | 0.32/0.14 1.00/0.01 1.00/0.64 1.00/0.49 |
| Liberty Commons Drive Northwest | -1923, 1874 | -1930, 1827 | 62 | 2008 | not on the USGS maps of 1954-1983; not on the county's aerial photographs of 2000-2007 (graded ground, grass, earthworks, a road bed in 2007); on that of 2008 | 0.15/0.06 0.20/0.08 0.15/0.07 0.18/0.11 |
| Nerem Street Northwest | -742, 357 | -782, 356 | 40 | 2008 | not on the USGS maps of 1954-1983; not on the county's aerial photographs of 2000-2007 (grass and a building, graded ground, a building site); an entrance drive on that of 2008 | 0.13/0.10 0.10/0.08 0.17/0.14 0.11/0.10 |
| Auburn Pointe Drive Southeast | 1442, 2369 | 1675, 2371 | 233 | 2010 | not on the USGS maps of 1954-1983; not on the county's aerial photographs of 2000-2008 (housing blocks until 2006, then grass and graded ground); on that of 2010 | 0.11/0.06 0.05/0.03 0.05/0.04 0.05/0.04 |
| Ivan Allen Junior Boulevard | -440, 976 | -383, 970 | 57 | 2010 | not on the USGS maps of 1954-1983; not on the county's aerial photographs of 2000-2008 (warehouses, cleared in 2007-2008); on that of 2010 | 0.06/0.04 0.01/0.01 0.06/0.01 0.00/0.00 |
| (unclassified) | 1578, 2370 | 1578, 2282 | 88 | 2010 | not on the USGS maps of 1954-1983; not on the county's aerial photographs of 2000-2008 (a footpath, then demolition and graded ground); on that of 2010 | 0.11/0.08 0.12/0.08 0.11/0.07 0.06/0.05 |
| Hayden Drive Northwest | -1912, -96 | -1877, -96 | 35 | 2020 | not on the USGS maps of 1954-1983; not on the county's aerial photographs of 2000-2018 (a yard, trees, an open lot); on that of 2020 | 0.10/0.08 0.09/0.07 0.18/0.13 0.12/0.11 |
| (unclassified) | -1080, -2021 | -1030, -2058 | 63 | 2020 | not on the USGS maps of 1954-1983; not on the county's aerial photographs of 2000-2018 (bare ground, a building site in 2018); on that of 2020 | 0.09/0.07 0.13/0.08 0.08/0.02 0.16/0.09 |
| Interlock Avenue Northwest | -1437, -1375 | -1434, -1288 | 88 | 2021 | not on the USGS maps of 1954-1983; not on the county's aerial photographs of 2000-2020 (grass, a storage yard, a haul road in 2020); on that of 2021 | 0.12/0.10 0.08/0.06 0.13/0.08 0.15/0.10 |
| 15th Street Northeast | 403, -1762 | 473, -1761 | 70 | 2026 | not on the USGS maps of 1954-1983; not on the county's aerial photographs of 2000-2022 (a building until 2006, then bare ground, yards and a car park): on today's map only | 0.15/0.10 0.05/0.03 0.06/0.02 0.10/0.04 |
| 15th Street Northeast | 611, -1763 | 646, -1767 | 35 | 2026 | not on the USGS maps of 1954-1983; not on the county's aerial photographs of 2000-2017 (a car park, then a building site; in shadow 2018-2022): on today's map only | 0.18/0.10 0.23/0.13 0.18/0.13 0.21/0.17 |
| 14th Place Northeast | 1447, -1536 | 1447, -1665 | 130 | after 1983 | not on the USGS maps of 1954-1983 | 0.13/0.09 0.13/0.11 0.06/0.05 0.07/0.04 |
| Beeline Boulevard | -1493, -1348 | -1578, -1349 | 85 | after 1983 | not on the USGS maps of 1954-1983 | 0.11/0.07 0.12/0.08 0.12/0.09 0.14/0.08 |
| Electric Avenue | -951, 1832 | -926, 1857 | 35 | after 1983 | not on the USGS maps of 1954-1983 | 0.24/0.11 0.20/0.07 0.23/0.15 0.30/0.25 |
| Lindsay Place Northwest | -1924, 634 | -2010, 635 | 86 | after 1983 | not on the USGS maps of 1954-1983 | 0.12/0.08 0.13/0.09 0.19/0.08 0.16/0.11 |
| McGill Place Northeast | 1723, 845 | 1724, 896 | 63 | after 1983 | not on the USGS maps of 1954-1983 | 0.10/0.06 0.12/0.07 0.09/0.05 0.10/0.08 |
| Paschal Boulevard Northwest | -1773, 1645 | -1715, 1648 | 58 | after 1983 | not on the USGS maps of 1954-1983 | 0.16/0.12 0.09/0.05 0.15/0.09 0.12/0.10 |
| Vidalia Lane Northwest | -1317, -1261 | -1317, -1320 | 59 | after 1983 | not on the USGS maps of 1954-1983 | 0.19/0.12 0.19/0.13 0.13/0.09 0.16/0.12 |
