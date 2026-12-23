#!/usr/bin/env python3
"""Lay the aerial survey of Atlanta of 1949 on the model's frame, and make pairs to read by eye.

The survey: "Aerial Survey, Atlanta, Georgia, 1949" (Georgia State University Library, Planning
Atlanta), 124 prints of about 1.8 x 0.95 km. Each sheet is fitted on Fulton County's photograph of
2000 (tools/.aerial-cache, gen_aerial.py fetch) without control by hand: the edges of blocks of
360 m are found on the later photograph (streets, kerbs, roofs that still stand), and an affine
transform is fitted on the blocks that agree (RANSAC), in seven rounds from 90 m down to 8 m.

  mos49.py --cache DIR fetch  [sheet ...]      the sheets, grey, 0.3 m a pixel (16 requests each)
  mos49.py --cache DIR fit    [sheet ...]      DIR/fit.json: { sheet: {A, median, blocks, used, pts} }
  mos49.py --cache DIR check                   do neighbouring sheets put the same ground in the same place?
                                               RUN IT after fit: the first fit of 23, 24, 45 and 64 was 100 to
                                               260 m off with good-looking medians, and 400 buildings were misread
  mos49.py --cache DIR pairs  cat.json OUT     contact sheets: 1949 | 2000, the outline drawn thin,
                                               40 undated buildings a sheet, and OUT/index.json
                             --years 2000,2010 --ids ids.json: a second look at a few, larger, with
                             2010 as well (no leaves, high sun: the roofs that trees hide in 2000)

The fit that was checked is kept in tools/data/aerial1949_fit.json: copy it to DIR/fit.json instead of
fitting again. The cache must be made with the same K (scan pixels a cached one) as it is read with.

cat.json: node tools/dump_catalog.mjs gatech --page. A = [a b c d e f]: x = a*px + b*py + c,
z = d*px + e*py + f, with px, py in pixels of the full scan. The pictures are in copyright (holder
not located): the cache is not committed, only what is read on them.
Needs numpy, opencv-python-headless, pillow, shapely.
"""
import argparse, json, math, os, subprocess, sys, time
import numpy as np, cv2

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
UA = '3d-spots-history-tool/1.0 (static map research; generic client)'
IIIF = 'https://digitalcollections.library.gsu.edu/iiif/2/PlanATL:%s'
# sheet: (item, width, height of the scan); sheets count from north to south, a column east each time
ITEMS = {18: (10808, 17512, 9619), 19: (10850, 17547, 9567), 20: (10868, 17512, 9619), 21: (10866, 17512, 9601), 22:
         (10780, 17513, 9602), 23: (10775, 17513, 9619), 24: (10856, 17564, 9601), 39: (10821, 17616, 9567), 40:
         (10871, 17616, 9567), 41: (10874, 17564, 9515), 42: (10846, 17564, 9601), 43: (10851, 17564, 9601), 44:
         (10836, 17529, 9567), 45: (10853, 17564, 9515), 59: (10858, 17582, 9585), 60: (10832, 17581, 9619), 61:
         (10813, 17581, 9600), 62: (10771, 17495, 9585), 63: (10835, 17556, 9547), 64: (10842, 17556, 9564), 65:
         (10786, 17625, 9564)}
SHEETS = [18, 19, 20, 21, 22, 23, 24, 39, 40, 41, 42, 43, 44, 45, 59, 60, 61, 62, 63, 64, 65]
K = 5                                          # scan pixels in a cached one (0.3 m)
RES, X0, Z0, W, H = .6, -2100, -2300, 7200, 9600   # the county's photographs, gen_aerial.py
# the start: sheets 42 and 62 as fitted by hand (guidebook 4.14), the others a step away
A42 = (0.103040155, -0.00118401459, -1575.08, 0.00079294774, 0.0996820864, -71.97)
A62 = (0.10288828, -0.00160493683, 157.87, 0.000168506653, 0.0996376797, -80.18)
STEP = 797, -1733                              # metres to the next sheet south, to the next column west


def start(n):
    col, row, A = (2, n - 42, A42) if 31 <= n <= 49 else (3, n - 62, A62) if 50 <= n <= 69 else (1, n - 21, A42)
    A = list(A); A[5] += STEP[0] * row
    if col == 1: A[2] += STEP[1]
    return A


def load(url, get):
    """one picture, politely: 2 s apart; get: a script `get <url>` that prints a cached file's path, instead of curl"""
    for t in range(4):
        if get:
            r = subprocess.run([get, url], capture_output=True, text=True); p = cv2.imread(r.stdout.strip(), 0) if r.returncode == 0 else None
        else:
            r = subprocess.run(['curl', '-sS', '--fail', '--max-time', '120', '-A', UA, url], capture_output=True); time.sleep(2)
            p = cv2.imdecode(np.frombuffer(r.stdout, np.uint8), 0) if r.returncode == 0 and r.stdout else None
        if p is not None: return p
        time.sleep(10 * (t + 1))
    raise SystemExit(url + ' failed')


def fetch(cache, ns, get=None):
    os.makedirs(cache, exist_ok=True)
    for n in ns:
        fn = f'{cache}/{n}.png'
        if os.path.exists(fn): continue
        item, w, h = ITEMS[n]; im = np.zeros((h // K, w // K), np.uint8); G = 4
        cx = [w // K * i // G for i in range(G + 1)]; cy = [h // K * i // G for i in range(G + 1)]
        for i in range(G):
            for j in range(G):
                x, y, a, b = cx[i], cy[j], cx[i + 1] - cx[i], cy[j + 1] - cy[j]
                url = IIIF % item + f'/{x * K},{y * K},{a * K},{b * K}/{a},/0/default.jpg'
                p = load(url, get)
                im[y:y + b, x:x + a] = cv2.resize(p, (a, b))
        cv2.imwrite(fn, im); print('sheet', n, im.shape, flush=True)


def photo(aerial, year=2000):
    a = np.zeros((H, W), np.uint8)
    for i in range(3):
        for j in range(4): a[j * 2400:j * 2400 + 2400, i * 2400:i * 2400 + 2400] = cv2.imread(f'{aerial}/{year}_{i}_{j}.jpg', 0)
    return a


def grads(a):
    """edges as doubled-angle vectors: the same whichever side is lighter (gen_aerial.py)"""
    f = cv2.GaussianBlur(a.astype(np.float32), (0, 0), 1.5)
    gx, gy = cv2.Sobel(f, cv2.CV_32F, 1, 0, ksize=3), cv2.Sobel(f, cv2.CV_32F, 0, 1, ksize=3)
    m = cv2.magnitude(gx, gy) + 1e-3
    return [np.clip((gx * gx - gy * gy) / m, -60, 60), np.clip(2 * gx * gy / m, -60, 60)]


def warp(s, A, res, x0, z0, w, h):
    a, b, c, d, e, f = A; o = (K - 1) / 2       # centre of a cached pixel on the scan
    M = np.array([[a * K, b * K, c + o * (a + b) - x0], [d * K, e * K, f + o * (d + e) - z0]]) / res
    big = a * K < res * .7                      # shrinking: average first
    if big: s = cv2.GaussianBlur(s, (0, 0), .5 * res / (a * K))
    return cv2.warpAffine(s, M, (w, h), flags=cv2.INTER_LINEAR), cv2.warpAffine(np.full_like(s, 255), M, (w, h), flags=cv2.INTER_NEAREST) > 0


def fit(cache, ns, aerial):
    fn = f'{cache}/fit.json'; F = json.load(open(fn)) if os.path.exists(fn) else {}
    ref = grads(photo(aerial)); rs = np.random.RandomState(1)
    for n in ns:
        s = cv2.imread(f'{cache}/{n}.png', 0); A = start(n); B = 600
        for rng, tol in zip([90, 40, 20, 12, 8, 8, 8], [9, 6, 4, 3, 2.5, 2.5, 2.5]):
            im, m = warp(s, A, RES, X0, Z0, W, H); g = grads(im); R = int(rng / RES); Q = []
            ys, xs = np.where(m)
            if not len(ys): break
            for y in range(max(ys.min() + 15, R), min(ys.max() - B - 15, H - B - R), B // 4):
                for x in range(max(xs.min() + 15, R), min(xs.max() - B - 15, W - B - R), B // 4):
                    if m[y:y + B, x:x + B].mean() < .98: continue
                    v = sum(cv2.matchTemplate(ref[k][y - R:y + B + R, x - R:x + B + R], g[k][y:y + B, x:x + B], cv2.TM_CCOEFF_NORMED) for k in (0, 1))
                    p = cv2.minMaxLoc(v)[3]; Q.append((X0 + (x + B / 2) * RES, Z0 + (y + B / 2) * RES, (p[0] - R) * RES, (p[1] - R) * RES))
            Q = np.array(Q)
            if len(Q) < 8: Q = None; break
            G = np.c_[Q[:, :2], np.ones(len(Q))]; best = np.zeros(len(Q), bool)
            for _ in range(3000):
                i = rs.choice(len(Q), 3, replace=False)
                try: c = np.linalg.solve(G[i], Q[i, 2:])
                except np.linalg.LinAlgError: continue
                if abs(c[:2]).max() > .05: continue
                ok = np.hypot(*(G @ c - Q[:, 2:]).T) < tol
                if ok.sum() > best.sum(): best = ok
            c, *_ = np.linalg.lstsq(G[best], Q[best, 2:], rcond=None); r = np.hypot(*(G @ c - Q[:, 2:]).T)
            A = (np.array([[1 + c[0, 0], c[1, 0], c[2, 0]], [c[0, 1], 1 + c[1, 1], c[2, 1]], [0, 0, 1]]) @ np.array([A[:3], A[3:], [0, 0, 1]]))[:2].ravel().tolist()
        if Q is None: print('sheet', n, 'not fitted: too little of it on the photograph'); continue
        # what is left at each block that agrees: (x, z, dx, dz)
        left = np.c_[Q[:, :2], Q[:, 2:] - G @ c]
        F[str(n)] = dict(item=ITEMS[n][0], A=[float('%.9g' % v) for v in A], median=round(float(np.median(r[best])), 2), blocks=len(Q), used=int(best.sum()), agree=np.round(left[best], 1).tolist(), differ=np.round(left[~best], 1).tolist())
        print('sheet', n, 'median %.2f m' % F[str(n)]['median'], best.sum(), 'of', len(Q), 'blocks', flush=True); json.dump(F, open(fn, 'w'))


def check(cache):
    F = json.load(open(f'{cache}/fit.json')); sf = cv2.SIFT_create(8000); S = {}; app = lambda A, p: p @ np.array(A).reshape(2, 3)[:, :2].T + np.array(A).reshape(2, 3)[:, 2]
    def feat(n):
        if n not in S: k, d = sf.detectAndCompute(cv2.imread(f'{cache}/{n}.png', 0), None); S[n] = np.array([p.pt for p in k]) * K + (K - 1) / 2, d
        return S[n]
    at = {int(n): app(F[n]['A'], np.array([ITEMS[int(n)][1] / 2, ITEMS[int(n)][2] / 2])) for n in F}
    for a in sorted(at):
        for b in sorted(at):
            # (sheets of one row, or one row apart: by number, not by the fit that is being checked)
            if not (b == a + 1 or 19 <= b - a <= 22): continue
            (pa, da), (pb, db) = feat(a), feat(b)
            g = [(m.queryIdx, m.trainIdx) for m, o in cv2.BFMatcher().knnMatch(da, db, k=2) if m.distance < .75 * o.distance]
            if len(g) < 15: continue
            X, Y = pa[[i for i, _ in g]], pb[[j for _, j in g]]; _, ok = cv2.estimateAffine2D(X, Y, ransacReprojThreshold=25)
            if ok is None or ok.sum() < 15: continue
            ok = ok.ravel() > 0; d = np.median(app(F[str(a)]['A'], X[ok]) - app(F[str(b)]['A'], Y[ok]), 0)
            print(a, b, int(ok.sum()), 'points, apart by %.1f m' % np.hypot(*d), 'WRONG' if np.hypot(*d) > 30 else '', flush=True)


def local(F, x, z):
    """the shift left round a place, and the share of the blocks within 260 m that agree"""
    a, d = np.array(F['agree']), np.array(F['differ'] or [[1e9] * 4])
    q = np.hypot(a[:, 0] - x, a[:, 1] - z); k = q < 260; o = (np.hypot(d[:, 0] - x, d[:, 1] - z) < 260).sum()
    if not k.any(): return 0, 0, 0
    w = np.exp(-(q[k] / 130) ** 2) + 1e-6
    return float((a[k, 2] * w).sum() / w.sum()), float((a[k, 3] * w).sum() / w.sum()), float(k.sum() / (k.sum() + o))


def pairs(cache, aerial, cat, out, keep=lambda r: r['undated'], years=(2000,), per=40, px=180, cols=5):
    from shapely.geometry import Polygon
    os.makedirs(out, exist_ok=True); F = {int(k): v for k, v in json.load(open(f'{cache}/fit.json')).items()}
    S = {n: cv2.imread(f'{cache}/{n}.png', 0) for n in F}; late = [photo(aerial, y) for y in years]; L = []
    for r in cat:
        if r['from'] != 'osm' or r['partOf'] or r['gone'] is not None or len(r['ring']) < 3 or not keep(r): continue
        P = np.array(r['ring']); cx, cz = P.min(0) / 2 + P.max(0) / 2; R = max(24, (P.max(0) - P.min(0)).max() * .8)
        best = None
        for n, f in F.items():                  # the sheet with the place farthest from its edge
            A = np.array([f['A'][:3], f['A'][3:], [0, 0, 1]]); u, v, _ = np.linalg.inv(A) @ [cx, cz, 1]
            _, w, h = ITEMS[n]; e = min(u, v, w - u, h - v) / 10
            if e > R * .75 and (best is None or e > best[0]): best = (e, n)
        if best: L.append((round(cz / 250), cx, r, best[1], cx, cz, R))
    L.sort(key=lambda t: t[:2]); idx = {}; cells = []
    for _, _, r, n, cx, cz, R in L:
        f = F[n]; dx, dz, share = local(f, cx, cz); s = px / (2 * R)
        A = list(f['A']); A[2] += dx; A[5] += dz
        a, _ = warp(S[n], A, 1 / s, cx - R, cz - R, px, px)
        M = np.array([[s * RES, 0, (X0 + RES / 2 - cx + R) * s], [0, s * RES, (Z0 + RES / 2 - cz + R) * s]])
        o = []
        for im in [a] + [cv2.warpAffine(l, M, (px, px), flags=cv2.INTER_CUBIC) for l in late]:
            lo, hi = np.percentile(im, (1, 99)); im = np.clip((im.astype(float) - lo) * 255 / max(hi - lo, 20), 0, 255).astype(np.uint8)
            im = cv2.cvtColor(im, cv2.COLOR_GRAY2BGR); cv2.polylines(im, [np.int32((np.array(r['ring']) - [cx - R, cz - R]) * s * 16)], True, (60, 60, 255), 1, cv2.LINE_AA, 4); o += [im, np.full((px, 2, 3), 255, np.uint8)]
        o = cv2.copyMakeBorder(np.hstack(o[:-1]), 15, 3, 3, 3, cv2.BORDER_CONSTANT, value=(255, 255, 255))
        i = len(cells); cv2.putText(o, f"{i % per} {r['id']} {int(r['area'])}m2", (4, 11), 0, .38, (0, 0, 0), 1, cv2.LINE_AA); cells.append(o)
        idx[r['id']] = dict(sheet='p%03d' % (i // per), cell=i % per, photo=n, agree=round(share, 2))
    for i in range(0, len(cells), per):
        c = cells[i:i + per]; c += [np.full_like(c[0], 255)] * (-len(c) % cols)
        cv2.imwrite(f'{out}/p{i // per:03d}.jpg', np.vstack([np.hstack(c[j:j + cols]) for j in range(0, len(c), cols)]), [cv2.IMWRITE_JPEG_QUALITY, 88])
    json.dump(idx, open(f'{out}/index.json', 'w'), indent=0); print(len(cells), 'buildings on', math.ceil(len(cells) / per), 'sheets')


if __name__ == '__main__':
    p = argparse.ArgumentParser(); p.add_argument('--cache', default=os.path.join(ROOT, 'tools', '.aerial1949-cache')); p.add_argument('--aerial', default=os.path.join(ROOT, 'tools', '.aerial-cache'))
    p.add_argument('--get', help='a script that fetches: get <url> prints the file')
    p.add_argument('--ids', help='a JSON list of ids for pairs, instead of all the undated'); p.add_argument('--years', default='2000', help='the later photographs beside 1949: 2000,2010')
    p.add_argument('what', choices=['fetch', 'fit', 'check', 'pairs']); p.add_argument('rest', nargs='*'); a = p.parse_args()
    if a.what == 'check': check(a.cache)
    elif a.what == 'pairs':
        ids = set(json.load(open(a.ids))) if a.ids else None; ys = [int(y) for y in a.years.split(',')]
        pairs(a.cache, a.aerial, json.load(open(a.rest[0])), a.rest[1], (lambda r: r['id'] in ids) if ids else (lambda r: r['undated']), ys, *((40, 180, 5) if len(ys) == 1 else (27, 200, 3)))
    else:
        ns = [int(n) for n in a.rest] or SHEETS
        fetch(a.cache, ns, a.get) if a.what == 'fetch' else fit(a.cache, ns, a.aerial)
