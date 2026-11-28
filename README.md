# Assam Electoral Data Observatory

A trilingual, offline-capable atlas of Assam's electoral rolls. Open `index.html` in a browser. The data and map ship with the repository. The application makes no requests for voter records, account details or third-party map tiles.

## Explore

- **Overview** shows the 10 February 2026 final roll. Select a Lok Sabha polygon to filter the composition chart and Assembly seat list. The map can display the electorate, roll parts, or the net change since the December 2025 draft. Its approximate boundaries follow the 2023 delimitation.
- **Constituency explorer** searches names, districts and Assembly numbers, opens seat profiles and exports the filtered rows to CSV. Original-script OCR spellings act as additional search aliases. The profiles use the published English seat names.
- **Roll changes** compares dated observations at state and Assembly level. The February 2024 final, December 2025 draft and February 2026 final cover every Assembly seat. Additional snapshots have the scope recorded in the dataset. The November 2026 observation is a draft.
- **Data library** provides aggregate CSV and JSON files, source references, extraction checks and discrepancies. English, Assamese and Bengali navigation is available throughout the atlas. The original English aggregate importer is available under Data library.

## Coverage and interpretation

The February final roll covers 24,958,139 general electors across 126 Assembly seats and 31,486 roll parts. General elector totals exclude service electors. The map groups Assembly seats under their 14 parliamentary constituencies. District labels use the February 2026 publication. The source extractor flagged 185 roll parts for review. OCR search labels may contain spelling errors.

Net change measures the difference between two published totals. Separate gross addition and deletion figures in this edition cover five Sonitpur seats for Special Revision 2026 and the state for the February–November 2026 interval. Blank CSV entries in the gross-flow columns mean an observation is unavailable. The quality report preserves discrepancies between published figures. All comparisons are within the post-2023 boundary system.

## Data and verification

The aggregate inputs, licences, attribution and refresh procedure are in [DATA-SOURCES.md](DATA-SOURCES.md). Source publications and coverage are also linked in the application.

| File | Contents |
| --- | --- |
| `data/constituencies.json` | One row per Assembly seat, three complete roll snapshots, geographic assignments, final composition and flagged roll-part counts |
| `data/revisions.json` | Six dated statewide totals, additional partial observations, sourced gross-flow counts and reporting caveats |
| `data/assam-2026.json` | Checksum-verified aggregation from the upstream polling-part archive |
| `data/parliamentary-map.json`, `data/map-sources.json` | Locally rendered parliamentary geometry and attribution |
| `assets/catalog.js` | Generated browser bundle for offline use |

With Node 20+ installed, run from the repository root:

```sh
node scripts/test-data.mjs
node scripts/build-atlas.mjs --check
```

The first command exercises the part validator on valid and rejected inputs. The second checks seat coverage, cross-source totals and freshness of the browser bundle. After updating inputs, run `node scripts/build-atlas.mjs`. To assemble a deployable static directory, run `node scripts/package-static.mjs`; the entry point is `dist/index.html`.

To reproduce the underlying historical tables from the pinned inputs, run:

```sh
python3 scripts/refresh-constituencies.py data/constituencies.json
node scripts/build-atlas.mjs
```
