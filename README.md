# Urdu Atlas — A language in motion

An interactive historical atlas of Urdu: linguistic roots, journeys, cultural exchange and changing literary centres on a chronological map.

## Run locally

Requires Python 3 (static server) and a modern browser. No backend, API keys, build process or network tiles.

```sh
python3 -m http.server 8765
```

Open http://localhost:8765. Scrub any year from 1000 to 2025, jump among ten narrative chapters or play the journey. Toggle linguistic/contact, literary, institutional and exchange layers. Select places or connections for cited explanations. Zoom in to inspect the map; drag while zoomed, reset with ⊙. The mobile chapter rail scrolls horizontally.

## Historical and cartographic scope

- Chapters are editorial time windows, not exact linguistic transitions.
- The caravan is an organising metaphor, **not** a claim of a single birthplace or camp pidgin. Separate grammatical ancestry, borrowing, literature and institutions.
- Regional markers are schematic; arrows indicate broad documented movement or influence, with illustrative geometry. Dashed exchange links do not assert individual journeys. Marker sizes do not encode speakers or prestige. Modern physical geography is fixed, without political borders. No present boundaries are projected backwards.
- Each chapter, location and connection carries explicit source references in `history.mjs`, exposed inside the explorer, with uncertainty notes. The first edition is deliberately selective, not a population survey or comprehensive account of linguistic history. More archival review, early texts, map layers, and global diaspora mapping can follow.

## Code

- `history.mjs` — data, provenance, period selection and projection.
- `atlas.mjs` — SVG map, time controls, layer and selection state.
- `index.html`, `style.css` — responsive editorial interface.
- `assets/relief.webp` — cropped and colour-treated Natural Earth II shaded-relief raster; [public domain](https://www.naturalearthdata.com/about/terms-of-use/). Original: [Natural Earth II 1:50m](https://www.naturalearthdata.com/downloads/50m-raster-data/50m-natural-earth-2/), NE2_50M_SR (v3.2.0). Crop 52–96° E, 6–38° N; WGS 84 plate carrée. Coastlines and rivers are Natural Earth 1:50m vector data v5.1.2. Regenerate using Pillow and `python3 tools/build_map.py NE2_50M_SR.tif ne_50m_land.geojson ne_50m_rivers_lake_centerlines.geojson` (source URLs in the script).
- `assets/urdu.ttf` — a weight-400 subset of [Noto Nastaliq Urdu](https://github.com/google/fonts/tree/main/ofl/notonastaliqurdu), licensed under the SIL OFL 1.1 (included in assets). Fonts and relief are served locally. When adding Urdu labels, regenerate the subset from all displayed Urdu characters or use the full OFL font.

## Validation

```sh
npm run check
# Desktop and mobile real-browser smoke checks (optional)
npm install --no-save playwright
npx playwright install chromium
npm start
# in another terminal
npm run check:browser
```

The history check validates all 1,026 years, chapter coverage, references, node locations and route endpoints. Browser smoke tests exercise scrubber, chapter controls, play/pause, source links, zoom, layer toggles and mobile overflow. These checks do not substitute for historical peer review.
