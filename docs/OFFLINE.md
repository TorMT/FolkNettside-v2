# Bruk uten nett

The published site can be installed as an app and used without a net. The pieces: `sw.js` (the service
worker), `manifest.webmanifest`, `src/platform/offline.js` (registration and the offline line),
`src/settings/offline-panel.js` and `offline-store.js` (Innstillinger → Uten nett), and `add_offline` in
`scripts/build_preview.py`, which writes `offline-files.json`.

## Turning it off for every visitor (kill switch)

Set `"enabled": false` in `config/offline.json`, merge and let the deploy run. The build then ships
a `sw.js` that removes its caches and itself, and pages that no longer register but remove the old
registration. Each visitor is clean after one or two visits. Leave it off for a while before turning it on again.

## What keeps an online visitor on the newest code

- `index.html`, data and every file without `?v=` are asked for on the net first (`cache: "no-cache"`,
  so the ten-minute cache of GitHub Pages is not trusted). A stored copy is used when the net fails or
  has not answered after 4 seconds; the page then says so.
- Files with `?v=<build>` are answered from storage: the address changes with each build.
- The stored `index.html` is written only when a worker installs, after all the files it starts with.
- A `?v=` that is not a build (the build pages stamp their models with one) is asked for on the net
  first; without a net the saved file of the same name is used.
- A new worker waits until no page is open (no `skipWaiting`), then removes the files of earlier builds.

## Rules to keep

- A module the site needs at start must be reachable by a static import (the build lists those).
- A module or file the worker must never answer for is listed in `NEVER_PATH`/`BACKUP_FILE` in `sw.js`.
- Nothing from another host is stored.

## Testing

`node --test tests/offline.test.mjs` and `python3 scripts/test_offline_browser.py` (needs playwright
and Chrome; `--short` is what pull requests run). Locally the worker only registers on a built tree
opened with `?sw=1`.
