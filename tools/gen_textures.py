#!/usr/bin/env python3
"""Procedurally generate the tileable PBR textures of the Georgia Tech model.

Everything here is synthesised from noise (numpy only), so the textures are
original and carry no third-party licence.  All outputs tile seamlessly.

    python3 tools/gen_textures.py              # writes gatech/textures/*
    python3 tools/gen_textures.py leaves       # only those named (the functions below)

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


# ------------------------------------------------------------ leaf cards ---
# The trees' leaf cards (trees.js), one atlas: left, a broadleaf spray (oak, maple; the small
# flowering trees too); right, a loblolly pine's tufts of needles. Each is drawn at twice the size
# and reduced (smooth edges for the alpha test), back to front, each leaf or needle lit by how far
# in front it is and how high on the card (the inside of a spray darker and bluer, the top lighter
# and warmer), on twigs out from the middle. (Until 4 December 2026 one cluster of flat ellipses
# served every tree, pines too.)

def _blob(rng, n_harm=7, amp=0.16):
    """An irregular outline: radius factor as a function of the angle."""
    ph = rng.uniform(0, 2 * np.pi, n_harm)
    am = rng.uniform(0.3, 1.0, n_harm) * amp / np.arange(1, n_harm + 1) ** 0.6
    return lambda th: 1 + sum(am[k] * np.sin((k + 2) * th + ph[k]) for k in range(n_harm))


def _line(rgba, x0, y0, x1, y1, w, c):
    """A line w pixels wide with a soft edge, opaque."""
    n = rgba.shape[0]
    xa, xb = int(max(0, min(x0, x1) - w - 2)), int(min(n, max(x0, x1) + w + 3))
    ya, yb = int(max(0, min(y0, y1) - w - 2)), int(min(n, max(y0, y1) + w + 3))
    if xb <= xa or yb <= ya:
        return
    ys, xs = np.mgrid[ya:yb, xa:xb].astype(np.float64)
    dx, dy = x1 - x0, y1 - y0
    t = np.clip(((xs - x0) * dx + (ys - y0) * dy) / (dx * dx + dy * dy + 1e-9), 0, 1)
    cov = np.clip(w / 2 + 0.5 - np.hypot(xs - (x0 + t * dx), ys - (y0 + t * dy)), 0, 1)
    sub, m = rgba[ya:yb, xa:xb], cov > 0
    sub[..., :3][m] = sub[..., :3][m] * (1 - cov[m, None]) + c * cov[m, None]
    sub[..., 3][m] = np.maximum(sub[..., 3][m], 255 * cov[m])


def _leaf(rgba, cx, cy, L, W, ang, c):
    """An ovate leaf with a pointed tip centred on (cx, cy): one half of the blade lit, a paler
    midrib, the edge a little darker."""
    n = rgba.shape[0]
    x0, x1 = int(max(0, cx - L - 2)), int(min(n, cx + L + 3))
    y0, y1 = int(max(0, cy - L - 2)), int(min(n, cy + L + 3))
    if x1 <= x0 or y1 <= y0:
        return
    ys, xs = np.mgrid[y0:y1, x0:x1].astype(np.float64)
    X, Y = xs - cx, ys - cy
    u = (X * np.cos(ang) + Y * np.sin(ang)) / L                   # -1 stalk .. 1 tip
    v = (-X * np.sin(ang) + Y * np.cos(ang)) / W
    half = np.clip(1 - u * u, 0, 1) ** 0.62 * (1 - 0.32 * u)      # widest below the middle
    edge = half - np.abs(v)
    cov = np.clip(edge * W / 1.2 + 0.5, 0, 1) * (np.abs(u) < 1)
    m = cov > 0
    if not m.any():
        return
    lit = np.sin(ang) > 0
    side = np.where((v > 0) == lit, 1.0, 0.86)
    rib = np.clip(1 - np.abs(v) * W / 1.1, 0, 1) * (u < 0.85)
    shade = side * (0.9 + 0.1 * np.clip(edge * 3, 0, 1)) * (0.96 + 0.08 * (u + 1) / 2)
    cc = c[None, :] * shade[m][:, None]
    cc = cc * (1 - rib[m][:, None] * 0.35) + (c * 1.25)[None, :] * rib[m][:, None] * 0.35
    sub, a = rgba[y0:y1, x0:x1], cov[m][:, None]
    sub[..., :3][m] = sub[..., :3][m] * (1 - a) + cc * a
    sub[..., 3][m] = np.maximum(sub[..., 3][m], 255 * cov[m])


def _broadleaf(n, seed):
    rng = np.random.default_rng(seed)
    rgba = np.zeros((n, n, 4))
    c0, R, rad = n / 2, n * 0.44, _blob(rng)
    bark = col("#4a3b2c")
    tips = []

    def twig(x, y, ang, length, w, depth):
        for _ in range(6):
            a = ang + rng.normal(0, 0.12)
            nx, ny = x + np.cos(a) * length / 6, y + np.sin(a) * length / 6
            if np.hypot(nx - c0, ny - c0) > R * 0.92 * rad(np.arctan2(ny - c0, nx - c0)):
                return
            _line(rgba, x, y, nx, ny, w, bark * rng.uniform(0.8, 1.1))
            x, y, w = nx, ny, max(1.5, w * 0.9)
            tips.append((x, y, a))
            if depth > 0 and rng.random() < 0.28:
                twig(x, y, a + rng.choice([-1, 1]) * rng.uniform(0.5, 0.9), length * 0.55, w * 0.8, depth - 1)

    for k in range(6):
        twig(c0 + rng.normal(0, n * 0.02), c0 + rng.normal(0, n * 0.02), k / 6 * 2 * np.pi + rng.normal(0, 0.3),
             R * rng.uniform(0.6, 0.85), n * 0.007, 2)
    dark, mid, light, warm = col("#1f3317"), col("#3f5e24"), col("#79983f"), col("#9aa94a")
    leaves = []
    # (23 December 2026: leaves two thirds as long, twice as many, most of them on the twigs, thinning
    # to a ragged edge with sky between the sprays; a close, even disc of them read as broccoli)
    gap = [(rng.uniform(1.5, 4.5) / n * 2 * np.pi, rng.uniform(0, 2 * np.pi), rng.uniform(0, 2 * np.pi)) for _ in range(5)]
    for _ in range(int(n * n * 0.0044)):
        if rng.random() < 0.72 and tips:
            x, y, _a = tips[rng.integers(len(tips))]
            x += rng.normal(0, n * 0.03); y += rng.normal(0, n * 0.03)
        else:
            th = rng.uniform(0, 2 * np.pi); rr = R * np.sqrt(rng.uniform(0.02, 1))
            x, y = c0 + np.cos(th) * rr, c0 + np.sin(th) * rr
        th, rr = np.arctan2(y - c0, x - c0), np.hypot(x - c0, y - c0)
        g = sum(np.sin(f * (x * np.cos(d) + y * np.sin(d)) + ph) for f, d, ph in gap) / 5
        if rr > R * rad(th) * (1.06 + 0.3 * g) or rng.random() < 0.75 * (rr / (R * rad(th))) ** 3 or g < -0.34:
            continue
        z = np.clip(rng.uniform(0, 1) * 0.7 + (1 - rr / (R * rad(th))) * 0.1 + 0.2 * rng.random(), 0, 1)
        leaves.append((z, x, y, th))
    leaves.sort()
    for z, x, y, th in leaves:
        L = n * rng.uniform(0.015, 0.024); W = L * rng.uniform(0.42, 0.55)
        ang = th + rng.normal(0, 0.9)                                     # mostly outward
        lv = np.clip(0.38 + 0.36 * z + 0.08 * (c0 - y) / R + rng.normal(0, 0.12), 0, 1)
        c = dark * (1 - lv) + mid * lv if lv < 0.6 else mid * (1 - (lv - 0.6) / 0.4) + light * (lv - 0.6) / 0.4
        if lv > 0.7 and rng.random() < 0.35:
            c = c * 0.6 + warm * 0.4
        c = c * rng.uniform(0.9, 1.08) * np.array([rng.uniform(0.94, 1.06), 1, rng.uniform(0.9, 1.1)])
        _leaf(rgba, x, y, L, W, ang, np.clip(c, 0, 255))
    return rgba


def _pine(n, seed):
    rng = np.random.default_rng(seed)
    rgba = np.zeros((n, n, 4))
    c0, R, rad = n / 2, n * 0.44, _blob(rng, amp=0.18)
    bark = col("#4b3a2b")
    dark, mid, light = col("#16281a"), col("#2f4c2a"), col("#62803f")
    tufts = []
    for k in range(7):                                    # branches, tufts along them and at the tip
        a = k / 7 * 2 * np.pi + rng.normal(0, 0.25)
        x, y = c0 + rng.normal(0, n * 0.03), c0 + rng.normal(0, n * 0.03)
        Lb = R * rng.uniform(0.6, 0.85)
        for i in range(8):
            a += rng.normal(0, 0.1)
            nx, ny = x + np.cos(a) * Lb / 8, y + np.sin(a) * Lb / 8
            if np.hypot(nx - c0, ny - c0) > R * 0.9 * rad(np.arctan2(ny - c0, nx - c0)):
                break
            _line(rgba, x, y, nx, ny, max(2, n * 0.006 * (1 - i / 8)), bark)
            x, y = nx, ny
            if i >= 1:
                tufts.append((x, y, a, 0.55 + 0.35 * i / 8))
        tufts.append((x, y, a, 1.0))
    for _ in range(26):                                   # tufts on twigs out of view
        th = rng.uniform(0, 2 * np.pi); rr = R * np.sqrt(rng.uniform(0.02, 0.85))
        tufts.append((c0 + np.cos(th) * rr, c0 + np.sin(th) * rr, th + rng.normal(0, 0.6), rng.uniform(0.6, 0.9)))
    tufts = sorted(((rng.uniform(0, 1), t) for t in tufts), key=lambda q: q[0])
    for z, (x, y, a, s) in tufts:
        if np.hypot(x - c0, y - c0) > R * rad(np.arctan2(y - c0, x - c0)):
            continue
        top = (c0 - y) / R
        for _ in range(int(110 * s)):
            # a needle, 15-23 cm on a 2.3 m card, most splayed forward: a brush
            ang = a + rng.normal(0, 0.75) if rng.random() < 0.8 else a + np.pi + rng.normal(0, 0.9)
            Ln = n * rng.uniform(0.045, 0.075) * (0.7 + 0.3 * s)
            sx, sy = x + rng.normal(0, n * 0.006), y + rng.normal(0, n * 0.006)
            x1, y1 = sx + np.cos(ang) * Ln, sy + np.sin(ang) * Ln
            if np.hypot(x1 - c0, y1 - c0) > R * 1.06 * rad(np.arctan2(y1 - c0, x1 - c0)):
                continue
            lv = np.clip(0.18 + 0.5 * z + 0.25 * top + rng.normal(0, 0.14), 0, 1)
            c = dark * (1 - lv) + mid * lv if lv < 0.7 else mid * (1 - (lv - 0.7) / 0.3) + light * (lv - 0.7) / 0.3
            _line(rgba, sx, sy, x1, y1, n * 0.0048, c * rng.uniform(0.9, 1.1))
    return rgba


def _half(rgba):
    """Twice the size to the size: colour averaged under the alpha (no dark fringe), alpha averaged."""
    a = rgba[..., 3:4] / 255
    h, w = rgba.shape[:2]
    P = (rgba[..., :3] * a).reshape(h // 2, 2, w // 2, 2, 3).mean((1, 3))
    A = a.reshape(h // 2, 2, w // 2, 2, 1).mean((1, 3))
    return np.concatenate([np.where(A > 1e-3, P / np.maximum(A, 1e-3), 0), A * 255], -1)


def _bleed(rgba, it=8):
    """The leaves' colour spread into the clear pixels round them (the mipmaps then do not fade the
    edges toward black)."""
    out, a = rgba.copy(), rgba[..., 3] > 8
    for _ in range(it):
        acc, cnt = np.zeros_like(out[..., :3]), np.zeros(a.shape)
        for dy, dx in ((0, 1), (0, -1), (1, 0), (-1, 0)):
            acc += np.roll(np.roll(out[..., :3] * a[..., None], dy, 0), dx, 1)
            cnt += np.roll(np.roll(a, dy, 0), dx, 1)
        grow = (~a) & (cnt > 0)
        out[..., :3][grow] = acc[grow] / cnt[grow][:, None]
        a = a | grow
    return out


def leaves(n=512):
    """The leaf-card atlas (2n x n): broadleaf | pine. The colour as a JPEG (leaves.jpg), the alpha
    as a grey PNG (leaves_alpha.png, the trees' alphaMap): about a quarter of one RGBA PNG."""
    left, right = _half(_broadleaf(2 * n, 3411)), _half(_pine(2 * n, 3412))
    # the tone of the earlier cluster (its mean under the alpha), so the crowns keep their colour;
    # the pines a little darker
    TONE = np.array([67.0, 89.3, 34.5])
    for im, k in ((left, 1.0), (right, 0.85)):
        m = im[..., 3] > 107
        im[..., :3] *= TONE.mean() / im[m][:, :3].mean() * k
    atlas = np.clip(np.concatenate([_bleed(left), _bleed(right)], 1), 0, 255).astype(np.uint8)
    os.makedirs(OUT, exist_ok=True)
    Image.fromarray(atlas[..., :3], "RGB").save(os.path.join(OUT, "leaves.jpg"), quality=88, optimize=True)
    Image.fromarray(atlas[..., 3], "L").save(os.path.join(OUT, "leaves_alpha.png"), optimize=True)
    print("wrote leaves.jpg, leaves_alpha.png")


if __name__ == "__main__":
    # all of them, or those named (python3 tools/gen_textures.py leaves): a rerun of the rest need
    # not match their files byte for byte
    ALL = [brick, cobble, grass, soil, asphalt, american_brick, lawn, concrete, asphalt_road, leaves]
    want = [a for a in sys.argv[1:] if a != "gatech"]
    for f in ALL:
        if not want or f.__name__ in want:
            f()
