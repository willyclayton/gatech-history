#!/usr/bin/env python3
"""Traffic signals and stop signs on and round the campus, as OpenStreetMap maps them.

OpenStreetMap maps a signal as a node on the street (highway=traffic_signals: the junction's
own node, or a node on an approach at its stop line) and a stop sign likewise (highway=stop).
gen_osm.py does not keep them; this tool fetches the campus's own tiles again (the box below:
the campus and about 100 yards round it) and writes gatech/data/signals.json:

    { "signals": [[x, z, [[bearing, half, away], ...]], ...], "stops": [[x, z, bearing, half], ...] }

x, z in metres; an arm is a street that meets at the node: its bearing from the node (degrees,
0 = north, clockwise), half its width as roads.js draws it, and whether it is a one-way street
leading away (no traffic comes along it: no signal faces it). A node with two arms is a signal
on an approach, at its stop line. A stop sign has the direction it faces (towards the traffic
it stops, which is on the way to the nearer junction) and half its street's width.  What the map does not have: where the posts stand, and since when.

Usage: python3 tools/gen_signals.py gatech
"""
import json, math, os, subprocess, sys, time
import xml.etree.ElementTree as ET

ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')
BOX = (-950, -1150, 700, 350)          # x0, z0, x1, z1 (m from Tech Tower)
LAT0, LON0, MLAT = 33.77263, -84.39477, 110857.0
MLON = 111319.5 * math.cos(math.radians(LAT0))
UA = '3d-spots-history-tool/1.0 (static map research; generic client)'
# (the streets' widths as roads.js draws them)
WIDTH = dict(motorway=23, motorway_link=8, trunk=15, trunk_link=7, primary=14, primary_link=7, secondary=12.5, secondary_link=6, tertiary=10.5, tertiary_link=6,
             residential=8.5, unclassified=7.5, living_street=6, service=5)
def half(t):
    w = WIDTH[t['highway']]
    try: lanes = float(t.get('lanes', ''))
    except ValueError: lanes = 0
    if lanes and not t['highway'].startswith('motorway'): w = max(w * 0.7, min(w * 1.7, lanes * 3.4 + 1.2))
    return round(w / 2, 1)
ROADS = {'motorway', 'motorway_link', 'trunk', 'trunk_link', 'primary', 'primary_link', 'secondary', 'secondary_link', 'tertiary', 'tertiary_link',
         'residential', 'unclassified', 'living_street', 'service'}


def main(site):
    cache = os.path.join(ROOT, 'tools', '.osm-cache', 'signals'); os.makedirs(cache, exist_ok=True)
    x0, z0, x1, z1 = BOX
    W, E = LON0 + x0 / MLON, LON0 + x1 / MLON; S, N = LAT0 - z1 / MLAT, LAT0 - z0 / MLAT
    nodes, ways = {}, {}
    n = 3
    for i in range(n):
        for j in range(n):
            a, b = W + (E - W) * i / n, W + (E - W) * (i + 1) / n; c, d = S + (N - S) * j / n, S + (N - S) * (j + 1) / n
            fn = os.path.join(cache, f'{site}_{i}_{j}.osm')
            if not (os.path.exists(fn) and os.path.getsize(fn) > 1000):
                url = f'https://api.openstreetmap.org/api/0.6/map?bbox={a:.5f},{c:.5f},{b:.5f},{d:.5f}'
                subprocess.run(['curl', '-sS', '--fail', '--max-time', '180', '-A', UA, '-o', fn, url], check=True)
                time.sleep(1.5)
            for el in ET.parse(fn).getroot():
                if el.tag == 'node': nodes[int(el.get('id'))] = (float(el.get('lat')), float(el.get('lon')), {t.get('k'): t.get('v') for t in el.findall('tag')})
                elif el.tag == 'way': ways[int(el.get('id'))] = ([int(q.get('ref')) for q in el.findall('nd')], {t.get('k'): t.get('v') for t in el.findall('tag')})
    xy = lambda i: ((nodes[i][1] - LON0) * MLON, -(nodes[i][0] - LAT0) * MLAT)
    arms = {}                                # node -> [(bearing, way's tags, the next node out)]
    for nd, t in ways.values():
        if t.get('highway') not in ROADS or t.get('area') == 'yes': continue
        for k, i in enumerate(nd):
            for o in (k - 1, k + 1):
                if 0 <= o < len(nd) and nd[o] in nodes and i in nodes:
                    (ax, az), (bx, bz) = xy(i), xy(nd[o])
                    # (a one-way street leading away brings no traffic to the junction: no arm to face)
                    away = t.get('oneway') in ('yes', '1') and o > k or t.get('oneway') == '-1' and o < k
                    arms.setdefault(i, []).append((math.degrees(math.atan2(bx - ax, -(bz - az))) % 360, away, half(t), nd[o]))
    inbox = lambda p: x0 < p[0] < x1 and z0 < p[1] < z1
    signals, stops, skipped = [], [], 0
    for i, (la, lo, t) in nodes.items():
        p = xy(i)
        if not inbox(p): continue
        if t.get('highway') == 'traffic_signals':
            A = arms.get(i, [])
            if len(A) >= 3:
                b = sorted([round(a[0]), a[2], 1 if a[1] else 0] for a in A)
            elif len(A) == 2:
                # a node on an approach: the signal faces the traffic coming to the stop line
                # (traffic_signals:direction: forward = along the way; without it, both ways)
                b = sorted([round(a[0]), a[2], 1 if a[1] else 0] for a in A)
            else: skipped += 1; continue
            if any(not q[2] for q in b): signals.append([round(p[0], 1), round(p[1], 1), b])
        elif t.get('highway') == 'stop':
            A = arms.get(i, [])
            if not A: skipped += 1; continue
            # the sign faces the traffic it stops: coming along the way towards the nearer junction
            def junction_dist(a):
                j, prev, dist = a[3], i, 0
                for _ in range(12):
                    dist += math.dist(xy(prev), xy(j))
                    if len(arms.get(j, [])) != 2: return dist
                    nxt = [q[3] for q in arms[j] if q[3] != prev]
                    if not nxt: return dist
                    prev, j = j, nxt[0]
                return 1e9
            near = min(A, key=junction_dist)
            stops.append([round(p[0], 1), round(p[1], 1), round((near[0] + 180) % 360), near[2]])
    out = dict(source='OpenStreetMap contributors (ODbL), read by tools/gen_signals.py', signals=signals, stops=stops)
    json.dump(out, open(os.path.join(ROOT, site, 'data', 'signals.json'), 'w'), separators=(',', ':'))
    print(len(signals), 'signals,', len(stops), 'stop signs,', skipped, 'skipped (on no street)')
    print('signal nodes by arms:', {k: sum(1 for s in signals if len(s[2]) == k) for k in sorted({len(s[2]) for s in signals})})


if __name__ == '__main__':
    main(sys.argv[1] if len(sys.argv) > 1 else 'gatech')
