# Assam Electoral Observatory — v0.1

Open index.html in a modern browser. No server, packages, API key, or internet access is needed for the statewide dashboard. To activate the constituency explorer, download `dataset/parts.csv.gz` from https://github.com/in-rolls/electoral_rolls_assam_2026 and import it. The application checks expected schema, year, uniqueness, counts and arithmetic and aggregates to constituency level in-browser. It does not authenticate source bytes; compare the upstream SHA256SUMS separately before importing. The real upstream CSV was not available to the build environment, so full integration remains unverified. No individual voter lookup or personal records are included.

Statewide figures: https://newsonair.gov.in/assams-election-commission-publishes-final-voter-list-for-special-revision/ . Coverage and quality: https://github.com/in-rolls/electoral_rolls_assam_2026 . Figures are dated snapshots, not live electoral data. Net change is not gross additions/deletions. Source text accuracy is unmeasured.

Next release: ingest source checksums and generate versioned constituency aggregates; obtain historical aggregate reports with consistent boundaries; add multilingual interface and verified constituency geometries, then deploy a static public site. The prototype is maintained in this repository. Deployment and full upstream data integration are pending.
