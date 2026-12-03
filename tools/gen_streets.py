#!/usr/bin/env python3
"""Date today's streets by the USGS maps: which edition first draws each stretch.

The 1:24,000 quadrangle of 1954 and its photorevisions of 1968, 1973 and 1983 (the editions
`gen_topo.py` registers) draw every street, also inside the built-up tint where they leave the
houses out. So a stretch of one of today's streets that the map of 1954 does not draw, and a
later edition does, was not there in 1954: the model shows it from the first edition that has
it ("a street is shown from the first source that shows it", docs/accuracy-plan.md, 6).

How a stretch is read (every 30 m or so of each street of today's map, gatech/data/osm.json):
  - line ink along it: black (in the red channel, where contours and the tint stay light),
    the purple of a photorevision, the red fill of a main road, sampled every 2 m at offsets
    of up to 14 m to the side (the map's generalisation and its registration);
  - DRAWN: two casings 6-14 m apart with clear paper or red fill between them, or a band of
    red fill, along the stretch at the same offsets (score >= 0.5); or a purple line or band
    along it within 24 m (a revision's plate lies up to 20 m off the black; purple across
    more than 22 m of the width is a building block or lettering, not a road). Lot lines,
    lettering and building blocks do not pass (2-3% of mid-block lines do: calibration in the
    report);
  - NOT DRAWN: no line of any kind runs along it at any one offset (score < 0.3: 0-3% of the
    stretches of streets that are certainly old read so);
  - anything else is unclear and says nothing.
A stretch is LATE, year Y, where every edition before Y reads NOT DRAWN and edition Y reads
DRAWN; NONE where all four read NOT DRAWN (not on the maps through 1983: the model shows it
from the first dated building beside it after 1983, like a walk); two stretches in a row at
least, or a whole short street. A LATE stretch is a candidate: it is written only once it has
been looked at on the sheets and entered in REVIEW (purple is not always a road). Streets
dated by eye elsewhere (HAND) are left alone; a stretch read by eye in HAND counts as looked at.

Writes gatech/data/streets.json { editions, late: [[year, name, [x, z, ... decimetres]]],
none: [[name, [...]]] } and tools/data/streets_report.md. Motorways are left to the model's
own rule (the Connector, 1951); tunnels and ways under 24 m are not read.

Needs numpy, opencv-python-headless, pillow, pyproj (as gen_topo.py).
Usage:  python3 tools/gen_streets.py gatech [--debug dir]
"""
import json, os, sys
import numpy as np
import cv2

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import gen_topo as T

ROOT = T.ROOT
# each edition's shift onto today's outlines (m east, m south), as gen_topo.py fits and prints it
SHIFT = {'gatech': {1954: (1, -7), 1968: (-1, -15), 1973: (-4, -10), 1983: (-3, -8)}}
CLS = ('trunk', 'trunk_link', 'primary', 'primary_link', 'secondary', 'secondary_link', 'tertiary', 'tertiary_link',
       'residential', 'unclassified', 'living_street')
OFF = np.arange(-14, 15)
OFFP = np.arange(-24, 25)       # the purple plate of a photorevision lies up to 20 m off the black
PURPLE = 0.6                    # a purple line along a stretch: a road of the revision
DRAWN, CLEAR = 0.5, 0.3
PIECE = 15                      # samples (2 m apart) to a stretch
# A stretch read as first drawn on a revision is only a candidate: purple is also a freeway
# ramp, the hachures of a cutting, a woodland pattern. Each is looked at on the sheets (--debug)
# and entered here, by street and the stretch's first point: (kept, what the sheet shows).
# One not entered is not written.
REVIEW = {'gatech': {
    ('17th Street Northwest', 46, -2063): (False, 'purple hachures of a cutting on the revision of 1968, not a road'),
    ('17th Street Northwest', 279, -2103): (False, 'a purple ground pattern on the revision of 1983, not a road'),
    ('Ellis Street Northeast', 1420, 1524): (False, 'a ramp of the freeway interchange on the revision of 1968; the street itself is not told apart'),
    ('Baker Highland Conn Northeast', 1383, 1202): (False, 'the freeway beside it on the revision of 1973, 20 m off'),
    ('McAfee Street Northwest', 19, 658): (True, 'a purple double line on it on the revision of 1983'),
    ('Ted Turner Drive Northwest', 566, 747): (True, 'a purple double line on it on the revision of 1983'),
    ('West Marietta Street Northwest', -1820, -827): (True, 'a purple road on it on the revision of 1983'),
    ('', -1997, 1814): (True, 'a purple road on it on the revision of 1983'),
    ('', 603, 556): (False, 'the purple double line of the revision of 1983 ends short of it'),
}}
# Stretches read by eye on the four editions, where the reading above is unclear or wrong:
# (name, box x0 z0 x1 z1, year or None for "no claim", why). A year of 0: on the map of 1954.
HAND = {'gatech': [
    # dated by eye in gatech/js/data/history.js (STREET_FROM, by name): no reading here
    ('Tech Parkway', (-945, -300, -120, 137), None, ''),
    ('Ferst Drive', (-728, -205, -178, 24), None, ''),
    ('Ferst Drive', (-165, -615, -38, -484), None, ''),
    # the unclear stretches of two pieces or more that the map of 1954 reads empty and a later
    # edition draws, looked at on the four editions (3 December 2026); those drawn on 1954 after all
    # (lettering, a faint casing, the tint) and those in a freeway interchange are left unclear
    ('Marietta Street', (-1724, -823, -1666, -795), 1983, 'railway tracks on the maps of 1954-1973; a purple road on it on the revision of 1983'),
    ('West Marietta Street Northwest', (-1816, -837, -1732, -804), 1983, 'contours only on the maps of 1954-1973 (the old road ran south of it); a purple road on it on the revision of 1983'),
    ('Doctor Thomas Winston Cole Junior Way Southwest', (-1028, 2270, -915, 2295), 1968, 'not on the map of 1954 (diagonal streets crossed there); a purple double line on it on the revision of 1968'),
    ('Northside Drive Northwest', (-1073, -589, -1040, -535), 1983, 'not on the maps of 1954-1973; the purple realigned road on it on the revision of 1983'),
    ('Northside Drive Northwest', (-1162, -716, -1084, -616), 1983, 'not on the maps of 1954-1973; the purple realigned road on it on the revision of 1983'),
    ('Centennial Olympic Park Drive Southwest', (-473, 2253, -399, 2357), 1968, 'not on the map of 1954; a purple double line on it on the revision of 1968'),
    ('Centennial Olympic Park Drive Southwest', (-410, 2137, -360, 2248), 1968, 'not on the map of 1954; a purple double line on it on the revision of 1968'),
    ('Martin Luther King Junior Drive Southwest', (-235, 1994, -128, 2041), 1968, 'the railway yards of Terminal Station on the map of 1954; a purple road on it on the revision of 1968'),
    ('Martin Luther King Junior Drive Southwest', (-351, 1993, -269, 2017), 1968, 'the railway yards of Terminal Station on the map of 1954; a purple road on it on the revision of 1968'),
    ('Martin Luther King Junior Drive Southwest', (-484, 2002, -434, 2042), 1968, 'the railway yards of Terminal Station on the map of 1954; a purple road on it on the revision of 1968'),
    ('Elliott Street', (-351, 1967, -326, 2019), 1968, 'the railway yards of Terminal Station on the map of 1954; a purple road on it on the revision of 1968'),
    ('Centennial Olympic Park Drive Northwest', (-352, 1901, -298, 1975), 1968, 'the railway yards of Terminal Station on the map of 1954; a purple road on it on the revision of 1968'),
    ('Centennial Olympic Park Drive Northwest', (-303, 1768, -67, 1902), 1968, 'the railway yards of Terminal Station on the map of 1954; a purple road on it on the revision of 1968'),
    ('Martin Luther King Jr Drive Southwest', (-126, 2032, -1, 2120), 1968, 'the railway yards of Terminal Station on the map of 1954; a purple road on it on the revision of 1968'),
    ('Centennial Olympic Park Drive Northwest', (-38, 1703, 35, 1762), 1968, 'the railway yards of Terminal Station on the map of 1954; a purple road on it on the revision of 1968'),
    ('McAfee Street Northwest', (7, 540, 32, 595), 1983, 'not on the maps of 1954-1973; a purple double line on it on the revision of 1983'),
    ('Renaissance Parkway Northeast', (1506, 434, 1560, 458), 1983, 'not on the maps of 1954-1973; a purple double line on it on the revision of 1983'),
    ('10th Street Northeast', (820, -992, 877, -968), 1968, 'mid-block on the map of 1954; a purple double line on it on the revision of 1968'),
    ('10th Street Northeast', (659, -1002, 747, -972), 1968, 'mid-block on the map of 1954; a purple double line on it on the revision of 1968'),
    ('10th Street Northeast', (662, -989, 746, -964), 1968, 'mid-block on the map of 1954; a purple double line on it on the revision of 1968'),
    ('Juniper Street Northeast', (1154, -1535, 1178, -1452), 1983, 'not on the maps of 1954-1973; a purple double line on it on the revision of 1983'),
    ('Glendale Terrace Northeast', (1685, -544, 1709, -459), 1968, 'not on the map of 1954; a purple double line on it on the revision of 1968'),
    ('Glendale Terrace Northeast', (1685, -728, 1710, -643), 1968, 'not on the map of 1954; a purple double line on it on the revision of 1968'),
    ('18th Street Northwest', (-626, -2168, -500, -2084), 'none', 'railway tracks on the map of 1954 and on the revision of 1983 (the Atlantic Steel works)'),
    ('18th Street Northwest', (-908, -2020, -757, -1921), 'none', 'railway tracks on the map of 1954 and on the revision of 1983 (the Atlantic Steel works)'),
    ('Tower Street Northwest', (-34, -2262, 45, -2238), 'none', 'open ground on the map of 1954; a purple building of the steel works on the revision of 1983'),
    ('17 1/2 Street Northwest', (-31, -2138, 45, -2114), 'none', 'open ground on the map of 1954; a purple building of the steel works on the revision of 1983'),
    ('17th Street Northwest', (433, -2162, 485, -2138), 'none', 'woods and open ground on the map of 1954; purple buildings on the revision of 1983'),
    ('17th Street Northwest', (429, -2149, 480, -2123), 'none', 'woods and open ground on the map of 1954; purple buildings on the revision of 1983'),
]}


def strengths(a):
    """Line ink per pixel, 0..1: black (for "any line"), black (for a road's casings), red
    fill, purple. Black is read in the red channel, where contours and the tint stay light,
    and generously: the map of 1954 prints its casings thin and brown (a stricter reading
    took a stretch of North Avenue for "not drawn"); a strong contour along a stretch then
    reads as a line, which only makes the stretch unclear."""
    a = a.astype(np.float32); r, g, b = a[..., 0], a[..., 1], a[..., 2]
    bg = cv2.medianBlur(a[..., 0].astype(np.uint8), 31).astype(np.float32)
    purple = np.clip((np.minimum(r, b) - g - 10) / 30, 0, 1)
    red = np.clip((r - g - 120) / 50, 0, 1) * (b < 120)
    k = lambda k0, k1: np.clip((bg - r - k0) / k1, 0, 1) * (purple < 0.5)
    return k(30, 45), k(30, 45), red, purple


def sample(P, step=2.0):
    seg = np.diff(P, axis=0); L = np.hypot(*seg.T); s = np.concatenate([[0], np.cumsum(L)])
    t = np.arange(1, max(s[-1] - 1, 1.5), step)
    i = np.clip(np.searchsorted(s, t) - 1, 0, len(seg) - 1)
    q = P[i] + seg[i] * ((t - s[i]) / np.maximum(L[i], 1e-6))[:, None]
    n = np.stack([-seg[i][:, 1], seg[i][:, 0]], 1) / np.maximum(L[i], 1e-6)[:, None]
    return q, n, t, s


def profile(q, n, m, x0, z0, off=OFF):
    h = np.zeros((len(q), len(off)), np.float32)
    for k, o in enumerate(off):
        x = np.round(q[:, 0] + n[:, 0] * o - x0 - 0.5).astype(int); z = np.round(q[:, 1] + n[:, 1] * o - z0 - 0.5).astype(int)
        ok = (x >= 0) & (x < m.shape[1]) & (z >= 0) & (z < m.shape[0])
        h[ok, k] = m[z[ok], x[ok]]
    return h


def near3(v):
    """A line may wander a metre along a stretch: ink at an offset or the next one."""
    return np.maximum(v, np.maximum(np.roll(v, 1), np.roll(v, -1)))


def read(q, n, st, x0, z0):
    """Per stretch: (any line along it, a road drawn along it)."""
    hs, hl, hr = (profile(q, n, m, x0, z0) for m in st[:3])
    hp = profile(q, n, st[3], x0, z0, OFFP)
    hs = np.maximum(hs, hr)
    k = max(1, round(len(q) / PIECE)); out = []
    for ps, pl, pr, pp in zip(np.array_split(hs, k), np.array_split(hl, k), np.array_split(hr, k), np.array_split(hp, k)):
        m = pp.mean(0); pu = float(near3(m)[1:-1].max())          # a purple line or band
        anyline = max(float(near3(ps.mean(0))[1:-1].max()), pu)
        # (purple over more than 22 m of the 48 across: a building block or lettering, not a road)
        if (m >= 0.3).sum() > 22: pu = 0
        l = pl.mean(0); l3 = near3(l); r = pr.mean(0)
        road = max(float(r[2:-2].max()), pu / PURPLE * DRAWN)
        for a in range(1, len(OFF) - 7):
            for w in range(6, 15):
                if a + w >= len(OFF) - 1: break
                mid = l[a + 2:a + w - 1]
                road = max(road, min(l3[a], l3[a + w]) * (1 - float(mid.mean())))
        out.append((anyline, min(road, 1.0)))
    return out


def label(v):
    """A stretch's readings on the editions in order -> the index of the first edition that
    draws it (0: the first; len: none of them), or -1: unclear."""
    for e, (anyline, road) in enumerate(v):
        if road >= DRAWN: return e
        if anyline >= CLEAR: return -1
    return len(v)


def main():
    site = sys.argv[1] if len(sys.argv) > 1 and not sys.argv[1].startswith('-') else 'gatech'
    debug = sys.argv[sys.argv.index('--debug') + 1] if '--debug' in sys.argv else None
    S = T.SITES[site]; x0, z0, x1, z1 = S['crop']
    cache = os.path.join(ROOT, 'tools', '.topo-cache')
    years = [y for y, _, _ in S['editions']]
    raw = {y: T.shifted(T.resample(T.fetch(p, cache), S), *SHIFT[site][y]) for y, p, _ in S['editions']}
    st = {y: strengths(raw[y]) for y in years}
    osm = json.load(open(os.path.join(ROOT, site, 'data', 'osm.json'))); sc = osm['scale']

    ways = []
    for k, r in enumerate(osm['roads']):
        if r['c'] not in CLS or r.get('tunnel'): continue
        P = np.array(r['p'], float) / sc
        if P[:, 0].min() < x0 + 25 or P[:, 0].max() > x1 - 25 or P[:, 1].min() < z0 + 25 or P[:, 1].max() > z1 - 25: continue
        q, n, t, s = sample(P)
        if s[-1] < 24: continue
        R = [read(q, n, st[y], x0, z0) for y in years]                 # editions x stretches
        npc = len(R[0])
        lab = [label([R[e][j] for e in range(len(years))]) for j in range(npc)]
        # by eye: a stretch whose middle lies in a HAND box of its name
        cuts = np.linspace(0, s[-1], npc + 1)
        mids = [(np.interp((cuts[j] + cuts[j + 1]) / 2, s, P[:, 0]), np.interp((cuts[j] + cuts[j + 1]) / 2, s, P[:, 1])) for j in range(npc)]
        hand = [None] * npc
        for name, box, y, why in HAND.get(site, []):
            if not (r.get('name') or '').startswith(name): continue
            for j, (mx, mz) in enumerate(mids):
                if box[0] < mx < box[2] and box[1] < mz < box[3]:
                    lab[j] = -1 if y is None else len(years) if y == 'none' else 0 if y == 0 else years.index(y); hand[j] = why
        ways.append(dict(k=k, c=r['c'], name=r.get('name', ''), P=P, s=s, cuts=cuts, R=R, lab=lab, hand=hand))

    def cut(w, a, b):
        """The way's line between two distances along it."""
        P, s = w['P'], w['s']
        d = [a] + [float(v) for v in s if a < v < b] + [b]
        return [[float(np.interp(v, s, P[:, 0])), float(np.interp(v, s, P[:, 1]))] for v in d]

    late, none, runs = [], [], []
    tot = {k: 0.0 for k in ['old', 'unclear', 'none'] + years[1:]}
    for w in ways:
        lab, n = w['lab'], len(w['lab']); j = 0
        while j < n:
            e = j
            while e < n and lab[e] == lab[j]: e += 1
            a, b = float(w['cuts'][j]), float(w['cuts'][e]); L = b - a
            byhand = any(h for h in w['hand'][j:e])
            keep = lab[j] > 0 and (e - j >= 2 or e - j == n or byhand)
            key = 'old' if lab[j] == 0 else 'unclear' if lab[j] < 0 or not keep else 'none' if lab[j] == len(years) else years[lab[j]]
            if keep:
                p = cut(w, a, b)
                rv = (True, '') if lab[j] == len(years) else (True, rec_hand) if (rec_hand := next((h for h in w['hand'][j:e] if h), None)) else REVIEW.get(site, {}).get((w['name'], round(p[0][0]), round(p[0][1])))
                rec = dict(name=w['name'], c=w['c'], k=w['k'], L=round(L), p=p, hand=next((h for h in w['hand'][j:e] if h), None),
                           y=None if lab[j] == len(years) else years[lab[j]],
                           scores=[[round(float(np.mean([w['R'][ed][i][0] for i in range(j, e)])), 2), round(float(np.mean([w['R'][ed][i][1] for i in range(j, e)])), 2)] for ed in range(len(years))])
                rec['review'] = rv
                if not (rv and rv[0]): key = 'unclear'
                runs.append(rec)
                flat = [round(v * 10) for pt in p for v in pt]
                if rec['y'] is None: none.append([w['name'], flat])
                elif rv and rv[0]: late.append([rec['y'], w['name'], flat])
            tot[key] += L
            j = e

    # calibration: streets that are certainly old (every stretch plainly drawn on the three later
    # editions), read on each edition on their line and 38 m to the side of it (mid-block)
    cal = []
    sure = [w for w in ways if w['c'] == 'residential' and all(min(v[1] for v in w['R'][e]) >= 0.5 for e in range(1, len(years)))]
    for e, y in enumerate(years):
        tr = np.array([v for w in sure for v in w['R'][e]])
        nu = []
        for w in sure:
            q, n, t, s = sample(w['P']); nu += read(q + n * 38, n, st[y], x0, z0)
        nu = np.array(nu)
        cal.append((y, len(tr), float((tr[:, 0] < CLEAR).mean()), float((tr[:, 1] >= DRAWN).mean()), float((nu[:, 1] >= DRAWN).mean()), float((nu[:, 0] < CLEAR).mean())))

    out = dict(source='U.S. Geological Survey, Historical Topographic Map Collection: ' + '; '.join(t for _, _, t in S['editions']),
               editions=years, late=late, none=none)
    json.dump(out, open(os.path.join(ROOT, site, 'data', 'streets.json'), 'w'), separators=(',', ':'))

    def wording(r):
        if r['y'] is None: return f'not on the USGS maps of {years[0]}-{years[-1]}'
        i = years.index(r['y'])
        return ('not on the USGS map of ' + ', '.join(str(v) for v in years[:i]) + f'; on the revision of {r["y"]}') if i == 1 else \
               ('not on the USGS maps of ' + ', '.join(str(v) for v in years[:i]) + f'; on the revision of {r["y"]}')
    lines = ['# Streets by the USGS maps', '',
             'Made by `tools/gen_streets.py`: which of the registered editions (' + ', '.join(map(str, years)) + ') first draws each stretch of',
             "today's streets. Only stretches the earlier editions plainly do not draw are dated; the rest is left as it was.", '',
             f'{len(ways)} streets read ({round(sum(w["s"][-1] for w in ways) / 1000, 1)} km).', '',
             '| Reading | km |', '|---|---|',
             f'| drawn on the map of {years[0]} (no change) | {tot["old"] / 1000:.1f} |'] + \
            [f'| first drawn on the revision of {y} | {tot[y] / 1000:.2f} |' for y in years[1:]] + \
            [f'| on none of them (shown from the first dated building beside it after {years[-1]}) | {tot["none"] / 1000:.2f} |',
             f'| unclear, or a single short stretch (no claim) | {tot["unclear"] / 1000:.1f} |', '',
             '## Calibration', '',
             'Streets that are certainly old (every stretch plainly drawn on the three later editions), read on their own line and',
             'on a line 38 m to the side of it (mid-block: lot lines, lettering, building blocks, sometimes the next street).', '',
             '| Edition | stretches | old street read "not drawn" | old street read "drawn" | mid-block read "drawn" | mid-block read "not drawn" |', '|---|---|---|---|---|---|'] + \
            [f'| {y} | {n} | {a * 100:.1f}% | {b * 100:.0f}% | {c * 100:.1f}% | {d * 100:.0f}% |' for y, n, a, b, c, d in cal] + \
            ['', '## Dated stretches', '',
             'Scores per edition: any line along it / a road drawn along it (0-1).', '',
             'A stretch first drawn on a revision is a candidate until it has been looked at on the sheets (`REVIEW` in the tool):',
             'kept, or left out with what the sheet shows instead. Stretches on none of the editions are written as read',
             '(ten of them looked at on the sheets, all right).', '',
             '| Street | from (x, z) | to (x, z) | m | shown from | evidence | scores ' + ' '.join(map(str, years)) + ' |', '|---|---|---|---|---|---|---|']
    for r in sorted(runs, key=lambda r: (r['y'] or 9999, r['name'] or '~', r['p'][0][0])):
        a, b = r['p'][0], r['p'][-1]; rv = r['review']
        shown = ('after ' + str(years[-1])) if r['y'] is None else str(r['y']) if rv and rv[0] else 'not dated'
        note = wording(r) if r['y'] is None else (wording(r) + ' (' + rv[1] + ')') if rv and rv[0] else ('candidate ' + str(r['y']) + ', left out: ' + rv[1]) if rv else ('candidate ' + str(r['y']) + ', not looked at yet')
        lines.append(f"| {r['name'] or '(' + r['c'] + ')'} | {a[0]:.0f}, {a[1]:.0f} | {b[0]:.0f}, {b[1]:.0f} | {r['L']} | {shown} | "
                     f"{note} | {' '.join('%.2f/%.2f' % tuple(v) for v in r['scores'])} |")
    os.makedirs(os.path.join(ROOT, 'tools', 'data'), exist_ok=True)
    open(os.path.join(ROOT, 'tools', 'data', 'streets_report.md'), 'w').write('\n'.join(lines) + '\n')
    print(f'{len(ways)} streets; late {len(late)} stretches, none {len(none)}; km:', {k: round(v / 1000, 2) for k, v in tot.items()})
    for c in cal: print('calibration', c[0], 'n=%d old-as-clear %.3f old-as-drawn %.2f null-as-drawn %.3f null-as-clear %.2f' % c[1:])

    if debug:
        # each edition with the readings on it (green drawn, red not drawn, orange unclear; the
        # dated stretches thick, with their year), in tiles of 800 x 600 m, three times enlarged
        os.makedirs(debug, exist_ok=True)
        K = 3
        json.dump([dict(r, p=[[round(v, 1) for v in pt] for pt in r['p']]) for r in runs], open(os.path.join(debug, 'runs.json'), 'w'))
        # every stretch read: street, middle, label (-1 unclear, 0.. the first edition that draws it), scores
        pcs = []
        for w in ways:
            for j, lb in enumerate(w['lab']):
                d = (w['cuts'][j] + w['cuts'][j + 1]) / 2
                pcs.append([w['name'], w['c'], round(float(np.interp(d, w['s'], w['P'][:, 0]))), round(float(np.interp(d, w['s'], w['P'][:, 1]))), lb,
                            [[round(float(v), 2) for v in w['R'][e][j]] for e in range(len(years))]])
        json.dump(pcs, open(os.path.join(debug, 'pieces.json'), 'w'))
        for tx in range(x0, x1, 800):
            for tz in range(z0, z1, 600):
                R = [r for r in runs if any(tx <= p[0] < tx + 800 and tz <= p[1] < tz + 600 for p in r['p'])]
                if not R: continue
                row = []
                for e, y in enumerate(years):
                    im = cv2.resize(raw[y][tz - z0:tz - z0 + 600, tx - x0:tx - x0 + 800], None, fx=K, fy=K, interpolation=cv2.INTER_CUBIC)[..., ::-1].copy()
                    im = (im * 0.55 + 110).clip(0, 255).astype(np.uint8)
                    for w in ways:
                        if w['P'][:, 0].max() < tx or w['P'][:, 0].min() > tx + 800 or w['P'][:, 1].max() < tz or w['P'][:, 1].min() > tz + 600: continue
                        for j in range(len(w['lab'])):
                            anyline, road = w['R'][e][j]
                            col = (0, 150, 0) if road >= DRAWN else (0, 0, 255) if anyline < CLEAR else (0, 150, 255)
                            pts = np.array([[(p[0] - tx) * K, (p[1] - tz) * K] for p in cut(w, float(w['cuts'][j]), float(w['cuts'][j + 1]))], np.int32)
                            cv2.polylines(im, [pts], False, col, 2, cv2.LINE_AA)
                    for r in R:
                        pts = np.array([[(p[0] - tx) * K, (p[1] - tz) * K] for p in r['p']], np.int32)
                        cv2.polylines(im, [pts + 9], False, (200, 0, 200), 2, cv2.LINE_AA)       # (beside the line, not over it)
                        m = pts[len(pts) // 2]
                        cv2.putText(im, str(r['y'] or 'none'), (int(m[0]) + 12, int(m[1]) + 4), cv2.FONT_HERSHEY_SIMPLEX, 0.6, (200, 0, 200), 2, cv2.LINE_AA)
                    cv2.putText(im, f'{y}  x {tx}..{tx + 800}  z {tz}..{tz + 600}', (10, 30), cv2.FONT_HERSHEY_SIMPLEX, 0.9, (0, 0, 0), 2, cv2.LINE_AA)
                    row.append(im)
                cv2.imwrite(os.path.join(debug, f'streets_{tx}_{tz}.jpg'), np.vstack([np.hstack(row[:2]), np.hstack(row[2:])]), [cv2.IMWRITE_JPEG_QUALITY, 80])


if __name__ == '__main__':
    main()
