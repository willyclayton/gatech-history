#!/usr/bin/env python3
"""The streets of the atlas of 1928 that the model has from no other source, and until when each stretch was there.

Lines and ends are read by eye (tools/data/atlas1928_streets.txt): the lines off the registered sheets, the ends off the aerial photograph of 1 March 1949,
the USGS maps of 1954, 1968, 1973 and 1983 and the county's photographs, each with the lines laid over it. A street is shown through the last source that has
it (WHY). Reading the maps by program, as gen_streets.py does, was tried first: it made patches of single streets, 30 m to one year and 30 m to another.
A street of today's map on the same line that starts in a later year takes over in that year (ROADS.json: the model's roads with their years,
[{y0, y1, w, walk, name, p}] in metres, from app.blueprint.roads); one not yet there when the last source ends is waited for only where the end says `today`.
The other way round, tools/data/atlas1928_late.txt lists today's streets that the atlas has not, by box, with the first source that has them: those stretches of
today's map (gatech/data/osm.json) wait for that year (main.js puts them with the ones the USGS maps date).
Writes `streets` and `late` into gatech/data/atlas1928.json (gen_atlas28.py keeps them).
Usage:  python3 tools/gen_atlas28_streets.py ROADS.json
"""
import json, math, os, re, sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
WHY = {1936: 'Techwood Homes', 1941: 'Clark Howell Homes', 1949: 'not on the aerial photograph of 1949', 1950: 'last on the aerial photograph of 1949', 1951: 'the expressway',
       1952: 'the Architecture Building', 1955: 'last on the USGS map of 1954', 1969: 'last on the USGS map revised in 1968', 1974: 'last on the USGS map revised in 1973',
       1973: 'Ferst Drive, on the USGS map revised in 1973',
       1984: 'last on the USGS map revised in 1983', 2001: 'last on the aerial photograph of 2000'}


def main():
    roads = [r for r in json.load(open(sys.argv[1])) if not r['walk'] and r['y1'] > 2020 and r['y0'] > 1929]
    def later(x, z, dx, dz):
        """The first later year in which a street of today's map runs along here."""
        best = None
        for r in roads:
            for (ax, az), (bx, bz) in zip(r['p'], r['p'][1:]):
                L = math.hypot(bx - ax, bz - az)
                if L < .1 or abs((bx - ax) * dx + (bz - az) * dz) / L < .94: continue
                t = max(0, min(1, ((x - ax) * (bx - ax) + (z - az) * (bz - az)) / L ** 2))
                if math.hypot(ax + (bx - ax) * t - x, az + (bz - az) * t - z) < 6: best = min(best or 9999, r['y0']); break
        return best
    out, tot = [], {}
    for l in open(os.path.join(ROOT, 'tools/data/atlas1928_streets.txt')):
        if l[0] == '#' or '|' not in l: continue
        name, w, p, ends = l.split('|'); old = name.strip().endswith('+'); name = name.strip().rstrip('+ ')
        w, _, first = w.partition('@'); first = int(first or 1928)
        P = [tuple(map(float, q.split(','))) for q in p.split()]; rules = [re.match(r'\s*(\w+)(?: ([xz])([<>])(-?\d+))?\s*$', e).groups() for e in ends.split(',')]
        def end(x, z, dx, dz):
            y = next(y for y, a, o, v in rules if not a or ((x if a == 'x' else z) < float(v)) == (o == '<'))
            t = later(x, z, dx, dz)
            if y == 'today': return (t, 'the street of today') if t else (1950, WHY[1950])
            return (t, 'the street of today') if t and t <= int(y) else (int(y), WHY[int(y)])
        runs = []   # [end, points], cut to half a metre where the end changes
        for (ax, az), (bx, bz) in zip(P, P[1:]):
            L = math.hypot(bx - ax, bz - az); n = max(1, round(L)); d = ((bx - ax) / L, (bz - az) / L); q = lambda t: (round(ax + (bx - ax) * t, 1), round(az + (bz - az) * t, 1))
            for i in range(n):
                e = end(*q((i + .5) / n), *d)
                if not runs or runs[-1][0] != e: runs.append([e, [q(i / n)]])
                if i == n - 1: runs[-1][1].append(q(1))
                else: runs[-1][2:] = [q((i + 1) / n)]
                if i == n - 1: runs[-1][2:] = []
        length = lambda r: sum(math.dist(a, b) for a, b in zip(r, r[1:]))
        runs = [[e, r[0] + ([r[1]] if len(r) > 1 and r[1] != r[0][-1] else [])] for e, *r in runs]
        # (a piece under 12 m between two others is where today's line crosses, not a stretch of its own)
        keep = []
        for r in runs:
            if keep and (length(r[1]) < 12 or keep[-1][0] == r[0]): keep[-1][1] += r[1][1:]
            elif keep and length(keep[-1][1]) < 12: r[1] = keep.pop()[1] + r[1][1:]; keep.append(r)
            else: keep.append(r)
        for (g, why), q in keep:
            o = {'name': name, 'w': float(w), 'y': first, 'gone': g, 'why': why, 'src': 'City of Atlanta atlas of 1928' if first == 1928 else f'aerial photograph of {first}', 'p': q}
            if old: del o['y']
            out.append(o); tot[g] = tot.get(g, 0) + length(q)
    f = os.path.join(ROOT, 'gatech/data/atlas1928.json'); D = json.load(open(f)); D['streets'] = out; D['late'] = late(); json.dump(D, open(f, 'w'), separators=(',', ':'), ensure_ascii=False)
    print(len(out), 'stretches; metres by the first year without them:', {k: round(v) for k, v in sorted(tot.items())})


def late():
    osm = json.load(open(os.path.join(ROOT, 'gatech/data/osm.json'))); S = osm['scale']; out = []
    ways = [(r.get('name', ''), [(x / S, z / S) for x, z in r['p']]) for r in osm['roads'] if re.match('trunk|primary|secondary|tertiary|residential|unclassified|living_street', r['c']) and not r.get('tunnel')]
    for l in open(os.path.join(ROOT, 'tools/data/atlas1928_late.txt')):
        if l[0] == '#' or '|' not in l: continue
        y, nm, box, _ = l.split('|'); a, b, c, d = map(float, box.split(',')); m = 0
        for name, p in ways:
            if not name.startswith(nm.strip()): continue
            run = []
            for (ax, az), (bx, bz) in zip(p, p[1:]):
                n = max(1, math.ceil(math.hypot(bx - ax, bz - az) / 2)); at = lambda t: (ax + (bx - ax) * t, az + (bz - az) * t)
                for i in range(n):
                    x, z = at((i + .5) / n)
                    if a < x < c and b < z < d: run = run or [[at(i / n)]]; run[-1].append(at((i + 1) / n)) if run[-1][-1] == at(i / n) or math.dist(run[-1][-1], at(i / n)) < .01 else run.append([at(i / n), at((i + 1) / n)])
            for q in run:
                q = [q[0]] + [v for u, v, w in zip(q, q[1:], q[2:]) if abs((v[0] - u[0]) * (w[1] - v[1]) - (v[1] - u[1]) * (w[0] - v[0])) > .01] + [q[-1]]
                m += sum(math.dist(u, v) for u, v in zip(q, q[1:])); out.append([int(y), name, [round(v * 10) for pt in q for v in pt]])
        print(f'late {y.strip()} {box.strip():28} {m:5.0f} m' + ('   NOTHING THERE' if not m else ''))
    return out


if __name__ == '__main__': main()
