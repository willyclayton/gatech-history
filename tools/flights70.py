#!/usr/bin/env python3
"""The federal flights of 1972, 1978 and 1988 over Fulton County, laid on the model's frame (guidebook 4.46).

"Georgia Aerial Photography Collection" (University of Georgia Libraries, Digital Library of Georgia): United States government photographs, no copyright in the
United States. Frames: 1972 272-013 (20 February 1972, 1:20,000, 0.75 m a scan pixel), 1978 178-164 and 1988 58-GA314 (1:40,000, 1.5 m). The scans are kept in
tools/.gaph-cache (not committed), in quarters as the picture server gives them.

  flights70.py fetch                 the scans, in quarters, 2 s apart
  flights70.py fit [frame ...]       tools/data/flights70_fit.json: { frame: {H, median, blocks, used} }: first a square of a later photograph found on the whole scan
                                     (1988 on the county's of 2000, 1978 on 1988, 1972 on 1978), then blocks of 300 m edge on edge, as tools/mos49.py does
  flights70.py bend [frame ...]      the last step of fit alone: the shifts left over on a grid of 300 m, for the ground is not flat
  flights70.py sheets cat.json out frame [x z ...]   squares of 300 m to read by eye: the photograph bare, and with the outlines numbered (yellow: first seen 1961 to 2000;
                                     cyan: last seen 1950 to 1999); out/index.json says which number is which record
  flights70.py alike cat.json frame out.json   a second opinion without eyes: how alike each outline's ground is, edge on edge (-1 to 1, within 4 m), to a photograph on which the
                                     building surely stands: that of 1949 for the old ones, the county's of 2000 for the others
H takes pixels of the whole scan to metres (x, z). Needs numpy, opencv-python-headless.
"""
import json, os, subprocess, sys, time
import numpy as np, cv2
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); sys.path.insert(0, os.path.join(ROOT, 'tools'))
C = os.path.join(ROOT, 'tools', '.gaph-cache'); FIT = os.path.join(ROOT, 'tools/data/flights70_fit.json')
UA = '3d-spots-history-tool/1.0 (static map research; generic client)'
IIIF = 'https://dlg.usg.edu/images/iiif/2/dlg%2Fgyca%2Fgaphind%2Fgyca_gaphind_fulton-{y}%2Fgyca_gaphind_fulton-{y}-{n:05d}.jp2'
FRAMES = {'1988_58-314': (1988, '58-GA314', '2000'), '1978_178-164': (1978, '13121-178-164', '1988_58-314'), '1972_272-013': (1972, '13121-272-013', '1978_178-164')}
cv2.setNumThreads(2)
X0, Z0, X1, Z1 = -2100, -2300, 2220, 3460                                       # the county's photographs (gen_aerial.py)


def scan(k):
    q = [[cv2.imread(f'{C}/{k}_{i}{j}.jpg', 0) for i in (0, 1)] for j in (0, 1)]
    return np.vstack([np.hstack(r) for r in q])


def county(res, year=2000):
    a = np.zeros((9600, 7200), np.uint8)
    for i in range(3):
        for j in range(4): a[j * 2400:j * 2400 + 2400, i * 2400:i * 2400 + 2400] = cv2.imread(f'{ROOT}/tools/.aerial-cache/{year}_{i}_{j}.jpg', 0)
    return cv2.resize(a, None, fx=.6 / res, fy=.6 / res, interpolation=cv2.INTER_AREA)


def lay(im, F, res, x0=X0, z0=Z0, x1=X1, z1=Z1):
    """the scan on the frame, res metres a pixel. F: H alone, or {H, grid}: the grid bends the flat fit to the ground (the shift left at points 300 m apart)"""
    H, g = (np.array(F['H']), F.get('grid')) if isinstance(F, dict) else (F, None); w, h = round((x1 - x0) / res), round((z1 - z0) / res); s = np.sqrt(abs(np.linalg.det(H[:2, :2] / H[2, 2])))
    if s < res * .7: im = cv2.GaussianBlur(im, (0, 0), .5 * res / s)
    how = cv2.INTER_CUBIC if s > res else cv2.INTER_LINEAR
    if not g: return cv2.warpPerspective(im, np.array([[1 / res, 0, -x0 / res], [0, 1 / res, -z0 / res], [0, 0, 1]]) @ H, (w, h), flags=how)
    X, Z = np.meshgrid(np.float32(x0 + np.arange(w) * res), np.float32(z0 + np.arange(h) * res)); G = np.float32(g); u, v = (X - X0) / 300, (Z - Z0) / 300
    X, Z = (q - cv2.remap(G[..., i], u, v, cv2.INTER_LINEAR, borderMode=cv2.BORDER_REPLICATE) for i, q in enumerate((X, Z)))
    M = np.linalg.inv(H); d = M[2, 0] * X + M[2, 1] * Z + M[2, 2]
    return cv2.remap(im, np.float32((M[0, 0] * X + M[0, 1] * Z + M[0, 2]) / d), np.float32((M[1, 0] * X + M[1, 1] * Z + M[1, 2]) / d), how)


def bend(im, H, ref, res, rng=18):
    """the shift left round each point of a 300 m grid: blocks of 240 m matched edge on edge; the shift most of those within 450 m agree on (to 2.5 m)"""
    L = lay(im, H, res); G, g = grads(ref), grads(L); B, R, st = round(240 / res), round(rng / res), round(100 / res); P, D = [], []
    for y in range(R, L.shape[0] - B - R, st):
        for x in range(R, L.shape[1] - B - R, st):
            if (L[y:y + B, x:x + B] > 0).mean() < .98 or (ref[y:y + B, x:x + B] > 0).mean() < .98: continue
            v = sum(cv2.matchTemplate(G[k][y - R:y + B + R, x - R:x + B + R], g[k][y:y + B, x:x + B], cv2.TM_CCOEFF_NORMED) for k in (0, 1)); p = cv2.minMaxLoc(v)[3]
            if 0 < p[0] < 2 * R and 0 < p[1] < 2 * R: P.append((X0 + (x + B / 2) * res, Z0 + (y + B / 2) * res)); D.append(((p[0] - R) * res, (p[1] - R) * res))
    P, D = np.array(P), np.array(D); nx, nz = int(np.ceil((X1 - X0) / 300)) + 1, int(np.ceil((Z1 - Z0) / 300)) + 1; out = np.full((nz, nx, 2), np.nan)
    for j in range(nz):
        for i in range(nx):
            for rad in (450, 650):
                k = np.hypot(P[:, 0] - X0 - i * 300, P[:, 1] - Z0 - j * 300) < rad; d = D[k]
                if len(d) < 8: continue
                n = (np.linalg.norm(d[:, None] - d[None], axis=2) < 2.5).sum(1)
                if n.max() >= max(6, .25 * len(d)): out[j, i] = d[np.linalg.norm(d - d[n.argmax()], axis=1) < 2.5].mean(0); break
    had = ~np.isnan(out[..., 0]); a, b = np.where(had)                         # (where nothing agrees: the nearest points that do)
    for j, i in zip(*np.where(~had)): w = 1 / ((a - j) ** 2 + (b - i) ** 2) ** 2; out[j, i] = (out[a, b] * w[:, None]).sum(0) / w.sum()
    out = np.dstack([cv2.GaussianBlur(out[..., q], (3, 3), .6) for q in (0, 1)]); print('   bent: %d of %d points agree, shifts up to %.1f m, median %.1f' % (had.sum(), had.size, np.hypot(*out[had].T).max(), np.median(np.hypot(*out[had].T))), flush=True); return np.round(out, 1).tolist()


def grads(a):
    f = cv2.GaussianBlur(a.astype(np.float32), (0, 0), 1.5); gx, gy = cv2.Sobel(f, cv2.CV_32F, 1, 0), cv2.Sobel(f, cv2.CV_32F, 0, 1); m = cv2.magnitude(gx, gy) + 1e-3
    return [np.clip((gx * gx - gy * gy) / m, -60, 60), np.clip(2 * gx * gy / m, -60, 60)]


def first(im, ref, res, px):
    """where a square of the later photograph lies on the whole scan, over small turns and scales: a first fit. px: metres a scan pixel, from the flight's scale"""
    r = 10.0; small = cv2.resize(ref, None, fx=res / r, fy=res / r, interpolation=cv2.INTER_AREA); best = []
    G = grads(small); T = 200                                                   # squares of 2 km
    sq = [(y, x) for y in range(0, small.shape[0] - T + 1, 90) for x in range(0, small.shape[1] - T + 1, 75) if (small[y:y + T, x:x + T] > 0).mean() > .98]
    def at(a, s, sq):
        c, d = np.cos(a), np.sin(a); h, w = im.shape; k = px * s / r; M = np.array([[c * k, -d * k, 0], [d * k, c * k, 0]]); e = M[:, :2] @ [w / 2, h / 2]; W = int(max(w, h) * k * 1.08); M[:, 2] = W / 2 - e
        g = grads(cv2.warpAffine(cv2.GaussianBlur(im, (0, 0), .5 / k), M, (W, W)))
        for y, x in sq:
            v = sum(cv2.matchTemplate(g[i], G[i][y:y + T, x:x + T], cv2.TM_CCOEFF_NORMED) for i in (0, 1)); _, q, _, p = cv2.minMaxLoc(v)
            best.append((q / 2, a, s, y, x, p, M))
    for a in np.radians(np.arange(-4, 4.1, 1)):
        for s in (.94, .97, 1, 1.03, 1.06): at(a, s, sq)
    _, a0, s0, y, x, *_ = max(best, key=lambda b: b[0])
    for a in a0 + np.radians([-.6, -.3, 0, .3, .6]):
        for s in s0 + np.array([-.02, -.01, 0, .01, .02]): at(a, s, [(y, x)])
    q, a, s, y, x, p, M = max(best, key=lambda b: b[0])
    H = np.array([[r, 0, X0 + (x - p[0]) * r], [0, r, Z0 + (y - p[1]) * r], [0, 0, 1]]) @ np.vstack([M, [0, 0, 1]]); print('   first: alike %.2f, turn %.1f, scale %.2f' % (q, np.degrees(a), s), flush=True); return H


def refine(im, H, ref, res):
    G = grads(ref); B = round(300 / res); rep = None
    for rng, tol in ((45, 15), (20, 7), (9, 3.5), (9, 3.5)):
        L = lay(im, H, res); g = grads(L); R = round(rng / res); P, D = [], []
        for y in range(R, L.shape[0] - B - R, B // 3):
            for x in range(R, L.shape[1] - B - R, B // 3):
                if (L[y:y + B, x:x + B] > 0).mean() < .98 or (ref[y:y + B, x:x + B] > 0).mean() < .98: continue
                v = sum(cv2.matchTemplate(G[k][y - R:y + B + R, x - R:x + B + R], g[k][y:y + B, x:x + B], cv2.TM_CCOEFF_NORMED) for k in (0, 1)); p = cv2.minMaxLoc(v)[3]
                c = np.array([X0 + (x + B / 2) * res, Z0 + (y + B / 2) * res]); P.append(c); D.append(c + [(p[0] - R) * res, (p[1] - R) * res])
        P, D = np.float64(P), np.float64(D)
        if len(P) < 12: return H, rep
        K, ok = cv2.findHomography(P, D, cv2.RANSAC, tol, maxIters=10000); ok = ok.ravel() > 0
        e = np.linalg.norm(cv2.perspectiveTransform(P[None], K)[0] - D, axis=1); H = K @ H; H /= H[2, 2]; rep = dict(median=round(float(np.median(e[ok])), 2), blocks=len(P), used=int(ok.sum()))
    return H, rep


WEAK = ('aerial', 'usgs', 'osm', 'atlas28', 'air49', 'air60', 'sanborn', 'map65', 'lidar', 'survey')


def asked(r):
    """a: a building whose first year is only when it was first seen; b: one whose end is only when it was last seen"""
    if r['partOf'] or r['hidden'] or len(r['ring']) < 3: return None
    g = r['gone'] or 9999
    if 1961 < r['built'] <= 2001 and g >= 2000 and r.get('seenHow') in WEAK: return 'a'
    if r['built'] < 1961.5 and 1950 <= g < 2000 and r['from'] in ('atlas28', 'map65', 'sanborn', 'air49', 'map', 'lost', 'traced', 'flights'): return 'b'


def sheets(cat, out, k, only, side=300, pad=12, full=65, ids=None):
    """a square with more than `full` outlines is cut in four, at a larger scale"""
    os.makedirs(out, exist_ok=True); H = json.load(open(FIT))[k]; im = scan(k); D = {}; eq = cv2.createCLAHE(2.5, (6, 6)); idx = {}
    for r in cat:
        w = asked(r) if ids is None or r['id'] in ids else None
        if w: c = np.mean(r['ring'], 0); D.setdefault((int(np.floor(c[0] / side)) * side, int(np.floor(c[1] / side)) * side), []).append((r, w, c))
    def draw(x, z, L, side, s):
        if len(L) > full and side > 100:
            h = side // 2
            for dz in (0, h):
                for dx in (0, h): draw(x + dx, z + dz, [t for t in L if (t[2][0] >= x + h) == (dx > 0) and (t[2][1] >= z + h) == (dz > 0)], h, s * 5 / 3)
            return
        if not L: return
        a = lay(im, H, 1 / s, x - pad, z - pad, x + side + pad, z + side + pad)
        if (a > 0).mean() < .5: return
        a = cv2.cvtColor(eq.apply(a), cv2.COLOR_GRAY2BGR); b = a.copy(); L.sort(key=lambda t: (round(t[2][1] / 25), t[2][0])); idx[f'{x}_{z}_{side}'] = [r['id'] for r, _, _ in L]
        for i, (r, w, _) in enumerate(L):
            p = (np.float64(r['ring']) - [x - pad, z - pad]) * s; cv2.polylines(b, [np.int32(p * 16)], True, (0, 235, 255) if w == 'a' else (255, 200, 0), 1, cv2.LINE_AA, 4)
            q = np.int32([p[:, 0].min(), p[:, 1].min() - 2]); at = (int(max(q[0], 0)), int(max(q[1], 9)))
            cv2.putText(b, str(i), at, 0, .38, (0, 0, 0), 3, cv2.LINE_AA); cv2.putText(b, str(i), at, 0, .38, (120, 255, 120), 1, cv2.LINE_AA)
        cv2.imwrite(f'{out}/{x}_{z}_{side}.jpg', np.hstack([a, np.full((a.shape[0], 6, 3), 255, np.uint8), b]), [cv2.IMWRITE_JPEG_QUALITY, 88])
    for (x, z), L in sorted(D.items()):
        if not only or (x, z) in only: draw(x, z, L, side, 3.0)
    json.dump(idx, open(f'{out}/index.json', 'w')); open(f'{out}/counts.txt', 'w').write(''.join(f'{k}: {len(v)}\n' for k, v in idx.items())); print(len(idx), 'squares', sum(map(len, idx.values())), 'outlines, most', max(map(len, idx.values())))


def sheets49():
    F = json.load(open(f'{ROOT}/tools/data/aerial1949_fit.json')); d = f'{ROOT}/tools/.aerial1949-cache'
    return [(cv2.imread(f'{d}/{n}.png', 0), np.array([[q['A'][0] * 5, q['A'][1] * 5, q['A'][2]], [q['A'][3] * 5, q['A'][4] * 5, q['A'][5]], [0, 0, 1]])) for n, q in F.items() if os.path.exists(f'{d}/{n}.png')]


def alike(cat, k, res=.6, side=300, pad=45):
    F = json.load(open(FIT))[k]; im = scan(k); C = county(res); S = sheets49(); D = {}; out = {}
    for r in cat:
        w = asked(r)
        if w: c = np.mean(r['ring'], 0); D.setdefault((int(c[0] // side) * side, int(c[1] // side) * side), []).append((r, w))
    for (x, z), L in D.items():
        box = (x - pad, z - pad, x + side + pad, z + side + pad); n = round((side + 2 * pad) / res); a = lay(im, F, res, *box); refs = {}
        i, j = round((x - pad - X0) / res), round((z - pad - Z0) / res); c = np.zeros((n, n), np.uint8); p = C[max(j, 0):max(j + n, 0), max(i, 0):max(i + n, 0)]; c[max(-j, 0):max(-j, 0) + p.shape[0], max(-i, 0):max(-i, 0) + p.shape[1]] = p; refs['a'] = c
        if any(w == 'b' for _, w in L):
            b = np.zeros((n, n), np.uint8)
            for s, A in S:
                v = np.linalg.inv(A) @ np.array([[box[0], box[2], box[0], box[2]], [box[1], box[1], box[3], box[3]], [1, 1, 1, 1]])
                if v[0].max() < 0 or v[1].max() < 0 or v[0].min() > s.shape[1] or v[1].min() > s.shape[0]: continue
                q = lay(s, A, res, *box); b = np.where(b > 0, b, q)
            refs['b'] = b
        G = {q: grads(v) for q, v in refs.items()}; g = grads(a)
        for r, w in L:
            P = np.array(r['ring']); m = round(4 / res); u0, v0 = np.int32((P.min(0) - 2.5 - box[:2]) / res); u1, v1 = np.int32((P.max(0) + 2.5 - box[:2]) / res)
            if min(u0, v0) < m or max(u1, v1) > n - m or u1 - u0 < 8 or v1 - v0 < 8 or (a[v0:v1, u0:u1] == 0).mean() > .3 or (refs[w][v0:v1, u0:u1] == 0).mean() > .3: continue
            s = [cv2.matchTemplate(g[q][v0 - m:v1 + m, u0 - m:u1 + m], G[w][q][v0:v1, u0:u1], cv2.TM_CCOEFF_NORMED) for q in (0, 1)]; out[r['id']] = round(float(((s[0] + s[1]) / 2).max()), 3)
    return out


def main():
    if sys.argv[1:] == ['fetch']:
        os.makedirs(C, exist_ok=True)
        for k, (y, label, _) in FRAMES.items():
            man = json.loads(subprocess.run(['curl', '-sS', '--fail', '-A', UA, f'https://dlg.usg.edu/record/gyca_gaphind_fulton-{y}/presentation/manifest.json'], capture_output=True, check=True).stdout)
            n = next(i for i, c in enumerate(man['items'], 1) if c['label']['en'][0] == label)
            for i in (0, 1):
                for j in (0, 1):
                    f = f'{C}/{k}_{i}{j}.jpg'
                    if not os.path.exists(f): subprocess.run(['curl', '-sS', '--fail', '--max-time', '200', '-A', UA, '-o', f, IIIF.format(y=y, n=n) + f'/pct:{i * 50},{j * 50},50,50/full/0/default.jpg'], check=True); time.sleep(2)
        return
    if sys.argv[1:2] == ['alike']: o = alike(json.load(open(sys.argv[2])), sys.argv[3]); json.dump(o, open(sys.argv[4], 'w')); return print(len(o), 'compared')
    if sys.argv[1:2] == ['sheets']:
        v = list(map(int, sys.argv[5:])); return sheets(json.load(open(sys.argv[2])), sys.argv[3], sys.argv[4], set(zip(v[::2], v[1::2])))
    BEND = sys.argv[1:2] == ['bend']                                           # (the flat fit kept, the bending made again)
    if sys.argv[1:2] not in (['fit'], ['bend']): sys.exit(__doc__)
    F = json.load(open(FIT)) if os.path.exists(FIT) else {}; res = 1.5
    for k, (y, _, on) in FRAMES.items():
        if sys.argv[2:] and k not in sys.argv[2:]: continue
        if not os.path.exists(f'{C}/{k}_11.jpg'): print(k, 'not fetched'); continue
        im = scan(k); ref = county(res) if on == '2000' else lay(scan(on), F[on], res)
        print(k, im.shape, flush=True); H = np.array(F[k]['H']) if BEND else first(im, ref, res, .8 if y == 1972 else 1.6)
        H, rep = (H, {q: F[k][q] for q in ('median', 'blocks', 'used')}) if BEND else refine(im, H, ref, res); F[k] = dict(H=[[float('%.10g' % v) for v in r] for r in H], on=on, **(rep or {})); print('  ', rep, 'scan pixel %.2f m' % np.sqrt(abs(np.linalg.det(H[:2, :2]))), flush=True)
        F[k]['grid'] = bend(im, H, ref, res); json.dump(F, open(FIT, 'w'), separators=(',', ':'))


if __name__ == '__main__': main()
