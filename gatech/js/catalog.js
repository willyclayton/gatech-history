// The building catalogue: every footprint in the map data with the years it
// stood, plus the lost buildings and Techwood Homes, ready to be drawn.
//
// A record: { id, name, num, campus, built, gone, approx, polys (rings of
// [x, z]), minH, h (above the base), levels, storey, look, roof, base
// (ground level), cx, cz, area, note, arch, src }.
//
// topo (data/topo.json, from tools/gen_topo.py) is what the USGS topographic
// maps of 1954–1983 show: which of today's buildings each edition draws
// (`seen`) and the outlines of buildings since demolished (`lost`).
import { BY_NUM, BY_NAME, LOST, LOST72, TRACED, TECHWOOD, SB_GONE, SB_SEEN, SB_NAMED, MAP_AUDIT, OUTLINE_MOVE, HAND_ROOF } from './data/history.js';
import { PLAN, PLAN_SRC } from './data/gtplan.js';
import { PENCIL, pencilShaft, pencilCorners } from './data/pencil.js';
import { TOWERS } from './data/towers.js';
import { TECHWOOD_PLAN, TECHWOOD_GRID } from './data/techwood.js';
import { DATED } from './data/dated.js';
import { ARCHITECTS } from './data/architects.js';
import { CLARK_HOWELL_BUILT, TECHWOOD_SHIFT } from './data/asbuilt.js';
import { HALLS, hallTop } from './data/halls.js';
import { FRONTS, HOUSE } from './data/facades.js';

const TAX_SRC = 'Fulton County’s structures map (the year in the county’s tax records)';
const CITY_SRC = 'City of Atlanta’s parcel map (the year in the county’s tax records)';
const BY_ID = {
  // (Graybar's warehouse: the clearance map of March 1965 draws it as far west as x -354, with Tech Place and its houses where today's west part stands; guidebook 4.39)
  w1021745205: { stages: { whole: 2000, note: 'Its west part is not on Georgia Tech’s clearance map of March 1965; it stands on the aerial photograph of 2000.', units: [{ y: 1949, boxes: [[-325, 51.5, -285, 131], [-340, 61, -325, 131], [-355.5, 71, -340, 131]] }] } },
  ...DATED,
  // the Baptist centre on Techwood Drive: the traced outline had no name, no year before 2000 and no end. Its wall line stands 1.1 m inside
  // the roof's edge on the survey of 2019; its twelve pyramids are fitted to it (5 cm; evidence/facades/group-d.md)
  'ml-ed171bd7-3054-0': { y: 1970, g: 2025.7, gt: 'being demolished on 26 September 2025 (photographs)', nm: 'Baptist Collegiate Ministry', campus: true, look: 'modern', lv: 1,
    src: 'Georgia Tech Archives, construction photographs dated February 1969 to April 1970 (uac375, VA-0102 to VA-0111)',
    note: 'The Baptist Student Center at 740 Techwood Drive, one storey to the street and two to the alley, with twelve white pyramids on its roof.',
    ring: [[215.1, -254.2], [243.2, -253.9], [242.4, -219.5], [222.1, -219.7], [222.4, -241.2], [214.9, -241.4]], lid: { z: [[[2151, -2542, 2432, -2539, 2424, -2195, 2221, -2197, 2224, -2412, 2149, -2414], 51], [[2335, -2524, 2420, -2524, 2420, -2457, 2335, -2457], 62], [[2165, -2533, 2202, -2533, 2201, -2495, 2164, -2496], 62, 'hip', 76], [[2164, -2496, 2201, -2495, 2200, -2458, 2164, -2459], 62, 'hip', 76], [[2164, -2459, 2200, -2458, 2199, -2421, 2163, -2421], 62, 'hip', 76], [[2202, -2533, 2238, -2532, 2238, -2495, 2201, -2495], 62, 'hip', 76], [[2201, -2495, 2238, -2495, 2237, -2457, 2200, -2458], 62, 'hip', 76], [[2200, -2458, 2237, -2457, 2236, -2420, 2199, -2421], 62, 'hip', 76], [[2238, -2532, 2275, -2531, 2274, -2494, 2238, -2495], 62, 'hip', 76], [[2238, -2495, 2274, -2494, 2273, -2456, 2237, -2457], 62, 'hip', 76], [[2237, -2457, 2273, -2456, 2273, -2419, 2236, -2420], 62, 'hip', 76], [[2275, -2531, 2311, -2530, 2311, -2493, 2274, -2494], 62, 'hip', 76], [[2274, -2494, 2311, -2493, 2310, -2456, 2273, -2456], 62, 'hip', 76], [[2273, -2456, 2310, -2456, 2309, -2418, 2273, -2419], 62, 'hip', 76]] } },
  // today's buildings that other records date by a predecessor or a conversion: each looked at on the
  // county's aerial photographs of 2000, 2005, 2015 and 2022 (guidebook 4.29.3)
  w270358205: { y: 2007, src: 'Wikipedia: World of Coca-Cola (this building opened on 24 May 2007); Fulton County aerial photographs', note: 'The museum moved here in 2007 from Underground Atlanta, where the first World of Coca-Cola had opened in 1990. The county’s aerial photograph of 2005 shows its ground still open.' },
  w42834555: { y: 2007, campus: true, src: TAX_SRC + '; Fulton County aerial photographs', note: 'The county’s aerial photograph of 2005 shows open ground here, and that of 2015 this building. The Fact Books’ year for no. 780, 1963, is an older building’s.' },
  w269843449: { y: 1960, src: TAX_SRC, note: 'OpenStreetMap gives 2005, but the county’s aerial photograph of 2000 already shows the building.' },
  w234941899: { hide: true, nm: 'The Varsity’s drive-in canopy', note: 'The canopy over the drive-in lanes west of The Varsity: an open flat roof on red posts, its edge in red and white bands (a photograph on Wikimedia Commons), 4.5 m above the lot on the lidar survey of 2019. The posts are placed, not counted.' },
  // buildings of several phases, dated by Wikipedia (data/wiki.json, guidebook 4.29.6); the photograph of
  // 2000 shows the west hall of the Congress Center as a building site, so its outline is that of 2002
  r7692012: { note: 'First hall opened in 1976, later ones in 1985, 1992 and 2002. Drawn as it was in 2002.' },
  w42706814: { y: 1930, src: 'Georgia Tech Fact Books (“162 Fourth Street”: 1930); the number on the house in a photograph', note: 'The house of Alpha Delta Chi. Roof and porch from a photograph; its height is judged by the door, to about half a metre.' },
  // the chiller plant's cooling towers, each first seen on another flight; tops and fans off the survey and the photographs (the parcel's tax year, 1920, is not theirs)
  ...Object.fromEntries([['w269845583', 5.2, [2000, 0]], ['w269845603', 5.2, [2000, 0]], ['w269845589', 5.5, [2003, 2000]], ['w269845748', 6.1, [2007, 2005]], ['w269845591', 8.4, [2010, 2007]]].map(([k, h, air]) => [k, { nm: 'Tenth Street Chiller Plant, cooling tower', campus: true, look: 'mech', h, roof: 'flat', noMap: true, by: air[0], air, src: 'Fulton County aerial photographs of 2000 to 2020 (compared by eye)', note: 'One of five cooling towers beside the chiller plant.' }])),
  // (12.3 and 14 m on the survey of 2019: open frames over a square shaft)
  w367735719: { h: 12.3, look: 'shed' }, w367735717: { h: 12.3, look: 'shed' }, w693548998: { h: 12.3, look: 'shed' }, w367735716: { h: 14, look: 'shed' },
  w43890921: { air: [2000, 0], nm: 'North Avenue Apartments, recreation center', note: 'The hall with the green metal roof on the apartments’ terrace.' },
  w43890922: { nm: 'North Avenue Apartments, gatehouse', note: 'A stair tower of brick piers under a green metal roof, from the drive up to the terrace.' },
  w1280334945: { hide: true, nm: 'Reck Garage (roof)', note: 'OpenStreetMap’s outline is the roof’s; the walls stand inside it (TRACED, reck23).' },
  w1355836113: { hide: true, nm: 'George Tower and Scheller Tower (site)', note: 'OpenStreetMap’s outline is the whole site, plaza included; the building is drawn from its photographs (TRACED, techsq3).' },
  w792229255: { y: 2003, nm: '75 Fifth Street', src: 'Midtown Alliance: Centergy One, completed in 2003; both blocks stand in the county’s photograph of 2005', note: 'The five-storey block of Centergy One at Fifth and Spring Streets.' },
  w792229254: { y: 2003, nm: 'Centergy One', src: 'Midtown Alliance: Centergy One, completed in 2003; both blocks stand in the county’s photograph of 2005', note: 'The office tower of Technology Square; ATDC, Georgia Tech’s incubator, moved in when it opened.' },
  w28961738: { note: 'Richard Meier’s building of 1983. The outline includes Renzo Piano’s wings of 2005.' },
  w40741532: { note: 'The year is the northern tower’s. The southern part is older.' },
  w28912103: { note: 'Opened in November 2005. The outline includes a later west wing.' },
  w884920955: { note: 'Part of it is older: the Rich’s department store of 1924.' },
  w252608887: { note: 'Two floors in 1966; three more in 1968.' },
  w536691261: { note: 'Dated 1972 in Wikipedia’s list of tall buildings. Its article on Peachtree Center differs.' },
  w536737549: { note: 'Completed in 1973; another Wikipedia article says 1975.' },
  // dated by archives' own descriptions of their photographs, and a financial report (docs/sources-survey.md)
  r6296312: { y: 1955, src: 'University System of Georgia, Annual Financial Report, June 1972 (Georgia State University’s buildings)' },
  w270499029: { y: 1889, src: 'Atlanta University Center Woodruff Library, by the Digital Library of Georgia', note: 'Morehouse College’s oldest building in Atlanta, of 1889.' },
  w102162996: { y: 1972, src: 'Atlanta History Center, photograph of the opening, 10 December 1972, by the Digital Library of Georgia' },
  w270497339: { y: 1989, src: 'Digital Library of Georgia, Georgia county courthouses' },
  w270880941: { y: 1958, src: 'Georgia State University, photograph “New Grady Hospital”, July 1958, by the Digital Library of Georgia', note: 'The hospital of 1954–58. The outline includes later wings.' },
  w252608877: { y: 1909, src: 'Atlanta History Center, Atlanta Municipal Auditorium, by the Digital Library of Georgia', note: 'Built in 1909 as the city’s auditorium. Its front is later: it burned in 1940.' },
  // the towers seen over the stands, as photographs from the stands show them (The Flats, evidence/grant-field/skyline.md)
  w30978402: { y: 1968, nm: 'One Georgia Center', look: 'concrete', wall: 'f1efea', fac: { bay: 1.45, ww: 0.6, sill: 0.12, head: 0.8, rows: 22, storey: 4.1, base: 1.6, on: 'photographs of 1970 and 2016' }, src: 'Wikipedia: One Georgia Center', note: 'White Georgia marble, of 1968; first the Life of Georgia building.' },
  w234939892: { look: 'concrete', wall: 'eee8d8', glass: '2b3136', fac: { bay: 8.4, ww: 0.88, sill: 0.08, head: 0.9, storey: 7.5, ends: false, on: 'photographs of 2005, 2007 and 2018' } },
  w536841833: { look: 'concrete', wall: 'dfe1e0', glass: '5b7690', fac: { bay: 5.5, ww: 0.62, sill: 0.2, head: 0.86, storey: 3.3, on: 'photographs of 2009-12 and 2016' } },
  w536670474: { look: 'concrete', wall: 'cfd2d3', glass: '6f8494', fac: { bay: 5, ww: 0.76, sill: 0.16, head: 0.9, storey: 3.3, on: 'photographs of 2009-12 and 2016' } },
  w39449002: { look: 'concrete', wall: 'aaa9a2', fac: { ww: 0.9, sill: 0.35, head: 0.9, on: 'photographs of 1993, 2007 and 2018' } },
  w234938418: { y: 2001, look: 'concrete', wall: 'dedccf', fac: { bay: 3.6, ww: 0.72, sill: 0.2, head: 0.85, on: 'photographs of 2005 and 2016' } },
  w26800176: { look: 'deck', wall: 'cfcabd' },
  w886041054: { y: 2002, look: 'concrete', wall: 'e2e0d2', fac: { ww: 0.9, sill: 0.25, head: 0.8, rows: 5, on: 'photographs of 2005 and 2016' } },
  w234939890: { y: 1964, look: 'buff', wall: 'a5897a' },
  w270470096: { glass: '5f86ab' },
  w41390676: { glass: '4a5a6b' },
  w42904130: { glass: '2e3338' },
  // low roofs at the feet of towers: the survey's height was the tower's edge over them (guidebook 4.43); the heights here are estimates
  w881692610: { air: [2000, 0], h: 8, lv: 1, look: 'glass', nm: 'Georgia-Pacific Tower, entrance hall', note: 'The low glass hall at the tower’s foot. Its height is an estimate.' },
  w1040543347: { air: [2000, 0], h: 12, lv: 2, note: 'A low roof with a skylight, on every county photograph since 2000. Its height is an estimate.' },
  w536725714: { air: [2000, 0], look: 'deck' },
  w26800371: { y: 1980, look: 'concrete', wall: 'f0eee6', fac: { bay: 6.9, ww: 0.79, sill: 0.25, head: 0.75, rows: 43, storey: 4.1, on: 'photographs of 2005 and 2016' }, note: 'The tower of the telephone company (Southern Bell, BellSouth, AT&T until 2020).' },
  // years a second source corrects (each checked against it, 23 December 2026): the tax year or
  // OpenStreetMap's was a guess, an addition's or the start of the works
  w270497379: { y: 1897, nm: 'Flatiron Building', src: 'Wikipedia: Flatiron Building (Atlanta)' },
  w270880894: { y: 1929, nm: 'Rhodes-Haverty Building', src: 'Wikipedia: Rhodes–Haverty Building', note: 'An office tower of 1929, a hotel since 1996.' },
  w28961767: { y: 1968, src: 'Wikipedia: Woodruff Arts Center' },
  w270880880: { y: 1929, nm: 'Southern Bell Building', src: 'Wikipedia: Southern Bell Telephone Company Building', note: 'Six storeys in 1929, fourteen since 1963. Drawn as it is today.' },
  w270470189: { y: 1910, src: 'Wikipedia: Imperial Hotel (Atlanta)' },
  w536737548: { y: 1970, src: 'Wikipedia: Colony Square' },
  w25312494: { y: 1999, src: 'Wikipedia: State Farm Arena' },
  w41439893: { y: 1976, src: 'Wikipedia: CNN Center', note: 'Opened in 1976 as the Omni complex, later CNN Center.' },
  // Alpha Sigma Phi's house: OpenStreetMap gives it Alpha Gamma Delta's letters and building number
  // (333) as well as its own name (checked 3 December 2026); labelled by its name here
  w42725972: { lv: 2, look: 'house', roof: 'hip', nm: 'ΑΣΦ' },
  // the "pencil building": its plan (a square with stepped corners that end at three heights),
  // its roof and its crown are the lidar survey's (data/pencil.js, guidebook 4.28); landmarks.js
  // draws the crown. (h here is only what stands if that file is not applied.)
  w39449840: { y: 1992, h: 239, lv: 55, roof: 'flat', look: 'granite', wall: '7d5548', crown: 'pencil', nm: 'Bank of America Plaza',
    note: 'Called the pencil building: 312 m to the tip of its spire, the tallest building in Georgia. Completed in 1992 as NationsBank Plaza in only 14 months, to designs by Kevin Roche John Dinkeloo and Associates: a dark tower set at 45 degrees to the street grid, its corners stepping back near the top, its occupied floors ending in a flat roof under an open pyramid of steel and a 27 m obelisk covered in gold leaf, lit orange at night. Its shape here is measured: the plan, the corner steps (169 and 212 m above the street), the roof (230 m), the eight-sided crown and the obelisk are those of the lidar survey of 2019.',
    src: 'Bank of America Plaza (Atlanta), Wikipedia' },
  // drawn as stands by landmarks.js (BALLPARKS): the outline is the grandstand of 2002
  r3156682: { y: 2002, h: 11, look: 'concrete', nm: 'Russ Chandler Stadium', hide: true, note: 'Georgia Tech’s baseball stadium, on Rose Bowl Field (1930). Rebuilt in brick in 2002 (the aluminium grandstand of 1985 before it); renovated with Champions Hall in 2020 and renamed Mac Nease Baseball Park at Russ Chandler Stadium.', src: 'Russ Chandler Stadium, Wikipedia' },
  r4578450: { y: 1939, lv: 2, look: 'brick', nm: 'Hinman Research Building', note: 'Built in 1939, paid for in part by the Works Progress Administration; designed by Paul M. Heffernan; enlarged in 1951.', src: 'Living New Deal; GT Campus Historic Preservation Plan, 2009',
    // today's outline joins three things: the laboratory (1939), the building north of it, and the
    // connector between them. The aerial photograph of 1 March 1949 shows the two buildings apart, a
    // yard with sheds between; the preservation plan and the Fact Books date the connector 1951 (51A)
    stages: { whole: 1951, note: 'Today’s building is three: the laboratory of 1939, the Calculator building of 1947 north of it, and the connector addition of 1951 that joined them (the preservation plan and the Fact Books, building 51A). The aerial photograph of 1 March 1949 shows the two buildings apart, with a yard between; until 1951 they are drawn so.',
      units: [
        { y: 1939, boxes: [[-51, -251, -13.05, -206]] },
        { y: 1947, nm: 'Calculator Building', full: 'Calculator (Georgia Tech Fact Books, building 51B)', boxes: [[-17.5, -275, 10.5, -261.05]],
          src: 'Georgia Tech Fact Books (building 51B, “Calculator”, 1947)',
          what: 'Built in 1947 for the network calculator, a working model of a power grid, paid for mostly by Georgia Power. Which building it was is read from the aerial photograph of 1 March 1949.',
          later: 'not gone: joined to the Hinman Research Building by the connector addition of 1951' },
      ] } },
  // the softball field's dugouts: gen_aerial.py read the third-base one on the photograph of 2000,
  // but the photographs of 2000-2008 show a car park on its ground; it is first on that of 2010.
  // Their roofs 2.1 m above the field in the lidar (returns the survey classed as vegetation, so
  // the lidar heights missed them and they stood 9 m tall) (guidebook 4.23.2)
  // 1280 West: first mapped in OpenStreetMap in 2017, but the tower and the pool on its podium's
  // roof are on the county's photograph of 2000 (gen_aerial.py did not read it) (guidebook 4.23.4)
  // (read off the county's photographs on 30 December 2026: [first on, last without])
  w951519945: { air: [2018, 2016], look: 'house', roof: 'hip', lv: 3, campus: true, note: 'Alpha Phi’s house on Techwood Drive, being built on the photograph of 2017.' },
  w837935643: { air: [2020, 2018] }, w974793133: { air: [2020, 2018] }, w974793134: { air: [2020, 2018] }, w1258405684: { air: [2020, 2018] }, w974793135: { air: [2020, 2018] },
  w1258398253: { hide: true, nm: 'Veterans Resource Center (court)', note: 'OpenStreetMap’s outline takes in the court behind; the building is drawn from the survey and a photograph (TRACED, vets07).' },
  w367735780: { air: [2005, 2000] }, w367735786: { air: [2005, 2000] }, w329957940: { air: [2012, 2005] }, w270006550: { air: [2000, 0] }, w269885911: { air: [2000, 0] }, w552509048: { air: [2007, 2005] }, 'ml-7f176724-3df5-0': { air: [2005, 2000] }, w367735715: { air: [2012, 2005] }, w367735716: { air: [2012, 2005] }, w367735717: { air: [2012, 2005] }, w367735719: { air: [2012, 2005] }, w693548998: { air: [2018, 2012] }, w42706775: { air: [2000, 0], lv: 3, look: 'brick', campus: true },
  w536719882: { air: [2000, 0] },
  // Big Bethel's car park, round the apartment tower: on every photograph from 2000 (so the survey of
  // 2018 measured it, 2.4 m; without that it stood as a block of 46 m) (guidebook 4.29.5)
  w841048591: { air: [2000, 0] },
  // Centennial Yards: car parks on every photograph to 2022; first in OpenStreetMap in 2026
  w1522475631: { noAir: true }, w1524352299: { noAir: true },
  // (nor these two on that of 2022: open ground on every photograph)
  w1479832686: { noAir: true }, w1340181521: { noAir: true },
  w269845620: { air: [2005, 2000], g: 2018, gt: 'between 2012 and 2018 (aerial photographs)' }, w269845621: { g: 2018, gt: 'between 2012 and 2018 (aerial photographs)' }, w269747972: { g: 2018, gt: 'between 2012 and 2018 (aerial photographs)' },
  w42726485: { h: 2.1, lv: 1, note: 'The first-base dugout of Mewborn Field. First on the county’s aerial photograph of 2010, with the field.' },
  w43332687: { air: [2010, 2008], h: 2.1, lv: 1, note: 'The third-base dugout of Mewborn Field. The county’s aerial photographs of 2000–2008 show a car park on its ground; it is first on that of 2010, with the field.' },
  // (levels and edges off the survey's returns, 30 December 2026: guidebook 4.34)
  w40811925: { lid: { z: [[[-4107, 1986, -3481, 1736, -3367, 2022, -3993, 2272], 394], [[-4019, 2017, -3629, 1861, -3558, 2037, -3949, 2193], 457]] } },
  w536717630: { lid: { z: [[[-1953, 1716, -1480, 1716, -1480, 2190, -1953, 2190], 1158], [[-1876, 1716, -1480, 2112, -1480, 2190, -1515, 2190, -1953, 1752, -1953, 1716], 1225]] } },
  r4578449: { lid: { z: [[[-563, -3239, 143, -3239, 143, -2475, -563, -2475], 0], [[-377, -2992, 55, -2992, 55, -2790, 82, -2790, 82, -2738, -127, -2738, -127, -2689, -165, -2689, -165, -2615, -130, -2615, -130, -2476, -420, -2476, -420, -2643, -498, -2643, -498, -2738, -300, -2738, -300, -2790, -377, -2790], 45]] }, y: 1955, lv: 2, look: 'buff', fac: { ww: 1, sill: 0.35, head: 0.72, top: 'flat', on: 'photographs of 1955 and 1956' }, nm: 'Rich Computer Center', note: 'The Rich Electronic Computer Center, dedicated in 1955 as a wing of the Hinman building; the first of its kind in the South.', src: 'Georgia Tech Archives; GTRI history' },
};
export const FOREVER = 99999;
// buildings with no confirmed year appear from today
export const TODAY = 2026;
// Home Park, north of Tenth Street between Hemphill Avenue and Atlantic Drive
const HOME_PARK = { x0: -1060, x1: -265, z0: -1360, z1: -990 };
const inRect = (R, x, z) => x > R.x0 && x < R.x1 && z > R.z0 && z < R.z1;

export function ringArea(r) { let a = 0; for (let i = 0, j = r.length - 1; i < r.length; j = i++) a += (r[j][0] + r[i][0]) * (r[j][1] - r[i][1]); return a / 2; }
export function inRing(r, x, z) {
  let c = false;
  for (let i = 0, j = r.length - 1; i < r.length; j = i++) {
    const zi = r[i][1], zj = r[j][1];
    if ((zi > z) !== (zj > z)) { const xi = r[i][0]; if (x < ((r[j][0] - xi) * (z - zi)) / (zj - zi) + xi) c = !c; }
  }
  return c;
}
export function inPolys(polys, x, z) {
  for (const p of polys) if (inRing(p[0], x, z) && !p.slice(1).some((h) => inRing(h, x, z))) return true;
  return false;
}
function centroid(r) {
  let x = 0, z = 0, A = 0;
  for (let i = 0, j = r.length - 1; i < r.length; j = i++) {
    const f = r[j][0] * r[i][1] - r[i][0] * r[j][1];
    x += (r[j][0] + r[i][0]) * f; z += (r[j][1] + r[i][1]) * f; A += f;
  }
  if (Math.abs(A) < 1e-6) return [r[0][0], r[0][1]];
  return [x / (3 * A), z / (3 * A)];
}
const rectRing = (cx, cz, w, d, rotDeg) => {
  const a = (rotDeg * Math.PI) / 180, c = Math.cos(a), s = Math.sin(a);
  return [[-w / 2, -d / 2], [w / 2, -d / 2], [w / 2, d / 2], [-w / 2, d / 2]].map(([u, v]) => [cx + u * c + v * s, cz - u * s + v * c]);
};
const circleRing = (cx, cz, r, n = 40) => Array.from({ length: n }, (_, i) => [cx + r * Math.cos((i / n) * Math.PI * 2), cz + r * Math.sin((i / n) * Math.PI * 2)]);

// facade style when the history table gives none
function guessLook(b, year, campus) {
  const t = b.type || 'yes', lv = b.levels ?? 0;
  if (/parking|garage|carport/.test(t)) return 'deck';
  if (/house|detached|semidetached|bungalow|cabin|terrace/.test(t)) return 'house';
  if (/shed|industrial|warehouse|service|hut|roof|kiosk|transportation|train_station|guardhouse|storage/.test(t)) return 'shed';
  if (!campus && lv && lv <= 2 && b.area < 260 && /residential|yes|apartments/.test(t)) return 'house';
  // (a tower of before the glass wall is masonry; the first glass towers here are of the 1960s)
  if (lv >= 10 || (b.h ?? 0) > 38) return year < 1920 ? 'oldbrick' : year < 1960 ? 'buff' : 'glass';
  if (year < 1920) return 'oldbrick';
  if (year < 1950) return 'brick';
  if (year < 1978) return campus ? 'buff' : 'concrete';
  if (year < 2000) return 'brick';
  return lv >= 6 ? 'glass' : 'modern';
}

const STOREY = { oldbrick: 4.3, brick: 3.8, buff: 3.8, concrete: 4.0, modern: 4.0, glass: 4.0, brickglass: 4.0, house: 3.1, deck: 3.0, shed: 4.5, granite: 4.35, gothic: 3.05, dorm: 3.0 };

// more: { survey (data/atlsurvey.json: the City of Atlanta's survey of historic buildings,
// id -> [year, name, address]), aerial (data/aerial.json: the first of Fulton County's aerial
// photographs, 2000-2022, that shows each building) }
// Shapes on the Sanborn sheets that the tracing took for buildings and the sheet's own lettering
// says are not (null: not drawn here), or that are only partly a building (a new outline).
// The athletic field on the sheet of 1911: "Open Seats" and the "Grand Stand" are drawn as stands
// by stadium.js; of sb137 only the dressing rooms were a building.
const SB_NOT_BUILDINGS = {
  sb136: null, sb141: null,
  // inside the Shop's own walls (a frame strip in the foundry, the edge of its core oven)
  sb55: null, sb8: null,
  // the hydrant, fire-alarm and pipe symbols at Williams Street and North Avenue
  sb746: null,
  sb137: { ring: [[106.5, 70.5], [110.5, 70.5], [110.5, 72], [119, 72], [119, 92], [111, 92], [111, 80.5], [106.5, 80.5]] },
};

// a name as the map data has it, tidied for reading: an apostrophe typed as a double quote (President"s Cottage)
const tidy = (n) => (n ? n.replace(/(\w)"s\b/g, '$1’s') : n);

export function buildCatalog(osm, terrain, topo = null, more = {}) {
  const S = osm.scale;
  const survey = more.survey || {};
  // Fulton County's structures map (tools/gen_structures.py): the year its tax records give a building
  // (`b`), its storeys where the survey's height over a house is the trees' (`storeys`), and the
  // outlines whose building replaced the one the city's survey dated (`replaced`)
  const TAX = more.structures?.b || {}, TAXST = more.structures?.storeys || {}, REPLACED = new Set(more.structures?.replaced || []);
  const CITY = new Set(more.structures?.p || []);     // (years from the city's parcel map, 4.29.5)
  const aerial = { ...(more.aerial?.seen || {}) };
  // photographs read by eye by two readers (data/airread.json, tools/gen_airread.py, guidebook 4.29.7):
  // the first of the county's that shows a building where the automatic reading fails, those that
  // stood on 1 March 1949, and those that no longer stand
  // (and the readings of the county's flights in flights.json, guidebook 4.42)
  const FL = more.flights || {}, AR = more.airread || {}, READ = { ...AR, first: { ...AR.first, ...FL.first }, gone: { ...AR.gone, ...FL.gone }, none: [...(AR.none || []), ...(FL.none || [])] }, S49 = new Set(READ.s49 || []);
  for (const [i, f] of Object.entries(READ.first)) if (READ.gone[i]?.[1] <= f[0]) delete READ.gone[i];   // (what ended before it was first seen was another building)
  const traced = more.aerial?.extra || [];
  for (const e of traced) aerial[e.id] = e.seen;
  // the 2019 lidar survey: each building's measured roof heights, roof levels and pitched roofs
  const LID = more.lidar?.b || {};
  const LID_YEAR = more.lidar?.year || 2019;
  // pitched roofs over plans that are not plain rectangles, fitted to the same survey where a
  // photograph or the survey itself shows the pitch (data/pitched.json, tools/gen_roofs.py)
  const PIT = { ...(more.pitched?.b || {}), ...HAND_ROOF };      // (HAND_ROOF: a roof written out from the same survey's returns)
  // roof colours on the county's 2022 aerial photograph
  const ROOFC = more.roofs?.c || {};
  // years from Wikipedia articles about the buildings (completed or opened)
  const WIKI = more.wiki || {};
  // a roof colour sampled darker than the blackest roofing in daylight (some 4% of the light) is a shadow's, or the photograph's own contrast
  const sunlit = (c) => (Math.max(...c) < 0.24 ? [0.24, 0.24, 0.24] : c);
  const hex = (h) => [parseInt(h.slice(0, 2), 16) / 255, parseInt(h.slice(2, 4), 16) / 255, parseInt(h.slice(4, 6), 16) / 255];
  const mapSeen = topo?.seen || {};
  const mapLost = topo?.lost || [];
  // the Sanborn fire-insurance maps of 1899 and 1911 (tools/gen_sanborn.py): buildings of today
  // they draw (standing by then) and the buildings since demolished
  const SB = more.sanborn || {}, SBSEEN = SB.seen || {};
  // the Atlas of Atlanta of 1928 (tools/gen_atlas28.py, guidebook 4.38): every building of that year in its own outline. `seen`: records of today it draws;
  // `sb`: the Sanborn houses, moved onto its place, or 0 where it has none; `new`: the houses nothing else recorded
  const A28 = more.atlas28 || {}, A28SEEN = new Set(A28.seen || []), A28SB = A28.sb || {}, in28 = (x, z) => (A28.cover || []).some(([a, b, c, d]) => x > a && x < c && z > b && z < d);
  const EDS = topo?.editions || [];
  const conv = (polys) => polys.map((p) => p.map((r) => r.map(([x, z]) => [x / S, z / S])));
  const out = [];

  // parts belong to the building whose outline holds their centre
  // the inventory (tools/gen_inventory.py): outlines with no building under them dropped,
  // official names, and buildings the 2019 lidar shows standing
  const INV = more.inventory || {};
  // (the Congress Center is in OpenStreetMap twice, one outline on the other: the relation stays;
  // so are two pieces of Saint Luke's Church, inside its outline)
  const DROP = new Set([...(INV.drop || []), ...READ.none, 'w1163746274', 'w1456370767', 'w1456370773', 'w43331469', 'ml-22fd074e-dd63-0']), LIDAR19 = new Set(INV.lidar2019 || []), OFFICIAL = INV.names || {};
  // (an outline the survey shows displaced is moved as a whole, and the card says so: OUTLINE_MOVE)
  // (Buildings E, F and G of Tenth and Home carry the Graduate Living Center's number in the map data, and with it had its name and its year, 1992: the county's photograph of 2000 has none of them)
  const NUM = { w42796148: '180', w42795946: '180', w42795190: '180' };
  const blds = osm.buildings.filter((b) => !DROP.has(b.id)).map((b0) => {
    const b = NUM[b0.id] ? { ...b0, num: NUM[b0.id] } : b0;
    const M = OUTLINE_MOVE[b.id], polys = conv(b.polys);
    return M?.ring ? { ...b, outlineOn: M.on, polys: [[M.ring]] } : M ? { ...b, outlineOn: M.on, polys: polys.map((q) => q.map((r) => r.map(([x, z]) => [x + M.by[0], z + M.by[1]]))) } : { ...b, polys };
  });
  for (const b of blds) {
    const o = b.polys[0][0];
    b.area = b.polys.reduce((s, p) => s + Math.abs(ringArea(p[0])), 0);
    [b.cx, b.cz] = centroid(o);
    let x0 = Infinity, x1 = -Infinity, z0 = Infinity, z1 = -Infinity;
    for (const [x, z] of o) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); z0 = Math.min(z0, z); z1 = Math.max(z1, z); }
    b.bb = [x0, x1, z0, z1];
    b.partsOf = [];
  }
  // (by squares of 100 m, each square's buildings in their order)
  const near = new Map(), sq = (v) => Math.floor(v / 100) + 5000;
  for (const b of blds) for (let i = sq(b.bb[0]); i <= sq(b.bb[1]); i++) for (let j = sq(b.bb[2]); j <= sq(b.bb[3]); j++) { const k = i * 10000 + j, l = near.get(k); if (l) l.push(b); else near.set(k, [b]); }
  const loose = [];
  for (const p of osm.parts) {
    if (DROP.has(p.id)) continue;
    const polys = conv(p.polys);
    const [cx, cz] = centroid(polys[0][0]);
    const host = (near.get(sq(cx) * 10000 + sq(cz)) || []).filter((b) => cx > b.bb[0] && cx < b.bb[1] && cz > b.bb[2] && cz < b.bb[3] && inPolys(b.polys, cx, cz))
      .sort((a, c) => a.area - c.area)[0];
    const q = { ...p, polys, cx, cz, area: Math.abs(ringArea(polys[0][0])) };
    if (host) host.partsOf.push(q); else loose.push(q);
  }

  const histOf0 = (b) => {
    // a tower a source describes: its source dates it only when it gives the year (an entry by id adds to it: the Westin's glass once hid its year)
    if (TOWERS[b.id]) { const T = TOWERS[b.id]; return { ...T, src: T.y ? T.src : undefined, about: T.src, ...BY_ID[b.id] }; }
    if (BY_ID[b.id]) return BY_ID[b.id];
    if (b.name && BY_NAME[b.name]) return BY_NAME[b.name];
    if (b.num && BY_NUM[b.num]) return BY_NUM[b.num];
    return null;
  };
  // the campus preservation plan's completion date and architect, by building number, over
  // the history table's (it is Georgia Tech's own record of its buildings)
  // the Georgia Tech Fact Books (tools/gen_factbook.py): the year of a building that has none from
  // the history table or the plan, by its number (the Office of Capital Planning's own list)
  const FB = more.factbook?.b || {};
  const FBE = more.factbook?.editions || [];
  const FB_SRC = `Georgia Tech Fact Books${FBE.length ? ` (${FBE[0]}–${FBE[FBE.length - 1]})` : ''}: the Institute’s list of its buildings`;
  const fbOf = (num) => FB[(String(num).split(/[;,]/)[0].trim().replace(/^0+(?=.)/, '')).toUpperCase()];
  const histOf = (b) => {
    // (the plan's year gives way where the history table says so (`overPlan`): a map of the time
    // proves the plan's table wrong, and the entry names its sources)
    const H = histOf0(b), P = b.num && !BY_ID[b.id] && !H?.overPlan ? PLAN[b.num] : null;
    if (!P) {
      const F = b.num && !H?.y && !BY_ID[b.id] ? fbOf(b.num) : null;
      return F ? { ...(H || {}), y: F[0], yt: '', src: FB_SRC } : H;
    }
    return { ...(H || {}), y: P.y, yt: '', src: PLAN_SRC, arch: H?.arch || P.arch, nm: H?.nm || P.nm };
  };

  // the ground along the walls (every 3 m): a building on a slope stands at the top of it,
  // buried at most 0.6 m, and its walls go down to the lowest ground, where the lower floors
  // come out of the hill (as campus buildings on Atlanta's slopes do), never sunk into it
  // (a building gone before a platform was cut stood on the hillside as it was)
  const groundOf = (polys, year = Infinity) => {
    let lo = Infinity, hi = -Infinity;
    for (const p of polys) {
      const r = p[0];
      for (let i = 0; i < r.length; i++) {
        const [ax, az] = r[i], [bx, bz] = r[(i + 1) % r.length];
        const n = Math.max(1, Math.ceil(Math.hypot(bx - ax, bz - az) / 3));
        for (let k = 0; k < n; k++) {
          const h = terrain.heightAt(ax + ((bx - ax) * k) / n, az + ((bz - az) * k) / n, false, year);
          lo = Math.min(lo, h); hi = Math.max(hi, h);
        }
      }
    }
    return { base: Math.max(lo, hi - 0.6), low: lo };
  };

  const push = (b, H, polys, extra = {}) => {
    const campus = !!(b.num || H?.campus || extra.campus);
    // a year only from a source: the history table or the map data; otherwise undated
    const WK = !H?.y && !b.year ? WIKI[b.id] : null;
    const SV = !H?.y && !b.year && !WK && !REPLACED.has(b.id) ? survey[b.id] : null;
    // (the city's atlas draws the building in 1928: the county's later year is a round one, or a rebuilding's)
    const by28 = A28SEEN.has(b.id) && !(H?.y <= 1928);
    const TX = !H?.y && !H?.noAir && !b.year && !WK && !SV && !H?.by && !by28 ? TAX[b.id] : null;
    const year = by28 ? null : H?.y ?? b.year ?? WK?.[0] ?? SV?.[0] ?? TX ?? null;
    const undated = year === null;
    // no recorded date: shown from the first map that draws it, the USGS maps of 1954–1983 or
    // OpenStreetMap (it stood by then), else only today
    let seenBy = undated && b.seen && b.seen < TODAY ? b.seen : null;
    // how we know: OpenStreetMap ('osm'; 'gt' for Georgia Tech's own building data, imported in
    // 2009), a record that it stood by a year ('record', H.by), the USGS maps ('usgs')
    let seenHow = seenBy ? (b.num && seenBy === 2009 ? 'gt' : 'osm') : '';
    if (undated && H?.by && (!seenBy || H.by < seenBy)) { seenBy = H.by; seenHow = 'record'; }
    // [first photograph showing it, the one before it]; `air` on the history entry corrects a
    // reading of gen_aerial.py that the photographs, looked at, do not bear out
    // (a mapping's year before a photograph of the empty ground was another building's)
    if (undated && seenHow === 'osm' && READ.first?.[b.id]?.[1] >= seenBy) { seenBy = null; seenHow = ''; }
    if (undated && H?.air?.[1] >= seenBy) { seenBy = null; seenHow = ''; }     // (the map's number and lot are older than the building: ΑΕΠ, rebuilt in 2018)
    const AY = undated ? (H?.air || READ.first?.[b.id] || (H?.noAir ? null : aerial[b.id])) : null;
    if (AY && (!seenBy || AY[0] < seenBy)) { seenBy = AY[0]; seenHow = 'aerial'; }
    if (undated && S49.has(b.id) && (!seenBy || seenBy > 1949)) { seenBy = 1949; seenHow = 'air49'; }
    const sbBy = undated ? SBSEEN[b.id] : null;     // on a Sanborn map (1899, 1911)
    if (sbBy && (!seenBy || sbBy < seenBy)) { seenBy = sbBy; seenHow = 'sanborn'; }
    // [first edition showing it, last edition clearly without it]; `noMap` on the history entry sets
    // the USGS maps aside where the shape they draw on the ground is not this building (Sigma Chi,
    // 324: every edition draws a narrow block inside today's wider outline, the campus map of 1972
    // another house, and today's house is on the county's photograph of 2000)
    const ms = undated && !H?.noMap && !by28 ? mapSeen[b.id] : null;
    const mapBy = ms && (!seenBy || ms[0] < seenBy) ? ms[0] : null;
    if (mapBy) { seenBy = mapBy; seenHow = 'usgs'; }
    if (undated && LIDAR19.has(b.id) && (!seenBy || seenBy > 2019)) { seenBy = 2019; seenHow = 'lidar'; }
    if (by28 && (!seenBy || seenBy > 1928)) { seenBy = 1928; seenHow = 'atlas28'; }
    const built = undated ? (seenBy || TODAY) : year;
    const approx = false;
    // (an outbuilding, a tank, a kiosk: too small for the survey to measure under trees. The ones it does measure stand one floor high, 3 m in the middle under 45 m²; guidebook 4.37)
    const small = !H?.lv && !H?.h && !b.levels && !b.h && b.area < (b.hl ? 45 : 60) && !(b.hl <= 6.5) && !/tower/i.test(b.name || ''), tiny = small && b.area < 45;
    const look = H?.look || (tiny && !b.name && b.area < 30 && 'shed') || guessLook(b, undated ? (mapBy ? mapBy - 10 : campus ? 1990 : 2000) : built, campus);
    // Georgia Tech's newer buildings are red brick with large windows, not glass boxes
    const look2 = campus && look === 'brick' && !undated && built >= 1985 ? 'brickglass' : look;
    // b.hl: the top of the roof measured by USGS lidar, where OSM gives no height or levels
    const SY = !small && !H?.lv && !b.levels && !b.h ? TAXST[b.id] : 0;    // (the county's storeys, not the trees' height)
    const lv = H?.lv ?? b.levels ?? (small ? 1 : SY ? SY : b.h ? Math.max(1, Math.round(b.h / 3.5)) : b.hl ? Math.max(1, Math.round((b.hl - (look === 'house' ? 2.5 : 0.8)) / (STOREY[look] || 3.6))) : campus ? 3 : look === 'house' ? 2 : 2);
    const storey = H?.storey ?? (STOREY[look] || 3.6);
    const roofTag = b.roof;
    let roof = H?.roof || (roofTag && /gabled|hipped|pyramidal|half-hipped|gambrel|mansard/.test(roofTag) ? (roofTag === 'gabled' ? 'gable' : 'hip') : null);
    if (!roof && look === 'house') roof = (b.cx * 7 + b.cz * 13) % 2 > 1 ? 'gable' : 'hip';
    const pitchedRoof = roof && roof !== 'flat';
    const h = H?.h ?? b.h ?? (tiny ? 2.7 : b.hl && !small && !H?.lv && !SY ? Math.max(2.8, b.hl - (pitchedRoof ? (look === 'house' ? 2.5 : 3.2) : 0.8)) : lv * storey + (look === 'deck' ? 0.8 : 1.2));
    // Home Park's houses: the neighbourhood was built up from 1901 for Atlantic Steel's workers
    // (houses of the 1910s–20s); single houses there have no recorded dates of their own
    let nbhd = '';
    if (!campus && undated && look === 'house' && inRect(HOME_PARK, b.cx, b.cz) && !in28(b.cx, b.cz)) { nbhd = 'homepark'; }
    out.push({
      id: b.id, outlineOn: b.outlineOn, name: H?.nm || b.short || tidy(b.name) || SV?.[1] || OFFICIAL[b.id] || '', fullName: tidy(b.name) || SV?.[1] || OFFICIAL[b.id] || '', was: H?.was || null, address: SV?.[2] || '', num: b.num || '', campus,
      built: nbhd ? 1925 : built, gone: H?.g ?? READ.gone?.[b.id]?.[1] ?? FOREVER, ...(READ.gone?.[b.id] && !H?.g ? { goneText: `between ${READ.gone[b.id][0]} and ${READ.gone[b.id][1]} (aerial photographs)` } : H?.gt ? { goneText: H.gt } : null), approx, undated, tax: !!TX, seenBy: nbhd ? 1925 : seenBy, nbhd, yt: H?.yt || '',
      seenOwn: nbhd ? seenBy || TODAY : 0,       // (the house's own first evidence: the switch "only what a source shows" goes by it)
      mapBy: nbhd ? null : mapBy, mapAfter: mapBy && !nbhd ? ms[1] : 0, seenHow: nbhd ? '' : seenHow,
      airAfter: seenHow === 'aerial' ? AY[1] : 0,
      src: (seenHow === 'atlas28' ? 'Atlas of Atlanta, 1928 (Emory University)' : seenHow === 'air49' ? 'Aerial survey of Atlanta, 1 March 1949 (Georgia State University Library)' : seenHow === 'sanborn' && !H?.y ? `Sanborn fire-insurance map of ${seenBy} (Library of Congress)` : mapBy && !H?.y ? 'USGS topographic maps' : H?.src) || (H?.y && WIKI[b.id]?.[0] === H.y ? `Wikipedia: ${WIKI[b.id][1]}` : '')
        || (H?.y && campus ? 'Georgia Tech’s histories (the National Register nomination of 1978, the preservation plans, the Archives, Georgia Tech News)' : '') || (WK ? `Wikipedia: ${WK[1]}` : SV ? 'City of Atlanta survey of historic buildings (2005–2006)' : TX ? (CITY.has(b.id) ? CITY_SRC : TAX_SRC) : b.year && !H?.y ? 'OpenStreetMap (start date)' : nbhd ? '' : seenHow === 'aerial' ? 'Fulton County aerial photographs' : seenHow === 'lidar' ? 'USGS lidar survey (2019)' : seenHow === 'gt' ? 'Georgia Tech’s building data (in OpenStreetMap, 2009)' : seenBy ? 'first mapped in OpenStreetMap' : ''), polys, minH: b.minH ?? (b.minLevel ? b.minLevel * storey : 0), h,
      levels: lv, storey, look: look2, roof: roof || 'flat', note: H?.note || '', arch: H?.arch || '', from: 'osm', type: b.type, crown: H?.crown || '',
      cx: b.cx, cz: b.cz, area: b.area, base: 0, ...extra,
      // measured by lidar, unless the history table gives this building's height or shape itself
      // (nor where its height over the county's storeys shows it measured the trees)
      // (nor the halls fitted block by block: data/halls.js, below)
      // (levels read again off the returns themselves, tools/gen_levels.py, `v`, are better than the table's guess)
      lid: H?.lid ? H.lid : LID[b.id] && !SY && (LID[b.id].v || (!H?.h && (!H?.roof || H.roof === 'green'))) && !PIT[b.id] && !HALLS[b.id] ? LID[b.id] : null,
      // a roof fitted to the survey takes the place of the survey's flat levels; the table's own
      // height or roof still wins (a building altered since, a roof the survey cannot trace)
      // (a house's `hip` in the table is only a style, and the measured roof is the better one)
      pit: PIT[b.id] && !H?.h && (!H?.roof || H.look === 'house' || PIT[b.id].u.some((u) => u.p)) && !HALLS[b.id] ? PIT[b.id] : null,
      // (a colour the table gives, where the latest photograph has the roof in shadow, wins)
      roofC: H?.roofC ? hex(H.roofC) : ROOFC[b.id] && !H?.crown ? sunlit(hex(ROOFC[b.id])) : null,
      pyr: H?.pyr || null, wallC: H?.wall ? hex(H.wall) : null, glassC: H?.glass ? hex(H.glass) : null, domeC: H?.domeC ? hex(H.domeC) : null, about: H?.about || '', fac: H?.fac || null,
      stages: H?.stages || null, raised: H?.raised || null,
    });
    return out[out.length - 1];
  };

  for (const b of blds) {
    // the stadium's stands are drawn by landmarks.js, stand by stand
    if (b.type === 'grandstand' && b.cx > 60 && b.cx < 280 && b.cz > -140 && b.cz < 140) continue;
    const H = histOf(b);
    // where lidar measured the building, its measured roofs are drawn rather than the parts
    // mapped by hand (often storeys only, or one height for a whole tower), unless a source
    // keeps the parts (a dome lidar cannot trace)
    // (the same test as for `lid` below: a building whose height or roof the table gives keeps its parts)
    if (b.partsOf.length && (LID[b.id] || PIT[b.id]) && (LID[b.id]?.v || (!H?.h && !H?.roof)) && !H?.parts) b.partsOf = [];
    if (b.partsOf.length && !H?.hide) {
      // draw the parts, with the building's dates; the outline is hidden by them
      const rec = push(b, H, b.polys, { hidden: true });
      // its parts give its shape: no lidar roofs on top of them (an outline the parts leave
      // mostly bare keeps a roof fitted to the survey round them, below)
      const pit = rec.pit;
      rec.lid = null; rec.pit = null;
      for (const p of b.partsOf) {
        if (p.part === 'dome') { rec.domePart = { cx: p.cx, cz: p.cz, r: Math.sqrt(p.area / Math.PI) }; continue; }
        const lv = p.levels ?? (p.h ? Math.round(p.h / 3.6) : rec.levels);
        const ph = p.h ?? (p.levels !== undefined ? Math.max(0.6, p.levels * rec.storey + (p.levels ? 1 : 0)) : rec.h);
        const isTower = p.part === 'tower';
        // a tower measured on the survey and the photographs (history.js `tower`): its shaft, the
        // height of its walls, its spire and the spire's colour, in place of the mapped part's
        const T = isTower ? H?.tower : null, ring = T?.ring;
        out.push({ ...rec, id: p.id, partOf: rec.id, hidden: false, lid: null, polys: ring ? [[ring]] : p.polys, h: T?.h ?? ph, minH: p.minH ?? (p.minLevel ? p.minLevel * rec.storey : 0),
          levels: T?.lv ?? lv, roof: isTower ? 'pyramid' : (p.roof === 'gabled' ? 'gable' : p.roof === 'dome' ? 'dome' : p.roof && /hipped|pyramidal/.test(p.roof) ? 'hip' : 'flat'),
          rise: T?.rise, roofC: T?.roofC ? hex(T.roofC) : rec.roofC,
          cx: ring ? centroid(ring)[0] : p.cx, cz: ring ? centroid(ring)[1] : p.cz, area: ring ? Math.abs(ringArea(ring)) : p.area, tower: !!T });
        if (T) { rec.towerWalls = T.h; rec.towerTop = T.h + T.rise; }
      }
      // parts that leave the outline mostly bare: draw the outline too, with its fitted roof
      const cover = b.partsOf.filter((p) => p.part !== 'dome').reduce((s, p) => s + p.area, 0);
      if (cover < b.area * 0.6) { rec.hidden = false; rec.pit = pit; }
    } else push(b, H, b.polys, H?.hide ? { hidden: true } : {});
  }
  for (const p of loose) {
    if (p.part === 'roof' || p.part === 'stairs') continue;
    push({ ...p, type: p.type || 'yes' }, null, p.polys);
  }
  // buildings OpenStreetMap lacks: outlines Microsoft's model traced from aerial imagery (via
  // Overture Maps) that stand plainly on Fulton County's photographs
  for (const e of traced) {
    if (DROP.has(e.id)) continue;            // (the inventory: no building under it in the 2019 lidar)
    const ring = (BY_ID[e.id]?.ring || e.ring).map(([x, z]) => [x, z]);
    const [cx, cz] = centroid(ring);
    push({ id: e.id, type: 'yes', h: e.h && e.h > 2.5 ? e.h : undefined, cx, cz, area: Math.abs(ringArea(ring)) },
      { note: 'Not in OpenStreetMap: its outline was traced from aerial imagery by Microsoft’s building model (published by Overture Maps), and it stands on Fulton County’s aerial photographs.', ...BY_ID[e.id] }, [[ring]]);
  }

  // buildings demolished since about 2000: outlines Microsoft's model traced that stand on the
  // county's photographs for a run of years and then no longer
  for (const g of [...(more.aerial?.gone || []), ...(READ.lost || [])]) {
    const ring = g.ring.map(([x, z]) => [x, z]);
    const [cx, cz] = centroid(ring);
    const lv = g.h && g.h > 2.5 ? Math.max(1, Math.round(g.h / 3.8)) : 2;
    out.push({
      id: 'air-' + g.id, name: 'Building', fullName: '', num: '', campus: false, built: g.first, gone: g.goneBy, approx: false, undated: true,
      seenBy: g.first, seenHow: 'aerial', airAfter: g.before || 0, goneText: `between ${g.last} and ${g.goneBy} (aerial photographs)`, yt: '',
      src: 'Fulton County aerial photographs', polys: [[ring]], minH: 0, h: g.h && g.h > 2.5 ? g.h : lv * 3.8 + 1.2, levels: lv, storey: 3.8,
      look: 'brick', roof: 'flat', note: '', outlineOn: g.osm ? 'OpenStreetMap, which marks it demolished' : 'Microsoft’s building model (Overture Maps)',
      arch: '', from: 'aerial', lost: true, maplost: true, cx, cz, area: Math.abs(ringArea(ring)), base: 0,
    });
  }

  // the lost buildings: the outline from the USGS maps where they show it
  const usedMap = new Set();
  for (const L of LOST) {
    let ring;
    const M = L.map && mapLost.find((m) => m.kind === L.map);
    const F = !M && L.fp && out.find((r) => r.id === L.fp);
    if (L.ring) {
      // an outline traced from a photograph or a map of its years (the note says which); the
      // USGS maps' shape of the same building is not drawn a second time
      ring = L.ring.map(([x, z]) => [x, z]);
      if (ringArea(ring) < 0) ring.reverse();
      L.at = centroid(ring);
      if (M) usedMap.add(M.id);
    } else if (F) {
      ring = F.polys[0][0].map(([x, z]) => [x, z]);
      L.at = centroid(ring);
    } else if (M) {
      ring = M.ring.map(([x, z]) => [x, z]);
      usedMap.add(M.id);
      L.at = centroid(ring);
    } else if (L.round) {
      // the dome it was rebuilt round, if the map has it (the nearest dome, not any dome)
      const m = out.find((r) => r.domePart && Math.hypot(r.domePart.cx - L.at[0], r.domePart.cz - L.at[1]) < 150);
      const [cx, cz] = m ? [m.domePart.cx, m.domePart.cz] : L.at;
      ring = circleRing(cx, cz, L.round, 48);
      L.at = [cx, cz];
    } else ring = rectRing(L.at[0], L.at[1], L.w, L.d, L.rot || 0);
    const look = L.look;
    const storey = STOREY[look] || 3.8;
    const lv = L.lv ?? Math.max(1, Math.round((L.h || 8) / storey));
    const rec = {
      id: 'lost-' + L.id, name: L.nm, fullName: L.nm, num: '', campus: true, built: L.y, gone: L.g, goneText: L.gt || '', approx: false, yt: L.yt || '', polys: [[ring]], minH: 0,
      h: L.h ?? lv * storey + 1.2, levels: lv, storey, look, roof: M && !L.ring && M.ring.length > 4 ? 'flat' : L.roof || 'flat', note: L.note + (M && !L.ring ? ' (Its outline is from the USGS topographic maps.)' : ''), arch: '', from: 'lost', lost: true, ...(L.src && { src: L.src }),
      cx: L.at[0], cz: L.at[1], area: Math.abs(ringArea(ring)), base: 0, spire: L.spire || false, dome: !!L.dome, domeRise: L.domeRise || 0, wallC: L.wall ? hex(L.wall) : null, roofC: L.roofC ? hex(L.roofC) : null, domeC: L.domeC ? hex(L.domeC) : null, fac: L.fac || null, ...(L.plant && { plant: L.plant }), ...(L.bare && { bare: true }),
    };
    out.push(rec);
    // wings a later map adds to it: parts of the same building, each from the year of the map
    // that first draws it (`wing`: drawn on the plan too, with its own years)
    (L.parts || []).forEach((p, k) => {
      const pr = p.ring.map(([x, z]) => [x, z]);
      if (ringArea(pr) < 0) pr.reverse();
      const [cx, cz] = centroid(pr), plv = p.lv ?? lv;
      out.push({ ...rec, id: rec.id + '~' + (k + 1), partOf: rec.id, wing: true, built: p.y ?? rec.built, polys: [[pr]], h: p.h ?? plv * storey + 1.2, levels: plv,
        roof: p.roof || rec.roof, cx, cz, area: Math.abs(ringArea(pr)), spire: false, dome: false, domeRise: 0 });
    });
  }

  // buildings traced on a registered picture that nothing else records (TRACED): shown from the
  // picture's year, in the traced outline; where the USGS maps draw the same building, their
  // editions say until when
  for (const T0 of TRACED) {
    const T = A28SEEN.has('seen-' + T0.id) && !T0.built ? { ...T0, y: Math.min(T0.y, 1928), src: 'Atlas of Atlanta, 1928 (Emory University); ' + T0.src } : T0;
    const ring = T.ring.map(([x, z]) => [x, z]);
    if (ringArea(ring) < 0) ring.reverse();
    const [cx, cz] = centroid(ring);
    const M = T.map && mapLost.find((m) => m.id === T.map);
    if (M) usedMap.add(M.id);
    let gone = T.g, goneText = T.gt || '';
    if (M && !gone) {
      const eds = M.editions, last = eds[eds.length - 1], next = EDS[EDS.indexOf(last) + 1];
      const offMap = M.goneBy || next || 0, cleared = M.cleared ? M.cleared[2] - 1 : 0;
      gone = offMap && cleared ? Math.min(offMap, cleared) : offMap || cleared || last + 1;
      goneText = offMap && (!cleared || offMap <= cleared) ? `by ${offMap} (not on that map)` : cleared ? `before ${M.cleared[2]}` : `not recorded (on the maps until ${last})`;
    }
    const look = T.look || 'brick', storey = T.storey || STOREY[look] || 3.8, lv = T.lv ?? 2;
    // (`built`: a year a source gives for it; then only its outline is from the picture)
    const rec = {
      id: 'seen-' + T.id, name: T.nm || (T.house ? 'House' : 'Building'), fullName: T.full || T.nm || '', num: T.num || '', campus: !T.house && !/^h49-/.test(T.id), built: T.built ?? T.y, gone: gone ?? FOREVER, approx: false, undated: !T.built,
      seenBy: T.built ? null : T.y, seenHow: T.built ? '' : 'record', goneText, yt: '', src: T.src, polys: [[ring]], minH: T.minH || 0,
      h: T.h ?? lv * storey + 1.2, levels: lv, storey, look, roof: T.roof || 'flat', note: T.note, arch: '', from: 'traced', lost: gone != null, maplost: !T.nm,
      cx, cz, area: Math.abs(ringArea(ring)), base: 0, hidden: !!T.hide, fac: T.fac || null, ridge: T.ridge || '', domeRise: T.domeRise || 0, wallC: T.wall ? hex(T.wall) : null, domeC: T.domeC ? hex(T.domeC) : null,
    };
    if (T.over) { rec.roof = 'hip'; rec.rise = Math.max(0.1, Math.max(...T.over.top) - rec.h); rec.skel = { over: T.over, e: rec.h, eave: [], f: [], g: [] }; }
    if (T.of) { rec.partOf = T.of; rec.wing = true; }
    if (T.blank) rec.blank = true;
    if (T.front) rec.frontOf = T.front;      // (a wing with a front of its own in facades.js)
    if (T.skel) { rec.skel = T.skel; rec.rise = T.rise; }
    out.push(rec);
    (T.parts || []).forEach((p, k) => {
      const pr = p.ring.map(([x, z]) => [x, z]);
      if (ringArea(pr) < 0) pr.reverse();
      const [px, pz] = centroid(pr), plv = p.lv ?? lv;
      out.push({ ...rec, id: rec.id + '~' + (k + 1), partOf: rec.id, wing: true, built: p.y ?? rec.built, gone: p.g ?? rec.gone, goneText: p.gt || rec.goneText, polys: [[pr]], minH: p.minH || 0,
        h: p.h ?? plv * storey + 1.2, levels: plv, roof: p.roof || rec.roof, ...(p.skel ? { skel: p.skel, rise: p.rise } : null), cx: px, cz: pz, area: Math.abs(ringArea(pr)) });
    });
  }

  // houses on the campus map of 1972 that stand no longer (LOST72): shown from 1972, when they
  // stood (or the earlier year a record gives, `by`), until the year they were gone by
  for (const L of LOST72) {
    const ring = L.ring.map(([x, z]) => [x, z]);
    if (ringArea(ring) < 0) ring.reverse();      // wound as OpenStreetMap's outlines (the eaves go outward)
    const [cx, cz] = centroid(ring);
    out.push({
      id: 'map72-' + L.id, name: L.nm || 'House', fullName: L.full || '', num: '', campus: false, built: L.by || 1972, gone: L.g, approx: false, undated: true,
      seenBy: L.by || 1972, seenHow: 'record', goneText: L.gt, yt: '',
      src: L.src || 'Georgia Tech campus map of 1972 (Georgia Tech Archives, Campus Map Collection VAC355); Fulton County aerial photograph of 2000',
      // (a courtyard is a hole in the outline, wound the other way)
      polys: [L.hole ? [ring, ringArea(L.hole) > 0 ? L.hole.slice().reverse() : L.hole] : [ring]], minH: 0,
      // (`look`: where a photograph of the house shows its walls, as the photograph of Sigma Chi's of 1953)
      h: 2 * STOREY.house + 1.2, levels: 2, storey: STOREY.house, look: L.look || 'house', roof: L.roof || 'hip', note: L.note,
      arch: '', from: 'map72', lost: true, maplost: true, cx, cz, area: Math.abs(ringArea(ring)), base: 0,
    });
  }

  // buildings the USGS maps draw that stand no longer, their names not recorded here: shown from
  // the first map that draws them until the first that leaves them off, or until a later
  // building rose on their ground; the revised maps (1968–1983) did not always take demolished
  // buildings off, so one still on the 1983 map is shown until then
  const campusRecs = out.filter((r) => r.campus && !r.lost);
  for (const M of mapLost) {
    if (usedMap.has(M.id) || (M.kind && M.kind !== 'church')) continue;
    // what a second look at the pictures found (history.js MAP_AUDIT): another record draws the
    // same building (`drop`), the outline without what is not the building (`ring`), the county's
    // photographs that show it standing and gone (`seen`, `gone`), a part that stood longer (`split`),
    // what it was part of (`what`)
    const A = MAP_AUDIT[M.id] || {};
    if (A.drop) continue;
    const eds = M.editions, last = eds[eds.length - 1], sbFirst = SBSEEN['map-' + M.id], first = sbFirst && sbFirst < eds[0] ? sbFirst : eds[0];
    const next = EDS[EDS.indexOf(last) + 1];
    // gone: by the next map that leaves it off; else before the building that rose on its
    // ground; else (still on the last map) after the last map
    const offMap = M.goneBy || next || 0;
    const cleared = M.cleared ? M.cleared[2] - 1 : 0;
    const church = M.kind === 'church';
    const list = eds.length > 2 ? `maps of ${eds[0]}–${last}` : eds.length === 2 ? `maps of ${eds.join(' and ')}` : `map of ${eds[0]}`;
    for (const P of [{ ...A, id: '' }, ...(A.split || [])]) {
      // (a photograph's end comes before the maps' and before a later building's: it is evidence
      // of the building itself)
      const gone = P.gone || (offMap && cleared ? Math.min(offMap, cleared) : offMap || cleared || last + 1);
      if (gone <= first) continue;
      const photo = P.gone ? `the county’s aerial photograph of ${P.gone}` : '';
      const goneText = P.gone ? `by ${P.gone} (not on ${photo}${P.seen ? `; it stands on that of ${P.seen}` : ''})`
        : offMap && (!cleared || offMap <= cleared) ? `by ${offMap} (not on that map)` : cleared ? `before ${M.cleared[2]}` : `not recorded (on the maps until ${last})`;
      const ring = (P.ring || M.ring).map(([x, z]) => [x, z]);
      const [cx, cz] = centroid(ring);
      const campus = !church && campusRecs.some((r) => Math.abs(r.cx - cx) < 160 && Math.abs(r.cz - cz) < 160);
      const note = (church ? `A church (marked with a cross on the USGS topographic ${list}).` : P.part ? `${P.part} of a building on the USGS topographic ${list}, gone today.` : `A building on the USGS topographic ${list}, gone today.`)
        + (P.what ? ` ${P.what}` : '')
        + (M.cleared ? ` ${M.cleared[1] || 'A later building'} (${M.cleared[2]}) stands on its ground.` : '')
        + ` Its name, height and the years it was built and pulled down are not recorded here: it appears from the first map that draws it, in the outline the map gives`
        + (P.ringWhy ? ` (${P.ringWhy})` : '')
        + (P.gone ? `. ${P.seen ? `Fulton County’s aerial photographs show it standing until ${P.seen} and gone by ${P.gone}` : `It is not on ${photo}`}${P.why ? ` (${P.why})` : ''}.`
          : !offMap && !cleared ? ', until the last; the revised maps did not always take demolished buildings off, so it may have gone sooner.' : '.')
        + (sbFirst && sbFirst < eds[0] ? ` It is also on the Sanborn fire-insurance map of ${sbFirst}, and appears from then.` : '');
      const src = (sbFirst && sbFirst < eds[0] ? `Sanborn fire-insurance map of ${sbFirst}; USGS topographic maps` : 'USGS topographic maps') + (P.gone ? '; Fulton County aerial photographs' : '');
      out.push({
        id: 'map-' + M.id + P.id, name: church ? 'Church' : 'Building', fullName: '', num: '', campus, built: first, gone, approx: false, undated: true,
        seenBy: first, mapBy: first, mapAfter: sbFirst && sbFirst < eds[0] ? 0 : M.before || 0, goneText, yt: '', src, polys: [[ring]], minH: 0,
        h: church ? 12 : 2 * 3.8 + 1.2, levels: church ? 1 : 2, storey: church ? 9 : 3.8, look: church ? 'oldbrick' : 'brick',
        roof: church && ring.length === 4 ? 'gable' : 'flat', note, arch: '', from: 'map', lost: true, maplost: true,
        cx, cz, area: Math.abs(ringArea(ring)), base: 0,
      });
    }
  }

  // Buildings on the Sanborn fire-insurance maps of 1899 and 1911 since demolished: the frame
  // houses round the campus, the campus's own early buildings. Shown from the first map that
  // draws them until the first evidence they were gone (a building recorded on their ground, a
  // housing project's cleared site, a map without them); without any, until the last evidence
  // they stood (a later map that draws them, or the 1954 USGS map's tint over their blocks)
  // (a Sanborn shape that is a unit of a building still standing is drawn as that unit: `stages`)
  const STAGED = new Set([...Object.values(BY_NUM), ...Object.values(BY_NAME), ...Object.values(BY_ID)].flatMap((H) => (H.stages?.units || []).flatMap((u) => u.replaces || [])));
  {
    const MAT = { frame: 'frame', brick: 'brick', fireproof: 'fireproof (concrete or steel)', stone: 'stone' };
    for (const L0 of SB.lost || []) {
      // shapes the sheet letters as something other than a building, or as part of one
      if (SB_NOT_BUILDINGS[L0.id] === null || STAGED.has(L0.id)) continue;
      let L = SB_NOT_BUILDINGS[L0.id] ? { ...L0, ...SB_NOT_BUILDINGS[L0.id] } : L0;
      // (the city's atlas of 1928: the house's place on it, whether it still stood, and what the photograph of 1949 shows there)
      const Q = A28SB[L.id];
      if (Q === 0) { if (!L.gone || L.gone > 1928) L = { ...L, gone: 1928, goneWhy: 'not on the city’s atlas of 1928' }; }
      else if (Q) {
        L = { ...L, ring: L.ring.map(([x, z]) => [x + Q[0], z + Q[1]]), last28: Q[2] || 0, nm28: Q[4] || '' };
        if (Q[3] && (!L.gone || L.gone > 1949)) L = { ...L, gone: 1949, goneWhy: 'not on the aerial photograph of 1949' };
      }
      // gone on a registered photograph before anything recorded took its ground
      const G = SB_GONE[L.id], NM = SB_NAMED[L.id];
      const off = G && (!L.gone || G[0] < L.gone);
      if (off) L = { ...L, gone: G[0], goneWhy: `not on the aerial photograph of ${G[0]}: ${G[1]}` };
      const ring = L.ring.map(([x, z]) => [x, z]);
      if (ringArea(ring) < 0) ring.reverse();      // wound as OpenStreetMap's outlines (the eaves go outward)
      const [cx, cz] = centroid(ring);
      const area = Math.abs(ringArea(ring));
      // (`by`: an earlier drawing than the first sheet shows it, SB_NAMED)
      const sheet1 = L.eds[0], first = Math.min(sheet1, NM?.by?.[0] || 9999), lastMap = L.eds[L.eds.length - 1];
      const seen = SB_SEEN[L.id]?.[0] || 0;
      // (seen on a photograph after the end the tool inferred from a housing project's hull:
      // the hull took in a house the project left standing)
      if (seen && L.gone && L.gone <= seen && /^its site/.test(L.goneWhy || '')) L = { ...L, gone: null, goneWhy: '' };
      const lastSeen = Math.max(lastMap, ...(L.usgs || []), ...(L.tint || []), seen, L.last28 || 0);
      // (with no recorded end: whole through the last year of evidence; the renderer takes a
      // building down in the months before its end)
      const gone = L.gone || lastSeen + 1.4;
      if (gone <= first) continue;
      const named = L.goneWhy && !/^(not on|its site)/.test(L.goneWhy);
      const successor = named ? (/^[wr]\d+$|^map-|^air-/.test(L.goneWhy) ? 'a later building' : L.goneWhy) : '';
      const goneText = !L.gone ? `not recorded (last seen ${seen && seen >= lastSeen ? `on the aerial photograph of ${seen}` : lastSeen === L.last28 ? (lastSeen === 1949 ? 'on the aerial photograph of 1949' : 'on the city’s atlas of 1928') : lastSeen > lastMap ? `on the USGS map of ${lastSeen}` : `on the Sanborn map of ${lastMap}`})`
        : named ? `before ${L.gone} (${successor} stands on its ground)` : /^its site/.test(L.goneWhy) ? `by ${L.gone}: ${L.goneWhy}` : `by ${L.gone} (${L.goneWhy})`;
      const house = L.mat === 'frame' && area < 260;
      const lv = L.mat === 'frame' ? (area < 125 ? 1 : 2) : area < 120 ? 1 : 2;
      const eds = L.eds.length > 1 ? `maps of ${L.eds.join(' and ')}` : `map of ${sheet1}`;
      // Georgia Tech's own: on the campus block between Cherry and Fowler Streets, North Avenue and
      // Third Street (the houses round it were the neighbours')
      const campus = cx > -62 && cx < 95 && cz > -140 && cz < 143 && area >= 40;   // (not the privies and sheds)
      const note = `A ${MAT[L.mat]} building on the Sanborn fire-insurance ${eds} (Library of Congress), drawn in the outline the map gives.`
        + (L.usgs?.length ? ` The USGS topographic map of ${L.usgs[L.usgs.length - 1]} still draws a building in its place.` : '')
        + (L.tint?.length && !L.usgs?.length ? ` The USGS map of 1954 still shows its blocks built up (it does not draw single houses there).` : '')
        + (seen ? ` The aerial photograph of 1 March ${seen} still shows its roof.` : '')
        + ` Its name, use and the years it was built and pulled down are not recorded here: it appears from ${first}`
        + (!L.gone ? `, and is shown until ${lastSeen}, the last evidence that it stood; it may have gone sooner.`
          : named ? `, until ${successor} rose on its ground; it may have gone sooner.` : '.')
        + (off ? ` The aerial photograph of 1 March ${G[0]} shows ${G[1]} in its place; when it went is not recorded.` : '')
        + (NM?.what ? ' ' + NM.what : '');
      out.push({
        id: L.id, name: NM?.nm || L.nm28 || (campus ? 'Georgia Tech building' : house ? 'House' : 'Building'), fullName: '', num: '', campus: NM?.campus ?? campus, built: first, gone, approx: false, undated: true,
        seenBy: first, seenHow: first < sheet1 ? 'record' : 'sanborn', mapBy: null, mapAfter: 0, goneText, yt: '', src: (first < sheet1 ? NM.by[1] + '; ' : '') + `Sanborn fire-insurance ${eds} (Library of Congress)`,
        polys: [[ring]], minH: 0, h: lv * (house ? 3.1 : 3.8) + (house ? 0.4 : 1.2), levels: lv, storey: house ? 3.1 : 3.8,
        look: house ? 'house' : 'oldbrick', roof: house || (L.mat === 'frame' && area < 400) ? ((cx * 7 + cz * 13) % 2 > 1 ? 'gable' : 'hip') : 'flat',
        note, arch: '', from: 'sanborn', lost: true, maplost: true, sanborn: true, cx, cz, area, base: 0,
        // frame houses: painted clapboard (white, cream, grey, buff), not the house style's brick
        wallC: L.mat === 'frame' ? hex(['e6e1d4', 'efe6cf', 'cfcbc2', 'dccfa8', 'e9e4da'][Math.abs(Math.round(cx * 3 + cz * 7)) % 5]) : null,
      });
    }
  }

  // Techwood Homes, from the architects' site plan of 1934 (tools/gen_techwood.py):
  // three-storey apartment blocks, two-storey row houses, the Georgia Tech
  // dormitory, the store and the garages, stepped round their courts
  {
    const T = TECHWOOD;
    const KIND = {
      apts: { levels: 3, storey: 2.75, look: 'brick30s', what: 'A three-storey apartment building' },
      dorm: { levels: 3, storey: 2.75, look: 'brick30s', what: 'The Georgia Tech dormitory of Techwood Homes (159 rooms on the plan’s schedule), run by the housing authority for the Institute' },
      rows: { levels: 2, storey: 2.75, look: 'brick30s', what: 'Two-storey row houses' },
      store: { levels: 1, storey: 4.2, look: 'brickglass', what: 'The shops, offices and clinic' },
      garage: { levels: 1, storey: 2.7, look: 'brick30s', what: 'One of eleven garage buildings' },
    };
    // the first blocks cleared, after the HABS survey of 1993, for the Olympic Village
    const north = new Set([111, 101, 102]);
    TECHWOOD_PLAN.forEach((b, k) => {
      const K = KIND[b.kind];
      const [ex, ez] = TECHWOOD_SHIFT[k] || [0, 0];                 // (where the photograph of 1949 has it)
      let ring = b.ring.map(([x, z]) => [x + ex, z + ez]);
      if (ringArea(ring) > 0) ring.reverse();
      const [cx, cz] = centroid(ring);
      const h = K.levels * K.storey + (b.kind === 'garage' ? 0.3 : 0.6);
      const name = b.habs && b.kind !== 'garage' ? `Techwood Homes, ${b.habs}` : 'Techwood Homes';
      const n = north.has(b.group);
      out.push({
        id: 'techwood-' + k, name, fullName: name, num: '', campus: false, built: b.kind === 'dorm' ? 1935 : T.y, gone: b.kind === 'dorm' ? 1993.8 : n ? T.gNorth : T.g, approx: false, yt: b.kind === 'dorm' ? '1935' : '1935–1936',
        goneText: b.kind === 'dorm' ? 'in the autumn of 1993 (HABS)' : n ? 'after the survey of 1993 (HABS), for the Olympic Village' : 'in 1996, before the Olympics',
        polys: [[ring]], minH: 0, h, levels: K.levels, storey: K.storey, look: K.look, roof: 'flat', from: 'techwood', techwood: true, period: true, habs: b.habs,
        plant: b.stacks.map(([x, z]) => ({ x: x + ex, z: z + ez, w: 0.9, d: 0.6, a: TECHWOOD_GRID, top: h + 1.0, look: 'chimney' })),
        src: 'Burge and Stevens, site plan of Techwood Homes, November 1934 (HABS GA-2257, Library of Congress)',
        note: b.kind === 'dorm' ? 'Georgia Tech’s dormitory in Techwood Homes, the first building finished, in September 1935.'
          : `${K.what}${b.addr ? ', at ' + b.addr : ''}, of Techwood Homes, the first federally funded public housing in the United States. It opened in August 1936, for white families only until about 1968.`,
        outlineOn: 'the architects’ site plan of November 1934 (HABS GA-2257), set where the aerial photograph of 1 March 1949 has it',
        cx, cz, area: Math.abs(ringArea(ring)), base: 0,
      });
    });
  }

  // Clark Howell Homes (1941), west of Techwood across Lovejoy Street: long
  // two-storey rows under gabled roofs, from the architects' site plan of 1939
  // (tools/gen_clarkhowell.py)
  CLARK_HOWELL_BUILT.forEach((q, k) => {
    const ring = q.map(([x, z]) => [x, z]);
    if (ringArea(ring) > 0) ring.reverse();
    const [cx, cz] = centroid(ring);
    out.push({
      id: 'clarkhowell-' + k, name: 'Clark Howell Homes', fullName: 'Clark Howell Homes', num: '', campus: false, built: 1940, gone: 1996, approx: false, yt: '1940–1941',
      goneText: 'for Centennial Place in the 1990s (the year is not recorded here)',
      polys: [[ring]], minH: 0, h: 2 * 2.8 + 0.3, levels: 2, storey: 2.8, look: 'brick30s', roof: 'gable', rise: 2.3, from: 'clarkhowell', clarkhowell: true, period: true,
      // light brick under clay-tile roofs (HABS photograph GA-2309-3)
      wallC: hex('b08a70'), roofC: hex('93583f'),
      src: 'Hentz, Adler and Shutze, site plan of Clark Howell Homes, May 1939 (HABS GA-2309, Library of Congress)',
      note: 'Public housing, opened in November 1940, for white families only until about 1968.', arch: 'Hentz, Adler and Shutze',
      outlineOn: 'the aerial photograph of 1 March 1949',
      cx, cz, area: Math.abs(ringArea(ring)), base: 0,
    });
  });

  // The buildings of the city's atlas of 1928 that nothing else records: the neighbourhood west of Hemphill Avenue (homes, churches and schools, cleared by
  // Georgia Tech's urban renewal projects R-85 and R-111 in the 1960s), Home Park, Marietta Street, the streets south and east of the Hill. Shown from 1928,
  // the year of the survey, until the last evidence that they stood; `sanborn` is the class of old houses that give way to any building of a later year
  {
    const WEST = [[-575, 120], [-575, -640], [-815, -980], [-1215, -980], [-1215, 120]], SRC = 'Atlas of Atlanta, 1928 (Emory University)';
    const LAST = { 1928: 'on the atlas of 1928', 1949: 'on the aerial photograph of 1949' }, ends = new Map(), paint = ['e6e1d4', 'efe6cf', 'cfcbc2', 'dccfa8', 'e9e4da'].map(hex);
    const endOf = (last, why, west) => {
      const k = last + '|' + why + '|' + west;
      if (!ends.has(k)) {
        const E = why === 49 ? { gone: 1949, t: 'by 1949 (not on the aerial photograph of that year)' } : why ? { gone: +/\((\d+)\)/.exec(why)[1], t: 'by ' + /\((\d+)\)/.exec(why)[1] + ': ' + why }
          : west && last === 1954 ? { gone: 1965, t: 'in the 1960s, for Georgia Tech’s West Campus (the year of each house is not recorded)' } : { gone: last + 1.4, t: `not recorded (last seen ${LAST[last] || 'on the USGS map of ' + last})` };
        ends.set(k, { ...E, note: west ? 'A house of the neighbourhood that West Campus replaced, in the outline the city’s atlas of 1928 gives.' : 'In the outline the city’s atlas of 1928 gives.' });
      }
      return ends.get(k);
    };
    for (const [r0, last, why, nm] of A28.new || []) {
      const ring = r0.map(([x, z]) => [x, z]);
      if (ringArea(ring) < 0) ring.reverse();
      const [ix, iz] = centroid(ring), [dx, dz] = shift28(A28.shift, ix, iz);      // (its id is its place on the atlas; it is drawn where the photograph of 1949 has the roofs)
      for (const p of ring) { p[0] += dx; p[1] += dz; }
      const [cx, cz] = centroid(ring), area = Math.abs(ringArea(ring)), E = endOf(last, why, inRing(WEST, cx, cz));
      const campus = cx > -62 && cx < 95 && cz > -140 && cz < 143 && area >= 40;       // (as for the Sanborn maps' buildings: the Institute's own block)
      const house = area < 260 && !nm && !campus, lv = area < 125 ? 1 : 2, k = Math.abs(Math.round(cx * 3 + cz * 7));
      out.push({
        id: `a28_${Math.round(ix * 2)}_${Math.round(iz * 2)}`, name: nm || (campus ? 'Georgia Tech building' : house ? 'House' : 'Building'), fullName: '', num: '', campus, built: 1928, gone: E.gone, approx: false, undated: true,
        seenBy: 1928, seenHow: 'atlas28', mapBy: null, mapAfter: 0, goneText: E.t, yt: '', src: SRC, polys: [[ring]], minH: 0,
        h: lv * (house ? 3.1 : 3.8) + (house ? 0.4 : 1.2), levels: lv, storey: house ? 3.1 : 3.8, look: house ? 'house' : 'oldbrick', roof: house ? ((cx * 7 + cz * 13) % 2 > 1 ? 'gable' : 'hip') : 'flat',
        note: E.note, arch: '', from: 'atlas28', lost: true, maplost: true, sanborn: true, cx, cz, area, base: 0, wallC: house ? paint[k % 5] : null,
      });
    }
  }

  // Georgia Tech's clearance map of March 1965 (tools/gen_map1965.py, guidebook 4.39), West Campus just before it was cleared: the houses it draws stood until then,
  // those it does not were gone, and the buildings nothing else recorded are added, each from the first picture with it (the aerial photograph of 1949, or the map)
  if (more.map1965) {
    const M = more.map1965, by = new Map(out.map((r) => [r.id, r])), MAP = 'Georgia Tech’s clearance map of March 1965', LAST = 1966.4;
    const SRC = 'Project Area Map, Georgia Tech Urban Redevelopment Area R-85, March 1965 (Georgia State University Library)', paint = ['e6e1d4', 'efe6cf', 'cfcbc2', 'dccfa8', 'e9e4da'].map(hex);
    const ends = `not recorded (last seen on ${MAP})`;
    const outline = (r, ring) => { r.polys = [[ring]]; [r.cx, r.cz] = centroid(ring); r.area = Math.abs(ringArea(ring)); };
    const turn = (r0) => { const ring = r0.map(([x, z]) => [x, z]); if (ringArea(ring) < 0) ring.reverse(); return ring; };
    for (const id of M.stand) { const r = by.get(id); if (r && r.gone < LAST) { r.gone = LAST; r.goneText = ends; } }
    for (const id of M.gone) { const r = by.get(id); if (r && r.gone > 1955.4) { r.gone = 1955.4; r.goneText = `by March 1965 (not on ${MAP.replace(' of March 1965', '')})`; } }
    for (const id of M.end49) { const r = by.get(id); if (r) { r.gone = 1949; r.goneText = 'by 1949 (another building on its ground on the aerial photograph of that year)'; } }
    for (const [id, q] of Object.entries(M.own)) {
      const r = by.get(id); if (!r) continue;
      if (q.by) { r.built = r.seenBy = 1965; r.seenHow = 'map65'; r.mapBy = null; r.airAfter = 0; r.undated = true; r.src = SRC; }
      if (q.last) { r.gone = LAST; r.goneText = ends; }
      if (q.ring) outline(r, turn(q.ring));
    }
    M.new.forEach(([r0, first, nm]) => {
      const ring = turn(r0), [cx, cz] = centroid(ring), area = Math.abs(ringArea(ring)), house = area < 260 && !nm, shed = area < 45, lv = area < 125 || !house ? 1 : 2, k = Math.abs(Math.round(cx * 3 + cz * 7));
      out.push({
        id: `m65_${Math.round(cx * 2)}_${Math.round(cz * 2)}`, name: nm || (shed ? 'Outbuilding' : house ? 'House' : 'Building'), fullName: '', num: '', campus: /Tech|Neely/.test(nm || ''), built: first, gone: LAST, approx: false, undated: true,
        seenBy: first, seenHow: first === 1928 ? 'atlas28' : first === 1949 ? 'air49' : 'map65', mapBy: null, mapAfter: 0, goneText: ends, yt: '', src: SRC, polys: [[ring]], minH: 0,
        h: shed ? 2.7 : lv * (house ? 3.1 : 4.2) + (house ? 0.4 : 0.8), levels: lv, storey: house ? 3.1 : 4.2, look: shed ? 'shed' : house ? 'house' : 'oldbrick', roof: house && !shed ? ((cx * 7 + cz * 13) % 2 > 1 ? 'gable' : 'hip') : 'flat',
        note: `In the outline of ${MAP}.`, arch: '', from: 'map65', lost: true, maplost: true, sanborn: true, cx, cz, area, base: 0, wallC: house ? paint[k % 5] : null,
      });
    });
  }

  // The campus's side of the aerial photograph of 1 March 1949 (tools/gen_air1949.py, guidebook 4.40): the buildings nothing else recorded, the houses that were gone,
  // and buildings of today that it, or the USGS map of 1954, is the first to show
  if (more.air1949) {
    const M = more.air1949, by = new Map(out.map((r) => [r.id, r])), PH = 'the aerial photograph of 1 March 1949', SRC = 'Aerial survey of Atlanta, 1 March 1949 (Georgia State University Library)', paint = ['e6e1d4', 'efe6cf', 'cfcbc2', 'dccfa8', 'e9e4da'].map(hex);
    for (const id of M.gone) { const r = by.get(id); if (r && r.gone > 1949) { r.gone = 1949; r.goneText = 'by 1949 (not on the aerial photograph of that year)'; } }
    for (const [id, y] of Object.entries(M.own)) {
      const r = by.get(id); if (!r) continue;
      for (const q of out) if (q === r || q.partOf === id) Object.assign(q, { built: y, nbhd: '', seenOwn: 0, seenBy: y, undated: true, yt: '', seenHow: y === 1949 ? 'air49' : 'usgs', mapBy: y === 1949 ? null : y, mapAfter: y === 1949 ? 0 : 1949 });
      r.src = y === 1949 ? SRC : `USGS topographic map of ${y}; not yet on ${PH}`;
    }
    M.new.forEach(([r0, kind, h, last, nm]) => {
      const ring = r0.map(([x, z]) => [x, z]); if (ringArea(ring) < 0) ring.reverse();
      const [cx, cz] = centroid(ring), area = Math.abs(ringArea(ring)), house = kind === 'h', shed = kind === 's' || /grandstand/.test(nm || ''), lv = house ? (area < 110 ? 1 : 2) : shed ? 1 : Math.max(1, Math.round((h - 0.8) / 3.9)), k = Math.abs(Math.round(cx * 3 + cz * 7));
      out.push({
        id: `p49_${Math.round(cx * 2)}_${Math.round(cz * 2)}`, name: nm || (house ? 'House' : shed ? 'Outbuilding' : 'Building'), fullName: '', num: '', campus: !!nm, built: 1949, gone: last + 1.4, approx: false, undated: true,
        seenBy: 1949, seenHow: 'air49', mapBy: null, mapAfter: 0, goneText: `not recorded (last seen on ${last === 1949 ? PH : 'the USGS map of ' + last})`, yt: '', src: SRC, polys: [[ring]], minH: 0,
        h: house ? lv * 3.1 + 0.4 : shed ? h || 2.7 : Math.max(h, 3.4), levels: lv, storey: house ? 3.1 : 3.9, look: shed ? 'shed' : house ? 'house' : 'oldbrick', roof: house ? ((cx * 7 + cz * 13) % 2 > 1 ? 'gable' : 'hip') : kind === 'g' ? 'gable' : 'flat',
        note: `In the outline of its roof on ${PH}.`, arch: '', from: 'air49', lost: true, maplost: true, sanborn: true, cx, cz, area, base: 0, wallC: house ? paint[k % 5] : null,
      });
    });
  }

  // Two flights' lost buildings (tools/gen_flights.py, guidebook 4.41): the aerial photograph of 1959 or 1960 (houses that still stood, buildings nothing recorded) and
  // the county's of 2000 to 2020; and Herndon Homes, row by row
  if (more.flights) {
    const F = more.flights, by = new Map(out.map((r) => [r.id, r])), P60 = 'an aerial photograph of 1959 or 1960', GTA = 'Aerial photograph of 1959 or 1960 (Georgia Tech Archives)', FC = 'Fulton County aerial photographs';
    for (const id of F.stand60) { const r = by.get(id); if (r && r.gone < 1961.4) { r.gone = 1961.4; r.goneText = `not recorded (last seen on ${P60})`; } }
    for (const id of F.clear41) { const r = by.get(id); if (r && r.gone > 1940.5) { r.gone = 1940.5; r.goneText = 'by 1941, for Herndon Homes'; } }
    for (const [id, y] of Object.entries(F.own)) {
      const r = by.get(id); if (!r || r.built <= y) continue;
      for (const q of out) if (q === r || q.partOf === id) Object.assign(q, { built: y, nbhd: '', seenOwn: 0, seenBy: y, undated: true, yt: '', seenHow: y === 1960 ? 'air60' : 'aerial', mapBy: null, mapAfter: 0, airAfter: 0, src: y === 1960 ? GTA : FC });
    }
    // the federal flights of February 1972, December 1978 and January 1988 (tools/flights70.py, guidebook 4.46): what stood already, what still stood, what was gone
    if (F.fed) {
      const US = 'Aerial photographs of 1972, 1978 and 1988 (United States government; University of Georgia Libraries)', parts = new Map(), on = (y) => `the ${y > 1999 ? 'county’s ' : ''}aerial photograph of ${{ 1972: 'February 1972', 1978: 'December 1978', 1988: 'January 1988' }[y] || y}`;
      for (const r of out) if (r.partOf) { if (!parts.has(r.partOf)) parts.set(r.partOf, []); parts.get(r.partOf).push(r); }
      const all = (id) => { const r = by.get(id); return r ? [r, ...(parts.get(id) || [])] : []; };
      for (const [id, [y, no]] of Object.entries(F.fed.first)) for (const q of all(id)) if (q.built > y ? q.built <= 2001 : q.built === y ? q.undated && no > (q.airAfter || 0) : no >= q.built) Object.assign(q, { built: y, nbhd: '', seenOwn: 0, seenBy: y, undated: true, yt: '', seenHow: 'aerial', mapBy: null, mapAfter: 0, airAfter: no, src: y < 2000 ? US : `${FC}; ${US}` });
      for (const [id, y] of Object.entries(F.fed.last)) for (const q of all(id)) if (q.gone < y + 1.4) { q.gone = y + 1.4; q.goneText = `not recorded (last seen on ${on(y)})`; }
      for (const [id, y] of Object.entries(F.fed.till || {})) for (const q of all(id)) if (q.gone < y) { q.gone = y; q.goneText = ''; }
      for (const [id, y] of Object.entries(F.fed.gone)) for (const q of all(id)) if (q.gone > y && q.built < y) { q.gone = y; q.goneText = `by ${y} (not on ${on(y)})`; }
    }
    const add = (id, r0, o) => {
      const ring = r0.map(([x, z]) => [x, z]); if (ringArea(ring) < 0) ring.reverse();
      const [cx, cz] = centroid(ring), polys = [[ring, ...(o.holes || []).map((h) => (ringArea(h) > 0 ? h.slice().reverse() : h))]];
      out.push({ fullName: '', num: '', campus: false, approx: false, yt: '', minH: 0, note: '', arch: '', from: 'flights', lost: true, base: 0, wallC: null, ...o, holes: undefined, id, polys, cx, cz, area: Math.abs(ringArea(ring)) });
    };
    for (const q of F.buildings) {
      const house = q.look === 'house', look = q.look || 'oldbrick', storey = q.storey || (house ? 3.1 : 4), lv = q.lv || (house ? 1 : Math.max(1, Math.round((q.h || 4.6) / 4.6))), usgs = q.how === 'usgs';
      const o = {
        name: q.nm || (house ? 'House' : look === 'shed' && q.h < 3 ? 'Outbuilding' : 'Building'), fullName: q.full || q.nm || '', num: q.num || '', campus: !!q.campus, built: q.built, undated: !!q.how, yt: q.yt || '', maplost: !q.nm && !q.stands,
        seenBy: q.how ? q.built : null, seenHow: q.how || '', mapBy: usgs ? q.built : null, mapAfter: 0, airAfter: 0, gone: q.stands ? FOREVER : q.gone ?? q.last + 1.4, lost: !q.stands,
        goneText: q.stands ? '' : q.gt || `not recorded (last seen on ${q.last === 1960 ? P60 : q.last < 2000 ? `the USGS map of ${q.last}` : `the county’s aerial photograph of ${q.last}`})`, src: q.src || (q.how === 'air60' ? GTA : usgs ? `USGS topographic maps; ${FC}` : FC),
        h: q.h ?? (house ? 3.9 : 4.6), levels: lv, storey, look, roof: q.roof || 'flat', roofC: q.roofC ? hex(q.roofC) : null, note: q.note ?? (q.how === 'air60' ? `In the outline of its roof on ${P60}.` : `In the outline of its roof on the county’s aerial photograph${q.stands ? 's' : ' of 2000'}.`), arch: q.arch || '', holes: q.holes,
      };
      if (q.open) o.type = 'roof';
      const host = q.of && by.get(q.of); if (host) Object.assign(o, { name: host.name, fullName: host.fullName, campus: host.campus, partOf: host.id, wing: true, lacked: true, gone: Math.min(o.gone, host.gone) });   // (a wing the map lacks)
      add('fl-' + q.key, q.ring, o);
      (q.parts || []).forEach((p, k) => add(`fl-${q.key}~${k + 1}`, p.ring || p, { ...o, built: p.y || o.built, roof: p.roof || o.roof, h: p.h ?? o.h, partOf: 'fl-' + q.key, wing: true }));
    }
    F.herndon.forEach(([ring, last], k) => add('herndon-' + k, ring, {
      name: 'Herndon Homes', fullName: 'Herndon Homes', built: 1941, yt: 'opened 1941', undated: false, maplost: false, gone: last === 2008 ? 2010.5 : last + 1.4,
      goneText: last === 2008 ? 'in 2010' : `before 2000 (last seen on ${last === 1960 ? P60 : 'the USGS map of ' + last})`, h: 5.9, levels: 2, storey: 2.8, look: 'brick30s', roof: 'gable', rise: 2.3, wallC: hex('b08a70'), roofC: hex('8f8a86'), period: true,
      src: 'Atlanta Housing Authority', note: 'Public housing for Black families, named for Alonzo Herndon, opened in 1941.', outlineOn: `${P60}, and the county’s of 2000`,
    }));
  }

  // An old house (the Sanborn maps', the atlas of 1928's) never stands inside another
  // building. Where one already stands on its ground in the house's first year, the house is a
  // misfit of the maps (a campus building drawn twice, a house fitted a few metres off) and is
  // left out; where one goes up later, the house is gone before that building's work begins.
  const drop = oldHousesClear(out);
  if (drop.size) for (let i = out.length - 1; i >= 0; i--) if (drop.has(out[i])) out.splice(i, 1);

  // a footprint that a later one replaced on the same ground: keep the
  // lost building out of the way of its successor's dates
  // (a building since gone stood on the ground of its own years: the hillside before Grant Field
  // was cut, the ground before the freeway's cut)
  for (const r of out) Object.assign(r, groundOf(r.polys, r.gone != null ? Math.min(r.gone - 1, r.built ?? Infinity) : Infinity));
  // parts sit on their building's base
  const byId = new Map(out.map((r) => [r.id, r]));
  for (const r of out) if (r.partOf) { const h = byId.get(r.partOf); r.base = h.base; r.low = Math.min(r.low, h.low); }
  // the pencil building as the lidar measured it: the shaft on its own plan to its roof, and the
  // corner pieces that end lower as parts
  for (const r of out.filter((q) => q.crown === 'pencil' && !q.partOf)) {
    const ring = pencilShaft();
    r.polys = [[ring]]; r.h = PENCIL.shaft.top - r.base; r.outlineOn = PENCIL.on; r.area = Math.abs(ringArea(ring));
    pencilCorners().forEach((c, k) => {
      const pr = ringArea(c.ring) < 0 ? c.ring.slice().reverse() : c.ring, [cx, cz] = centroid(pr);
      out.push({ ...r, id: r.id + '~c' + (k + 1), partOf: r.id, crown: '', polys: [[pr]], h: c.top - r.base, cx, cz, area: Math.abs(ringArea(pr)) });
    });
  }
  applyLidar(out, LID_YEAR);
  applyStages(out, groundOf);
  // 191 Peachtree's two crowns stand within its height (234.7 m to the roof): the towers under
  // them stop short by the crowns' height
  for (const r of out) {
    if (r.crown !== 'twin' || r.partOf) continue;
    const towers = out.filter((q) => q.partOf === r.id && q.area < r.area * 0.3 && q.area > 200).sort((a, b) => b.h - a.h).slice(0, 2);
    for (const q of towers) { q.h -= 13; q.crownBase = true; }
  }
  // What OpenStreetMap maps as a roof without walls (a filling station's canopy, a bus platform,
  // a covered walk) is drawn as one: a slab at its height, open underneath (guidebook 4.26). The
  // map has no posts: where the roof is low enough to stand on the ground, they are placed at
  // its corners, and the card says so.
  {
    const hosts = new Set(out.filter((r) => r.partOf).map((r) => r.partOf));
    for (const r of out) {
      if (r.type !== 'roof' || (r.from !== 'osm' && r.from !== 'flights') || r.partOf || r.hidden || hosts.has(r.id) || r.roof !== 'flat' || r.skel || r.minH > 0) continue;
      r.openRoof = r.h <= 7; r.minH = Math.max(0.5, r.h - 0.4); r.look = 'mech'; r.plant = null;
      if (!r.note) r.note = 'An open roof: OpenStreetMap maps it as a roof without walls.' + (r.openRoof ? ' Its posts are placed at the corners; the map does not have them.' : '');
    }
  }
  for (const r of out) if (!r.arch && ARCHITECTS[r.id]) r.arch = ARCHITECTS[r.id];
  // the nine halls beside the field, drawn from their measured blocks (halls.js)
  for (const r of out) { const H = HALLS[r.id]; if (H) Object.assign(r, { hall: H, look: H.look, base: H.base, h: hallTop(H), rise: 0, roof: 'flat', skel: null, plant: null }); }
  // the later buildings whose walls photographs show (facades.js): their material, and a front to the wall; one that was changed later is a part of its own with its years
  for (const r of [...out]) {
    const L = FRONTS[r.frontOf || r.partOf || r.id] || (r.look === 'house' && r.skel && !r.zone ? HOUSE : null); if (!L || (r.wing && !L.wings && !r.frontOf)) continue;
    [L].flat().forEach((F, k) => {
      if (k === 0) { if (F.set && !r.partOf) Object.assign(r, F.set); if (F.roofC) r.roofC = hex(F.roofC); if (F.look) r.look = F.look; if (F.wall) r.wallC = hex(F.wall); if (F.bare) r.bare = true; r.front = F; r.fac = F.fac || r.fac; const P = r.zone && F.parts?.find(({ box: b }) => r.cx > b[0] && r.cx < b[2] && r.cz > b[1] && r.cz < b[3] && r.h > b[4]); if (P) { r.look = P.look || r.look; r.wallC = hex(P.wall); } }
      if (r.partOf || F.from === undefined && F.to === undefined) return;
      if (k === 0) r.front = { sides: [L].flat().flatMap((q) => q.sides), plain: F.plain };      // (behind any of its facades: no windows of the style's)
      out.push({ ...r, id: r.id + '~f' + k, partOf: r.id, zone: true, frontOnly: true, front: F, plant: null, built: F.from ?? r.built, gone: F.to ?? r.gone });
    });
    for (const [k, W] of (r.wasParts || []).entries()) {
      const F = [L].flat()[0], sides = F.sides.filter(({ p }) => { const x = (p[0] + p[p.length - 2]) / 2, z = (p[1] + p[p.length - 1]) / 2; return W.boxes.some((b) => x > b[0] - 1 && x < b[2] + 1 && z > b[1] - 1 && z < b[3] + 1); });
      if (sides.length) out.push({ ...r, id: r.id + '~w' + k, partOf: r.id, zone: true, frontOnly: true, front: { ...F, sides, all: null }, plant: null, built: W.y, gone: W.to, swap: true, stage: true, show: undefined });
    }
  }
  // a building of several roofs: which stands where (buildings.js, topAt); a part that stands in from all the walls and is small (a penthouse) has no windows, as none are known
  const parts = new Map(); for (const r of out) if (r.zone && !r.frontOnly) { let L = parts.get(r.partOf); if (!L) parts.set(r.partOf, (L = [])); L.push(r); }
  for (const r of out) {
    const L = parts.get(r.id); if (!L || r.hall) continue;
    const tops = L.map((z) => { const ring = z.polys[0][0], X = ring.map((p) => p[0]), Z = ring.map((p) => p[1]); return { ring, h: z.h, x0: Math.min(...X), x1: Math.max(...X), z0: Math.min(...Z), z1: Math.max(...Z) }; });
    for (const z of [r, ...L]) z.tops = tops;
    for (const z of L) z.blank = z.area < r.area * 0.45 && z.polys[0][0].every((p) => r.polys.every((q) => q.every((ring) => awayFrom(p, ring) > 1.2)));
  }
  return out;
}
function awayFrom(p, r) {
  let d = Infinity;
  for (let i = 0, j = r.length - 1; i < r.length; j = i++) { const a = r[j], b = r[i], dx = b[0] - a[0], dz = b[1] - a[1], t = Math.max(0, Math.min(1, ((p[0] - a[0]) * dx + (p[1] - a[1]) * dz) / (dx * dx + dz * dz || 1))); d = Math.min(d, Math.hypot(p[0] - a[0] - t * dx, p[1] - a[1] - t * dz)); }
  return d;
}

// Heights and roof shapes measured by the USGS lidar survey (data/lidar.json, made by
// tools/gen_lidar.py): a roof at one height (t); a pitched roof (r: shape, eaves, ridge); or a
// roof at several levels (z: an outline and height for each, drawn as parts rising from the
// lowest), and the rooftop plant (m). Heights are above the building's base. Buildings
// finished after the survey keep the heights the map gives.
function applyLidar(out, surveyYear) {
  const n = out.length;
  for (let i = 0; i < n; i++) {
    const r = out[i], L = r.lid, P = r.pit;
    delete r.lid; delete r.pit;
    if (P && !r.hidden && !(r.undated ? r.seenBy && r.seenBy > surveyYear : r.built > surveyYear)) { applyPitched(out, r, P); continue; }
    // (an undated building first seen after the survey is newer than it too)
    if (!L || r.hidden || (r.undated ? r.seenBy && r.seenBy > surveyYear : r.built > surveyYear)) continue;
    const house = r.look === 'house';
    // under a full canopy the survey's highest returns over a small house are often the trees:
    // a house or small building measured far taller than its storeys allow keeps the map's height
    const top = (L.t ?? (L.r ? L.r[2] : Math.max(...(L.z || [[0, 0]]).map((z) => z[3] ?? z[1])))) / 10;
    if (!L.v && (house || r.area < 260) && top > Math.max(12.5, (r.levels || 2) * 3.6 + 5)) continue;
    r.lidar = true;
    // (a deck built into a slope has its roof at the street's own height on one side)
    const least = house || r.area < 400 ? 2.4 : 0.3;
    if (L.v && r.roof !== 'green') r.roof = 'flat';
    // (a small house has no machinery on its roof: what the survey reads as such there is a tree's crown)
    if (L.m && !(house && r.area < 260)) r.plant = L.m.map(([x, z, w, d, a, t]) => ({ x: x / 10, z: z / 10, w: w / 10, d: d / 10, a: a / 1000, top: t / 10 }));
    if (L.r) {
      r.roof = L.r[0]; r.h = Math.max(2.4, L.r[1] / 10); r.rise = Math.max(0.8, (L.r[2] - L.r[1]) / 10);
    } else if (L.t !== undefined) {
      const t = L.t / 10;
      // no clear pitch measured: a pitched roof from the map keeps its shape, its eaves set
      // below the measured mean height of the roof
      if (r.roof !== 'flat') r.h = Math.max(2.4, t - (house ? 1.6 : 2.4));
      else r.h = Math.max(least, t);
    } else if (L.z) {
      const zs = L.z.map((z) => {
        const ring = [];
        for (let k = 0; k < z[0].length; k += 2) ring.push([z[0][k] / 10, z[0][k + 1] / 10]);
        return { ring, top: z[1] / 10, shape: z[2] || null, ridge: z[3] ? z[3] / 10 : null };
      }).filter((z) => z.ring.length >= 3);
      if (!zs.length) continue;
      // a pyramid read off the returns by hand: the highest roof is its base
      if (r.pyr) { const zt = zs.reduce((a, z) => (z.top > a.top ? z : a)); zt.top = r.pyr[0]; zt.shape = 'hip'; zt.ridge = r.pyr[1]; }
      // the whole outline up to the lowest roof; the higher roofs as parts on top of it
      const low = L.clean ? least : Math.max(least, Math.min(...zs.map((z) => z.top)));     // (`clean`: the levels cover the whole plan and each stands on the ground, so no edge runs round the higher walls at the lowest roof's height)
      // (levels that cover the whole plan, `v`: the common foot ends on a whole storey and each level, the lowest too, stands on it, so that no row of windows is cut in two and shown
      // twice; a building drawn from photographs has its own rule)
      const st = r.storey || 3.5, foot = L.v && !r.fac && !FRONTS[r.id] && st <= 6 && r.roof !== 'green' ? Math.floor(low / st + 0.05) * st : 0, split = foot >= st && low - foot > 0.05;
      const planted = r.roof === 'green'; r.h = split ? foot : low; if (split || L.clean) r.pitchHost = true; r.roof = planted ? 'green' : 'flat';      // (a planted roof is the lowest one: Clough's garden over Tech Green)
      r.zoneTop = Math.max(...zs.map((z) => z.ridge ?? z.top));
      zs.forEach((z, k) => {
        if (!split && !z.shape && z.top - low < 0.6) return;
        const [cx, cz] = centroid(z.ring);
        out.push({ ...r, id: r.id + '~' + k, partOf: r.id, zone: true, polys: [[z.ring]], minH: r.h, h: Math.max(r.h, z.top), pitchHost: false,
          roof: z.shape || 'flat', rise: z.shape ? Math.max(0.8, z.ridge - z.top) : undefined, plant: null, cx, cz, area: Math.abs(ringArea(z.ring)), hidden: false, tower: false, spire: false });
      });
    }
    r.levels = r.levels || Math.max(1, Math.round(r.h / r.storey));
  }
}

// A roof fitted to the survey by tools/gen_roofs.py (data/pitched.json): one or more units,
// each a piece of the outline with its own eaves and its roof's faces (heights in decimetres
// above the building's base). One unit over the whole outline is the building's own roof;
// several stand as parts on the outline, which rises to the lowest eaves (as the survey's
// levels do).
function applyPitched(out, r, P) {
  const pairs = (a) => { const o = []; for (let k = 0; k < a.length; k += 2) o.push([a[k] / 10, a[k + 1] / 10]); return o; };
  const triples = (a) => { const o = []; for (let k = 0; k < a.length; k += 3) o.push([a[k] / 10, a[k + 2] / 10, a[k + 1] / 10]); return o; };   // [x, height, z]
  const U = P.u.map((u) => ({ kind: u.kind, e: Math.max(2.4, u.e / 10), top: u.top / 10, ring: pairs(u.ring),
    skel: u.kind === 'flat' ? null : { eave: pairs(u.eave), e: u.e / 10, f: u.f.map(triples), g: u.g.map(triples) } }));
  r.lidar = true; r.plant = null; r.roofOn = P.on || '';
  // (units measured plane by plane, tools/roof_planes.py: the card says so)
  r.roofPlanes = P.u.some((u) => u.p);
  // the walls' own height (the tallest eaves), for a facade whose rows fill the wall
  r.wallH = Math.max(...U.map((u) => u.e));
  if (U.length === 1) {
    const u = U[0];
    r.h = u.e;
    // (a flat roof until a pitched one was built over it, `raised`: the walls are the building's from the first, the new roof a part with its own year)
    if (u.skel && r.raised) {
      out.push({ ...r, id: r.id + '~roof', partOf: r.id, zone: true, built: r.raised.y, undated: true, seenBy: r.raised.y, minH: Math.max(0, u.e - 0.4), h: u.e, roof: u.kind, rise: Math.max(0.3, u.top - u.e), skel: u.skel, plant: null });
      r.roof = 'flat'; r.levels = r.levels || Math.max(1, Math.round(r.h / r.storey)); return;
    }
    if (u.skel) { r.roof = u.kind; r.rise = Math.max(0.3, u.top - u.e); r.skel = u.skel; } else r.roof = 'flat';
    r.levels = r.levels || Math.max(1, Math.round(r.h / r.storey));
    return;
  }
  const low = Math.min(...U.map((u) => u.e));
  r.h = low; r.roof = 'flat';
  // (the host stands only to the lowest eaves under its units' walls: no cornice or parapet of
  // its own, which would run round the whole building as a ledge at that height)
  r.pitchHost = true;
  r.zoneTop = Math.max(...U.map((u) => Math.max(u.e, u.top)));
  U.forEach((u, k) => {
    if (!u.skel && u.e - low < 0.6) return;
    const [cx, cz] = centroid(u.ring);
    // (a floor added later, history: `raised`: until its year the piece ends in the flat roof a photograph shows)
    const R = r.raised && u.top > r.raised.was + 0.5 ? r.raised : null, own = { partOf: r.id, zone: true, polys: [[u.ring]], minH: low, plant: null, cx, cz, area: Math.abs(ringArea(u.ring)), hidden: false, tower: false, spire: false, pitchHost: false };
    if (R) out.push({ ...r, id: r.id + '~' + k + 'was', ...own, h: R.was, roof: 'flat', gone: R.y, swap: true });
    out.push({ ...r, id: r.id + '~' + k, partOf: r.id, zone: true, ...(R ? { built: R.y } : {}), polys: [[u.ring]], minH: low, h: u.e,
      roof: u.skel ? u.kind : 'flat', rise: u.skel ? Math.max(0.3, u.top - u.e) : undefined, skel: u.skel, plant: null, cx, cz, area: Math.abs(ringArea(u.ring)), hidden: false, tower: false, spire: false, pitchHost: false });
  });
  r.levels = r.levels || Math.max(1, Math.round(r.wallH / r.storey));
}

// The part of a ring on the inner side of a line (nx·x + nz·z <= c), as rings: a hollow or
// U-shaped outline may be cut into several. Crossings are paired along the line in order.
function clipHalf(ring, nx, nz, c) {
  const n = ring.length, s = ring.map(([x, z]) => nx * x + nz * z - c), inn = s.map((v) => v <= 0);
  if (inn.every(Boolean)) return [ring];
  if (!inn.some(Boolean)) return [];
  // chains of inside points, each from where the outline comes in to where it goes out
  const cross = (i, j) => { const t = s[i] / (s[i] - s[j]); return [ring[i][0] + (ring[j][0] - ring[i][0]) * t, ring[i][1] + (ring[j][1] - ring[i][1]) * t]; };
  const along = (p) => -nz * p[0] + nx * p[1];
  const chains = [];
  let start = 0;
  while (inn[start] || !inn[(start + 1) % n]) start++;        // the last outside point before an entry
  for (let k = 0, i = start; k < n; k++, i = (i + 1) % n) {
    const j = (i + 1) % n;
    if (!inn[i] && inn[j]) chains.push({ pts: [cross(i, j)] });
    else if (inn[i] && !inn[j]) { const ch = chains[chains.length - 1]; ch.pts.push(ring[i], cross(i, j)); }
    else if (inn[i]) chains[chains.length - 1].pts.push(ring[i]);
  }
  const ends = [];
  chains.forEach((ch, k) => { ends.push({ t: along(ch.pts[0]), k, entry: true }, { t: along(ch.pts[ch.pts.length - 1]), k, entry: false }); });
  ends.sort((a, b) => a.t - b.t);
  ends.forEach((e, i) => { e.i = i; if (e.entry) chains[e.k].in = e; else chains[e.k].out = e; });
  const rings = [], used = new Set();
  for (let k0 = 0; k0 < chains.length; k0++) {
    if (used.has(k0)) continue;
    const r = [];
    for (let k = k0, guard = 0; !used.has(k) && guard < 1000; guard++) {
      used.add(k); r.push(...chains[k].pts);
      const mate = ends[chains[k].out.i ^ 1];
      if (!mate || !mate.entry) break;                        // (an outline touching the line: left as it is)
      k = mate.k;
    }
    const clean = r.filter((p, i) => { const q = r[(i + r.length - 1) % r.length]; return Math.hypot(p[0] - q[0], p[1] - q[1]) > 0.02; });
    if (clean.length >= 3 && Math.abs(ringArea(clean)) > 1) rings.push(clean);
  }
  return rings;
}
// the part of a ring inside a box [x0, z0, x1, z1], as rings
function clipBox(ring, [x0, z0, x1, z1]) {
  let rings = [ring];
  for (const [nx, nz, c] of [[1, 0, x1], [-1, 0, -x0], [0, 1, z1], [0, -1, -z0]]) rings = rings.flatMap((r) => clipHalf(r, nx, nz, c));
  return rings;
}

// the part of a fitted roof (faces and gable walls, corners [x, height, z]) inside a box, with a wall up to it along each cut
function clipSkel(S, [x0, z0, x1, z1]) {
  const cut = (P) => {
    for (const [a, lim, sg] of [[0, x1, 1], [0, x0, -1], [2, z1, 1], [2, z0, -1]]) {
      const O = [];
      P.forEach((p, i) => {
        const q = P[(i + 1) % P.length], d = (p[a] - lim) * sg, e = (q[a] - lim) * sg;
        if (d <= 0) O.push(p);
        if ((d < 0 && e > 0) || (d > 0 && e < 0)) { const t = d / (d - e), c = p.map((v, k) => v + (q[k] - v) * t); c[a] = lim; O.push(c); }
      });
      P = O; if (P.length < 3) return [];
    }
    return P;
  };
  const f = S.f.map(cut).filter((P) => P.length), g = S.g.map(cut).filter((P) => P.length);
  for (const P of f) P.forEach((p, i) => {
    const q = P[(i + 1) % P.length]; if (Math.hypot(p[0] - q[0], p[2] - q[2]) < 0.05 || Math.max(p[1], q[1]) < S.e + 0.05) return;
    if ([[0, x0], [0, x1], [2, z0], [2, z1]].some(([a, l]) => p[a] === l && q[a] === l)) g.push([[p[0], S.e, p[2]], [q[0], S.e, q[2]], q, p]);
  });
  return { ...S, f, g, eave: clipBox(S.eave, [x0, z0, x1, z1])[0] || S.eave };
}

// A building that went up in parts (history: `stages`): until the year it stood whole it is
// drawn unit by unit, each unit the part of today's outline and roofs inside its boxes, from
// its own year. A unit hands over to the whole building without being pulled down (`swap`),
// and the whole appears at once (`show`). A unit older than the building's own year stands in
// its own right, under the name its source gives it (`nm`), or belongs to such a unit (`of`).
function applyStages(out, groundOf) {
  for (const host of out.filter((r) => r.stages && !r.partOf)) {
    const S = host.stages;
    delete host.stages;
    const kids = out.filter((r) => r.partOf === host.id && !r.lacked);
    if (host.hidden || kids.some((k) => !k.zone) || host.polys.length !== 1 || host.polys[0].length !== 1) {
      console.warn('stages: not applied to', host.id, '(drawn by parts, a fitted roof, or an outline with a court)');
      continue;
    }
    const whole = S.whole ?? host.built;
    const mains = [];
    S.units.forEach((u, k) => {
      if (!(u.y < whole)) return;
      const own = !!u.nm, to = u.of !== undefined ? mains[u.of] : own ? null : host;
      let n = 0;
      const piece = (src, ring, extra) => {
        const [cx, cz] = centroid(ring);
        const rec = { ...src, id: `${host.id}~s${k}${n ? '.' + n : ''}`, built: u.y, gone: whole, swap: true, undated: u.by ? true : src.undated, polys: [[ring]], cx, cz,
          area: Math.abs(ringArea(ring)), plant: null, stage: true, ...extra };
        n++;
        delete rec.show;
        out.push(rec);
        return rec;
      };
      for (const box of u.boxes) {
        for (const ring of clipBox(host.polys[0][0], box)) {
          if (!mains[k] && !to) {
            // the unit's own record: what its source calls it, and what became of it
            mains[k] = piece(host, ring, { name: u.nm, fullName: u.full || u.nm, yt: '', ...(host.skel ? { skel: clipSkel(host.skel, box) } : null), seenBy: u.by ? u.y : null, seenHow: u.by ? (u.how || 'record') : '', src: u.src || '',
              note: u.what || '', goneText: u.later || `not gone: part of ${host.name} since ${whole}`, roofOn: undefined, arch: u.arch || '' });
          } else piece(host, ring, { partOf: (to || mains[k]).id, name: (to || mains[k]).name, zone: false, ...(host.skel ? { skel: clipSkel(host.skel, box) } : null) });
        }
        // (a roof's edge is known to a metre or two: a rim of a neighbouring unit's roof inside
        // this box is that unit's, not a wall of this one)
        for (const z of kids) {
          for (const ring of clipBox(z.polys[0][0], box)) {
            const xs = ring.map((p) => p[0]), zs = ring.map((p) => p[1]);
            const thin = Math.min(Math.max(...xs) - Math.min(...xs), Math.max(...zs) - Math.min(...zs));
            if ((thin < 3 && Math.abs(ringArea(ring)) < z.area * 0.95) || Math.abs(ringArea(ring)) < z.area * 0.12) continue;      // (a strip of a curved roof, whole in the box, is kept)
            piece(z, ring, { partOf: (to || mains[k] || host).id, name: (to || mains[k] || host).name, ...(z.skel ? { skel: clipSkel(z.skel, box) } : null) });
          }
        }
      }
      if (!mains[k]) mains[k] = to;
      if (to === host) (host.wasParts ||= []).push({ y: u.y, to: whole, boxes: u.boxes });      // (the fronts photographs show stand from then too)
    });
    // a unit that stands in its own right stands on its own ground: its heights are reckoned
    // from there (the tops stay where the survey measured them)
    for (const m of new Set(mains.filter((m) => m && m !== host && !m.partOf))) {
      const group = out.filter((r) => r === m || r.partOf === m.id);
      const g = groundOf(group.filter((r) => !r.zone).flatMap((r) => r.polys), whole), up = host.base - g.base;
      for (const r of group) { r.base = g.base; r.low = Math.min(g.low, r.low); r.h += up; if (r.minH > 0) r.minH += up; }
      m.zoneTop = Math.max(...group.map((r) => r.h + (r.rise || 0)));
    }
    host.show = whole;
    for (const z of kids) z.show = whole;
    host.inParts = S.note || '';
  }
}

// is a record standing in `year` (fractional years: under construction in the year before)
export const standing = (r, year) => year >= r.built && year < r.gone;

// The audit (docs/accuracy-plan.md, section 8): how a record's place on the map is known.
//   'picture'  its outline comes from a registered map, plan or photograph of its own years
//   'dated'    a source gives its year; the outline is today's
//   'seen'     no recorded year: shown from the first map or photograph that has it, in today's outline
//   'today'    nothing before today's map shows it: shown only today
//   'rule'     shown by a rule, not by a source of its own: Home Park's houses north of the atlas of 1928 before their own first evidence (from 1925)
// (a part takes its host's class where it has no date of its own)
export function evidenceOf(r) {
  if (r.nbhd) return 'rule';
  if (r.from !== 'osm') return 'picture';
  if (!r.undated) return 'dated';
  return r.seenBy ? 'seen' : 'today';
}

// the old houses that overlap another building: those to leave out (returned), and the ends of
// those a later building replaced (set here). Overlap: at least 30% of the house's points (a 1 m
// grid, at most about 300 points) inside the other's outline, in a year both stand.
// How far the atlas of 1928 stands from the roofs of 1949 round a point (tools/data/atlas28_shift.json): between the four nearest points of its grid
function shift28(S, x, z) {
  if (!S) return [0, 0];
  const n = S.dx[0].length, m = S.dx.length, u = Math.min(Math.max((x - S.x0) / S.step, 0), n - 1.001), v = Math.min(Math.max((z - S.z0) / S.step, 0), m - 1.001), i = Math.floor(u), j = Math.floor(v), a = u - i, b = v - j;
  return [S.dx, S.dz].map((g) => (g[j][i] * (1 - a) + g[j][i + 1] * a) * (1 - b) + (g[j + 1][i] * (1 - a) + g[j + 1][i + 1] * a) * b);
}

function oldHousesClear(out) {
  const C = 60, cells = new Map();
  const box = (ring) => ring.reduce((b, [x, z]) => [Math.min(b[0], x), Math.min(b[1], z), Math.max(b[2], x), Math.max(b[3], z)], [1e9, 1e9, -1e9, -1e9]);
  for (const o of out) {
    if (o.partOf || o.hidden || o.sanborn || !o.polys?.length) continue;
    const b = box(o.polys[0][0]);
    o._box = b;
    for (let i = Math.floor(b[0] / C); i <= Math.floor(b[2] / C); i++) for (let j = Math.floor(b[1] / C); j <= Math.floor(b[3] / C); j++) {
      const k = i + ',' + j; if (!cells.has(k)) cells.set(k, []); cells.get(k).push(o);
    }
  }
  const drop = new Set();
  for (const h of out) {
    if (!h.sanborn || h.partOf || h.hidden) continue;
    const ring = h.polys[0][0], b = box(ring);
    const step = Math.max(1, Math.sqrt(((b[2] - b[0]) * (b[3] - b[1])) / 300));
    const pts = [];
    for (let x = b[0] + step / 2; x < b[2]; x += step) for (let z = b[1] + step / 2; z < b[3]; z += step) if (inRing(ring, x, z)) pts.push([x, z]);
    if (!pts.length) continue;
    const seen = new Set();
    let end = h.gone, by = null, when = 0;
    for (let i = Math.floor(b[0] / C); i <= Math.floor(b[2] / C); i++) for (let j = Math.floor(b[1] / C); j <= Math.floor(b[3] / C); j++) {
      for (const o of cells.get(i + ',' + j) || []) {
        if (seen.has(o)) continue; seen.add(o);
        const ob = o._box;
        if (ob[2] < b[0] || ob[0] > b[2] || ob[3] < b[1] || ob[1] > b[3]) continue;
        if (o.gone <= h.built || o.built - 0.85 >= h.gone) continue;          // never both standing
        const on = pts.filter(([x, z]) => inPolys(o.polys, x, z));
        if (on.length < pts.length * 0.3) continue;
        // (a building that went up in parts: on the ground of a later part from the year it stood whole)
        const first = o.stages?.whole && on.filter(([x, z]) => o.stages.units.some((u) => u.boxes?.some(([a, b, c, d]) => x > a && x < c && z > b && z < d))).length < pts.length * 0.3 ? o.stages.whole : o.built;
        if (first - 0.85 <= h.built) { drop.add(h); break; }
        if (first - 0.85 < end) { end = first - 0.85; by = o; when = first; }
      }
      if (drop.has(h)) break;
    }
    if (drop.has(h) || !by) continue;
    h.gone = end;
    const what = by.name && !/^(Building|House)$/.test(by.name) ? by.name : 'another building';
    h.goneText = `by ${Math.floor(when)}, when ${what} went up on its ground`;
    if (h.note) h.note = h.note.replace(/, and is shown until [^.]*\.|, until [^.]*\.|\.$/, '') + `, until ${what} went up on its ground (${Math.floor(when)}); it may have gone sooner.`;
  }
  for (const o of out) delete o._box;
  return drop;
}
