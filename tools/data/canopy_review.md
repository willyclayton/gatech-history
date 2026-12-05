# The canopy review: tall, thin "trees" from the 2018 survey

Made 5 December 2026 by looking at each crown on the county photograph of 2018 (`python3 -I tools/aerial_crop.py x-20 z-20 x+20 z+20 --res 0.2 --years 2018`).
Chosen: every crown in `gatech/data/canopy.json` of 24 m or more and at most 3.5 m round, and of 16-24 m and at most 2.5 m round. The method and what it found: guidebook 4.23 and `docs/mapping-findings.md`.
The "not a tree" rows are `NOT_TREES` in `gatech/js/data/canopy.js` (the renderer drops them).

Totals: 58 trees, 14 unclear (kept as trees), 88 not trees.

## Not trees

| x | z | height | radius | what the photograph shows |
|---|---|---|---|---|
| 1333.5 | 2495.5 | 25.0 | 3.0 | a footbridge |
| 1342.5 | 2495.5 | 26.0 | 3.0 | a footbridge |
| 1351.5 | 2495.5 | 27.0 | 3.0 | a footbridge |
| 109.5 | 102.5 | 28.0 | 3.0 | a stadium's lamp bank |
| -1720.5 | -1077.5 | 36.0 | 3.0 | a car park, no crown |
| -1719.5 | -1072.5 | 32.0 | 2.5 | a car park, no crown |
| -1719.5 | -1065.5 | 30.5 | 2.5 | a car park, no crown |
| -1715.5 | -1045.5 | 18.5 | 1.5 | a car park, no crown |
| -257.5 | 999.5 | 27.0 | 3.0 | a car park, no crown |
| 1201.5 | -1214.5 | 24.5 | 3.0 | a car park, no crown |
| -1936.5 | -225.5 | 35.0 | 3.0 | a mast or light pole (its shadow) |
| -1927.5 | -1500.5 | 28.0 | 3.0 | a mast or light pole (its shadow) |
| -1211.5 | 1258.5 | 17.0 | 2.5 | a mast or light pole (its shadow) |
| -1182.5 | -6.5 | 24.0 | 3.0 | a mast or light pole (its shadow) |
| -727.5 | 2367.5 | 16.0 | 2.5 | a mast or light pole (its shadow) |
| -186.5 | -1497.5 | 16.0 | 2.5 | a mast or light pole (its shadow) |
| 52.5 | -502.5 | 16.5 | 2.5 | a mast or light pole (its shadow) |
| 66.5 | -613.5 | 16.0 | 2.0 | a mast or light pole (its shadow) |
| 74.5 | -836.5 | 18.0 | 2.5 | a mast or light pole (its shadow) |
| 83.5 | -571.5 | 17.0 | 2.5 | a mast or light pole (its shadow) |
| 83.5 | -534.5 | 18.0 | 2.5 | a mast or light pole (its shadow) |
| 168.5 | -2210.5 | 29.5 | 3.0 | a mast or light pole (its shadow) |
| 248.5 | -1376.5 | 16.5 | 2.5 | a mast or light pole (its shadow) |
| 345.5 | -2233.5 | 29.5 | 3.0 | a mast or light pole (its shadow) |
| 551.5 | -1144.5 | 18.0 | 2.5 | a mast or light pole (its shadow) |
| 1314.5 | 1371.5 | 24.5 | 3.0 | a mast or light pole (its shadow) |
| 1411.5 | 1425.5 | 29.5 | 2.5 | a mast or light pole (its shadow) |
| 1437.5 | 1306.5 | 25.0 | 3.0 | a mast or light pole (its shadow) |
| 1552.5 | 1388.5 | 23.5 | 2.5 | a mast or light pole (its shadow) |
| 1679.5 | 1362.5 | 24.0 | 2.5 | a mast or light pole (its shadow) |
| 1679.5 | 1481.5 | 18.5 | 2.0 | construction plant |
| 126.5 | 1453.5 | 17.5 | 2.5 | a paved plaza |
| 127.5 | 1405.5 | 18.5 | 2.5 | a paved plaza |
| -352.5 | 687.5 | 29.5 | 3.0 | the railway |
| -240.5 | 1085.5 | 19.5 | 2.5 | the railway |
| 1679.5 | 2604.5 | 25.5 | 3.0 | the railway |
| -374.5 | 2151.5 | 38.5 | 3.0 | a road, no crown |
| -1691.5 | -1441.5 | 16.0 | 2.5 | plant on a roof |
| -1480.5 | -1346.5 | 19.0 | 2.5 | plant on a roof |
| 213.5 | -110.5 | 26.5 | 3.0 | plant on a roof |
| 490.5 | 1290.5 | 18.5 | 2.5 | plant on a roof |
| 527.5 | 2401.5 | 17.0 | 2.5 | plant on a roof |
| 624.5 | 1428.5 | 31.5 | 2.5 | plant on a roof |
| 764.5 | 2115.5 | 17.0 | 2.5 | plant on a roof |
| 1249.5 | 2267.5 | 16.5 | 2.0 | plant on a roof |
| 1252.5 | 2263.5 | 16.0 | 2.0 | plant on a roof |
| 1261.5 | 2264.5 | 19.0 | 2.5 | plant on a roof |
| 1265.5 | 2281.5 | 19.0 | 2.5 | plant on a roof |
| 1266.5 | 2288.5 | 17.5 | 2.5 | plant on a roof |
| 1270.5 | 2270.5 | 17.5 | 2.0 | plant on a roof |
| 1272.5 | 2293.5 | 24.0 | 3.0 | plant on a roof |
| 1275.5 | 2280.5 | 25.0 | 3.5 | plant on a roof |
| 1275.5 | 2288.5 | 25.0 | 3.0 | plant on a roof |
| 1278.5 | 2285.5 | 26.5 | 3.0 | plant on a roof |
| 1292.5 | 1507.5 | 25.0 | 3.0 | plant on a roof |
| 1293.5 | 1490.5 | 19.0 | 2.5 | plant on a roof |
| 1507.5 | 2564.5 | 29.5 | 3.0 | plant on a roof |
| 1610.5 | 639.5 | 21.0 | 2.5 | plant on a roof |
| 1611.5 | 628.5 | 18.0 | 2.5 | plant on a roof |
| 217.5 | -1509.5 | 24.0 | 3.5 | a billboard |
| -2099.5 | 2225.5 | 16.0 | 2.5 | a street beside a building, no crown |
| -1639.5 | 121.5 | 17.0 | 2.0 | a street beside a building, no crown |
| -1282.5 | -73.5 | 20.5 | 2.5 | a street beside a building, no crown |
| -1188.5 | -1518.5 | 17.0 | 2.0 | a street beside a building, no crown |
| -317.5 | 1611.5 | 25.5 | 3.5 | a street beside a building, no crown |
| 356.5 | 1364.5 | 24.0 | 2.5 | a street beside a building, no crown |
| 416.5 | 1292.5 | 31.0 | 2.5 | a street beside a building, no crown |
| 656.5 | 1448.5 | 33.0 | 2.5 | a street beside a building, no crown |
| 656.5 | 1470.5 | 26.5 | 3.0 | a street beside a building, no crown |
| 656.5 | 1480.5 | 27.5 | 3.0 | a street beside a building, no crown |
| 656.5 | 1501.5 | 16.0 | 2.0 | a street beside a building, no crown |
| 720.5 | 2095.5 | 16.5 | 2.5 | a street beside a building, no crown |
| 1405.5 | 1965.5 | 26.0 | 3.0 | a street beside a building, no crown |
| -375.5 | 1760.5 | 25.5 | 3.0 | a covered walk |
| -365.5 | 1761.5 | 26.0 | 3.0 | a covered walk |
| -346.5 | 1762.5 | 26.0 | 3.0 | a covered walk |
| -1594.5 | -1359.5 | 18.0 | 2.5 | a building's side |
| -1592.5 | -1356.5 | 18.0 | 2.5 | a building's side |
| 23.5 | 2100.5 | 16.0 | 2.0 | a building's side |
| 233.5 | 94.5 | 17.5 | 2.0 | a building's side |
| 383.5 | 1927.5 | 26.5 | 2.5 | a building's side |
| 1399.5 | 1963.5 | 27.5 | 3.0 | a building's side |
| 1610.5 | 649.5 | 17.5 | 2.5 | a building's side |
| 1610.5 | 659.5 | 17.5 | 2.5 | a building's side |
| -1675.5 | -1412.5 | 16.0 | 2.5 | bare ground, no crown |
| -1324.5 | -150.5 | 19.0 | 2.5 | bare ground, no crown |
| -396.5 | 2058.5 | 28.5 | 3.0 | bare ground, no crown |
| 1637.5 | 1924.5 | 21.0 | 2.5 | bare ground, no crown |

## Unclear (kept)

In a building's shadow, or a crown beside the mark that may or may not be it. Look again on another year's photograph (2017 lies about 2 m west).

| x | z | height | radius |
|---|---|---|---|
| -1839.5 | 2591.5 | 24.0 | 3.0 |
| -1179.5 | -2299.5 | 18.5 | 2.5 |
| -1176.5 | -2299.5 | 18.5 | 2.5 |
| -1164.5 | -2299.5 | 18.5 | 2.5 |
| -1152.5 | -2299.5 | 18.0 | 2.5 |
| -998.5 | 933.5 | 25.0 | 3.0 |
| -267.5 | 1668.5 | 24.5 | 3.0 |
| -18.5 | -1114.5 | 24.5 | 3.5 |
| 94.5 | -1899.5 | 26.0 | 3.0 |
| 98.5 | -1899.5 | 25.5 | 3.0 |
| 482.5 | 1285.5 | 35.5 | 3.0 |
| 661.5 | -1723.5 | 28.0 | 3.0 |
| 1516.5 | 1506.5 | 24.5 | 2.5 |
| 1626.5 | -317.5 | 16.5 | 2.5 |

## Trees (kept)

| x | z | height | radius |
|---|---|---|---|
| -1987.5 | 1299.5 | 26.0 | 3.5 |
| -1972.5 | 1613.5 | 25.5 | 3.5 |
| -1908.5 | 953.5 | 24.0 | 3.5 |
| -1889.5 | 447.5 | 25.5 | 3.5 |
| -1884.5 | 824.5 | 24.0 | 3.0 |
| -1849.5 | 2596.5 | 17.0 | 2.5 |
| -1839.5 | 2595.5 | 24.0 | 3.0 |
| -1819.5 | 919.5 | 25.0 | 3.0 |
| -1815.5 | 319.5 | 16.5 | 2.5 |
| -1765.5 | 181.5 | 24.5 | 3.5 |
| -1721.5 | 153.5 | 18.0 | 2.5 |
| -1654.5 | 325.5 | 24.0 | 3.5 |
| -1587.5 | 897.5 | 27.5 | 3.0 |
| -1584.5 | 1539.5 | 24.0 | 3.5 |
| -1500.5 | 1687.5 | 25.5 | 3.0 |
| -1489.5 | 1395.5 | 16.5 | 2.5 |
| -1414.5 | 1299.5 | 24.5 | 3.0 |
| -1404.5 | -2283.5 | 24.5 | 3.5 |
| -1118.5 | 1647.5 | 24.0 | 3.5 |
| -335.5 | -1237.5 | 24.5 | 3.0 |
| -328.5 | -1400.5 | 25.0 | 3.0 |
| -317.5 | -1728.5 | 25.5 | 3.0 |
| -304.5 | -1045.5 | 24.5 | 3.5 |
| -233.5 | -1715.5 | 16.5 | 2.5 |
| -139.5 | -1822.5 | 26.0 | 3.0 |
| -139.5 | -1819.5 | 26.0 | 3.0 |
| -138.5 | -1804.5 | 26.0 | 3.5 |
| -81.5 | 2674.5 | 16.0 | 2.0 |
| -60.5 | -1794.5 | 24.5 | 3.0 |
| -59.5 | -1760.5 | 32.5 | 3.0 |
| -14.5 | -1707.5 | 24.5 | 3.0 |
| 177.5 | -294.5 | 18.5 | 2.0 |
| 1263.5 | -189.5 | 24.5 | 3.0 |
| 1291.5 | -123.5 | 24.5 | 3.0 |
| 1326.5 | -387.5 | 24.0 | 3.0 |
| 1341.5 | -493.5 | 17.5 | 2.0 |
| 1372.5 | -1082.5 | 16.5 | 2.5 |
| 1373.5 | -1675.5 | 27.5 | 3.0 |
| 1434.5 | -919.5 | 24.5 | 3.5 |
| 1511.5 | -787.5 | 17.0 | 2.5 |
| 1591.5 | -1926.5 | 30.5 | 3.5 |
| 1612.5 | -2222.5 | 24.5 | 3.0 |
| 1616.5 | -2299.5 | 26.0 | 3.0 |
| 1618.5 | -552.5 | 18.0 | 2.5 |
| 1623.5 | -1839.5 | 24.5 | 3.5 |
| 1627.5 | -1848.5 | 19.0 | 2.5 |
| 1647.5 | -360.5 | 25.5 | 3.0 |
| 1661.5 | -235.5 | 16.5 | 2.0 |
| 1664.5 | -71.5 | 16.0 | 2.5 |
| 1735.5 | -442.5 | 24.0 | 3.0 |
| 1756.5 | -449.5 | 24.5 | 3.0 |
| 1764.5 | -439.5 | 24.5 | 3.5 |
| 1770.5 | -834.5 | 24.5 | 3.5 |
| 1777.5 | -834.5 | 24.0 | 3.0 |
| 1785.5 | -28.5 | 18.0 | 2.0 |
| 1789.5 | 23.5 | 27.0 | 3.5 |
| 1799.5 | 14.5 | 29.0 | 3.0 |
| 1799.5 | 21.5 | 27.5 | 3.0 |

## Not reviewed

Crowns of 16-24 m and 3 m round or more (a few hundred; most are trees) and everything under 16 m. The light towers the model draws itself are handled by distance (trees.js), not by this list.
