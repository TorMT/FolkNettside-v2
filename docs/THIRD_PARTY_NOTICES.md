# Third-party notices

## Periodic Table JSON data

The local file `data/periodic-table.json` is sourced from:

- Project: Bowserinator/Periodic-Table-JSON
- Source file: `PeriodicTableJSON.json`
- License: Creative Commons Attribution-ShareAlike 3.0 Unported (CC BY-SA 3.0)
- The upstream project states that the data is cited from Wikipedia.

The v2 site vendors this dataset locally so the periodic-table tool does not depend on a runtime network request. Test fixtures remain separate under `examples/tools/`.


## CoolProp WebAssembly engine

The v2 CoolProp tool reuses the existing local CoolProp WebAssembly build from the legacy FolkNettside deployment.

- Runtime wrapper source in v2: `src/vendor/coolprop/coolprop.js`
- WebAssembly binary source during build: `https://tormt.folk.ntnu.no/Tools/Coolprop/coolprop.wasm`
- Legacy Git blob id used for integrity validation: `db4c724c417c9614a600c5105946be1605a02106`
- The binary is copied into the v2 Pages deployment during CI and is then served locally by v2.
- CoolProp itself is an open-source thermophysical property library; upstream licensing and attribution remain applicable.


## R/V Gunnerus open data

- Project: shiplab/gunnerus, revision `5881453a9089791ddf6b7e3ea4a1ffdff6c98cb9`
- Data courtesy of polarkonsult and C-JOB, published by NTNU
- Models: CC BY-NC 4.0. Engineering documents: CC BY-SA 4.0
- `data/engineering/gunnerus-hull.glb` is a changed work: a closed calculation hull lofted from the lines plan by `scripts/build_gunnerus_hull.py`
- Weights and the machinery log summary in `data/gunnerus-model.json` are taken from the weight calculation and `operational/power-energy-2023` (grouping by speed is ours)
- The display model is fetched from the pinned revision at run time and is not copied into this repository

## Land outline of the exchange globe

`data/globe-land.json` is a grid of points on land, computed from `land-110m.json` in `world-atlas` 2.0.2 (Michael Bostock, ISC licence), which is made from Natural Earth (public domain).
