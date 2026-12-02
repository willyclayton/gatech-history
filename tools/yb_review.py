#!/usr/bin/env python3
"""Numbered contact sheets for reviewing the Yearbook by eye (yearbook/README.md, step 2).

  python3 tools/yb_review.py sheets OUT_DIR [1885-1929] [--new]
      One sheet of 20 pictures (5 x 4) per page, each tile numbered; OUT_DIR/index.tsv gives, per
      number: year, src, kind tab, caption, credit, local file. Reads gatech/data/yearbook.json
      (with --new instead only what is not in it yet: tools/.yb-cache/items/*.json and
      tools/.yb-cache/commons_candidates.json),
      skipping pictures already in a review (yearbook/findings/review-*.tsv).
      Hot-linked pictures (Wikimedia) are fetched once into tools/.yb-cache/remote/.
"""
import csv, hashlib, json, os, re, sys, time, urllib.parse, urllib.request
from PIL import Image, ImageDraw, ImageFont

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
UA = '3d-spots-history-tool/1.0 (static map research; generic client)'
# Wikimedia throttles clients without a contact: the public site's address (CLAUDE.md, as gen_commons.py)
UA_WM = '3d-spots-history-tool/1.0 (+https://willyclayton.github.io/3d-spots/; static map research)'
REMOTE = os.path.join(ROOT, 'tools', '.yb-cache', 'remote')
VERDICTS = os.path.join(ROOT, 'yearbook', 'findings', 'review-*.tsv')   # (the folder is what counts)
TILE, COLS, ROWS = 300, 5, 4


def reviewed():
    """Every picture already in a review (yearbook/findings/review-*.tsv)."""
    out = set()
    d = os.path.dirname(VERDICTS)
    for f in sorted(os.listdir(d)) if os.path.isdir(d) else []:
        if f.startswith('review-') and f.endswith('.tsv'):
            with open(os.path.join(d, f), newline='', encoding='utf-8') as fh:
                out |= {r['src'] for r in csv.DictReader(fh, delimiter='\t')}
    return out


def wm_thumb(src):
    """A Wikimedia file as a 330 px thumbnail on upload.wikimedia.org (a standard width; the
    thumb.wikimedia.org host is not reachable from the build machine, and originals are throttled)."""
    src = src.split('?')[0]
    m = re.search(r'/wikipedia/commons/(?:thumb/)?([0-9a-f])/([0-9a-f]{2})/([^/]+)', src)
    if not m: return src
    a, b, name = m.groups()
    t = f'https://upload.wikimedia.org/wikipedia/commons/thumb/{a}/{b}/{name}/330px-{name}'
    if name.lower().endswith(('.pdf', '.tif', '.tiff')): t = f'https://upload.wikimedia.org/wikipedia/commons/thumb/{a}/{b}/{name}/page1-330px-{name}.jpg'
    elif name.lower().endswith('.svg'): t += '.png'
    return t


def local(src):
    if not src.startswith('http'): return os.path.join(ROOT, 'gatech', src)
    os.makedirs(REMOTE, exist_ok=True)
    fn = os.path.join(REMOTE, hashlib.sha1(src.encode()).hexdigest()[:16] + '.jpg')
    if not os.path.exists(fn):
        u = wm_thumb(src)
        try:
            time.sleep(1.5)
            req = urllib.request.Request(u, headers={'User-Agent': UA_WM if 'wikimedia' in u else UA})
            data = urllib.request.urlopen(req, timeout=60).read()
            open(fn, 'wb').write(data)
        except Exception as e:
            print('fetch failed', u[:100], e); return None
    return fn


def pictures(new):
    yb = json.load(open(os.path.join(ROOT, 'gatech', 'data', 'yearbook.json')))['years']
    try: camp = {r['id'] for r in json.load(open('/tmp/cat.json')) if r.get('campus')}
    except Exception: camp = None
    # a card photograph of a building off campus never belongs (merge drops them too)
    out = [(int(y), r[1], r[0], r[3], r[4], r[7]) for y, rows in yb.items() for r in rows
           if not (r[7] and camp is not None and r[7] not in camp)]
    if new:
        have = {p[1] for p in out}
        d = os.path.join(ROOT, 'tools', '.yb-cache', 'items')
        for f in sorted(os.listdir(d)) if os.path.isdir(d) else []:
            for it in json.load(open(os.path.join(d, f))):
                if it['src'] not in have:
                    out.append((int(it['y']), it['src'], it['cat'], it['cap'], it['credit'], '')); have.add(it['src'])
        c = os.path.join(ROOT, 'tools', '.yb-cache', 'commons_candidates.json')
        if os.path.exists(c) and '--items-only' not in sys.argv:     # (--items-only: what is downloaded)
            for it in json.load(open(c)):
                if it['src'] not in have:
                    out.append((int(it['y']), it['src'], it['cat'], it['cap'], it['credit'], '')); have.add(it['src'])
    return sorted(out, key=lambda p: (p[0], p[1]))


def sheets(out_dir, years, new):
    os.makedirs(out_dir, exist_ok=True)
    done = reviewed()
    pics = [p for p in pictures(new) if years[0] <= p[0] <= years[1] and p[1] not in done]
    if new:     # only what is not yet in yearbook.json (the eras' sheets cover the rest)
        yb = json.load(open(os.path.join(ROOT, 'gatech', 'data', 'yearbook.json')))['years']
        old = {r[1] for rows in yb.values() for r in rows}
        pics = [p for p in pics if p[1] not in old]
    try: font = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', 26)
    except Exception: font = ImageFont.load_default()
    rows = []
    per = COLS * ROWS
    for s in range(0, len(pics), per):
        sheet = Image.new('RGB', (COLS * TILE, ROWS * TILE), 'white')
        dr = ImageDraw.Draw(sheet)
        for k, p in enumerate(pics[s:s + per]):
            n = s + k + 1
            fn = local(p[1])
            x, y = (k % COLS) * TILE, (k // COLS) * TILE
            if fn and os.path.exists(fn):
                try:
                    im = Image.open(fn).convert('RGB'); im.thumbnail((TILE - 8, TILE - 8))
                    sheet.paste(im, (x + (TILE - im.width) // 2, y + (TILE - im.height) // 2))
                except Exception: pass
            dr.rectangle([x, y, x + 70, y + 34], fill='black')
            dr.text((x + 5, y + 3), str(n), fill='yellow', font=font)
            rows.append([n, p[0], p[1], p[2], p[3], p[4], p[5], fn or ''])
        sheet.save(os.path.join(out_dir, f'sheet_{s // per + 1:03d}.jpg'), quality=80)
    with open(os.path.join(out_dir, 'index.tsv'), 'w', newline='', encoding='utf-8') as f:
        w = csv.writer(f, delimiter='\t')
        w.writerow(['n', 'year', 'src', 'tab', 'caption', 'credit', 'building', 'file'])
        w.writerows(rows)
    print(f'{len(rows)} pictures on {(len(rows) + per - 1) // per} sheets in {out_dir}')


if __name__ == '__main__':
    if len(sys.argv) < 3 or sys.argv[1] != 'sheets': sys.exit(__doc__)
    a = [x for x in sys.argv[3:] if not x.startswith('--')]
    yr = a[0] if a else '1885-2026'
    lo, _, hi = yr.partition('-')
    sheets(sys.argv[2], (int(lo), int(hi or lo)), '--new' in sys.argv)
