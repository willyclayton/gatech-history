#!/usr/bin/env python3
"""gatech/data/airread.json from the photographs read by eye by two readers (guidebook 4.29.7).

tools/data/airread_readings.json holds both readings, the second made without seeing the first, with
decoys among its outlines. Only what the two agree on is written:
  s49    ids that stood on the aerial survey of 1 March 1949 (both: the same building)
  first  id: [first county photograph that shows it, the last before it without it] (both: no overlap lost)
  gone   id: [last photograph with it, first without it] of records the site showed as standing
  none   ids of outlines with no building on any photograph of 2000-2022 (both)
  lost   demolished buildings the site lacked, with their OpenStreetMap outline
Where the readings overlap but differ, the wider interval is kept; where they contradict, nothing is written.

  python3 tools/gen_airread.py        (then the audit and tools/stamp.py)
"""
import json, os
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
R = json.load(open(ROOT + '/tools/data/airread_readings.json'))
rep = {}
def note(k, i): rep.setdefault(k, []).append(i)

def span(a, b):
    """two (with, without) pairs of years, either side may be None: the wider of the two, if they meet"""
    if None in a or None in b: return None
    lo, hi = sorted(a), sorted(b)
    if max(lo[0], hi[0]) >= min(lo[1], hi[1]): return None          # they contradict each other
    return min(lo[0], hi[0]), max(lo[1], hi[1])

out = {'s49': [], 'first': {}, 'gone': {}, 'none': [], 'lost': []}
for i, (a, b) in R['s49'].items():
    if a == b == 'same': out['s49'].append(i)
    else: note('1949 not agreed', i)
for i, (a, b) in R['first'].items():
    if a == b: out['first'][i] = [a[1], a[0] or 0]
    else:
        s = span(a, b)
        if s: out['first'][i] = [s[1], s[0]]
        else: note('first photograph not agreed', i)
for i, (a, b, seen) in R['gone'].items():
    if b == 'never' and a[0] is None: out['none'].append(i)
    elif b == 'never' or not a or not b: note('gone not agreed', i)
    else:
        s = span(a, b)
        if s:
            out['gone'][i] = list(s)
            if seen: out['first'].setdefault(i, [min(seen, s[0]), 0])      # (it stood by its first photograph)
        else: note('gone not agreed', i)
for d in R['lost']:
    s = span(d['a'], d['b'])
    if not s: note('demolished not agreed', d['id']); continue
    out['lost'].append({'id': d['id'], 'ring': d['ring'], 'first': d['first'], 'before': d['before'], 'last': s[0], 'goneBy': s[1], 'osm': 1})
json.dump(out, open(ROOT + '/gatech/data/airread.json', 'w'), separators=(',', ':'))
print({k: len(v) for k, v in out.items()}, '| left out:', {k: len(v) for k, v in rep.items()})
