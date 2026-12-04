#!/usr/bin/env python3
"""Fetch the county's aerial photographs of one rectangle of the frame, at a chosen resolution,
as registered sheets that tools/sheet_crop.py can lay side by side with the catalogue's outlines.

Fulton County's photographs (2000, 2003, 2005-2008, 2010, 2012, 2015-2022) are the evidence for a
building's or a street's years since 2000 (guidebook 4.7.2). gen_aerial.py keeps the whole area at
0.6 m a pixel; a question about one building wants its lot at 0.15-0.3 m. This asks the server for
the rectangle only, in its own shape in degrees (the server keeps its pixels square in degrees and
squashes a picture asked in another shape: guidebook 10.2, pitfall 37), reads back the extent the
server actually used (`f=json`), and resamples the picture onto the frame's grid (x east, z south,
metres from Tech Tower). The photographs are the county's orthophotos, not registered by control
points here: good to about 2 m.

  python3 -I tools/aerial_crop.py x0 z0 x1 z1 [--res 0.15] [--years 2000,2003,2005] [--usgs]
  python3 tools/sheet_crop.py out.jpg x0 z0 x1 z1 6 --cat /tmp/cat.json --ids \
      tools/.aerial-cache/crops/2000_<box>.png tools/.aerial-cache/crops/2003_<box>.png ...

`--usgs` also writes the four USGS editions of the same box (1954, 1968, 1973, 1983; from
tools/.topo-cache, each moved by its fitted shift as gen_streets.py's SHIFT has it) as
tools/.topo-cache/crops/usgs<year>_<box>.png, so maps and photographs go on one sheet.

Writes tools/.aerial-cache/crops/<year>_<x0>_<z0>_<x1>_<z1>_<res>.png and .json (bounds, m_per_px,
year, source, the request and the extent returned) and prints the PNGs' paths. Cached: a second
run with the same box and resolution fetches nothing. Network: gismaps.fultoncountyga.gov only,
with the generic User-Agent (CLAUDE.md). Needs numpy and Pillow.
"""
import json, math, os, subprocess, sys, time

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
CACHE = os.path.join(ROOT, 'tools', '.aerial-cache', 'crops')
LAT0, LON0 = 33.77263, -84.39477                      # Tech Tower (guidebook 2.2)
MLON, MLAT = 111319.5 * math.cos(math.radians(LAT0)), 110857.0
URL = 'https://gismaps.fultoncountyga.gov/arcgispub/rest/services/Imagery/Pictometry{y}_NAIP/MapServer/export'
UA = '3d-spots-history-tool/1.0 (static map research; generic client)'
YEARS = [2000, 2003, 2005, 2006, 2007, 2008, 2010, 2012, 2015, 2016, 2017, 2018, 2019, 2020, 2021, 2022]


def curl(url, out):
    for attempt in range(4):
        part = f'{out}.{os.getpid()}.part'
        r = subprocess.run(['curl', '-sS', '--fail', '--max-time', '300', '-A', UA, '-o', part, url])
        if r.returncode == 0 and os.path.getsize(part) > 200:
            os.replace(part, out); return True
        if os.path.exists(part): os.remove(part)
        time.sleep(4 * (attempt + 1))
    return False


def crop(y, x0, z0, x1, z1, res):
    import numpy as np
    from PIL import Image
    os.makedirs(CACHE, exist_ok=True)
    key = f'{y}_{x0:g}_{z0:g}_{x1:g}_{z1:g}_{res:g}'
    png, rec = os.path.join(CACHE, key + '.png'), os.path.join(CACHE, key + '.json')
    if os.path.exists(png) and os.path.exists(rec): return png
    # a margin of 10 m all round, so the resampling has picture to the edges
    m = 10
    lon0, lon1 = LON0 + (x0 - m) / MLON, LON0 + (x1 + m) / MLON
    lat1, lat0 = LAT0 - (z0 - m) / MLAT, LAT0 - (z1 + m) / MLAT
    # the picture in the rectangle's own shape in degrees, about `res` metres a pixel
    W = max(16, round((x1 - x0 + 2 * m) / res))
    H = max(16, round(W * (lat1 - lat0) / (lon1 - lon0)))
    if max(W, H) > 4096: sys.exit(f'{W} x {H} px is over the server\'s 4096: a smaller box or a coarser --res')
    q = f'?bbox={lon0},{lat0},{lon1},{lat1}&bboxSR=4326&imageSR=4326&size={W},{H}&format=jpg'
    meta_fn = os.path.join(CACHE, key + '.req.json')
    if not curl(URL.format(y=y) + q + '&f=json', meta_fn): print(y, 'request failed'); return None
    meta = json.load(open(meta_fn))
    if 'href' not in meta: print(y, 'no picture:', json.dumps(meta)[:200]); return None
    raw = os.path.join(CACHE, key + '.raw.jpg')
    if not curl(meta['href'], raw): print(y, 'download failed'); return None
    src = Image.open(raw).convert('RGB')
    e = meta['extent']
    # source pixel (u, v) <- frame point (x, z): lon = LON0 + x / MLON, lat = LAT0 - z / MLAT
    du = src.width / (e['xmax'] - e['xmin']); dv = src.height / (e['ymax'] - e['ymin'])
    ow, oh = round((x1 - x0) / res), round((z1 - z0) / res)
    # output pixel (i, j) has its centre at x = x0 + (i + 0.5) res, z = z0 + (j + 0.5) res;
    # PIL's affine maps output (i, j) to source (u, v): u = a i + b j + c, v = d i + e j + f
    a = res / MLON * du
    c = (LON0 + x0 / MLON - e['xmin']) * du
    e_ = res / MLAT * dv
    f = (e['ymax'] - (LAT0 - z0 / MLAT)) * dv
    out = src.transform((ow, oh), Image.AFFINE, (a, 0, c, 0, e_, f), resample=Image.BICUBIC)
    out.save(png)
    json.dump({'year': y, 'bounds': [x0, z0, x1, z1], 'm_per_px': res, 'size': [ow, oh],
               'source': f'Fulton County aerial photograph of {y} (gismaps.fultoncountyga.gov, Imagery/Pictometry{y}_NAIP), resampled to the frame',
               'request': URL.format(y=y) + q, 'extent': e, 'picture': [src.width, src.height],
               'notes': 'the county\'s orthophoto, not registered by control points here: good to about 2 m'},
              open(rec, 'w'), indent=1)
    os.remove(raw)
    return png


def usgs(x0, z0, x1, z1, res):
    """The four USGS editions over the box, nearest pixel, each moved by its shift (guidebook 4.7.4)"""
    import numpy as np
    from PIL import Image
    sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
    import gen_topo as T
    from pyproj import Transformer
    from gen_streets import SHIFT
    S = T.SITES['gatech']; out = os.path.join(ROOT, 'tools', '.topo-cache', 'crops'); os.makedirs(out, exist_ok=True)
    paths = []
    for year, path, title in S['editions']:
        key = f'usgs{year}_{x0:g}_{z0:g}_{x1:g}_{z1:g}_{res:g}'
        png = os.path.join(out, key + '.png')
        if not os.path.exists(png):
            dx, dz = SHIFT['gatech'][year]
            im, crs, tx, ty, sx, sy = T.geotiff(T.fetch(path, os.path.join(ROOT, 'tools', '.topo-cache')))
            X, Z = np.meshgrid(x0 + (np.arange(round((x1 - x0) / res)) + 0.5) * res + dx, z0 + (np.arange(round((z1 - z0) / res)) + 0.5) * res + dz)
            E, N = Transformer.from_crs('EPSG:4326', crs, always_xy=True).transform(LON0 + X / MLON, LAT0 - Z / MLAT)
            a = np.asarray(im.convert('RGB'))
            ci = np.clip(np.round((E - tx) / sx).astype(int), 0, a.shape[1] - 1)   # (as gen_topo.resample, which the shifts were fitted with)
            ri = np.clip(np.round((ty - N) / sy).astype(int), 0, a.shape[0] - 1)
            Image.fromarray(a[ri, ci]).save(png)
            json.dump({'year': year, 'bounds': [x0, z0, x1, z1], 'm_per_px': res, 'source': f'USGS {title}', 'shift': [dx, dz],
                       'notes': 'the edition moved by its fitted shift (gen_streets.py SHIFT): good to about 5 m'}, open(png[:-4] + '.json', 'w'), indent=1)
        paths.append(png)
    return paths


def main():
    a = sys.argv[1:]
    if len(a) < 4: sys.exit(__doc__)
    res, years = 0.15, [2000, 2003, 2005]
    if '--res' in a: i = a.index('--res'); res = float(a[i + 1]); del a[i:i + 2]
    if '--years' in a:
        i = a.index('--years'); years = [int(v) for v in a[i + 1].split(',')]; del a[i:i + 2]
    want_usgs = '--usgs' in a
    if want_usgs: a.remove('--usgs')
    x0, z0, x1, z1 = map(float, a[:4])
    if want_usgs:
        for p in usgs(x0, z0, x1, z1, max(res, 0.5)): print(os.path.relpath(p, ROOT))
    for y in years:
        if y not in YEARS: print(y, 'not one of the county\'s years', YEARS); continue
        p = crop(y, x0, z0, x1, z1, res)
        if p: print(os.path.relpath(p, ROOT))


if __name__ == '__main__':
    main()
