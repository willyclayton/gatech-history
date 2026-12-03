#!/usr/bin/env python3
"""Measuring a facade on a photograph (guidebook 4.15): the three small helpers the facade
readings in evidence/facades/ were made with. Needs Pillow and numpy.

  python3 tools/photo_measure.py crop SRC x0 y0 x1 y1 SCALE OUT [ac] [lines]
      an enlargement of a rectangle with rulers in the margins that count the SOURCE's pixels
      (ticks every 10, labels every 50); ac: stretch the contrast; lines: faint lines every 50
  python3 tools/photo_measure.py prof SRC h|v a0 a1 b0 b1 [step]
      a brightness profile, to place an edge to the pixel: h along x from a0 to a1 averaged over
      rows b0..b1, v along y from a0 to a1 averaged over columns b0..b1
  python3 tools/photo_measure.py fit "x0,x1,x2,..." "corner,corner,..."
      equally spaced window axes seen in perspective: fits x = (a s + b) / (c s + 1) to the axes
      (s = 0, 1, 2...), prints the residuals and where the extra points (the wall's corners) fall
      in units of the axis spacing; so a wall is "9.17 spacings long" however oblique the view

A bay is then a wall's length on the outline over the count; a window's width a share of its own
neighbouring spacings; sill and head shares of the storey (sill to sill) above a visible floor line.
"""
import sys


def crop(a):
    from PIL import Image, ImageOps, ImageDraw
    src, x0, y0, x1, y1, sc, out = a[:7]; opts = a[7:]
    x0, y0, x1, y1 = map(int, (x0, y0, x1, y1)); sc = float(sc)
    im = Image.open(src).convert('L').crop((x0, y0, x1, y1))
    if 'ac' in opts: im = ImageOps.autocontrast(im, cutoff=1)
    im = im.resize((int(im.width * sc), int(im.height * sc)), Image.LANCZOS).convert('RGB')
    M = 34; W, H = im.size
    can = Image.new('RGB', (W + 2 * M, H + 2 * M), (255, 255, 255)); can.paste(im, (M, M)); d = ImageDraw.Draw(can)
    t = 10 if sc >= 1.5 else 20
    x = (x0 // t + 1) * t
    while x < x1:
        X = M + (x - x0) * sc; big = x % 50 == 0; L = 12 if big else 5
        d.line([(X, M - L), (X, M)], fill=(200, 0, 0)); d.line([(X, M + H), (X, M + H + L)], fill=(200, 0, 0))
        if big:
            d.text((X - 10, 2), str(x), fill=(0, 0, 0)); d.text((X - 10, M + H + L + 2), str(x), fill=(0, 0, 0))
            if 'lines' in opts: d.line([(X, M), (X, M + H)], fill=(255, 90, 90))
        x += t
    y = (y0 // t + 1) * t
    while y < y1:
        Y = M + (y - y0) * sc; big = y % 50 == 0; L = 12 if big else 5
        d.line([(M - L, Y), (M, Y)], fill=(0, 0, 200)); d.line([(M + W, Y), (M + W + L, Y)], fill=(0, 0, 200))
        if big:
            d.text((1, Y - 5), str(y), fill=(0, 0, 0)); d.text((M + W + 13, Y - 5), str(y), fill=(0, 0, 0))
            if 'lines' in opts: d.line([(M, Y), (M + W, Y)], fill=(90, 90, 255))
        y += t
    can.save(out, quality=90); print('wrote', out, can.size)


def prof(a):
    import numpy as np
    from PIL import Image
    src, mode, a0, a1, b0, b1 = a[:6]; a0, a1, b0, b1 = map(int, (a0, a1, b0, b1)); step = int(a[6]) if len(a) > 6 else 1
    im = np.asarray(Image.open(src).convert('L')).astype(float)
    p = im[b0:b1, a0:a1].mean(0) if mode == 'h' else im[a0:a1, b0:b1].mean(1)
    lo, hi = p.min(), p.max()
    for i in range(0, len(p), step):
        v = p[i:i + step].mean(); print(f'{a0 + i:5d} {v:6.1f} ' + '#' * int((v - lo) / (hi - lo + 1e-9) * 50))


def fit(a):
    import numpy as np
    xs = np.array([float(v) for v in a[0].split(',')]); s = np.arange(len(xs), dtype=float)
    A = np.stack([s, np.ones_like(s), -s * xs], 1)          # x (c s + 1) = a s + b
    ca, cb, cc = np.linalg.lstsq(A, xs, rcond=None)[0]
    print('residuals px', np.round(xs - (ca * s + cb) / (cc * s + 1), 1))
    for v in (a[1].split(',') if len(a) > 1 else []):
        x = float(v); print('x', x, '-> s =', round((x - cb) / (ca - cc * x), 2))


if __name__ == '__main__':
    cmd = {'crop': crop, 'prof': prof, 'fit': fit}.get(sys.argv[1] if len(sys.argv) > 1 else '')
    if not cmd: sys.exit(__doc__)
    cmd(sys.argv[2:])
