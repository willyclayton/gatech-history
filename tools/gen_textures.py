#!/usr/bin/env python3
"""Procedurally generate the tileable PBR textures of the Georgia Tech model.

Everything here is synthesised from noise (numpy only), so the textures are
original and carry no third-party licence.  All outputs tile seamlessly.

    python3 tools/gen_textures.py              # writes gatech/textures/*

(brick, cobble, grass, soil and asphalt were first made for the old Colosseum
spot; the files in gatech/textures/ came from there, the old brick as oldbrick_*.
The generator is seeded, but a rerun need not match those files byte for byte.)
"""
import os
import sys
import numpy as np
from PIL import Image

ROOT = os.path.join(os.path.dirname(__file__), "..")
OUT = os.path.join(ROOT, "gatech", "textures")
RNG = np.random.default_rng(20251126)


# ----------------------------------------------------------------- noise ---
def spectral(n, beta=2.0, lo=1.0, hi=None, seed=None, aniso=(1.0, 1.0)):
    """Tileable fractal noise via inverse FFT, normalised to [0,1]."""
    rng = np.random.default_rng(seed) if seed is not None else RNG
    hi = hi or n / 2
    fx = np.fft.fftfreq(n) * n
    fy = np.fft.fftfreq(n) * n
    FX, FY = np.meshgrid(fx, fy)
    f = np.sqrt((FX * aniso[0]) ** 2 + (FY * aniso[1]) ** 2)
    amp = np.where((f >= lo) & (f <= hi), 1.0 / np.maximum(f, 1e-6) ** (beta / 2), 0)
    phase = rng.uniform(0, 2 * np.pi, (n, n))
    spec = amp * np.exp(1j * phase)
    img = np.real(np.fft.ifft2(spec))
    img -= img.min(); img /= img.max() + 1e-12
    return img


def worley(n, cells, seed=None, jitter=1.0):
    """Tileable Worley noise.  Returns F1, F2 (in cell units) and cell id."""
    rng = np.random.default_rng(seed) if seed is not None else RNG
    pts = rng.uniform(0.5 - jitter / 2, 0.5 + jitter / 2, (cells, cells, 2))
    ids = rng.uniform(0, 1, (cells, cells))
    ys, xs = np.mgrid[0:n, 0:n].astype(np.float64)
    u = xs / n * cells; v = ys / n * cells
    cx = np.floor(u).astype(int); cy = np.floor(v).astype(int)
    f1 = np.full((n, n), 9.0); f2 = np.full((n, n), 9.0); idv = np.zeros((n, n))
    for dy in (-1, 0, 1):
        for dx in (-1, 0, 1):
            gx = cx + dx; gy = cy + dy
            px = pts[gy % cells, gx % cells, 0] + gx
            py = pts[gy % cells, gx % cells, 1] + gy
            d = np.sqrt((px - u) ** 2 + (py - v) ** 2)
            cid = ids[gy % cells, gx % cells]
            closer = d < f1
            f2 = np.where(closer, f1, np.minimum(f2, d))
            idv = np.where(closer, cid, idv)
            f1 = np.where(closer, d, f1)
    return f1, f2, idv


def normal_from_height(h, strength):
    """Tileable normal map (OpenGL convention, +Y up) from a height field."""
    dx = (np.roll(h, -1, 1) - np.roll(h, 1, 1)) * 0.5
    dy = (np.roll(h, -1, 0) - np.roll(h, 1, 0)) * 0.5
    nx = -dx * strength; ny = dy * strength; nz = np.ones_like(h)
    l = np.sqrt(nx * nx + ny * ny + nz * nz)
    rgb = np.stack([nx / l, ny / l, nz / l], -1) * 0.5 + 0.5
    return (np.clip(rgb, 0, 1) * 255).astype(np.uint8)


def blur(img, r):
    """Cheap tileable box blur (3 passes ~ gaussian)."""
    out = img
    for _ in range(3):
        acc = np.zeros_like(out)
        for k in range(-r, r + 1):
            acc += np.roll(out, k, 0)
        out = acc / (2 * r + 1)
        acc = np.zeros_like(out)
        for k in range(-r, r + 1):
            acc += np.roll(out, k, 1)
        out = acc / (2 * r + 1)
    return out


def save_rgb(name, rgb, q=90):
    os.makedirs(OUT, exist_ok=True)
    arr = np.clip(rgb, 0, 255).astype(np.uint8)
    Image.fromarray(arr).save(os.path.join(OUT, name), quality=q, optimize=True)
    print("wrote", name)


def col(hexs):
    h = hexs.lstrip("#")
    return np.array([int(h[i:i + 2], 16) for i in (0, 2, 4)], np.float64)


def lerp(a, b, t):
    t = t[..., None] if np.ndim(t) == 2 else t
    return a * (1 - t) + b * t


# ------------------------------------------------------------- textures ---
def asphalt(n=512):
    base = spectral(n, 1.5, 4, 200, seed=61)
    f1, f2, cid = worley(n, 160, seed=62)
    agg = np.clip(1 - f1 / 0.3, 0, 1) * (cid > 0.6)
    alb = lerp(col("#4a4643"), col("#5d5853"), base)
    alb = lerp(alb, col("#8a847c"), agg * 0.6)
    save_rgb("asphalt_albedo.jpg", alb)


def brick(n=1024):
    """Roman brick facing (opus testaceum).  Tile = 1.2 m: 24 courses of long,
    thin bricks (3.5 cm) in thick mortar beds (1.5 cm), weathered."""
    rng = np.random.default_rng(111)
    ys, xs = np.mgrid[0:n, 0:n].astype(np.float64)
    courses, per = 24, 4
    cy = ys / n * courses
    row = np.floor(cy).astype(int)
    fy = cy - row
    mortar_y = fy > 0.7                                     # bed joints
    lengths = rng.uniform(0.7, 1.3, (courses, per))
    starts = np.cumsum(lengths, 1)
    starts = starts / starts[:, -1:]                        # tileable: each row sums to 1
    offs = rng.uniform(0, 1, courses)
    fx = (xs / n + offs[row]) % 1.0
    idx = np.zeros_like(fx, dtype=int)
    for j in range(per - 1):
        idx += (fx > starts[row, j]).astype(int)
    prev = np.where(idx > 0, starts[row, np.maximum(idx - 1, 0)], 0.0)
    nxt = starts[row, np.minimum(idx, per - 1)]
    dist = np.minimum(fx - prev, nxt - fx)
    mortar_x = dist < 0.01
    mortar = mortar_y | mortar_x
    bid = (row * 13 + idx * 7) % 97 / 97.0
    tone = spectral(n, 2.2, 1, 40, seed=112)
    fine = spectral(n, 0.6, 80, n / 2, seed=113)
    red = lerp(col("#6f4331"), col("#a8694a"), np.clip(bid * 0.7 + tone * 0.5 - 0.1, 0, 1))
    red = lerp(red, col("#9a8466"), np.clip((bid - 0.8) * 4, 0, 1))      # yellowish bricks
    mort = lerp(col("#8e8678"), col("#b3aa98"), tone)
    alb = np.where(mortar[..., None], mort, red)
    erosion = np.clip(spectral(n, 2.4, 1, 20, seed=114) - 0.45, 0, 1) * 2
    alb = lerp(alb, col("#77706a"), erosion * 0.4)
    alb *= (0.84 + fine[..., None] * 0.32)
    h = np.where(mortar, 0.0, 0.6 + fine * 0.25) + tone * 0.1
    h = blur(h, 1)
    save_rgb("oldbrick_albedo.jpg", alb)
    save_rgb("oldbrick_normal.jpg", normal_from_height(h, 6.0), 92)


def cobble(n=1024):
    """Sampietrini: 12 cm basalt setts in straight courses.  Tile = 1.92 m."""
    rng = np.random.default_rng(141)
    k = 16
    ys, xs = np.mgrid[0:n, 0:n].astype(np.float64)
    cy = ys / n * k
    row = np.floor(cy).astype(int)
    off = rng.uniform(0, 1, k)
    cx = (xs / n * k + off[row]) % k
    colx = np.floor(cx).astype(int)
    fx = cx - colx; fy = cy - row
    e = np.minimum(np.minimum(fx, 1 - fx), np.minimum(fy, 1 - fy))
    dome = np.clip(e / 0.18, 0, 1) ** 0.6
    sid = (row * 31 + colx * 17) % 101 / 101.0
    fine = spectral(n, 0.6, 100, n / 2, seed=142)
    dirt = spectral(n, 2.2, 1, 24, seed=143)
    alb = lerp(col("#3b3a38"), col("#67635d"), np.clip(sid * 0.8 + fine * 0.3, 0, 1))
    alb = lerp(alb, col("#2a2724"), np.clip(1 - e / 0.07, 0, 1) * 0.8)     # joints
    alb = lerp(alb, col("#8f8574"), np.clip(dirt - 0.6, 0, 1) * 1.2)        # dust
    h = dome * 0.8 + fine * 0.1
    save_rgb("cobble_albedo.jpg", alb)
    save_rgb("cobble_normal.jpg", normal_from_height(h, 5.0), 92)


def grass(n=1024):
    """Mown park grass with dry patches.  Tile = 4 m."""
    a = spectral(n, 2.0, 2, 60, seed=151)
    b = spectral(n, 0.4, 150, n / 2, seed=152)
    dry = np.clip(spectral(n, 2.6, 1, 10, seed=153) - 0.5, 0, 1) * 2
    alb = lerp(col("#4d5e2a"), col("#7b8a3e"), np.clip(a * 0.8 + b * 0.4 - 0.1, 0, 1))
    alb = lerp(alb, col("#9b8f5a"), dry * 0.7)
    alb *= (0.8 + b[..., None] * 0.4)
    save_rgb("grass_albedo.jpg", alb)
    save_rgb("grass_normal.jpg", normal_from_height(b * 0.6 + a * 0.2, 3.0), 92)


def soil(n=1024):
    """Packed archaeological soil and sand (the arena, paths).  Tile = 3 m."""
    a = spectral(n, 2.2, 1, 50, seed=161)
    fine = spectral(n, 0.5, 120, n / 2, seed=162)
    f1, f2, cid = worley(n, 140, seed=163)
    peb = np.clip(1 - f1 / 0.3, 0, 1) * (cid > 0.75)
    alb = lerp(col("#8c7556"), col("#b39b76"), np.clip(a * 0.9, 0, 1))
    alb = lerp(alb, col("#c9bba2"), peb * 0.6)
    alb *= (0.86 + fine[..., None] * 0.28)
    h = a * 0.3 + fine * 0.3 + peb * 0.5
    save_rgb("soil_albedo.jpg", alb)
    save_rgb("soil_normal.jpg", normal_from_height(h, 3.0), 92)


def american_brick(w=1024, h=512):
    """Modular red brick (203 x 57 mm, 10 mm joints) in running bond, as on
    the Hill. Tile = 8 bricks x 12 courses = 1.704 m x 0.804 m."""
    rng = np.random.default_rng(301)
    ys, xs = np.mgrid[0:h, 0:w].astype(np.float64)
    nb, nc = 8, 12
    cy = ys / h * nc; row = np.floor(cy).astype(int) % nc; fy = cy - np.floor(cy)
    cx = xs / w * nb + (row % 2) * 0.5; col_i = np.floor(cx).astype(int) % nb; fx = cx - np.floor(cx)
    jx, jy = 0.010 / 0.213, 0.010 / 0.067                 # joint share of a brick module
    joint = (fx < jx) | (fy < jy)
    bid = row * nb + col_i
    tone = rng.uniform(0, 1, nb * nc)[bid]
    hue = rng.uniform(0, 1, nb * nc)[bid]
    fine = spectral(w, 0.6, 60, w / 2, seed=302)[:h, :w]
    mott = spectral(w, 2.0, 4, 80, seed=303)[:h, :w]
    base = lerp(col("#7a2f1f"), col("#a5482d"), np.clip(tone * 0.8 + mott * 0.3, 0, 1))
    base = lerp(base, col("#5c2a20"), np.clip(hue - 0.82, 0, 1) * 4)        # a few dark headers
    base = lerp(base, col("#b5694a"), np.clip(0.12 - hue, 0, 1) * 6)       # a few pale ones
    base *= (0.88 + fine[..., None] * 0.24)
    mortar = lerp(col("#b9b2a5"), col("#cfc8ba"), fine)
    alb = np.where(joint[..., None], mortar, base)
    # soot along the bottom of each course
    alb *= (1 - np.clip(0.25 - fy, 0, 0.25)[..., None] * 0.4)
    hgt = np.where(joint, 0.0, 0.6 + fine * 0.2) - np.clip(0.04 - np.minimum(fx, fy), 0, 1) * 4
    os.makedirs(OUT, exist_ok=True)
    Image.fromarray(np.clip(alb, 0, 255).astype(np.uint8)).save(os.path.join(OUT, "brick_albedo.jpg"), quality=90, optimize=True)
    # normal map from the height (not tileable across the odd tile shape with roll: fine for 2:1)
    dx = (np.roll(hgt, -1, 1) - np.roll(hgt, 1, 1)) * 0.5
    dy = (np.roll(hgt, -1, 0) - np.roll(hgt, 1, 0)) * 0.5
    nx, ny, nz = -dx * 6.0, dy * 6.0, np.ones_like(hgt)
    l = np.sqrt(nx * nx + ny * ny + nz * nz)
    nrm = (np.clip(np.stack([nx / l, ny / l, nz / l], -1) * 0.5 + 0.5, 0, 1) * 255).astype(np.uint8)
    Image.fromarray(nrm).save(os.path.join(OUT, "brick_normal.jpg"), quality=92, optimize=True)
    print("wrote brick_albedo.jpg, brick_normal.jpg")


def lawn(n=1024):
    """Southern turf (bermuda and zoysia), mown, with clover and worn patches. Tile = 3 m."""
    a = spectral(n, 1.8, 2, 40, seed=311)
    blades = spectral(n, 0.3, 200, n / 2, seed=312, aniso=(1.0, 3.0))
    clump = spectral(n, 1.2, 30, 160, seed=313)
    dry = np.clip(spectral(n, 2.4, 1, 8, seed=314) - 0.55, 0, 1) * 2.2
    alb = lerp(col("#3f5a22"), col("#6f8a35"), np.clip(a * 0.7 + clump * 0.5 - 0.1, 0, 1))
    alb = lerp(alb, col("#8a8a4a"), dry * 0.55)
    alb *= (0.72 + blades[..., None] * 0.5)
    save_rgb("lawn_albedo.jpg", alb)
    save_rgb("lawn_normal.jpg", normal_from_height(blades * 0.7 + clump * 0.3, 4.0), 92)


def concrete(n=512):
    """Broom-finished sidewalk concrete, weathered. Tile = 2 m."""
    a = spectral(n, 2.0, 2, 30, seed=321)
    fine = spectral(n, 0.4, 100, n / 2, seed=322)
    broom = spectral(n, 0.8, 20, n / 2, seed=323, aniso=(1.0, 30.0))
    stain = np.clip(spectral(n, 2.6, 1, 6, seed=324) - 0.55, 0, 1) * 2
    alb = lerp(col("#9d9a94"), col("#bdb9b1"), np.clip(a * 0.8 + broom * 0.25, 0, 1))
    alb = lerp(alb, col("#7d786f"), stain * 0.5)
    alb *= (0.9 + fine[..., None] * 0.2)
    save_rgb("concrete_albedo.jpg", alb)
    save_rgb("concrete_normal.jpg", normal_from_height(fine * 0.5 + broom * 0.3, 2.0), 92)


def asphalt_road(n=512):
    """Road asphalt: dark binder, light aggregate, patches. Tile = 4 m."""
    fine = spectral(n, 0.3, 150, n / 2, seed=331)
    mid = spectral(n, 1.6, 4, 60, seed=332)
    f1, f2, cid = worley(n, 180, seed=333)
    agg = np.clip(1 - f1 / 0.35, 0, 1) * (cid > 0.6)
    patch = np.clip(spectral(n, 2.6, 1, 5, seed=334) - 0.6, 0, 1) * 2.5
    alb = lerp(col("#2b2b2c"), col("#47474a"), np.clip(mid * 0.7 + fine * 0.3, 0, 1))
    alb = lerp(alb, col("#77736c"), agg * 0.5)
    alb = lerp(alb, col("#1d1d1f"), patch * 0.6)
    save_rgb("road_albedo.jpg", alb)
    save_rgb("road_normal.jpg", normal_from_height(fine * 0.4 + agg * 0.5, 3.0), 92)


def leaves(n=512):
    """A cluster of broad leaves on transparent ground, for tree crowns (RGBA PNG)."""
    rng = np.random.default_rng(341)
    rgba = np.zeros((n, n, 4), np.float64)
    ys, xs = np.mgrid[0:n, 0:n].astype(np.float64) / n
    r2 = (xs - 0.5) ** 2 + (ys - 0.5) ** 2
    for _ in range(900):
        cx, cy = rng.normal(0.5, 0.2, 2)
        if (cx - 0.5) ** 2 + (cy - 0.5) ** 2 > 0.2: continue
        a = rng.uniform(0, np.pi); L = rng.uniform(0.028, 0.05); W = L * rng.uniform(0.38, 0.55)
        x0, x1 = int(max(0, (cx - L) * n)), int(min(n, (cx + L) * n + 1))
        y0, y1 = int(max(0, (cy - L) * n)), int(min(n, (cy + L) * n + 1))
        if x1 <= x0 or y1 <= y0: continue
        X = xs[y0:y1, x0:x1] - cx; Y = ys[y0:y1, x0:x1] - cy
        u = X * np.cos(a) + Y * np.sin(a); v = -X * np.sin(a) + Y * np.cos(a)
        m = (u / L) ** 2 + (v / W) ** 2 < 1
        shade = rng.uniform(0.55, 1.0)
        c = lerp(col("#2f4a1c"), col("#7d9a3d"), rng.uniform(0, 1)) * shade
        vein = np.abs(v) < W * 0.08
        cc = np.where(vein[..., None], c * 1.15, c * (0.92 + 0.16 * (u / L + 1) / 2)[..., None])
        sub = rgba[y0:y1, x0:x1]
        sub[m, :3] = cc[m]
        sub[m, 3] = 255
    # soft gaps toward the edge of the cluster
    os.makedirs(OUT, exist_ok=True)
    Image.fromarray(np.clip(rgba, 0, 255).astype(np.uint8), "RGBA").save(os.path.join(OUT, "leaves.png"), optimize=True)
    print("wrote leaves.png")


if __name__ == "__main__":
    brick(); cobble(); grass(); soil(); asphalt()
    american_brick(); lawn(); concrete(); asphalt_road(); leaves()
