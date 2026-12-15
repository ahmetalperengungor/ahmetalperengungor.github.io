# Blog data

One JSON file per category (`food.json`, `cheese.json`, …). Each file is a list of entries.

| Field      | Required | Notes |
|------------|----------|-------|
| `name`     | yes | Title shown on the card and pin |
| `score`    | yes | Number 0–10, e.g. `9.2` |
| `subtitle` |     | Free text under the name: city, brand, author, cuisine … |
| `comment`  |     | Your thoughts |
| `date`     |     | `YYYY-MM` (or `YYYY` / `YYYY-MM-DD`). Shown as "Oct 2026"; also used for the "Newest" sort |
| `price`    |     | Price level **1 to 4** (1 = cheap, 4 = most expensive), shown as € signs |
| `tags`     |     | List of short labels, searchable |
| `lat`,`lng`|     | **Places only.** Right-click a spot in Google Maps and click the coordinates to copy them |
| `maps_url` |     | **Places only.** Google Maps link shown next to the location as "Google Maps ↗"; if omitted, one is built from lat/lng |
| `link`     |     | Non-place categories: any external link |
| `photos`   |     | List of image file names, e.g. `["cafe-1.jpg", "cafe-2.jpg"]`, stored in `blog/photos/<category>/`. Most entries won't have any, and that's fine. With several photos the card shows arrows and a counter. A full `https://…` URL also works. Compress images to ~1200 px wide to keep the repo small. |

Entries without `lat`/`lng` still appear in the list, just not on the map. Each entry is a compact row (score, name, `subtitle`, Google Maps link); clicking it expands the comment, details, tags and photos (if any) and, for places, flies the map to the pin. Clicking a pin offers "Show details ↓", which jumps to the entry's box.

Preview locally: `python3 -m http.server` in the repo root, then open http://localhost:8000/blog/
