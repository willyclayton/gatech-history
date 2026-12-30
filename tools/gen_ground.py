#!/usr/bin/env python3
"""The ground round the stadium, from the lidar survey instead of the radar's.

gen_terrain.py's elevation model is radar, 30 m a cell and smoothed: North Avenue lay 2 m too low along the stadium's south
front, and the hill west of it 2 to 4 m. This writes the survey's ground (returns classed as ground, the median round each
node of the map's 8 m) into gatech/data/terrain.png within BOX, easing back to the elevation model over its last 80 m.

- Not the bowl: inside it the survey sees the field and the rows of 2018. There the old model stays (its hollow is the best
  there is for the ground before 1913), the difference at the rim dying away over DIE metres; the pitch is cut by ground.js.
- Not the freeway's cut (data/cut.json is differences to the old model, in full within 40 m of the carriageways): the weight
  here is what gen_cut.py's leaves, so the two add up to the survey's ground and cut.json stays as it is.
- As surveyed, to the centimetre the map keeps: the streets come out 7.3 m over the field the app draws (-18.14, gatech/js/data/site.js),
  as a photograph of October 1985 has them (7.25 to 7.5; evidence/grant-field/accuracy-audit.md, 10).

Usage: python3 tools/gen_ground.py <ground.npy>      (columns x, height, z, class: the points of BOX in the app's metres, class 2)
       python3 tools/gen_ground.py campus            (30 December 2026: the rest of the survey, from gen_roofs.py's cached points;
                                                      the stadium's box above is left as it is, the two weights add up to one)
Run it once on gen_terrain.py's map (from its own output the bowl's rim would creep: keep a copy)."""
import json, math, os, sys
import numpy as np
from PIL import Image
from scipy import ndimage as ndi
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from gen_cut import HEIGHTMAP as M, BAND, seg_dist

ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'gatech')
BOX = (-260, -420, 560, 460); EASE = 80
BOWL = [(104, -64, 248, 80), (112, 80, 248, 118), (122, 118, 224, 136), (112, -104, 248, -64)]; DIE = 30
CAMPUS = (-1492, -1552, 690, 852)     # what tools/.osm-cache/lidar/gatech_roof_points.npz covers

def main(fn):
    campus = fn == 'campus'; box = CAMPUS if campus else BOX
    png = os.path.join(ROOT, 'data', 'terrain.png')
    im = np.asarray(Image.open(png)).astype(int); V = im[..., 0] * 256 + im[..., 1]
    H = V / M['scale'] - M['off'] - M['base']; n = H.shape[0]; st = M['size'] / n
    X = M['cx'] - M['size'] / 2 + (np.arange(n) + 0.5) * st; Z = M['cz'] - M['size'] / 2 + (np.arange(n) + 0.5) * st
    a, b = np.searchsorted(X, (box[0], box[2])); c, d = np.searchsorted(Z, (box[1], box[3]))
    gx, gz = X[a:b], Z[c:d]; GX, GZ = np.meshgrid(gx, gz)
    if campus:
        q = np.load(os.path.join(ROOT, '..', 'tools', '.osm-cache', 'lidar', 'gatech_roof_points.npz')); m = q['c'] == 2
        p = np.c_[q['x'][m], q['y'][m], q['z'][m], q['c'][m]].astype(float)
    else: p = np.load(fn); p = p[p[:, 3] == 2]
    for x0, z0, x1, z1 in BOWL: p = p[~((p[:, 0] > x0) & (p[:, 0] < x1) & (p[:, 2] > z0) & (p[:, 2] < z1))]
    i = np.floor((p[:, 0] - (gx[0] - st / 2)) / st).astype(int); j = np.floor((p[:, 2] - (gz[0] - st / 2)) / st).astype(int)
    ok = (i >= 0) & (i < len(gx)) & (j >= 0) & (j < len(gz)); k = (j * len(gx) + i)[ok]; y = p[ok, 1]
    o = np.argsort(k); k, y = k[o], y[o]; u, s = np.unique(k, return_index=True); G = np.full(len(gx) * len(gz), np.nan)
    for q, e0, e1 in zip(u, s, list(s[1:]) + [len(k)]):
        if e1 - e0 >= 6: G[q] = np.median(y[e0:e1])
    G = G.reshape(len(gz), len(gx)); hole = np.isnan(G)
    # the holes (houses, the bowl): the nearest height, then relaxed to a skin stretched between their edges
    L = G[tuple(ndi.distance_transform_edt(hole, return_distances=False, return_indices=True))]
    K = np.array([[0, .25, 0], [.25, 0, .25], [0, .25, 0]])
    for _ in range(1500 if campus else 4000): L[hole] = ndi.convolve(L, K, mode='nearest')[hole]
    inb = np.zeros(GX.shape, bool)
    for x0, z0, x1, z1 in BOWL: inb |= (GX > x0) & (GX < x1) & (GZ > z0) & (GZ < z1)
    v = np.clip(1 - ndi.distance_transform_edt(inb) * st / DIE, 0, 1); v = v * v * (3 - 2 * v)
    # the freeway's band, as gen_cut.py weighs it
    osm = json.load(open(os.path.join(ROOT, 'data', 'osm.json'))); S = osm['scale']; D = np.full(GX.shape, 1e9)
    for r in osm['roads']:
        if r['c'] not in ('motorway', 'motorway_link'): continue
        hw = (r.get('lanes') or (7 if r['c'] == 'motorway' else 1.5)) * 3.7 / 2 + 3
        for q, t in zip(r['p'], r['p'][1:]): D = np.minimum(D, seg_dist(GX, GZ, (q[0] / S, q[1] / S), (t[0] / S, t[1] / S)) - hw)
    w = np.clip((BAND[1] - D) / (BAND[1] - BAND[0]), 0, 1); w = 1 - w * w * (3 - 2 * w)
    def ease(q):
        e = np.clip(np.minimum.reduce([GX - q[0], q[2] - GX, GZ - q[1], q[3] - GZ]) / EASE, 0, 1); return e * e * (3 - 2 * e)
    w *= ease(CAMPUS) * (1 - ease(BOX)) if campus else ease(BOX)
    N = H[c:d, a:b]; diff = (L - N) * w * v
    print('changed by: median %+.2f, 5th to 95th percentile %+.2f to %+.2f m' % (np.median(diff[w * v > .9]), *np.percentile(diff[w * v > .9], (5, 95))))
    V[c:d, a:b] = np.round((N + diff + M['base'] + M['off']) * M['scale'])
    rgb = np.zeros(V.shape + (3,), np.uint8); rgb[..., 0] = V >> 8; rgb[..., 1] = V & 255
    Image.fromarray(rgb).save(png, optimize=True)

if __name__ == '__main__': main(sys.argv[1])
