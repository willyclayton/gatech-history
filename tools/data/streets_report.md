# Streets by the USGS maps

Made by `tools/gen_streets.py`: which of the registered editions (1954, 1968, 1973, 1983) first draws each stretch of
today's streets. Only stretches the earlier editions plainly do not draw are dated; the rest is left as it was.

1543 streets read (206.9 km).

| Reading | km |
|---|---|
| drawn on the map of 1954 (no change) | 145.5 |
| first drawn on the revision of 1968 | 0.00 |
| first drawn on the revision of 1973 | 0.00 |
| first drawn on the revision of 1983 | 0.21 |
| on none of them (shown from the first dated building beside it after 1983) | 4.19 |
| unclear, or a single short stretch (no claim) | 57.0 |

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
(ten of them looked at on the sheets, all right).

| Street | from (x, z) | to (x, z) | m | shown from | evidence | scores 1954 1968 1973 1983 |
|---|---|---|---|---|---|---|
| 17th Street Northwest | 46, -2063 | -22, -2066 | 68 | not dated | candidate 1968, left out: purple hachures of a cutting on the revision of 1968, not a road | 0.00/0.00 1.00/0.83 1.00/0.83 1.00/0.83 |
| Ellis Street Northeast | 1420, 1524 | 1473, 1496 | 60 | not dated | candidate 1968, left out: a ramp of the freeway interchange on the revision of 1968; the street itself is not told apart | 0.17/0.12 1.00/0.83 1.00/0.83 1.00/0.45 |
| Baker Highland Conn Northeast | 1383, 1202 | 1417, 1225 | 41 | not dated | candidate 1973, left out: the freeway beside it on the revision of 1973, 20 m off | 0.15/0.13 0.06/0.02 0.70/0.59 0.88/0.73 |
| 17th Street Northwest | 279, -2103 | 189, -2074 | 94 | not dated | candidate 1983, left out: a purple ground pattern on the revision of 1983, not a road | 0.14/0.10 0.15/0.11 0.12/0.07 0.76/0.64 |
| McAfee Street Northwest | 19, 658 | 19, 598 | 61 | 1983 | not on the USGS maps of 1954, 1968, 1973; on the revision of 1983 (a purple double line on it on the revision of 1983) | 0.10/0.07 0.04/0.01 0.11/0.05 0.84/0.70 |
| Ted Turner Drive Northwest | 566, 747 | 589, 695 | 57 | 1983 | not on the USGS maps of 1954, 1968, 1973; on the revision of 1983 (a purple double line on it on the revision of 1983) | 0.12/0.07 0.05/0.00 0.06/0.02 0.87/0.59 |
| West Marietta Street Northwest | -1820, -827 | -1876, -849 | 61 | 1983 | not on the USGS maps of 1954, 1968, 1973; on the revision of 1983 (a purple road on it on the revision of 1983) | 0.19/0.16 0.11/0.09 0.16/0.11 1.00/0.83 |
| (residential) | -1997, 1814 | -1974, 1787 | 36 | 1983 | not on the USGS maps of 1954, 1968, 1973; on the revision of 1983 (a purple road on it on the revision of 1983) | 0.20/0.15 0.21/0.15 0.21/0.17 0.62/0.52 |
| (tertiary_link) | 603, 556 | 650, 549 | 52 | not dated | candidate 1983, left out: the purple double line of the revision of 1983 ends short of it | 0.09/0.04 0.08/0.01 0.09/0.02 0.93/0.77 |
| 14th Place Northeast | 1447, -1536 | 1447, -1665 | 130 | after 1983 | not on the USGS maps of 1954-1983 | 0.13/0.09 0.13/0.11 0.06/0.05 0.07/0.04 |
| 15th Street Northeast | 403, -1762 | 473, -1761 | 70 | after 1983 | not on the USGS maps of 1954-1983 | 0.15/0.10 0.05/0.03 0.06/0.02 0.10/0.04 |
| 15th Street Northeast | 611, -1763 | 646, -1767 | 35 | after 1983 | not on the USGS maps of 1954-1983 | 0.18/0.10 0.23/0.13 0.18/0.13 0.21/0.17 |
| 16th Street Northwest | -620, -1788 | -737, -1788 | 117 | after 1983 | not on the USGS maps of 1954-1983 | 0.15/0.10 0.13/0.10 0.10/0.08 0.19/0.11 |
| 16th Street Northwest | -534, -1797 | -591, -1788 | 59 | after 1983 | not on the USGS maps of 1954-1983 | 0.11/0.07 0.14/0.08 0.15/0.09 0.13/0.09 |
| 16th Street Northwest | -487, -1823 | -534, -1797 | 54 | after 1983 | not on the USGS maps of 1954-1983 | 0.06/0.04 0.10/0.08 0.03/0.01 0.10/0.07 |
| 16th Street Northwest | 691, -1923 | 646, -1916 | 45 | after 1983 | not on the USGS maps of 1954-1983 | 0.21/0.17 0.16/0.12 0.17/0.14 0.17/0.15 |
| 17th Street Northwest | -793, -1897 | -847, -1917 | 58 | after 1983 | not on the USGS maps of 1954-1983 | 0.24/0.17 0.27/0.23 0.28/0.23 0.25/0.21 |
| 17th Street Northwest | -178, -2069 | -236, -2070 | 58 | after 1983 | not on the USGS maps of 1954-1983 | 0.10/0.03 0.19/0.11 0.13/0.11 0.11/0.05 |
| 17th Street Northwest | -92, -2050 | -33, -2050 | 59 | after 1983 | not on the USGS maps of 1954-1983 | 0.05/0.00 0.06/0.00 0.06/0.04 0.04/0.00 |
| 17th Street Northwest | -33, -2066 | -91, -2068 | 58 | after 1983 | not on the USGS maps of 1954-1983 | 0.05/0.03 0.05/0.04 0.02/0.01 0.00/0.00 |
| 17th Street Northwest | 542, -2113 | 628, -2111 | 88 | after 1983 | not on the USGS maps of 1954-1983 | 0.16/0.12 0.09/0.07 0.12/0.08 0.12/0.09 |
| 17th Street Northwest | 621, -2123 | 567, -2123 | 55 | after 1983 | not on the USGS maps of 1954-1983 | 0.22/0.16 0.11/0.08 0.17/0.09 0.22/0.10 |
| 18th Street Northwest | -858, -1845 | -824, -1793 | 63 | after 1983 | not on the USGS maps of 1954-1983 | 0.10/0.03 0.12/0.10 0.10/0.08 0.18/0.13 |
| Armstead Place Northwest | 690, -360 | 579, -361 | 111 | after 1983 | not on the USGS maps of 1954-1983 | 0.09/0.07 0.06/0.05 0.09/0.05 0.07/0.05 |
| Atlantic Drive Northwest | -266, -1893 | -308, -1831 | 124 | after 1983 | not on the USGS maps of 1954-1983 | 0.13/0.08 0.10/0.08 0.13/0.08 0.20/0.10 |
| Auburn Pointe Drive Southeast | 1442, 2369 | 1675, 2371 | 233 | after 1983 | not on the USGS maps of 1954-1983 | 0.11/0.06 0.05/0.03 0.05/0.04 0.05/0.04 |
| Beeline Boulevard | -1493, -1348 | -1578, -1349 | 85 | after 1983 | not on the USGS maps of 1954-1983 | 0.11/0.07 0.12/0.08 0.12/0.09 0.14/0.08 |
| Biltmore Place Northwest | 637, -548 | 581, -549 | 55 | after 1983 | not on the USGS maps of 1954-1983 | 0.22/0.12 0.07/0.06 0.19/0.05 0.21/0.10 |
| City Line Avenue Northeast | 1488, 232 | 1539, 278 | 74 | after 1983 | not on the USGS maps of 1954-1983 | 0.14/0.09 0.09/0.06 0.13/0.06 0.12/0.08 |
| City Line Avenue Northeast | 1539, 278 | 1565, 276 | 26 | after 1983 | not on the USGS maps of 1954-1983 | 0.14/0.08 0.07/0.05 0.24/0.10 0.29/0.15 |
| City View Court Northeast | 1528, 209 | 1527, 154 | 55 | after 1983 | not on the USGS maps of 1954-1983 | 0.14/0.09 0.16/0.10 0.10/0.07 0.09/0.07 |
| District Avenue Northwest | -141, -2128 | -141, -2069 | 59 | after 1983 | not on the USGS maps of 1954-1983 | 0.21/0.13 0.13/0.10 0.10/0.06 0.10/0.07 |
| Electric Avenue | -951, 1832 | -926, 1857 | 35 | after 1983 | not on the USGS maps of 1954-1983 | 0.24/0.11 0.20/0.07 0.23/0.15 0.30/0.25 |
| Electric Avenue | -874, 1967 | -820, 1967 | 59 | after 1983 | not on the USGS maps of 1954-1983 | 0.12/0.09 0.10/0.07 0.13/0.09 0.07/0.04 |
| Finch Trail Northeast | 1444, 418 | 1525, 342 | 155 | after 1983 | not on the USGS maps of 1954-1983 | 0.17/0.09 0.06/0.04 0.09/0.05 0.10/0.05 |
| Hayden Drive Northwest | -1912, -96 | -1877, -96 | 35 | after 1983 | not on the USGS maps of 1954-1983 | 0.10/0.08 0.09/0.07 0.18/0.13 0.12/0.11 |
| Holly Downs Court Northwest | -163, -1437 | -162, -1350 | 88 | after 1983 | not on the USGS maps of 1954-1983 | 0.15/0.10 0.06/0.05 0.07/0.05 0.16/0.08 |
| Holly Downs Court Northwest | -118, -1438 | -163, -1437 | 45 | after 1983 | not on the USGS maps of 1954-1983 | 0.14/0.10 0.19/0.14 0.11/0.10 0.24/0.19 |
| Interlock Avenue Northwest | -1437, -1375 | -1434, -1288 | 88 | after 1983 | not on the USGS maps of 1954-1983 | 0.12/0.10 0.08/0.06 0.13/0.08 0.15/0.10 |
| Ivan Allen Junior Boulevard | -440, 976 | -383, 970 | 57 | after 1983 | not on the USGS maps of 1954-1983 | 0.06/0.04 0.01/0.01 0.06/0.01 0.00/0.00 |
| John Street Northwest | -251, 713 | -280, 713 | 30 | after 1983 | not on the USGS maps of 1954-1983 | 0.19/0.15 0.21/0.16 0.21/0.16 0.21/0.16 |
| Liberty Commons Drive Northwest | -1923, 1874 | -1930, 1827 | 62 | after 1983 | not on the USGS maps of 1954-1983 | 0.15/0.06 0.20/0.08 0.15/0.07 0.18/0.11 |
| Linden Avenue Northwest | 678, 316 | 607, 326 | 72 | after 1983 | not on the USGS maps of 1954-1983 | 0.16/0.13 0.12/0.09 0.15/0.12 0.16/0.13 |
| Lindsay Place Northwest | -1924, 634 | -2010, 635 | 86 | after 1983 | not on the USGS maps of 1954-1983 | 0.12/0.08 0.13/0.09 0.19/0.08 0.16/0.11 |
| Magnolia Street Northwest | -1853, 1613 | -1905, 1610 | 52 | after 1983 | not on the USGS maps of 1954-1983 | 0.12/0.02 0.04/0.04 0.12/0.07 0.07/0.02 |
| Magnolia Way Northwest | -1720, 1496 | -1725, 1613 | 118 | after 1983 | not on the USGS maps of 1954-1983 | 0.10/0.07 0.05/0.03 0.07/0.05 0.06/0.04 |
| McGill Place Northeast | 1723, 845 | 1724, 896 | 63 | after 1983 | not on the USGS maps of 1954-1983 | 0.10/0.06 0.12/0.07 0.09/0.05 0.10/0.08 |
| Nerem Street Northwest | -742, 357 | -782, 356 | 40 | after 1983 | not on the USGS maps of 1954-1983 | 0.13/0.10 0.10/0.08 0.17/0.14 0.11/0.10 |
| Northyards Boulevard Northwest | -651, 430 | -748, 430 | 97 | after 1983 | not on the USGS maps of 1954-1983 | 0.21/0.14 0.18/0.11 0.17/0.13 0.21/0.16 |
| Paschal Boulevard Northwest | -1773, 1645 | -1715, 1648 | 58 | after 1983 | not on the USGS maps of 1954-1983 | 0.16/0.12 0.09/0.05 0.15/0.09 0.12/0.10 |
| Paschal Boulevard Northwest | -1771, 1613 | -1790, 1736 | 129 | after 1983 | not on the USGS maps of 1954-1983 | 0.12/0.10 0.15/0.10 0.11/0.08 0.12/0.07 |
| Paschal Boulevard Northwest | -1751, 1738 | -1809, 1736 | 58 | after 1983 | not on the USGS maps of 1954-1983 | 0.08/0.06 0.14/0.04 0.10/0.04 0.16/0.07 |
| Peachtree Place Northeast | 988, -904 | 1129, -891 | 142 | after 1983 | not on the USGS maps of 1954-1983 | 0.19/0.14 0.15/0.11 0.18/0.10 0.19/0.12 |
| Postell Street Northwest | -816, 1745 | -815, 1616 | 129 | after 1983 | not on the USGS maps of 1954-1983 | 0.19/0.15 0.14/0.09 0.14/0.12 0.17/0.13 |
| Renaissance Way Northeast | 1507, 648 | 1478, 753 | 119 | after 1983 | not on the USGS maps of 1954-1983 | 0.20/0.13 0.14/0.12 0.09/0.04 0.15/0.10 |
| Sixth Street Northwest | 497, -576 | 554, -576 | 57 | after 1983 | not on the USGS maps of 1954-1983 | 0.15/0.12 0.16/0.08 0.18/0.10 0.16/0.09 |
| Tuscany Court | 1128, -852 | 1171, -852 | 43 | after 1983 | not on the USGS maps of 1954-1983 | 0.21/0.15 0.18/0.14 0.15/0.13 0.21/0.14 |
| Tuscany Court | 1171, -852 | 1205, -850 | 34 | after 1983 | not on the USGS maps of 1954-1983 | 0.25/0.15 0.10/0.08 0.10/0.08 0.14/0.12 |
| Vidalia Lane Northwest | -1317, -1261 | -1317, -1320 | 59 | after 1983 | not on the USGS maps of 1954-1983 | 0.19/0.12 0.19/0.13 0.13/0.09 0.16/0.12 |
| Williams Street Northeast | 744, 1818 | 801, 1818 | 56 | after 1983 | not on the USGS maps of 1954-1983 | 0.18/0.15 0.16/0.12 0.20/0.13 0.21/0.14 |
| Williams Street Northwest | 416, -406 | 405, -470 | 65 | after 1983 | not on the USGS maps of 1954-1983 | 0.23/0.16 0.20/0.16 0.20/0.15 0.24/0.15 |
| (unclassified) | -1080, -2021 | -1030, -2058 | 63 | after 1983 | not on the USGS maps of 1954-1983 | 0.09/0.07 0.13/0.08 0.08/0.02 0.16/0.09 |
| (residential) | 1171, -474 | 1162, -374 | 100 | after 1983 | not on the USGS maps of 1954-1983 | 0.18/0.10 0.09/0.06 0.12/0.08 0.13/0.07 |
| (unclassified) | 1578, 2370 | 1578, 2282 | 88 | after 1983 | not on the USGS maps of 1954-1983 | 0.11/0.08 0.12/0.08 0.11/0.07 0.06/0.05 |
| (residential) | 1766, 220 | 1767, 254 | 35 | after 1983 | not on the USGS maps of 1954-1983 | 0.14/0.12 0.16/0.06 0.14/0.08 0.21/0.11 |
