#!/usr/bin/env python3
"""Search the archives that answer from here, for a building's year or story (docs/sources-survey.md).

  python3 tools/find_source.py paper '"Georgia School of Technology" dormitory' [n]   every page on archive.org (newspapers, books)
  python3 tools/find_source.py items 'title:(atlanta "city directory")' [n]           archive.org's catalogue
  python3 tools/find_source.py dlg 'Sparks Hall' [n]                                  Digital Library of Georgia, with its full texts
  python3 tools/find_source.py gsu PlanATL 'urban redevelopment' [n]                  a Georgia State collection
  python3 tools/find_source.py get URL                                                fetch once, print the file's path

A hit is a lead, never a source: snippets join separate stories. Open the page and read it.
One request every two seconds to a host; answers are kept in tools/.sources-cache/ (not in the
repository). Never put a person's name or address from this project in a query.
"""
import hashlib, json, os, re, subprocess, sys, time, urllib.parse as u

CACHE = os.path.join(os.path.dirname(os.path.abspath(__file__)), '.sources-cache')
UA = '3d-spots-history-tool/1.0 (static map research; generic client)'


def get(url):
    os.makedirs(CACHE, exist_ok=True)
    f = os.path.join(CACHE, hashlib.sha1(url.encode()).hexdigest()[:20])
    for wait in (0, 12, 24):
        if os.path.exists(f) and os.path.getsize(f):
            return f
        time.sleep(wait)
        r = subprocess.run(['curl', '-sSL', '--fail', '-m', '90', '-A', UA, '-o', f + '.part', url], capture_output=True, text=True)
        time.sleep(2)
        if r.returncode == 0:
            os.replace(f + '.part', f)
    if not os.path.exists(f):
        sys.exit(f'no answer: {url}\n{r.stderr.strip()}')
    return f


def ask(url):
    return json.load(open(get(url)))


def line(*a):
    print(' | '.join(re.sub(r'\s+', ' ', str(x or '')) for x in a))


def main():
    if len(sys.argv) < 3:
        sys.exit(__doc__)
    what, q = sys.argv[1], sys.argv[2]
    n = sys.argv[-1] if len(sys.argv) > 3 and sys.argv[-1].isdigit() else '10'
    if what == 'get':
        print(get(q))
    elif what == 'paper':
        h = ask('https://archive.org/services/search/beta/page_production/?service_backend=fts&page=1&hits_per_page=' + n + '&user_query=' + u.quote(q))['response']['body']['hits']
        print(h['total'], 'hits')
        for x in h['hits']:
            line(x['fields'].get('identifier'), ' // '.join(sum((x.get('highlight') or {}).values(), []))[:420])
    elif what == 'items':
        r = ask('https://archive.org/advancedsearch.php?output=json&fl=identifier,title,year&rows=' + n + '&q=' + u.quote(q))['response']
        print(r['numFound'], 'items')
        for d in r['docs']:
            line(d['identifier'], str(d.get('title'))[:110], d.get('year'))
    elif what == 'dlg':
        r = ask('https://dlg.usg.edu/records.json?' + u.urlencode({'q': q, 'per_page': n}))['response']
        print(r['pages']['total_count'], 'records')
        for d in r['docs']:
            line('https://dlg.usg.edu/record/' + d['id'], '; '.join(d.get('dc_date') or []), (d['title'] or '')[:90], '; '.join(d.get('dcterms_description') or [])[:300])
            t = d.get('fulltext') or ''
            for m in list(re.finditer(re.escape(q.strip('"')), t, re.I))[:3]:
                line('    ', t[max(0, m.start() - 150):m.end() + 200])
    elif what == 'gsu':
        r = ask(f'https://digitalcollections.library.gsu.edu/digital/api/search/collection/{q}/searchterm/{u.quote(sys.argv[3])}/maxRecords/{n}')
        print(r['totalResults'], 'items')
        for i in r['items']:
            line(f"{i['collectionAlias']}:{i['itemId']}", (i.get('title') or '')[:110])
    else:
        sys.exit(__doc__)


main()
