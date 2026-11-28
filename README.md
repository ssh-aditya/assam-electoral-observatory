# Assam Electoral Observatory — v0.2

Independent, non-partisan, aggregate-only electoral data explorer. Not affiliated with ECI. The current snapshot is the 10 February 2026 final roll.

## Run the dashboard

Open `index.html` for offline statewide statistics and manual aggregate CSV import. To automatically load generated constituency data, run a local HTTP server from the repository root (for example `python -m http.server 8000`), then visit http://localhost:8000.

## Reproduce the constituency dataset

Requires Node.js 20+ and the upstream archive. From the repository root:

```sh
node scripts/test-data.mjs
curl -fL https://raw.githubusercontent.com/in-rolls/electoral_rolls_assam_2026/46a5735c2c4a0ad707f17dfd3ec4a808d24c7d52/dataset/parts.csv.gz -o parts.csv.gz
node scripts/build-data.mjs parts.csv.gz
python -m http.server 8000
```

On Windows, use `curl.exe` in place of curl. The builder verifies the SHA-256 of the compressed file against the pinned upstream manifest, bounds decompression, checks state/roll/year, unique filename-derived part IDs, per-part arithmetic, full coverage and the statewide total. It generates `data/assam-2026.json` containing only constituency ID, label, number of parts and total general electors, plus provenance. The output can be inspected before publication. Raw archives are ignored by git. The browser checks generated metadata and arithmetic, not the original archive bytes.

## Status and limitations

The aggregation core passed one full-volume synthetic test and seven rejection tests in the authoring environment. The real archive could not be downloaded there (network/DNS restriction); no generated real constituency snapshot is committed. The CLI and browser integration have not been executed end-to-end on the real source. Manual import remains available but does not authenticate the source archive; use the pinned builder for reproducibility.

Sources: [upstream dataset and limitations](https://github.com/in-rolls/electoral_rolls_assam_2026/tree/46a5735c2c4a0ad707f17dfd3ec4a808d24c7d52), [published statewide totals](https://newsonair.gov.in/assams-election-commission-publishes-final-voter-list-for-special-revision/). Upstream OCR text accuracy is unmeasured and constituency labels may contain transcription errors. Net change is not gross additions/deletions. Historical comparisons require consistent boundaries and definitions. No individual voter records or person-level lookup are included.

Next: obtain the real archive, run the builder, reconcile the generated outputs, verify official constituency names and obtain historical aggregate snapshots and boundary geometry.
