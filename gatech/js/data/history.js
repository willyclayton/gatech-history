// When each building went up (and came down).
//
// y: year completed (the clock shows it from then on); yt: how to say the
// date when it is less exact than a year ("the 1970s", "begun 1935"); g:
// year demolished (gone from then on); lv: storeys; h: height (m); look:
// facade style (see buildings.js); roof: hip | gable | flat | green | solar;
// was: [[until, name], ...] the names before recorded renamings, oldest first (only with a recorded
// year: the card and the pointer's tag then give the name of the year shown; never a guess)
// nm: name to show; note: one line of history; arch: architects; src: where
// the date comes from, when it is not one of the general sources below.
//
// A building with no y has no confirmed date: it is shown only in today's
// view, and its card says so. Never put a guessed year here: a wrong date on
// the map reads as a fact (see docs/campus-history-playbook.md).
//
// Sources: the National Register nomination of the Georgia Tech Historic
// District (1978); the Campus Historic Preservation Plan update (2009);
// Georgia Tech Housing; the Georgia Tech Archives; Georgia Tech News; the
// athletics department (ramblinwreck.com); the Alumni Association; the
// Technique; OpenStreetMap's start_date / building:year_built tags; as
// reported by web search in November 2026.

import { WALLS, OLD_RING, roofs } from './pavilion.js';

// ---------------------------------------------- by Georgia Tech building number
export const BY_NUM = {
  // the Hill: the original campus
  // Tech Tower: the roofs fitted to the lidar survey (tools/data/roof_units.json); the slate's
  // colour, the median on the county photographs of 2010, 2012, 2017 and 2020 (those of 2015
  // and 2022 have the roof in shadow); the tower measured on the survey (guidebook 4.16.1), its
  // spire's colour on the photographs of 2008 and 2020, its 7 storeys as the Sanborn sheet of
  // 1899 marks them
  '35': { y: 1888, lv: 4, look: 'oldbrick', parts: true, roofC: '727369',
    tower: { ring: [[3.1, 27.8], [9.7, 27.8], [9.7, 34.4], [3.1, 34.4]], h: 26, rise: 11.4, lv: 7, roofC: '7f8b85' },
    fac: { bay: 2.7, ww: 0.33, sill: 0.17, head: 0.79, top: 'flat', on: 'photographs of 1888 and about 1895' }, nm: 'Tech Tower', note: 'Built as the Academic Building, the first building of the school, with the Shop beside it. Now the Lettie Pate Whitehead Evans Administration Building.', arch: 'Bruce & Morgan' },
  '30': { y: 1898, lv: 3, look: 'oldbrick', fac: { bay: 3.2, ww: 0.61, top: 'segmental', on: 'photographs of about 1900 and 1925' }, nm: 'A. French Building', note: 'Built for the A. French Textile School, which opened in 1899.' },
  '38': { y: 1901, lv: 2, look: 'oldbrick', fac: { bay: 3.2, ww: 0.48, top: 'flat', on: 'a photograph of 1911' }, nm: 'Savant Building', note: 'Built as the Electrical Engineering Building; named for Domenico P. Savant.' },
  '39': { y: 1901, lv: 3, look: 'oldbrick', nm: 'Swann Building', note: 'The Janie Austell Swann Dormitory, given by James Swann in memory of his wife.' },
  '29A': { y: 1906, lv: 2, look: 'oldbrick', fac: { bay: 2.2, ww: 0.5, sill: 0.12, head: 0.72, top: 'flat', topUp: 'round', on: 'photographs of 1910 and 1911' }, nm: 'Lyman Hall', note: 'The Lyman Hall Laboratory of Chemistry, begun in 1905.' },
  '36': { y: 1907, lv: 2, look: 'oldbrick', roof: 'hip', fac: { bay: 2.3, ww: 0.49, sill: 0.11, head: 0.68, top: 'flat', rows: 1, base: 0.27, span: true, on: 'a photograph of 1919' }, nm: 'Carnegie Building', note: 'The first library, paid for by Andrew Carnegie; the library until 1953, now the President’s office.' },
  '25': { y: 1910, lv: 2, look: 'oldbrick', fac: { bay: 3.2, ww: 0.4, sill: 0.28, head: 0.85, top: 'segmental', topUp: 'flat', on: 'photographs of 1917 and 1927' }, nm: 'Chapin Building', note: 'Built as the first campus infirmary.' },
  '74': { y: 1951, lv: 3, look: 'brick', nm: 'Bradley Building', src: 'GT Campus Historic Preservation Plan, 2009; Georgia Tech Archives' },
  '45': { y: 1920, lv: 3, look: 'oldbrick', fac: { bay: 2.8, ww: 0.43, sill: 0.21, head: 0.78, top: 'flat', on: 'a photograph of 1920' }, nm: 'Coon Building', note: 'Built as the Mechanical Engineering Building, the home of the school’s first discipline.', src: 'GT Campus Historic Preservation Plan, 2009',
    // the building went up in parts: its front and west wing are on the Sanborn sheet of 1911 (lettered
    // "Georgia School of Technology"), on today's outline to 1.5 m; two dwellings stand on the east wing's ground
    stages: { note: 'Its front and its west wing stand on the Sanborn fire-insurance map of 1911, as the New Shop Building; two houses still stand there on the ground of the long east wing. The building is drawn whole from 1920, the year the preservation plan gives for it.',
      units: [
        { y: 1911, by: true, how: 'sanborn', nm: 'New Shop Building', boxes: [[-121.5, 3.25, -78.5, 17.8]], replaces: ['sb127', 'sb11'], src: 'Sanborn fire-insurance map of 1911 (Library of Congress)',
          what: 'The front and west wing of what became the Coon Building. The Sanborn sheet of 1911 letters them “Georgia School of Technology”: in the front, offices and storage with lockers above in the west half, and an office and library, class rooms and a draughting room on three floors in the east half; in the one-storey west wing, the blacksmith shop and the foundry. Drawn as those parts of today’s building (the sheet’s outline agrees with it to 1.5 m), at the heights the lidar survey of 2019 measured.',
          later: 'not gone: the front and west wing of the Coon Building, which the preservation plan dates 1920' },
        { y: 1911, by: true, of: 0, boxes: [[-121.5, -50.5, -107.05, 3.25], [-107.05, -46.9, -102.9, -36.7]], replaces: ['sb13'] },
      ] } },
  '24': { y: 1923, lv: 3, look: 'oldbrick', nm: 'D. M. Smith Building', note: 'Built in 1923; renovated for its hundredth year.' },
  '29B': { y: 1925, lv: 3, look: 'oldbrick', nm: 'Emerson Building', note: 'Added to the Lyman Hall chemistry laboratories; named for William Henry Emerson, head of chemistry. (The preservation plan of 2023 lists it under 1906, Lyman Hall’s year; the Sanborn map of 1911 still draws two wooden dormitories on its ground, and the Fact Books give 1925.)',
    overPlan: true, src: 'Georgia Tech Fact Books (1925); Sanborn fire-insurance map of 1911 (two frame dormitories on its ground)' },
  '26': { y: 1914, lv: 2, look: 'oldbrick', fac: { bay: 6.0, ww: 0.56, sill: 0.12, head: 0.74, top: 'flat', topUp: 'segmental', on: 'photographs of 1916 and 1920' }, nm: 'Holland Building', note: 'The campus power plant, built in 1914; now the Archibald D. Holland Plant.', src: 'GT Campus Historic Preservation Plan, 2009' },
  '22; 22A': { y: 1942, lv: 2, look: 'brick', fac: { ww: 0.68, top: 'flat', on: 'a photograph of 1944' }, nm: 'Daniel Laboratory', raised: { y: 1994, was: 11 }, note: 'The gabled floor over its east end is taken to be the addition of 1994 that the Fact Books list (22A): the roof was flat on a photograph of 1944, and the outline has not changed since 1949.', src: 'GT Campus Historic Preservation Plan, 2009; Georgia Tech Fact Books' },
  '23A': { lv: 2, look: 'brick' },
  '58': { y: 1938, lv: 3, look: 'brick', fac: { bay: 3.6, ww: 0.6, top: 'flat', on: 'photographs of 1953 and 2010' }, nm: 'Old Civil Engineering Building', note: 'The Civil Engineering Building.' },
  '59': { lv: 3, look: 'brick', nm: 'Hall Building', note: 'The Stephen C. Hall Building, designed by the architecture faculty. (The archives also describe building work here in 1938–1939 for the Naval ROTC and Ceramic Engineering.)',
    stages: { whole: 2015, note: 'The east end was added between the aerial photographs of 2012 and 2015.', units: [{ y: 1924, boxes: [[46, -180, 73.4, -154]] }] } },
  '40': { y: 1931, lv: 3, look: 'oldbrick', fac: { bay: 3.62, ww: 0.62, sill: 0.27, head: 0.91, top: 'flat', rows: 2, storey: 4.9, base: 0.17, on: 'photographs of 1939 and 1950' }, nm: 'Guggenheim Building', note: 'The Daniel Guggenheim School of Aeronautics, founded with a grant of March 1930; the building was dedicated on 8 June 1931.' },
  // its year is not recorded (a 1969 photograph of it was once taken for one); the 1954 USGS map already shows it
  '41': { lv: 3, look: 'concrete', nm: 'ESM Building', note: 'The Engineering Science and Mechanics Building.' },
  '101': { y: 1968, lv: 3, look: 'buff', nm: 'Knight Building', note: 'Completed in 1968 for aerospace engineering, joined to the Guggenheim Building; named for Montgomery Knight.' },
  '31': { y: 1992, lv: 3, look: 'brick', nm: 'Bill Moore Student Success Center', note: 'The 2023 Campus Historic Preservation Plan and Fact Book date the center to 1992. It closes the west side of the stadium on the site of Knowles Dormitory.' },
  '3': { y: 1911, lv: 2, look: 'oldbrick', fac: { bay: 3.7, ww: 0.52, sill: 0.17, head: 0.76, top: 'flat', on: 'a photograph of 1918' }, nm: 'Alumni and Faculty House', note: 'Built in 1911 as the YMCA, opened on 7 June 1912; now the L. W. Robert Alumni and Faculty House.', src: 'GT Campus Historic Preservation Plan, 2009' },
  // East Campus residence halls
  '7': { y: 1925, lv: 3, look: 'oldbrick', nm: 'Brown Hall', note: 'The oldest residence hall still in use.' },
  '11': { y: 1926, lv: 4, look: 'oldbrick', nm: 'Harris Hall', src: 'Technique, 2023' },
  // (its roof as surveyed: a long gabled hall, the tower on its west side, a low flat kitchen to the east, as the aerial of 1952 shows them)
  '12': { y: 1928, lv: 3, look: 'oldbrick', fac: { bay: 4.95, ww: 0.4, sill: 0.43, head: 0.89, top: 'flat', rows: 1, span: true, on: 'a photograph of 1928' }, nm: 'Brittain Dining Hall', arch: 'Bush-Brown & Gailey', note: 'The Collegiate Gothic dining hall of East Campus, built in 1928.', src: 'Georgia Tech News' },
  '13': { y: 1931, lv: 4, look: 'oldbrick', fac: { bay: 3.23, ww: 0.41, top: 'flat', on: 'a photograph of 1939' }, nm: 'Cloudman Hall', arch: 'Bush-Brown & Gailey', note: 'Designed as the dormitory for co-op students.', src: 'SAH Archipedia' },
  '10': { y: 1939, lv: 3, look: 'brick', nm: 'Howell Hall' },
  '14': { y: 1939, lv: 3, look: 'brick', nm: 'Harrison Hall' },
  '6': { y: 1947, lv: 4, look: 'brick', fac: { bay: 4.4, top: 'flat', on: 'a photograph of 1954' }, nm: 'Smith Hall', note: 'Built in 1947, first for athletes.' },
  '15': { y: 1947, lv: 4, look: 'brick', nm: 'Towers Hall' },
  '16': { y: 1947, lv: 4, look: 'brick', fac: { bay: 3.06, ww: 0.41, top: 'flat', on: 'a photograph of 1954' }, nm: 'Glenn Hall' },
  '93': { y: 1961, lv: 4, look: 'buff', nm: 'Hanson Hall' },
  '90': { y: 1961, lv: 4, look: 'buff', nm: 'Field Hall', src: 'GT Campus Historic Preservation Plan, 2009; Georgia Tech Housing' },
  '91': { y: 1961, lv: 4, look: 'buff', nm: 'Matheson Hall', src: 'GT Campus Historic Preservation Plan, 2009; Georgia Tech Housing' },
  '92': { y: 1961, lv: 4, look: 'buff', nm: 'Perry Hall', src: 'GT Campus Historic Preservation Plan, 2009; Georgia Tech Housing' },
  '94': { y: 1961, lv: 4, look: 'buff', nm: 'Hopkins Hall', src: 'GT Campus Historic Preservation Plan, 2009; Georgia Tech Housing' },
  '134': { lv: 3, look: 'brick', nm: 'Stein and Goldin Houses' },
  '9': { lv: 3, look: 'deck', nm: 'Burge Parking Deck' },
  '8': { lv: 5, look: 'deck', nm: 'Peters Parking Deck' },
  // the core: library, classrooms, student center
  '77': { y: 1953, lv: 4, look: 'buff', nm: 'Price Gilbert Library', note: 'The library from 1953; designed by Bush-Brown, Gailey & Heffernan. Renewed with Crosland Tower in 2018–2020.' },
  '100': { y: 1968, lv: 8, look: 'concrete', nm: 'Crosland Tower', was: [[1985, 'Graduate Addition (the library’s)']], note: 'The library’s Graduate Addition, completed in 1968 and named for Dorothy Crosland in 1985.' },
  '75': { lid: { clean: 1, z: [[[-1467, -4028, -1473, -3659, -1007, -3655, -1007, -3837, -912, -3837, -912, -3859, -931, -3859, -930, -3914, -902, -3914, -904, -4027], 132], [[-1025, -3912, -1385, -3915, -1394, -3730, -1025, -3727], 159]] }, lv: 3, look: 'modern', nm: 'Architecture West' },
  '76': { y: 1952, lv: 3, look: 'modern', nm: 'Architecture East', note: 'The Architecture Building of 1952, the first home of the College of Architecture.' },
  '2': { y: 1959, lv: 4, look: 'buff', nm: 'Skiles Building', note: 'Built in 1959 for the humanities and mathematics.' },
  '85': { y: 1961, lv: 4, look: 'buff', nm: 'Van Leer Building', note: 'The Electrical Engineering Building, occupied in January 1962; named for President Blake Van Leer.' },
  '86': { y: 1964, lv: 4, look: 'buff', nm: 'Bunger-Henry Building', note: 'Chemical engineering; named for Harold Bunger and Arthur V. Henry.' },
  '81': { y: 1967, lv: 4, look: 'concrete', nm: 'Howey Physics Building', src: 'GT Campus Historic Preservation Plan, 2009' },
  '84': { lv: 3, look: 'concrete', nm: 'Weber SST I' },
  '98': { lv: 3, look: 'concrete', nm: 'Weber SST III' },
  '103': { lv: 4, look: 'concrete', nm: 'Boggs Building', note: 'Built for chemistry.' },
  '111': { y: 1969, lv: 4, look: 'concrete', nm: 'Mason Building', note: 'Civil engineering; built in 1969, renovated in 2013.' },
  '104': { y: 1970, lv: 3, look: 'concrete', nm: 'Student Center', note: 'Opened in 1970 for a campus of 7,000 students. Its east half, the Commons, gave way to a new wing of 2022, and the whole was named for John Lewis.' },
  '54': { lv: 4, look: 'deck', nm: 'Student Center Parking Deck' },
  '123': { lv: 3, look: 'brick', nm: 'Flag Building' },
  '124': { y: 1992, lv: 3, look: 'brick', nm: 'Ferst Center for the Arts' },
  '55': { lv: 2, look: 'concrete', nm: 'Instructional Center' },
  '56': { lv: 4, look: 'concrete', nm: 'Groseclose Building' },
  '57': { lv: 3, look: 'concrete', nm: 'ISyE Annex' },
  '145': { lv: 2, look: 'brick', nm: 'Allen Sustainable Education Building' },
  '60A': { lv: 2, look: 'modern', nm: 'Caddell Building', note: 'A Naval Reserve motor pool of the 1950s, rebuilt in glass under a canopy of steel slats for the School of Building Construction; dedicated in April 2015.' },
  '166': { y: 2011, lv: 5, look: 'brickglass', roof: 'green', nm: 'Clough Commons', note: 'The G. Wayne Clough Undergraduate Learning Commons, dedicated on 24 September 2011, with a green roof.' },
  // research: the 1980s and after
  '50': { lv: 3, look: 'brick', nm: 'College of Computing Building' },
  '66': { lv: 3, look: 'brick', nm: 'Cherry Emerson Building' },
  '95': { y: 1988, lv: 3, look: 'brick', nm: 'Pettit Microelectronics Building' },
  '153': { y: 2006, lv: 4, look: 'brickglass', nm: 'Klaus Advanced Computing Building', note: 'Opened on 26 October 2006; Chris Klaus gave $15 million toward it in 2000.' },
  '126': { y: 1990, lv: 3, look: 'brick', nm: 'Manufacturing Research Center' },
  '135': { y: 1995, lv: 4, look: 'brick', nm: 'MRDC', note: 'The Manufacturing Related Disciplines Complex, opened in 1995.', src: 'Woodruff School of Mechanical Engineering' },
  '144': { y: 2000, lv: 4, look: 'brick', nm: 'Love Manufacturing Building', note: 'MRDC II, completed in August 2000 and dedicated in 2001.' },
  '146': { y: 1999, lv: 4, look: 'brickglass', nm: 'Petit Biotechnology Building', note: 'Home of the Parker H. Petit Institute for Bioengineering and Bioscience; it opened in 1999.', src: 'Parker H. Petit Institute for Bioengineering and Bioscience (Wikipedia)' },
  '165': { lv: 4, look: 'brick', nm: 'Whitaker Building' },
  '147': { y: 2003, lv: 4, look: 'brick', nm: 'Ford ES&T Building', note: 'The Ford Environmental Science and Technology Building, completed in 2003.', src: 'GT School of Civil and Environmental Engineering' },
  '167': { lv: 4, look: 'brick', nm: 'Molecular Science and Engineering Building' },
  '181': { y: 2009, lv: 4, look: 'glass', nm: 'Marcus Nanotechnology Building', note: 'Opened on 24 April 2009 on the site of the Electronics Research Building (1965–2007).' },
  '148': { lv: 5, look: 'deck', nm: 'North Campus Parking Deck' },
  '61': { lv: 3, look: 'concrete', nm: 'GTRI North Building' },
  '61A': { lv: 3, look: 'concrete', nm: 'GTRI South Building' },
  '99': { lv: 4, look: 'concrete', nm: 'Baker Building' },
  '790': { lv: 4, look: 'brick', nm: 'Centennial Research Building' },
  '791': { lv: 2, look: 'brick', nm: 'Landon Learning Center' },
  '129': { lv: 5, look: 'brick', nm: 'Paper Tricentennial Building' },
  '125': { lv: 3, look: 'concrete' },
  // athletics
  '73': { y: 2012, lid: { z: roofs(-19.416) }, look: 'modern', nm: 'McCamish Pavilion', note: 'Alexander Memorial Coliseum (1956) rebuilt round its 32-rib steel dome and reopened in 2012.' },
  '73A': { lv: 3, look: 'brick' },
  '73B': { lv: 2, look: 'brick', nm: 'Zelnak Basketball Center' },
  // a practice hall: one tall space under its roof, a band of windows high up
  '200': { lv: 1, storey: 26, look: 'shed', nm: 'Brock Indoor Practice Facility' },
  '196': { lv: 2, look: 'brick', nm: 'Mewborn Field building' },
  // (the east wing, its north-east corner and the south wing: a building site on the county's
  // photograph of 2003, standing on that of 2005, where a pyramid-roofed hall and an air dome stood
  // in 2000 (TRACED crcnorth00, crcdome00); the natatorium and the flat-roofed block east of it
  // stand on that of 2000. The Fact Books' 2001 for building 160 is neither. evidence: the
  // photographs of 2000, 2003 and 2005 with today's outline and lidar roofs on them, 3 December 2026)
  '160': { y: 1996, lv: 4, look: 'concrete', nm: 'Campus Recreation Center', note: 'Home of the Aquatic Center built for the swimming and diving of the 1996 Olympics.',
    stages: { whole: 2005, note: 'The natatorium of 1996 and the flat-roofed block east of it stand on Fulton County’s aerial photograph of 2000. The east wing and the south wing are a building site on the photograph of 2003 and stand on that of 2005, on the ground of a pyramid-roofed hall and an air dome; the building is drawn whole from 2005. (The Fact Books give 2001 for building 160.)',
      units: [{ y: 1996, boxes: [[-935, -385, -810, -297], [-810, -365, -805, -284], [-805, -349, -783, -284]] }] } },
  '162': { lv: 5, look: 'deck', nm: 'CRC Parking Deck' },
  '33': { lv: 3, look: 'oldbrick', nm: 'O’Keefe Building', note: 'Built as O’Keefe School and later taken over by Georgia Tech.' },
  '33A': { lv: 2, look: 'brick', nm: 'O’Keefe Gymnasium' },
  '33B': { lv: 1, look: 'brick' },
  '33C': { lv: 1, look: 'brick' },
  // West Campus
  '106': { y: 1969, lv: 3, look: 'buff', nm: 'Fulmer Hall' },
  '107': { y: 1969, lv: 4, look: 'buff', nm: 'Hefner Hall' },
  '110': { y: 1969, lv: 4, look: 'buff', nm: 'Folk Hall' },
  '105': { lv: 2, look: 'buff', nm: 'Commander Building' },
  '117': { lv: 3, look: 'buff', nm: 'Freeman Hall' },
  '118': { lv: 3, look: 'buff', nm: 'Montag Hall' },
  '119': { y: 1972, lv: 4, look: 'buff', nm: 'Fitten Hall' },
  '115': { lid: { clean: 1, z: [[[-9073, -5872, -8885, -5866, -8869, -6404, -8945, -6407, -8976, -6407, -8976, -6376, -9058, -6373], 99], [[-8976, -6380, -8976, -6544, -9139, -6545, -9144, -6380], 93], [[-8976, -6407, -8945, -6407, -8944, -6446, -8976, -6446], 79], [[-8976, -6446, -8944, -6446, -8942, -6514, -8976, -6515], 50], [[-9114, -6545, -9173, -6546, -9172, -6585, -9113, -6583], 39], [[-9144, -6380, -9178, -6381, -9180, -6342, -9120, -6340, -9119, -6375], 39], [[-8946, -6153, -8940, -6170, -8938, -6246, -8950, -6258, -8975, -6259, -8993, -6255, -8998, -6237, -9001, -6162, -8989, -6149], 127]] }, lv: 2, look: 'oldbrick', nm: 'Couch Building', note: 'Built as Couch School; now the School of Music.' },
  '116': { y: 1984, lv: 5, look: 'brick', nm: 'Woodruff Hall' },
  '116A': { y: 1984, lv: 2, look: 'brick', nm: 'Woodruff Dining Hall' },
  '130': { y: 1996, lv: 5, look: 'brick', nm: 'Eighth Street Apartments', note: 'Built for the 1996 Olympic Village.' },
  '131': { y: 1996, lv: 5, look: 'brick', note: 'Built for the 1996 Olympic Village.' },
  '133': { lv: 4, look: 'brick' },
  '133A': { lv: 4, look: 'brick' },
  '64': { y: 1996, lv: 5, look: 'brick', nm: 'Nelson-Shell Hall', note: 'Built for the 1996 Olympic Village.' },
  '65': { y: 1996, lv: 5, look: 'brick', nm: 'Zbar Hall', note: 'Built for the 1996 Olympic Village.' },
  '65A': { y: 1996, lv: 5, look: 'brick', nm: 'Maulding Hall', note: 'Built for the 1996 Olympic Village.' },
  '139': { lv: 5, look: 'deck', nm: 'Curran Street Parking Deck' },
  '177': { lv: 3, look: 'brick', nm: 'Stamps Health Services' },
  '177J': { lv: 1, look: 'brick' },
  '20': { lv: 1, look: 'shed', nm: 'WREK transmitter' },
  '71': { y: 1949, lv: 2, look: 'house', roof: 'hip', nm: 'President’s House', note: 'Completed on Tenth Street in 1949 for President Blake Van Leer.', src: 'Georgia Tech Alumni Association' },
  '71A': { lv: 1, look: 'house', roof: 'gable' },
  '52': { y: 1992, lv: 6, look: 'brick', nm: 'Graduate Living Center' },
  '180': { lv: 5, look: 'brick', nm: 'Tenth and Home' },
  '182': { lv: 5, look: 'deck' },
  // North Avenue Research Area and service buildings
  '136': { lv: 2, look: 'shed' }, '149': { lv: 2, look: 'shed' }, '151': { lv: 2, look: 'shed' },
  '158': { lv: 2, look: 'shed' }, '159': { lv: 2, look: 'shed' }, '163': { lv: 2, look: 'shed' },
  '780': { lv: 2, look: 'shed' }, '137': { lv: 3, look: 'concrete' }, '138': { lv: 2, look: 'shed' },
  '156': { lv: 2, look: 'concrete' }, '184': { lv: 2, look: 'concrete' }, '164': { lv: 2, look: 'brick' },
  '142': { lv: 2, look: 'brick' }, '32': { lv: 1, look: 'shed' }, '67': { lv: 1, look: 'shed' },
  '67A': { lv: 1, look: 'shed' }, '83C': { lv: 1, look: 'shed' }, '161': { lv: 1, look: 'shed' },
  '152': { lv: 2, look: 'house' }, '155': { lv: 2, look: 'house' }, '155B': { lv: 4, look: 'concrete' },
  '168': { lv: 1, look: 'brick' }, '185': { lv: 1, look: 'shed' }, '189': { lv: 1, look: 'shed' },
  '198': { y: 1941, lv: 2, look: 'concrete', roof: 'hip', roofC: '8fa99c', nm: 'Academy of Medicine', note: 'The Medical Association of Atlanta’s neoclassical hall of 1941, now Georgia Tech’s.' },
  '720': { y: 1927, overPlan: true, src: 'Georgia Tech Campus Historic Preservation Plan Update (2023); Georgia Tech Fact Books', note: 'A bungalow of 1927, remade in 1946 by the architect Paul Heffernan as his own modern house. Drawn as remade.', lv: 1, look: 'house', roof: 'gable', nm: 'Heffernan House' },
  // Technology Square, across the Connector
  '170': { y: 2003, lv: 4, look: 'brickglass', nm: 'Global Learning Center' },
  '171': { y: 2003, lv: 8, look: 'brickglass', nm: 'Georgia Tech Hotel' },
  '172': { y: 2003, lv: 4, look: 'brickglass', nm: 'Scheller College of Business' },
  '172A': { y: 2003, lv: 3, look: 'brickglass', nm: 'Barnes & Noble at Georgia Tech' },
  '173': { y: 2003, lv: 4, look: 'brickglass', nm: 'Economic Development Building' },
  '174': { y: 2003, lv: 5, look: 'deck', nm: 'Technology Square Parking Deck' },
  '175': { y: 2003, lv: 5, look: 'brickglass', nm: 'TSRB' },
  '176': { lv: 14, look: 'glass', nm: 'Centergy One' },
  '190': { y: 1996, lv: 5, look: 'deck' },
  '191': { y: 1996, look: 'brick', nm: 'North Avenue Apartments', note: 'Built as part of the 1996 Olympic Village.' },
  '191A': { y: 2011, yt: 'autumn 2011', lv: 2, look: 'brick', nm: 'North Avenue Dining Hall', src: 'Juneau Construction; Patch; Fulton County aerial photographs (not there in 2008, going up in 2010)', note: 'Added at the foot of the apartments’ north building.', lid: { t: 50 } },   // (lid: its outline takes in the ground under the apartments' north wing, whose roof the survey's zones had given it a second time)
};

// Greek houses and campus ministries: the look for all; years only where a source gives one
// (the rest appear from the first map that shows them). Many chapters rebuilt their houses in
// the years before the 1996 Olympics (Georgia Tech Sorority and Fraternity Life), so a chapter's
// "since" year is the year it has had a house on that lot, not always today's building.
const GREEK = { lv: 2, look: 'house', roof: 'hip' };
for (const n of ['300', '302', '303', '304', '305', '307', '308', '309', '310', '311', '312', '314', '315', '316', '317', '318', '319', '320', '321', '322', '323', '324', '325', '326', '327', '328', '329A', '330', '331', '332', '333', '334', '335', '336', '337', '338', '341', '343', '344', '346', '362']) BY_NUM[n] = { ...GREEK };
Object.assign(BY_NUM, {
  '304': { ...GREEK, y: 1929, note: 'The Omega Chapter of Chi Phi’s house at 720 Fowler Street, built from June 1928 to the autumn of 1929 to designs by William Parsons, a 1922 graduate of the architecture school; Tudor Revival. On the National Register of Historic Places since 1982.', src: 'National Register of Historic Places (Omega Chapter of the Chi Phi Fraternity)' },
  '303': { ...GREEK, y: 1926, yt: 'a Beta house on Fowler since 1926', note: 'Beta Theta Pi built its house on Fowler Street in 1926, starting the fraternities’ move to Fowler from the Williams and Spring Street area; the chapter is at 764 Fowler Street. Whether today’s building is the 1926 house is not recorded here.', src: 'Omega Chapter of the Chi Phi Fraternity (Wikipedia, from its National Register nomination)' },
  '314': { ...GREEK, y: 1945, yt: 'the 1940s', note: 'Phi Delta Theta’s house at 734 Fowler Street. The National Register nomination of the Chi Phi house next door (1982) gives the Phi Delta Theta house to its north as built in the 1940s (shown from 1945); whether today’s building is that house is not recorded here.', src: 'National Register nomination of the Chi Phi house (1982)' },
  '315': { ...GREEK, noMap: true, air: [2015, 2012], note: 'Phi Gamma Delta (FIJI) at 841 Fowler Street: brick and stucco round a raised terrace, with a round tower in the corner. It took the place of the chapter’s house of 1962.', src: 'Fulton County aerial photographs of 2012 (the earlier house) and 2015; the builders’ photograph (Hodges & Hicks, general contractors)' },
  '316': { ...GREEK, y: 1972, note: 'Phi Kappa Sigma’s house at 783 Techwood Drive, built and opened in 1972; remodelled for the 1996 Olympics. The chapter’s page in the 1972 Blue Print, photographed in 1971, holds a mock funeral with a tombstone for the “Old House — R.I.P. 1948-1971”; where that house stood is not recorded here.', src: 'Phi Kappa Sigma housing corporation (gtskulls.org); the Blue Print 1972, p. 406' },
  '300': { ...GREEK, roof: 'flat', noMap: true, air: [2018, 2017], note: 'Alpha Epsilon Pi’s house at 714 Techwood Drive. The chapter chose in 2016 to rebuild; its new house was going up on the county’s photograph of 2018.' },
  '319': { ...GREEK, noMap: true, air: [2010, 2008], note: 'Phi Sigma Kappa’s house at Techwood Drive and Fifth Street, in place of a smaller flat-roofed one.' },
  '328': { ...GREEK, y: 2003, note: 'Theta Chi’s house on Techwood Drive, built in 2003. The county’s aerial photographs show its building site in 2003; the chapter’s earlier house, round a courtyard with a swimming pool, stood on this ground until then.', src: 'Theta Chi chapter page (Georgia Tech Engage); Fulton County aerial photographs of 2000 and 2003' },
  '334': { ...GREEK, y: 1995, yt: 'begun 1995', note: 'Alpha Delta Pi (Zeta Omicron) took its first house on campus, a house of 1932, in 1980, and began this new house in 1995.', src: 'Alpha Delta Pi, Zeta Omicron chapter history' },
  '335': { ...GREEK, y: 2018, note: 'Delta Chi’s house at 176 Fifth Street, finished in 2018 in place of the chapter’s house of 2005 on the same lot. Before 2005 the chapter lived in a house of 1920 that it bought in 1997.', src: 'Georgia Tech Delta Chi (gtdeltachi.com)' },
  '318': { ...GREEK, by: 2002, note: 'Phi Kappa Theta’s house at 800 Fowler Street.', src: 'reported by someone who knew the campus: the Fowler Street fraternity houses stood before 2003' },
  '302': { ...GREEK, by: 1972, note: 'Alpha Tau Omega, the first fraternity at Georgia Tech (1888), at 205 Fourth Street. Georgia Tech’s campus map of 1972 draws this house in today’s outline, so it stood by then; the archives also hold drawings for renovating it dated February 1992.', src: 'Georgia Tech campus map of 1972 (Georgia Tech Archives, Campus Map Collection VAC355); Georgia Tech Archives (house renovation drawings, 1992)' },
});
// Houses that Georgia Tech's campus map of 1972 draws in today's outline (the map was fitted to the
// campus and each house compared by eye: same shape, same place; tools/data/map1972_report.md).
// The map draws Georgia Tech's buildings filled and everyone else's in outline. It shows the
// houses stood by 1972, not when they went up.
const MAP72 = { by: 1972, src: 'Georgia Tech campus map of 1972 (Georgia Tech Archives, Campus Map Collection VAC355)' };
for (const [n, who] of [['308', 'Delta Tau Delta'], ['307', 'Delta Sigma Phi'], ['312', 'Lambda Chi Alpha'], ['323', 'Sigma Alpha Epsilon'], ['321', 'Psi Upsilon']]) {
  BY_NUM[n] = { ...GREEK, ...MAP72, note: `${who}’s house. Georgia Tech’s campus map of 1972 draws it in today’s outline, so it stood by then; when it went up is not recorded here.` };
}
BY_NUM['308'].storey = 2.7;     // (the front bar's eaves stand 5.4 m up on the survey of 2019, its roof is two storeys' wall high)
// The Blue Print yearbooks (SMARTech; the fraternity sections' text, read 3 December 2026) place
// five of these chapters on their lots before 1972: the 1985 volume prints each chapter's
// "Acquisition of present house", and earlier volumes the street. Where the chapter was on that
// lot from then to 1985 and the 1972 map draws today's outline there, the house stood by the
// earlier year (guidebook 4.9h). A chapter that moved, or a house rebuilt since, is left alone.
const BP = 'the Blue Print yearbooks (Georgia Tech Library, SMARTech)';
Object.assign(BY_NUM, {
  '307': { ...GREEK, by: 1955, src: `${BP}, 1955, 1956, 1966, 1981 and 1985; Georgia Tech campus map of 1972`,
    note: 'Delta Sigma Phi’s house on Fourth Street. The Blue Print of 1955 reports “the long-awaited opening of the new estate on Fourth Street” that winter (1954–55), that of 1956 the chapter’s first year in the new house, that of 1966 the chapter at 165 Fourth Street, that of 1981 the house’s 25th anniversary, and that of 1985 its acquisition in 1955. Georgia Tech’s campus map of 1972 draws today’s courtyard outline. Renovated in 1985–86.' },
});
// on the county's aerial photographs in today's outline, which the photograph comparison of
// gen_aerial.py had left undated (compared by eye, 3 December 2026)
const AIR = (y) => `Fulton County aerial photograph of ${y} (compared by eye)`;
Object.assign(BY_NUM, {
  '305': { ...GREEK, by: 2000, src: AIR(2000), note: 'Chi Psi’s house at 150 Fourth Street, on the county’s aerial photograph of 2000 in today’s outline. Before it the chapter had its lodge on Tenth Street (195 Tenth Street in 1954; a new lodge built there in 1967, the Blue Prints).' },
  '309': { ...GREEK, by: 2000, src: AIR(2000), note: 'Delta Upsilon’s house at 154 Fifth Street, on the county’s aerial photograph of 2000 in today’s outline. The chapter has been on this corner of Techwood Drive and Fifth Street since 1959; the Blue Print of 1977 reports an addition to its house finished that autumn. A smaller house stood here on the campus map of 1972.' },
  '336': { ...GREEK, by: 2000, src: AIR(2000), note: 'Pi Kappa Phi’s house at 220 Ferst Drive, on the county’s aerial photograph of 2000 in today’s outline. The ground was a playing field on the campus map of 1972; the Blue Print of 1978 reports a new house of the chapter dedicated that May, and that of 1993 plans for another: which of these this is is not recorded here.' },
  '362': { ...GREEK, by: 2005, src: AIR(2005), note: 'Phi Mu’s house at 260 Ferst Drive: an empty lot on the county’s aerial photographs of 2000 and 2003, the house in today’s outline on that of 2005.' },
  '318': { ...GREEK, by: 2000, src: `${AIR(2000)}; reported by someone who knew the campus`, note: 'Phi Kappa Theta’s house at 800 Fowler Street, on the county’s aerial photograph of 2000 in today’s outline. The ground was a playing field on the campus map of 1972; the chapter took a house in 1969 and was planning a new one in 1982 (the Blue Prints).' },
  // (`noMap`: the USGS maps of 1954–1983 draw a block on this lot, but it is the chapter's earlier
  // house, which the campus map of 1972 draws in another outline (LOST72 `sigmachi`), not today's)
  '324': { ...GREEK, by: 2000, noMap: true, src: AIR(2000), note: 'Sigma Chi’s house at 770 Techwood Drive, on the county’s aerial photograph of 2000 in today’s outline, with its rounded south-east end. The chapter’s earlier house of 1952 stood on this lot until then, in another outline (Georgia Tech’s campus map of 1972). When today’s house went up is not recorded here.' },
});
// on the county's aerial photograph of 2000 in today's outline (compared by eye; the photograph
// comparison of gen_aerial.py had left them undated)
for (const [n, who] of [['331', 'Alpha Chi Omega'], ['329A', 'Theta Xi']]) {
  BY_NUM[n] = { ...GREEK, by: 2000, src: 'Fulton County aerial photograph of 2000 (compared by eye)', note: `${who}’s house. It is on Fulton County’s aerial photograph of 2000, the earliest the county has, in today’s outline, so it stood by then; when it went up is not recorded here.` };
}

// The county's photographs of 2000, 2003, 2005, 2007, 2008, 2010, 2012, 2015 and 2017 laid side by side, building by building (30 December 2026, guidebook 4.36): six chapters'
// houses are younger than the years their lots go back to (their earlier houses are in TRACED: `ks57`, `agd00`, `tke00`, `spe64`, `pkt68`, `sn51`), and four buildings dated by
// the map data of 2009 stand on the photograph of 2000
const NINE = 'Fulton County aerial photographs of 2000 to 2017 (compared by eye)';
Object.assign(BY_NUM, {
  '311': { ...GREEK, noMap: true, air: [2015, 2012], src: NINE, note: 'Kappa Sigma’s house at the corner of Sixth and Fowler Streets, on the photograph of 2015. The chapter’s earlier house on this corner is still on that of 2012.' },
  '333': { ...GREEK, noMap: true, air: [2015, 2012], src: NINE, note: 'Alpha Gamma Delta’s house. Its walls were being laid on the photograph of 2012; the chapter’s earlier house is on that of 2010.' },
  '327': { ...GREEK, noMap: true, air: [2015, 2012], src: NINE, note: 'Tau Kappa Epsilon’s house. Its north half was being built anew on the photograph of 2012; the front half stands on that of 2000.' },
  '326': { ...GREEK, noMap: true, air: [2008, 2007], src: NINE, note: 'Sigma Phi Epsilon’s house at Fifth and Fowler Streets, in this form since 2008. On the photographs to 2007 a smaller, flat-roofed house stands here.' },
  '317': { ...GREEK, noMap: true, air: [2010, 2008], src: NINE, note: 'Phi Kappa Tau’s house on Fourth Street, on the photograph of 2010. The chapter’s house of 1968 is still on that of 2008.' },
  '325': { ...GREEK, noMap: true, air: [2008, 2007], src: NINE, note: 'Sigma Nu’s house at 750 Fowler Street. It was being built on the photograph of 2007 and stands on that of 2008; the chapter’s courtyard house is on that of 2005.' },
  '312': { ...GREEK, by: 1972, raised: { y: 2005 }, src: `Georgia Tech campus map of 1972 (Georgia Tech Archives, Campus Map Collection VAC355); ${NINE}`, note: 'Lambda Chi Alpha’s house. It stood by 1972. Its roof was flat on the photograph of 2003 and is pitched on that of 2005.' },
  '331': { ...BY_NUM['331'], stages: { whole: 2007, note: 'The east wing is first on the photograph of 2007.', units: [{ y: 2000, by: true, boxes: [[160, -270, 177.2, -236]] }] } },
  '338': { ...GREEK, air: [2000, 0], src: NINE }, '332': { ...BY_NUM['332'], air: [2000, 0], src: NINE }, '344': { ...BY_NUM['344'], air: [2000, 0], src: NINE }, '141B': { ...BY_NUM['141B'], air: [2000, 0], src: NINE },
});

// ---------------------------------------- by name (buildings without a number)
export const BY_NAME = {
  'Caldwell Residence Hall': { y: 1969, lv: 4, look: 'buff', nm: 'Caldwell Hall' },
  'Armstrong Residence Hall': { y: 1969, lv: 3, look: 'buff', nm: 'Armstrong Hall' },
  'Center Street Apartments': { y: 1996, lv: 5, look: 'brick' },
  'John Patrick Crecine Apartments': { y: 1996, lv: 5, look: 'brick', nm: 'Crecine Hall' },
  'Kendeda Building for Innovative Sustainable Design': { campus: true, y: 2019, lv: 2, look: 'modern', roof: 'solar', nm: 'Kendeda Building', note: 'Dedicated on 24 October 2019; designed by Lord Aeck Sargent with The Miller Hull Partnership to make more energy and collect more water than it uses. Certified a Living Building in 2021.' },
  'Rodger A. and Helen B. Krone Engineered Biosystems Building': { y: 2015, lv: 5, look: 'brickglass', nm: 'Engineered Biosystems Building', note: 'Opened in 2015 and dedicated on 11 September.' },
  'West Village Dining Commons': { campus: true, look: 'modern', nm: 'West Village' },
  'Exhibition Hall': { lv: 2, look: 'modern' },
  'The Pavilion': { lv: 1, look: 'modern' },
  "Jimmy John's": { lv: 1, look: 'modern' },
  "Dunkin'": { lv: 1, look: 'modern' },
  'Dalney Street Office Building': { lv: 4, look: 'modern' },
  'Dalney Street Parking Deck': { lv: 6, look: 'deck' },
  'Georgia Tech Police': { campus: true, noMap: true, air: [2020, 2018], lv: 2, look: 'modern', note: 'The Campus Safety Building at Tenth and Hemphill, on the site of a former church demolished in 2017.' },
  'Carbon Neutral Energy Solutions Lab': { lv: 2, look: 'modern' },
  'Science Square Labs': { lv: 7, look: 'glass' },
  'The Grace Residences': { lv: 8, look: 'modern' },
  "Veteran's Resource Center": { lv: 1, look: 'house' },
  'Environmental Science, Health, and Safety': { lv: 2, look: 'shed' },
  'Capital Assets Accounting Staging': { lv: 1, look: 'shed' },
  'Ken Byers Tennis Complex': { campus: true, look: 'shed', air: [2015, 2012], note: 'Indoor courts under one curved white roof. The county’s photographs of 2000 to 2012 show open courts on this ground.' },
  'Wardlaw Center': { y: 1988, lv: 4, look: 'brick', hide: true, nm: 'Wardlaw Center', note: 'Finished in 1988 at the south end of the stadium, where the south stands stood until 1985.', src: 'History of the Georgia Institute of Technology (Wikipedia)' },
  'Hayes and Gray Houses': { lv: 3, look: 'brick' },
  'Glenn-Towers Connector': { lv: 2, look: 'modern' },
  'Alpha Phi': GREEK,   // (Phi Mu has a building number: BY_NUM['362'])
  'Kappa Alpha Theta': { ...GREEK, lv: 3, y: 2019, note: 'Kappa Alpha Theta’s three-storey house, completed in 2019.', src: 'Treanor (architects)' },
  'George Tower | Scheller Tower': { y: 2026, look: 'glass', nm: 'Scheller Tower', note: 'Part of the third phase of Technology Square, completed in 2026.' },
  'CODA': { y: 2019, lv: 21, look: 'glass', nm: 'Coda', note: 'Opened in May 2019: John Portman & Associates’ 21-storey tower for computing research and companies, keeping the front of the Crum & Forster Building.' },
  'High Performance Computing Center': { y: 2019, lv: 5, look: 'glass', nm: 'Coda data center' },
  'Crum and Forster Building': { y: 1928, look: 'oldbrick', lv: 2, nm: 'Crum & Forster Building (front)', note: 'The front third of the 1928 office building, kept when the rest was demolished in 2013 for Coda.' },
  'Shirley Clements Mewborn Field': { lv: 2, look: 'brick' },
  // landmarks round the campus
  'The Varsity': { y: 1928, yt: '1928 is the business’s year; its move to North Avenue is not dated here', lv: 1, look: 'modern', wall: 'ece3c6', note: 'It opened in 1928 on Luckie Street and moved here as it grew. The outline is today’s building. Its walls are drawn cream, as a photograph of the west side shows them (Wikimedia Commons). The V sign on its pole is drawn where the lidar survey of 2019 measures it (its board 11.5 m above the lot, its taller wing 14.1 m), in the form and colours of that photograph, and shown from 2016, the photograph’s year: when it was put up is not recorded here.' },
  'Bank of America Plaza': { y: 1992, note: 'At 312 m the tallest building in the South.' },
  'One Coca-Cola Plaza': {},
  'Coca-Cola USA Building': {},
  'Fox Theatre': { y: 1929, look: 'buff' },
  'Federal Reserve Bank of Atlanta': { y: 2001 },
  'NCR Global Headquarters': {},
  'Square on 5th': { y: 2015 },
  'Renaissance Atlanta Midtown Hotel': {},
  'Biltmore Innovation Center': { y: 1924, look: 'brick', nm: 'The Biltmore', note: 'The Atlanta Biltmore hotel of 1924.' },
  'Turner Broadcasting System': {},
  'Alexan on 8th': {}, 'Nine15 Midtown': {}, 'University House Apartments': { y: 2015 },
  'Modera Midtown': {}, 'Hub Atlanta': {}, 'The Standard': { y: 2018, note: 'Student housing; it opened to residents in 2018, later than planned.' },
  'Elevance Health Technology Center': {}, 'Rambler Atlanta': {}, 'Spire': {},
  'Crest On Peachtree': {}, 'Trace Midtown': {}, 'Midcity Lofts': {},
  'Biltmore at Midtown Apartments': {}, '10 10th': {}, 'MAA Midtown': {},
  '77 12th Street': {}, 'Southern Company Gas': {}, 'Home2 Suites by Hilton Atlanta Midtown': {},
  'The Mark Atlanta': {}, 'Momentum Midtown': {}, 'Kinetic': {},
  'Ten Twenty Spring': {}, '100 Midtown Student Apartments': {}, 'Inspire Atlanta 1': {},
  'Inspire Atlanta 2': {}, 'Inspire Atlanta 3': {}, 'Hampton Inn Atlanta-Georgia Tech Downtown': {},
  'Arthur M. Blank Family Youth YMCA': {}, 'Paloma West Midtown (building 2)': {}, 'Paloma West Midtown (Building 1)': {},
  '765 Echo': {}, 'The Rive Atlanta': {}, 'Centergy Parking Deck': {},
  'Cotting Court Midtown': { y: 2001 }, 'Peachtree Lofts': {}, 'Plaza Midtown': {},
  'Midtown Center': { y: 2001 }, 'Tower Square': { y: 1980 }, 'The Exchange at Tower Square': {},
  'AT&T Midtown Center II': { y: 2002 }, 'Circa 730': {}, 'Windsor Over Peachtree': { y: 1964 },
  '712 West Peachtree': { y: 2020 }, 'The Connector Apartments': { y: 2021 }, 'Sora at Spring Quarter': { y: 2024 },
  'Midtown Transit Station': {}, 'North Avenue Train Station': { y: 1981 },
};

// ---------------------------------------- lost buildings (no longer on the map)
// at: centre [x, z]; w × d (m) along / across rot (degrees from east, anticlockwise
// seen from above); positions from where the sources say they stood. `map`: the
// outline is taken from the USGS topographic maps (data/topo.json, the shape of that
// kind), which replaces the approximate box.
// Houses on Georgia Tech's campus map of 1972 (Georgia Tech Archives, Campus Map Collection
// VAC355) that stand no longer: traced by eye from the fitted map (gen_map1972.py; 5.8 m west and
// 4.5 m north of where the map draws them, its local offset on the fraternity row) and checked on
// Fulton County's aerial photograph of 2000. The map has no labels, so whose house each was is not
// recorded; when it went up is not either (shown from 1972, when it stood). `g`: the year by which
// it was gone, and `gt` the evidence (tools/data/map1972_report.md).
export const LOST72 = [
  { id: 'du72', ring: [[227.0, -464.0], [235.5, -464.0], [235.5, -460.5], [239.5, -460.5], [239.5, -442.5], [226.5, -442.5]], g: 2000,
    gt: 'by 2000 (the present house stands on its ground on the county’s aerial photograph of 2000)',
    note: 'A house on the lot of today’s Delta Upsilon house, drawn on Georgia Tech’s campus map of 1972; by the county’s aerial photograph of 2000 the present, larger house stood on its ground. The map has no labels, so whose house it was then is not recorded here, nor its height.' },
  { id: 'ka72', ring: [[261.8, -468.5], [286.5, -468.5], [286.5, -462.0], [288.0, -462.0], [288.0, -457.0], [286.5, -457.0], [287.0, -430.0], [278.0, -430.0], [278.0, -426.5],
    [269.0, -426.5], [269.0, -430.5], [265.0, -430.5], [265.0, -451.5], [263.0, -451.5], [263.0, -463.5], [261.8, -463.5]],
    hole: [[272.5, -461.0], [280.0, -461.0], [280.0, -453.0], [272.5, -453.0]], roof: 'flat', g: 2000,
    gt: 'by 2000 (its ground is a car park and a smaller building on the county’s aerial photograph of 2000)',
    note: 'A large house round a courtyard at the corner of Fifth Street, on the lot of today’s Kappa Alpha house, drawn on Georgia Tech’s campus map of 1972. By the county’s aerial photograph of 2000 its northern half was a car park and a smaller building stood to the south-west. The map has no labels, so whose house it was is not recorded here, nor its height.' },
  // (traced on the county's photograph of 2000, not on the map: the map's courtyard building here
  // is the same house; `by`, `nm`, `src`: a record gives an earlier year and the name)
  { id: 'thetachi', by: 1957, nm: 'ΘΧ', full: 'Theta Chi (former house)',
    ring: [[206.5, -566.5], [231.0, -566.5], [231.0, -537.0], [206.5, -537.0]],
    hole: [[214.5, -559.5], [222.5, -559.5], [222.5, -545.5], [214.5, -545.5]], roof: 'flat', g: 2002,
    gt: 'before 2003 (a building site on the county’s aerial photograph of 2003; Theta Chi’s present house of 2003 stands on its ground)',
    src: 'the Blue Print yearbooks of 1985 and 1993 (Georgia Tech Library, SMARTech); Georgia Tech campus map of 1972; Fulton County aerial photographs of 2000 and 2003 (outline traced on that of 2000, good to about 2 m)',
    note: 'Theta Chi’s house on Techwood Drive before today’s: a flat-roofed house round a courtyard with a swimming pool in it, on the county’s aerial photograph of 2000. The Blue Print of 1985 gives the chapter’s “acquisition of present house” as 1957, and that of 1993 tells how the brothers threw each other into the pool when the house round it was finished; Georgia Tech’s campus map of 1972 draws the courtyard building here. Its height is not recorded here.' },
  // (traced on the map: on this block the map's drawing sits 8 m east and 2 m south of the
  // footprints of four houses it draws in today's outlines (ΔΣΦ, ΦΚΤ, ΛΧΑ, ΦΚΣ), and the ring is
  // moved back by that; good to about 2 m. The flat roofs and dark brick walls are the photograph of 1953's)
  { id: 'sigmachi', by: 1952, nm: 'ΣΧ', full: 'Sigma Chi (former house)',
    ring: [[230.8, -355.8], [245.2, -344.0], [230.6, -325.4], [216.0, -337.6]], roof: 'flat', look: 'brick', g: 2000,
    gt: 'by 2000 (Sigma Chi’s present house stands on its ground on the county’s aerial photograph of 2000)',
    src: 'the Blue Print yearbooks of 1952, 1953, 1969 and 1985 (Georgia Tech Library, SMARTech); Georgia Tech campus map of 1972 (outline); USGS topographic maps of 1954–1983; Fulton County aerial photograph of 2000',
    note: 'Sigma Chi’s house at the corner of Techwood Drive and Fourth Street before today’s. The Blue Print of 1952 reports the chapter “opening the door to their new house on Techwood and Fifth Streets” that year, and that of 1953 its first year “in the new house located at the corner of Techwood and Fourth Streets”, with a photograph of it: a modern brick house with flat roofs and a glazed entrance. That of 1969 places the chapter at 770 Techwood, and that of 1985 gives the “acquisition of present house” as 1952. The USGS maps of 1954–1983 draw a building on this lot, and Georgia Tech’s campus map of 1972 this plain block of about 19 by 23 m. By the county’s aerial photograph of 2000 today’s house stood on its ground. Its height is not recorded here.' },
];

// Buildings read off a registered picture of their years (evidence/<precinct>/rectified) that no
// other source in the model records: shown from the picture's year (`y`: "stood by then", never a
// building year), in the outline traced on it. `nm` only where a source names it; `map`: the id of
// the USGS map shape this replaces (data/topo.json), which then gives the years it was last seen;
// `g`, `gt`: the year it was gone by and the evidence, where there is no such shape.
// Architecture West's outside stair and the terrace over its south door: two lanes either side of a wall, round landings at both ends, in slabs ([x, z] corners, a height each). The survey of 2019 has the terrace's floor (8.8 m),
// the county's photograph of 2012 the round end; the flights and their walls are a photograph's, its heights held on the terrace, the roofs and the ground
const awStair = (() => {
  const X = -97, R = 1.8, S = -369, N = -374.4, out = [], half = (s, f0, f1, k = 8) => Array.from({ length: k + 1 }, (_, i) => { const a = ((f0 + ((f1 - f0) * i) / k) * Math.PI) / 180; return [X + R * Math.cos(a), (s > 0 ? S : N) + s * R * Math.sin(a)]; });
  const rail = (P) => { for (let i = 0; i + 1 < P.length; i++) { const [a, b] = [P[i], P[i + 1]], L = Math.hypot(b[0] - a[0], b[1] - a[1]), ex = (-(b[1] - a[1]) / L) * 0.16, ez = ((b[0] - a[0]) / L) * 0.16; out.push({ ring: [[a[0], a[1]], [b[0], b[1]], [b[0] - ex, b[1] - ez], [a[0] - ex, a[1] - ez]], top: [a[2] + 1, b[2] + 1, b[2] + 1, a[2] + 1], thick: 1.55 }); } };
  const lane = (x0, x1, yS, yN) => out.push({ ring: [[x0, S], [x1, S], [x1, N], [x0, N]], top: [yS, yS, yN, yN], thick: 0.4 }), round = (s, y) => { const ring = half(s, 0, 180); out.push({ ring, top: ring.map(() => y), thick: 0.4 }); };
  for (const [y0, y1, y2, end] of [[0.45, 2.5, 4.6, 180], [4.6, 6.7, 8.8, 90]]) {
    lane(X - R, X - 0.15, y1, y0); lane(X + 0.15, X + R, y1, y2); round(1, y1); round(-1, y2);
    rail([[X - R, N, y0], [X - R, S, y1], ...half(1, 180, 0).map((q) => [...q, y1]), [X + R, N, y2], ...half(-1, 0, end).slice(1).map((q) => [...q, y2])]);
  }
  rail([[-96.9, -376.1, 8.8], [-96.4, -376.1, 8.8], [-96.4, -383.7, 8.8]]);
  return { ring: [[-100.7, -383.7], [-96.4, -383.7], [-96.4, -375.9], [-100.7, -375.9]], top: [8.8, 8.8, 8.8, 8.8], thick: 0.85, more: out };
})();
// Phi Gamma Delta's present house (w42726143), off the lidar survey of 2019 metre by metre and the builders' photograph from Fowler Street: a hipped roof over two wings, long dormers
// under its ridges, the round tower in the corner, the porch under the roof's own eave, the pergola, the terrace's brick wall. Heights over the house's base.
const FIJI = { of: 'w42726143', nm: 'ΦΓΔ', full: 'Phi Gamma Delta', y: 2015, lv: 1, look: 'modern', src: 'The lidar survey of 2019; the builders’ photograph from Fowler Street', note: '' };
const box4 = (x0, z0, x1, z1) => [[x0, z0], [x1, z0], [x1, z1], [x0, z1]], round = (x, z, r, n = 8) => Array.from({ length: n }, (_, i) => [x + r * Math.cos((2 * Math.PI * (i + 0.5)) / n), z + r * Math.sin((2 * Math.PI * (i + 0.5)) / n)]);
// a dormer: its face from a to b (level at y), its roof rising to `top` over c, d (behind b, a)
const dormer = (a, b, c, d, foot, y, top) => ({ ring: [a, b, c, d], minH: foot, h: y, roof: 'hip', rise: top - y, skel: { eave: [a, b, c, d], e: y, f: [[[a[0], y, a[1]], [b[0], y, b[1]], [c[0], top, c[1]], [d[0], top, d[1]]]], g: [[[b[0], y, b[1]], [c[0], y, c[1]], [c[0], top, c[1]]], [[a[0], y, a[1]], [d[0], y, d[1]], [d[0], top, d[1]]]] } });
export const HAND_ROOF = {
  w42726143: { on: 'the lidar survey of 2019', u: [{ kind: 'hip', e: 79, top: 126, ring: [1256, -5690, 1536, -5690, 1536, -5403, 1412, -5403, 1412, -5550, 1256, -5550], eave: [1244, -5700, 1547, -5700, 1547, -5391, 1401, -5391, 1401, -5515, 1244, -5515], g: [], f: [
    [1244, -5700, 80, 1547, -5700, 80, 1474, -5607, 126, 1290, -5607, 126], [1547, -5700, 80, 1547, -5391, 80, 1474, -5436, 126, 1474, -5607, 126], [1547, -5391, 80, 1401, -5391, 80, 1474, -5436, 126],
    [1401, -5391, 80, 1401, -5515, 80, 1474, -5607, 126, 1474, -5436, 126], [1401, -5515, 80, 1244, -5515, 80, 1290, -5607, 126, 1474, -5607, 126], [1244, -5515, 80, 1244, -5700, 80, 1290, -5607, 126]] }] },
};

export const TRACED = [
  { ...FIJI, id: 'fijidormers', front: 'fijidormer', wall: 'a18a70', ...dormer([130, -567], [151, -567], [147.4, -560.75], [130, -560.75], 9.3, 11.1, 12.55), parts: [
    dormer([128.6, -555.4], [137.5, -555.4], [137.5, -560.7], [128.6, -560.7], 9.7, 11.2, 12.5), dormer([141.9, -551.4], [141.9, -543.8], [147.3, -543.8], [147.3, -551.4], 9.0, 11.1, 12.55),
    dormer([151.8, -566], [151.8, -544.8], [147.5, -544.8], [147.5, -560.7], 9.7, 11.0, 12.5), dormer([136, -569.6], [142.6, -569.6], [142.6, -565.5], [136, -565.5], 7.9, 10.6, 11.35)] },
  { ...FIJI, id: 'fijitower', front: 'fijitower', wall: 'c9c0ae', h: 11.6, ring: round(139.1, -553.4, 2.5, 24), over: { ring: round(139.1, -553.4, 3.0, 24), top: Array(24).fill(12.05), thick: 0.45 } },
  { ...FIJI, id: 'fijiporch', blank: 1, wall: 'cfccc2', minH: 4.0, h: 5.2, ring: box4(125.6, -555, 137.2, -552.1), parts: [
    { ring: box4(125.6, -555, 137.2, -552.1), minH: 7.4, h: 7.95 }, ...[126.05, 129.6, 133.1, 136.6].flatMap((x) => [{ ring: round(x, -552.6, 0.36), h: 4.05 }, { ring: round(x, -552.6, 0.24), minH: 5.1, h: 7.45 }]), { ring: round(126.0, -554.7, 0.36), h: 4.05 }, { ring: round(126.0, -554.7, 0.24), minH: 5.1, h: 7.45 },
    { ring: box4(125.8, -552.4, 137, -552.3), minH: 5.95, h: 6.03 }, { ring: box4(125.75, -554.6, 125.85, -552.4), minH: 5.95, h: 6.03 },
    { ring: box4(139.5, -550.4, 141.2, -540.6), minH: 3.55, h: 3.95 }, ...[-547.3, -543.9, -540.95].map((z) => ({ ring: round(139.8, z, 0.3), h: 3.6 }))] },
  { ...FIJI, id: 'fijiterrace', blank: 1, look: 'brick', wall: '8d4a3a', h: 1.05, ring: box4(125.6, -552.1, 125.95, -540.3), parts: [{ ring: box4(125.6, -540.6, 135.6, -540.25), h: 1.05 }, { ring: box4(125.6, -555, 137.2, -552.1), h: 0.62 }, ...[0.35, 0.05, -0.25].map((h, i) => ({ ring: box4(125.2 - i * 0.4, -554.6, 125.6 - i * 0.4, -552.3), h }))] },
  // the chapter's house of 1962: two gabled blocks (their ridges in the low light of 2005) and a low front porch, traced on the county's photographs of 2000 to 2012; heights and slopes are not known: two floors
  // the fans on the chiller plant's cooling towers (guidebook 4.37)
  ...[['w269845583', -675, -896, 1.4, 2000, 5.2], ['w269845583', -675, -892.6, 1.4, 2000, 5.2], ['w269845603', -675, -907.8, 1.4, 2000, 5.2], ['w269845603', -675, -904.4, 1.4, 2000, 5.2], ['w269845589', -674.6, -917.3, 2.6, 2003, 5.5], ['w269845589', -674.6, -925.7, 2.6, 2003, 5.5], ['w269845748', -674.6, -935.7, 2.6, 2007, 6.1], ['w269845591', -677.2, -945, 2.1, 2010, 8.4], ['w269845591', -671.8, -945, 2.1, 2010, 8.4]].map(([of, x, z, r, y, h], i) => ({ id: 'fan' + i, of, nm: 'Tenth Street Chiller Plant, cooling tower', y, look: 'mech', front: 'fan', ring: round(x, z, r, 12), minH: h - 0.1, h: h + 0.8, src: 'Fulton County aerial photographs', note: '' })),
  // (more earlier houses, off the same photographs, to 1 to 2 m; two floors unless a source says otherwise, their roofs' slopes not known)
  { id: 'ks57', nm: 'ΚΣ (earlier house)', full: 'Kappa Sigma', num: '311', y: 1960, g: 2015, gt: 'between 2012 and 2015 (aerial photographs), for the present house', lv: 2, look: 'brick', roof: 'hip', ring: [[127, -597], [155, -597], [160, -592], [166.5, -590], [166.5, -580], [145.5, -580], [145.5, -576.5], [131, -576.5], [127.5, -580], [124.2, -582], [124.2, -591], [127, -591]],
    src: `${BP}, 1960, 1962, 1969, 1985 and 1994; outline from the county’s aerial photographs of 2000 to 2010`, note: 'The Blue Print of 1960 calls it the chapter’s new home on Sixth and Fowler; that of 1985 dates it 1957. A floor was added in 1993–94.' },
  { id: 'agd00', nm: 'ΑΓΔ (earlier house)', full: 'Alpha Gamma Delta', num: '333', y: 2000, g: 2012, gt: 'between 2010 and 2012 (aerial photographs), for the present house', lv: 2, look: 'house', roof: 'gable', ring: [[153, -519.5], [160, -519.5], [160, -493.5], [153, -493.5]], parts: [{ ring: [[160, -511], [169.5, -511], [169.5, -497], [160, -497]], roof: 'gable' }],
    src: 'Fulton County aerial photographs of 2000 to 2010', note: 'An L-shaped house on this lot. It may be much older.' },
  { id: 'tke00', nm: 'TKE (as before 2012)', full: 'Tau Kappa Epsilon', num: '327', y: 2000, g: 2015, gt: 'rebuilt between 2010 and 2015 (aerial photographs)', lv: 2, look: 'house', roof: 'hip', ring: [[208.5, -507], [235.7, -507], [235.7, -490.5], [208.5, -490.5]], parts: [{ ring: [[207.5, -524.5], [236, -524.5], [236, -514.3], [207.5, -514.3]], roof: 'flat', g: 2012 }, { ring: [[229, -514.3], [235.7, -514.3], [235.7, -507], [229, -507]], roof: 'flat', g: 2012 }],
    src: 'Fulton County aerial photographs of 2000 to 2012', note: 'The house with its flat-roofed north block, which was pulled down by 2012.' },
  { id: 'spe64', nm: 'ΣΦΕ (earlier house)', full: 'Sigma Phi Epsilon', num: '326', y: 1967, g: 2008, gt: 'between 2007 and 2008 (aerial photographs): rebuilt, or enlarged under a new roof', lv: 2, look: 'brick', ring: [[122, -461], [141, -461], [141, -437.8], [125, -437.8], [125, -450], [122, -450]],
    src: `${BP}, 1964, 1967 and 1985; outline from the county’s aerial photographs of 2003 and 2007`, note: 'The flat-roofed house of the 1960s. The Blue Print of 1985 dates it 1964; that of 1967 writes of “their new house”.' },
  { id: 'pkt68', nm: 'ΦΚΤ (earlier house)', full: 'Phi Kappa Tau', num: '317', built: 1968, yt: 'built 1967–68', g: 2009, gt: 'between 2008 and 2009 (an aerial photograph, then Georgia Tech’s map data), for the present house', lv: 2, look: 'brick', ring: [[159.5, -399.5], [175, -393.5], [172.5, -386.5], [166, -389], [162.5, -379], [168.3, -376.7], [165.7, -369.5], [150, -375.7]],
    src: `${BP}, 1964 to 1969 and 1985; outline from the county’s aerial photographs of 2007 and 2008`, note: 'The chapter was “well settled” in this house, not yet finished, in the autumn of 1968.' },
  { id: 'sn51', nm: 'ΣΝ (earlier house)', full: 'Sigma Nu', num: '325', y: 1951, g: 2007, gt: 'between 2005 and 2007 (aerial photographs), for the present house', lv: 2, look: 'brick', ring: [[24.5, -283.3], [45.5, -288.3], [52, -265.5], [44, -263.3], [41, -275], [32, -272.8], [35.5, -261.2], [31, -259.8]], parts: [{ ring: [[27.5, -258.7], [53.5, -265], [55.5, -255], [29.5, -248.2]] }],
    src: `${BP}, 1952, 1955 and 1985; outline from the county’s aerial photographs of 2000 and 2003`, note: 'A flat-roofed house round a courtyard, with a pool behind it. The Blue Print of 1985 dates its acquisition 1951.' },
  // Healey Apartments: the tower on a paved terrace by Callaway, on the county's photographs of 2000 and 2003 (it leans 12 m on that of 2003). Its construction photographs
  // (Georgia Tech Archives, "Married Students Housing", 22 November 1968 to 21 April 1970) show eleven storeys of dark brick; the Fact Books' building 112, 1970, last listed 2003
  { id: 'tenth00', nm: 'Healey Apartments', full: 'Ada M. Healey Apartments', num: '112', built: 1970, yt: 'built 1968–70', g: 2004, gt: 'between 2003 and 2005 (aerial photographs), for Tenth and Home', lv: 11, storey: 2.75, h: 31, look: 'brick', wall: '7d5344', fac: { bay: 7, ww: 0.42, sill: 0.3, head: 0.88, top: 'flat', on: 'photographs of 1970' }, ring: [[-170, -1120], [-149, -1120], [-149, -1102], [-153.5, -1097], [-164.5, -1097], [-170, -1103]],
    src: 'Georgia Tech Fact Books; construction photographs of 1968 to 1970 (Georgia Tech Archives); outline from the county’s aerial photograph of 2000', note: 'Eleven storeys of flats for married students, beside Callaway Apartments.' },
  // Georgia Tech's two apartment projects of 1946-47, on the aerial photograph of 1 March 1949 and the county's of 2000 (guidebook 4.40). Callaway: seventeen blocks of three storeys, brick
  // under flat roofs with deep eaves (photograph gt-015162); its sign gives 251 Tenth Street. Burge: eight storeys (Maria Saporta; the photographs of June 1947), its foot found from the lean
  // of its roof on four flights (6 m east in 1949, 3 east in 2000, 3 west in 2003 and 2005)
  { id: 'callaway47', nm: 'Callaway Apartments', full: 'Fuller E. Callaway Sr. Apartments', num: '70', built: 1947, yt: 'built 1946–47', g: 2003.5, gt: 'in 2003 (Georgia Tech Archives), for Tenth and Home', lv: 3, storey: 2.9, h: 9.4, look: 'brick30s', roof: 'flat', wall: '8a5a49', fac: { bay: 3.6, ww: 0.42, sill: 0.3, head: 0.82, top: 'flat', on: 'photographs of 1947' }, ring: [[-88.3, -1125.2], [-76, -1139.5], [-69.3, -1133.7], [-81.5, -1119.4]],
    parts: [{ ring: [[-109.6, -1134.5], [-100.6, -1134.5], [-100.6, -1098], [-109.6, -1098]] }, { ring: [[-109, -1092.7], [-100.6, -1092.7], [-100.6, -1055.9], [-109, -1055.9]] }, { ring: [[-88.3, -1111.7], [-82.2, -1118.8], [-65.4, -1104.3], [-71.5, -1097.2]] }, { ring: [[-92.1, -1072.2], [-68.7, -1099.9], [-61.7, -1093.9], [-85, -1066.3]] }, { ring: [[-64.9, -1131.6], [-59.4, -1138.5], [-41.9, -1124.5], [-47.5, -1117.6]] }, { ring: [[-48.9, -1113], [-42.4, -1120.7], [-18.1, -1100], [-24.6, -1092.4]] }, { ring: [[-24.2, -1090.6], [-19, -1096.6], [-4.1, -1084.8], [-10.4, -1078.6]] }, { ring: [[-53.1, -1058.5], [-39.3, -1075.5], [-32.5, -1070], [-46.3, -1053]] }, { ring: [[-34.8, -1068.6], [-29.2, -1075.5], [-1.5, -1053], [-7.2, -1046]] }, { ring: [[-53.5, -1048.9], [-48, -1055.7], [-33.6, -1043.9], [-39, -1037.2]] }, { ring: [[-48.2, -1024.3], [-35.8, -1036.6], [-30.2, -1031], [-42.6, -1018.7]] }, { ring: [[-44.6, -1012.8], [-38.7, -1020], [-21.2, -1005.7], [-27.1, -998.5]] }, { ring: [[-24.6, -1006.7], [-10.1, -1024.1], [-3.7, -1018.8], [-18.2, -1001.4]] }, { ring: [[-99.6, -1047.5], [-93.8, -1054.9], [-64.6, -1031.8], [-70.5, -1024.4]] }, { ring: [[-109.5, -1015.9], [-103.3, -1022.7], [-86.7, -1007.6], [-92.8, -1000.8]] }, { ring: [[-88, -1007.2], [-73.7, -1024.6], [-66.4, -1018.7], [-80.7, -1001.2]] }],
    src: 'Georgia Tech Fact Books; construction photographs of 1946 and 1947 (Georgia Tech Archives); outline from the aerial photograph of 1 March 1949', note: 'Homes for married students, many of them veterans, begun in 1946.' },
  { id: 'burge47', nm: 'Burge Apartments', full: 'Flippen D. Burge Apartments', num: '1', built: 1947, yt: 'built 1946–47', g: 2010.2, gt: 'demolished February and March 2010 (Maria Saporta, SaportaReport)', lv: 8, storey: 3, h: 25, look: 'brick', roof: 'flat', wall: '9a6650', fac: { bay: 3.4, ww: 0.36, sill: 0.28, head: 0.78, top: 'flat', on: 'photographs of 1947' }, ring: [[32, 159], [55, 159], [55, 168], [50, 168], [50, 192], [58, 192], [58, 202], [32, 202], [32, 192], [40, 192], [40, 168], [32, 168]],
    src: 'Georgia Tech Fact Books; construction photographs of 1946 and 1947 (Georgia Tech Archives); outline from the aerial photographs of 1949 and 2000 to 2005', note: 'Eight storeys of apartments for married students and faculty across North Avenue, empty from 2007.' },
  { id: 'fiji62', nm: 'ΦΓΔ (earlier house)', full: 'Phi Gamma Delta', num: '315', built: 1962, g: 2015, gt: 'between 2012 and 2015 (aerial photographs), for the present house', lv: 2, look: 'brick', roof: 'gable', ring: box4(126.6, -570, 138.5, -540.5),
    parts: [{ ring: box4(138.5, -554.4, 153.4, -540.4), h: 8.4, roof: 'gable' }, { ring: box4(122.9, -563.2, 126.6, -546.3), lv: 1, h: 3.6, roof: 'flat' }],
    src: 'Phi Gamma Delta graduates’ capital campaign (gtfijigrads.com); outline from Fulton County’s aerial photographs of 2000 to 2012', note: 'The chapter’s house of 1962, named Creighton-Vail Hall.' },
  // the brick ring built round the Coliseum's dome: OpenStreetMap still has its outline
  { id: 'coliseumring', y: 2000, g: 2011, gt: 'rebuilt as McCamish Pavilion, 2011 to 2012', nm: 'Alexander Memorial Coliseum', lv: 2, h: 7.7, look: 'brick', ring: OLD_RING,
    src: 'Fulton County aerial photographs of 2000 and 2005; photographs of 2010', note: 'The brick concourse round the Coliseum’s dome of 1956.' },
  { id: 'byerslow', nm: 'Ken Byers Tennis Complex', y: 2015, lv: 1, h: 4.2, look: 'modern', wall: 'b9b4aa', ring: [[88.6, -947], [94.4, -947], [94.4, -920.2], [85.5, -920.2], [85.5, -914.8], [68.8, -914.8], [68.8, -921], [60.5, -921], [58, -926], [37.7, -926], [37.7, -930], [88.6, -930]],
    src: 'Fulton County aerial photographs of 2012 (open courts) and 2015; height from the lidar survey of 2019', note: 'The low entrance wing of the indoor tennis courts.' },
  // (two chapters' earlier houses, traced on the county's photographs of 2000 and 2017, to about 2 m; no source gives their heights: two floors, as the houses round them)
  { id: 'aepi56', nm: 'ΑΕΠ (earlier house)', full: 'Alpha Epsilon Pi', num: '300', y: 1973, g: 2018, gt: 'between 2017 and 2018 (aerial photographs), for the present house', lv: 2, look: 'brick', ring: [[205.4, -179.2], [241, -179.2], [241, -165.8], [219, -165.8], [219, -149.4], [205.4, -149.4]],
    src: 'Atlanta Jewish Times (rebuilt after a fire in 1973); not on an aerial photograph of 1959 or 1960; outline from Fulton County’s aerial photograph of 2017', note: 'The chapter’s house before the present one, rebuilt after a fire in 1973.' },
  { id: 'phisig00', nm: 'ΦΣK (earlier house)', full: 'Phi Sigma Kappa', num: '319', y: 2000, g: 2010, gt: 'between 2008 and 2010 (aerial photographs), for the present house', lv: 2, look: 'brick', ring: [[259, -513.5], [277.6, -513.5], [277.6, -487.8], [268.8, -487.8], [268.8, -498.8], [259, -498.8]],
    src: 'Fulton County aerial photographs of 2000 to 2008', note: 'A flat-roofed house on this corner, on the county’s photographs of 2000 to 2008. It may be much older.' },
  // The Student Center's block before 2020 and since. OpenStreetMap's one outline is the west building of 1970 with the wing of 2022;
  // what stood between is off the lidar survey (22 April 2019) and the county's photographs of 2000 to 2022 (2 m).
  { id: 'commons70', nm: 'Student Center Commons', full: 'Penny and Roe Stamps Student Center Commons', num: '114', built: 1970, g: 2021, gt: 'between 2020 and 2021 (aerial photographs), for the Student Center’s new wing', lv: 1, h: 5.45, look: 'brick', wall: '96503f',
    ring: [[-353.4, -137.4], [-341.4, -137.4], [-341.4, -137.9], [-294.6, -137.6], [-295.4, -97.6], [-341.2, -97.6], [-341.2, -107], [-356.6, -107], [-356.6, -110], [-359.5, -112.5], [-359.5, -121], [-353.4, -122]],
    src: 'Georgia Tech Fact Books (building 114: 1970); outline and height from the lidar survey of 2019', note: 'The low east half of the Student Center, later named for Penny and Roe Stamps.' },
  { id: 'flag', nm: 'Flag Building', full: 'Charles A. Smithgall Jr. Student Services Building', num: '123', built: 1990, g: 2021, gt: 'between 2020 and 2021 (aerial photographs), for the Student Center’s new wing', lv: 3, h: 9.25, look: 'brick', wall: 'a85a41',
    ring: [[-322.3, -97], [-288, -97], [-288, -124.6], [-277, -124.6], [-262.4, -97], [-262.4, -84], [-322.3, -84]],
    src: 'Georgia Tech Fact Books (building 123: 1990); outline and height from the lidar survey of 2019', note: 'Student services, named for Charles Smithgall; known for the flags of the students’ countries in its glass-roofed hall.' },
  { id: 'flaghall', nm: 'Flag Building', num: '123', built: 1990, g: 2021, gt: 'between 2020 and 2021 (aerial photographs)', lv: 1, h: 9.5, look: 'brick', ring: [[-295.4, -124.6], [-288, -124.6], [-288, -97], [-295.4, -97]],
    src: 'Georgia Tech Fact Books (building 123: 1990); the lidar survey of 2019; a photograph of its north end, 2005', note: 'The glass-roofed hall where the flags hung.' },
  { id: 'sctowers70', nm: 'Student Center', built: 1970, g: 2021, gt: 'between 2020 and 2021 (aerial photographs)', lv: 3, h: 12, look: 'brick', wall: '9a4a38', ring: [[-354.2, -185.2], [-348, -185.2], [-348, -179.7], [-354.2, -179.7]],
    parts: [{ ring: [[-354.2, -146.2], [-348, -146.2], [-348, -141], [-354.2, -141]], h: 12, lv: 3 }],
    src: 'The county’s aerial photographs of 2000 to 2020 and photographs of 2007 and 2016', note: 'The brick towers on the plaza side of the Student Center.' },
  { id: 'scnorth00', nm: 'Student Center', y: 2000, g: 2021, gt: 'between 2020 and 2021 (aerial photographs)', lv: 1, h: 6.1, look: 'modern', ring: [[-393.8, -211.2], [-355, -211], [-355, -205.2], [-393.8, -205.2]],
    src: 'The county’s aerial photographs of 2000 to 2020; height from the lidar survey of 2019', note: 'The glazed front along the north end of the Student Center.' },
  { id: 'sc22', nm: 'John Lewis Student Center', full: 'John Lewis Student Center, new wing', num: '104', y: 2022, lv: 3, h: 13, look: 'modern', wall: '727376', minH: 4.6, ring: [[-354, -144], [-309.45, -144], [-309.45, -134.4], [-301.2, -134.4], [-301.2, -112.6], [-354, -112.6]],
    parts: [{ ring: [[-354, -140], [-311, -140], [-311, -112.6], [-354, -112.6]], h: 4.7, lv: 1 }, { ring: [[-309.45, -144], [-301.2, -144], [-301.2, -134.4], [-309.45, -134.4]], minH: 4.6, h: 5.8, lv: 1 }, { ring: [[-309.45, -144], [-301.2, -144], [-301.2, -134.4], [-309.45, -134.4]], minH: 8.05, h: 8.85, lv: 1 }, { ring: [[-309.45, -144], [-301.2, -144], [-301.2, -134.4], [-309.45, -134.4]], minH: 11.3, h: 13, lv: 1 }, { ring: [[-341.8, -136.5], [-321.6, -136.5], [-321.6, -121.6], [-341.8, -121.6]], h: 16.6, lv: 4 }, { ring: [[-361.4, -122.3], [-354, -122.3], [-354, -112.6], [-332, -112.6], [-332, -109.8], [-361.4, -109.8]], h: 9, lv: 2 }],
    src: 'Fulton County aerial photographs: being built in 2021, standing in 2022 (outline; heights from its shadows, to about 1 m); photographs of 2022 and from above for the walls to the plaza', note: 'The Student Center’s east wing of 2022: a metal box on concrete columns, with balconies at its corner.' },
  { id: 'techsq3', nm: 'George Tower and Scheller Tower', full: 'George Tower and Scheller Tower (Technology Square, third phase)', y: 2026, built: 2026, lv: 18, h: 15.0, look: 'glass', wall: '9aa3a6', minH: 9.8, ring: [[570.1, -540], [637.9, -540], [637.9, -482.7], [570.1, -482.7]],
    parts: [{ ring: [[570.1, -540], [637.9, -540], [637.9, -482.7], [600.1, -482.7], [575.6, -487.6], [570.1, -499]], h: 9.9, lv: 2 }, { ring: [[574.0, -523.5], [634.9, -523.5], [634.9, -508.8], [574.0, -508.8]], h: 18.200000000000003, lv: 4 }, { ring: [[592.0, -498.7], [633.2, -498.7], [633.2, -486.7], [592.0, -486.7]], h: 17.7, lv: 4 }, { ring: [[572.2, -525], [637.9, -525], [637.9, -507], [572.2, -507]], minH: 18.1, h: 84, lv: 18 }, { ring: [[587.0, -500.2], [638.2, -500.2], [638.2, -482.7], [587.0, -482.7]], minH: 17.6, h: 59.8, lv: 14 }, { ring: [[590.0, -507], [633.9, -507], [633.9, -500.2], [590.0, -500.2]], minH: 14.9, h: 59.8, lv: 14 }],
    src: 'Georgia Tech (18 and 14 storeys; first floors opened in January 2026); placed by a photograph of 2026, its camera solved on 75 Fifth Street (checked on the survey from above) and the architects’ south elevation, to about 2 m; George Tower’s east end from the total floor area', note: 'The third phase of Technology Square: George Tower (18 storeys) for industrial engineering and Scheller Tower (14) for the business school, on one base of three floors.' },
  { id: 'reck23', nm: 'Reck Garage', full: 'Ramblin’ Reck Garage', y: 2023, built: 2023, lv: 1, h: 3.7, look: 'modern', wall: 'a3a7a9', ring: [[-301.5, -94.8], [-289.3, -94.8], [-289.3, -87.4], [-301.5, -87.4]],
    over: { ring: [[-303.4, -95.9], [-287.3, -95.9], [-287.3, -86.3], [-303.4, -86.3]], top: [4.1, 4.1, 4.1, 4.1], thick: 0.32 },
    src: 'Gilbane Building Company, 15 March 2023 (its completion); photographs by Georgia Tech and Gilbane. The roof is OpenStreetMap’s outline; the walls stand inside it by the floor area (1,000 square feet); heights judged against the car', note: 'The glass garage where the Ramblin’ Wreck is kept and shown.' },
  { id: 'vets07', nm: 'Veterans Resource Center', y: 2007, lv: 1, h: 3.9, look: 'modern', wall: '8d9290', ring: [[-154.6, -757.6], [-137.2, -767.1], [-133.0, -760.7], [-150.6, -751.0]],
    over: { ring: [[-157.6, -757.9], [-137.4, -768.9], [-131.9, -760.1], [-152.6, -749.0]], top: [5.5, 4.3, 4.3, 5.5], thick: 0.34 },
    src: 'Fulton County aerial photographs (not there in 2005, there in 2007); its roof on the survey from above; a photograph of its south corner', note: 'A glass pavilion on the walk to the molecular science building. The Veterans Resource Center moved in in August 2020.' },
  { id: 'aw80stair', blank: 1, of: 'w179220688', nm: 'Architecture West', y: 1980, built: 1980, lv: 1, h: 8.6, look: 'concrete', wall: 'a39a88', ring: [[-97.15, -374.4], [-96.85, -374.4], [-96.85, -369], [-97.15, -369]], over: awStair,
    src: 'the lidar survey of 2019, the county’s photograph of 2012, and a photograph from the court' },
  // the canopy round the Caddell Building: 8.8 m up on the survey; its slats lie at 45 degrees (the photograph's two vanishing points)
  { id: 'cad15e', of: 'w42706130', nm: 'Caddell Building', y: 2015, built: 2015, lv: 1, h: 7.95, minH: 7.9, look: 'modern', wall: 'b4b8b7', ring: [[-199, -469], [-190, -469], [-190, -432], [-199, -432]],
    over: { ring: [[-198, -430.2], [-189.3, -430.2], [-189.3, -471.3], [-180.2, -471.3], [-180.2, -426.3], [-198, -426.3]], top: [8.8, 8.8, 8.8, 8.8, 8.8, 8.8], thick: 0.55, slats: { at: -45, pitch: 0.38, wide: 0.24, braces: [[-189.1, -471, -180.4, -465.4], [-180.4, -465.4, -189.1, -459.8], [-189.1, -459.8, -180.4, -454.2], [-180.4, -454.2, -189.1, -448.6], [-189.1, -448.6, -180.4, -443.0], [-180.4, -443.0, -189.1, -437.4], [-189.1, -437.4, -180.4, -431.8], [-180.4, -431.8, -189.1, -426.5], [-197.8, -430, -189.1, -426.5]] } }, src: 'the lidar survey of 2019 (outline and height); a photograph for the slats; Georgia Tech (dedicated in April 2015)' },
  { id: 'cad15w', of: 'w42706130', nm: 'Caddell Building', y: 2015, built: 2015, lv: 1, h: 7.95, minH: 7.9, look: 'modern', wall: 'b4b8b7', ring: [[-199, -469], [-190, -469], [-190, -432], [-199, -432]],
    over: { ring: [[-205, -471.3], [-200.8, -471.3], [-200.8, -429.6], [-205, -429.6]], top: [8.7, 8.7, 8.7, 8.7], thick: 0.4, slats: { at: -45, pitch: 0.38, wide: 0.24, braces: [[-204.8, -471, -201, -464], [-201, -464, -204.8, -457], [-204.8, -457, -201, -450], [-201, -450, -204.8, -443], [-204.8, -443, -201, -436], [-201, -436, -204.8, -430]] } }, src: 'the lidar survey of 2019 (outline and height); a photograph for the slats; Georgia Tech (dedicated in April 2015)' },
  { id: 'peterson', nm: 'Peterson Hall', full: 'Bud and Val Peterson Residence Hall', built: 2026, lv: 8, h: 26.2, look: 'modern', wall: '4b4d52', ring: [[-1109.0, -850.8], [-1076.2, -850.8], [-1076.2, -837.6], [-1109.0, -837.6]],
    parts: [{ ring: [[-1076.2, -850.4], [-1073.0, -850.4], [-1072.3, -844.8], [-1072.6, -837.6], [-1076.2, -837.6]], h: 26.2, lv: 8 }, { ring: [[-1118.4, -837.6], [-1118.4, -843.4], [-1117.2, -845.4], [-1117.2, -849.9], [-1109.0, -849.9], [-1109.0, -837.6]], h: 27, lv: 8 }, { ring: [[-1143.8, -837.6], [-1111.1, -837.6], [-1111.1, -824.5], [-1147.3, -824.5], [-1147.3, -832.0], [-1143.8, -832.0]], h: 26.2, lv: 8 }, { ring: [[-1147.3, -837.1], [-1143.8, -837.1], [-1143.8, -832.0], [-1147.8, -832.0]], h: 26.6, lv: 8 }, { ring: [[-1111.1, -837.6], [-1104.3, -837.6], [-1104.3, -834.2], [-1105.4, -831.8], [-1105.4, -825.3], [-1111.1, -825.3]], h: 27, lv: 8 }, { ring: [[-1105.4, -837.6], [-1101.8, -837.6], [-1101.8, -825.3], [-1105.2, -825.3], [-1105.2, -813.3], [-1111.1, -813.3], [-1111.1, -825.3], [-1105.4, -825.3]], h: 6.4, lv: 2 }, { ring: [[-1117.9, -813.4], [-1111.1, -813.4], [-1111.1, -802.5], [-1117.9, -802.5]], h: 6.4, lv: 2 }, { ring: [[-1111.5, -813.3], [-1103.4, -813.3], [-1103.4, -802.5], [-1114.1, -802.5], [-1114.1, -804.8], [-1112.8, -807.9], [-1112.8, -812.2], [-1111.5, -812.2]], h: 27, lv: 8 }, { ring: [[-1143.8, -802.5], [-1111.1, -802.5], [-1111.1, -789.4], [-1147.3, -789.4], [-1147.3, -797.0], [-1143.8, -797.0]], h: 26.2, lv: 8 }, { ring: [[-1147.3, -802.0], [-1143.8, -802.0], [-1143.8, -797.0], [-1147.8, -797.0]], h: 26.6, lv: 8 }, { ring: [[-1111.1, -802.5], [-1102.2, -802.5], [-1102.2, -796.9], [-1103.1, -794.8], [-1103.1, -790.3], [-1111.1, -790.3]], h: 27, lv: 8 }, { ring: [[-1103.4, -813.3], [-1070.9, -813.3], [-1070.9, -807.5], [-1067.1, -807.5], [-1067.1, -800.2], [-1103.4, -800.2]], h: 26.2, minH: 6.4, lv: 8 }, { ring: [[-1070.9, -813.0], [-1067.4, -813.0], [-1066.7, -807.5], [-1070.9, -807.5]], h: 26.9, minH: 5.6, lv: 8 }, { ring: [[-1087.4, -811.5], [-1068.5, -811.5], [-1068.5, -801.8], [-1087.4, -801.8]], h: 6.4, lv: 2 }],
    src: 'Georgia Tech Housing (floor plans; opened for the fall of 2026); the architects’ site plan (Lord Aeck Sargent), set on the map by Eighth Street Apartments’ outline; height from a photograph of November 2026', note: 'A hall for 862 first-year students, the first new residence hall in decades. One wing stands on leaning columns over the open ground floor.' },
  { id: 'beringause', nm: 'Beringause Building', full: 'Gary F. Beringause Building', num: '46', built: 1981, g: 2019.8, gt: 'pulled down in October 2019 (photographs)', lv: 1, h: 4.85, look: 'brick', wall: 'a98c6c',
    ring: [[-613.6, -728.4], [-583, -688.6], [-599, -676.4], [-629.9, -714.6]],
    src: 'Georgia Tech Fact Books (building 46: 1981); outline and height from the lidar survey of 2019', note: 'A long, low brick building on Hemphill Avenue. A park has lain on its ground since 2021.' },
  // (round the Campus Recreation Center: three structures on the county's photograph of 2000 that
  // stand no longer, traced on it (the photographs are not registered by control points: good to
  // about 2 m); each is shown from 2000, its earliest record here, and the photographs of 2003 and
  // 2005 say when it went)
  { id: 'crcnorth00', y: 2000, g: 2004, gt: 'between 2003 and 2005 (on the county’s photograph of 2003, not on that of 2005)', lv: 2, h: 9, roof: 'hip', look: 'concrete',
    ring: [[-804.4, -413.4], [-741, -410.5], [-743.8, -346.3], [-807.8, -350.3]],
    src: 'Fulton County aerial photograph of 2000 (outline); those of 2003 and 2005 for its end',
    note: 'A square hall of about 64 m with a pyramid roof, north-east of the natatorium, on the county’s aerial photographs of 2000 and 2003; by 2005 the Campus Recreation Center’s east wing and its parking deck stood on its ground. What it was, how tall and when it was built are not recorded here: it is shown from 2000, its earliest record, and may be much older.' },
  { id: 'crcsouth00', y: 2000, g: 2002, gt: 'before 2003 (cleared on the county’s photograph of 2003; Stamps Health Services, 2002, stands on part of its ground)', lv: 2, h: 8, roof: 'hip', look: 'concrete',
    ring: [[-805.3, -283.8], [-768.1, -281.9], [-769.4, -244.4], [-808.1, -246]],
    src: 'Fulton County aerial photograph of 2000 (outline); that of 2003 for its end',
    note: 'A square hall of about 38 m with a pyramid roof, south-east of the natatorium, on the county’s aerial photograph of 2000; cleared on that of 2003. What it was, how tall and when it was built are not recorded here: it is shown from 2000, its earliest record, and may be much older.' },
  { id: 'crcdome00', y: 2000, g: 2004, gt: 'between 2003 and 2005 (on the county’s photograph of 2003, not on that of 2005)', lv: 1, h: 10, roof: 'dome', domeRise: 9, look: 'mech', wall: 'e8e8e4', domeC: 'ecebe6',
    ring: [[-875, -295.6], [-820, -295.6], [-820, -261.3], [-875, -261.3]],
    src: 'Fulton County aerial photograph of 2000 (outline); those of 2003 and 2005 for its end',
    note: 'A white air-supported dome of about 55 by 34 m against the south side of the natatorium, on the county’s aerial photographs of 2000 and 2003; by 2005 the Campus Recreation Center’s south wing stood on its ground. When it went up and how tall it was are not recorded here: it is shown from 2000, its earliest record.' },
  // (the Edge Center: its year from the Fact Books, its blocks from the survey of 2019 and the county's aerials, drawn by edge.js.
  // Until 28 December 2026 the building on its west was taken for a wing of 1982: it is the Rice Center, building 18A, of 1996,
  // and on the photograph of 27 June 1990 an open ramp stands there)
  { id: 'edge', nm: 'Edge Athletic Center', full: 'Arthur B. Edge Jr. Intercollegiate Athletics Center', num: '18', built: 1982, g: 2024, gt: 'demolished from 22 April 2024 for the Fanning Center', hide: true, lv: 5, look: 'concrete', roof: 'flat',
    ring: [[220.3, -131], [230.6, -131], [230.6, -123], [238.2, -115.8], [248, -115.6], [248.2, -107.5], [243.5, -101.8], [243.5, -73.6], [247.4, -70.6], [247.4, -56.2], [220.3, -56.2]],
    src: 'Georgia Tech Fact Books (building 18: 1982); the 2019 lidar survey and Fulton County’s aerial photographs from 2000 (outline and heights)',
    note: 'The Athletic Association’s offices and training rooms at the north-east corner of the stadium, on the ground of the Naval Armory (gone in 1980); the Fact Books give 1982. Its blocks, 16 to 20 m over the field, are measured on the survey of 2019, its west windows read off a photograph of 27 June 1990.' },
  { id: 'rice', nm: 'Homer Rice Center', full: 'Homer Rice Center for Sports Performance', num: '18A', built: 1996, g: 2002.9, gt: 'not gone: its north end stood to 2024, the rest under the north stand’s upper deck since 2003', hide: true, lv: 3, look: 'concrete', roof: 'flat',
    ring: [[200, -131], [220.2, -131], [220.2, -65.5], [200, -65.5]],
    src: 'Georgia Tech Fact Books (building 18A: 1996); Fulton County’s aerial photograph of 2000 (outline); the 2019 lidar survey (height of its north end)',
    note: 'Built on the west side of the Edge Center; the Fact Books give 1996. The aerial photograph of 2000 shows it whole, the survey of 2019 the height of the north end that the deck of 2003 left standing.' },
  // (its outline and height are not published: it is said to stand on the Edge-Rice building's ground)
  { id: 'fanning', nm: 'Fanning Center', full: 'Thomas A. Fanning Student-Athlete Performance Center', built: 2026, hide: true, lv: 4, look: 'glass', roof: 'flat',
    ring: [[222.5, -130.3], [236, -130.3], [236, -123], [249.5, -123], [249.5, -54], [222.5, -54]],
    src: 'Georgia Tech Athletics (topped out 7 March 2025, opened 14 May 2026, four storeys)',
    note: 'Opened on 14 May 2026 on the ground of the Edge Center, which came down from April 2024. No plan of it was found: it is placed on the older building’s outline, at four storeys.' },
  // (the north wall at z -99.7, not -106: the dark band north of it, to the walk, is its shadow
  // on the ground; two readings of the photograph agree, 4 December 2026, guidebook 4.14.5, and
  // the edge moves as far as the nearer of the two (4.14.4). Elsewhere the readings do not both
  // put an edge more than 1 m away, so the hull stays as traced)
  { id: 'fowler49', map: 't10', y: 1949, lv: 2, roof: 'gable',
    ring: [[56, -99.7], [91, -99.7], [91, -70], [56, -70]],
    src: 'aerial photograph of 1 March 1949 (Aerial Survey of Atlanta, Georgia State University Library); USGS topographic maps',
    note: 'A group of shop-like buildings with pitched roofs on Fowler Street, between the Emerson Building and Daniel Laboratory, on the aerial photograph of 1 March 1949: along its north side a range roofed east to west, with three ventilators on its ridge and eaves about 7 m high (from its shadow), and east of it a block with a row of ventilators down its middle. The USGS maps of 1954 to 1983 draw it as one block, and its ground was a car park on the county’s photograph of 2000. Its name and the year it was built are not recorded here: it is shown from the photograph that first shows it, as the hull of its roofs (south of the north range, the roofs cannot be told from their shadows at the photograph’s scale).' },
  { id: 'poolannex49', y: 1949, g: 1995, gt: 'not recorded (shown with the swimming pool it adjoined, until 1995)', lv: 1, roof: 'flat',
    ring: [[203, -85.5], [214.5, -85.5], [214.5, -77], [203, -77]],
    src: 'aerial photograph of 1 March 1949 (Aerial Survey of Atlanta, Georgia State University Library)',
    note: 'A low annex against the east side of the gymnasium’s swimming pool, on the aerial photograph of 1 March 1949. What it was and when it was built are not recorded here; it is shown from that photograph, and with the pool until 1995 (its own end is not recorded).' },
  // (the Hill and the ground west of it: roofs on the aerial photograph of 1 March 1949 that no
  // other record here has; evidence/hill/rectified/differences.md. None is identified. Heights
  // are from the length of their shadows beside Hightower's (three storeys, 8 m of shadow))
  { id: 'long49', map: 't7', y: 1949, g: 2001.4, gt: 'not recorded (on the county’s aerial photograph of 2000, not on that of 2022)', h: 6.5, lv: 1, roof: 'gable',
    ring: [[9, -113], [47, -113], [47, -98], [9, -98]],
    src: 'aerial photograph of 1 March 1949 (Aerial Survey of Atlanta, Georgia State University Library); Fulton County aerial photograph of 2000',
    note: 'A long building under one gabled roof with two ventilators, north of the Holland plant, on the aerial photograph of 1 March 1949 and still on the county’s photograph of 2000; gone on that of 2022. The USGS maps of 1954 to 1983 draw it in one block with the building north of it. Its name and the years it was built and pulled down are not recorded here: it is shown from the photograph that first shows it through the last that does. Its height is estimated from its shadow.' },
  { id: 'coonwest49', y: 1949, g: 1950.4, gt: 'not recorded (on the aerial photograph of 1949; not on the USGS map of 1954)', h: 8, lv: 2, roof: 'gable',
    ring: [[-153, -57], [-131, -57], [-131, -25], [-153, -25]],
    parts: [{ ring: [[-153, -25], [-128, -25], [-128, -9], [-153, -9]], lv: 1, h: 5, roof: 'flat' }],
    src: 'aerial photograph of 1 March 1949 (Aerial Survey of Atlanta, Georgia State University Library)',
    note: 'A large building west of the Coon Building on the aerial photograph of 1 March 1949: a dark roof of 22 by 34 m with a light line down its middle, and a lower flat-roofed part across its south end. The USGS map of 1954 does not draw it. What it was and the years it was built and pulled down are not recorded here: it is shown for the year of the photograph only, the one evidence that it stood. Its height is estimated from its shadow.' },
  { id: 'shopeast49', y: 1949, g: 1950.4, gt: 'not recorded (on the aerial photograph of 1949; not on the USGS map of 1954)', h: 6.5, lv: 1, roof: 'hip',
    ring: [[-26, -47], [-12, -47], [-12, -11], [-26, -11]],
    src: 'aerial photograph of 1 March 1949 (Aerial Survey of Atlanta, Georgia State University Library)',
    note: 'A long building under one hipped roof east of the Shop on the aerial photograph of 1 March 1949, on and beyond the ground of the blacksmith shop of the Sanborn maps (which was 3 m narrower and 10 m shorter). The USGS map of 1954 does not draw it. What it was and the years it was built and pulled down are not recorded here: it is shown for the year of the photograph only. Its height is estimated from its shadow.' },
  { id: 'civilwest49', y: 1949, g: 1967.15, gt: 'before 1968 (Crosland Tower stands on its ground); it may have gone sooner', h: 8, lv: 2, roof: 'gable',
    ring: [[-30.5, -200], [-13.5, -200], [-13.5, -167], [-30.5, -167]],
    src: 'aerial photograph of 1 March 1949 (Aerial Survey of Atlanta, Georgia State University Library); USGS topographic map of 1954',
    note: 'A hall of 17 by 33 m under one gabled roof with four ventilators, across a lane west of the Old Civil Engineering Building, on the aerial photograph of 1 March 1949; the USGS map of 1954 draws a building there too. Its name and the year it was built are not recorded here: it is shown from the photograph until Crosland Tower rose on its ground (1968). Its height is estimated from its shadow.' },
  { id: 'hinmaneast49', y: 1949, g: 1950.4, gt: 'not recorded (on the aerial photograph of 1949; not on the USGS map of 1954)', h: 4.5, lv: 1, roof: 'flat',
    ring: [[6, -224], [17, -224], [17, -206], [6, -206]],
    src: 'aerial photograph of 1 March 1949 (Aerial Survey of Atlanta, Georgia State University Library)',
    note: 'A small white flat-roofed building east of the Hinman laboratory on the aerial photograph of 1 March 1949. What it was is not recorded here; it is shown for the year of the photograph only. Its height is not measured.' },
  { id: 'rich49', y: 1949, g: 1954.15, gt: 'before 1955 (the Rich Computer Center stands on its ground); it may have gone sooner', h: 6.5, lv: 1, roof: 'gable',
    ring: [[-5, -314], [15, -320], [22, -295], [0, -289]],
    src: 'aerial photograph of 1 March 1949 (Aerial Survey of Atlanta, Georgia State University Library); USGS topographic map of 1954',
    note: 'A building of 21 by 26 m, turned like the fraternity house east of it, on the ground of the Rich Computer Center on the aerial photograph of 1 March 1949; the USGS map of 1954 draws a building there. What it was is not recorded here: it is shown from the photograph until the Rich Computer Center rose on its ground (1955). Its height is estimated from its shadow.' },
];

// Houses north of Third Street on the aerial photograph of 1 March 1949, on blocks the Sanborn
// map of 1911 letters "vacant beyond" and the USGS maps only tint: [id, roof, outline of the
// roof, {what it is if not a house, storeys if read, a sentence for the card}]. Read at 10 px/m,
// good to about 2 m; none identified; only those read with fair confidence
// (evidence/east-dorms/rectified has the rest). Shown from the photograph, and while the USGS
// map of 1954 still shows their blocks built up. A roof's north edge is where its shadow on the
// ground begins: the sun stood about 48° high, near due south (differences.md, the re-reading
// of 4 December 2026). The sixteen read on 3 December had taken in that shadow: on 4 December
// two readings moved an edge where both put it more than 1 m off on the same side, as far as
// the nearer of the two; w1, w3, e5 and s1 are as traced (one reading could not split roof from
// shadow, or the two disagree).
const HOUSES49 = [
  // east side of Techwood Drive, Third to Fourth Street, and one on Fourth Street with its shed
  ['tw-e1', 'hip', [[279.5, -263], [299.5, -263], [299.5, -251], [279.5, -251]]], ['tw-e2', 'gable', [[281.5, -247], [293, -247], [293, -234.7], [281.5, -234.7]]],
  ['tw-e3', 'hip', [[281, -231.9], [300, -231.9], [300, -221], [281, -221]]], ['tw-e4', 'gable', [[283, -217.3], [294, -217.3], [294, -207], [283, -207]]],
  ['tw-e5', 'hip', [[282, -203], [300, -203], [300, -192], [282, -192]]], ['tw-e6', 'hip', [[281, -187.6], [300, -187.6], [300, -177.5], [281, -177.5]]],
  ['fourth', 'gable', [[330, -265], [347, -265], [347, -249.8], [330, -249.8]], {
    more: 'Its north eave is hidden in its own shadow: the outline puts it where an even roof would, from the ridge and the south eave.' }],
  ['fourth-shed', 'flat', [[349.5, -245.8], [357, -245.8], [357, -229], [349.5, -229]]],
  // west side of Techwood Drive
  ['tw-w1', 'gable', [[227, -207], [240, -207], [240, -194], [227, -194]]], ['tw-w2', 'gable', [[228, -189.5], [240, -189.5], [240, -178.6], [228, -178.6]]],
  ['tw-w3', 'gable', [[226, -178], [240, -178], [240, -163], [226, -163]]], ['tw-w4', 'gable', [[228, -233.4], [241, -233.4], [241, -223], [228, -223]]],
  ['tw-w5', 'hip', [[229.5, -256.2], [241, -256.2], [241, -240], [229.5, -240]]],
  // Brittain Drive, turned with the street
  ['br-s1', 'gable', [[180, -171], [203, -177], [206, -162], [183, -157]]], ['br-s2', 'gable', [[176.5, -183.6], [198.7, -187.6], [200.8, -176.9], [179, -172.5]]],
  ['br-s3', 'gable', [[180.7, -197.4], [199.6, -203], [201, -195], [182, -190]]],
  // the north end of the row on Brittain Drive, under trees, and two garages on the rear drive:
  // kept on 4 December 2026 on a ridge line or a gable's shadow (two readings each)
  ['br-s4', 'gable', [[179, -211], [190, -213.3], [191.5, -202.5], [179, -202.5]]],
  ['br-n1', 'gable', [[177, -226.8], [188, -226.8], [189, -216.3], [177, -216.3]]],
  ['br-n2', 'flat', [[172.8, -243.3], [182.2, -243.3], [182, -234.3], [173.3, -234.3]], { what: 'low building', lv: 1,
    more: 'Its roof is pale and flat or nearly so, and its shadow is about 3 m long: a single storey. A pale strip along its south side, a porch roof or a terrace, is not drawn.' }],
  ['br-n3', 'gable', [[170.8, -257.2], [185.5, -256.6], [184.2, -246.6], [170.8, -246.6]]],
  // (`ridge: 'across'`: the ridge over the outline's shorter side, so the gable faces north)
  ['br-n4', 'gable', [[169.5, -266.7], [183, -266.7], [183, -260.6], [169.5, -260.6]], { ridge: 'across',
    more: 'Its outline is good only to about 2 m (trees over its west side, a neighbour’s shadow over its south side). Its shadow comes to a point in the middle of its north side, so it is drawn with a gable facing north; a roof rising to a point would throw the same shadow.' }],
  ['br-garage1', 'flat', [[198.6, -238.2], [204.2, -238.6], [205.1, -232.4], [199.8, -232.2]], { what: 'small garage or shed' }],
  ['br-garage2', 'flat', [[202.3, -219.5], [205, -220.8], [206.4, -214.6], [203.2, -214.2]], { what: 'small garage or shed' }],
];
for (const [id, roof, ring, o = {}] of HOUSES49) {
  const what = o.what || (roof === 'flat' ? 'low shed or row of garages' : 'house');
  TRACED.push({ id: 'h49-' + id, y: 1949, g: 1955.4, gt: 'not recorded (on the aerial photograph of 1949; the USGS map of 1954 still shows its block built up)', house: what === 'house', lv: o.lv ?? (roof === 'flat' ? 1 : 2), look: 'house', roof, ring, ridge: o.ridge,
    src: 'aerial photograph of 1 March 1949 (Aerial Survey of Atlanta, Georgia State University Library)',
    note: `A ${what} on the aerial photograph of 1 March 1949, on a block that the Sanborn map of 1911 shows vacant. Whose it was and the years it was built and pulled down are not recorded here: it is shown from the photograph, drawn in the outline of its roof, while the USGS map of 1954 still shows its block built up; it certainly stood before 1949 and may have stood longer.${o.lv ? '' : ' Its height is not measured.'}${o.more ? ' ' + o.more : ''}` });
}

// Buildings of the Sanborn map of 1911 that a registered photograph shows gone: [the year, what
// stands on their ground in the picture]. (Without this a Sanborn house stays until a recorded
// building takes its ground, which a car park never does.) Each was looked at on the photograph
// of 1 March 1949: evidence/hill/rectified/differences.md.
export const SB_GONE = {
  sb126: [1949, 'a car park'], sb123: [1949, 'a car park'], sb118: [1949, 'a car park'], sb112: [1949, 'a car park'],
  sb88: [1949, 'a car park'], sb83: [1949, 'a car park'], sb77: [1949, 'a car park'],
  sb85: [1949, 'a car park'], sb79: [1949, 'a car park'], sb90: [1949, 'a car park'],
  sb78: [1949, 'a car park'], sb110: [1949, 'the edge of a car park'], sb73: [1949, 'open ground beside a car park'],
  sb47: [1949, 'a larger building'], sb46: [1949, 'a larger building'],
  sb131: [1949, 'the dormitories’ lawn and walks'], sb129: [1949, 'the dormitories’ lawn and walks'], sb132: [1949, 'the dormitories’ lawn'],
  sb133: [1949, 'the dormitories’ lawn'], sb134: [1949, 'a walk'], sb142: [1949, 'a lawn'],
  sb22: [1949, 'parked cars'], sb9: [1949, 'a yard with parked cars'], sb14: [1949, 'a paved forecourt'], sb64: [1949, 'a bare slope'],
  // (the rest of the Sanborn shapes of 1911 inside the registered photograph, looked at one by
  // one on crops of it with the outline drawn, 3 December 2026; those that stand are in SB_SEEN,
  // those it cannot settle (small sheds, a shape on a later roof) are left as they were)
  sb125: [1949, 'parked cars at the side of a road'], sb111: [1949, 'parked cars at the side of a road'],
  sb104: [1949, 'parked cars at the side of a road'], sb122: [1949, 'parked cars at the side of a road'],
  sb119: [1949, 'parked cars at the side of a road'], sb99: [1949, 'parked cars and trees'], sb115: [1949, 'a road'],
  sb100: [1949, 'a car park'], sb102: [1949, 'a car park'], sb94: [1949, 'a car park'], sb124: [1949, 'the edge of a car park'],
  sb107: [1949, 'open ground at the edge of a car park'], sb97: [1949, 'open ground beside a car park'], sb106: [1949, 'open ground'],
  sb91: [1949, 'open ground'], sb92: [1949, 'a yard'], sb95: [1949, 'a lawn'], sb87: [1949, 'a lawn crossed by walks'],
  sb93: [1949, 'a lawn and a walk'],
  // (south of North Avenue, on Sanborn sheet 49 as fitted on 8 December 2026 with its own
  // east-west scale, guidebook 4.14.7; looked at on the photograph's sheet 62)
  sb557: [1949, 'the roadway of Techwood Drive'], sb552: [1949, 'the roadway of Techwood Drive'],
  sb554: [1949, 'open ground with bushes'],
  // (sb140 and sb137, on Grant Field's ground, keep their end of 1912: the field was graded for
  // the first concrete stand from 1913, evidence/grant-field/chronology.md)
};
// Sanborn shapes of 1911 that a registered photograph still shows, a roof in the sheet's outline:
// shown until then, the last evidence that they stood (`id: [year]`; looked at one by one)
export const SB_SEEN = {
  sb121: [1949], sb96: [1949], sb72: [1949], sb42: [1949], sb32: [1949], sb34: [1949], sb50: [1949],
  // (south of North Avenue, guidebook 4.14.7: three on North Avenue, five in the row on the west
  // side of Williams Street; the last three stand inside the hull of Techwood Homes' buildings,
  // which did not take that row: a sighting after a project's year undoes the end the hull gave)
  sb555: [1949], sb559: [1949], sb556: [1949], sb541: [1949], sb536: [1949], sb529: [1949], sb526: [1949], sb518: [1949],
};
// Sanborn shapes the sheet itself letters (the tracing leaves them anonymous)
export const SB_NAMED = {
  // (the first units of the Coon Building, sb13, sb127 and sb11 on the sheet of 1911, are drawn as
  // units of the building itself: `stages` on its entry)
  sb12: { nm: 'Blacksmith Shop', what: 'The sheets of 1899 and 1911 letter it as the blacksmith shop.' },
  sb49: { nm: 'Blacksmith Shop', what: 'The sheet of 1911 letters it as the blacksmith shop (brick to 6 ft, frame above).' },
  // the frame dormitories and the houses the students' campus map of 1908 letters (guidebook
  // 4.14.8; `by`: [year, source] where that map shows a building before the first sheet does)
  sb5: { nm: 'Dormitory, Division F', what: 'The sheet of 1899 letters this and its twin to the east “Dormitories”, this one “Div. F”: two storeys, frame.' },
  sb50: { nm: 'Dormitory, Division E', what: 'The sheet of 1899 letters it “Div. E” of the dormitories (two storeys, frame); the students’ campus map of 1908 has it as “E, Dormitory” and the sheet of 1911 as a dormitory.' },
  sb59: { nm: 'Dormitory F', by: [1908, 'the students’ campus map of 1908 (Junior C.E. ’08, Georgia Tech Archives)'], what: 'The students’ campus map of 1908 draws it and letters it “F, Dormitory”; the sheet of 1911 letters it a dormitory of two storeys. (The Division F of 1899 stood where Lyman Hall was built in 1906.)' },
  sb67: { nm: 'Janitor’s Residence', by: [1908, 'the students’ campus map of 1908 (Junior C.E. ’08, Georgia Tech Archives)'], what: 'The students’ campus map of 1908 draws a house here and letters it “G, Janitor’s Residence”; the sheet of 1911 marks it a dwelling of a storey and a half.' },
  sb388: { nm: 'President’s House', campus: true, by: [1908, 'the students’ campus map of 1908 (Junior C.E. ’08, Georgia Tech Archives)'], what: 'The students’ campus map of 1908 letters this lot, between McAfee and Fowler Streets south of North Avenue, “President’s Lot & Res.” and draws the house on it.' },
  // marked "D" (dwelling) on the sheet, inside the block the model takes for the campus
  sb74: { nm: 'House', campus: false }, sb81: { nm: 'House', campus: false }, sb89: { nm: 'House', campus: false },
  // the Randall Brothers yard between State, Marietta and West North Avenue (sheet 57 of 1911:
  // "Randall Bros., m'f'rs of mill work, also coal & wood yard")
  sb751: { nm: 'Randall Brothers Planing Mill', what: 'The sheet of 1911 letters it as the planing mill, warehouse and office of Randall Brothers, makers of mill work, with glazing and varnishing rooms; brick. The yard round it held about 1,500,000 feet of lumber, with a coal and wood yard beside the railroad siding.' },
  sb780: { nm: 'Lumber Shed', what: 'Lettered “lumber shed” on the sheet of 1911, along the railroad siding of the Randall Brothers yard.' },
  sb767: { nm: 'Lumber Shed', what: 'Lettered “lumber shed” on the sheet of 1911, in the Randall Brothers yard.' },
  sb762: { nm: 'Lumber Shed', what: 'Lettered “lumber shed” on the sheet of 1911, in the Randall Brothers yard.' },
  sb755: { nm: 'Blacksmith and Wagon Maker', what: 'The sheet of 1911 letters it “Bl. Sm. & wagon maker”, at 697 Marietta Street.' },
};

// What a second look at the pictures found about the USGS maps' unnamed shapes (data/topo.json
// `lost`, drawn by catalog.js from the first map that has them), keyed by the shape's id: the
// audit's findings (tools/gen_audit.py CHECKED), each read twice on the four editions and the
// county's photographs (guidebook 4.21.1).
//   drop    another record draws the same building: the shape is not drawn (the reason)
//   ring    the outline drawn instead of the map's (ringWhy: what it leaves out)
//   seen    the last of the county's photographs that shows it standing; gone: the first that
//           shows it gone, its end (before the maps' and a later building's); why: what is there
//   split   parts of the shape that stood longer: { id (added to the shape's), part, ring, seen,
//           gone, why }; the shape's own `ring` is then the rest
//   what    a sentence for the card: what the building was part of
export const MAP_AUDIT = {
  t16: { drop: 'the map’s church at North Avenue and Peachtree Street is North Avenue Presbyterian Church (r4271534), drawn from 1900 in today’s outline: the photographs of 2000 and 2003 show that one building where the maps draw two blocks' },
  t17: { drop: 'the east half of the same church (t16)' },
  t18: { ring: [[-1046, 503], [-1053, 505], [-1053, 524], [-1048, 527], [-1039, 527], [-1035, 521], [-1035, 516], [-1037, 515], [-1037, 506], [-1041, 503]],
    ringWhy: 'without the staff of the cross the map sets over it' },
  // (its north block stood on alone in 2005 and 2006: the line between the parts is that block's
  // south wall on those photographs, z -851 in both readings)
  t19: { drop: 'rows of Herndon Homes, drawn from the photographs (flights.json)' },
  t20: { drop: 'the Roy S. King Facilities, no. 83, drawn in the outline of the photograph of 2000 (flights.json)' },
  // (Neely's: the block north of the reactor's dome stood on after it (guidebook 4.21.2); the dome
  // itself is LOST `neely`, in its round outline on the photograph of 2000)
  t21: { seen: 2012, gone: 2015, why: 'landscaped ground with a path in its place',
    what: 'It stood just north of the dome of the Neely Nuclear Research Center’s reactor, part of the same centre, and outlived the dome.' },
  t22: { drop: 'the dome of the Neely reactor, drawn as Neely (LOST `neely`) in its round outline on the county’s photograph of 2000; the rest of the map’s shape is grass and a corner of the block t21' },
  t23: { seen: 2008, gone: 2010, why: 'open ground crossed by paths in its place' },
  t24: { gone: 2000, why: 'cleared ground' },
  t25: { drop: 'drawn in the outline of the photograph of 2000 (flights.json)' },
  t27: { drop: 'the same (flights.json)' },
  t28: { drop: 'the same (flights.json)' },
};

export const LOST = [
  // (the block of flats that stood straight over the south stand: its plan from the county's photographs of 2000, 2005 and 2010, 4 m give or take, two
  // slabs with a notch between them at each end; its front, height, storeys and windows through the camera of October 1985, which stands square to it; that
  // camera and the one of 2007 agree on it to about 1.5 m)
  { id: 'roosevelt', nm: 'Roosevelt House', y: 1973, g: 2011, lv: 17, h: 46.3, look: 'concrete', bare: true, roof: 'flat', wall: 'ddd6c6', ring: [[183.8, 202], [223.8, 202], [223.8, 212.3], [222.3, 212.3], [222.3, 215.5], [223.8, 215.5], [223.8, 226], [183.8, 226], [183.8, 215.5], [185.3, 215.5], [185.3, 212.3], [183.8, 212.3]],
    plant: [{ x: 203.8, z: 212.5, w: 16.6, d: 9, a: 0, top: 50.5 }], fac: { bay: 5.7, storey: 2.64, base: 0.58, ww: 0.91, sill: 0.1, head: 0.88, rows: 17, ends: false, on: 'a photograph of October 1985' }, note: 'Public housing for the elderly, seventeen storeys, over the south stand from 1973 until it was brought down on 27 February 2011.' },
  // (the Shop: the outline of the Sanborn sheets of 1899 and 1911, which agree with each other and
  // with the roofs on the aerial photograph of 1949 (evidence/hill/rectified): a two-storey
  // machine shop on the south, the one-storey foundry running north from it with a head across
  // its end, a boiler house on the west side. `map`: the USGS shape this replaces. The first
  // Shop of 1888 is on no registered map: it is drawn on the outline of the one rebuilt on its site)
  { id: 'shop1', map: 'Shop', nm: 'The Shop (1888)', y: 1888, g: 1892, lv: 2, look: 'oldbrick', roof: 'gable',
    // the tower, measured on the photograph of 1888 against Tech Tower's beside it (guidebook 4.16.4):
    // 5.8 m square, walls to 29 m, the spire 7.4 m; its place is the photograph's line of sight
    // (35 m west of Tech Tower's tower seen from the south-south-west), against the east end
    spire: { at: [-27.4, 19.6], w: 5.8, h: 29, rise: 7.4 },
    fac: { bay: 2.2, top: 'segmental', on: 'a photograph of 1888' },
    ring: [[-54.5, 4.5], [-30.3, 4.5], [-30.3, 23.7], [-54.5, 23.7]],
    parts: [{ ring: [[-54.3, -53.4], [-32.8, -53.4], [-32.8, 4.5], [-45.2, 4.5], [-45.2, -45], [-54.3, -45]], y: 1888, lv: 1, what: 'the foundry' }],
    note: 'The workshop where students made goods that helped pay for the school. Its tower, with a round opening in the stage under its spire, stood beside the Academic Building’s (the photograph of 1888); it burned with the Shop in 1892. The tower is drawn as that photograph measures it against the Academic Building’s tower, to about a tenth: 5.8 m square, 29 m to the top of its walls, 36 m to the tip; it stood at the Shop’s east end, where the photograph’s line of sight puts it. Its round openings and the small gables at the spire’s foot are not drawn. No map registered here draws this first Shop: it is shown on the outline of the Shop rebuilt on its site (the Sanborn map of 1899).' },
  { id: 'shop2', map: 'Shop', nm: 'The Shop (1892)', y: 1892, g: 1968, lv: 2, look: 'oldbrick', roof: 'gable', fac: { bay: 2.4, ww: 0.49, top: 'flat', on: 'a photograph of about 1902' },
    ring: [[-54.5, 4.5], [-30.3, 4.5], [-30.3, 23.7], [-54.5, 23.7]],
    parts: [
      { ring: [[-54.3, -53.4], [-32.8, -53.4], [-32.8, 4.5], [-45.2, 4.5], [-45.2, -45], [-54.3, -45]], y: 1892, lv: 1, what: 'the foundry, one storey, running north from the machine shop (Sanborn maps of 1899 and 1911)' },
      { ring: [[-52.3, -31.6], [-45.2, -31.6], [-45.2, -13.4], [-52.3, -13.4]], y: 1892, lv: 1, roof: 'flat', what: 'the boiler house on the west side (Sanborn map of 1899)' },
      { ring: [[-57.8, -23.6], [-52.3, -23.6], [-52.3, -14.6], [-57.8, -14.6]], y: 1911, lv: 1, roof: 'flat', what: 'an addition to the boiler house (on the Sanborn map of 1911, not on that of 1899)' },
      { ring: [[-57, -13.4], [-45.2, -13.4], [-45.2, 2], [-57, 2]], y: 1949, lv: 1, roof: 'flat', what: 'a lower addition along the west side (on the aerial photograph of 1949, not on the Sanborn map of 1911)' },
    ],
    note: 'Rebuilt in 1892 after the fire, without the spire; it burned again more than once and was demolished in 1968. Its site is Harrison Square. The Sanborn maps letter its parts: the machine shop on the first floor of the south block with the woodworking and pattern shop above, and the foundry in the long one-storey wing north of it. Its outline is from those maps (1899 and 1911), which the aerial photograph of 1949 bears out; its heights are not measured.' },
  // (Knowles: the outline of the Sanborn sheets of 1899 and 1911, registered on the brick buildings
  // that still stand (evidence/grant-field/rectified): the dormitory of 1897 with the wooden
  // gallery along its west side; by 1911 a dining hall at the north end and bath rooms at the
  // south, each shown from the map that first draws it. The aerial photograph of 1949 shows the
  // row's roofs from about z -20 to 65. `map`: the USGS shape this replaces, 20 m too far north)
  { id: 'knowles', map: 'Knowles', nm: 'Knowles Dormitory', y: 1897, g: 1992, lv: 3, look: 'oldbrick', roof: 'hip',
    ring: [[73.8, 1], [85.5, 1], [85.5, 53.5], [73.8, 53.5], [73.8, 49.6], [71.2, 49.6], [71.2, 5], [73.8, 5]],
    parts: [
      { ring: [[73.9, -13.9], [85.9, -13.9], [85.9, 1], [73.9, 1]], y: 1911, what: 'the dining hall at its north end (on the Sanborn map of 1911, not on that of 1899; its height is not read from the map and is shown as the dormitory’s)' },
      { ring: [[74, 53.5], [85.3, 53.5], [85.3, 62.9], [74, 62.9]], y: 1911, lv: 1, roof: 'flat', what: 'the bath rooms at its south end, one storey (on the Sanborn map of 1911, not on that of 1899)' },
    ],
    note: 'The first permanent residence hall, finished in 1897 and named for Clarence Knowles; no electricity or steam heat at first. The Sanborn maps letter its parts: dormitories and a gymnasium in 1899, and by 1911 a dining hall and kitchen at the north end and bath rooms at the south. Offices from 1947; demolished in 1992. The Bill Moore Student Success Center stands on its site.' },
  // (the four at the north end of Grant Field: outlines traced on the aerial photograph of
  // 1 March 1949, registered to 0.6 m: evidence/grant-field/rectified; map: the USGS shape they replace)
  // (its parts on the oblique photographs of 1949-51, a commencement print of 1950-55 and the vertical of 22 November
  // 1968, Georgia Tech Archives: a long drill hall under a low gable, light walls; a flat block across the north
  // end; a white flat block of three storeys at the south end against the east stand; a lower strip along the
  // west side. The outline is the trace of 1949; where the parts divide inside it is good to 3 m)
  { id: 'armory', map: 'Naval Armory', nm: 'Naval Armory', y: 1934, g: 1980, h: 9, look: 'concrete', roof: 'gable', fac: { bay: 2.45, ww: 0.47, top: 'flat', rows: 2, on: 'photographs of 1946 and 1954' },
    // (the hall's eaves, the front block and the south block's corner through the cameras of the oblique of 1949-51 and
    // the vertical of 1968, to 1.5 m; the outer strip of the lean-to on its west is drawn, the 6 m between it and the
    // hall is roof or yard, not settled)
    ring: [[223.5, -107.3], [242.2, -107.3], [242.2, -60], [223.5, -60]],
    parts: [
      { ring: [[220.5, -124.3], [246.9, -124.3], [246.9, -107.3], [220.5, -107.3]], lv: 2, roof: 'flat', what: 'the two-storey front on Third Street' },
      { ring: [[220.8, -60], [242.2, -60], [242.2, -54.4], [220.8, -54.4]], h: 9, roof: 'flat', what: 'the block at its south end' },
      { ring: [[208.1, -100], [213.6, -100], [213.6, -69], [208.1, -69]], lv: 1, roof: 'flat', what: 'the low lean-to west of it' },
    ],
    note: 'The Naval Reserve Armory, built in 1934 with Civil Works Administration labour at the north-east corner of Grant Field: T-shaped, 88 ft across its two-storey front on Third Street and 236 ft long, with a drill hall of 200 by 60 ft that held a full-size basketball court (The Technique, 16 February 1934). It stood on the site of the old frame gymnasium, which had burned about 1930. Torn down in the summer of 1980 for the Edge Athletic Center. Its outline here is traced from an aerial photograph of 1949.' },
  { id: 'heisman', map: 'Heisman', nm: 'Heisman Gymnasium', roofC: '4d4b48', y: 1936, yt: 'going up in 1936 and very nearly completed that September, in use by October 1938', g: 1995, h: 14, look: 'concrete', roof: 'flat', fac: { bay: 5.2, ww: 0.38, sill: 0.23, head: 0.58, top: 'flat', rows: 1, span: true, on: 'photographs of 1939 and 1953' },
    // (5.5 m west of the trace of 1949: the camera of the oblique photograph of 1949-51 and the vertical of 22 November
    // 1968, solved as a camera, agree on x 154.5 to 201.5 to 1.5 m; the county's photograph of 2000 has the car park
    // on its ground at x 151 to 195)
    ring: [[154.5, -118], [201.5, -118], [201.5, -87], [154.5, -87]],
    note: 'The Auditorium-Gymnasium, later named for coach John Heisman: a New Deal project planned in 1934 to face Third Street just west of the Naval Armory, a concrete-framed hall of 2,500 seats in a restrained classical style, where the first intercollegiate basketball game televised in the South was played. It stood at the north end of the stadium, where the North Stands and Callaway Plaza are now, until 1995. Its outline here is traced from an aerial photograph of 1949.' },
  // (its main roof x 161.7 to 194, the parapet 12 m above the field to 1 m, three ways; lower strips to x 154.8 and
  // 198.7: the same two photographs. The wing at its east is the trace of 1949, moved with it)
  { id: 'heismanpool', nm: 'Swimming pool (Heisman Gymnasium)', y: 1939, g: 1995, h: 12, look: 'concrete', roof: 'flat',
    ring: [[161.7, -87.5], [194, -87.5], [194, -65.5], [161.7, -65.5]],
    parts: [
      { ring: [[154.8, -87], [161.7, -87], [161.7, -65.5], [154.8, -65.5]], h: 8.5, roof: 'flat', what: 'the lower strip along its west side' },
      { ring: [[194, -87], [198.7, -87], [198.7, -65.5], [194, -65.5]], h: 8.5, roof: 'flat', what: 'the lower strip along its east side' },
      { ring: [[198.7, -85.5], [208, -85.5], [208, -77], [198.7, -77]], lv: 1, roof: 'flat', what: 'the one-storey wing at its south-east' },
    ],
    note: 'The swimming pool of the Auditorium-Gymnasium, its south section on the Grant Field side: under construction from the spring of 1938 and nearly finished in April 1939, with seats for spectators on a mezzanine over the pool (The Technique, 21 April 1939; Georgia Tech Alumnus, March/April 1941). The running track passed a few metres from its wall. Gone with the gymnasium in 1995. Its outline here is traced from an aerial photograph of 1949.' },
  { id: 'aaoffice', nm: 'Athletic Association Building', y: 1941, g: 2002, gt: 'by 2003 (it is on the county aerial photograph of 2000; the north stands of 2002-03 stand on its ground)', h: 8, lv: 2, look: 'concrete', roof: 'flat',
    // (its roof x 109.3 to 136.1 on the vertical of 1968, x 108.5 to 135.5 on the county's photograph of 2000: 3 m west of the older trace)
    ring: [[109.3, -123.5], [136.1, -123.5], [136.1, -106], [109.3, -106]],
    note: 'The Athletic Association (Athletic Office) Building, 190 Third Street, at the north-west corner of Grant Field on the corner of Fowler and Third: begun in 1940, its team rooms in use from the autumn of 1941 and its offices by early 1942. Two storeys of reinforced concrete: the upper floor, level with Third Street, held the business, ticket and coaches’ offices; the lower, level with the field, the visiting teams’ rooms and a rifle range (Georgia Tech Alumnus, November 1940 and March 1942). The year it was pulled down is not recorded here. Its outline is traced from an aerial photograph of 1949.' },
  // (a low building north of the west stand: on the vertical photograph of 22 November 1968 (Georgia Tech Archives)
  // and the county's of 2000, where its brown hipped roof is x 128 to 138, z -91 to -67.5 beside a tree (x 127.8 to
  // 137.1 through the camera of 1968). What it was is not on any picture read)
  { id: 'nwhall68', nm: 'Building north of the west stand', y: 1968, yt: 'not recorded: it stands on the aerial photograph of 22 November 1968', g: 2002, gt: 'not recorded: it is on the county aerial photograph of 2000, and the north stands of 2002-03 stand on its ground', lv: 1, look: 'concrete', roof: 'gable', roofC: '6b5a50',
    ring: [[128, -91], [138, -91], [138, -67.5], [128, -67.5]],
    src: 'aerial photograph of 22 November 1968 (Georgia Tech Archives); Fulton County aerial photograph of 2000',
    note: 'A one-storey building with a gabled roof between the west stand and the Athletic Association Building. Its name, its walls and the years it was built and pulled down are not recorded here.' },
  // (Hightower: traced on the aerial photograph of 1 March 1949 (roofed by then) and on the
  // county's photograph of 2000, which agree to 2 m: a north block and a wider block across its
  // south end. evidence/hill/rectified. `map`: the USGS shape this replaces, 36 m too long)
  { id: 'hightower', map: 'Hightower', nm: 'Hightower Textile Building', y: 1949, g: 2002, lv: 3, look: 'buff', fac: { ww: 0.93, sill: 0.18, head: 0.78, top: 'flat', on: 'photographs of 1953 and 1955' },
    ring: [[-273, -278], [-235, -278], [-235, -229], [-231, -229], [-231, -205], [-279, -205], [-279, -229], [-273, -229]],
    note: 'The Hightower Textile Engineering Building, finished in 1949. It flooded whenever it rained; it was demolished in 2002 to make Tech Green. Its outline is traced from the aerial photograph of 1 March 1949, on which it is already roofed, and the county’s photograph of 2000; its height is not measured (shown as three storeys).' },
  // (Neely: the reactor's dome, a circle fitted to its edge on the county's photograph of 2000
  // (centre -312.75, -745.7, 25.4 m across; the second reading 26 m, its centre within 0.3 m), on
  // every photograph to 2006, a building site in 2007. Until 4 December 2026 it was drawn on the
  // USGS shape at -345, -661, which is the Electronics Research Building (below). The year: the
  // Fact Books' building 87, "Neely", 1963. Height not measured: 13.2 m to the top of the
  // renderer's dome, as the record had it. One floor (Wikipedia's infobox) and plain walls
  // (`mech`): the photograph of 1974 shows a ribbed round hall without windows, its walls taller
  // than its low dome: `domeRise` 3.3 m, a quarter of the unmeasured height, where the renderer's
  // own rule gave half; `wall`: the hall is white on that photograph and the county's. guidebook 4.21.2)
  { id: 'neely', nm: 'Neely Nuclear Research Center', y: 1963, g: 2007,
    gt: 'by 2007 (a building site on the county’s aerial photograph of 2007; the dome stands on that of 2006)',
    at: [-312.75, -745.7], round: 12.7, h: 13.2, lv: 1, look: 'mech', roof: 'dome', domeRise: 3.3, wall: 'e4e2da', domeC: 'ecebe6',
    note: 'The reactor building of the Frank H. Neely Nuclear Research Center, Georgia Tech’s research reactor: a round hall with ribbed walls under a dome, a tall stack beside it (the Blue Print’s photograph of 1974). Built in 1963 (the Fact Books, building 87). The reactor was defueled because of the nearby 1996 Olympics and decommissioned in November 1999 (Wikipedia); the dome itself stands on Fulton County’s aerial photographs until 2006 and is gone, a building site, on that of 2007. Its outline is the dome on the photograph of 2000; neither its height nor its dome’s rise is measured (shown 13 m to the top, with a low dome over taller walls, as that photograph has them). The centre’s block north of it stood on until 2012–15.' },
  // (the Electronics Research Building: the Alumnus of November/December 1964 (SMARTech
  // 1853/51109, p. 33) puts it "between State Street and Atlantic Drive, facing Sixth, just south
  // of the Frank H. Neely Nuclear Research Center"; the Marcus Nanotechnology Building went up on
  // its site (Wikipedia, Marcus Nanotechnology Building), and this is the only building on that
  // site on the county's photographs of 2000-2006; the Fact Books' building 79, "Electronic
  // Research", 1965, listed to the edition of 2007 (Wikipedia: 1966). Its outline: the roof as
  // traced on the photograph of 2000, the second reading within 1.5 m on every side, in place of
  // the 1983 map's shape (`map`), which is turned 3.6 degrees and falls 3-7 m short on the north
  // and 4-5 m on the east. The south wall lies 1.7 m further south east of x -344 (my reading; the
  // second gives -650 for the whole wall; each edge moves from the map's line only as far as the
  // nearer reading, 4.14.4). Two storeys: the drawing of 1966 and the Blue Print's photograph of
  // 1974, from the street; the article of 1964 gives three floors, two at ground level on a
  // sloping lot. guidebook 4.21.2)
  { id: 'elecres', map: 'Electronics Research', nm: 'Electronics Research Building', y: 1965, yt: '1965 (the Fact Books; Wikipedia gives 1966)', g: 2007,
    gt: 'by 2007 (a building site on the county’s aerial photograph of 2007; it stands on that of 2006)', lv: 2, look: 'concrete',
    ring: [[-375.7, -678.8], [-310.4, -678.8], [-310.4, -648.4], [-344, -648.4], [-344, -650.1], [-375.7, -650.1]],
    note: 'The Engineering Experiment Station’s Electronics Research Building, the Fact Books’ building 79. The Georgia Tech Alumnus of November/December 1964 found it under construction “just south of the Frank H. Neely Nuclear Research Center”, three floors, two of them at ground level on a sloping lot, to be finished by September 1965. The Station’s drawing of 1966 (Bothwell and Nash, architects) shows a brick block beside a wing of white panels and tall windows over a glazed ground floor; the Blue Print’s photograph of 1974 shows that wing and its sign. It stands on Fulton County’s aerial photographs until 2006; that of 2007 shows the building site of the Marcus Nanotechnology Building. Its outline is the roof on the photograph of 2000; its height is not measured (two storeys, as the street front shows them).' },
  { id: 'crum', nm: 'Crum & Forster Building (rear)', y: 1928, g: 2013, at: [600, -341], w: 33, d: 26, rot: 0, lv: 2, look: 'oldbrick',
    note: 'Two-thirds of the 1928 office building on Spring Street were demolished in September 2013 to clear the site for Coda; a court made Georgia Tech keep the front.' },
  { id: 'deltachi2005', nm: 'Delta Chi house (2005)', y: 2005, g: 2017, gt: 'for the house of 2018', lv: 2, look: 'house', roof: 'gable', ring: [[162, -457], [173.5, -457], [173.5, -428.5], [162, -428.5]],
    src: 'outline from Fulton County’s aerial photographs of 2007 to 2015', note: 'Delta Chi’s house at 176 Fifth Street, opened in 2005 and torn down for the chapter’s present house of 2018.' },
  { id: 'coliseum', nm: 'Alexander Memorial Coliseum', y: 1956, g: 2011, at: [185.3, -894.3], round: 37, h: 6, lv: 1, look: 'brick', dome: true,
    note: 'Opened in 1956 at Tenth and Fowler, 82 m across under a dome of 32 steel ribs; named for coach William Alexander. Rebuilt inside its dome as McCamish Pavilion, 2011–2012.' },
];

// Techwood Homes (1936–1996), the first federally funded public housing in
// the United States, between Georgia Tech and Coca-Cola: bounded by North
// Avenue, Williams, Parker and Lovejoy Streets (HABS GA-2257). Dedicated by
// President Roosevelt at Grant Field on 29 November 1935, finished on 15
// August 1936 (Wikipedia). The dormitory, Buildings 1-3, the store and the
// garage were recorded by HABS in 1993 for demolition for the Olympic
// Village; the rest came down in 1996. The buildings are drawn from the 1934
// site plan (data/techwood.js, made by tools/gen_techwood.py).
export const TECHWOOD = { y: 1936, g: 1996, gNorth: 1995, x0: 140, x1: 420, z0: 150, z1: 830 };

// An OpenStreetMap outline that sits beside its building, moved as a whole ([east, south] in
// metres) onto the roof the lidar survey of 2019 measured (guidebook 4.16.5): the shape stays the
// map's, only its place changes, and the card says so. The lidar zones of gen_lidar.py were cut
// on the unmoved outline: such a building needs its roof from gen_roofs.py.
export const OUTLINE_MOVE = {
  w42726143: { ring: [[125.6, -569], [153.6, -569], [153.6, -540.3], [141.2, -540.3], [141.2, -555], [125.6, -555]], on: 'the lidar survey of 2019 and a photograph (OpenStreetMap’s outline takes in the terrace and the porch)' },
  w179220688: { ring: [[-146.7, -402.8], [-147.3, -365.9], [-100.7, -365.5], [-100.7, -383.7], [-91.2, -383.7], [-91.2, -385.9], [-93.1, -385.9], [-93, -391.4], [-90.2, -391.4], [-90.4, -402.7], [-143.4, -402.8]], on: 'OpenStreetMap; its open stair and terrace, on the south-east corner, are drawn apart' },
  w40811925: { ring: [[-410.7, 198.6], [-348.1, 173.6], [-336.7, 202.2], [-399.3, 227.2]], on: 'the roof on the lidar survey of 2019 (OpenStreetMap’s outline stands 6 m further west and is 2 m longer)' },
  w42725820: { by: [1.0, -0.3], on: 'OpenStreetMap, moved 1 m east and 0.3 m north: the lidar survey of 2019 has its walls and its raised middle there' },
  w42706716: { by: [2.6, 0.2], on: 'OpenStreetMap, moved 2.6 m east: the lidar survey of 2019 has the main block’s roof (23.6 m by 16.6 m, its eaves overhanging) centred there, and the south wing’s east side' },
  r3178621: { ring: [[-396, -205.2], [-354.2, -205], [-354.2, -122.7], [-396.3, -122.9]], on: 'the west building of OpenStreetMap’s outline, squared to the lidar survey; its east part is a wing of 2022' },
  w42726641: { ring: WALLS, on: 'OpenStreetMap; its glass front from the lidar survey of 2019 and a photograph' },
  w42726152: { ring: [[128.2, -594.6], [128.2, -597], [151.9, -597], [151.9, -589.8], [154.6, -589.8], [154.6, -581], [151.9, -581], [151.9, -576], [125.2, -576], [125.2, -582.4], [125.2, -594.6]], on: 'OpenStreetMap’s outline without the terrace behind, set on the lidar survey of 2019' },
  w42725913: { ring: [[143.9, -459.8], [143.9, -448.4], [141.3, -448.4], [141.3, -437.4], [132.3, -437.4], [132.3, -432], [121.5, -432], [121.6, -460]], on: 'OpenStreetMap; its south side set on the lidar survey of 2019' },
  w42706130: { ring: [[-200.8, -470.6], [-188.5, -470.6], [-188.5, -430.4], [-200.8, -430.4]], on: 'the roof on the lidar survey of 2019 and the county’s photograph of 2012 (OpenStreetMap’s outline stands 2 to 3 m further east)' },
  w42706750: { by: [-2.5, -1.8], on: 'OpenStreetMap, moved 2.5 m west and 1.8 m north: the lidar survey of 2019 has all its gables there' },
};

// Streets, dated like buildings: a street is shown from the first source that shows it.
// STREET_FROM: stretches of today's streets that a map of an earlier year proves were not there
// yet, with the first year a source has them (box: x0, z0, x1, z1 in the frame).
// OLD_STREETS: streets no longer on today's map, from a registered map or photograph, with the
// year they went. STREET_FIX: corrections to the streets traced from the Sanborn maps (with a
// box: to the stretch inside it).
// (Grant Field's edges are the first entries: evidence/grant-field/. The rest of the campus
// follows, map by map: docs/accuracy-plan.md, section 6.)
export const STREET_FROM = [
  // the path beside Tech Parkway: cars are parked along its line on the county's photograph of 2015, and none on that of 2018 (guidebook 4.39)
  { name: 'PATH Parkway', box: [-960, -300, -100, 160], y: 2018, src: 'parked cars on its line on the aerial photograph of 2015; there on that of 2018' },
  // Techwood Drive past Grant Field: the Sanborn map of 1911 draws no street there (the athletic
  // field's fence, and house lots); The Technique names it from 1922, on the east side of the
  // stadium by 1926
  { box: [249, -140, 263, 146], y: 1922, src: 'not on the Sanborn map of 1911; named in The Technique from 1922' },
  // Techwood Drive and Brittain Drive north of Third Street: the Sanborn map of 1911 shows the
  // ground north of Third Street blank and letters it "vacant beyond"; an oblique aerial
  // photograph of a game day, dated by what stands on it to 1934-36 (Lane Brothers, Georgia State
  // University Library: evidence/grant-field, gsu-lane-14009), has both streets, lined with
  // houses, as far as Fourth Street. Shown from the photograph's latest year; when they were
  // opened between 1911 and then is not recorded here
  { box: [249, -292, 268, -148], y: 1936, src: 'the Sanborn map of 1911 shows vacant ground; on an aerial photograph of 1934-36' },
  { box: [146, -292, 184, -148], y: 1936, src: 'the Sanborn map of 1911 shows vacant ground; on an aerial photograph of 1934-36' },
  // the west end of Fourth Street and its turning loop by Clough Commons: the photographs of 1949
  // and 2000 show the road running on to the south-west on another line (OLD_STREETS), with no
  // loop; Clough Commons (2011) stands across that line
  { box: [-127, -310, -89.5, -245], y: 2011, src: 'the aerial photographs of 1949 and 2000 show the old road on another line; Clough Commons (2011) stands across it' },
  // Tech Parkway (`name`: this street only, not the others in the box): the USGS map revised in
  // 1968 still draws Hemphill Avenue through to North Avenue and, dashed, a road proposed on the
  // parkway's line; the revision of 1973 draws the new road, from North Avenue to the older
  // street it joins at about x -940, and Hemphill Avenue south-east of it no more
  { name: 'Tech Parkway', box: [-945, -300, -120, 137], y: 1973, src: 'proposed (dashed) on the USGS map revised in 1968; built on the revision of 1973' },
  // Ferst Drive's south side, from the old line of Hemphill Avenue west past State Street and
  // round the south-west corner to the street on the west side (x -720): dashed (proposed) on the
  // map revised in 1968, a road on the revision of 1973
  { name: 'Ferst Drive', box: [-728, -205, -178, 24], y: 1973, src: 'proposed (dashed) on the USGS map revised in 1968; built on the revision of 1973' },
  // and its north-east curve, from the street on the north side (z -620) down to Fifth Street:
  // the maps of 1954 and 1968 draw house blocks across it, the revision of 1973 the curve.
  // (The west and north sides lie on streets the map of 1954 already draws; between x -590 and
  // -400 the north side was straightened by 1973, which is not shown.)
  { name: 'Ferst Drive', box: [-165, -615, -38, -484], y: 1973, src: 'not on the USGS maps of 1954 and 1968; on the revision of 1973' },
];
// GROUND_FROM: today's paving (plazas, courts) inside a box, known from a picture of an earlier
// year not to have been there: shown from the year given
export const GROUND_FROM = [
  // Centennial Olympic Park's plazas and walks: with the park, made for the Olympics of 1996
  { box: [85, 1160, 240, 1605], y: 1996, src: 'Centennial Olympic Park, made for the Olympics of 1996' }, { box: [-12, 1160, 85, 1480], y: 1996, src: 'Centennial Olympic Park, made for the Olympics of 1996' },
  // the car park behind the President's House: bare earth and trees on the photograph of 1949
  { box: [-196, -967, -66, -930], y: 2000, src: 'not on the aerial photograph of 1949; on that of 2000' },
  // round the Callaway and Healey Apartments: today's walks and drives came with the buildings they serve (the Graduate Living Center, 1992; Tenth and Home, 2004);
  // the photograph of 1949 has others (OLD_STREETS), and woods west of Holly Street. East of them the drives of Turner's campus: first on the county's photograph of 2000
  { box: [-222, -1095, -128, -989], y: 1992, src: 'woods on the aerial photograph of 1949; with the Graduate Living Center' },
  { box: [-222, -1210, -128, -1095], y: 2004, src: 'woods on the aerial photograph of 1949; with Tenth and Home' },
  { box: [-128, -1210, -116, -1081], y: 2004, src: 'not on the aerial photograph of 1949; with Tenth and Home' },
  { box: [-116, -1210, 1, -989], y: 2004, src: 'not on the aerial photograph of 1949; with Tenth and Home' },
  { box: [1, -1210, 45, -989], y: 2000, src: 'not on the aerial photograph of 1949; on that of 2000' },
  { box: [125, -553, 142, -540], y: 2015, src: 'on the aerial photograph of 2015, not on that of 2012' },
  // round Grant Field: none of today's plazas is on the photographs of 1949, 1952 or 1974
  // (the gymnasium, the armory and their yards stood there); they date from the rebuilding of
  // 2001-03 at the earliest
  { box: [100, -140, 250, 140], y: 2003, src: 'not on the aerial photographs of 1949, 1952 and 1974' },
  { box: [650, -520, 665, -500], y: 2026, src: 'the towers beside it opened in 2026' },
  // Peterson Hall's courts and walks (NEW_GROUND)
  { box: [-1170, -885, -1045, -775], y: 2026, src: 'the hall opened in the summer of 2026' },
  // the plaza along the Student Center's wing of 2022 (NEW_GROUND)
  { box: [-330, -152, -316, -148], y: 2022, src: 'photographs of 2022 and from above' }, { box: [-302, -138, -299, -134], y: 2022, src: 'photographs of 2022 and from above' },
  // Griffin Track's infield: the pads for the jumps and throws, with the track (AREA_FROM)
  { box: [-60, -832, 60, -745], y: 1985.5, src: 'Griffin Track built in the summer of 1985 (media guide 2008-09)' },
];
// AREA_FROM: an area of today's map (c: 'track' or 'pool', as gen_osm.py classes it) whose first
// year is recorded: shown from `y` (by the box its middle lies in). Without one, a track shows
// from the 1960s and a pool from 1950 by a rule, not a record (ground.js; guidebook 4.23)
export const AREA_FROM = [
  // Griffin Track: "Griffin Track was originally built in the summer of 1985" (Georgia Tech Men's
  // Track & Field media guide 2008-09, SMARTech); the USGS map of 1983 has a street across its
  // site; the county's photograph of 2000 the track (guidebook 4.23.1)
  { c: 'track', name: 'Griffin Track', box: [-60, -832, 60, -745], y: 1985.5,
    src: 'Georgia Tech Men\'s Track & Field media guide 2008-09 ("built in the summer of 1985"); a street on the USGS map of 1983' },
  // the other running tracks of today's map, each looked at on the county's photographs (7 December
  // 2026, guidebook 4.24.1; until then a rule showed them from the early 1960s). The first box
  // that holds an area's middle counts, so the stadium's north end comes before the stadium
  // (a painted loop on the roof of a parking deck west of Northside Drive: woods and a railway
  // spur in 2000, the deck's plain roof in 2010)
  { c: 'track', name: 'a running track', box: [-1745, -650, -1600, -565], y: 2012, src: "first on the county's aerial photograph of 2012; the deck's roof without it on that of 2010" },
  // (the stadium at Atlanta University Center, 2.1 km south: its north end was pale ground inside
  // the curve until 2018 and has the track's surface from 2020)
  { c: 'track', name: 'a running track', box: [-1580, 2080, -1505, 2110], y: 2020, src: "first on the county's aerial photograph of 2020; pale ground inside the track's curve on that of 2018" },
  // (the track itself: on the photograph of 2000, the county's earliest; the USGS maps letter
  // "Atlanta University" across the site and draw nothing under it)
  { c: 'track', name: 'a running track', box: [-1600, 2060, -1490, 2270], y: 2000, src: "first on the county's aerial photograph of 2000, the earliest the county has" },
  // (a track round two courts on a roof in Midtown: there in 2000)
  { c: 'track', name: 'a running track', box: [1045, 1160, 1100, 1218], y: 2000, src: "first on the county's aerial photograph of 2000, the earliest the county has (round two courts on a roof)" },
  // swimming pools of 150 m² or more not on the county's photograph of 2000: each from the first
  // photograph that shows it finished (water, or a cover over a finished pool; construction on the
  // one before); three on none of the photographs, as a pool only on today's map, from today
  // (guidebook 4.23.4; the five on the photograph of 2000 keep the rule)
  { c: 'pool', name: "a swimming pool", box: [-2058,  1852,  -2032,  1864], y: 2008, src: "first on the county's aerial photograph of 2008; not finished on that of 2007" },
  { c: 'pool', name: "a swimming pool", box: [-1725,  -692,  -1694,  -662], y: 2006, src: "first on the county's aerial photograph of 2006; not finished on that of 2005" },
  { c: 'pool', name: "a swimming pool", box: [-1249,  -568,  -1223,  -546], y: 2010, src: "first on the county's aerial photograph of 2010; not finished on that of 2008" },
  { c: 'pool', name: "a swimming pool", box: [-961,  805,  -940,  820], y: 2005, src: "first on the county's aerial photograph of 2005; not finished on that of 2003" },
  { c: 'pool', name: "a swimming pool", box: [-945,  -2243,  -920,  -2213], y: 2017, src: "first on the county's aerial photograph of 2017; not finished on that of 2016" },
  { c: 'pool', name: "a swimming pool", box: [-801,  -2193,  -778,  -2170], y: 2018, src: "first on the county's aerial photograph of 2018; not finished on that of 2017" },
  { c: 'pool', name: "a swimming pool", box: [-742,  -1577,  -723,  -1550], y: 2017, src: "first on the county's aerial photograph of 2017; not finished on that of 2016" },
  { c: 'pool', name: "a swimming pool", box: [-562,  -1875,  -542,  -1849], y: 2005, src: "first on the county's aerial photograph of 2005; not finished on that of 2003" },
  { c: 'pool', name: "a swimming pool", box: [-527,  -1743,  -506,  -1722], y: 2015, src: "first on the county's aerial photograph of 2015; not finished on that of 2012" },
  { c: 'pool', name: "a swimming pool", box: [-519,  2765,  -496,  2790], y: 2020, src: "first on the county's aerial photograph of 2020; not finished on that of 2018" },
  { c: 'pool', name: "a swimming pool", box: [-493,  -1934,  -474,  -1909], y: 2007, src: "first on the county's aerial photograph of 2007; not finished on that of 2006" },
  { c: 'pool', name: "a swimming pool", box: [-337,  -2155,  -304,  -2140], y: 2006, src: "first on the county's aerial photograph of 2006; not finished on that of 2005" },
  { c: 'pool', name: "a swimming pool", box: [-263,  -2004,  -236,  -1986], y: 2010, src: "first on the county's aerial photograph of 2010; not finished on that of 2008" },
  { c: 'pool', name: "a swimming pool", box: [474,  -826,  496,  -798], y: 2016, src: "first on the county's aerial photograph of 2016; not finished on that of 2015" },
  { c: 'pool', name: "a swimming pool", box: [490,  -198,  507,  -174], y: 2018, src: "first on the county's aerial photograph of 2018; not finished on that of 2017" },
  { c: 'pool', name: "a swimming pool", box: [524,  -1827,  540,  -1804], y: 2018, src: "first on the county's aerial photograph of 2018; not finished on that of 2017" },
  { c: 'pool', name: "a swimming pool", box: [548,  -1054,  565,  -1032], y: 2018, src: "first on the county's aerial photograph of 2018; not finished on that of 2017" },
  { c: 'pool', name: "a swimming pool", box: [574,  795,  590,  826], y: 2008, src: "first on the county's aerial photograph of 2008; not finished on that of 2007" },
  { c: 'pool', name: "a swimming pool", box: [584,  -1731,  601,  -1706], y: 2026, src: "on none of the county's photographs (2000-2022): a play area on a roof on the photographs of 2007-2017, in shadow after; today's map only" },
  { c: 'pool', name: "a swimming pool", box: [618,  -845,  638,  -822], y: 2006, src: "first on the county's aerial photograph of 2006; not finished on that of 2005" },
  { c: 'pool', name: "a swimming pool", box: [846,  -652,  866,  -632], y: 2006, src: "first on the county's aerial photograph of 2006; not finished on that of 2005" },
  { c: 'pool', name: "a swimming pool", box: [856,  -1247,  882,  -1231], y: 2017, src: "first on the county's aerial photograph of 2017; not finished on that of 2016" },
  { c: 'pool', name: "1010 Midtown Resident's Pool", box: [959,  -1218,  985,  -1196], y: 2008, src: "first on the county's aerial photograph of 2008; not finished on that of 2007" },
  { c: 'pool', name: "a swimming pool", box: [993,  -568,  1023,  -554], y: 2008, src: "first on the county's aerial photograph of 2008; not finished on that of 2007" },
  { c: 'pool', name: "a swimming pool", box: [1036,  -842,  1052,  -816], y: 2003, src: "first on the county's aerial photograph of 2003; not finished on that of 2000" },
  { c: 'pool', name: "a swimming pool", box: [1108,  -460,  1129,  -423], y: 2026, src: "on none of the county's photographs (2000-2022): a courtyard in shadow on every photograph since its building (2018); today's map only" },
  { c: 'pool', name: "a swimming pool", box: [1182,  -1230,  1195,  -1207], y: 2026, src: "on none of the county's photographs (2000-2022): yards under trees, no pool on any photograph; today's map only" },
  { c: 'pool', name: "a swimming pool", box: [1252,  -1393,  1278,  -1380], y: 2020, src: "first on the county's aerial photograph of 2020; not finished on that of 2018" },
  { c: 'pool', name: "a swimming pool", box: [1285,  -1447,  1314,  -1432], y: 2003, src: "first on the county's aerial photograph of 2003; not finished on that of 2000" },
  { c: 'pool', name: "a swimming pool", box: [1310,  -1254,  1322,  -1225], y: 2018, src: "first on the county's aerial photograph of 2018; not finished on that of 2017" },
  { c: 'pool', name: "a swimming pool", box: [1486,  2730,  1502,  2758], y: 2020, src: "first on the county's aerial photograph of 2020; not finished on that of 2018" },
  { c: 'pool', name: "a swimming pool", box: [1540,  2401,  1559,  2423], y: 2010, src: "first on the county's aerial photograph of 2010; not finished on that of 2008" },
  { c: 'pool', name: "a swimming pool", box: [1617,  -1666,  1654,  -1636], y: 2010, src: "first on the county's aerial photograph of 2010; not finished on that of 2008" },
  // ponds and fountains (30 December 2026, guidebook 4.43): until then all of them in every year. Lake Clara Meer and the waterworks' reservoirs have no entry: always
  { c: 'water', name: "a pond or fountain", box: [-1990, 2688, -1982, 2696], y: 2000, src: "first on the county's aerial photograph of 2000, the earliest the county has" },
  { c: 'water', name: "a pond or fountain", box: [-2010, 850, -1937, 861], y: 2020, src: "first on the county's aerial photograph of 2020; not on that of 2015" },
  { c: 'water', name: "a pond or fountain", box: [-1951, 861, -1933, 879], y: 2020, src: "first on the county's aerial photograph of 2020; not on that of 2015" },
  { c: 'water', name: "a pond or fountain", box: [-1474, 147, -1465, 159], y: 2022, src: "first on the county's aerial photograph of 2022; not on that of 2020" },
  { c: 'water', name: "a pond or fountain", box: [-1344, -1769, -1311, -1736], y: 2000, src: "first on the county's aerial photograph of 2000, the earliest the county has" },
  { c: 'water', name: "a pond or fountain", box: [-1382, -1743, -1347, -1708], y: 2000, src: "first on the county's aerial photograph of 2000, the earliest the county has" },
  { c: 'water', name: "a pond or fountain", box: [-1157, 1092, -1100, 1192], y: 2022, src: "first finished on the county's aerial photograph of 2022; being built on that of 2020" },
  { c: 'water', name: "a pond or fountain", box: [-1104, 1224, -1090, 1237], y: 2022, src: "first finished on the county's aerial photograph of 2022; being built on that of 2020" },
  { c: 'water', name: "a pond or fountain", box: [-1119, 1221, -1109, 1231], y: 2022, src: "first finished on the county's aerial photograph of 2022; being built on that of 2020" },
  { c: 'water', name: "a pond or fountain", box: [-1136, 1202, -1119, 1220], y: 2022, src: "first finished on the county's aerial photograph of 2022; being built on that of 2020" },
  { c: 'water', name: "Grace Midtown Reflection Pool", box: [-1246, 169, -1230, 193], y: 2020, src: "first on the county's aerial photograph of 2020; not on that of 2015" },
  { c: 'water', name: "a pond or fountain", box: [-743, -1757, -667, -1706], y: 2000, src: "a pond on the county's aerial photograph of 2000, reshaped by 2020; today's outline" },
  { c: 'water', name: "a pond or fountain", box: [-638, -2034, -500, -1917], y: 2005, src: "first in this shape on the county's aerial photograph of 2005; an older pond on that of 2000" },
  { c: 'water', name: "Reflecting Pond", box: [152, 1386, 197, 1404], y: 1996, src: "Centennial Olympic Park, made for the Olympics of 1996; on the county's aerial photograph of 2000" },
  { c: 'water', name: "Water Basin B", box: [203, 1302, 223, 1320], y: 1996, src: "Centennial Olympic Park, made for the Olympics of 1996; on the county's aerial photograph of 2000" },
  { c: 'water', name: "Water Basin B", box: [203, 1289, 223, 1306], y: 1996, src: "Centennial Olympic Park, made for the Olympics of 1996; on the county's aerial photograph of 2000" },
  { c: 'water', name: "Water Basin A", box: [189, 1316, 212, 1352], y: 1996, src: "Centennial Olympic Park, made for the Olympics of 1996; on the county's aerial photograph of 2000" },
  { c: 'water', name: "Water Basin D", box: [203, 1239, 224, 1257], y: 1996, src: "Centennial Olympic Park, made for the Olympics of 1996; on the county's aerial photograph of 2000" },
  { c: 'water', name: "Water Basin D", box: [203, 1225, 224, 1243], y: 1996, src: "Centennial Olympic Park, made for the Olympics of 1996; on the county's aerial photograph of 2000" },
  { c: 'water', name: "Water Basin C", box: [191, 1253, 212, 1293], y: 1996, src: "Centennial Olympic Park, made for the Olympics of 1996; on the county's aerial photograph of 2000" },
  { c: 'water', name: "a pond or fountain", box: [221, 1163, 238, 1180], y: 2020, src: "first on the county's aerial photograph of 2020; not on that of 2015" },
  { c: 'water', name: "a pond or fountain", box: [70, -792, 78, -784], y: 1985.5, src: "with Griffin Track" },
  { c: 'water', name: "a pond or fountain", box: [395, 2131, 441, 2184], y: 2000, src: "first on the county's aerial photograph of 2000, the earliest the county has" },
  { c: 'water', name: "a pond or fountain", box: [383, 2166, 412, 2192], y: 2000, src: "first on the county's aerial photograph of 2000, the earliest the county has" },
  { c: 'water', name: "a pond or fountain", box: [385, 2152, 430, 2192], y: 2000, src: "first on the county's aerial photograph of 2000, the earliest the county has" },
  { c: 'water', name: "a pond or fountain", box: [609, 1779, 644, 1856], y: 2000, src: "first on the county's aerial photograph of 2000, the earliest the county has" },
  { c: 'water', name: "a pond or fountain", box: [598, 1868, 624, 1894], y: 2000, src: "first on the county's aerial photograph of 2000, the earliest the county has" },
  { c: 'water', name: "a pond or fountain", box: [729, 2149, 754, 2170], y: 2000, src: "first on the county's aerial photograph of 2000, the earliest the county has" },
  { c: 'water', name: "a pond or fountain", box: [862, 2063, 879, 2080], y: 2000, src: "first on the county's aerial photograph of 2000, the earliest the county has" },
  { c: 'water', name: "a pond or fountain", box: [728, 1356, 746, 1366], y: 2000, src: "first on the county's aerial photograph of 2000, the earliest the county has" },
  { c: 'water', name: "a pond or fountain", box: [693, -1055, 703, -1045], y: 2005, src: "first on the county's aerial photograph of 2005; not on that of 2000" },
  { c: 'water', name: "a pond or fountain", box: [702, -1055, 711, -1045], y: 2005, src: "first on the county's aerial photograph of 2005; not on that of 2000" },
  { c: 'water', name: "a pond or fountain", box: [686, -1055, 694, -1045], y: 2005, src: "first on the county's aerial photograph of 2005; not on that of 2000" },
  { c: 'water', name: "a pond or fountain", box: [1216, 755, 1241, 769], y: 2000, src: "first on the county's aerial photograph of 2000, the earliest the county has" },
  { c: 'water', name: "330 McGill Place Detention Pond", box: [1572, 900, 1587, 936], y: 2026, src: "on none of the county's photographs (2000-2022); today's map only" },
  { c: 'water', name: "a pond or fountain", box: [-374, 1696, -335, 1736], y: 2000, src: "first on the county's aerial photograph of 2000, the earliest the county has" },
];
// WALK_FROM: today's walks across an open lawn, dated by the pictures rather than by the buildings
// near their ends (which drew them a piece at a time, from the 1880s). `walks`: the middle of each
// of today's walks it dates (a point within a metre of the middle of the way, by its length); each
// is shown whole from `y`, the year of the first picture that shows it. `box`: what stands on the
// lawn (benches, a flagpole) waits as well
// (`within`: every walk whose middle lies in the box)
export const WALK_FROM = [
  // Centennial Olympic Park: all its walks on the county's photograph of 2000 (they came piece by piece with the buildings round it)
  { y: 1996, within: [85, 1160, 240, 1605], walks: [], src: 'Centennial Olympic Park, made for the Olympics of 1996' }, { y: 1996, within: [-12, 1160, 85, 1480], walks: [], src: 'Centennial Olympic Park, made for the Olympics of 1996' },
  // the lawn south of Tech Tower, east of the Swann Building, to North Avenue (guidebook 4.18.2,
  // read twice). The students' campus map of 1908 (Junior C.E. '08: evidence/grant-field) draws
  // it as open ground with no walk across it (bands of lines along its edges, which the map does
  // not explain); the bird's-eye drawing in The Blue Print of 1915 one diagonal walk, from steps
  // at the corner of North Avenue and Fowler Street; the aerial photograph of 1 March 1949 the two
  // diagonals crossing as today's do (the north-west end under trees), one walk down the east side
  // from the junction at the north-east corner, and paving at the south-east corner
  { y: 1949, src: 'not on the campus map of 1908; on the aerial photograph of 1949', box: [-8, 68, 90, 134],
    walks: [[52.5, 75.2], [12.0, 110.1], [25.9, 79.6], [16.2, 69.8], [59.2, 108.5], [80.0, 93.6], [64.2, 55.8], [65.9, 62.6],
      [80.3, 126.0], [83.7, 129.1], [86.8, 133.8]] },
  // the circle where the diagonals cross, and the short walks in the south-east quarter: not on
  // the photograph of 1949 (the walks cross plainly there: OLD_STREETS); on the county's
  // photograph of 2000 (the walk to the east side by its first metres, the rest under trees; the
  // last few metres to the corner with the walk they end)
  { y: 2000, src: 'not on the aerial photograph of 1949; on the aerial photograph of 2000',
    walks: [[33.7, 86.4], [71.7, 103.7], [74.5, 116.2], [81.2, 125.2]] },
  // on no picture before today's map: the second walk down the north end of the east side, from
  // beside Knowles Dormitory (the photograph of 1949 has one walk there, from the junction, and
  // open ground where this one starts), and the steps from the east walk down to Fowler Street
  // (under trees in 1949, 2000 and 2022)
  { y: 2026, src: 'on no picture before today\'s map (the photographs of 1949, 2000 and 2022)',
    walks: [[71.3, 65.2], [75.6, 76.7], [65.6, 55.4], [81.4, 92.8], [87.7, 92.7], [95.0, 92.7]] },
  // the walk along North Avenue in front of the field: not on the campus map of 1908, whose fence stood on that ground; a pale strip beside the
  // street in The Blue Print's bird's-eye drawing of 1915 (and in its photograph's place in 1925, in front of the new south stand).
  { y: 1915, src: 'not on the campus map of 1908; in the bird\'s-eye drawing of 1915', walks: [[194.2, 136.5], [144.1, 136.2], [65.0, 136.1], [232.5, 148.0]] },
  // today's walk along the stadium's side of Techwood Drive, and the piece of it at the corner: the one before it lay nearer the kerb (OLD_STREETS)
  { y: 2000, src: 'not on the aerial photograph of 1952; on the aerial photograph of 2000', walks: [[249.5, 40.6], [250.9, 136.4]] },
];
export const OLD_STREETS = [
  // Callaway Apartments' own walks, drives and car courts, and Holly Street on to its end: read off the aerial photograph of 1 March 1949 (guidebook 4.40)
  { name: '', c: 'path', s: 'concrete', w: 1.8, y: 1949, gone: 2003.5, why: 'Tenth and Home', src: 'aerial photograph of 1 March 1949 (Georgia State University Library)', p: [[-117.7, -1143.2], [-117.7, -991.5]] },
  { name: '', c: 'path', s: 'concrete', w: 1.8, y: 1949, gone: 2003.5, why: 'Tenth and Home', src: 'aerial photograph of 1 March 1949 (Georgia State University Library)', p: [[-117.7, -991.5], [-0.7, -991.5]] },
  { name: '', c: 'path', s: 'concrete', w: 1.8, y: 1949, gone: 2003.5, why: 'Tenth and Home', src: 'aerial photograph of 1 March 1949 (Georgia State University Library)', p: [[-70.8, -992.1], [-69.3, -1003.9], [-61.8, -1011.9], [-57.7, -1022.1], [-61.8, -1036.1], [-64.4, -1048.9], [-60.7, -1058.6], [-52.1, -1068.9]] },
  { name: '', c: 'path', s: 'concrete', w: 1.8, y: 1949, gone: 2003.5, why: 'Tenth and Home', src: 'aerial photograph of 1 March 1949 (Georgia State University Library)', p: [[-39.9, -992.1], [-42.5, -998.6], [-52.1, -1007.1], [-56.9, -1015.7], [-57.7, -1022.1], [-55.4, -1028.6], [-50.6, -1031.8], [-47.9, -1041.4]] },
  { name: '', c: 'path', s: 'concrete', w: 1.8, y: 1949, gone: 2003.5, why: 'Tenth and Home', src: 'aerial photograph of 1 March 1949 (Georgia State University Library)', p: [[-61.8, -1036.1], [-67.1, -1043.6], [-75.7, -1050.0], [-82.1, -1054.3], [-83.6, -1060.7], [-80.0, -1070.4], [-62.9, -1092.9], [-49.6, -1105.7]] },
  { name: '', c: 'path', s: 'concrete', w: 1.8, y: 1949, gone: 2003.5, why: 'Tenth and Home', src: 'aerial photograph of 1 March 1949 (Georgia State University Library)', p: [[-49.6, -1105.7], [-53.2, -1113.2], [-61.8, -1122.9], [-69.3, -1128.2], [-68.9, -1138.9]] },
  { name: '', c: 'path', s: 'concrete', w: 1.8, y: 1949, gone: 2003.5, why: 'Tenth and Home', src: 'aerial photograph of 1 March 1949 (Georgia State University Library)', p: [[-49.6, -1105.7], [-41.4, -1100.4], [-32.9, -1095.0], [-33.9, -1088.6], [-39.3, -1084.3]] },
  { name: '', c: 'path', s: 'concrete', w: 1.8, y: 1949, gone: 2003.5, why: 'Tenth and Home', src: 'aerial photograph of 1 March 1949 (Georgia State University Library)', p: [[-33.9, -1088.6], [-22.1, -1081.1]] },
  { name: '', c: 'path', s: 'concrete', w: 1.8, y: 1949, gone: 2003.5, why: 'Tenth and Home', src: 'aerial photograph of 1 March 1949 (Georgia State University Library)', p: [[-110.4, -992.1], [-110.0, -998.6], [-103.6, -1006.1]] },
  { name: '', c: 'path', s: 'concrete', w: 1.8, y: 1949, gone: 2003.5, why: 'Tenth and Home', src: 'aerial photograph of 1 March 1949 (Georgia State University Library)', p: [[-10.4, -992.1], [-10.4, -1006.1]] },
  { name: '', c: 'path', s: 'concrete', w: 1.8, y: 1949, gone: 2003.5, why: 'Tenth and Home', src: 'aerial photograph of 1 March 1949 (Georgia State University Library)', p: [[-69.3, -1022.6], [-57.7, -1022.6]] },
  { name: '', p: [[-2.0, -991.1], [-2.0, -1089.6], [-6.7, -1100.4]], w: 4, y: 1949, gone: 2003.5, why: 'Tenth and Home', src: 'aerial photograph of 1 March 1949 (Georgia State University Library)' },
  { name: 'Holly Street', p: [[-122, -1078], [-122.5, -1145]], w: 10, y: 1949, gone: 2003.5, why: 'Tenth and Home', src: 'aerial photograph of 1 March 1949 (Georgia State University Library)' },
  // the walk beside the kerb of Techwood Drive, in front of the stadium's arches: in The Blue Print's photograph of 1927 from Brown Hall, and whole on
  // its aerial photograph of 1952 (read off it every ten metres); today's lies a little further west
  { name: '', c: 'path', s: 'concrete', w: 1.9, y: 1927, gone: 2000, why: 'the walk of today', src: 'The Blue Print, 1927 and 1952',
    p: [[251.3, -55], [251.2, 50], [250.3, 80], [249.8, 100], [249.35, 110], [247.05, 120], [245.15, 126], [243.5, 130], [241.5, 133.5], [238, 135]] },
  // Fowler Street behind the west stand: on the Sanborn maps and on the aerial photograph of 1949
  // (pavement x 92..102); the west upper deck of 1967 was built over it
  { name: 'Fowler Street', p: [[97, -136], [97, -60], [97, 20], [97, 131]], w: 9, gone: 1967, why: 'the west upper deck of Grant Field', src: 'aerial photograph of 1949' },
  // The Hill's north and west sides on the aerial photograph of 1 March 1949 (evidence/hill):
  // a road came up from the street north of today's Skiles Building, past the east side of the
  // Hightower Textile Building, and curved north-east to meet Fourth Street. The USGS maps of
  // 1954-1983 draw it; the county's photograph of 2000 still has its northern curve, with a car
  // park where its southern stretch ran; Clough Commons (2011) stands across it.
  { name: '', p: [[-88, -290], [-100, -285.5], [-120, -279], [-140, -270], [-165, -259], [-182.5, -251], [-193, -241], [-197, -232], [-200, -218], [-204, -185], [-206, -165]], w: 9, y: 1949, gone: 2011,
    why: 'Clough Commons', src: 'aerial photograph of 1949; USGS maps of 1954-1983; aerial photograph of 2000' },
  { name: '', p: [[-206, -165], [-208, -152], [-215, -118], [-221, -88]], w: 9, y: 1949, gone: 2000,
    why: 'a car park and walks, on the aerial photograph of 2000', src: 'aerial photograph of 1949; USGS maps of 1954-1983' },
  // an oval on the open ground north of the road: a light line about two metres wide, closed,
  // 110 m by 60 m, lying north-east to south-west. What it was is not recorded here (a walk, a
  // drive, a track); it is drawn as an earth path, for the year of the photograph only
  { name: '', c: 'path', s: 'dirt', w: 2.2, y: 1949, gone: 1950.4, why: 'not recorded: on the aerial photograph of 1949 only', src: 'aerial photograph of 1949',
    p: [[-136.5, -412.6], [-121.3, -414.8], [-108.3, -410.9], [-99.6, -401.7], [-94.8, -388.7], [-94.1, -375.7], [-97, -358.3], [-101.7, -343], [-109.3, -330], [-121.3, -319.1], [-136.5, -310.4], [-153.9, -302.2],
      [-171.3, -300.4], [-186.5, -301.3], [-197.4, -305], [-202.8, -314.8], [-205.7, -327.8], [-206.5, -340.9], [-207.2, -353.9], [-204.3, -367], [-197.4, -377.8], [-186.5, -387.6], [-173.5, -395.2], [-158.3, -403.9],
      [-147.4, -408.7], [-136.5, -412.6]] },
  // a walk across the lawn west of the car park, from the road's east sidewalk to the car park's
  // west row of cars: on the photograph of 1949, read twice (agreeing within 1.5 m; guidebook
  // 4.18.1). The Skiles Building (1959) stands on its east end. The other walks and drives of
  // that lawn were read differently by the two readings and are not drawn (differences.md)
  { name: '', c: 'path', w: 2, y: 1949, gone: 1959, why: 'the Skiles Building', src: 'aerial photograph of 1949',
    p: [[-200, -144.8], [-196, -142.2], [-190, -138.7], [-184, -135.4], [-178, -132.2], [-171.5, -129.2]] },
  // the lawn south of Tech Tower (WALK_FROM): on the photograph of 1949 its two diagonal walks
  // cross plainly, where today's meet a circle (on the county's photograph of 2000). When the
  // circle was made is not recorded: the crossing is shown from the first picture that has it to
  // the first that has the circle instead (as the car park on the Hill, 4.18)
  { name: '', c: 'path', w: 2.6, y: 1949, gone: 2000, why: 'not recorded: a circle there on the aerial photograph of 2000', src: 'aerial photograph of 1949', p: [[33.7, 86.4], [39.0, 91.7]] },
  { name: '', c: 'path', w: 2.6, y: 1949, gone: 2000, why: 'not recorded: a circle there on the aerial photograph of 2000', src: 'aerial photograph of 1949', p: [[39.0, 86.4], [33.5, 91.6]] },
];
// NEW_GROUND: lawns and paving of a site too new for today's map (c: as gen_osm.py's classes), from a registered site plan; the paving waits for its year (GROUND_FROM)
export const NEW_GROUND = [
  // Phi Gamma Delta's terrace, on the county's photographs of 2017 to 2022
  { c: 'plaza', ring: [[125.7, -552.1], [141.2, -552.1], [141.2, -540.4], [125.7, -540.4]] },
  // Technology Square's third phase: the open east half of its site (OpenStreetMap's outline), a plaza in the architects' elevation
  { c: 'plaza', ring: [[638, -546], [677, -546], [677, -477.5], [638, -477.5]] },
  // the Student Center's plaza, from a photograph from above, its camera solved on the wing's corners (guidebook 4.32): to about a metre
  { c: 'plaza', ring: [[-354, -156], [-290, -156], [-290, -144], [-354, -144]] }, { c: 'plaza', ring: [[-311, -144], [-290, -144], [-290, -128], [-311, -128]] },
  // Peterson Hall: the architects' site plan (Lord Aeck Sargent), set on the map by the outline of Eighth Street Apartments beside it (guidebook 4.32)
  { c: 'grass', ring: [[-1163.5, -871.8], [-1110.7, -871.8], [-1110.7, -857.8], [-1054.7, -857.8], [-1053.0, -852.2], [-1053.0, -785.1], [-1163.5, -785.1]] },
  { c: 'plaza', ring: [[-1130.2, -820.7], [-1113.5, -820.7], [-1113.5, -813.0], [-1118.4, -813.0], [-1118.4, -802.5], [-1149.8, -802.5], [-1149.8, -813.0], [-1130.2, -813.0]] },
  { c: 'plaza', ring: [[-1101.6, -831.2], [-1091.8, -828.4], [-1089.7, -820.0], [-1082.7, -817.2], [-1054.7, -817.2], [-1054.7, -813.0], [-1068.7, -812.3], [-1068.0, -800.4], [-1088.0, -799.7], [-1089.7, -793.4], [-1092.5, -784.4], [-1103.4, -784.4], [-1100.9, -800.4], [-1103.4, -813.0], [-1101.6, -824.2]] },
  { c: 'plaza', ring: [[-1163.5, -784.4], [-1054.0, -784.4], [-1054.0, -780.6], [-1163.5, -780.6]] },
  { c: 'plaza', ring: [[-1162.4, -862.0], [-1158.8, -862.0], [-1158.8, -784.4], [-1162.4, -784.4]] },
  { c: 'plaza', ring: [[-1149.8, -856.1], [-1056.1, -857.8], [-1056.1, -856.1], [-1148.4, -854.2]] },
  { c: 'plaza', ring: [[-1118.4, -789.2], [-1101.6, -789.2], [-1101.6, -784.4], [-1118.4, -784.4]] },
];
// OLD_GROUND: paving that is no longer there, traced on a registered photograph (ring, in the
// frame): shown from the first picture that shows it (y) until the first evidence it was gone
// (g, and gt: what that evidence is). rows: the lines of parked cars on the photograph (cars
// are put along them, about every other stall; a stall is cleared when a building goes up on it)
export const OLD_GROUND = [
  // Callaway Apartments' car courts (guidebook 4.40)
  { id: 'lot49-callaway-back', kind: 'parking', y: 1949, g: 2003.5, gt: 'in 2003, with the Callaway Apartments', src: 'aerial photograph of 1 March 1949 (Georgia State University Library)',
    ring: [[-50.0, -1143.2], [-37.1, -1140.0], [-3.9, -1114.3], [-1.8, -1099.3], [-8.2, -1095.0], [-16.8, -1102.5], [-42.5, -1127.1], [-59.6, -1140.0]], rows: [[-42.5, -1136.8, -6.1, -1108.9]] },
  { id: 'lot49-callaway-west', kind: 'parking', y: 1949, g: 2003.5, gt: 'in 2003, with the Callaway Apartments', src: 'aerial photograph of 1 March 1949 (Georgia State University Library)',
    ring: [[-99.9, -1137.9], [-86.4, -1137.9], [-89.6, -1127.1], [-89.6, -1114.3], [-73.6, -1099.3], [-92.9, -1073.6], [-99.9, -1062.9]], rows: [[-98.2, -1126.1, -98.2, -1111.1], [-87.5, -1103.6, -87.5, -1093.9]] },
  { id: 'lot49-callaway-south-west', kind: 'parking', y: 1949, g: 2003.5, gt: 'in 2003, with the Callaway Apartments', src: 'aerial photograph of 1 March 1949 (Georgia State University Library)',
    ring: [[-116.9, -1042.5], [-110.0, -1040.4], [-101.0, -1047.4], [-70.4, -1023.9], [-86.4, -1009.3], [-102.5, -1023.2], [-111.1, -1030.7], [-116.9, -1038.2]], rows: [[-102.5, -1040.4, -86.4, -1029.6]] },
  { id: 'lot49-callaway-south-east', kind: 'parking', y: 1949, g: 2003.5, gt: 'in 2003, with the Callaway Apartments', src: 'aerial photograph of 1 March 1949 (Georgia State University Library)',
    ring: [[-32.9, -1070.4], [-6.1, -1046.4], [-1.8, -1050.0], [-1.8, -1033.9], [-9.3, -1029.6], [-10.4, -1024.3], [-23.2, -1007.1], [-38.2, -1021.1], [-29.6, -1031.8], [-39.3, -1036.1], [-32.9, -1043.6], [-46.8, -1055.4]], rows: [[-36.1, -1060.7, -15.7, -1046.8], [-28.6, -1026.4, -23.2, -1043.6]] },
  // the car park north of the east-west street at z -92: some 250 cars in nine rows on the
  // aerial photograph of 1 March 1949, on the ground of Sanborn houses gone by then. The Price
  // Gilbert Library (1953) took its north-east corner and the Skiles Building (1959) its
  // southern half; what became of the rest between those years is not recorded
  { id: 'lot49-hill', kind: 'parking', y: 1949, g: 1959, gt: 'by 1959, when the Skiles Building went up on its southern half',
    src: 'aerial photograph of 1 March 1949 (Georgia State University Library)',
    ring: [[-171, -100.5], [-116.5, -100.5], [-116.5, -170], [-120, -180], [-125, -216.5], [-165, -216.5], [-165, -172], [-171, -172]],
    rows: [[-167.5, -168, -167.5, -107], [-155.7, -158, -155.7, -114.5], [-150.7, -158, -150.7, -114.5], [-138.3, -158, -138.3, -114.5], [-132.7, -158, -132.7, -114.5],
      [-120.3, -168, -120.3, -104], [-129.3, -214, -129.3, -178.5], [-162, -214, -162, -182], [-158.7, -104.3, -129.3, -104.3], [-153.5, -200.3, -139.7, -200.3], [-144, -167.7, -132, -167.7]] },
  // Peterson Hall's ground (guidebook 4.32): a car park on the county's photographs of 2000 to 2022; the hall's building began in 2024
  { id: 'lot-curran', kind: 'parking', y: 2000, g: 2024, gt: 'in 2024, when the building of Peterson Hall began',
    src: 'Fulton County aerial photographs of 2000 to 2022',
    ring: [[-1156.9, -860.2], [-1147.0, -874.2], [-1092.9, -874.2], [-1092.9, -876.1], [-1051.8, -876.1], [-1051.8, -785.5], [-1046.2, -778.1], [-1092.9, -776.2], [-1107.8, -776.2], [-1113.4, -765.9], [-1148.9, -767.8], [-1157.3, -776.2]],
    rows: [[-1154.1, -858.3, -1154.1, -776.2], [-1141.0, -852.7, -1141.0, -781.8], [-1132.4, -852.7, -1132.4, -785.5], [-1119.7, -856.5, -1119.7, -785.5], [-1111.5, -856.5, -1111.5, -785.5], [-1097.7, -866.7, -1097.7, -788.3], [-1076.1, -859.3, -1052.2, -859.3], [-1076.1, -851.8, -1052.2, -851.8], [-1076.1, -839.7, -1052.2, -839.7], [-1076.1, -834.1, -1052.2, -834.1], [-1078.9, -822.9, -1052.2, -822.9], [-1078.9, -815.8, -1052.2, -815.8], [-1076.1, -806.1, -1055.5, -806.1], [-1076.1, -797.7, -1055.5, -797.7], [-1090.1, -780.3, -1053.7, -780.3], [-1145.1, -872.1, -1102.2, -872.1]] },
];
export const STREET_FIX = [
  // Kimball Street ran on east of Fowler Street into what became the field: closed for the
  // northern third of Grant Field (added January 1913) and the first concrete stand
  { name: 'West Kimball Street', near: [119, 20], gone: 1913, why: 'Grant Field' },
  // Williams Street from Merritts Avenue to Pine Street (Sanborn 1911, sheet 49): not under
  // Techwood Homes, whose buildings stood along its west side. The aerial photograph of 1 March
  // 1949 has the street open all the way to Pine Street; today's map has the expressway's
  // roads there. When it was closed is not recorded here: shown until the photograph
  { name: 'Williams Street', near: [375, 450], box: [365, 340, 385, 545], gone: 1950, why: 'last seen on the aerial photograph of 1949; today the expressway’s roads' },
  // Plum Street north of Third Street (Sanborn 1911): the aerial photograph of 1 March 1949 shows
  // a lawn crossed by walks on its line, beside the car park (OLD_GROUND). When it was closed
  // between 1911 and 1949 is not recorded here: shown until the photograph (box: this stretch only)
  { name: 'Plum Street', near: [-178, -160], box: [-190, -250, -165, -95], gone: 1949, why: 'a lawn with walks on the aerial photograph of 1949' },
  // The streets west of Plum Street (Sanborn 1911, sheet 57), from the USGS maps (guidebook 4.19).
  // Hemphill Avenue ran on south-east to North Avenue: on the maps of 1954 and 1968; the revision
  // of 1973 draws Tech Parkway instead. Shown through 1968 (both sheets' stretches)
  { name: 'Hemphill Avenue', near: [-217, -19], gone: 1969, why: 'last on the USGS map revised in 1968; Tech Parkway on the revision of 1973' },
  // West Third Street west of Hemphill Avenue, and Wallace Street north-east of the stretch that
  // is still there: on the map of 1954; the revision of 1968 draws neither. Shown through 1954
  { name: 'West Third Street', near: [-320, -22], gone: 1955, why: 'last on the USGS map of 1954; not on the revision of 1968' },
  { name: 'Wallace Street', near: [-480, -42], gone: 1955, why: 'last on the USGS map of 1954; not on the revision of 1968' },
  // Plum Street's last block, from Hemphill Avenue to North Avenue: on the maps of 1954 and 1968;
  // the revisions of 1973 and 1983 keep it only south of Tech Parkway (z 26); the county's
  // photograph of 2000 has a lawn there
  { name: 'Plum Street', near: [-221, 60], box: [-240, -30, -200, 26], gone: 1969, why: 'last on the USGS map revised in 1968; Tech Parkway on the revision of 1973' },
  { name: 'Plum Street', near: [-221, 60], gone: 1984, why: 'last on the USGS map revised in 1983; a lawn on the aerial photograph of 2000' },
];

// Grant Field / Bobby Dodd Stadium, built up and rebuilt stand by stand round
// the pitch (pitch x 152–203, z -41–70 in the map data). After the
// athletics department's history and the Atlanta Journal-Constitution:
// concrete west stands paid for by John W. Grant in 1913; 25,000 seats by
// 1919; south stands in 1925 (removed in 1985 for the Wardlaw Center);
// steel north stands in 1958; the east upper deck in 1962; the west upper
// deck in 1967 (some sources say 1968); the north end cleared in 1995
// (with the Heisman Gymnasium) and rebuilt with two decks in 2003, when
// seats were added at the south end in front of the Wardlaw Center.
// East stands completed 1924 (GT Campus Historic Preservation Plan, 2009).
// (what the stands of 2002-03 share; NEWALK: the edge of the walkway the rows of the north-east corner stop at)
const LOWER = { tread: 0.69, riser: 0.205, front: 0.75, parapet: 0.78 };
const DECK = { deck: true, how: 'measured', src: ['lidar', 'fulton'], rows: 39, tread: 0.835, riser: 0.4475, y0: 16.75, walks: [{ after: 7, w: 1.85, up: 1.03 }], topWalk: 0.7, parapet: 0.2, frame: { own: true }, bay: 8 };
const WING = [[135.95, -75.9], [124.3, -70.4], [119.1, -65.2]], DECK_AISLES = [189.2, 175.2, 161.2, 148.6, 135.95], WING_AISLES = [[125.7, -71.1], [122.95, -69.05]];
const UNDER_BOX = [{ plain: true, ring: [[174, -107.3], [181.8, -107.3], [181.8, -112], [174, -112]] }];   // (bare rows under the platform at its rim: rimBox, fronts.js)
export const NEWALK = [[186.5, -61.9], [210.7, -61.9], [214.3, -60.5], [214.5, -58.2], [217.7, -56.6], [222.5, -51.9], [224.2, -48], [227.2, -46.8], [227.7, -45], [227.7, -35.6]];
export const STADIUM = {
  field: 1913,
  stands: [
    { side: 'W', y: 1913, g: 2003, rows: 22 },
    { side: 'E', y: 1924, g: 2003, rows: 22 },
    { side: 'S', y: 1925, g: 1985, rows: 26 },
    { side: 'N', y: 1958, g: 1995, rows: 24 },
    { side: 'E2', y: 1962, g: 2003, rows: 20 },
    { side: 'W2', y: 1967, g: 2003, rows: 20 },
    // The stands built in 2002-03. `line`: the front row on the map; every row behind it is that line carried out, corner by corner. Measured on
    // 27 and 28 December 2026 (evidence/grant-field/present-day.md): the lines, aisles and mouths laid over the county's photograph of 2018 at 0.1 m
    // a pixel, the heights (above the field) off the 2019 survey a metre at a time, the treads counted on the photograph: 0.69 m below,
    // 0.835 m on the deck. The corners turn in four bends of 22.5 degrees, not in a curve.
    // (the lower east and north stands and the south seats were rebuilt for the 2002 season, the north
    // upper deck for 2003: evidence/grant-field/chronology.md, 2001-2003. The west stand of 1947 and the
    // decks of 1962 and 1967 were not rebuilt: they are in data/stadium.js for all their years)
    // Below: 24 rows to a walk 6.45 m up, which runs behind the last of them (`ledge`: its width). East, from z -30.25 to 59, there is no walk:
    // 21 rows and six steeper ones up to a white wall under the deck (the survey: 0.705 m a row here and 0.69 in the corners, drawn alike since the rows run through; and 27 rows of chairs counted on a photograph of 2009-12:
    // fits/cm-o1-2010.json), a way in through the wall at each of z -14.3, 43.3 and 53.9. A block of gold chairs (`mark`: its middle) with a mouth 2.4 m wide at each of z -1.1 and 29.5 and between them, at midfield, a way in 3.4 m wide
    { side: 'E', y: 2002, key: 'E03', how: 'measured', src: ['lidar', 'fulton', 'cm-o1-2010'], rows: 27, tread: 0.69, riser: 0.205, steeper: { from: 21, riser: 0.265, tread: 0.8725 }, front: 0.75, parapet: 0, mark: [211.2, 14.2],
      line: [[211.2, -30.25], [211.2, 59]], aisles: [-25, -14.3, -9, -1.1, 13.9, 29.5, 37.9, 43.3, 53.9].map((z) => [211.2, z]),
      voms: { rail: true, row: 7, rows: 5, w: 2.4, at: [[211.2, -14.3, { row: 24, rows: 3, w: 1.6 }], [211.2, -1.1], [211.2, 13.9, { row: 3, rows: 9, w: 3.4 }], [211.2, 29.5], [211.2, 43.3, { row: 24, rows: 3, w: 1.6 }], [211.2, 53.9, { row: 24, rows: 3, w: 1.6 }]] } },
    // The south-east corner
    { side: 'E', y: 2002, key: 'ES03', rows: 24, ...LOWER, ledge: 2.3,
      line: [[211.2, 59], [211.2, 70], [210.63, 71.4], [208.8, 73.23], [207.4, 73.8], [203, 73.8]], aisles: [[211.2, 64.8], [210.9, 70.7], [208.1, 73.5]] },
    // North, with the north-east corner, where the rows stop at a railed walkway (its edge is the cut; cornerNE, fronts.js). At the east end of
    // the front a way onto the field 3.7 m wide runs through ten rows. The west end stops at the way onto the field in the corner
    { side: 'N', y: 2002, key: 'N03', rows: 24, ...LOWER, ledge: 2.44, skew: [0, 0.224], ends: [1], wall: [146.6, 207.2, -45.4, 202.8],
      line: [[211.2, -30.25], [211.2, -41.6], [210.63, -42.99], [208.79, -44.83], [207.4, -45.4], [146.4, -45.4]],
      aisles: [[211.2, -35.5], [210.9, -42.3], [208.1, -45.1], ...[202.5, 191.6, 178.6, 164.6, 150.9].map((x) => [x, -45.4])],
      cuts: [{ ring: [...NEWALK, [250, -35.6], [250, -90], [186.5, -90]] }],
      ring: [[211.2, -30.25], [211.2, -41.6], [210.63, -42.99], [208.79, -44.83], [207.4, -45.4], [146.4, -45.4], [142.1, -64.4], [186.5, -64.4], ...NEWALK, [230.2, -35.6], [230.2, -30.25]],
      voms: { rail: true, row: 0, rows: 10, w: 3.7, at: [[204.8, -45.4, { tunnel: true }]] } },
    // Behind the walk 16 steeper rows climb under the front of the deck, through the corner; three mouths open from the walk
    { side: 'NU', y: 2002, rows: 16, tread: 0.69, riser: 0.275, y0: 6.45, front: 0.5, topWalk: 0.4, parapet: 0,
      line: [[186.5, -64.4], [138.64, -64.4], [131, -60.8], [127.3, -57]],
      aisles: [...[178.6, 164.6, 150.9, 140].map((x) => [x, -64.4]), [136.8, -63.5], [133.5, -62], [129.3, -59.2]],
      voms: { rail: true, row: 0, rows: 8, w: 4.2, at: [[178.4, -64.4, { tunnel: true }], [150.6, -64.4, { tunnel: true }], [133.7, -62.1, { tunnel: true }]] } },
    // The north-west corner's lower rows stand over a way onto the field about 8 m wide and 3.5 m high (through the camera of a photograph of 2008, fits/cm4ccc-2008.json)
    { side: 'NW', y: 2003, deck: true, how: 'measured', src: ['lidar', 'fulton', 'cm_4ccc1a34ad43'], rows: 7, tread: 0.69, riser: 0.205, y0: 4.25, front: 0.2, fascia: 0.6, soffit: 0.9, parapet: 0.565, ledge: 2.44, skew: [-0.224, 0], frame: { own: true },
      line: [[143.7, -57.3], [140.3, -57.3], [135.1, -54.8], [132.3, -52]], aisles: [[137.2, -55.9]] },
    // South: a mouth 2 m wide on each of two aisles, and at x 165.4 a stair 2 m wide from the second row up. Its west end runs
    // out to the west as it climbs; a paved way 5 m wide between it and the west stand
    { side: 'S', y: 2002, key: 'S03', rows: 24, ...LOWER, skew: [0, 0.33], ends: [1], wall: [145.4, 207.2, 73.8],
      line: [[203, 73.8], [145.2, 73.8]], aisles: [198.4, 181.9, 165.4, 153.1].map((x) => [x, 73.8]),
      voms: { rail: true, row: 8, rows: 5, w: 2, at: [[198.4, 73.8], [181.9, 73.8], [165.4, 73.8, { row: 2, rows: 10 }]] } },
    // The free-standing north upper deck: seven rows, a walk with a wall 1.03 m high behind it, 32 rows; its first row 18.3 m above the field, its
    // last 35 m. Its east end (x 218) is off the county's photographs of 2018 and 2022: the survey's grid is cut at x 200 there. Four
    // mouths 4.2 m wide open from the walk and one more in the wing
    { side: 'N2', y: 2003, g: 2024, ...DECK, cuts: UNDER_BOX, line: [[218, -75.9], ...WING], aisles: [204.2, ...DECK_AISLES].map((x) => [x, -75.9]).concat(WING_AISLES),
      voms: { rail: true, row: 7, rows: 5, w: 4.2, at: [[204.7, -75.9], [189.2, -75.9], [161.3, -75.9], [136.2, -75.9], WING_AISLES[1]] } },
    // Its east end taken down for the Fanning Center: its end at x 196 (to 1 m) through the camera of a photograph of 2025
    { side: 'N2', y: 2024, ...DECK, cuts: UNDER_BOX, src: ['chronology 1983–2024', 'cm_ca1d69153914'], line: [[196, -75.9], ...WING], aisles: DECK_AISLES.map((x) => [x, -75.9]).concat(WING_AISLES),
      voms: { rail: true, row: 7, rows: 5, w: 4.2, at: [[189.2, -75.9], [161.3, -75.9], [136.2, -75.9], WING_AISLES[1]] } },
  ],
};

// The ballparks: the diamond painted on the field, the walls, the stands and the lights.
// Russ Chandler Stadium (Wikipedia): Rose Bowl Field from 1930, built with the football team's
// 1929 Rose Bowl money, behind a stone wall on Fifth and Fowler; its permanent grandstand torn down
// in 1971 for the extension of Fifth Street (bleachers only until 1985); A. Russell Chandler III's
// aluminium grandstand of 1985; rebuilt in brick in 2002; Champions Hall and new seating in 2020.
// Read off the county's photographs of 2000-2022 (tools/aerial_crop.py, 0.15 m) and the 2019 lidar
// survey (guidebook 4.22; evidence/russ-chandler/): x east, z south, metres from Tech Tower, heights
// in metres above the field.
//   layouts: the field as the photographs show it: home plate, the line to centre field (cf), the
//     walls' line (walls: the playing ground and its foul ground inside it) and the track along
//     them (track: its width; tc: its colour, 'dirt' or 'pale'). The photograph of 2000 has a
//     diamond 3 m from today's and turned 8 degrees, so the field was laid again in 2002; the
//     diamond before 2000 is not recorded and is drawn as in 2000 (placed). The walls of 2000 and
//     2003 from those photographs; today's (from 2006: 2005's picture is not clear enough) where the
//     survey of 2019 has their tops. stripes: the mower's pattern the photographs show. turf: the
//     grass's own outline where it is not the walls' line moved in by the track (the softball
//     field's foul ground is dirt).
//   skinned: the whole infield dirt, no grass inside the bases (softball).
//   level: the ground levelled over box [x0, z0, x1, z1] at height y (main.js; blend: metres to the
//     slope round it).
//   walls: the walls' tops where the survey measured them (from 2006).
//   rakes: seating, four corners [front start, front end, back end, back start] and the height at
//     the front (hf) and at the back (hb); rows of about 0.85 m; seat: 0 aluminium, 4 navy chairs.
//   halls: buildings: ring, eaves and ridge (a gable along ring[0]->ring[1]) or top (flat).
//   lights: the light towers: [x, z, top of the lamps above the field]; the survey has the lamp
//     banks; their shadows are on every photograph from 2003, none on that of 2000. aim: the lamps
//     face the point this far from home plate toward centre field (55 m if not given).
//   stands: schematic stands of the years before the photographs (sizes not recorded): along a->b
//     at off metres from the line, rows of 0.85 m.
export const BALLPARKS = [
  { id: 'russchandler', name: 'Russ Chandler Stadium', from: 1930,
    bases: 27.43, mound: 18.44, skin: 29,
    layouts: [
      { y: 1930, g: 2000, home: [-20.8, -531.0], cf: [0.7071, -0.7071], placed: true },
      { y: 2000, g: 2002, home: [-20.8, -531.0], cf: [0.7071, -0.7071], track: 4, tc: 'pale',
        walls: [[-25, -519], [70, -519], [76, -522], [78, -528], [78, -598], [76, -605], [71, -612], [64, -619], [55, -624], [45, -626],
          [-27, -626], [-31.5, -623.5], [-33.4, -618], [-33.4, -528], [-30, -521]] },
      { y: 2002, g: 2006, home: [-18.4, -529.2], cf: [0.799, -0.602], track: 5.5, tc: 'dirt', stripes: true,
        walls: [[-24.2, -510.9], [77, -511], [77, -592], [75.5, -600.5], [71, -609.5], [64, -617.5], [55, -623], [45, -625.5],
          [-9.5, -626.6], [-13.0, -610.0], [-36.9, -531.6]] },
      { y: 2006, home: [-18.4, -529.2], cf: [0.799, -0.602], track: 6, tc: 'dirt', stripes: true,
        walls: [[-24.2, -510.9], [83.3, -509.6], [83.1, -515], [83.8, -583.5], [82.5, -587.7], [80.2, -591.0], [47.6, -623.6], [44.5, -625.0],
          [-9.5, -626.6], [-13.0, -610.0], [-36.9, -531.6]] },
    ],
    walls: [
      // the outfield wall, 2.5 m (padded, dark on the photographs)
      { y: 2006, h: 2.47, c: 'pad', p: [[-9.5, -626.6], [44.5, -625.0], [47.6, -623.6], [80.2, -591.0], [82.5, -587.7], [83.8, -583.5], [83.1, -515], [83.3, -509.6]] },
      // the low walls in front of the stands: backstop, third-base and first-base sides (1.15 m)
      { y: 2006, h: 1.15, c: 'brick', p: [[-13.0, -610.0], [-36.9, -531.6], [-24.2, -510.9], [83.3, -509.6]] },
    ],
    rakes: [
      // behind home plate, in front of the grandstand's hall (survey: 0.3 m at the front to 3.1)
      { y: 2002, f: [[-45.8, -538.8], [-22.5, -505.1]], b: [[-28.4, -501.0], [-51.7, -534.7]], hf: 0.3, hb: 3.1, seat: 4 },
      // the corner between home and third base
      { y: 2002, f: [[-33.6, -545.7], [-45.8, -538.8]], b: [[-51.7, -534.7], [-42.8, -549.3]], hf: 0.9, hb: 3.5, seat: 4 },
      // the third-base side, in front of the hall (to the north a grass bank, part of the ground)
      { y: 2002, f: [[-24.3, -576.5], [-33.6, -545.7]], b: [[-42.8, -549.3], [-31.4, -579.2]], hf: 1.4, hb: 3.9, seat: 0 },
      // the first-base bleachers: 1.2 m at the front to 4.5 at the back (survey); the same on every
      // photograph from 2003
      { y: 2002, f: [[-21, -506.5], [29, -506.5]], b: [[29, -494.2], [-21, -494.2]], hf: 1.2, hb: 4.5, seat: 0 },
    ],
    halls: [
      // the grandstand's hall behind home plate: a gable 8.3 m at the eaves, 10.6 at the ridge
      { y: 2002, ring: [[-64.9, -531.7], [-38.7, -493.9], [-28.4, -501.0], [-54.6, -538.8]], eaves: 8.3, ridge: 10.6, wall: 'brick', roof: 0x6d7175 },
      // its wing round the corner toward third base, the same gable (the survey's ridge turns there)
      { y: 2002, ring: [[-62.5, -535.0], [-57.5, -551.5], [-45.5, -547.5], [-50.5, -531.5]], eaves: 8.3, ridge: 10.6, wall: 'brick', roof: 0x6d7175 },
      // the third-base hall: a gable 9.5 m at the eaves, 12.9 at the ridge; on the photograph of
      // 2020, gone on that of 2021
      { y: 2002, g: 2020.9, ring: [[-38.2, -615.0], [-54.8, -571.5], [-36.9, -564.7], [-20.3, -608.2]], eaves: 9.5, ridge: 12.9, wall: 'brick', roof: 0x6d7175 },
      // the two blocks in its place (Champions Hall, 2020; roofed on the photograph of 2021):
      // flat white roofs traced on that of 2022, the north block's height from its shadow (8.7 m
      // above the ground north of it, the shadow's length against a light tower's); the south
      // block's height is not measured and is drawn as the north block's; brick, as Georgia Tech's own
      // photograph shows it (its glazed corner tower is not drawn: which corner is not known)
      { y: 2021, ring: [[-40.5, -610.0], [-23.0, -603.3], [-26.5, -593.0], [-44.8, -599.0]], top: 9.6, wall: 'brick', roof: 0xe9e8e3 },
      { y: 2021, ring: [[-42.5, -589.5], [-29.5, -585.2], [-35.3, -570.0], [-41.0, -568.0], [-51.0, -567.0]], top: 9.6, wall: 'brick', roof: 0xe9e8e3 },
      // the home dugout on the first-base side, its roof lettered on the photographs from 2005
      { y: 2002, ring: [[-14, -508.6], [6, -508.6], [6, -505.6], [-14, -505.6]], top: 2.0, wall: 'brick', roof: 0x1b2a44 },
    ],
    lights: { y: 2003, at: [[52.7, -502.9, 31.0], [-15.8, -602.3, 31.0], [-4.8, -493.9, 30.8], [-63.0, -547.3, 33.0],
      [66.7, -613.2, 28.2], [83.2, -534.1, 27.9], [83.7, -570.6, 27.8], [30.5, -626.7, 27.5]] },
    stands: [
      { y: 1930, g: 1971, a: [-46, -545], b: [-4, -501], off: 4, rows: 12, note: 'grandstand' },
      { y: 1971, g: 1985, a: [-37, -548], b: [-37, -522], off: 3, rows: 6 },
      { y: 1971, g: 1985, a: [-12, -512], b: [18, -512], off: 3, rows: 6 },
      // the grandstand of 1985 where the photograph of 2000 has its roofs: the third-base side
      // and behind home and first base; its rows not recorded
      { y: 1985, g: 2002, a: [-35, -550], b: [-35, -514], off: 1, rows: 13 },
      { y: 1985, g: 2002, a: [-34, -516], b: [-3, -516], off: 1, rows: 16 },
    ] },
  // Mewborn Field, the softball field (evidence/mewborn/, guidebook 4.23.2): dedicated on 10 March
  // 2009 (the 2014 softball guide: 190 ft down the lines, 220 to centre, Musco lights). The
  // photographs of 2000-2008 show a car park on its ground; the field on every one from 2010, the
  // same each time. Home plate and the foul lines off the photograph of 2021 (its chalk); the walls'
  // line off the outer edge of the warning track on that photograph and the lidar's fence tops
  // (2.1-2.4 m; returns the survey classed as vegetation); the grass's edge off the photographs of
  // 2010-2021. The stands and the dugouts are buildings of the catalogue.
  { id: 'mewborn', name: 'Mewborn Field', from: 2009, bases: 18.29, mound: 13.11, skin: 18, skinned: true,
    src: 'Fulton County’s aerial photographs of 2010–2021 and the USGS lidar survey of 2019; dedicated on 10 March 2009 (Georgia Tech’s softball guide of 2014)',
    // the field level at 15.37 m below Tech Tower's ground (the lidar's returns on it), drawn so in
    // every year: the ground of the car park before it is not measured
    level: { box: [132, -732, 207, -662], y: -15.37, blend: 10 },
    layouts: [{ y: 2009, home: [150.0, -723.1], cf: [0.552, 0.834], tc: 'dirt',
      walls: [[141.8, -730.0], [156.0, -730.8], [177.5, -725.9], [190.0, -721.0], [202.0, -715.8], [205.2, -711.5], [205.2, -695.0],
        [203.0, -684.5], [199.0, -678.0], [193.5, -674.3], [187.3, -670.3], [180.5, -666.8], [172.7, -664.4], [150.0, -663.4], [134.0, -664.0], [135.3, -698.0]],
      turf: [[138.8, -698.5], [174.5, -722.5], [201.0, -712.5], [200.0, -703.6], [198.4, -696.0], [197.0, -690.1], [195.1, -685.0], [192.0, -680.8],
        [189.2, -677.3], [186.2, -674.5], [183.0, -672.4], [177.2, -669.1], [171.2, -666.9], [164.6, -665.9], [157.4, -666.6], [148.2, -668.4],
        [141.5, -669.7], [137.6, -673.5], [138.4, -685.0]] }],
    walls: [
      // the outfield fence, dark on the photographs; the lidar has its top at 2.1-2.4 m
      { y: 2009, h: 2.4, c: 'pad', p: [[202.0, -715.8], [205.2, -711.5], [205.2, -695.0], [203.0, -684.5], [199.0, -678.0], [193.5, -674.3],
        [187.3, -670.3], [180.5, -666.8], [172.7, -664.4], [150.0, -663.4], [134.0, -664.0], [135.3, -698.0]] },
    ],
    // six poles: their lamp banks seen from above on every photograph from 2010 (none of the car
    // park before); the bases where the shadows of 2015, 2018 and 2022 cross. Heights from the
    // shadows' lengths, the sun's height on each photograph from Russ Chandler's first-base pole
    // (its lamps 30.8 m above that field): the left-centre pole 19.3, 19.3 and 19.8 m to the middle
    // of its lamps on the three, the right-centre one 18.8-20.2 (2016, 2022), the first-base one
    // 20.4 (its shadow on a roof, 2018 and 2020); the two on the third-base side and the one behind
    // home plate are not measured and are drawn at the mean (19.8)
    lights: { y: 2010, aim: 30, at: [[130.0, -716.9, 21.4], [131.5, -689.2, 21.4], [165.0, -659.6, 21.1], [199.7, -682.2, 21.1],
      [184.2, -726.9, 22.0], [163.7, -744.0, 21.4]] },
    stands: [] },
];
