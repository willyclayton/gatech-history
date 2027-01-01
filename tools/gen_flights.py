#!/usr/bin/env python3
"""The lost buildings of two flights (guidebook 4.41): the aerial photograph of 1959 or 1960 and Fulton County's of 2000 to 2020.

  node tools/dump_catalog.mjs gatech --page --no-flights > cat.json;  python3 tools/gen_flights.py cat.json

Reads tools/data/flights.json (the readings; the photograph of 1960, Georgia Tech Archives, is never published) and writes gatech/data/flights.json
{stand60, own, buildings, herndon, clear41, first, gone, none}. A building's first year is that of the first USGS map (1968, 1973, 1983) which draws it in every edition up to its flight,
or the flight's; its last year the last flight with it, or the last of those maps in a row that still draws it. Needs numpy, opencv-python-headless, pillow, pyproj.
"""
import json, os, sys
import numpy as np, cv2
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); sys.path.insert(0, os.path.join(ROOT, 'tools'))


def read_far(by):
    """tools/data/flights_read.json (guidebook 4.43) to years. The outline's last run of flights with its roof counts: the flight before it that has none, the flight after it that has none or another
    building. No roof on any, and bare ground on 2012 and 2015: there is no such building."""
    R = json.load(open(f'{ROOT}/tools/data/flights_read.json')); L = R['large']; first, gone, none = {}, {}, []
    for i, v, Y in [(i, v, R['years']) for i, v in R['read'].items()] + [(i, L['read'][i], L['years']) for i in L['use']]:
        if i not in by: continue
        if '1' not in v:
            if v[3:5] == '00' and by[i]['built'] <= 2015: none.append(i)
            continue
        z = v.rindex('1'); a = max(v.rfind('0', 0, z), v.rfind('x', 0, z)); f = v.index('1', a + 1)
        first[i] = [Y[f], Y[a] if a >= 0 else 0]
        if z < 5 and any(c in '0x' for c in v[z + 1:]): gone[i] = [Y[z], Y[next(k for k in range(z + 1, 6) if v[k] in '0x')]]
    for k, d in (('first', first), ('gone', gone)): d.update({i: v for i, v in R['tight'][k].items() if i in by})   # (narrowed on the flights between)
    S = R['small']; none += [i for i in S['none'] if i in by]                     # (the small ones, guidebook 4.45: what two looks agree on)
    for k, d in (('first', first), ('gone', gone)): d.update({i: v for i, v in S[k].items() if i in by})
    return dict(first=first, gone=gone, none=none)


def fed(by):
    """tools/data/flights70.json (guidebook 4.46), the federal flights of 1972, 1978 and 1988 read by eye, to years. a: a building first seen later; b: one last seen earlier, or said to end later"""
    p = f'{ROOT}/tools/data/flights70.json'; first, last, gone = {}, {}, {}
    if not os.path.exists(p): return None
    R = json.load(open(p)); Y = R['years']; no49 = set(json.load(open(f'{ROOT}/tools/data/air1949.json')).get('not49', []))   # (not there in March 1949 either, 4.45)
    for i, v in R['a'].items():                                                # (the year it is first seen, and the last before it without its roof)
        if '1' in v: f = v.index('1'); first[i] = [Y[f], max([Y[k] for k in range(f) if v[k] in '0x'] + [1949 if i in no49 else 0])]
        else: first[i] = [2000, max(Y[k] for k in range(len(Y)) if v[k] in '0x')]
    for i, v in R['b'].items():
        n = [k for k in range(len(Y)) if v[k] in '0x']; s = [k for k in range(n[0] if n else len(Y)) if v[k] == '1']
        if s: last[i] = Y[s[-1]]
        if n: gone[i] = Y[n[0]]
    last.update(R.get('later', {})); first.update(R.get('own', {}))
    for i in no49:
        if i not in first: first[i] = [2000, 1949]
    return dict(first=first, last=last, gone=gone, till=R.get('till', {}))


def main():
    import gen_sanborn as G, gen_topo
    if len(sys.argv) < 2: sys.exit(__doc__)
    D = json.load(open(f'{ROOT}/tools/data/flights.json')); cat = json.load(open(sys.argv[1])); by = {r['id']: r for r in cat}
    T = gen_topo.load('gatech'); ED = [dict(year=e['year'], solid=e['solid'], tint=e['tint'], x0=T['x0'], z0=T['z0']) for e in T['E']]; ED = [e for e in ED if e['year'] > 1960]
    def on(ring):                                                              # (past a map's edge it says nothing)
        try: return [G.topo_at(e, ring)[0] >= .6 for e in ED]
        except ValueError: return [False] * len(ED)

    def lies(a, b):                                                            # the share of a that lies on b
        a, b = np.float32(a), np.float32(b); o = np.minimum(a.min(0), b.min(0)) - 1; w, h = np.int32((np.maximum(a.max(0), b.max(0)) - o + 2) * 4)
        m, n = (cv2.fillPoly(np.zeros((h, w), np.uint8), [np.int32((r - o) * 4)], 1) for r in (a, b)); return float((m & n).sum()) / max(m.sum(), 1)

    def clash(ring, y0, y1):
        c = np.mean(ring, 0)
        for r in cat:
            if r['partOf'] or r['hidden'] or r['built'] > y1 or (r['gone'] or 9e9) <= y0 or abs(r['cx'] - c[0]) > 120 or abs(r['cz'] - c[1]) > 120: continue
            a, b = lies(ring, r['ring']), lies(r['ring'], ring)
            if a > .15 or b > .3: print('  on', r['id'], r['name'], r['built'], r['gone'], r['from'], f'{a:.0%} of it, {b:.0%} of that')

    out = []
    for q in D['buildings']:
        s = on(q['ring']); e = {k: v for k, v in q.items() if k not in ('last', 'seen')}
        if 'built' not in q:
            y = q['seen']; how = 'air60' if y == 1960 else 'usgs' if y < 2000 else 'aerial'
            if y == 2000:
                for i in range(len(ED) - 1, -1, -1):
                    if not s[i]: break
                    y, how = ED[i]['year'], 'usgs'
            e.update(built=y, how=how)
        if 'gone' not in q and 'stands' not in q:
            last = q.get('last')
            if not last:
                last = 1960
                for i, v in enumerate(s):
                    if not v: break
                    last = ED[i]['year']
            e['last'] = last
        out.append(e); print(q['key'], q.get('nm', ''), e['built'], e.get('how', 'record'), e.get('last') or e.get('gone') or 'stands', s); clash(q['ring'], e['built'], e.get('last') or e.get('gone') or 2026)
    site, north, south = np.float32(D['herndonSite']), 2008, 0
    old = [r for r in cat if not r['partOf'] and r['from'] in ('atlas28', 'map') and r['built'] < 1941 < (r['gone'] or 9e9) and cv2.pointPolygonTest(site, (float(r['cx']), float(r['cz'])), False) >= 0]
    keep = [r['id'] for r in old for p in D['herndonKeep'] if cv2.pointPolygonTest(np.float32(r['ring']), p, False) >= 0]
    rows = []
    for ring in D['herndon']:                                                  # the north rows stand on the flight of 2008; the south ones are on none
        last = 2008 if np.mean(ring, 0)[1] < 690 else 1960
        if last == 1960:
            for e, v in zip(ED, on(ring)):
                if not v: break
                last = e['year']
        rows.append([ring, last])
    print(len(rows), 'rows of Herndon Homes, last seen', {y: sum(r[1] == y for r in rows) for y in {r[1] for r in rows}})
    stand = [i for i in D['stand60'] if i in by and by[i]['gone'] and by[i]['gone'] < 1961.4]
    print(len(stand), 'of', len(D['stand60']), 'houses stand longer;', len(old) - len(keep), 'houses cleared for Herndon Homes;', [i for i in D['own'] if i not in by], 'not in the catalogue')
    T1 = json.load(open(f'{ROOT}/tools/data/flights_read.json'))['tight']; far = read_far(by); print('read on six flights:', {k: len(v) for k, v in far.items()})
    D['first'], D['gone'], D['none'] = {**D['first'], **far['first'], **{i: v for i, v in D['first'].items() if i not in T1['first']}}, {**D['gone'], **far['gone'], **{i: v for i, v in D['gone'].items() if i not in T1['gone']}}, sorted({*D['none'], *far['none']})
    json.dump(dict(stand60=stand, own=D['own'], buildings=out, herndon=rows, clear41=sorted(r['id'] for r in old if r['id'] not in keep), **{k: D[k] for k in ('first', 'gone', 'none')}, fed=fed(by)), open(f'{ROOT}/gatech/data/flights.json', 'w'), ensure_ascii=False, separators=(',', ':'))


if __name__ == '__main__':
    main()
