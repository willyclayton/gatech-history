// The walls of the campus's later buildings as photographs show them, side by side. Which picture shows what, and what none shows: evidence/facades/group-d.md.
//  look, wall: the building's material and its colour as photographed (sRGB)   sides: [{ p, q }]
//    p: the wall's line, left to right as one stands before it [x0, z0, x1, z1, ...]   q(L): its pieces, L the line's length
//    a piece: [pane, u0, u1, y0, y1, out?] or ['+material', u0, u1, y0, y1, out, from?]   u: metres from the left end; y: metres over the record's base
//  all(L, w): the pieces of every wall no side covers, w: { top, peak (a gable's), foot (the roof it stands on), x, z: its middle, n: its way out, bend: a curve }   min: the shortest wall drawn so   parts: { 2: { wall, look } }: a part (zone) of another colour
//    ['^material', u0, u1, y0, y1, out, deep?]: a gable, so far back into the roof
//  eave: [[material, y0, y1, out]]: bands all round the outline   plain: the walls no side covers have no windows (as photographed)
//  flush: the roof has no parapet over its eave
//  from, to: years, where a front was changed later (an array of fronts then)
const each = (n, f) => Array.from({ length: n }, (_, i) => f(i)).flat();
const along = (a, b, n, f) => each(n, (i) => f(a + ((b - a) * i) / n, a + ((b - a) * (i + 1)) / n, i));   // n equal stretches from a to b

// name: [colour, class]   class 0: the building's own wall, 1 brick, 2 concrete, 3 metal or panel, 4 glazed tile
export const MATS = {
  own: ['000000', 0], brick: ['8a4b38', 1], concrete: ['a39a88', 2], pale: ['aba598', 2], tile: ['c4c4bf', 4], white: ['c6c4bc', 3], steel: ['8b9196', 3], dark: ['3a3c3e', 3], stone: ['cfc4ab', 2], tan: ['b98a60', 1], dim: ['4b4640', 2], conc: ['bfb8a8', 2], brickm: ['8f5b4f', 1], dimgrey: ['6d6f6c', 3], darkmetal: ['4a4a46', 3], sand: ['ab9a7c', 2], greenmetal: ['6f9486', 3], redmetal: ['8f4a42', 3], slate: ['566369', 3], ochre: ['a88d6a', 2], umber: ['6f5c50', 3], solar: ['2a3038', 3], silver: ['b9bdbe', 3], timber: ['a37f4c', 3], loam: ['8f7d6e', 3],
};
// m: mullions' spacing   t: a rail so far over the foot, or (under 0) rails at that spacing   f: a bar's width   deep: how far the glass stands back   shade: share of rooms with a blind
// kind: 0 glass, 1 a screen of pierced blocks (m: a block), 2 an open ground floor, 3 glass behind level sunshades
export const PANES = {
  rib: { m: 1.55, t: 0.55, f: 0.06, deep: 0.1, glass: '2b3b47', frame: 'c4c6c3' },
  slit: { m: 0, f: 0.07, deep: 0.2, glass: '2a3036', frame: 'd6d4cc', shade: 0.45 },
  two: { m: 0.85, f: 0.07, deep: 0.2, glass: '2a3036', frame: 'b9b8b1', shade: 0.35 },
  dark: { m: 1.5, f: 0.05, deep: 0.25, glass: '20272c', frame: '3b3f42' },
  wall: { m: 1.5, t: -1.9, f: 0.07, deep: 0.05, glass: '33454f', frame: '9aa1a5' },
  green: { m: 1.5, t: -1.3, f: 0.08, deep: 0.05, glass: '3c5a5c', frame: 'b9c2c2' },
  black: { m: 1.5, t: -1.5, f: 0.05, deep: 0.02, glass: '151b22', frame: '2a2f35', shade: 0 },
  fins: { m: 1.5, f: 0.06, deep: 0.05, glass: '3e5356', frame: 'd9dcd9', kind: 3 },
  screen: { m: 0.31, deep: 0, glass: '1c1d1e', frame: 'a39b8b', kind: 1 },
  open: { deep: 0, kind: 2 },
  big: { m: 1.55, t: -1.6, f: 0.07, deep: 0.15, glass: '2f3a40', frame: 'bdb9ab', shade: 0 },
  ribs: { m: 1.3, f: 0.09, deep: 0.08, glass: '35474f', frame: 'a9aaa6', shade: 0.2 },
  blue: { m: 1.45, t: 0.6, f: 0.05, deep: 0.15, glass: '2c3e50', frame: '6d6a68', shade: 0.15 },
  frost: { m: 1.5, t: -0.6, f: 0.05, deep: 0, glass: '7e9a96', frame: 'c4ceca', shade: 0 },
  dark1: { m: 0, f: 0.06, deep: 0.22, glass: '232a30', frame: '3a3a38', shade: 0.15 },
  slit2: { m: 0, f: 0.06, deep: 0.25, glass: '2c3a42', frame: '8f9290', shade: 0.25 },
  sash: { m: 0, t: 0.8, f: 0.07, deep: 0.16, glass: '2e3a42', frame: 'bdbbb3', shade: 0.4 },
  pair: { m: 0.95, t: 0.55, f: 0.07, deep: 0.16, glass: '2e3a42', frame: '8d8c86', shade: 0.35 },
  tall: { m: 1.05, t: -1.25, f: 0.07, deep: 0.15, glass: '2b5558', frame: 'c0c2bc', shade: 0.15 },
  mint: { m: 1.25, t: -1.0, f: 0.09, deep: 0.05, glass: '5f7f78', frame: 'cfd4d2', shade: 0.3 },
  leaded: { m: 0.52, t: -0.75, f: 0.06, deep: 0.16, glass: '27343c', frame: '6f7672', shade: 0.15 },
  school: { m: 1.15, t: -1.3, f: 0.07, deep: 0.18, glass: '28323a', frame: '5b5a55', shade: 0.25 },
  front: { m: 3.1, t: -2.1, f: 0.06, deep: 0.04, glass: '45616e', frame: '8f979b', shade: 0 },
  strip: { m: 0, t: 0, f: 0.05, deep: 0.12, glass: '2a2e30', frame: '55554f', shade: 0 },
};

// Skiles, 1959: three floors of ribbon glass between bands of white tile, on columns where the ground falls away; brick ends
const skiles = (cols) => (L) => [
  ...[[-2.75, -1.35], [0.95, 2.35], [4.65, 6.05]].map(([a, b]) => ['+tile', 0.9, L - 0.9, a, b, 0.75]), ...[[-1.35, 0.95], [2.35, 4.65], [6.05, 8.65]].map(([a, b]) => ['rib', 0.9, L - 0.9, a, b]),
  ['+white', 0, L, 9.3, 9.75, 1.3], ['+own', 0, 0.9, -8, 9.3, 0.8], ['+own', L - 0.9, L, -8, 9.3, 0.8],
  ...(cols ? [['open', 0.9, L - 0.9, -7.5, -2.75], ...each(Math.floor((L - 4) / 8.2) + 1, (i) => [['+white', 2.4 + i * 8.2, 2.85 + i * 8.2, -8, -2.75, 0.45]])] : [])];
const skilesEnd = (n, y) => (L) => along(2, L - 2, n, (a, b) => y.map((v) => ['two', (a + b) / 2 - 0.75, (a + b) / 2 + 0.75, v, v + 1.55]));

// Van Leer, 1961: the south front, three floors of pierced concrete blocks between piers, with a bay of windows under a hood in every second place, over columns; the east wall brick with slits
const vanLeer = (L) => {
  const Y = [[-1.0, 2.2], [2.3, 5.45], [5.55, 8.7]], win = [10.3, 29, 47.7], pier = [19.65, 38.35], out = [['+concrete', 0, L, -1.85, -1.0, 0.3], ['+concrete', 0, L, 8.7, 9.15, 0.4], ['+concrete', 0, 0.8, -6, 8.7, 0.32], ['+concrete', L - 0.8, L, -6, 8.7, 0.32]], cut = [0.8, L - 0.8];
  for (const p of pier) { out.push(['+concrete', p - 0.35, p + 0.35, -6, 8.7, 0.3]); cut.push(p - 0.35, p + 0.35); }
  for (const w of win) { cut.push(w - 1.75, w + 1.75); for (const s of [-1.75, 1.35]) out.push(['+concrete', w + s, w + s + 0.4, -6, 8.7, 0.3]); for (const [a, b] of Y) out.push(['two', w - 1.35, w + 1.35, a + 0.5, b - 0.45], ['+pale', w - 1.75, w + 1.75, b - 0.45, b - 0.15, 1.35]); }
  cut.sort((a, b) => a - b);
  for (let i = 0; i < cut.length; i += 2) for (const [a, b] of Y) out.push(['screen', cut[i], cut[i + 1], a, b, 0.2]);
  out.push(...[[2.25], [5.5]].map(([y]) => ['+dark', 0, L, y - 0.05, y + 0.05, 0.36]), ['dark', 0.8, L - 0.8, -6, -1.85]);
  return out;
};
const vanLeerEast = (L) => [['+concrete', 0, L, -1.85, -1.0, 0.12], ['+concrete', 0, L, 8.7, 9.15, 0.3], ['+concrete', 0, 0.8, -6, 8.7, 0.3], ...[[-1.0, 2.2], [2.3, 5.45], [5.55, 8.7]].flatMap(([a, b], k) => [['screen', 0.8, 4.2, a, b, 0.1], ...along(7, L - 1, 14, (u) => [['slit', u + (k % 2) * 1.2, u + (k % 2) * 1.2 + 0.42, a + 0.1, b - 0.1]])]),
  ['dark', 0.8, L - 0.6, -6, -1.85], ...along(6.5, L, 7, (u) => [['+concrete', u, u + 0.7, -6, -1.85, 0.15]])];

// Boggs, 1970: brick; on the long sides six bays between piers, blank under a concrete beam at each floor, and at their ends three rows of paired slits; stair towers with one long beam
const boggs = (flip, foot = -4) => (L) => {
  const m = (a) => a.map((q) => (flip ? [q[0], L - q[2], L - q[1], ...q.slice(3)] : q)), t = 13.2, w = 8.3, a = t + w, b = L - t - w;
  const slits = (u) => [0.9, 2.5, 4.9, 6.5].flatMap((x) => [[0.9, 3.1], [5.0, 7.2], [9.1, 11.3]].map(([p, q]) => ['slit', u + x, u + x + 0.62, p, q]));
  return m([['+pale', 0.3, t - 0.5, 12.9, 13.9, 0.5], ['+pale', L - t + 0.5, L - 0.3, 12.9, 13.9, 0.5], ...slits(t), ...slits(b),
    ...along(a, b, 6, (p, q) => [2.9, 6.6, 10.3].map((y) => ['+pale', p + 0.5, q - 0.05, y, y + 0.55, 0.3])), ...each(7, (i) => [['+own', a + ((b - a) * i) / 6 - 0.05, a + ((b - a) * i) / 6 + 0.5, foot, 13.7, 0.5]])]);
};

// the library, 1953: its south front to the plaza, two tall storeys, six wide windows in pale frames between brick, a slab between with a rail, a deep flat eave; the north side glass from end to end over a recessed ground floor
const gilbertSouth = (L) => [['+white', 0, L - 4, 5.7, 6.2, 1.6], ['+white', -0.6, L + 0.6, 13.25, 13.85, 1.6], ...along(2.4, L - 2.4, 6, (a, b) => { const m = (a + b) / 2, w = 2.35; return [[-4, 5.7], [6.2, 13.0]].flatMap(([y0, y1]) => [['big', m - w, m + w, y0, y1], ['+pale', m - w - 0.3, m - w, y0, y1, 0.16], ['+pale', m + w, m + w + 0.3, y0, y1, 0.16]]); })];
const gilbertNorth = (L) => [['big', 0.7, L - 0.7, 0.4, 6.1], ['big', 0.7, L - 0.7, 7.0, 13.0], ['+concrete', 0.4, L - 0.4, 6.1, 7.0, 0.25], ['+concrete', 0.4, L - 0.4, -0.5, 0.4, 0.5], ['+concrete', 0, L, 13.0, 13.8, 0.3], ['big', 6, L - 0.7, -6, -0.5]];

// Crosland Tower, 1968: brick masses with a strip of glass, floor over floor, in each notch between them; the south side given glass behind sunshades in the rebuilding opened in 2019
const strip = (y0, y1) => (L) => [['dark', 0.12, L - 0.12, y0, y1], ...each(Math.floor((y1 - y0) / 3.35), (i) => [['+pale', 0.12, L - 0.12, y0 + i * 3.35 - 0.2, y0 + i * 3.35 + 0.25, 0.14]])];
const shaded = (y0, n, y1) => (L) => [...each(n, (i) => [['fins', 0.2, L - 0.2, y0 + i * 3.4 + 0.35, y0 + i * 3.4 + 3.4, 0.35], ['+white', 0.1, L - 0.1, y0 + i * 3.4, y0 + i * 3.4 + 0.35, 0.5]]), ['+white', 0.1, L - 0.1, y0 + n * 3.4, y0 + n * 3.4 + 0.3, 0.5], ['dark', 0.6, L - 0.6, -4, y0 - 0.1]];

// Clough, 2011, from Tech Green: tan brick with two rows of ribbon windows, bays of grey metal and one of glass, a glass ground floor
const cloughWest = (L) => { const box = [[24.5, 29.5], [45, 51]], g = [66, 77], cut = [0.6, ...box.flat(), ...g, L - 9.5], out = [];
  for (let i = 0; i < cut.length; i += 2) out.push(['dark', cut[i] + 1, cut[i + 1] - 0.6, 5.7, 7.0], ['dark', cut[i] + 1, cut[i + 1] - 0.6, 3.6, 4.9], ['+steel', cut[i] + 1, cut[i + 1] - 0.6, 7.0, 7.12, 0.7], ['+steel', cut[i] + 1, cut[i + 1] - 0.6, 4.9, 5.02, 0.7]);
  for (const [a, b] of box) out.push(['+steel', a, b, 0.2, 9.4, 1.2]);
  return [...out, ['wall', ...g, -5, 9.6, 0.6], ['+steel', L - 9.5, L, 0.8, 9.2, 0.9], ['dark', 0.6, 65.8, -9, 0.2], ['dark', 77.2, L - 0.4, -7, 0.2], ['+pale', 0, L, 0.2, 0.5, 0.15]]; };
const cloughSouth = (L) => [['wall', 0.2, L - 0.2, 0.9, 12.6, 0.3], ['+steel', 0, L, 0.4, 0.9, 0.5], ['dark', 0.6, L - 0.4, -6, 0.4], ['+steel', -1.2, L + 0.6, 12.9, 13.4, 2.2]];

// Klaus, 2006, the long curve: brick with tall slits, a storey of windows between white columns, then glass behind sunshades, and a slatted eave
const klaus = (L) => [...along(2, L - 1, 24, (a) => [['slit', a, a + 0.6, -4.5, -0.4], ['+white', a - 0.45, a + 0.45, 0.6, 5.0, 0.35]]), ['big', 0.3, L - 0.3, 0.9, 4.8], ['+white', 0, L, 0.5, 0.9, 0.2], ['+white', 0, L, 4.8, 5.7, 0.45],
  ['frost', 0, L, 5.7, 6.9, 0.3], ['fins', 0, L, 6.9, 9.4, 0.3], ['frost', 0, L, 9.4, 10.6, 0.3], ['fins', 0, L, 10.6, 13.2, 0.3], ['frost', 0, L, 13.2, 14.2, 0.3], ['+white', 0, L, 14.35, 14.6, 1.9]];

// the Manufacturing Research Center, 1990: brick with a dark ribbon to each floor between pale lines; its north end black glass with a clear bay in the middle
const marc = (L) => [[5.7, 6.8], [1.9, 3.0], [-1.9, -0.8], [-5.7, -4.6]].flatMap(([a, b]) => [['black', 0, L, a, b, 0.05], ['+pale', 0, L, a - 0.28, a, 0.12], ['+pale', 0, L, b, b + 0.22, 0.12]]);
const marcNorth = (L) => [['black', 1.6, L * 0.36, -7, 10, 0.25], ['wall', L * 0.36, L * 0.64, -7, 10, 0.25], ['black', L * 0.64, L - 1.6, -7, 10, 0.25], ['+pale', 0, 1.6, -7, 9.4, 0.1], ['+pale', L - 1.6, L, -7, 9.4, 0.1]];

// Baker, 1969: brick between broad brick piers, a pale line at each floor, narrow dark windows in fours at the top and the foot and in pairs between, under a deep eave
const baker = (L) => { const four = (m, y0, y1, n = 4) => each(n, (i) => [['dark1', m + (i - n / 2) * 1.0 + 0.12, m + (i - n / 2) * 1.0 + 0.88, y0, y1]]); const c = [L * 0.17, L * 0.5, L * 0.83];
  return [...c.flatMap((m, i) => [...four(m, 7.7, 10.4), ...four(m, -2.3, 0.3), ...(i === 1 ? [] : four(m, 2.8, 5.1, 2))])]; };

// the Centennial Research Building, 1984: its curved sides brick with pale bands over and under a ribbon to each floor; its straight ends a deep concrete frame, four bays, brick and glass set back in it
const crb = (L) => [...each(6, (k) => { const y = 0.45 + k * 3.72; return [['ribs', 0, L, y + 1.55, y + 2.75, 0.06], ['+pale', 0, L, y + 1.05, y + 1.5, 0.1], ['+pale', 0, L, y + 2.8, y + 3.2, 0.1]]; }), ['+concrete', 0, L, 22.3, 23.6, 0.15]];
const crbEnd = (L) => [...along(0, L, 4, (a) => [['+concrete', a - 0.55, a + 0.65, -3, 23.6, 0.8]]), ['+concrete', L - 0.65, L + 0.55, -3, 23.6, 0.8], ...each(6, (k) => [['+concrete', 0, L, 0.2 + k * 3.72, 1.2 + k * 3.72, 0.78], ['dark', 0.6, L - 0.6, k * 3.72 + 2.0, k * 3.72 + 3.55, 0.05]]), ['+concrete', 0, L, 22.4, 23.6, 0.8]];

// Mason, 1969: pale concrete, four narrow windows to a bay between ribs; the tower's foot and the low wing's ground floor brick between the ribs
const mason = (bay, floors, foot, top) => (L) => { const n = Math.max(1, Math.round(L / bay)); return [...along(0, L, n, (a, b) => { const g = (b - a - 1.0) / 4; return [['+conc', a - 0.3, a + 0.3, -7, top - 1.2, 0.35], ['+brickm', a + 0.3, b - 0.3, -7, foot, 0.04], ...floors.flatMap((y) => each(4, (i) => [['slit2', a + 0.5 + i * g + 0.18, a + 0.5 + (i + 1) * g - 0.18, y, y + 1.95]]))]; }), ['+conc', L - 0.3, L + 0.3, -7, top - 1.2, 0.35], ['+conc', -0.3, L + 0.3, top - 1.2, top + 0.1, 0.4], ['+conc', 0, L, foot, foot + 0.45, 0.2]]; };
const masonTower = mason(7.6, [5.6, 9.6, 13.4, 17.2, 21.0], 4.0, 24.3), masonWing = mason(7.4, [5.6], 4.6, 9.3);

// Howey, 1967: the north wing three ribbons in brick; the south side blank brick over a colonnade of brick piers under a concrete beam
const howeyNorth = (L) => [[5.5, 7.5], [2.0, 3.8], [-1.8, 0.1]].flatMap(([a, b]) => [...along(0.8, L - 0.8, 6, (p, q) => [['dark', p + 0.2, q - 0.2, a, b]]), ['+pale', 0.6, L - 0.6, a - 0.16, a, 0.12]]);
const howeySouth = (L) => [['open', 0, L, -3, 3.1], ['+concrete', -0.6, L + 0.6, 3.1, 4.0, 1.2], ...along(0.4, L + 2.6, Math.round((L + 2.2) / 4.6), (a) => [['+own', a, a + 0.9, -3, 3.1, 1.0]])];
const howeyTower = (L) => each(4, (i) => [[18.6, 20.4], [14.6, 16.4]].map(([a, b]) => ['slit', 1.6 + i * 1.75, 2.3 + i * 1.75, a, b]));

// GTRI on 14th Street, 1995: five floors of broad windows in rosy concrete over a tall glass ground floor behind round columns
const gtri = (n) => (L) => along(0.6, L - 0.6, n, (a, b) => [...each(5, (k) => [['blue', a + 0.7, b - 0.7, 8.6 + k * 3.65, 10.7 + k * 3.65]]), ['big', a + 0.3, b - 0.3, -3, 6.6], ['+own', a - 0.35, a + 0.35, -3, 6.8, 0.6]]);

// the brick residence halls of 1969 (tall fins, a pale fascia) and 1972 (windows in pairs, a dark metal fascia)
const fins69 = (top, blank = 0) => (L) => { const m = Math.round((L - blank - 0.8) / 1.95), a0 = blank + 0.4; return [...along(a0, L - 0.4, m, (a, b) => [['strip', a + 0.5, b - 0.1, -1.6, top - 1.35], ['+own', a - 0.05, a + 0.5, -2.5, top - 1.35, 0.45], ...floors(0.35, 2.75, 0, 6).map(([y]) => y).filter((y) => y < top - 4.2).map((y) => ['+dimgrey', a + 0.5, b - 0.1, y + 1.95, y + 2.75, 0.13])])]; };
const pairs72 = (top) => (L) => [...along(0.5, L - 0.5, Math.max(1, Math.round((L - 1) / 3.05)), (a, b) => { const m = (a + b) / 2; return [6.0, 3.25, 0.5].flatMap((y) => [['dark1', m - 0.95, m - 0.12, y, y + 1.75], ['dark1', m + 0.12, m + 0.95, y, y + 1.75]]); })];

// rows of windows: n bays about `bay` apart, each window w wide, `up`: [foot, height] of every row that fits under the roof
const rows = (L, w, bay, wide, kind, up, end = 0.8, lintel) => along(end, L - end, Math.max(1, Math.round((L - 2 * end) / bay)), (a, b) => { const m = (a + b) / 2; return up.filter(([y, h]) => y + h < w.top - 0.3).flatMap(([y, h]) => [[kind, m - wide / 2, m + wide / 2, y, y + h], ...(lintel ? [['+' + lintel, m - wide / 2 - 0.1, m + wide / 2 + 0.1, y - 0.18, y, 0.12], ['+' + lintel, m - wide / 2 - 0.1, m + wide / 2 + 0.1, y + h, y + h + 0.22, 0.08]] : [])]); });
const floors = (y0, step, h, n = 12) => Array.from({ length: n }, (_, i) => [y0 + i * step, h]);

// Bunger-Henry, 1964: three floors of windows between deep upright fins, four to a bay, in a concrete frame over an arcade with a brick wall behind it
const bunger = (L, w) => w.top > 15 ? [] : along(0, L, Math.max(1, Math.round(L / 7.9)), (a, b) => { const g = (b - a - 1.1) / 4;
  return [['open', a + 0.5, b - 0.5, -8, 2.5, 0.02], ['+conc', a - 0.5, a + 0.5, -8, 2.9, 0.3], ['+conc', a, b, 2.5, 3.5, 0.3], ['+conc', a + 0.5, a + 0.95, 1.9, 2.5, 0.28], ['+conc', b - 0.95, b - 0.5, 1.9, 2.5, 0.28], ...[4.1, 7.5, 10.9].flatMap((y) => [...each(4, (i) => [['dark1', a + 0.55 + i * g + 0.12, a + 0.55 + (i + 1) * g - 0.12, y + 0.55, y + 2.05], ['+dimgrey', a + 0.55 + i * g + 0.12, a + 0.55 + (i + 1) * g - 0.12, y, y + 0.55, 0.05]]), ...each(5, (i) => [['+conc', a + 0.55 + i * g - 0.08, a + 0.55 + i * g + 0.08, y - 0.15, y + 2.3, 0.75]])])]; }).concat([['+conc', -0.2, L + 0.2, 13.3, 13.9, 0.5]]);

// the College of Computing, 1989: tan brick, a dark ribbon set deep under the roof between corner piers, a row of small square windows with a tile over each, an open ground floor under a pale band
const computing = (L, w) => w.top > 15 ? (L > 9 && w.foot < 0 ? [['dark', L / 2 - 2.4, L / 2 + 2.4, 5.6, 11, 0.05], ...each(6, (i) => [['+redmetal', L / 2 - 2.4, L / 2 + 2.4, 5.8 + i * 0.9, 5.98 + i * 0.9, 0.3]])] : []) : L < 5 ? [] : [['dark', 1.4, L - 1.4, 10.1, 12.3], ['+pale', 1.2, L - 1.2, 9.85, 10.1, 0.12], ['+pale', 0, L, 13.2, 13.65, 0.12], ...rows(L, w, 3.1, 1.05, 'dark1', [[6.2, 1.1]], 1.4), ...rows(L, w, 3.1, 0.5, 'dark1', [[8.35, 0.5]], 1.4), ['+pale', 0, L, 4.2, 4.8, 0.2], ['open', 1.4, L - 1.4, -8, 4.2, 0.02], ...along(1.4, L - 1.4, Math.max(1, Math.round(L / 7)), (a) => [['+own', a - 0.4, a + 0.4, -8, 4.2, 0.15]])];

// Whitaker, 2002, on Ferst Drive: the bend a white grid of green glass over a brick foot, under a white trellis; then a glass stair and level ribbons between metal shades
const whitakerBend = (L) => [['mint', 0.3, L - 0.3, 5.0, 16.6, 0.25], ...along(0.3, L - 0.3, 14, (a) => [['+white', a - 0.07, a + 0.07, 5.0, 17.2, 0.6]]), ...[5.0, 8.9, 12.8, 16.6].map((y) => ['+white', 0, L, y - 0.15, y + 0.15, 0.45]), ['+white', 0, L, 4.3, 4.85, 0.3], ...along(1, L - 1, 6, (a, b) => [['pair', a + 1.3, b - 1.3, 0.9, 3.7]]), ['+white', 0, L, 18.6, 18.9, 2.4], ...along(0.3, L - 0.3, 7, (a) => [['+white', a - 0.08, a + 0.08, 17.2, 18.6, 0.3]])];
const whitakerSouth = (L) => [['mint', 0.2, 4.6, 0, 19, 0.5], ['+steel', 4.6, 7, -3, 19.5, 0.9], ...each(4, (k) => [['ribs', 7, L, 1.4 + k * 4.1, 3.2 + k * 4.1, 0.1], ['+steel', 7, L, 3.2 + k * 4.1, 3.35 + k * 4.1, 0.7], ['+steel', 7, L, 2.3 + k * 4.1, 2.4 + k * 4.1, 0.5], ['frost', 7, L, 3.35 + k * 4.1, 5.3 + k * 4.1, 0.12]])];

// the biotechnology quarter's brick, 1999 to 2003 (Petit, Ford): bays of tall green glass in pale frames between brick piers, a low ground floor, a white metal edge
const biotech = (L, w) => { if (w.top < 9 || L < 4) return []; if (w.foot > 0) return [['+white', 0, L, w.top - 1.0, w.top, 0.3]]; const t = Math.min(w.top, 14) - 1.9, n = Math.max(1, Math.round((L - 1) / 5.6)); return [['+white', 0, L, w.top - 1.15, w.top + 0.05, 0.3], ...along(0.5, L - 0.5, n, (a, b) => { const m = (a + b) / 2, h = Math.min(1.75, (b - a) / 2 - 0.7); return [['tall', m - h, m + h, 1.5, t], ['+pale', m - h - 0.25, m - h, 1.3, t + 0.25, 0.12], ['+pale', m + h, m + h + 0.25, 1.3, t + 0.25, 0.12], ['+pale', m - h, m + h, t, t + 0.25, 0.12], ['+pale', m - h, m + h, 1.25, 1.5, 0.12], ['tall', m - h, m + h, -2.4, 0.4]]; }), ['+pale', 0, L, 0.7, 0.95, 0.07]]; };

// Love, 2000: four floors of ribbons in grey concrete panels between pilasters; the laboratory at the south end brick
const love = (L, w) => w.z > -424 ? (w.foot < 0 && L > 14 ? [['ribs', 1.5, L - 1.5, 5.2, 7.0], ['+white', 1.2, L - 1.2, 7.0, 7.25, 0.3], ['+white', 1.2, L - 1.2, 4.2, 5.2, 0.12], ['+conc', 1.2, L - 1.2, -6, 4.2, 0.1]] : []) : along(0, L, Math.max(1, Math.round(L / 7.6)), (a, b) => [...(w.top < 25 ? floors(1.3, 3.9, 1.9, 5).filter(([y, h]) => y + h < Math.min(w.top, 17) - 0.3).map(([y, h]) => ['ribs', a + 0.8, b - 0.5, y, y + h]) : []), ['+conc', a - 0.05, a + 0.6, -8, Math.min(w.top, 17.5), 0.35]]);

// Knight, 1968: brick; the north end with one tall strip of glass in a pale frame over the door; the west side a brick foot and, over it, upright concrete fins with dark glass between
const knightNorth = (L) => [['dark', L / 2 - 1.3, L / 2 + 1.3, 4.0, 11.6], ['+white', L / 2 - 1.65, L / 2 - 1.3, 3.4, 11.9, 0.15], ['+white', L / 2 + 1.3, L / 2 + 1.65, 3.4, 11.9, 0.15], ['+white', L / 2 - 1.65, L / 2 + 1.65, 11.6, 11.9, 0.15], ['+white', L / 2 - 1.3, L / 2 + 1.3, 8.2, 8.6, 0.12], ['+conc', -1.2, L + 1.2, 2.7, 3.4, 2.2], ['+conc', -0.9, -0.5, -4, 2.7, 2.0], ['+conc', L + 0.5, L + 0.9, -4, 2.7, 2.0], ['dark', 0.3, L - 0.3, -3, 2.7]];
const knightWest = (L) => [['strip', 0.3, L - 0.3, 5.6, 12.0], ...along(0, L, Math.round(L / 1.9), (a) => [['+conc', a - 0.16, a + 0.16, 5.3, 12.3, 0.9]]), ['+conc', 0, L, 4.9, 5.3, 0.9]];

// the Ferst Center, 1992: a brick gable with a great round-headed window over the doors, low windows on either side
const ferst = (L) => { const c = 19.7; return [['+own', c - 5.6, c + 5.6, -4, 7.3, 0.9], ['^own', c - 5.6, c + 5.6, 7.3, 13.4, 0.9], ...each(9, (i) => { const u = -2.6 + (i * 5.2) / 9, m = u + 5.2 / 18; return [['tall', c + u, c + u + 5.2 / 9, 2.9, 6.0 + Math.sqrt(2.6 ** 2 - m * m), 1.0]]; }), ['+dark', c - 2.6, c + 2.6, 2.2, 2.9, 1.1], ['+greenmetal', c - 2.4, c + 2.4, -3, 2.2, 0.98], ['dark', c - 2.1, c + 2.1, -3, 2.0, 1.02], ...[2.5, 6, 9.5, 28, 31.5, 35].map((u) => ['pair', u - 1.1, u + 1.1, 0.6, 2.2])]; };

// the Graduate Living Center, 1992: orange brick; every bay a gable, a glazed oriel up its middle, small windows either side, pale bands over the open ground floor and under the top one
const graduate = (L, w) => { const y = floors(4.3, 3.15, 1.45, 5); if (w.bend || w.foot > 0) return []; return [['+sand', 0, L, 3.0, 3.6, 0.15], ['+sand', 0, L, 16.3, 16.75, 0.15], ...(L < 7 ? rows(L, w, 2.6, 1.1, 'pair', y) : [...(L < 12 ? [['+sand', 0, L, w.top - 0.75, w.top - 0.45, 0.2]] : []), ...along(0, L, Math.round(L / 9.6), (a, b) => { const m = (a + b) / 2; return [...y.flatMap(([v, h], k) => [m - 3.6, m - 2.3, m + 2.3, m + 3.6].map((u) => ['sash', u - 0.5, u + 0.5, v, v + h])), ...y.slice(0, 4).flatMap(([v]) => [['pair', m - 1.25, m + 1.25, v - 0.1, v + 1.9, 0.7], ['+sand', m - 1.35, m + 1.35, v - 1.2, v - 0.1, 0.7]]), ['+sand', m - 1.35, m + 1.35, 15.65, 16.0, 0.75], ['open', a + 0.9, b - 0.9, -6, 2.6, 0.02]]; })])]; };

// Center Street, 1996: brick with tan bands at every floor, small windows in the straight walls, wide ones in the round turrets, the top floor tan
const center = (L, w) => { const y = floors(0.8, 3.0, 1.55, 5).filter(([a, h]) => a + h < w.top - 0.6); return [...y.flatMap(([v]) => [['+sand', 0, L, v - 0.35, v - 0.17, 0.06], ['+sand', 0, L, v + 1.62, v + 1.8, 0.06]]), ['+sand', 0, L, -4, 0.2, 0.08], ...(w.bend || L < 4 ? y.flatMap(([v]) => [['pair', Math.max(0.3, L / 2 - 1.5), Math.min(L - 0.3, L / 2 + 1.5), v - 0.1, v + 1.65, 0.08]]) : rows(L, w, 3.1, 1.05, 'sash', y, 0.8, 'sand'))]; };

// Eighth Street, 1996: red brick, small sash windows, a pale band under the top floor; the gabled ends with a stone bay of windows up the middle
const eighth = (L, w) => { const y = floors(0.9, 3.05, 1.6, 4), end = L > 7.5 && L < 17, m = L / 2; return [['+sand', 0, L, 9.3, 9.55, 0.08], ['+sand', 0, L, -0.1, 0.1, 0.08], ...(end ? [...y.slice(0, 3).flatMap(([v]) => [['pair', m - 0.95, m + 0.95, v - 0.2, v + 1.9, 0.5], ['+sand', m - 0.95, m + 0.95, v + 1.9, v + 2.85, 0.5]]), ['+sand', m - 1.55, m - 0.95, -3, 9.2, 0.55], ['+sand', m + 0.95, m + 1.55, -3, 9.2, 0.55], ['pair', m - 1.35, m + 1.35, 10.2, 11.8], ...(L > 9 ? [1.6, L - 1.6].flatMap((u) => y.map(([v, h]) => ['sash', u - 0.45, u + 0.45, v, v + h])) : [])] : rows(L, w, 2.9, 1.0, 'sash', y, 0.8))]; };

// Crecine, 1996: brick on a foot with dark courses, windows in threes with pale bands under them, a green metal eave
const crecine = (L, w) => { const y = floors(4.6, 3.0, 1.6, 4), t = Math.min(w.top, 15.3); return [['+greenmetal', -0.3, L + 0.3, w.top - 0.55, w.top + 0.1, 0.7], ...(w.foot > 0 ? [] : [...[0.6, 1.5, 2.4].map((v) => ['+dimgrey', 0, L, v, v + 0.28, 0.03]), ['+sand', 0, L, 3.5, 3.75, 0.1]]), ...(w.bend ? y.map(([v]) => ['big', 0.4, L - 0.4, v - 0.3, v + 1.9]) : rows(L, { top: t }, 3.4, 1.9, 'pair', [[1.0, 1.4], ...y], 0.7, 'sand'))]; };

// the east campus halls of 1961: brick, a row of low windows to each of four floors under thin dark hoods, blank ends
const halls61 = (L, w) => L < 15 ? [] : along(0.8, L - 0.8, Math.round((L - 1.6) / 3.65), (a, b) => { const m = (a + b) / 2; return floors(1.0, 2.75, 1.25, 4).flatMap(([y, h]) => [['pair', m - 1.2, m + 1.2, y, y + h], ['+dark', m - 1.4, m + 1.4, y + h + 0.05, y + h + 0.17, 0.55]]); });

// Architecture West, 1980: ribbons of glass between ribbed concrete, round columns standing free before them, a deep edge beam
const archWest = (L, w) => [...[[-6, 3.4], [5.3, 8.0], [9.5, 12.1]].map(([a, b]) => ['dark', 0.4, L - 0.4, a, b]), ['+concrete', 0, L, 3.4, 5.3, 0.25], ['+concrete', 0, L, 8.0, 9.5, 0.25], ['+conc', -1.4, L + 1.4, 12.2, 13.4, 1.6], ...along(0.8, L - 0.8, Math.max(1, Math.round(L / 9)), (a) => [['+conc', a - 0.28, a + 0.28, -8, 12.2, 1.55, 0.95]])];
// Architecture East, 1952: brick wings; long bands of windows under a thin white roof
const archEast = (L, w) => w.top > 13 || L < 8 ? [] : [['+white', -0.1, L + 0.1, w.top - 0.3, w.top + 0.12, 0.35], ...(w.top > 9 ? [['ribs', 1, L - 1, 7.4, 10.4], ['ribs', 1, L - 1, 1.2, 4.6]] : [['ribs', L * 0.55, L - 1, 3.2, 6.2]])];

// the Engineered Biosystems Building, 2015, its north side: brick with tall windows two floors high and square ones over them; a glass front with black fins standing out from it; a grey metal tower
const ebbBrick = (L) => [['+pale', 0, L, 19.9, 20.4, 0.1], ...each(6, (i) => [['wall', 5 + i * 3.4, 6.9 + i * 3.4, 9.0, 15.4], ['wall', 5 + i * 3.4, 6.9 + i * 3.4, 17, 18.8]]), ['wall', 7, 21, -2, 4.6], ['+dark', 6.6, 21.4, 4.6, 5.0, 0.8], ['wall', 25.6, 26.8, 6, 15.4]];
const ebbGlass = (L) => [['+dimgrey', 0, 2.6, 5, 19.2, 0.5], ['wall', 2.6, L - 0.4, 5.4, 18.4, 0.5], ...each(14, (i) => [['+dark', 6 + i * 1.75, 6.14 + i * 1.75, i % 3 ? 11.5 : 7, 18.2, 1.0]]), ['+steel', 0, L + 1, 18.9, 19.1, 2.6], ['+dark', 0, L, 4.8, 5.4, 0.6], ['dark', 0.4, L - 0.4, -4, 4.8]];
const ebbTower = (L) => [['+dimgrey', 0, L, 4, 20.3, 0.15], ['wall', L * 0.55, L - 0.6, 5, 19.4, 0.25], ['+steel', -1.5, L + 1.5, 20.6, 20.8, 2.2]];

// the Student Center of 1970, till its rebuilding began (photographs of 2007 and 2016; `H`: its roof over the base): the plaza side has a blank top but for slits in twos to fours,
// a pale band, glass set back behind a balcony, and doors under it, all between two brick towers; the south end and the ends past the towers are blank brick
const SC = 9.1, scSlits = [2, 3, 4, 3, 2, 3, 4, 3];
const scPlaza = (L) => { const a = 23.6, b = 57, H = SC; return [['+pale', a, b, H - 6.0, H - 4.9, 0.35], ['ribs', a + 1.5, b - 1, H - 8.0, H - 6.4], ['+pale', a, b, H - 10.4, H - 9.3, 1.3], ['+steel', a, b, H - 8.35, H - 8.27, 1.25], ['+steel', a, b, H - 8.8, H - 8.74, 1.25], ['big', a + 1.5, b - 1, H - 13.5, H - 10.5],
  ...scSlits.flatMap((n, i) => each(n, (k) => [['dark1', a + 1.6 + i * 4.1 + k * 0.8, a + 1.92 + i * 4.1 + k * 0.8, H - 4.3, H - 2.4]])), ['+pale', 62.8, L - 1, H - 6.0, H - 4.9, 0.35], ...each(4, (k) => [['dark1', 65 + k * 0.8, 65.32 + k * 0.8, H - 4.3, H - 2.4]])]; };
// the Commons: low brick walls; its door on the plaza between two brick piers under a white trellis (photographs of 2016 and 2019)
const commons = (L) => [['big', 1.2, 10.8, -0.6, 3.6], ...each(9, (i) => [['+white', 0.6 + i * 1.33, 0.75 + i * 1.33, 4.3, 4.55, 2.6]]), ['+white', 0.4, 11.6, 3.75, 4.25, 2.2], ['+own', 1.0, 2.2, -1.6, 3.7, 1.9], ['+own', 9.8, 11, -1.6, 3.7, 1.9]];
// the Flag Building's north gable: a great round window of small panes in blank brick (photograph of 2005), drawn in level strips
const flagNorth = (L) => { const m = L * 0.45, y = 5.3, r = 2.1, n = 12; return each(n, (i) => { const a = -r + (2 * r * i) / n, b = a + (2 * r) / n, h = Math.sqrt(Math.max(0, r * r - ((a + b) / 2) ** 2)); return [['leaded', m - h, m + h, y + a, y + b]]; }); };

// Technology Square, 2003: shopfronts, brick with windows in pairs between pale bands, a pale top storey under a slatted eave; `step`: storey to storey, `t`: the brick's own top where a tower stands on it
const square = (step, eave = 1.3) => (L, w) => { if (L < 4) return []; if (w.foot > 0 && w.top - w.foot < 5) return []; const t = w.top - 4.1, n = Math.max(1, Math.round((L - 0.8) / 3.6)), f0 = w.foot > 0 ? w.foot : -9; return [
  ...(f0 < 0 ? [...along(0.6, L - 0.6, Math.max(1, Math.round((L - 1.2) / 6.6)), (a, b) => [['dark', a + 0.45, b - 0.45, -6, 4.6]]), ['+pale', 0, L, 4.9, 5.4, 0.15]] : []),
  ...along(0.4, L - 0.4, n, (a, b) => { const m = (a + b) / 2; return [...floors(6.5, step, 1.75, 14).filter(([y, h]) => y + h < t - 0.4), [t + 1.0, 1.9]].map(([y, h]) => ['pair', m - 1.15, m + 1.15, y, y + h, 0.16]); }), ['+pale', 0, L, t, t + 0.3, 0.2], ['+white', 0, L, t + 0.3, w.top, 0.06], ['+white', -0.4, L + 0.4, w.top - 0.05, w.top + 0.15, eave]]; };
const prow = (y0, y1) => (L) => [['green', 0.2, L - 0.2, y0, y1, 0.3], ...each(Math.floor((y1 - y0) / 2), (i) => [['+white', 0, L, y0 + i * 2, y0 + i * 2 + 0.14, 0.7]]), ['dark', 0.4, L - 0.4, -4, y0 - 0.8], ['+white', 0, L, y0 - 0.8, y0, 0.6]];
// TSRB: the same brick, broad windows close together, the top storey grey metal
const tsrb = (L, w) => L < 4 || w.foot > 0 ? [] : [...along(0.6, L - 0.6, Math.max(1, Math.round((L - 1.2) / 6.6)), (a, b) => [['dark', a + 0.45, b - 0.45, -6, 4.2]]), ['+pale', 0, L, 4.5, 4.9, 0.12], ...rows(L, { top: 18 }, 3.0, 2.1, 'pair', floors(6.0, 4.05, 2.1, 3), 0.4), ['+steel', 0, L, w.top - 4.4, w.top, 0.06], ['ribs', 0.6, L - 0.6, w.top - 3.9, w.top - 1.6, 0.14]];
// Centergy One: a level ribbon to every floor between brick and pale bands, a strip of green glass up the middle of the broad sides
const centergy = (L, w) => w.foot > 0 || L < 4 ? [] : [...each(12, (k) => { const y = 5.6 + k * 4.05; return [['green', 0.8, L - 0.8, y, y + 2.0], ['+pale', 0, L, y - 0.45, y, 0.1], ['+pale', 0, L, y + 2.0, y + 2.4, 0.1]]; }), ...(L > 17 ? [['green', L / 2 - 4, L / 2 + 4, 5, w.top, 0.3]] : []), ['dark', 0.8, L - 0.8, -3, 4.6], ['+white', -2.5, L + 2.5, w.top - 0.3, w.top, 2.6]];

// the North Avenue Apartments, 1996: a pale foot, brick with small windows, a pale band under the two top floors; on the wings' fronts a glazed white oriel all the way up
const northAve = (L, w) => { const t = w.top, y = floors(4.3, 2.95, 1.6, 14).filter(([a, h]) => a + h < t - 0.7); return [['+sand', 0, L, -8, 3.2, 0.06], ['+sand', 0, L, 3.2, 3.6, 0.2], ['+sand', 0, L, t - 6.0, t - 5.5, 0.15], ['+sand', 0, L, t - 0.5, t + 0.05, 0.3],
  ...(L > 7 && L < 15 ? [...y.slice(0, -1).flatMap(([a]) => [['pair', L / 2 - 1.3, L / 2 + 1.3, a - 0.2, a + 1.95, 0.8], ['+white', L / 2 - 1.4, L / 2 + 1.4, a + 1.95, a + 2.75, 0.8]]), ...[1.5, L - 1.5].flatMap((u) => y.map(([a, h]) => ['sash', u - 0.5, u + 0.5, a, a + h]))] : L < 2.6 ? [] : rows(L, w, 3.0, 1.1, 'sash', y, 0.5)), ...rows(L, w, 3.4, 1.5, 'pair', [[0.6, 1.8]], 0.6)]; };

// the fraternity houses: brick (or painted) walls with single windows in rows hung from the eaves, a white cornice; `stone`: windows framed in stone, `shut`: shutters, `lift`: how far under the eaves
const manor = ({ stone, shut, bay = 3.1, wide = 1.1, kind = 'sash', lift = 0.75, trim = 'white', band } = {}) => (L, w) => { if (L < 1.7 || w.foot > 0) return []; const t = w.top, Y = []; for (let y = t - lift - 1.65; y > 0.1; y -= 3.25) Y.push(y); const n = Math.max(1, Math.round((L - 1) / bay)); return [['+' + trim, 0, L, t - 0.32, t + 0.02, 0.16], ...(band ? [['+' + trim, 0, L, Y[0] - 1.0, Y[0] - 0.75, 0.08]] : []),
  ...along(0.4, L - 0.4, n, (a, b) => { const m = (a + b) / 2, h = wide / 2; return Y.flatMap((y) => [['+' + (stone || trim), m - h - 0.17, m + h + 0.17, y - 0.2, y + 1.85, 0.06], [kind, m - h, m + h, y, y + 1.65, 0.09], ...(shut && (b - a) > wide + 1.1 ? [m - h - 0.6, m + h + 0.18].map((u) => ['+' + shut, u, u + 0.42, y - 0.05, y + 1.7, 0.08]) : [])]); }),
  ...(w.peak > t + 2.4 && L > 4 ? [['sash', L / 2 - 0.45, L / 2 + 0.45, t + 0.5, t + 1.8, 0.09]] : [])]; };
// a portico that stands in the outline's own projection: open between n columns, an entablature over them, a pediment p metres high
const portico = (n, top, p = 0, foot = 0.4, cap = 0.9) => (L) => [['open', 0.3, L - 0.3, foot, top - cap, 0.03], ['+white', 0, L, top - cap, top, 0.3], ...(p ? [['^white', -0.3, L + 0.3, top, top + p, 0.4]] : []), ...each(n, (i) => { const u = 0.45 + ((L - 0.9) * i) / (n - 1); return [['+white', u - 0.32, u + 0.32, foot - 3, top - cap, 0.4], ['+white', u - 0.45, u + 0.45, top - cap - 0.3, top - cap, 0.5]]; })];
const betaFront = (L) => [...portico(4, 6.4, 0, 0.4, 0.8)(L - 11).map((q) => [q[0], q[1] + 5.5, q[2] + 5.5, ...q.slice(3)]), ...[0, L - 5.5].flatMap((o) => manor({ shut: 'slate' })(5.5, { top: 7.2, foot: -1 }).map((q) => [q[0], q[1] + o, q[2] + o, ...q.slice(3)]))];
const chiPhi = (L) => [...manor({ stone: 'stone', kind: 'pair', wide: 1.7, bay: 3.9 })(L, { top: 7.4, foot: -1 }), ['+own', L * 0.39 - 2.9, L * 0.39 + 2.9, -2, 7.4, 0.4], ['^own', L * 0.39 - 2.9, L * 0.39 + 2.9, 7.4, 10.6, 0.4], ['+stone', L * 0.39 - 1.5, L * 0.39 + 1.5, 4.6, 6.9, 0.46], ['pair', L * 0.39 - 1.3, L * 0.39 + 1.3, 4.8, 6.7, 0.5], ['+stone', L * 0.39 - 1.0, L * 0.39 + 1.0, 0, 3.2, 0.5], ['dark1', L * 0.39 - 0.6, L * 0.39 + 0.6, 0, 2.6, 0.54], ...[0, L - 1.3].map((u) => ['+own', u, u + 1.3, 4, 12.6, 0.25, -0.8])];
const chiPsi = (L) => { const m = L / 2 + 4.3; return [['+own', m - 4.9, m + 4.9, -2, 7.2, 0.3], ['+white', m - 4.9, m + 4.9, 6.9, 7.25, 0.4], ['+white', m - 2.9, m + 2.9, -1, 6.4, 0.9], ['big', m - 2.6, m + 2.6, 0.3, 2.9, 0.95], ['+white', m - 3.1, m + 3.1, 3.2, 4.3, 1.4], ['pair', m - 2.5, m + 2.5, 4.6, 6.0, 0.95]]; };
const sigmaChi = (L) => [0.6, 4.2, 7.8].flatMap((y, k) => [...along(0.4, L - 0.4, 3, (a, b) => [['open', a + 0.35, b - 0.35, y, y + 2.75, 0.03], ...(k ? [['+white', a + 0.35, b - 0.35, y + 0.95, y + 1.02, 0.1]] : [])]), ['+pale', 0, L, y + 2.95, y + 3.15, 0.1]]);
const sigmaRound = (L) => [['open', 0, L, -1, 6.0, 0.03], ['+white', 0, L, 6.0, 6.9, 0.3], ...each(8, (i) => { const u = 0.4 + ((L - 0.8) * i) / 7; return [['+white', u - 0.33, u + 0.33, -3, 6.0, 0.4]]; }), ...along(0.5, L - 0.5, 6, (a, b) => [['sash', (a + b) / 2 - 0.55, (a + b) / 2 + 0.55, 8.2, 9.8, 0.09]]), ['+white', 0, L, 10.6, 11.05, 0.4]];
const deltaSig = (L) => [['+white', -0.6, L + 0.6, 6.95, 7.3, 1.1], ['strip', 0.2, L - 0.2, 5.0, 6.5], ...each(9, (i) => [['+white', 0.2 + ((L - 0.4) * i) / 9, 0.3 + ((L - 0.4) * i) / 9, 5.0, 6.5, 0.15]]), ['pair', 0.8, L * 0.22, 1.2, 2.5], ['+redmetal', L * 0.3, L * 0.36, 0, 2.4, 0.08], ['open', L * 0.42, L - 0.4, -0.5, 2.6, 0.03]];

// a flat arch, open under it: the straight part to y1, then `rise` more, drawn in level strips, in a ring of `mat`
const arch = (u0, u1, y0, y1, rise, mat, out = 0.05) => { const m = (u0 + u1) / 2, h = (u1 - u0) / 2, n = 5, half = (k) => h * Math.sqrt(1 - ((k + 0.5) / n) ** 2 * 0.86);
  return [...each(n, (k) => [['+' + mat, m - half(k) - 0.28, m + half(k) + 0.28, y1 + (k * rise) / n, y1 + ((k + 1) * rise) / n + 0.3, out], ['open', m - half(k), m + half(k), y1 + (k * rise) / n, y1 + ((k + 1) * rise) / n, out + 0.03]]), ['open', u0, u1, y0, y1, out + 0.03]]; };
// a dormer: its face on the line, `deep` metres of it running back into the roof
const dormer = (y0, y1, peak, mat, kind, deep = 2.4) => (L) => [['+' + mat, 0, L, y0, y1, 0.05, -deep], ['^' + mat, -0.15, L + 0.15, y1, peak, 0.15], [kind, L * 0.2, L * 0.8, y0 + 0.35, y1 - 0.12, 0.09]];
// Kappa Sigma, its front to Fowler Street (photograph of 2019): three storeys of brick, windows in pairs, stone lines; an arcade of three flat arches with a balcony on it; at each corner a gable with a stone coping and a stone balcony
const ksFloors = [[8.5, 10.9], [4.6, 7.0], [0.7, 3.2]], ksBands = (L) => [['+sand', 0, L, 7.5, 7.72, 0.07], ['+sand', 0, L, 3.75, 3.95, 0.07]];
const ksWin = (m, h = 0.75, f = ksFloors) => f.flatMap(([a, b]) => [['+sand', m - h - 0.12, m + h + 0.12, a - 0.18, a, 0.1], ['pair', m - h, m + h, a, b, 0.08]]);
const ksAll = (L, w) => w.foot > 0 || L < 1.7 ? [] : w.top < 6 ? [['+sand', 0, L, 4.6, 4.95, 0.08]] : [...ksBands(L), ...along(0.4, L - 0.4, Math.max(1, Math.round((L - 0.8) / 3.4)), (a, b) => ksWin((a + b) / 2))];
const ksFront = (L) => [...ksBands(L), ...[[1.4, 2.5], [5.6, 6.8]].map(([a, b]) => ['sash', 0.8, 1.5, a, b, 0.08]), ...[0.14, 0.41, 0.59, 0.86].flatMap((k) => ksWin(2.4 + (L - 2.4) * k, 0.7, ksFloors.slice(0, 2)))];
const ksArcade = (n) => (L) => [...along(0.35, L - 0.35, n, (a, b) => arch(a + 0.45, b - 0.45, -0.5, 2.7, 0.7, 'sand')), ['+sand', 0, L, 4.55, 4.9, 0.1], ['+own', 0, L, 4.9, 5.05, 0.02, -0.35], ...each(n + 1, (i) => { const u = Math.min(L - 0.7, Math.max(0, ((L - 0.7) * i) / n)); return [['+own', u, u + 0.7, 4.9, 6.1, 0.05, -0.65], ['+sand', u - 0.05, u + 0.75, 6.1, 6.22, 0.1, -0.7]]; }), ['+dark', 0, L, 5.85, 5.92, 0, -0.05], ...each(Math.floor(L / 0.3), (i) => [['+dark', i * 0.3, i * 0.3 + 0.03, 5.05, 5.85, 0, -0.03]])];
const ksGable = (cross) => (L) => { const m = L / 2; return [...ksBands(L), ...ksWin(m, 0.85), ['+sand', m - 1.25, m + 1.25, 7.75, 8.0, 0.75], ['+sand', m - 1.25, m + 1.25, 8.0, 8.85, 0.75, 0.62], ...[-1.25, 1.13].map((u) => ['+sand', m + u, m + u + 0.12, 8.0, 8.85, 0.75]), ['^sand', -0.1, L + 0.1, 12.2, 16.5, 0.08, 0.5], ['^own', 0.25, L - 0.25, 12.2, 16.05, 0.12, 0.1],
  ...(cross ? [['+sand', m - 0.55, m + 0.55, 12.85, 13.15, 0.17], ['+sand', m - 0.15, m + 0.15, 12.45, 13.55, 0.17]] : [])]; };
// Sigma Phi Epsilon, its front to Fowler Street (photograph of 2019): red brick under a white eave, a red door and small windows in pairs; to the south a broad white porch on square posts, carried round the corner with its roof
const sigEp = (L) => [['+white', 0, L, 4.2, 4.62, 0.35], ['+redmetal', 5.6, 6.9, -1.4, 0.8, 0.06], ...[7.8, 9.6].flatMap((u) => [[-0.4, 0.6], [2.3, 3.3]].flatMap(([a, b]) => [['+white', u - 0.58, u + 0.58, a - 0.1, b + 0.1, 0.06], ['sash', u - 0.47, u + 0.47, a, b, 0.09]]))];
const sigEpPorch = (n) => (L) => [['open', 0.1, L - 0.1, -0.2, 2.7, 0.03], ['+own', 0, L, -3, -0.35, 0.06], ['+white', 0, L, -0.35, -0.2, 0.15], ['+white', 0, L, 2.7, 3.2, 0.2], ...along(0.25, L - 0.25, n, (a, b, i) => [['+white', a - 0.2, a + 0.2, -0.2, 2.7, 0.2], ['+white', a, b, 0.62, 0.72, 0.14], ...each(Math.floor((b - a) / 0.22), (k) => [['+white', a + k * 0.22, a + k * 0.22 + 0.06, -0.05, 0.62, 0.12]])]), ['+white', L - 0.45, L - 0.05, -0.2, 2.7, 0.2]];
// Phi Kappa Tau, its front to Fourth Street (undated photograph): brick and slate, a chimney, a gable with a tall glazed bay, a porch with a stone arch and a loggia over it, dormers, stone copings on the end gables
const phiTau = (L) => { const win = (m, h, a, b) => [['+stone', m - h - 0.14, m + h + 0.14, a - 0.18, b + 0.16, 0.06], ['pair', m - h, m + h, a, b, 0.09]]; return [
  ...[0.9, 2.6].flatMap((u) => [...win(u, 0.5, 0.7, 2.5), ...win(u, 0.5, 4.5, 6.2)]), ...win(4.3, 0.3, 5.1, 6.3), ['+stone', 4.7, 5.8, 1.2, 3.0, 0.08],
  ['+own', 5.0, 7.2, -2, 12.9, 0.35, -0.9], ['+stone', 4.9, 7.3, 12.9, 13.1, 0.42, -0.97], ['+tan', 5.8, 6.4, 13.1, 13.9, 0, -0.6],
  ['+own', 6.6, 12.2, -2, 9.0, 0.3], ['^own', 6.6, 12.2, 9.0, 11.75, 0.28], ['^stone', 6.5, 12.3, 9.0, 12.1, 0.3, 0.4], ['^own', 6.85, 11.95, 9.0, 11.75, 0.34, 0.1], ['+stone', 9.2, 9.5, 9.0, 10.1, 0.42],
  ['+white', 7.0, 10.5, -2, 2.0, 1.2], ['leaded', 7.05, 10.45, 2.0, 7.5, 1.15], ['+white', 6.95, 10.55, 7.5, 7.8, 1.3], ...[7.0, 8.1, 9.27, 10.38].map((u) => ['+white', u, u + 0.12, 2.0, 7.5, 1.22]), ['+white', 7.0, 10.5, 5.2, 5.35, 1.22],
  ['+own', 10.8, 19.4, -2, 5.2, 1.5], ['+stone', 10.7, 19.5, 5.2, 5.45, 1.6], ['+stone', 12.4, 17.2, -1.6, 3.9, 1.6], ['+stone', 13.6, 16.0, 3.9, 4.5, 1.6], ...arch(13.1, 16.5, -1.6, 2.1, 0.7, 'stone', 1.62), ['open', 14.4, 19.2, 5.6, 7.5, 0.05]]; };
const phiTauEnd = (L) => [['^stone', -0.1, L + 0.1, 8.0, 12.1, 0.08, 0.5], ['^own', 0.3, L - 0.3, 8.0, 11.6, 0.12, 0.1], ['sash', L / 2 - 0.5, L / 2 + 0.5, 5.0, 6.6, 0.09], ['sash', L / 2 - 0.5, L / 2 + 0.5, 1.0, 2.7, 0.09]];
// Weber, 1967 (prints of 1966 to 1968): to the lawn pale panels between pairs of tall dark slots, a pale fin in the middle of each pair, under a flat white roof; on the sides to the west and the car park the panels stand slantwise, a slot in each step; the rest brick
const weber = (n) => (L) => along(0, L, n, (a, b, i) => [['+pale', a, b, -5, -0.6, 0.12], ['dark1', a + 0.05, a + 1.3, -0.6, 8.35, 0.03], ['dark1', b - 1.3, b - 0.05, -0.6, 8.35, 0.03], ['+pale', a + 1.3, b - 1.3, -0.6, 8.4, 0.12], ['+pale', a + 1.3, a + 1.5, -0.6, 8.4, 0.3], ['+pale', b - 1.5, b - 1.3, -0.6, 8.4, 0.3], ['+pale', Math.max(0, a - 0.22), a + 0.22, -0.6, 8.4, 0.35], ...(b > L - 0.1 ? [['+pale', L - 0.3, L, -0.6, 8.4, 0.35]] : [])]);
const weberTeeth = (L, w) => w.foot > 0 ? [] : (w.x < -186.5 && w.z > -55.6) || (w.x > -157.2 && w.z < -21.4) ? (L < 1.65 ? [['dark1', 0, L, -6, 8.4, 0.03]] : L < 4 ? [['+pale', 0, L, -6, 8.4, 0.03]] : []) : [];
const weberCorner = (L) => [['+pale', 0, 2.6, -6, 8.4, 0.05], ['dark1', 2.6, 3.2, -6, 8.4, 0.03], ['+pale', 3.2, L - 1.3, -6, 8.4, 0.05], ['dark1', L - 1.3, L - 0.05, -0.6, 8.4, 0.03], ['+pale', L - 1.3, L, -5, -0.6, 0.05], ['+pale', L - 0.3, L, -0.6, 8.4, 0.2]];
const weberNorth = (L) => [[5.7, 7.0], [2.3, 3.7], [-0.9, 0.5]].map(([a, b]) => ['dark1', L - 2.6, L - 1.9, a, b]);

// MRDC, 1995: a dark grid of glass between brick fins; ochre concrete drums with great square openings
const mrdc = (L, w) => w.foot > 0 ? [] : w.bend ? [['+ochre', 0, L, -6, w.top, 0.05], ...along(0, L, Math.max(1, Math.round(L / 3.9)), (a, b) => [[0.6, 3.6], [5.0, 8.2]].map(([p, q]) => ['dark', a + 0.55, b - 0.55, p, q, 0.08]))] : L > 3.2 && L < 5 ? [['wall', 0.1, L - 0.1, -1, w.top - 0.4], ['+dimgrey', 0.1, L - 0.1, 4.1, 5.0, 0.16]] : L >= 5 ? along(0.5, L - 0.5, Math.max(1, Math.round(L / 4.2)), (a, b) => [[0.8, 3.4], [5.0, 7.8]].map(([p, q]) => ['dark', a + 0.45, b - 0.45, p, q])) : [];
// Marcus, 2009: on the south the west block hung with narrow panels in three browns, the east block glass under a white canopy on tall columns; the entrance side clear glass from end to end
const slats = (L) => [['+conc', 0, L, -6, -0.6, 0.06], ['strip', 0, L, -0.6, 12.6, 0.05], ...each(Math.floor(L / 0.62), (i) => each(5, (k) => { const h = (Math.sin(i * 12.9898 + k * 78.233) * 43758.5453) % 1, v = Math.abs(h); return v < 0.12 ? [] : [['+' + (v < 0.45 ? 'dim' : v < 0.8 ? 'umber' : 'loam'), i * 0.62 + 0.05, i * 0.62 + 0.5, -0.6 + k * 2.64, 1.9 + k * 2.64, 0.12 + v * 0.1]]; })), ['+conc', 0, L, 12.6, 13.4, 0.2]];
const marcusSouth = (L) => [['mint', 0, L, -4, 12.6], ['+white', -0.8, L + 1.5, 13.0, 13.3, 5.6], ...each(Math.floor(L / 1.4), (i) => [['+white', i * 1.4, i * 1.4 + 0.12, 12.7, 13.0, 5.4]]), ...along(0.8, L - 0.4, 6, (a) => [['+white', a, a + 0.38, -5, 13.0, 5.0, 4.6]]), ['frost', 0, L, 14.2, 18.4, 0.05]];
const marcusAll = (L, w) => w.foot > 0 ? [['+steel', 0, L, w.foot, w.top, 0.05]] : [['ribs', 0.1, L - 0.1, -5, w.top - 0.6], ['+white', 0, L, w.top - 0.6, w.top, 0.2]];
// Pettit, 1988: tan brick, long dark ribbons on both floors
const pettit = (L, w) => w.foot > 0 ? (L > 6 ? [['strip', 1.2, L - 1.2, 6.2, 8.0]] : []) : L < 6 ? [] : [['strip', 1.2, L - 1.2, 0.9, 2.9], ...(w.top > 8 ? [['strip', 1.2, L - 1.2, 6.2, 8.0]] : []), ['+pale', 0, L, 4.3, 4.45, 0.04]];

// Kendeda, 2019: a timber box over glass and stone; over it and far out to the west eight bands of solar panels in steps, the highest along the street, on slender white masts
const kendedaCanopy = (L) => [...each(8, (k) => { const y = 13.4 - k * 0.72, o = -k * 7.1; return [['+solar', 0, L, y, y + 0.16, o, o - 6.3], ['+white', 0, L, y - 0.3, y, o, o - 0.18], ['+white', 0, L, y - 0.5, y - 0.2, o - 6.1, o - 6.3]]; }), ...each(8, (k) => [1.2, 13].slice(0, k < 1 ? 2 : 1).map((u) => ['+white', u, u + 0.2, -2, 12.9 - k * 0.72, -k * 7.1 - 3.0, -k * 7.1 - 3.2])), ...[24, 35].map((u) => ['+white', u, u + 0.2, -2, 12.9, -0.8, -1.0])];
const kendeda = (L, w) => L < 6 ? [] : [['+pale', 0, L, -3, 4.3, 0.04], ...along(0.8, L - 0.8, Math.max(1, Math.round(L / 6)), (a, b) => [['big', a + 0.4, b - 0.4, -0.5, 3.8], ['dark', a + 0.9, b - 0.9, 5.2, 8.1]]), ['+timber', 0, L, 4.3, 5.1, 0.12], ['+timber', 0, L, 8.3, 9.2, 0.12]];
// the recreation center as rebuilt in 2004 round the pool of 1996: silver panels, brick with pale bands under them, windows in great squares; the low wings all ribbon glass under their eaves
const recreation = (L, w) => { if (w.foot > 0 ? w.top - w.foot < 3 : false) return []; const t = w.top, f = Math.max(w.foot, 0); if (w.foot > 0) return L < 4 ? [] : [['+silver', 0, L, f, t, 0.03], ['ribs', 0.4, L - 0.4, t - 2.6, t - 0.5], ['+white', 0, L, t - 0.4, t, 0.5]]; if (t < 15) return [['+silver', 0, L, 1.6, t, 0.03], ['+brick', 0, L, -8, 1.6, 0.05], ...(L > 4 ? [['ribs', 0.4, L - 0.4, t - 2.4, t - 0.5]] : []), ['+white', 0, L, t - 0.4, t, 0.6]];
  return [['+silver', 0, L, 9.2, t, 0.03], ['+brick', 0, L, -8, 9.2, 0.05], ...[2.4, 5.0, 7.6].map((y) => ['+pale', 0, L, y, y + 0.6, 0.08]), ...(L < 7 ? [] : along(0.6, L - 0.6, Math.max(1, Math.round(L / 9)), (a, b) => { const m = (a + b) / 2; return [['wall', m - 2.4, m + 2.4, 3.6, 8.8, 0.12], ['wall', m - 2.4, m + 2.4, 11.4, 15.2, 0.12]]; }))]; };
// the West Village dining hall, 2017: corrugated grey and glass under a broad thin roof on white columns, its long front to the north
const village = (L) => [['mint', 0.5, L * 0.34, 4.9, 8.7], ['mint', L * 0.63, L - 0.5, 4.4, 8.7], ['dark', L * 0.26, L * 0.42, -0.5, 3.4], ['dark', L * 0.6, L * 0.68, -0.5, 2.6], ['dark', L * 0.74, L - 0.6, -0.5, 2.4], ['+dimgrey', 0, L * 0.74, -4, 0.2, 0.04], ['+white', -2, L + 2, 9.0, 9.35, 4.6], ...each(6, (i) => { const u = 0.6 + ((L - 1.2) * i) / 5; return [['+white', u - 0.17, u + 0.17, -4, 9.0, 4.0, 3.66]]; })];
const villageAll = (L, w) => w.foot > 0 || L < 5 ? [] : [['mint', 0.6, L - 0.6, w.top - 4.4, w.top - 0.7], ['+white', 0, L, w.top - 0.3, w.top + 0.05, 0.8]];

// a house whose roof the survey measured and no picture shows: the usual rows of windows, each wall up to its own eaves
export const HOUSE = { sides: [], all: manor(), min: 1.7 };

// the Baptist centre, 1970: a deep white eave leaning out over white panels between ribs; five great windows, the door up its steps, the sign's bay and a narrow window to Techwood Drive
const bcmRibs = (u) => u.flatMap((a) => [['+pale', a - 0.17, a + 0.17, -4, 3.8, 0.5]]);
const bcmEast = (L) => { const w = (L - 1.2) / 8, a = (i) => 0.6 + i * w; return [...bcmRibs([0.17, ...Array.from({ length: 9 }, (_, i) => a(i)), L - 0.17]), ...each(5, (i) => [['big', a(i) + 0.2, a(i + 1) - 0.2, 1.3, 3.1], ['+conc', a(i), a(i + 1), 3.1, 3.8, 0.3], ['+conc', a(i), a(i + 1), 0, 0.9, 0.25]]),
  ['dark', a(5) + 0.35, a(6) - 0.35, 0.95, 3.1], ['+conc', a(5), a(6), 3.1, 3.8, 0.3], ...each(5, (i) => [['+pale', a(5) - 0.1, a(6) + 0.1, i * 0.19, (i + 1) * 0.19, 2.6 - i * 0.32]]), ...[6, 7].flatMap((i) => [['+conc', a(i), a(i + 1), 3.1, 3.8, 0.3]]), ['dark1', a(7) + 1.5, a(7) + 2.35, 1.3, 2.95]]; };
const bcmSouth = (L) => [['+brickm', 0.3, L - 0.8, 0.8, 3.8, 0.03], ['+conc', 0, L, -6, 0.8, 0.1], ['+pale', L - 0.8, L, -6, 3.8, 0.2], ...[4.5, 7.1, 9.9].flatMap((d) => [['slit', L - d - 0.22, L - d + 0.22, 1.35, 3.4]])];
const bcmNorth = (L) => [...bcmRibs([12.1, 16, 20, 24, L - 0.17]), ['dark', 7.6, 9.6, 0, 2.3], ['dark', 16.4, 19.6, 0, 2.6], ...[[12.1, 16], [16, 20], [20, 24], [24, L]].map(([a, b]) => ['+conc', a, b, 3.1, 3.8, 0.3])];
const bcmCourt = (L) => [...bcmRibs([0.17, L / 2, L - 0.17]), ...along(0.17, L - 0.17, 2, (a, b) => [['big', a + 0.2, b - 0.2, 1.1, 3.1], ['open', a + 0.2, b - 0.2, -5, -0.7]]), ['+conc', 0, L, 3.1, 3.8, 0.3], ['+conc', 0, L, -0.7, 0, 0.2]];
const bcmWest = (L) => [...bcmRibs(Array.from({ length: Math.round(L / 4.2) + 1 }, (_, i, n = Math.round(L / 4.2)) => 0.17 + ((L - 0.34) * i) / n)), ['+conc', 0, L, 3.1, 3.8, 0.3]];

// McCamish Pavilion, 2012: a glass front from the doors to the canopy, four rows of tall panes under a dark band with the name; silver panels at its sides. Before it the Coliseum's brick ring: great dark openings between brick piers under a pale band
const pavilion = (L, w) => (w.foot > 0 ? [] : L > 14 && w.x < 200 && w.z < -893 && Math.hypot(w.x - 185.3, w.z + 894.3) > 51.5 ? [['front', 0, L, 0.2, w.top], ['black', 0, L, -5, -0.7], ['+dimgrey', 0, L, -0.7, 0.2, 0.35]] : w.z < -935 && w.x < 212 || w.x < 145 && w.z < -890 ? [['+silver', 0, L, -5, w.top, 0.04]] : []);
const ringWall = (L, w) => (L < 20 ? [['+pale', 0, L, w.top - 0.9, w.top + 0.9, 0.1]] : [['+pale', 0, L, w.top - 0.9, w.top + 0.9, 0.12], ...along(0, L, Math.max(1, Math.round(L / 8.2)), (a, b) => [['black', a + 0.9, b - 0.9, -5, w.top - 2.2], ['+own', a - 0.5, a + 0.5, -5, w.top - 0.9, 0.35], ['+own', a + 0.9, b - 0.9, w.top - 2.2, w.top - 1.6, 0.1]])]);

// the Catholic Center, 1985: red brick; to the north-east a loggia of two bays behind a pale beam on round columns, a wide window over the recessed door, and the beam with the name round the corner of the north wing
const cathFront = (L) => [['black', 13.9, 17.1, 0, 2.8], ['black', 17.7, 20.4, 0, 2.8], ['dark', 13.9, 17.1, 4.3, 6], ['dark', 17.7, 20.4, 4.3, 6], ['+conc', 13.3, 21, 2.8, 4.3, 0.9], ['+conc', 14, 14.6, -2, 2.8, 0.75], ['+conc', 19.7, 20.3, -2, 2.8, 0.75], ['dark', 23.4, L - 0.3, 4.1, 6.5], ['black', 23.6, L - 0.2, 0, 2.6]];
const cathTurn = (L) => [['+conc', 0.2, L, 2.8, 4.3, 0.9], ['+conc', L - 0.5, L + 0.1, -2, 2.8, 0.8], ['black', 0.3, L - 0.6, 0, 2.6]];
const cathWing = (L) => [['+conc', -0.9, 9.1, 2.8, 4.3, 0.9], ['+conc', 5.2, 5.8, -2, 2.8, 0.75], ['+conc', 8.4, 9, -2, 2.8, 0.75], ['dark1', 1.6, 2, 4.6, 6.7], ...[6.4, 7.9, 9.4].flatMap((u) => [['dark1', u, u + 0.7, 4.6, 6.7]]), ['dark', 3.4, 8.2, 0.4, 2.6]];
// the Emerson Building, 1925: three floors of leaded windows in pairs, each in a frame of pale stone, and a canted bay on the north gable
const emerson = (L, w) => { const n = Math.max(1, Math.round(L / 4.4)), h = Math.min(1.05, L / n / 2 - 0.35); return L < 1.2 ? [] : along(0, L, n, (a, b) => { const m = (a + b) / 2; return [[1.3, 3.4], [5.2, 7.5], [9.2, 11.5]].flatMap(([p, q]) => [['leaded', m - h, m + h, p, q], ['+stone', m - h - 0.28, m - h, p - 0.2, q + 0.25, 0.05], ['+stone', m + h, m + h + 0.28, p - 0.2, q + 0.25, 0.05], ['+stone', m - h, m + h, q, q + 0.25, 0.05], ['+stone', m - h - 0.1, m + h + 0.1, p - 0.2, p, 0.1]]); }).concat([['+stone', 0, L, 4.1, 4.35, 0.06]]); };
// the Couch School, 1935: two floors of schoolroom windows in threes between single ones, two stair bays each under a small stepped gable
const couchEast = (L) => { const Y = [[0.8, 3.4], [5.1, 7.8]], W = (a, b, y = Y) => y.flatMap(([p, q]) => [['school', a, b, p, q], ['+stone', a - 0.1, b + 0.1, p - 0.18, p, 0.08]]), k = L / 54;
  return [...[[2.6, 6.9], [15.6, 19.4], [43, 46.3]].flatMap(([a, b]) => W(a * k, b * k)), ...[0.8, 8.2, 12.6, 20.4, 41.7, 47.4].flatMap((a) => W(a * k, a * k + 1.2)), ...[[21.75, 26.85], [36.45, 41.55]].flatMap(([a, b]) => { const m = ((a + b) / 2) * k; return [...W(m - 1.35, m - 0.35), ...W(m + 0.35, m + 1.35), ['+own', a * k, b * k, 9, 10.7, 0.12], ['^own', a * k + 0.5, b * k - 0.5, 10.7, 11.7, 0.12], ['+stone', a * k - 0.1, b * k + 0.1, 10.6, 10.75, 0.18], ['+stone', m - 0.35, m + 0.35, 9.4, 10.3, 0.17]]; }), ['slit2', 50.4 * k, 51.4 * k, 5.3, 7.8], ['black', 10.4 * k, 11.7 * k, 0, 2.6], ['+stone', 0, L, 9.5, 9.66, 0.08]]; };
// (the middle bay stands a hand forward of the rest)
const couchBay = (L) => [[0.8, 3.4], [5.1, 7.8]].flatMap(([p, q]) => [[1.2, 2.4], [3.15, 6.35], [7.1, 8.3]].flatMap(([a, b]) => [['school', a, b, p, q], ['+stone', a - 0.1, b + 0.1, p - 0.18, p, 0.08]])).concat([['+stone', 0, L, 9.5, 9.66, 0.08]]);
const couch = (L, w) => (w.foot > 0 || L < 3 ? [] : [...along(0.5, L - 0.5, Math.max(1, Math.round((L - 1) / 5.4)), (a, b) => { const m = (a + b) / 2, h = Math.min(1.7, (b - a) / 2 - 0.5); return [[0.8, 3.4], [5.1, 7.8]].flatMap(([p, q]) => [['school', m - h, m + h, p, q], ['+stone', m - h - 0.1, m + h + 0.1, p - 0.18, p, 0.08]]); }), ['+stone', 0, L, 9.5, 9.66, 0.08]]);

// (`parts`: levels of another material, by where they stand: the middle within box x0, z0, x1, z1 and the roof above its fifth number, metres over the base)
export const FRONTS = {
  r302115: { look: 'brick', wall: '96573f', bare: 1, sides: [
    { p: [-95, -135.5, -117.6, -135.7], q: skiles(0) }, { p: [-119.7, -135.7, -179, -136.3], q: skiles(1) },
    { p: [-179.5, -80.4, -121.3, -79.9], q: skiles(1) }, { p: [-113.5, -79.8, -95.3, -79.6], q: skiles(0) },
    { p: [-179.1, -136.3, -179.5, -80.4], q: skilesEnd(4, [-0.9, 2.8, 6.5]) }, { p: [-95.3, -79.6, -95, -135.5], q: skilesEnd(4, [2.8, 6.5]) }] },
  w42706132: { look: 'brick', wall: '9a4e39', bare: 1, sides: [{ p: [-248.9, -343.8, -190.9, -343.5], q: vanLeer, reach: 3.6 }, { p: [-190.8, -343.5, -190.5, -399.4], q: vanLeerEast },
    { p: [-246.2, -330.4, -248.8, -328.7, -250.3, -327.5, -252, -325.4, -253.2, -323.1, -253.9, -320.6, -254.2, -317.4, -253.7, -315, -252.6, -312.4, -251.2, -310.3, -248.4, -307.9, -246.5, -307, -243.5, -306.1, -239.9, -306.1, -237, -306.8, -234.7, -308.1, -232.5, -309.9, -230.6, -312.5, -229.4, -315.8, -229.2, -319.4, -230.1, -323.2, -231.6, -325.8, -234.3, -328.8, -236.5, -330.2], q: (L) => [['dark', 0, L, -5, -1.6], ['+concrete', 0, L, -1.6, -0.9, 0.35], ...along(0, L, 16, (a) => [['+concrete', a, a + 0.2, -0.9, 2.9, 0.06]])] }] },
  w88636657: { look: 'brick', wall: 'a55f44', bare: 1, sides: [{ p: [-486.6, -373.1, -487.9, -298.9], q: boggs(0) }, { p: [-446.8, -298.3, -445.5, -372.4], q: boggs(1, -5) }] },
  r3178630: { look: 'brick', wall: 'a8704e', bare: 1, sides: [{ p: [-119.8, -175.7, -66.3, -175.8], q: gilbertSouth }, { p: [-65.8, -207.6, -120.6, -208.4], q: gilbertNorth }, { p: [-66.1, -188.7, -65.8, -207.6], q: () => [] }, { p: [-120.6, -208.4, -120.8, -177.5], q: () => [] }] },
  r3178620: [{ look: 'brick', wall: 'a2664a', bare: 1, plain: 1, sides: [{ p: [-43.5, -157.1, -41.9, -157.1], q: strip(-1, 21.5) }, { p: [-31.5, -157.1, -29.9, -157.1], q: strip(-1, 21.5) }, { p: [-53.2, -168.6, -53.2, -167], q: strip(-1, 21.5) }, { p: [-53.2, -180.5, -53.2, -179], q: strip(-1, 26) }, { p: [-19.8, -166.7, -19.8, -168.3], q: strip(-1, 21.5) }, { p: [-19.8, -178.6, -19.8, -180.3], q: strip(-1, 26) },
      { p: [-53.8, -156.7, -43.5, -156.6], q: () => [] }, { p: [-41.9, -154.1, -31.6, -154.1], q: () => [] }, { p: [-29.9, -156.4, -19.6, -156.4], q: () => [] }, { p: [-53.6, -168.5, -53.8, -156.8], q: () => [] }, { p: [-56, -179, -56.1, -168.7], q: () => [] }, { p: [-53.4, -190.9, -53.5, -180.6], q: () => [] }, { p: [-19.6, -156.4, -19.5, -166.7], q: () => [] }, { p: [-17, -168.3, -16.9, -178.6], q: () => [] }, { p: [-19.2, -180.3, -19.1, -190.6], q: () => [] }] },
    { from: 2019, sides: [{ p: [-53.8, -156.7, -43.5, -156.6], q: shaded(1.4, 6) }, { p: [-41.9, -154.1, -31.6, -154.1], q: shaded(1.4, 7) }, { p: [-29.9, -156.4, -19.6, -156.4], q: shaded(1.4, 6) }] }],
  r3178622: { look: 'brick', wall: 'b27c54', bare: 1, sides: [{ p: [-172.7, -267, -173, -173.4], q: cloughWest, reach: 3.6 }, { p: [-173.3, -173.5, -158.2, -173.6], q: cloughSouth }, { p: [-158.1, -176.4, -129, -176.2], q: (L) => [['+steel', 0.5, L - 0.5, 0.4, 11.6, 1.1], ['dark', 0.2, L - 0.2, -5, 0.4]] }] },
  w42706123: { look: 'brick', wall: '8a4c3e', bare: 1, sides: [{ p: [-107.5, -422.9, -104.9, -428.4, -102.9, -433, -101.3, -437.1, -99.6, -442.1, -98.2, -446.8, -97.2, -450.8, -95.7, -457.4, -94.7, -463.1, -94.2, -466.9, -93.9, -469.9, -93.6, -474.6, -93.5, -481, -93.6, -485.8, -93.9, -491.9, -94.3, -496.6, -94.7, -499.6, -95.4, -503.9, -96.3, -508.9, -97.3, -513.1, -99.1, -519.5, -100.5, -523.8, -102, -527.7, -103.5, -531.6, -106.3, -537.7, -109.1, -543.4, -111.1, -546.7, -114.8, -552.6, -118.8, -558.3, -121.7, -562.1, -125.1, -566.1, -127.8, -569.1, -130.6, -572.1, -133.8, -575.1, -137.3, -578.3, -139.6, -580.3, -145.1, -584.6], q: klaus }] },
  w42872682: { look: 'brick', wall: '85514a', bare: 1, plain: 1, sides: [{ p: [-590.5, -593.2, -625.7, -593.5], q: marcNorth }, { p: [-628.6, -598.8, -629.9, -597.3, -630.1, -558.9, -630.5, -504.6, -628.9, -503.2], q: marc }, { p: [-587.9, -503, -586.5, -504.5, -586.1, -560.9, -585.8, -596.4, -586.9, -598.4], q: marc }, { p: [-586.9, -598.4, -589.3, -598.3, -590.2, -597, -590.2, -593.2], q: marc }, { p: [-625.7, -593.5, -625.6, -597.2, -626.3, -598.4, -628.6, -598.8], q: marc }] },
  w43331465: { look: 'brick', wall: '95584a', bare: 1, eave: [['pale', 11.7, 12.15, 0.55], ['pale', 6.7, 7.05, 0.08], ['pale', 1.75, 2.1, 0.08]], plain: 1, sides: [...[[-854.2, -839.2], [-836, -821.2], [-817.7, -802.6], [-799.4, -784.4]].flatMap(([a, b]) => [{ p: [-421.6, b, -421.4, a], q: baker }, { p: [-454.3, a, -454.5, b], q: baker }]), { p: [-422.9, -855.8, -452.4, -856.1], q: baker }] },
  w43331463: { look: 'brick', wall: 'a3583f', bare: 1, plain: 1, sides: [{ p: [-498.1, -900.8, -493.6, -910.9, -492.2, -916, -491.3, -928.5, -491.3, -930.7, -492.1, -940.6, -493.4, -945.7, -497.9, -955.9], q: crb }, { p: [-538.5, -956.1, -543, -946, -544.5, -940.8, -545.4, -932.5, -545.4, -924.7, -544.6, -916.3, -542.6, -909.6, -538.6, -901.1], q: crb }, { p: [-502.4, -959.7, -534, -959.9], q: crbEnd }, { p: [-534.2, -896.5, -502.8, -896.3], q: crbEnd }] },
  w179223077: { look: 'concrete', wall: 'c4bdad', bare: 1, sides: [{ p: [-337.3, -423.2, -314.4, -422.8], q: masonTower }, { p: [-314.2, -422.8, -313.6, -451], q: masonTower }, { p: [-315.6, -451.1, -336.5, -451.7], q: masonTower }, { p: [-395.5, -478.4, -397.1, -418.6], q: masonWing }, { p: [-392.1, -418.2, -362.1, -417.6], q: masonWing }, { p: [-361.2, -445.6, -360.5, -477.5], q: masonWing }, { p: [-360.5, -477.5, -390.3, -478.3], q: masonWing }, { p: [-361.8, -417.6, -361.8, -431.2], q: masonWing }] },
  r3178624: { look: 'brick', wall: '96503c', bare: 1, plain: 1, sides: [{ p: [-331.7, -554, -383.8, -555.1], q: howeyNorth }, { p: [-384.8, -508.2, -362.1, -507.7], q: howeySouth }, { p: [-355.3, -507.6, -332.7, -507.1], q: howeySouth }, { p: [-392.8, -519.9, -383.2, -519.6], q: howeyTower }, { p: [-316.3, -498.2, -296.7, -497.8], q: () => [] }, { p: [-319.2, -564.2, -319, -498.9], q: () => [], reach: 3.6 }] },
  w42726695: { look: 'concrete', wall: 'a98577', bare: 1, sides: [{ p: [-31.8, -1506, -31.1, -1481.6, -29.3, -1434.6], q: gtri(9) }, { p: [4.5, -1437.6, 4.6, -1446.4, 3.7, -1463.2], q: gtri(4) }, { p: [3.4, -1477.4, 2.9, -1488.6, 2.1, -1501.6], q: gtri(4) }, { p: [0, -1505.6, -6.4, -1507, -31.8, -1506], q: gtri(4) }] },
  w178658173: { look: 'brick', wall: 'a8714f', bare: 1, eave: [['pale', 7.75, 9.2, 0.75]], plain: 1, sides: [{ p: [-829.7, -735.7, -829.9, -711], q: fins69(9.1) }, { p: [-803.3, -712.1, -803.1, -734.5], q: fins69(9.1) }, ] },
  w42872573: { look: 'brick', wall: 'a8714f', bare: 1, eave: [['pale', 7.75, 9.2, 0.75]], plain: 1, sides: [{ p: [-857.1, -659, -856.9, -671.1], q: fins69(8.8) }, { p: [-829.5, -670.6, -829.7, -658.7], q: fins69(8.8) }] },
  w42872589: { look: 'brick', wall: '9a5b42', bare: 1, eave: [['darkmetal', 8.05, 9.45, 0.3]], plain: 1, sides: [{ p: [-858.9, -568.8, -858.3, -591.4], q: pairs72(9.2) }, { p: [-833.1, -590.7, -833.7, -568.2], q: pairs72(9.2) }, { p: [-858.3, -591.4, -853.4, -591.3], q: pairs72(9.2) }, { p: [-838.1, -590.8, -833.1, -590.7], q: pairs72(9.2) }, ] },
  w42872604: { look: 'brick', wall: '9a5b42', bare: 1, eave: [['darkmetal', 8.05, 9.45, 0.3]], plain: 1, sides: [{ p: [-860.1, -553.1, -859.6, -531.2], q: pairs72(9.2) }, { p: [-834.8, -530.4, -834.2, -552.6], q: pairs72(9.2) }, ] },
  w178717765: { look: 'brick', wall: 'a05c42', fac: { bay: 4.9, ww: 0.6, sill: 0.3, head: 0.82, storey: 2.75, top: 'flat', on: 'a photograph of 2025' }, sides: [] },
  w178717766: { look: 'brick', wall: 'a05c42', fac: { bay: 4.9, ww: 0.6, sill: 0.3, head: 0.82, storey: 2.75, top: 'flat', on: 'a photograph of 2025' }, sides: [] },
  w43332735: { look: 'concrete', wall: 'b3aa9a', bare: 1, sides: [], all: bunger, min: 6, parts: [{ box: [-335, -325, -303, -300, 17], wall: '8f5848', look: 'brick' }, { box: [-335, -372, -303, -350, 17], wall: '82898e', look: 'modern' }] },
  w42706125: { look: 'brick', wall: 'a8744a', bare: 1, sides: [], all: computing, min: 3 },
  w43332682: { look: 'brick', wall: '93543f', bare: 1, sides: [{ p: [-229, -647.4, -228.5, -645.5, -227.4, -644.1, -224.2, -641, -220.5, -638.5, -217.2, -636.8, -214.2, -635.8, -210.1, -634.9, -200.6, -634.6, -195.4, -634.5], q: whitakerBend }, { p: [-195.4, -634.5, -167.5, -634], q: whitakerSouth }] },
  w42796745: { look: 'brick', wall: '935644', bare: 1, sides: [], all: biotech, min: 4 },
  w42796800: { look: 'brick', wall: '935644', bare: 1, sides: [], all: biotech, min: 4 },
  w42872649: { look: 'concrete', wall: '9d9d99', bare: 1, sides: [], all: love, min: 4, parts: [{ box: [-647, -424, -596, -388, 12], wall: '9a4632', look: 'brick' }] },
  w42831079: { look: 'brick', wall: '96614c', bare: 1, plain: 1, sides: [{ p: [-114.1, 40.2, -119.2, 40.1], q: knightNorth }, { p: [-125, 42.8, -125, 47, -125.4, 78.7], q: knightWest }] },
  w43332730: { look: 'brick', wall: 'a35039', bare: 1, plain: 1, sides: [{ p: [-430.1, -238.6, -391.3, -238.2], q: ferst, reach: 1.6 }] },
  w42795626: { look: 'brick', wall: 'ab7448', bare: 1, sides: [], all: graduate, min: 3 },
  w42795946: { look: 'brick', wall: 'ab7448', bare: 1, sides: [], all: graduate, min: 3 },
  w42795190: { look: 'brick', wall: 'ab7448', bare: 1, sides: [], all: graduate, min: 3 },
  w42796148: { look: 'brick', wall: 'ab7448', bare: 1, sides: [], all: graduate, min: 3 },
  w43330545: { look: 'brick', wall: '96503f', bare: 1, sides: [], all: center, min: 2 },
  w43330596: { look: 'brick', wall: '96503f', bare: 1, sides: [], all: center, min: 2 },
  w42822023: { look: 'brick', wall: '9a4a38', bare: 1, sides: [], all: eighth, min: 2.5 },
  w42822497: { look: 'brick', wall: '9a4a38', bare: 1, sides: [], all: eighth, min: 2.5 },
  w42822878: { look: 'brick', wall: '9a4a38', bare: 1, sides: [], all: eighth, min: 2.5 },
  w43330499: { look: 'brick', wall: 'a05340', bare: 1, sides: [], all: crecine, min: 2.5 },
  w42706772: { look: 'brick', wall: '9c5748', bare: 1, sides: [], all: halls61 },
  w42706770: { look: 'brick', wall: '9c5748', bare: 1, sides: [], all: halls61 },
  w42706769: { look: 'brick', wall: '9c5748', bare: 1, sides: [], all: halls61 },
  r3249307: { look: 'brick', wall: '9c5748', bare: 1, sides: [], all: halls61 },
  r3249306: { look: 'brick', wall: '9c5748', bare: 1, sides: [], all: halls61 },
  w179220688: { look: 'concrete', wall: 'a39a88', bare: 1, sides: [], all: archWest, min: 5 },
  w42829998: { look: 'brick', wall: '9a4e38', bare: 1, sides: [], all: archEast, min: 5 },
  w560915363: { look: 'brick', wall: '84473a', bare: 1, sides: [{ p: [-288.3, -911.7, -318.3, -911.1], q: ebbBrick }, { p: [-318.3, -914.3, -351.4, -913.9], q: ebbGlass }, { p: [-360.9, -933.3, -378.4, -933.4], q: ebbTower }] },
  r3178621: { look: 'brick', wall: '9a4a38', bare: 1, to: 2020, plain: 1, sides: [{ p: [-354.2, -122.7, -354.2, -205], q: scPlaza }] },
  'seen-commons70': { look: 'brick', wall: '96503f', bare: 1, plain: 1, sides: [{ p: [-312, -137.7, -324, -137.8], q: commons }] },
  'seen-flag': { look: 'brick', wall: 'a85a41', bare: 1, plain: 1, sides: [{ p: [-277, -124.6, -288, -124.6], q: flagNorth }] },
  'seen-sc22': { wings: 1, look: 'brick', wall: '9a4a38', bare: 1, plain: 1, sides: [] },
  'seen-sctowers70': { wings: 1, look: 'brick', wall: '9a4a38', bare: 1, plain: 1, sides: [] },
  'seen-flaghall': { look: 'brick', wall: 'a85a41', bare: 1, sides: [], all: (L, w) => [['dark', 0.1, L - 0.1, -3, w.top - 0.2]], min: 3 },
  'seen-beringause': { look: 'brick', wall: 'a98c6c', bare: 1, eave: [['darkmetal', 3.2, 4.55, 0.9]], all: (L) => [['dark', 0.3, L - 0.3, 2.35, 3.25]], min: 10, sides: [{ p: [-629.9, -714.6, -599, -676.4], q: (L) => [['dark', 0.3, L - 0.3, 2.35, 3.25], ...[0.26, 0.54, 0.79].flatMap((f) => [['black', f * L - 1.2, f * L + 1.2, 0, 2.5, 0.9], ['+white', f * L - 1.9, f * L + 1.9, 2.5, 3.05, 1.7]])] }] },
  w42825580: { look: 'brick', wall: 'a8714f', bare: 1, eave: [['pale', 10.65, 12.10, 0.75]], sides: [], all: (L) => (L > 15 ? fins69(12.0)(L) : []), min: 15 },
  w42825621: { look: 'brick', wall: 'a8714f', bare: 1, eave: [['pale', 10.45, 11.90, 0.75]], sides: [], all: (L) => (L > 15 ? fins69(11.8)(L) : []), min: 15 },
  w178658174: { look: 'brick', wall: 'a8714f', bare: 1, eave: [['pale', 7.85, 9.30, 0.75]], sides: [], all: (L) => (L > 15 ? fins69(9.2)(L) : []), min: 15 },
  w42872575: { look: 'brick', wall: '9a5b42', bare: 1, eave: [['darkmetal', 11.05, 12.45, 0.3]], sides: [], all: (L) => (L > 11 ? pairs72(12.2)(L) : []), min: 11 },
  w179047236: { look: 'brick', wall: '96493a', bare: 1, sides: [{ p: [577.1, -449.7, 568.5, -449.8], q: prow(6, 21) }, { p: [568.5, -449.8, 568.4, -443.7], q: prow(6, 21) }], all: square(3.6), min: 4 },
  w42706834: { look: 'brick', wall: '96493a', bare: 1, sides: [], all: square(3.6), min: 4 },
  r3321072: { look: 'brick', wall: '96493a', bare: 1, sides: [{ p: [538.3, -451.4, 528.2, -451.3], q: prow(6.5, 27) }], all: square(3.05), min: 4 },
  r3321073: { look: 'brick', wall: '96493a', bare: 1, sides: [{ p: [427, -454.6, 412.4, -454.9], q: prow(6, 21) }], all: square(3.7), min: 4 },
  w42706863: { look: 'brick', wall: '96493a', bare: 1, sides: [], all: square(3.6), min: 4 },
  w42706824: { look: 'brick', wall: '96493a', bare: 1, sides: [], all: tsrb, min: 4 },
  w42706826: { look: 'brick', wall: 'a2664e', bare: 1, sides: [], all: centergy, min: 4 },
  w43890894: { look: 'brick', wall: '94473a', bare: 1, sides: [], all: northAve, min: 1.6 },
  w43890968: { look: 'brick', wall: '94473a', bare: 1, sides: [], all: northAve, min: 1.6 },
  r4041025: { look: 'brick', wall: '94473a', bare: 1, sides: [], all: northAve, min: 1.6 },
  w43891014: { look: 'brick', wall: '94473a', bare: 1, sides: [], all: northAve, min: 1.6 },
  w42706611: { look: 'brick', wall: '83503f', bare: 1, sides: [], all: manor({ stone: 'stone', kind: 'pair', wide: 1.7, bay: 3.8 }), min: 1.7 },
  w42706636: { look: 'brick', wall: '8a5545', bare: 1, sides: [{ p: [38.2, -312.2, 31, -334.1], q: betaFront }], all: manor({ shut: 'slate' }), min: 1.7 },
  w42706669: { look: 'brick', wall: '8d4f40', bare: 1, sides: [{ p: [69.8, -182.4, 65.5, -201.7], q: chiPhi }], all: manor({ stone: 'stone', kind: 'pair', wide: 1.7, bay: 3.9 }), min: 1.7 },
  w42706815: { look: 'brick', wall: '8f3f36', bare: 1, sides: [{ p: [221.1, -274.3, 208.5, -290.6], reach: 2.6, q: chiPsi }], all: manor({ band: 1 }), min: 1.7 },
  w42725945: { look: 'brick', wall: '9a4b38', bare: 1, sides: [{ p: [181.5, -457.5, 168.3, -457.7], q: (L) => portico(4, 7.0, 1.9)(5.6).map((q) => [q[0], q[1] + L / 2 - 2.8, q[2] + L / 2 - 2.8, ...q.slice(3)]) }, { p: [168.4, -459.2, 162, -459.4], q: portico(3, 3.4, 0, 0.2, 0.4) }, { p: [188, -458.7, 181.6, -458.8], q: portico(3, 3.4, 0, 0.2, 0.4) }], all: manor({}), min: 1.7 },
  r3178627: { look: 'brick', wall: '8a5140', bare: 1, flush: 1, eave: [['white', 8.4, 8.85, 0.4]], sides: [{ p: [-187.5, -2.9, -163.2, -2.8], q: weber(4) }, { p: [-187.3, -11.1, -187.5, -2.9], q: weberCorner }, { p: [-156.6, -58.2, -187.1, -58.3], q: weberNorth }], all: weberTeeth, min: 0.5 },
  r3178625: { look: 'brick', wall: '8a5140', bare: 1, flush: 1, plain: 1, eave: [['white', 8.3, 8.75, 0.4]], sides: [{ p: [-163.2, -2.8, -163.6, 15.6], q: weber(3) }, { p: [-163.6, 15.6, -126.3, 15.7], q: (L) => [['dark1', 0.3, 1.4, -0.6, 8.3], ['+pale', 1.4, 4.4, -5, 8.3, 0.1]] }] },
  w42726152: { look: 'brick', wall: '84503f', bare: 1, sides: [{ p: [128.2, -597, 128.2, -582.4], q: ksFront }, { p: [125.2, -594.6, 125.2, -582.4], q: ksArcade(3) }, { p: [128.2, -594.6, 125.2, -594.6], q: ksArcade(1) }, { p: [125.2, -582.4, 125.2, -576], q: ksGable(1) }, { p: [134.6, -597, 128.2, -597], q: ksGable() }, { p: [151.9, -576, 151.9, -582.6], q: ksGable() }, { p: [151.9, -590.6, 151.9, -597], q: ksGable() }, { p: [151.9, -597, 134.6, -597], q: (L) => ksAll(L, { top: 12.2, foot: 0 }) }, { p: [151.9, -582.6, 151.9, -590.6], q: (L) => [1.4, 4, 6.6].flatMap((u) => ksWin(u, 0.75, ksFloors.slice(0, 1))) }], all: ksAll, min: 1.7 },
  w42706786: { look: 'brick', wall: '9a6a55', bare: 1, sides: [{ p: [149.9, -373.5, 169.2, -364.7], q: phiTau }, { p: [169.2, -364.7, 171.8, -370.7], q: phiTauEnd }, { p: [152.2, -379.5, 149.9, -373.5], q: phiTauEnd }, { p: [151.3, -374.1, 152.9, -373.4], q: dormer(8.6, 10.1, 10.9, 'white', 'sash') }, { p: [165.0, -367.9, 166.6, -367.2], q: dormer(8.6, 10.3, 11.1, 'white', 'sash') }], all: manor({ stone: 'stone', kind: 'pair', wide: 1.3, bay: 3.6 }), min: 1.7 },
  w42830212: { look: 'brick', wall: '8e4a3a', bare: 1, sides: [{ p: [1.9, -462.5, -5.2, -462.6], q: portico(4, 6.2, 0, 0.3, 0.6) }], all: manor({ shut: 'dark' }), min: 1.7 },
  w42830320: { look: 'brick', wall: '8f4636', bare: 1, sides: [{ p: [-40.3, -464.5, -50.4, -464.7], q: portico(4, 8.3, 2.3) }], all: manor({}), min: 1.7 },
  w42706609: { look: 'modern', wall: 'd9d6cd', bare: 1, sides: [{ p: [46.7, -460.7, 38.3, -460.9], q: portico(4, 8.5, 2.2, 1.6) }], all: manor({ trim: 'white' }), min: 1.7 },
  w42830080: { look: 'brick', wall: '7c4238', bare: 1, sides: [{ p: [20.4, -371.1, 30.3, -374.9], q: portico(4, 7.4, 2.3) }], all: manor({ shut: 'dark' }), min: 1.7 },
  w42706784: { look: 'brick', wall: '9a5d48', bare: 1, sides: [{ p: [219.2, -333.4, 227.1, -327.1], q: sigmaChi }, { p: [233.1, -324.5, 234.3, -324, 235.5, -323.7, 236.7, -323.7, 237.9, -323.9, 239.1, -324.4, 240.2, -325.1, 241.1, -325.9, 241.7, -326.9, 242.3, -328.1, 242.6, -329.4, 242.6, -330.6, 242.3, -331.8, 241.9, -333, 241.2, -334, 240.3, -335], q: sigmaRound }], all: manor({ trim: 'pale' }), min: 1.7 },
  w42725913: { look: 'brick', wall: 'a04a34', bare: 1, sides: [{ p: [121.6, -460, 121.6, -448.2], q: sigEp }, { p: [121.5, -448.2, 121.5, -432], q: sigEpPorch(5) }, { p: [121.5, -432, 132.3, -432], q: sigEpPorch(4) }, { p: [123.1, -455.0, 123.1, -453.0], q: dormer(5.0, 6.4, 7.3, 'white', 'pair') }, { p: [126.6, -451.6, 126.6, -449.8], q: dormer(5.2, 6.4, 7.2, 'white', 'pair', 3) }, { p: [126.6, -449.2, 126.6, -447.4], q: dormer(5.2, 6.4, 7.2, 'white', 'pair', 3) }], all: manor({ kind: 'sash', wide: 0.9, bay: 3.2 }), min: 1.7 },
  r302113: { look: 'modern', wall: 'ddd3ab', bare: 1, plain: 1, sides: [{ p: [192.3, -355.5, 211, -342.9], q: deltaSig }] },
  w42872689: { look: 'brick', wall: '8d4d3c', bare: 1, sides: [], all: mrdc, min: 2.2 },
  w42796835: { look: 'modern', wall: 'c9cbc8', bare: 1, sides: [{ p: [-374.1, -648.1, -334.6, -648.0], q: slats }, { p: [-334.6, -655.9, -284.4, -655.4], q: marcusSouth }], all: marcusAll, min: 1.5 },
  w42706129: { look: 'brick', wall: 'a4714f', bare: 1, sides: [], all: pettit, min: 4 },
  w977377065: { look: 'modern', wall: 'a37f4c', bare: 1, sides: [{ p: [-470, -643.5, -424, -643.5], q: kendedaCanopy }, { p: [-437.6, -647.7, -424.3, -647.7], q: (L) => [['+umber', 0, L, -3, 9.6, 0.1], ['ribs', L * 0.66, L - 0.3, 0.5, 8.6, 0.16]] }, { p: [-424.3, -647.7, -424.3, -682.3], q: (L) => [['+umber', 0, L, -3, 9.2, 0.1]] }], all: kendeda, min: 5 },
  w179224195: { look: 'modern', wall: 'bfc3c4', bare: 1, sides: [], all: recreation, min: 3 },
  r4578449: { look: 'brick', wall: '94402f', bare: 1, plain: 1, sides: [], parts: [{ box: [-70, -330, 25, -240, 2.5], look: 'modern', wall: '3c4043' }] },
  w42706813: { look: 'brick', wall: '8f3a33', bare: 1, plain: 1, sides: [{ p: [183.1, -317.1, 160, -332.4], q: cathFront }, { p: [160, -332.4, 161.8, -335.2], q: cathTurn }, { p: [161.8, -335.2, 151, -342.5], q: cathWing }] },
  w177021936: { look: 'oldbrick', wall: '85493b', bare: 1, sides: [], all: emerson, min: 1.2 },
  w42825797: { look: 'oldbrick', wall: '86503d', bare: 1, sides: [{ p: [-886.6, -613.5, -886.3, -623], q: couchBay, reach: 0.6 }, { p: [-888.5, -586.6, -886.9, -640.4], q: couchEast, reach: 1.6 }], all: couch, min: 2.4 },
  w42726641: { look: 'brick', wall: '96422f', bare: 1, flush: 1, sides: [], all: pavilion, min: 1.2 },
  'seen-coliseumring': { look: 'brick', wall: '96422f', bare: 1, sides: [], all: ringWall, min: 3 },
  'ml-ed171bd7-3054-0': { look: 'modern', wall: 'd6d2c7', bare: 1, plain: 1, flush: 1, eave: [['white', 3.8, 5.25, 1.1]], sides: [{ p: [242.4, -219.5, 243.2, -253.9], q: bcmEast }, { p: [243.2, -253.9, 215.1, -254.2], q: bcmNorth }, { p: [222.1, -219.7, 242.4, -219.5], q: bcmSouth },
    { p: [214.9, -241.4, 222.4, -241.2], q: bcmCourt }, { p: [215.1, -254.2, 214.9, -241.4], q: bcmWest }, { p: [222.4, -241.2, 222.1, -219.7], q: bcmWest }] },
  w516716114: { look: 'modern', wall: 'b4b7b6', bare: 1, sides: [{ p: [-881.4, -734.6, -911, -735.4], q: village }], all: villageAll, min: 5 },
};
