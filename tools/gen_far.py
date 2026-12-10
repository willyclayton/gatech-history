#!/usr/bin/env python3
"""The land round the map, for the horizon (gatech/data/far.png): the ground's height on a
coarse grid over 28 km, from the same source as the map's own terrain (AWS Open Data "Terrain
Tiles", Terrarium encoding, derived from SRTM), at zoom 11 (about 64 m a pixel here).

The page draws it as a ring from the edge of the map's ground out to where the haze hides it
(ground.js: Terrain.landAt, ringGeometry). Nothing stands on it: it is the lie of the land, so
that a low view at the map's edge ends in the real ridges and valleys, not in a slope falling away.
The radar saw tree tops and roofs as ground; at 110 m a sample that does not matter, and the
samples are a mean over their own square.

Output (8-bit RGB PNG, RES x RES): v = round((elevation_asl_m + OFF) * SCALE), R = v >> 8, G = v & 255.
World frame as gen_terrain.py's: x east, z south, metres from Tech Tower.

Usage:  python3 -I tools/gen_far.py [cache_dir]
Host: s3.amazonaws.com (elevation-tiles-prod), as gen_terrain.py.
"""
import math, os, sys, urllib.request
import numpy as np
from PIL import Image

Z = 11
LAT0, LON0 = 33.77263, -84.39477           # Tech Tower
CX, CZ, SIZE, RES = -150.0, 250.0, 28160.0, 256
OFF, SCALE = -100.0, 150.0                   # 100..536 m above sea level, 7 mm steps
M_LAT = 110857.0
UA = "3d-spots-history-tool/1.0 (static map research; generic client)"


def tile_xy(lat, lon):
    n = 2 ** Z
    latr = np.radians(lat)
    return (lon + 180) / 360 * n, (1 - np.log(np.tan(latr) + 1 / np.cos(latr)) / math.pi) / 2 * n


def main():
    here = os.path.dirname(os.path.abspath(__file__))
    cache = sys.argv[1] if len(sys.argv) > 1 else os.path.join(here, ".dem-cache", "far")
    os.makedirs(cache, exist_ok=True)
    m_lon = 111319.5 * math.cos(math.radians(LAT0))
    # every output sample is the mean of SUB x SUB points in its square
    SUB = 3
    step = SIZE / RES / SUB
    xs = CX - SIZE / 2 + step * (np.arange(RES * SUB) + 0.5)
    zs = CZ - SIZE / 2 + step * (np.arange(RES * SUB) + 0.5)
    X, Zg = np.meshgrid(xs, zs)
    tx, ty = tile_xy(LAT0 - Zg / M_LAT, LON0 + X / m_lon)
    TX = range(int(tx.min()), int(tx.max()) + 1); TY = range(int(ty.min()), int(ty.max()) + 1)
    mosaic = np.zeros((256 * len(TY), 256 * len(TX)))
    for i, y in enumerate(TY):
        for j, x in enumerate(TX):
            p = os.path.join(cache, f"t_{Z}_{x}_{y}.png")
            if not os.path.exists(p):
                req = urllib.request.Request(f"https://s3.amazonaws.com/elevation-tiles-prod/terrarium/{Z}/{x}/{y}.png", headers={"User-Agent": UA})
                with urllib.request.urlopen(req, timeout=60) as r, open(p, "wb") as f:
                    f.write(r.read())
            a = np.asarray(Image.open(p).convert("RGB")).astype(np.float64)
            mosaic[i * 256:(i + 1) * 256, j * 256:(j + 1) * 256] = a[..., 0] * 256 + a[..., 1] + a[..., 2] / 256 - 32768
    px = np.clip((tx - TX[0]) * 256 - 0.5, 0, mosaic.shape[1] - 1.001); py = np.clip((ty - TY[0]) * 256 - 0.5, 0, mosaic.shape[0] - 1.001)
    x0 = np.floor(px).astype(int); y0 = np.floor(py).astype(int); fx = px - x0; fy = py - y0
    h = (mosaic[y0, x0] * (1 - fx) + mosaic[y0, x0 + 1] * fx) * (1 - fy) + (mosaic[y0 + 1, x0] * (1 - fx) + mosaic[y0 + 1, x0 + 1] * fx) * fy
    h = h.reshape(RES, SUB, RES, SUB).mean(axis=(1, 3))
    v = np.clip(np.round((h + OFF) * SCALE), 0, 65535).astype(np.uint32)
    out = np.zeros((RES, RES, 3), np.uint8)
    out[..., 0] = v >> 8; out[..., 1] = v & 255
    dst = os.path.join(here, "..", "gatech", "data", "far.png")
    Image.fromarray(out).save(dst, optimize=True)
    print(f"{len(TX) * len(TY)} tiles; {RES}x{RES} over {SIZE / 1000:.1f} km; {h.min():.0f} to {h.max():.0f} m above sea level; "
          f"at the middle {h[RES // 2, RES // 2]:.0f} m; {os.path.getsize(dst) / 1024:.0f} KB")


if __name__ == "__main__":
    main()
