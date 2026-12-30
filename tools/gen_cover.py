#!/usr/bin/env python3
"""What the ground is made of, from Fulton County's aerial photographs: paved, or lawn and bare earth.

OpenStreetMap maps the streets and some of the lots and lawns; everything between them was drawn as lawn. The photographs
show it. A classifier (gradient boosted trees) learns "paved" and "not paved" from the places the map does name (the middle
of today's streets and its car parks; its lawns, woods and playing fields) and is asked about every other metre. It is tried
on 240 m squares it has not seen; the report says how often it is right.

  reads   tools/.aerial-cache/<year>_<i>_<j>.jpg   (python3 tools/gen_aerial.py gatech fetch 2000 2005 2012 2017 2018 2020 2022)
  writes  gatech/textures/cover.webp, cover_s.webp (the frame of ground.js LAND; the small one for phones):
            red    paved in 2000-05        (two photographs with the leaves on: under a crown it cannot see)
            green  paved in 2012-22        (five photographs without leaves)
            blue   how light the ground is in 2017, a day of soft light (dark asphalt / pale concrete; litter / lawn)
          tools/data/cover_report.md

Needs numpy, pillow, opencv, scikit-learn.   python3 tools/gen_cover.py [--debug DIR]
"""
import json, math, os, sys
import numpy as np, cv2
from PIL import Image
try: from sklearn.experimental import enable_hist_gradient_boosting   # noqa: F401 (scikit-learn before 1.0)
except ImportError: pass
from sklearn.ensemble import HistGradientBoostingClassifier

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
CACHE = os.path.join(ROOT, 'tools', '.aerial-cache')
X0, Z0, X1, Z1 = -2100, -2300, 1800, 2800
LAND = (-2100, -2300, 5100)
RES, TM = 1.2, 1440                      # metres a pixel here; metres a tile
W, H = round((X1 - X0) / RES), round((Z1 - Z0) / RES)
EPOCHS = {'2000-05': [2000, 2005], '2012-22': [2012, 2017, 2018, 2020, 2022]}


def picture(y):
    out = np.zeros((round(4 * TM / RES), round(3 * TM / RES), 3), np.uint8); n = round(TM / RES)
    for i in range(3):
        for j in range(4):
            im = cv2.imread(f'{CACHE}/{y}_{i}_{j}.jpg')
            if im is None: raise SystemExit(f'no tile {y}_{i}_{j}: fetch it first')
            out[j * n:(j + 1) * n, i * n:(i + 1) * n] = cv2.resize(im, (n, n), interpolation=cv2.INTER_AREA)
    return out[:H, :W]


def features(y):
    p = picture(y); g = cv2.cvtColor(p, cv2.COLOR_BGR2GRAY)
    m = cv2.GaussianBlur(p, (0, 0), 4 / RES)
    f = g.astype(np.float32); d = np.sqrt(np.maximum(cv2.blur(f * f, (5, 5)) - cv2.blur(f, (5, 5)) ** 2, 0)).clip(0, 255).astype(np.uint8)
    return np.dstack([p, m, d]), g


def main():
    osm = json.load(open(f'{ROOT}/gatech/data/osm.json')); S = osm['scale']
    P = lambda ring: np.round((np.array(ring, float) / S - [X0, Z0]) / RES * 16).astype(np.int32)
    fill = lambda a, ps: cv2.fillPoly(a, [P(r) for r in ps], 1, cv2.LINE_8, 4)
    paved, soft, house = (np.zeros((H, W), np.uint8) for _ in range(3))
    for b in osm['buildings']:
        for ps in b['polys']: fill(house, ps)
    for a in osm['areas']:
        t = {'parking': paved, 'grass': soft, 'wood': soft, 'shrub': soft, 'pitch': soft}.get(a['c'])
        if t is not None: fill(t, a['p'])
    e = cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (3, 3)); soft = cv2.erode(soft, e); paved = cv2.erode(paved, e)
    street = np.zeros_like(paved)
    for r in osm['roads']:
        if r.get('tunnel') or r['c'] not in ('residential', 'secondary', 'tertiary', 'primary', 'service', 'unclassified', 'trunk'): continue
        cv2.polylines(street, [P(r['p'])], False, 1, 2, cv2.LINE_8, 4)
    wide = cv2.dilate(house, np.ones((3, 3), np.uint8))
    soft[street > 0] = 0; paved |= street; both = (paved & soft) > 0
    lab = np.full((H, W), -1, np.int8); lab[soft > 0] = 0; lab[paved > 0] = 1; lab[both | (wide > 0)] = -1
    rng = np.random.default_rng(4); ys, xs = np.nonzero(lab >= 0); L = lab[ys, xs]
    pick = np.concatenate([rng.choice(np.nonzero(L == c)[0], 110000, replace=False) for c in (0, 1)])
    ys, xs, L = ys[pick], xs[pick], L[pick]
    blk = (ys // round(240 / RES)) * 1000 + xs // round(240 / RES); u = np.unique(blk); fold = dict(zip(u, rng.integers(0, 5, len(u)))); fold = np.array([fold[b] for b in blk])
    out = {}; rep = ['# What the ground is made of (tools/gen_cover.py)', '', 'Right on 240 m squares the classifier has not seen, of places the map names (some of which the map has wrong, or a crown hides):', '',
                     '| Photographs | paved, right | not paved, right |', '|---|---|---|']
    light = None
    for name, years in EPOCHS.items():
        F = []
        for y in years:
            f, g = features(y); F.append(f)
            if y == 2017: light = g
        F = np.dstack(F); X = F[ys, xs]
        mk = lambda: HistGradientBoostingClassifier(max_iter=160, learning_rate=0.12, max_leaf_nodes=31, l2_regularization=1.0, random_state=1)
        hit = np.zeros(len(L), bool)
        for k in range(5): hit[fold == k] = mk().fit(X[fold != k], L[fold != k]).predict(X[fold == k]) == L[fold == k]
        rep.append(f'| {name} | {hit[L == 1].mean():.1%} | {hit[L == 0].mean():.1%} |'); print(rep[-1], flush=True)
        c = mk().fit(X, L); q = np.zeros((H, W), np.float32)
        for a in range(0, H, 250): q[a:a + 250] = c.predict_proba(F[a:a + 250].reshape(-1, F.shape[2]))[:, 1].reshape(-1, W)
        out[name] = q; del F
    # under a building nothing is seen: the nearest ground outside it, so that no edge shows along a wall
    from scipy.ndimage import distance_transform_edt
    idx = distance_transform_edt(wide > 0, return_distances=False, return_indices=True)
    lay = [cv2.GaussianBlur(cv2.medianBlur((q * 255).astype(np.uint8), 5)[idx[0], idx[1]], (0, 0), 0.9) for q in out.values()]
    lo, hi = np.percentile(light, [2, 98]); b = ((light.astype(np.float32) - lo) / (hi - lo)).clip(0, 1) * 255
    lay.append(cv2.GaussianBlur(b.astype(np.uint8)[idx[0], idx[1]], (0, 0), 1.8))
    full = np.zeros((round(LAND[2] / RES),) * 2 + (3,), np.uint8); full[:H, :W] = np.dstack(lay)
    im = Image.fromarray(full); free = house == 0
    for fn, n in (('cover', 2048), ('cover_s', 1024)):
        p = f'{ROOT}/gatech/textures/{fn}.webp'; im.resize((n, n), Image.BOX if n == 1024 else Image.LANCZOS).save(p, quality=72, method=6); print(p, os.path.getsize(p))
    rep += ['', 'Paved, of the ground no building stands on: ' + ', '.join(f'{k} {(out[k][free] > 0.5).mean():.0%}' for k in out) + '.', '', 'Photographs: Fulton County, ' + ', '.join(str(y) for v in EPOCHS.values() for y in v) + '. Only this reading of them is in the repository, not the pictures.']
    open(f'{ROOT}/tools/data/cover_report.md', 'w').write('\n'.join(rep) + '\n')
    if '--debug' in sys.argv:
        d = sys.argv[sys.argv.index('--debug') + 1]; im.save(f'{d}/cover.png'); cv2.imwrite(f'{d}/p2017.png', picture(2017))


main()
