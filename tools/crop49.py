#!/usr/bin/env python3
"""A close look at a registered photograph or map: one rectangle of the frame resampled from the
source prints themselves (not from the cached mosaic), enlarged, with a 1 m grid and the frame's
coordinates on every side, and outlines drawn on only when asked (guidebook 4.14.3).

The 1949 prints are about 0.1 m a pixel; the mosaic in tools/.evidence-cache is kept at 0.25, which
blurs eaves and the edges of shadows. This resamples the rectangle at 0.1 m from the spec's own
layers and matrices (tools/gen_rectify.py), so it reads as finely as the prints allow.

  python3 -I tools/crop49.py SPEC x0 z0 x1 z1 out.png [px_per_m] [--rings rings.json id,id]
                                                     [--save sheet.png]

  SPEC      a gen_rectify spec, e.g. evidence/grant-field/rectified/specs/1949-gsu-aerial.spec.json
            (east of the stadium and north of Third Street too) or evidence/hill/rectified/specs/...
  px_per_m  enlargement of the output (default 30); the grid is labelled every 2 m
  --rings   a JSON object {id: [[x, z], ...]} (or a catalogue dump: a list of records with id and
            ring); only the ids listed are drawn, in red. Look first without them.
  --save    also write the 0.1 m resampling and its .json (bounds), for later crops or profiles

Run it with python3 -I (the cached images are downloads). Needs numpy and Pillow.
"""
import sys, os, json, math
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import gen_rectify as G
from PIL import Image, ImageOps, ImageDraw, ImageFont

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))


def main():
    args = [a for a in sys.argv[1:] if not a.startswith('--')]
    opt = lambda k: sys.argv[sys.argv.index(k) + 1] if k in sys.argv else None
    skip = {opt('--rings'), opt('--save'), (sys.argv[sys.argv.index('--rings') + 2] if '--rings' in sys.argv else None)}
    args = [a for a in args if a not in skip]
    if len(args) < 6:
        sys.exit(__doc__)
    spec_f, (x0, z0, x1, z1), out = args[0], map(float, args[1:5]), args[5]
    k = float(args[6]) if len(args) > 6 else 30.0
    spec = json.load(open(spec_f))
    mpp = 0.1
    spec['bounds'] = [x0, z0, x1, z1]
    spec['m_per_px'] = mpp
    rgba, rec = G.rectify(spec, base=spec.get('base', ROOT))
    sheet = Image.fromarray(rgba).convert('RGB')
    if opt('--save'):
        sheet.save(opt('--save'))
        json.dump({'bounds': [x0, z0, x1, z1], 'm_per_px': mpp, 'year': spec.get('year'), 'spec': spec_f},
                  open(opt('--save')[:-4] + '.json', 'w'))
    rings = {}
    if opt('--rings'):
        R = json.load(open(opt('--rings')))
        ids = sys.argv[sys.argv.index('--rings') + 2].split(',')
        if isinstance(R, list):
            R = {r['id']: r.get('ring') for r in R if r.get('ring')}
        rings = {i: R[i] for i in ids if i in R}
    c = ImageOps.autocontrast(sheet.convert('L'), cutoff=0.5)
    c = c.resize((int(round((x1 - x0) * k)), int(round((z1 - z0) * k))), Image.BICUBIC).convert('RGB')
    m = 46
    W, H = c.size
    cv = Image.new('RGB', (W + 2 * m, H + 2 * m), (16, 16, 16))
    cv.paste(c, (m, m))
    d = ImageDraw.Draw(cv, 'RGBA')
    try:
        f = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf', 13)
    except OSError:
        f = ImageFont.load_default()
    P = lambda x, z: (m + (x - x0) * k, m + (z - z0) * k)
    cyan = (0, 230, 230)
    for x in range(math.ceil(x0), math.floor(x1) + 1):
        X, even = P(x, 0)[0], x % 2 == 0
        d.line([(X, m), (X, m + H)], fill=cyan + ((70,) if even else (35,)), width=1)
        d.line([(X, m - (10 if even else 5)), (X, m)], fill=cyan)
        d.line([(X, m + H), (X, m + H + (10 if even else 5))], fill=cyan)
        if even:
            d.text((X - 12, 2), str(x), fill=cyan, font=f)
            d.text((X - 12, m + H + 14), str(x), fill=cyan, font=f)
    for z in range(math.ceil(z0), math.floor(z1) + 1):
        Y, even = P(0, z)[1], z % 2 == 0
        d.line([(m, Y), (m + W, Y)], fill=cyan + ((70,) if even else (35,)), width=1)
        d.line([(m - (10 if even else 5), Y), (m, Y)], fill=cyan)
        d.line([(m + W, Y), (m + W + (10 if even else 5), Y)], fill=cyan)
        if even:
            d.text((0, Y - 7), str(z), fill=cyan, font=f)
            d.text((m + W + 10, Y - 7), str(z), fill=cyan, font=f)
    for rid, ring in rings.items():
        Q = [P(x, z) for x, z in ring]
        d.line(Q + [Q[0]], fill=(255, 60, 60), width=2)
        d.text((Q[0][0] + 3, Q[0][1] + 3), rid, fill=(255, 90, 90), font=f)
    cv.save(out)
    print(out, cv.size, 'layers', [L['image'] for L in rec['layers'] if L.get('covers')], file=sys.stderr)


if __name__ == '__main__':
    main()
