// Places: the landmarks with their stories, and every named building on
// campus (for search and for clicking on the map). A place carries a year:
// choosing it when its building is not standing sets the clock to a year
// it was.
import { TECHWOOD } from './history.js';
import { HABS } from './habs.js';
const ph = ([src, page, credit, licence, year, cap, thumb]) => ({ src, page, credit, licence, year, cap, thumb });

export const GROUPS = [
  { id: 'hill', name: 'The Hill, 1888–1919' },
  { id: 'growth', name: 'Between the wars, 1920–1945' },
  { id: 'postwar', name: 'The modern campus, 1946–1979' },
  { id: 'olympic', name: 'Toward the Olympics, 1980–1999' },
  { id: 'now', name: 'The 21st century' },
  { id: 'lost', name: 'Lost buildings' },
  { id: 'around', name: 'Around the campus' },
];

// Stories for the landmarks: keyed by building number (n:), record id or name.
const STORIES = {
  'n:35': { prio: 1, kind: 'pyramid', view: { dist: 150, yaw: 150, pitch: 16, ty: 8 },
    desc: 'The Academic Building, built from June 1887 to September 1888 in red brick with granite trim, was the first building of the Georgia School of Technology; it opened in October 1888 with the Shop beside it, for one course, mechanical engineering. Its seven-storey tower was one of a pair until the Shop burned in 1892. In 1918 the class of 1922 put a TECH sign on each of the tower’s four sides, wooden letters painted white and gold; bulbs went into them in the 1930s and neon by 1949, and new 4-foot letters in 2018. Stealing the T was a student prank for decades. Today it is the Lettie Pate Whitehead Evans Administration Building.',
    facts: [['Also called', 'Tech Tower; the Academic Building'], ['Architects', 'Bruce & Morgan'], ['Height', '145 ft (44 m) to the top of the tower'], ['TECH signs', '1918; lit in the 1930s; new letters 2018']] },
  'lost-shop1': { prio: 2, kind: 'tomb', view: { dist: 120, yaw: 210, pitch: 18 } },
  'lost-shop2': { prio: 3, kind: 'tomb', view: { dist: 120, yaw: 210, pitch: 18 } },
  'lost-knowles': { prio: 2, kind: 'tomb', view: { dist: 110, yaw: 150, pitch: 20 } },
  'n:30': { prio: 2, kind: 'temple', view: { dist: 90, yaw: 210, pitch: 18 },
    desc: 'Built in 1898 for the A. French Textile School, which opened in 1899. One of the twelve buildings of the Georgia Tech Historic District.' },
  'n:39': { prio: 3, kind: 'temple', desc: 'The Janie Austell Swann Dormitory of 1901, given by James Swann in memory of his wife (a plaque says so at the door). One of the historic district’s buildings.' },
  'n:38': { prio: 3, kind: 'temple', desc: 'Built in 1901 as the Electrical Engineering Building, and named for Domenico P. Savant.' },
  'n:36': { prio: 2, kind: 'temple', view: { dist: 90, yaw: 160, pitch: 18 },
    desc: 'Georgia Tech’s first library, paid for by Andrew Carnegie and finished in 1907 (begun in 1906). It was the library until the Price Gilbert Library opened in 1953; it now holds the President’s office.' },
  'n:29A': { prio: 3, kind: 'temple', desc: 'The Lyman Hall Laboratory of Chemistry, a two-storey red brick building of 1905–1906, named for Lyman Hall, president of the school from 1896 to 1905. The Emerson Building was added to it in 1925.' },
  'n:45': { prio: 3, kind: 'temple', desc: 'Built in 1920 as the Mechanical Engineering Building, the home of the school’s first discipline; now the Coon Building.' },
  'n:25': { prio: 3, kind: 'temple', desc: 'Built in 1910 as Georgia Tech’s first infirmary; now the Chapin Building.' },
  'stadium': { prio: 1, kind: 'pyramid', name: 'Grant Field', view: { dist: 300, yaw: 120, pitch: 24 },
    desc: 'Football has been played on this ground, “the Flats”, since about 1905, when it was levelled and students built wooden bleachers; the fire-insurance map of 1911 draws them. In 1913 the trustee John W. Grant gave $15,000 for a concrete stand on the west side (half was ready for 1914, the whole by 1915), and the field was named for his son Hugh Inman Grant, who had died in 1906 aged ten. The concrete east stand of 1924, with its arcade on Techwood Drive, and the curved south stand of 1925 made the horseshoe, with a cinder track round the field. Here Tech beat Cumberland 222–0 in 1916, and here President Roosevelt dedicated Techwood Homes in 1935. A new west stand was built over the old one in 1947; steel north stands followed in 1958, the east upper deck in 1962 and the west upper deck in 1967; the south stands came down for the Wardlaw Center after the 1985 season. Renamed Bobby Dodd Stadium at Historic Grant Field in 1988, it got new two-deck north stands in 2003; the field has been Hyundai Field since 2023. The stands before 2003 are drawn from the pictures of their years: an aerial photograph of 1949, The Blue Print of 1952 and the map of 1911. Where no picture has been measured yet (the wooden east stand of 1914–24, the length of the first west stand, the north stand of 1958) they are placed from the written record.',
    facts: [['First stands', 'wooden bleachers by 1905; the concrete west stand of 1913–15, given by John W. Grant'], ['Capacity', '7,000 (1913), 25,000 (1919), 30,000 (1925), 55,000 (2003), 51,913 (2024)'], ['Names', 'Grant Field (1913–1988); Bobby Dodd Stadium at Historic Grant Field (1988–)']] },
  'n:12': { prio: 3, kind: 'temple', desc: 'The Collegiate Gothic dining hall of East Campus, built in 1928 to designs by Bush-Brown & Gailey.' },
  'n:7': { prio: 3, kind: 'temple', desc: 'Built in 1925, Brown is the oldest residence hall still in use at Georgia Tech.' },
  'n:40': { prio: 2, kind: 'temple', view: { dist: 90, yaw: 300, pitch: 20 },
    desc: 'A grant from the Daniel Guggenheim Fund in March 1930 founded the Daniel Guggenheim School of Aeronautics; this building was dedicated on 8 June 1931. Aerospace engineering has grown out of it since.' },
  'r4578450': { prio: 3, kind: 'temple', desc: 'The Hinman Research Building of 1939, paid for in part by the Works Progress Administration and designed by Paul M. Heffernan; enlarged in 1951 and rehabilitated in 2011.' },
  'lost-heisman': { prio: 3, kind: 'tomb' },
  'lost-armory': { prio: 3, kind: 'tomb' },
  'n:16': { prio: 3, kind: 'temple', desc: 'Glenn and Towers halls went up in 1947 for the students who came back from the war; restored to their 1947 character in 2014.' },
  'n:76': { prio: 2, kind: 'temple', view: { dist: 110, yaw: 200, pitch: 20 },
    desc: 'The Architecture Building of 1952, designed by Paul Heffernan: glass, steel and brick in the International Style.' },
  'n:77': { prio: 2, kind: 'temple', view: { dist: 150, yaw: 210, pitch: 22 },
    desc: 'The Price Gilbert Memorial Library opened in 1953, with the Graduate Addition behind it in 1968, renamed Crosland Tower in 1985. Both were rebuilt inside between 2016 and 2020.' },
  'lost-hightower': { prio: 2, kind: 'tomb', view: { dist: 150, yaw: 160, pitch: 24 } },
  'lost-coliseum': { prio: 2, kind: 'tomb', view: { dist: 200, yaw: 140, pitch: 22 } },
  'n:73': { prio: 1, kind: 'pyramid', view: { dist: 200, yaw: 140, pitch: 22 },
    desc: 'Alexander Memorial Coliseum opened in 1956 at Tenth and Fowler, 82 m across under a dome of 32 steel ribs, named for the coach William Alexander. It held the boxing of the 1996 Olympics. Between 2010 and 2012 everything but the dome was rebuilt, and it reopened as McCamish Pavilion.' },
  'n:2': { prio: 3, kind: 'temple', desc: 'Built in 1959 for the humanities and mathematics; named for William Vernon Skiles, the mathematician. A bridge from it, the Skiles Bridge, stood from 1959 to 2010.' },
  'n:85': { prio: 3, kind: 'temple', desc: 'The Electrical Engineering Building, occupied in January 1962 and named for Blake Van Leer, the president who opened Georgia Tech to women in 1952.' },
  'lost-neely': { prio: 2, kind: 'tomb', view: { dist: 140, yaw: 200, pitch: 24 } },
  'n:104': { prio: 2, kind: 'temple', view: { dist: 140, yaw: 30, pitch: 22 },
    desc: 'The Student Center opened in 1970, 100,000 square feet for a campus of 7,000 students; its east half, the Commons, was pulled down for a new wing, and the whole was named for John Lewis in 2022.' },
  'techwood': { prio: 1, kind: 'tomb', name: 'Techwood Homes', view: { dist: 330, yaw: 150, pitch: 28 } },
  'n:191': { prio: 2, kind: 'temple', name: 'North Avenue Apartments', view: { dist: 240, yaw: 150, pitch: 26 },
    desc: 'Built for the 1996 Olympic Village. The halls became Georgia State University’s first dormitories, and Georgia Tech’s from 2007.' },
  'n:160': { prio: 2, kind: 'temple', view: { dist: 220, yaw: 200, pitch: 24 },
    desc: 'The Aquatic Center was built here for the swimming, diving, synchronized swimming and water polo of the 1996 Olympics; the Campus Recreation Center has grown round it.' },
  'campanile': { prio: 2, kind: 'pyramid', name: 'Kessler Campanile', view: { dist: 80, yaw: 120, pitch: 14, ty: 8 },
    desc: 'An 80-foot obelisk of 244 stainless-steel plates, each turned a little so that the surface spirals as it rises, its peak echoing Tech Tower’s; by the artist Richard Hill for the 1996 Olympics. It rises from a fountain in a tiered lawn between the Student Center and Tech Green.' },
  'techgreen': { prio: 2, kind: 'temple', name: 'Tech Green', view: { dist: 220, yaw: 140, pitch: 28 },
    desc: 'The green at the heart of campus was made after the Hightower Textile Building was demolished in 2002.' },
  'n:172': { prio: 1, kind: 'pyramid', name: 'Technology Square', view: { dist: 280, yaw: 240, pitch: 24 },
    desc: 'Begun in September 2001 and opened in October 2003 across the Downtown Connector, Technology Square (the College of Business, the Georgia Tech Hotel and Conference Center, the Global Learning Center, research buildings and shops on Fifth Street) joined the campus to Midtown. Coda followed in 2019.' },
  'n:153': { prio: 2, kind: 'temple' },
  'n:166': { prio: 2, kind: 'temple', view: { dist: 150, yaw: 120, pitch: 22 },
    desc: 'The G. Wayne Clough Undergraduate Learning Commons, dedicated on 24 September 2011 to the president who was a Tech alumnus: classrooms, study space and a green roof, joined to the library.' },
  'Kendeda Building for Innovative Sustainable Design': { prio: 2, kind: 'temple', view: { dist: 110, yaw: 160, pitch: 22 } },
  'CODA': { prio: 2, kind: 'temple', view: { dist: 260, yaw: 230, pitch: 18, ty: 40 } },
  'Rodger A. and Helen B. Krone Engineered Biosystems Building': { prio: 3, kind: 'temple' },
  'The Varsity': { prio: 2, kind: 'feature', group: 'around', desc: 'The drive-in that opened in 1928 on Luckie Street and moved here as it grew: “What’ll ya have?”' },
  'Bank of America Plaza': { prio: 2, kind: 'feature', group: 'around', view: { dist: 650, yaw: 220, pitch: 12, ty: 150 }, desc: 'Finished in 1992, 312 m: the tallest building in the South, on the skyline of every view of campus since.' },
  'Fox Theatre': { prio: 3, kind: 'feature', group: 'around', desc: 'The movie palace on Peachtree Street, 1929.' },
  'Crum and Forster Building': { prio: 3, kind: 'feature' },
  'lost-crum': { prio: 3, kind: 'tomb' },
};

const groupFor = (r) => {
  if (r.lost || r.techwood || r.clarkhowell) return 'lost';
  if (!r.campus) return 'around';
  const y = r.built;
  return y < 1920 ? 'hill' : y < 1946 ? 'growth' : y < 1980 ? 'postwar' : y < 2000 ? 'olympic' : 'now';
};

export function yearText(r) {
  if (r.nbhd === 'homepark') return 'not recorded (Home Park was built up from 1901; shown from 1925)';
  if (r.undated && r.seenHow === 'sanborn' && !r.mapBy) return `not recorded; standing by ${r.seenBy} (Sanborn fire-insurance map)`;
  if (r.undated && r.mapBy) return r.mapAfter ? `not recorded; between ${r.mapAfter} and ${r.mapBy} (USGS maps)` : `not recorded; standing by ${r.mapBy} (USGS map)`;
  if (r.undated && r.seenHow === 'aerial') return `not recorded; standing by ${r.seenBy} (aerial photograph)`;
  if (r.undated && r.seenHow === 'air49') return 'not recorded; standing by 1949 (aerial survey)';
  if (r.undated && r.seenHow === 'air60') return 'not recorded; standing by 1960 (aerial photograph)';
  if (r.undated && r.seenHow === 'atlas28') return 'not recorded; standing by 1928 (the city’s atlas)';
  if (r.undated && r.seenHow === 'map65') return 'not recorded; standing by March 1965 (Georgia Tech’s clearance map)';
  if (r.undated && r.seenHow === 'lidar') return 'not recorded; standing by April 2019 (lidar survey)';
  if (r.undated && r.seenHow === 'record' && /^the Blue Print/.test(r.src || '')) return `not recorded; standing by ${r.seenBy} (Blue Print yearbook)`;
  if (r.undated && r.seenHow === 'record' && /campus map of 1908/.test(r.src || '')) return `not recorded; standing by ${r.seenBy} (students’ campus map)`;
  if (r.undated && r.seenHow === 'record' && /campus map of 1972/.test(r.src || '')) return `not recorded; standing by ${r.seenBy} (campus map)`;
  if (r.undated && r.seenHow === 'record' && /aerial photograph of/.test(r.src || '')) return `not recorded; standing by ${r.seenBy} (aerial photograph)`;
  if (r.undated) return r.seenBy ? `not recorded; standing by ${r.seenBy}` : 'not confirmed';
  if (r.tax) return `${r.built} (the county’s tax records)`;
  return r.yt || String(r.built);
}

export function placeFor(r, terrain) {
  const y = terrain.heightAt(r.cx, r.cz) + Math.min(r.h, 40) + 4;
  const facts = [['Built', yearText(r)]];
  if (r.gone < 9999) facts.push([r.swap ? 'Later' : 'Demolished', r.goneText || String(r.gone)]);
  if (r.inParts) facts.push(['Built in parts', r.inParts]);
  if (r.arch) facts.push(['Architects', r.arch]);
  // whose it is (the GT switch marks them on the map too)
  facts.push(['Georgia Tech building', r.campus && !r.sanborn ? (r.num ? `Yes, no. ${r.num}` : 'Yes') : r.techwood || r.clarkhowell ? 'No (Atlanta Housing Authority)' : 'No']);
  if (r.fullName && r.fullName !== r.name) facts.push(['Full name', r.fullName]);
  if (r.src) facts.push(['Date from', r.src]);
  if (r.about && r.about !== r.src) facts.push(['Described in', r.about]);
  if (r.outlineOn) facts.push(['Outline', r.outlineOn]);
  if (r.fac?.on) facts.push(['Windows drawn from', r.fac.on]);
  if (r.roofOn != null) facts.push(['Roof', r.roofPlanes ? `pitched, as on ${r.roofOn || 'the lidar survey of 2019'}; each slope, gable and deck that the lidar survey of 2019 measures is drawn where it measures it (what is smaller than a few square metres is not drawn)`
    : r.roofOn ? `pitched, as on ${r.roofOn}; drawn where the lidar survey of 2019 measures the pitch, at its eaves and ridge` : 'pitched, as the lidar survey of 2019 measured it']);
  if (r.lidar) facts.push(['Height', `${Math.round(r.zoneTop ?? r.h + (r.rise || 0))} m to the top of the roof, measured by USGS lidar (2019)`]);
  if (r.towerTop) facts.push(['Tower', `${Math.round(r.towerWalls)} m to the top of its walls, ${Math.round(r.towerTop)} m to the tip of the spire, measured by USGS lidar (2019); the top stage’s dormers and turrets as on a close photograph (Wikimedia Commons), at the heights the survey measured (to 29.6 m)`]);
  // (one short sentence, and whose word it is: the owner's rule, no walls of text, guidebook 6.41)
  const by = r.mapBy ? `on the USGS map of ${r.mapBy}${r.mapAfter ? `, not on that of ${r.mapAfter}` : ''}`
    : r.seenHow === 'sanborn' ? `on the fire-insurance map of ${r.seenBy}`
    : r.seenHow === 'aerial' ? `on the ${r.seenBy < 2000 ? '' : 'county’s '}aerial photograph of ${r.seenBy}${r.airAfter ? `, not on that of ${r.airAfter}` : ''}`
    : r.seenHow === 'air49' ? 'on the aerial survey of 1949'
    : r.seenHow === 'air60' ? 'on an aerial photograph of 1959 or 1960'
    : r.seenHow === 'atlas28' ? 'on the city’s atlas of 1928'
    : r.seenHow === 'map65' ? 'on Georgia Tech’s clearance map of March 1965'
    : r.seenHow === 'lidar' ? 'in the lidar survey of 2019'
    : r.seenHow === 'gt' ? `on Georgia Tech’s map of ${r.seenBy}`
    : r.seenHow !== 'record' && r.seenBy ? `on OpenStreetMap in ${r.seenBy}` : '';
  const undated = r.nbhd === 'homepark' ? 'A Home Park house, year not recorded. Shown from 1925.'
    : r.maplost ? ''
    : by ? `Year not recorded. First seen ${by}.`
    : r.seenBy ? `Year not recorded. Standing by ${r.seenBy}.` : 'Year not recorded. Shown only today.';
  const desc = r.undated ? (r.note ? (r.note + ' ' + undated).trim() : undated)
    : r.tax ? `${r.note ? r.note + ' ' : ''}Built in ${r.built}, by county tax records${r.built < 1965 && r.built % 5 === 0 ? ' (may be an estimate)' : ''}.`
    : r.note || (r.campus ? `A Georgia Tech building of ${yearText(r)}.` : `Built in ${yearText(r)}.`);
  return {
    id: r.id, name: r.name || 'Building', group: groupFor(r), kind: r.lost || r.techwood || r.clarkhowell ? 'tomb' : 'feature', prio: 3,
    world: [r.cx, y, r.cz], view: { dist: Math.max(70, Math.sqrt(r.area) * 3 + r.h * 2.2), yaw: 160, pitch: 24 },
    desc, facts, year: r.built, gone: r.gone, rec: r.id,
    photos: (r.photos || []).map(ph),
  };
}

export function makePlaces(records, terrain, extras) {
  const out = [], used = new Set();
  const byKey = (r) => STORIES['n:' + r.num] || STORIES[r.id] || STORIES[r.fullName] || null;
  for (const r of records) {
    if (r.partOf || !r.name || r.techwood || r.clarkhowell) continue;
    if (!r.campus && !byKey(r)) continue;
    // (the fire-insurance maps' unnamed buildings stay on the map but out of the list: a list of
    // "Georgia Tech building" tells the visitor nothing)
    if (r.sanborn && !byKey(r) && /^(Georgia Tech building|House|Building)$/.test(r.name)) continue;
    const key = r.name + '|' + r.built + '|' + r.num;
    if (used.has(key)) continue;
    used.add(key);
    const p = placeFor(r, terrain);
    const s = byKey(r);
    if (s) {
      Object.assign(p, { prio: s.prio, kind: s.kind, group: s.group || p.group });
      if (s.name) p.name = s.name;
      if (s.desc) p.desc = s.desc;
      if (s.view) p.view = s.view;
      if (s.facts) p.facts = [...p.facts.filter(([k]) => !s.facts.some(([k2]) => k2 === k)), ...s.facts];
    }
    out.push(p);
  }
  // places that are not one footprint
  const story = (id) => STORIES[id];
  const { field, campanile, techgreen } = extras;
  if (field) out.push({ id: 'stadium', name: story('stadium').name, group: 'hill', kind: 'pyramid', prio: 1, world: [field.cx, terrain.heightAt(field.cx, field.cz) + 20, field.cz], view: story('stadium').view, desc: story('stadium').desc, facts: [['Built', '1913'], ...story('stadium').facts], year: 1913, photos: [ph(HABS.aerial1940)] });
  // Russ Chandler Stadium: drawn as stands (landmarks.js), so its place carries the story
  {
    const rc = records.find((r) => r.id === 'r3156682');
    if (rc) out.push({ id: 'russchandler', name: 'Russ Chandler Stadium', group: groupFor({ ...rc, built: 1930 }), kind: 'pyramid', prio: 2,
      world: [20, terrain.heightAt(20, -565) + 14, -565], view: { dist: 230, yaw: 210, pitch: 32 },
      desc: 'Georgia Tech’s baseball field since 1930, when it was built as Rose Bowl Field with the football team’s 1929 Rose Bowl money, behind a stone wall on Fifth and Fowler. Its grandstand came down in 1971 for the extension of Fifth Street (bleachers only until 1985); A. Russell Chandler III paid for an aluminium grandstand in 1985 (“the Rusty C”); rebuilt in brick in 2002; Champions Hall and new seating in 2020, when it was renamed Mac Nease Baseball Park at Russ Chandler Stadium. The field, its walls and the stands are read off the county’s aerial photographs of 2000–2022 and the 2018 lidar survey: the photograph of 2000 shows the 1985 grandstand and a diamond 3 m from today’s and turned 8°, so the field was laid again in 2002; the outfield wall was moved out to today’s line by 2006; the third-base hall of 2002 was pulled down in 2020–21 for the two flat-roofed blocks of Champions Hall (their height from a shadow). The eight light towers are on every photograph from 2003. Before 2000 the diamond is drawn as in 2000 and the stands schematically: their places and sizes are not recorded.',
      facts: [['Field', '1930 (Rose Bowl Field)'], ['Grandstands', '1930–1971, 1985, 2002'], ['Renovated', '2020'], ['Shapes', 'aerial photographs 2000–2022, lidar 2018'], ['Source', 'Russ Chandler Stadium, Wikipedia']], year: 1930 });
  }
  const tw = records.find((r) => r.techwood);
  if (tw) {
    const cx = (TECHWOOD.x0 + TECHWOOD.x1) / 2, cz = (TECHWOOD.z0 + TECHWOOD.z1) / 2;
    out.push({ id: 'techwood', name: 'Techwood Homes', group: 'lost', kind: 'tomb', prio: 1, world: [cx, terrain.heightAt(cx, cz) + 14, cz], view: story('techwood').view,
      desc: 'The first federally funded public housing in the United States: 604 homes, for white families only until about 1968. It replaced an integrated neighbourhood, Techwood Flats, and came down for the 1996 Olympics.',
      facts: [['Built', '1935–1936'], ['Opened', '15 August 1936'], ['Homes', '604'], ['Architects', 'Burge and Stevens'], ['Demolished', 'for the 1996 Olympics'], ['Now', 'Centennial Place']], year: 1936, gone: 1996,
      photos: [HABS.tw.store, HABS.tw.b19, HABS.tw.b16, HABS.tw.play, HABS.tw.pool, HABS.aerial1940, HABS.tw.aerial1981, HABS.tw.street1993, HABS.tw.plan].map(ph) });
  }
  if (records.some((r) => r.clarkhowell)) {
    const cx = 15, cz = 470;
    out.push({ id: 'clarkhowell', name: 'Clark Howell Homes', group: 'lost', kind: 'tomb', prio: 2, world: [cx, terrain.heightAt(cx, cz) + 12, cz], view: { dist: 380, yaw: 200, pitch: 30 },
      desc: 'Public housing of 630 homes beside Techwood Homes, for white families only until about 1968. Both were cleared for Centennial Place in the 1990s.',
      facts: [['Built', '1940–1941'], ['Homes', '630'], ['Architects', 'Hentz, Adler and Shutze'], ['Now', 'Centennial Place']], year: 1940, gone: 1996,
      photos: [HABS.ch.street, HABS.ch.opening, HABS.ch.building, HABS.aerial1940, HABS.ch.plan].map(ph) });
  }
  if (records.some((r) => r.from === 'atlas28')) {
    const cx = -900, cz = -430;
    out.push({ id: 'westhemphill', name: 'West Hemphill neighbourhood', group: 'lost', kind: 'tomb', prio: 2, world: [cx, terrain.heightAt(cx, cz) + 12, cz], view: { dist: 520, yaw: 150, pitch: 30 },
      desc: 'Until the 1960s a multi-racial, working-class neighbourhood of homes, churches and schools filled the land between Tenth Street, Hemphill Avenue, North Avenue and Marietta Street. Georgia Tech’s urban renewal projects (R-85 and R-111, planned from 1962 and approved in 1963) cleared it and more than doubled the campus; the West Campus halls opened in 1969. Its houses are drawn from the city’s atlas of 1928 and the clearance map of March 1965.',
      facts: [['Cleared', '1960s (urban renewal)'], ['Now', 'West Campus'], ['Drawn from', 'Atlas of Atlanta, 1928; Project Area Map R-85, 1965']], year: 1950, gone: 1966.4 });
  }
  out.push({ id: 'campanile', name: 'Kessler Campanile', group: 'olympic', kind: 'pyramid', prio: 2, world: [campanile[0], terrain.heightAt(campanile[0], campanile[1]) + 26, campanile[1]], view: story('campanile').view, desc: story('campanile').desc, facts: [['Built', '1996'], ['Artist', 'Richard Hill'], ['Height', '80 ft (24 m)']], year: 1996 });
  out.push({ id: 'techgreen', name: 'Tech Green', group: 'now', kind: 'temple', prio: 2, world: [techgreen[0], terrain.heightAt(techgreen[0], techgreen[1]) + 4, techgreen[1]], view: story('techgreen').view, desc: story('techgreen').desc, facts: [['Laid out', '2002'], ['Before', 'The Hightower Textile Building (1949–2002)']], year: 2003 });
  return out;
}

export const SHORT = {
  'n:35': 'Tech Tower', stadium: 'Grant Field', techwood: 'Techwood Homes',
};
