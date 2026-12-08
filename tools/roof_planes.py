#!/usr/bin/env python3
"""A roof of many planes, measured on the lidar survey (gen_roofs.py, `fit: 'planes'`).

The roof of the straight skeleton (gen_roofs.py) has one eaves height and one pitch: right for
a dormitory, wrong for a roof of cross gables, hips at several heights and decks (Tech Tower).
Here nothing about the roof's form is assumed. The survey's building returns over the unit are
sorted into planes (each grown from a seed over neighbouring returns that lie on it), the
plan is divided among the planes (each spot to the plane of the nearest return; where two
neighbouring planes cross, the border is moved onto their line of crossing: a ridge, a hip or a
valley), and the pieces are the roof's faces. Where neighbouring faces stand at different
heights a wall joins them (a gable, the side of a raised roof), and round the outline the wall
is carried up from the eaves to the roof's edge.

What it cannot see it does not draw: a plane needs MINPTS returns (a dormer of a square metre
or two is taken into the roof round it).
"""
import math
import numpy as np

CELL = 0.25         # the plan's grid (m)
TOL = 0.18          # a return belongs to a plane within this (m)
MINPTS = 14         # a plane has at least this many returns
MINAREA = 2.5       # a face has at least this area (m2)
LEVEL = 0.06        # a plane flatter than this (rise per metre) is drawn level
STEP = 0.3          # faces that differ by more than this along a border get a wall between them


def _plane(P):
    A = np.c_[P[:, 0], P[:, 1], np.ones(len(P))]
    c, *_ = np.linalg.lstsq(A, P[:, 2], rcond=None)
    return c


def _h(c, x, z):
    return c[0] * x + c[1] * z + c[2]


def segment(P, verbose=False):
    """Sort returns P (n x 3: x, z, height) into planes. Returns (labels, planes): label -1 is
    a return on no plane."""
    from scipy.spatial import cKDTree
    n = len(P)
    tree = cKDTree(P[:, :2])
    nb = tree.query_ball_point(P[:, :2], 1.5)
    # how flat each return's own neighbourhood is
    res = np.full(n, 9.0)
    for i in range(n):
        q = nb[i]
        if len(q) < 6: continue
        c = _plane(P[q]); res[i] = np.sqrt(np.mean((_h(c, P[q, 0], P[q, 1]) - P[q, 2]) ** 2))
    lab = np.full(n, -1)
    planes = []
    for seed in np.argsort(res):
        if lab[seed] >= 0 or res[seed] > 0.12: continue
        mem = [i for i in nb[seed] if lab[i] < 0]
        if len(mem) < 6: continue
        c = _plane(P[mem])
        mem = [i for i in mem if abs(_h(c, P[i, 0], P[i, 1]) - P[i, 2]) < TOL]
        if len(mem) < 5: continue
        ins = np.zeros(n, bool); ins[mem] = True
        front = list(mem); last = len(mem)
        while front:
            nxt = []
            for i in front:
                for j in nb[i]:
                    if ins[j] or lab[j] >= 0: continue
                    if abs(_h(c, P[j, 0], P[j, 1]) - P[j, 2]) < TOL: ins[j] = True; nxt.append(j)
            front = nxt
            m = int(ins.sum())
            if m > last * 1.25 or not front:
                c = _plane(P[ins]); last = m
                if not front:
                    # once more with the settled plane: drop what no longer fits, take what now does
                    ok = np.abs(_h(c, P[:, 0], P[:, 1]) - P[:, 2]) < TOL
                    ins &= ok
        if ins.sum() < MINPTS: continue
        k = len(planes); lab[ins] = k; planes.append(_plane(P[ins]))
    # planes that are one plane (neighbours, and a single plane fits both) are joined
    changed = True
    while changed:
        changed = False
        ks = [k for k in range(len(planes)) if (lab == k).any()]
        for a in ks:
            ia = np.where(lab == a)[0]
            if not len(ia): continue
            near = {}
            for i in ia:
                for j in nb[i]:
                    if lab[j] >= 0 and lab[j] != a: near[lab[j]] = near.get(lab[j], 0) + 1
            for b, cnt in sorted(near.items(), key=lambda v: -v[1]):
                if cnt < 6: continue
                both = (lab == a) | (lab == b)
                c = _plane(P[both]); r = _h(c, P[both, 0], P[both, 1]) - P[both, 2]
                if np.sqrt(np.mean(r ** 2)) < 0.09 and np.abs(r).max() < 0.3:
                    lab[lab == b] = a; planes[a] = c; changed = True; break
    # each return left over goes to a neighbour's plane it lies on
    for i in np.where(lab < 0)[0]:
        best = None
        for j in nb[i]:
            k = lab[j]
            if k < 0: continue
            d = abs(_h(planes[k], P[i, 0], P[i, 1]) - P[i, 2])
            if d < TOL and (best is None or d < best[0]): best = (d, k)
        if best: lab[i] = best[1]
    for k in range(len(planes)):
        m = lab == k
        if m.sum() >= MINPTS: planes[k] = _plane(P[m])
        else: lab[m] = -1
    if verbose: print('   planes:', len(set(lab[lab >= 0])), 'returns on none: %d of %d' % ((lab < 0).sum(), n))
    return lab, planes


def _components(L):
    from scipy import ndimage
    out = []
    for k in np.unique(L[L >= 0]):
        cc, m = ndimage.label(L == k)
        for i in range(1, m + 1): out.append((k, cc == i))
    return out


def divide(ring, P, lab, planes, verbose=False):
    """The plan divided among the planes, on a grid. Returns (L, x0, z0): L[row, col] is the
    plane of the cell whose corner is (x0 + col * CELL, z0 + row * CELL), -1 outside."""
    from scipy.spatial import cKDTree
    from scipy import ndimage
    from matplotlib.path import Path
    R = np.array(ring)
    x0, z0 = R.min(0) - 1; x1, z1 = R.max(0) + 1
    nx = int(math.ceil((x1 - x0) / CELL)); nz = int(math.ceil((z1 - z0) / CELL))
    gx = x0 + (np.arange(nx) + 0.5) * CELL; gz = z0 + (np.arange(nz) + 0.5) * CELL
    GX, GZ = np.meshgrid(gx, gz)
    ins = Path(R).contains_points(np.c_[GX.ravel(), GZ.ravel()], radius=0).reshape(nz, nx)
    ins = ndimage.binary_dilation(ins, iterations=2)          # (a margin; the faces are cut to the outline)
    ok = lab >= 0
    tree = cKDTree(P[ok, :2])
    # a plane is not carried far above its own highest return (beyond its ridge) or below its lowest
    rng = {k: (P[lab == k, 2].min() - 1.0, P[lab == k, 2].max() + 0.4) for k in np.unique(lab[ok])}
    fits = lambda k, x, z: rng[k][0] <= _h(planes[k], x, z) <= rng[k][1]
    _, idx = tree.query(np.c_[GX.ravel(), GZ.ravel()], k=min(24, int(ok.sum())))
    cand = lab[ok][idx]
    L = cand[:, 0].copy()
    gxr, gzr = GX.ravel(), GZ.ravel()
    for i in np.where(ins.ravel())[0]:
        for k in cand[i]:
            if fits(k, gxr[i], gzr[i]): L[i] = k; break
    L = L.reshape(nz, nx)
    L[~ins] = -1
    H = lambda k: _h(planes[k], GX, GZ)

    def tidy(L):
        # islands smaller than a face go to the plane round them
        for _ in range(3):
            small = np.zeros(L.shape, bool)
            for k, m in _components(L):
                if m.sum() * CELL * CELL < MINAREA: small |= m
            if not small.any(): break
            keep = (L >= 0) & ~small
            _, (iz, ix) = ndimage.distance_transform_edt(~keep, return_indices=True)
            L = np.where(small, L[iz, ix], L)
        return L
    L = tidy(L)
    L0 = L.copy()
    # which neighbouring planes cross along their border: there the border is the crossing
    # line itself. Over the returns of plane a near the border, plane b lies above (a ridge
    # or hip between them: the roof is the lower of the two) or below (a valley: the higher).
    from collections import defaultdict
    cnt = defaultdict(list)
    for dz, dx in ((0, 1), (1, 0)):
        A = L[:nz - dz, :nx - dx]; B = L[dz:, dx:]
        m = (A != B) & (A >= 0) & (B >= 0)
        zz, xx = np.where(m)
        for z, x in zip(zz, xx):
            a, b = A[z, x], B[z, x]
            px, pz = GX[z, x] + dx * CELL / 2, GZ[z, x] + dz * CELL / 2
            cnt[(min(a, b), max(a, b))].append(_h(planes[a], px, pz) - _h(planes[b], px, pz))
    kind = {}
    for (a, b), d in cnt.items():
        d = np.array(d)
        if len(d) < 4: continue
        # they meet along the border
        # (as a distance in plan to the line where the two planes cross: under 1.5 m)
        gr = math.hypot(planes[a][0] - planes[b][0], planes[a][1] - planes[b][1])
        if gr < 0.1 or np.median(np.abs(d)) / gr > 1.5: continue
        # the sign: where a's returns are, is b above?
        ia = lab == a; ib = lab == b
        ta = cKDTree(P[ia, :2]); tb = cKDTree(P[ib, :2])
        da, _ = tb.query(P[ia, :2]); db, _ = ta.query(P[ib, :2])
        na = ia.nonzero()[0][da < 3.0]; nb_ = ib.nonzero()[0][db < 3.0]
        if len(na) < 4 or len(nb_) < 4: continue
        sa = np.median(_h(planes[b], P[na, 0], P[na, 1]) - P[na, 2])      # b over a's returns
        sb = np.median(_h(planes[a], P[nb_, 0], P[nb_, 1]) - P[nb_, 2])   # a over b's returns
        if sa > 0.1 and sb > 0.1: kind[(a, b)] = 'ridge'
        elif sa < -0.1 and sb < -0.1: kind[(a, b)] = 'valley'
    if verbose: print('   borders:', len(cnt), 'crossing:', sum(v == 'ridge' for v in kind.values()), 'ridges and hips,', sum(v == 'valley' for v in kind.values()), 'valleys')
    # move each crossing border onto its line, a cell at a time (at most 3 m)
    for it in range(int(3 / CELL)):
        moved = 0
        new = L.copy()
        for dz, dx in ((0, 1), (1, 0), (0, -1), (-1, 0)):
            A = L[max(0, -dz):nz - max(0, dz), max(0, -dx):nx - max(0, dx)]
            B = L[max(0, dz):nz - max(0, -dz), max(0, dx):nx - max(0, -dx)]
            sl = (slice(max(0, -dz), nz - max(0, dz)), slice(max(0, -dx), nx - max(0, dx)))
            m = (A != B) & (A >= 0) & (B >= 0)
            zz, xx = np.where(m)
            for z, x in zip(zz, xx):
                a, b = A[z, x], B[z, x]
                kd = kind.get((min(a, b), max(a, b)))
                if not kd: continue
                Z, X = z + sl[0].start, x + sl[1].start
                if new[Z, X] != a: continue
                ha = _h(planes[a], GX[Z, X], GZ[Z, X]); hb = _h(planes[b], GX[Z, X], GZ[Z, X])
                if ((kd == 'ridge' and hb < ha - 1e-3) or (kd == 'valley' and hb > ha + 1e-3)) and rng[b][0] <= hb <= rng[b][1]:
                    new[Z, X] = b; moved += 1
        L = new
        if not moved: break
    # the other borders (a wall between two roofs) lie midway between the survey's lines of
    # returns, a zigzag: each cell beside one takes the plane most cells round it have
    # (1.25 m square), which straightens them; then the crossing borders go back on their lines
    def crossing_fix(L):
        for it in range(int(3 / CELL)):
            moved = 0
            new = L.copy()
            for dz, dx in ((0, 1), (1, 0), (0, -1), (-1, 0)):
                A = L[max(0, -dz):nz - max(0, dz), max(0, -dx):nx - max(0, dx)]
                B = L[max(0, dz):nz - max(0, -dz), max(0, dx):nx - max(0, -dx)]
                oz, ox = max(0, -dz), max(0, -dx)
                zz, xx = np.where((A != B) & (A >= 0) & (B >= 0))
                for z, x in zip(zz, xx):
                    a, b = A[z, x], B[z, x]
                    kd = kind.get((min(a, b), max(a, b)))
                    if not kd: continue
                    Z, X = z + oz, x + ox
                    if new[Z, X] != a: continue
                    ha = _h(planes[a], GX[Z, X], GZ[Z, X]); hb = _h(planes[b], GX[Z, X], GZ[Z, X])
                    if ((kd == 'ridge' and hb < ha - 1e-3) or (kd == 'valley' and hb > ha + 1e-3)) and rng[b][0] <= hb <= rng[b][1]:
                        new[Z, X] = b; moved += 1
            L = new
            if not moved: break
        return L
    w = 2
    for it in range(4):
        new = L.copy()
        edge = np.zeros(L.shape, bool)
        for dz, dx in ((0, 1), (1, 0)):
            A = L[:nz - dz, :nx - dx]; B = L[dz:, dx:]
            m = (A != B) & (A >= 0) & (B >= 0)
            zz, xx = np.where(m)
            for z, x in zip(zz, xx):
                if (min(A[z, x], B[z, x]), max(A[z, x], B[z, x])) in kind: continue
                edge[z, x] = edge[z + dz, x + dx] = True
        for z, x in zip(*np.where(edge)):
            win = L[max(0, z - w):z + w + 1, max(0, x - w):x + w + 1]
            v = win[win >= 0]
            if len(v):
                ks, c = np.unique(v, return_counts=True)
                best = ks[np.argmax(c)]
                if c.max() > (L[z, x] == win).sum(): new[z, x] = best
        if (new == L).all(): break
        L = new
    L = tidy(crossing_fix(L))
    # and a border that runs straight within half a metre is made straight, along the
    # building's own direction when it is within 12 degrees of it
    Rg = np.array(ring); dv = np.roll(Rg, -1, 0) - Rg
    ang = np.arctan2(dv[:, 1], dv[:, 0]) % (math.pi / 2); wl = np.hypot(dv[:, 0], dv[:, 1])
    axis = float(np.arctan2((wl * np.sin(4 * ang)).sum(), (wl * np.cos(4 * ang)).sum()) / 4)
    pairs = defaultdict(list)
    for dz, dx in ((0, 1), (1, 0)):
        A = L[:nz - dz, :nx - dx]; B = L[dz:, dx:]
        zz, xx = np.where((A != B) & (A >= 0) & (B >= 0))
        for z, x in zip(zz, xx):
            a, b = int(A[z, x]), int(B[z, x])
            if (min(a, b), max(a, b)) in kind: continue
            pairs[(min(a, b), max(a, b))].append((GX[z, x] + dx * CELL / 2, GZ[z, x] + dz * CELL / 2))
    for (a, b), pts in pairs.items():
        pts = np.array(pts)
        if len(pts) * CELL < 1.5: continue
        c = pts.mean(0)
        u, sv, vt = np.linalg.svd(pts - c)
        d = vt[0]; th = math.atan2(d[1], d[0])
        k90 = round((th - axis) / (math.pi / 2))
        if abs(th - axis - k90 * math.pi / 2) < math.radians(12):
            th = axis + k90 * math.pi / 2; d = np.array([math.cos(th), math.sin(th)])
        nrm = np.array([-d[1], d[0]])
        off = (pts - c) @ nrm
        if np.sqrt(np.mean(off ** 2)) > 0.5: continue
        near, _ = cKDTree(pts).query(np.c_[GX.ravel(), GZ.ravel()])
        band = (near.reshape(nz, nx) < 1.0) & ((L == a) | (L == b))
        side = (GX - c[0]) * nrm[0] + (GZ - c[1]) * nrm[1]
        # which side is a's: where most of its cells in the band lie
        sa = np.sign(np.sum(np.sign(side[band & (L == a)])) - np.sum(np.sign(side[band & (L == b)])))
        if sa == 0: continue
        L[band & (side * sa > 0)] = a; L[band & (side * sa <= 0)] = b
    L = tidy(L)
    # a level ridge that the survey does not reach (the two slopes would cross more than 0.35 m
    # above the highest returns beside the line): the roof is cut off level there, at the
    # height of those returns (a flat strip along the ridge, too narrow for a plane of its own)
    for (a, b), kd in list(kind.items()):
        if kd != 'ridge': continue
        A = np.zeros(L.shape, bool)
        for dz, dx in ((0, 1), (1, 0)):
            p = L[:nz - dz, :nx - dx]; q = L[dz:, dx:]
            m = ((p == a) & (q == b)) | ((p == b) & (q == a))
            A[:nz - dz, :nx - dx] |= m
        if A.sum() * CELL < 2.5: continue
        hl = _h(planes[a], GX[A], GZ[A])
        if hl.max() - hl.min() > max(0.4, 0.08 * A.sum() * CELL): continue      # (a hip: it climbs)
        pts = np.c_[GX[A], GZ[A]]
        sel = np.where((lab == a) | (lab == b))[0]
        d, _ = cKDTree(pts).query(P[sel, :2])
        near = sel[d < 1.2]
        if len(near) < 8: continue
        top = float(np.percentile(P[near, 2], 95))
        if np.median(hl) - top < 0.35: continue
        k = len(planes); planes.append(np.array([0.0, 0.0, top])); rng[k] = (top - 1, top + 1)
        dist = ndimage.distance_transform_edt(~A) * CELL
        m = ((L == a) | (L == b)) & (dist < 3.0) & (np.where(L == a, H(a), H(b)) > top)
        if m.sum() * CELL * CELL < 0.6: planes.pop(); continue
        L[m] = k
        kind[(a, k)] = kind[(b, k)] = 'ridge'
        if verbose: print('   a ridge cut off level at %.2f m (the slopes cross at %.2f)' % (top, float(np.median(hl))))
    return L, float(x0), float(z0), kind


def faces(ring, L, x0, z0, planes, kind, e_min=None, skip=None, simplify=0.6, verbose_edge=True):
    """The faces (x, z, height) and the walls between and under them, from the divided plan.
    Returns dict(f, g, e, top, used): `e` the walls' top (the roof's lowest edge)."""
    import shapely
    from shapely.geometry import Polygon, box
    from shapely.ops import unary_union
    D = Polygon(ring).buffer(0)
    nz, nx = L.shape
    polys, ks = [], []
    for k in np.unique(L[L >= 0]):
        rects = []
        for r in range(nz):
            row = L[r] == k
            if not row.any(): continue
            d = np.diff(np.r_[0, row.astype(int), 0]); s = np.where(d == 1)[0]; t = np.where(d == -1)[0]
            for a, b in zip(s, t): rects.append(box(x0 + a * CELL, z0 + r * CELL, x0 + b * CELL, z0 + (r + 1) * CELL))
        g = unary_union(rects).intersection(D)
        for q in (g.geoms if hasattr(g, 'geoms') else [g]):
            if q.geom_type == 'Polygon' and q.area > 0.05: polys.append(q); ks.append(int(k))
    # one simplification for all, so that neighbours keep their common borders
    polys = list(shapely.coverage_simplify(np.array(polys, dtype=object), simplify, simplify_boundary=False))
    level = {k: (math.hypot(planes[k][0], planes[k][1]) < LEVEL) for k in set(ks)}
    def hp(k, x, z, q=None):
        if level[k]:
            c = q.centroid if q is not None else None
            return float(_h(planes[k], c.x, c.y)) if c is not None else float(planes[k][2])
        return float(_h(planes[k], x, z))
    key = lambda p: (round(p[0], 3), round(p[1], 3))
    # heights at the corners: faces that meet there (within STEP) share the height
    at = {}
    F = []
    for q, k in zip(polys, ks):
        if q.geom_type != 'Polygon' or q.area < 0.05: continue
        rings = [list(q.exterior.coords)[:-1]]
        # a face round a hole (a raised roof in its middle) is cut open along a line to the hole
        if q.interiors:
            from shapely.geometry import LineString
            from shapely.ops import split
            parts = [q]
            for hole in q.interiors:
                c = hole.centroid
                cutter = LineString([(c.x, c.y - 500), (c.x, c.y + 500)])
                nxt = []
                for part in parts: nxt += [g for g in split(part, cutter).geoms if g.geom_type == 'Polygon']
                parts = nxt
            rings = [list(p.exterior.coords)[:-1] for p in parts if p.area > 0.02 and not p.interiors]
        for rg in rings:
            f = {'k': k, 'p': [(x, z) for x, z in rg], 'lvl': hp(k, 0, 0, q) if level[k] else None}
            F.append(f)
    # every corner of one face that lies on another's edge becomes a corner of that one too
    V = np.array(sorted({key(p) for f in F for p in f['p']}))
    for f in F:
        out = []
        n = len(f['p'])
        for j in range(n):
            a, b = np.array(f['p'][j]), np.array(f['p'][(j + 1) % n])
            out.append(tuple(a))
            d = b - a; ln = float(np.hypot(*d))
            if ln < 1e-6: continue
            t = ((V - a) @ d) / (ln * ln); off = np.abs((V[:, 0] - a[0]) * d[1] - (V[:, 1] - a[1]) * d[0]) / ln
            on = (off < 2e-3) & (t > 1e-4) & (t < 1 - 1e-4)
            for tt, v in sorted(zip(t[on], map(tuple, V[on]))):
                if math.hypot(v[0] - out[-1][0], v[1] - out[-1][1]) > 2e-3: out.append(v)
        f['p'] = out
    for i, f in enumerate(F):
        for j, (x, z) in enumerate(f['p']):
            h = f['lvl'] if f['lvl'] is not None else hp(f['k'], x, z)
            at.setdefault(key((x, z)), []).append([h, i, j])
    for v in at.values():
        v.sort()
        grp = [[v[0]]]
        for t in v[1:]:
            if t[0] - grp[-1][-1][0] < STEP: grp[-1].append(t)
            else: grp.append([t])
        for g in grp:
            # (a level face keeps its level; the others come to it, or to their mean)
            lv = [t[0] for t in g if F[t[1]]['lvl'] is not None]
            m = lv[0] if lv else float(np.mean([t[0] for t in g]))
            for t in g: t[0] = m
    for f in F: f['h'] = [0.0] * len(f['p'])
    for v in at.values():
        for h, i, j in v: F[i]['h'][j] = h
    # the borders: who stands on each
    edges = {}
    for i, f in enumerate(F):
        n = len(f['p'])
        for j in range(n):
            a, b = key(f['p'][j]), key(f['p'][(j + 1) % n])
            if a == b: continue
            edges.setdefault((min(a, b), max(a, b)), []).append((i, f['h'][j] if a < b else f['h'][(j + 1) % n], f['h'][(j + 1) % n] if a < b else f['h'][j]))
    outer = [(ab, v[0]) for ab, v in edges.items() if len(v) == 1]
    # the walls' top: the roof's lowest edge round the outline
    # (the eaves: the height most of the edge stands at, a quarter of the way up its spread)
    lows = np.array([(h1 + h2) / 2 for (a, b), (i, h1, h2) in outer])
    lens = np.array([math.hypot(a[0] - b[0], a[1] - b[1]) for (a, b), _ in outer])
    if verbose_edge: print('   edge:', ' '.join('%.1f/%.0f' % (h, l) for h, l in sorted(zip(lows, lens)) if l > 0.8))
    # (the lowest height that a good part of the edge shares: higher parts are gables and the
    # sides of raised roofs, lower ones a plane carried too far)
    e = None
    for c in np.arange(lows.min(), lows.max() + 0.05, 0.05):
        m = (lows >= c - 0.5) & (lows <= c + 0.5)
        if lens[m].sum() >= 0.15 * lens.sum():
            m = (lows >= c - 0.5) & (lows <= c + 1.0)
            o = np.argsort(lows[m]); cum = np.cumsum(lens[m][o]) / lens[m].sum()
            e = float(lows[m][o][np.searchsorted(cum, 0.5)]); share = lens[m].sum(); break
    if e is None: e, share = float(np.median(lows)), 0.0
    if e_min is not None: e = e_min
    if verbose_edge: print('   eaves %.2f m: %.0f of %.0f m of the edge within 0.5 m below and 1 m above; lowest %.2f' % (e, share, lens.sum(), lows.min()))
    for f in F: f['h'] = [max(h, e) for h in f['h']]
    G = []
    def wall(a, b, lo1, lo2, hi1, hi2, least=STEP):
        if max(hi1 - lo1, hi2 - lo2) < least: return
        g = [(a[0], a[1], lo1), (b[0], b[1], lo2)]
        if hi2 - lo2 > 0.02: g.append((b[0], b[1], hi2))
        if hi1 - lo1 > 0.02: g.append((a[0], a[1], hi1))
        if len(g) >= 3: G.append(g)
    for (a, b), v in edges.items():
        if len(v) == 1:
            # (round the outline the wall always reaches the roof's edge)
            i, h1, h2 = v[0]
            if max(h1, h2) - e > 0.03: wall(a, b, e, e, max(h1, e), max(h2, e), 0.03)
        elif len(v) == 2:
            (i, p1, p2), (j, q1, q2) = v
            p1, p2, q1, q2 = max(p1, e), max(p2, e), max(q1, e), max(q2, e)
            wall(a, b, min(p1, q1), min(p2, q2), max(p1, q1), max(p2, q2))
    out_f = [[(x, z, h) for (x, z), h in zip(f['p'], f['h'])] for f in F]
    top = max(h for f in F for h in f['h'])
    return {'f': out_f, 'g': G, 'e': e, 'top': top, 'k': [f['k'] for f in F], 'level': [f['lvl'] is not None for f in F]}


def model_height(res, X, Z):
    """The roof's height at points, for the sheet and the misfit."""
    from matplotlib.path import Path
    out = np.full(len(X), np.nan)
    for f in res['f']:
        p = np.array(f)
        m = Path(p[:, :2]).contains_points(np.c_[X, Z])
        if not m.any(): continue
        # (a face is drawn as triangles between its corners; near enough, its own plane)
        A = np.c_[p[:, 0], p[:, 1], np.ones(len(p))]
        c, *_ = np.linalg.lstsq(A, p[:, 2], rcond=None)
        out[m] = c[0] * X[m] + c[1] * Z[m] + c[2]
    return out


def fit_planes(ring, X, Z, Y, verbose=False, outline=None):
    """ring: the unit's walls; outline: the whole building's; X, Z, Y: building returns (those
    to be left out already gone).
    Returns the unit's dict for gen_roofs (heights as the survey's, not yet above the base)."""
    from matplotlib.path import Path
    from shapely.geometry import Polygon
    R = np.array(ring)
    m = Path(R).contains_points(np.c_[X, Z])
    P = np.c_[X[m], Z[m], Y[m]].astype(float)
    if len(P) < 60: return None
    lab, planes = segment(P, verbose)
    # a plane whose returns all lie along the unit's edge is the roof next door, seen across the cut
    ext = Polygon(ring).exterior
    import shapely
    dw = shapely.distance(shapely.points(P[:, :2]), ext)
    for k in range(len(planes)):
        m = lab == k
        if m.any() and np.percentile(dw[m], 80) < 1.0: lab[m] = -1
    if (lab >= 0).sum() < 40: return None
    L, x0, z0, kind = divide(ring, P, lab, planes, verbose)
    # the eaves: the returns along the walls (within 0.7 m) stand at the gutter's height, the
    # gables' and raised roofs' apart: the lowest height that an eighth of them share
    # (the building's own walls: along a cut between two units the returns are the neighbour's)
    do = shapely.distance(shapely.points(P[:, :2]), Polygon(outline).exterior) if outline is not None else dw
    he = np.sort(P[do < 0.7, 2])
    if len(he) <= 20: he = np.sort(P[dw < 0.7, 2])
    e = None
    lowest = min(P[lab == k, 2].min() for k in np.unique(lab[lab >= 0])) - 0.3        # (below every plane: a shed, the ground)
    for c in np.arange(max(he[0], lowest), he[-1], 0.05) if len(he) > 20 else []:
        m = (he >= c - 0.2) & (he <= c + 0.2)
        if m.sum() >= len(he) / 8:
            m = (he >= c - 0.2) & (he <= c + 0.5)
            e = float(np.median(he[m])); break
    if verbose and e is not None: print('   eaves %.2f m: the returns along the walls' % e)
    res = faces(ring, L, x0, z0, planes, kind, e_min=e, verbose_edge=False)
    mod = model_height(res, P[:, 0], P[:, 1])
    ok = np.isfinite(mod)
    r = P[ok, 2] - mod[ok]
    t = float(np.median(P[:, 2])); rf = P[:, 2] - t
    rob = lambda v, c=2.0: float(np.mean(np.minimum(v * v, c * c)))
    res.update(n=int(len(P)), rms=math.sqrt(rob(r)), flat_rms=math.sqrt(rob(rf)), within=float(np.mean(np.abs(r) < 0.5)),
               nplanes=len(set(res['k'])), wall=[tuple(p) for p in ring])
    return res
