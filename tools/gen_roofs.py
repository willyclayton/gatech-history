#!/usr/bin/env python3
"""Pitched roofs over outlines that are not plain rectangles, fitted to the lidar survey.

The renderer's own pitched roof has one ridge along a building's long axis: right for a house,
wrong for an L, a T or an H (Lyman Hall, the dormitories of the 1920s to 1940s). This tool
builds the roof a hipped building of any plan has: every eave rises at one pitch (the roof of
the outline's straight skeleton), an end wall may be a gable instead (it rises to the ridge),
and the top may be cut off flat (a deck). It then fits the three numbers that are left, the
eaves' height, the pitch and the deck, to the returns the 2018 lidar survey classed as building,
and tries each end wall as a gable. Nothing is taken on trust: the report gives each roof's
misfit against the survey, and a sheet (survey, model, difference) per building.

A building is fitted only when a source says its roof is pitched: it is listed in
tools/data/roof_units.json with `on` (the photographs, in words; printed on the card), which
may also cut a building into units with their own roofs (a flat wing beside a gabled block)
by `cuts`: polylines read off the survey's height picture (the first panel of the sheet),
each starting and ending outside the outline. `skip`: polygons whose returns are left out of the
fit (a tower that stands through the roof and is drawn as a part of its own).
`roofs: [{at, fit: 'planes'}]` (or `fit: 'planes'` on a building without cuts): that unit is not fitted as one roof but measured plane by plane
(roof_planes.py: cross gables, hips at several heights, decks). TRY_PLANES=1 in the environment
prints, for every unit, what measuring it plane by plane would give (a comparison; the files
are written as usual, so `git checkout` them).

  python3 tools/gen_roofs.py points gatech x0 z0 x1 z1   # fetch the survey's points over a box
  python3 tools/gen_roofs.py fit gatech /tmp/cat.json [id ...]   # -> gatech/data/pitched.json

/tmp/cat.json is `node tools/dump_catalog.mjs gatech --page`. Output per building (decimetres,
heights above the building's base as gen_lidar.py reckons it):
  { id: { u: [ { e: eaves at the wall, top: highest point, kind: 'hip' | 'gable' | 'flat',
                 ring: [x, z, ...] the part of the outline this roof stands on,
                 eave: [x, z, ...] the roof's own edge (it overhangs),
                 f: [[x, z, h, x, z, h, ...], ...] the roof's faces,
                 g: [[x, z, h, ...] ...] the gable walls above the wall's top: the two ends of
                    the wall, then the roof's line back along it } ],
          on: the source for the roof being pitched, in words, rms: misfit in dm, n: returns used } }
Needs numpy, shapely, laspy[lazrs] (points) and matplotlib (sheets).
"""
import json, math, os, sys
import numpy as np

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
CACHE = os.path.join(ROOT, 'tools', '.osm-cache', 'lidar')
OVERHANG = 0.5      # the roof's edge beyond the wall (m)
JOG = 1.2           # bays and jogs in a wall smaller than this do not shape the roof (m)


# ---------------------------------------------------------------- points --
def points(site, x0, z0, x1, z1):
    import laspy, concurrent.futures as cf
    import gen_lidar as G
    S, L, lat0, lon0, mlon, _ = G.site_frame(site)
    def mbox():
        a = G.merc(lon0 + x0 / mlon, lat0 - z1 / G.MLAT); b = G.merc(lon0 + x1 / mlon, lat0 - z0 / G.MLAT)
        return (a[0], a[1], b[0], b[1])
    P = {k: [] for k in 'xzyc'}
    for res in L['res']:
        ept, nodes = G.hierarchy(res, mbox())
        d = os.path.join(CACHE, res); os.makedirs(d, exist_ok=True)
        jobs = [(f'{G.BUCKET}/{res}/ept-data/{k}.laz', os.path.join(d, k + '.laz')) for k in nodes if not os.path.exists(os.path.join(d, k + '.laz'))]
        print(res, len(nodes), 'nodes,', len(jobs), 'to download', flush=True)
        with cf.ThreadPoolExecutor(6) as ex: list(ex.map(lambda j: G.get(*j), jobs))
        for k in sorted(nodes):
            las = laspy.read(os.path.join(d, k + '.laz'))
            mx, my = np.asarray(las.x), np.asarray(las.y)
            lon = mx / G.R * 180 / math.pi; lat = (2 * np.arctan(np.exp(my / G.R)) - math.pi / 2) * 180 / math.pi
            x = (lon - lon0) * mlon; z = (lat0 - lat) * G.MLAT
            ok = (x > x0) & (x < x1) & (z > z0) & (z < z1)
            P['x'].append(x[ok]); P['z'].append(z[ok]); P['y'].append(np.asarray(las.z)[ok] - L['datum']); P['c'].append(np.asarray(las.classification)[ok])
    out = os.path.join(CACHE, f'{site}_roof_points.npz')
    old = np.load(out) if os.path.exists(out) else None
    arr = {k: np.concatenate(v) for k, v in P.items()}
    if old is not None:
        # keep what earlier boxes fetched (outside this box)
        keep = ~((old['x'] > x0) & (old['x'] < x1) & (old['z'] > z0) & (old['z'] < z1))
        arr = {k: np.concatenate([old[k][keep], arr[k]]) for k in arr}
    np.savez_compressed(out, x=arr['x'].astype(np.float32), z=arr['z'].astype(np.float32), y=arr['y'].astype(np.float32), c=arr['c'].astype(np.uint8))
    print('wrote', out, len(arr['x']), 'points')


# ------------------------------------------------------------ the roof --
def ccw(ring):
    a = sum(ring[i][0] * ring[(i + 1) % len(ring)][1] - ring[(i + 1) % len(ring)][0] * ring[i][1] for i in range(len(ring)))
    return ring if a > 0 else ring[::-1]


class Roof:
    """The roof over a ring of walls: every eave rises inward at one pitch, so the roof's
    contour lines are the outline moved inward with sharp corners (its mitred offsets), and each
    face lies on the plane of one wall. A gable wall does not rise: the roof is that of the
    outline carried on past the gable, cut off at the wall. The roof's own edge overhangs the
    walls by OVERHANG (the planes carried out and down), except at a gable.

    `dist(P)`: how far in from the wall line of its face each point lies (the roof's height
    there is eaves + pitch x that); `faces(cap)`: the faces as plan polygons."""

    def __init__(self, ring, gables=()):
        from shapely.geometry import Polygon
        self.ring = R = np.array(tidy(ring), float)
        n = len(R)
        self.n = n
        self.a = R; self.b = np.roll(R, -1, 0)
        d = self.b - self.a
        self.len = np.hypot(d[:, 0], d[:, 1])
        self.t = d / self.len[:, None]
        self.nrm = np.stack([-self.t[:, 1], self.t[:, 0]], 1)       # inward (left of the wall)
        tp = np.roll(self.t, 1, 0)
        # corner i lies between wall i-1 and wall i; re-entrant when the turn is to the right
        self.reflex = (tp[:, 0] * self.t[:, 1] - tp[:, 1] * self.t[:, 0]) < -1e-9
        self.gables = sorted(set(gables))
        # the lines the roof's planes rise from: each wall's, a gable's carried out beyond it
        self.off = np.array([(self.len[i] + 2.0) if i in self.gables else 0.0 for i in range(n)])
        self.la = self.a - self.nrm * self.off[:, None]
        ext = []
        for i in range(n):
            j = (i - 1) % n
            p = _meet(self.la[j], self.t[j], self.la[i], self.t[i])
            ext.append(tuple(p) if p is not None else tuple(self.la[i]))
        P = Polygon(R)
        E = P.buffer(OVERHANG, join_style=2, mitre_limit=5)
        for i in self.gables:
            a, t, nr = self.a[i], self.t[i], self.nrm[i]
            # (only the overhang before this wall: cut along its whole line, a wing's gable took the roof
            # off every other wing that reaches past it, Center Street's and Maulding Hall's)
            p, q, o = a - t * OVERHANG * 2, self.b[i] + t * OVERHANG * 2, nr * OVERHANG * 2.5
            E = E.difference(Polygon([p, q, q - o, p - o]).difference(P))
        if E.geom_type != 'Polygon': E = max(E.geoms, key=lambda g: g.area)
        self.eave_poly = E
        Q = Polygon(ext).buffer(0)
        if Q.geom_type != 'Polygon': Q = max(Q.geoms, key=lambda g: g.area)
        self.Q = Q.buffer(OVERHANG, join_style=2, mitre_limit=5)
        self._faces = None
        # walls in one line (to a centimetre) are one plane, named by the first of them
        self.plane = np.arange(n)
        for i in range(n):
            for j in range(i):
                if self.t[i] @ self.t[j] > 0.99999 and abs(float((self.la[i] - self.la[j]) @ self.nrm[j])) < 0.01:
                    self.plane[i] = self.plane[j]; break

    # the wall line a wavefront edge (p -> q, at depth d in from the walls) belongs to
    def _source(self, p, q, d):
        v = q - p; L = np.hypot(*v)
        if L < 1e-7: return -1
        v = v / L
        par = self.t @ v
        dd = np.abs(((p - self.la) * self.nrm).sum(1) - d)
        # (the offsetting library straightens its input by a hundredth of the distance, so a
        # front's edge can sit a few centimetres off its wall's line)
        c = np.nonzero((par > 0.99) & (dd < 0.05 + 0.02 * abs(d)))[0]
        if not len(c): return -1
        # walls in one line are one plane: name it by the first of them
        return int(self.plane[c[np.argmin(dd[c])]])

    def _front(self, d):
        """The wavefront at depth d in from the walls: [[(source wall, p, q), ...] per ring]."""
        W = self.Q.buffer(-(d + OVERHANG), join_style=2, mitre_limit=8)
        rings = []
        for g in ([W] if W.geom_type == 'Polygon' else list(getattr(W, 'geoms', []))):
            if g.geom_type != 'Polygon' or g.is_empty or g.area < 1e-7: continue
            C = np.array(ccw([tuple(c) for c in list(g.exterior.coords)[:-1]]))
            es = []
            for k in range(len(C)):
                p, q = C[k], C[(k + 1) % len(C)]
                if np.hypot(*(q - p)) < 1e-6: continue
                sidx = self._source(p, q, d)
                # (two pieces of one plane in a row are one edge)
                if es and es[-1][0] == sidx and sidx >= 0: es[-1] = (sidx, es[-1][1], q)
                else: es.append((sidx, p, q))
            if len(es) > 1 and es[0][0] == es[-1][0] and es[0][0] >= 0:
                es[0] = (es[0][0], es[-1][1], es[0][2]); es.pop()
            if es: rings.append(es)
        rings.sort(key=lambda es: (round(float(np.mean([e[1][0] for e in es])), 1), round(float(np.mean([e[1][1] for e in es])), 1)))
        return rings

    @staticmethod
    def _sig(rings):
        return tuple(tuple(sorted(e[0] for e in es)) for es in rings)

    def _events(self):
        d0 = -OVERHANG + 1e-5
        top = max(self.Q.bounds[2] - self.Q.bounds[0], self.Q.bounds[3] - self.Q.bounds[1])
        ds = [d0]; d = d0
        sig = {}
        def S(x):
            if x not in sig: sig[x] = self._sig(self._front(x))
            return sig[x]
        out = []
        def find(a, b):
            if S(a) == S(b): return
            if b - a < 2e-5: out.append((a + b) / 2); return
            m = (a + b) / 2
            find(a, m); find(m, b)
        step = 0.2
        while d < top:
            find(d, d + step)
            d += step
            if not S(d): break
        return [d0] + sorted(out)

    def faces(self, cap=None):
        """[(wall, shapely polygon)]: the faces, cut to the roof's edge; and the deck (the roof
        further in than `cap` from the walls), or None."""
        from shapely.geometry import Polygon
        from shapely.ops import unary_union
        if self._faces is None:
            ev = self._events()
            pieces = {}
            for d1, d2 in zip(ev[:-1], ev[1:]):
                if d2 - d1 < 1e-4: continue
                mid = self._front((d1 + d2) / 2)
                for es in mid:
                    m = len(es)
                    for k, (g, p, q) in enumerate(es):
                        if g < 0: continue
                        gp, gn = es[(k - 1) % m][0], es[(k + 1) % m][0]
                        def corner(other, d, fall):
                            if other >= 0:
                                x = _meet(self.la[g] + self.nrm[g] * d, self.t[g], self.la[other] + self.nrm[other] * d, self.t[other])
                                if x is not None: return x
                            return fall
                        # the piece of wall g's plane between the two depths
                        c1, c2, c3, c4 = corner(gp, d1, p), corner(gn, d1, q), corner(gn, d2, q), corner(gp, d2, p)
                        L1 = float((c2 - c1) @ self.t[g]); L2 = float((c3 - c4) @ self.t[g])
                        if L1 <= 1e-9 and L2 <= 1e-9: continue
                        if L2 < 0 or L1 < 0:
                            # the edge closes up inside the slab (the library found the event a
                            # hair late): a triangle to the point where it closes
                            f = L1 / (L1 - L2)
                            apex = c1 + (c4 - c1) * f
                            quad = [c1, c2, apex] if L1 > 0 else [apex, c3, c4]
                        else: quad = [c1, c2, c3, c4]
                        poly = Polygon(quad)
                        if not poly.is_valid: poly = poly.buffer(0)
                        if poly.area > 1e-9: pieces.setdefault(g, []).append(poly)
            self._faces = []
            for g, ps in pieces.items():
                # (grown a tenth of a millimetre so neighbours join; shrinking back can lose the lot)
                F = unary_union([p.buffer(1e-4, join_style=2) for p in ps]).simplify(5e-4)
                try: F = F.intersection(self.eave_poly)
                except Exception: F = F.buffer(0).intersection(self.eave_poly.buffer(0))
                if not F.is_empty and F.area > 0.01: self._faces.append((g, F))
        if cap is None: return self._faces, None
        big = 1000.0
        out = []
        for g, F in self._faces:
            o = self.la[g] + self.nrm[g] * cap; w = self.t[g]
            F2 = F.difference(Polygon([o - w * big, o + w * big, o + w * big + self.nrm[g] * big, o - w * big + self.nrm[g] * big]))
            if not F2.is_empty and F2.area > 0.01: out.append((g, F2))
        deck = self.eave_poly.difference(unary_union([F for _, F in out]).buffer(1e-4))
        if deck.is_empty or deck.area < 0.5: deck = None
        return out, deck

    def dist(self, P):
        """(depth in from the wall line of its face, the wall) for points P (k, 2); nan outside."""
        from matplotlib.path import Path
        P = np.asarray(P, float)
        best = np.full(len(P), np.nan); who = np.full(len(P), -1)
        for g, F in self.faces()[0]:
            for q in ([F] if F.geom_type == 'Polygon' else [x for x in F.geoms if x.geom_type == 'Polygon']):
                m = Path(np.array(q.exterior.coords)).contains_points(P, radius=1e-9) & (who < 0)
                if m.any():
                    best[m] = (P[m] - self.la[g]) @ self.nrm[g]; who[m] = g
        return best, who


def _depth_by_offsets(R, p):
    from shapely.geometry import Point
    pt = Point(p); lo, hi = -OVERHANG, 60.0
    for _ in range(22):
        m = (lo + hi) / 2
        if R.Q.buffer(-(m + OVERHANG), join_style=2, mitre_limit=8).contains(pt): lo = m
        else: hi = m
    return (lo + hi) / 2


def _check(self, k=40):
    """The largest difference (m) between the faces' depths and the depth found by moving the
    outline inward until it passes each of k points."""
    from shapely.geometry import Point
    rng = np.random.default_rng(3)
    bx = self.eave_poly.bounds
    pts = rng.uniform([bx[0], bx[1]], [bx[2], bx[3]], (k * 4, 2))
    pts = np.array([p for p in pts if self.eave_poly.buffer(-0.05).contains(Point(p))][:k])
    if not len(pts): return 0.0
    d, _ = self.dist(pts)
    worst = 0.0
    for p, dd in zip(pts, d):
        t = _depth_by_offsets(self, p)
        worst = max(worst, abs(t - dd) if np.isfinite(dd) else 9.9)
    return worst


Roof.check = _check


def _meet(p1, t1, p2, t2):
    """Where the line through p1 along t1 meets the line through p2 along t2 (None if parallel)."""
    den = t1[0] * t2[1] - t1[1] * t2[0]
    if abs(den) < 1e-6: return None
    w = p2 - p1
    return p1 + t1 * ((w[0] * t2[1] - w[1] * t2[0]) / den)


def clean_ring(ring, jog=JOG):
    """The walls as the roof sees them: jogs and bays under `jog` metres smoothed away."""
    from shapely.geometry import Polygon
    P = Polygon(ring).buffer(0)
    Q = P.buffer(jog / 2, join_style=2).buffer(-jog, join_style=2).buffer(jog / 2, join_style=2)
    if Q.geom_type != 'Polygon' or Q.is_empty: Q = P
    Q = Q.simplify(0.35)
    return [tuple(p) for p in list(Q.exterior.coords)[:-1]]


def square_up(ring, tol=8, step=0.6):
    """The walls as lines a roof can stand on: those within `tol` degrees of the building's main
    directions turned onto them (outlines drawn by hand wander by a degree or two, and a ridge
    should come out level), and walls facing the same way less than `step` metres apart put in
    one line (a jog of a brick's length in a wall does not make a hip in the roof over it)."""
    R = np.array(ccw([tuple(p) for p in ring]), float); n = len(R)
    d = np.roll(R, -1, 0) - R; L = np.hypot(d[:, 0], d[:, 1]); ang = np.arctan2(d[:, 1], d[:, 0])
    # the main direction: the length-weighted mean of the walls' directions modulo 90 degrees
    m = np.arctan2((L * np.sin(4 * ang)).sum(), (L * np.cos(4 * ang)).sum()) / 4
    mids = (R + np.roll(R, -1, 0)) / 2
    dirs = []; cls = []
    for i in range(n):
        k = round((ang[i] - m) / (math.pi / 2)); a = m + k * math.pi / 2
        sq = abs((ang[i] - a + math.pi) % (2 * math.pi) - math.pi) < math.radians(tol)
        dirs.append(a if sq else ang[i]); cls.append(k % 4 if sq else -1)
    pts = [np.array(p) for p in mids]
    for k in range(4):
        idx = [i for i in range(n) if cls[i] == k]
        if not idx: continue
        a = dirs[idx[0]]; nr = np.array([-math.sin(a), math.cos(a)])
        idx.sort(key=lambda i: mids[i] @ nr)
        groups = [[idx[0]]]
        for i in idx[1:]:
            if mids[i] @ nr - mids[groups[-1][-1]] @ nr < step: groups[-1].append(i)
            else: groups.append([i])
        for g in groups:
            c = sum(L[i] * (mids[i] @ nr) for i in g) / sum(L[i] for i in g)
            for i in g: pts[i] = mids[i] + nr * (c - mids[i] @ nr)
    # corners where consecutive lines meet
    out = []
    for i in range(n):
        j = (i - 1) % n
        t1 = np.array([math.cos(dirs[j]), math.sin(dirs[j])]); t2 = np.array([math.cos(dirs[i]), math.sin(dirs[i])])
        p = _meet(pts[j], t1, pts[i], t2)
        if p is None:
            # two walls in one line, or a doubled-back pair: the old corner, put on the line
            p = pts[j] + t1 * float((R[i] - pts[j]) @ t1)
        out.append(tuple(p) if np.hypot(*(p - R[i])) < 2.5 else tuple(R[i]))
    return out


# ---------------------------------------------------------------- fitting --
def load_points(site):
    P = np.load(os.path.join(CACHE, f'{site}_roof_points.npz'))
    return P['x'], P['z'], P['y'], P['c']


def inside(ring, X, Z):
    from matplotlib.path import Path
    return Path(np.array(ring)).contains_points(np.c_[X, Z])


def base_of(ring, gx, gz, gy):
    """The building's base as gen_lidar.py and the renderer reckon it: the ground along its
    walls (every 3 m), at the top of a slope less at most 0.6 m."""
    from scipy.spatial import cKDTree
    from shapely.geometry import Polygon
    ext = Polygon(ring).exterior
    k = max(4, int(ext.length / 3))
    pts = [ext.interpolate(i * ext.length / k) for i in range(k)]
    tree = cKDTree(np.c_[gx, gz])
    _, idx = tree.query([(p.x, p.y) for p in pts], k=5)
    gs = np.median(gy[idx], axis=1)
    return float(max(gs.min(), gs.max() - 0.6))


def robust(res, c=1.0):
    return float(np.mean(np.minimum(res * res, c * c)))


def fit_es(D, H, cap=None):
    """Eaves height and pitch by least squares, twice, the second time without the returns far
    off the first (dormers, chimneys, plant). Returns (e, s, residuals of all)."""
    d = np.minimum(D, cap) if cap is not None else D
    A = np.stack([np.ones_like(d), d], 1)
    ok = np.ones(len(d), bool)
    for _ in range(3):
        (e, s), *_ = np.linalg.lstsq(A[ok], H[ok], rcond=None)
        r = H - (e + s * d)
        ok = np.abs(r) < 0.9
        if ok.sum() < 20: break
    return float(e), float(s), r


def tidy(ring):
    """Anticlockwise, without doubled points or walls shorter than 0.3 m."""
    from shapely.geometry import Polygon
    Q = Polygon(ring).buffer(0).simplify(0.05)
    R = [tuple(p) for p in list(Q.exterior.coords)[:-1]]
    out = [p for i, p in enumerate(R) if math.hypot(p[0] - R[i - 1][0], p[1] - R[i - 1][1]) >= 0.3]
    return ccw(out)


def fit_profile(D, H):
    """Eaves height and pitch from the medians of the heights binned by their distance in from
    the walls, the first metre left out (returns off the walls' faces and cornices): for a roof
    with more than one pitch's worth of parts (Tech Tower's cross roof rising to its tower), where
    least squares follows those parts and drops the eaves. Returns (e, s, residuals of all)."""
    edges = [1.0, 1.5, 2.0, 3.0, 4.0, 5.0, 7.0, 10.0, 14.0, 20.0]
    xs, ys = [], []
    for lo, hi in zip(edges[:-1], edges[1:]):
        m = (D >= lo) & (D < hi)
        if m.sum() >= 10: xs.append(float(np.median(D[m]))); ys.append(float(np.median(H[m])))
    s, e = np.polyfit(xs, ys, 1)
    return float(e), float(s), H - (e + s * D)


def fit_unit(ring, X, Z, Y, want=None, verbose=False, ends=None, how=None):
    """Fit a roof to the building returns over one ring. `want`: 'hip' (no gables tried),
    'flat', 'pitched' (gables tried, never flat: photographs show the roof pitched where the
    survey's fit is poor, a roof of many cross gables), or None (try each end wall as a gable,
    and a flat roof). `ends`: points near walls
    that may be gables though longer than their neighbours (a cut between two units). `how`:
    'profile' fits the eaves and pitch to the binned medians (fit_profile), no deck.
    Returns a dict."""
    wall = tidy(square_up(clean_ring(ring)))
    m = inside(wall, X, Z)
    px, pz, H = X[m], Z[m], Y[m]
    if len(H) < 30: return None
    out = {'wall': wall, 'n': int(len(H))}
    # a flat roof: the returns within a metre of their median (plant and parapets apart)
    t = float(np.median(H)); rf = H - t
    flat = dict(kind='flat', e=t, s=0.0, cap=None, gables=[], rms=float(np.sqrt(robust(rf, 2.0))), cost=robust(rf), flat_rms=float(np.sqrt(robust(rf, 2.0))), within=float(np.mean(np.abs(rf) < 0.5)))
    if want == 'flat': out.update(flat); return out
    P = np.c_[px, pz]
    def run(gables):
        R = Roof(wall, gables)
        D, _ = R.dist(P)
        ok = np.isfinite(D) & (D > 0.3)
        if ok.sum() < 30: return (np.inf,)
        if how == 'profile':
            e, s, r = fit_profile(D[ok], H[ok])
            return (robust(r), e, s, r, None, ok)
        best = None
        caps = [None] + [c for c in np.arange(1.5, max(2.0, np.nanmax(D[ok]) - 0.4), 0.5)]
        for cap in caps:
            e, s, r = fit_es(D[ok], H[ok], cap)
            c = robust(r)
            # a deck must earn its place
            if best is None or c < best[0] * (0.93 if cap is not None and best[4] is None else 1.0): best = (c, e, s, r, cap, ok)
        return best
    cur = run(()); gables = []
    if want != 'hip':
        R0 = Roof(wall)
        n = R0.n
        near = lambda i: ends and any(abs((np.array(p) - R0.a[i]) @ R0.nrm[i]) < 1.0 and -1 < (np.array(p) - R0.a[i]) @ R0.t[i] < R0.len[i] + 1 for p in ends)
        # an end wall: ordinary corners at both ends, and no longer than the walls beside it
        # (a ridge runs the long way of a block)
        cand = [i for i in range(n) if not R0.reflex[i] and not R0.reflex[(i + 1) % n]
                and (R0.len[i] <= 1.15 * max(R0.len[(i - 1) % n], R0.len[(i + 1) % n]) or near(i))]
        improved = True
        while improved:
            improved = False
            trials = []
            for i in cand:
                if i in gables: continue
                # (two walls that meet cannot both be gables)
                if (i - 1) % n in gables or (i + 1) % n in gables: continue
                t = run(tuple(gables + [i]))
                if not np.isfinite(t[0]): continue
                trials.append((t[0], i, t))
            if trials:
                c, i, t = min(trials, key=lambda v: v[0])
                if c < cur[0] * 0.94:
                    gables.append(i); cur = t; improved = True
                    if verbose: print('   gable at wall', i, 'len %.1f' % R0.len[i], 'cost %.3f' % c)
    c, e, s, r, cap, ok = cur
    # a pitched roof must explain the survey clearly better than a flat one, with a real pitch
    if verbose: print(f'   pitched cost {c:.3f} (pitch {s:.2f}, gables {len(gables)}) against flat {flat["cost"]:.3f}')
    # (and put at least half the returns within half a metre)
    if want is None and (c > 0.72 * flat['cost'] or s < 0.12 or np.mean(np.abs(r) < 0.5) < 0.5):
        out.update(flat); return out
    out.update(kind='gable' if gables else 'hip', e=e, s=s, cap=cap, gables=sorted(gables), rms=float(np.sqrt(robust(r, 2.0))), cost=c,
               flat_rms=flat['rms'], within=float(np.mean(np.abs(r) < 0.5)))
    return out


def build_unit(u, B0):
    """The fitted roof's faces, in metres above the base B0, on the roof's own edge (the eaves
    overhang the walls, the planes carried out and down to them)."""
    from shapely.geometry import Polygon
    wall = u['wall']
    if u.get('planes'):
        # (measured plane by plane, roof_planes.py: the faces stand on the walls, no overhang)
        dn = lambda f: [(x, z, h - B0) for x, z, h in f]
        from shapely.geometry import Polygon as _P
        u['check'] = (round(sum(_P([(q[0], q[1]) for q in f]).area for f in u['f']) / _P(wall).area, 3),)
        return {'kind': 'hip', 'e': u['e'] - B0, 'top': u['top'] - B0, 'ring': wall, 'eave': wall, 'f': [dn(f) for f in u['f']], 'g': [dn(g) for g in u['g']], 'planes': True}
    if u['kind'] == 'flat':
        return {'kind': 'flat', 'e': u['e'] - B0, 'top': u['e'] - B0, 'ring': wall, 'eave': wall, 'f': [], 'g': []}
    R = Roof(wall, u['gables'])
    wall = [tuple(p) for p in R.ring]
    eave = tidy(list(R.eave_poly.exterior.coords)[:-1])
    e0 = u['e'] - B0                                    # the height of the wall's top
    cap = u['cap']
    F, deck = R.faces(cap)
    hgt = lambda i, p: e0 + u['s'] * float((np.array(p) - R.la[i]) @ R.nrm[i])
    faces = []
    top = e0
    low = e0
    for i, poly in F:
        for q in ([poly] if poly.geom_type == 'Polygon' else [g for g in poly.geoms if g.geom_type == 'Polygon']):
            q = q.simplify(0.02)
            if q.area < 0.05: continue
            pts = [(x, z, hgt(i, (x, z))) for x, z in list(q.exterior.coords)[:-1]]
            top = max(top, max(p[2] for p in pts)); low = min(low, min(p[2] for p in pts))
            faces.append(pts)
    if deck is not None:
        hd = e0 + u['s'] * cap
        for q in ([deck] if deck.geom_type == 'Polygon' else [g for g in deck.geoms if g.geom_type == 'Polygon']):
            q = q.simplify(0.02)
            if q.area >= 0.05: faces.append([(x, z, hd) for x, z in list(q.exterior.coords)[:-1]])
    # gable walls: under the roof's line along each gable wall, down to the wall's top
    gab = []
    ew = e0
    for i in R.gables:
        a, b = R.a[i], R.b[i]
        ts = np.linspace(0, 1, 161)
        pts = a + (b - a) * ts[:, None] + R.nrm[i] * 2e-3
        d, _ = R.dist(pts)
        d = np.where(np.isfinite(d), d, 0)
        if cap is not None: d = np.minimum(d, cap)
        h = e0 + u['s'] * d
        # the wall's top line, then the roof's line back along it (its corners only)
        keep = [0] + [k for k in range(1, 160) if abs((h[k] - h[k - 1]) - (h[k + 1] - h[k])) > 1e-4] + [160]
        prof = [(a + (b - a) * ts[k], h[k]) for k in keep if h[k] - ew > 0.02]
        if len(prof) < 1: continue
        gab.append([(a[0], a[1], ew), (b[0], b[1], ew)] + [(p[0], p[1], hh) for p, hh in reversed(prof)])
    # check: the faces cover the roof's plan once, and agree with the offsets themselves
    area = sum(Polygon([(p[0], p[1]) for p in f]).area for f in faces)
    u['check'] = (round(area / R.eave_poly.area, 3), round(R.check(), 3))
    return {'kind': u['kind'], 'e': ew, 'top': top, 'ring': wall, 'eave': eave, 'f': faces, 'g': gab, 'pitch': u['s'], 'deck': cap}


def sheet(fn, name, ring, units, X, Z, Y, B0, skip=None):
    import matplotlib; matplotlib.use('Agg')
    import matplotlib.pyplot as plt
    R = np.array(ring); x0, z0 = R.min(0) - 3; x1, z1 = R.max(0) + 3
    m = (X > x0) & (X < x1) & (Z > z0) & (Z < z1)
    px, pz, H = X[m], Z[m], Y[m] - B0
    mod = np.full(len(H), np.nan)
    off = np.zeros(len(H), bool)
    for q in skip or []: off |= inside(q, px, pz)
    for u in units:
        ins = inside(u['wall'], px, pz) & ~off
        if u['kind'] == 'flat': mod[ins] = u['e'] - B0; continue
        if u.get('planes'):
            import roof_planes
            mod[ins] = roof_planes.model_height(u, px[ins], pz[ins]) - B0; continue
        D, _ = Roof(u['wall'], u['gables']).dist(np.c_[px[ins], pz[ins]])
        if u['cap'] is not None: D = np.minimum(D, u['cap'])
        mod[ins] = u['e'] - B0 + u['s'] * D
    ok = np.isfinite(mod)
    lo, hi = np.percentile(H[ok], [2, 99.5]) if ok.any() else (0, 10)
    fig, ax = plt.subplots(1, 3, figsize=(24, 9))
    for a, v, ttl, kw in ((ax[0], H, 'lidar 2018: returns classed as building (m above the base)', dict(cmap='turbo', vmin=lo, vmax=hi)),
                          (ax[1], mod, 'the fitted roof', dict(cmap='turbo', vmin=lo, vmax=hi)),
                          (ax[2], H - mod, 'survey minus roof (m)', dict(cmap='coolwarm', vmin=-2, vmax=2))):
        sc = a.scatter(px, -pz, c=v, s=5, **kw)
        a.plot(list(R[:, 0]) + [R[0, 0]], list(-R[:, 1]) + [-R[0, 1]], 'k-', lw=0.8)
        for q in skip or []:
            Q = np.array(q); a.plot(list(Q[:, 0]) + [Q[0, 0]], list(-Q[:, 1]) + [-Q[0, 1]], 'k--', lw=0.8)
        for u in units:
            W = np.array(u['wall']); a.plot(list(W[:, 0]) + [W[0, 0]], list(-W[:, 1]) + [-W[0, 1]], 'm-', lw=0.8)
            for g in u.get('gables', []):
                a.plot([W[g][0], W[(g + 1) % len(W)][0]], [-W[g][1], -W[(g + 1) % len(W)][1]], 'm-', lw=3)
        a.set_aspect('equal'); a.set_title(ttl, fontsize=9); plt.colorbar(sc, ax=a, shrink=0.7)
        # (the picture is drawn north up: the axis shows -z; the labels give z itself)
        import matplotlib.ticker as mt
        a.xaxis.set_major_locator(mt.MultipleLocator(5)); a.yaxis.set_major_locator(mt.MultipleLocator(5))
        a.yaxis.set_major_formatter(mt.FuncFormatter(lambda v, _: f'{-v:g}'))
        a.grid(True, lw=0.3, color='#888'); a.tick_params(labelsize=7)
    fig.suptitle(name + '   (north up; black: the outline; magenta: the walls the roof stands on, thick: gable ends' + ('; dashed: left out of the fit' if skip else '') + ')')
    plt.tight_layout(); plt.savefig(fn, dpi=60); plt.close(fig)


def fit(site, catfn, only):
    cat = [r for r in json.load(open(catfn)) if not r['partOf']]
    by = {r['id']: r for r in cat}
    spec_fn = os.path.join(ROOT, 'tools', 'data', 'roof_units.json')
    spec = json.load(open(spec_fn)) if os.path.exists(spec_fn) else {}
    spec = {k: v for k, v in spec.items() if not k.startswith('_')}
    X, Z, Y, C = load_points(site)
    out_fn = os.environ.get('ROOFS_OUT') or os.path.join(ROOT, site, 'data', 'pitched.json')     # (ROOFS_OUT: a file of its own, for several runs at once)
    old = json.load(open(out_fn)) if os.path.exists(out_fn) else {'b': {}}
    res = old['b'] if only else {}
    rep = []
    dm = lambda v: int(round(v * 10))
    os.makedirs(os.path.join(ROOT, 'evidence', 'roofs'), exist_ok=True)
    for bid in (only or sorted(spec)):
        S = spec.get(bid, {})
        r = by.get(bid)
        if not r: print(bid, 'not in the catalogue'); continue
        ring = r['ring']
        # (only the returns round the building: looking through the whole campus's took two minutes a roof)
        rx0, rx1 = min(p[0] for p in ring) - 60, max(p[0] for p in ring) + 60; rz0, rz1 = min(p[1] for p in ring) - 60, max(p[1] for p in ring) + 60
        near = (X > rx0) & (X < rx1) & (Z > rz0) & (Z < rz1); b6, g2 = near & (C == 6), near & (C == 2)
        X6, Z6, Y6 = X[b6], Z[b6], Y[b6]
        B0 = base_of(ring, X[g2], Z[g2], Y[g2])
        # returns over a tower that stands through the roof (drawn as its own part) are left out
        X6s, Z6s, Y6s = X6, Z6, Y6
        if S.get('skip'):
            off = np.zeros(len(X6), bool)
            for q in S['skip']: off |= inside(q, X6, Z6)
            X6s, Z6s, Y6s = X6[~off], Z6[~off], Y6[~off]
        units = []
        # (`fit: 'planes'` on the building itself: its whole outline is one unit, measured plane by plane)
        Us = S.get('units') or [{'fit': S.get('fit')}]
        ends = []
        if S.get('cuts'):
            # the outline cut into units along lines read off the survey's picture
            from shapely.geometry import Polygon, LineString
            from shapely.ops import split
            pieces = [Polygon(ring).buffer(0)]
            for c in S['cuts']:
                c = [np.array(p, float) for p in c]
                # (carried a little past its ends, to be sure of crossing the walls)
                u0 = (c[0] - c[1]) / np.hypot(*(c[0] - c[1])); u1 = (c[-1] - c[-2]) / np.hypot(*(c[-1] - c[-2]))
                ln = LineString([tuple(c[0] + u0 * 0.8)] + [tuple(p) for p in c[1:-1]] + [tuple(c[-1] + u1 * 0.8)])
                nxt = []
                for q in pieces: nxt += [g for g in split(q, ln).geoms if g.geom_type == 'Polygon' and g.area > 4]
                pieces = nxt
                for p, q in zip(c[:-1], c[1:]): ends += [tuple(p + (q - p) * f) for f in (0.25, 0.5, 0.75)]
            pieces.sort(key=lambda q: (round(q.centroid.y), q.centroid.x))
            Us = [{'ring': [tuple(p) for p in list(q.exterior.coords)[:-1]], 'what': f'unit {k + 1}, centre ({q.centroid.x:.0f}, {q.centroid.y:.0f})'} for k, q in enumerate(pieces)]
            for U in Us:
                c = Polygon(U['ring']).centroid
                for O in S.get('roofs', []):
                    if O['at'] is None or math.hypot(O['at'][0] - c.x, O['at'][1] - c.y) < 4:     # (null: every unit)
                        U['roof'] = O.get('roof'); U['fit'] = O.get('fit'); U['set'] = O.get('set')
        for U in Us:
            ur = U.get('ring') or ring
            if U.get('set'):
                # (a piece the survey cannot see, under trees: eaves and pitch as given, the source in words beside them)
                w = tidy(square_up(clean_ring(ur))); q = U['set']
                u = {'wall': w, 'n': 0, 'kind': 'hip' if q.get('s') else 'flat', 'e': B0 + q['e'], 's': q.get('s', 0.0), 'cap': None, 'gables': [], 'rms': 0.0, 'flat_rms': 0.0, 'within': 0.0}
            elif U.get('fit') == 'planes':
                import roof_planes
                u = roof_planes.fit_planes(tidy(clean_ring(ur, 0.3)), X6s, Z6s, Y6s, verbose=True, outline=ring)
                if u: u.update(kind='hip', planes=True, gables=[], cap=None, s=0.0)
            else:
                u = fit_unit(ur, X6s, Z6s, Y6s, U.get('roof') or S.get('roof'), verbose=True, ends=ends, how=U.get('fit'))
            if u and os.environ.get('TRY_PLANES') and not u.get('planes'):
                # (a comparison only: what the unit would be, measured plane by plane)
                import roof_planes
                t = roof_planes.fit_planes(tidy(clean_ring(ur, 0.3)), X6s, Z6s, Y6s, outline=ring)
                if t: print(f"   TRY {bid} {r['name']} {U.get('what', '')}: {u['kind']} misfit {u['rms']:.2f}, within {u['within'] * 100:.0f}%  |  planes: {t['nplanes']}, misfit {t['rms']:.2f}, within {t['within'] * 100:.0f}%, eaves {t['e'] - B0:.1f}, top {t['top'] - B0:.1f}")
            if u: u['what'] = U.get('what', ''); u['piece'] = ur; units.append(u)
        if not units: print(bid, 'no returns'); continue
        built = [build_unit(u, B0) for u in units]
        n = sum(u['n'] for u in units)
        rms = math.sqrt(sum(u['rms'] ** 2 * u['n'] for u in units) / n)
        flat = math.sqrt(sum(u['flat_rms'] ** 2 * u['n'] for u in units) / n)
        res[bid] = {'on': S.get('on', ''), 'rms': dm(rms), 'n': n, 'u': [
            {'kind': b['kind'], 'e': dm(b['e']), 'top': dm(b['top']),
             'ring': [dm(c) for p in u['piece'] for c in p], 'eave': [dm(c) for p in b['eave'] for c in p],
             'f': [[dm(c) for p in f for c in p] for f in b['f']], 'g': [[dm(c) for p in f for c in p] for f in b['g']], **({'p': 1} if b.get('planes') else {})} for u, b in zip(units, built)]}
        for u, b in zip(units, built):
            line = f"{bid} {r['name']}: {u['what'] or 'whole outline'}: {u['kind']}, eaves {b['e']:.1f} m, top {b['top']:.1f} m" + (
                (f", {u['nplanes']} planes measured one by one" if u.get('planes') else f", pitch {math.degrees(math.atan(u['s'])):.0f} deg" + (f", deck from {u['cap']:.1f} m in" if u['cap'] is not None else '') + f", gable ends {len(u['gables'])}") + f", misfit {u['rms']:.2f} m (as a flat roof {u['flat_rms']:.2f}), {u['within'] * 100:.0f}% of {u['n']} returns within 0.5 m" if u['kind'] != 'flat' else f", spread {u['flat_rms']:.2f} m, {u['n']} returns") + (f" [faces: {u['check']}]" if u.get('check') else '')
            print(line); rep.append(line)
        sheet(os.path.join(ROOT, 'evidence', 'roofs', f'{bid}.jpg'), f"{r['name']} ({bid})", ring, units, X6, Z6, Y6, B0, skip=S.get('skip'))
    json.dump({'source': 'USGS 3D Elevation Program lidar (2018), fitted by tools/gen_roofs.py', 'b': res}, open(out_fn, 'w'), separators=(',', ':'))
    if not only:
        with open(os.path.join(ROOT, 'tools', 'data', 'roofs_report.md'), 'w') as f:
            f.write('# Pitched roofs fitted to the lidar survey of 2018 (tools/gen_roofs.py)\n\n'
                    'One line per roof. "Misfit": the root mean square difference between the survey\'s building returns and the fitted roof,\n'
                    'each return counted for at most 2 m (dormers, chimneys and plant stand above any roof). A piece is drawn pitched only when\n'
                    'the pitched roof explains the survey clearly better than a flat one and puts half the returns within 0.5 m;\n'
                    'otherwise it stays flat at its measured height. The sheets (survey, roof, difference) are in `evidence/roofs/`.\n\n')
            for line in rep: f.write('- ' + line.split(' [faces')[0] + '\n')
    print('wrote', out_fn, os.path.getsize(out_fn) // 1024, 'KB')
    return rep


if __name__ == '__main__':
    cmd = sys.argv[1] if len(sys.argv) > 1 else ''
    if cmd == 'points': points(sys.argv[2], *[float(v) for v in sys.argv[3:7]])
    elif cmd == 'fit': fit(sys.argv[2], sys.argv[3], sys.argv[4:])
    else: print(__doc__)
