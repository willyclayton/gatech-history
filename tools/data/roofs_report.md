# Pitched roofs fitted to the lidar survey of 2018 (tools/gen_roofs.py)

One line per roof. "Misfit": the root mean square difference between the survey's building returns and the fitted roof,
each return counted for at most 2 m (dormers, chimneys and plant stand above any roof). A piece is drawn pitched only when
the pitched roof explains the survey clearly better than a flat one and puts half the returns within 0.5 m;
otherwise it stays flat at its measured height. The sheets (survey, roof, difference) are in `evidence/roofs/`.

- r3249305 Stein and Goldin Houses: whole outline: hip, eaves 9.4 m, top 14.1 m, 10 planes measured one by one, misfit 0.43 m (as a flat roof 1.18), 91% of 886 returns within 0.5 m
- w177021936 Emerson Building: whole outline: hip, eaves 12.0 m, top 16.9 m, 5 planes measured one by one, misfit 0.64 m (as a flat roof 1.32), 85% of 2299 returns within 0.5 m
- w42706678 Old Civil Engineering Building: unit 1, centre (-1, -189): gable, eaves 5.1 m, top 7.3 m, pitch 22 deg, gable ends 2, misfit 0.79 m (as a flat roof 0.97), 85% of 355 returns within 0.5 m
- w42706678 Old Civil Engineering Building: unit 2, centre (7, -174): flat, eaves 13.6 m, top 13.6 m, spread 0.94 m, 894 returns
- w42706678 Old Civil Engineering Building: unit 3, centre (27, -174): hip, eaves 9.8 m, top 14.0 m, 5 planes measured one by one, misfit 0.74 m (as a flat roof 1.42), 82% of 244 returns within 0.5 m
- w42706678 Old Civil Engineering Building: unit 4, centre (10, -163): hip, eaves 9.6 m, top 13.5 m, 9 planes measured one by one, misfit 0.98 m (as a flat roof 1.35), 75% of 318 returns within 0.5 m
- w42706678 Old Civil Engineering Building: unit 5, centre (10, -159): flat, eaves 1.2 m, top 1.2 m, spread 0.03 m, 116 returns
- w42706681 Georgia Tech Office of Information Technology Engineering Building: whole outline: hip, eaves 3.4 m, top 5.8 m, pitch 26 deg, gable ends 0, misfit 0.31 m (as a flat roof 0.76), 88% of 500 returns within 0.5 m
- w42706690 Holland Building: unit 1, centre (6, -76): gable, eaves 4.4 m, top 6.0 m, pitch 28 deg, deck from 3.0 m in, gable ends 1, misfit 0.62 m (as a flat roof 0.79), 82% of 3629 returns within 0.5 m
- w42706690 Holland Building: unit 2, centre (30, -69): gable, eaves 6.5 m, top 9.9 m, pitch 26 deg, gable ends 2, misfit 0.47 m (as a flat roof 1.05), 93% of 2958 returns within 0.5 m
- w42706690 Holland Building: unit 3, centre (41, -69): flat, eaves 0.9 m, top 0.9 m, spread 1.09 m, 1874 returns
- w42706703 Lyman Hall: unit 1, centre (59, -47): gable, eaves 8.6 m, top 11.4 m, pitch 23 deg, gable ends 1, misfit 0.47 m (as a flat roof 0.92), 93% of 1470 returns within 0.5 m
- w42706703 Lyman Hall: unit 2, centre (58, -29): hip, eaves 9.4 m, top 12.6 m, 9 planes measured one by one, misfit 0.35 m (as a flat roof 0.93), 96% of 1526 returns within 0.5 m
- w42706709 Tech Tower: unit 1, centre (7, 5): hip, eaves 8.5 m, top 13.2 m, 11 planes measured one by one, misfit 0.50 m (as a flat roof 1.39), 91% of 1282 returns within 0.5 m
- w42706709 Tech Tower: unit 2, centre (8, 22): hip, eaves 14.8 m, top 25.5 m, 23 planes measured one by one, misfit 0.80 m (as a flat roof 1.49), 79% of 3893 returns within 0.5 m
- w42706716 Alumni and Faculty House: unit 1, centre (116, 160): flat, eaves 5.4 m, top 5.4 m, spread 1.20 m, 345 returns
- w42706716 Alumni and Faculty House: unit 2, centre (116, 169): hip, eaves 13.8 m, top 17.1 m, pitch 24 deg, gable ends 0, misfit 0.73 m (as a flat roof 1.16), 87% of 2846 returns within 0.5 m
- w42706716 Alumni and Faculty House: unit 3, centre (116, 188): gable, eaves 8.3 m, top 10.5 m, pitch 26 deg, deck from 4.5 m in, gable ends 1, misfit 0.63 m (as a flat roof 0.95), 82% of 1727 returns within 0.5 m
- w42706740 Brown Hall: unit 1, centre (273, 90): hip, eaves 7.1 m, top 10.9 m, 5 planes measured one by one, misfit 0.83 m (as a flat roof 1.24), 78% of 687 returns within 0.5 m
- w42706740 Brown Hall: unit 2, centre (273, 108): hip, eaves 8.5 m, top 13.2 m, 6 planes measured one by one, misfit 0.51 m (as a flat roof 1.06), 88% of 1202 returns within 0.5 m
- w42706740 Brown Hall: unit 3, centre (273, 123): hip, eaves 10.7 m, top 13.0 m, 4 planes measured one by one, misfit 0.88 m (as a flat roof 1.05), 70% of 389 returns within 0.5 m
- w42706741 Smith Hall: unit 1, centre (333, 92): flat, eaves 1.2 m, top 1.2 m, spread 1.32 m, 459 returns
- w42706741 Smith Hall: unit 2, centre (324, 99): hip, eaves 8.9 m, top 12.6 m, pitch 47 deg, deck from 3.5 m in, gable ends 0, misfit 0.68 m (as a flat roof 1.23), 84% of 5993 returns within 0.5 m
- w42706741 Smith Hall: unit 3, centre (343, 120): hip, eaves 6.2 m, top 9.9 m, 5 planes measured one by one, misfit 0.53 m (as a flat roof 1.10), 91% of 538 returns within 0.5 m
- w42706743 Harris Hall: unit 1, centre (309, 52): flat, eaves 10.1 m, top 10.1 m, spread 1.81 m, 88 returns
- w42706743 Harris Hall: unit 2, centre (290, 53): hip, eaves 9.3 m, top 13.5 m, 7 planes measured one by one, misfit 0.96 m (as a flat roof 1.27), 67% of 1208 returns within 0.5 m
- w42706743 Harris Hall: unit 3, centre (275, 66): gable, eaves 8.4 m, top 12.1 m, pitch 43 deg, deck from 4.0 m in, gable ends 1, misfit 0.61 m (as a flat roof 1.24), 75% of 812 returns within 0.5 m
- w42706747 Brittain Dining Hall: unit 1, centre (328, 18): flat, eaves 5.1 m, top 5.1 m, spread 0.90 m, 2572 returns
- w42706747 Brittain Dining Hall: unit 2, centre (315, 20): hip, eaves 6.2 m, top 10.8 m, 4 planes measured one by one, misfit 0.55 m (as a flat roof 1.44), 77% of 1995 returns within 0.5 m
- w42706747 Brittain Dining Hall: unit 3, centre (307, 21): flat, eaves 15.3 m, top 15.3 m, spread 0.95 m, 119 returns
- w42706752 Cloudman Hall: unit 1, centre (283, -27): gable, eaves 9.1 m, top 13.5 m, pitch 41 deg, deck from 5.0 m in, gable ends 2, misfit 0.97 m (as a flat roof 1.44), 50% of 822 returns within 0.5 m
- w42706752 Cloudman Hall: unit 2, centre (280, -14): flat, eaves 13.6 m, top 13.6 m, spread 1.21 m, 351 returns
- w42706752 Cloudman Hall: unit 3, centre (295, -12): hip, eaves 10.2 m, top 13.2 m, 6 planes measured one by one, misfit 0.76 m (as a flat roof 1.22), 75% of 1340 returns within 0.5 m
- w42706759 Harrison Hall: unit 1, centre (351, -18): hip, eaves 9.1 m, top 12.9 m, pitch 44 deg, deck from 4.0 m in, gable ends 0, misfit 0.65 m (as a flat roof 1.29), 74% of 2944 returns within 0.5 m
- w42706759 Harrison Hall: unit 2, centre (358, 4): hip, eaves 5.9 m, top 9.7 m, 7 planes measured one by one, misfit 0.46 m (as a flat roof 1.01), 92% of 505 returns within 0.5 m
- w42706760 Glenn Hall: whole outline: hip, eaves 10.5 m, top 14.1 m, pitch 46 deg, deck from 3.5 m in, gable ends 0, misfit 0.47 m (as a flat roof 1.19), 90% of 8060 returns within 0.5 m
- w42706762 Towers Hall: whole outline: hip, eaves 7.5 m, top 11.0 m, pitch 46 deg, deck from 3.5 m in, gable ends 0, misfit 0.55 m (as a flat roof 1.18), 88% of 7112 returns within 0.5 m
- w42706775 Hayes and Gray Houses: whole outline: hip, eaves 9.8 m, top 14.3 m, 11 planes measured one by one, misfit 0.46 m (as a flat roof 1.26), 89% of 912 returns within 0.5 m
- w42726177 O’Keefe Gymnasium: whole outline: hip, eaves 5.1 m, top 12.7 m, 3 planes measured one by one, misfit 0.30 m (as a flat roof 1.47), 96% of 2925 returns within 0.5 m
- w42726189 Custodial Services: whole outline: hip, eaves 3.2 m, top 9.0 m, 6 planes measured one by one, misfit 0.52 m (as a flat roof 1.61), 92% of 830 returns within 0.5 m
- w42830543 Savant Building: whole outline: hip, eaves 11.6 m, top 15.1 m, pitch 26 deg, deck from 7.0 m in, gable ends 0, misfit 0.48 m (as a flat roof 1.26), 86% of 3233 returns within 0.5 m
- w42830610 Swann Building: whole outline: hip, eaves 11.8 m, top 16.0 m, pitch 27 deg, gable ends 0, misfit 0.54 m (as a flat roof 1.22), 89% of 3876 returns within 0.5 m
- w42830641 Chapin Building: whole outline: hip, eaves 9.7 m, top 13.0 m, pitch 33 deg, gable ends 0, misfit 0.57 m (as a flat roof 1.06), 74% of 2187 returns within 0.5 m
- w42830677 D. M. Smith Building: unit 1, centre (-37, -113): hip, eaves 13.0 m, top 15.6 m, pitch 37 deg, deck from 3.5 m in, gable ends 0, misfit 0.86 m (as a flat roof 1.07), 70% of 5199 returns within 0.5 m
- w42830677 D. M. Smith Building: unit 2, centre (-29, -113): flat, eaves 10.2 m, top 10.2 m, spread 0.54 m, 1398 returns
- w42831047 Coon Building: whole outline: hip, eaves 2.1 m, top 18.0 m, 19 planes measured one by one, misfit 0.61 m (as a flat roof 1.73), 89% of 12606 returns within 0.5 m
- w42831083 Guggenheim Building: unit 1, centre (-104, 111): flat, eaves 12.4 m, top 12.4 m, spread 0.89 m, 640 returns
- w42831083 Guggenheim Building: unit 2, centre (-94, 111): flat, eaves 14.4 m, top 14.4 m, spread 1.00 m, 1176 returns
- w42831083 Guggenheim Building: unit 3, centre (-85, 111): gable, eaves 9.1 m, top 12.4 m, pitch 43 deg, deck from 3.5 m in, gable ends 1, misfit 0.90 m (as a flat roof 1.21), 70% of 674 returns within 0.5 m
- w42831083 Guggenheim Building: unit 4, centre (-93, 123): gable, eaves 11.6 m, top 13.5 m, pitch 32 deg, gable ends 1, misfit 0.77 m (as a flat roof 0.98), 69% of 1008 returns within 0.5 m
- w43330545 Center St. Apts.: whole outline: gable, eaves 15.5 m, top 21.5 m, pitch 41 deg, gable ends 3, misfit 0.38 m (as a flat roof 1.47), 92% of 1767 returns within 0.5 m
- w43330596 Center St. Apts.: whole outline: gable, eaves 9.9 m, top 14.9 m, pitch 40 deg, gable ends 5, misfit 0.08 m (as a flat roof 1.47), 100% of 2509 returns within 0.5 m
- w43890894 North Avenue Apartments: whole outline: hip, eaves 17.5 m, top 25.1 m, 21 planes measured one by one, misfit 0.70 m (as a flat roof 1.57), 82% of 1945 returns within 0.5 m
- w43890921 North Avenue Apartments: whole outline: hip, eaves 5.4 m, top 10.2 m, 6 planes measured one by one, misfit 0.71 m (as a flat roof 1.40), 86% of 1856 returns within 0.5 m
