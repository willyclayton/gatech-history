#!/usr/bin/env python3
"""The Atlas of Atlanta of 1928 made into the model's data (guidebook 4.38): gatech/data/atlas1928.json, report tools/data/atlas1928_report.md.

  node tools/dump_catalog.mjs gatech --page --no-atlas > cat.json;  python3 tools/gen_atlas28.py cat.json

`seen`: records of today it draws (they stood by 1928); `sb`: houses of the Sanborn maps, [east, south, last year seen] (moved onto the atlas's place: the
insurance sheets were fitted block by block, the atlas on its own coordinates), or 0 where the atlas has open ground or another building; `new`: the rest,
[outline, last year seen, why gone, name]. The atlas: S. P. Floore, City of Atlanta, surveyed in 1928, 1:2,400 (Emory University, no copyright).
"""
import collections, json, os, sys
import numpy as np, cv2
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); sys.path.insert(0, os.path.join(ROOT, 'tools'))
K, X0, Z0 = 2, -1110, -1200; W, HH = 1870 * K, 2240 * K
# the buildings with their names written inside (the tracer reads hatching only), traced on a grid; `on`: the record of today that is this building
HAND = [
    dict(nm='Home Park School', ring=[[-367.1, -1151], [-345.6, -1149.7], [-348, -1114.6], [-369.6, -1115.4]]),
    dict(nm='North Atlanta Baptist Church', ring=[[-834.6, -977.1], [-848.3, -967.4], [-829.3, -942.6], [-820, -949.7], [-820.6, -958.6]]),
    dict(nm='Third Baptist Church', ring=[[-109.8, 240.5], [-79.1, 240.2], [-79.1, 257.2], [-110.3, 257.2], [-110.3, 253.2], [-115.7, 253.2], [-115.7, 244.3], [-109.8, 244.3]]),
    dict(nm='Luckie Street School', ring=[[-198.4, 508.6], [-144.7, 509.4], [-144.7, 515.7], [-140.1, 515.9], [-140.1, 524.4], [-144.7, 524.4], [-144.7, 530.4], [-167.3, 530.4], [-167.3, 534.3], [-176.9, 534.3], [-176.9, 530.4], [-198.4, 529.4]]),
    dict(on='w42825797', ring=[[-917.8, -656.9], [-912.2, -656.9], [-912.4, -654], [-897.6, -653.5], [-897.6, -651.5], [-890.7, -651], [-890.9, -640.7], [-887.5, -640.4], [-890, -589.5], [-908.5, -590.5], [-906.8, -636], [-918.7, -633.3], [-918.5, -637.5], [-915.8, -637.5], [-916, -653.5], [-917.8, -653.5]]),
    dict(on='w265351310', ring=[[618, 108], [662, 108], [662, 142], [618, 142]]),
]


def px(r, o=(0, 0)): return np.int32([((x + o[0] - X0) * K, (z + o[1] - Z0) * K) for x, z in r])


def main():
    cat = json.load(open(sys.argv[1])); T49 = json.load(open(f'{ROOT}/tools/data/atlas1928_1949.json'))
    F = json.load(open(f'{ROOT}/tools/data/atlas1928_fit.json')); cover = [v['box'] for v in F.values()]
    inside = lambda x, z, m=0: any(a + m < x < c - m and b + m < z < d - m for a, b, c, d in cover)
    near = lambda P, c, r=4.: len(P) and np.hypot(*(np.asarray(P, float) - c).T).min() < r
    L = [dict(ring=t['ring'], area=t['area']) for t in json.load(open(f'{ROOT}/tools/data/atlas1928_shapes.json')) if t['area'] >= 14 and not near(T49['notABuilding'], np.mean(t['ring'], 0))]
    hm = np.zeros((HH, W), np.uint8)
    for h in HAND: cv2.fillPoly(hm, [px(h['ring'])], 1)
    def part(t):                                                               # (a fragment the tracer made of a named building)
        p = px(t['ring']); x, y = p.min(0); X, Y = p.max(0) + 1; m = np.zeros((Y - y, X - x), np.uint8); cv2.fillPoly(m, [p - [x, y]], 1); s = hm[max(y, 0):Y, max(x, 0):X]
        return s.shape == m.shape and (s[m > 0].mean() if m.any() else 0) > .5
    L = [t for t in L if not part(t)] + [dict(ring=h['ring'], area=abs(cv2.contourArea(np.float32(h['ring']))), nm=h.get('nm', ''), on=h.get('on')) for h in HAND]
    A = np.zeros((HH, W), np.uint8); AI = np.full((HH, W), -1, np.int32)
    for i, t in enumerate(L): cv2.fillPoly(A, [px(t['ring'])], 1); cv2.fillPoly(AI, [px(t['ring'])], i)
    R = [q for q in cat if not q['partOf'] and not q['hidden'] and q['from'] != 'schematic' and X0 + 12 < q['cx'] < X0 + 1858 and Z0 + 12 < q['cz'] < Z0 + 2228]
    MOVES = {'sb388'}                                                          # (the President's House, on the students' map of 1908 by eye)
    SB = [q for q in R if q['from'] == 'sanborn' and (not q['campus'] or q['id'] in MOVES)]
    # how far the insurance sheets lie off the atlas, round each of their houses
    M = np.zeros((HH, W), np.uint8)
    for q in SB:
        if q['area'] > 40 and (q['gone'] or 9e9) > 1928: cv2.fillPoly(M, [px(q['ring'])], 1)
    off = {}
    for q in SB:
        x, z = int((q['cx'] - X0) * K), int((q['cz'] - Z0) * K); h, g = 65 * K, 11 * K; a, b = max(z - h, g), max(x - h, g); m = M[a:z + h, b:x + h].astype(np.float32); T = A[a - g:a + m.shape[0] + g, b - g:b + m.shape[1] + g].astype(np.float32)
        if m.sum() < 300 or T.shape != (m.shape[0] + 2 * g, m.shape[1] + 2 * g): continue
        r = cv2.matchTemplate(T - T.mean(), m - m.mean(), cv2.TM_CCOEFF_NORMED); _, v, _, (i, j) = cv2.minMaxLoc(r)
        if v > .35: off[q['id']] = ((i - g) / K, (j - g) / K)
    def lies(q, o=(0, 0)):
        p = px(q['ring'], o); x0, y0 = np.maximum(p.min(0), 0); x1, y1 = p.max(0) + 1; s = AI[y0:y1, x0:x1]; m = np.zeros((y1 - y0, x1 - x0), np.uint8); cv2.fillPoly(m, [p - [x0, y0]], 1); m = m[:s.shape[0], :s.shape[1]]
        c = collections.Counter(s[m > 0].tolist()); n = int(m.sum()); on = 1 - c.pop(-1, 0) / max(n, 1); b, k = max(c.items(), key=lambda t: t[1]) if c else (None, 0)
        return on, b, k / (n + L[b]['area'] * K * K - k) if c else 0
    seen, sb, taken, report = [], {}, collections.defaultdict(float), collections.defaultdict(list)
    for q in R:
        if not inside(q['cx'], q['cz'], 3): continue
        stands = q['built'] <= 1928.5 and (q['gone'] or 9e9) > 1928.5
        if q['from'] == 'sanborn' and (not q['campus'] or q['id'] in MOVES):
            if not stands: continue
            o = off.get(q['id'], (0, 0)); on, b, iou = lies(q, o)
            if iou > .38 or q['id'] in MOVES:
                c, d = np.mean([np.min(q['ring'], 0), np.max(q['ring'], 0)], 0), np.mean([np.min(L[b]['ring'], 0), np.max(L[b]['ring'], 0)], 0); sb[q['id']] = [round(float(d[0] - c[0]), 1), round(float(d[1] - c[1]), 1), b]; taken[b] = 1
            elif q['area'] >= 45 or on > .3: sb[q['id']] = 0
            elif o != (0, 0): sb[q['id']] = [round(o[0], 1), round(o[1], 1), None]     # (a shed: the atlas leaves most out)
            continue
        on, b, iou = lies(q); named = b is not None and L[b].get('on') == q['id']
        if b is None: continue
        if stands or named:
            if iou > .35 or on > .6 or named: taken[b] = 1 if iou > .3 or named or q['campus'] else taken[b]; report['stands'].append(q['id'])
            elif q['area'] > 60 and q['from'] == 'osm': report['notdrawn'].append((q['id'], q['name'], q['built'], q['src'][:60]))
        ratio = q['area'] / L[b]['area']; county = 'structures map' in q['src'] or 'parcel map' in q['src']
        if q['from'] in ('osm', 'aerial', 'traced') and (q['built'] > 1928.5 or q['undated']) and .55 < ratio < 1.9 and (named or (q['from'] == 'traced' and iou > .35 and q['built'] == 1949) or q['id'] == 'w42825522' or (iou > .5 and q['undated']) or (iou > .5 and county and q['built'] <= 1950)):
            seen.append(q['id']); taken[b] = 1
        elif q['undated'] and q['from'] == 'osm' and stands and iou > .35: seen.append(q['id'])
    # the campus's halls stand on their own records: a shape mostly covered by those of its year is theirs
    own = np.zeros((HH, W), np.uint8)
    for q in cat:
        if not q['hidden'] and q['from'] not in ('sanborn', 'schematic') and q['built'] <= 1928.5 and (q['gone'] or 9e9) > 1928.5 or (q['id'] in seen): cv2.fillPoly(own, [px(q['ring'])], 1)
        if q['from'] == 'sanborn' and q['campus'] and q['built'] <= 1928.5 and (q['gone'] or 9e9) > 1928.5: cv2.fillPoly(own, [px(q['ring'])], 1)
    # the two housing projects cleared their sites
    import gen_sanborn as G, gen_topo
    T = gen_topo.load('gatech'); ED = [dict(year=e['year'], solid=e['solid'], tint=e['tint'], x0=T['x0'], z0=T['z0']) for e in T['E']]
    PR = [(min(r['built'] for r in P), nm, cv2.convexHull(np.vstack([np.float32(r['ring']) for r in P]))) for nm in ('Techwood Homes', 'Clark Howell Homes') for P in [[r for r in cat if (r['name'] or '').startswith(nm)]] if P]
    def last(ring, area):
        c = np.mean(ring, 0)
        for yr, nm, hull in sorted(PR, key=lambda p: p[0]):
            if cv2.pointPolygonTest(hull, (float(c[0]), float(c[1])), True) > -10: return 1928, f'its site was cleared for {nm} ({yr})'
        if all(cv2.pointPolygonTest(h, (float(c[0]), float(c[1])), True) > -20 for _, _, h in PR): return 1928, f'its site was cleared for the housing projects ({max(p[0] for p in PR)})'
        if near(T49['gone'], c): return 1928, 49
        y = 1949 if near(T49['stands'], c) else 1928
        for e in ED:
            fill, tint = G.topo_at(e, ring)
            if fill >= .6: y = e['year']
            elif tint >= .5 and e is ED[0]: y = e['year']
            else: break
        return y, ''
    new = []; n = collections.Counter()
    for i, t in enumerate(L):
        c = np.mean(t['ring'], 0)
        if taken.get(i) or not inside(*c, -1): n['the model has it'] += 1; continue
        p = px(t['ring']); x0, y0 = np.maximum(p.min(0), 0); x1, y1 = p.max(0) + 1; m = np.zeros((y1 - y0, x1 - x0), np.uint8); cv2.fillPoly(m, [p - [x0, y0]], 1); s = own[y0:y1, x0:x1]; m = m[:s.shape[0], :s.shape[1]]
        if m.sum() == 0 or s[m > 0].mean() > .5: n['under a hall or house of its year'] += 1; continue
        y, why = last(t['ring'], t['area']); n[f'new, last seen {y}' + (', then cleared or gone' if why else '')] += 1
        new.append([[[round(float(x), 1), round(float(z), 1)] for x, z in t['ring']], y, why] + ([t['nm']] if t.get('nm') else []))
    SBO = {}
    for k, v in sb.items():
        if v == 0: SBO[k] = 0; continue
        q = next(q for q in SB if q['id'] == k); ring = [[x + v[0], z + v[1]] for x, z in q['ring']]; c = np.mean(ring, 0)
        SBO[k] = [v[0], v[1]] + ([1928 if near(T49['gone'], c) else 1949 if near(T49['stands'], c) else 1928, 1 if near(T49['gone'], c) else 0] + ([L[v[2]]['nm']] if L[v[2]].get('nm') else []) if v[2] is not None else [])
    was = f'{ROOT}/gatech/data/atlas1928.json'; kept = {k: v for k, v in json.load(open(was)).items() if k in ('streets', 'late')} if os.path.exists(was) else {}   # (gen_atlas28_streets.py's, kept)
    json.dump(dict(source='Atlas of Atlanta and vicinity, 1928: S. P. Floore, City of Atlanta Construction Department (Emory University Libraries, no copyright). Made by tools/gen_atlas28.py.', cover=[[round(v) for v in b] for b in cover], seen=seen, sb=SBO, new=new, shift={k: v for k, v in json.load(open(f'{ROOT}/tools/data/atlas28_shift.json')).items() if k != 'what'}, **kept), open(f'{ROOT}/gatech/data/atlas1928.json', 'w'), separators=(',', ':'))
    z = collections.Counter('another or none there' if v == 0 else 'a shed, moved with its block' if len(v) == 2 else 'drawn' for v in SBO.values())
    rep = ['# The Atlas of Atlanta of 1928 (tools/gen_atlas28.py)', '', f'{len(L)} buildings traced on four sheets.', ''] + [f'- {v} {k}' for k, v in n.most_common()] + ['', f'Records of today it proves older than the model had: {len(seen)}. Sanborn houses: ' + ', '.join(f'{v} {k}' for k, v in z.items()) + '.', '', 'Dated to 1928 or before in the model, not drawn by the atlas (over 60 m2):', ''] + [f'- {a} {b} {c}: {d}' for a, b, c, d in report['notdrawn']]
    open(f'{ROOT}/tools/data/atlas1928_report.md', 'w').write('\n'.join(rep) + '\n'); print('\n'.join(rep[:14])); print(os.path.getsize(f'{ROOT}/gatech/data/atlas1928.json') // 1024, 'KB')


if __name__ == '__main__': main()
