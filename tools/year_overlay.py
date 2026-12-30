#!/usr/bin/env python3
"""The model's outlines for a year drawn on that year's own map or photograph: what is missing, extra or out of place shows at once.

  node tools/dump_catalog.mjs gatech --page > cat.json
  python3 tools/year_overlay.py cat.json SOURCE YEAR X0 Z0 SIZE OUT.png [PIXELS] [plain]

SOURCE: a county photograph's year (2000 ... 2022, tools/.aerial-cache), 1949 (the sheets of tools/mos49.py fetch, in copyright,
never published), 1928 (the city's atlas, tools/data/atlas1928_fit.json, tools/.atlas1928-cache), or usgs1954, usgs1968, usgs1973, usgs1983 (tools/.topo-cache). YEAR: the model's year (1949.2 for March 1949).
Yellow: a campus building; cyan: another; magenta: shown by a rule only. `plain`: the picture alone goes to the left. Guidebook 4.38.
Needs pillow, numpy, opencv-python-headless; the maps pyproj.
"""
import json, os, sys
import numpy as np, cv2
from PIL import Image, ImageDraw

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); sys.path.insert(0, os.path.join(ROOT, 'tools'))


def county(year, x0, z0, s, w):
    import gen_aerial as A
    S = A.SITES['gatech']; X0, Z0 = S['area'][:2]; n = int(s / .6); I = Image.new('RGB', (n, n))
    for i, j in A.tiles(S):
        f = os.path.join(A.cache_dir('gatech'), f'{year}_{i}_{j}.jpg'); ax, az = X0 + i * 1440, Z0 + j * 1440
        if ax < x0 + s and ax + 1440 > x0 and az < z0 + s and az + 1440 > z0 and os.path.exists(f): I.paste(Image.open(f), (round((ax - x0) / .6), round((az - z0) / .6)))
    return I.resize((w, w), Image.LANCZOS)


def sheets49(x0, z0, s, w):
    F = json.load(open(os.path.join(ROOT, 'tools/data/aerial1949_fit.json'))); C = os.path.join(ROOT, 'tools/.aerial1949-cache'); out = np.zeros((w, w), np.uint8)
    for k, v in F.items():
        f = f'{C}/{k}.png'
        if not os.path.exists(f): continue
        a, b, c, d, e, g = v['A']; m = np.array([[a * 5, b * 5, c], [d * 5, e * 5, g], [0, 0, 1]]); to = np.array([[w / s, 0, -x0 * w / s], [0, w / s, -z0 * w / s], [0, 0, 1]])
        p = cv2.warpAffine(cv2.imread(f, 0), (to @ m)[:2], (w, w), flags=cv2.INTER_AREA); out = np.where(out == 0, p, out)
    return Image.fromarray(out).convert('RGB')


def atlas28(x0, z0, s, w):
    F = json.load(open(os.path.join(ROOT, 'tools/data/atlas1928_fit.json'))); out = np.full((w, w, 3), 235, np.uint8); k = w / s
    for p, v in F.items():
        a, b, c, d = v['box']
        if a > x0 + s or c < x0 or b > z0 + s or d < z0: continue
        q = cv2.warpPerspective(cv2.imread(os.path.join(ROOT, f'tools/.atlas1928-cache/sheet{p}.jpg')), np.array([[k, 0, -x0 * k], [0, k, -z0 * k], [0, 0, 1.]]) @ np.array(v['H']), (w, w), flags=cv2.INTER_AREA)
        X, Z = np.meshgrid(x0 + (np.arange(w) + .5) / k, z0 + (np.arange(w) + .5) / k); m = (X >= a) & (X < c) & (Z >= b) & (Z < d); out[m] = q[m]
    return Image.fromarray(out[:, :, ::-1])


def usgs(year, x0, z0, s, w):
    import aerial_crop as C
    f = next(p for p in C.usgs(x0, z0, x0 + s, z0 + s, 1.0) if f'usgs{year}_' in os.path.basename(p))
    return Image.open(f).convert('RGB').resize((w, w), Image.LANCZOS)


def main():
    a = sys.argv; src, year, x0, z0, s, out = a[2], float(a[3]), float(a[4]), float(a[5]), float(a[6]), a[7]; w = int(a[8]) if len(a) > 8 else 1400
    base = usgs(int(src[4:]), x0, z0, s, w) if src.startswith('usgs') else sheets49(x0, z0, s, w) if src == '1949' else atlas28(x0, z0, s, w) if src == '1928' else county(src, x0, z0, s, w)
    I = base.copy(); D = ImageDraw.Draw(I); k = w / s
    for r in json.load(open(a[1])):
        if r['hidden'] or r['built'] > year or (r['gone'] or 9e9) <= year or not (x0 - 60 < r['cx'] < x0 + s + 60 and z0 - 60 < r['cz'] < z0 + s + 60): continue
        c = (255, 0, 255) if r['from'] == 'schematic' else (255, 230, 0) if r['campus'] else (0, 235, 255)
        P = [((x - x0) * k, (z - z0) * k) for x, z in r['ring']]; D.line(P + P[:1], fill=c, width=1 if r['partOf'] else 2)
        if r['campus'] and not r['partOf'] and r['area'] > 90: D.text(((r['cx'] - x0) * k - 14, (r['cz'] - z0) * k - 5), (r['name'] or r['id'])[:14], fill=(255, 255, 255), stroke_width=2, stroke_fill=(0, 0, 0))
    for v in range(int(x0 // 50 + 1) * 50, int(x0 + s), 50): D.line([((v - x0) * k, 0), ((v - x0) * k, 9)], fill=(255, 80, 80), width=2); D.text(((v - x0) * k + 3, 0), str(v), fill=(255, 80, 80), stroke_width=1, stroke_fill=(0, 0, 0))
    for v in range(int(z0 // 50 + 1) * 50, int(z0 + s), 50): D.line([(0, (v - z0) * k), (9, (v - z0) * k)], fill=(255, 80, 80), width=2); D.text((2, (v - z0) * k + 2), str(v), fill=(255, 80, 80), stroke_width=1, stroke_fill=(0, 0, 0))
    if 'plain' in a: J = Image.new('RGB', (w * 2, w)); J.paste(base, (0, 0)); J.paste(I, (w, 0)); I = J
    I.save(out)


if __name__ == '__main__': main()
