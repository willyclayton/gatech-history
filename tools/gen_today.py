#!/usr/bin/env python3
"""The ground round the present stadium (2002 on), from the lidar survey of 2018, on a grid of 2 m.

The map's own ground (terrain.png) has a node every 8 m and serves every year; the yards, courts, ramps and plazas laid round
the stadium in 2002-03 are walled, 3 to 10 m apart in height, and cannot be told on it. This writes gatech/data/today.json:
{ x0, z0, step, nx, nz, h: base64 of Int16 centimetres in the app's frame, -32768 where the survey saw no ground }.

- A node takes the median of the ground returns (class 2) within 1.1 m, more if there are none so near.
- Under what stands over the ground (DECKS: the concourse, its bridge, the ramps) the nodes take the lowest ground beside it:
  what is raised is drawn as a slab (gatech/js/data/yards.js), and nothing may come up through it.
- Yards and courts that were read as planes are planes (FLOORS), so that the foot of a wall is where the wall is.
- Under the stands (BOWL) there is nothing to read: -32768, and the page keeps the ground it has.

Usage: /usr/bin/python3 tools/gen_today.py <points.npy> [preview.png]     (columns x, height, z, class: the app's metres)"""
import base64, json, os, sys
import numpy as np
from scipy import ndimage as ndi
from scipy.spatial import cKDTree

ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'gatech')
X0, Z0, X1, Z1, STEP, NONE = 88, -144, 264, 148, 2, -32768
BOWL = [[(112, -52), (131.5, -52.5), (143, -64), (143, -103), (200, -103), (200, -84), (220.5, -84), (220.5, -62), (250.5, -55), (250.5, 74), (229, 74), (229, 78), (213.6, 78), (213.6, 94), (222, 94), (222, 105),
         (205, 117.5), (152, 117.5), (138.3, 104), (138.3, 77), (112, 77)]]
DECKS = [
    [(108, 99), (110.5, 96.5), (125, 103.5), (138.3, 90.6), (140.5, 95), (140.5, 118.2), (131, 113.4), (122, 108.4)],         # the concourse from the west stand to the south building
    [(140, 100), (222, 90), (226.4, 107), (222, 112), (222, 118), (205, 118), (195, 121.4), (184.4, 121.4), (184.4, 128), (175.6, 128), (175.6, 121.4), (165, 121.4), (152, 118.4), (140, 118.4)],
    [(221, 107), (226, 106.6), (230.5, 107.6), (231.5, 104), (235.5, 102.4), (238.6, 108.3), (241, 111), (240.6, 113), (222, 113)],   # its edge over the south-east yard
    [(99.8, 80), (106.6, 80), (106.6, 100), (99.8, 100)], [(100, -74), (107, -74), (107, -51), (100, -51)],                     # the two ramps of the west stand
    [(240.2, 75), (246.4, 75), (246.4, 111), (240.2, 111)],                                                                    # the ramp along Techwood Drive
]
# (floors that are planes: ring, then a height and its falls to the east and to the south from a point; or a rule)
FLOORS = [
    # (the south-east yard as it was until 2002, over the field: a paved ramp up from the corner of the field, 2.3 m high at the corner of the wall under the
    # Wardlaw Center on the photograph of 27 June 1990, to the yard at 5.9. What the survey saw there, level under the wedge stand, is a sheet of data/yards.js)
    ([(213.6, 78), (229, 76), (240.2, 76), (240.2, 111), (222, 111), (222, 94), (213.6, 94)], lambda x, z: -18.14 + np.clip(np.maximum(0.17 * (0.62 * (x - 214.5) + 0.79 * (z - 79)), 5.93 * np.clip((x - 225) / 8, 0, 1)), 0, 5.93)),
    ([(184.4, 119), (221.8, 118.4), (221.8, 130.2), (184.4, 130.2)], (-12.05, 200, 125, 0.041, 0)),
    ([(148.6, 119), (175.6, 119), (175.6, 130.2), (148.6, 130.2)], (-13.45, 162.5, 125, 0.05, 0)),
    # (the south-west yard, on under the link and the concourse to the wall that holds their ground up: 0.5 to 0.8 m over the field)
    ([(121.5, 77), (139, 77), (140.6, 92), (140.6, 118), (139, 119.8), (130.4, 115.3), (121.5, 109.6)], (-17.64, 130, 90, 0, 0.005)),
    # (the slope beside it, on under the link as far as the wall behind: the section the survey has from z 84 to 100. A step past the wall, as everywhere)
    ([(111, 97), (121.5, 97), (122.2, 109.5), (111, 104)], lambda x, z: -18.73 + np.interp(x, [110, 112, 114, 116, 118, 120], [10.2, 9.3, 6.9, 5.5, 4.3, 3.2])),
    # the yard in the north-west corner: terraces between walls (the node next to a wall takes the lower side's height: the upper
    # side is a sheet of data/yards.js, and a slope between two nodes must not come out in front of the wall)
    ([(107, -73), (111, -73), (111, -53), (107, -53)], (-9.83, 109, -62, 0, 0.045)),
    ([(111, -73), (117, -69), (117, -55), (111, -55)], (-12.75, 115, -62, 0, 0)),
    ([(111, -55.1), (117, -55.1), (117, -49.5), (107, -49.5), (107, -53), (111, -53)], (-13.3, 113, -52, -0.2, 0)),
    ([(117, -55.1), (123, -55.1), (123, -49.5), (117, -49.5)], (-16.73, 121, -53, 0, 0)),
]
# (level with the field, under the corner's rows too)
UNDER = [(117, -67), (147, -67), (147, -45), (140.7, -45), (140.7, -49.5), (123, -49.5), (123, -55.1), (117, -55.1)]
FLOORS.append((UNDER, (-18.68, 130, -56, 0, 0)))
# (level before the wall under the Wardlaw Center, and on behind it: the old bank must not come out in front)
END = [(139.5, 83.5), (214, 83.5), (214, 94.5), (139.5, 94.5)]
FLOORS.insert(0, (END, (-18.3, 180, 88, 0, 0)))

def inside(ring, X, Z):
    r = np.zeros(X.shape, bool)
    for (ax, az), (bx, bz) in zip(ring, ring[1:] + ring[:1]):
        c = (az > Z) != (bz > Z)
        with np.errstate(divide='ignore', invalid='ignore'): r ^= c & (X < (bx - ax) * (Z - az) / (bz - az) + ax)
    return r

def main(fn, preview=None):
    p = np.load(fn); p = p[(p[:, 3] == 2)]
    gx, gz = np.arange(X0, X1 + 1, STEP, float), np.arange(Z0, Z1 + 1, STEP, float); X, Z = np.meshgrid(gx, gz)
    deck, bowl = np.zeros(X.shape, bool), np.zeros(X.shape, bool)
    for r in DECKS: deck |= inside(r, X, Z)
    for r in BOWL: bowl |= inside(r, X, Z)
    # (returns on the decks themselves are not the ground)
    on = np.zeros(len(p), bool)
    for r in DECKS: on |= inside(r, p[:, 0], p[:, 2])
    p = p[~on]
    tree = cKDTree(p[:, [0, 2]]); H = np.full(X.shape, np.nan)
    for R in (1.1, 1.8):
        for j, i in zip(*np.where(np.isnan(H))):
            q = tree.query_ball_point((X[j, i], Z[j, i]), R)
            if len(q) >= 4: H[j, i] = np.median(p[q, 1])
    H[deck] = np.nan
    # single nodes that stand out of their neighbours (a lorry, a hedge taken for ground)
    med = ndi.generic_filter(np.where(np.isnan(H), np.nan, H), lambda v: np.nanmedian(v) if np.isfinite(v).any() else np.nan, 3)
    odd = np.abs(H - med) > 1.2; H[odd] = med[odd]
    for r, f in FLOORS: m = inside(r, X, Z); H[m] = (f(X, Z) if callable(f) else f[0] + f[3] * (X - f[1]) + f[4] * (Z - f[2]))[m]
    # under the decks the lowest beside them; the other holes a skin between their edges
    low = ndi.generic_filter(np.where(np.isnan(H), 99.0, H), np.min, 5); u = deck & np.isnan(H) & (low < 90); H[u] = low[u]
    hole = np.isnan(H); L = H[tuple(ndi.distance_transform_edt(hole, return_distances=False, return_indices=True))]
    K = np.array([[0, .25, 0], [.25, 0, .25], [0, .25, 0]])
    for _ in range(3000): L[hole] = ndi.convolve(L, K, mode='nearest')[hole]
    # the returns' noise: a mean of neighbours within 0.4 m of the node; walls stay where they are
    for _ in range(2):
        s, w = L * 0, L * 0
        for dj in (-1, 0, 1):
            for di in (-1, 0, 1):
                q = np.roll(np.roll(L, dj, 0), di, 1); k = (np.abs(q - L) < 0.4) * (2 - abs(dj)) * (2 - abs(di)); s += q * k; w += k
        L = s / w
    out = np.round(L * 100).astype('<i2'); out[bowl & ~deck & ~inside(UNDER, X, Z) & ~inside(END, X, Z)] = NONE   # (the returns there are rows of seats)
    json.dump({'x0': X0, 'z0': Z0, 'step': STEP, 'nx': len(gx), 'nz': len(gz), 'h': base64.b64encode(out.tobytes()).decode()}, open(os.path.join(ROOT, 'data', 'today.json'), 'w'), separators=(',', ':'))
    print(out.shape, 'no ground at', int((out == NONE).sum()), 'heights', L.min().round(2), L.max().round(2))
    if preview:
        from PIL import Image, ImageDraw
        s = 7; v = np.where(out == NONE, np.nan, L); t = np.nan_to_num((v + 19) / 15); g2, g1 = np.gradient(np.nan_to_num(v, nan=-19), 2)
        rgb = np.stack([80 + 170 * t, 110 + 90 * t, 190 - 130 * t], -1) * np.clip(1 - 0.5 * (g1 + g2), .3, 1.5)[..., None]; rgb[np.isnan(v)] = 25
        im = Image.fromarray(np.clip(rgb, 0, 255).astype('u1')).resize((len(gx) * s, len(gz) * s), 0); D = ImageDraw.Draw(im)
        for j in range(0, len(gz), 3):
            for i in range(0, len(gx), 5): D.text((i * s, j * s), '%.1f' % -v[j, i], fill=(255, 255, 255)) if np.isfinite(v[j, i]) else None
        for x in range(90, 264, 10): D.text(((x - X0) / 2 * s, 0), str(x), fill=(255, 255, 0))
        for z in range(-140, 148, 10): D.text((0, (z - Z0) / 2 * s), str(z), fill=(255, 255, 0))
        im.save(preview)

if __name__ == '__main__': main(*sys.argv[1:])
