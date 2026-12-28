/* Blog: one cover per category, each opening into its map, its numbers 2 to 10 and its full list.
   To add a category: add it to GROUPS below and create data/<id>.json. `hidden: true` keeps a category off the covers
   (its data file and config stay, remove the flag to bring it back); give it colours at the top of blog.css ([data-cat=<id>]).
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
    { tab: 'Country', top: 4, tags: ['Netherlands', 'Switzerland', 'Austria', 'Germany', 'France', 'Italy', 'Spain', 'Denmark', 'Turkey', 'Ireland'] },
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
    { id: 'museums',     label: 'Museums', hidden: true },
    { id: 'churches',    label: 'Churches', hidden: true },
    { id: 'sights',      label: 'Sights & other', hidden: true },
  ]},
  { id: 'tastes', label: 'Tastes', map: false, cats: [
    { id: 'cheese',      label: 'Cheese', unit: ['cheese', 'cheeses'], ratings: CHEESE_RATINGS,
                    note: 'Ranking of my fully biased cheese list, price is not include in the ratings, purely how much I like it. Detailed explanations etc. are LLM generated based my initial comments',
                    guide: { vibe: 'About this cheese', do: 'How it is made & aged', tips: 'Good to know' }, aged: true, stats: CHEESE_STATS },
    { id: 'chocolate',   label: 'Chocolate', hidden: true },
    { id: 'alcohol',     label: 'Alcohol', hidden: true },
    { id: 'iced-coffee', label: 'Iced coffee', hidden: true },
    { id: 'drinks',      label: 'Drinks', hidden: true },
  ]},
  { id: 'media', label: 'Media', map: false, cats: [
    { id: 'books',       label: 'Books', hidden: true },
    { id: 'tv-shows',    label: 'TV shows', hidden: true },
    { id: 'anime',       label: 'Anime', hidden: true },
    { id: 'manga',       label: 'Manga', hidden: true },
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
const norm = (t) => String(t).normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/ß/g, 'ss').replace(/ı/g, 'i').toLowerCase().trim();
const calm = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
const scoreText = (s) => Number(s) === 10 ? '10' : Number(s).toFixed(1);
const count = (n, cat) => `${n} ${(cat.unit || ['entry', 'entries'])[n === 1 ? 0 : 1]}`;

// ---------- Reading an entry ----------
const title = (e) => e.type ? e.name.replace(/ - /g, ', ') : e.name;   // cheese: "Gouda - Old Amsterdam"
const kind = (e) => e.tags?.[0] || 'Other';
const country = (e) => (e.subtitle || '').split(',').pop().trim().replace(/^Northern /, '');
const town = (e) => (e.subtitle || '').split(',')[0].trim();
// "Greek in Ochtrup, Germany" / "Big city, Turkey" / "Hard cheese, Netherlands"
const where = (e, cat) => {
  const k = e.tags?.[0] === 'Other' ? '' : e.tags?.[0];
  return k && e.subtitle && cat.id === 'food' ? `${k} in ${e.subtitle}` : [k, e.subtitle].filter(Boolean).join(', ');
};
const mapsUrl = (e) => e.maps_url ||
  (e.lat != null && e.lng != null ? `https://www.google.com/maps/search/?api=1&query=${e.lat},${e.lng}` : null);
const ratingsOf = (e, cat) => (cat.ratings || []).map((r) => ({ ...r, v: number(e.ratings?.[r.id]) })).filter((r) => r.v != null);
// Price level 1 (cheap) to 4 (most expensive)
const priceText = (e) => { const n = Math.max(0, Math.min(4, Math.round(number(e.price) || 0))); return n ? `${'€'.repeat(n)} of €€€€` : ''; };
// `aged` is stored in months; short ages read better in weeks
const agedText = (e) => e.aged == null ? '' : `Aged ${e.aged_min ? 'at least ' : ''}` +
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
// Wikimedia Commons thumbnails come in fixed widths (500, 960, 1280 …), so ask for the one that fits.
const photoUrl = (p, cat, width = 960) =>
  /^(https?:)?\/\/|^\//.test(p) ? p.replace(/\/960px-/, `/${width}px-`) : `photos/${cat.id}/${p}`;

// ---------- Data ----------
const cache = {};
const load = (catId) => cache[catId] ||= fetch(`data/${catId}.json`, { cache: 'no-cache' })
  .then((r) => { if (!r.ok) throw new Error(r.status); return r.json(); })
  .catch((err) => { console.error('Could not load', catId, err); return []; })
  .then((list) => {
    const out = list.filter((e) => e.score != null).map((e, i) => ({ ...e, score: Number(e.score), id: e.id || `${catId}-${i}` }));
    out.sort((a, b) => b.score - a.score || a.name.localeCompare(b.name));
    out.forEach((e, i) => { e.rank = i && out[i - 1].score === e.score ? out[i - 1].rank : i + 1; });   // equal scores share a rank
    return out;
  });

// A food place belongs to a city when one of the place names in its `subtitle` ("Kadıköy, Istanbul, Turkey") is the
// city's name (the country, the last part, is ignored). Combined entries like "Dülmen & Coesfeld & Epe" match on any of
// their parts. Nothing is stored: it is worked out on load, so new food places show up by themselves.
const CITY_ALIASES = { nuremberg: 'nurnberg', 'freiburg im breisgau': 'freiburg', izmit: 'kocaeli', glanerbrug: 'glanerburg', etterbeek: 'brussels' };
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

// ---------- State, search and sort ----------
const CATS = GROUPS.flatMap((g) => g.cats.map((c) => ({ ...c, map: g.map })));
// only: { label, set } shows just those entries in the full list
const S = { cat: null, entries: [], q: '', kind: '', sort: 'score', only: null, tab: 0 };
const byId = (id) => S.entries.find((e) => e.id === id);

const guideText = (g) => g ? ['vibe', 'do', 'tips'].flatMap((k) => g[k] || []).join(' ') : '';
function visibleEntries() {
  const q = norm(S.q);
  const list = S.entries.filter((e) => (!S.only || S.only.set.has(e)) && (!S.kind || kind(e) === S.kind) &&
    (!q || norm([title(e), e.name, e.subtitle, e.comment, ...(e.tags || []), guideText(e.guide)].join(' ')).includes(q)));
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

// ---------- Country shapes (europe.js) ----------
const SHAPE_NAMES = { 'Vatican City': 'Vatican' };   // where our name differs from the one in europe.js
const shapeName = (c) => SHAPE_NAMES[c] || c;
const shapeOf = (c) => EUROPE.countries.find((s) => s.n === shapeName(c));
// The entry's country as a flat silhouette, with a dot where the place is
function silhouette(e) {
  const shape = shapeOf(country(e));
  if (!shape) return '';
  const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  svg.innerHTML = `<path d="${shape.d}"/>`;
  svg.style.cssText = 'position:absolute;width:0;height:0';
  document.body.append(svg);                     // it has to be in the page to be measured
  const b = svg.firstChild.getBBox();
  svg.remove();
  const dot = e.lat != null && e.lng != null ? EUROPE.xy(e.lng, e.lat) : null;
  return `<svg class="land" viewBox="${[b.x, b.y, b.width, b.height].map((v) => v.toFixed(2)).join(' ')}" aria-hidden="true"><path d="${shape.d}"/>` +
    (dot ? `<circle cx="${dot[0].toFixed(2)}" cy="${dot[1].toFixed(2)}" r="${(Math.max(b.width, b.height) * 0.017).toFixed(2)}"/>` : '') + '</svg>';
}

// ---------- The covers ----------
// One cover per category, showing its number 1. They all stay in the page, so opening one is a single smooth move.
let covers = [];
async function buildCovers(alsoShow) {
  const cats = CATS.filter((c) => !c.hidden || c.id === alsoShow);
  const lists = await Promise.all(cats.map((c) => load(c.id)));
  covers = cats.filter((_, i) => lists[i].length);
  $('#rack').innerHTML = cats.map((cat, i) => lists[i].length ? coverHTML(cat, lists[i]) : '').join('');
}
function coverHTML(cat, list) {
  const e = list[0], name = title(e);
  // the name is set as large as its longest word allows (cqw = 1% of the cover's width)
  const longest = Math.max(...name.split(' ').map((w) => w.length), name.length / 2.2);
  const sizes = `--open:${Math.min(9.4, 88 / longest).toFixed(1)}cqw;--closed:${Math.min(13, 132 / longest).toFixed(1)}cqw`;
  return `
    <section class="issue${e.photos?.length ? ' pic' : ''}" data-cat="${cat.id}">
      ${e.photos?.length ? `<img src="${esc(photoUrl(e.photos[0], cat, 1280))}" alt="${esc(e.name)}">` : silhouette(e)}
      <span class="spine" aria-hidden="true">${esc(cat.label)}<small>${list.length}</small></span>
      <div class="face">
        <div class="mast">
          <div><h2>${esc(cat.label)}</h2><p class="note">${esc(cat.note)}</p></div>
          <span class="big">${scoreText(e.score)}</span>
        </div>
        <div class="star" style="${sizes}">
          <span class="name">${esc(name)}</span>
          <div class="row"><p><span class="of">Number 1 of ${list.length}<br></span>${esc(where(e, cat))}</p><p class="quote">${esc(opening(e, 90, 260))}</p></div>
        </div>
      </div>
      <a class="go" href="#${cat.id}" aria-label="${esc(`${cat.label}. Number 1: ${name}, ${scoreText(e.score)}`)}"></a>
    </section>`;
}

// ---------- Numbers 2 to 10 ----------
function rankHTML(e, i) {
  const [min, max] = i < 2 ? [140, 300] : i < 5 ? [80, 190] : [40, 110];   // the higher the rank, the more of the comment
  return `<button type="button" class="card" data-id="${esc(e.id)}">
    ${e.photos?.length ? `<img src="${esc(photoUrl(e.photos[0], S.cat, i < 2 ? 960 : 500))}" alt="" loading="lazy">` : ''}
    <span class="n">${scoreText(e.score)}</span><h3>${esc(title(e))}</h3><small>${esc(where(e, S.cat))}</small><p>${esc(opening(e, min, max))}</p>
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

// ---------- The full list ----------
function renderList() {
  const list = visibleEntries();
  $('#count').textContent = list.length === S.entries.length ? count(list.length, S.cat) : `${list.length} of ${S.entries.length}`;
  $('#only').hidden = !S.only;
  $('#only').textContent = S.only ? `Only ${S.only.label}, show all` : '';
  let last = null;
  $('#index').innerHTML = list.map((e) => {
    const band = Math.floor(e.score), head = S.sort === 'score' && band !== last ? `<h3>${band}</h3>` : '';
    last = band;
    return `${head}<button type="button" data-id="${esc(e.id)}"><b>${scoreText(e.score)}</b><span><u>${esc(title(e))}</u><small>${esc(where(e, S.cat))}</small></span></button>`;
  }).join('') || '<p>Nothing matches that search.</p>';
}
// Show only these entries (a country, a town, a bar of the statistics) in the full list, and go there
function showOnly(label, entries) {
  S.only = entries ? { label, set: new Set(entries) } : null;
  S.q = $('#search').value = '';
  S.kind = $('#kind').value = '';
  renderList();
  if (entries) $('#all').scrollIntoView({ behavior: calm() ? 'auto' : 'smooth' });
}

// ---------- Reading panel ----------
const panel = $('#panel');
const GUIDE = { vibe: 'Overall vibe', do: 'Things to do', tips: 'Tips & recommendations' };   // a category can rename these with `guide`
// The guides are LLM-written (the category notes say so), so they are labelled and stay folded
function guideHTML(e, cat) {
  const parts = Object.keys(GUIDE).map((k) => {
    const v = e.guide?.[k];
    if (!v?.length) return '';
    return `<h4>${esc(cat.guide?.[k] || GUIDE[k])}</h4>` +
      (Array.isArray(v) ? `<ul>${v.map((x) => `<li>${esc(x)}</li>`).join('')}</ul>` : `<p>${esc(v)}</p>`);
  }).join('');
  return parts ? `<details><summary>${cat.id === 'cities' ? 'Things to do and tips' : 'Background'} (LLM-written)</summary>${parts}</details>` : '';
}
function photosHTML(e, cat) {
  const n = e.photos?.length;
  if (!n) return '';
  return `<div class="strip" tabindex="0" role="group" aria-label="Photos">${e.photos.map((p, i) => `<img src="${esc(photoUrl(p, cat))}" alt="${esc(e.name)}, photo ${i + 1} of ${n}" loading="lazy">`).join('')}</div>` +
    (n > 1 ? `<div class="steps"><button type="button" data-step="-1" disabled>Previous</button><span>Photo 1 of ${n}</span><button type="button" data-step="1">Next</button></div>` : '');
}
const creditsHTML = (e) => !e.photo_credits?.length ? '' : `<details class="credits"><summary>Photo credits</summary><ul>${e.photo_credits.map((c) =>
  `<li><a href="${esc(c.url)}" target="_blank" rel="noopener">${esc(c.title)}</a>${esc([c.author, c.license].filter(Boolean).map((x) => `, ${x}`).join(''))}</li>`).join('')}</ul></details>`;
// Food places in this city: the best three, then a link to all of them
function foodHTML(e) {
  const list = S.cat.id === 'cities' ? foodIn[e.name] : null;
  if (!list) return '';
  const best = list.slice(0, 3).map((f) => `<a href="#food/${esc(f.id)}">${esc(f.name)}</a> ${scoreText(f.score)}`).join(', ');
  return `<p class="eats">Where I ate here: ${best}${list.length > 3 ? `, and <a href="#food?city=${encodeURIComponent(e.name)}">${list.length - 3} more</a>` : ''}</p>`;
}
function read(e) {
  if (!e) return;
  const cat = S.cat, ratings = ratingsOf(e, cat), maps = mapsUrl(e);
  const facts = [priceText(e), agedText(e), (e.tags || []).slice(1).join(', ')].filter(Boolean);
  panel.innerHTML = `${photosHTML(e, cat)}
    <div class="pad">
      <button type="button" class="close" autofocus>Close</button>
      <div class="big">${scoreText(e.score)}</div>
      <h2>${esc(title(e))}</h2>
      <div>Number ${e.rank} of ${S.entries.length}. ${esc(where(e, cat))}</div>
      ${e.comment ? `<p class="say">${esc(e.comment)}</p>` : ''}
      ${ratings.length ? `<div class="traits">${ratings.map((r) => `<span title="${esc(r.hint)}">${esc(r.label)}</span><i style="--w:${r.v * 10}%"></i><span>${r.v}</span>`).join('')}</div>` : ''}
      ${foodHTML(e)}
      ${facts.length ? `<p>${facts.map(esc).join('. ')}</p>` : ''}
      ${maps ? `<p><a href="${esc(maps)}" target="_blank" rel="noopener">Open in Google Maps</a></p>` : ''}
      ${e.link ? `<p><a href="${esc(e.link)}" target="_blank" rel="noopener">Link</a></p>` : ''}
      ${guideHTML(e, cat)}
      ${creditsHTML(e)}
    </div>`;
  panel.setAttribute('aria-label', title(e));
  if (!panel.open) panel.showModal();
  panel.scrollTop = 0;
}
function closePanel() { panel.close(); tidyHash(); }
// after closing an entry or a filter that came from a link, a reload should not bring it back
function tidyHash() { if (S.cat && /[/?]/.test(location.hash)) history.replaceState(null, '', `#${S.cat.id}`); }

// ---------- The map ----------
// Flat country shapes with one dot per town (food), one per city (cities) or a number per country (cheese).
// It covers Europe and its surroundings; an entry from anywhere else is simply not drawn.
const Atlas = (() => {
  // where a country's number sits (the middle of its outline is often in the sea)
  const SPOT = { Denmark: [9.1, 56.1], Italy: [12.2, 43.2], Liechtenstein: [9.95, 47.45], Netherlands: [5.7, 52.4], Ireland: [-8, 53.2],
    Switzerland: [7.7, 46.75], Austria: [14.6, 47.5], Spain: [-3.7, 40], France: [2.4, 46.8], Germany: [10.3, 51.2], Turkey: [34, 39] };
  const PHONE = 860, ROWS = 8;
  let dots = [], view = [0, 0, EUROPE.w, EUROPE.h], frame = 0;
  let at = { country: null, place: null }, allCountries = false;

  $('#map').innerHTML = `<svg preserveAspectRatio="none" aria-hidden="true">${EUROPE.countries.map((c) => `<path data-c="${esc(c.n)}" d="${c.d}"/>`).join('')}</svg>`;
  const svg = $('#map svg'), paths = new Map($$('path', svg).map((p) => [p.dataset.c, p]));
  const pathOf = (c) => paths.get(shapeName(c));
  const inCountry = (c) => S.entries.filter((e) => country(e) === c);

  // ---- dots ----
  function buildDots() {
    const { cat, entries } = S, groups = new Map(), cities = new Map(cityList.map((c) => [c.name, c]));
    const keyOf = (e) => !cat.map ? country(e) : cat.id === 'cities' ? e.name : cityOf.get(e) || town(e);
    for (const e of entries) {
      const key = keyOf(e);
      if (!pathOf(country(e))) continue;
      if (!groups.has(key)) groups.set(key, { key, country: country(e), list: [] });
      groups.get(key).list.push(e);
    }
    dots = [...groups.values()].map((g) => {
      const best = g.list[0].score, placed = g.list.filter((e) => e.lat != null && e.lng != null), c = cat.id === 'food' && cities.get(g.key);
      let xy, size = 0;
      if (!cat.map) {
        const b = pathOf(g.country).getBBox();
        xy = SPOT[g.country] ? EUROPE.xy(...SPOT[g.country]) : [b.x + b.width / 2, b.y + b.height / 2];
      } else {
        if (!placed.length) return null;
        xy = c ? EUROPE.xy(c.lng, c.lat) : EUROPE.xy(mean(placed.map((e) => e.lng)), mean(placed.map((e) => e.lat)));
        size = cat.id === 'cities' ? 5 + (best / 10) ** 2 * 11 : 9 + Math.sqrt(g.list.length) * 3.4;
      }
      return { ...g, best, size, x: xy[0], y: xy[1] };
    }).filter(Boolean).sort((a, b) => b.size - a.size || b.best - a.best);
    $('#dots').innerHTML = dots.map((d) => `<button type="button" class="dot" style="--d:${d.size.toFixed(1)}px" aria-label="${esc(d.key)}, ${count(d.list.length, cat)}">` +
      (cat.map ? `<i></i><span>${esc(d.key)}</span>` : `<em>${d.list.length}</em>`) + '</button>').join('');
    $$('.dot').forEach((el, i) => { dots[i].el = el; });
    const visited = new Set(entries.map((e) => shapeName(country(e))));
    for (const [name, p] of paths) p.classList.toggle('live', visited.has(name));
  }

  // ---- camera: fit a box of map units into the free area beside the text column ----
  function area() {
    const { width: w, height: h } = $('#map').getBoundingClientRect();
    return innerWidth <= PHONE ? { w, h, l: 24, t: 16, r: 24, b: 16 }
      : { w, h, l: $('.atlas .col').getBoundingClientRect().right + 50, t: 50, r: 44, b: 60 };
  }
  function boxOf(c) {
    const b = pathOf(c).getBBox(), own = dots.filter((d) => d.country === c), xs = own.map((d) => d.x), ys = own.map((d) => d.y);
    const top = Math.max(b.y, Math.min(...ys, b.y + b.height) - 60);   // no need to show all of Sweden for one town in the south
    return [Math.min(b.x, ...xs), top, Math.max(b.x + b.width, ...xs), Math.max(b.y + b.height, ...ys)];
  }
  function boxOfAll() {
    const boxes = [...new Set(dots.map((d) => d.country))].map(boxOf);
    return boxes.length ? [0, 1, 2, 3].map((i) => Math[i < 2 ? 'min' : 'max'](...boxes.map((b) => b[i]))) : [0, 0, EUROPE.w, EUROPE.h];
  }
  function viewFor([x0, y0, x1, y1]) {
    const a = area(), fw = a.w - a.l - a.r, fh = a.h - a.t - a.b, k = Math.min(fw / (x1 - x0), fh / (y1 - y0), 7);
    return [(x0 + x1) / 2 - (a.l + fw / 2) / k, (y0 + y1) / 2 - (a.t + fh / 2) / k, a.w / k, a.h / k];
  }
  function place() {
    svg.setAttribute('viewBox', view.map((v) => v.toFixed(3)).join(' '));
    const k = $('#map').getBoundingClientRect().width / view[2];
    for (const d of dots) {
      d.sx = (d.x - view[0]) * k; d.sy = (d.y - view[1]) * k;
      d.el.style.transform = `translate(${d.sx.toFixed(1)}px,${d.sy.toFixed(1)}px)`;
    }
  }
  // names only where there is room, biggest dots first
  function nameDots() {
    const a = area(), phone = innerWidth <= PHONE, max = phone ? 5 : at.country ? 16 : 9, numbers = !S.cat.map;
    const taken = dots.map((d) => ({ d, box: [d.sx - d.size / 2 - 2, d.sy - d.size / 2 - 2, d.sx + d.size / 2 + 2, d.sy + d.size / 2 + 2] }));
    let named = 0;
    for (const d of dots) {
      const off = (numbers && !!at.country) || (!phone && d.sx < a.l - 40), away = !!at.country && d.country !== at.country;
      d.el.classList.remove('named', 'flip', 'up', 'down');
      d.el.classList.toggle('off', off);
      d.el.classList.toggle('away', away);
      if (numbers || off || away || named >= max) continue;
      const w = d.key.length * 7.9 + 9, r = d.size / 2;
      for (const [side, x, y] of [['', d.sx + r + 5, d.sy], ['flip', d.sx - r - 7 - w, d.sy], ['up', d.sx - w / 2, d.sy - r - 13], ['down', d.sx - w / 2, d.sy + r + 14]]) {
        const box = [x, y - 11, x + w, y + 11];
        const clash = taken.some((t) => t.d !== d && box[0] < t.box[2] && box[2] > t.box[0] && box[1] < t.box[3] && box[3] > t.box[1]);
        if (clash || box[0] < a.l - 40 || box[2] > a.w - 8) continue;
        taken.push({ d: null, box });
        d.el.classList.add('named');
        if (side) d.el.classList.add(side);
        named++;
        break;
      }
    }
  }
  function fly(box, instant) {
    const to = viewFor(box), from = view;
    cancelAnimationFrame(frame);
    if (instant || calm()) { view = to; place(); nameDots(); return; }
    dots.forEach((d) => d.el.classList.remove('named'));
    const start = performance.now();
    const step = (now) => {
      const p = Math.min(1, (now - start) / 620), ease = 1 - (1 - p) ** 4;
      view = from.map((v, i) => v + (to[i] - v) * ease);
      place();
      if (p < 1) frame = requestAnimationFrame(step); else nameDots();
    };
    frame = requestAnimationFrame(step);
  }

  // ---- text column: all countries, one country, or one town ----
  function columnHTML() {
    const { cat } = S;
    if (!at.country) {
      const n = new Map();
      for (const e of S.entries) if (country(e)) n.set(country(e), (n.get(country(e)) || 0) + 1);
      const list = [...n].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]));
      return `<h2>By country</h2><ol class="list">${(allCountries ? list : list.slice(0, ROWS)).map(([c, k]) =>
        `<li><button type="button" data-country="${esc(c)}"><b>${k}</b><span>${esc(c)}</span></button></li>`).join('')}</ol>` +
        (!allCountries && list.length > ROWS ? `<button type="button" class="more" data-all-countries>All ${list.length} countries</button>` : '');
    }
    const name = at.place || at.country, list = current();
    const side = (e) => at.place ? kind(e) : cat.id === 'food' ? town(e) : cat.map ? '' : kind(e).replace(' cheese', '');
    return `<button type="button" class="crumb" data-up>Back to ${esc(at.place ? at.country : 'all')}</button>
      <h2${name.length > 11 ? ' class="long"' : ''}>${esc(name)}</h2>
      <p>${count(list.length, cat)}, average ${mean(list.map((e) => e.score)).toFixed(1)}</p>
      <ol class="list">${list.slice(0, ROWS).map((e) => `<li><button type="button" data-id="${esc(e.id)}"><b>${scoreText(e.score)}</b><span>${esc(title(e))}</span><small>${esc(side(e))}</small></button></li>`).join('')}</ol>` +
      (list.length > ROWS ? `<button type="button" class="more" data-show-all>Show all ${list.length}</button>` : '');
  }
  const current = () => at.place ? dots.find((d) => d.key === at.place).list : inCountry(at.country);

  function draw(instant = false) {
    $('#places').innerHTML = columnHTML();
    $('.atlas').classList.toggle('deep', !!at.country);
    dots.forEach((d) => d.el.classList.toggle('at', d.key === at.place));
    for (const [name, p] of paths) p.classList.toggle('at', !!at.country && name === shapeName(at.country));
    fly(at.country && pathOf(at.country) ? boxOf(at.country) : boxOfAll(), instant);
  }
  function go(c = null, p = null) { at = { country: c, place: p }; allCountries = false; draw(); }

  $('.atlas').addEventListener('click', (ev) => {
    const hit = (s) => ev.target.closest(s);
    if (hit('[data-country]')) return go(hit('[data-country]').dataset.country);
    if (hit('[data-all-countries]')) { allCountries = true; return draw(true); }
    if (hit('[data-show-all]')) return showOnly(at.place || at.country, current());
    if (hit('[data-up]')) return at.place ? go(at.country) : go();
    if (hit('.dot')) {
      const d = dots.find((x) => x.el === hit('.dot'));
      if (S.cat.id !== 'cities') return go(d.country, S.cat.map ? d.key : null);
      go(d.country);
      return read(d.list[0]);
    }
    if (hit('path.live')) {
      const c = S.entries.map(country).find((x) => shapeName(x) === hit('path').dataset.c);
      return c === at.country ? go() : go(c);
    }
    if (hit('path') && at.country) go();
  });
  let timer;
  addEventListener('resize', () => { clearTimeout(timer); timer = setTimeout(refresh, 120); });

  // redraw at the current size (the map cannot be measured while it is hidden)
  function refresh() { if (S.cat && !$('.atlas').hidden && !document.documentElement.classList.contains('home')) draw(true); }
  function show() {
    at = { country: null, place: null }; allCountries = false;
    $('.atlas').hidden = !S.entries.some((e) => pathOf(country(e)));
    if ($('.atlas').hidden) return;
    buildDots();
    draw(true);
    setTimeout(() => $('.atlas').classList.add('ready'), 60);   // no colour fade on the very first paint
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
    Object.assign(S, { cat, entries, q: '', kind: '', sort: 'score', only: null, tab: 0 });
    showCategory();
    scrollTo(0, 0);
  } else Atlas.refresh();
  if (city) showOnly(city, foodIn[city] || []);
  if (open) read(byId(open));
}
function showCategory() {
  const { cat, entries } = S, kinds = new Map();
  document.documentElement.dataset.cat = cat.id;  // sets the colours, see the top of blog.css
  entries.forEach((e) => kinds.set(kind(e), (kinds.get(kind(e)) || 0) + 1));
  $('#search').value = '';
  $('#kind').innerHTML = '<option value="">All kinds</option>' + [...kinds].sort((a, b) => b[1] - a[1])
    .map(([k, n]) => `<option value="${esc(k)}">${esc(k)} (${n})</option>`).join('');
  $('#sort').innerHTML = sortOptions(cat).map(([v, l]) => `<option value="${v}">${esc(l)}</option>`).join('');
  $('#ranks').innerHTML = entries.slice(1, 10).map(rankHTML).join('');
  $('#ranks').classList.toggle('pics', entries.slice(1, 10).some((e) => e.photos?.length));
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
  if (hit('#only')) { showOnly(); tidyHash(); }
});
$('#search').addEventListener('input', (ev) => { S.q = ev.target.value; renderList(); });
$('#kind').addEventListener('change', (ev) => { S.kind = ev.target.value; renderList(); });
$('#sort').addEventListener('change', (ev) => { S.sort = ev.target.value; renderList(); });

panel.addEventListener('click', (ev) => {
  const step = ev.target.closest('[data-step]');
  if (step) {
    const strip = $('.strip', panel), i = photoAt(strip) + +step.dataset.step;
    return strip.scrollTo({ left: strip.children[i].offsetLeft - strip.offsetLeft, behavior: calm() ? 'auto' : 'smooth' });
  }
  // a click left of the panel is on the dark area beside it
  if (ev.target.closest('.close') || (ev.target === panel && ev.clientX < panel.getBoundingClientRect().left)) return closePanel();
  if (ev.target.closest('a[href^="#"]')) panel.close();
});
panel.addEventListener('cancel', tidyHash);       // Escape
// keep "Photo 2 of 5" in step with the strip, however it is scrolled ("scroll" doesn't bubble, so listen while capturing)
const photoAt = (strip) => {
  const end = strip.scrollLeft + strip.clientWidth >= strip.scrollWidth - 2;
  return end ? strip.children.length - 1 : Math.round(strip.scrollLeft / strip.children[0].offsetWidth);
};
panel.addEventListener('scroll', (ev) => {
  const steps = ev.target.classList?.contains('strip') && $('.steps', panel);
  if (!steps) return;
  const i = photoAt(ev.target), n = ev.target.children.length;
  $('span', steps).textContent = `Photo ${i + 1} of ${n}`;
  $('[data-step="-1"]', steps).disabled = i === 0;
  $('[data-step="1"]', steps).disabled = i === n - 1;
}, true);

// Not every Commons photo exists in every width: fall back to the stored one, and hide a photo that fails completely
document.addEventListener('error', (ev) => {
  const img = ev.target;
  if (img.tagName !== 'IMG') return;
  const stored = img.src.replace(/\/(500|1280)px-/, '/960px-');
  if (stored !== img.src) img.src = stored; else img.style.visibility = 'hidden';
}, true);

addEventListener('hashchange', route);
buildCovers(parseHash().id).then(route);          // a hidden category can still be previewed by its address, e.g. #museums
