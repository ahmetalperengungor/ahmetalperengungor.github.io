#!/usr/bin/env python3
"""Local-only editor for the blog data (NOT part of the website, git-ignored).

Run:   python3 local-editor/server.py
Open:  http://127.0.0.1:8765/local-editor/

It serves the whole repo (so /blog/ previews the real site) and adds a small API
that reads/writes blog/data/<category>.json and stores photos in blog/photos/<category>/.
Only listens on 127.0.0.1. Standard library only.
"""
import json, os, re, ssl, subprocess, sys, tempfile, urllib.parse, urllib.request
from http import HTTPStatus
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer

ROOT = os.path.realpath(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'))
DATA = os.path.join(ROOT, 'blog', 'data')
PHOTOS = os.path.join(ROOT, 'blog', 'photos')
PORT = int(os.environ.get('PORT', 8765))
UA = 'local-blog-editor/1.0'
MAX_UPLOAD = 40 * 1024 * 1024
MAX_PHOTO_PX = 1400            # longest side of stored photos
# This Python build may ship without CA certificates; fall back to macOS's own bundle
_CA = '/etc/ssl/cert.pem'
SSL_CTX = ssl.create_default_context(cafile=_CA if os.path.exists(_CA) else None)
CAT_RE = re.compile(r'^[a-z0-9-]+$')


def known_categories():
    """Category ids are read from GROUPS in blog.js, so the editor can't drift from the site."""
    src = open(os.path.join(ROOT, 'blog', 'blog.js'), encoding='utf-8').read()
    src = src[src.index('const GROUPS'):]          # skip the rating definitions above it (they look similar)
    return set(re.findall(r"\{\s*id:\s*'([a-z0-9-]+)',\s*label:", src)) - {'places', 'tastes'}


def slug(s):
    s = re.sub(r'[^A-Za-z0-9._-]+', '-', s).strip('-.')
    return s[:60] or 'photo'


# ---------- Google Maps link resolving ----------
MAPS_HOSTS = re.compile(r'^(www\.)?google\.[a-z.]+$|^maps\.google\.[a-z.]+$|^maps\.app\.goo\.gl$|^goo\.gl$')


def parse_maps_url(url):
    """Pull name + coordinates out of a (long) Google Maps URL."""
    u = urllib.parse.urlparse(url)
    q = urllib.parse.parse_qs(u.query)
    out = {'name': None, 'lat': None, 'lng': None}
    m = re.search(r'/maps/place/([^/@?]+)', u.path)
    if m:
        out['name'] = urllib.parse.unquote_plus(m.group(1))
    # !3d<lat>!4d<lng> is the exact pin; @lat,lng is only the map viewport centre
    m = re.search(r'!3d(-?\d+\.\d+)!4d(-?\d+\.\d+)', url)
    if not m:
        m = re.search(r'@(-?\d+\.\d+),(-?\d+\.\d+)', url)
    if not m:
        for key in ('query', 'q', 'll'):
            if key in q:
                m = re.match(r'^\s*(-?\d+\.\d+)\s*,\s*(-?\d+\.\d+)\s*$', q[key][0])
                if m:
                    break
    if m:
        out['lat'], out['lng'] = float(m.group(1)), float(m.group(2))
    return out


def resolve_maps(url):
    u = urllib.parse.urlparse(url.strip())
    if u.scheme not in ('http', 'https') or not MAPS_HOSTS.match(u.hostname or ''):
        raise ValueError('That does not look like a Google Maps link')

    class Guard(urllib.request.HTTPRedirectHandler):   # only ever follow redirects to Google hosts
        def redirect_request(self, req, fp, code, msg, headers, newurl):
            h = urllib.parse.urlparse(newurl).hostname or ''
            if not (MAPS_HOSTS.match(h) or h.startswith('consent.google.')):
                raise ValueError('Unexpected redirect target: ' + h)
            return super().redirect_request(req, fp, code, msg, headers, newurl)

    opener = urllib.request.build_opener(Guard, urllib.request.HTTPSHandler(context=SSL_CTX))
    # A browser-like User-Agent/cookie makes Google serve an interstitial page instead of the redirect
    # that carries the exact coordinates, so ask like a plain command-line client does.
    req = urllib.request.Request(url.strip(), headers={'User-Agent': 'curl/8.7.1', 'Accept': '*/*'})
    with opener.open(req, timeout=15) as r:
        final = r.geturl()
    fu = urllib.parse.urlparse(final)
    if (fu.hostname or '').startswith('consent.google.'):
        final = urllib.parse.parse_qs(fu.query).get('continue', [final])[0]
        fu = urllib.parse.urlparse(final)
    info = parse_maps_url(final)
    if fu.path.startswith('/maps/place/'):
        final = urllib.parse.urlunparse(fu._replace(query='', fragment=''))   # drop tracking params
    info['maps_url'] = final
    return info


def geocode(q):
    url = 'https://nominatim.openstreetmap.org/search?' + urllib.parse.urlencode(
        {'q': q, 'format': 'jsonv2', 'limit': 8, 'addressdetails': 1, 'accept-language': 'en'})
    with urllib.request.urlopen(urllib.request.Request(url, headers={'User-Agent': UA}), timeout=15, context=SSL_CTX) as r:
        rows = json.load(r)
    for x in rows:
        if x.get('address', {}).get('country_code') == 'tr':
            x['address']['country'] = 'Türkiye'
    return [{
        'name': x.get('name') or x['display_name'].split(',')[0],
        'display': x['display_name'],
        'lat': float(x['lat']), 'lng': float(x['lon']),
        'type': x.get('type'),
        'address': x.get('address', {}),
    } for x in rows]


# ---------- Data validation ----------
def validate(entries):
    if not isinstance(entries, list):
        raise ValueError('Expected a list')
    for i, e in enumerate(entries):
        if not isinstance(e, dict) or not isinstance(e.get('name'), str) or not e['name'].strip():
            raise ValueError(f'Entry {i}: missing name')
        sc = e.get('score')          # missing = unrated draft (hidden on the site)
        if sc is not None and (isinstance(sc, bool) or not isinstance(sc, (int, float)) or not 0 <= sc <= 10):
            raise ValueError(f'Entry {i} ({e["name"]}): score must be a number 0-10')
        rt = e.get('ratings')
        if rt is not None and (not isinstance(rt, dict) or any(
                isinstance(v, bool) or not isinstance(v, (int, float)) or not 1 <= v <= 10 or v * 2 != int(v * 2)
                for v in rt.values())):
            raise ValueError(f'Entry {i} ({e["name"]}): ratings must be 1 to 10 in steps of 0.5')
        for p in e.get('photos', []):
            if not isinstance(p, str) or '/' in p and not re.match(r'^(https?:)?//', p):
                raise ValueError(f'Entry {i}: bad photo name {p!r}')


def write_json_atomic(path, entries):
    fd, tmp = tempfile.mkstemp(dir=os.path.dirname(path), suffix='.tmp')
    with os.fdopen(fd, 'w', encoding='utf-8') as f:
        json.dump(entries, f, ensure_ascii=False, indent=2)
        f.write('\n')
    os.replace(tmp, path)


def store_photo(cat, filename, body):
    """Save an uploaded photo as a JPEG (longest side <= MAX_PHOTO_PX). HEIC etc. get converted."""
    folder = os.path.join(PHOTOS, cat)
    os.makedirs(folder, exist_ok=True)
    base = slug(os.path.splitext(filename)[0])
    name, n = base + '.jpg', 2
    while os.path.exists(os.path.join(folder, name)):
        name, n = f'{base}-{n}.jpg', n + 1
    dest = os.path.join(folder, name)
    ext = os.path.splitext(filename)[1].lower() or '.img'
    with tempfile.TemporaryDirectory() as td:
        src = os.path.join(td, 'in' + ext)
        open(src, 'wb').write(body)
        # only shrink, never enlarge
        dims = subprocess.run(['sips', '-g', 'pixelWidth', '-g', 'pixelHeight', src], capture_output=True, text=True).stdout
        longest = max([int(x) for x in re.findall(r'pixel(?:Width|Height): (\d+)', dims)] or [0])
        resize = ['-Z', str(MAX_PHOTO_PX)] if longest > MAX_PHOTO_PX else []
        r = subprocess.run(['sips', '-s', 'format', 'jpeg', '-s', 'formatOptions', '82', *resize,
                            src, '--out', dest], capture_output=True, text=True)
        if r.returncode != 0 or not os.path.exists(dest):
            raise ValueError('Could not read that image: ' + (r.stderr or r.stdout).strip()[:200])
    return name


class Handler(SimpleHTTPRequestHandler):
    def __init__(self, *a, **kw):
        super().__init__(*a, directory=ROOT, **kw)

    # --- helpers ---
    def send_json(self, obj, status=200):
        body = json.dumps(obj, ensure_ascii=False).encode()
        self.send_response(status)
        self.send_header('Content-Type', 'application/json; charset=utf-8')
        self.send_header('Content-Length', str(len(body)))
        self.send_header('Cache-Control', 'no-store')
        self.end_headers()
        self.wfile.write(body)

    def end_headers(self):
        self.send_header('Cache-Control', 'no-store')
        super().end_headers()

    def local_request_ok(self):
        """Refuse requests that come from other websites (a page in your browser could otherwise
        POST to localhost): Host must be local and, if an Origin is sent, it must be this server."""
        host = (self.headers.get('Host') or '').split(':')[0]
        if host not in ('127.0.0.1', 'localhost'):
            return False
        origin = self.headers.get('Origin')
        if origin and urllib.parse.urlparse(origin).hostname not in ('127.0.0.1', 'localhost'):
            return False
        return True

    def cat_from(self, path, prefix):
        cat = path[len(prefix):]
        if not CAT_RE.match(cat) or cat not in known_categories():
            raise ValueError('Unknown category')
        return cat

    # --- routes ---
    def do_GET(self):
        u = urllib.parse.urlparse(self.path)
        if u.path.startswith('/.git') or u.path.startswith('/local-editor/server'):
            return self.send_error(HTTPStatus.NOT_FOUND)
        if not u.path.startswith('/api/'):
            return super().do_GET()
        if not self.local_request_ok():
            return self.send_json({'error': 'forbidden'}, 403)
        q = urllib.parse.parse_qs(u.query)
        try:
            if u.path.startswith('/api/data/'):
                cat = self.cat_from(u.path, '/api/data/')
                p = os.path.join(DATA, cat + '.json')
                return self.send_json(json.load(open(p, encoding='utf-8')) if os.path.exists(p) else [])
            if u.path == '/api/geocode':
                return self.send_json(geocode(q['q'][0]))
            if u.path == '/api/reverse':
                import import_takeout as T          # same "City, Country" labelling as the importer
                return self.send_json({'label': T.place_label(float(q['lat'][0]), float(q['lng'][0]))})
            if u.path == '/api/resolve':
                return self.send_json(resolve_maps(q['url'][0]))
            return self.send_json({'error': 'not found'}, 404)
        except Exception as ex:   # surfaced in the editor UI
            return self.send_json({'error': str(ex)}, 400)

    def do_PUT(self):
        u = urllib.parse.urlparse(self.path)
        if not self.local_request_ok():
            return self.send_json({'error': 'forbidden'}, 403)
        try:
            length = int(self.headers.get('Content-Length') or 0)
            if length > MAX_UPLOAD:
                raise ValueError('Too large')
            body = self.rfile.read(length)
            if u.path.startswith('/api/data/'):
                cat = self.cat_from(u.path, '/api/data/')
                entries = json.loads(body)
                validate(entries)
                write_json_atomic(os.path.join(DATA, cat + '.json'), entries)
                return self.send_json({'ok': True, 'count': len(entries)})
            if u.path.startswith('/api/photo/'):
                cat = self.cat_from(u.path, '/api/photo/')
                fn = urllib.parse.parse_qs(u.query).get('name', ['photo.jpg'])[0]
                return self.send_json({'name': store_photo(cat, fn, body)})
            return self.send_json({'error': 'not found'}, 404)
        except Exception as ex:
            return self.send_json({'error': str(ex)}, 400)

    def log_message(self, fmt, *args):
        if self.path.startswith('/api/'):
            sys.stderr.write('%s\n' % (fmt % args))


if __name__ == '__main__':
    srv = ThreadingHTTPServer(('127.0.0.1', PORT), Handler)
    print(f'Blog editor: http://127.0.0.1:{PORT}/local-editor/\nBlog preview: http://127.0.0.1:{PORT}/blog/\n(Ctrl+C to stop)')
    try:
        srv.serve_forever()
    except KeyboardInterrupt:
        pass
