/* Blog: one cover per category, each opening into its map, its numbers 2 to 10 and its full list.
   To add a category: add it to GROUPS below, create data/<id>.json and give it colours at the top of blog.css ([data-cat=<id>]).
   To add an entry: add an object to the matching data/<id>.json file (see data/README.md).
   A category may define `ratings` (extra 1-10 sub-scores, stored per entry as "ratings": {id: value}).
   The local editor reads GROUPS and the *_RATINGS lists from this file, so keep them as plain lists like they are. */

// Sub-scores for cities & towns, each 1 to 10 in steps of 0.5. All read the same way: 10 is always the
// good end (so Affordability: 10 = very cheap, 1 = very expensive). `w` is the weight in the average.
const CITY_RATINGS = [
  { id: 'charm',     w: 3, label: 'Feel' },
  { id: 'sights',    w: 3, label: 'To do',         hint: 'everything worth doing and seeing: museums, historic and natural sights, landmarks' },
  { id: 'food',      w: 2, label: 'Food',          hint: 'overall food scene' },
  { id: 'nature',    w: 2, label: 'Nature',        hint: 'how much nature is part of the city\'s feel: green space, sea, river, mountains, views' },
  { id: 'walk',      w: 1, label: 'Walkability',   hint: 'compact, pleasant on foot, public transport' },
  { id: 'afford',    w: 1, label: 'Affordability', hint: '10 = very cheap, 1 = very expensive' },
];

// Sub-scores for cheese, each 1 to 10 in steps of 0.5. Unlike the city ones these are TRAITS, not quality:
// 10 is not "better", it is just "more" (harder, smellier, saltier), so the
// sort offers both directions (`top` = label of the 10 end, `bottom` = label of the 1 end). They have no weight
// `w` because an average of them would mean nothing. `optional` entries may be left empty (Ay did not try everything).
const CHEESE_RATINGS = [
  { id: 'hard',   label: 'Hardness',   top: 'Hardest',        bottom: 'Softest',         hint: '1 = spreadable or very soft, 3 = soft and sliceable, 5 = semi-firm, 7 = firm, 10 = rock-hard, crystalline, for grating' },
  { id: 'smooth', label: 'Smoothness', top: 'Smoothest',      bottom: 'Crumbliest',      hint: '1 = dry, crumbly, grainy or rubbery, 10 = buttery smooth, melts in the mouth' },
  { id: 'aroma',  label: 'Flavour',    top: 'Strongest flavour', bottom: 'Mildest flavour', hint: 'How intense the taste is: 1 = very mild, 5 = clearly aromatic, 10 = very sharp and strong' },
  { id: 'smell',  label: 'Smell',      top: 'Smelliest',      bottom: 'Least smelly',    hint: 'Smell of the cheese and especially the rind: 1 = almost none, 10 = very stinky' },
  { id: 'salt',   label: 'Saltiness',  top: 'Saltiest',       bottom: 'Least salty',     hint: '1 = bland / unsalted, 5 = normal, 10 = very salty' },
  { id: 'ay',     label: 'Ay\'s score', sortLabel: 'Ay\'s highest score', optional: true, hint: 'Ay\'s own score, 1 to 10. Empty when Ay did not try it' },
];

// Average scores shown above the full list: one bar chart with tabs.
// Each group (= tab) charts the average score per tag; a row is a tag name or { label, any: [tags] };
// `main: true` groups by the first (main) tag; `field: 'brand'` groups by that entry field;
// a group can set its own `max`, and `top: N` makes its bars the average of only the best N entries of each row. Rows with fewer than `min` entries are left out (at most `max` rows).
const CHEESE_STATS = {
  min: 2, max: 8,
  groups: [
    { tab: 'Kind', main: true },
    { tab: 'Country', top: 4, tags: ['Netherlands', 'Switzerland', 'Austria', 'Germany', 'France', 'Italy', 'Spain', 'Denmark', 'Türkiye', 'Ireland'] },
    { tab: 'Type', tags: ['Gouda', 'Bergkäse', 'Comté', 'Gruyère', 'Butterkäse', 'Emmental', 'Cheddar', 'Brie', 'Provolone', 'Blue cheese'] },
    { tab: 'Brand', field: 'brand', max: 10 },
    { tab: 'Character', tags: ['Aromatic', 'Buttery', 'Nutty', 'Creamy', 'Crystals', 'Salty', 'Tingling', 'Very smelly', 'Everyday', 'Breakfast cheese'] },
  ],
};

const GROUPS = [
  { id: 'places', label: 'Places', map: true, cats: [
    { id: 'food',        label: 'Food places', unit: ['place', 'places'],
                    note: 'Very biased list of places I have tried, score includes everything from taste to price and portions.' },
    { id: 'cities',      label: 'Cities & towns', unit: ['city or town', 'cities & towns'], ratings: CITY_RATINGS,
                    note: 'Ranking based on how much I would recommend visiting as a tourist, tried to be unbiased (but still is) as much as possible. Todo suggestions are written by LLM, üşendim.' },
  ]},
  { id: 'tastes', label: 'Tastes', map: false, cats: [
    { id: 'cheese',      label: 'Cheese', unit: ['cheese', 'cheeses'], ratings: CHEESE_RATINGS,
                    note: 'Ranking of my fully biased cheese list, price is not include in the ratings, purely how much I like it. Detailed explanations etc. are LLM generated based my initial comments',
                    guide: { vibe: 'About this cheese', do: 'How it is made & aged', tips: 'Good to know' }, aged: true, stats: CHEESE_STATS },
  ]},
];

// ---------- Small helpers ----------
const $ = (s, root = document) => root.querySelector(s);
const $$ = (s, root = document) => [...root.querySelectorAll(s)];
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) =>
  ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const mean = (a) => a.reduce((s, x) => s + x, 0) / a.length;
const number = (v) => { const n = parseFloat(v); return isFinite(n) ? n : null; };
// lower case without accents, so "dusseldorf" finds "Düsseldorf"
const plain = (t) => String(t).normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/ß/g, 'ss').replace(/ı/g, 'i');
const norm = (t) => plain(t).toLowerCase().trim();
const calm = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
const scoreText = (s) => Number(s) === 10 ? '10' : Number(s).toFixed(1);
const count = (n, cat) => `${n} ${(cat.unit || ['entry', 'entries'])[n === 1 ? 0 : 1]}`;

// The width of a name's longest word at font size 1, so that the styles can keep a name small enough for its words to fit
// (`--word` in blog.css). Measured with the real font, see `ready` in buildCovers; a little is added to be safe.
const pen = document.createElement('canvas').getContext('2d');
function widest(name) {
  pen.font = '800 100px Besley, Rockwell, Georgia, serif';
  const words = name.split(/\s+/).flatMap((w) => w.length > 15 ? w.split(/(?<=-)/) : w);   // only a very long word may break at its hyphen
  return +(Math.max(...words.map((w) => pen.measureText(w).width)) / 98).toFixed(2);
}
const fit = (name) => `style="--word:${widest(name)}"`;

// ---------- Reading an entry ----------
const title = (e) => e.type ? e.name.replace(/ - /g, ', ') : e.name;   // cheese: "Gouda - Old Amsterdam"
const kind = (e) => e.tags?.[0] || 'Other';
const country = (e) => (e.subtitle || '').split(',').pop().trim().replace(/^Northern /, '');
const town = (e) => (e.subtitle || '').split(',')[0].trim();
const mapsUrl = (e) => e.maps_url ||
  (e.lat != null && e.lng != null ? `https://www.google.com/maps/search/?api=1&query=${e.lat},${e.lng}` : null);
const ratingsOf = (e, cat) => (cat.ratings || []).map((r) => ({ ...r, v: number(e.ratings?.[r.id]) })).filter((r) => r.v != null);
// Price level 1 (cheap) to 4 (most expensive), as € signs with the missing ones pale
function priceHTML(e) {
  const n = Math.max(0, Math.min(4, Math.round(number(e.price) || 0)));
  return n ? `<span class="price" role="img" aria-label="Price level ${n} of 4">${'€'.repeat(n)}<i>${'€'.repeat(4 - n)}</i></span>` : '';
}
// The line under a name: kind, place and price as separate items
const metaHTML = (e) => `<span class="meta">${[e.tags?.[0] && e.tags[0] !== 'Other' && `<b>${esc(e.tags[0])}</b>`, e.subtitle && `<span>${esc(e.subtitle)}</span>`, priceHTML(e)].filter(Boolean).join('')}</span>`;
// `aged` is stored in months; short ages read better in weeks
const agedText = (e) => e.aged == null ? '' : (e.aged_min ? 'at least ' : '') +
  (e.aged < 3 ? `${Math.round(e.aged * 4.345)} weeks` : `${+e.aged.toFixed(1)} months`);

// Opening words of a comment: whole sentences until there is enough, cut at a word when one runs long
function opening(e, min, max) {
  let out = '';
  for (const s of String(e.comment || '').split(/(?<=[.!?])\s+/)) {
    out += (out ? ' ' : '') + s;
    if (out.length >= min) break;
  }
  return out.length <= max ? out : out.slice(0, max).replace(/[\s,;:.(]+\S*$/, '') + '…';
}

// A photo is either a full URL or a file name inside blog/photos/<category>/.
// Wikimedia Commons thumbnails come in fixed widths, so the browser gets all of them and takes the one that fits
// (`sizes` = how wide the photo is shown, `max` = the largest width worth offering there). `width` is the size of the original,
// from the photo's credit: a cover may load the original itself when it is smaller than the largest thumbnail.
// Your own photos can have a large version next to them (`photo_hd`, "name.hd.webp"), used on the cover only.
const WIDTHS = [500, 960, 1280, 1920, 3840];
const photoUrl = (p, cat, width = 960) =>
  /^(https?:)?\/\/|^\//.test(p) ? p.replace(/\/960px-/, `/${width}px-`) : `photos/${cat.id}/${p}`;
function photoHTML(e, i, cat, { sizes, alt = '', max = 1920, more = '' }) {
  const p = e.photos[i], width = e.photo_credits?.[i]?.width || Infinity;
  const set = !p.includes('/960px-') ? [] : WIDTHS.filter((w) => w <= max && w < width).map((w) => [photoUrl(p, cat, w), w]);
  if (set.length && width > 1920 && width < max) set.push([p.replace(/\/thumb(\/.+)\/960px-[^/]*$/, '$1'), width]);
  const src = max > 1920 && e.photo_hd === p.replace(/\.webp$/, '.hd.webp') ? e.photo_hd : p;
  return `<img src="${esc(photoUrl(src, cat))}"${set.length ? ` srcset="${set.map(([url, w]) => `${esc(url)} ${w}w`).join(', ')}" sizes="${sizes}"` : ''} alt="${esc(alt)}"${more}>`;
}

// Entries without a photo of their own share one per dish or type (shared-photos.json): the first rule whose tags the entry
// all has (its country counts as a tag) wins, so the rules go from specific to general. A rule with several photos deals them out in turn.
// A rule's optional `names` picks entries by name, before any tags are looked at.
const sharedPhotos = () => cache.shared ||= fetch('shared-photos.json', { cache: 'no-cache' })
  .then((r) => { if (!r.ok) throw new Error(r.status); return r.json(); })
  .catch((err) => { console.error('Could not load the shared photos', err); return {}; });
function sharePhotos(entries, rules = []) {
  const used = new Map();
  for (const e of entries) {
    if (e.photos?.length) continue;
    const has = new Set([...(e.tags || []), country(e)]);
    const rule = rules.find((r) => r.names?.includes(e.name)) || rules.find((r) => r.tags.every((t) => has.has(t)));
    if (!rule) continue;
    const n = used.get(rule) || 0, photo = rule.photos[n % rule.photos.length];
    used.set(rule, n + 1);
    e.photos = [photo.src]; e.photo_credits = [photo]; e.shows = photo.shows;   // `shows` = what is on it, also marks it as shared
  }
}

// ---------- Data ----------
const cache = {};
const load = (catId) => cache[catId] ||= Promise.all([fetch(`data/${catId}.json`, { cache: 'no-cache' })
  .then((r) => { if (!r.ok) throw new Error(r.status); return r.json(); })
  .catch((err) => { console.error('Could not load', catId, err); return []; }), sharedPhotos()])
  .then(([list, shared]) => {
    const out = list.filter((e) => e.score != null).map((e, i) => ({ ...e, score: Number(e.score), id: e.id || `${catId}-${i}` }));
    out.sort((a, b) => b.score - a.score || a.name.localeCompare(b.name));
    out.forEach((e, i) => { e.rank = i && out[i - 1].score === e.score ? out[i - 1].rank : i + 1; });   // equal scores share a rank
    sharePhotos(out, shared[catId]);
    return out;
  });

// A food place belongs to a city when one of the place names in its `subtitle` ("Kadıköy, Istanbul, Türkiye") is the
// city's name (the country, the last part, is ignored). Combined entries like "Dülmen & Coesfeld & Epe" match on any of
// their parts. Nothing is stored: it is worked out on load, so new food places show up by themselves.
const CITY_ALIASES = { nuremberg: 'nurnberg', 'freiburg im breisgau': 'freiburg', izmit: 'kocaeli', etterbeek: 'brussels' };
let cityOf = null, foodIn = {}, cityList = [];   // Map(food entry -> city name), { city name: [food entries, best first] }
async function linkFoodToCities() {
  if (cityOf) return;
  const [cities, food] = await Promise.all([load('cities'), load('food')]);
  const index = new Map(cities.flatMap((c) => c.name.split('&').map((part) => [norm(part), c.name])));
  cityOf = new Map(); foodIn = {}; cityList = cities;
  for (const f of food) {
    const parts = String(f.subtitle || '').split(',').map(norm);
    const city = (parts.length > 1 ? parts.slice(0, -1) : parts).map((t) => index.get(CITY_ALIASES[t] || t)).find(Boolean);
    if (city) { cityOf.set(f, city); (foodIn[city] ||= []).push(f); }
  }
}
const placeOf = (f) => cityOf?.get(f) || town(f);   // the city of a food place: one from the cities list if it is there

// ---------- State, search and sort ----------
const CATS = GROUPS.flatMap((g) => g.cats.map((c) => ({ ...c, map: g.map })));
// pick: { country: 'Germany', … } the filters that are on; wide: filter rows showing all their values;
// only: { label, set } shows just those entries in the full list (a bar of the statistics)
const fresh = () => ({ q: '', pick: {}, wide: new Set(), only: null, sort: 'score' });
const S = { cat: null, entries: [], tab: 0, ...fresh() };
const byId = (id) => S.entries.find((e) => e.id === id);

// The filters under the search field, one row each (a category without values for a row does not get it)
// (`label` comes first on purpose: the local editor takes every `{ id: …, label: …` below GROUPS for a category)
const FILTERS = [
  { label: 'Country', id: 'country', of: country },
  { label: 'City',    id: 'city',    of: (e) => S.cat.id === 'food' ? placeOf(e) : '' },
  { label: 'Kind',    id: 'kind',    of: (e) => e.tags?.[0] },
  { label: 'Type',    id: 'type',    of: (e) => e.type },
  { label: 'Brand',   id: 'brand',   of: (e) => e.brand },
];
const passes = (e, skip) => (!S.only || S.only.set.has(e)) && FILTERS.every((f) => f.id === skip || !S.pick[f.id] || f.of(e) === S.pick[f.id]);
const guideText = (g) => g ? ['vibe', 'do', 'tips'].flatMap((k) => g[k] || []).join(' ') : '';
// ---------- Search ----------
// What is typed is looked for as written. Only when nothing has it may the words be misspelt: one slip (a wrong, missing,
// extra or swapped letter) from 4 letters on, two from 8; names, places and tags are then tried before the longer texts.
// "/kebab|kebap/" is a regular expression instead.
const OTHER_NAMES = { turkey: 'turkiye' };
const textOf = (e) => e.text ||= norm([title(e), e.name, e.subtitle, e.comment, ...(e.tags || []), guideText(e.guide)].join(' '));
const headOf = (e) => e.head ||= norm([title(e), e.name, e.subtitle, ...(e.tags || [])].join(' '));
const wordsOf = (t) => t.split(/[^\p{L}\p{N}]+/u).filter(Boolean);
// every word, and every two neighbours as one ("pierhouse")
const joinedOf = (t) => { const w = wordsOf(t); return [...new Set([...w, ...w.slice(1).map((x, i) => w[i] + x)])]; };
// Is `a` at most `max` slips away from `w`, or from the start of `w` (so that it still matches while being typed)?
function near(a, w, max) {
  if (w.length < a.length - max) return false;
  let before, row = Array.from({ length: a.length + 1 }, (_, i) => i), best = a.length;
  for (let j = 1; j <= Math.min(w.length, a.length + max); j++) {
    const next = [j];
    for (let i = 1; i <= a.length; i++) {
      next[i] = Math.min(next[i - 1] + 1, row[i] + 1, row[i - 1] + (a[i - 1] !== w[j - 1]));
      if (i > 1 && j > 1 && a[i - 1] === w[j - 2] && a[i - 2] === w[j - 1]) next[i] = Math.min(next[i], before[i - 2] + 1);
    }
    before = row; row = next;
    best = Math.min(best, row[a.length]);
  }
  return best <= max;
}
// For the typed text: does an entry match (`entry`), is it the name of a filter value (`name`), were typos needed (`close`)
let found = {};
function finder(typed) {
  if (found.typed === typed && found.entries === S.entries) return found;
  const pattern = /^\/(.+?)\/?$/.exec(typed.trim());
  const q = norm(typed).replace(/[a-z]+/g, (w) => OTHER_NAMES[w] || w);
  let entry, name, close = false;
  if (pattern) {
    let re = null;
    try { re = new RegExp(plain(pattern[1]), 'i'); } catch { /* half typed: nothing matches yet */ }
    entry = (e) => !!re?.test(textOf(e));
    name = (v) => !!re?.test(plain(v));
  } else if (!q || S.entries.some((e) => textOf(e).includes(q))) {
    entry = (e) => textOf(e).includes(q);
    name = (v) => !!q && (norm(v).startsWith(q) || norm(v).split(/[\s&,-]+/).some((w) => w.startsWith(q)));
  } else {
    const words = wordsOf(q).map((w) => [w, w.length < 4 ? 0 : w.length < 8 ? 1 : 2]);
    const like = (list) => ([w, max]) => list.some((x) => x.startsWith(w) || (max > 0 && near(w, x, max)));
    const inHead = (e) => words.length > 0 && words.every((word) => headOf(e).includes(word[0]) || like(e.headWords ||= joinedOf(headOf(e)))(word));
    const inText = (e) => words.length > 0 && words.every((word) => textOf(e).includes(word[0]) || like(e.words ||= joinedOf(textOf(e)))(word));
    close = true;
    entry = S.entries.some(inHead) ? inHead : inText;
    name = (v) => words.length > 0 && words.every(like(joinedOf(norm(v))));
  }
  const known = new Map();                                        // asked once per filter row, so remembered
  return found = { typed, entries: S.entries, close, name, entry: (e) => known.get(e) ?? known.set(e, entry(e)).get(e) };
}
function visibleEntries() {
  const find = finder(S.q), list = S.entries.filter((e) => passes(e) && find.entry(e));
  // "r:<id>" / "rl:<id>" sort by a sub-score, highest / lowest first. Unknown values always go last.
  const [, low, ratingId] = /^r(l?):(.+)$/.exec(S.sort) || [];
  const by = (value, dir) => (a, b) => {
    const x = value(a), y = value(b);
    return x == null || y == null ? (x == null) - (y == null) || b.score - a.score : (x - y) * dir || b.score - a.score;
  };
  return list.sort(ratingId ? by((e) => number(e.ratings?.[ratingId]), low ? 1 : -1) : {
    score: (a, b) => b.score - a.score,
    'score-asc': (a, b) => a.score - b.score,
    name: (a, b) => title(a).localeCompare(title(b)),
    aged: by((e) => e.aged ?? null, -1),
    'aged-asc': by((e) => e.aged ?? null, 1),
  }[S.sort]);
}
const sortOptions = (cat) => [
  ['score', 'Highest score'], ['score-asc', 'Lowest score'], ['name', 'Name, A to Z'],
  ...(cat.aged ? [['aged', 'Longest aged first'], ['aged-asc', 'Shortest aged first']] : []),
  ...(cat.ratings || []).flatMap((r) => r.top   // a trait (hardness, smell …) can be sorted either way
    ? [[`r:${r.id}`, `${r.top} first`], [`rl:${r.id}`, `${r.bottom} first`]]
    : [[`r:${r.id}`, r.sortLabel || `Best ${r.label.toLowerCase()}`]]),
];

// ---------- Country shapes (countries.js) ----------
const SHAPE_NAMES = { 'Vatican City': 'Vatican' };   // where our name differs from the one in countries.js
const shapeName = (c) => SHAPE_NAMES[c] || c;
// "lng lat dlng dlat …" in 1/100 degree, rings separated by ";" -> [[[lat, lng], …], …]
const ringsOf = (text) => (text ? text.split(';') : []).map((ring) => {
  const v = ring.match(/-?\d+/g).map(Number), out = [];
  for (let i = 0, x = 0, y = 0; i < v.length; i += 2) out.push([(y += v[i + 1]) / 100, (x += v[i]) / 100]);
  return out;
});
const SHAPES = new Map(COUNTRIES.map((c) => [c.n, { near: ringsOf(c.near), far: ringsOf(c.far) }]));
// The entry's country as a flat silhouette, with a dot where the place is (Mercator, like the map)
function silhouette(e) {
  const shape = SHAPES.get(shapeName(country(e)));
  if (!shape) return '';
  const xy = ([lat, lng]) => [lng, -Math.log(Math.tan(Math.PI / 4 + lat * Math.PI / 360)) * 180 / Math.PI];
  const rings = shape.near.map((r) => r.map(xy)), xs = rings.flat().map((p) => p[0]), ys = rings.flat().map((p) => p[1]);
  const x = Math.min(...xs), y = Math.min(...ys), w = Math.max(...xs) - x, h = Math.max(...ys) - y;
  const dot = e.lat != null && e.lng != null ? xy([e.lat, e.lng]) : null;
  return `<svg class="land" viewBox="${[x, y, w, h].map((v) => v.toFixed(3)).join(' ')}" aria-hidden="true"><path fill-rule="evenodd" d="${rings.map((r) => `M${r.map((p) => p.map((v) => v.toFixed(3)).join(' ')).join('L')}Z`).join('')}"/>` +
    (dot ? `<circle cx="${dot[0].toFixed(3)}" cy="${dot[1].toFixed(3)}" r="${(Math.max(w, h) * 0.017).toFixed(3)}"/>` : '') + '</svg>';
}

// ---------- The covers ----------
// One cover per category, showing its number 1. They all stay in the page, so opening one is a single smooth move.
let covers = [];
async function buildCovers() {
  const ready = document.fonts?.load('800 100px Besley', 'aş').catch(() => {});   // both font files (ş is in the second), for `widest`
  const [lists] = await Promise.all([Promise.all(CATS.map((c) => load(c.id))), ready]);
  covers = CATS.filter((_, i) => lists[i].length);
  $('#rack').innerHTML = CATS.map((cat, i) => lists[i].length ? coverHTML(cat, lists[i]) : '').join('');
}
function coverHTML(cat, list) {
  const e = list[0], name = title(e);
  // the name is set as large as its longest word allows (cqw = 1% of the cover's width)
  const longest = Math.max(widest(name) / .6, name.length / 2.2);   // in letters, one is about .6 of the font size
  const sizes = `--open:${Math.min(9.4, 88 / longest).toFixed(1)}cqw;--closed:${Math.min(13, 132 / longest).toFixed(1)}cqw`;
  return `
    <section class="issue${e.photos?.length ? ' pic' : ''}" data-cat="${cat.id}">
      ${e.photos?.length ? photoHTML(e, 0, cat, { alt: e.shows || e.name, max: 3840, sizes: '(max-width: 760px) 160vw, max(100vw, 150vh)',
        more: ` style="background-image:url('${esc(photoUrl(e.photos[0], cat, 500))}')"` }) : silhouette(e)}
      <span class="spine" aria-hidden="true">${esc(cat.label)}<small>${list.length}</small></span>
      <div class="face">
        <div class="mast">
          <div><h2>${esc(cat.label)}</h2><p class="note">${esc(cat.note)}</p></div>
          <span class="big">${scoreText(e.score)}</span>
        </div>
        <div class="star" style="${sizes}">
          <span class="name">${esc(name)}</span>
          <div class="row"><p><span class="of">Number 1 of ${list.length}<br></span>${metaHTML(e)}</p><p class="quote">${esc(opening(e, 90, 260))}</p></div>
        </div>
      </div>
      <a class="go" href="#${cat.id}" aria-label="${esc(`${cat.label}. Number 1: ${name}, ${scoreText(e.score)}`)}"></a>
    </section>`;
}

// ---------- Numbers 2 to 10 ----------
function rankHTML(e, i) {
  const [min, max] = i < 2 ? [140, 300] : i < 5 ? [80, 190] : [40, 110];   // the higher the rank, the more of the comment
  return `<button type="button" class="card" data-id="${esc(e.id)}">
    ${e.photos?.length ? photoHTML(e, 0, S.cat, { sizes: `(max-width: 760px) ${i < 4 ? '100vw' : '50vw'}, ${i < 2 ? 600 : i < 5 ? 400 : 300}px`, more: ' loading="lazy"' }) : ''}
    <div class="top"><div><h3 ${fit(title(e))}>${esc(title(e))}</h3><span class="n">${scoreText(e.score)}</span><small>${metaHTML(e)}</small></div></div><p>${esc(opening(e, min, max))}</p>
  </button>`;
}

// ---------- Average scores (categories with `stats`) ----------
let statRows = [];
function renderStats() {
  const cfg = S.cat.stats;
  $('#stats').hidden = !cfg;
  if (!cfg) return;
  const g = cfg.groups[S.tab], rows = new Map();
  const add = (label, e) => (rows.get(label) || rows.set(label, []).get(label)).push(e);
  for (const e of S.entries) {
    if (g.main) { if (e.tags?.[0]) add(e.tags[0], e); }
    else if (g.field) { if (e[g.field]) add(e[g.field], e); }
    else for (const t of g.tags) if ([].concat(t.any || t).some((x) => (e.tags || []).includes(x))) add(t.label || t, e);
  }
  // entries are sorted best first, so `top: N` is simply the first N
  statRows = [...rows].map(([label, list]) => ({ label, list, avg: mean(list.slice(0, g.top || list.length).map((e) => e.score)) }))
    .filter((r) => r.list.length >= (cfg.min || 2))
    .sort((a, b) => b.avg - a.avg || b.list.length - a.list.length).slice(0, g.max || cfg.max || 8);
  $('#stats').innerHTML = `<h2 class="sec">Average score</h2>
    <div class="tabs">${cfg.groups.map((x, i) => `<button type="button" data-tab="${i}" aria-pressed="${i === S.tab}">${esc(x.tab)}</button>`).join('')}</div>
    <div class="bars">${statRows.map((r, i) => `<button type="button" data-row="${i}" title="${count(r.list.length, S.cat)}, show them in the list">
      <span>${esc(r.label)}</span><i style="width:${r.avg * 10}%"></i><b>${r.avg.toFixed(1)}</b></button>`).join('')}</div>
    ${g.top ? `<p class="hint">Average of the best ${g.top} in each row.</p>` : ''}`;
}

// ---------- The full list and its filters ----------
const tier = (s) => s >= 9.5 ? '9.5+' : s < 3 ? 'Below 3' : String(Math.floor(s));   // the headings of the list
// A row offers the values left by the search and the other rows. What is typed can also be the name of a value ("mun" -> Munich);
// those come first, and choosing one replaces the typed text.
function renderFilters() {
  const find = finder(S.q), max = innerWidth <= 760 ? 5 : 7;
  $('#filters').innerHTML = FILTERS.map((f) => {
    const n = new Map(), on = S.pick[f.id];
    if (new Set(S.entries.map(f.of).filter(Boolean)).size < 2) return '';
    for (const e of S.entries) {
      const v = f.of(e);
      if (v && passes(e, f.id) && (find.name(v) || find.entry(e))) n.set(v, (n.get(v) || 0) + 1);
    }
    if (on && !n.has(on)) n.set(on, 0);
    const list = [...n].sort((a, b) => (b[0] === on) - (a[0] === on) || find.name(b[0]) - find.name(a[0]) || b[1] - a[1] || a[0].localeCompare(b[0]));
    if (!list.length) return '';
    return `<div class="filter" role="group" aria-label="${f.label}"><h3>${f.label}</h3><div>${(S.wide.has(f.id) ? list : list.slice(0, max)).map(([v, k]) =>
      `<button type="button" data-filter="${f.id}" data-value="${esc(v)}" aria-pressed="${v === on}">${esc(v)} <small>${k}</small></button>`).join('')}${
      !S.wide.has(f.id) && list.length > max ? `<button type="button" class="more" data-wide="${f.id}">All ${list.length}</button>` : ''}</div></div>`;
  }).join('');
}
function openFilters(open) {
  $('#filters').hidden = !open;
  $('#toggle').setAttribute('aria-expanded', open);
  $('#toggle').textContent = open ? 'Hide filters' : 'Filters';
  if (open) renderFilters();
}
function setFilter(id, value) {
  if (finder(S.q).name(value)) S.q = $('#search').value = '';
  if (S.pick[id] === value) delete S.pick[id]; else S.pick[id] = value;
  tidyHash();
  renderList();
  $$('#filters [data-filter]').find((b) => b.dataset.filter === id && b.dataset.value === value)?.focus({ preventScroll: true });
}
function renderList() {
  const list = visibleEntries(), on = S.only || S.q || Object.keys(S.pick).length;
  if (!$('#filters').hidden) renderFilters();
  $('#count').textContent = list.length === S.entries.length ? count(list.length, S.cat) :
    `${list.length} of ${S.entries.length}${list.length && finder(S.q).close ? ', close matches' : ''}`;
  $('#clear').hidden = !on;
  $('#clear').textContent = S.only ? `Only ${S.only.label}, show all` : 'Show all';
  let last = null;
  $('#index').innerHTML = list.map((e) => {
    const band = tier(e.score), head = S.sort === 'score' && band !== last ? `<h3>${band}</h3>` : '';
    last = band;
    return `${head}<button type="button" data-id="${esc(e.id)}"><b>${scoreText(e.score)}</b><span><u>${esc(title(e))}</u><small>${metaHTML(e)}</small></span></button>`;
  }).join('') || '<p>Nothing matches that search.</p>';
}
// Start the list afresh: everything, only some entries (a bar of the statistics), or with filters on (a country or town of the map)
function resetList(change = {}) {
  Object.assign(S, fresh(), { sort: S.sort }, change);
  $('#search').value = '';
  renderList();
}
const toList = () => $('#all').scrollIntoView({ behavior: calm() ? 'auto' : 'smooth' });
function showOnly(label, entries) { openFilters(false); resetList({ only: { label, set: new Set(entries) } }); toList(); }
function showPicks(pick) { resetList({ pick }); openFilters(true); toList(); }

// ---------- Reading panel ----------
const panel = $('#panel');
const GUIDE = { vibe: 'Overall vibe', do: 'Things to do', tips: 'Tips' };   // a category can rename these with `guide`
// Rows with a "Show all" button once there are clearly more than `first`
function rowsHTML(rows, first, cls = '') {
  const cut = rows.length > first + 1 ? first : rows.length;
  return `<ul class="rows ${cls}">${rows.map((r, i) => `<li${i < cut ? '' : ' hidden'}>${r}</li>`).join('')}</ul>` +
    (cut < rows.length ? `<button type="button" class="more" data-more>Show all ${rows.length}</button>` : '');
}
// "Residenz: the former royal palace" -> the name in bold, the rest below it
function adviceHTML(text) {
  const [, name, rest] = /^([^:.]{3,70}): (.+)$/s.exec(text) || [];
  return name ? `<b>${esc(name)}</b><span>${esc(rest[0].toUpperCase() + rest.slice(1))}</span>` : `<span>${esc(text)}</span>`;
}
// Everything below the comment, as { title, n, llm, html }. The guides are LLM-written (the category notes say so),
// so they are labelled and start folded.
function partsOf(e, cat) {
  const parts = [], ratings = ratingsOf(e, cat), ate = cat.id === 'cities' ? foodIn[e.name] : null;
  if (ratings.length) parts.push({ title: cat.id === 'cheese' ? 'Character' : 'Scores', html: `<div class="traits">${ratings.map((r) =>
    `<span title="${esc(r.hint)}">${esc(r.label)}</span><i style="--w:${r.v * 10}%"></i><span>${r.v}</span>`).join('')}</div>` });
  if (ate) parts.push({ title: 'Where I ate', n: ate.length, html: rowsHTML(ate.map((f) =>
    `<a href="#food/${esc(f.id)}"><b>${scoreText(f.score)}</b><span>${esc(f.name)}</span><small>${esc(kind(f))}</small></a>`), 5, 'places') });
  for (const k of Object.keys(GUIDE)) {
    const v = e.guide?.[k];
    if (v?.length) parts.push({ title: cat.guide?.[k] || GUIDE[k], n: Array.isArray(v) ? v.length : 0, llm: true,
      html: Array.isArray(v) ? rowsHTML(v.map(adviceHTML), 4, 'advice') : `<p>${esc(v)}</p>` });
  }
  return parts;
}
function photosHTML(e, cat) {
  const n = e.photos?.length;
  if (!n) return '';
  return `<div class="photos"><div class="strip" tabindex="0" role="group" aria-label="Photos">${e.photos.map((_, i) => photoHTML(e, i, cat, { sizes: 'min(620px, 100vw)', alt: e.shows || `${e.name}, photo ${i + 1} of ${n}`, more: ' loading="lazy"' })).join('')}</div>` +
    (n > 1 ? `<button type="button" data-step="-1" aria-label="Previous photo" hidden>${ARROW}</button><button type="button" data-step="1" aria-label="Next photo">${ARROW}</button>` : '') + '</div>';
}
const ARROW = '<svg viewBox="0 0 12 20" aria-hidden="true"><path d="M2 2l8 8-8 8"/></svg>';
const creditsHTML = (e) => !e.photo_credits?.some(Boolean) ? '' : `<details class="credits"><summary>Photo credits</summary>${e.shows ? `<p>An example (${esc(e.shows)}), not ${S.cat.map ? 'taken at this place' : 'this exact cheese'}.</p>` : ''}<ul>${e.photo_credits.filter(Boolean).map((c) =>
  `<li><a href="${esc(c.url)}" target="_blank" rel="noopener">${esc(c.title)}</a>${esc([c.author, c.license].filter(Boolean).map((x) => `, ${x}`).join(''))}</li>`).join('')}</ul></details>`;
// The top of an entry: score, name, links and the short facts
function headHTML(e, cat) {
  const maps = mapsUrl(e), k = e.tags?.[0] === 'Other' ? '' : e.tags?.[0];
  const facts = [['Rank', `${e.rank} of ${S.entries.length}`], ['Kind', esc(k)], [cat.map ? 'Where' : 'From', esc(e.subtitle)], ['Price', priceHTML(e)], ['Aged', esc(agedText(e))]].filter(([, v]) => v);
  return `<button type="button" class="close" autofocus>Close</button>
    <div class="big">${scoreText(e.score)}</div>
    <h2 ${fit(title(e))}>${esc(title(e))}</h2>
    ${maps || e.link ? `<p class="links">${maps ? `<a href="${esc(maps)}" target="_blank" rel="noopener">Open in Google Maps</a>` : ''}${e.link ? `<a href="${esc(e.link)}" target="_blank" rel="noopener">Link</a>` : ''}</p>` : ''}
    <dl class="facts">${facts.map(([t, v]) => `<div><dt>${t}</dt><dd>${v}</dd></div>`).join('')}</dl>`;
}
function tagsHTML(e) {                              // without the tags that only repeat what is already shown above
  const known = [e.type, e.brand, country(e)], tags = (e.tags || []).slice(1).filter((t) => !known.includes(t) && !(e.aged != null && /^Aged /.test(t)));
  return tags.length ? `<div class="tags">${tags.map((t) => `<button type="button" data-tag="${esc(t)}">${esc(t)}</button>`).join('')}</div>` : '';
}
function panelHTML(e, cat) {
  return `${photosHTML(e, cat)}
    <div class="pad">
      ${headHTML(e, cat)}
      ${e.comment ? `<p class="say">${esc(e.comment)}</p>` : ''}
      ${tagsHTML(e)}
      <div class="parts">${partsOf(e, cat).map((p) => `<details${p.llm ? '' : ' open'}><summary><h3>${esc(p.title)}${p.n > 1 ? ` <small>${p.n}</small>` : ''}</h3></summary>
        <div>${p.llm ? '<p class="by">LLM-written</p>' : ''}${p.html}</div></details>`).join('')}</div>
      ${creditsHTML(e)}
    </div>`;
}
function read(e) {
  if (!e) return;
  panel.innerHTML = panelHTML(e, S.cat);
  panel.setAttribute('aria-label', title(e));
  if (!panel.open) panel.showModal();
  panel.scrollTop = 0;
}
function closePanel() { panel.close(); tidyHash(); }
// after closing an entry or a filter that came from a link, a reload should not bring it back
function tidyHash() { if (S.cat && /[/?]/.test(location.hash)) history.replaceState(null, '', `#${S.cat.id}`); }

// ---------- The map ----------
// Leaflet moves and zooms it. From afar: flat country shapes with one dot per town (food), one per city (cities) or a number
// per country (cheese). Closer up the dots become score pins, and OpenStreetMap streets appear, repainted in the category's colours.
const Atlas = (() => {
  if (!window.L) return { show() { $('.atlas').hidden = true; }, refresh() {} };   // Leaflet did not load: the lists still work
  // where a country's number sits (the middle of its outline is often in the sea)
  const SPOT = { Denmark: [9.1, 56.1], Italy: [12.2, 43.2], Liechtenstein: [9.95, 47.45], Netherlands: [5.7, 52.4], Ireland: [-8, 53.2],
    Switzerland: [7.7, 46.75], Austria: [14.6, 47.5], Spain: [-3.7, 40], France: [2.4, 46.8], Germany: [10.3, 51.2], Türkiye: [34, 39] };
  const PHONE = 860, ROWS = 8, PLACES = 10;   // rows before "All countries" / "Show all"
  const STREETS = 10, PINS = { food: 10, cities: 6 };   // the zoom levels from which streets and pins are shown
  const atlas = $('.atlas');
  let map = null, streets = null, countries = new Map(), districts = new Map();
  let sets = { dots: [], pins: [] }, marks = [];        // everything that can be shown, and what is shown now
  let at = { country: null, place: null }, allCountries = false;
  let auto = false, moved = false, awake = false;       // the map is moving by itself / was moved by the visitor / may use the mouse wheel

  const phone = () => innerWidth <= PHONE;
  const near = (c) => countries.get(shapeName(c));
  const inCountry = (c) => S.entries.filter((e) => country(e) === c);
  const isPlaced = (e) => e.lat != null && e.lng != null;
  const wantsPins = () => map.getZoom() >= (S.cat.map ? PINS[S.cat.id] ?? STREETS : Infinity);

  // ---- setting up ----
  function create() {
    map = L.map('map', { zoomControl: false, attributionControl: false, scrollWheelZoom: false, minZoom: 2, maxBounds: [[-60, -200], [84, 210]], wheelPxPerZoomLevel: 100 });
    map.setView([48, 12], 4);
    map.createPane('land').style.zIndex = 150;          // below the street tiles
    const renderer = L.svg({ pane: 'land', padding: .7 });
    for (const [name, s] of SHAPES) {
      const layer = L.polygon([...s.near, ...s.far], { renderer, pane: 'land', className: 'country', smoothFactor: .7 }).addTo(map);
      layer.on('click', () => {
        const c = S.entries.map(country).find((x) => shapeName(x) === name);
        if (c && !atlas.classList.contains('streets') && (c !== at.country || at.place)) go(c);
      });
      countries.set(name, { el: layer.getElement(), box: boxOfRings(s.near) });
    }
    // borders between a country's districts (districts.json), shown once the country is large enough
    fetch('districts.json').then((r) => r.json()).then((all) => {
      for (const [name, text] of Object.entries(all)) {
        const line = L.polyline(ringsOf(text), { renderer, pane: 'land', className: 'district', smoothFactor: .7, interactive: false }).addTo(map);
        districts.set(name, line.getElement());
      }
      showDistricts();
    }).catch((err) => console.error('Could not load the district borders', err));
    map.on('zoomstart', () => atlas.classList.add('zooming'));
    map.on('dragstart', () => { auto = false; });
    map.on('mousedown', () => { awake = true; });
    map.on('moveend', settle);
    // the wheel scrolls the page until the map has been clicked; pinching and ctrl/cmd + wheel always zoom
    atlas.addEventListener('wheel', (ev) => map.scrollWheelZoom[awake || ev.ctrlKey || ev.metaKey ? 'enable' : 'disable'](), { capture: true, passive: true });
    atlas.addEventListener('mouseleave', () => { awake = false; });
  }
  function showDistricts() {
    const visited = new Set(S.entries.map((e) => shapeName(country(e)))), close = map.getZoom() >= 5.5;
    let any = false;
    for (const [name, el] of districts) {
      const on = at.country ? name === shapeName(at.country) : close && visited.has(name);
      el.classList.toggle('on', on);
      any ||= on;
    }
    atlas.classList.toggle('districts', any);
  }
  const boxOfRings = (rings) => {
    const all = rings.flat(), lat = all.map((p) => p[0]), lng = all.map((p) => p[1]);
    return [Math.min(...lat), Math.min(...lng), Math.max(...lat), Math.max(...lng)];
  };

  // OpenStreetMap tiles, repainted pixel by pixel: land in the country's colour, water in the background colour, streets and names in the light ink
  const Tiles = L.GridLayer.extend({
    createTile({ x, y, z }, done) {
      const tile = document.createElement('canvas'), img = new Image();
      tile.width = tile.height = 256;
      img.crossOrigin = 'anonymous';
      img.onload = () => {
        const g = tile.getContext('2d');
        g.drawImage(img, 0, 0);
        const px = g.getImageData(0, 0, 256, 256);
        this.options.paint(px.data);
        g.putImageData(px, 0, 0);
        done(null, tile);
      };
      img.onerror = (err) => done(err, tile);
      img.src = `https://tile.openstreetmap.org/${z}/${x}/${y}.png`;
      return tile;
    },
  });
  function painter() {
    const css = getComputedStyle(document.documentElement);
    const [bg, land, fg] = ['--bg', '--at', '--fg'].map((v) => css.getPropertyValue(v).trim().match(/\w\w/g).map((h) => parseInt(h, 16)));
    return (d) => {
      for (let i = 0; i < d.length; i += 4) {
        const r = d[i], g = d[i + 1], b = d[i + 2], light = (.3 * r + .59 * g + .11 * b) / 255;
        let to = fg, t;
        if (light > .55 && b - r > 28 && g - r > 20 && b >= g) { to = bg; t = 1; }   // water
        else if (light > .55 && r - b > 45) t = .26;                             // main roads
        else if (light > .55 && g - r > 8 && g - b > 8) { to = bg; t = .16; }    // parks and woods
        else if (light > .94) t = (light - .94) * 2.6;                           // small streets
        else t = light > .7 ? (.94 - light) * .3 : .07 + (.7 - light) * .95;     // buildings, then names
        for (let k = 0; k < 3; k++) d[i + k] = land[k] + (to[k] - land[k]) * t;
      }
    };
  }

  // ---- dots and pins ----
  function build() {
    const { cat, entries } = S, groups = new Map(), cities = new Map(cityList.map((c) => [c.name, c]));
    marks.forEach((m) => m.marker.remove());
    marks = [];
    for (const e of entries) {
      const key = !cat.map ? country(e) : cat.id === 'food' ? placeOf(e) : cat.id === 'cities' ? e.name : town(e);
      if (cat.map ? !isPlaced(e) : !near(key)) continue;
      if (!groups.has(key)) groups.set(key, { key, country: country(e), list: [] });
      groups.get(key).list.push(e);
    }
    sets.dots = [...groups.values()].map((g) => {
      const c = cat.id === 'food' && cities.get(g.key), best = g.list[0].score;
      if (!cat.map) {
        const [s, w, n, e] = near(g.key).box, spot = SPOT[g.key] || [(w + e) / 2, (s + n) / 2];
        return mark('dot', { ...g, best, size: 0, ll: [spot[1], spot[0]] }, `<em>${g.list.length}</em>`);
      }
      const ll = c && isPlaced(c) ? [c.lat, c.lng] : [mean(g.list.map((e) => e.lat)), mean(g.list.map((e) => e.lng))];
      const size = cat.id === 'cities' ? 5 + (best / 10) ** 2 * 11 : 9 + Math.sqrt(g.list.length) * 3.4;
      return mark('dot', { ...g, best, size, ll }, `<i></i><span>${esc(g.key)}</span>`);
    }).sort((a, b) => b.size - a.size || b.best - a.best);
    sets.pins = !cat.map ? [] : entries.filter(isPlaced).map((e) => mark('pin', { key: e.name, country: country(e), list: [e], best: e.score, size: 34, ll: [e.lat, e.lng] },
      `<i><b>${scoreText(e.score)}</b></i><span>${esc(e.name)}</span>`));
    const visited = new Set(entries.map((e) => shapeName(country(e))));
    for (const [name, c] of countries) c.el.classList.toggle('live', visited.has(name));
    streets?.remove();
    streets = cat.map ? new Tiles({ minZoom: STREETS, maxZoom: 18, updateWhenZooming: false, paint: painter() }).addTo(map) : null;
    map.setMaxZoom(cat.map ? 18 : 7);
  }
  function mark(type, m, html) {
    const strong = m.best >= 9 ? 100 : m.best >= 8 ? 84 : m.best >= 7 ? 68 : 54;    // the higher the score, the brighter the pin
    m.marker = L.marker(m.ll, { icon: L.divIcon({ className: `mark ${type}`, iconSize: null, html }), zIndexOffset: Math.round(type === 'pin' ? m.best * 1000 : -m.size * 10), riseOnHover: true, riseOffset: 20000 });
    m.type = type;
    m.marker.on('add', () => {
      m.el = m.marker.getElement();
      m.el.style.setProperty('--d', `${m.size.toFixed(1)}px`);
      m.el.style.setProperty('--strong', `${strong}%`);
      m.el.setAttribute('aria-label', type === 'pin' || S.cat.id === 'cities' ? `${m.key}, ${scoreText(m.best)}` : `${m.key}, ${count(m.list.length, S.cat)}`);
      m.el.onkeydown = (ev) => { if (ev.key === 'Enter' || ev.key === ' ') { ev.preventDefault(); pick(m); } };
    });
    m.marker.on('click', () => pick(m));
    return m;
  }
  function pick(m) {
    if (!S.cat.map) return go(m.country);
    if (m.type === 'dot' && S.cat.id !== 'cities') return go(m.country, m.key);
    const e = m.list[0], maps = mapsUrl(e), a = area();
    L.popup({ offset: [0, m.type === 'pin' ? -40 : -m.size / 2 - 3], minWidth: 236, maxWidth: Math.min(300, a.w - 60), autoPanPaddingTopLeft: [Math.max(12, a.l - 40), phone() ? 30 : 14], autoPanPaddingBottomRight: phone() ? [12, 14] : [30, 116] })
      .setLatLng(m.ll)
      .setContent(`<div class="top"><b>${scoreText(e.score)}</b><div><div class="who"><strong ${fit(title(e))}>${esc(title(e))}</strong><span>${esc(e.subtitle)}</span></div><small>${metaHTML({ ...e, subtitle: '' })}</small></div></div>
        ${e.comment ? `<p>${esc(opening(e, 50, 130))}</p>` : ''}
        <button type="button" data-id="${esc(e.id)}">Read more</button>${maps ? `<a href="${esc(maps)}" target="_blank" rel="noopener">Google Maps</a>` : ''}`)
      .openOn(map);
  }

  // ---- camera: fit a box [south, west, north, east] into the free area beside the text column ----
  function area() {
    const { width: w, height: h } = $('#map').getBoundingClientRect();
    return phone() ? { w, h, l: 24, t: 24, r: 24, b: 70 } : { w, h, l: $('.atlas .col').getBoundingClientRect().right + 50, t: 50, r: 60, b: 60 };
  }
  const join = (boxes) => [0, 1, 2, 3].map((i) => Math[i < 2 ? 'min' : 'max'](...boxes.map((b) => b[i])));
  const boxOfPoints = (points) => join(points.map(([lat, lng]) => [lat, lng, lat, lng]));
  function boxOf(c) {
    const own = sets.dots.filter((d) => d.country === c).map((d) => d.ll), box = near(c)?.box;
    if (!box) return own.length ? boxOfPoints(own) : null;
    const [s, w, n, e] = own.length ? join([box, boxOfPoints(own)]) : box;
    return [s, w, own.length ? Math.min(n, Math.max(...own.map((p) => p[0])) + 3) : n, e];   // no need to show all of Sweden for one town in the south
  }
  const boxOfAll = () => join([...new Set(sets.dots.map((d) => d.country))].map(boxOf).filter(Boolean));
  const boxNow = () => at.place ? boxOfPoints(current().filter(isPlaced).map((e) => [e.lat, e.lng])) : at.country ? boxOf(at.country) : boxOfAll();
  function fly(instant) {
    const [s, w, n, e] = boxNow(), box = L.latLngBounds([s, w], [n, e]), a = area();
    map.options.zoomSnap = at.place ? 1 : 0;            // the flat map may stop between two zoom levels, street tiles would get blurry
    const fit = map.getBoundsZoom(box, false, L.point(a.l + a.r, a.t + a.b)), zoom = at.place ? Math.max(STREETS, Math.min(15, fit)) : Math.min(7.4, fit);
    const middle = map.project(box.getSouthWest(), zoom).add(map.project(box.getNorthEast(), zoom)).divideBy(2);
    const centre = map.unproject(middle.subtract([(a.l - a.r) / 2, (a.t - a.b) / 2]), zoom);
    auto = true; moved = false;
    if (instant || calm()) map.setView(centre, zoom, { animate: false }); else map.flyTo(centre, zoom, { duration: .8 });
    map.options.zoomSnap = 1;
  }
  // after every move: dots or pins, names where there is room, and a selection that is out of sight is dropped
  function settle() {
    if (!S.cat) return;
    if (!auto) moved = true;
    auto = false;
    const next = wantsPins() ? sets.pins : sets.dots, a = area();
    if (next !== marks) {
      marks.forEach((m) => m.marker.remove());
      marks = next;
      marks.forEach((m) => m.marker.addTo(map));
      map.closePopup();
    }
    atlas.classList.toggle('streets', S.cat.map && map.getZoom() >= STREETS);
    if (moved && at.country) {
      const [s, w, n, e] = boxNow(), p = map.latLngToContainerPoint([n, w]), q = map.latLngToContainerPoint([s, e]);
      if (q.x < a.l - 50 || p.x > a.w || q.y < 0 || p.y > a.h) { at = { country: null, place: null }; text(); }
    }
    $('[data-whole]').hidden = !moved && !at.country;
    showDistricts();
    names();
    atlas.classList.remove('zooming');
  }
  // names only where there is room, biggest dots first
  function names() {
    const a = area(), numbers = !S.cat.map, left = phone() ? 4 : a.l - 40;
    const max = numbers || (marks === sets.pins && S.cat.id !== 'cities') ? 0 : phone() ? 6 : map.getZoom() > 5 ? 18 : 9;
    const spots = marks.map((m) => { const { x, y } = map.latLngToContainerPoint(m.ll), r = m.size / 2; return { m, x, y: m.type === 'pin' ? y - 23 : y, r }; });
    const taken = spots.map((s) => ({ m: s.m, box: [s.x - s.r - 2, s.y - s.r - 2, s.x + s.r + 2, s.y + s.r + 2] }));
    const frame = $('#map').getBoundingClientRect();
    for (const el of $$('.tools, .credit', atlas)) {    // keep names clear of the buttons and the credit
      const b = el.getBoundingClientRect();
      taken.push({ m: null, box: [b.left - frame.left, b.top - frame.top, b.right - frame.left, b.bottom - frame.top] });
    }
    let named = 0;
    for (const { m, x, y, r } of spots) {
      const away = !!at.country && m.country !== at.country;
      m.el.classList.remove('named', 'flip', 'up', 'down');
      m.el.classList.toggle('off', numbers && !!at.country);
      m.el.classList.toggle('away', away);
      if (away || named >= max || x < left || x > a.w || y < 0 || y > a.h) continue;
      const w = m.key.length * 7.9 + 9;
      for (const [side, bx, by] of [['', x + r + 5, y], ['flip', x - r - 7 - w, y], ['up', x - w / 2, y - r - 13], ['down', x - w / 2, y + r + 14]]) {
        if (m.type === 'pin' && side === 'down') continue;
        const box = [bx, by - 11, bx + w, by + 11];
        if (box[0] < left || box[2] > a.w - 8 || taken.some((t) => t.m !== m && box[0] < t.box[2] && box[2] > t.box[0] && box[1] < t.box[3] && box[3] > t.box[1])) continue;
        taken.push({ m: null, box });
        m.el.classList.add('named');
        if (side) m.el.classList.add(side);
        named++;
        break;
      }
    }
  }

  // ---- text column: all countries, one country, or one town ----
  const summary = (list) => `${count(list.length, S.cat)}, avg ${mean(list.map((e) => e.score)).toFixed(1)}`;
  const topTen = (list) => list.length > 10   // up to ten entries it would just repeat the average
    ? `, top 10 avg ${mean(list.map((e) => e.score).sort((a, b) => b - a).slice(0, 10)).toFixed(1)}` : '';
  function columnHTML() {
    const { cat } = S;
    if (!at.country) {
      const n = new Map();
      for (const e of S.entries) if (country(e)) n.set(country(e), (n.get(country(e)) || 0) + 1);
      const list = [...n].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]));
      return `<h2>By country</h2><p>${summary(S.entries)}</p><ol class="list">${(allCountries ? list : list.slice(0, ROWS)).map(([c, k]) =>
        `<li><button type="button" data-country="${esc(c)}"><b>${k}</b><span>${esc(c)}</span></button></li>`).join('')}</ol>` +
        (!allCountries && list.length > ROWS ? `<button type="button" class="more" data-all-countries>All ${list.length} countries</button>` : '');
    }
    const name = at.place || at.country, list = current();
    const side = (e) => at.place ? kind(e) : cat.id === 'food' ? town(e) : cat.map ? '' : kind(e).replace(' cheese', '');
    return `<button type="button" class="crumb" data-up>Back to ${esc(at.place ? at.country : 'all')}</button>
      <h2${name.length > 11 ? ' class="long"' : ''} ${fit(name)}>${esc(name)}</h2>
      <p>${summary(list)}${at.place ? '' : topTen(list)}</p>
      <ol class="list">${list.slice(0, PLACES).map((e) => `<li><button type="button" data-id="${esc(e.id)}"><b>${scoreText(e.score)}</b><span>${esc(title(e))}</span><small>${esc(side(e))}</small></button></li>`).join('')}</ol>` +
      (list.length > PLACES ? `<button type="button" class="more" data-show-all>Show all ${list.length}</button>` : '');
  }
  const current = () => at.place ? sets.dots.find((d) => d.key === at.place).list : inCountry(at.country);
  function text() {
    $('#places').innerHTML = columnHTML();
    atlas.classList.toggle('deep', !!at.country);
    for (const [name, c] of countries) c.el.classList.toggle('at', !!at.country && name === shapeName(at.country));
    showDistricts();
  }
  function draw(instant = false) { text(); fly(instant); }
  function go(c = null, p = null) { at = { country: c, place: p }; allCountries = false; map.closePopup(); draw(); }

  atlas.addEventListener('click', (ev) => {
    const hit = (s) => ev.target.closest(s);
    if (hit('[data-country]')) return go(hit('[data-country]').dataset.country);
    if (hit('[data-all-countries]')) { allCountries = true; return text(); }
    if (hit('[data-show-all]')) return showPicks({ country: at.country, ...(at.place && { city: at.place }) });
    if (hit('[data-up]')) return at.place ? go(at.country) : go();
    if (hit('[data-whole]')) return go();
    if (hit('[data-zoom]')) {
      const a = area();
      awake = true;
      map.setZoomAround(L.point((a.l + a.w - a.r) / 2, (a.t + a.h - a.b) / 2), map.getZoom() + +hit('[data-zoom]').dataset.zoom);
    }
  });
  let timer;
  addEventListener('resize', () => { clearTimeout(timer); timer = setTimeout(refresh, 120); });

  // measure again (the map has no size while it is hidden), and fit it unless the visitor has moved it
  function refresh() {
    if (!map || !S.cat || atlas.hidden || document.documentElement.classList.contains('home')) return;
    const keep = moved;
    auto = true;
    map.invalidateSize({ animate: false });
    if (keep) { settle(); moved = true; $('[data-whole]').hidden = false; } else fly(true);
  }
  function show() {
    at = { country: null, place: null }; allCountries = false;
    atlas.hidden = !S.entries.some((e) => S.cat.map ? isPlaced(e) : near(country(e)) || SHAPES.has(shapeName(country(e))));
    if (atlas.hidden) return;
    if (!map) create();
    map.closePopup();
    map.invalidateSize({ animate: false });
    build();
    draw(true);
    setTimeout(() => atlas.classList.add('ready'), 60);   // no colour fade on the very first paint
  }
  return { show, refresh };
})();

// ---------- Routing ----------
// "" = all covers, "#food" = one category, "#food/<id>" = one entry (also the older "#food?open=<id>"),
// "#food?city=<name>" = only that city's food places
function parseHash() {
  const [, id, rest] = /^#?([^/?]*)(.*)$/.exec(location.hash), q = new URLSearchParams(rest.startsWith('?') ? rest : '');
  return { id, open: rest.startsWith('/') ? decodeURIComponent(rest.slice(1)) : q.get('open'), city: q.get('city') };
}
let turn = 0;
async function route() {
  const mine = ++turn, { id, open, city } = parseHash(), cat = covers.find((c) => c.id === id) || null;
  if (panel.open) panel.close();
  document.documentElement.classList.toggle('home', !cat);
  $$('.issue').forEach((el) => el.classList.toggle('open', el.dataset.cat === cat?.id));
  document.title = `${cat ? cat.label : 'Blog'} · Ahmet Alperen Güngör`;
  if (!cat) return scrollTo(0, 0);
  if (S.cat !== cat) {
    const [entries] = await Promise.all([load(cat.id), linkFoodToCities()]);
    if (mine !== turn) return;                    // the visitor already went somewhere else
    Object.assign(S, { cat, entries, tab: 0 }, fresh());
    showCategory();
    scrollTo(0, 0);
  } else Atlas.refresh();
  if (city) showPicks({ city });
  if (open) read(byId(open));
}
function showCategory() {
  const { cat, entries } = S;
  document.documentElement.dataset.cat = cat.id;  // sets the colours, see the top of blog.css
  $('#search').value = '';
  openFilters(false);
  $('#sort').innerHTML = sortOptions(cat).map(([v, l]) => `<option value="${v}">${esc(l)}</option>`).join('');
  $('#ranks').innerHTML = entries.slice(1, 10).map(rankHTML).join('');
  renderStats();
  renderList();
  Atlas.show();
}

// ---------- Events ----------
$('#rack').addEventListener('click', (ev) => {    // the open cover opens its number 1
  if (!ev.target.closest('.open .go')) return;
  ev.preventDefault();
  read(S.entries[0]);
});
$('main').addEventListener('click', (ev) => {
  const hit = (s) => ev.target.closest(s);
  if (hit('[data-id]')) return read(byId(hit('[data-id]').dataset.id));
  if (hit('[data-tab]')) { S.tab = +hit('[data-tab]').dataset.tab; renderStats(); return $(`[data-tab="${S.tab}"]`).focus(); }
  if (hit('[data-row]')) { const r = statRows[hit('[data-row]').dataset.row]; return showOnly(r.label, r.list); }
  if (hit('[data-filter]')) return setFilter(hit('[data-filter]').dataset.filter, hit('[data-filter]').dataset.value);
  if (hit('[data-wide]')) { S.wide.add(hit('[data-wide]').dataset.wide); return renderFilters(); }
  if (hit('#toggle')) return openFilters($('#filters').hidden);
  if (hit('#clear')) { resetList(); tidyHash(); }
});
$('#search').addEventListener('input', (ev) => { S.q = ev.target.value; if ($('#filters').hidden) openFilters(true); renderList(); });
$('#search').addEventListener('focus', () => openFilters(true));
$('#sort').addEventListener('change', (ev) => { S.sort = ev.target.value; renderList(); });

panel.addEventListener('click', (ev) => {
  const hit = (s) => ev.target.closest(s);
  if (hit('[data-step]')) {
    const strip = $('.strip', panel), quick = ev.timeStamp - (strip.clicked || -1e4) < 500;   // a quick second click counts from where the first one is going
    const to = Math.max(0, Math.min(strip.children.length - 1, (quick ? strip.to : photoAt(strip)) + +hit('[data-step]').dataset.step));
    strip.clicked = ev.timeStamp; strip.to = to;
    return strip.scrollTo({ left: strip.children[to].offsetLeft, behavior: calm() ? 'auto' : 'smooth' });
  }
  if (hit('[data-more]')) {                       // "Show all 26"
    const list = hit('[data-more]').previousElementSibling, next = $('[hidden]', list);
    $$('[hidden]', list).forEach((li) => { li.hidden = false; });
    hit('[data-more]').remove();
    return $('a', next)?.focus({ preventScroll: true });
  }
  if (hit('[data-tag]')) {                        // everything else with this tag
    const tag = hit('[data-tag]').dataset.tag;
    closePanel();
    return showOnly(tag, S.entries.filter((e) => e.tags?.includes(tag)));
  }
  // a click left of the panel is on the dark area beside it
  if (ev.target.closest('.close') || (ev.target === panel && ev.clientX < panel.getBoundingClientRect().left)) return closePanel();
  if (ev.target.closest('a[href^="#"]')) panel.close();
});
panel.addEventListener('cancel', tidyHash);       // Escape
// the arrows in the photo only show where there is more to see ("scroll" doesn't bubble, so listen while capturing)
const photoAt = (strip) => Math.round(strip.scrollLeft / strip.clientWidth);
panel.addEventListener('scroll', (ev) => {
  if (!ev.target.classList?.contains('strip')) return;
  const i = photoAt(ev.target);
  $$('[data-step]', panel).forEach((b) => { b.hidden = b.dataset.step < 0 ? i === 0 : i === ev.target.children.length - 1; });
}, true);

// Not every Commons photo exists in every width: go down to the next one, and hide a photo that fails completely
document.addEventListener('error', (ev) => {
  const img = ev.target;
  if (img.tagName !== 'IMG') return;
  const failed = +(/\/(\d+)px-/.exec(img.currentSrc) || [, 1e5])[1], smaller = img.srcset.split(', ').filter((s) => parseInt(s.split(' ')[1]) < failed);
  if (img.srcset && smaller.length) img.srcset = smaller.join(', ');
  else if (img.srcset) img.removeAttribute('srcset');              // the stored width is in `src`
  else img.style.visibility = 'hidden';
}, true);

addEventListener('hashchange', route);
buildCovers().then(route);
