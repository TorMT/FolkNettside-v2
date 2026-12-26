# Pyodide 0.27.7

Core files from the npm package `pyodide@0.27.7` (MPL-2.0, https://github.com/pyodide/pyodide), so that Python
starts without a CDN. `pyodide-lock.json` is the package's own lock file with each `file_name` made absolute, so
numpy, matplotlib and other packages are still fetched from jsdelivr when a script imports them.

To update: `npm pack pyodide@<version>`, copy `pyodide.js`, `pyodide.asm.js`, `pyodide.asm.wasm` and
`python_stdlib.zip`, and prefix every `file_name` in `pyodide-lock.json` with
`https://cdn.jsdelivr.net/pyodide/v<version>/full/`.
