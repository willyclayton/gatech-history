#!/usr/bin/env python3
"""The audit of what the model shows (docs/accuracy-plan.md, section 8; guidebook 4.21).

Every record of the catalogue has an evidence class (`evidenceOf` in gatech/js/catalog.js):

  picture  its outline comes from a registered map, plan or photograph of its own years
  dated    a source gives its year; the outline is today's
  seen     no recorded year: shown from the first map or photograph that has it, today's outline
  today    nothing before today's map shows it: shown only today
  rule     shown by a rule, not by a source of its own (the schematic West Hemphill houses;
           Home Park's houses before their own first evidence)

This tool counts them by precinct and era and lists what is to be checked against that era's
pictures, the unnamed map shapes first (the likeliest phantoms). What a check found is entered in
CHECKED below and acted on in gatech/js/data/history.js (MAP_AUDIT).

Usage:  node tools/dump_catalog.mjs gatech --audit > /tmp/audit.json
        python3 tools/gen_audit.py gatech /tmp/audit.json      (writes tools/data/audit_report.md)
        node tools/dump_catalog.mjs gatech --grounds > /tmp/grounds.json
        python3 tools/gen_audit.py gatech /tmp/audit.json /tmp/grounds.json   (with the tracks, pools and fields)
"""
import collections
import json
import os
import sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))

# the precincts of the accuracy plan (section 5), as boxes in the frame (x east, z south, metres
# from Tech Tower): rough, for counting; the first that holds a record's centre takes it
PRECINCTS = {'gatech': [
    ('1 Grant Field and its edges', (130, -150, 290, 175)),
    ('2 The Hill', (-130, -130, 130, 175)),
    ('3 East dormitories, Techwood Drive, Techwood and Clark Howell Homes', (290, -280, 460, 620)),
    ('4 Peters Park and the south-west corner', (-130, -290, 290, -130)),
    ('5 North of Third Street', (-130, -1000, 460, -290)),
    ('6 West of Cherry Street', (-575, -1000, -130, 175)),
    ('7 West Campus and West Hemphill', (-1250, -1000, -575, 175)),
    ('8 The city round the campus', (-1e9, -1e9, 1e9, 1e9)),
]}
ERAS = [(1885, 1899), (1900, 1919), (1920, 1945), (1946, 1969), (1970, 1999), (2000, 2026)]
CLASSES = ['picture', 'dated', 'seen', 'today', 'rule']

# What a look at the pictures found (3 December 2026): the four USGS editions (tools/gen_topo.py)
# and Fulton County's photographs of 2000-2015, a window round each shape (photographs fetched in
# the rectangle's own shape, see gen_aerial.py `fetch`). Each entry says what was seen and, after
# "Next:", what the model should do; "ACTED ON" says what was done after a second look and a second
# reading (4 December 2026, guidebook 4.21.1: MAP_AUDIT in gatech/js/data/history.js).
CHECKED = {'gatech': {
    'map-t1': 'a church (cross) on all four editions; a car park on its ground on the photograph of 2000. Holds',
    'map-t2': 'a church (cross) on the editions of 1954, 1973 and 1983. Holds',
    'map-t3': 'on all four editions; a scrapyard on its ground in 2000. Holds',
    'map-t4': 'on all four editions; open ground in 2000. Holds',
    'map-t5': 'a church (cross) on all four editions; a building site in 2000 (Midtown Center, 2001). Holds',
    'map-t12': 'on the Sanborn map of 1911 and the edition of 1954; Weber SST I (1968) on its ground. Holds',
    'map-t14': 'a small shed on the edition of 1954 only. Holds',
    'map-t15': 'a small shed on the editions of 1954 and 1968. Holds',
    'map-t16': 'DUPLICATE: the map\'s church at North Avenue and Peachtree Street is North Avenue Presbyterian Church, which the model already shows (r4271534, from 1900) in today\'s outline: two buildings drawn on one 1954-1984. ACTED ON 4 December 2026 (read twice: the photographs of 2000 and 2003 show the one building where the maps draw two blocks): not drawn (MAP_AUDIT drop)',
    'map-t17': 'DUPLICATE: the east half of the same church (see map-t16). ACTED ON 4 December 2026: not drawn (MAP_AUDIT drop)',
    'map-t18': 'a church (cross) on all four editions, but the shape took in the staff of the map\'s cross (a narrow stem on its north side, x -1050..-1043, z 485..503, over the street); a car park in 2000 and 2003. ACTED ON 4 December 2026 (read twice: the building\'s own north wall at z 503-505): outlined without the stem (MAP_AUDIT ring)',
    'map-t19': 'on all four editions; rows of flats on its ground in 2000. Holds',
    'map-t20': 'ENDED TOO EARLY: first on the edition of 1983; a building stands on it on the photographs of 2000 and 2003; by 2005 only its north block is left (x -228..-208, z -873..-851), a building site round it; that block stands in 2006, gone (a lawn) in 2007. ACTED ON 4 December 2026 (read twice): split at the block\'s south wall (z -851): the south and west part shown until 2003, gone by 2005; the north block is map-t20-n (MAP_AUDIT split). Left: the map\'s west edge is 3.5-5.5 m west of the roof (second reading only)',
    'map-t20-n': 'the north block of map-t20, which stood on alone on the photographs of 2005 and 2006. ACTED ON 4 December 2026 (read twice): shown until 2006, gone by 2007 (a lawn on the photograph of 2007)',
    'map-t21': 'ENDED TOO EARLY, and is part of Neely: the block north of the reactor dome; stands on every photograph 2000-2012, gone by 2015 (Wikipedia: the reactor building torn down after 1999, "the remainder removed as of 2015"). ACTED ON 4 December 2026 (read twice): shown until 2012, gone by 2015; the card says it was part of the Neely centre (MAP_AUDIT). Left: the map\'s outline covers only the north half of the building (to z -777; the roof reaches -765, its east wing -760) and lies 5 m west of it (both readings; the wing\'s west edge differs, -312 or -306); the campus map of 1972 draws it, so it could appear from 1972 (Opus task 10)',
    'map-t22': 'ENDED TOO EARLY, and is the Neely reactor: the round dome (about 25 m across, centre near -313, -750) stands on the photographs of 2000, 2003 and 2005, gone by 2007. ACTED ON 4 December 2026 (read twice: the dome stands on that of 2006 too): not drawn (MAP_AUDIT drop); the dome is lost-neely',
    'map-t23': 'ENDED TOO EARLY: a building (its roof broken up) stands on the photographs of 2000-2008; gone by 2010 (open ground crossed by paths). ACTED ON 4 December 2026 (read twice): shown until 2008, gone by 2010. Left: the outline is the 1983 purple blob, about 5 m past the roof on the west and short of its north and east corners (the roof about 33 x 30 m, turned 35 degrees); not re-outlined',
    'map-t24': 'already gone: cleared ground on the photograph of 2000 (the model kept it to 2002). ACTED ON 4 December 2026 (read twice): gone by 2000',
    'map-t25': 'ENDED TOO EARLY: a dark-roofed building stands on the photographs of 2000-2008; gone by 2010 (cleared ground). ACTED ON 4 December 2026 (read twice): shown until 2008, gone by 2010. Left: the outline covers about half the roof (the map\'s lettering is printed over the purple and the tracing left its dark pixels out; the roof about 37 x 30 m, turned 35 degrees); not re-outlined',
    'map-t27': 'a building on the photograph of 2000; the Ford ES&T Building by 2005. Holds',
    'map-t28': 'a building on the photographs of 2000 and 2003; the Klaus building going up in 2005. Holds',
    'lost-elecres': 'NEW 4 December 2026 (read twice): the Electronics Research Building on the USGS shape at -345, -661 (gen_topo.py `keep`): the Alumnus of November/December 1964 puts it "just south of the Frank H. Neely Nuclear Research Center", and the Marcus Nanotechnology Building was built on its site (Wikipedia); the only building on that site on the photographs of 2000-2006; Fact Books building 79, 1965 (Wikipedia: 1966), to the edition of 2007; a building site on the photograph of 2007. Outline from the roof on the photograph of 2000 (both readings within 1.5 m), not the map\'s, which is turned 3.6 degrees and falls 3-7 m short',
    'map72-du72': 'a house of the campus map of 1972; the present house on its ground in 2000. Holds',
    'lost-neely': 'WRONG BUILDING: drawn on the USGS shape at -345, -661 (gen_topo.py `keep` names it Neely), but that is the large flat-roofed block that stood until 2005-07, the Electronics Research Building (1966) on whose site the Marcus Nanotechnology Building went up (Wikipedia, Marcus Nanotechnology Building); the reactor is map-t22 and its block map-t21. ACTED ON 4 December 2026 (read twice): Neely is the dome, a circle fitted on the photograph of 2000 (centre -312.75, -745.7, 25.4 m across; the second reading 26 m), 1963 (Fact Books, 87) until 2006, gone by 2007; one floor with plain walls (the Blue Print\'s photograph of 1974 shows no windows; Wikipedia: one floor); the block is map-t21; the shape at -345, -661 is lost-elecres. Left: the dome\'s proportions (renderer, Fable)',
}}


def main():
    site = sys.argv[1] if len(sys.argv) > 1 else 'gatech'
    recs = json.load(open(sys.argv[2] if len(sys.argv) > 2 else '/tmp/audit.json'))
    P = PRECINCTS[site]
    def prec(r):
        for name, (x0, z0, x1, z1) in P:
            if x0 <= r['cx'] < x1 and z0 <= r['cz'] < z1: return name
    mains = [r for r in recs if not r['partOf'] and not r['hidden']]
    out = ['# The audit: how each building on the map is known', '',
           'Made by `tools/gen_audit.py` from the catalogue as the page builds it (`node tools/dump_catalog.mjs gatech --audit`).',
           'The classes are in the tool\'s head and in the accuracy plan, section 8. Parts of buildings and hidden records are left out.', '']
    n = collections.Counter(r['ev'] for r in mains)
    out += ['## Totals', '', '| class | records |', '|---|---|'] + [f'| {c} | {n[c]:,} |' for c in CLASSES] + [f'| all | {len(mains):,} |', '']
    out += ['## By precinct and era', '',
            'Records standing at some time in the era (a record counts in every era it stands in).', '']
    for name, _ in P:
        rs = [r for r in mains if prec(r) == name]
        out += [f'### {name}', '', '| era | ' + ' | '.join(CLASSES) + ' |', '|---|' + '---|' * len(CLASSES)]
        for a, b in ERAS:
            c = collections.Counter(r['ev'] for r in rs if r['built'] <= b and (r['gone'] is None or r['gone'] > a))
            out.append(f'| {a}–{b} | ' + ' | '.join(str(c[k]) for k in CLASSES) + ' |')
        out.append('')
    # the unnamed map shapes
    ch = CHECKED.get(site, {})
    shapes = [r for r in mains if r['from'] in ('map', 'map72')]
    out += ['## Map shapes without a name (checked first)', '',
            'Shapes the USGS maps (or the campus map of 1972) draw where nothing stands today. Each was looked at on the',
            'four editions and on the county\'s photographs of 2000–2022.', '',
            '| id | where | shown | found |', '|---|---|---|---|']
    for r in sorted(shapes, key=lambda r: r['id']):
        out.append(f"| {r['id']} | {r['cx']}, {r['cz']} | {r['built']}–{r['gone'] or 'today'} | {ch.get(r['id'], 'not looked at yet')} |")
    byid = {r['id']: r for r in mains}
    for k in sorted(k for k in ch if not any(r['id'] == k for r in shapes)):
        r = byid.get(k)
        out.append(f"| {k} | {r['cx']}, {r['cz']} | {r['built']}–{r['gone'] or 'today'} | {ch[k]} |" if r else f'| {k} | | no longer shown | {ch[k]} |')
    out.append('')
    # by rule
    rule = [r for r in mains if r['ev'] == 'rule']
    c = collections.Counter(('schematic' if r['schematic'] else r['nbhd']) for r in rule)
    out += ['## Shown by a rule', '',
            f"- {c['schematic']:,} schematic houses of the West Hemphill neighbourhood (pattern and years 1905–1965 from the neighbourhood's history, not from a picture of each house): to be replaced precinct by precinct, as on Sanborn sheet 57.",
            f"- {c['homepark']:,} houses of Home Park shown from 1925 (the neighbourhood was built up from 1901); each one's own first evidence is the year the switch \"only what a source shows\" uses.", '']
    own = collections.Counter(r['own'] for r in rule if r['nbhd'])
    if own: out += ['Home Park\'s houses by their own first evidence: ' + ', '.join(f'{y}: {k}' for y, k in sorted(own.items(), key=lambda t: (t[0] or 0))) + '.', '']
    # campus records without a date
    for cls, title, note in (('seen', 'Georgia Tech\'s buildings without a recorded year', 'Shown from the first map or photograph that has them; a year from the Fact Books, the plans or the Archives would replace it.'),
                             ('today', 'Georgia Tech\'s buildings shown only today', 'Nothing before today\'s map shows them.')):
        rs = [r for r in mains if r['ev'] == cls and r['campus']]
        out += [f'## {title} ({len(rs)})', '', note, '', '| precinct | id | name | no. | shown from | by |', '|---|---|---|---|---|---|']
        for r in sorted(rs, key=lambda r: (prec(r), r['built'], r['id'])):
            out.append(f"| {prec(r).split(' ')[0]} | {r['id']} | {r['name'] or '(no name)'} | {r['num']} | {r['built']} | {r['seenHow'] or '-'} |")
        out.append('')
    # things on the ground that are not buildings (gatech/js/grounds.js; guidebook 4.24)
    if len(sys.argv) > 3:
        gs = json.load(open(sys.argv[3]))
        kinds = ['track', 'pool', 'field', 'pitch', 'turf', 'court']
        evs = ['record', 'photo', 'map', 'placed', 'rule', 'none']
        c = collections.Counter((g['kind'], g['ev']) for g in gs)
        out += ['## Things on the ground that are not buildings', '',
                'From `node tools/dump_catalog.mjs gatech --grounds`. record: a written source gives the year; photo: shown from',
                'the first aerial photograph that has it; map: on today\'s map only, shown from today; placed: put where a text',
                'says, its shape not from a picture; rule: no source, the renderer\'s rule (a track from the early 1960s, a pool',
                'from 1950); none: on today\'s map and drawn as plain lawn or paving in every year (nothing shown to date).', '',
                '| kind | ' + ' | '.join(evs) + ' | all |', '|---|' + '---|' * (len(evs) + 1)]
        for k in kinds:
            out.append(f'| {k} | ' + ' | '.join(str(c[(k, e)]) for e in evs) + f' | {sum(c[(k, e)] for e in evs)} |')
        out += ['', '### Shown by a rule, the largest first', '', '| id | kind | where | m² | shown from |', '|---|---|---|---|---|']
        for g in sorted((g for g in gs if g['ev'] == 'rule'), key=lambda g: -g['area'])[:40]:
            out.append(f"| {g['id']} | {g['kind']} | {g['cx']}, {g['cz']} | {g['area']} | {g['from']} (rule) |")
        out.append('')
    fn = os.path.join(ROOT, 'tools', 'data', 'audit_report.md')
    open(fn, 'w').write('\n'.join(out) + '\n')
    print(fn, len(mains), dict(n))


if __name__ == '__main__':
    main()
