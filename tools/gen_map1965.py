#!/usr/bin/env python3
"""March 1965 from Georgia Tech's clearance map (guidebook 4.39).

The "Project Area Map" of the Georgia Tech Urban Redevelopment Area, GA. R-85 (Keck Engineering, March 1965;
Georgia State University Library, PlanATL 1696, in copyright: only what was read off it is here, never the
picture) draws every building then standing between Hemphill Avenue, Tenth Street, Marietta Street and North
Avenue. tools/data/map1965.json holds the reading:
  shapes   every building drawn, squared up, in the frame: `state` as the map marks it (deficient: black),
           `is` the record of the model it is, or `first` the year of the first picture with it (1928: half of
           a pair the atlas draws as one; 1949: the aerial
           photograph of 1 March 1949; else 1965, this map)
  stand    records of the model it proves standing; gone: records inside its area it does not draw;
  unclear  records in the corner by Means Street, where the map is unclear (left as they were)
  outline  records that take their outline from this map (the atlas of 1928 draws two houses as one there, or a few metres off;
           this map's outlines lie on the photograph of 1949); end49: gone by 1949, another building on the ground in that photograph

Writes gatech/data/map1965.json: python3 tools/gen_map1965.py
"""
import json, os
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
# records whose own evidence began later, or ended sooner, than this map: `by` it stood by then, `last` it stood until then, `ring` its outline here is the better one
OWN = {'w270006394': dict(by=1), 'map-t23': dict(by=1, ring=1), 'map-t21': dict(by=1, ring=1), 'map-t1': dict(ring=1), 'seen-coonwest49': dict(last=1, ring=1)}
# streets it draws that the USGS maps of 1968 and the older sources had ended sooner: a point on each stretch of the model's old streets (main.js looks for the stretch within 4 m)
STREETS_ON = {'Third Street, east part': (-322.6, -21.2), 'Third Street, west part': (-690, -165.3), 'Wallace Street': (-472.4, -46.3), 'Technical Place': (-360.8, 67.3), 'Tech Place, east end': (-304, 37), 'Turner Place': (-837, -638.5),
              'Fifth Street': (-585, -385), 'Fourth Street': (-593, -250.8), 'Guyton Street': (-643, -160), 'Oxford Avenue': (-723, -78), 'Oxford Street': (-660, -58), 'Tumlin Street': (-592.3, -280.5), 'Tifton Street': (-549, -200),
              'Fort Hood Place': (-884, -186), 'Frisco Street, south end': (-343.7, -50), 'State Street': (-411, -79.7), 'Atlantic Drive (Kontz Avenue)': (-286, -240), 'Ellis Alley': (-175.2, 276.2)}
# and streets it draws that nothing else had: name, width, line
STREETS = [('Frisco Street', 8, [(-343, -144), (-344, -86)]), ('Peachtree Place', 9, [(-400, -872), (-277, -872)]), ('Eighth Street', 9, [(-477, -771), (-407, -770)]),
           ('', 9, [(-275, -771), (-150, -771)]), ('', 6, [(-788, -768), (-810, -644)]), ('', 5, [(-345, -478), (-343, -384)])]
# the blocks it draws as house lots, shops and vacant ground (not the campus): today's walks and drives across them came with what was built there after
LOTS = [(-872, -655), (-790, -655), (-770, -830), (-690, -830), (-575, -770), (-575, -890), (-365, -890), (-365, -640), (-287, -620), (-287, -385), (-398, -375), (-262, -110), (-160, 85), (-140, 128), (-300, 122), (-400, 150), (-460, 170), (-560, 110), (-912, 100), (-912, -380), (-872, -420)]


def main():
    D = json.load(open(f'{ROOT}/tools/data/map1965.json'))
    at = {s['is']: s for s in D['shapes'] if 'is' in s}
    own = {k: {**{f: v[f] for f in ('by', 'last') if f in v}, **({'ring': at[k]['ring']} if v.get('ring') else {})} for k, v in OWN.items()}
    for k in D['outline']: own.setdefault(k, {})['ring'] = at[k]['ring']
    new = [[s['ring'], s['first']] + ([s['name']] if s.get('name') else []) for s in D['shapes'] if 'first' in s]
    out = dict(source=D['source'], stand=[k for k in D['stand'] if k not in OWN], gone=D['gone'], end49=D['end49'], new=new, own=own, streetsOn=[list(p) for p in STREETS_ON.values()],
               streets=[dict(name=n, w=w, y=1965, gone=1966.4, why='last on Georgia Tech’s clearance map of March 1965', src='Project Area Map R-85, March 1965', p=[list(q) for q in p]) for n, w, p in STREETS], lots=LOTS)
    json.dump(out, open(f'{ROOT}/gatech/data/map1965.json', 'w'), separators=(',', ':'))
    print({k: len(out[k]) for k in ('stand', 'gone', 'new', 'own')}, 'first in 1949:', sum(n[1] == 1949 for n in new))


if __name__ == '__main__':
    main()
