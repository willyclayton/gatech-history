// The survey's "trees" that are not trees.
//
// The 2018 lidar survey classes as high vegetation (class 5) anything tall that is not a
// building's roof: light masts, a stadium's lamp banks, plant on roofs, a building's side, a
// footbridge's rails, a billboard, and returns off cars and the street. tools/gen_lidar.py's
// trees() keeps a crown of over 20 m only if it is at least 2.5 m round, which is not enough:
// a high-mast light or a rooftop unit reads as a pine.
//
// Every crown of the canopy (data/canopy.json) of 24 m or more and at most 3.5 m round, and of
// 16-24 m and at most 2.5 m round (160 in all), was looked at on the county's photograph of
// 2018 (the survey's year; tools/aerial_crop.py, 40 m round it at 0.2 m): 58 are trees, 14
// cannot be told (left as trees), and these 88 are not (guidebook 4.23; the list with
// the trees and the unclear ones is tools/data/canopy_review.md).
// trees.js drops the crown at each of these (within half a metre), and any crown within 4 m of
// a light tower the model draws itself (history.js BALLPARKS lights).
//
// A second review (5 December 2026) looked at the 107 lone crowns of 16-24 m and 3 m round or
// more: 19 more are not trees (at the end of the list; guidebook 4.23.3).
//
// [x, z, what it is on the photograph]  (the crown's height in the survey after it)
export const NOT_TREES = [
  [1333.5, 2495.5, 'bridge'],  // 25.0 m
  [1342.5, 2495.5, 'bridge'],  // 26.0 m
  [1351.5, 2495.5, 'bridge'],  // 27.0 m
  [109.5, 102.5, 'lamps'],  // 28.0 m
  [-1720.5, -1077.5, 'lot'],  // 36.0 m
  [-1719.5, -1072.5, 'lot'],  // 32.0 m
  [-1719.5, -1065.5, 'lot'],  // 30.5 m
  [-1715.5, -1045.5, 'lot'],  // 18.5 m
  [-257.5, 999.5, 'lot'],  // 27.0 m
  [1201.5, -1214.5, 'lot'],  // 24.5 m
  [-1936.5, -225.5, 'mast'],  // 35.0 m
  [-1927.5, -1500.5, 'mast'],  // 28.0 m
  [-1211.5, 1258.5, 'mast'],  // 17.0 m
  [-1182.5, -6.5, 'mast'],  // 24.0 m
  [-727.5, 2367.5, 'mast'],  // 16.0 m
  [-186.5, -1497.5, 'mast'],  // 16.0 m
  [52.5, -502.5, 'mast'],  // 16.5 m
  [66.5, -613.5, 'mast'],  // 16.0 m
  [74.5, -836.5, 'mast'],  // 18.0 m
  [83.5, -571.5, 'mast'],  // 17.0 m
  [83.5, -534.5, 'mast'],  // 18.0 m
  [168.5, -2210.5, 'mast'],  // 29.5 m
  [248.5, -1376.5, 'mast'],  // 16.5 m
  [345.5, -2233.5, 'mast'],  // 29.5 m
  [551.5, -1144.5, 'mast'],  // 18.0 m
  [1314.5, 1371.5, 'mast'],  // 24.5 m
  [1411.5, 1425.5, 'mast'],  // 29.5 m
  [1437.5, 1306.5, 'mast'],  // 25.0 m
  [1552.5, 1388.5, 'mast'],  // 23.5 m
  [1679.5, 1362.5, 'mast'],  // 24.0 m
  [1679.5, 1481.5, 'plant'],  // 18.5 m
  [126.5, 1453.5, 'plaza'],  // 17.5 m
  [127.5, 1405.5, 'plaza'],  // 18.5 m
  [-352.5, 687.5, 'rail'],  // 29.5 m
  [-240.5, 1085.5, 'rail'],  // 19.5 m
  [1679.5, 2604.5, 'rail'],  // 25.5 m
  [-374.5, 2151.5, 'road'],  // 38.5 m
  [-1691.5, -1441.5, 'roof'],  // 16.0 m
  [-1480.5, -1346.5, 'roof'],  // 19.0 m
  [213.5, -110.5, 'roof'],  // 26.5 m
  [490.5, 1290.5, 'roof'],  // 18.5 m
  [527.5, 2401.5, 'roof'],  // 17.0 m
  [624.5, 1428.5, 'roof'],  // 31.5 m
  [764.5, 2115.5, 'roof'],  // 17.0 m
  [1249.5, 2267.5, 'roof'],  // 16.5 m
  [1252.5, 2263.5, 'roof'],  // 16.0 m
  [1261.5, 2264.5, 'roof'],  // 19.0 m
  [1265.5, 2281.5, 'roof'],  // 19.0 m
  [1266.5, 2288.5, 'roof'],  // 17.5 m
  [1270.5, 2270.5, 'roof'],  // 17.5 m
  [1272.5, 2293.5, 'roof'],  // 24.0 m
  [1275.5, 2280.5, 'roof'],  // 25.0 m
  [1275.5, 2288.5, 'roof'],  // 25.0 m
  [1278.5, 2285.5, 'roof'],  // 26.5 m
  [1292.5, 1507.5, 'roof'],  // 25.0 m
  [1293.5, 1490.5, 'roof'],  // 19.0 m
  [1507.5, 2564.5, 'roof'],  // 29.5 m
  [1610.5, 639.5, 'roof'],  // 21.0 m
  [1611.5, 628.5, 'roof'],  // 18.0 m
  [217.5, -1509.5, 'sign'],  // 24.0 m
  [-2099.5, 2225.5, 'street'],  // 16.0 m
  [-1639.5, 121.5, 'street'],  // 17.0 m
  [-1282.5, -73.5, 'street'],  // 20.5 m
  [-1188.5, -1518.5, 'street'],  // 17.0 m
  [-317.5, 1611.5, 'street'],  // 25.5 m
  [356.5, 1364.5, 'street'],  // 24.0 m
  [416.5, 1292.5, 'street'],  // 31.0 m
  [656.5, 1448.5, 'street'],  // 33.0 m
  [656.5, 1470.5, 'street'],  // 26.5 m
  [656.5, 1480.5, 'street'],  // 27.5 m
  [656.5, 1501.5, 'street'],  // 16.0 m
  [720.5, 2095.5, 'street'],  // 16.5 m
  [1405.5, 1965.5, 'street'],  // 26.0 m
  [-375.5, 1760.5, 'walk'],  // 25.5 m
  [-365.5, 1761.5, 'walk'],  // 26.0 m
  [-346.5, 1762.5, 'walk'],  // 26.0 m
  [-1594.5, -1359.5, 'wall'],  // 18.0 m
  [-1592.5, -1356.5, 'wall'],  // 18.0 m
  [23.5, 2100.5, 'wall'],  // 16.0 m
  [233.5, 94.5, 'wall'],  // 17.5 m
  [383.5, 1927.5, 'wall'],  // 26.5 m
  [1399.5, 1963.5, 'wall'],  // 27.5 m
  [1610.5, 649.5, 'wall'],  // 17.5 m
  [1610.5, 659.5, 'wall'],  // 17.5 m
  [-1675.5, -1412.5, 'yard'],  // 16.0 m
  [-1324.5, -150.5, 'yard'],  // 19.0 m
  [-396.5, 2058.5, 'yard'],  // 28.5 m
  [1637.5, 1924.5, 'yard'],  // 21.0 m
  // the second review (5 December 2026): the lone crowns of 16-24 m and 3 m round or more, three or
  // fewer crowns within 25-50 m (trees.js around()); 107 looked at, these 19 not trees
  [1073.5, 521.5, 'lamps'],  // 21.0 m
  [1263.5, 2665.5, 'lamps'],  // 17.0 m
  [1264.5, 2721.5, 'lamps'],  // 18.5 m
  [9.5, 2041.5, 'mast'],  // 19.5 m
  [417.5, -1809.5, 'mast'],  // 20.5 m
  [-321.5, 253.5, 'roof'],  // 16.0 m
  [-308.5, 321.5, 'roof'],  // 16.0 m
  [-295.5, 324.5, 'roof'],  // 21.5 m
  [1102.5, -229.5, 'roof'],  // 16.0 m
  [-1206.5, -758.5, 'sign'],  // 17.5 m
  [-1195.5, -1451.5, 'sign'],  // 16.0 m
  [-351.5, -2233.5, 'street'],  // 17.5 m
  [-345.5, -2242.5, 'street'],  // 19.0 m
  [458.5, 171.5, 'street'],  // 21.5 m
  [460.5, 209.5, 'street'],  // 17.5 m
  [69.5, 1943.5, 'walk'],  // 16.0 m
  [592.5, 1596.5, 'wall'],  // 19.0 m
  [596.5, 1599.5, 'wall'],  // 18.5 m
  [1102.5, -233.5, 'wall'],  // 18.5 m
];
