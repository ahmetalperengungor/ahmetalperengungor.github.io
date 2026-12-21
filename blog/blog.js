/* Blog: categories, data loading, map and list rendering.
   To add a category: add it to GROUPS below and create data/<id>.json. `hidden: true` keeps a category out of the top bar
   (its data file and config stay, remove the flag to bring it back); give it a colour in blog.css (.cat-<id>).
   To add an entry: add an object to the matching data/<id>.json file (see data/README.md).
   A category may define `ratings` (extra 1-10 sub-scores, stored per entry as "ratings": {id: value}). */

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
// 10 is not "better", it is just "more" (harder, smellier, saltier), so the bars have a neutral colour and the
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

// Statistics box shown above the list (categories without a map): a few tiles and one bar chart with tabs.
// Each group (= tab) charts the average score per tag; a row is a tag name or { label, any: [tags] };
// `main: true` groups by the first (main) tag; `field: 'brand'` groups by that entry field (the brand is also a tag, so bars filter);
// a group can set its own `max`, and `top: N` makes its bars the average of only the best N entries of each row. Rows with fewer than `min` entries are left out (at most `max` rows).
// `pair` = a second person's score kept in ratings[id].
const CHEESE_STATS = {
  min: 2, max: 8, pair: { id: 'ay', label: 'Ay' },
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
    { id: 'food',        label: 'Food places',
                    note: 'Very biased list of places I have tried, score includes everything from taste to price and portions.' },
    { id: 'cities',      label: 'Cities & towns', ratings: CITY_RATINGS,
                    note: 'Ranking based on how much I would recommend visiting as a tourist, tried to be unbiased (but still is) as much as possible. Todo suggestions are written by LLM, üşendim.' },
    { id: 'museums',     label: 'Museums', hidden: true },
    { id: 'churches',    label: 'Churches', hidden: true },
    { id: 'sights',      label: 'Sights & other', hidden: true },
  ]},
  { id: 'tastes', label: 'Tastes', map: false, cats: [
    { id: 'cheese',      label: 'Cheese', ratings: CHEESE_RATINGS,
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

const $ = (id) => document.getElementById(id);
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) =>
  ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

let map = null, markerLayer = null, markers = {};
let current = null;   // { group, cat, entries }

// ---------- Navigation ----------
function buildNav() {
  $('nav').innerHTML =
    `<button type="button" class="snav left" aria-label="Scroll categories left" hidden>‹</button>` +
    `<div class="scroll"><div class="pgroups">` + GROUPS.flatMap((g) => g.cats.filter((c) => !c.hidden).map((c) =>
    // one capsule per category, each with its own colour (.cat-<id> in blog.css)
    `<div class="pgroup g-${g.id} cat-${c.id}" role="group" aria-label="${esc(c.label)}">
       <a class="pill" href="#${c.id}" data-cat="${c.id}">${esc(c.label)}</a>
     </div>`)).join('') + `</div></div>` +
    `<button type="button" class="snav right" aria-label="Scroll categories right" hidden>›</button>`;

  // Scroll hint: arrows + edge fade appear only on the side where there is more to scroll to
  const sc = $('nav').querySelector('.scroll');
  const left = $('nav').querySelector('.snav.left'), right = $('nav').querySelector('.snav.right');
  const update = () => {
    const canLeft = sc.scrollLeft > 4;
    const canRight = sc.scrollLeft + sc.clientWidth < sc.scrollWidth - 4;
    left.hidden = !canLeft; right.hidden = !canRight;
    $('nav').classList.toggle('can-left', canLeft);
    $('nav').classList.toggle('can-right', canRight);
  };
  sc.addEventListener('scroll', update, { passive: true });
  window.addEventListener('resize', update);
  window.addEventListener('load', update);
  left.addEventListener('click', () => sc.scrollBy({ left: -sc.clientWidth * 0.6, behavior: 'smooth' }));
  right.addEventListener('click', () => sc.scrollBy({ left: sc.clientWidth * 0.6, behavior: 'smooth' }));
  if (window.ResizeObserver) new ResizeObserver(update).observe(sc);
  update();
}

function findCat(id) {
  for (const group of GROUPS) {
    const cat = group.cats.find((c) => c.id === id);
    if (cat) return { group, cat };
  }
  return null;
}

// ---------- Data ----------
// ---------- Cities <-> food places ----------
// A food place belongs to a city when one of the place names in its `subtitle` ("Kadıköy, Istanbul, Turkey")
// is the city's name (the country, the last part, is ignored). Combined entries like "Dülmen & Coesfeld & Epe"
// match on any of their parts. Nothing is stored: it is recomputed on load, so new food places show up by themselves.
const norm = (t) => String(t).normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/ß/g, 'ss').toLowerCase().trim();
const CITY_ALIASES = { nuremberg: 'nurnberg', 'freiburg im breisgau': 'freiburg', izmit: 'kocaeli', glanerbrug: 'glanerburg', etterbeek: 'brussels' };
function cityIndex(cities) {
  const m = new Map();
  for (const c of cities) for (const part of c.name.split('&')) m.set(norm(part), c.name);
  return m;
}
function foodCity(f, idx) {
  const parts = String(f.subtitle || '').split(',').map(norm).filter(Boolean);
  for (const t of parts.length > 1 ? parts.slice(0, -1) : parts) {
    const hit = idx.get(CITY_ALIASES[t] || t);
    if (hit) return hit;
  }
  return null;
}
const withIds = (catId, list) => list.filter((e) => e.score != null).map((e, i) => ({ ...e, id: e.id || `${catId}-${i}` }));
// { "Munich": [food entries, best first], … }
async function loadFoodByCity(cities) {
  const idx = cityIndex(cities), out = {};
  for (const f of withIds('food', await loadEntries('food'))) {
    const c = foodCity(f, idx);
    if (c) (out[c] ||= []).push(f);
  }
  for (const list of Object.values(out)) list.sort((a, b) => b.score - a.score || a.name.localeCompare(b.name));
  return out;
}

async function loadEntries(catId) {
  try {
    const res = await fetch(`data/${catId}.json`, { cache: 'no-cache' });
    if (!res.ok) return [];
    return await res.json();
  } catch (e) {
    console.error('Could not load', catId, e);
    return [];
  }
}

// ---------- Rendering ----------
const scoreText = (s) => Number(s).toFixed(1);
// Score colour is deliberately NOT linear. Everything below 4 looks almost the same (dull red-brown);
// from 4 to 9.5 the colour changes faster and faster (red-orange -> yellow -> green), so 7.9 and 8.9
// look clearly different. Above 9.5 the badge becomes a two-colour gradient that carries the green on
// through teal and blue into indigo and purple, so the very best stand out from the flat colours below.
const scoreCurve = (x) => x < 4 ? 0.06 * (x - 1) / 3 : 0.06 + 0.94 * Math.pow((x - 4) / 6, 1.8);   // 0..1
const baseHsl = (x) => { const f = scoreCurve(x); return [8 + 142 * f, 32 + 43 * f, 31 + 8 * f]; };
const GREEN95 = baseHsl(9.5);                      // 9.5 and below: this flat green scale
// Gradient tiers above 9.5: [score, start colour, end colour], each colour = [hue, saturation %, lightness %]
const TOP_TIERS = [
  [9.5,  GREEN95,         GREEN95],
  [9.6,  GREEN95,         [166, 65, 34]],        // green  -> teal
  [9.7,  [158, 72, 36],   [205, 70, 36]],        // teal   -> azure blue
  [9.8,  [186, 74, 36],   [238, 60, 38]],        // cyan   -> indigo
  [9.9,  [200, 60, 31],   [246, 54, 34]],        // blue   -> indigo-violet
  [10.0, [228, 58, 28],   [282, 50, 36]],        // indigo -> purple
];
const hslStr = ([h, s, l]) => `hsl(${Math.round(h)},${Math.round(s)}%,${Math.round(l)}%)`;
// angle: direction of the gradient above 9.5 (the map pins are rotated 45°, so they pass 180 to look the same)
function scoreColor(s, angle = 135) {
  const x = Math.max(1, Math.min(10, Number(s)));
  if (x <= 9.5) return hslStr(baseHsl(x));         // unchanged flat colour
  // blend between the two nearest tiers (scores normally have one decimal, so this is usually exact)
  let i = 1;
  while (i < TOP_TIERS.length - 1 && x > TOP_TIERS[i][0]) i++;
  const [x0, a0, b0] = TOP_TIERS[i - 1], [x1, a1, b1] = TOP_TIERS[i], t = (x - x0) / (x1 - x0);
  const mix = (p, q) => p.map((v, k) => v + (q[k] - v) * t);
  return `linear-gradient(${angle}deg, ${hslStr(mix(a0, a1))}, ${hslStr(mix(b0, b1))})`;
}
const colorFor = (s, angle) => scoreColor(s, angle);
const mapsUrl = (e) => e.maps_url ||
  `https://www.google.com/maps/search/?api=1&query=${e.lat},${e.lng}`;

// Price level 1 (cheap) to 4 (most expensive). Accepts 1-4, "3", or legacy "€€€" strings.
function priceLevel(p) {
  if (p == null || p === '') return 0;
  const str = String(p).trim();
  const n = typeof p === 'number' ? p : /^\d+$/.test(str) ? +str : (str.match(/€/g) || []).length;
  return Math.max(0, Math.min(4, Math.round(n)));
}
const priceHTML = (n) =>
  `<span class="price" role="img" aria-label="Price level ${n} of 4" title="Price level ${n} of 4 (1 = cheap, 4 = expensive)">` +
  `<span class="on">${'€'.repeat(n)}</span>${'€'.repeat(4 - n)}</span>`;

// A photo is either a full URL / absolute path, or a file name inside blog/photos/<category>/
const photoUrl = (catId, p) => /^(https?:)?\/\/|^\//.test(p) ? p : `photos/${catId}/${p}`;

function carouselHTML(e, urls) {
  const many = urls.length > 1;
  // optional `photo_credits`: [{title, author, license, url}] for photos taken from Wikimedia Commons etc.
  const credits = (e.photo_credits || []).length
    ? `<details class="credits"><summary>Photo credits</summary><ul>${e.photo_credits.map((c) =>
        `<li><a href="${esc(c.url)}" target="_blank" rel="noopener">${esc(c.title)}</a>${c.author ? `, ${esc(c.author)}` : ''}${c.license ? `, ${esc(c.license)}` : ''}</li>`).join('')}</ul></details>`
    : '';
  return `<div class="carwrap"><div class="car" data-n="${urls.length}">
    <div class="slides">${urls.map((u, k) =>
      `<div class="slide"><img src="${esc(u)}" alt="${esc(e.name)}, photo ${k + 1} of ${urls.length}" loading="lazy" draggable="false"></div>`).join('')}</div>
    ${many ? `<button type="button" class="arrow prev" aria-label="Previous photo" hidden>‹</button>
      <button type="button" class="arrow next" aria-label="Next photo">›</button>
      <div class="count">1/${urls.length}</div>
      <div class="dots">${urls.map((_, k) => `<i class="${k ? '' : 'on'}"></i>`).join('')}</div>` : ''}
  </div>${credits}</div>`;
}

// Optional write-up of an entry: `guide: { vibe: "text", do: ["…"], tips: ["…"] }` (cities use only do + tips;
// their overall feel is in `comment`). Any of the three can be left out; a string renders as a paragraph, a list as bullets.
const GUIDE_SECTIONS = [
  { key: 'vibe', label: 'Overall vibe' },
  { key: 'do',   label: 'Things to do' },
  { key: 'tips', label: 'Tips & recommendations' },
];
// A category can rename the three headings with `guide: { vibe: '…', do: '…', tips: '…' }` (cheese does)
function guideHTML(g, labels = {}) {
  const parts = GUIDE_SECTIONS.map(({ key, label }) => {
    const v = g?.[key];
    if (!v || (Array.isArray(v) && !v.length)) return '';
    return `<h4>${esc(labels[key] || label)}</h4>` + (Array.isArray(v)
      ? `<ul>${v.map((x) => `<li>${esc(x)}</li>`).join('')}</ul>` : `<p>${esc(v)}</p>`);
  }).join('');
  return parts ? `<div class="guide">${parts}</div>` : '';
}
const guideText = (g) => g ? GUIDE_SECTIONS.flatMap(({ key }) => [].concat(g[key] || [])).join(' ') : '';

// One entry: a compact row (score, name, location + Google Maps link) that expands to
// comment, details and optional photos. Entries without photos simply have no photo column.
// `aged` is stored in months; short ages read better in weeks
const ageText = (m) => m < 3 ? `${Math.round(m * 4.345)} weeks` : `${+m.toFixed(1)} months`;

function cardHTML(e, isMap) {
  const gmaps = isMap && (e.maps_url || (e.lat != null && e.lng != null)) ? mapsUrl(e) : null;
  const urls = (e.photos || []).map((p) => photoUrl(current.cat.id, p));
  const price = priceLevel(e.price);
  const facts = [];
  if (price)   facts.push(priceHTML(price));
  if (e.aged != null) facts.push(`<span class="fact">Aged ${e.aged_min ? 'at least ' : ''}${ageText(e.aged)}</span>`);
  if (e.link)  facts.push(`<a href="${esc(e.link)}" target="_blank" rel="noopener">Link ↗</a>`);

  // the first tag is the main one (cuisine / kind): shown in the row itself, the rest only when expanded
  const main = e.tags?.[0], more = (e.tags || []).slice(1);
  const tags = more.length ? `<p class="tags">${more.map((t) => `<span>${esc(t)}</span>`).join('')}</p>` : '';
  const rated = (current.cat.ratings || []).filter((r) => isFinite(parseFloat(e.ratings?.[r.id])));
  const rtRow = (label, v, cls = '', title = '', neutral = false) =>
    `<div class="rt${cls}" title="${esc(title)}"><span class="rl">${esc(label)}</span>` +
    `<span class="rbar"><i style="width:${Math.max(0, Math.min(10, v)) * 10}%;background:${neutral ? 'var(--accent)' : colorFor(v, 90)}"></i></span>` +
    `<span class="rv">${scoreText(v)}</span></div>`;
  const ratings = rated.length ? `<div class="ratings">${rated.map((r) => rtRow(r.label, Number(e.ratings[r.id]), '', r.hint, !!r.top)).join('')}</div>` : '';
  const guide = guideHTML(e.guide, current.cat.guide);
  const food = foodListHTML(current.foodByCity?.[e.name], e.name);
  const expandable = !!(e.comment || facts.length || tags || urls.length || ratings || guide || food);
  const open = expandable && current.open.has(e.id);

  const name = expandable
    ? `<button type="button" class="itoggle" aria-expanded="${open}">${esc(e.name)}</button>`
    : esc(e.name);
  const loc = (e.subtitle ? esc(e.subtitle) : '') +
    (gmaps ? `${e.subtitle ? '<span class="sep">·</span>' : ''}<a href="${esc(gmaps)}" target="_blank" rel="noopener">Google Maps ↗</a>` : '');

  return `
    <li class="item${open ? ' open' : ''}" data-id="${esc(e.id)}">
      <div class="ihead${expandable ? '' : ' static'}">
        <span class="score" style="--sc:${colorFor(e.score)}">${scoreText(e.score)}</span>
        <span><span class="iname">${name}${main ? `<span class="mtag">${esc(main)}</span>` : ''}</span>${loc ? `<span class="iloc">${loc}</span>` : ''}</span>
        ${expandable ? '<span class="chev" aria-hidden="true">▼</span>' : ''}
      </div>
      ${expandable ? `<div class="ibody">
        ${e.comment ? `<p class="lead">${esc(e.comment)}</p>` : ''}
        ${facts.length || ratings || tags || food || urls.length ? `<div class="mid${urls.length ? ' has-photos' : ''}">
          <div>
            ${facts.length ? `<div class="facts">${facts.join('')}</div>` : ''}
            ${ratings}
            ${tags}
            ${food}
          </div>
          ${urls.length ? carouselHTML(e, urls) : ''}
        </div>` : ''}
        ${guide}
      </div>` : ''}
    </li>`;
}

// Food places in this city (from the Food tab): the best three, then a link to the rest
function foodListHTML(list, city) {
  if (!list?.length) return '';
  const shown = list.length <= 4 ? list : list.slice(0, 3);
  const row = (f) => `<li><a href="#food?open=${encodeURIComponent(f.id)}"><span class="fscore" style="--sc:${colorFor(f.score)}">${scoreText(f.score)}</span>` +
    `<span class="fname">${esc(f.name)}</span></a>${f.tags?.[0] ? `<span class="ftag">${esc(f.tags[0])}</span>` : ''}</li>`;
  return `<div class="foodlist"><h4>Food places here</h4><ul>${shown.map(row).join('')}</ul>` +
    (list.length > shown.length
      ? `<a class="fmore" href="#food?city=${encodeURIComponent(city)}">+ ${list.length - shown.length} more in Food →</a>` : '') + `</div>`;
}

function popupHTML(e) {
  return `<div class="pop-title">${esc(e.name)} — ${scoreText(e.score)}/10</div>
    ${e.subtitle || e.tags?.[0] ? `<div>${esc([e.tags?.[0], e.subtitle].filter(Boolean).join(' · '))}</div>` : ''}
    ${e.comment ? `<div class="pop-comment">${esc(e.comment)}</div>` : ''}
    <div style="margin-top:6px"><a href="${esc(mapsUrl(e))}" target="_blank" rel="noopener">Google Maps ↗</a>
      · <button type="button" class="pop-details" data-id="${esc(e.id)}">Show details ↓</button></div>`;
}

function visibleEntries() {
  const q = $('search').value.trim().toLowerCase();
  const sort = $('sort').value;
  let list = current.entries.filter((e) => (!current.only || current.only.has(e.id)) && (!current.tag || current.tag.split('|').some((t) => (e.tags || []).includes(t) || e.brand === t)) && (!q ||
    [e.name, e.subtitle, e.comment, ...(e.tags || []), guideText(e.guide)].join(' ').toLowerCase().includes(q)));
  const rv = (e, id) => { const v = parseFloat(e.ratings?.[id]); return isFinite(v) ? v : -1; };   // unrated sinks to the bottom
  const rvLow = (e, id) => { const v = parseFloat(e.ratings?.[id]); return isFinite(v) ? v : 99; };   // for lowest-first: unrated still last
  const by = sort.startsWith('r:')
    ? (a, b) => rv(b, sort.slice(2)) - rv(a, sort.slice(2)) || b.score - a.score
    : sort.startsWith('rl:')
    ? (a, b) => rvLow(a, sort.slice(3)) - rvLow(b, sort.slice(3)) || b.score - a.score
    : {
      score: (a, b) => b.score - a.score,
      'score-asc': (a, b) => a.score - b.score,
      name:  (a, b) => a.name.localeCompare(b.name),
      aged: (a, b) => (b.aged ?? -1) - (a.aged ?? -1) || b.score - a.score,                 // unknown age sinks to the bottom
      'aged-asc': (a, b) => (a.aged ?? 999) - (b.aged ?? 999) || b.score - a.score,
    }[sort];
  return list.sort(by);
}

// ---------- Statistics box ----------
const mean = (a) => a.reduce((s, x) => s + x, 0) / a.length;
function statsHTML(entries, cfg, tab = 0) {
  if (!entries.length) return '';

  // Donut: how the scores are spread over bands, average in the middle (colours match the bars).
  const bands = [[9, 10.01, '9+'], [8, 9, '8–9'], [7, 8, '7–8'], [6, 7, '6–7'], [0, 6, 'under 6']]
    .map(([lo, hi, label]) => ({ label, n: entries.filter((e) => e.score >= lo && e.score < hi).length, color: colorFor(Math.min(9.5, (lo + Math.min(hi, 10)) / 2), 90) }))
    .filter((b) => b.n);
  const R = 42, C = 2 * Math.PI * R, GAP = bands.length > 1 ? 1.5 : 0;
  let off = 0;
  const arcs = bands.map((b) => {
    const len = b.n / entries.length * C, a = `<circle cx="60" cy="60" r="${R}" fill="none" stroke="${b.color}" stroke-width="14" stroke-dasharray="${Math.max(len - GAP, 0.01)} ${C}" stroke-dashoffset="${-off}" transform="rotate(-90 60 60)"><title>${b.label}: ${b.n}</title></circle>`;
    off += len; return a;
  }).join('');
  const donut = `<div class="donut"><div class="dwrap"><svg viewBox="0 0 120 120" role="img" aria-label="Scores by band">` +
    `<circle cx="60" cy="60" r="${R}" fill="none" stroke="rgba(255,255,255,0.06)" stroke-width="14"/>${arcs}</svg>` +
    `<div class="dmid"><b>${Number(mean(entries.map((e) => Number(e.score)))).toFixed(2)}</b><span>average</span></div></div>` +
    `<ul class="dleg">${bands.map((b) => `<li><i style="background:${b.color}"></i>${b.label}<em>${b.n}</em></li>`).join('')}</ul></div>`;

  const g = cfg.groups[tab] || cfg.groups[0];
  const matches = (e, tag) => (e.tags || []).includes(tag);
  let rows;
  if (g.main) {
    const by = new Map();
    for (const e of entries) if (e.tags?.[0]) (by.get(e.tags[0]) || by.set(e.tags[0], []).get(e.tags[0])).push(Number(e.score));
    rows = [...by].map(([label, v]) => ({ label, q: label, v }));
  } else if (g.field) {
    const by = new Map();
    for (const e of entries) if (e[g.field]) (by.get(e[g.field]) || by.set(e[g.field], []).get(e[g.field])).push(Number(e.score));
    rows = [...by].map(([label, v]) => ({ label, q: label, v }));
  } else {
    rows = g.tags.map((t) => typeof t === 'string'
      ? { label: t, q: t, v: entries.filter((e) => matches(e, t)).map((e) => Number(e.score)) }
      : { label: t.label, q: t.any.join('|'), v: entries.filter((e) => t.any.some((x) => matches(e, x))).map((e) => Number(e.score)) });
  }
  const avgOf = (v) => g.top ? mean([...v].sort((x, y) => y - x).slice(0, g.top)) : mean(v);   // `top`: only the best N count
  rows = rows.filter((r) => r.v.length >= (cfg.min || 2)).map((r) => ({ ...r, avg: avgOf(r.v) }))
    .sort((a, b) => b.avg - a.avg || b.v.length - a.v.length).slice(0, g.max || cfg.max || 8);
  const bar = (r) =>
    `<button type="button" class="srow" data-tag="${esc(r.q)}" data-label="${esc(r.label)}" title="${r.v.length} entries · ${g.top ? `average of the best ${Math.min(g.top, r.v.length)}` : 'average'} ${scoreText(r.avg)}">` +
    `<span class="sl">${esc(r.label)}</span><span class="sbar"><i style="width:${r.avg * 10}%;background:${colorFor(r.avg, 90)}"></i></span>` +
    `<span class="sv">${scoreText(r.avg)}</span><span class="sn">${r.v.length}</span></button>`;

  return donut +
    `<div class="schart"><div class="stabs" role="tablist" aria-label="Average score by">${cfg.groups.map((x, k) =>
      `<button type="button" role="tab" class="stab${k === tab ? ' on' : ''}" aria-selected="${k === tab}" data-tab="${k}">${esc(x.tab)}</button>`).join('')}</div>` +
    `<div class="spanel">${rows.map(bar).join('') || '<p class="snote">Not enough entries.</p>'}</div>` +
    `<p class="snote">${g.top ? `Average of the best ${g.top} per row` : 'Average score'} · entries. Click a bar to filter the list.</p></div>`;
}
function renderStats() {
  const cfg = current.cat.stats;
  $('stats').hidden = !cfg;
  $('stats').innerHTML = cfg ? statsHTML(current.entries, cfg, current.statTab || 0) : '';
}

function render() {
  const { group, entries } = current;
  const list = visibleEntries();
  $('count').textContent = `${list.length} of ${entries.length}`;
  const note = current.onlyLabel
    ? `<li class="filter-note">Food places in ${esc(current.onlyLabel)} · <a href="#food">show all</a></li>` : '';
  const tagNote = current.tag
    ? `<li class="filter-note">Showing “${esc(current.tagLabel)}” · <button type="button" class="linkbtn" data-clear-tag>show all</button></li>` : '';
  $('list').innerHTML = list.length
    ? note + tagNote + list.map((e) => cardHTML(e, group.map)).join('')
    : `<li class="empty">${entries.length ? 'No matches.' : 'No entries yet.'}</li>`;
  if (group.map) renderMarkers(list);
}

// ---------- Map ----------
function ensureMap() {
  if (map) return;
  map = L.map('map', { scrollWheelZoom: true }).setView([48.5, 9.05], 5);
  L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
    maxZoom: 19,
    attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
  }).addTo(map);
  markerLayer = L.layerGroup().addTo(map);
  // "Show details ↓" inside a pin's popup jumps to that entry's box below and expands it
  map.on('popupopen', (ev) => {
    const b = ev.popup.getElement()?.querySelector('.pop-details');
    if (b) b.onclick = () => revealEntry(b.dataset.id);
  });
}

function renderMarkers(list) {
  markerLayer.clearLayers();
  markers = {};
  const pts = [];
  for (const e of list) {
    if (e.lat == null || e.lng == null) continue;
    const icon = L.divIcon({
      className: '',
      html: `<div class="pin" style="background:${colorFor(e.score, 180)}"><span>${scoreText(e.score)}</span></div>`,
      iconSize: [30, 30], iconAnchor: [15, 30], popupAnchor: [0, -28],
    });
    // Leaflet stacks pins by screen position; this offset makes the best score win where pins overlap
    const m = L.marker([e.lat, e.lng], { icon, title: e.name, zIndexOffset: Math.round((Number(e.score) || 0) * 1000) })
      .bindPopup(popupHTML(e), { maxWidth: 280 })
      .addTo(markerLayer);
    markers[e.id] = m;
    pts.push([e.lat, e.lng]);
  }
  if (pts.length === 1) map.setView(pts[0], 12);
  else if (pts.length > 1) map.fitBounds(pts, { padding: [40, 40], maxZoom: 14 });
}

// Fly the map to an entry's pin (the page does not scroll, so you can keep reading the box).
function focusEntry(id) {
  const m = markers[id];
  if (!m) return;
  map.flyTo(m.getLatLng(), Math.max(map.getZoom(), 13), { duration: 0.8 });
  m.openPopup();
}

function setOpen(li, open) {
  li.classList.toggle('open', open);
  li.querySelector('.itoggle')?.setAttribute('aria-expanded', open);
  if (open) current.open.add(li.dataset.id); else current.open.delete(li.dataset.id);
}

// From a map pin: scroll down to the entry's box, expand it and flash it briefly
function revealEntry(id) {
  const li = [...$('list').children].find((x) => x.dataset.id === id);
  if (!li) return;
  if (li.querySelector('.itoggle')) setOpen(li, true);
  li.scrollIntoView({ behavior: 'smooth', block: 'center' });
  li.classList.remove('flash'); void li.offsetWidth; li.classList.add('flash');
}

// ---------- Routing ----------
let showToken = 0;
async function show(catId, params = {}) {
  const token = ++showToken;
  const found = findCat(catId) || findCat(GROUPS[0].cats[0].id);
  const { group, cat } = found;

  let activePill = null;
  document.querySelectorAll('.pill').forEach((a) => {
    const on = a.dataset.cat === cat.id;
    a.classList.toggle('active', on);
    if (on) activePill = a;
  });
  // keep the active pill in view when the bar scrolls sideways (small screens)
  const bar = document.querySelector('#nav .scroll');
  if (bar && activePill) {
    bar.scrollTo({ left: activePill.offsetLeft - (bar.clientWidth - activePill.offsetWidth) / 2, behavior: 'smooth' });
  }

  $('view').className = `g-${group.id} cat-${cat.id}`;
  $('view-title').textContent = cat.label;
  $('view-meta').textContent = 'Loading…';
  $('view-note').textContent = cat.note || '';
  $('view-note').hidden = !cat.note;
  $('search').value = '';
  // categories with sub-scores get one extra "Best <rating>" sort option each
  $('sort').querySelectorAll('option[value^="r:"], option[value^="rl:"], option[value^="aged"]').forEach((o) => o.remove());
  if (cat.aged) { $('sort').add(new Option('Longest aged first', 'aged')); $('sort').add(new Option('Shortest aged first', 'aged-asc')); }
  (cat.ratings || []).forEach((r) => {
    if (r.top) {   // a trait (hardness, smell …): sort either way
      $('sort').add(new Option(`${r.top} first`, `r:${r.id}`));
      $('sort').add(new Option(`${r.bottom} first`, `rl:${r.id}`));
    } else $('sort').add(new Option(r.sortLabel || `Best ${r.label.toLowerCase()}`, `r:${r.id}`));
  });
  if (!$('sort').value) $('sort').value = 'score';

  const entries = withIds(cat.id, await loadEntries(cat.id));
  // cities list their food places; "#food?city=X" shows only the food places of one city
  const foodByCity = cat.id === 'cities' ? await loadFoodByCity(entries) : null;
  const cityIdx = cat.id === 'food' && params.city ? cityIndex(await loadEntries('cities')) : null;
  if (token !== showToken) return;   // the visitor already switched to another category
  current = { group, cat, entries, open: new Set(), foodByCity };
  if (cityIdx) {
    const want = cityIdx.get(norm(params.city.split('&')[0])) || params.city;
    current.only = new Set(entries.filter((e) => foodCity(e, cityIdx) === want).map((e) => e.id));
    current.onlyLabel = want;
  }

  const n = entries.length;
  const avg = n ? (entries.reduce((s, e) => s + Number(e.score), 0) / n).toFixed(1) : null;
  $('view-meta').textContent = n ? `${n} ${n === 1 ? 'entry' : 'entries'} · avg ${avg}` : 'No entries yet';

  $('map').hidden = !group.map;
  if (group.map) { ensureMap(); setTimeout(() => map.invalidateSize(), 0); }
  renderStats();
  render();
}

// ---------- Photo carousel ----------
function updateCarousel(slides) {
  const car = slides.closest('.car');
  const n = +car.dataset.n;
  if (n < 2 || !slides.clientWidth) return;
  const i = Math.max(0, Math.min(n - 1, Math.round(slides.scrollLeft / slides.clientWidth)));
  car.querySelector('.prev').hidden = i === 0;
  car.querySelector('.next').hidden = i === n - 1;
  car.querySelector('.count').textContent = `${i + 1}/${n}`;
  car.querySelectorAll('.dots i').forEach((d, k) => d.classList.toggle('on', k === i));
}

// ---------- Init ----------
buildNav();
$('search').addEventListener('input', render);
$('sort').addEventListener('change', render);
$('stats').addEventListener('click', (ev) => {      // a bar in the statistics filters the list by that tag
  const tab = ev.target.closest('[data-tab]');
  if (tab && current) { current.statTab = +tab.dataset.tab; renderStats(); return; }
  const b = ev.target.closest('[data-tag]');
  if (!b || !current) return;
  const off = current.tag === b.dataset.tag;      // clicking the same bar again clears the filter
  current.tag = off ? null : b.dataset.tag;
  current.tagLabel = b.dataset.label;
  render();
  document.querySelector('.toolbar').scrollIntoView({ behavior: 'smooth', block: 'start' });
});
$('list').addEventListener('click', (ev) => {
  const t = ev.target;
  if (t.closest('[data-clear-tag]')) { current.tag = null; render(); return; }

  const arrow = t.closest('.arrow');             // photo arrows
  if (arrow) {
    const slides = arrow.closest('.car').querySelector('.slides');
    slides.scrollBy({ left: (arrow.classList.contains('next') ? 1 : -1) * slides.clientWidth, behavior: 'smooth' });
    return;
  }
  const li = t.closest('.item');
  if (!li) return;
  if (t.closest('a')) return;                    // let links (Google Maps, Link) work normally

  if (!t.closest('.ihead:not(.static)')) return; // only the compact row toggles the box
  const open = !li.classList.contains('open');
  setOpen(li, open);
  if (open && current.group.map) focusEntry(li.dataset.id);   // map follows
});
// 'scroll' doesn't bubble, so listen in the capture phase
$('list').addEventListener('scroll', (ev) => {
  if (ev.target.classList?.contains('slides')) updateCarousel(ev.target);
}, true);
// A photo that fails to load is hidden rather than shown broken
$('list').addEventListener('error', (ev) => {
  if (ev.target.tagName === 'IMG') ev.target.classList.add('broken');
}, true);
// "#food" or "#food?open=<id>" (open that entry) or "#food?city=<name>" (only that city's places)
function route() {
  const [id, qs = ''] = location.hash.slice(1).split('?');
  const params = Object.fromEntries(new URLSearchParams(qs));
  return show(id, params).then(() => {
    if (!params.open || !current?.entries.some((e) => e.id === params.open)) return;
    setTimeout(() => { revealEntry(params.open); if (current.group.map) focusEntry(params.open); }, 60);
  });
}
window.addEventListener('hashchange', route);
route();
