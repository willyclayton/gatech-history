#!/usr/bin/env python3
"""The stories on the buildings' cards (guidebook 6.41).

Reads tools/data/lore.json: the stories as written and checked, each with the words of its
source (`quote`), which stay in the repository and are not sent to the visitor. Refuses the whole
set if one is not fit to show, and writes <site>/data/lore.json with each story's place by name.

Usage:  node tools/dump_catalog.mjs gatech --page > page.json
        python3 tools/gen_lore.py gatech page.json
"""
import collections, json, os, re, sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
KINDS, SURE = {'history', 'architecture', 'lore'}, {'source says', 'legend', 'disputed'}
# places of the list that are not one building (places.js, grounds.js)
PLACES = {'stadium': 'Grant Field', 'techwood': 'Techwood Homes', 'clarkhowell': 'Clark Howell Homes', 'westhemphill': 'West Hemphill',
          'campanile': 'Kessler Campanile', 'techgreen': 'Tech Green', 'russchandler': 'Russ Chandler Stadium'}
MOST, LONG = 2, 220      # stories on one building, characters in one: the owner's rule, no clutter


def main():
    site, page = sys.argv[1:3]
    recs = {r['id']: r for r in json.load(open(page))}
    src = json.load(open(os.path.join(ROOT, 'tools', 'data', 'lore.json')))
    bad, seen, out = [], set(), []
    for i, s in enumerate(src):
        def no(why):
            bad.append(f'{i} {s.get("at")} "{s.get("head")}": {why}')
        r = recs.get(s['at'])
        if not r and s['at'] not in PLACES: no('no such place')
        for k in ('head', 'text', 'src', 'url', 'quote'):
            if not str(s.get(k) or '').strip(): no(f'no {k}')
        if s['kind'] not in KINDS or s['sure'] not in SURE: no('kind or sure')
        if s.get('y') is not None and not (isinstance(s['y'], int) and 1700 < s['y'] <= 2026): no('year')     # (none: the source gives none)
        if s.get('y2') and (not s.get('y') or s['y2'] < s['y']): no('y2 before y')
        if len(s['text']) > LONG or len(s['head']) > 45: no('too long')
        if not s['url'].startswith('https://'): no('url')
        if re.search(r'[<>]|[—]', s['text'] + s['head']): no('markup or a dash')
        key = s['head'].lower()
        if key in seen: no('twice')
        seen.add(key)
        name = PLACES.get(s['at']) or (r or {}).get('name') or ''
        if not name: no('the building has no name')
        out.append({**{k: s[k] for k in ('at', 'kind', 'y', 'y2', 'head', 'text', 'src', 'url') if s.get(k)},
                    **({'sure': s['sure']} if s['sure'] != 'source says' else {}), 'place': name})
    for at, n in collections.Counter(s['at'] for s in out).items():
        if n > MOST: bad.append(f'{at}: {n} stories, at most {MOST}')
    if bad:
        sys.exit('\n'.join(bad))
    out.sort(key=lambda s: (s['at'], s.get('y') or 9999))
    p = os.path.join(ROOT, site, 'data', 'lore.json')
    json.dump({'stories': out}, open(p, 'w'), ensure_ascii=False, separators=(',', ':'))
    print(len(out), 'stories at', len({s['at'] for s in out}), 'places', dict(collections.Counter(s['kind'] for s in out)), os.path.getsize(p) // 1024, 'KB')


main()
