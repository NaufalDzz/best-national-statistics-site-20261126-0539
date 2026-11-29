# NORDATLAS — Norway National Statistics · Open Data Ledger

[![make.fun · best-national-statistics-site-20261126-0539](https://make.fun/badge/best-national-statistics-site-20261126-0539.svg)](https://make.fun/bounty/best-national-statistics-site-20261126-0539?utm_source=github&utm_medium=readme&utm_campaign=best-national-statistics-site-20261126-0539)
[![rank](https://make.fun/badge/best-national-statistics-site-20261126-0539/NaufalDzz/best-national-statistics-site-20261126-0539/rank.svg)](https://make.fun/bounty/best-national-statistics-site-20261126-0539/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-national-statistics-site-20261126-0539)
[![reward](https://make.fun/badge/best-national-statistics-site-20261126-0539/NaufalDzz/best-national-statistics-site-20261126-0539/reward.svg)](https://make.fun/bounty/best-national-statistics-site-20261126-0539/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-national-statistics-site-20261126-0539)

An original, offline-first national statistics portal for the Kingdom of Norway (2016–2026), built with modular vanilla ES modules, bespoke inline SVG data visualizations, and zero external dependencies or network requests.

## Highlights

- **Verified 2016–2026 National Figures:** Every headline KPI, time series, regional table row, and balance callout cites its exact statistical agency and reference year (SSB, Norges Bank, NBIM, OECD, IMF WEO, Eurostat, UN WPP, OFV, IEA).
- **Interactive Indicator Explorer & NOK CPI Calculator:** Compare any two of 12 verified indicators with dual-axis support, time-window toggles (`2016–2025`, `2020–2025`, `2022–2025`), transforms (`Actual`, `Index=100`, `YoY Δ`), clickable year inspection, an interactive Norwegian CPI purchasing-power calculator, and a 2025–2026 population age pyramid.
- **15-County (*Fylker*) Regional Atlas:** Post-2024 interactive Norway geographic tile cartogram shaded across 4 selectable metrics (`Population`, `Density`, `Area km²`, `Share %`), linked to a county profile inspector and a sortable data table with CSV export.
- **Data Catalogue, 2026 Release Calendar & Glossary:** Searchable dataset ledger with one-click offline CSV/JSON downloads, scheduled release calendar, and concise methodology notes.
- **Lean First Load & Modular Architecture:** First-paint Overview loads only 4 static files (`index.html`, `style.css`, `app.js`, `data/overview.js`), while deep views, full datasets, SVG chart renderers, and exporters load on demand via literal dynamic `import()`.

## Local Run & Build

```bash
# Serve app/ locally on http://localhost:8080
node serve.ts

# Generate deterministic dossier output bundle
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

## Architecture

| File | Responsibility |
| --- | --- |
| `app/index.html` | Semantic page shell, inline SVG favicon, stylesheet and ES module bootstrap |
| `app/style.css` | Scandinavian editorial atlas tokens, responsive desktop & phone grids |
| `app/app.js` | Ultra-lean hash router, masthead/search/NOK–USD toggle & literal `import()` view loaders |
| `app/views/overview.js` | Lazy-loaded Overview dashboard (6 KPIs, Macro Pulse SVG, Electricity Mix & Balance Ledger) |
| `app/data/overview.js` | Verified Norway Overview KPIs, macro pulse presets, electricity mix & national balance |
| `app/views/explorer.js` | Lazy-loaded Indicator Explorer, dual-series comparator, NOK CPI calculator & age pyramid |
| `app/views/regions.js` | Lazy-loaded 15-county cartogram choropleth, county profile card & sortable regional ledger |
| `app/views/tables.js` | Lazy-loaded searchable dataset catalog, CSV/JSON exporter, 2026 release calendar & glossary |
| `app/charts/svg-charts.js` | Pure inline SVG chart renderers (sparklines, dual-series lines, diverging bars, pyramid, cartogram) |
| `app/data/timeseries.js` | Complete verified 2016–2025/2026 Norway dataset library, age structure & release schedule |
| `app/data/regions.js` | All 15 post-2024 Norwegian counties (*fylker*) with cartogram coordinates & economic profiles |
| `app/utils/export.js` | Index/YoY/CPI math helpers and offline CSV/JSON Blob download utilities |
| `app/data/search.js` | Lazy-loaded quick-search index for indicators, counties & releases |
