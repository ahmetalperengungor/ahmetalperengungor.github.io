#!/usr/bin/env python3
"""Turn the original photos in food_photos/ into web photos and attach them to the places in food.json.

    python3 local-editor/publish_photos.py            # convert new or changed photos, update food.json
    python3 local-editor/publish_photos.py --check    # only show which photo goes to which place

Name a photo after its place: "pier house.heic", "pier house 2.heic" (up to 5, shown in that order).
A shortened name is fine if it fits only one place. Anything else goes in ALIASES below.

Every photo is saved as WebP (longest side 1600 px). For places scoring HD_SCORE or more, the first
photo also gets a large version, which the site uses on the full-screen cover of the number 1. Rerun after
changing a score. All metadata (GPS position, date, camera) is removed; only the colour profile is kept.
The originals are only read, and food_photos/ is not in Git. Needs macOS (sips, for HEIC) and Pillow.
Commit and push blog/ afterwards to publish.
"""
import hashlib
import json
import os
import re
import subprocess
import sys
import tempfile
import unicodedata

from PIL import Image, ImageOps

from server import write_json_atomic

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SOURCES = os.path.join(ROOT, 'food_photos')
TARGET = os.path.join(ROOT, 'blog', 'photos', 'food')
DATA = os.path.join(ROOT, 'blog', 'data', 'food.json')
# what each output was made from, so unchanged photos are not converted again (ignored by Git)
MADE = os.path.join(ROOT, 'local-editor', '.photos.json')

PX, QUALITY = 1600, 80              # every photo
HD_PX, HD_QUALITY = 3840, 82        # extra version for the cover
HD_SCORE = 9.0
MAX_PER_PLACE = 5
TYPES = {'.heic', '.heif', '.jpg', '.jpeg', '.png', '.webp'}

# file name (without extension, with or without the photo number) -> name of the place in food.json
ALIASES = {
    'img 0355': 'An An 1',
    'halal fried chicken paris': 'Golden Fried Chicken',
    'sendlings speczial kebap': "Sendling's Spezial Kebap House",
    'sidnex sussex': 'Sidney Sussex College Dining Hall',
    'wirsthaus hüttn': "Wirtshaus Hütt'n",
    'zitronengrass': 'Zitronengras Asia-Bistro',
}


def plain(s):
    """'Köz Türkisches' -> 'koz turkisches': no accents, no apostrophes, single spaces."""
    s = unicodedata.normalize('NFKD', s.casefold().replace('ı', 'i'))
    s = ''.join(c for c in s if not unicodedata.combining(c) and c not in "'’")
    return ' '.join(re.findall(r'[a-z0-9]+', s))


def find_place(stem, entries):
    """(entry, photo number) for a file name, or (None, why not)."""
    full = plain(stem)
    m = re.fullmatch(r'(.+) (\d+)', full)
    tries = [(full, 0)] + ([(m[1], int(m[2]))] if m else [])    # "steinheil 16" is a name, "pier house 2" a number
    aliases = {plain(k): v for k, v in ALIASES.items()}
    for name, number in tries:                                   # aliases and exact names first
        wanted = plain(aliases.get(name, name))
        hits = [e for e in entries if plain(e['name']) == wanted]
        if len(hits) == 1:
            return hits[0], number or (99 if name in aliases else 0)
    for name, number in tries:                                   # then a part of one name
        part = name.replace(' ', '')
        hits = [e for e in entries if len(part) >= 3 and part in plain(e['name']).replace(' ', '')]
        if len(hits) == 1:
            return hits[0], number
        if hits:
            return None, 'fits several places: ' + ', '.join(e['name'] for e in hits)
    return None, 'no place with this name'


def convert(source, outputs):
    """Write one source photo as each (path, longest side, quality) in `outputs`."""
    with tempfile.TemporaryDirectory() as td:
        jpg = os.path.join(td, 'full.jpg')
        subprocess.run(['sips', '-s', 'format', 'jpeg', '-s', 'formatOptions', '100', source, '--out', jpg],
                       check=True, capture_output=True)
        with Image.open(jpg) as original:
            icc = original.info.get('icc_profile')               # iPhone colours are Display P3
            upright = ImageOps.exif_transpose(original).convert('RGB')
        for path, px, quality in outputs:
            im = upright.copy()
            im.thumbnail((px, px), Image.LANCZOS)                # only shrinks
            im.save(path, 'WEBP', quality=quality, method=6, icc_profile=icc, exif=b'', xmp=b'')


def main():
    check = '--check' in sys.argv[1:]
    with open(DATA, encoding='utf-8') as f:
        entries = json.load(f)
    files = sorted(f for f in os.listdir(SOURCES)
                   if not f.startswith('.') and os.path.splitext(f)[1].lower() in TYPES)
    if not files:
        sys.exit('No photos in food_photos/, nothing to do.')

    places, problems = {}, []                                    # id(entry) -> (entry, [(number, file)])
    for f in files:
        entry, number = find_place(os.path.splitext(f)[0], entries)
        if entry is None:
            problems.append(f'{f}: {number}')
        else:
            places.setdefault(id(entry), (entry, []))[1].append((number, f))

    try:
        with open(MADE, encoding='utf-8') as f:
            made = json.load(f)
    except (OSError, ValueError):
        made = {}
    converted, used = 0, {}                                      # used: output name -> source file
    if not check:
        os.makedirs(TARGET, exist_ok=True)

    for entry, photos in places.values():
        photos.sort()
        for _, f in photos[MAX_PER_PLACE:]:
            problems.append(f'{f}: {entry["name"]} already has {MAX_PER_PLACE} photos')
        names, hd = [], None
        for i, (_, f) in enumerate(photos[:MAX_PER_PLACE]):
            base = plain(os.path.splitext(f)[0]).replace(' ', '-')
            name = base + '.webp'
            if name in used:
                sys.exit(f'{f} and {used[name]} would both become {name}: rename one of them.')
            used[name] = f
            names.append(name)
            if check:
                continue
            source = os.path.join(SOURCES, f)
            with open(source, 'rb') as fh:
                digest = hashlib.sha1(fh.read()).hexdigest()
            wanted = [(name, PX, QUALITY)]
            if i == 0 and entry.get('score', 0) >= HD_SCORE:
                hd = base + '.hd.webp'
                wanted.append((hd, HD_PX, HD_QUALITY))
            todo = [(os.path.join(TARGET, n), px, q) for n, px, q in wanted
                    if made.get(n) != f'{digest} {px} {q}' or not os.path.exists(os.path.join(TARGET, n))]
            if todo:
                convert(source, todo)
                converted += 1
                print(f'converted {f}', flush=True)
            made.update({n: f'{digest} {px} {q}' for n, px, q in wanted})
        if check:
            print(f'{entry["name"]} ({entry.get("score")}): ' + ', '.join(f for _, f in photos[:MAX_PER_PLACE]))
            continue
        # photos uploaded in the local editor stay, after these; hotlinked examples give way to the real ones
        own = [p for p in entry.get('photos', []) if not p.endswith('.webp') and '//' not in p]
        entry['photos'] = names + own
        entry.pop('photo_credits', None)
        entry.pop('shows', None)
        if hd:
            entry['photo_hd'] = hd
        else:
            entry.pop('photo_hd', None)

    if not check:
        write_json_atomic(DATA, entries)
        referenced = {p for e in entries for p in [*e.get('photos', []), e.get('photo_hd')]}
        for f in os.listdir(TARGET):
            if f.endswith('.webp') and f not in referenced:
                os.remove(os.path.join(TARGET, f))
                made.pop(f, None)
                print(f'removed unused {f}')
        with open(MADE, 'w', encoding='utf-8') as f:
            json.dump(made, f, indent=1)
        size = sum(os.path.getsize(os.path.join(TARGET, f)) for f in os.listdir(TARGET))
        print(f'{len(used)} photos on {len(places)} places, {converted} converted, '
              f'blog/photos/food is {size / 1e6:.1f} MB')
    for p in problems:
        print('NOT PUBLISHED', p)


if __name__ == '__main__':
    main()
