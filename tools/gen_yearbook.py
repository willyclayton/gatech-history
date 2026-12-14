#!/usr/bin/env python3
"""The Yearbook: pictures of each year that are not of one building (gatech/data/yearbook.json).

For every year 1885-today, a set of pictures a visitor can leaf through: students, teams,
events, campus views, front pages. Only material that is public domain or openly licensed, each
item with its source, credit and licence. Sources (each a stage; run them in any order, each
resumes from its cache, then `merge`):

  bp        The Blue Print yearbooks on SMARTech, 1908-1977, the volumes printed without a
            copyright notice (guidebook 4.9c-e): photographs found on the pages and cut out
            automatically (mid-tone areas: halftones, not type), with the caption printed under
            them when the OCR reads as words. Sections of advertisements, the index and the class
            portraits are skipped.
  alumnus   The Georgia Tech Alumnus (SMARTech) 1923-1977, issues without a notice: covers, and
            photographs cut out the same way.
  technique The Technique (SMARTech) 1911 to summer 1972, issues without a notice: the top of the
            front page (masthead and headlines), three issues a year. From autumn 1972 the paper
            prints "(c) The TECHNIQUE" in its staff box (TECH_NOTICE_FROM): nothing is taken.
  techphoto The Technique's own photographs from inside its issues, for a thin year before the
            notice (run it with the years: `techphoto 1963`): cut out in newsprint mode, each
            with its surroundings kept for the review (tools/.yb-cache/context/), and shown only
            when a review row keeps it (most are advertisements and dates' portraits).
  archive   Georgia Tech Archives photographs dated 1905 or earlier (unpublished, author unknown,
            more than 120 years old).
  usg       The University System's System Summary (Digital Library of Georgia, a state
            publication marked No Copyright - United States), 1965-1988: every photograph on a
            page naming Georgia Tech, and those cut by hand (USG_BY_HAND); shown only when a
            review row keeps it (most of the paper is the other campuses' news).
  clean     Drop cut-outs that are grids of class portraits (periodicity test) and every picture
            listed in tools/data/yearbook_reject.txt (files deleted, items removed).
  shrink    Bring every image to the size rules (680 px / 260 px, light blur, grayscale scans);
            idempotent: files already small enough are left alone.
  turn      Turn the pictures printed sideways upright (TURN: each looked at to choose the turn;
            a new cut-out is turned when it is cut); idempotent: a file is turned only while it
            still has the shape it was cut in.
  commons   Openly licensed photographs of Georgia Tech from 1978 on (Wikimedia Commons, Flickr
            CC), from the reviewed list tools/.yb-cache/commons_candidates.json (yearbook/sources/):
            downloaded once, saved at the size rules.
  merge     Everything above, plus the dated photographs already on the cards of CAMPUS buildings
            (histphotos, photos, commons, openverse; a building off campus never gives one), into
            gatech/data/yearbook.json, with the year's highlights (yearbook/highlights/*.json),
            and the coverage report tools/data/yearbook_report.md. The picture-by-picture review
            (yearbook/findings/review-*.tsv: keep, kind, score) drops what is not Georgia Tech, bad
            cut-outs and unreadable front pages, caps the kinds a year can be flooded with
            (portraits, posed groups, one building) and deals the All tab out kind by kind.
  all       bp, technique, archive, alumnus, usg, commons, clean, shrink, merge, in that order.

Item: {y, cat, src, thumb, cap, credit, lic, page}; cat is one of campus, life, sports, news.
yearbook.json: {fields, years: {year: [[cat, src, thumb, cap, credit, licence, page, building, kind]]},
highlights: {year: [[text, source, url], ...]}}.
Images: gatech/img/yb/<year>/<id>.jpg (at most 680 px) and <id>_s.jpg (260 px).

Usage:  node tools/dump_catalog.mjs gatech --full > /tmp/cat.json      (for merge's building names)
        python3 tools/gen_yearbook.py all                    (everything; hours: it resumes)
        python3 tools/gen_yearbook.py bp 1950-1960           (one stage, some years)
        python3 tools/gen_yearbook.py clean && python3 tools/gen_yearbook.py shrink && python3 tools/gen_yearbook.py merge
Guidebook 6.23 has the method, the rules and the pitfalls.
"""
import concurrent.futures as cf, json, os, re, subprocess, sys, time, urllib.parse
import numpy as np
from PIL import Image, ImageFilter
from scipy import ndimage

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
UA = '3d-spots-history-tool/1.0 (static map research; generic client)'
CACHE = os.path.join(ROOT, 'tools', '.yb-cache')
IMG = os.path.join(ROOT, 'gatech', 'img', 'yb')
REJECT = os.path.join(ROOT, 'tools', 'data', 'yearbook_reject.txt')
REPO = 'https://repository.gatech.edu/server/api'
# volumes that print a copyright notice (guidebook 4.9c, 4.9e): left out. 1974 prints it on its
# contents page in light type over a photograph, which the text search and a first look missed: its
# cut-outs were taken out on 4 December 2026 (guidebook 6.23.12). A notice volume's cut-outs are
# never merged, whatever an old cache holds (notice_volume)
BP_NOTICE = {1931, 1932, 1935, 1940, 1941, 1942, 1943, 1947, 1948, 1963, 1973, 1974, 1975, 1976, 1977}


# The Technique prints a notice from the autumn of 1972 to 1977: "©1972 The TECHNIQUE" in the staff
# box of 31 October 1972 (none in the box of 21 July 1972), "©1973, The TECHNIQUE" under the
# masthead, "©THE TECHNIQUE" in the staff box in 1975, "©Technique" with the date in the letters
# box in 1976 and 1977. It is small type on another page each year and the scans' OCR misses it in
# about half the issues (the staff box of 16 May 1975 was read by eye: the text has no "©"), so the
# text test alone let fifteen front pages through until 14 December 2026 (guidebook 6.23.14). No
# issue from September 1972 on is used, whatever its text says.
TECH_NOTICE_FROM = '1972-09'


def notice_volume(src):
    """A cut-out of a Blue Print that prints a copyright notice (img/yb/<year>/bp<year>_...), or
    of a Technique issue of the years it prints one (tech_<date>, tq<date>)."""
    m = re.match(r'img/yb/\d{4}/bp(\d{4})_', src)
    if m: return int(m.group(1)) in BP_NOTICE
    m = re.match(r'img/yb/\d{4}/(?:tech_|tq)(\d{4}-\d\d)', src)
    return bool(m) and m.group(1) >= TECH_NOTICE_FROM


BP_SKIP =re.compile(r'advert|index|\bads\b|senior|underclass|classes|graduates|juniors|sophomores|freshm|roster', re.I)
PER_VOLUME = 30      # photographs kept from one volume
PER_PAGE = 3


def sh(*a, **k):
    return subprocess.run(list(a), capture_output=True, text=True, **k)


def get_json(url):
    for t in range(5):
        r = sh('curl', '-sS', '-m', '90', '-A', UA, url)
        if r.returncode == 0:
            try: return json.loads(r.stdout)
            except ValueError: pass
        time.sleep(10 * (t + 1))
    raise RuntimeError('no answer: ' + url)


def download(url, out):
    for t in range(4):
        r = sh('curl', '-sS', '-m', '1800', '-A', UA, '-L', '-o', out, url)
        if r.returncode == 0 and os.path.getsize(out) > 1000: return True
        time.sleep(20 * (t + 1))
    return False


def category(section, cap=''):
    s = f'{section} {cap}'.lower()
    if re.search(r'athlet|sport|football|basketball|baseball|track|swim|tennis|golf|wrestl|team|varsity|coach|gym', s): return 'sports'
    if re.search(r'campus|building|hall\b|library|dormitor|quadrangle|scenic|views?\b|the hill\b|construction', s): return 'campus'
    return 'life'


# ------------------------------------------------------------------ finding photographs on a page
def find_photos(gray, news=False):
    """Boxes (x0, y0, x1, y1) of photographs on a page image (numpy, 0-255): halftones are
    mid-tone over large areas, type is black on white. `news`: a newspaper page (the Technique),
    whose paper is grey and whose columns of small type blur to a mid-tone at 45 dpi, so that
    whole columns were taken for photographs: a photograph there is what is well darker than the
    paper (75 levels, not 28) over a denser window, and a broadsheet's photographs are smaller
    parts of the page."""
    h, w = gray.shape
    paper = min(235.0, float(np.percentile(gray, 90)))      # the page's own paper (old paper is beige)
    mid = ((gray > (20 if news else 35)) & (gray < paper - (75 if news else 28))).astype(np.float32)
    k = max(9, w // 60)
    frac = ndimage.uniform_filter(mid, size=k)
    mask = frac > (0.6 if news else 0.42)
    mask = ndimage.binary_closing(mask, structure=np.ones((k, k)))
    mask = ndimage.binary_opening(mask, structure=np.ones((k, k) if news else (k // 2, k // 2)))
    lab, n = ndimage.label(mask)
    boxes = []
    for sl in ndimage.find_objects(lab):
        y0, y1, x0, x1 = sl[0].start, sl[0].stop, sl[1].start, sl[1].stop
        bw, bh = x1 - x0, y1 - y0
        if news and (bw * bh < 0.02 * w * h or bw < 0.12 * w or bh < 0.07 * h or (bw > 0.9 * w and bh > 0.9 * h)): continue
        if not news and (bw * bh < 0.04 * w * h or bw < 0.15 * w or bh < 0.1 * h): continue
        if bh > 1.9 * bw or bw > 4.5 * bh: continue      # a strip of class portraits; a rule
        fill = mask[y0:y1, x0:x1].mean()
        if fill < 0.6: continue
        # the binding's shadow or a page edge: a thin band along a side
        if (bw < 0.12 * w and (x0 < 0.03 * w or x1 > 0.97 * w)) or (bh < 0.1 * h and (y0 < 0.03 * h or y1 > 0.97 * h)): continue
        # a near-whole-page box that is mostly the scan's dark surround
        if bw > 0.97 * w and bh > 0.97 * h: continue
        # tone spread: a photograph has many grey levels; a tinted panel of type does not
        reg = gray[y0:y1, x0:x1]
        if np.percentile(reg, 90) - np.percentile(reg, 10) < 60: continue
        if grid_of_portraits(reg, paper): continue
        boxes.append((x0, y0, x1, y1, bw * bh))
    boxes.sort(key=lambda b: -b[4])
    return [b[:4] for b in boxes]


def gutters(white, min_run):
    """Runs of (near) all-white lines inside a box, not counting its edges."""
    runs, n = 0, 0
    for k, v in enumerate(white):
        if v: n += 1
        else:
            if n >= min_run and k - n > 0: runs += 1
            n = 0
    return runs


def grid_of_portraits(reg, paper):
    """A page of class portraits printed as one block: paper-white gutters both ways, at least
    three each (a collage's gutters do not run all the way across)."""
    white = reg > paper - 18
    cols = white.mean(0) > 0.85; rows = white.mean(1) > 0.85
    return gutters(cols, 1) >= 3 and gutters(rows, 1) >= 3


def periodic(img_path):
    """A grid of class portraits: its brightness repeats at a regular spacing both across and down
    (autocorrelation of the column and row means, detrended; collages score under 0.32, grids over 0.45)."""
    a = np.asarray(Image.open(img_path).convert('L')).astype(float)
    def per(p):
        if len(p) < 80: return 0.0
        p = p - np.convolve(p, np.ones(31) / 31, 'same'); p = p[15:-15]
        if p.std() < 1e-6: return 0.0
        p = (p - p.mean()) / p.std(); n = len(p)
        ac = np.correlate(p, p, 'full')[n - 1:] / n
        return float(ac[int(n * 0.06):int(n * 0.4)].max())
    return per(a.mean(0)) > 0.38 and per(a.mean(1)) > 0.38


def caption_under(pdf, p, box, scale, pw, ph):
    """The printed words just under (or over) a photograph: pdftotext's word boxes."""
    r = sh('pdftotext', '-f', str(p), '-l', str(p), '-bbox', pdf, '-')
    words = re.findall(r'<word xMin="([\d.]+)" yMin="([\d.]+)" xMax="([\d.]+)" yMax="([\d.]+)">([^<]*)</word>', r.stdout)
    m = re.search(r'<page width="([\d.]+)" height="([\d.]+)"', r.stdout)
    if not words or not m: return ''
    sx = float(m.group(1)) / pw; sy = float(m.group(2)) / ph
    x0, y0, x1, y1 = box[0] * sx, box[1] * sy, box[2] * sx, box[3] * sy
    lh = 0.05 * float(m.group(2))
    def band(a, b):
        ws = [(float(wy0), float(wx0), t) for wx0, wy0, wx1, wy1, t in words
              if float(wx0) >= x0 - 10 and float(wx1) <= x1 + 10 and a <= float(wy0) <= b]
        ws.sort()
        return ' '.join(t for _, _, t in ws)
    for a, b in ((y1, y1 + lh), (y0 - lh, y0)):
        t = re.sub(r'\s+', ' ', band(a, b)).strip()
        t = t.replace('&amp;', '&').replace('&quot;', '"').replace('&#39;', "'")
        letters = sum(c.isalpha() for c in t)
        real = [w for w in t.split() if re.fullmatch(r"[A-Za-z][a-z'’.,;:-]*|[A-Z][A-Z'.,-]+", w) and len(w) > 2]
        if len(t) >= 12 and letters > 0.72 * len(t) and len(real) >= 3: return t[:200]
    return ''


def save_jpeg(im, f, small):
    """Small files: at most 680 px (300 for the thumbnail), black-and-white scans saved as
    grayscale, and a light blur on the big one (a halftone's dots cost the most bytes)."""
    im = im.convert('RGB')
    a = np.asarray(im.resize((64, 64))).astype(int)
    gray = np.abs(a - a.mean(2, keepdims=True)).mean() < 6
    im.thumbnail((260, 260) if small else (680, 680))
    if not small: im = im.filter(ImageFilter.GaussianBlur(0.6))
    if gray: im = im.convert('L')
    im.save(f, quality=62 if small else 64, optimize=True, progressive=not small)


# Pictures printed sideways (their review notes say so), each looked at to choose the turn
# (guidebook 6.23.13): src -> (degrees counter-clockwise, the shape it was cut in). -90 is a
# clockwise quarter turn, for a picture whose top is at the left (90: its top at the right). The
# two class photographs of 1922 are upright already (only their pages were printed sideways).
TURN = {
    'img/yb/1924/alum50982_p10_78_87.jpg': (-90, 'tall'), 'img/yb/1924/alum50983_p11_88_85.jpg': (90, 'tall'),
    'img/yb/1925/alum50978_p8_36_72.jpg': (-90, 'tall'), 'img/yb/1925/alum50986_p6_62_87.jpg': (-90, 'tall'),
    'img/yb/1925/alum50987_p10_36_77.jpg': (-90, 'tall'), 'img/yb/1925/alum50987_p23_52_87.jpg': (-90, 'tall'),
    'img/yb/1925/alum50989_p14_21_44.jpg': (-90, 'tall'), 'img/yb/1926/alum50994_p10_77_90.jpg': (-90, 'tall'),
    'img/yb/1926/alum50995_p10_43_70.jpg': (-90, 'tall'), 'img/yb/1926/alum50995_p16_73_74.jpg': (-90, 'tall'),
    'img/yb/1926/alum50995_p6_83_78.jpg': (-90, 'tall'), 'img/yb/1926/alum50996_p11_47_90.jpg': (90, 'tall'),
    'img/yb/1927/alum51007_p14_40_18.jpg': (-90, 'tall'), 'img/yb/1927/bp1927_vol_p186_57_61.jpg': (-90, 'tall'),
}


def turn(_):
    """Turn the files of TURN that still have the shape they were cut in (src and thumbnail): an
    exact quarter turn, saved again at the same quality (without save_jpeg's second blur)."""
    n = 0
    for src, (deg, shape) in TURN.items():
        for q in (src, src.replace('.jpg', '_s.jpg')):
            p = os.path.join(ROOT, 'gatech', q); small = q.endswith('_s.jpg')
            if not os.path.exists(p): continue
            im = Image.open(p); im.load()
            if (im.height > im.width) != (shape == 'tall'): continue
            im.rotate(deg, expand=True).save(p, quality=62 if small else 64, optimize=True, progressive=not small); n += 1
    print('turned', n)


def save_crop(img, box, year, ident, pad=4):
    x0, y0, x1, y1 = box
    c = img.crop((max(0, x0 - pad), max(0, y0 - pad), min(img.width, x1 + pad), min(img.height, y1 + pad)))
    if f'img/yb/{year}/{ident}.jpg' in TURN: c = c.rotate(TURN[f'img/yb/{year}/{ident}.jpg'][0], expand=True)
    d = os.path.join(IMG, str(year)); os.makedirs(d, exist_ok=True)
    save_jpeg(c, os.path.join(d, ident + '.jpg'), False)
    save_jpeg(c, os.path.join(d, ident + '_s.jpg'), True)
    return f'img/yb/{year}/{ident}.jpg', f'img/yb/{year}/{ident}_s.jpg'


CONTEXT = False      # a stage sets it: keep each cut-out's surroundings for the review (usg, techphoto)


def context(img, bb, ident):
    """The cut-out with the printed words around it (tools/.yb-cache/context/<id>.jpg, never
    published): what the reviewer reads to tell whose photograph it is and to write its caption."""
    x0, y0, x1, y1 = bb; w, h = x1 - x0, y1 - y0
    c = img.crop((max(0, x0 - w // 3), max(0, y0 - h // 3 - 60), min(img.width, x1 + w // 3), min(img.height, y1 + h // 2 + 120))).convert('L')
    c.thumbnail((900, 900))
    d = os.path.join(CACHE, 'context'); os.makedirs(d, exist_ok=True)
    c.save(os.path.join(d, ident + '.jpg'), quality=70)


def photos_from_pdf(pdf, year, prefix, section, maxn, dpi=110, pages=None, cover=False, BACK=1.0, news=False):
    """Cut the photographs out of a PDF; returns [(src, thumb, cap, pageno, pagetext)], spread
    through the document (the pages in six runs, the largest photographs of each run first)."""
    try: n = int(re.search(r'Pages:\s+(\d+)', sh('pdfinfo', pdf).stdout).group(1))
    except Exception: return []
    found = []
    tmp = pdf + '.png'
    LO = 45
    last = int(n * BACK) if BACK < 1 else n                                   # find at 45 dpi, cut at `dpi` (only the chosen pages)
    for p in (pages or range(1, last + 1)):
        sh('pdftoppm', '-r', str(LO), '-gray', '-f', str(p), '-l', str(p), '-singlefile', '-png', pdf, pdf)
        if not os.path.exists(tmp): continue
        img = Image.open(tmp); img.load(); os.remove(tmp)
        gray = np.asarray(img.convert("L")).astype(np.float32)
        if cover and p == 1:
            found.append((10 ** 9, p, (0, 0, img.width, img.height), img.size)); continue
        boxes = find_photos(gray, news)
        if len(boxes) >= 5: continue          # a page of class portraits
        for b in boxes[:PER_PAGE]:
            found.append(((b[2] - b[0]) * (b[3] - b[1]), p, b, img.size))
    runs = [sorted([f for f in found if int(6 * (f[1] - 1) / max(1, n)) == k], key=lambda f: -f[0]) for k in range(6)]
    pick = []
    while len(pick) < maxn and any(runs):
        for r in runs:
            if r and len(pick) < maxn: pick.append(r.pop(0))
    out, pages_img = [], {}
    for area, p, b, size in sorted(pick, key=lambda f: (f[1], f[2][1])):
        if p not in pages_img:
            sh('pdftoppm', '-r', str(dpi), '-f', str(p), '-l', str(p), '-singlefile', '-jpeg', '-jpegopt', 'quality=92', pdf, pdf)
            if not os.path.exists(pdf + '.jpg'): continue
            im = Image.open(pdf + '.jpg'); im.load(); os.remove(pdf + '.jpg'); pages_img = {p: im}
        img = pages_img[p]; k = img.width / size[0]
        bb = tuple(int(v * k) for v in b)
        ident = f'{prefix}_p{p}_{b[0]}_{b[1]}'
        cap = '' if cover and p == 1 else caption_under(pdf, p, bb, 1, img.width, img.height)
        ptext = sh('pdftotext', '-f', str(p), '-l', str(p), pdf, '-').stdout[:3000]
        src, th = save_crop(img, bb, year, ident, pad=int(4 * k))
        if periodic(os.path.join(ROOT, 'gatech', src)):
            for f in (src, th): os.remove(os.path.join(ROOT, 'gatech', f))
            continue
        if CONTEXT: context(img, bb, ident)
        out.append((src, th, cap, p, ptext))
    return out


# ------------------------------------------------------------------ the Blue Prints
def bp_volume_list():
    """Every Blue Print volume on SMARTech: year, item uuid, handle (cached in bp_volumes.txt)."""
    fn = os.path.join(CACHE, 'bp_volumes.txt')
    if not os.path.exists(fn):
        out = set()
        for q in ('dc.title:"Blue Print"', 'dc.title:"Blueprint"', '"Blue print" yearbook'):
            for pg in range(4):
                its = search(q, 100, pg)
                for it in its:
                    m = re.match(r'(?:The )?Blue ?[Pp]rint,? (\d{4})$', it['metadata']['dc.title'][0]['value'].strip())
                    if m: out.add((int(m.group(1)), it['uuid'], it['handle']))
                if len(its) < 100: break
        open(fn, 'w').write(''.join(f'{y} {u} {h}\n' for y, u, h in sorted(out)))
    return [l.split() for l in open(fn) if l.strip()]


def stage_bp(years):
    vols = bp_volume_list()
    vols = [(int(y), u, h) for y, u, h in vols if years[0] <= int(y) <= years[1] and int(y) <= 1977 and int(y) not in BP_NOTICE]
    with cf.ThreadPoolExecutor(3) as ex:
        for msg in ex.map(bp_volume, vols): print(msg, flush=True)


def bp_volume(v):
    year, uuid, handle = v
    out_fn = os.path.join(CACHE, 'items', f'bp{year}.json')
    if os.path.exists(out_fn): return f'{year} cached'
    os.makedirs(os.path.dirname(out_fn), exist_ok=True)
    d = get_json(f'{REPO}/core/items/{uuid}/bundles?embed=bitstreams&size=60')
    files = [s for B in d['_embedded']['bundles'] if B['name'] == 'ORIGINAL' for s in B['_embedded']['bitstreams']['_embedded']['bitstreams']
             if s['name'].lower().endswith('.pdf')]
    # the whole-volume copy beside its sections: its size is about the others' sum
    if len(files) > 2:
        big = max(files, key=lambda s: s['sizeBytes']); rest = sum(s['sizeBytes'] for s in files) - big['sizeBytes']
        if big['sizeBytes'] > 0.6 * rest: files = [s for s in files if s is not big]
    whole = [s for s in files if re.search(r'compress|full|finished', s['name'], re.I)] or (files if len(files) == 1 else [])
    if whole: files = whole[:1]                 # the whole volume, small: page by page
    else: files = [s for s in files if not BP_SKIP.search(s['name'])]
    if not files: return f'{year}: no sections'
    share = PER_VOLUME if whole else max(4, PER_VOLUME // len(files) + 2)
    items = []
    for s in files:
        sec = '' if whole else re.sub(r'\.pdf$', '', s['name'], flags=re.I)
        sec = re.sub(r'^\s*\d+\s*-?\s*(\d{4}\s*)?-?\s*', '', sec).replace('-', ' ').strip()
        sec = re.sub(r'^\d{4}\s*', '', sec).strip()
        pdf = os.path.join(CACHE, f'bp{year}_{s["uuid"][:8]}.pdf')
        if not download(f'{REPO}/core/bitstreams/{s["uuid"]}/content', pdf): continue
        prefix = f'bp{year}_' + (re.sub(r'[^a-z0-9]+', '', sec.lower())[:12] or 'vol')
        for src, th, cap, p, ptext in photos_from_pdf(pdf, year, prefix, sec, share, BACK=0.85 if whole else 1.0):
            if whole and re.search(r'\b(Ga\.|Georgia)\b.*\b(Ga\.|Georgia)\b.*\b(Ga\.|Georgia)\b', ptext) and re.search(r'\b(Senior|Junior|Sophomore|Freshman|class of)\b', ptext, re.I) and not cap:
                for k in (src, th): os.remove(os.path.join(ROOT, 'gatech', k))
                continue                            # a class page (hometowns): portraits
            where = f'“{sec}”, p. {p}' if sec else f'p. {p}'
            items.append({'y': year, 'cat': category(sec + ' ' + ptext[:600], cap), 'src': src, 'thumb': th,
                          'cap': cap or f'From the {year} Blue Print' + (f' ({sec})' if sec else ''),
                          'credit': f'The Blue Print {year}, {where} (Georgia Tech Library, SMARTech)',
                          'lic': f'Public domain (published {year}' + (')' if year < 1931 else ' without a copyright notice)'),
                          'page': f'https://repository.gatech.edu/handle/{handle}'})
        os.remove(pdf)
    # keep the volume's best PER_VOLUME, spread over its sections
    by = {}
    for it in items: by.setdefault(it['cat'], []).append(it)
    keep, groups = [], list(by.values())
    while len(keep) < PER_VOLUME and any(groups):
        for g in groups:
            if g and len(keep) < PER_VOLUME: keep.append(g.pop(0))
    drop = [it for it in items if it not in keep]
    for it in drop:
        for k in ('src', 'thumb'):
            f = os.path.join(ROOT, 'gatech', it[k])
            if os.path.exists(f): os.remove(f)
    json.dump(keep, open(out_fn, 'w'), indent=0)
    return f'{year}: {len(keep)} photographs from {len(files)} sections'



# ------------------------------------------------------------------ the Alumnus magazine
ALUM_NOTICE = {'1853/51096'}          # October 1958: "Copyright 1958 by Thomas H. Hall, III and the Georgia Tech Alumnus"
PER_ISSUE = 4


def alum_issue_list():
    """Every Alumnus issue on SMARTech: uuid, handle, date, title (cached in alum_issues.txt)."""
    fn = os.path.join(CACHE, 'alum_issues.txt')
    if not os.path.exists(fn):
        rows = {}
        for pg in range(13):
            for it in search('"Georgia Tech Alumni Magazine"', 100, pg):
                t = it['metadata']['dc.title'][0]['value']
                if 'Alumni Magazine' in t:
                    rows[it['uuid']] = f"{it['uuid']} {it['handle']} {it['metadata'].get('dc.date.issued', [{'value': '0000'}])[0]['value']} {t}"
        open(fn, 'w').write('\n'.join(sorted(rows.values(), key=lambda l: l.split()[2])) + '\n')
    return [l.split(None, 3) for l in open(fn) if l.strip()]


def stage_alumnus(years):
    rows = alum_issue_list()
    rows = [r for r in rows if years[0] <= int(r[2][:4]) <= min(years[1], 1977) and r[1] not in ALUM_NOTICE]
    with cf.ThreadPoolExecutor(3) as ex:
        for msg in ex.map(alum_issue, rows): print(msg, flush=True)


def alum_issue(r):
    uuid, handle, date, title = r
    out_fn = os.path.join(CACHE, 'items', f'alum_{handle.split("/")[1]}.json')
    if os.path.exists(out_fn): return f'{date} cached'
    y = int(date[:4])
    d = get_json(f'{REPO}/core/items/{uuid}/bundles?embed=bitstreams')
    pdfs = [s for B in d['_embedded']['bundles'] if B['name'] == 'ORIGINAL' for s in B['_embedded']['bitstreams']['_embedded']['bitstreams'] if s['name'].lower().endswith('.pdf')]
    if not pdfs: json.dump([], open(out_fn, 'w')); return f'{date}: no scan'
    pdf = os.path.join(CACHE, f'alum_{handle.split("/")[1]}.pdf')
    if not download(f'{REPO}/core/bitstreams/{pdfs[0]["uuid"]}/content', pdf): return f'{date}: download failed'
    # its own text: an issue that prints a notice for itself is left out
    t = sh('pdftotext', '-l', '6', pdf, '-').stdout
    if re.search(r'copyright\s*(©\s*)?\d{4}\s+by\s+[^.]{0,60}(alumnus|alumni association)', t, re.I):
        os.remove(pdf); json.dump([], open(out_fn, 'w')); return f'{date}: notice, skipped'
    m = re.search(r'\[(.*)\]', title); issue = m.group(1) if m else date
    month = re.search(r'(January|February|March|April|May|June|July|August|September|October|November|December)[^,\]]*', issue)
    when = month.group(0) + f' {y}' if month else str(y)
    items = []
    for src, th, cap, p, ptext in photos_from_pdf(pdf, y, f'alum{handle.split("/")[1]}', '', PER_ISSUE + 1, cover=True):
        items.append({'y': y, 'cat': 'news' if p == 1 else category(ptext[:600], cap), 'src': src, 'thumb': th,
                      'cap': (f'Cover of the Georgia Tech Alumnus, {when}' if p == 1 else (cap or f'From the Georgia Tech Alumnus, {when}')),
                      'credit': f'The Georgia Tech Alumnus, {when}' + (f', p. {p}' if p > 1 else ', cover') + ' (Georgia Tech Alumni Association; Georgia Tech Library, SMARTech)',
                      'lic': f'Public domain (published {y} without a copyright notice)' if y >= 1931 else f'Public domain (published {y})',
                      'page': f'https://repository.gatech.edu/handle/{handle}'})
    os.remove(pdf)
    json.dump(items, open(out_fn, 'w'), indent=0)
    return f'{date}: {len(items)}'


# ------------------------------------------------------------------ the Technique
def search(query, size=100, page=0):
    q = urllib.parse.urlencode({'query': query, 'dsoType': 'ITEM', 'size': size, 'page': page})
    d = get_json(f'{REPO}/discover/search/objects?{q}')
    return [o['_embedded']['indexableObject'] for o in d['_embedded']['searchResult']['_embedded']['objects']]


def stage_technique(years):
    with cf.ThreadPoolExecutor(3) as ex:
        for msg in ex.map(tech_year, range(max(1911, years[0]), min(1977, years[1]) + 1)): print(msg, flush=True)


def tech_year(y):
    out_fn = os.path.join(CACHE, 'items', f'tech{y}.json')
    if os.path.exists(out_fn): return f'{y} cached'
    its = [i for i in search(f'dc.title:Technique AND dc.date.issued:[{y} TO {y}]', 100)
           if re.match(r'Technique \[', i['metadata']['dc.title'][0]['value'])]
    its.sort(key=lambda i: i['metadata'].get('dc.date.issued', [{'value': ''}])[0]['value'])
    its = [i for i in its if i['metadata'].get('dc.date.issued', [{'value': ''}])[0]['value'][:7] < TECH_NOTICE_FROM]
    if not its: json.dump([], open(out_fn, 'w')); return f'{y}: none'
    # three issues spread through the year (autumn, winter, spring), each without a notice
    want = [its[int(len(its) * f)] for f in (0.15, 0.5, 0.85)] if len(its) >= 3 else its
    items = []
    for it in want:
        date = it['metadata']['dc.date.issued'][0]['value']
        d = get_json(f'{REPO}/core/items/{it["uuid"]}/bundles?embed=bitstreams')
        pdfs = [s for B in d['_embedded']['bundles'] if B['name'] == 'ORIGINAL' for s in B['_embedded']['bitstreams']['_embedded']['bitstreams'] if s['name'].lower().endswith('.pdf')]
        if not pdfs: continue
        pdf = os.path.join(CACHE, f'tech_{it["uuid"][:8]}.pdf')
        if not download(f'{REPO}/core/bitstreams/{pdfs[0]["uuid"]}/content', pdf): continue
        t = sh('pdftotext', pdf, '-').stdout
        if TECH_NOTICE.search(t):
            os.remove(pdf); continue
        sh('pdftoppm', '-r', '110', '-f', '1', '-l', '1', '-singlefile', '-jpeg', pdf, pdf)
        if not os.path.exists(pdf + '.jpg'): os.remove(pdf); continue
        img = Image.open(pdf + '.jpg'); img.load(); os.remove(pdf + '.jpg')
        top = (0, 0, img.width, int(img.height * 0.55))
        head = headline(pdf)
        nice = time.strftime('%-d %B %Y', time.strptime(date[:10], '%Y-%m-%d')) if len(date) >= 10 else date
        src, th = save_crop(img, top, y, f'tech_{date[:10]}', pad=0)
        items.append({'y': y, 'cat': 'news', 'src': src, 'thumb': th,
                      'cap': f'The Technique, {nice}' + (f': “{head}”' if head else ' (front page)'),
                      'credit': f'The Technique, {nice}, front page (Georgia Tech Library, SMARTech)',
                      'lic': f'Public domain (published {y}' + (')' if y < 1931 else ' without a copyright notice)'),
                      'page': f'https://repository.gatech.edu/handle/{it["handle"]}'})
        os.remove(pdf)
    json.dump(items, open(out_fn, 'w'), indent=0)
    return f'{y}: {len(items)}'


TECH_NOTICE = re.compile(r'(copyright|©|\(c\))\s*(©\s*)?(\d{4}\s*)?[,.]?\s*(by\s+)?(the\s+)?(technique|board of student publications)', re.I)   # "©THE TECHNIQUE" (11 July 1975), "©1974, The TECHNIQUE" (12 April 1974)
TQ_ISSUES, TQ_PER_ISSUE = 10, 5


def stage_techphoto(years):
    """The photographs inside the Technique (news, events, games), for the years the Blue Print
    cannot give (it prints a notice: 1940-1943, 1947, 1948, 1963; from the autumn of 1972 the
    paper prints one itself, TECH_NOTICE_FROM): ten issues spread through the year, each
    without a notice in its own text, up to five photographs an issue (find_photos' `news` rules).
    Name the years: `techphoto 1963-1963` (the 1930s paper prints portraits and advertisements,
    not worth the cut). A newspaper also prints advertisements, cartoons and pictures supplied by
    others, so every cut-out waits for its review, like the System Summary's (merge), and the
    reviewer keeps only the paper's own photographs of Georgia Tech, captioned from the page."""
    global CONTEXT
    CONTEXT = True
    for y in range(max(1931, years[0]), min(1977, years[1]) + 1):
        out_fn = os.path.join(CACHE, 'items', f'tq{y}.json')
        if os.path.exists(out_fn): print(y, 'cached'); continue
        its = [i for i in search(f'dc.title:Technique AND dc.date.issued:[{y} TO {y}]', 100)
               if re.match(r'Technique \[', i['metadata']['dc.title'][0]['value'])]
        its.sort(key=lambda i: i['metadata'].get('dc.date.issued', [{'value': ''}])[0]['value'])
        its = [i for i in its if i['metadata'].get('dc.date.issued', [{'value': ''}])[0]['value'][:7] < TECH_NOTICE_FROM]
        want = [its[int(len(its) * (k + 0.5) / TQ_ISSUES)] for k in range(TQ_ISSUES)] if len(its) > TQ_ISSUES else its
        items = []
        for it in want:
            date = it['metadata']['dc.date.issued'][0]['value']
            if len(date) < 10: continue
            d = get_json(f'{REPO}/core/items/{it["uuid"]}/bundles?embed=bitstreams')
            pdfs = [s for B in d['_embedded']['bundles'] if B['name'] == 'ORIGINAL' for s in B['_embedded']['bitstreams']['_embedded']['bitstreams'] if s['name'].lower().endswith('.pdf')]
            if not pdfs: continue
            pdf = os.path.join(CACHE, f'tq_{it["uuid"][:8]}.pdf')
            if not download(f'{REPO}/core/bitstreams/{pdfs[0]["uuid"]}/content', pdf): continue
            time.sleep(2)
            text = sh('pdftotext', pdf, '-').stdout
            if TECH_NOTICE.search(text): os.remove(pdf); print(date, 'notice, skipped'); continue
            for l in re.findall(r'[^\n]*(?:copyright|©)[^\n]*', text, re.I)[:6]: print('   says:', l.strip()[:150])    # read these (a syndicate's notice is not the paper's)
            nice = time.strftime('%-d %B %Y', time.strptime(date[:10], '%Y-%m-%d'))
            for src, th, cap, p, ptext in photos_from_pdf(pdf, y, f'tq{date[:10]}', '', TQ_PER_ISSUE, news=True):
                items.append({'y': y, 'cat': category(ptext[:400], cap), 'src': src, 'thumb': th, 'cap': cap or f'From the Technique, {nice}',
                              'credit': f'The Technique, {nice}, p. {p} (Georgia Tech Library, SMARTech)',
                              'lic': f'Public domain (published {y} without a copyright notice)',
                              'page': f'https://repository.gatech.edu/handle/{it["handle"]}', 'p': p})
            os.remove(pdf)
            print(date, len(items), flush=True)
        json.dump(items, open(out_fn, 'w'), indent=0)
        print(y, len(items), flush=True)


def headline(pdf):
    """The biggest type on the front page below the masthead."""
    r = sh('pdftotext', '-f', '1', '-l', '1', '-bbox', pdf, '-').stdout
    m = re.search(r'<page width="([\d.]+)" height="([\d.]+)"', r)
    if not m: return ''
    H = float(m.group(2))
    ws = [(float(a), float(b), float(c), float(d), t) for a, b, c, d, t in re.findall(r'<word xMin="([\d.]+)" yMin="([\d.]+)" xMax="([\d.]+)" yMax="([\d.]+)">([^<]*)</word>', r)]
    ws = [w for w in ws if H * 0.12 < w[1] < H * 0.6 and re.fullmatch(r"[A-Za-z][A-Za-z'’.,:;!?-]*", w[4]) and not re.search('technique', w[4], re.I)]
    if not ws: return ''
    hmax = max(w[3] - w[1] for w in ws)
    big = [w for w in ws if w[3] - w[1] > 0.75 * hmax]
    top = min(w[1] for w in big)
    line = sorted([w for w in big if w[1] - top < 0.6 * hmax], key=lambda w: w[0])
    seg = [line[0]]
    for w in line[1:]:
        if w[0] - seg[-1][2] > 2.5 * hmax: break       # the next column's headline
        seg.append(w)
    # a headline set on two lines: the line under it, in the same column
    nxt = sorted([w for w in big if 0.6 * hmax <= w[1] - top < 1.9 * hmax and seg[0][0] - hmax <= w[0] <= seg[-1][2]], key=lambda w: w[0])
    words = [w[4] for w in seg + nxt]
    t = ' '.join(words[:8]) + ('…' if len(words) > 8 else '')
    t = t.replace('&amp;', '&')
    return t if len(t) > 8 and len(t.split()) >= 2 else ''


# ------------------------------------------------------------------ the archives' early photographs
def stage_archive(years):
    items, out_fn = [], os.path.join(CACHE, 'items', 'archive.json')
    seen = set()
    for page in range(4):
        for it in search('dc.type:"Still Image" AND dc.date:[1880 TO 1905]', 100, page):
            md = it['metadata']; g = lambda k: ' / '.join(x['value'] for x in md.get(k, []))
            if it['handle'] in seen: continue
            seen.add(it['handle'])
            date = g('dc.date'); ys = [int(v) for v in re.findall(r'\b(18[89]\d|190\d)\b', date)]
            if not ys: continue
            y = max(ys)
            # unpublished, author unknown, made more than 120 years ago: a circa date must be 1904 or before
            if y > 1905 or (y == 1905 and re.search(r'circa|ca\.|\?|-', date)): continue
            who = g('dc.contributor.author') or g('dc.creator')
            if who and not re.search(r'unknown', who, re.I): continue
            title = g('dc.title')
            if re.search(r'railroad|tunnel|train|Tennessee|Carolina|Radford|Exposition|Piedmont', title): continue   # not Tech
            d = get_json(f'{REPO}/core/items/{it["uuid"]}/bundles?embed=bitstreams')
            jpgs = [s for B in d['_embedded']['bundles'] if B['name'] == 'ORIGINAL' for s in B['_embedded']['bitstreams']['_embedded']['bitstreams'] if s['name'].lower().endswith(('.jpg', '.jpeg'))]
            if not jpgs: continue
            f = os.path.join(CACHE, f'arch_{it["handle"].split("/")[1]}.jpg')
            if not os.path.exists(f) and not download(f'{REPO}/core/bitstreams/{jpgs[0]["uuid"]}/content', f): continue
            try: img = Image.open(f); img.load()
            except Exception: continue
            src, th = save_crop(img, (0, 0, img.width, img.height), y, 'arch_' + it['handle'].split('/')[1], pad=0)
            items.append({'y': y, 'cat': category(title), 'src': src, 'thumb': th, 'cap': title + (f' ({date})' if date else ''),
                          'credit': 'Georgia Tech Archives (Georgia Tech Library, SMARTech' + (', ' + g('dc.identifier.GTid') if g('dc.identifier.GTid') else '') + ')',
                          'lic': f'Public domain (an unpublished photograph by an unknown photographer, made {date}: more than 120 years ago)',
                          'page': f'https://repository.gatech.edu/handle/{it["handle"]}'})
            print(y, title[:70], flush=True)
    json.dump(items, open(out_fn, 'w'), indent=0)
    print(f'archive: {len(items)}')


# ------------------------------------------------------------------ the University System's System Summary
USG_RIGHT = 'http://rightsstatements.org/vocab/NoC-US/1.0/'    # the only statement accepted (guidebook 6.23.4)
USG_PER_VOLUME = 60
# Photographs of Georgia Tech the cutter did not find (dark, or run into a neighbour), found by
# looking at every page that names Georgia Tech, 1984-1988: year -> (PDF page, x0, y0, x1, y1
# in hundredths of the page). Ids end in "h": usg1985_p179_h9_3.
USG_BY_HAND = {
    1985: [(179, 9.3, 2.8, 59.6, 38.8)],          # "Fireworks outline the Tech tower"
    1987: [(21, 36.8, 29.0, 89.6, 89.3),          # the vice president for development in a Yellow Jackets shirt
           (118, 59.8, 10.8, 91.8, 42.9),         # "Carnegie-Mellon's Crecine will take over September 1"
           (124, 12.4, 27.8, 44.9, 44.5)],        # "Georgia Tech President John Patrick Crecine speaks to Regents"
    1988: [(86, 51.0, 10.4, 91.5, 40.8)],         # "Former Vice Chancellor John Hooper - now emeritus" ("Tech Legend")
}


def usg_volumes(base):
    """The System Summary's volumes on the Digital Library of Georgia, 1965-1988 (the last, of
    1988, is titled "System"): id, title and rights statement as DLG gives them, cached in
    volumes.json. Only a volume DLG marks No Copyright - United States is listed (the later
    "System Supplement" is marked In Copyright and is left out)."""
    fn = os.path.join(base, 'volumes.json')
    if not os.path.exists(fn):
        os.makedirs(base, exist_ok=True)
        vols = {}
        for q in ('"System Summary"', 'dlg_ggpd_y-ga-bu500-pr4-bp1-bs9'):
            for p in (1, 2):
                a = urllib.parse.urlencode({'q': q, 'f[collection_titles_sms][]': 'Georgia Government Publications', 'per_page': 100, 'page': p})
                for x in get_json(f'https://dlg.usg.edu/records.json?{a}')['response']['docs']:
                    if re.match(r'dlg_ggpd_y-ga-bu500-pr4-bp1-bs9-b\d{4}', x['id']) and x.get('dc_right') == [USG_RIGHT]:
                        vols[x['id']] = {'id': x['id'], 'title': x['title'], 'right': USG_RIGHT, 'date': (x.get('dc_date') or [''])[0]}
                time.sleep(2)
        json.dump(sorted(vols.values(), key=lambda v: v['id']), open(fn, 'w'), indent=0)
    return json.load(open(fn))


def stage_usg(years):
    """Every photograph on a page that names Georgia Tech, one volume at a time (it resumes from
    tools/.yb-cache/items/usg_<year>.json). Most of the System Summary is the other campuses'
    news, and the caption the OCR finds is often a neighbour's: so every cut-out waits for its
    review (merge shows a usg picture only when a review row keeps it), and the reviewer, reading
    the printed page, keeps only a photograph whose own caption or article names Georgia Tech and
    writes the caption from the printed words (yb_review.py; guidebook 6.23)."""
    global CONTEXT
    CONTEXT = True
    base = os.path.join(ROOT, 'tools', '.dlg-cache', 'usg')
    os.makedirs(os.path.join(base, 'pdf'), exist_ok=True)
    GT = re.compile(r'Georgia Tech|Georgia Institute of Technology')
    for v in usg_volumes(base):
        ident = v['id']
        y = int(re.search(r'-b(\d{4})', ident).group(1))
        if re.search(r'-h(\d\d)$', ident): y += 1               # "b1964-h65": the volume of 1965
        if not years[0] <= y <= years[1]: continue
        out_fn = os.path.join(CACHE, 'items', f'usg_{y}.json')
        pdf = os.path.join(base, 'pdf', ident + '.pdf')
        name = 'System' if y >= 1988 else 'The System Summary'
        item = lambda src, th, cap, p, n: {'y': y, 'cat': 'news', 'src': src, 'thumb': th, 'cap': cap or f'From {name}, University System of Georgia, {y}',
                          'credit': f'{name}, University System of Georgia, {y}, PDF p. {p} (Digital Library of Georgia)',
                          'lic': 'Public domain (a Georgia government publication; No Copyright – United States, as the Digital Library of Georgia marks it)',
                          'page': f'https://dlg.usg.edu/record/{ident}', 'p': p, 'n': n}
        if os.path.exists(out_fn):
            items = json.load(open(out_fn)); have = {i['src'] for i in items}; m = len(items)
            for p, *box in USG_BY_HAND.get(y, []) if os.path.exists(pdf) else []:
                hid = f'usg{y}_p{p}_h{int(box[0])}_{int(box[1])}'
                if f'img/yb/{y}/{hid}.jpg' in have: continue
                sh('pdftoppm', '-r', '110', '-f', str(p), '-l', str(p), '-singlefile', '-jpeg', '-jpegopt', 'quality=92', pdf, pdf)
                im = Image.open(pdf + '.jpg'); im.load(); os.remove(pdf + '.jpg')
                bb = (int(box[0] * im.width / 100), int(box[1] * im.height / 100), int(box[2] * im.width / 100), int(box[3] * im.height / 100))
                src, th = save_crop(im, bb, y, hid, pad=0); context(im, bb, hid)
                items.append(item(src, th, caption_under(pdf, p, bb, 1, im.width, im.height), p, items[0]['n'] if items else 0))
            if len(items) > m: json.dump(items, open(out_fn, 'w'), indent=0)
            print(y, 'cached' + (f', {len(items) - m} cut by hand' if len(items) > m else '')); continue
        if not os.path.exists(pdf):
            if not download(f'https://dlg.galileo.usg.edu/do:{ident}', pdf): print(y, 'download failed'); continue
            time.sleep(3)
        try: n = int(re.search(r'Pages:\s+(\d+)', sh('pdfinfo', pdf).stdout).group(1))
        except Exception: print(y, 'not a PDF'); continue
        pages = [p for p in range(1, n + 1) if GT.search(sh('pdftotext', '-f', str(p), '-l', str(p), pdf, '-').stdout)]
        items = [item(src, th, cap, p, n) for src, th, cap, p, ptext in photos_from_pdf(pdf, y, 'usg' + str(y), '', USG_PER_VOLUME, pages=pages)]
        json.dump(items, open(out_fn, 'w'), indent=0)
        print(y, len(items), 'of', len(pages), 'pages naming Georgia Tech; run the stage again for the cuts by hand', flush=True)


# ------------------------------------------------------------------ commons: 1978 on, openly licensed
UA_WM = '3d-spots-history-tool/1.0 (+https://willyclayton.github.io/3d-spots/; static map research)'   # CLAUDE.md: Wikimedia only
CANDIDATES = os.path.join(CACHE, 'commons_candidates.json')


def wm_sizes(src):
    """Wikimedia answers originals with 429 (robot policy) but serves thumbnails at its standard
    widths: 960 px, else 500 or 330 for a smaller file. Other hosts: the URL as it is."""
    m = re.search(r'upload\.wikimedia\.org/wikipedia/commons/(?:thumb/)?([0-9a-f])/([0-9a-f]{2})/([^/?]+)', src)
    if not m: return [src]
    a, b, name = m.groups()
    ext = '.jpg' if name.lower().endswith(('.tif', '.tiff', '.pdf')) else ('.png' if name.lower().endswith('.svg') else '')
    pre = 'page1-' if name.lower().endswith('.pdf') else ('lossy-page1-' if name.lower().endswith(('.tif', '.tiff')) else '')
    return [f'https://upload.wikimedia.org/wikipedia/commons/thumb/{a}/{b}/{name}/{pre}{w}px-{name}{ext}' for w in (960, 500, 330)]


def stage_commons(years):
    """The reviewed candidates (yearbook/sources/candidates-1978-2026.md says how they were
    found): each downloaded once at 960 px, saved at the size rules (no blur: these are not
    halftones), as an item of tools/.yb-cache/items/commons.json."""
    import hashlib
    if not os.path.exists(CANDIDATES): print('no', CANDIDATES); return
    out_fn = os.path.join(CACHE, 'items', 'commons.json')
    items = json.load(open(out_fn)) if os.path.exists(out_fn) else []
    have = {it['orig'] for it in items}
    for c in json.load(open(CANDIDATES)):
        y = int(c['y'])
        if not years[0] <= y <= years[1] or c['src'] in have: continue
        ident = 'cm_' + hashlib.sha1(c['src'].encode()).hexdigest()[:12]
        d = os.path.join(IMG, str(y)); os.makedirs(d, exist_ok=True)
        tmp = os.path.join(CACHE, 'dl.jpg')
        ok = False
        for u in wm_sizes(c['src']):
            for attempt in range(3):
                r = subprocess.run(['curl', '-sS', '-L', '-m', '90', '-A', UA_WM if 'wikimedia' in u else UA,
                                    '-o', tmp, '-w', '%{http_code}', u], capture_output=True, text=True)
                code = r.stdout.strip()
                if code == '200': ok = True; break
                if code != '429': break             # 400/404: that width is not made for this file
                time.sleep(15 * (attempt + 1))
            time.sleep(1.2)
            if ok: break
        if not ok: print('failed', c['src'][:90], r.stdout.strip()); continue
        try:
            im = Image.open(tmp); im.load(); im = im.convert('RGB')
        except Exception as e: print('bad image', c['src'][:90], e); continue
        for small in (False, True):
            j = im.copy(); j.thumbnail((260, 260) if small else (680, 680))
            j.save(os.path.join(d, ident + ('_s' if small else '') + '.jpg'), quality=62 if small else 70, optimize=True, progressive=not small)
        items.append({'y': y, 'cat': c.get('cat', 'campus'), 'src': f'img/yb/{y}/{ident}.jpg', 'thumb': f'img/yb/{y}/{ident}_s.jpg',
                      'cap': c['cap'], 'credit': c['credit'] + (' (Wikimedia Commons)' if 'wikimedia' in c['page'] else ' (Flickr)' if 'flickr' in c['page'] else ''),
                      'lic': c['lic'], 'page': c['page'], 'orig': c['src']})
        have.add(c['src'])
        json.dump(items, open(out_fn, 'w'), indent=0)
    print('commons items:', len(items))


# ------------------------------------------------------------------ clean: drop the portrait grids already cut
def rejected():
    """tools/data/yearbook_reject.txt: one picture per line (its src, img/yb/...), # comments; and
    every cut-out the review turned down (yearbook/findings/review-*.tsv, keep = no)."""
    out = set()
    if os.path.exists(REJECT):
        out = {l.split('#')[0].strip() for l in open(REJECT) if l.split('#')[0].strip()}
    # (reason 'held': left out of the yearbook pending the owner's decision, the file kept)
    out |= {src for src, r in reviews().items() if src.startswith('img/yb/') and r.get('keep', '').strip().lower() == 'no'
            and (r.get('reason') or '').strip() != 'held'}
    # and every cut-out of a volume that prints a notice (BP_NOTICE), so that `clean` removes its files
    for y in BP_NOTICE:
        d = os.path.join(IMG, str(y))
        if os.path.isdir(d):
            out |= {f'img/yb/{y}/{f}' for f in os.listdir(d) if f.endswith('.jpg') and not f.endswith('_s.jpg') and notice_volume(f'img/yb/{y}/{f}')}
    for y in range(int(TECH_NOTICE_FROM[:4]), 1978):       # and of a Technique issue of its notice years
        d = os.path.join(IMG, str(y))
        if os.path.isdir(d):
            out |= {f'img/yb/{y}/{f}' for f in os.listdir(d) if f.endswith('.jpg') and not f.endswith('_s.jpg') and notice_volume(f'img/yb/{y}/{f}')}
    return out


def clean(_):
    gone = 0
    bad = rejected()
    for f in sorted(os.listdir(os.path.join(CACHE, 'items'))):
        fn = os.path.join(CACHE, 'items', f)
        items = json.load(open(fn)); keep = []
        for it in items:
            p = os.path.join(ROOT, 'gatech', it['src'])
            # (the portrait-grid test is for printed pages: a modern photograph of a facade's rows of
            # windows can look periodic, so the commons stage's pictures are left to the review)
            if it['src'] in bad or (it['src'].startswith('img/yb/') and '/cm_' not in it['src'] and os.path.exists(p) and periodic(p)):
                for k in ('src', 'thumb'):
                    q = os.path.join(ROOT, 'gatech', it[k])
                    if os.path.exists(q): os.remove(q)
                gone += 1
            else: keep.append(it)
        if len(keep) != len(items): json.dump(keep, open(fn, 'w'), indent=0)
    for src in bad:
        for q in (src, src.replace('.jpg', '_s.jpg')):
            q = os.path.join(ROOT, 'gatech', q)
            if os.path.exists(q): os.remove(q); gone += q.endswith('_s.jpg')
    print('removed (portrait grids, the reject list, the review\'s rejects):', gone)


def shrink(_):
    n = 0
    for d, _, fs in os.walk(IMG):
        for f in fs:
            if not f.endswith('.jpg'): continue
            p = os.path.join(d, f); small = f.endswith('_s.jpg')
            im = Image.open(p); im.load()
            if max(im.size) <= (260 if small else 680): continue
            save_jpeg(im, p, small); n += 1
    print('shrunk', n)


# ------------------------------------------------------------------ merge
def merge():
    years = {}
    def add(it): years.setdefault(int(it['y']), []).append(it)
    for f in sorted(os.listdir(os.path.join(CACHE, 'items'))):
        for it in json.load(open(os.path.join(CACHE, 'items', f))): add(it)
    # the dated photographs already on building cards (their year, the building's name)
    names, campus = {}, set()
    cat = json.load(open(sys.argv[2] if len(sys.argv) > 2 and sys.argv[2].endswith('.json') else '/tmp/cat.json'))
    names = {r['id']: r['name'] for r in cat if r.get('name')}
    campus = {r['id'] for r in cat if r.get('campus')}
    built = {r['id']: r['built'] for r in cat if isinstance(r.get('built'), (int, float))}
    # every cut-out ever kept, before the curation (tools/data/yearbook_all.json, committed): they stay
    # even when tools/.yb-cache is gone (a new container); the first time, the old yearbook.json
    prev = ALL if os.path.exists(ALL) else os.path.join(ROOT, 'gatech', 'data', 'yearbook.json')
    have = {it['src'] for v in years.values() for it in v}
    if os.path.exists(prev):
        for y, rows in json.load(open(prev)).get('years', {}).items():
            for cat, src, thumb, cap, credit, lic, page, b, *_ in rows:
                if src.startswith('img/yb/') and src not in have and os.path.exists(os.path.join(ROOT, 'gatech', src)):
                    add({'y': int(y), 'cat': cat, 'src': src, 'thumb': thumb, 'cap': cap, 'credit': credit, 'lic': lic, 'page': page})
                    have.add(src)
    bad = rejected()
    # a downloaded openly licensed photograph (commons stage) waits for its review: until then it is
    # in no list (its file is not committed either). So does a System Summary cut-out (usg stage):
    # most of that paper is the other campuses' news
    seen_review = reviews()
    for y in list(years): years[y] = [it for it in years[y] if it['src'] not in bad and not notice_volume(it['src'])
                                      and not (re.search(r'/(cm_|usg|tq)', it['src']) and it['src'] not in seen_review)]
    seen = set(it['src'] for v in years.values() for it in v)
    for fn in ('histphotos.json', 'photos.json', 'commons.json', 'openverse.json'):
        p = os.path.join(ROOT, 'gatech', 'data', fn)
        if not os.path.exists(p): continue
        for rid, rows in json.load(open(p)).items():
            for r in rows:
                src, page, credit, lic, y, cap = r[:6]
                thumb = r[6] if len(r) > 6 else src
                if not y or src in seen or src in bad: continue
                if rid not in campus: continue      # downtown, Midtown, the aquarium: not Georgia Tech
                if y < built.get(rid, 0): continue  # dated before its building stood ('1960s' read as 1960): not this year
                seen.add(src)
                nm = names.get(rid, '')
                add({'y': y, 'cat': 'campus', 'src': src, 'thumb': thumb, 'cap': tidy(cap, nm), 'credit': credit, 'lic': lic, 'page': page, 'b': rid})
    # the whole list, before the review and the caps (so a later rule can change its mind)
    with open(ALL, 'w', encoding='utf-8') as f:
        json.dump({'years': {str(y): [[it['cat'], it['src'], it['thumb'], it['cap'], it['credit'], it['lic'], it['page'], it.get('b', '')]
                                      for it in sorted(v, key=lambda it: it['src']) if it['src'].startswith('img/yb/')]
                             for y, v in sorted(years.items())}}, f, ensure_ascii=False, separators=(',', ':'))
        f.write('\n')
    review = reviews()
    out, dropped = {}, {}
    for y in sorted(years):
        if not 1885 <= y <= 2026: continue        # the site's years
        v = curate(years[y], review, dropped)
        if v: out[str(y)] = [[it['cat'], it['src'], it['thumb'], it['cap'], it['credit'], it['lic'], it['page'], it.get('b', ''), it['kind']] for it in v]
    stadium(years, review)
    hl = highlights()
    fn = os.path.join(ROOT, 'gatech', 'data', 'yearbook.json')
    with open(fn, 'w', encoding='utf-8') as f:
        json.dump({'fields': ['cat', 'src', 'thumb', 'cap', 'credit', 'licence', 'page', 'building', 'kind'], 'years': out,
                   'highlights': hl}, f, ensure_ascii=False, separators=(',', ':'))
        f.write('\n')
    n = sum(len(v) for v in out.values())
    print(f'wrote {fn}: {n} pictures for {len(out)} years ({min(out)}-{max(out)}); highlights for {sum(1 for v in hl.values() if v)} years')
    print('left out:', ', '.join(f'{k} {v}' for k, v in sorted(dropped.items(), key=lambda kv: -kv[1])))
    unreviewed = sum(1 for v in out.values() for r in v if r[1] not in review)
    if unreviewed: print(f'NOT YET REVIEWED: {unreviewed} pictures (yb_review.py sheets ... --new)')
    report(out)


def tidy(cap, name):
    """A Commons description as a caption: no wiki prefixes or upload notes; the building's name
    when nothing readable is left."""
    c = re.sub(r'\b(?:en|w|commons):(?=\S)', '', cap or '')
    c = re.sub(r'^\s*Description:\s*', '', c)
    c = re.sub(r'\s+', ' ', c).strip()
    c = re.sub(r"\s+(?=['’]s\b|[,.;:])", '', c)
    c = re.sub(r'(?i)\s*(?:Category:|Source:|Photographer:|Photo taken by|Picture taken by|Taken by).*$', '', c).strip()
    c = c[:1].upper() + c[1:]
    if not c or re.match(r'(?i)tagging|self-made|own work|gfdl', c): return name or 'Georgia Tech'
    return c


# the review (yearbook/findings/review-*.tsv) and the rules that keep a year varied
FINDINGS = os.path.join(ROOT, 'yearbook', 'findings')
ALL = os.path.join(ROOT, 'tools', 'data', 'yearbook_all.json')
CAP = {'portrait': 3, 'group': 5, 'team': 4, 'page': 4, 'cover': 3, 'art': 3, 'other': 3}
PER_BUILDING, PER_YEAR = 2, 40
LEAD = ['view', 'event', 'action', 'page', 'team', 'cover', 'group', 'art', 'portrait', 'other']
TAB_OF = {'view': 'campus', 'action': 'sports', 'team': 'sports', 'event': 'life', 'group': 'life', 'portrait': 'life', 'page': 'news', 'cover': 'news'}


def reviews():
    import csv
    out = {}
    for f in sorted(os.listdir(FINDINGS)) if os.path.isdir(FINDINGS) else []:
        if not (f.startswith('review-') and f.endswith('.tsv')): continue
        with open(os.path.join(FINDINGS, f), newline='', encoding='utf-8') as fh:
            for r in csv.DictReader(fh, delimiter='\t'):
                if r.get('src'): out[r['src'].strip()] = r     # later files win (a second look)
    return out


def caption(it, note):
    """A cut-out's printed caption is often its neighbour's: the reviewer's description instead,
    without the reviewer's working notes (not for the Technique's headlines, the covers, or the
    cards' own captions)."""
    if not (note and it['src'].startswith('img/yb/') and '/tech_' not in it['src'] and '/cm_' not in it['src'] and not it['cap'].startswith('Cover')):
        return it['cap']
    c = re.sub(r'\s*\((?:[^)]*(?:caption|reviewed|remote|judged|Alumnus|Blue Print|file)[^)]*)\)', '', note).strip(' ;,.')
    c = re.sub(r'(?i)\s*\([^)]*(?:sideways|rotated|whole page|gutter|compare|similar to|second |strip|torn|tinted|cut splits|left half|page with text|small|posed|informal|\?)[^)]*\)', '', c)
    c = re.sub(r'(?i),\s*(?:in )?(?:colou?r|new|sepia|faded|blurry|dim|small|cropped|halftone|close crop|'
               r'(?:small )?scan (?:streaks|edge)(?: at (?:left|right|top|bottom))?)$', '', c)
    if len(c) > 8 and not re.search(r'(?i)unclear|stiff|filler|dull|blurry|unreadable|garbled|score|caption', c):
        return c[:1].upper() + c[1:]
    return it['cap']


def curate(items, review, dropped):
    """One year: drop what the review rejected, cap the kinds, then deal out kind by kind, best
    first, so the first screen of All is a mix (a view, an event, a game, a front page...)."""
    keep = []
    for it in items:
        r = review.get(it['src'])
        if r and r.get('keep', '').strip().lower() == 'no':
            k = (r.get('reason') or 'rejected').strip() or 'rejected'; dropped[k] = dropped.get(k, 0) + 1; continue
        note = (r or {}).get('note') or ''
        if re.search(r'(?i)not (?:a )?Tech\b|link to Tech not shown|\bad\b|advertisement', note) and not (r and int(r.get('score') or 1) >= 2):
            dropped['not Tech (review note)'] = dropped.get('not Tech (review note)', 0) + 1; continue
        if re.search(r'(?i)\b(old|older|earlier|historic(al)?)\b.{0,40}\breprint', note) or re.search(r'(?i)not of (this|that|19\d\d|20\d\d)', note):
            dropped['not-this-year'] = dropped.get('not-this-year', 0) + 1; continue     # an old photograph printed later
        it['cap'] = caption(it, note)
        it['kind'] = (r.get('kind') or '').strip() if r else ('page' if it['cat'] == 'news' else 'view' if it.get('b') else 'other')
        if it['kind'] not in LEAD: it['kind'] = 'other'
        it['open'] = r is None          # not reviewed yet: no cap (merge says how many)
        # the tab follows what the picture is (the page's own words put Tech Tower under Sports)
        if r: it['cat'] = TAB_OF.get(it['kind'], it['cat'])
        try: it['score'] = int((r or {}).get('score') or 2)
        except ValueError: it['score'] = 2
        keep.append(it)
    keep.sort(key=lambda it: (-it['score'], LEAD.index(it['kind']), it['src']))
    n, per_b, chosen = {}, {}, []
    for it in keep:
        k, b = it['kind'], it.get('b')
        if it['open']: chosen.append(it); continue
        if n.get(k, 0) >= CAP.get(k, 99) or (b and per_b.get(b, 0) >= PER_BUILDING):
            dropped['over the cap: ' + (k if n.get(k, 0) >= CAP.get(k, 99) else 'one building')] = dropped.get('over the cap: ' + (k if n.get(k, 0) >= CAP.get(k, 99) else 'one building'), 0) + 1
            continue
        n[k] = n.get(k, 0) + 1
        if b: per_b[b] = per_b.get(b, 0) + 1
        chosen.append(it)
    if len(chosen) > PER_YEAR:
        dropped['over the year\'s 40'] = dropped.get('over the year\'s 40', 0) + len(chosen) - PER_YEAR
        chosen = chosen[:PER_YEAR]           # already best first
    groups = {}
    for it in chosen: groups.setdefault(it['kind'], []).append(it)
    order = sorted(groups, key=lambda k: LEAD.index(k))      # views and events first, portraits last
    dealt = []
    while any(groups.values()):
        for k in order:
            if groups[k]: dealt.append(groups[k].pop(0))
    return dealt


# ------------------------------------------------------------------ the stadium card (gatech/data/stadium.json)
FOOT = re.compile(r'football|touchdown|quarterback|halfback|fullback|tackl|punt|kick|field goal|gridiron|scrimmage|'
                  r'end run|line plunge|\bpass(es|ing)?\b|ball ?carrier|Golden Tornado|\byards\b', re.I)
OTHER_SPORT = re.compile(r'basketball|baseball|track|tennis|swim|wrestl|boxing|golf|volleyball|softball|soccer|lacrosse|'
                         r'rifle|cross.country|relay|hurdle|pole vault|diving|pitcher|batter|Russ Chandler|Mercedes|Georgia Dome|Coliseum|McCamish', re.I)
AWAY = re.compile(r'\b[A-Z][a-z]+ Bowl\b|Dublin|Ireland|Shreveport|Knoxville|Pasadena|New Orleans|Sanford Stadium|Legion Field|'
                  r'Neyland|\bat (Duke|Athens|Auburn|Tennessee|Alabama|Clemson|Navy|Notre Dame|Penn|California|Kentucky|Florida|'
                  r'Vanderbilt|Georgia|Syracuse|Miami|Pitt|Virginia|Wake Forest|Boston College|North Carolina|NC State|Louisville)\b', re.I)
STAND = re.compile(r'Grant Field|Bobby Dodd|stadium|\bstands\b|bleachers', re.I)


def stadium(years, review):
    """Two sets of photographs for Grant Field's card (the owner's rule, 2 December 2026: every
    photograph of football being played is taken to be at Grant Field, unless its caption or the
    review names another ground): 'stadium', the stands, the field, crowds and ceremonies there;
    'football', the game being played. From every reviewed picture, the ones the yearbook's caps
    left out too. Rows as photos.json: [src, page, credit, licence, year, cap, thumb]."""
    st, fb, seen = [], [], set()
    for y, v in sorted(years.items()):
        for it in v:
            r = review.get(it['src'])
            if not r or (r.get('keep') or '').strip().lower() != 'yes' or it['src'] in seen: continue
            note = r.get('note') or ''
            if re.search(r'(?i)\b(old|older|earlier|historic(al)?)\b.{0,40}\breprint|not of (this|that|19|20)', note): continue
            t = note + ' ' + it['cap']
            if OTHER_SPORT.search(t) or AWAY.search(t): continue
            if re.search(r'(?i)\b(viewed|seen) from (the )?(Bobby Dodd|stadium|Grant Field)', t): continue   # a view from it
            kind = (r.get('kind') or '').strip()
            row = [it['src'], it['page'], it['credit'], it['lic'], int(y), caption(it, note), it['thumb']]
            if kind == 'action' and FOOT.search(t): fb.append(row); seen.add(it['src'])
            elif kind in ('view', 'event', 'other') and STAND.search(t): st.append(row); seen.add(it['src'])
    fn = os.path.join(ROOT, 'gatech', 'data', 'stadium.json')
    with open(fn, 'w', encoding='utf-8') as f:
        json.dump({'stadium': st, 'football': fb}, f, ensure_ascii=False, separators=(',', ':'))
        f.write('\n')
    print(f'wrote {fn}: {len(st)} of the stadium, {len(fb)} of football being played')


def highlights():
    """yearbook/highlights/highlights-*.json: {year: [{text, source, url}]} -> {year: [[text, source, url]]}."""
    d = os.path.join(ROOT, 'yearbook', 'highlights'); out = {}
    for f in sorted(os.listdir(d)) if os.path.isdir(d) else []:
        if f.startswith('highlights') and f.endswith('.json'):
            for y, v in json.load(open(os.path.join(d, f))).items():
                rows = [[h['text'].strip(), h.get('source', '').strip(), h.get('url', '').strip()] for h in v if h.get('text') and h.get('url')]
                if rows and 1885 <= int(y) <= 2026: out[str(int(y))] = rows[:3]
    return out


def report(out):
    """tools/data/yearbook_report.md: per year, pictures by tab and by source; the thin years."""
    def source(row):
        s = row[1]
        for k, v in (('/bp', 'Blue Print'), ('/tech_', 'Technique'), ('/tq', 'Technique'), ('/alum', 'Alumnus'), ('/arch_', 'archives'), ('/usg', 'System Summary'), ('/cm_', 'Commons/Flickr')):
            if k in s: return v
        return 'building photos'
    lines = ['# Yearbook coverage (gen_yearbook.py merge)', '',
             'Pictures per year, by tab and by source. Thin years (under 10) are where to look next.', '',
             '| Year | All | News | Campus | Life | Sports | Sources |', '|---|---|---|---|---|---|---|']
    thin, empty = [], []
    for y in range(1885, 2027):
        v = out.get(str(y), [])
        if not v: empty.append(y); continue
        c = {k: sum(1 for r in v if r[0] == k) for k in ('news', 'campus', 'life', 'sports')}
        src = {}
        for r in v: src[source(r)] = src.get(source(r), 0) + 1
        if len(v) < 10: thin.append(y)
        lines.append(f"| {y} | {len(v)} | {c['news']} | {c['campus']} | {c['life']} | {c['sports']} | " + ', '.join(f'{k} {n}' for k, n in sorted(src.items(), key=lambda kv: -kv[1])) + ' |')
    def spans(ys):
        out, a = [], None
        for i, y in enumerate(ys):
            if a is None: a = y
            if i + 1 == len(ys) or ys[i + 1] != y + 1: out.append(f'{a}' if a == y else f'{a}-{y}'); a = None
        return ', '.join(out) or 'none'
    lines += ['', f'Years with no pictures: {spans(empty)}', '', f'Thin years (1-9 pictures): {spans(thin)}', '']
    open(os.path.join(ROOT, 'tools', 'data', 'yearbook_report.md'), 'w').write('\n'.join(lines))


def main():
    stage = sys.argv[1] if len(sys.argv) > 1 else 'merge'
    yr = sys.argv[2] if len(sys.argv) > 2 and not sys.argv[2].endswith('.json') else '1885-2026'
    a, _, b = yr.partition('-'); years = (int(a), int(b or a))
    os.makedirs(os.path.join(CACHE, 'items'), exist_ok=True)
    {'bp': stage_bp, 'alumnus': stage_alumnus, 'technique': stage_technique, 'techphoto': stage_techphoto, 'archive': stage_archive,
     'usg': stage_usg, 'commons': stage_commons, 'clean': clean, 'shrink': shrink, 'turn': turn, 'merge': lambda _: merge(), 'all': run_all}[stage](years)


def run_all(years):
    for f in (stage_bp, stage_technique, stage_archive, stage_alumnus, stage_usg, stage_commons, clean, shrink, turn):
        print('==', f.__name__, flush=True); f(years)
    merge()


if __name__ == '__main__':
    main()
