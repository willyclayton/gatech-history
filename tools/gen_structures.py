#!/usr/bin/env python3
"""Years of buildings from Fulton County's structures map.

The county's street base map (gismaps.fultoncountyga.gov, FultonStreetBaseMap, layer 252
"Structures") draws every structure with the year the tax assessor's records give it. This
fetches the layer (only the fields named in FIELDS: no owners, no addresses), matches each
structure to the outline of the catalogue it overlaps, checks the years against buildings dated
by better sources and against the first map or photograph that shows each building, and writes
gatech/data/structures.json { b: { id: year } } and tools/data/structures_report.md.

Usage:  node tools/dump_catalog.mjs gatech --page --no-structures > /tmp/cat.json
        python3 tools/gen_structures.py /tmp/cat.json
"""
import collections, json, math, os, re, subprocess, sys, urllib.parse

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from gen_osm import SITES  # noqa: E402

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
CACHE = os.path.join(ROOT, 'tools', '.structures-cache')
URL = 'https://gismaps.fultoncountyga.gov/arcgispub/rest/services/Basemap/FultonStreetBaseMap/MapServer/252/query'
UA = '3d-spots-history-tool/1.0 (static map research; generic client)'
FIELDS = 'OBJECTID,FeatureID,YearBuilt,Stories,FeatType,StructForm,LUC,LUCDesc,ParcelID,AreaSqFt'
MLAT = 110857.0
S = SITES['gatech']


def get(**q):
    q['f'] = 'json'
    r = subprocess.run(['curl', '-sS', '--fail', '--max-time', '120', '--retry', '3', '-A', UA, URL + '?' + urllib.parse.urlencode(q)], check=True, capture_output=True)
    d = json.loads(r.stdout)
    if 'error' in d: raise SystemExit(d['error'])
    return d


def fetch():
    fn = os.path.join(CACHE, 'structures.json')
    if os.path.exists(fn): return json.load(open(fn))
    os.makedirs(CACHE, exist_ok=True)
    W, So, E, N = S['bbox']
    q = dict(geometry=f'{W},{So},{E},{N}', geometryType='esriGeometryEnvelope', inSR='4326', spatialRel='esriSpatialRelIntersects', where='1=1')
    ids = sorted(get(returnIdsOnly='true', **q)['objectIds'])
    out = []
    for i in range(0, len(ids), 150):
        d = get(objectIds=','.join(map(str, ids[i:i + 150])), outFields=FIELDS, returnGeometry='true', outSR='4326', geometryPrecision='7')
        out += d['features']
    assert len(out) == len(ids), (len(out), len(ids))
    json.dump(out, open(fn, 'w'))
    return out


def year(a):
    y = str(a['YearBuilt'] or '').strip()
    return int(y) if y.isdigit() and 1800 < int(y) < 2027 else 0


def match(cat):
    """Each standing building of the catalogue with the structure that covers it best:
    [record, structure's attributes, overlap / union, structure's area]."""
    from shapely.geometry import Polygon
    from shapely.strtree import STRtree
    mlon = 111319.5 * math.cos(math.radians(S['lat0']))
    st = []
    for f in fetch():
        p = None
        for r in (f.get('geometry') or {}).get('rings', []):
            q = Polygon([((x - S['lon0']) * mlon, (S['lat0'] - y) * MLAT) for x, y in r]).buffer(0)
            p = q if p is None else p.symmetric_difference(q)
        if p is not None and p.area > 5: st.append((p, f['attributes']))
    T = STRtree([p for p, _ in st])
    # the largest structure on each parcel: a parcel has one year, its main building's
    main = {}
    for p, a in st: main[a['ParcelID']] = max(main.get(a['ParcelID'], 0), p.area)
    out = []
    for r in cat:
        if r['partOf'] or r['gone'] is not None or r['from'] != 'osm' or len(r['ring']) < 3: continue
        p = Polygon(r['ring']).buffer(0)
        b = max(((p.intersection(st[i][0]).area, int(i)) for i in T.query(p)), default=(0, None))
        if not b[0]: continue
        q, a = st[b[1]]
        out.append((r, a, b[0] / p.union(q).area, q.area, main[a['ParcelID']]))
    return out


# parcels whose year is not one building's: Georgia Tech's, the city's and the state's land
NOT_ONE = re.compile(r'College|Exempt|Vacant|Utility|under construction', re.I)


def verdict(r, a, iou, area, main):
    """'' where the county's year may date the building, else why not."""
    y = year(a)
    if not y: return 'no year in the layer'
    if iou < 0.5: return "the outlines do not agree (overlap under half)"
    if r['campus'] or NOT_ONE.search(a['LUCDesc'] or ''): return 'a parcel of many buildings (campus, public or vacant land)'
    if area < main * 0.5 or r['area'] < 40: return 'a lesser building on its parcel (the year is the main one\'s)'
    if r['seenBy'] and y > r['seenBy']: return 'an earlier map or photograph already shows it'
    if y < 2000 and (r['seenHow'] == 'aerial' and r['seenBy'] > 2000): return 'the photographs show its place changed after 2000'
    return ''


# Today's building took the place of the one the city's survey of 2005-2006 dated: each looked at on
# the county's photographs of 2000, 2005, 2015 and 2022 (guidebook 4.29.3)
REPLACED = ['w951696284', 'w1572077565', 'w947294257', 'r3610410', 'r19828555', 'w1353711488']
REJECT = os.path.join(ROOT, 'tools', 'data', 'structures_reject.txt')


def rejected():
    """Matches a look at the photographs disproved: 'id  why' a line."""
    if not os.path.exists(REJECT): return {}
    return dict(l.split(None, 1) for l in open(REJECT).read().split('\n') if l.strip() and l[0] != '#')


def storeys(r, a, iou):
    """The county's storeys for a house the survey's height makes as tall as the trees over it."""
    s = int(a['Stories'] or 0)
    if not s or iou < 0.5 or not re.search(r'[12] family', a['LUCDesc'] or '') or r['top'] <= 4 * s + 7: return 0
    return 1 if r['area'] < 40 else s


def main(fn):
    cat = json.load(open(fn))
    # the highest roof level the survey gives each building (drawn as parts)
    top = collections.defaultdict(float)
    for r in cat: top[r['partOf'] or r['id']] = max(top[r['partOf'] or r['id']], r['h'])
    for r in cat: r['top'] = top[r['id']]
    M, rej = match(cat), rejected()
    b, st, why, moved = {}, {}, collections.Counter(), collections.Counter()
    for m in M:
        r, a, iou = m[0], m[1], m[2]
        if storeys(r, a, iou): st[r['id']] = storeys(r, a, iou)
        if r['id'] in REPLACED: b[r['id']] = year(a); continue
        if not r['undated']: continue
        v = 'a look at the photographs disproves it' if r['id'] in rej else verdict(*m)
        why[v or 'dated'] += 1
        if not v: b[r['id']] = year(a); moved[r['src'] or ('Home Park, shown from 1925' if r['built'] == 1925 else 'today only')] += 1
    json.dump(dict(source='Fulton County, FultonStreetBaseMap, layer 252 Structures', b=dict(sorted(b.items())), storeys=dict(sorted(st.items())), replaced=REPLACED),
              open(os.path.join(ROOT, 'gatech', 'data', 'structures.json'), 'w'), separators=(',', ':'))
    # how far the county's years can be trusted: against buildings dated by another source
    D = [(year(m[1]) - m[0]['built'], m) for m in M if not m[0]['undated'] and year(m[1]) and m[2] >= 0.5 and not m[0]['campus'] and m[0]['id'] not in REPLACED]
    w = lambda k, L=D: f'{sum(abs(d) <= k for d, _ in L)} of {len(L)}'
    ys = collections.Counter(b.values())
    out = ['# Years from Fulton County\'s structures map', '', 'Written by `tools/gen_structures.py` (guidebook 4.29).', '',
           f'- {len(b)} buildings dated; {len(st)} houses given the county\'s storeys in place of a height that is the trees\'.',
           f'- Against {len(D)} buildings off campus that another source dates: the same within 2 years {w(2)}, within 5 {w(5)}, within 10 {w(10)}; the county later by more than 5 years: {sum(d > 5 for d, _ in D)} (mostly rebuildings), earlier: {sum(d < -5 for d, _ in D)}.',
           f'- Round years: {sum(n for y, n in ys.items() if y < 1965 and y % 10 == 0)} of the {sum(n for y, n in ys.items() if y < 1965)} before 1965 end in 0 (the assessor\'s estimates).', '',
           '## The undated buildings', '', '| result | buildings |', '|---|---|', *[f'| {k} | {n} |' for k, n in why.most_common()], '',
           '## What dated them before', '', '| source | buildings |', '|---|---|', *[f'| {k} | {n} |' for k, n in moved.most_common()], '',
           '## Commonest years', '', ', '.join(f'{y}: {n}' for y, n in ys.most_common(20)), '',
           '## Where another source differs by more than 5 years', '', '| building | that source | county | id |', '|---|---|---|---|',
           *[f"| {m[0]['name'] or '(no name)'} | {int(m[0]['built'])}, {m[0]['src'][:60]} | {year(m[1])} | {m[0]['id']} |" for d, m in sorted(D, key=lambda t: t[0]) if abs(d) > 5]]
    open(os.path.join(ROOT, 'tools', 'data', 'structures_report.md'), 'w').write('\n'.join(out) + '\n')
    print('\n'.join(out[4:18]))


if __name__ == '__main__':
    main(sys.argv[1])
