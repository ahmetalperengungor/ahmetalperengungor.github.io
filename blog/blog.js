/* Blog: categories, data loading, map and list rendering.
   To add a category: add it to GROUPS below and create data/<id>.json.
   To add an entry: add an object to the matching data/<id>.json file (see data/README.md).
   A category may define `ratings` (extra 0-10 sub-scores, stored per entry as "ratings": {id: value}). */

// Sub-scores for cities & towns, each 1 to 10 in steps of 0.5. All read the same way: 10 is always the
// good end (so Affordability: 10 = very cheap, 1 = very expensive). `w` is the weight in the average.
const CITY_RATINGS = [
  { id: 'charm',     w: 3, label: 'Charm & crowd', hint: 'old town, architecture, atmosphere; 10 = uncrowded and genuine, 1 = overrun by tourists' },
  { id: 'sights',    w: 3, label: 'To see',        hint: 'everything worth seeing: museums, historic and natural sights, landmarks' },
  { id: 'food',      w: 2, label: 'Food',          hint: 'overall food scene' },
  { id: 'nature',    w: 2, label: 'Nature',        hint: 'how much nature is part of the city\'s feel: green space, sea, river, mountains, views' },
  { id: 'walk',      w: 1, label: 'Walkability',   hint: 'compact, pleasant on foot, public transport' },
  { id: 'afford',    w: 1, label: 'Affordability', hint: '10 = very cheap, 1 = very expensive' },
];

const GROUPS = [
  { id: 'places', label: 'Places', map: true, cats: [
    { id: 'food',        label: 'Food places' },
    { id: 'cities',      label: 'Cities & towns', ratings: CITY_RATINGS, evenScale: true },
    { id: 'museums',     label: 'Museums' },
    { id: 'churches',    label: 'Churches' },
    { id: 'sights',      label: 'Sights & other' },
  ]},
  { id: 'tastes', label: 'Tastes', map: false, cats: [
    { id: 'cheese',      label: 'Cheese' },
    { id: 'chocolate',   label: 'Chocolate' },
    { id: 'alcohol',     label: 'Alcohol' },
    { id: 'iced-coffee', label: 'Iced coffee' },
    { id: 'drinks',      label: 'Drinks' },
  ]},
  { id: 'media', label: 'Media', map: false, cats: [
    { id: 'books',       label: 'Books' },
    { id: 'tv-shows',    label: 'TV shows' },
    { id: 'anime',       label: 'Anime' },
    { id: 'manga',       label: 'Manga' },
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
    `<div class="scroll"><div class="pgroups">` + GROUPS.map((g) =>
    `<div class="pgroup g-${g.id}" role="group" aria-label="${esc(g.label)}">
       ${g.cats.map((c) =>
         `<a class="pill" href="#${c.id}" data-cat="${c.id}">${esc(c.label)}</a>`).join('')}
     </div>`).join('') + `</div></div>` +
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
// Categories with sub-scores (evenScale) use a plain linear red -> green scale over 1..10, because their
// scores are spread across the whole range. The food scale above is deliberately skewed to 4..10.
function evenColor(s) {
  const f = (Math.max(1, Math.min(10, Number(s))) - 1) / 9;
  return hslStr([8 + 142 * f, 32 + 43 * f, 31 + 8 * f]);
}
const colorFor = (s, angle) => current?.cat.evenScale ? evenColor(s) : scoreColor(s, angle);
// Weighted mean of the sub-scores that are filled in (weights: `w` in CITY_RATINGS); null when none are
function ratingAvg(e, ratings) {
  let sum = 0, wsum = 0, n = 0;
  for (const r of ratings || []) {
    const v = parseFloat(e.ratings?.[r.id]);
    if (isFinite(v)) { sum += v * (r.w || 1); wsum += r.w || 1; n++; }
  }
  return n ? { avg: sum / wsum, n } : null;
}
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
  return `<div class="car" data-n="${urls.length}">
    <div class="slides">${urls.map((u, k) =>
      `<div class="slide"><img src="${esc(u)}" alt="${esc(e.name)}, photo ${k + 1} of ${urls.length}" loading="lazy" draggable="false"></div>`).join('')}</div>
    ${many ? `<button type="button" class="arrow prev" aria-label="Previous photo" hidden>‹</button>
      <button type="button" class="arrow next" aria-label="Next photo">›</button>
      <div class="count">1/${urls.length}</div>
      <div class="dots">${urls.map((_, k) => `<i class="${k ? '' : 'on'}"></i>`).join('')}</div>` : ''}
  </div>`;
}

// One entry: a compact row (score, name, location + Google Maps link) that expands to
// comment, details and optional photos. Entries without photos simply have no photo column.
function cardHTML(e, isMap) {
  const gmaps = isMap && (e.maps_url || (e.lat != null && e.lng != null)) ? mapsUrl(e) : null;
  const urls = (e.photos || []).map((p) => photoUrl(current.cat.id, p));
  const price = priceLevel(e.price);
  const facts = [];
  if (price)   facts.push(priceHTML(price));
  if (e.link)  facts.push(`<a href="${esc(e.link)}" target="_blank" rel="noopener">Link ↗</a>`);

  // the first tag is the main one (cuisine / kind): shown in the row itself, the rest only when expanded
  const main = e.tags?.[0], more = (e.tags || []).slice(1);
  const tags = more.length ? `<p class="tags">${more.map((t) => `<span>${esc(t)}</span>`).join('')}</p>` : '';
  const rated = (current.cat.ratings || []).filter((r) => isFinite(parseFloat(e.ratings?.[r.id])));
  const rtRow = (label, v, cls = '', title = '') =>
    `<div class="rt${cls}" title="${esc(title)}"><span class="rl">${esc(label)}</span>` +
    `<span class="rbar"><i style="width:${Math.max(0, Math.min(10, v)) * 10}%;background:${evenColor(v)}"></i></span>` +
    `<span class="rv">${scoreText(v)}</span></div>`;
  const avg = ratingAvg(e, current.cat.ratings);
  const ratings = rated.length ? `<div class="ratings">${rated.map((r) => rtRow(r.label, Number(e.ratings[r.id]), '', r.hint)).join('')}` +
    (avg && avg.n > 1 ? rtRow('Average', avg.avg, ' avg', `Weighted mean of the sub-scores above (${current.cat.ratings.map((r) => `${r.label} ×${r.w || 1}`).join(', ')})`) : '') + `</div>` : '';
  const expandable = !!(e.comment || facts.length || tags || urls.length || ratings);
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
      ${expandable ? `<div class="ibody${urls.length ? ' has-photos' : ''}">
        <div>
          ${e.comment ? `<p>${esc(e.comment)}</p>` : ''}
          ${facts.length ? `<div class="facts">${facts.join('')}</div>` : ''}
          ${ratings}
          ${tags}
        </div>
        ${urls.length ? carouselHTML(e, urls) : ''}
      </div>` : ''}
    </li>`;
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
  let list = current.entries.filter((e) => !q ||
    [e.name, e.subtitle, e.comment, ...(e.tags || [])].join(' ').toLowerCase().includes(q));
  const rv = (e, id) => { const v = parseFloat(e.ratings?.[id]); return isFinite(v) ? v : -1; };   // unrated sinks to the bottom
  const av = (e) => ratingAvg(e, current.cat.ratings)?.avg ?? -1;
  const by = sort === 'avg' ? (a, b) => av(b) - av(a) || b.score - a.score
    : sort.startsWith('r:')
    ? (a, b) => rv(b, sort.slice(2)) - rv(a, sort.slice(2)) || b.score - a.score
    : {
      score: (a, b) => b.score - a.score,
      'score-asc': (a, b) => a.score - b.score,
      name:  (a, b) => a.name.localeCompare(b.name),
    }[sort];
  return list.sort(by);
}

function render() {
  const { group, entries } = current;
  const list = visibleEntries();
  $('count').textContent = `${list.length} of ${entries.length}`;
  $('list').innerHTML = list.length
    ? list.map((e) => cardHTML(e, group.map)).join('')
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
    const m = L.marker([e.lat, e.lng], { icon, title: e.name })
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
async function show(catId) {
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

  $('view').className = `g-${group.id}`;
  $('view-title').textContent = cat.label;
  $('view-meta').textContent = 'Loading…';
  $('search').value = '';
  // categories with sub-scores get one extra "Best <rating>" sort option each
  $('sort').querySelectorAll('option[value^="r:"], option[value="avg"]').forEach((o) => o.remove());
  if (cat.ratings) $('sort').add(new Option('Highest weighted average', 'avg'));
  (cat.ratings || []).forEach((r) => $('sort').add(new Option(`Best ${r.label.toLowerCase()}`, `r:${r.id}`)));
  if (!$('sort').value) $('sort').value = 'score';

  const entries = (await loadEntries(cat.id)).filter((e) => e.score != null).map((e, i) => ({ ...e, id: e.id || `${cat.id}-${i}` }));
  if (token !== showToken) return;   // the visitor already switched to another category
  current = { group, cat, entries, open: new Set() };

  const n = entries.length;
  const avg = n ? (entries.reduce((s, e) => s + Number(e.score), 0) / n).toFixed(1) : null;
  $('view-meta').textContent = n ? `${n} ${n === 1 ? 'entry' : 'entries'} · avg ${avg}` : 'No entries yet';

  $('map').hidden = !group.map;
  if (group.map) { ensureMap(); setTimeout(() => map.invalidateSize(), 0); }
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
$('list').addEventListener('click', (ev) => {
  const t = ev.target;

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
window.addEventListener('hashchange', () => show(location.hash.slice(1)));
show(location.hash.slice(1));
