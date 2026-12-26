# Study catalogs – completed source-backed v2 migration

## LAOS

Source of truth: `https://tormt.folk.ntnu.no/diverse/LAOS/filer/index.json`.

The public index lists three unprotected PDFs and one welcome image, all mirrored into `data/diverse/laos-files/` and referenced by the native v2 LAOS page:

- `Gruppemodul_MTKJ.pdf` (140,126 bytes)
- `Refleksjon Lab Del.pdf` (37,252 bytes)
- `Refleksjon Øving Del.pdf` (26,906 bytes)
- `Laos-meme.jpg` (welcome image)

`data/diverse/laos-assignments.json` records the authoritative source URLs and per-file SHA-256 digests. `tests/laos-source-data.test.mjs` compares the committed bytes to the pinned digests, verifies PDF headers and checks the welcome image. Native LAOS also links to existing exercise-like resources indexed independently in Courses; these are clearly separated from the copied LAOS archive.

The original source index and page remain available via a plain reference link, not an embedded legacy iframe. Do not pull non-public/password-protected resources into the public build.

## AndreKokSider

Source of truth: the `const pages = [...]` array embedded in
`https://tormt.folk.ntnu.no/diverse/AndreKokSider/`.

The original directory has **29 distinct records**, including exact title, site ID, study, specialization, cohort, password-protection boolean and 0–10 rating. All 29 are in `data/diverse/kok-sites.json`. The source page constructs destination links as `https://folk.ntnu.no/${page.title.toLowerCase()}/`; the v2 URLs use the same rule. This is source-derived URL construction rather than proof each destination is currently online.

Descriptions from perrur's page were used earlier and were removed on the owner's request (2026-12-26). Do not add them back.

The v2 directory offers search, study/specialization/cohort filtering and alphabetical, cohort and rating sorts, all against the local versioned catalog.

## Safety and regression

- Native v2 routes replace the previous embedded legacy views; the old NTNU site itself was not changed.
- Explicit source links remain for traceability.
- Catalog links are URL-validated and text is HTML-escaped in cards.
- Regression fixtures check original record count/IDs, metadata, sorting/filtering, the copied local PDFs/JPEG, and the absence of legacy iframes. Browser smoke tests exercise both native catalogs and Viewer integration.
- `LeseRavnen` remains a direct independent link to `https://tormt.github.io/LeseRavnen/`; no demo code or test-data collection was touched.
- Temporary GitHub Actions source-inspection and migration workflows were deleted after the one-time import. Content changes must go through a normal reviewed repository update.

## AndreKokSider: three sources (2026-12-26)

The page joins `kok-sites.json` (the owner's original list, unchanged), `kok-perrur.json` (perrur's public list) and `kok-ntnu.json` (the owner's wider register). `mergeKokSources` lets perrur's rating and class win for pages he lists. He only lists chemistry, so his rows are MTKJ unless `studies` in `kok-ntnu.json` says otherwise. `closed` there marks pages that are gone.

`.github/workflows/koksider-monthly.yml` runs `scripts/sync_perrur_koksider.py` on the first of each month. It fetches two fixed public files, parses them as text, refuses a list that has shrunk by more than 30 percent, and commits only on change. Do not edit `kok-perrur.json` by hand; add pages from other studies to `kok-ntnu.json`. The rating scale is written in that file.

### Submitted pages

"Meld inn en side" opens the issue form `.github/ISSUE_TEMPLATE/folkside.yml`. When the owner puts the label `folkside-godkjent` on the issue, `folkside-godkjent.yml` runs `scripts/add_folkside.py`, which checks each field, adds the page to `kok-ntnu.json`, publishes and closes the issue. Edit the issue before labelling it to correct a value. Labels set by anyone else do nothing.
