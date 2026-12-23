#!/usr/bin/env python3
"""Years of buildings from Fulton County's structures map.

The county's street base map (gismaps.fultoncountyga.gov, FultonStreetBaseMap, layer 252
"Structures") draws every structure with the year the tax assessor's records give it. This
fetches the layer (only the fields named in FIELDS: no owners, no addresses), matches each
structure to the outline of the catalogue it overlaps, checks the years against buildings dated
by better sources and against the first map or photograph that shows each building, and writes
gatech/data/structures.json { b: { id: year } } and tools/data/structures_report.md.

Where the structures' outlines do not settle it, the parcel does (parcels(), guidebook 4.29.5): the
city's parcel layer, of which only PFIELDS are asked for (it also holds owners and addresses: never).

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
PURL = 'https://gis.atlantaga.gov/dpcd/rest/services/ReferenceData/ShortTermRental_Granicus/MapServer/0/query'
PFIELDS = 'OBJECTID,PARCELID,YrBlt,Stories,AreaSF,TaxYear'
MLAT = 110857.0
S = SITES['gatech']


def get(url=URL, **q):
    q['f'] = 'json'
    r = subprocess.run(['curl', '-sS', '--fail', '--max-time', '120', '--retry', '3', '-A', UA, url + '?' + urllib.parse.urlencode(q)], check=True, capture_output=True)
    d = json.loads(r.stdout)
    if 'error' in d: raise SystemExit(d['error'])
    return d


def fetch(url=URL, fields=FIELDS, name='structures', step=150):
    fn = os.path.join(CACHE, name + '.json')
    if os.path.exists(fn): return json.load(open(fn))
    os.makedirs(CACHE, exist_ok=True)
    W, So, E, N = S['bbox']
    q = dict(geometry=f'{W},{So},{E},{N}', geometryType='esriGeometryEnvelope', inSR='4326', spatialRel='esriSpatialRelIntersects', where='1=1')
    ids = sorted(get(url, returnIdsOnly='true', **q)['objectIds'])
    out = []
    for i in range(0, len(ids), step):
        d = get(url, objectIds=','.join(map(str, ids[i:i + step])), outFields=fields, returnGeometry='true', outSR='4326', geometryPrecision='7')
        out += d['features']
    assert len(out) == len(ids), (len(out), len(ids))
    json.dump(out, open(fn, 'w'))
    return out


def year(a):
    y = str(a['YearBuilt'] or '').strip()
    return int(y) if y.isdigit() and 1800 < int(y) < 2027 else 0


def shape(f):
    """A feature's rings in the model's frame."""
    from shapely.geometry import Polygon
    mlon, p = 111319.5 * math.cos(math.radians(S['lat0'])), None
    for r in (f.get('geometry') or {}).get('rings', []):
        q = Polygon([((x - S['lon0']) * mlon, (S['lat0'] - y) * MLAT) for x, y in r]).buffer(0)
        p = q if p is None else p.symmetric_difference(q)
    return p


def match(cat):
    """Each standing building of the catalogue with the structure that covers it best:
    [record, structure's attributes, overlap / union, structure's area]."""
    from shapely.geometry import Polygon
    from shapely.strtree import STRtree
    st = []
    for f in fetch():
        p = shape(f)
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


def parcels(cat):
    """{ id: (year, how) } for a building at least 70% inside one parcel, the parcel's main building,
    where the parcel has one year (the city's roll, else the county's structures on it), or lying
    across parcels that all have the same one. 'siblings': as large a building beside it."""
    from shapely.geometry import Polygon
    from shapely.strtree import STRtree
    par = {}
    for f in fetch(PURL, PFIELDS, 'parcels', 500):
        a, p = f['attributes'], shape(f)
        if p is None or p.area < 20: continue
        e = par.setdefault((round(p.centroid.x), round(p.centroid.y), round(p.area)), dict(p=p, ids=set(), y=set(), sf=0, st=0))
        e['ids'].add(a['PARCELID'])
        if (a['YrBlt'] or 0) > 1800: e['y'].add(a['YrBlt']); e['sf'] += a['AreaSF'] or 0; e['st'] = max(e['st'], a['Stories'] or 0)
    P = list(par.values()); T = STRtree([e['p'] for e in P])
    sy = collections.defaultdict(set)
    for f in fetch():
        if year(f['attributes']): sy[f['attributes']['ParcelID']].add(year(f['attributes']))
    years = lambda e: (e['y'], 'parcel') if e['y'] else (set().union(*[sy.get(k, set()) for k in e['ids']]), 'structure')
    st = [r for r in cat if r['from'] == 'osm' and not r['partOf'] and r['gone'] is None and len(r['ring']) > 2]
    G = {r['id']: Polygon(r['ring']).buffer(0) for r in st}
    on, host, inp = {}, {}, collections.defaultdict(list)
    for r in st:
        g = G[r['id']]; on[r['id']] = [(g.intersection(P[i]['p']).area / g.area, int(i)) for i in T.query(g)]
        whole = [i for a, i in on[r['id']] if a >= 0.7]
        if whole: host[r['id']] = i = min(whole, key=lambda i: P[i]['p'].area); inp[i].append(r['id'])
    out = {}
    for r in st:
        i, g = host.get(r['id']), G[r['id']]
        if i is None:
            es = [P[k] for a, k in on[r['id']] if a >= 0.08]
            if len(es) < 2 or sum(a for a, _ in on[r['id']] if a >= 0.08) < 0.7: continue
            ys = [years(e)[0] for e in es]; u = set().union(*ys)
            if len(u) == 1 and all(ys): out[r['id']] = (u.pop(), 'parcel span' if all(years(e)[1] == 'parcel' for e in es) else 'span')
            continue
        e = P[i]; ys, how = years(e)
        if len(ys) != 1: continue
        sib = max((G[x].area for x in inp[i] if x != r['id']), default=0)
        if sib > 2 * g.area: continue                               # a lesser building on its parcel
        y = next(iter(ys))
        if sib > g.area / 2:
            if y <= 2000: continue                                  # which of them the year is, nothing says
            how += ' siblings'
        if e['sf'] and e['st'] and not 0.3 < e['sf'] / 10.764 / max(1, e['st']) / g.area < 2.6: continue
        out[r['id']] = (y, how)
    return out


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
    # the parcel's year where the outlines did not settle it
    PY, p, how, struck = parcels(cat), [], collections.Counter(), 0
    V = {m[0]['id']: verdict(*m) for m in M}
    for r in cat:
        if not r['undated'] or r['id'] in b or r['id'] not in PY or r['campus'] or r['area'] < 40: continue
        y, h = PY[r['id']]
        if r['seenBy'] and y > r['seenBy'] or y <= 2000 and 'many buildings' in V.get(r['id'], ''): continue
        if r['id'] in rej: struck += 1; continue
        b[r['id']] = y; how[h] += 1
        if h.startswith('parcel'): p.append(r['id'])
    n = {r['id']: r for r in cat}
    E = [abs(y - n[i]['built']) for i, (y, h) in PY.items() if not n[i]['undated'] and not n[i]['campus'] and i not in REPLACED]
    json.dump(dict(source='Fulton County, FultonStreetBaseMap, layer 252 Structures; City of Atlanta parcels (tax year 2023)', p=sorted(p), b=dict(sorted(b.items())), storeys=dict(sorted(st.items())), replaced=REPLACED),
              open(os.path.join(ROOT, 'gatech', 'data', 'structures.json'), 'w'), separators=(',', ':'))
    # how far the county's years can be trusted: against buildings dated by another source
    D = [(year(m[1]) - m[0]['built'], m) for m in M if not m[0]['undated'] and year(m[1]) and m[2] >= 0.5 and not m[0]['campus'] and m[0]['id'] not in REPLACED]
    w = lambda k, L=D: f'{sum(abs(d) <= k for d, _ in L)} of {len(L)}'
    ys = collections.Counter(b.values())
    out = ['# Years from Fulton County\'s structures map', '', 'Written by `tools/gen_structures.py` (guidebook 4.29).', '',
           f'- {len(b)} buildings dated; {len(st)} houses given the county\'s storeys in place of a height that is the trees\'.',
           f'- Against {len(D)} buildings off campus that another source dates: the same within 2 years {w(2)}, within 5 {w(5)}, within 10 {w(10)}; the county later by more than 5 years: {sum(d > 5 for d, _ in D)} (mostly rebuildings), earlier: {sum(d < -5 for d, _ in D)}.',
           f'- Of the {len(b)}, {sum(how.values())} by their parcel (4.29.5): {dict(how)}; {struck} that the parcel would date are struck out by the photographs (counted above too where the outlines had matched). The parcel rule against {len(E)} buildings another source dates: within 2 years {sum(e <= 2 for e in E)}, within 10 {sum(e <= 10 for e in E)}.',
           f'- Round years: {sum(n for y, n in ys.items() if y < 1965 and y % 10 == 0)} of the {sum(n for y, n in ys.items() if y < 1965)} before 1965 end in 0 (the assessor\'s estimates).', '',
           '## The undated buildings', '', '| result | buildings |', '|---|---|', *[f'| {k} | {n} |' for k, n in why.most_common()], '',
           '## What dated them before', '', '| source | buildings |', '|---|---|', *[f'| {k} | {n} |' for k, n in moved.most_common()], '',
           '## Commonest years', '', ', '.join(f'{y}: {n}' for y, n in ys.most_common(20)), '',
           '## Where another source differs by more than 5 years', '', '| building | that source | county | id |', '|---|---|---|---|',
           *[f"| {m[0]['name'] or '(no name)'} | {int(m[0]['built'])}, {m[0]['src'][:60]} | {year(m[1])} | {m[0]['id']} |" for d, m in sorted(D, key=lambda t: t[0]) if abs(d) > 5]]
    open(os.path.join(ROOT, 'tools', 'data', 'structures_report.md'), 'w').write('\n'.join(out) + '\n')
    print('\n'.join(out[4:19]))


if __name__ == '__main__':
    main(sys.argv[1])
