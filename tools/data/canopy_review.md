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

## Second review: the lone crowns of 16–24 m, 3 m round or more (5 December 2026)

Chosen: every crown the high quality draws (the 26,000 biggest) of 16–24 m and at least 3 m round
with three or fewer crowns in the 3×3 cells of 25 m round it (`around()` in `trees.js`): 107 of
8,501 such crowns (the rest stand among other trees). Each looked at on the photograph of 2018,
40 m round it at 0.2 m, the doubtful ones again at twice the size. Guidebook 4.23.3.

Totals: 82 trees, 4 unclear (kept), 2 at Russ Chandler's light towers (already dropped), 19 not
trees (added to `NOT_TREES`).

### Not trees

| x | z | height | radius | what the photograph shows |
|---|---|---|---|---|
| -1206.5 | -758.5 | 17.5 | 3.5 | a billboard |
| 592.5 | 1596.5 | 19.0 | 4.5 | a building's side |
| 596.5 | 1599.5 | 18.5 | 4.5 | a building's side |
| 1102.5 | -233.5 | 18.5 | 4 | a building's side |
| 69.5 | 1943.5 | 16.0 | 5 | a covered walk |
| 1073.5 | 521.5 | 21.0 | 3 | a lamp bank on its pole |
| 1263.5 | 2665.5 | 17.0 | 3 | a lamp bank on its pole |
| 1264.5 | 2721.5 | 18.5 | 3 | a lamp bank on its pole |
| 9.5 | 2041.5 | 19.5 | 4 | a mast or light pole (its shadow) |
| 417.5 | -1809.5 | 20.5 | 3.5 | a mast or light pole (its shadow) |
| -1195.5 | -1451.5 | 16.0 | 3 | a sign on a pole (its shadow) |
| -351.5 | -2233.5 | 17.5 | 3.5 | a street beside a building, no crown |
| -345.5 | -2242.5 | 19.0 | 4 | a street beside a building, no crown |
| 458.5 | 171.5 | 21.5 | 4.5 | a street, no crown |
| 460.5 | 209.5 | 17.5 | 3 | a street, no crown |
| -321.5 | 253.5 | 16.0 | 3 | plant on a roof |
| -308.5 | 321.5 | 16.0 | 3 | plant on a roof |
| -295.5 | 324.5 | 21.5 | 3 | plant on a roof |
| 1102.5 | -229.5 | 16.0 | 3 | plant on a roof |

### At a light tower the model draws

| x | z | height | radius | |
|---|---|---|---|---|
| 30.5 | -626.5 | 23.5 | 3 | Russ Chandler's light tower (already dropped by trees.js) |
| -15.5 | -602.5 | 19.0 | 3 | Russ Chandler's light tower (already dropped by trees.js) |

### Unclear (kept)

| x | z | height | radius | why |
|---|---|---|---|---|
| -1672.5 | -1406.5 | 19.5 | 3.5 | in a tall building's shadow |
| 470.5 | 2053.5 | 16.5 | 4 | in a building's shadow |
| 1196.5 | 2433.5 | 17.5 | 5 | a verge by the freeway, bare |
| 1235.5 | 1565.5 | 17.0 | 9 | in a building's shadow |

### Trees (kept)

| x | z | height | radius |
|---|---|---|---|
| -1236.5 | -1528.5 | 16.5 | 7 |
| -1203.5 | -1965.5 | 22.5 | 11 |
| -1054.5 | -839.5 | 17.5 | 8 |
| -960.5 | 1429.5 | 17.0 | 5 |
| -952.5 | 552.5 | 19.0 | 5 |
| 1100.5 | 371.5 | 16.0 | 4 |
| 1102.5 | 562.5 | 17.0 | 7 |
| -2099.5 | -296.5 | 16.0 | 4.5 |
| -2096.5 | 2557.5 | 18.0 | 7.5 |
| -2077.5 | -300.5 | 18.0 | 10.5 |
| -1898.5 | -33.5 | 16.0 | 5 |
| -1897.5 | -1754.5 | 19.0 | 10 |
| -1472.5 | 2799.5 | 18.5 | 8 |
| -1003.5 | 1385.5 | 18.5 | 7 |
| 621.5 | 301.5 | 18.0 | 8 |
| 651.5 | 300.5 | 17.5 | 6 |
| 857.5 | 2221.5 | 16.5 | 3.5 |
| 1133.5 | 2460.5 | 16.0 | 4.5 |
| -1996.5 | 1149.5 | 21.0 | 7 |
| -1986.5 | -2220.5 | 16.5 | 5.5 |
| -1975.5 | -2225.5 | 17.5 | 6.5 |
| -1923.5 | 152.5 | 16.0 | 4 |
| -1894.5 | -83.5 | 22.5 | 7.5 |
| -1888.5 | -86.5 | 21.0 | 9 |
| -1713.5 | -799.5 | 18.5 | 4 |
| -1673.5 | 2738.5 | 18.0 | 4 |
| -1625.5 | -332.5 | 20.0 | 8.5 |
| -1601.5 | -1743.5 | 18.5 | 11 |
| -1545.5 | 575.5 | 19.0 | 7.5 |
| -1502.5 | 2667.5 | 16.0 | 7 |
| -1501.5 | 2687.5 | 18.5 | 8.5 |
| -1368.5 | -210.5 | 18.5 | 10.5 |
| -1317.5 | -1296.5 | 22.0 | 5 |
| -1315.5 | -1308.5 | 20.0 | 3 |
| -1310.5 | 2113.5 | 20.0 | 9.5 |
| -1265.5 | -1388.5 | 19.0 | 6 |
| -1089.5 | -119.5 | 16.0 | 4.5 |
| -1047.5 | -238.5 | 16.5 | 6 |
| -994.5 | 1855.5 | 23.0 | 4 |
| -827.5 | -2150.5 | 21.0 | 6 |
| -821.5 | -2134.5 | 22.0 | 10.5 |
| -817.5 | -2128.5 | 22.5 | 4 |
| -651.5 | 2495.5 | 17.5 | 6 |
| -645.5 | -1825.5 | 16.5 | 3.5 |
| -466.5 | -840.5 | 17.0 | 7 |
| -288.5 | 1335.5 | 16.0 | 4 |
| 48.5 | 421.5 | 16.5 | 4 |
| 217.5 | 2070.5 | 21.0 | 11 |
| 223.5 | 2081.5 | 20.5 | 11 |
| 226.5 | 2528.5 | 17.0 | 4 |
| 446.5 | -1123.5 | 20.5 | 8 |
| 467.5 | 2057.5 | 16.5 | 4 |
| 512.5 | 718.5 | 19.5 | 11 |
| 523.5 | 711.5 | 18.5 | 10 |
| 638.5 | 300.5 | 19.0 | 5.5 |
| 657.5 | 2611.5 | 20.0 | 7.5 |
| 701.5 | -1170.5 | 18.0 | 7 |
| 706.5 | -1169.5 | 16.5 | 7.5 |
| 743.5 | 1880.5 | 18.5 | 8.5 |
| 908.5 | 2799.5 | 18.0 | 3.5 |
| 919.5 | 2793.5 | 19.5 | 5 |
| 920.5 | 2799.5 | 21.0 | 4.5 |
| 982.5 | 733.5 | 17.5 | 6 |
| 1024.5 | 645.5 | 16.5 | 4.5 |
| 1033.5 | 2576.5 | 17.5 | 3.5 |
| 1079.5 | -308.5 | 17.5 | 3 |
| 1080.5 | -312.5 | 16.5 | 3 |
| 1111.5 | 2511.5 | 16.0 | 8 |
| 1116.5 | 2509.5 | 20.0 | 4 |
| 1146.5 | 2116.5 | 21.0 | 5 |
| 1148.5 | 1361.5 | 16.0 | 4 |
| 1171.5 | -328.5 | 19.0 | 7.5 |
| 1283.5 | -1067.5 | 19.0 | 11 |
| 1288.5 | 850.5 | 17.5 | 11 |
| 1291.5 | -1067.5 | 16.0 | 4.5 |
| 1291.5 | 865.5 | 18.0 | 10.5 |
| 1539.5 | 2499.5 | 19.5 | 11 |
| 1568.5 | 1770.5 | 21.5 | 10 |
| 1746.5 | 2337.5 | 18.5 | 5 |
| 1769.5 | 50.5 | 16.5 | 7 |
| 1777.5 | 707.5 | 17.0 | 7 |
| 1781.5 | 1915.5 | 23.5 | 10 |

### Not reviewed

The 8,394 other crowns of 16–24 m and 3 m round or more, with four or more crowns round them. One
in six of the lone ones was not a tree, and those were mostly at the edges of the map's built-up
parts; a crown among others is far more likely a tree. The next 113 (four crowns round them) would
be the next sheet.
