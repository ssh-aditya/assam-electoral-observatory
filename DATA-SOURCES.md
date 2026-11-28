# Constituency data sources

The archive contains three comparable aggregate snapshots of Assam's 126 Assembly constituencies under the 2023 delimitation. Each historical observation uses the constituency number in the corresponding CEO table. The district field gives the district used to present the February 2026 figures. Parliamentary assignments use the 2023 order.

| Date | Publication | General electors |
| --- | --- | ---: |
| 8 February 2024 | Final roll | 24,301,960 |
| 27 December 2025 | Draft roll as tabulated with the final roll | 25,201,624 |
| 10 February 2026 | Final roll | 24,958,139 |

The CEO's December announcement and its later table reported different draft totals. Comparisons here use the AC table for all 126 seats. A difference between snapshots measures net change. Gross additions and deletions require a source that reports those flows independently.

## Inputs and credit

- **Historical electors, publication spellings of AC names and February 2026 districts.** The Chief Electoral Officer, Assam published [February 2024](https://ceoassam.nic.in/summary/2024/Final%20Elector_08-02-2024.pdf), [December 2025](https://ceoassam.nic.in/summary/2026/Draft_Electors_27-12-2025.pdf) and [February 2026](https://ceoassam.nic.in/summary/2026/Final%20Electors_10-02-2026.pdf) constituency summaries. The [archived PDFs](https://github.com/Varnasr/INDIA-DATA/tree/27420601035799664fe4768e4610fe6c78b1bbcd/data/assam/raw/sources) and [transcription](https://github.com/Varnasr/INDIA-DATA/blob/27420601035799664fe4768e4610fe6c78b1bbcd/data/assam/raw/ac_rolls.csv) come from **SIR analysis for India, ImpactMojo** by Varna Sri Raman, [Off the Roll](https://offtheroll.in/assam/). Its compiled tables are [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). This project selects and renames fields, joins constituency assignments, and reconciles the final observations against the part-level archive. The original official records retain their publisher's terms. [Source licence](https://github.com/Varnasr/INDIA-DATA/blob/27420601035799664fe4768e4610fe6c78b1bbcd/LICENSE)
- **February 2026 validation and original-script search labels.** Gaurav Sood's [in-rolls archive](https://github.com/in-rolls/electoral_rolls_assam_2026/tree/46a5735c2c4a0ad707f17dfd3ec4a808d24c7d52) extracted the published totals on ECI polling-part cover sheets. The collector's source code is MIT. Its [documentation](https://github.com/in-rolls/electoral_rolls_assam_2026/blob/46a5735c2c4a0ad707f17dfd3ec4a808d24c7d52/DATA.md) identifies the records as public government records and grants no separate licence over them. OCR-derived local labels can contain errors. The refresh uses the compressed part summary exclusively.
- **Parliamentary seat IDs and names.** Karthik Shashidhar transcribed the [2023 delimitation roster](https://github.com/skthewimp/india-constituency-maps/blob/efceae39d3922f04fc5ea91106b7b316bf8ddf8f/redelimited/assam2023_assembly_list.csv) from the [ECI order](https://egazette.gov.in/WriteReadData/2023/248037.pdf). This project joins its two parliamentary fields by AC number. The source repository's [MIT licence](https://github.com/skthewimp/india-constituency-maps/blob/efceae39d3922f04fc5ea91106b7b316bf8ddf8f/LICENSE) covers its standardisation code and documentation. The README specifies no separate licence for the underlying official assignments.

## Map and revision reporting

The [parliamentary map](https://github.com/shijithpk/2024_maps_supplement/blob/ea7b72fc761815bfd2392b19793d5af2deb52455/assam_ls_new_borders.geojson) is by Shijith P. K. under [The Unlicense](https://github.com/shijithpk/2024_maps_supplement/blob/ea7b72fc761815bfd2392b19793d5af2deb52455/LICENSE). The atlas simplifies and projects these approximate shapes for screen display. Numeric parliamentary IDs join the polygons to Assembly seat totals.

The dated state series, partial Assembly observations and separately reported movements have source identifiers in [revisions.json](data/revisions.json). The Sonitpur movement counts follow the district election office announcement as reported by India Today NE. The February–November state figures follow PTI's report of the CEO statement. February final general electors exclude service electors. Preserve the publication dates and stages when citing any export.

The field `reviewParts` counts the original upstream `needs_review=true` flags by Assembly seat, which describe extraction quality. The reported gross movement columns in the CSV use blank entries where the collection has no observation. The 2023 geographic roster supplies the parliamentary assignments, while the district labels come from the February 2026 roll.

## Rebuild and verify

From the repository root with Node 20+ and Python 3.9+, run:

```sh
python3 scripts/refresh-constituencies.py data/constituencies.json
```

Then run `node scripts/build-atlas.mjs` to regenerate the offline browser data. For an offline rebuild, add `--inputs /path/to/directory` containing the three byte-identical inputs named in the script. Each input is pinned by revision and SHA-256. The script invokes the existing part builder, reconciles each seat's final electorate, three category totals and parts against the historical CSV, checks each historical snapshot and statewide total, and writes the output atomically. The raw archive and working files are temporary.
