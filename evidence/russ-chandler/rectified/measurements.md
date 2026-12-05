# Russ Chandler Stadium: the measurements (5 December 2026)

Sources: the county's orthophotos of 2000, 2003, 2005–2008, 2010, 2012, 2015, 2017, 2018,
2020–2022 at 0.15 m (`python3 -I tools/aerial_crop.py -80 -680 120 -470 --res 0.15 --years ...`;
2019 did not answer); the 2018 lidar over the same box (`python3 tools/gen_roofs.py points gatech
-80 -680 120 -470`, 113,150 returns). The photographs of 2017 lie about 2 m west of the survey at
the right-field wall; those of 2022 within about 1 m. Where both have a thing, the survey's
position is used.

## The field

- Today's walls (survey, tops 2.47 m above the field, rms 0.5 m about straight lines): left field
  (−12, −626.7) to (44, −625.0); centre field (48.9, −624.9) to (81.3, −590.3), rounded at both ends;
  right field (83.8, −585) to (83.1, −515), meeting the first-base side at (83.3, −509.6). Low walls
  1.15 m: the backstop (−39.0, −535.0) to (−24.2, −510.9). First-base side z ≈ −510.
- Third-base side: the track's outer edge read by colour on the photographs of 2017 and 2022 (both
  agree): (−38.5, −531) to (−14, −606); taken as (−36.9, −531.6) to (−13.0, −610.0), then to the
  left-field corner (−9.5, −626.6). (A first fit to the survey's low returns, (−35, −540) to
  (−18, −612), picked up the seats' front at its north end: not used.)
- Track width: 6 m today (left field −626 to −620.5; right field 83 to 77.5); 5.5 m in 2003; 4 m,
  pale, in 2000.
- Diamond: home-plate circle on the photograph of 2022 at (−18.2, −528.8), 2017 (−20.8, −530) less its
  2 m shift: taken as (−18.4, −529.2). The mound 18.2 m from it. The line to centre field from the
  base paths: about 37° north of east, (0.799, −0.602). 2000: the home circle at (−21.3, −530.8),
  the infield grass square's edges north–south and east–west (axis due north-east), home taken at
  (−20.8, −531.0). (The tarp on the mound in 2000 lies 3.5 m west of the grass square's middle and
  15 m from home: not used for the axis.)
- 2003 walls (photograph of 2003, good to about 2 m): left field z −625.5, right field x 77, the
  corner between rounded through (55, −623), (64, −617.5), (71, −609.5), (75.5, −600.5).
- Right-field grass edge by colour along z −560: 2003 x 71.5 (track to 76.5); 2006, 2007, 2008,
  2010, 2022 x 77.5 (track to 83).

## The stands and halls (survey of 2018)

- Hall behind home plate: frame origin (−63.3, −531.6), along (0.568, 0.822), across toward the field
  (0.823, −0.568). Roof from s −1 to 45, t −1.2 to 11.3; a gable, eaves −14.7, ridge −12.4 at t 5.2
  (8.3 and 10.6 above the field). Its wing to the north-west: the same ridge height turns along
  (−0.30, −0.95) and ends at z −551.
- Seats in front of it: from t 11.3 (−19.9, 3.1 m) down to t 18.5 (field level), 7.2 m deep.
- Third-base hall: origin (−37.9, −613.8), along (−0.357, 0.935), across (0.935, 0.357). Roof s −1 to
  45.5, t −0.7 to 18.4, eaves −13.5, ridge −10.1 (9.5 and 12.9 above the field).
- Third-base seats: from t 18 (3.9 m) down toward the wall; north of s 30 a grass bank, not seats
  (green on every photograph 2006–2020).
- First-base bleachers: x −21 to 29; front z −506.5 at 1.2 m, back z −494.2 at 4.5 m, a straight rake.
  The dugout in front: x −14 to 6, z −508.6 to −505.6, roof 2 m.
- Light towers (lamp banks 3–6 m by 1.5 m; the poles themselves give no returns): (52.7, −502.9)
  31.0; (−15.8, −602.3) 31.0; (−4.8, −493.9) 30.8; (−63.0, −547.3) 33.0; (66.7, −613.2) 28.2;
  (83.2, −534.1) 27.9; (83.7, −570.6) 27.8; (30.5, −626.7) 27.5 (top of the lamps above the field).

## The blocks of 2021 (photograph of 2022)

- North block (−40.5, −610.0), (−23.0, −603.3), (−26.5, −593.0), (−44.8, −599.0); south block
  (−42.5, −589.5), (−29.5, −585.2), (−35.3, −570.0), (−41.0, −568.0), (−51.0, −567.0). White flat roofs.
- Height: along the sun's direction (−0.383, −0.924), the shadow of the light tower at (−15.8, −602.3)
  ends 33.5 m from its foot (lamps 28.4 m above the ground there): 1.18 m of shadow a metre. The
  north block's shadow ends 10.3 m beyond its roof's north edge (three profiles at x −36, −32, −28):
  8.7 m above the ground north of it (−22.1 in 2018), a roof 9.6 m above the field. The south
  block's shadow falls into the dark gap between the blocks and cannot be read.
