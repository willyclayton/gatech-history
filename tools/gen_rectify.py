#!/usr/bin/env python3
"""Resample a map, plan or vertical aerial photograph into a site's frame on a fixed grid.

The evidence bank (evidence/README.md) keeps every vertical source of a precinct as one PNG per
source and year, all on the same grid (x east, z south, metres from the site's origin; guidebook
2.2), so that they can be flipped through, traced and compared with the catalogue pixel for pixel.
This tool does the resampling and writes the record that says how far to trust it.

HOW TO RUN (from the repository root; needs only numpy and Pillow):

  python3 tools/gen_rectify.py <spec.json>                       # writes <out>.png and <out>.json
  python3 tools/gen_rectify.py <spec.json> --check /tmp/check.png --outlines rings.json
                                                                  # also the result with outlines and a 50 m grid drawn on it

  e.g. python3 tools/gen_rectify.py evidence/grant-field/rectified/specs/1911-sanborn.spec.json
  (the specs of the pilot are kept in evidence/grant-field/rectified/specs/; their source images are
  in the tools' caches, which refill from the addresses in each sheet's .json: `image_urls`.)

For a new sheet: 1. fetch the source into its own folder under tools/.evidence-cache/<precinct>/;
2. read control points off it (image pixels) against today's outlines or street crossings (frame
metres, or lon/lat); 3. write the spec below and run; 4. LOOK at --check before trusting it; 5. if
the rights do not allow a copy in the repository, set `out` under tools/.evidence-cache/ and
`json_out` under evidence/ (the record is always committed, the picture only when it may be).

`spec.json`:
  { "out": "evidence/grant-field/rectified/1949-gsu-aerial",   # .png and .json are added
    "json_out": "...",            # optional: the .json goes here instead (when the PNG may not be
                                  # redistributed and is written to the cache)
    "bounds": [x0, z0, x1, z1],   # metres in the frame (x0 west, z0 north)
    "m_per_px": 0.25,
    "year": 1949, "source": "...", "url": "...", "rights": "...", "notes": "...",
    "layers": [                   # one per sheet or photograph; the first that covers a pixel wins
      { "image": "path.png",
        "px_offset": [0, 0], "px_scale": 1.0,   # control px -> image px: (px - offset) * scale
        "method": "affine",       # affine (3+ points) | similarity (2+) | projective (4+) | matrix
        "matrix": [[a, b, c], [d, e, f]],       # for "matrix": image px -> world, from another fit
                                  # (a joint adjustment of several sheets, ICP, a projection: the
                                  # control points are then only checked, their residuals reported)
        "margin_px": 0,           # ignore this many pixels along the image's edges
        "clip": [x0, z0, x1, z1], # optional: use the layer only inside this rectangle of the frame
                                  # (to put a mosaic's seams where nothing is cut: a street, a lawn)
        "control_points": [ { "px": [u, v], "world": [x, z], "what": "NE corner of Tech Tower" },
                            { "px": [u, v], "lonlat": [lon, lat], "what": "..." } ] } ] }

Output: `<out>.png` (RGBA; alpha 0 where no layer covers) and `<out>.json`:
  { year, source, url, rights, bounds, m_per_px, size, method, control_points: [{px, world, what,
    residual_m, layer}], residual_m: {median, max}, layers: [{image, method, matrix}], notes }
Pixel (i, j) of the PNG is the square whose centre is x = x0 + (i + 0.5) m_per_px,
z = z0 + (j + 0.5) m_per_px.

Residuals are those of the control points under the fitted transform: with the minimum number of
points (3 affine, 2 similarity, 4 projective) they are zero and prove nothing: add check points
with `"check": true` (not used in the fit, residual reported), or look at `--check`.

`--outlines rings.json` ([{ring: [[x, z], ...], ...}] or [[...ring...]], frame metres) with
`--check out.png` writes the result with the outlines drawn over it: the way to see whether a
sheet sits on buildings that still stand before trusting it (guidebook 4.12, 10.2: a map may not
be to scale everywhere; an orthophoto can be shifted locally).

Method notes (the pilot, Grant Field, December 2026):
  - Maps: control on street crossings that still exist, or wall corners of buildings whose year is
    sourced and before the map. Aerial photographs: wall corners at the GROUND (roofs lean away
    from the photograph's centre: 1 m per 10 m of height at a third of the frame from the centre).
  - An affine fit absorbs paper shrinkage and skew; a projective one a tilted camera, and needs
    points all round the area of interest. Use similarity when there are only two good points.
  - A source finer than the grid is reduced first (area average), so thin lines survive.
  - Sheets of one mosaic (the 1949 survey): fit them TOGETHER, with tie points in their overlaps
    as well as control points, pass each sheet's result as "matrix", and `clip` the layers so the
    seams run where nothing is cut.
  - A county ArcGIS `export` in lon/lat stretches the asked rectangle to the image's shape in
    DEGREES: ask with f=json and use the `extent` it reports as the control points, not the
    rectangle asked for (asking 1,440 m square in 2,400 x 2,400 px returned 1,725 m north-south).
  - Needs numpy and Pillow only.

Site constants: the frame's origin is the site's (`ORIGIN`, Georgia Tech: Tech Tower).
"""
import json
import math
import os
import sys

import numpy as np
from PIL import Image, ImageDraw

Image.MAX_IMAGE_PIXELS = None
ORIGIN = dict(lat0=33.77263, lon0=-84.39477)       # Georgia Tech: Tech Tower (guidebook 2.2)


def to_frame(lon, lat, o=ORIGIN):
    return ((lon - o['lon0']) * 111319.5 * math.cos(math.radians(o['lat0'])), -(lat - o['lat0']) * 110857.0)


def fit_affine(src, dst):
    A = np.hstack([src, np.ones((len(src), 1))])
    M, *_ = np.linalg.lstsq(A, dst, rcond=None)
    return np.vstack([M.T, [0, 0, 1]])


def fit_similarity(src, dst):
    ms, md = src.mean(0), dst.mean(0)
    A, B = src - ms, dst - md
    U, S, Vt = np.linalg.svd(B.T @ A)
    D = np.diag([1, np.sign(np.linalg.det(U @ Vt))])
    R = U @ D @ Vt
    sc = (S * np.diag(D)).sum() / (A ** 2).sum()
    M = np.eye(3); M[:2, :2] = sc * R; M[:2, 2] = md - sc * R @ ms
    return M


def fit_projective(src, dst):
    # normalised DLT
    def norm(p):
        m, s = p.mean(0), p.std() or 1.0
        T = np.array([[1 / s, 0, -m[0] / s], [0, 1 / s, -m[1] / s], [0, 0, 1]])
        return (p - m) / s, T
    s, Ts = norm(src); d, Td = norm(dst)
    rows = []
    for (x, y), (u, v) in zip(s, d):
        rows.append([-x, -y, -1, 0, 0, 0, u * x, u * y, u])
        rows.append([0, 0, 0, -x, -y, -1, v * x, v * y, v])
    _, _, Vt = np.linalg.svd(np.asarray(rows))
    H = Vt[-1].reshape(3, 3)
    H = np.linalg.inv(Td) @ H @ Ts
    return H / H[2, 2]


def apply(M, pts):
    pts = np.asarray(pts, float)
    q = np.hstack([pts, np.ones((len(pts), 1))]) @ np.asarray(M).T
    return q[:, :2] / q[:, 2:3]


FITS = dict(affine=(fit_affine, 3), similarity=(fit_similarity, 2), projective=(fit_projective, 4))


def fit_layer(L):
    """The 3x3 matrix image px -> world of a layer, and its control points with residuals."""
    off, sc = L.get('px_offset', [0, 0]), L.get('px_scale', 1.0)
    cps = []
    for c in L.get('control_points', []):
        w = c['world'] if 'world' in c else to_frame(*c['lonlat'])
        cps.append(dict(px=c['px'], img=[(c['px'][0] - off[0]) * sc, (c['px'][1] - off[1]) * sc],
                        world=[float(w[0]), float(w[1])], what=c.get('what', ''), check=bool(c.get('check'))))
    if L['method'] == 'matrix':
        M = np.vstack([np.asarray(L['matrix'], float)[:2], [0, 0, 1]]) if len(L['matrix']) == 2 else np.asarray(L['matrix'], float)
    else:
        f, need = FITS[L['method']]
        use = [c for c in cps if not c['check']]
        if len(use) < need:
            sys.exit(f"{L['image']}: {L['method']} needs {need} control points, has {len(use)}")
        M = f(np.array([c['img'] for c in use]), np.array([c['world'] for c in use]))
    for c in cps:
        c['residual_m'] = round(float(np.hypot(*(apply(M, [c['img']])[0] - c['world']))), 2)
    return M, cps


def sample(im, u, v):
    """Bilinear samples of an (h, w, c) uint8 array at float pixel coordinates; and where inside."""
    h, w = im.shape[:2]
    ok = (u >= 0) & (v >= 0) & (u <= w - 1) & (v <= h - 1)
    u = np.clip(u, 0, w - 1.001); v = np.clip(v, 0, h - 1.001)
    i, j = u.astype(np.int32), v.astype(np.int32)
    fu, fv = (u - i)[..., None], (v - j)[..., None]
    out = (im[j, i] * (1 - fu) * (1 - fv) + im[j, i + 1] * fu * (1 - fv)
           + im[j + 1, i] * (1 - fu) * fv + im[j + 1, i + 1] * fu * fv)
    return out, ok


def rectify(spec, base='.'):
    x0, z0, x1, z1 = spec['bounds']
    mpp = spec['m_per_px']
    W, H = int(round((x1 - x0) / mpp)), int(round((z1 - z0) / mpp))
    out = np.zeros((H, W, 4), np.uint8)
    gx, gz = np.meshgrid(x0 + (np.arange(W) + 0.5) * mpp, z0 + (np.arange(H) + 0.5) * mpp)
    world = np.stack([gx.ravel(), gz.ravel()], 1)
    cps_all, layers = [], []
    for k, L in enumerate(spec['layers']):
        M, cps = fit_layer(L)
        for c in cps:
            c['layer'] = k
        cps_all += cps
        im = Image.open(os.path.join(base, L['image'])).convert('RGB')
        # the source's metres per pixel; reduce it first when it is much finer than the grid
        s_mpp = math.sqrt(abs(np.linalg.det(M[:2, :2] / M[2, 2])))
        red = max(1, int(mpp / s_mpp / 1.25))
        Mi = M
        if red > 1:
            im = im.reduce(red)
            Mi = M @ np.array([[red, 0, (red - 1) / 2], [0, red, (red - 1) / 2], [0, 0, 1.0]])
        a = np.asarray(im, np.float32)
        uv = apply(np.linalg.inv(Mi), world)
        mg = L.get('margin_px', 0) / red
        val, ok = sample(a, uv[:, 0], uv[:, 1])
        ok &= (uv[:, 0] >= mg) & (uv[:, 1] >= mg) & (uv[:, 0] <= a.shape[1] - 1 - mg) & (uv[:, 1] <= a.shape[0] - 1 - mg)
        ok = ok.reshape(H, W) & (out[..., 3] == 0)
        if L.get('clip'):
            c = L['clip']
            ok &= (gx >= c[0]) & (gx < c[2]) & (gz >= c[1]) & (gz < c[3])
        out[..., :3][ok] = np.clip(val.reshape(H, W, 3)[ok] + 0.5, 0, 255).astype(np.uint8)
        out[..., 3][ok] = 255
        layers.append(dict(image=os.path.basename(L['image']), method=L['method'], **({'clip': L['clip']} if L.get('clip') else {}), **({'sheet': L['sheet']} if L.get('sheet') else {}), **({'px_offset': L['px_offset']} if L.get('px_offset') else {}), source_m_per_px=round(s_mpp, 4),
                           covers=round(float(ok.mean()), 3), matrix=[[float(f'{v:.9g}') for v in row] for row in M]))
    res = [c['residual_m'] for c in cps_all]
    rec = dict(year=spec.get('year'), source=spec.get('source'), url=spec.get('url'), rights=spec.get('rights'),
               bounds=[x0, z0, x1, z1], m_per_px=mpp, size=[W, H],
               method=spec.get('method') or ', '.join(sorted({L['method'] for L in spec['layers']})),
               control_points=[dict(px=c['px'], world=[round(v, 2) for v in c['world']], what=c['what'], residual_m=c['residual_m'],
                                    layer=c['layer'], **({'check': True} if c['check'] else {})) for c in cps_all],
               residual_m=dict(median=round(float(np.median(res)), 2), max=round(float(max(res)), 2)) if res else None,
               layers=layers, notes=spec.get('notes', ''))
    for k in ('image_urls', 'credit', 'year_how', 'png'):
        if k in spec:
            rec[k] = spec[k]
    return out, rec


def check_sheet(rgba, bounds, mpp, rings, fn, grid=50):
    """The rectified picture with outlines (frame metres) and a grid drawn over it."""
    im = Image.fromarray(rgba).convert('RGB')
    d = ImageDraw.Draw(im)
    x0, z0, x1, z1 = bounds
    T = lambda p: ((p[0] - x0) / mpp, (p[1] - z0) / mpp)
    for g in range(int(math.ceil(x0 / grid)) * grid, int(x1) + 1, grid):
        d.line([T((g, z0)), T((g, z1))], fill=(255, 255, 0), width=1); d.text((T((g, z0))[0] + 2, 2), str(g), fill=(255, 255, 0))
    for g in range(int(math.ceil(z0 / grid)) * grid, int(z1) + 1, grid):
        d.line([T((x0, g)), T((x1, g))], fill=(255, 255, 0), width=1); d.text((2, T((x0, g))[1] + 2), str(g), fill=(255, 255, 0))
    for r in rings:
        ring = r['ring'] if isinstance(r, dict) else r
        col = tuple(r.get('color', (255, 40, 40))) if isinstance(r, dict) else (255, 40, 40)
        d.line([T(p) for p in ring] + [T(ring[0])], fill=col, width=2)
    im.save(fn)


def main():
    args = [a for a in sys.argv[1:] if not a.startswith('--')]
    opt = lambda k: sys.argv[sys.argv.index(k) + 1] if k in sys.argv else None
    if not args:
        sys.exit(__doc__)
    spec = json.load(open(args[0]))
    base = spec.get('base', '.')
    rgba, rec = rectify(spec, base)
    out = spec['out']
    os.makedirs(os.path.dirname(out) or '.', exist_ok=True)
    Image.fromarray(rgba).save(out + '.png', optimize=True)
    jf = spec.get('json_out') or out + '.json'
    os.makedirs(os.path.dirname(jf) or '.', exist_ok=True)
    json.dump(rec, open(jf, 'w'), indent=1)
    print(f"{out}.png {rec['size']} residuals {rec['residual_m']} -> {jf}", file=sys.stderr)
    if opt('--check'):
        rings = json.load(open(opt('--outlines'))) if opt('--outlines') else []
        check_sheet(rgba, spec['bounds'], spec['m_per_px'], rings, opt('--check'))


if __name__ == '__main__':
    main()
