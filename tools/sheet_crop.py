#!/usr/bin/env python3
"""Cut the same rectangle out of several registered sheets, side by side, with the catalogue's
outlines of each sheet's year, a 10 m grid and the frame's coordinates: the quick look that says
whether the model and a map or photograph agree (guidebook 4.14.1).

  node tools/dump_catalog.mjs gatech --page > /tmp/cat.json
  python3 tools/sheet_crop.py out.jpg x0 z0 x1 z1 px_per_m --cat /tmp/cat.json [--ids] SHEET[:YEAR] ...

SHEET is a rectified PNG made by tools/gen_rectify.py (its .json beside it, or under
evidence/<precinct>/rectified/ when the picture itself is in tools/.evidence-cache/, gives the
bounds); YEAR, if the model's year to compare is not the sheet's own. A record is drawn when
built <= year < gone. Needs only Pillow. (--page: the catalogue as the page builds it, Sanborn houses and
inventory included; --full leaves both out.)
"""
import sys, os, json, re
from PIL import Image, ImageDraw


def bounds_of(png):
    """[x0, z0, x1, z1] of a rectified sheet, from its record"""
    base = png[:-4]
    cands = [base + '.json', re.sub(r'tools/\.evidence-cache/([^/]+)/rectified/', r'evidence/\1/rectified/', base) + '.json']
    for c in cands:
        if os.path.exists(c):
            j = json.load(open(c))
            return j['bounds'], j.get('year')
    sys.exit(f'no record (.json) found for {png}')


def main():
    args = sys.argv[1:]
    if len(args) < 7 or '--cat' not in args:
        sys.exit(__doc__)
    i = args.index('--cat'); cat = json.load(open(args[i + 1])); del args[i:i + 2]
    ids = '--ids' in args      # label with the records' ids (anonymous houses all read "House")
    if ids: args.remove('--ids')
    out, (x0, z0, x1, z1, k), specs = args[0], map(float, args[1:6]), args[6:]
    tiles = []
    for sp in specs:
        png, _, yr = sp.partition(':') if re.search(r':\d{4}(\.\d+)?$', sp) else (sp, '', '')
        (bx0, bz0, bx1, bz1), sheet_year = bounds_of(png)
        yr = float(yr or sheet_year)
        im = Image.open(png).convert('RGB'); m = (bx1 - bx0) / im.width
        c = im.crop((round((x0 - bx0) / m), round((z0 - bz0) / m), round((x1 - bx0) / m), round((z1 - bz0) / m)))
        c = c.resize((round((x1 - x0) * k), round((z1 - z0) * k)), Image.LANCZOS); d = ImageDraw.Draw(c)
        X = lambda x: (x - x0) * k
        Z = lambda z: (z - z0) * k
        g = int(x0 // 10 * 10)
        while g <= x1:
            d.line([X(g), 0, X(g), c.height], fill=(0, 160, 255) if g % 50 == 0 else (90, 120, 150))
            if g % 20 == 0: d.text((X(g) + 2, 2), str(g), fill=(0, 220, 255))
            g += 10
        g = int(z0 // 10 * 10)
        while g <= z1:
            d.line([0, Z(g), c.width, Z(g)], fill=(0, 160, 255) if g % 50 == 0 else (90, 120, 150))
            if g % 20 == 0: d.text((2, Z(g) + 2), str(g), fill=(0, 220, 255))
            g += 10
        for r in cat:
            ring = r.get('ring')
            if not ring or r.get('hidden') or r.get('built') is None: continue
            # (`show`: a building drawn unit by unit until that year, guidebook 4.17)
            if (r.get('show') or r['built']) > yr or (r.get('gone') is not None and r['gone'] <= yr): continue
            if not (x0 - 30 < r['cx'] < x1 + 30 and z0 - 30 < r['cz'] < z1 + 30): continue
            pts = [(X(p[0]), Z(p[1])) for p in ring]
            d.line(pts + [pts[0]], fill=(255, 230, 0), width=1)
            d.text((X(r['cx']) - 20, Z(r['cz']) - 5), r['id'] if ids else (r.get('name') or r['id'])[:16], fill=(255, 120, 0))
        label = f'{os.path.basename(png)[:-4]} (model {yr:g})'
        d.rectangle([0, c.height - 16, 8 + 6 * len(label), c.height], fill=(0, 0, 0)); d.text((4, c.height - 14), label, fill=(255, 255, 255))
        tiles.append(c)
    W = sum(t.width for t in tiles) + 4 * (len(tiles) - 1)
    sheet = Image.new('RGB', (W, tiles[0].height), (255, 0, 255)); x = 0
    for t in tiles:
        sheet.paste(t, (x, 0)); x += t.width + 4
    sheet.save(out, quality=88); print('wrote', out, sheet.size)


if __name__ == '__main__':
    main()
