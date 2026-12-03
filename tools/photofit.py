#!/usr/bin/env python3
"""Fit a photograph's camera to the model's frame, and use the fit.

An oblique aerial photograph (or a view from a tower) is not a map, but once its camera is known
every pixel is a ray in the model's frame: the photograph can be flattened onto the ground (to
trace outlines in metres), and the model can be rendered through the same camera and laid beside
it (to see what differs). This is the tool for that; numpy and Pillow only.

  photofit.py fit <fit.json> [--free-centre] [--fy]
        solve the camera from the control points and write it back into the file (K, R, C, the
        residual of every point in pixels and in metres on the ground)
  photofit.py rectify <fit.json> <image> <out.png> --bounds X0 Z0 X1 Z1 [--mpp 0.25] [--y 0 | --terrain]
        the photograph resampled onto a horizontal plane in the frame (north up, x east): true to
        scale for what lies in that plane (the field, streets, kerbs), displaced for what stands
        above it (roofs lean away from the camera by height / tan(elevation))
  photofit.py project <fit.json> X Y Z [X Y Z ...]
        frame metres -> pixels
  photofit.py locate <fit.json> U V [--y H]
        a pixel -> frame metres on the horizontal plane at height H (default: the mean ground of
        the control points)
  photofit.py compare <fit.json> <image> <model.png> <out.png>
        photograph | model render (tests/photo_match.js render) | the two blended, with a grid
  photofit.py overlay <fit.json> <image> <rings.json> <out.png> [--crop U0 V0 U1 V1] [--scale 2] [--names]
        the model's buildings of the year (tests/photo_match.js rings) drawn on the photograph through
        the fitted camera: footprints green, the same outlines at their tops yellow, the control
        points with their misses
  photofit.py grid <image> <out.png> [--step 50] [--crop U0 V0 U1 V1] [--scale 2]
        the photograph with a pixel grid, for reading control points off it

The fit file (evidence/<precinct>/fits/<id>.json):
  { "image": "../img/<id>.jpg", "size": [w, h], "year": 1952, "model_year": 1952,
    "points": [ { "px": [u, v], "xz": [x, z], "on": "roof" | "top" | "ground" | <m above ground>, "y": <filled by
                  tests/photo_match.js heights>, "only": "u" (optional: use one coordinate), "skip": true (optional),
                  "what": "Brittain Dining Hall, south end of the ridge" }, ... ] }
"roof" is the lowest roof the model has at the point (an eave), "top" the highest (a ridge, a tower).
At least six points, spread over the picture and NOT all at one height (roof corners and ground
points): with points in one plane the focal length and the camera's height cannot be told apart.
A thing of known shape whose place is not known can help too: give its points a "group" and
"local" metres from its centre, and the group a first guess and a height
("groups": { "field": { "at": [x, z], "y": h } }); the fit solves the camera and the group's
place together (a football field's yard lines fix the focal length far better than roof corners
picked by eye, and the answer says where the field lay that year).
The camera is a pinhole (no lens distortion): centre C, rotation R (world -> camera, x right, y
down, z forward), focal length in pixels, principal point at the picture's centre unless
--free-centre (use it for a picture cropped from a larger print, with eight or more points).
"""
import json, math, sys
import numpy as np


def rodrigues(r):
    th = np.linalg.norm(r)
    if th < 1e-12:
        return np.eye(3)
    k = r / th
    K = np.array([[0, -k[2], k[1]], [k[2], 0, -k[0]], [-k[1], k[0], 0]])
    return np.eye(3) + math.sin(th) * K + (1 - math.cos(th)) * K @ K


def rotvec(R):
    c = max(-1.0, min(1.0, (np.trace(R) - 1) / 2))
    th = math.acos(c)
    if th < 1e-9:
        return np.zeros(3)
    v = np.array([R[2, 1] - R[1, 2], R[0, 2] - R[2, 0], R[1, 0] - R[0, 1]])
    if np.linalg.norm(v) < 1e-9:      # 180 degrees
        w, V = np.linalg.eigh(R)
        return V[:, np.argmax(w)] * th
    return v / np.linalg.norm(v) * th


def look_at(C, T, roll=0.0):
    """world -> camera rotation for a camera at C looking at T; frame: x east, y up, z south."""
    f = T - C
    f = f / np.linalg.norm(f)
    up = np.array([0.0, 1.0, 0.0])
    if abs(f @ up) > 0.999:
        up = np.array([0.0, 0.0, -1.0])       # straight down: north at the top
    r = np.cross(f, up)
    r /= np.linalg.norm(r)
    d = np.cross(f, r)                         # image y, downwards
    R = np.stack([r, d, f])
    c, s = math.cos(roll), math.sin(roll)
    return np.array([[c, -s, 0], [s, c, 0], [0, 0, 1]]) @ R


def project(p, X, size):
    """p = [Cx, Cy, Cz, rx, ry, rz, f, cx, cy, fy/fx]"""
    C, R, f = p[0:3], rodrigues(p[3:6]), p[6]
    cx, cy, asp = p[7], p[8], p[9]
    Xc = (X - C) @ R.T
    z = np.where(np.abs(Xc[:, 2]) < 1e-6, 1e-6, Xc[:, 2])
    return np.stack([f * Xc[:, 0] / z + cx, f * asp * Xc[:, 1] / z + cy], 1), Xc[:, 2]


def lm(p0, X, uv, size, iters=80, lock=None, w=None, groups=None):
    """Levenberg-Marquardt over the ten camera numbers [C, rotation, f, cx, cy, fy/fx] and, after
    them, an (x, z) offset for every group of points (a thing of known shape whose place is not
    known: a football field's lines)."""
    p = p0.copy()
    lam = 1e-3

    def world(q):
        if not groups:
            return X
        Y = X.copy()
        for k, idx in enumerate(groups):
            Y[idx, 0] += q[10 + 2 * k]; Y[idx, 2] += q[11 + 2 * k]
        return Y

    def res(q):
        pr, z = project(q[:10], world(q), size)
        r = (pr - uv).ravel() if w is None else ((pr - uv) * w).ravel()
        r = np.concatenate([r, 50.0 * np.minimum(z, 0)])     # points behind the camera cost
        return r
    r = res(p)
    cost = r @ r
    free = [i for i in range(len(p)) if not lock or i not in lock]
    for _ in range(iters):
        J = np.zeros((len(r), len(free)))
        for k, i in enumerate(free):
            h = 1e-4 * max(1.0, abs(p[i]))
            q = p.copy(); q[i] += h
            J[:, k] = (res(q) - r) / h
        A = J.T @ J
        g = J.T @ r
        ok = False
        for _ in range(12):
            try:
                d = np.linalg.solve(A + lam * np.diag(np.diag(A) + 1e-9), -g)
            except np.linalg.LinAlgError:
                lam *= 10; continue
            q = p.copy(); q[free] += d
            if q[6] <= 10:
                lam *= 10; continue
            rq = res(q)
            cq = rq @ rq
            if cq < cost:
                p, r, cost, lam, ok = q, rq, cq, lam * 0.3, True
                break
            lam *= 10
        if not ok or np.linalg.norm(d) < 1e-9:
            break
    return p, cost


def solve(X, uv, size, free_centre=False, fy=False, w=None, groups=None):
    """Many starts on a dome round the points (an oblique air photograph has no good linear
    start when its points are nearly in one plane), the best refined."""
    ctr = X.mean(0)
    ext = max(np.ptp(X[:, 0]), np.ptp(X[:, 2]), 50.0)
    ng = 2 * len(groups or [])
    lock = {7, 8, 9}
    best = None
    for el in (25, 40, 55, 70, 85):
        for az in range(0, 360, 30):
            for roll in ((0,) if el < 80 else (0, 90, 180, 270)):
                for fk in (0.8, 1.5, 3.0):
                    f = fk * max(size)
                    dist = ext * f / (0.7 * max(size))
                    e, a = math.radians(el), math.radians(az)
                    C = ctr + dist * np.array([math.cos(e) * math.sin(a), math.sin(e), math.cos(e) * math.cos(a)])
                    p0 = np.concatenate([C, rotvec(look_at(C, ctr, math.radians(roll))), [f, size[0] / 2, size[1] / 2, 1.0], np.zeros(ng)])
                    p, cost = lm(p0, X, uv, size, iters=25, lock=lock, w=w, groups=groups)
                    if best is None or cost < best[1]:
                        best = (p, cost)
    p, cost = lm(best[0], X, uv, size, iters=300, lock=lock, w=w, groups=groups)
    if free_centre or fy:
        lock = set() if free_centre and fy else {9} if free_centre else {7, 8}
        p, cost = lm(p, X, uv, size, iters=300, lock=lock, w=w, groups=groups)
    return p, cost


def camera_of(fit):
    c = fit['camera']
    p = np.concatenate([c['C'], rotvec(np.array(c['R'])), [c['fx'], c['cx'], c['cy'], c.get('fy', c['fx']) / c['fx']]])
    return p


def ray_to_plane(p, uv, y):
    C, R, f, cx, cy, asp = p[0:3], rodrigues(p[3:6]), p[6], p[7], p[8], p[9]
    d = np.stack([(uv[:, 0] - cx) / f, (uv[:, 1] - cy) / (f * asp), np.ones(len(uv))], 1) @ R     # camera -> world
    t = (y - C[1]) / d[:, 1]
    return C + d * t[:, None]


def cmd_fit(a):
    path = a[0]
    fit = json.load(open(path))
    pts = [q for q in fit['points'] if not q.get('skip')]
    G = fit.get('groups', {})
    names = sorted({q['group'] for q in pts if q.get('group')})
    for q in pts:
        if q.get('group'):          # a point of a thing whose place is solved: local metres from its centre
            g = G[q['group']]
            q['xz'] = [g['at'][0] + q['local'][0], g['at'][1] + q['local'][1]]; q['y'] = g['y']
    if any('y' not in q for q in pts):
        sys.exit('some points have no height (y): run  node tests/photo_match.js heights ' + path)
    X = np.array([[q['xz'][0], q['y'], q['xz'][1]] for q in pts], float)
    uv = np.array([q['px'] for q in pts], float)
    size = fit['size']
    if len(pts) < 6:
        sys.exit('at least six control points')
    groups = [np.array([i for i, q in enumerate(pts) if q.get('group') == n]) for n in names]
    # "only": "u" or "v" uses one coordinate of a point (a roof corner whose height is not sure still
    # fixes the picture sideways when height moves it up the picture, as from a camera looking west)
    w = np.array([[0.0 if q.get('only') == 'v' else 1.0, 0.0 if q.get('only') == 'u' else 1.0] for q in pts]) * np.array([[q.get('weight', 1.0)] for q in pts])
    full, cost = solve(X, uv, size, '--free-centre' in a, '--fy' in a, w, groups)
    for k, n in enumerate(names):
        d = full[10 + 2 * k:12 + 2 * k]
        X[groups[k], 0] += d[0]; X[groups[k], 2] += d[1]
        G[n]['found'] = [round(float(G[n]['at'][0] + d[0]), 2), round(float(G[n]['at'][1] + d[1]), 2)]
        print(f"group {n}: centre found at x {G[n]['found'][0]}, z {G[n]['found'][1]} (started from {G[n]['at']}, at height {G[n]['y']})")
    full = full[:10]
    pr, _ = project(full, X, size)
    err = np.linalg.norm((pr - uv) * (w > 0), axis=1)
    R = rodrigues(full[3:6])
    C = full[0:3]
    # each point's error on the ground: where its pixel's ray meets its own height
    back = np.array([ray_to_plane(full, uv[i:i + 1], X[i, 1])[0] for i in range(len(X))])
    errm = np.linalg.norm((back - X)[:, [0, 2]], axis=1)
    fwd = R[2]
    fit['camera'] = {
        'C': [round(float(v), 2) for v in C], 'R': [[round(float(v), 6) for v in row] for row in R],
        'fx': round(float(full[6]), 2), 'fy': round(float(full[6] * full[9]), 2), 'cx': round(float(full[7]), 2), 'cy': round(float(full[8]), 2),
        'fov_v_deg': round(math.degrees(2 * math.atan(size[1] / 2 / (full[6] * full[9]))), 2),
        'looking_az_deg': round((math.degrees(math.atan2(fwd[0], -fwd[2])) + 360) % 360, 1),      # 0 = north, 90 = east
        'looking_down_deg': round(math.degrees(math.asin(-fwd[1])), 1),
        'residual_px': {'median': round(float(np.median(err)), 2), 'max': round(float(err.max()), 2)},
        'residual_m': {'median': round(float(np.median(errm)), 2), 'max': round(float(errm.max()), 2)},
        'points_used': len(pts), 'free_centre': '--free-centre' in a,
    }
    for q, e, m, d in zip(pts, err, errm, pr - uv):
        q['err_px'] = round(float(e), 1); q['err_m'] = round(float(m), 1); q['miss_px'] = [round(float(d[0]), 1), round(float(d[1]), 1)]
    json.dump(fit, open(path, 'w'), indent=1)
    c = fit['camera']
    print(f"camera at x {C[0]:.0f}, z {C[2]:.0f}, {C[1]:.0f} m up; looking toward {c['looking_az_deg']} deg, {c['looking_down_deg']} deg down; "
          f"focal {c['fx']:.0f} px (field of view {c['fov_v_deg']} deg)")
    print(f"residual: median {c['residual_px']['median']} px = {c['residual_m']['median']} m, max {c['residual_px']['max']} px = {c['residual_m']['max']} m")
    for q in sorted(pts, key=lambda q: -q['err_px'])[:8]:
        print(f"  {q['err_px']:6.1f} px {q['err_m']:5.1f} m  {q['miss_px']}  {q.get('what', '')}")


def opt(a, name, n=1, default=None):
    if name not in a:
        return default
    i = a.index(name)
    v = a[i + 1:i + 1 + n]
    del a[i:i + 1 + n]
    return v[0] if n == 1 else v


def cmd_rectify(a):
    from PIL import Image
    b = [float(v) for v in opt(a, '--bounds', 4)]
    mpp = float(opt(a, '--mpp', 1, 0.25))
    y = opt(a, '--y', 1, None)
    fit = json.load(open(a[0]))
    p = camera_of(fit)
    im = Image.open(a[1]).convert('RGB')
    k = im.size[0] / fit['size'][0]
    src = np.asarray(im, float)
    if y is None:
        y = float(np.mean([q.get('ground', q['y']) for q in fit['points']]))
    y = float(y)
    W, H = int(round((b[2] - b[0]) / mpp)), int(round((b[3] - b[1]) / mpp))
    xs = b[0] + (np.arange(W) + 0.5) * mpp
    zs = b[1] + (np.arange(H) + 0.5) * mpp
    X = np.stack([np.repeat(xs[None], H, 0).ravel(), np.full(W * H, y), np.repeat(zs[:, None], W, 1).ravel()], 1)
    uv, zc = project(p, X, fit['size'])
    u, v = uv[:, 0] * k - 0.5, uv[:, 1] * k - 0.5
    ok = (zc > 0) & (u >= 0) & (v >= 0) & (u < im.size[0] - 1) & (v < im.size[1] - 1)
    u0, v0 = np.clip(np.floor(u).astype(int), 0, im.size[0] - 2), np.clip(np.floor(v).astype(int), 0, im.size[1] - 2)
    fu, fv = (u - u0)[:, None], (v - v0)[:, None]
    out = src[v0, u0] * (1 - fu) * (1 - fv) + src[v0, u0 + 1] * fu * (1 - fv) + src[v0 + 1, u0] * (1 - fu) * fv + src[v0 + 1, u0 + 1] * fu * fv
    out[~ok] = 0
    Image.fromarray(out.reshape(H, W, 3).astype(np.uint8)).save(a[2])
    meta = {'of': a[1], 'fit': a[0], 'bounds': b, 'm_per_px': mpp, 'plane_y': round(y, 2), 'year': fit.get('year'),
            'note': 'true to scale in the plane; anything above it leans away from the camera', 'residual_m': fit['camera']['residual_m']}
    json.dump(meta, open(a[2].rsplit('.', 1)[0] + '.json', 'w'), indent=1)
    print('wrote', a[2], W, H, 'plane y', round(y, 2))


def cmd_project(a):
    fit = json.load(open(a[0]))
    v = [float(t) for t in a[1:]]
    X = np.array(v).reshape(-1, 3)
    uv, _ = project(camera_of(fit), X, fit['size'])
    for q, r in zip(X, uv):
        print(f'{q[0]:.1f} {q[1]:.1f} {q[2]:.1f} -> {r[0]:.1f} {r[1]:.1f}')


def cmd_locate(a):
    y = opt(a, '--y', 1, None)
    fit = json.load(open(a[0]))
    if y is None:
        y = float(np.mean([q.get('ground', q['y']) for q in fit['points']]))
    uv = np.array([float(t) for t in a[1:]]).reshape(-1, 2)
    P = ray_to_plane(camera_of(fit), uv, float(y))
    for q, r in zip(uv, P):
        print(f'{q[0]:.0f} {q[1]:.0f} -> x {r[0]:.1f}  z {r[2]:.1f}  (plane y {float(y):.1f})')


def cmd_compare(a):
    from PIL import Image, ImageDraw
    fit = json.load(open(a[0]))
    ph = Image.open(a[1]).convert('RGB')
    md = Image.open(a[2]).convert('RGB')
    w = 1100
    h = round(w * ph.size[1] / ph.size[0])
    ph, md = ph.resize((w, h)), md.resize((w, h))
    gray = Image.merge('RGB', [ph.convert('L')] * 3)
    blend = Image.blend(gray, md, 0.5)
    sheet = Image.new('RGB', (w * 3 + 20, h + 26), (20, 22, 26))
    d = ImageDraw.Draw(sheet)
    for i, (im, name) in enumerate([(ph, f"photograph ({fit.get('year', '')})"), (md, f"model ({fit.get('model_year', fit.get('year', ''))})"), (blend, 'both')]):
        sheet.paste(im, (i * (w + 10), 26))
        d.text((i * (w + 10) + 6, 6), name, fill=(230, 230, 230))
    sheet.save(a[3])
    print('wrote', a[3])


def cmd_overlay(a):
    """the model's buildings of the year drawn on the photograph: footprints on the ground (green)
    and the same outlines at their tops (yellow; a pitched roof's eaves lie lower), names beside"""
    from PIL import Image, ImageDraw
    crop = opt(a, '--crop', 4, None)
    sc = float(opt(a, '--scale', 1, 1))
    fit = json.load(open(a[0]))
    p = camera_of(fit)
    im = Image.open(a[1]).convert('RGB')
    k = im.size[0] / fit['size'][0]
    u0, v0, u1, v1 = [float(t) * k for t in crop] if crop else (0, 0, im.size[0], im.size[1])
    im = im.crop((int(u0), int(v0), int(u1), int(v1)))
    im = im.resize((round(im.size[0] * sc), round(im.size[1] * sc)), Image.LANCZOS)
    d = ImageDraw.Draw(im)
    T = lambda uv: [((q[0] * k - u0) * sc, (q[1] * k - v0) * sc) for q in uv]
    for r in json.load(open(a[2]))['records']:
        ring = np.array(r['ring'] + r['ring'][:1], float)
        for y, col in ((r['base'], (60, 255, 90)), (r['base'] + r['h'], (255, 230, 0))):
            X = np.stack([ring[:, 0], np.full(len(ring), y), ring[:, 1]], 1)
            uv, z = project(p, X, fit['size'])
            if (z <= 0).any():
                continue
            d.line(T(uv), fill=col, width=1)
        if r['name'] and '--names' in a:
            c = np.array([[ring[:, 0].mean(), r['base'] + r['h'], ring[:, 1].mean()]])
            uv, _ = project(p, c, fit['size'])
            d.text(T(uv)[0], r['name'][:18], fill=(255, 120, 120))
    for q in fit.get('points', []):
        (x, y), = T([q['px']])
        col = (255, 0, 255) if not q.get('skip') else (140, 140, 140)
        d.ellipse([x - 4, y - 4, x + 4, y + 4], outline=col)
        if 'y' in q:
            uv, _ = project(p, np.array([[q['xz'][0], q['y'], q['xz'][1]]], float), fit['size'])
            (mx, my), = T(uv)
            d.line([(x, y), (mx, my)], fill=(255, 0, 255), width=1)
    im.save(a[3])
    print('wrote', a[3], im.size)


def cmd_grid(a):
    from PIL import Image, ImageDraw
    step = int(opt(a, '--step', 1, 50))
    crop = opt(a, '--crop', 4, None)
    sc = float(opt(a, '--scale', 1, 1))
    im = Image.open(a[0]).convert('RGB')
    u0, v0, u1, v1 = [int(float(t)) for t in crop] if crop else (0, 0, im.size[0], im.size[1])
    im = im.crop((u0, v0, u1, v1)).resize((round((u1 - u0) * sc), round((v1 - v0) * sc)), Image.LANCZOS)
    d = ImageDraw.Draw(im)
    for u in range((u0 // step + 1) * step, u1, step):
        x = (u - u0) * sc
        d.line([(x, 0), (x, im.size[1])], fill=(255, 255, 0) if u % (step * 2) == 0 else (0, 255, 255), width=1)
        d.text((x + 2, 2), str(u), fill=(255, 255, 0))
    for v in range((v0 // step + 1) * step, v1, step):
        y = (v - v0) * sc
        d.line([(0, y), (im.size[0], y)], fill=(255, 255, 0) if v % (step * 2) == 0 else (0, 255, 255), width=1)
        d.text((2, y + 2), str(v), fill=(255, 255, 0))
    im.save(a[1])
    print('wrote', a[1], im.size)


if __name__ == '__main__':
    cmds = {'overlay': cmd_overlay, 'fit': cmd_fit, 'rectify': cmd_rectify, 'project': cmd_project, 'locate': cmd_locate, 'compare': cmd_compare, 'grid': cmd_grid}
    if len(sys.argv) < 3 or sys.argv[1] not in cmds:
        sys.exit(__doc__)
    cmds[sys.argv[1]](sys.argv[2:])
