#!/usr/bin/env python3
"""The buildings of the Atlas of Atlanta of 1928 traced from their hatching (guidebook 4.38): tools/data/atlas1928_shapes.json.

  python3 tools/atlas28_trace.py      needs numpy, opencv-python-headless; the sheets in tools/.atlas1928-cache, their fit in tools/data

A building is an outline filled with parallel lines. The white strips between the lines are closed cells some 8 pixels wide; the cells that lie
side by side at one angle, joined over the lines between them, are the building, to the outline's middle. Lettering and streets make no such cells.
"""
import json, os
import numpy as np, cv2
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
MX = .1213                                                                     # metres a pixel


def square_up(q):
    """a traced outline as straight walls: simplified, then every side turned to the building's own two directions"""
    a = cv2.contourArea(q); B = cv2.boxPoints(cv2.minAreaRect(q)).astype(float)
    if a > .87 * abs(cv2.contourArea(B.astype(np.float32))): return B            # (a plain oblong; the opening rounds its corners)
    eps = 5.0 if a < 40000 else 7.0
    P = cv2.approxPolyDP(q, eps, True)[:, 0].astype(float)
    if len(P) < 4: return cv2.boxPoints(cv2.minAreaRect(q)).astype(float)
    d = np.roll(P, -1, 0) - P; L = np.hypot(*d.T); t = np.arctan2(d[:, 1], d[:, 0])
    th = np.angle((L ** 1.5 * np.exp(4j * t)).sum()) / 4
    r = np.angle(np.exp(4j * (t - th))) / 4
    if (L * (np.abs(r) > np.radians(14))).sum() > .16 * L.sum(): return P      # (not a right-angled building: as traced)
    c, s = np.cos(-th), np.sin(-th); R = np.array([[c, -s], [s, c]]); Q = P @ R.T
    d = np.roll(Q, -1, 0) - Q; h = np.abs(d[:, 0]) >= np.abs(d[:, 1]); n = len(Q); runs = []
    st = next((i for i in range(n) if h[i] != h[i - 1]), None)
    if st is None: return cv2.boxPoints(cv2.minAreaRect(q)).astype(float)
    for k in range(n):
        i = (st + k) % n
        l = float(np.hypot(*d[i])); m = (Q[i] + Q[(i + 1) % n]) / 2; v = m[1] if h[i] else m[0]
        if runs and runs[-1][0] == h[i]: runs[-1][1] += v * l; runs[-1][2] += l
        else: runs.append([h[i], v * l, l])
    V = [(a_, v / max(l, 1e-6)) for a_, v, l in runs]; m = len(V)
    if m < 4: return cv2.boxPoints(cv2.minAreaRect(q)).astype(float)
    O = np.array([(V[i - 1][1], V[i][1]) if V[i][0] else (V[i][1], V[i - 1][1]) for i in range(m)])
    a2 = abs(cv2.contourArea(O.astype(np.float32)))
    return O @ R if .93 < a2 / max(a, 1) < 1.07 else P


def trace(p, H, box):
    im = cv2.imread(f'{ROOT}/tools/.atlas1928-cache/sheet{p}.jpg'); v = im.max(2); br = im[..., 2].astype(np.int16) - im[..., 0]
    ink = ((v < 158) & (br < 50)).astype(np.uint8); hh, ww = ink.shape
    heavy = cv2.morphologyEx((v < 120).astype(np.uint8), cv2.MORPH_OPEN, np.ones((5, 5), np.uint8))   # (public buildings have a heavy outline)
    wall = cv2.dilate(ink, np.ones((3, 3), np.uint8))                            # (a pen's skip in an outline is closed)
    n, lab, st, _ = cv2.connectedComponentsWithStats(1 - wall, connectivity=4)
    dt = cv2.distanceTransform(1 - wall, cv2.DIST_L2, 3); R = np.zeros(n, np.float32)
    for y in range(0, hh, 1000): np.maximum.at(R, lab[y:y + 1000].ravel(), dt[y:y + 1000].ravel())
    ok = (R <= 7.5) & (R >= .9) & (st[:, 4] < 60000) & (st[:, 4] > 3); ok[0] = False
    # each long cell's own angle; a pavement's strip runs with the street, never aslant as the hatching does
    AN = np.full(n, np.nan)
    for c in np.nonzero(ok & (st[:, 4] >= 90))[0]:
        yy, xx = np.nonzero(lab[st[c, 1]:st[c, 1] + st[c, 3], st[c, 0]:st[c, 0] + st[c, 2]] == c); e, V = np.linalg.eigh(np.cov(np.stack([xx, yy])))
        if e[1] > 9 * e[0]:
            AN[c] = np.arctan2(V[1, 1], V[0, 1]); l = 3.46 * e[1] ** .5; q = abs(np.degrees(AN[c])) % 90
            if l > 110 and min(q, 90 - q) < 22: ok[c] = False
    cell = ok[lab].astype(np.uint8); lab_ok = np.where(cell, lab, 0)
    j = cv2.morphologyEx(cell, cv2.MORPH_CLOSE, np.ones((9, 9), np.uint8)); j &= cell | wall
    # a cell lost to a skip of the pen leaves a slot along the hatching between two parts: filled
    g = cv2.morphologyEx(j, cv2.MORPH_CLOSE, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (25, 25))) & (1 - j); ng, lg, sg, _ = cv2.connectedComponentsWithStats(g, connectivity=4)
    for i in range(1, ng):
        x, y, w, h, a = sg[i]
        if a < 120: continue
        y0, x0 = max(y - 14, 0), max(x - 14, 0); m = lg[y0:y + h + 14, x0:x + w + 14] == i; yy, xx = np.nonzero(m); e, V = np.linalg.eigh(np.cov(np.stack([xx, yy])))
        cs = np.unique(lab_ok[y0:y + h + 14, x0:x + w + 14]); t = AN[cs[cs > 0]]; t = t[~np.isnan(t)]
        if e[1] < 4 * e[0] or not len(t): continue
        if abs(np.angle(np.exp(2j * t).sum() * np.exp(-2j * np.arctan2(V[1, 1], V[0, 1])))) / 2 < np.radians(9): j[y0:y + h + 14, x0:x + w + 14][m] = 1
    n2, l2, s2, _ = cv2.connectedComponentsWithStats(j, connectivity=4); out = []
    G = np.array(H)
    for i in range(1, n2):
        x, y, w, h, a = s2[i]
        if a < 500 or min(w, h) < 12: continue
        x0, y0, x1, y1 = max(x - 12, 0), max(y - 12, 0), min(x + w + 12, ww), min(y + h + 12, hh)
        m = (l2[y0:y1, x0:x1] == i).astype(np.uint8); cells = np.unique(lab_ok[y0:y1, x0:x1][m > 0]); cells = cells[cells > 0]
        big = cells[st[cells, 4] > 40]
        if len(big) < 3: continue
        # the cells' own angle: long thin cells all one way
        ang = [(AN[c], st[c, 4]) for c in big if not np.isnan(AN[c])]
        if not ang: continue
        z = sum(w_ * np.exp(2j * t) for t, w_ in ang) / sum(w_ for _, w_ in ang)
        if abs(z) < .8: continue
        m = cv2.morphologyEx(m, cv2.MORPH_CLOSE, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (17, 17)))
        m = cv2.dilate(m, np.ones((3, 3), np.uint8), iterations=2)               # to the middle of the outline
        m = cv2.morphologyEx(m, cv2.MORPH_OPEN, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (19, 19)))
        for q in cv2.findContours(m, cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_NONE)[0]:
            if cv2.contourArea(q) * MX * MX < 9: continue
            (_, (u, v_), _) = cv2.minAreaRect(q)
            if min(u, v_) * MX < 3 and max(u, v_) > 4.5 * min(u, v_): continue
            P = square_up(q) + [x0, y0]; F = cv2.perspectiveTransform(P[None].astype(np.float64), G)[0]
            cx, cz = F.mean(0)
            hv = heavy[y0:y1, x0:x1][cv2.dilate(m, np.ones((5, 5), np.uint8)) > cv2.erode(m, np.ones((5, 5), np.uint8))].mean()
            out.append(dict(p=p, ring=F, area=abs(cv2.contourArea(F.astype(np.float32))), heavy=bool(hv > .35)))
    return out


def main():
    F = json.load(open(f'{ROOT}/tools/data/atlas1928_fit.json')); L = []
    for p, v in F.items():
        T = trace(int(p), v['H'], v['box']); a, b, c, d = v['box']
        T = [t for t in T if a - 1 <= t['ring'][:, 0].mean() < c + 1 and b - 1 <= t['ring'][:, 1].mean() < d + 1]
        for t in T: t['edge'] = bool(t['ring'][:, 0].min() < a + 1.2 or t['ring'][:, 0].max() > c - 1.2 or t['ring'][:, 1].min() < b + 1.2 or t['ring'][:, 1].max() > d - 1.2)
        L += T; print('page', p, len(T), 'buildings', sum(t['edge'] for t in T), 'cut by the sheet edge')
    # a building cut by the edge of a sheet: its two halves made one
    E = [i for i, t in enumerate(L) if t['edge']]; up = {i: i for i in E}
    def root(i):
        while up[i] != i: i = up[i]
        return i
    K = 8
    for n, i in enumerate(E):
        for j in E[n + 1:]:
            if L[i]['p'] == L[j]['p']: continue
            A, B = L[i]['ring'], L[j]['ring']; lo = np.minimum(A.min(0), B.min(0)) - 2; hi = np.maximum(A.max(0), B.max(0)) + 2
            if (np.maximum(A.min(0), B.min(0)) > np.minimum(A.max(0), B.max(0)) + 1.6).any(): continue
            w, h = ((hi - lo) * K).astype(int); a = np.zeros((h, w), np.uint8); b = a.copy(); cv2.fillPoly(a, [np.int32((A - lo) * K)], 1); cv2.fillPoly(b, [np.int32((B - lo) * K)], 1)
            if (cv2.dilate(a, np.ones((2 * K + 1,) * 2, np.uint8)) & cv2.dilate(b, np.ones((K + 1,) * 2, np.uint8))).sum() > 2.5 * K * K: up[root(j)] = root(i)
    G = {}
    for i in E: G.setdefault(root(i), []).append(i)
    gone = set()
    for g in G.values():
        if len(g) < 2: continue
        R = [L[i]['ring'] for i in g]; lo = np.min([r.min(0) for r in R], 0) - 3; hi = np.max([r.max(0) for r in R], 0) + 3; w, h = ((hi - lo) * K).astype(int); m = np.zeros((h, w), np.uint8)
        for r in R: cv2.fillPoly(m, [np.int32((r - lo) * K)], 1)
        m = cv2.morphologyEx(m, cv2.MORPH_CLOSE, np.ones((int(2.4 * K),) * 2, np.uint8)); q = max(cv2.findContours(m, cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_NONE)[0], key=cv2.contourArea)
        P = square_up(q) / K + lo; k = max(g, key=lambda i: L[i]['area']); L[k] = dict(L[k], ring=P, area=abs(cv2.contourArea(P.astype(np.float32))), heavy=any(L[i]['heavy'] for i in g), edge=False); gone |= set(g) - {k}
    L = [t for i, t in enumerate(L) if i not in gone]; print(len(gone), 'halves joined;', len(L), 'buildings')
    L.sort(key=lambda t: (t['p'], round(t['ring'][:, 1].mean()), t['ring'][:, 0].mean()))
    json.dump([dict(p=t['p'], ring=[[round(float(x), 1), round(float(z), 1)] for x, z in t['ring']], area=round(t['area']), **({'heavy': 1} if t['heavy'] else {}), **({'edge': 1} if t['edge'] else {})) for t in L], open(f'{ROOT}/tools/data/atlas1928_shapes.json', 'w'), separators=(',', ':'))


if __name__ == '__main__': main()
