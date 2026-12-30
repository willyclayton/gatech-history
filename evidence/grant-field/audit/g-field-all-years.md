# g-field-all-years: the playing field and its equipment, 1905 to 2026

Audited 23 December 2026. Field only; stands, lights, boards and press boxes belong to the other auditors.

- **SAW** = I opened the picture. **READ** = page read through WebFetch (a summary of the page, not my own eyes on every line). **RULE** = what the college rules asked for; it does not prove what was on this field.
- Yearbook pictures normally show the autumn before the printed year.
- App painter: `gatech/js/landmarks.js` 62-160. Turf planes: `gatech/js/stadium.js` 920-937. Field list and track: `gatech/js/data/stadium.js` 29-39, 102, 114, 118. Posts: `goals()` in `tools/stadium_detail.py` 124-147, years repeated in `gatech/models/models.json`.
- **The repo changed while I was auditing** (commit b08ebe7). The goal kits I first read were 1925-45, 1952-61, 1974-75, 1985-2003 and 2003 on. They are now 1925-52, 1952-74, 1974-85, 1985-2003 and 2003 on. The findings below fit the new years; line numbers are those of the last read.
- In this app a piece with `g: 1985` is already gone when the slider says 1985.

## The question asked: were the posts on the goal line after 1927?

**No repo photograph shows that. One shows the opposite.**

| Picture | What it shows | Verdict |
|---|---|---|
| `img/alum1925-georgia-crowd.jpg` (14 Nov 1925) SAW | Two parallel lines at the south end. The H stands on the inner one, with the end line nearer the camera | Goal line, 1925. Correct for the rule then in force |
| `img/alum1929-south-stands.jpg` (autumn 1929) SAW | An H on bare grass. **No line of any kind is visible** | Does not say which line. I tried to work out the distance from the picture; both answers fit within 5% |
| `img/alum1929-floodlights.jpg` (1929) SAW | One upright, no lines | Does not say |
| `yb/1930/bp1930_athletics_p7_427_377.jpg` (1929 season) SAW | Post and crossbar in front of a panelled wall, feet hidden | Does not say |
| `alum1944-north-end` | Not in the repo (cached only), so I could not check "on the goal line" | Unverified |
| `img/alum1958-crowd-b.jpg` (published 1958) SAW, also `yb/1961/bp1961_athletics_p4_4_77.jpg` and `yb/1959/bp1959_administrati_p9_4_48.jpg` SAW | Goal line with a dark corner flag, then the end line. **Both feet of the H stand on the end line**, a full end zone behind the goal line | End line. High confidence |

RULE: the posts moved from the goal line to the end line for the 1927 season. The rules committee's own report says so ([Dartmouth Alumni Magazine, Feb 1928](https://archive.dartmouthalumnimagazine.com/article/1928/2/1/report-of-the-american-intercollegiate-football-rules-committee-for-the-year-1927) READ; [Football Archaeology](https://www.footballarchaeology.com/p/1927-and-the-confusing-world-of-goal-lines) READ). No later college move back was found. So every H the app draws from 1927 to 1973 is on the wrong line: high for the rule and for about 1958, medium for each single year between.

The line in `observations-repo.md` 80 ("on the goal lines, 1925-1944") and `architecture.md` 39 should be corrected to "goal line in 1925; 1929 undetermined".

## 1. Every year

"Rule" is the rulebook. "Seen" is this field. "App" is today's drawing.

| Years | Surface | Lines, hashes, numerals | Goalposts | End zones, midfield, borders | Track and edge | Not known |
|---|---|---|---|---|---|---|
| 1905-1909 | Graded earth in 1905 (repo photo). Cover not recorded | Rule: 110 yd between goal lines; chequerboard of 5 yd squares over the whole field 1904-09. Seen: nothing | Rule: goal line, 18 ft 6 in, crossbar 10 ft. Seen: nothing | Rule: no end line and no end zone | 1908 panorama shows a track, but the site is uncertain | Exact place and direction of the field; markings |
| 1910-1911 | As above | Rule: 110 yd; lengthwise lines gone, 5 yd lines stay | As above | As above | 1911 Sanborn draws no track | Same |
| 1912 | As above | Rule: 100 yd plus two 10 yd end zones. The 55 yd line went | Goal line. Catalogue note for gta-vac002-575 (c. 1912-13) reads two sets of H posts; I did not see it | Rule: first end lines | Not known | Same |
| 1913-1914 | Grass, shared with baseball | Rule: 5 yd lines, no hashes. Seen: nothing dated to these years | Rule: goal line. Seen: nothing | Unmarked | Not proven | Nearly everything |
| 1915-1918 | Grass | Seen (1915, 1916 seasons): plain yard lines, no hashes, no numerals | **Seen: white squared timber frame, diagonal knee braces, thin uprights above. In the 1916 season frame the bar is carried forward of the two posts** (`yb/1917/bp1917_vol_p112_79_78.jpg`, `p118`, `yb/1916/bp1916_vol_p121_60_75.jpg`) SAW | Nothing seen | White post-and-rail fence between field and crowd SAW. Oval track in the 1915 drawing and track meets in 1916 (repo notes) | Whether one or both goals were braced |
| 1919-1924 | Grass | Seen (published 1920): 5 yd lines right across, no hashes, no numerals (`yb/1920/bp1920_vol_p129_49_98.jpg`) SAW | H, goal line by rule. Catalogue: wooden H, 1920 | Nothing seen | As above; track by March 1925 at the latest | When the braced frames went |
| 1925-1926 | Grass | Seen Nov 1925: sideline, end line, goal line, 5 yd lines; no hashes, no numerals | **Seen: slender H on the goal line** | Plain | Cinder oval, inner kerb | - |
| 1927-1932 | Grass | Rule: no hashes yet. Seen: none | Rule: **end line**. Seen 1929: slender white H. Width about 5.7 m, total height about 6.2 m, scaled from a 10 ft crossbar | Football Archaeology says Georgia Tech used cushions as goal-line corner markers; no year given | Cinder | End zone paint |
| 1933-1937 | Grass | Rule: first hash marks, 10 yd in (1933). Seen (1936 season collage): 5 yd lines | End line by rule | Not seen | Cinder | Hash form here |
| 1938-1944 | Grass (colour, 1938 season) | Rule: 15 yd in from 1938. Seen: sideline yard-number boards | End line by rule. Wooden H 1939-43 in the catalogue | Rule: corner flags mandatory from 1940 | Cinder | First year of painted numerals and hatching |
| 1945-1946 | Grass (colour, 1945 season) | **Seen: painted numerals every 10 yd, both sides; short cross ticks on the 5 yd lines; number boards on the sideline** (`yb/1946/bp1946_athletics194_p2_4_8.jpg`) SAW. 1 Dec 1945 aerial: the same rhythm, and a short try mark just inside each goal line | Not resolved on the aerial | **Seen Dec 1945: white diamond lattice in both end zones** (`img/ia-nby-ll13859.jpg`, retouched postcard of a photograph) SAW | Cinder, fence and benches on the inside edge | 1946 season itself |
| 1947-1951 | Grass, recentred with new crown and drainage | Rule: hashes at one third (53 ft 4 in). I found no page that dates this to 1947 | End line by rule, 18 ft 6 in | Not seen | Quarter-mile cinder, concrete kerb | Numerals |
| 1952 (aerial) | Grass, worn on the west and east margins | **Seen: hash crosses on the 5 yd lines at 0.34 of the width from each sideline, i.e. one third.** Nothing at the single yards. Try marks about 2 yd out. Number boards every 10 yd outside both sidelines. No numerals on the grass | Not resolved | **Seen: diamond lattice, crisp at the north, very faint at the south** (`img/bp1952-p6-aerial.jpg`) SAW | As above | - |
| 1952 season-1955 | Grass | 1953 season picture shows 5 yd lines with ticks | End line by rule | A picture of the 1952 season has a **solid white chequerboard** end zone, a dark corner flag and a folding "GOAL" sign (`yb/1953/alum51082_p15_28_392.jpg`) SAW. The caption gives no venue | Cinder | Whether that game was at home |
| 1956-1958 | Grass (colour, 1956 season) | Rule: one-yard ticks ("Lockney lines") required from 1956 | **Seen: H on the end line, white, about 6.2 m high, 18 ft 6 in** (published 1958) | **Seen: plain end zones, no hatching.** Dashed line outside the sideline; dark flags at the corners; canvas cones and number boards | Dark cinder, wire fence and plank on the inside edge | - |
| 1959-1970 | Grass | Seen 1960, 1961 seasons: one-yard ticks at the hashes, cross marks on the 5 yd lines. **Seen 1964: numerals on the grass; ticks; dashed restraining line** (`img/alum1964-pan.jpg`) SAW | Rule: widened from 1959, usually given as 23 ft 4 in. Form not seen | Plain in 1964 as far as visible. Corner flag | Cinder | Date the H went |
| 1971-1978 | AstroTurf, first laying | **Seen 1971 season: numerals every 10 yd along the near side; two hash rows** (`yb/1972/bp1972_sports_p11_4_187.jpg`) SAW | About 1973: fork (catalogue, picture not in repo) | No lettering visible at that size | All-weather track planned with the turf; six lanes | Turf colour, pile, logos |
| 1979-1987 | AstroTurf, second laying (1979) | Rule: number size and place standardised 1982 | **Seen 11 Oct 1985: single curved stem, pale yellow, wide goal** | No lettering visible in that view | **Track still there 11 Oct 1985**, very dark surface, white lanes, wire fence round the turf | Paint design |
| 1988-1990 | All-Pro Turf | Rule: one third | Rule: 23 ft 4 in through 1990 | Not found | Track last seen Oct 1985 | Paint design |
| 1991-1992 | All-Pro Turf | Rule: one third | Rule: 18 ft 6 in from 1991 | Not found | None | Paint design |
| 1993-1994 | All-Pro Turf | Rule: **60 ft from 1993** | 18 ft 6 in | Not found | None | Paint design |
| 1995-2001 | Grass | 60 ft | 18 ft 6 in | Not found | None | Paint design |
| 2002 | New grass and drainage, field moved about 30 ft north and 15 ft west (Athletics; page gives no year) | 60 ft | 18 ft 6 in | Not found | None | Exact year in print |
| 2003-2006 | Grass | 60 ft, numerals | Yellow single stem, seen 2005 | 2006: gold letters, navy then white edges, on green SAW | Green apron | Midfield before 2007 |
| 2007-2012 | Grass; relaid 2011 | Numerals with direction arrows | Yellow single stem | **Seen 2007, 2008, Nov 2012: no logo at the 50.** Two GT marks near the 35s on opposite sides, two ACC marks near the 25s | White strip on the sidelines | 2010-11 not seen |
| 2013-2017 | Grass; Tifway 419 on sand, relaid June 2015 | As above | As above | GT at midfield by Sept 2013. Letters gold/navy/white 2013. A 2014 fisheye has plain white letters (not a game) | As above | 2015, 2017 |
| 2018-2019 | Grass; centre re-sodded Nov 2019 | As above | As above | 2018: one game with **navy letters, white and thin gold edges**; another with pale letters. **Navy band outside the lines** in 2018 and 2019 | White strip along the sideline | Which game had which |
| 2020 | Shaw Legion NXT, laid late May to July | As above | Tall yellow, uprights about 9 m above the bar | Opening design: **north gold with white letters edged navy; south navy with white letters edged gold**; four trophies under each goal; ATL marks at the 25 or 30; "404" on both sidelines. **By the Notre Dame game (31 Oct) the north end was green with gold letters edged white** SAW | Dark band outside the end line | When it changed |
| 2021-2024 | Legion NXT | As above | As above | 2024 photo: gold letters with dark navy bands along the end zone; too blurred to say whether the whole box was filled | White sideline strip | 2021-23 paint |
| 2025-2026 | **FieldTurf Vertex CORE, new for the 6 Sept 2025 opener** | As above | As above | Oct 2025: navy boxes, gold letters, white edge | Broad white border | 2026 paint not found |

## 2. Wrong in the app, ranked

1. **Posts on the goal line from 1927 to 1973.** `tools/stadium_detail.py` 127 (`45.72 if kind=='H'`), kits at 144-145.
   - Evidence: rule of 1927 (two pages READ); posts seen on the end line in the picture published 1958. **High.**
   - Change: `goal-H` on the goal line for 1925-1926 only; an H at `54.86` from 1927.

2. **H goals are 7.12 m wide instead of 5.64 m.** Same file, line 128: `w=2.82 if kind=='single' else 3.56`.
   - Rule: 18 ft 6 in until the 1959 widening ([Setting New Standards](https://www.footballarchaeology.com/p/todays-tidbit-setting-new-standards) READ). The 1929 photo scales to 5.7-5.8 m. **High.**
   - Change: half-width 2.82 for every H through 1958; 3.56 from 1959.

3. **Single-stem goals of 1985-1990 are too narrow.** Kit `goal-single`, 1985-2003, half-width 2.82.
   - Colleges returned to 18 ft 6 in in 1991. The 1985 photo scales to the wide goal: bar-to-ground is 0.42 of the bar length; 23 ft 4 in predicts 0.43, 18 ft 6 in predicts 0.54. **High.**
   - Change: 3.56 for 1985-1990; 2.82 from 1991.

4. **The field moves a year late, and in 2002 it runs into the new south stand.** `data/stadium.js` 38 (`g: 2003`), `landmarks.js` 61, 117, 159, and the 2003 dates of the goal kits.
   - The app's 2002 south stand starts 56 m from the new midfield: z = 14.45 + 56 = 70.45. The old field's end line is at 24.7 + 54.86 = 79.56, so 9 m of field lies under the seats. This is arithmetic on the app's own numbers.
   - Athletics ties the shift (30 ft north, 15 ft west) and new grass to the 2001-03 work without a year; the repo's chronology notes give 2002. **High that the drawing contradicts itself; medium for 2002 as the year.**
   - Change: 2003 to 2002 for the field centre, `gridiron()`, both goal kits and the models' origin.

5. **The track disappears a year too early.** `data/stadium.js` 118: `g: 1985`.
   - The Commons picture of 11 October 1985 shows it complete (`yb/1985/cm_35aebadba191.jpg`) SAW. The Technique of 5 Oct 1984 only announces the replacement. **High.**
   - Change: `g: 1985.95`, like the south stand.

6. **Hash marks are drawn at 60 ft in every year from 1913.** `landmarks.js` 102-107.
   - None before 1933 ([hash mark history](https://www.footballarchaeology.com/p/football-became-football-history-hash-marks) READ). 60 ft only from 1993 ([Wikipedia](https://en.wikipedia.org/wiki/Hash_mark_(sports)) READ, citing two 1993 newspapers). The 1952 aerial measures one third. **High for "none before 1933", one third by 1952, and 60 ft from 1993.**
   - Change, distance from each sideline:

   | Years | Distance | Confidence |
   |---|---|---|
   | 1913-1932 | no hashes | high |
   | 1933-1937 | 9.14 m | medium |
   | 1938-1946 | 13.72 m (15 yd: [Daily Tar Heel, 24 Sept 1938](https://newspapers.digitalnc.org/lccn/sn92073228/1938-09-24/ed-1/seq-4/) READ) | medium |
   | 1947-1992 | 16.26 m | high by 1952; the year 1947 itself low |
   | 1993 on | 18.29 m | high |

7. **One-yard ticks are drawn from 1913.** Same lines.
   - Required from 1956. The 1952 aerial and the 1945 colour picture show crosses on the 5 yd lines only. **High before 1953; medium for 1953-55.**
   - Change: 1933-1955, a 0.6 m cross tick where each 5 yd line meets the hash. One-yard ticks from 1956, keeping the cross ticks.

8. **No numerals before 2003.** `landmarks.js` 122: `numbers: false`.
   - Numerals are visible in the 1945 season, 1964 and the 1971 season (all SAW). **High for those years.**
   - Change: show for 1945-1946 and 1964-2002. The 1952 aerial (off season) shows none, and I saw none in the pictures published 1958. From the 1945 aerial their centres sit about 9 to 10 m in from the sideline (medium-low). Between 1947 and 1963 leave them out.

9. **GT is painted at midfield for 2007-2012, when the 50 was bare.** `landmarks.js` 133-138.
   - `yb/2008/cm_4ccc1a34ad43.jpg`, `yb/2007/cm_3254e08d8b70.jpg` and `yb/2012/cm_55b401a3cb1a.jpg` SAW. **High for 2007, 2008; medium-high for 2012.**
   - Change: 2007-2012, two GT marks at about the 35 yd lines, on opposite sides, and two ACC marks at about the 25s on the other diagonal. Midfield GT from 2013. 2003-2006 unproven.

10. **One turf from 2020 to today.** `stadium.js` 925, `grant_blender.py` 109.
    - [FieldTurf](https://fieldturf.com/en/articles/detail/georgia-tech/) (18 Aug 2025) and its [release](https://www.newswire.com/news/georgia-tech-upgrades-to-fieldturf-vertex-core-at-historic-bobby-dodd-stadium) say the 2020 surface was replaced by Vertex CORE before 6 Sept 2025. READ. **High.**
    - Change: Legion NXT 2020-2024, Vertex CORE 2025 on. The green in the code was matched to a 2025 photo, so it belongs to the second surface; the 31 Oct 2020 photo is a darker, duller green.

11. **End-zone paint 2018-2024 is one design.** `landmarks.js` 159.
    - 2020 opening design: [Athletics](https://ramblinwreck.com/georgia-tech-unveils-bobby-dodd-stadium-refresh) and [AJC](https://www.ajc.com/sports/georgia-tech/georgia-tech-unveils-bobby-dodd-stadium-redesign/SNSI3PH27BFKTACSTYVYBPWJRI) READ. They disagree on the ATL marks (30 yd lines against 25). 2018: SAW. **High.**
    - Change for a year slider: 2018, navy letters with white and thin gold edges, plus a navy band outside the lines (also 2019). 2020, either the opening pair or the later green; the card should say it changed within the season.

12. **Letters lack their white outer edge, 2003-2019.** `landmarks.js` 146-152.
    - Seen in 2006, 2008 and 2013: gold, then navy, then white. **High.** Add an outer white stroke of about 0.1-0.15 m.

13. **Hatching runs 1947-1957.** `data/stadium.js` 36.
    - Seen 1 Dec 1945 and on the 1952 aerial. Not visible on the 1957 aerial or the 1958 pictures. **High for 1945 and 1952.** Start it at 1945. The end year is unknown; 1952 is the last sighting. The app's lattice is a true square diagonal; in the pictures the diamonds are flattened, with more crossings than the app's 8 (count not reliable).

14. **Modern numerals sit too far in and are too small.** `landmarks.js` 109-114.
    - NCAA rule 1-2-1: tops 9 yd from the sideline, up to 6 ft high and 4 ft wide ([rule text](https://sdcfoa.org/ncaa/rule-1-the-game-field-players-and-equipment-1) READ). The app puts the *middle* at 8.2 m and uses a 1.83 m font size, which gives digits well under 1.83 m. Georgia is also an old-style-figure font: 3, 4, 5, 7 and 9 drop below the line. **High.**
    - Change: middle at 7.32 m, digit height 1.83 m, block figures, and arrows (18 in base, 36 in sides) beside all but the 50. Arrows seen in 2008, 2012.

15. **Sideline ticks are lopsided.** `landmarks.js` 106: one side runs 0.3-0.9 m from the line, the other 0.6-1.2 m. Rule: 4 in from the sideline, 24 in long. Use 0.10-0.71 m on both sides. **High.**

16. **Modern uprights are too short.** `stadium_detail.py` 132: tops at 9.15 m, which is the rule's minimum of 30 ft. The 2020 photo scales to about 9 m *above the crossbar*, so about 12 m in all. **Medium.** Install date of the taller set unknown.

17. **White border 2025 is 1.34 m.** `stadium_detail.py` 149-152. The coaching line is 6 ft (1.83 m) out and the strip between must be solid white. **High for the rule on the sidelines, medium for the end lines.** Also seen along the sidelines in 2018, 2020 and 2024, so not new in 2025.

## 3. Missing from the app

1. **Goalposts 1913-1924.** No kit covers them. The rules required goals. **High that goals stood**; the form is seen for 1915-1916 only (next item). The later kits now run without a break to 1973 (H) and 1984 (fork). The H is last seen in pictures published 1958-61 and the fork only about 1973, so the form in 1962-1972 and 1975-1984 is carried on, not seen. The card or the notes should say so.
2. **Braced timber goals, 1915-1916 seasons.** White square posts, diagonal knee braces, thin uprights, goal line. **High for the braces, medium for the offset bar.** Dimensions beyond 18 ft 6 in and 10 ft not known.
3. **White rail fence round the field**, 1915-1916 seasons. SAW. **High.** Line of the fence not measured.
4. **Track before 1925.** Drawing of 1915 and 1916 meets in the repo's notes; the app starts in 1925. **Medium**; no measured line.
5. **Corner flags and pylons.** Flags mandatory from 1940: red, 18 in square, about 3 ft high ([pylon history](https://www.footballarchaeology.com/p/why-pylons-replaced-end-zone-flags) READ). Dark flags seen in the pictures published 1953, 1958 and 1964. Pylons: sources disagree (mandatory 1966, or allowed 1966 and mandatory 1979, both on the same site). Today 4 x 4 x 18 in, eight at the corners and four at the hashes on the end lines. The app has four per side, 0.46 m high, and none at the hashes.
6. **Try mark**: a short line centred about 2 yd out, seen 1945 and 1952. **Medium-high.**
7. **Sideline number boards** every 10 yd: seen 1938, 1945, 1952, 1956 and 1958. **High.**
8. **Dashed restraining line** outside the sideline: seen 1958 and 1964. **High.** Distance not measured.
9. **Turf to the fence, 1971-1985.** The app's plane is exactly the field (109.7 x 48.8 m). In October 1985 green carries on past the lines to the wire fence at the track. **High for 1985.**
10. **Wire fence inside the track** in 1985, and a rail and wire fence in 1958. SAW.
11. **Lane lines on the track.** White lanes, very dark surface in 1985; app draws a plain cinder band in all years. Six lanes, later five (repo chronology).
12. **Resurfacing dates** for the cards: AstroTurf 1971, relaid 1979, All-Pro Turf 1988, grass 1995 ([Athletics](https://ramblinwreck.com/bobby-dodd-stadium-at-historic-grant-field/) and [Happy 100th](https://ramblinwreck.com/happy-100th) READ). **High.** `chronology.md` 253 lists these as unread; they are now read. No change of colour is documented.
13. **Grass**: Tifway 419 Bermuda from a farm in Adel, June 2015, over 10 in of sand and 4 in of gravel; the previous field was laid in 2011 ([AJC](https://www.ajc.com/blog/georgia-tech/how-bobby-dodd-stadium-field-sodded/9Gtvjv1IMffps7xb3SogFP) READ). **High.**

## 4. Not proven: drawn without a source

- **Mowing stripes** (`landmarks.js` 93), 5 yd wide, in every year, also over artificial turf. No repo picture clearly shows alternating mown bands. Remove them at least for 1971-1994 and 2020 on.
- **Turf green** `#4a7a38` for 1971-1994. The 1985 photo looks much paler, but it is backlit; not a safe colour source.
- **Bermuda grass before 1971**: Wikipedia only.
- **Fork kit 1974 and its span and arms**: from a picture not in the repo. Position on the end line is by rule.
- **Goal colour**: white H is seen in 1916, 1929 and 1958. Gold for the fork is not evidenced. Navy pads are not evidenced before 2003.
- **2003-2006 midfield GT**: no picture found.
- **Field centre 1913-1946** (179, 24.7): the app already calls it "placed". The 1952 aerial agrees with the postwar centre to about 2 m along the axis, by eye.
- **Field 1905-1912**: the app paints none, which is honest. The 110 yd length and chequerboard are rules, not sightings.
- **1959 width**: my source gives three figures (23 ft 9 in, 24 ft 4 in, and 23 ft 4 in in a comment). 23 ft 4 in is the usual figure and fits the 1985 photo.

## 5. Sources

Repo pictures are named above. Web pages read:

- [1912 rule changes, Harvard Crimson, 25 Sept 1912](https://www.thecrimson.com/article/1912/9/25/principal-changes-in-football-rules-pthe/)
- [Football before end zones](https://www.footballarchaeology.com/p/football-before-end-zones)
- [Rules committee report for 1927](https://archive.dartmouthalumnimagazine.com/article/1928/2/1/report-of-the-american-intercollegiate-football-rules-committee-for-the-year-1927)
- [1927 and goal lines](https://www.footballarchaeology.com/p/1927-and-the-confusing-world-of-goal-lines), [goal post history](https://www.footballarchaeology.com/p/todays-tidbit-a-history-of-goal-posts), [goal widths](https://www.footballarchaeology.com/p/todays-tidbit-setting-new-standards), [hash marks](https://www.footballarchaeology.com/p/football-became-football-history-hash-marks), [inbound stripes](https://www.footballarchaeology.com/p/todays-tidbit-footballs-inbound-stripes), [numbers](https://www.footballarchaeology.com/p/todays-tidbit-yardage-markers-and), [pylons](https://www.footballarchaeology.com/p/why-pylons-replaced-end-zone-flags) (a specialist blog that uses period rulebooks; secondary)
- [Daily Tar Heel, 24 Sept 1938](https://newspapers.digitalnc.org/lccn/sn92073228/1938-09-24/ed-1/seq-4/)
- [NCAA Rule 1 text](https://sdcfoa.org/ncaa/rule-1-the-game-field-players-and-equipment-1) (officials' association copy)
- [Wikipedia, hash mark](https://en.wikipedia.org/wiki/Hash_mark_(sports)), [Wikipedia, field](https://en.wikipedia.org/wiki/American_football_field)
- [Athletics: stadium history](https://ramblinwreck.com/bobby-dodd-stadium-at-historic-grant-field/), [Happy 100th](https://ramblinwreck.com/happy-100th), [2020 turf](https://ramblinwreck.com/georgia-tech-to-install-artificial-turf-at-bobby-dodd-stadium), [2020 refresh](https://ramblinwreck.com/georgia-tech-unveils-bobby-dodd-stadium-refresh)
- [AJC on the 2020 turf and the Nov 2019 re-sod](https://www.ajc.com/sports/college/artificial-turf-returning-grant-field-surface-bobby-dodd-stadium/VLxLrJgAblLoWf03YpISON), [AJC 2020 paint](https://www.ajc.com/sports/georgia-tech/georgia-tech-unveils-bobby-dodd-stadium-redesign/SNSI3PH27BFKTACSTYVYBPWJRI), [AJC 2015 sod](https://www.ajc.com/blog/georgia-tech/how-bobby-dodd-stadium-field-sodded/9Gtvjv1IMffps7xb3SogFP)
- [FieldTurf 2025](https://fieldturf.com/en/articles/detail/georgia-tech/), [release](https://www.newswire.com/news/georgia-tech-upgrades-to-fieldturf-vertex-core-at-historic-bobby-dodd-stadium)

### Searched, not found

- A page dating the one-third hash marks to 1947, or an NCAA record-book list of rule changes.
- The year the H came down here, or when the fork or the single stem went up.
- Field pictures for 1986-2004: midfield, end-zone lettering, goals. Two web searches and all repo pictures.
- End-zone paint in 2021-2023, and any 2026 field picture.
- A printed year for the 30 ft / 15 ft field shift.
- The product and colour of the 1971 turf beyond "Astroturf"; the brand of the 1971 track.
- The 1944 north-end picture, the 1939-43 gymnasium picture and the 1974 aerials are only in a cache that is not on this machine. Reopening them would settle the 1939-44 post position and the fork.
- Not searched: AJC and Technique archives issue by issue; SMARTech's 1995 photograph set (VAUA316), which should show the 1990s paint.
