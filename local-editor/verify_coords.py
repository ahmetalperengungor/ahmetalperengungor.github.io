#!/usr/bin/env python3
"""Cross-check decoded coordinates against OpenStreetMap (local helper, git-ignored).

    python3 local-editor/verify_coords.py "EU YEDIM.csv"        # writes local-editor/.verify.json and prints a summary

For every CSV row: take the S2-decoded point (import_takeout.py), search OSM (Nominatim) for the place NAME
inside a ~15 km box around it, and compare. OSM is independent of Google, so agreement is real evidence.
"""
import csv, difflib, json, math, os, re, ssl, sys, time, unicodedata, urllib.parse, urllib.request
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import import_takeout as T

CTX = T.CTX
OUT = os.path.join(T.HERE, '.verify.json')
BOX = 0.14   # degrees, ~15 km


def norm(s):
    s = unicodedata.normalize('NFKD', s).encode('ascii', 'ignore').decode().lower()
    return re.sub(r'[^a-z0-9 ]+', ' ', s).strip()


def core(title):
    return re.split(r'\s+[|–-]\s+|\s*\(', title)[0].strip()


def dist_m(a, b):
    dx = (a[1] - b[1]) * 111320 * math.cos(math.radians(a[0])); dy = (a[0] - b[0]) * 110540
    return math.hypot(dx, dy)


def search(name, lat, lng):
    q = urllib.parse.urlencode({'q': name, 'format': 'jsonv2', 'limit': 20, 'bounded': 1,
        'viewbox': f'{lng - BOX},{lat + BOX},{lng + BOX},{lat - BOX}', 'accept-language': 'en'})
    req = urllib.request.Request('https://nominatim.openstreetmap.org/search?' + q, headers={'User-Agent': 'local-blog-editor/1.0'})
    rows = json.load(urllib.request.urlopen(req, timeout=20, context=CTX))
    time.sleep(1.1)
    return rows


def similar(a, b):
    a, b = norm(a), norm(b)
    return bool(a and b) and (a in b or b in a or difflib.SequenceMatcher(None, a, b).ratio() >= 0.8)


def check(title, pt):
    """-> (status, osm candidates). status: agree | agree-multi | osm-differs | ambiguous | not-in-osm | no-decode"""
    if not pt:
        return 'no-decode', []
    hits = [(float(x['lat']), float(x['lon']), x.get('name') or '') for x in search(core(title), *pt)]
    hits = [h for h in hits if similar(core(title), h[2])]
    hits = sorted({(round(h[0], 5), round(h[1], 5)): h for h in hits}.values(), key=lambda h: dist_m(pt, h[:2]))
    osm = [(h[0], h[1], h[2], round(dist_m(pt, h[:2]))) for h in hits[:4]]
    if not hits:
        return 'not-in-osm', osm
    near = osm[0][3] <= 300
    if len(hits) == 1:
        return ('agree' if near else 'osm-differs'), osm
    return ('agree-multi' if near else 'ambiguous'), osm


CONFIRMED = ('agree', 'agree-multi')


def main(path):
    rows = [r for r in csv.DictReader(open(path, encoding='utf-8-sig')) if r['Title'].strip()]
    out = []
    for n, r in enumerate(rows, 1):
        pt = T.latlng_from_url(r['URL'])
        status, osm = check(r['Title'], pt)
        out.append({'name': r['Title'], 'decoded': pt, 'status': status, 'osm': osm})
        print(f'{n:3}/{len(rows)} {status:<12} {r["Title"][:48]:<48} {osm[0][3] if osm else "-"}', flush=True)
    json.dump(out, open(OUT, 'w'), ensure_ascii=False, indent=1)
    from collections import Counter
    print(Counter(i['status'] for i in out))


if __name__ == '__main__':
    main(sys.argv[1])
