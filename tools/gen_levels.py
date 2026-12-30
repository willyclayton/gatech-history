#!/usr/bin/env python3
"""The levels of flat roofs, read again off the survey's own returns (30 December 2026, guidebook 4.31).

gen_lidar.py's zones come off 1 m grids by joining neighbouring cells: a penthouse joined to its roof by a ramp of blurred cells
was lost, whole (Bunger-Henry's middle, the Biosystems Building's, Molecular Science's west one). Here the levels are the peaks
of the heights themselves, over 0.5 m cells of the returns classed as building, squared to the building's own axes.

A building's new levels are kept only where they lie closer to the returns than what the model draws (tools/model_heights.mjs, the
model seen from straight above). A roof that no set of levels fits (a curve, a pitch) is printed as such and left: it belongs to
gen_roofs.py.

Usage: python3 tools/gen_levels.py <records.json> <model heights, without extension> [--write] [--only id,id]
       python3 tools/gen_levels.py --slim [--write]    thin false ledges in the levels already written go to the roof beside them (run after any --write)
       ... --settle [--write]    every measured roof, flat or pitched, whose shape is right but stands too high or too low as a whole
                                 (its base reckoned on the survey's ground, the model's on its own 8 m ground) is moved by the difference
Needs numpy, scipy, opencv-python, shapely; the point cache of `gen_roofs.py points`.
"""
import json, math, os, sys
import numpy as np, cv2
from scipy import ndimage as ndi
from shapely.geometry import Polygon, MultiPolygon
from shapely.ops import unary_union
from shapely import affinity
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import gen_roofs as g
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
CELL, EDGE, LEAST = 0.5, 1.2, 9.0        # m; what lies this near the walls is read off the roof inside; the smallest level, m2


def polys(q): return [p for p in ([q] if q.geom_type == 'Polygon' else getattr(q, 'geoms', [])) if p.geom_type == 'Polygon' and p.area > .5]


def squared(c):
    """A cell outline as a plan: few corners, its walls along the building's axes where they lie near them."""
    p = cv2.approxPolyDP(c.astype(np.float32), 0.9 / CELL, True)[:, 0].astype(float)
    if len(p) < 3: return None
    n = len(p); e = np.roll(p, -1, 0) - p; a = np.degrees(np.arctan2(np.abs(e[:, 1]), np.abs(e[:, 0])))
    kind = ['h' if v < 18 else 'v' if v > 72 else 'o' for v in a]
    at = [(p[i, 1] + p[(i + 1) % n, 1]) / 2 if kind[i] == 'h' else (p[i, 0] + p[(i + 1) % n, 0]) / 2 for i in range(n)]; out = []
    for i in range(n):
        k0, k1, a0, a1 = kind[i - 1], kind[i], at[i - 1], at[i]
        if k0 == k1 == 'h': out += [(p[i, 0], a0), (p[i, 0], a1)]
        elif k0 == k1 == 'v': out += [(a0, p[i, 1]), (a1, p[i, 1])]
        else: out.append((a0 if k0 == 'v' else a1 if k1 == 'v' else p[i, 0], a0 if k0 == 'h' else a1 if k1 == 'h' else p[i, 1]))
    q = Polygon(out).buffer(0); return q if q.area > 0 else None


def levels(G, X, Z, Y, B0):
    """[(polygon, height over B0)], and the share of the returns within half a metre of them."""
    rr = list(G.minimum_rotated_rectangle.exterior.coords); s = [np.subtract(rr[i + 1], rr[i]) for i in (0, 1)]
    ax = max(s, key=lambda v: math.hypot(*v)); an = math.atan2(ax[1], ax[0]); ca, sa = math.cos(an), math.sin(an); cx, cz = G.centroid.x, G.centroid.y
    loc = affinity.affine_transform(G, [ca, sa, -sa, ca, -(cx * ca + cz * sa), cx * sa - cz * ca]); back = lambda q: affinity.affine_transform(q, [ca, -sa, sa, ca, cx, cz])
    u0, v0, u1, v1 = loc.bounds; u0 -= 1; v0 -= 1; nu, nv = int((u1 + 1 - u0) / CELL) + 1, int((v1 + 1 - v0) / CELL) + 1
    U, V = (X - cx) * ca + (Z - cz) * sa, -(X - cx) * sa + (Z - cz) * ca; H = Y - B0
    k = (U > u0) & (U < u1 + 1) & (V > v0) & (V < v1 + 1); U, V, H = U[k], V[k], H[k]
    mask = np.zeros((nv, nu), np.uint8); px = lambda r: (np.array([((x - u0) / CELL - .5, (y - v0) / CELL - .5) for x, y in r.coords]) * 16).round().astype(np.int32)
    for q in polys(loc):
        cv2.fillPoly(mask, [px(q.exterior)], 1, shift=4)
        for h in q.interiors: cv2.fillPoly(mask, [px(h)], 0, shift=4)
    i, j = ((U - u0) / CELL).astype(int), ((V - v0) / CELL).astype(int); m = (mask[j, i] > 0) & (H > 1.8); i, j, H = i[m], j[m], H[m]
    if len(H) < 60: return None
    A = np.full(mask.shape, np.nan); o = np.argsort(H); A[j[o], i[o]] = H[o]
    core = ndi.distance_transform_edt(np.pad(mask, 1))[1:-1, 1:-1] * CELL > EDGE
    if core.sum() < 40: core = mask > 0
    A[~core] = np.nan
    if (~np.isnan(A)).sum() < 40: return None
    A = A[tuple(ndi.distance_transform_edt(np.isnan(A), return_distances=False, return_indices=True))]; 
    # how much of the roof slopes: a plane through each 3.5 m square of it that fits, steeper than a drained flat roof
    q = np.arange(-3, 4) * CELL; f = lambda a: ndi.uniform_filter(a, 7); D = ndi.median_filter(A, 3); mu = f(D)
    gu = ndi.correlate1d(ndi.uniform_filter1d(D, 7, axis=0), q, axis=1) / (q @ q); gv = ndi.correlate1d(ndi.uniform_filter1d(D, 7, axis=1), q, axis=0) / (q @ q)
    res = f(D * D) - mu * mu - (gu * gu + gv * gv) * np.mean(q * q); sl = np.hypot(gu, gv)
    levels.slope = float(np.mean(((sl > .07) & (sl < 1.8) & (res < .03 + .02 * sl))[core])); levels.steep = float(np.mean(((sl > .2) & (sl < 1.8) & (res < .06))[core]))
    A = ndi.median_filter(A, 5)
    # the peaks of the heights: a level is a peak that holds some roof of its own
    w = A[mask > 0]; b = np.arange(w.min() - .5, w.max() + .6, .1); hs, _ = np.histogram(w, b); hs = ndi.gaussian_filter1d(hs.astype(float), 1.6)
    pk = [t for t in range(1, len(hs) - 1) if hs[t] >= hs[t - 1] and hs[t] > hs[t + 1] and hs[t] * 5 * CELL * CELL > LEAST * .5]; pk.sort(key=lambda t: -hs[t]); T = []
    for t in pk:
        if all(abs(b[t] + .05 - q) > .8 for q in T): T.append(b[t] + .05)
    if not T: return None
    T = np.array(sorted(T)); lab = np.abs(A[..., None] - T).argmin(-1); lab[mask == 0] = -1
    # pieces too small or too thin to be a level go to the one round them
    for _ in range(6):
        moved = False
        for t in range(len(T)):
            cc, n = ndi.label(lab == t)
            for q, w in enumerate(ndi.find_objects(cc), 1):
                w = tuple(slice(max(0, d.start - 1), d.stop + 1) for d in w); s = cc[w] == q; lw = lab[w]
                if s.sum() * CELL * CELL >= LEAST and ndi.distance_transform_edt(np.pad(s, 1)).max() * CELL >= 1.4: continue
                ring = ndi.binary_dilation(s) & ~s & (lw >= 0)
                if ring.any(): lw[s] = np.bincount(lw[ring]).argmax(); moved = True
        if not moved: break
    keep = [t for t in range(len(T)) if (lab == t).any()]
    # from the lowest up: what stands at a level or above it, squared; each level is that less the next (its edges are shared: no gaps)
    P = []
    for t in keep:
        s = ((lab >= t)).astype(np.uint8)
        if t == keep[0]: P.append(loc); continue
        s = cv2.morphologyEx(s, cv2.MORPH_OPEN, np.ones((3, 3), np.uint8))
        cs, hi = cv2.findContours(cv2.resize(s, None, fx=2, fy=2, interpolation=cv2.INTER_NEAREST), cv2.RETR_CCOMP, cv2.CHAIN_APPROX_NONE); R = []
        for n, c in enumerate(cs):
            c2 = (c.astype(float) + .5) / 2
            q = squared(c2)
            if q is None: continue
            (R.append((q, 1)) if hi[0][n][3] == -1 else R.append((q, -1)))
        q = unary_union([a for a, z in R if z > 0]).difference(unary_union([a for a, z in R if z < 0])) if R else Polygon()
        q = affinity.affine_transform(q, [CELL, 0, 0, CELL, u0, v0]) if not q.is_empty else q
        # (a level's edge within a metre of the wall is the wall)
        q = q.union(q.buffer(1.05, join_style=2).intersection(loc.difference(loc.buffer(-1.05, join_style=2)))).buffer(.02, join_style=2).buffer(-.02, join_style=2).intersection(loc) if not q.is_empty else q
        P.append(q.intersection(P[-1]) if not q.is_empty else q)
    out, bits = [], []
    for n, t in enumerate(keep):
        s = lab == t; er = ndi.binary_erosion(s, iterations=2); h = float(np.median(A[er if er.sum() > 12 else s])); q = P[n]
        if n + 1 < len(P) and not P[n + 1].is_empty: q = q.difference(P[n + 1])
        for r in polys(q.buffer(-.15, join_style=2).buffer(.15, join_style=2) if n else q):
            (bits if n and r.area < LEAST * .7 else out).append((Polygon(r.exterior), h))
    # (a scrap too small for a level goes to the one it touches most: every place on the plan has a roof)
    for r, _ in bits:
        near = max(range(len(out)), key=lambda i: out[i][0].buffer(.1).intersection(r).area, default=None)
        if near is None: continue
        q = out[near][0].union(r.buffer(.05, join_style=2)).buffer(0)
        if q.geom_type == 'Polygon': out[near] = (Polygon(q.exterior), out[near][1])
    return [(back(p).simplify(.12), h) for p, h in out]


def slim(z, least=1.5, low=3.5):
    """Levels less than 3 m wide and within 3.5 m of the roof beside them go to it: returns off a wall's edge, not a roof (the ESM Building's east side)."""
    P = [[Polygon(np.array(q[0]).reshape(-1, 2) / 10).buffer(0), q[1], q[0]] for q in z]; n = 0
    while len(P) > 1:
        thin = [i for i, (p, *_) in enumerate(P) if p.area < 1 or p.buffer(-least).is_empty]; done = False
        for i in sorted(thin, key=lambda i: P[i][0].area):
            p, h, _ = P[i]; near = sorted(((p.buffer(.3).intersection(q).area, j) for j, (q, *_) in enumerate(P) if j != i), reverse=True)
            if not near or near[0][0] <= 0: continue
            j = near[0][1]
            if abs(P[j][1] - h) > low * 10: continue
            q = P[j][0].union(p).buffer(.16, join_style=2).buffer(-.16, join_style=2)
            if q.geom_type != 'Polygon': continue
            P[j][0] = Polygon(q.exterior).simplify(.12); P[j][2] = [int(round(c * 10)) for xy in list(P[j][0].exterior.coords)[:-1] for c in xy]; P.pop(i); n += 1; done = True; break
        if not done: break
    return n, [[c, h] for _, h, c in P]


def main():
    if sys.argv[1] == '--slim':
        fn = os.path.join(ROOT, 'gatech', 'data', 'lidar.json'); L = json.load(open(fn)); t = 0
        for i, e in L['b'].items():
            if e.get('v') and e.get('z') and all(len(q) == 2 for q in e['z']):
                n, z = slim(e['z']); t += n
                if n: e['z'] = z; print(i, n, 'left', len(z))
        print(t, 'ledges')
        if '--write' in sys.argv: json.dump(L, open(fn, 'w'), separators=(',', ':'))
        return
    recs, top = json.load(open(sys.argv[1])), sys.argv[2]; write = '--write' in sys.argv; settle = '--settle' in sys.argv; only = set(sys.argv[sys.argv.index('--only') + 1].split(',')) if '--only' in sys.argv else None
    J = json.load(open(top + '.json')); M = np.fromfile(top + '.bin', '<f4').reshape(J['H'], J['W']); X, Z, Y, C = [np.asarray(a, float) for a in g.load_points('gatech')]
    k = C == 6; bx, bz, by = X[k], Z[k], Y[k]; k = C == 2; gx, gz, gy = X[k], Z[k], Y[k]
    o = np.argsort(bx); bx, bz, by = bx[o], bz[o], by[o]; fn = os.path.join(ROOT, 'gatech', 'data', 'lidar.json'); L = json.load(open(fn)); pfn = os.path.join(ROOT, 'gatech', 'data', 'pitched.json'); PIT = json.load(open(pfn)); pit = PIT['b']; n = 0
    for r in recs:
        if (only and r['id'] not in only) or (not only and ((r['id'] in pit and not settle) or not r['built'] or r['built'] > 2019 or (r['gone'] or 9999) < 2019.3)): continue
        G = unary_union([Polygon(p[0], p[1:]).buffer(0) for p in r['polys']])
        if G.is_empty or G.area < 60: continue
        x0, z0, x1, z1 = G.bounds; a, b = np.searchsorted(bx, (x0, x1)); q = (bz[a:b] > z0) & (bz[a:b] < z1); x, z, y = bx[a:b][q], bz[a:b][q], by[a:b][q]
        from matplotlib.path import Path
        ins = np.zeros(len(x), bool); core = G.buffer(-.8)
        for p in polys(core): ins |= Path(np.array(p.exterior.coords)).contains_points(np.c_[x, z])
        if ins.sum() < G.area * .5: continue
        q = (gx > x0 - 9) & (gx < x1 + 9) & (gz > z0 - 9) & (gz < z1 + 9); ring = list(max(polys(G), key=lambda p: p.area).exterior.coords)[:-1]
        B0 = g.base_of(ring, gx[q], gz[q], gy[q]); i, j = ((x - J['X0']) / J['m']).astype(int), ((z - J['Z0']) / J['m']).astype(int); ok = ins & (i >= 0) & (j >= 0) & (i < J['W']) & (j < J['H'])
        if ok.sum() < 20: continue
        if settle:
            d = M[j[ok], i[ok]] - y[ok]; med = float(np.median(d)); s = int(round(med * 10))
            if abs(s) < 2 or abs(med) > 4 or np.mean(np.abs(d - med) < .6) < .7: continue
            e = pit.get(r['id']) or L['b'].get(r['id'])
            if not e: continue
            n += 1; e['s'] = e.get('s', 0) - s
            for u in e.get('u', []):
                u['e'] -= s; u['top'] -= s
                for a in u.get('f', []) + u.get('g', []): a[2::3] = [h - s for h in a[2::3]]
            if 't' in e: e['t'] -= s
            if 'r' in e: e['r'] = [e['r'][0], e['r'][1] - s, e['r'][2] - s]
            for q in e.get('z', []) + e.get('m', []):
                if len(q) > 5: q[5] -= s
                else:
                    q[1] -= s
                    if len(q) > 3: q[3] -= s
            continue
        old = np.mean(np.abs(M[j[ok], i[ok]] - y[ok]) < .6); v = levels(G, x, z, y, B0)
        if not v: continue
        mod = np.full(len(x), -99.)
        for p, h in v: s = Path(np.array(p.exterior.coords)).contains_points(np.c_[x, z]); mod[s] = np.maximum(mod[s], h + B0)
        new = np.mean(np.abs(mod[ok] - y[ok]) < .6); pitched = levels.slope > .3 or levels.steep > .2; take = new > old + .04 and new > .6 and not pitched or '--force' in sys.argv
        if take or new < .7 or (pitched and old < .8): print(('take  ' if take else 'slopes' if pitched else 'left  '), r['id'][:24].ljust(24), (r['name'] or '')[:26].ljust(26), '%5.0f m2  was %.2f  levels %.2f (%d)%s' % (G.area, old, new, len(v), '  slopes %.2f steep %.2f' % (levels.slope, levels.steep)), flush=True)
        if not take: continue
        n += 1; e = {'z': [[[int(round(c * 10)) for xy in list(p.exterior.coords)[:-1] for c in xy], int(round(h * 10))] for p, h in v]}
        if len(v) == 1: e = {'t': e['z'][0][1]}
        # (the machinery on the roof is kept where it still stands out of the roof under it)
        was = L['b'].get(r['id'], {}).get('m', []); from shapely.geometry import Point
        e_m = [m for m in was if m[5] / 10 > max([h for p, h in v if p.contains(Point(m[0] / 10, m[1] / 10))] or [99]) + .5]
        if e_m: e['m'] = e_m
        L['b'][r['id']] = {**e, 'v': 2}
    print(n, 'buildings')
    if write: json.dump(L, open(fn, 'w'), separators=(',', ':'))
    if write and settle: json.dump(PIT, open(pfn, 'w'), separators=(',', ':'))


if __name__ == '__main__': main()
