#!/usr/bin/env python3
"""Square the height zones of gatech/data/lidar.json (made by gen_lidar.py) onto their buildings' own lines.

The zones are traced on half-metre cells, so their corners are cut and their sides wander by a cell
or two. A building's walls do not: they run along two directions, and most of a zone's sides are the
outline's own. Each side of a zone that runs within 20 degrees of one of the building's two directions
is moved to a line shared by every zone side near it: the outline's wall where one is within REACH, else
the sides' own mean place, weighted by their lengths. The survey still says where the zone is; only
the wander goes. Left as traced: a building with many sides off its two directions (a curve), and
any zone whose area would change by more than TOL or whose corner would leave the outline.

Usage:  node tools/dump_catalog.mjs gatech --full > /tmp/cat.json
        python3 tools/square_zones.py /tmp/cat.json [picture.png]    (run once after gen_lidar.py)
"""
import json, math, os, sys
ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')
FILE = os.path.join(ROOT, 'gatech', 'data', 'lidar.json')
REACH, NEAR, TOL, SHORT = 1.7, 1.1, 0.14, 1.3

def area(r): return sum(r[i][0] * r[(i + 1) % len(r)][1] - r[(i + 1) % len(r)][0] * r[i][1] for i in range(len(r))) / 2

def edges(r):
    for i in range(len(r)):
        a, b = r[i], r[(i + 1) % len(r)]
        L = math.hypot(b[0] - a[0], b[1] - a[1])
        if L > 0.05: yield a, b, L

def axis(r):
    """the building's direction (0 to 90 degrees), and the share of its outline that runs along it or square to it"""
    x = y = tot = 0
    for a, b, L in edges(r):
        t = math.atan2(b[1] - a[1], b[0] - a[0]) * 4; x += L * L * math.cos(t); y += L * L * math.sin(t)
    th = math.atan2(y, x) / 4; good = 0
    for a, b, L in edges(r):
        t = (math.atan2(b[1] - a[1], b[0] - a[0]) - th) % (math.pi / 2); t = min(t, math.pi / 2 - t); tot += L; good += L if t < math.radians(5) else 0
    return th, good / tot

def outside(p, r):
    """how far a point lies outside a ring (0 within it)"""
    hit = False; d = 1e9
    for a, b, L in edges(r):
        if (a[1] > p[1]) != (b[1] > p[1]) and p[0] < a[0] + (p[1] - a[1]) * (b[0] - a[0]) / (b[1] - a[1]): hit = not hit
        t = max(0, min(1, ((p[0] - a[0]) * (b[0] - a[0]) + (p[1] - a[1]) * (b[1] - a[1])) / L / L))
        d = min(d, math.hypot(p[0] - a[0] - t * (b[0] - a[0]), p[1] - a[1] - t * (b[1] - a[1])))
    return 0 if hit else d

def runs(R):
    """the ring's sides, alternately along (0) and across (1), each a place and a weight; short ones and corners' cuts taken in"""
    out = []
    for a, b, L in edges(R):
        dx, dy = abs(b[0] - a[0]), abs(b[1] - a[1]); k = 0 if dx >= dy else 1
        w = L if min(dx, dy) < 0.36 * max(dx, dy) else L * 0.05          # (a cut corner says little about where the wall is)
        place = (a[1] + b[1]) / 2 if k == 0 else (a[0] + b[0]) / 2
        if out and out[-1][0] == k: o = out[-1]; o[1] = (o[1] * o[2] + place * w) / (o[2] + w); o[2] += w; o[3] += L
        else: out.append([k, place, w, L])
    if len(out) > 1 and out[0][0] == out[-1][0]:
        o, q = out[0], out.pop(); o[1] = (o[1] * o[2] + q[1] * q[2]) / (o[2] + q[2]); o[2] += q[2]; o[3] += q[3]
    return out

def corners(rs):
    P = []
    for i in range(len(rs)):
        a, b = rs[i], rs[(i + 1) % len(rs)]
        P.append((b[1], a[1]) if a[0] == 0 else (a[1], b[1]))
    return P

def simplify(rs):
    """take out the jogs shorter than SHORT: the two sides they join become one"""
    while len(rs) > 4:
        P = corners(rs); n = len(rs)
        ln = [math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1]) for i in range(n)]
        i = min(range(n), key=lambda k: ln[k])
        if ln[i] >= SHORT: break
        a, b = rs[(i - 1) % n], rs[(i + 1) % n]; wa, wb = ln[(i - 1) % n] + 1e-6, ln[(i + 1) % n] + 1e-6
        m = [a[0], (a[1] * wa + b[1] * wb) / (wa + wb), wa + wb, 0]
        keep = [rs[k] for k in range(n) if k not in ((i - 1) % n, i, (i + 1) % n)]; k0 = (i - 1) % n
        order = [(i + 2 + j) % n for j in range(n - 3)]; rs = [rs[k] for k in order] + [m]
    return rs

def main():
    cat = json.load(open(sys.argv[1])); D = json.load(open(FILE)); B = D.get('b') or D.get('buildings') or D
    host = {r['id']: r for r in cat if not r['partOf'] and r['campus']}
    done = kept = 0; pic = []
    for i, L in B.items():
        if i not in host or not isinstance(L, dict) or not L.get('z'): continue
        ring = host[i]['ring']; th, good = axis(ring)
        if good < 0.8: kept += 1; continue
        c, s = math.cos(-th), math.sin(-th); rot = lambda p: (p[0] * c - p[1] * s, p[0] * s + p[1] * c); back = lambda p: (p[0] * c + p[1] * s, -p[0] * s + p[1] * c)
        lines = [[], []]                                    # the outline's own walls: place, from, to
        for a, b, l in edges([rot(p) for p in ring]):
            if l < 1: continue
            if abs(b[0] - a[0]) > 5 * abs(b[1] - a[1]): lines[0].append(((a[1] + b[1]) / 2, l))
            elif abs(b[1] - a[1]) > 5 * abs(b[0] - a[0]): lines[1].append(((a[0] + b[0]) / 2, l))
        Z = []
        for z in L['z']:
            p = [(z[0][k] / 10, z[0][k + 1] / 10) for k in range(0, len(z[0]), 2)]; Z.append((z, p, runs([rot(q) for q in p])))
        # the shared lines: the outline's first, then the zones' own, gathered
        shared = [sorted(set(round(v, 2) for v, _ in lines[k])) for k in (0, 1)]
        for k in (0, 1):
            own = sorted((r[1], r[2]) for _, _, rs in Z for r in rs if r[0] == k and all(abs(r[1] - v) > REACH for v in shared[k])); grp = []
            for v, w in own:
                if grp and v - grp[-1][0] / grp[-1][1] < NEAR: grp[-1][0] += v * w; grp[-1][1] += w
                else: grp.append([v * w, w])
            shared[k] = shared[k] + [a / b for a, b in grp if b > 0]
        for z, p, rs in Z:
            if len(rs) < 4 or len(z) > 2 and z[2]: continue
            q = [[k, min(shared[k], key=lambda v: abs(v - place)) if shared[k] else place, w, l] for k, place, w, l in rs]
            # neighbours brought to one line fall together
            m = []
            for r in q: m.append(r)
            q = simplify(m); P = [back(v) for v in corners(q)]; A0, A1 = abs(area(p)), abs(area(P))
            if len(P) < 4 or abs(A1 - A0) > max(TOL * A0, 9) or max(outside(v, ring) for v in P) > 1.0: kept += 1; pic.append((ring, p, None)); continue
            if area(P) * area(p) < 0: kept += 1; continue
            z[0] = [round(v * 10) for pt in P for v in pt]; done += 1; pic.append((ring, p, P))
    json.dump(D, open(FILE, 'w'), separators=(',', ':'), ensure_ascii=False)
    print('squared', done, 'left as traced', kept)
    if len(sys.argv) > 2:
        from PIL import Image, ImageDraw
        G = {}
        for r, p, P in pic: G.setdefault(id(r), [r, []])[1].append((p, P))
        G = sorted(G.values(), key=lambda g: -abs(area(g[0])))[:48]; I = Image.new('RGB', (8 * 240, 6 * 240), 'white'); d = ImageDraw.Draw(I)
        for n, (r, zs) in enumerate(G):
            x0, x1, y0, y1 = min(p[0] for p in r), max(p[0] for p in r), min(p[1] for p in r), max(p[1] for p in r); k = 220 / max(x1 - x0, y1 - y0); ox, oy = n % 8 * 240 + 10, n // 8 * 240 + 10
            t = lambda q: [(ox + (v[0] - x0) * k, oy + (v[1] - y0) * k) for v in q]
            d.polygon(t(r), outline=(190, 190, 190))
            for p, P in zs:
                d.polygon(t(p), outline=(230, 120, 60))
                if P: d.polygon(t(P), outline=(20, 60, 200))
        I.save(sys.argv[2])
main()
