#!/usr/bin/env python3
"""The Downtown Connector's cut and the bridges over it, measured on the lidar survey.

The elevation model (gen_terrain.py: radar, 30 m, smoothed) has the freeway's floor but
smears its banks down to it, so North Avenue, Fifth Street and 10th Street dipped and
crossed the freeway at grade. Along the campus (the box below: 10th Street to North Avenue
and about 100 yards beyond) this tool reads the 2018 lidar survey instead:

- the ground (returns classed as ground, median on a 4 m grid) replaces the elevation model
  within 40 m of the freeway's carriageways and ramps, fading out by 80 m;
- the bridge decks (returns classed as bridge deck): each cluster's rectangle and the plane
  through its returns (curved along its length: a bridge's crest), slabs over the freeway
  (roads.js). A deck OpenStreetMap maps as a tunnel's roof (Fifth Street's, with its lawns) is a
  park deck: its top is lawn (ground.js draws it), from the year in PARK; before that year a
  bridge the street's width stood there (PARK's `old`), on the same plane;
- the ground before the freeway: the cut drawn straight from bank to bank (the streets that
  are bridges now ran on the ground; its true shape is not recorded), the decks' planes where
  the bridges are.

Writes gatech/data/cut.json (two grids of differences to the elevation model, in decimetres,
and the decks) and tools/data/cut_report.md, cut_check.png.

Usage: python3 tools/gen_cut.py gatech      (needs the lidar cache: gen_roofs.py points)
"""
import base64, json, math, os, sys
import numpy as np
from PIL import Image
from scipy import ndimage as ndi

ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')
BOX = (200, -1120, 580, 300)      # x0, z0, x1, z1
ST = 2                            # (2 m: a retaining wall stays a wall; 4 m made a ramp of it)
FROM = 1951                       # the freeway's year in the model (roads.js, ground.js)
# Fifth Street's park deck: "more than tripled in size" (Project for Public Spaces, 2006); a 2007 PCI
# Bridge Design Award (Aspire, Winter 2008, which calls it recently completed): shown from 2007. Its
# two spans keep the old bridge's centre wall pier, widened (Aspire): `pier` is drawn from 1951 in the
# freeway's median. The old bridge's width is not recorded: the street as roads.js draws it and a 3 m
# sidewalk each side (placed).
PARK = {'Fifth Street': dict(y=2007, src='Project for Public Spaces (2006); Aspire, Winter 2008 (a 2007 PCI Bridge Design Award)',
                             old=dict(W=9.0, how='placed: the street (11.4 m as drawn) and a 3 m sidewalk each side'),
                             pier='the old bridge\'s centre wall pier, kept and widened (Aspire, Winter 2008)')}
BAND = (40, 80)                   # the lidar's ground in full within, none beyond (m from the carriageways)
HEIGHTMAP = dict(cx=-150, cz=250, size=5632, off=-200, scale=300, base=298)   # gatech/js/data/site.js


def terrain(site):
    im = np.asarray(Image.open(os.path.join(ROOT, site, 'data', 'terrain.png'))).astype(int)
    H = (im[..., 0] * 256 + im[..., 1]) / HEIGHTMAP['scale'] - HEIGHTMAP['off'] - HEIGHTMAP['base']
    n = H.shape[0]; step = HEIGHTMAP['size'] / n
    def at(x, z):
        fx = np.clip((x - (HEIGHTMAP['cx'] - HEIGHTMAP['size'] / 2)) / step - 0.5, 0, n - 1.001)
        fz = np.clip((z - (HEIGHTMAP['cz'] - HEIGHTMAP['size'] / 2)) / step - 0.5, 0, n - 1.001)
        i = np.floor(fx).astype(int); j = np.floor(fz).astype(int); a = fx - i; b = fz - j
        return (H[j, i] * (1 - a) + H[j, i + 1] * a) * (1 - b) + (H[j + 1, i] * (1 - a) + H[j + 1, i + 1] * a) * b
    return at


def seg_dist(GX, GZ, a, b):
    dx, dz = b[0] - a[0], b[1] - a[1]; L2 = dx * dx + dz * dz or 1
    t = np.clip(((GX - a[0]) * dx + (GZ - a[1]) * dz) / L2, 0, 1)
    return np.hypot(GX - a[0] - dx * t, GZ - a[1] - dz * t)


def fill_diffuse(G, n=900, near=3):
    """Cells without a value take the nearest known value; those more than `near` cells from one
    then take the mean of their neighbours (under buildings and decks). (Small holes, as at the
    foot of a retaining wall, keep the nearest level: smoothing across them made the wall a ramp.)"""
    G = G.copy(); known = ~np.isnan(G)
    dist, idx = ndi.distance_transform_edt(~known, return_distances=True, return_indices=True)
    G = G[tuple(idx)]                        # nearest known value first
    keep = known | (dist <= near)
    for _ in range(n):
        S = ndi.uniform_filter(G, 3, mode='nearest')
        G = np.where(keep, G, S)
    return G


def main(site):
    x0, z0, x1, z1 = BOX
    nx, nz = (x1 - x0) // ST + 1, (z1 - z0) // ST + 1
    gx = x0 + ST * np.arange(nx); gz = z0 + ST * np.arange(nz)
    GX, GZ = np.meshgrid(gx, gz)
    fn = os.path.join(ROOT, 'tools', '.osm-cache', 'lidar', f'{site}_roof_points.npz')
    if not os.path.exists(fn): sys.exit('no lidar cache: python3 tools/gen_roofs.py points gatech %d %d %d %d' % BOX)
    d = np.load(fn); ok = (d['x'] > x0 - ST) & (d['x'] < x1 + ST) & (d['z'] > z0 - ST) & (d['z'] < z1 + ST)
    px, pz, py, pc = d['x'][ok], d['z'][ok], d['y'][ok], d['c'][ok]
    T = terrain(site)(GX, GZ)

    # the ground: the median of the ground returns round each node
    def med(m):
        k = np.round((pz[m] - z0) / ST).astype(int) * nx + np.round((px[m] - x0) / ST).astype(int)
        inb = (np.round((pz[m] - z0) / ST) >= 0) & (np.round((pz[m] - z0) / ST) < nz) & (np.round((px[m] - x0) / ST) >= 0) & (np.round((px[m] - x0) / ST) < nx)
        k = k[inb]; yy = py[m][inb]; o = np.argsort(k); k = k[o]; yy = yy[o]
        G = np.full(nx * nz, np.nan); u, s = np.unique(k, return_index=True); e = list(s[1:]) + [len(k)]
        for kk, a, b in zip(u, s, e):
            if b - a >= 2: G[kk] = np.median(yy[a:b])
        return G.reshape(nz, nx)
    G = med(pc == 2)
    # (along a retaining wall the cells at its edge take the top or the foot at random, a saw-tooth:
    # a median over 5 cells north-south, the way the freeway and its walls run, straightens the edge
    # and keeps it sharp; holes stay holes)
    G = ndi.generic_filter(G, lambda w: np.nan if np.isnan(w[2]) else np.nanmedian(w), size=(5, 1), mode='nearest')

    # the freeway's carriageways and ramps (OpenStreetMap), and its tunnels
    osm = json.load(open(os.path.join(ROOT, site, 'data', 'osm.json'))); S = osm['scale']
    F = np.zeros((nz, nx), bool); tun = []
    for r in osm['roads']:
        if r['c'] not in ('motorway', 'motorway_link'): continue
        hw = (r.get('lanes') or (7 if r['c'] == 'motorway' else 1.5)) * 3.7 / 2 + 3
        P = [(p[0] / S, p[1] / S) for p in r['p']]
        for a, b in zip(P, P[1:]):
            if max(a[0], b[0]) < x0 - 100 or min(a[0], b[0]) > x1 + 100 or max(a[1], b[1]) < z0 - 100 or min(a[1], b[1]) > z1 + 100: continue
            F |= seg_dist(GX, GZ, a, b) < hw
            if r.get('tunnel'): tun.append((a, b))

    # the decks: clusters of returns classed as bridge deck (2 m raster), each a rectangle and a plane
    m17 = pc == 17
    R = 2; rx, rz = int((x1 - x0) / R) + 1, int((z1 - z0) / R) + 1
    img = np.zeros((rz, rx), int)
    np.add.at(img, (np.clip(((pz[m17] - z0) / R).astype(int), 0, rz - 1), np.clip(((px[m17] - x0) / R).astype(int), 0, rx - 1)), 1)
    lab, n = ndi.label(ndi.binary_closing(img > 0, iterations=2))
    decks = []
    for k in range(1, n + 1):
        sel = lab[np.clip(((pz[m17] - z0) / R).astype(int), 0, rz - 1), np.clip(((px[m17] - x0) / R).astype(int), 0, rx - 1)] == k
        if sel.sum() < 300: continue
        X, Z, Y = px[m17][sel], pz[m17][sel], py[m17][sel]
        # the rectangle: the direction that makes it smallest, the 1st-99th percentiles as its sides
        best = None
        for deg in np.arange(0, 180, 0.5):
            ex, ez = math.cos(math.radians(deg)), math.sin(math.radians(deg))
            u = X * ex + Z * ez; v = -X * ez + Z * ex
            ua, ub = np.percentile(u, [1, 99]); va, vb = np.percentile(v, [1, 99])
            if best is None or (ub - ua) * (vb - va) < best[0]: best = ((ub - ua) * (vb - va), ex, ez, ua, ub, va, vb)
        _, ex, ez, ua, ub, va, vb = best
        if vb - va > ub - ua: ex, ez, ua, ub, va, vb = -ez, ex, va, vb, -ub, -ua
        cu, cv = (ua + ub) / 2, (va + vb) / 2
        cx, cz = cu * ex - cv * ez, cu * ez + cv * ex
        u = (X - cx) * ex + (Z - cz) * ez; v = -(X - cx) * ez + (Z - cz) * ex
        A = np.c_[np.ones(len(u)), u, v, u * u]; co, *_ = np.linalg.lstsq(A, Y, rcond=None)
        res = Y - A @ co
        D = dict(cx=round(float(cx), 1), cz=round(float(cz), 1), ex=round(float(ex), 4), ez=round(float(ez), 4), L=round(float(ub - ua) / 2, 1), W=round(float(vb - va) / 2, 1),
                 y=round(float(co[0]), 2), su=round(float(co[1]), 4), sv=round(float(co[2]), 4), q=round(float(co[3]), 6), n=int(sel.sum()), rms=round(float(np.sqrt((res ** 2).mean())), 2))
        # a tunnel's roof (the freeway mapped as a tunnel under it): the deck is ground
        ins = lambda p: abs((p[0] - cx) * ex + (p[1] - cz) * ez) < D['L'] + 4 and abs(-(p[0] - cx) * ez + (p[1] - cz) * ex) < D['W'] + 4
        D['land'] = any(ins(((a[0] + b[0]) / 2, (a[1] + b[1]) / 2)) for a, b in tun)
        # what crosses on it
        names = set()
        for r in osm['roads']:
            if r.get('name') and r['c'] not in ('motorway', 'motorway_link') and any(ins(((a[0] + b[0]) / 2 / S, (a[1] + b[1]) / 2 / S)) and abs(((a[0] + b[0]) / 2 / S - cx) * ex + ((a[1] + b[1]) / 2 / S - cz) * ez) < D['L'] - 5 for a, b in zip(r['p'], r['p'][1:])): names.add(r['name'])
        D['name'] = ' / '.join(sorted(names)); D['from'] = FROM
        decks.append(D)
    decks.sort(key=lambda D: D['cz'])
    old = []
    for D in decks:
        P = next((v for k, v in PARK.items() if D['name'].startswith(k)), None) if D.pop('land') else None
        if not P: continue
        D.update(park=True, src=P['src'])
        D['from'] = P['y']
        # the centre wall pier: in the freeway's median, half-way between the tunnel's two bores
        us = [((a[0] + b[0]) / 2 - D['cx']) * D['ex'] + ((a[1] + b[1]) / 2 - D['cz']) * D['ez'] for a, b in tun
              if abs(((a[0] + b[0]) / 2 - D['cx']) * D['ex'] + ((a[1] + b[1]) / 2 - D['cz']) * D['ez']) < D['L']]
        if len(us) >= 2: D['pier'] = round((min(us) + max(us)) / 2, 1); D['pierSrc'] = P['pier']
        # the old bridge: the same plane, the street's width (along the street: the deck's long axis)
        o = dict(D); o.pop('park')
        o.update(W=P['old']['W'], how=P['old']['how'], until=P['y'], src='the street over the freeway from its year; its width ' + P['old']['how'])
        o['from'] = FROM
        # (on the street's own line, which is not quite the deck's long axis: points every metre
        # along the street inside the deck, a straight line through them)
        S_ = osm['scale']; key = next(k for k in PARK if D['name'].startswith(k)); pts = []
        for r in osm['roads']:
            if not r.get('name', '').startswith(key) or r['c'] in ('footway', 'path'): continue
            P_ = [(p[0] / S_, p[1] / S_) for p in r['p']]
            for (ax, az), (bx, bz) in zip(P_, P_[1:]):
                n = max(1, int(math.hypot(bx - ax, bz - az)))
                pts += [(ax + (bx - ax) * t / n, az + (bz - az) * t / n) for t in range(n + 1)]
        pts = np.array([q for q in pts if abs((q[0] - D['cx']) * D['ex'] + (q[1] - D['cz']) * D['ez']) < D['L'] and abs(-(q[0] - D['cx']) * D['ez'] + (q[1] - D['cz']) * D['ex']) < D['W']])
        if len(pts) > 10:
            c = pts.mean(0); _, _, vt = np.linalg.svd(pts - c); e = vt[0] * (1 if vt[0] @ [D['ex'], D['ez']] > 0 else -1)
            du = (c[0] - D['cx']) * D['ex'] + (c[1] - D['cz']) * D['ez']; dv = -(c[0] - D['cx']) * D['ez'] + (c[1] - D['cz']) * D['ex']
            o.update(cx=round(float(c[0]), 1), cz=round(float(c[1]), 1), ex=round(float(e[0]), 4), ez=round(float(e[1]), 4),
                     y=round(D['y'] + D['su'] * du + D['sv'] * dv + D['q'] * du * du, 2), su=round(D['su'] + 2 * D['q'] * du, 4))
        old.append(o)
    decks += old
    def deck_mask(D, pad=0.0):
        u = (GX - D['cx']) * D['ex'] + (GZ - D['cz']) * D['ez']; v = -(GX - D['cx']) * D['ez'] + (GZ - D['cz']) * D['ex']
        return (abs(u) <= D['L'] + pad) & (abs(v) <= D['W'] + pad), D['y'] + D['su'] * u + D['sv'] * v + D['q'] * u * u

    # today's ground: under the bridges the floor runs on along the freeway (north-south);
    # a tunnel's roof is ground at the deck's height; what is left (buildings) is filled in
    now = G.copy()
    for D in decks:
        m, _ = deck_mask(D, 3); now[m] = np.nan            # (stray ground returns at the abutments' feet)
    now[~F & np.isnan(G)] = np.nan
    for i in range(nx):
        col = now[:, i]; k = F[:, i] & ~np.isnan(col)
        if k.sum() >= 2:
            f = F[:, i] & np.isnan(col)
            col[f] = np.interp(gz[f], gz[k], col[k])
    for D in decks:
        # (the banks behind the abutments, cleared above: the ground as measured)
        m, _ = deck_mask(D, 3); now[m & ~F] = G[m & ~F]
    now = fill_diffuse(now)

    # the ground before the freeway: straight from bank to bank across the cut (east-west),
    # and the decks' planes where the bridges are
    C = ndi.binary_dilation(F, iterations=round(12 / ST))
    for D in decks: C |= deck_mask(D, 2)[0]
    before = now.copy()
    for j in range(nz):
        row = before[j]; c = C[j]; k = ~c
        if c.any() and k.sum() >= 2: row[c] = np.interp(gx[c], gx[k], row[k])
    for D in decks:
        m, pl = deck_mask(D); before[m] = pl[m]
    sm = ndi.gaussian_filter(before, 6 / ST)
    soft = ndi.binary_dilation(C, iterations=round(8 / ST))
    for D in decks: soft &= ~deck_mask(D)[0]
    before[soft] = sm[soft]

    # the lidar's ground in full near the freeway, the elevation model beyond
    dist = ndi.distance_transform_edt(~F) * ST
    w = np.clip((BAND[1] - dist) / (BAND[1] - BAND[0]), 0, 1); w = w * w * (3 - 2 * w)
    edge = np.minimum.reduce([GX - x0, x1 - GX, GZ - z0, z1 - GZ])
    e = np.clip(edge / 32, 0, 1); w *= e * e * (3 - 2 * e)
    q = lambda A: np.clip(np.round((A - T) * w * 10), -127, 127).astype(np.int8)
    qn, qb = q(now), q(before)
    b64 = lambda a: base64.b64encode(a.tobytes()).decode()
    out = dict(source='USGS 3D Elevation Program lidar (2018), read by tools/gen_cut.py', x0=x0, z0=z0, step=ST, nx=nx, nz=nz, year=FROM,
               now=b64(qn), before=b64(qb), decks=decks)
    json.dump(out, open(os.path.join(ROOT, site, 'data', 'cut.json'), 'w'), separators=(',', ':'))

    with open(os.path.join(ROOT, 'tools', 'data', 'cut_report.md'), 'w') as f:
        f.write('# The Downtown Connector along the campus: ground and bridges on the lidar survey (tools/gen_cut.py)\n\n')
        f.write(f'Box x {x0}..{x1}, z {z0}..{z1}, {ST} m grid ({nx} x {nz}). Ground returns: {int((pc == 2).sum())}; deck returns: {int(m17.sum())}.\n\n')
        f.write(f'The lidar\'s ground against the elevation model where it is used in full (within {BAND[0]} m of the carriageways): '
                'median %+.1f m, 5th-95th percentile %+.1f..%+.1f m.\n\n' % tuple(np.percentile((now - T)[dist < BAND[0]], [50, 5, 95])))
        f.write('| Deck | centre | length x width (m) | bearing of its long axis | height (m, model) | fall along / across | returns | rms (m) | drawn as |\n|---|---|---|---|---|---|---|---|---|\n')
        for D in decks:
            f.write(f"| {D['name'] or '(unnamed)'} | {D['cx']}, {D['cz']} | {2 * D['L']:.0f} x {2 * D['W']:.0f} | {math.degrees(math.atan2(D['ex'], -D['ez'])) % 180:.0f} deg | {D['y']} | {D['su'] * 100:+.1f}% / {D['sv'] * 100:+.1f}% | {D['n']} | {D['rms']} | {('a park deck from %d (lawn on top)' % D['from']) if D.get('park') else ('a slab, %d-%d, %s' % (D['from'], D['until'], D['how'])) if D.get('until') else 'a slab over the freeway'} |\n")
        f.write('\nUnder each slab: the floor ')
        for D in decks:
            m, pl = deck_mask(D)
            f.write(f"{float(np.median((pl - now)[m & F])) if (m & F).any() else float('nan'):.1f} m below {D['name'] or 'the deck'}; ")
        f.write('\n')
    import matplotlib; matplotlib.use('Agg'); import matplotlib.pyplot as plt
    fig, ax = plt.subplots(1, 3, figsize=(12, 13))
    for a, A, t in ((ax[0], qn / 10, 'today: lidar ground - elevation model (m)'), (ax[1], qb / 10, f'before {FROM}'), (ax[2], T + qn / 10, 'today\'s ground (m)')):
        im = a.imshow(A, extent=(x0, x1, z1, z0), cmap='RdBu' if a is not ax[2] else 'turbo', **(dict(vmin=-10, vmax=10) if a is not ax[2] else {})); a.set_title(t, fontsize=9); plt.colorbar(im, ax=a, shrink=0.5)
        for D in decks:
            c = [(D['cx'] + su * D['L'] * D['ex'] - sv * D['W'] * D['ez'], D['cz'] + su * D['L'] * D['ez'] + sv * D['W'] * D['ex']) for su, sv in ((-1, -1), (1, -1), (1, 1), (-1, 1), (-1, -1))]
            a.plot(*zip(*c), 'k-', lw=0.8)
    plt.tight_layout(); plt.savefig(os.path.join(ROOT, 'tools', 'data', 'cut_check.png'), dpi=60)
    print(open(os.path.join(ROOT, 'tools', 'data', 'cut_report.md')).read())
    print('cut.json', os.path.getsize(os.path.join(ROOT, site, 'data', 'cut.json')), 'bytes')


if __name__ == '__main__':
    main(sys.argv[1] if len(sys.argv) > 1 else 'gatech')
