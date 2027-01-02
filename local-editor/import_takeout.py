#!/usr/bin/env python3
"""Import a Google Takeout "Saved places" CSV into blog/data/<category>.json (local helper, git-ignored).

    python3 local-editor/import_takeout.py "EU YEDIM.csv" food

Per row: name = Title, comment = Note, maps_url = the exact Google place link from the CSV.
Coordinates are NOT in the CSV, but the first half of the place id in each link
(".../data=!4m2!3m1!1s0x4799dbe2172ceb7d:0x...") is an S2 cell id of the place's location,
so they are decoded locally (no scraping). City/country for the subtitle comes from
OpenStreetMap reverse geocoding (1 request/second, results cached in local-editor/.geocache.json).

Every decoded pin is cross-checked against OpenStreetMap (verify_coords.py). Pins OSM cannot confirm get
"pin_unverified": true, which the editor shows as a badge until you paste the place's Google share link there.
Imported entries have no score yet (= unrated, hidden on the site until you score them).
Re-running skips rows whose maps_url is already in the file.
"""
import csv, json, math, os, re, ssl, sys, time, urllib.parse, urllib.request

HERE = os.path.dirname(os.path.abspath(__file__))
DATA = os.path.join(HERE, '..', 'blog', 'data')
CACHE = os.path.join(HERE, '.geocache.json')
CA = '/etc/ssl/cert.pem'
CTX = ssl.create_default_context(cafile=CA if os.path.exists(CA) else None)

# ---- S2 cell id -> lat/lng (Hilbert-curve decode + S2's quadratic projection) ----
POS_TO_IJ = [[0, 1, 3, 2], [0, 2, 3, 1], [3, 2, 0, 1], [3, 1, 0, 2]]
POS_TO_ORIENT = [1, 0, 0, 3]


def s2_to_latlng(cell):
    face = cell >> 61
    orient, i, j = face & 1, 0, 0
    for level in range(1, 31):
        pos = (cell >> (2 * (30 - level) + 1)) & 3
        ij = POS_TO_IJ[orient][pos]
        i, j = (i << 1) | (ij >> 1), (j << 1) | (ij & 1)
        orient ^= POS_TO_ORIENT[pos]
    def uv(s):  # st -> uv
        return (4 * s * s - 1) / 3 if s >= 0.5 else (1 - 4 * (1 - s) ** 2) / 3
    u, v = uv((i + .5) / 2 ** 30), uv((j + .5) / 2 ** 30)
    x, y, z = [(1, u, v), (-u, 1, v), (-u, -v, 1), (-1, -v, -u), (v, -1, -u), (v, u, -1)][face]
    return math.degrees(math.atan2(z, math.hypot(x, y))), math.degrees(math.atan2(y, x))


def latlng_from_url(url):
    m = re.search(r'!1s0x([0-9a-f]+):0x[0-9a-f]+', url)
    if not m:
        return None
    lat, lng = s2_to_latlng(int(m.group(1), 16))
    if abs(lat - lng) < 1e-3:       # some ids are not location-based; they decode to nonsense like (48.14, 48.14)
        return None
    return lat, lng


# ---- reverse geocoding (cached) ----
cache = json.load(open(CACHE)) if os.path.exists(CACHE) else {}


def place_label(lat, lng):
    key = f'{lat:.5f},{lng:.5f}'
    if key not in cache:
        url = 'https://nominatim.openstreetmap.org/reverse?' + urllib.parse.urlencode(
            {'lat': lat, 'lon': lng, 'format': 'jsonv2', 'zoom': 10, 'addressdetails': 1, 'accept-language': 'en'})
        req = urllib.request.Request(url, headers={'User-Agent': 'local-blog-editor/1.0'})
        a = json.load(urllib.request.urlopen(req, timeout=20, context=CTX)).get('address', {})
        if a.get('state_district') == 'Greater London':
            a['city'] = 'London'      # Nominatim says "City of Westminster" etc.
        city = a.get('city') or a.get('town') or a.get('village') or a.get('municipality') or a.get('county') or ''
        parts = [city, a.get('country')]
        if a.get('country_code') == 'tr':      # Istanbul is huge: "Kadıköy, Istanbul, Türkiye"
            parts = [a.get('town') or city, a.get('province'), a.get('country')]
        cache[key] = ', '.join(dict.fromkeys(x for x in parts if x))
        json.dump(cache, open(CACHE, 'w'), ensure_ascii=False)
        time.sleep(1.1)                     # Nominatim usage policy: max 1 request/second
    return re.sub(r'\bTurkey$', 'Türkiye', cache[key])


def main(csv_path, cat):
    sys.path.insert(0, HERE)          # (python -I does not add the script folder itself)
    import verify_coords as V
    path = os.path.join(DATA, cat + '.json')
    entries = json.load(open(path, encoding='utf-8')) if os.path.exists(path) else []
    have = {e.get('maps_url') for e in entries}
    rows = [r for r in csv.DictReader(open(csv_path, encoding='utf-8-sig')) if (r.get('Title') or '').strip()]
    added = skipped = nocoord = 0
    for n, r in enumerate(rows, 1):
        url = r['URL'].strip()
        if url in have:
            skipped += 1
            continue
        e = {'name': r['Title'].strip()}
        pt = latlng_from_url(url)
        if pt:
            e['lat'], e['lng'] = round(pt[0], 6), round(pt[1], 6)
            sub = place_label(*pt)
            if sub:
                e['subtitle'] = sub
            status, _ = V.check(e['name'], pt)
            if status not in V.CONFIRMED:
                e['pin_unverified'] = True
        else:
            nocoord += 1
            e['pin_unverified'] = True
        if url:
            e['maps_url'] = url
        if r.get('Note', '').strip():
            e['comment'] = r['Note'].strip()
        entries.append(e)
        added += 1
        print(f'{n:3}/{len(rows)}  {e["name"]:<45} {e.get("subtitle", "?"):<28} {e.get("lat", "")}, {e.get("lng", "")}  {"?" if e.get("pin_unverified") else "ok"}', flush=True)
    with open(path, 'w', encoding='utf-8') as f:
        json.dump(entries, f, ensure_ascii=False, indent=2)
        f.write('\n')
    print(f'{sum(1 for e in entries if e.get("pin_unverified"))} entries in the file now have unverified pins')
    print(f'\nAdded {added}, skipped {skipped} already present, {nocoord} without coordinates -> {path}')


if __name__ == '__main__':
    if len(sys.argv) == 2 and sys.argv[1] == '--selftest':
        # Gelupo, Archer Street, Soho, London is at about 51.5117, -0.1337
        print(latlng_from_url('https://www.google.com/maps/place/Gelupo/data=!4m2!3m1!1s0x487604d397b8bc6b:0x208f804b1fe29a9f'))
        sys.exit()
    main(sys.argv[1], sys.argv[2])
