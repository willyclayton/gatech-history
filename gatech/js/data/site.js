// Georgia Tech, Atlanta: the campus year by year, 1885 to today.
//
// World frame: x = east, y = up, z = south (metres); origin = Tech Tower
// (33.77263 N, 84.39477 W), y = 0 at 298 m above sea level (the ground at
// Tech Tower). The map data (gatech/data/osm.json) and the heightmap
// (gatech/data/terrain.png) share this frame.

export const SITE = {
  name: 'Georgia Tech',
  lat: 33.77263, lon: -84.39477,
  utcOffset: -5, timeZone: 'America/New_York',
  baseASL: 298,
};

export const HEIGHTMAP = { url: 'data/terrain.png', cx: -150, cz: 250, size: 5632, enc: { off: -200, scale: 300 } };
// the lie of the land round the map, out to where the haze hides it (tools/gen_far.py: the same
// source as the map's own ground, 110 m a sample)
export const FARMAP = { url: 'data/far.png', cx: -150, cz: 250, size: 28160, enc: { off: -100, scale: 150 } };

// (the pitch's level, world y: what every stand is measured from. Cameras solved on photographs of 1961 and 1985 put it at -18.1 to -18.3, the survey of 2018 at -18.7)
export const FIELD = -18.14;

// the clock runs from the charter to today
export const YEAR0 = 1885, YEAR1 = 2026;

// the school's name in a given year
export const schoolName = (y) => (y < 1948 ? 'Georgia School of Technology' : 'Georgia Institute of Technology');

export const MILESTONES = [
  { y: 1885, label: 'Chartered', text: '13 October 1885: the Georgia legislature passes the bill founding a technical school, with $65,000 to build it.' },
  { y: 1888, at: 'w42706709', label: 'Opening', text: 'October 1888: the school opens with two buildings, the Academic Building (Tech Tower) and the Shop, and one degree, in mechanical engineering.' },
  { y: 1892, at: 'lost-shop2', label: 'Shop fire', text: 'The Shop burns, taking the twin of the Academic Building’s tower with it. It is rebuilt the same year, without the spire.' },
  { y: 1897, at: 'lost-knowles', label: 'Knowles', text: 'Knowles Dormitory, the first permanent residence hall, is finished in 1897.' },
  { y: 1898, at: 'w42706702', label: 'Textiles', text: 'The building for the A. French Textile School goes up; the school opens in 1899.' },
  { y: 1907, at: 'w42706710', label: 'Library', text: 'Andrew Carnegie pays for the first library: the Carnegie Building, the campus library until 1953.' },
  { y: 1913, at: 'stadium', label: 'Grant Field', text: 'John W. Grant pays for concrete stands on the west side of the new field. Within six years the stadium holds 25,000.' },
  { y: 1918, at: 'w42706709', label: 'TECH signs', text: 'The class of 1922 puts a TECH sign on each side of the tower: wooden letters painted white and gold.' },
  { y: 1931, at: 'w42831083', label: 'Aeronautics', text: 'The Daniel Guggenheim School of Aeronautics, founded in 1930 with a Guggenheim Fund grant, moves into its new building in June 1931.' },
  { y: 1939, at: 'r4578450', label: 'New Deal', text: 'New Deal money helps pay for the Hinman Research Building (1939) and the Heisman gymnasium; Harrison and Howell halls go up the same year.' },
  { y: 1947, at: 'w42706762', label: 'After the war', text: 'Veterans pour in: Smith, Glenn and Towers halls go up in 1947.' },
  { y: 1948, label: 'Renamed', text: 'The Georgia School of Technology becomes the Georgia Institute of Technology.' },
  { y: 1952, label: 'Women', text: 'Under President Blake Van Leer, women are admitted to regular classes.' },
  { y: 1956, at: 'lost-coliseum', label: 'Coliseum', text: 'Alexander Memorial Coliseum opens at Tenth and Fowler under its 82 m steel dome.' },
  { y: 1961, label: 'Integration', text: 'September 1961: Ford Greene, Ralph Long Jr. and Lawrence Williams enrol, and Georgia Tech becomes the first institution of higher education in the South to integrate peacefully and without a court order.' },
  { y: 1970, at: 'r3178621', label: 'Student Center', text: 'The Student Center opens for a campus of 7,000 students.' },
  { y: 1996, at: 'campanile', label: 'Olympics', text: 'The campus is the Olympic Village of the Centennial Olympic Games: the biggest building programme in its history, with new residence halls, the Aquatic Center and the Kessler Campanile.' },
  { y: 2003, at: 'w42706834', label: 'Tech Square', text: 'October 2003: Technology Square opens across the Downtown Connector, joining the campus to Midtown.' },
  { y: 2011, at: 'r3178622', label: 'Clough', text: 'The G. Wayne Clough Undergraduate Learning Commons is dedicated, and Tech Green has become the heart of campus.' },
  { y: 2019, at: 'w977377065', label: 'Kendeda · Coda', text: 'Coda opens in Tech Square, and the Kendeda Building, designed to give back more energy and water than it uses, is dedicated.' },
  { y: 2026, label: 'Today', text: 'The campus today. Buildings whose year is not confirmed appear only here.' },
];
