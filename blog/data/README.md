# Blog data

One JSON file per category (`food.json`, `cheese.json`, …). Each file is a list of entries.

| Field      | Required | Notes |
|------------|----------|-------|
| `name`     | yes | Title shown on the card and pin |
| `score`    | yes | Number 0–10, e.g. `9.2` |
| `subtitle` |     | Free text under the name: city, brand, author, cuisine … |
| `comment`  |     | Your thoughts |
| `price`    |     | Price level **1 to 4** (1 = cheap, 4 = most expensive), shown as € signs |
| `ratings`  | **Cities & towns and cheese.** For cities: sub-scores from 1 to 10 in steps of 0.5 (10 = best), e.g. `{"charm": 8.5, "food": 7, "nature": 6, "walk": 9, "sights": 7, "afford": 5}`. The editor requires all of them. The ids and labels are defined in `CITY_RATINGS` in `blog.js`. The site offers a "Best …" sort option for each (the editor also shows a weighted average, weights `w` in `CITY_RATINGS`, but the site does not). `afford` is 10 = very cheap, 1 = very expensive (so cities don't use `price`). `score` is then your own final score, independent of that average. **Cheese** uses a second set (`CHEESE_RATINGS` in `blog.js`): *traits*, not quality, so 10 means "more", not "better": `hard` (1 soft – 10 rock-hard), `smooth` (1 crumbly – 10 buttery), `aroma` (flavour strength), `smell` (rind and odour), `salt`, all 1 to 10 in steps of 0.5, plus an optional `ay` (Ay's own score, left out when Ay did not try it). Traits get neutral bars, have no average, and the sort offers both directions ("Hardest first" / "Softest first"). Cheese entries keep using `score` (yours) and may use `price`; its main tag is one of a few broad kinds (`Hard cheese`, `Semi-hard cheese`, `Semi-soft cheese`, `Soft cheese`, `Propionic cheese`, `Blue cheese`) and everything else is a subtag: the type (Gouda, Comté, Bergkäse …), milk, country and region, protected status, producer or shop, rind, ageing, flavour and texture words, and your tier for the hard cheeses. |
| `tags`     |     | List of short labels, searchable. The **first one is the main tag** (the kind of place, e.g. `Döner`, `Asian`, `Dessert`): it is shown on the list row. The editor lets you pick tags by clicking |
| `lat`,`lng`|     | **Places only.** Right-click a spot in Google Maps and click the coordinates to copy them |
| `maps_url` |     | **Places only.** Google Maps link shown next to the location as "Google Maps ↗"; if omitted, one is built from lat/lng |
| `link`     |     | Non-place categories: any external link |
| `photos`   |     | List of image file names, e.g. `["cafe-1.jpg", "cafe-2.jpg"]`, stored in `blog/photos/<category>/`. Most entries won't have any, and that's fine. With several photos the card shows arrows and a counter. A full `https://…` URL also works. Compress images to ~1200 px wide to keep the repo small. (The cities' photos are hotlinked 960 px thumbnails from Wikimedia Commons instead, so nothing is stored in the repo.) |
| `photo_credits` |  | Optional, same order as `photos`: `[{"title": "File name", "author": "…", "license": "CC BY-SA 4.0", "url": "https://commons.wikimedia.org/wiki/File:…"}]`. Shown as a collapsed "Photo credits" list under the photos. Needed for the Wikimedia Commons photos (CC licences ask for attribution). |
| `guide`    |     | Optional long write-up, shown in the expanded box after the tags: `{"vibe": "one paragraph", "do": ["thing to do", …], "tips": ["recommendation", …]}`. Shown as "Overall vibe", "Things to do" and "Tips & recommendations"; any of the three can be left out, and it is included in the search. A category can rename the three headings in `GROUPS` in `blog.js` (cheese uses "About this cheese", "How it is made & aged" and "Good to know"). The local editor keeps this field when you save an entry, but has no form fields for it yet, so edit it in the JSON file. |

**Cities list their food places automatically.** An expanded city shows the best three food places whose `subtitle` contains that city's name (the country, the last part, is ignored), with a link to the rest in the Food tab; nothing is stored, so new food places appear on their own. Combined entries like `Dülmen & Coesfeld & Epe` match on any of their parts. If a food place uses a different spelling or a district (e.g. `Etterbeek`), add an alias to `CITY_ALIASES` in `blog.js`.

**Statistics box.** A category without a map can show a compact box where the map would be (cheese does): four small tiles (entries, average score, a second person's average, best) and one bar chart of the average score per tag, with tabs. The tabs, and which tags go in them, are configured in `CHEESE_STATS` in `blog.js` (rows with fewer than `min` entries are left out); nothing is stored. Clicking a bar filters the list to that tag.

Entries without `lat`/`lng` still appear in the list, just not on the map. Each entry is a compact row (score, name, `subtitle`, Google Maps link); clicking it expands the comment, details, tags and photos (if any) and, for places, flies the map to the pin. Clicking a pin offers "Show details ↓", which jumps to the entry's box.

Preview locally: `python3 -m http.server` in the repo root, then open http://localhost:8000/blog/
